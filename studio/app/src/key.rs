//! The key for GitHub given to the studio. The system keeps it, where it keeps passwords: the
//! keychain of a Mac, the credentials of Windows, the secret service of Linux. No file holds it.

use keyring::{Entry, Error};

fn entry() -> Result<Entry, String> {
    Entry::new("ScrumIA Studio", "github.com").map_err(said)
}
fn said(e: Error) -> String {
    format!("The keychain of this machine did not answer: {e}")
}

/// A machine without a keychain has no key of the studio's: the others are still looked for.
pub fn get() -> Option<String> {
    entry().ok()?.get_password().ok()
}
pub fn keep(key: &str) -> Result<(), String> {
    entry()?.set_password(key).map_err(said)
}
pub fn forget() -> Result<(), String> {
    match entry()?.delete_credential() {
        Ok(()) | Err(Error::NoEntry) => Ok(()),
        Err(e) => Err(said(e)),
    }
}
