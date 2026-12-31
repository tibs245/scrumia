#!/usr/bin/env bash
# Tests scrumia-board's read, issues, move, doctor, overlap and bugs — the criteria are named per check. `gh`
# is stubbed with a fixture: no network call, no dependency on the live board.

set -uo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# SCRUMIA_TESTED: what to run in its place, such as the binary that replaces it.
BOARD_SH="${SCRUMIA_TESTED:-$HERE/../bin/scrumia-board}"
FAILURES=0

check() {
  local name="$1" ok="$2" detail="${3:-}"
  if [ "$ok" = "true" ]; then
    echo "  ok   $name"
  else
    echo "  FAIL $name${detail:+: $detail}"
    FAILURES=$((FAILURES + 1))
  fi
}

WORKDIR=$(mktemp -d)
trap 'rm -rf "$WORKDIR"' EXIT

cat > "$WORKDIR/gh" <<'STUB'
#!/usr/bin/env bash
case "$1 $2" in
  "project item-list") cat "$FIXTURE_DIR/item-list.json" ;;
  "api graphql")       cat "$FIXTURE_DIR/states.json" ;;
  *) echo "unstubbed gh call: $*" >&2; exit 1 ;;
esac
STUB
chmod +x "$WORKDIR/gh"

mkdir -p "$WORKDIR/.scrumia"
cat > "$WORKDIR/.scrumia/config.yaml" <<'YAML'
project:
  repo: "acme/widgets"
modules:
  "acme/widgets:scrumia-github-project":
    params:
      project_number: 1
      board:
        field_id: "FIELD"
        options: { Backlog: "a", Ready for dev: "b", Done: "c" }
YAML

# 201: closed, stuck in "Ready for dev" (the AC-8 gap). 202: open, same
# column. 203: closed, in "Done" — a normal merge, not the AC-8 gap.
cat > "$WORKDIR/item-list.json" <<'JSON'
{"totalCount": 3, "items": [
  {"content": {"number": 201, "type": "Issue"}, "title": "Stale ticket", "status": "Ready for dev", "labels": []},
  {"content": {"number": 202, "type": "Issue", "body": "Brick: `feature/pay`", "url": "https://github.com/acme/widgets/issues/202"}, "milestone": {"title": "Sprint 3", "dueOn": "2027-01-08T00:00:00Z"}, "title": "Live ticket", "status": "Ready for dev", "labels": []},
  {"content": {"number": 203, "type": "Issue"}, "title": "Merged ticket", "status": "Done", "labels": []}
]}
JSON

cat > "$WORKDIR/states.json" <<'JSON'
{"data": {"repository": {
  "n201": {"number": 201, "state": "CLOSED"},
  "n202": {"number": 202, "state": "OPEN", "labels": {"nodes": [{"name": "scope/S", "color": "c2e0c6"}]}},
  "n203": {"number": 203, "state": "CLOSED"}
}}}
JSON

FIXTURE_DIR="$WORKDIR"
export FIXTURE_DIR

OUT=$(PATH="$WORKDIR:$PATH" SCRUMIA_CONFIG="$WORKDIR/.scrumia/config.yaml" "$BOARD_SH" read --all 2>/dev/null)

live_states=$(jq -r '[.columns[].items[].state] | join(",")' <<<"$OUT")
check "AC-1: every live item carries the issue's own state" \
  "$([ "$live_states" = "CLOSED,OPEN" ] && echo true || echo false)" "got: $live_states"

in_live=$(jq '[.columns[].items[].number] | contains([201])' <<<"$OUT")
check "AC-2: closed-without-PR ticket is pulled out of the live columns" \
  "$([ "$in_live" = "false" ] && echo true || echo false)"

closed_count=$(jq -r '.closed_without_pr_count' <<<"$OUT")
check "AC-8: closed-without-PR is reported, not silently dropped" \
  "$([ "$closed_count" = "1" ] && echo true || echo false)" "got: $closed_count"

closed_number=$(jq -r '.closed_without_pr[0].number' <<<"$OUT")
check "AC-8: the flagged ticket is the right one" \
  "$([ "$closed_number" = "201" ] && echo true || echo false)" "got: $closed_number"

done_state=$(jq -r '.columns[] | select(.status=="Done") | .items[0].state' <<<"$OUT")
check "a closed ticket sitting in Done is a normal merge, kept and stated" \
  "$([ "$done_state" = "CLOSED" ] && echo true || echo false)" "got: $done_state"

check "the columns come in the board's order, the empty ones named too" \
  "$([ "$(jq -c '.order' <<<"$OUT")" = '["Backlog","Ready for dev","Done"]' ] && echo true || echo false)" "got: $(jq -c '.order' <<<"$OUT")"

