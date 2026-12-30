# Changelog — scrumia-web-audience

All notable changes to this module, on [Keep a Changelog 1.0.0](https://keepachangelog.com/en/1.0.0/).

## [Unreleased]

## [0.3.0] - 2026-12-30
### Added
- `scrumia detect web-audience` answers what `scripts/detect-direct-tracker-calls.sh` answers, also with
  `--json`.
### Changed
- **Breaking.** `scripts/detect-direct-tracker-calls.sh` needs the `scrumia` command:
  [install it](https://github.com/tibs245/scrumia/blob/main/docs/studio.md#installing-it)
  before taking this version. Missing, it exits 127. Its arguments, output and exit codes are the same.
### Fixed
- Claude Code 2.1.358 and later finds this module, installed and enabled, instead of reporting it absent.
- A file or a folder that cannot be read exits 1 and lists nothing: it was passed over, as if it
  called nothing.

## [0.2.0] - 2026-12-28
### Added
- `measurement-after-the-page` — somebody checks after each release that a visit is counted, and
  the audit asks when it was last done.
- `studio.json` — ScrumIA Studio shows this module's own guides in its documentation, and
  searches them.
- `studio.json` gives this module its `look`: the icon and the colour that tell its rules and
  its guides apart in the studio.
- `send-to-the-collection-directly` — the module posts a closed body to the tool's
  collection on the site's own domain instead of loading the tool's script.
- `the-proxy-opens-one-route` — one relayed route with its conditions, the client
  address written by the proxy, no access log; the unfiltered body named as a risk.
- `measurement-after-the-page` — starts when the page is idle; a failure never shows,
  and a test proves it.
- `tool-and-database-apart` — the tool's own database, no outgoing call, administration
  off the Internet, a purge where the tool has no retention.
- `exemption-conditions` — a section on "no cookie is not no tracker" and on
  pseudonymous against anonymous; Umami as the first worked example.
- `studio.json` — ScrumIA Studio says what this module is for and its commands, in English and in
  French (#490).

### Changed
- `opt-out-that-lasts` — the refusal is a marker the tool respects (a storage key or a
  cookie), a fourth state for unreadable storage, nothing sent when the marker cannot
  be read.
- `production-only-and-browser-signals` — the identifier format follows the tool; the
  signals are read before every send.
- `cleaned-addresses`, `one-module-declarative-markup` — a body built by the module, and
  the collection path as what the ownership test searches for.
- `web-audience-audit` — ten questions instead of six.
- Umami is the example of reference; Matomo stays as another.

## [0.1.0] - 2026-10-22
### Added
- The module: audience measurement on a web app kept inside the consent exemption, six
  rules contributed to the `implement` and `review` registers.
- `closed-event-catalogue`, `one-module-declarative-markup`, `cleaned-addresses`,
  `production-only-and-browser-signals`, `opt-out-that-lasts` — the five refusals.
- `exemption-conditions` — the fifteen conditions as closed questions, the refusal of
  campaign attribution, and a Matomo worked example. A paraphrase: the regulator's
  current text prevails.
- `web-audience-audit` — a skill that checks an existing app against the six rules.
- `scripts/detect-direct-tracker-calls.sh` — lists files outside the measurement module
  that mention the tracker queue; exits `3` on a finding.
