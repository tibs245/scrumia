#![allow(clippy::unwrap_used)] // 2026-12-30: a test that cannot go on fails here, helpers included.

//! What another library relies on: a project is read from its folder, without the command line
//! and without the working directory being that project.

use composition::report::{self, Names};
use composition::{accept, Composition, Configuration, Location, Nest, Place, Refused, State, Unreadable};
use serde_json::json;
use std::path::{Path, PathBuf};

/// A project and the modules around it, gone with the test.
struct Shop(PathBuf);

impl Drop for Shop {
    fn drop(&mut self) {
        let _ = std::fs::remove_dir_all(&self.0);
    }
}

fn write(path: &Path, text: &str) {
    std::fs::create_dir_all(path.parent().unwrap()).unwrap();
    std::fs::write(path, text).unwrap();
}

impl Shop {
    fn of(name: &str, config: &str) -> Self {
        let root = std::env::temp_dir().join(format!("composition-{name}-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&root);
        write(&root.join("shop/.scrumia/config.yaml"), config);
        Self(root)
    }

    /// Published, and bringing one rule to `implement`.
    fn module(&self, folder: &str, repository: &str) -> PathBuf {
        let root = self.0.join(folder);
        let name = root.file_name().unwrap().to_str().unwrap().to_string();
        write(&root.join(".claude-plugin/plugin.json"), &json!({"name": name, "version": "1.0.0", "repository": repository}).to_string());
        write(&root.join("extends.json"), &json!({"implement": [{"name": folder, "read": "rule.md"}]}).to_string());
        write(&root.join("rule.md"), "A rule.");
        write(&root.join("registers.json"), r#"{"implement": {"skill": "build"}}"#);
        std::fs::create_dir_all(root.join("bin")).unwrap();
        root
    }

    /// Nothing of this machine is read: not its modules, not its marketplaces.
    fn place(&self) -> Place {
        let root = self.0.join("shop");
        Place {
            config: ".scrumia/config.yaml".into(),
            local: ".scrumia/config.local.yaml".into(),
            rules: ".scrumia/extends.json".into(),
            checkouts: None,
            shared: None,
            path: "".into(),
            plugins: Some(self.0.join("plugins")),
            settings: ".claude/settings.json".into(),
            root,
        }
    }

    fn with_checkouts(&self) -> Place {
        Place { checkouts: Some(self.0.join("modules")), ..self.place() }
    }
}

fn rules(composition: &Composition) -> Vec<String> {
    composition.rules("implement", "").into_iter().map(|r| r.name).collect()
}

const OURS: &str = "tibs245/scrumia";

#[test]
fn a_project_is_read_from_its_folder() {
    let shop = Shop::of("folder", "modules: {tibs245/scrumia:specs: , local:shop: , acme/tools:gone: }\n");
    shop.module("modules/specs", "https://github.com/tibs245/scrumia");
    shop.module("shop/.scrumia/modules/shop", "");
    let read = Composition::read(&shop.with_checkouts()).unwrap();
    let states: Vec<_> = read.bindings().into_iter().map(|b| (b.module, b.state)).collect();
    assert_eq!(states, [("specs".into(), State::Resolved), ("shop".into(), State::Resolved), ("gone".into(), State::Absent)]);
    let rules = read.rules("implement", "");
    assert_eq!(rules.iter().map(|r| r.location).collect::<Vec<_>>(), [Location::Local, Location::Marketplace]);
}

/// mechanism/find-a-module.found-without-a-session, mechanism/command-line.same-outside-a-session
#[cfg(unix)]
#[test]
fn outside_a_session_claude_code_says_where_the_modules_are() {
    use std::os::unix::fs::PermissionsExt;
    let shop = Shop::of("session", "modules: {tibs245/scrumia:specs: , tibs245/scrumia:teams: , tibs245/scrumia:off: }\n");
    let [specs, older, teams, off] =
        ["cache/specs/2/specs", "cache/specs/1/specs", "cache/teams", "cache/off"].map(|folder| shop.module(folder, OURS));
    let project = shop.0.join("shop");
    let listed = json!([
        {"id": "specs@m", "enabled": true, "scope": "user", "installPath": older},
        {"id": "specs@m", "enabled": true, "scope": "project", "projectPath": project, "installPath": specs},
        {"id": "teams@m", "enabled": true, "scope": "user", "installPath": teams},
        {"id": "off@m", "enabled": false, "scope": "project", "projectPath": project, "installPath": off}
    ]);
    let programs = shop.0.join("programs");
    write(&programs.join("claude"), &format!("#!/bin/sh\n[ \"$*\" = 'plugin list --json' ] && printf '%s' '{listed}'\n"));
    std::fs::set_permissions(programs.join("claude"), std::fs::Permissions::from_mode(0o755)).unwrap();

    let outside = Composition::read(&Place { path: programs.clone().into(), ..shop.place() }).unwrap();
    // A session puts the folders of the same modules on `PATH`, where Claude Code is too.
    let path = std::env::join_paths([specs.join("bin"), teams.join("bin"), programs.clone()]).unwrap();
    let within = Composition::read(&Place { path, ..shop.place() }).unwrap();
    assert_eq!(rules(&outside), ["cache/specs/2/specs", "cache/teams"]);
    assert_eq!(outside.rules("implement", ""), within.rules("implement", ""));

    // A person who types `scrumia-extends` put the folder of one module there, and is in no session.
    let path = std::env::join_paths([teams.join("bin"), programs]).unwrap();
    let typed = Composition::read(&Place { path, ..shop.place() }).unwrap();
    assert_eq!(typed.rules("implement", ""), within.rules("implement", ""));

    let alone = Composition::read(&shop.place()).unwrap();
    assert!(alone.notes.iter().any(|n| n.contains("did not answer")), "{:?}", alone.notes);
    assert!(alone.bindings().iter().all(|b| b.state == State::Absent));
    assert!(alone.unlisted && !outside.unlisted && !within.unlisted);
}

/// mechanism/find-a-module.a-partial-path
#[cfg(unix)]
#[test]
fn a_module_the_path_does_not_lead_to_is_looked_for_or_named() {
    use std::os::unix::fs::PermissionsExt;
    let shop = Shop::of("partial", "modules: {tibs245/scrumia:specs: , tibs245/scrumia:teams: }\napps: [{name: site, path: site, modules: {tibs245/scrumia:design: }}]\n");
    let [specs, teams, fork, design, tokens] =
        ["cache/specs", "cache/teams", "fork/design", "cache/design", "cache/tokens"].map(|folder| shop.module(folder, OURS));
    let signed =
        |name: &str, repository: &str, brings: &[&str]| json!({"name": name, "repository": repository, "dependencies": brings}).to_string();
    write(&fork.join(".claude-plugin/plugin.json"), &signed("design", "acme/fork", &[]));
    write(&design.join(".claude-plugin/plugin.json"), &signed("design", OURS, &["tokens"]));
    let namesake = shop.module("fork/tokens", "acme/fork");
    let read = |listed: &[&PathBuf], on_path: &[&PathBuf]| {
        let listed: Vec<_> = listed.iter().map(|p| json!({"id": p, "enabled": true, "scope": "user", "installPath": p})).collect();
        let programs = shop.0.join("programs");
        let asked = shop.0.join("asked");
        let _ = std::fs::remove_file(&asked);
        write(&programs.join("claude"), &format!("#!/bin/sh\n: > '{}'\nprintf '%s' '{}'\n", asked.display(), json!(listed)));
        std::fs::set_permissions(programs.join("claude"), std::fs::Permissions::from_mode(0o755)).unwrap();
        let path = std::env::join_paths(on_path.iter().map(|p| p.join("bin")).chain([programs])).unwrap();
        let read = Composition::read(&Place { path, ..shop.place() }).unwrap();
        let absent: Vec<_> = read.bindings().into_iter().filter(|b| b.state == State::Absent).map(|b| b.module).collect();
        (absent, asked.exists())
    };
    let every = [&specs, &teams, &design, &tokens];
    // Two put there by hand look like a session, and a fork is not the module that is declared.
    assert_eq!(read(&every, &[&specs, &teams, &fork]), (vec![], true));
    // Only the list says that `design` brings `tokens`, and a namesake is not that one either.
    assert_eq!(read(&every, &[&specs, &teams, &namesake]), (vec![], true));
    // What comes with a declared module counts as declared.
    assert_eq!(read(&every, &[&specs, &teams, &design]), (vec![], true));
    assert_eq!(read(&every, &every), (vec![], false), "a whole session asks nobody");
    assert_eq!(read(&[], &[&specs, &teams, &design]), (vec!["tokens".to_string()], true));

    let path = std::env::join_paths([specs.join("bin"), teams.join("bin")]).unwrap();
    let silent = Composition::read(&Place { path, ..shop.place() }).unwrap();
    assert!(silent.notes.iter().any(|n| n.contains("did not answer") && n.contains("`tibs245/scrumia:design`")), "{:?}", silent.notes);
}

#[test]
fn the_settings_alone_need_no_module() {
    let shop = Shop::of("settings", "project: {repo: me/shop}\nsettings: {language: fr, old: {a: 1}}\nmodules:\n  a/b:c: {params: {a: 2, b: [1]}}\napps:\n  - {name: site, path: site, modules: {a/b:c: {params: {b: [2]}}}}\n  - {name: deep, path: site/deep}\n");
    write(&shop.0.join("shop/.scrumia/config.local.yaml"), "settings: {language: en}\n");
    let read = Configuration::read(&shop.place()).unwrap();
    assert_eq!((read.repository(), read.app_of("site/deep/a.ts"), read.app_of("sites/a.ts")), ("me/shop", Some("deep"), None));
    let resolved = read.settings("a/b:c", "site", &[Nest::read("old").unwrap()]).unwrap();
    assert_eq!(json!(resolved.settings), json!({"a": 2, "language": "en", "b": [2]}));
    assert_eq!(resolved.layers, ["settings:", "params: of a/b:c", "params: of a/b:c in app site", ".scrumia/config.local.yaml"]);
}

/// feature/modular-composition.paths-outside-apps-are-declared
#[test]
fn what_is_no_app_is_listed_when_the_project_says_so() {
    let status = |config: &str| {
        let shop = Shop::of(&format!("extra-{}", config.len()), config);
        let look = report::Look { name: "status".into(), width: 80, colour: false };
        let read = Configuration::read(&shop.place()).unwrap();
        let drawn = report::status(&shop.place(), &look, Names::COMMAND).unwrap();
        (read.extra_paths().join(" "), format!("{:?}", drawn.lines).contains("Part of the product, and no app: docs, prompts"))
    };
    assert_eq!(status("project: {name: shop, extra_paths: [docs, prompts]}\nmodules: {}\n"), ("docs prompts".into(), true));
    assert_eq!(status("project: {name: shop}\nmodules: {}\n"), (String::new(), false));

    let shop = Shop::of("lone-word", "project: {extra_paths: docs}\nmodules: {}\n");
    let read = Configuration::read(&shop.place()).unwrap();
    assert!(read.notes.iter().any(|n| n.contains("project.extra_paths takes a list")), "{:?}", read.notes);
}

/// Before the command, a value that is no mapping was answered with nothing and a success.
#[test]
fn settings_that_are_no_mapping_are_an_error() {
    let shop = Shop::of("wrong", "settings: 3\nmodules: {a/b:c: {params: hello}}\n");
    let read = Configuration::read(&shop.place()).unwrap();
    assert!(matches!(read.settings("", "", &[]), Err(Unreadable::NotSettings(_))));
}

#[test]
fn a_module_counts_once_a_person_has_read_it_as_it_is() {
    let shop = Shop::of("read", "modules: {acme/tools:review: }\n");
    let module = shop.module("modules/review", "acme/tools");
    let read = || Composition::read(&shop.with_checkouts()).unwrap();
    let (key, before) = ("acme/tools:review", read());
    assert_eq!((rules(&before), before.unread.len()), (vec![], 1));
    assert_eq!(accept(&before, key, " \n", None, "2026-12-30"), Err(Refused::NoWords));
    assert_eq!(accept(&before, "a/b:c", "yes", None, "2026-12-30"), Err(Refused::NotWaiting("a/b:c".into())));
    assert_eq!(accept(&before, key, "yes", Some("another"), "2026-12-30"), Err(Refused::Changed(key.into())));

    accept(&before, key, "I read\n it", Some(&before.unread[0].mark), "2026-12-30").unwrap();
    assert_eq!(rules(&read()), ["modules/review"]);

    write(&module.join("rule.md"), "Something else.");
    let after = read();
    assert_eq!(after.unread[0].changed.iter().map(|m| (m.path.as_str(), m.is)).collect::<Vec<_>>(), [("rule.md", "changed")]);
    assert!(after.unread[0].known);
}

/// mechanism/read-a-module-first.reads-outside-what-was-read
#[test]
fn a_directive_reads_only_what_a_person_was_shown() {
    let shop = Shop::of("outside", "modules: {acme/tools:review: }\n");
    let module = shop.module("modules/review", "acme/tools");
    write(&module.join("guides/deep.md"), "Deep.");
    write(&module.join("guides/.git/kept.md"), "Not in the list.");
    write(&module.join(".git/x.md"), "Not in the list.");
    write(&module.join(".in_use/x.md"), "Not in the list.");
    write(&shop.0.join("outside.md"), "Not in the module.");
    let absolute = module.join("rule.md").display().to_string();
    let inside = ["rule.md", "./rule.md", "guides//deep.md"];
    let outside = [
        "../../outside.md",
        "../review/rule.md",
        "guides/../rule.md",
        absolute.as_str(),
        ".git/x.md",
        ".GIT/x.md",
        "guides/.git/kept.md",
        ".in_use/x.md",
        "guides",
        ".",
        "gone.md",
    ];
    let row = |read: &&str| json!({"name": read, "read": read});
    let rows: Vec<_> =
        inside.iter().chain(&outside).map(row).chain([json!({"name": "said"}), json!({"name": "list", "read": ["../a"]})]).collect();
    write(&module.join("extends.json"), &json!({"implement": rows, "review": rows}).to_string());

    let read = || Composition::read(&shop.with_checkouts()).unwrap();
    accept(&read(), "acme/tools:review", "yes", None, "2026-12-30").unwrap();
    let read = read();
    let mut kept = rules(&read);
    kept.sort();
    assert_eq!(kept, ["./rule.md", "guides//deep.md", "rule.md", "said"]);
    for path in outside {
        let said =
            read.notes.iter().filter(|n| n.contains("`acme/tools:review`") && n.contains(&format!("`{}`", path.escape_debug()))).count();
        assert_eq!(said, 1, "{path}: {:?}", read.notes);
    }
}

/// mechanism/read-a-module-first.a-link-counts-for-what-it-leads-to
#[cfg(unix)]
#[test]
fn a_link_is_read_again_when_what_it_leads_to_changes() {
    use std::os::unix::fs::symlink;
    let shop = Shop::of("link", "modules: {acme/tools:review: }\n");
    let module = shop.module("modules/review", "acme/tools");
    let outside = shop.0.join("outside/rule.md");
    write(&outside, "Before.");
    std::fs::remove_file(module.join("rule.md")).unwrap();
    symlink(&outside, module.join("rule.md")).unwrap();
    let read = || Composition::read(&shop.with_checkouts()).unwrap();
    accept(&read(), "acme/tools:review", "yes", None, "2026-12-30").unwrap();
    assert_eq!(rules(&read()), ["modules/review"]);
    write(&outside, "After.");
    let after = read();
    assert_eq!((rules(&after), after.unread[0].changed[0].path.as_str()), (vec![], "rule.md"));

    // The files behind a linked folder are not in the list: nobody can say yes to such a module.
    symlink(shop.0.join("outside"), module.join("linked")).unwrap();
    assert_eq!(read().unread[0].files, None);
}

/// A module says itself where it comes from, and only the record of Claude Code can deny it.
#[test]
fn a_module_is_not_believed_when_nothing_can_deny_it() {
    let shop = Shop::of("claim", "modules: {tibs245/scrumia:specs: }\n");
    shop.module("modules/specs", OURS);
    assert_eq!(rules(&Composition::read(&shop.with_checkouts()).unwrap()), ["modules/specs"]);
    let read = Composition::read(&Place { plugins: None, ..shop.with_checkouts() }).unwrap();
    assert_eq!((rules(&read), read.unread.len()), (vec![], 1));
}

/// The record of a yes given before the command existed, written by `scrumia-accept-module`.
#[test]
fn a_yes_given_before_still_holds() {
    let shop = Shop::of("before", "modules: {acme/tools:review: }\n");
    let module = shop.0.join("modules/review");
    write(&module.join(".claude-plugin/plugin.json"), r#"{"name": "review", "repository": "acme/tools"}"#);
    write(&module.join("a b/é.md"), "hello\n");
    let record = r#"{"acme/tools:review": {"files": {
        ".claude-plugin/plugin.json": "0b643a7020e9dd2c8584612681915a0e7d01f2d6ca941a42edfa7fdff9ab492d",
        "a b/é.md": "5891b5b522d5df086d0ff0b110fbd9d21bb4fc7163af34d08286a2e846f6be03"
    }, "read": "2026-12-28", "said": "yes"}}"#;
    write(&shop.0.join("shop/.scrumia/read-modules.json"), record);
    assert_eq!(Composition::read(&shop.with_checkouts()).unwrap().unread, []);
}

#[test]
fn a_report_names_the_command_it_was_asked_by() {
    let shop = Shop::of("names", "modules: {acme/tools:review: }\n");
    shop.module("modules/review", "acme/tools");
    let read = Composition::read(&shop.with_checkouts()).unwrap();
    for names in [Names::COMMAND, Names::FORMER] {
        let said = format!("{:?}", report::unread(&read, false, names));
        assert!(said.contains(&format!("{} acme/tools:review", names.accept)), "{said}");
    }
}