live=$(jq -r '.columns[].items[] | select(.number==202) | [.url, .milestone, .due] | join(" ")' <<<"$OUT")
check "a ticket carries its address, its sprint and the sprint's date" \
  "$([ "$live" = "https://github.com/acme/widgets/issues/202 Sprint 3 2027-01-08T00:00:00Z" ] && echo true || echo false)" "got: $live"

check "a text comes only when asked for" \
  "$([ "$(jq '[.columns[].items[] | has("body")] | any' <<<"$OUT")" = false ] && echo true || echo false)"
WITH=$(PATH="$WORKDIR:$PATH" SCRUMIA_CONFIG="$WORKDIR/.scrumia/config.yaml" "$BOARD_SH" read --all --bodies 2>/dev/null)
check "with --bodies each ticket carries its text" \
  "$([ "$(jq -r '.columns[].items[] | select(.number==202) | .body' <<<"$WITH")" = 'Brick: `feature/pay`' ] && echo true || echo false)"

check "with --bodies the labels carry the colours of GitHub, and otherwise not" \
  "$([ "$(jq -c '.label_colours' <<<"$WITH")$(jq -c '.label_colours' <<<"$OUT")" = '{"scope/S":"c2e0c6"}null' ] && echo true || echo false)" "got: $(jq -c '.label_colours' <<<"$WITH")"

# --- AC-4: a filtered, non-empty read confirms before it's trusted ---
WORKDIR2=$(mktemp -d)
trap 'rm -rf "$WORKDIR" "$WORKDIR2"' EXIT

# Calls 1/2/3 simulate the index catching up: 4 items, then 5, then 5 again
# — two consecutive equal counts is what read treats as "at rest".
cat > "$WORKDIR2/gh" <<'STUB'
#!/usr/bin/env bash
case "$1 $2" in
  "project item-list")
    n=$(( $(cat "$CALL_COUNTER" 2>/dev/null || echo 0) + 1 ))
    echo "$n" > "$CALL_COUNTER"
    [ "$n" -gt 3 ] && n=3
    cat "$FIXTURE_DIR/item-list-$n.json"
    ;;
  "api graphql") cat "$FIXTURE_DIR/states.json" ;;
  *) echo "unstubbed gh call: $*" >&2; exit 1 ;;
esac
STUB
chmod +x "$WORKDIR2/gh"

mkdir -p "$WORKDIR2/.scrumia"
cp "$WORKDIR/.scrumia/config.yaml" "$WORKDIR2/.scrumia/config.yaml"

cat > "$WORKDIR2/item-list-1.json" <<'JSON'
{"totalCount": 4, "items": [
  {"content": {"number": 301, "type": "Issue"}, "title": "A", "status": "Ready for dev", "labels": []},
  {"content": {"number": 302, "type": "Issue"}, "title": "B", "status": "Ready for dev", "labels": []},
  {"content": {"number": 303, "type": "Issue"}, "title": "C", "status": "Ready for dev", "labels": []},
  {"content": {"number": 304, "type": "Issue"}, "title": "D", "status": "Ready for dev", "labels": []}
]}
JSON
cat > "$WORKDIR2/item-list-2.json" <<'JSON'
{"totalCount": 5, "items": [
  {"content": {"number": 301, "type": "Issue"}, "title": "A", "status": "Ready for dev", "labels": []},
  {"content": {"number": 302, "type": "Issue"}, "title": "B", "status": "Ready for dev", "labels": []},
  {"content": {"number": 303, "type": "Issue"}, "title": "C", "status": "Ready for dev", "labels": []},
  {"content": {"number": 304, "type": "Issue"}, "title": "D", "status": "Ready for dev", "labels": []},
  {"content": {"number": 305, "type": "Issue"}, "title": "E", "status": "Ready for dev", "labels": []}
]}
JSON
cp "$WORKDIR2/item-list-2.json" "$WORKDIR2/item-list-3.json"

cat > "$WORKDIR2/states.json" <<'JSON'
{"data": {"repository": {
  "n301": {"number": 301, "state": "OPEN"}, "n302": {"number": 302, "state": "OPEN"},
  "n303": {"number": 303, "state": "OPEN"}, "n304": {"number": 304, "state": "OPEN"},
  "n305": {"number": 305, "state": "OPEN"}
}}}
JSON

CALL_COUNTER="$WORKDIR2/calls"
export FIXTURE_DIR="$WORKDIR2" CALL_COUNTER

OUT2=$(PATH="$WORKDIR2:$PATH" SCRUMIA_CONFIG="$WORKDIR2/.scrumia/config.yaml" \
       SCRUMIA_BOARD_RETRY_MAX=2 SCRUMIA_BOARD_RETRY_DELAY=0 \
       "$BOARD_SH" read --query "status:\"Ready for dev\"" 2>/dev/null)

