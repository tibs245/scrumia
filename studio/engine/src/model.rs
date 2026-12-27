//! The model that places two sentences close when they mean the same. It runs on the machine
//! unless the project names another address; nothing here is needed to read or write the specs.

use crate::offer::SOURCE;
use serde::Deserialize;
use serde_json::Value;
use std::path::Path;
use std::sync::Arc;
use std::time::Duration;
use unicode_normalization::UnicodeNormalization;
use ureq::tls::{RootCerts, TlsConfig};

/// Published by its makers for Ollama, under Apache 2.0.
pub const USUAL: &str = "hf.co/MongoDB/voyage-4-nano-GGUF:Q8_0";
const HERE: &str = "http://127.0.0.1:11434/v1";
/// Written instead of a model by who wants the words compared and nothing else.
const NONE: &str = "none";
/// The smallest that the services we know accept in one call.
pub const AT_ONCE: usize = 25;
const KEY: &str = "SCRUMIA_MODEL_KEY";
/// Whom that key is for. A project names the address: it must not be able to have the key sent elsewhere.
const KEY_HOST: &str = "SCRUMIA_MODEL_HOST";
const OVH: &str = "oai.endpoints.kepler.ai.cloud.ovh.net";

#[derive(Clone, Debug, PartialEq, Eq, Hash)]
pub struct Model {
    pub name: String,
    pub address: String,
}
impl Default for Model {
    fn default() -> Self {
        Self { name: USUAL.into(), address: HERE.into() }
    }
}

#[derive(Clone, Copy, PartialEq)]
pub enum Side {
    /// What someone looks for.
    Question,
    /// What is written and may be found.
    Written,
}

#[derive(Deserialize)]
struct Placed {
    data: Vec<Place>,
}
#[derive(Deserialize)]
struct Place {
    index: usize,
    embedding: Vec<f32>,
}

impl Model {
    /// No model at all: words are compared.
    pub fn none() -> Self {
        Self { name: NONE.into(), ..Self::default() }
    }
    pub fn is_none(&self) -> bool {
        self.name == NONE
    }

    /// What the project says of it, this machine's own settings included. A setting that cannot be
    /// read costs the comparison by meaning, never the command that wanted it.
    pub fn of(root: &Path) -> Result<Self, String> {
        if std::env::var_os("SCRUMIA_COMPARE").is_some_and(|v| v == "words") {
            return Ok(Self::none());
        }
        Ok(Self::read(&crate::module::params(root, &format!("{SOURCE}:scrumia-specs"))?))
    }
    pub fn read(params: &Value) -> Self {
        let said = |key: &str, usual: &str| match params["compare"][key].as_str().map(str::trim) {
            Some(v) if !v.is_empty() => v.trim_end_matches('/').to_string(),
            _ => usual.into(),
        };
        Self { name: said("model", USUAL), address: said("address", HERE) }
    }

    fn host(&self) -> &str {
        let rest = self.address.split_once("://").map_or(self.address.as_str(), |(_, r)| r);
        let all = rest.split(['/', '?', '#']).next().unwrap_or(rest);
        // `https://trusted@elsewhere` goes elsewhere.
        let all = all.rsplit('@').next().unwrap_or(all);
        match all.strip_prefix('[') {
            Some(six) => six.split(']').next().unwrap_or(six),
            None => all.split(':').next().unwrap_or(all),
        }
    }
    /// Where the text of the specs goes when it leaves the machine.
    pub fn elsewhere(&self) -> Option<&str> {
        let host = self.host();
        (!self.is_none() && !matches!(host, "localhost" | "127.0.0.1" | "::1")).then_some(host)
    }
    fn key(&self) -> Option<String> {
        let var = |name: &str| std::env::var(name).ok().filter(|v| !v.is_empty());
        let asked_by = var(KEY_HOST).unwrap_or_else(|| OVH.into());
        var(KEY).filter(|_| self.host() == asked_by && self.address.starts_with("https://"))
    }

    /// The prompts the usual model was trained with. Another is given the text as it is.
    fn said(&self, side: Side, text: &str) -> String {
        if !self.name.contains("voyage-4") {
            return text.into();
        }
        match side {
            Side::Question => format!("Represent the query for retrieving supporting documents: {text}"),
            Side::Written => format!("Represent the document for retrieval: {text}"),
        }
    }

