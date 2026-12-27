//! How this machine speaks to a service: certificates of the system, and never sent elsewhere.

use std::sync::Arc;
use std::time::Duration;
use ureq::tls::{RootCerts, TlsConfig};

/// `here` is a service of this very machine: it answers at once or not at all, and no proxy leads to it.
// 2026-12-27: `ring` lacks the post-quantum exchange, which the usual provider pays for with cmake.
#[allow(deprecated)]
pub(crate) fn agent(here: bool, most: Duration) -> ureq::Agent {
    let mut config = ureq::Agent::config_builder()
        .http_status_as_error(false)
        // The key would follow.
        .max_redirects(0)
        .timeout_connect(Some(if here { Duration::from_millis(700) } else { Duration::from_secs(5) }))
        .timeout_global(Some(most))
        .tls_config(
            TlsConfig::builder()
                .root_certs(RootCerts::PlatformVerifier)
                .unversioned_rustls_crypto_provider(Arc::new(rustls::crypto::ring::default_provider()))
                .build(),
        );
    if here {
        config = config.proxy(None);
    }
    config.build().into()
}