ac4_count=$(jq -r '.total_matching' <<<"$OUT2")
check "AC-4: a filtered read confirms the count that GitHub's index was still catching up on" \
  "$([ "$ac4_count" = "5" ] && echo true || echo false)" "got: $ac4_count"

ac4_calls=$(cat "$CALL_COUNTER")
check "AC-4: the confirmation actually re-read the board rather than trusting the first pass" \
  "$([ "$ac4_calls" -ge 2 ] && echo true || echo false)" "got: $ac4_calls calls"

ac4_has_last=$(jq '[.columns[].items[].number] | contains([305])' <<<"$OUT2")
check "AC-4: the item missing from the first read is present in the final one" \
  "$([ "$ac4_has_last" = "true" ] && echo true || echo false)"

# --- AC-13: the `discussion` label is subtracted from the work, not dropped ---
WORKDIR3=$(mktemp -d)
trap 'rm -rf "$WORKDIR" "$WORKDIR2" "$WORKDIR3"' EXIT

cp "$WORKDIR/gh" "$WORKDIR3/gh"
mkdir -p "$WORKDIR3/.scrumia"
cp "$WORKDIR/.scrumia/config.yaml" "$WORKDIR3/.scrumia/config.yaml"

# 403 is closed: how a discussion normally ends, and it needs no PR to get there.
cat > "$WORKDIR3/item-list.json" <<'JSON'
{"totalCount": 3, "items": [
  {"content": {"number": 401, "type": "Issue"}, "title": "Real ticket", "status": "Backlog", "labels": ["scrumia"]},
  {"content": {"number": 402, "type": "Issue"}, "title": "A debate", "status": "Backlog", "labels": ["discussion"]},
  {"content": {"number": 403, "type": "Issue"}, "title": "A settled debate", "status": "Backlog", "labels": ["discussion"]}
]}
JSON
cat > "$WORKDIR3/states.json" <<'JSON'
{"data": {"repository": {
  "n401": {"number": 401, "state": "OPEN"},
  "n402": {"number": 402, "state": "OPEN"},
  "n403": {"number": 403, "state": "CLOSED"}
}}}
JSON

OUT3=$(PATH="$WORKDIR3:$PATH" FIXTURE_DIR="$WORKDIR3" \
       SCRUMIA_CONFIG="$WORKDIR3/.scrumia/config.yaml" "$BOARD_SH" read --all 2>/dev/null)

in_columns=$(jq '[.columns[].items[].number] | contains([402])' <<<"$OUT3")
check "AC-13: a discussion issue is not among what is waiting to be started" \
  "$([ "$in_columns" = "false" ] && echo true || echo false)"

work_kept=$(jq '[.columns[].items[].number] | contains([401])' <<<"$OUT3")
check "AC-13: the ticket beside it is untouched — the filter subtracts only its label" \
  "$([ "$work_kept" = "true" ] && echo true || echo false)"

disc_numbers=$(jq -r '[.discussions[].number] | sort | join(",")' <<<"$OUT3")
disc_count=$(jq -r '.discussion_count' <<<"$OUT3")
check "AC-13: both are returned in a group of their own, named and counted" \
  "$([ "$disc_numbers" = "402,403" ] && [ "$disc_count" = "2" ] && echo true || echo false)" \
  "got: numbers=$disc_numbers count=$disc_count"

stale_count=$(jq -r '.closed_without_pr_count' <<<"$OUT3")
check "AC-13: a settled discussion is not reported as a ticket abandoned without a PR" \
  "$([ "$stale_count" = "0" ] && echo true || echo false)" "got: $stale_count"

totals=$(jq -r '"\(.count)/\(.total_matching)"' <<<"$OUT3")
check "AC-13: the read's own totals still account for them — a subtraction is not a drop" \
  "$([ "$totals" = "3/3" ] && echo true || echo false)" "got: $totals"

# Numbers, not counts, so a substituted item cannot be absorbed by a balancing sum. Which
# group each lands in is `placement` below: this passes state-first too, by construction.
partition=$(jq -r '
  ([.columns[].items[].number] + [.closed_without_pr[].number] + [.discussions[].number]) as $all
  | if ($all | length) == ($all | unique | length) and ($all | sort) == [401,402,403]
    then "partitioned" else "not a partition: \($all|sort)" end' <<<"$OUT3")
check "AC-13: the three groups partition the read — every item in exactly one" \
  "$([ "$partition" = "partitioned" ] && echo true || echo false)" "got: $partition"

placement=$(jq -r '[.discussions[].number] as $d
  | if ($d | sort) == [402,403] then "right group" else "wrong group: \($d|sort)" end' <<<"$OUT3")
check "AC-13: and the labelled ones are the two in discussions, whatever their state" \
  "$([ "$placement" = "right group" ] && echo true || echo false)" "got: $placement"

# --- AC-10/AC-12 (knowledge-placement): the search is issues, in every state ---
WORKDIR4=$(mktemp -d)
trap 'rm -rf "$WORKDIR" "$WORKDIR2" "$WORKDIR3" "$WORKDIR4"' EXIT

cat > "$WORKDIR4/gh" <<'STUB'
#!/usr/bin/env bash
echo "$*" >> "$ARGS_LOG"
case "$1 $2" in
  "issue list") cat "$FIXTURE_DIR/issue-list.json" ;;
  *) echo "unstubbed gh call: $*" >&2; exit 1 ;;
