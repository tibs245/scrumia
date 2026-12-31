#![allow(clippy::expect_used)] // 2026-12-26: a build that cannot go on stops here and says why; nobody runs this but Cargo.

fn main() {
    // The page is assembled by the engine, so the window and the exported copy are one interface.
    std::fs::create_dir_all("dist").expect("dist can be created");
    std::fs::write("dist/index.html", scrumia_spec::studio::page(None).expect("the page assembles")).expect("dist can be written");
    println!("cargo:rerun-if-changed=../ui/index.html");
    println!("cargo:rerun-if-changed=../../design/tokens.css");
    dated();
    tauri_build::build();
}

/// The day of the last commit, which the window shows. Without git or its history, no day is said.
fn dated() {
    let said = std::process::Command::new("git").args(["log", "-1", "--format=%cs"]).output();
    let day = said.ok().filter(|o| o.status.success()).and_then(|o| String::from_utf8(o.stdout).ok()).unwrap_or_default();
    println!("cargo:rustc-env=SCRUMIA_DATED={}", day.trim());
    // Only when it is there: a file that is not would have the window built again each time.
    let log = "../../.git/logs/HEAD";
    if std::path::Path::new(log).is_file() {
        println!("cargo:rerun-if-changed={log}");
    }
}
