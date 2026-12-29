//! The configuration as `yq` reads it: `yes` is a word, and only `true` is true.

use serde_json::Value;
use serde_saphyr::options::DuplicateKeyPolicy;

pub fn read(text: &str) -> Result<Value, String> {
    let options = serde_saphyr::options! { strict_booleans: true, duplicate_keys: DuplicateKeyPolicy::LastWins };
    serde_saphyr::from_str_with_options(text, options).map_err(|e| e.to_string().lines().next().unwrap_or_default().to_string())
}
