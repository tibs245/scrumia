//! Builds the interface before the engine that carries it, so that one `cargo` command is enough.

#![allow(clippy::expect_used)] // 2026-12-26: a build that cannot go on stops here and says why; nobody runs this but Cargo.

use serde_json::{json, Value};
use std::collections::BTreeSet;
use std::path::Path;
use std::process::Command;

const UI: &str = "../ui";
/// What the interface is built from. Its own results are left out, or each build would call for another.
const SOURCES: [&str; 6] = ["src", "package.json", "package-lock.json", "panda.config.ts", "vite.config.ts", "tsconfig.json"];

fn main() {
    official();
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

/// What the studio offers to add: the modules published beside it, each as it describes itself.
/// Packed here, so that browsing them asks the network for nothing.
fn official() {
    let root = Path::new("../..");
    let read = |path: &Path| -> Value {
        println!("cargo:rerun-if-changed={}", path.display());
        let text = std::fs::read_to_string(path).unwrap_or_else(|e| panic!("{}: {e}", path.display()));
        serde_json::from_str(&text).unwrap_or_else(|e| panic!("{}: {e}", path.display()))
    };
    let (market, facts) = (read(&root.join(".claude-plugin/marketplace.json")), read(&root.join("site/modules.json")));
    let pairs = |m: &str| -> Vec<&str> { facts[m]["pairs_with"].as_array().into_iter().flatten().filter_map(Value::as_str).collect() };
    let names: Vec<&str> = market["plugins"].as_array().into_iter().flatten().filter_map(|p| p["name"].as_str()).collect();
    let all = market["plugins"].as_array().into_iter().flatten().map(|p| {
        let name = p["name"].as_str().expect("a published module has a name");
        let at = root.join("plugins").join(name);
        let rules = at.join("extends.json");
        println!("cargo:rerun-if-changed={}", rules.display());
        let rules = if rules.is_file() { read(&rules) } else { Value::Null };
        let files: BTreeSet<&str> = rules
            .as_object()
            .into_iter()
            .flat_map(|r| r.values().filter_map(Value::as_array).flatten())
            .filter_map(|d| d["read"].as_str())
            .collect();
        // Said once in the facts, true both ways.
        let goes: Vec<&str> = names.iter().copied().filter(|n| pairs(name).contains(n) || pairs(n).contains(&name)).collect();
        json!({ "module": name, "version": p["version"], "rules": files.len(), "goes": goes, "studio": read(&at.join("studio.json")) })
    });
    let out = std::env::var("OUT_DIR").expect("Cargo gives a build script its folder");
    std::fs::write(Path::new(&out).join("official.json"), Value::Array(all.collect()).to_string())
        .expect("Cargo's own folder can be written");
}
