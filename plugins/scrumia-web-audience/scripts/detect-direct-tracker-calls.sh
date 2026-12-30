#!/usr/bin/env bash
# Runs the `scrumia` command, which is compiled and therefore installed apart from this module.
set -euo pipefail

name=detect-direct-tracker-calls.sh
needs=1.1.0 # the oldest `scrumia` this module accepts
words=(detect web-audience) # what `scrumia` is asked when this name is run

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

[ -z "${SCRUMIA_BIN:-}" ] || echo "$name: SCRUMIA_BIN is $SCRUMIA_BIN, which is not a program built for this machine." >&2
echo "$name: the command \`scrumia\` is not installed on this machine. Download it, and put it in a folder of the PATH:

  https://github.com/tibs245/scrumia/releases/latest

or, with Rust and Node 22 on this machine:

  cargo install --git https://github.com/tibs245/scrumia scrumia

or point SCRUMIA_BIN at a build of it. How, for each system: https://github.com/tibs245/scrumia/blob/main/docs/studio.md#installing-it" >&2
exit 127
