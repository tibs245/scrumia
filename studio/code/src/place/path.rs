//! Paths as git and an import write them, with `/` on every system.

/// `rel` read from `base`, with its `.` and `..` followed.
pub fn join(base: &str, rel: &str) -> String {
    if let Some(from_the_top) = rel.strip_prefix('/') {
        return format!("/{}", join("", from_the_top));
    }
    let mut path = base.to_string();
    for part in rel.split('/').filter(|part| !matches!(*part, "" | ".")) {
        if part == ".." && !path.is_empty() && name(&path) != ".." {
            path.truncate(folder(&path).len());
            continue;
        }
        if !path.is_empty() {
            path.push('/');
        }
        path.push_str(part);
    }
    path
}

/// Empty for what is at the top.
pub fn folder(path: &str) -> &str {
    path.rsplit_once('/').map_or("", |(folder, _)| folder)
}

pub fn name(path: &str) -> &str {
    path.rsplit_once('/').map_or(path, |(_, name)| name)
}

/// The path without its extension, and the extension with its dot. `.gitignore` has none.
pub fn split(path: &str) -> (&str, &str) {
    let own = name(path);
    let visible = own.trim_start_matches('.');
    let at = visible.rfind('.').map_or(path.len(), |dot| path.len() - visible.len() + dot);
    path.split_at(at)
}

/// What is in a folder, itself included; everything is in the top one.
pub fn within(path: &str, folder: &str) -> bool {
    folder.is_empty() || path.strip_prefix(folder).is_some_and(|rest| rest.is_empty() || rest.starts_with('/'))
}

/// The closest folder that holds them all.
pub fn common(folders: &[&str]) -> String {
    let Some((first, others)) = folders.split_first() else { return String::new() };
    let mut shared = *first;
    while !others.iter().all(|other| within(other, shared)) {
        shared = folder(shared);
    }
    shared.into()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_path_is_followed_from_a_folder() {
        for (base, rel, found) in [
            ("/p/a", "../b/./x", "/p/b/x"),
            ("/p/a", "..", "/p"),
            ("C:/p/a", "../x", "C:/p/x"),
            ("", "ui/", "ui"),
            ("", ".", ""),
            ("", "../ui", "../ui"),
            ("/p", "/q/x", "/q/x"),
        ] {
            assert_eq!(join(base, rel), found, "{rel} from {base}");
        }
    }

    #[test]
    fn an_extension_is_the_last_one_and_a_hidden_file_has_none() {
        assert_eq!(split("a.b/x.d.ts"), ("a.b/x.d", ".ts"));
        assert_eq!(split("a.b/x"), ("a.b/x", ""));
        assert_eq!(split("a/.gitignore"), ("a/.gitignore", ""));
    }

    #[test]
    fn folders_share_the_closest_one_above_whole_names() {
        assert_eq!(common(&["a/b/c", "a/b"]), "a/b");
        assert_eq!(common(&["a/bc", "a/b"]), "a");
        assert_eq!(common(&["a", "b"]), "");
    }
}
