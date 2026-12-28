//! What a model already computed for this project, kept on the machine and never in the
//! repository. Each is kept under the text it was computed from, so nothing kept can be out of date.

use crate::model::{Model, Side, AT_ONCE};
use std::collections::{HashMap, HashSet};
use std::hash::{DefaultHasher, Hash, Hasher};
use std::path::{Path, PathBuf};
use std::sync::Arc;
use std::time::{Duration, Instant};

pub type Place = Arc<[f32]>;
const HEAD: &[u8; 8] = b"scrumia1";
/// Written along the way: a first reading may take minutes, and be stopped.
const SAVE_EVERY: usize = 200;

/// How long whoever asks can wait for what was never read.
#[derive(Clone, Copy, PartialEq)]
pub enum Patience {
    /// Another is reading already.
    None,
    /// At least one call to the model, then until it is spent.
    For(Duration),
    All,
}

#[derive(Default)]
pub struct Index {
    file: PathBuf,
    kept: HashMap<u64, Place>,
}

fn hash(of: impl Hash) -> u64 {
    let mut h = DefaultHasher::new();
    of.hash(&mut h);
    h.finish()
}

fn folder() -> Result<PathBuf, String> {
    let var = |name: &str| std::env::var_os(name).filter(|v| !v.is_empty()).map(PathBuf::from);
    let at = var("XDG_CACHE_HOME").filter(|p| p.is_absolute()).or_else(|| var("LOCALAPPDATA"));
    let at = at.or_else(|| var("HOME").map(|h| h.join(".cache")));
    Ok(at.ok_or("no folder to keep what the model computed: neither XDG_CACHE_HOME, LOCALAPPDATA nor HOME is set")?.join("scrumia"))
}

impl Index {
    /// Another model or another address is another file. One that cannot be read counts for nothing.
    pub fn open(root: &Path, model: &Model) -> Result<Self, String> {
        let root = root.canonicalize().unwrap_or_else(|_| root.into());
        let file = folder()?.join("meaning").join(format!("{:016x}-{:016x}", hash(root), hash(model)));
        let kept = std::fs::read(&file).ok().and_then(|b| read(&b)).unwrap_or_default();
        Ok(Self { file, kept })
    }
    pub fn get(&self, text: &str) -> Option<Place> {
        self.kept.get(&hash(text)).cloned()
    }

    /// Reads with the model what it never read, in the order given. True when nothing is left.
    pub fn learn(&mut self, model: &Model, texts: &[&str], patience: Patience, mut told: impl FnMut(usize, usize)) -> Result<bool, String> {
        let mut seen = HashSet::new();
        let left: Vec<&str> = texts.iter().copied().filter(|t| !self.kept.contains_key(&hash(t)) && seen.insert(hash(t))).collect();
        let (start, all) = (Instant::now(), seen.len() + self.kept.len());
        let (mut done, mut unsaved) = (0, 0);
        let read = |some: &[&str], kept: &mut HashMap<u64, Place>| -> Result<(), String> {
            let places = model.place(Side::Written, some)?;
            kept.extend(some.iter().zip(places).map(|(t, p)| (hash(t), p.into())));
            Ok(())
        };
        for some in left.chunks(AT_ONCE) {
            match patience {
                Patience::None => break,
                Patience::For(most) if done > 0 && start.elapsed() > most => break,
                _ => {}
            }
            if let Err(e) = read(some, &mut self.kept) {
                // What was read before it stopped answering is not read again.
                self.save(texts, unsaved > 0)?;
                return Err(e);
            }
            done += some.len();
            unsaved += some.len();
            told(self.kept.len(), all);
            if unsaved >= SAVE_EVERY {
                self.save(texts, true)?;
                unsaved = 0;
            }
        }
        self.save(texts, unsaved > 0)?;
        Ok(done == left.len())
    }

    /// With what another window read meanwhile, and without what nobody has asked about for long.
    fn save(&mut self, asked: &[&str], needed: bool) -> Result<(), String> {
        if !needed {
            return Ok(());
        }
        let size = self.kept.values().next().map_or(0, |p| p.len());
        for (k, p) in std::fs::read(&self.file).ok().and_then(|b| read(&b)).unwrap_or_default() {
            if p.len() == size {
                self.kept.entry(k).or_insert(p);
            }
        }
        if self.kept.len() > 3 * asked.len() + 1000 {
            let asked: HashSet<u64> = asked.iter().map(hash).collect();
            self.kept.retain(|k, _| asked.contains(k));
        }
        // A service that changed the size of what it answers under the same name: only the new counts.
        let mut out = HEAD.to_vec();
        out.extend((size as u32).to_le_bytes());
        for (k, p) in self.kept.iter().filter(|(_, p)| p.len() == size) {
            out.extend(k.to_le_bytes());
            p.iter().for_each(|x| out.extend(x.to_le_bytes()));
        }
        crate::edit::write(&self.file, &out)
    }
}

fn read(bytes: &[u8]) -> Option<HashMap<u64, Place>> {
    let rest = bytes.strip_prefix(HEAD)?;
    let (size, rest) = rest.split_first_chunk::<4>()?;
    let size = u32::from_le_bytes(*size) as usize;
    let one = size.checked_mul(4)?.checked_add(8)?;
    if size == 0 || rest.len() % one != 0 {
        return None;
    }
    let each = rest.chunks_exact(one).filter_map(|r| {
        let (k, place) = r.split_first_chunk::<8>()?;
        let place = place.as_chunks::<4>().0.iter().map(|x| f32::from_le_bytes(*x)).collect();
        Some((u64::from_le_bytes(*k), place))
    });
    Some(each.collect())
}
