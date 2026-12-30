#![allow(clippy::unwrap_used)] // 2026-12-30: a test that cannot go on fails here, helpers included.

//! What a person is told of a project: which check fails, and what is missing with what repairs it.

use checkup::{check, doctor, Checked, Command, Diagnosis, Need, State};
use composition::Place;
use serde_json::json;
use std::path::{Path, PathBuf};

/// A project and the programs around it, gone with the test.
struct Shop(PathBuf);

impl Drop for Shop {
    fn drop(&mut self) {
        let _ = std::fs::remove_dir_all(&self.0);
    }
}

const CONFIG: &str = ".scrumia/config.yaml";
/// What a module has to say of itself, whatever it says.
const SECTIONS: &str = "\n## What it answers\n\nA till.\n\n## What it refuses\n\nCards.\n\n## What it ships\n\nNothing.\n";
const SOUND: &str = "project: {name: Shop, repo: acme/shop}\nmodules: {\"local:till\": }\n";

impl Shop {
    /// Its one module, held in the project, is as it should be.
    fn of(name: &str) -> Self {
        let root = std::env::temp_dir().join(format!("checkup-{name}-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&root);
        let shop = Self(root);
        shop.write(CONFIG, SOUND);
        shop.module("till", &json!({}));
        shop
    }

    fn write(&self, path: &str, text: &str) {
        let at = self.0.join(path);
        std::fs::create_dir_all(at.parent().unwrap()).unwrap();
        std::fs::write(at, text).unwrap();
    }

    fn module(&self, name: &str, extends: &serde_json::Value) {
        let folder = format!(".scrumia/modules/{name}");
        let manifest = json!({"name": name, "version": "1.0.0", "description": "The till"});
        self.write(&format!("{folder}/.claude-plugin/plugin.json"), &manifest.to_string());
        self.write(&format!("{folder}/README.md"), &format!("# {name}\n{SECTIONS}"));
        self.write(&format!("{folder}/bin/.gitkeep"), "");
        if extends.as_object().is_some_and(|e| !e.is_empty()) {
            self.write(&format!("{folder}/extends.json"), &extends.to_string());
        }
    }

    /// Nothing of this machine is read but the programs this shop has.
    fn place(&self) -> Place {
        Place {
            root: self.0.clone(),
            config: CONFIG.into(),
            local: ".scrumia/config.local.yaml".into(),
            rules: ".scrumia/extends.json".into(),
            checkouts: None,
            shared: None,
            path: self.0.join("programs").into(),
            plugins: Some(self.0.join("plugins")),
            settings: ".claude/settings.json".into(),
        }
    }

    fn checked(&self) -> Checked {
        check(&self.place())
    }

    fn state(&self, name: &str) -> State {
        self.checked().checks.into_iter().find(|c| c.name == name).unwrap().state
    }
}

/// mechanism/command-line.one-check-fails
#[test]
fn a_check_that_fails_is_named_with_what_to_run_next() {
    let shop = Shop::of("fails");
    // Composition: rules for a register nobody opens. Claims: a module nobody names. Specs: a link
    // to nothing. Modules: a manifest without its description.
    let sound = shop.checked();
    assert!(sound.checks.iter().all(|c| c.state != State::Failed), "{}", sound.text());
    shop.write("CLAUDE.md", "This project has `till`.\n");
    shop.write("specs/bricks/feature/pay.md", "# Pay\n\n- uses: data/nowhere\n\n## Why\n\n- `value`: One pays.\n");
    shop.write(".scrumia/modules/till/extends.json", &json!({"nowhere": [{"name": "Rule", "read": "rule.md"}]}).to_string());
    shop.write(CONFIG, "project: {name: Shop, repo: acme/shop}\nmodules: {\"local:till\": , \"shared:stock\": }\n");
    let failed = shop.checked();
    assert!(!failed.ok);
    for (name, wanted, next) in [
        ("composition", "'nowhere'", "scrumia doctor"),
        ("claims", "`shared:stock`", "scrumia doctor"),
        ("specs", "data/nowhere", "scrumia spec check"),
        ("modules", "till: ", "scrumia module check "),
    ] {
        let part = failed.checks.iter().find(|c| c.name == name).unwrap();
        assert_eq!(part.state, State::Failed, "{name}: {}", failed.text());
        assert!(part.problems.iter().any(|p| p.contains(wanted)), "{name}: {:?}", part.problems);
        assert!(part.next.as_ref().unwrap().starts_with(next), "{:?}", part.next);
    }
    let told: serde_json::Value = serde_json::from_str(&failed.json()).unwrap();
    assert_eq!((&told["ok"], &told["checks"][0]["state"]), (&json!(false), &json!("failed")));
}

/// mechanism/command-line.nothing-to-check
#[test]
fn what_the_project_has_nothing_of_is_skipped() {
    let shop = Shop::of("skipped");
    std::fs::remove_dir_all(shop.0.join(".scrumia/modules")).unwrap();
    for name in ["claims", "specs", "modules"] {
        assert_eq!(shop.state(name), State::Skipped, "{name}");
    }
    assert!(shop.checked().ok);
}

/// mechanism/command-line.one-check-fails
#[test]
fn a_composition_that_cannot_be_read_does_not_stop_the_other_checks() {
    let shop = Shop::of("unreadable");
    shop.write(CONFIG, "modules: [\n");
    assert_eq!((shop.state("composition"), shop.state("claims"), shop.state("modules")), (State::Failed, State::Skipped, State::Passed));
    assert!(!shop.checked().ok);
}

/// Modules a project publishes are its own as well, and those it lists from elsewhere are not.
#[test]
fn the_modules_a_project_publishes_are_checked() {
    let shop = Shop::of("publishes");
    let elsewhere = json!({"source": "github", "repo": "acme/other"});
    let all = json!({"plugins": [{"name": "stock", "source": "./plugins/stock"}, {"name": "other", "source": elsewhere}]});
    shop.write(".claude-plugin/marketplace.json", &all.to_string());
    let part = shop.checked().checks.pop().unwrap();
    assert_eq!(part.state, State::Failed);
    assert!(matches!(&part.problems[..], [only] if only.contains("stock")), "{:?}", part.problems);
}

/// mechanism/command-line.absent-module-checked
#[test]
fn an_absent_module_fails_only_through_what_depends_on_it() {
    let shop = Shop::of("absent");
    shop.write(CONFIG, "project: {repo: acme/shop}\nmodules: {\"local:till\": , \"local:gone\": }\n");
    assert!(shop.checked().ok, "{}", shop.checked().text());
    shop.write("CLAUDE.md", "This project has `till`.\n");
    let silent = shop.checked();
    assert_eq!((shop.state("composition"), shop.state("claims")), (State::Passed, State::Failed), "{}", silent.text());
    assert_eq!(silent.checks[1].next.as_deref(), Some("scrumia doctor"));
    shop.write("CLAUDE.md", "This project has `till`, and `local:gone` where it is.\n");
    assert!(shop.checked().ok, "{}", shop.checked().text());
    shop.module("till", &json!({"open-the-shop": [{"name": "Rule", "read": "rule.md"}]}));
    assert_eq!((shop.state("composition"), shop.state("claims")), (State::Failed, State::Passed));
    // The author of the till is not asked to correct what the missing module would settle.
    let found = doctor(&shop.place(), &Command::default());
    assert!(one(&found, "till").repair.contains("bring the missing modules here first"), "{}", found.text());
}

fn whats(found: &Diagnosis) -> Vec<&str> {
    found.missing.iter().map(|n| n.what.as_str()).collect()
}

fn one<'a>(found: &'a Diagnosis, what: &str) -> &'a Need {
    found.missing.iter().find(|n| n.what == what).unwrap_or_else(|| panic!("{}", found.text()))
}