esac
STUB
chmod +x "$WORKDIR4/gh"

mkdir -p "$WORKDIR4/.scrumia"
cp "$WORKDIR/.scrumia/config.yaml" "$WORKDIR4/.scrumia/config.yaml"

# 501 is closed — the case the board could never have answered, since a card leaves the
# board when its work does.
cat > "$WORKDIR4/issue-list.json" <<'JSON'
[
  {"number": 501, "title": "Settled long ago", "state": "CLOSED", "url": "u/501", "labels": [{"name": "discussion"}]},
  {"number": 502, "title": "Still open", "state": "OPEN", "url": "u/502", "labels": []}
]
JSON

ARGS_LOG="$WORKDIR4/gh-args"
OUT4=$(PATH="$WORKDIR4:$PATH" FIXTURE_DIR="$WORKDIR4" ARGS_LOG="$ARGS_LOG" \
       SCRUMIA_CONFIG="$WORKDIR4/.scrumia/config.yaml" \
       "$BOARD_SH" issues --search "settled" 2>/dev/null)

touched_board=$(grep -c "^project " "$ARGS_LOG" 2>/dev/null || true)
check "AC-12: the search never goes near the board" \
  "$([ "$touched_board" = "0" ] && echo true || echo false)" "got: $touched_board project calls"

state_flag=$(grep -c -- "--state all" "$ARGS_LOG" 2>/dev/null || true)
check "AC-12: it covers every state, and the flag is not the caller's to pass" \
  "$([ "$state_flag" = "1" ] && echo true || echo false)" "got: $state_flag"

closed_found=$(jq '[.issues[] | select(.state == "CLOSED") | .number] | contains([501])' <<<"$OUT4")
check "AC-10: a closed issue is reachable, so an existing one can be found before creating" \
  "$([ "$closed_found" = "true" ] && echo true || echo false)"

surface=$(jq -r '"\(.surface)/\(.states)"' <<<"$OUT4")
check "AC-12: the answer says which surface it read, so a board read cannot pass for this" \
  "$([ "$surface" = "issues/all" ] && echo true || echo false)" "got: $surface"

no_terms=$(PATH="$WORKDIR4:$PATH" FIXTURE_DIR="$WORKDIR4" ARGS_LOG="$ARGS_LOG" \
           SCRUMIA_CONFIG="$WORKDIR4/.scrumia/config.yaml" \
           "$BOARD_SH" issues 2>/dev/null | jq -r '.ok')
check "an unfiltered issue list is refused rather than answered as a search" \
  "$([ "$no_terms" = "false" ] && echo true || echo false)" "got: ok=$no_terms"

echo

# --- move: the step a sprint's selection takes ---
MOVES="$WORKDIR/moves"; mkdir -p "$MOVES/.scrumia"
cat > "$MOVES/gh" <<'STUB'
#!/usr/bin/env bash
case "$1 $2" in
  "api graphql") echo '{"data":{"repository":{"issue":{"title":"T","projectItems":{"nodes":[{"id":"ITEM","project":{"id":"PROJ","number":1,"title":"B"}}]}}}}}' ;;
  "project item-edit") printf '%s\n' "$*" >> "$MOVES_LOG" ;;
  *) echo "unstubbed gh call: $*" >&2; exit 1 ;;
esac
STUB
chmod +x "$MOVES/gh"
export MOVES_LOG="$MOVES/log"
selected() {
  cat > "$MOVES/.scrumia/config.yaml" <<YAML
project:
  repo: "acme/widgets"
modules:
  "acme/widgets:scrumia-github-project":
    params:
      project_number: 1
      board:
        field_id: "FIELD"
        options: { $1 }
        flow: { $2 }
YAML
  : > "$MOVES_LOG"
  PATH="$MOVES:$PATH" SCRUMIA_CONFIG="$MOVES/.scrumia/config.yaml" "$BOARD_SH" move 7 selected 2>/dev/null
}
OUT=$(selected 'TODO: "t", Doing: "d"' 'selected: "TODO"')
check "selected moves the card to the column the board names" \
  "$([ "$(jq -r .moved_to <<<"$OUT")" = "TODO" ] && grep -q -- '--single-select-option-id t' "$MOVES_LOG" && echo true || echo false)" "got: $OUT"
