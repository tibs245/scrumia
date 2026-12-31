//! A link to what one person reads, for another who has the studio. It names the project by the
//! address of its repository, which is the same for everyone, where a folder is not.

use crate::workspace::Repo;
use crate::{git::git, projects, workspace};
use serde::Serialize;
use std::ffi::OsString;
use std::path::{Path, PathBuf};

const START: &str = "scrumia://";

#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Link {
    /// `github.com/acme/shop`: no way in and no secret, whatever the remote says.
    pub project: String,
    /// Where the specs are in the repository, `` or `docs/`.
    pub folder: String,
    /// None on the branch everyone starts from.
    pub branch: Option<String>,
    /// The page of the studio, `brick/feature/roadmap`.
    pub at: String,
}

/// Where a link leads on this machine, and what stands between the person and it.
#[derive(Debug, Default, PartialEq, Serialize)]
pub struct Followed {
    pub project: String,
    pub address: String,
    pub at: String,
    pub branch: Option<String>,
    /// The folder of the project here, when it was opened once.
    pub root: Option<PathBuf>,
    pub name: Option<String>,
    pub open: bool,
    /// The branch in use there.
    pub on: Option<String>,
    /// Whether the branch of the link exists, here or on the server.
    pub known: bool,
    pub behind: usize,
    /// Why the server was not asked: the rest is then as last heard of.
    pub offline: Option<String>,
}

impl Link {
    pub fn write(&self) -> String {
        let more = [("in", self.folder.as_str()), ("branch", self.branch.as_deref().unwrap_or_default()), ("at", &self.at)];
        let more: Vec<String> = more.iter().filter(|(_, v)| !v.is_empty()).map(|(k, v)| format!("{k}={}", escaped(v))).collect();
        format!("{START}{}{}{}", self.project, if more.is_empty() { "" } else { "?" }, more.join("&"))
    }

    pub fn read(text: &str) -> Result<Self, String> {
        let wrong = || "This is not a link made by the studio, or a part of it is missing.".to_string();
        let (project, more) = text.trim().strip_prefix(START).map(|t| t.split_once('?').unwrap_or((t, ""))).ok_or_else(wrong)?;
        let project = plain(project).ok_or_else(wrong)?;
        let mut link = Link { project, folder: String::new(), branch: None, at: String::new() };
        for (key, value) in more.split('&').filter_map(|p| p.split_once('=')) {
            let value = unescaped(value).filter(|v| !v.chars().any(char::is_control)).ok_or_else(wrong)?;
            match key {
                "in" => link.folder = value,
                "branch" => link.branch = Some(value),
                "at" => link.at = value,
                _ => {}
            }
        }
        Ok(link)
    }

    fn leads_to(&self, root: &Path) -> bool {
        let found = Repo::open(root).ok().and_then(|repo| Some((of(root)?, repo.prefix)));
        found.is_some_and(|(project, folder)| project.eq_ignore_ascii_case(&self.project) && folder == self.folder)
    }
}

/// The link the system gives the program when one is clicked. It comes from any page of the web:
/// it is only recognised here, and read as any other before it leads anywhere.
pub fn given(args: impl IntoIterator<Item = OsString>) -> Option<String> {
    args.into_iter().next()?.into_string().ok().filter(|a| a.starts_with(START))
}

/// The link to one page of the studio, as this project is now.
pub fn share(root: &Path, at: &str) -> Result<String, String> {
    let repo = Repo::open(root)?;
    repo.shared()?;
    let project = of(root).ok_or("The `origin` of this project is not an address others can reach.")?;
    let branch = repo.branch.filter(|b| repo.main.as_ref() != Some(b));
    Ok(Link { project, folder: repo.prefix, branch, at: at.into() }.write())
}

/// Finds the project among those the person opened, the one on screen first. Nothing is
/// changed: the server is only asked what is new, and only for the project on screen.
pub fn follow(list: &Path, open: Option<&Path>, text: &str) -> Result<Followed, String> {
    let link = Link::read(text)?;
    let known = projects::projects(list, open)?;
    let all = open.map(PathBuf::from).into_iter().chain(known.into_iter().filter(|p| p.here && !p.open).map(|p| p.root));
    let root = all.into_iter().find(|r| link.leads_to(r));
    let project = link.project.rsplit('/').next().unwrap_or_default().into();
    let mut out =
        Followed { project, address: format!("https://{}", link.project), at: link.at, branch: link.branch, ..Followed::default() };
    let Some(root) = root else { return Ok(out) };
    out.name = Some(projects::name(&root));
    out.open = open == Some(root.as_path());
    if out.open {
        out.offline = Repo::open(&root)?.fetch().err();
        let now = workspace::workspace(&root)?;
        // A link that names no branch was made on the main one.
        out.branch = out.branch.or_else(|| now.main.clone());
        let same = out.branch == now.branch;
        out.behind = if same { now.behind } else { 0 };
        out.known = match &out.branch {
            Some(b) => Repo::open(&root)?.has(b),
            None => true,
        };
        out.on = now.branch;
    }
    out.root = Some(root);
    Ok(out)
}

fn of(root: &Path) -> Option<String> {
    address(git(root, &["config", "--get", "remote.origin.url"]).ok()?.trim())
}