    /// Where the model places each text, at most `AT_ONCE` of them, each brought to a length of one.
    pub fn place(&self, side: Side, texts: &[&str]) -> Result<Vec<Vec<f32>>, String> {
        let input: Vec<String> = texts.iter().map(|t| self.said(side, t).nfc().collect()).collect();
        let body = serde_json::json!({ "model": self.name, "input": input }).to_string();
        let mut waits = 0;
        loop {
            let (status, wait, said) = self.send(&body)?;
            // Asked to slow down: a service shared by many says for how long.
            if status == 429 && waits < 3 {
                waits += 1;
                std::thread::sleep(Duration::from_secs(wait.unwrap_or(5).min(30)));
                continue;
            }
            return match status {
                200 => read(&said, texts.len()),
                404 if self.elsewhere().is_none() => {
                    Err(format!("The model is not on this machine yet. To get it: ollama pull {}", self.name))
                }
                401 | 403 => Err(format!("{} refused the key. It is read from {KEY}, and sent only to {KEY_HOST}.", self.host())),
                other => Err(format!("The model did not answer: {} said {other}.", self.host())),
            };
        }
    }

    // 2026-12-27: `ring` lacks the post-quantum exchange, which the usual provider pays for with cmake.
    #[allow(deprecated)]
    fn send(&self, body: &str) -> Result<(u16, Option<u64>, String), String> {
        let here = self.elsewhere().is_none();
        let mut config = ureq::Agent::config_builder()
            .http_status_as_error(false)
            // The key would follow.
            .max_redirects(0)
            .timeout_connect(Some(if here { Duration::from_millis(700) } else { Duration::from_secs(5) }))
            .timeout_global(Some(Duration::from_secs(120)))
            .tls_config(
                TlsConfig::builder()
                    .root_certs(RootCerts::PlatformVerifier)
                    .unversioned_rustls_crypto_provider(Arc::new(rustls::crypto::ring::default_provider()))
                    .build(),
            );
        if here {
            config = config.proxy(None);
        }
        let agent: ureq::Agent = config.build().into();
        let mut asked = agent.post(format!("{}/embeddings", self.address)).content_type("application/json");
        if let Some(key) = self.key() {
            asked = asked.header("authorization", format!("Bearer {key}"));
        }
        let mut heard = asked.send(body).map_err(|e| match here {
            true => "No model answers on this machine.".to_string(),
            false => format!("{} cannot be reached: {e}", self.host()),
        })?;
        let wait = heard.headers().get("retry-after").and_then(|v| v.to_str().ok()?.parse().ok());
        let said = heard.body_mut().with_config().limit(64 << 20).read_to_string();
        Ok((heard.status().as_u16(), wait, said.map_err(|e| format!("The answer of the model could not be read: {e}"))?))
    }
}

fn read(said: &str, count: usize) -> Result<Vec<Vec<f32>>, String> {
    let wrong = || "The answer of the model could not be read.".to_string();
    let mut all = serde_json::from_str::<Placed>(said).map_err(|_| wrong())?.data;
    all.sort_by_key(|p| p.index);
    let size = all.first().map_or(0, |p| p.embedding.len());
    // One place too few would give every text after it the place of another.
    if all.len() != count || size == 0 || all.iter().enumerate().any(|(i, p)| p.index != i || p.embedding.len() != size) {
        return Err(wrong());
    }
    all.into_iter().map(|p| to_one(p.embedding).ok_or_else(wrong)).collect()
}

fn to_one(mut v: Vec<f32>) -> Option<Vec<f32>> {
    let long = dot(&v, &v).sqrt();
    if !long.is_finite() || long == 0.0 {
        return None;
    }
    v.iter_mut().for_each(|x| *x /= long);
    Some(v)
}

/// How close two texts are, both of length one. In lanes, so that thousands take a moment.
pub fn dot(a: &[f32], b: &[f32]) -> f32 {
    let mut lanes = [0f32; 16];
    let ((x, last), (y, end)) = (a.as_chunks::<16>(), b.as_chunks::<16>());
    let rest: f32 = last.iter().zip(end).map(|(a, b)| a * b).sum();
    for (x, y) in x.iter().zip(y) {
        for ((lane, a), b) in lanes.iter_mut().zip(x).zip(y) {
            *lane += a * b;
        }
    }
    lanes.iter().sum::<f32>() + rest
}