OUT=$(selected 'Ready for dev: "r", To dev: "t"' 'ready: "Ready for dev"')
check "selected falls back on To dev where the board has it and names no step" \
  "$([ "$(jq -r .moved_to <<<"$OUT")" = "To dev" ] && echo true || echo false)" "got: $OUT"
OUT=$(selected 'Backlog: "b", Doing: "d"' 'in_progress: "Doing"')
check "selected on a board without such a column is refused and moves nothing" \
  "$(jq -r .error <<<"$OUT" | grep -q "known: Backlog, Doing" && [ ! -s "$MOVES_LOG" ] && echo true || echo false)" "got: $OUT"

# --- a ticket closed as not planned is no merge, even in Done ---
DROPPED="$WORKDIR/dropped"; mkdir -p "$DROPPED/.scrumia"
cp "$WORKDIR/gh" "$DROPPED/gh"; cp "$WORKDIR/.scrumia/config.yaml" "$DROPPED/.scrumia/config.yaml"
cat > "$DROPPED/item-list.json" <<'JSON'
{"totalCount": 3, "items": [
  {"content": {"number": 701, "type": "Issue"}, "title": "Merged", "status": "Done", "labels": []},
  {"content": {"number": 702, "type": "Issue"}, "title": "Given up", "status": "Done", "labels": []},
  {"content": {"number": 703, "type": "Issue"}, "title": "Said twice", "status": "Done", "labels": []}
]}
JSON
cat > "$DROPPED/states.json" <<'JSON'
{"data": {"repository": {
  "n701": {"number": 701, "state": "CLOSED", "stateReason": "COMPLETED"},
  "n702": {"number": 702, "state": "CLOSED", "stateReason": "NOT_PLANNED"},
  "n703": {"number": 703, "state": "CLOSED", "stateReason": "DUPLICATE"}
}}}
JSON
OUT=$(PATH="$DROPPED:$PATH" FIXTURE_DIR="$DROPPED" SCRUMIA_CONFIG="$DROPPED/.scrumia/config.yaml" "$BOARD_SH" read --all 2>/dev/null)
check "a ticket closed as not planned or as a duplicate leaves Done, and a merged one stays" \
  "$([ "$(jq -c '[.columns[].items[].number]' <<<"$OUT")" = '[701]' ] && echo true || echo false)" "got: $(jq -c '[.columns[].items[].number]' <<<"$OUT")"
check "it is reported under closed_without_pr, counted, with the reason it was closed for" \
  "$([ "$(jq -c '[.closed_without_pr_count, .closed_without_pr[0].number, .closed_without_pr[0].state_reason, .closed_without_pr[0].status]' <<<"$OUT")" = '[2,702,"NOT_PLANNED","Done"]' ] && echo true || echo false)" "got: $(jq -c '.closed_without_pr' <<<"$OUT")"
check "the duplicate is reported beside it, with its own reason" \
  "$([ "$(jq -c '[.closed_without_pr[1].number, .closed_without_pr[1].state_reason]' <<<"$OUT")" = '[703,"DUPLICATE"]' ] && echo true || echo false)" "got: $(jq -c '.closed_without_pr' <<<"$OUT")"

# --- doctor: the automation that puts a closed ticket in Done ---
DOCTOR="$WORKDIR/doctor"; mkdir -p "$DOCTOR/.scrumia"
cp "$WORKDIR/.scrumia/config.yaml" "$DOCTOR/.scrumia/config.yaml"
cat > "$DOCTOR/gh" <<'STUB'
#!/usr/bin/env bash
case "$1 $2" in
  "auth status")  echo "  - Token scopes: 'project', 'repo'" ;;
  "project view") echo '{}' ;;
  "api graphql")  [ -n "$WORKFLOWS" ] || { echo "HTTP 502" >&2; exit 1; }
                  printf '{"data":{"repositoryOwner":{"projectV2":{"workflows":{"nodes":%s}}}}}' "$WORKFLOWS" ;;
  *) echo "unstubbed gh call: $*" >&2; exit 1 ;;
esac
STUB
chmod +x "$DOCTOR/gh"
doctor() { PATH="$DOCTOR:$PATH" WORKFLOWS="$1" SCRUMIA_CONFIG="$DOCTOR/.scrumia/config.yaml" "$BOARD_SH" doctor 2>/dev/null; }
said() { jq -c '[.ok, .automation.item_closed]' <<<"$OUT"; }
OUT=$(doctor '[{"name":"Item closed","enabled":true},{"name":"Pull request merged","enabled":false}]')
check "doctor says that closed tickets reach Done on their own" \
  "$([ "$(said)" = '[true,"on"]' ] && [ "$(jq '.automation.detail' <<<"$OUT")" = null ] && echo true || echo false)" "got: $OUT"