/// mechanism/command-line.repair-is-named
#[test]
fn each_thing_that_is_missing_comes_with_why_and_what_repairs_it() {
    let shop = Shop::of("missing");
    shop.write(
        CONFIG,
        "project: {name: Shop, repo: acme/shop}\nmodules: {\"local:gone\": , \"shared:stock\": , \"acme/tools:review\": , nowhere: }\n",
    );
    let running = Command { running: Some("/built/scrumia".into()), ..Command::default() };
    let found = doctor(&shop.place(), &running);
    assert!(!found.ok);
    for (what, repair) in [
        ("scrumia", "/built/scrumia"),
        ("git", "https://git-scm.com"),
        ("local:gone", ".scrumia/modules/gone/"),
        ("shared:stock", "$SCRUMIA_SHARED_DIR/stock/"),
        ("Claude Code", "put `claude` on the PATH"),
        ("nowhere", "<source>:<module>"),
    ] {
        let need = one(&found, what);
        assert!(need.repair.contains(repair), "{what}: {need:?}");
        assert!(!need.why.is_empty() && found.text().contains(&need.repair));
    }
    // Claude Code comes in the place of what it would have named.
    assert!(one(&found, "Claude Code").why.contains("acme/tools:review"));
    assert_eq!(found.missing.len(), 6, "{:?}", whats(&found));
    assert!(found.notes.iter().any(|n| n.contains("scrumia ticket")), "{:?}", found.notes);
}

