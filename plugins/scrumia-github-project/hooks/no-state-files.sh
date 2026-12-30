#!/usr/bin/env bash
# Runs the `scrumia` command, which is compiled and therefore installed apart from this module.
set -euo pipefail

name=no-state-files.sh
needs=1.0.1 # the oldest `scrumia` this module accepts
words=(hook state-files) # what `scrumia` is asked when this name is run

# Nothing but the shell itself is started on the way: this runs often, and where little is installed.
here=${BASH_SOURCE[0]}
[[ $here == */* ]] || here=./$here
module=$(CDPATH='' cd -P -- "${here%/*}/.." && pwd)

# A script is this launcher, or another copy of it: it would call itself for ever.
compiled() {
  [ -f "$1" ] && [ -x "$1" ] || return 1
  local start=""
  LC_ALL=C IFS= read -r -n 2 start 2>/dev/null <"$1" || true
  [ "$start" != '#!' ]
}

candidates=()
[ -n "${SCRUMIA_BIN:-}" ] && candidates+=("$SCRUMIA_BIN")
while IFS= read -r found; do candidates+=("$found"); done < <(type -aP scrumia 2>/dev/null || true)
candidates+=("${CARGO_HOME:-${HOME:-}/.cargo}/bin/scrumia")

for binary in "${candidates[@]}"; do
  compiled "$binary" || continue
  exec "$binary" --called-from "$module" --called-as "$name" --needs "$needs" ${words[@]+"${words[@]}"} "$@"
done

# Without it the write goes on, and the person is told what nothing did: in a project composed with
# ScrumIA alone, and for such a file alone.
at=${CLAUDE_PROJECT_DIR:-$PWD}
until [ -f "$at/.scrumia/config.yaml" ]; do
  [[ $at == */* ]] || exit 0
  at=${at%/*}
done
# The file it is about, among all that Claude Code describes: the text written may name others.
named='"file_path"[[:space:]]*:[[:space:]]*"([^"]*)"'
[[ $(cat) =~ $named ]] || exit 0
file=/${BASH_REMATCH[1]//\\\\//}
[[ $file == *.[mM][dD] ]] || exit 0
echo '{"systemMessage": "scrumia-github-project: nothing checked whether this file keeps the state of the project in the repository, because the command `scrumia` is not installed on this machine. How to install it: https://github.com/tibs245/scrumia/blob/main/docs/studio.md#installing-it"}'
