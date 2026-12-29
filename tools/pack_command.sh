#!/usr/bin/env bash
# Packs `scrumia` for the system this runs on, then runs what the archive holds:
# tools/pack_command.sh <name of the system> <folder that receives the archive>
set -euo pipefail

name=$1
mkdir -p "$2"
out=$(cd "$2" && pwd)
cd "$(dirname "$0")/../studio"
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
mkdir "$work/packed" "$work/opened"
programs=(scrumia scrumia-spec)

build() { cargo build --release --locked -p scrumia -p scrumia-spec "$@"; }

case "$(uname -s)" in
  Darwin)
    for t in x86_64-apple-darwin aarch64-apple-darwin; do build --target "$t"; done
    for p in "${programs[@]}"; do
      lipo -create -output "$work/packed/$p" "target/x86_64-apple-darwin/release/$p" "target/aarch64-apple-darwin/release/$p"
      lipo -info "$work/packed/$p"
    done
    ;;
  MINGW* | MSYS*)
    build
    programs=("${programs[@]/%/.exe}")
    for p in "${programs[@]}"; do cp "target/release/$p" "$work/packed/"; done
    ;;
  *)
    build
    for p in "${programs[@]}"; do cp "target/release/$p" "$work/packed/"; done
    ;;
esac

if [[ $name == windows-* ]]; then
  archive=$out/scrumia-$name.zip
  rm -f "$archive"
  (cd "$work/packed" && 7z a "$archive" "${programs[@]}" >/dev/null)
  (cd "$work/opened" && 7z x "$archive" >/dev/null)
else
  archive=$out/scrumia-$name.tar.gz
  tar -czf "$archive" -C "$work/packed" "${programs[@]}"
  tar -xzf "$archive" -C "$work/opened"
fi

cd ..
version=$(sed -n 's/^version = "\(.*\)"/\1/p' studio/Cargo.toml | head -1)
said=$("$work/opened/scrumia" --version | tr -d '\r')
[ "$said" = "scrumia $version" ] || { echo "The archive answers \`$said\`, and studio/Cargo.toml says $version" >&2; exit 1; }
"$work/opened/scrumia" spec list >"$work/one"
"$work/opened/scrumia-spec" list >"$work/other"
[ -s "$work/one" ] && cmp "$work/one" "$work/other"
echo "$archive: $said"