OUT=$(doctor '[{"name":"Item closed","enabled":false},{"name":"Pull request merged","enabled":true}]')
check "doctor says the automation is off, and where to turn it on" \
  "$([ "$(said)" = '[true,"off"]' ] && jq -r '.automation.detail' <<<"$OUT" | grep -q 'Workflows.*Item closed' && echo true || echo false)" "got: $OUT"
OUT=$(doctor '[]')
check "a project that never had that workflow reads as off" \
  "$([ "$(said)" = '[true,"off"]' ] && echo true || echo false)" "got: $OUT"
OUT=$(doctor '')
check "an automation that cannot be read is said, and fails nothing" \
  "$([ "$(said)" = '[true,"unreadable"]' ] && [ "$(jq '.automation.detail' <<<"$OUT")" != null ] && echo true || echo false)" "got: $OUT"

# --- overlap: footprints cite specs by name or by path, whichever format the project has ---
CROSS="$WORKDIR/cross"; mkdir -p "$CROSS/.scrumia" "$CROSS/specs/bricks/feature" "$CROSS/features/business/pay" "$CROSS/src"
cp "$WORKDIR/.scrumia/config.yaml" "$CROSS/.scrumia/config.yaml"
touch "$CROSS/specs/bricks/feature/pay.md" "$CROSS/features/business/pay/business.md" "$CROSS/src/pay.ts"
cat > "$CROSS/gh" <<'STUB'
#!/usr/bin/env bash
case "$1 $2" in
  "issue list") cat "$FIXTURE_DIR/issues.json" ;;
  *) echo "unstubbed gh call: $*" >&2; exit 1 ;;
esac
STUB
chmod +x "$CROSS/gh"
overlap() { # contract's specs_root, surfaces of 601, surfaces of 602, retired by 601, reused by 602
  printf '## Specs contract\n\n```\nspecs_root: %s\n```\n' "$1" > "$CROSS/CLAUDE.md"
  jq -n --arg a "$2" --arg b "$3" --arg r "$4" --arg u "$5" '
    [{number: 601, title: "A", body: "### Footprint\n- Retires: \($r)\n- Surfaces: \($a)"},
     {number: 602, title: "B", body: "### Footprint\n- Reuses: \($u)\n- Surfaces: \($b)"}]' > "$CROSS/issues.json"
  (cd "$CROSS" && PATH="$CROSS:$PATH" FIXTURE_DIR="$CROSS" SCRUMIA_CONFIG=.scrumia/config.yaml \
    "$BOARD_SH" overlap --milestone S 2>/dev/null | jq -r '[.findings[].kind] | join(",")')
}
OUT=$(overlap specs/bricks/ '`feature/pay`' '`feature/pay.vat-by-country`' none none)
check "a composed spec named as a surface is found in the tree, and two tickets may share it" \
  "$([ -z "$OUT" ] && echo true || echo false)" "got: $OUT"
OUT=$(overlap specs/bricks/ '`feature/gone`' '`src/pay.ts`' none none)
check "a composed spec that does not exist is a stale surface" \
  "$([ "$OUT" = "stale_surface" ] && echo true || echo false)" "got: $OUT"
OUT=$(overlap specs/bricks/ none none '`constraint/queue.nothing-lost`' '`constraint/queue.nothing-lost`')
check "a rule retired by one ticket and reused by another is reported, cited by name" \
  "$([ "$OUT" = "retired_while_reused" ] && echo true || echo false)" "got: $OUT"
OUT=$(overlap specs/bricks/ none none '`constraint/queue.nothing-lost`' '`constraint/queue.in-order`')
check "two rules of one brick are not taken for the same" \
  "$([ -z "$OUT" ] && echo true || echo false)" "got: $OUT"
OUT=$(overlap features/ 'features/business/pay/business.md; src/pay.ts' 'features/business/pay/business.md; src/pay.ts' none none)
check "one directory per feature: a shared spec file is no collision, a shared source file is" \
  "$([ "$OUT" = "shared_surface" ] && echo true || echo false)" "got: $OUT"

echo

# --- bugs, counted by feature ---
BUGS_DIR="$WORKDIR/bugs"; mkdir -p "$BUGS_DIR"
cat > "$BUGS_DIR/gh" <<'STUB'
#!/usr/bin/env bash
case "$1 $2" in
  "api repos/acme/widgets/issues?state=open&per_page=100&page=1") cat "$FIXTURE_DIR/issues.json" ;;
  "api repos/acme/widgets/issues?state=open&per_page=100&page=2") echo '[{"number": 101, "title": "feature/pay again", "labels": [{"name": "bug"}], "body": ""}]' ;;
  *) exit 1 ;;
