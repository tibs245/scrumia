//! Whether an app is tested with Vitest.

use crate::{files, pattern, Unanswered};
use std::path::Path;

const SKIPPED: &[&str] = &["node_modules", ".git", "dist", "build", ".next"];

/// It names Vitest in its `package.json`, and holds one test at least.
pub fn used(app: &Path) -> Result<bool, Unanswered> {
    if !app.is_dir() {
        return Err(Unanswered(format!("{} is not a folder", app.display())));
    }
    let manifest = app.join("package.json");
    if !manifest.is_file() || !pattern(r#""vitest"\s*:"#).is_match(&files::text(&manifest)?) {
        return Ok(false);
    }
    files::any_under(app, SKIPPED, |file| [".test.ts", ".test.tsx"].iter().any(|end| file.ends_with(end)))
}