/// `git@host:acme/shop.git`, `ssh://git@host:22/acme/shop` and `https://key@host/acme/shop.git` are one project.
/// The server the project is sent to, and its place there. What the person wrote may be a name of
/// their own, that their git or their ssh knows how to read.
pub(crate) fn server(root: &Path) -> Option<(String, String)> {
    let said = |args: &[&str]| git(root, args).ok().map(|s| s.trim().to_string());
    let written = said(&["config", "--get", "remote.origin.url"])?;
    let read = |remote: &str| address(remote)?.split_once('/').map(|(h, p)| (h.to_string(), p.to_string()));
    let found = read(&written).or_else(|| read(&said(&["remote", "get-url", "origin"])?)).or_else(|| {
        let (nick, path) = written.trim_start_matches("ssh://").split_once([':', '/'])?;
        let nick = nick.rsplit('@').next().filter(|n| n.len() > 1 && !n.starts_with('-'))?;
        let out = crate::tools::command("ssh").current_dir(std::env::temp_dir()).args(["-G", nick]).output().ok()?;
        let said = String::from_utf8_lossy(&out.stdout);
        let host = said.lines().find_map(|l| l.strip_prefix("hostname "))?.trim();
        read(&format!("git@{host}:{path}"))
    })?;
    Some(if found.0 == "ssh.github.com" { ("github.com".into(), found.1) } else { found })
}

fn address(remote: &str) -> Option<String> {
    let (rest, port) = match remote.split_once("://") {
        Some(("https" | "http" | "ssh" | "git", rest)) => (rest.to_string(), true),
        Some(_) => return None,
        None => (remote.replacen(':', "/", 1), false),
    };
    // Without a scheme, only `host:path` is a server; a folder is not.
    if !port && !remote.split('/').next().is_some_and(|first| first.contains(':') && first.find(':') > Some(1)) {
        return None;
    }
    let (host, path) = rest.split_once('/')?;
    let host = host.rsplit('@').next()?;
    let host = if port { host.split(':').next()? } else { host };
    let path = path.trim_matches('/');
    plain(&format!("{}/{}", host.to_lowercase(), path.strip_suffix(".git").unwrap_or(path)))
}

/// Opened in a browser as it stands, so nothing in it may mean anything but a host and a path.
fn plain(project: &str) -> Option<String> {
    let project = project.trim_end_matches('/');
    let fine = |part: &str| {
        !part.is_empty() && !part.starts_with(['.', '-']) && part.chars().all(|c| c.is_ascii_alphanumeric() || "._-~".contains(c))
    };
    let host = project.split('/').next()?;
    (host.contains('.') && project.contains('/') && project.split('/').all(fine)).then(|| project.into())
}

fn escaped(text: &str) -> String {
    text.bytes()
        .map(|b| if b.is_ascii_alphanumeric() || b"-._~/".contains(&b) { char::from(b).to_string() } else { format!("%{b:02X}") })
        .collect()
}

fn unescaped(text: &str) -> Option<String> {
    let mut out = vec![];
    let mut bytes = text.bytes();
    while let Some(b) = bytes.next() {
        out.push(if b == b'%' {
            let two = [bytes.next()?, bytes.next()?];
            u8::from_str_radix(std::str::from_utf8(&two).ok()?, 16).ok()?
        } else {
            b
        });
    }
    String::from_utf8(out).ok()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_project_has_one_name_however_it_is_reached_and_no_secret() {
        for remote in [
            "git@GitHub.com:acme/shop.git",
            "https://github.com/acme/shop",
            "https://me:s3cret@github.com/acme/shop.git/",
            "ssh://git@github.com:22/acme/shop.git",
        ] {
            assert_eq!(address(remote).as_deref(), Some("github.com/acme/shop"), "{remote}");
        }
        for remote in [
            "/srv/origin.git",
            "../origin.git",
            "origin.git",
            "C:/work/shop",
            "file:///srv/shop",
            "https://localhost/shop",
            "https://a.org/x y",
        ] {
            assert_eq!(address(remote), None, "{remote}");
        }
    }

    #[test]
    fn a_link_given_by_the_system_is_told_from_a_folder() {
        let given = |args: &[&str]| given(args.iter().map(OsString::from));
        assert_eq!(given(&["scrumia://github.com/acme/shop?at=todo"]).as_deref(), Some("scrumia://github.com/acme/shop?at=todo"));
        assert_eq!(given(&["/home/ana/shop"]), None);
        assert_eq!(given(&["/home/ana/shop", "scrumia://github.com/acme/shop"]), None);
        assert_eq!(given(&[]), None);
    }

    #[test]
    fn a_link_reads_back_as_it_was_written() {
        let link = Link {
            project: "github.com/acme/shop".into(),
            folder: "docs/".into(),
            branch: Some("été & more".into()),
            at: "decision/how-100%".into(),
        };
        assert_eq!(Link::read(&format!(" {}\n", link.write())), Ok(link));
        let home = Link { project: "github.com/acme/shop".into(), folder: String::new(), branch: None, at: String::new() };
        assert_eq!(home.write(), "scrumia://github.com/acme/shop");
        for wrong in [
            "https://github.com/acme/shop",
            "scrumia://",
            "scrumia://me@evil.org/x",
            "scrumia://github.com/../x",
            "scrumia://github.com/a?at=%0A",
            "scrumia://github.com/a?at=%z",
        ] {
            assert!(Link::read(wrong).is_err(), "{wrong}");
        }
    }
}