esac
STUB
chmod +x "$BUGS_DIR/gh"
cat > "$BUGS_DIR/issues.json" <<'JSON'
[
  {"number": 1, "title": "Paid twice", "html_url": "u1", "labels": [{"name": "bug"}],
   "body": "Feature: `feature/pay.once`\r\n\r\n## Has to land first\r\n\r\n- feature/basket\r\n"},
  {"number": 2, "title": "Wrong total", "html_url": "u2", "labels": [{"name": "type: Bug"}],
   "body": "See specs/bricks/feature/pay.md and features/business/basket/business.md, not myfeature/other"},
  {"number": 3, "title": "It is slow", "html_url": "u3", "labels": [{"name": "bug"}], "body": null},
  {"number": 4, "title": "Pay by card in feature/pay", "labels": [{"name": "debug"}, {"name": "f/bug-report"}], "body": ""},
  {"number": 5, "title": "Mend feature/pay", "labels": [{"name": "bug"}], "body": "", "pull_request": {}}
]
JSON
bugs() { FIXTURE_DIR="$BUGS_DIR" PATH="$BUGS_DIR:$PATH" SCRUMIA_CONFIG="$WORKDIR/.scrumia/config.yaml" "$BOARD_SH" bugs "$@"; }
OUT=$(bugs | jq -c '[.count, .by_feature, .unnamed, .truncated]')
check "bugs are counted by the feature they name, and those that name none are set apart" \
  "$([ "$OUT" = '[3,[{"feature":"feature/pay","count":2,"tickets":["1","2"]},{"feature":"feature/basket","count":1,"tickets":["2"]}],["3"],false]' ] && echo true || echo false)" "got: $OUT"
OUT=$(bugs basket | jq -c '[.count, .by_feature[].feature, .bugs[].number]')
check "one feature can be asked for by its short name" \
  "$([ "$OUT" = '[1,"feature/basket",2]' ] && echo true || echo false)" "got: $OUT"
jq '. + [range(6; 101) | {number: ., title: "Other", labels: [], body: ""}]' "$BUGS_DIR/issues.json" > "$BUGS_DIR/full.json" && mv "$BUGS_DIR/full.json" "$BUGS_DIR/issues.json"
OUT=$(bugs pay | jq -c '[.by_feature[0].tickets, .truncated]')
check "a full page is followed by the next one" "$([ "$OUT" = '[["1","2","101"],false]' ] && echo true || echo false)" "got: $OUT"

# --- the bugs of the last 120 hours ---
RECENT_DIR="$WORKDIR/recent"; mkdir -p "$RECENT_DIR"
cat > "$RECENT_DIR/gh" <<'STUB'
#!/usr/bin/env bash
asked="repos/acme/widgets/issues?state=all&sort=created&direction=desc&per_page=100&page="
case "$1 $2" in
  "api $asked"*) page="$FIXTURE_DIR/page-${2#"$asked"}.json"; [ -f "$page" ] || { echo "page not expected: $2" >&2; exit 1; }; cat "$page" ;;
  *) echo "unstubbed gh call: $*" >&2; exit 1 ;;
esac
STUB
chmod +x "$RECENT_DIR/gh"
recent() { FIXTURE_DIR="$RECENT_DIR" PATH="$RECENT_DIR:$PATH" SCRUMIA_CONFIG="$WORKDIR/.scrumia/config.yaml" "$BOARD_SH" bugs "$@"; }
jq -n '
  def ago($h): now - $h * 3600 | floor | todate;
  def bug($n; $h; $more): {number: $n, title: "feature/pay", html_url: "u\($n)", state: "open", state_reason: null,
                           created_at: ago($h), labels: [{name: "bug"}], body: ""} + $more;
  [bug(9; 1; {body: "**Impact** : 3\r\n- Probability:  2 \r\nPaid twice"}),
   bug(8; 2; {state: "closed", state_reason: "completed", body: "Impact: 5\nProbability: high"}),
   bug(7; 3; {state: "closed", state_reason: "not_planned"}),
   bug(6; 4; {state: "closed", state_reason: "duplicate"}),
   bug(5; 5; {title: "It is slow", body: null}),
   bug(4; 6; {labels: [{name: "debug"}, {name: "f/bug-report"}]}),
   bug(3; 7; {pull_request: {}}),
   bug(2; 119; {title: "feature/basket", body: "The impact: 4 of them. Impact: 1-4"}),
   bug(1; 121; {})]' > "$RECENT_DIR/page-1.json"
