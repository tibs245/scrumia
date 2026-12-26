#![allow(clippy::expect_used)] // 2026-12-26: a build that cannot go on stops here and says why; nobody runs this but Cargo.

fn main() {
    // The page is assembled by the engine, so the window and the exported copy are one interface.
    std::fs::create_dir_all("dist").expect("dist can be created");
    std::fs::write("dist/index.html", scrumia_spec::studio::page(None).expect("the page assembles")).expect("dist can be written");
    println!("cargo:rerun-if-changed=../ui/index.html");
    println!("cargo:rerun-if-changed=../../design/tokens.css");
    tauri_build::build();
}