#[test]
fn without_a_configuration_that_alone_is_said_of_the_composition() {
    let shop = Shop::of("no-configuration");
    std::fs::remove_file(shop.0.join(CONFIG)).unwrap();
    let found = doctor(&shop.place(), &Command::default());
    assert_eq!(whats(&found), ["scrumia", "git", CONFIG]);
    assert!(one(&found, CONFIG).repair.contains("scrumia-init"));
}

/// The rest needs programs of its own, which are shell scripts here.
#[cfg(unix)]
mod with_programs {
    use super::*;
    use std::os::unix::fs::PermissionsExt;

    fn runs(at: &Path) {
        std::fs::set_permissions(at, std::fs::Permissions::from_mode(0o755)).unwrap();
    }

    impl Shop {
        fn program(&self, name: &str, text: &str) {
            self.write(&format!("programs/{name}"), text);
            runs(&self.0.join("programs").join(name));
        }

        /// The command, Git and Claude Code are there; `listed` is what the last one installed.
        fn equipped(&self, listed: &serde_json::Value) {
            self.program("scrumia", "\u{7f}ELF");
            self.program("git", "#!/bin/sh\n");
            self.program("claude", &format!("#!/bin/sh\necho '{listed}'\n"));
        }
    }

    #[test]
    fn nothing_is_missing_from_a_project_that_has_all() {
        let shop = Shop::of("whole");
        shop.equipped(&json!([]));
        let found = doctor(&shop.place(), &Command::default());
        assert!(found.ok && found.text().starts_with("Nothing is missing.\n"), "{}", found.text());
    }

    /// mechanism/command-line.repair-is-named
    #[test]
    fn a_module_of_a_marketplace_is_repaired_by_what_claude_code_says_of_it() {
        let shop = Shop::of("installed");
        shop.write(
            CONFIG,
            "project: {repo: acme/shop}\nmodules: {\"acme/tools:review\": , \"acme/tools:gone\": , \"acme/tools:here\": }\n",
        );
        shop.write(".claude/settings.json", &json!({"extraKnownMarketplaces": {"mine": {"source": {"repo": "acme/tools"}}}}).to_string());
        // Its folder is there and is no module, as when its files were taken away under it.
        shop.write("cache/here/README.md", "");
        let of = |name: &str| json!({"id": format!("{name}@mine"), "enabled": true, "scope": "user", "installPath": shop.0.join("cache").join(name)});
        shop.equipped(&json!([of("gone"), of("here")]));
        let found = doctor(&shop.place(), &Command::default());
        assert_eq!(found.missing.len(), 3, "{}", found.text());
        for (key, why, repair) in [
            ("acme/tools:review", "has not installed it", "claude plugin install review@mine --scope project"),
            ("acme/tools:gone", "its folder is gone", "claude plugin install gone@mine --scope project"),
            ("acme/tools:here", "it is installed", "restart the session"),
        ] {
            let need = one(&found, key);
            assert!(need.why.contains(why) && need.repair.contains(repair), "{need:?}");
        }
    }

    /// The launcher of the module is a script of the same name, and it is not the command.
    #[test]
    fn a_script_is_not_the_command() {
        let shop = Shop::of("script");
        shop.equipped(&json!([]));
        shop.program("scrumia", "#!/usr/bin/env bash\n");
        let script = shop.0.join("programs/scrumia");
        let named = Command { named: Some(script.clone()), ..Command::default() };
        let found = doctor(&shop.place(), &named);
        assert_eq!(whats(&found), ["scrumia"]);
        assert!(found.notes.iter().any(|n| n.contains("SCRUMIA_BIN") && n.contains(&script.display().to_string())), "{:?}", found.notes);
        shop.write("cargo/scrumia", "\u{7f}ELF");
        runs(&shop.0.join("cargo/scrumia"));
        assert!(doctor(&shop.place(), &Command { cargo: Some(shop.0.join("cargo")), ..Command::default() }).ok);
    }

    /// mechanism/command-line.no-tracker-is-no-fault: `scrumia ticket doctor` ends well even when the tracker does not answer.
    #[test]
    fn a_tracker_without_its_program_is_missing() {
        let shop = Shop::of("tracker");
        shop.equipped(&json!([]));
        shop.write(CONFIG, "project: {repo: acme/shop}\nmodules: {\"local:till\": , \"local:scrumia-github-project\": }\n");
        shop.module("scrumia-github-project", &json!({}));
        let found = doctor(&shop.place(), &Command::default());
        assert_eq!(whats(&found), ["the tracker"], "{}", found.text());
        assert_eq!((found.missing[0].why.as_str(), found.missing[0].repair.as_str()), ("gh not found", "install the GitHub CLI"));
    }
}