OUT=$(recent --recent | jq -c '[.states, .truncated, .unnamed, [.bugs[] | [.number, .state, .features[0], .impact, .probability]]]')
check "the bugs of the last 120 hours, open or closed, with their levels" \
  "$([ "$OUT" = '["all",false,["5"],[[9,"open","feature/pay",3,2],[8,"closed","feature/pay",null,null],[5,"open",null,null,null],[2,"open","feature/basket",null,null]]]' ] && echo true || echo false)" "got: $OUT"
OUT=$(recent --recent basket | jq -c '[.unnamed, [.bugs[].number]]')
check "one feature can be asked for among the recent ones" "$([ "$OUT" = '[[],[2]]' ] && echo true || echo false)" "got: $OUT"
OUT=$(recent --recent | jq -r '.since as $s | (now - ($s | fromdate) | . / 3600 | round), (.bugs | all(.created_at >= $s))' | paste -sd' ' -)
check "the answer says since when it looked" "$([ "$OUT" = "120 true" ] && echo true || echo false)" "got: $OUT"

jq '.[0] as $b | [range(200; 100; -1) | $b + {number: .}]' "$RECENT_DIR/page-1.json" > "$RECENT_DIR/full.json"
cp "$RECENT_DIR/page-1.json" "$RECENT_DIR/page-2.json"; mv "$RECENT_DIR/full.json" "$RECENT_DIR/page-1.json"
OUT=$(recent --recent | jq -c '[(.bugs | length), .truncated]')
check "a full page of recent tickets is followed by the next one" "$([ "$OUT" = '[104,false]' ] && echo true || echo false)" "got: $OUT"
# The stub fails on a page it does not hold: asking for one more than needed would show here.
rm "$RECENT_DIR/page-2.json"
jq '.[-1].created_at = "2020-01-01T00:00:00Z"' "$RECENT_DIR/page-1.json" > "$RECENT_DIR/old.json" && mv "$RECENT_DIR/old.json" "$RECENT_DIR/page-1.json"
OUT=$(recent --recent | jq -c '[.ok, (.bugs | length)]')
check "reading stops at the first ticket that is too old" "$([ "$OUT" = '[true,99]' ] && echo true || echo false)" "got: $OUT"
rm "$RECENT_DIR/page-1.json"
OUT=$(recent --recent | jq -c '[.ok, has("bugs")]')
check "tickets that cannot be read are a failure, not an empty list" "$([ "$OUT" = '[false,false]' ] && echo true || echo false)" "got: $OUT"

echo

# --- the hook against state files ---
HOOK="${SCRUMIA_TESTED_HOOK:-$HERE/../hooks/no-state-files.sh}"
GUARDED="$WORKDIR/guarded"; mkdir -p "$GUARDED/.scrumia"; git init -q "$GUARDED"; touch "$GUARDED/.scrumia/config.yaml"
composed() { printf 'specs_root: specs/bricks/\nfeature_index: feature/<name>.md\n' > "$GUARDED/CLAUDE.md"; }
former() { printf 'specs_root: features/\nfeature_index: index.md\n' > "$GUARDED/CLAUDE.md"; }
hook() { # file, expected exit code, name of the check
  mkdir -p "$GUARDED/$(dirname "$1")"
  (cd "$GUARDED" && jq -n --arg f "$(pwd -P)/$1" '{tool_input: {file_path: $f}}' | "$HOOK" 2>/dev/null)
  local code=$?
  check "$3" "$([ "$code" = "$2" ] && echo true || echo false)" "got: exit $code"
}
composed
hook specs/bricks/feature/backlog.md 0 "a feature may be called backlog where its file bears its name"
hook specs/summaries/en/feature/board.md 0 "so may its summary, beside the bricks"
hook specs/status.md 2 "a state file at the root of the specs is still blocked"
hook backlog.md 2 "and so is one at the root of the project"
former
hook features/business/pay/status.md 2 "one directory per feature: a state file inside is blocked as before"
rm "$GUARDED/CLAUDE.md"
hook specs/bricks/feature/backlog.md 2 "without a contract nothing tells a spec from a state file"
hook src/widget.md 0 "any other file goes through"

ALONE="$WORKDIR/git-alone"; mkdir -p "$ALONE"; ln -s "$(command -v git)" "$ALONE/git"; SHELL_ITSELF=$(command -v bash)
WHY=$(cd "$GUARDED" && echo "{\"tool_input\": {\"file_path\": \"$GUARDED/backlog.md\"}}" | env PATH="$ALONE" "$SHELL_ITSELF" "$HOOK" 2>&1); code=$?
check "with git and the binary alone, a state file is still refused" \
  "$([ $code -eq 2 ] && [[ $WHY == *'state lives in the tracker'* ]] && echo true || echo false)" "got: exit $code, $WHY"

echo

if [ "$FAILURES" -eq 0 ]; then
  echo "All checks passed."
  exit 0
else
  echo "$FAILURES check(s) failed."
  exit 1
fi
