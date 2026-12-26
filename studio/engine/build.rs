//! Builds the interface before the engine that carries it, so that one `cargo` command is enough.

#![allow(clippy::expect_used)] // 2026-12-26: a build that cannot go on stops here and says why; nobody runs this but Cargo.

use std::path::Path;
use std::process::Command;

const UI: &str = "../ui";
/// What the interface is built from. Its own results are left out, or each build would call for another.
const SOURCES: [&str; 6] = ["src", "package.json", "package-lock.json", "panda.config.ts", "vite.config.ts", "tsconfig.json"];

fn main() {
    for source in SOURCES {
        println!("cargo:rerun-if-changed={UI}/{source}");
    }
    println!("cargo:rerun-if-changed=../../design/tokens.css");
    let ui = Path::new(UI);
    // One at a time: a package is built twice at once, and both would install and write in this folder.
    let turn = std::fs::File::create(ui.join(".building")).expect("the folder of the interface can be written");
    turn.lock().expect("this system locks files");
    // npm writes this file last: older than the list of packages, or absent, the folder is not up to date.
    let installed = ui.join("node_modules/.package-lock.json");
    if !newer(&installed, &ui.join("package-lock.json")) {
        npm(&["ci", "--no-audit", "--no-fund"]);
    }
    // In Cargo's own folder: two commands at once each have theirs, and none empties the other's.
    let out = std::env::var("OUT_DIR").expect("Cargo gives a build script its folder");
    npm(&["run", "--silent", "build", "--", "--emptyOutDir", "--outDir", &format!("{out}/ui")]);
}

fn newer(a: &Path, b: &Path) -> bool {
    let at = |p: &Path| p.metadata().and_then(|m| m.modified()).ok();
    at(a).zip(at(b)).is_some_and(|(a, b)| a >= b)
}

fn npm(args: &[&str]) {
    let name = if cfg!(windows) { "npm.cmd" } else { "npm" };
    let done = Command::new(name).args(args).current_dir(UI).output();
    let out = done.unwrap_or_else(|e| panic!("The studio's interface is built with Node.js 22 or newer, and `npm` did not answer ({e}). Install it from https://nodejs.org, then run the same command again."));
    if !out.status.success() {
        panic!(
            "npm {} failed in studio/ui:\n{}{}",
            args.join(" "),
            String::from_utf8_lossy(&out.stdout),
            String::from_utf8_lossy(&out.stderr)
        );
    }
}
