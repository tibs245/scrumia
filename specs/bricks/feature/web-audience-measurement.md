# Web audience measurement

- icon: chart-column
- area: Writing code
- uses: constraint/contributions-name-no-consumer
- uses: constraint/own-emoji-and-prose
- implemented: plugins/scrumia-web-audience
- impact: 4
- usage: 2

## Why

- `value`: For whoever builds a public web app and wants to know how many people visit it, what they use and whether they follow a link to the app stores, without a consent banner: a short list of refusals that keep a measurement inside the data-protection authority's exemption, and a checklist that turns "is this still exempt?" into questions with an answer. The exemption is lost silently: one added event, one cookie, one campaign tag takes the whole processing back under consent while the privacy policy still says otherwise.
- `measure`: Not instrumented today: nothing counts how many measured apps meet every condition.

## Scope

- `control-accessibility-elsewhere` (out): Of the opt-out control's accessibility this feature states only that its state is announced; the rest is `feature/html-css-and-accessibility`'s.
- `legal-file-is-the-projects` (out): This feature carries no legal text of its own: a project that adopts the plugin writes its legal rules in its own specification.

## Rules

### exempt: Staying exempt from consent

- `checklist-of-closed-questions` [BR-7]: The exemption conditions are a checklist of closed questions. Campaign attribution is outside the exemption and is written as a refusal.
- `no-cookie-is-not-no-tracker` [BR-13]: No cookie is not no tracker. The privacy policy says "no cookie" only of what is no cookie, and calls stored lines pseudonymous, never anonymous, when they carry a computed identifier.
- `unverifiable-is-not-yes`: A question that nothing in the repository answers is reported not verifiable, never yes.
- `which-regulator` [BR-8]: The module states which regulator it draws from, the French data-protection authority. A project under another authority replaces the checklist and keeps the structure.

### counting: What gets counted

- `closed-catalogue` [BR-2] answers `duplication`, `personal-data`: What is measured is a closed list. The specification holds the catalogue as a table and the code holds it once as a typed constant; an event in the code and not in the table is a finding.
- `one-module-owns-the-tracker` [BR-3] answers `maintainability`: One module owns the tracker. Pages declare events by attribute; nothing outside the measurement module reaches the tracker's queue or names the product.
- `cleaned-addresses` [BR-4] answers `personal-data`: The address sent is the path's template, with no query string and no fragment, and the referrer is reduced to its origin.

### refusing: Letting visitors refuse

- `objection-that-lasts` [BR-6] answers `personal-data`, `accessibility`: The person can object from the privacy policy, in stated states that are announced, by a marker the tool respects. The objection outlasts the measurement, and a marker that cannot be read means nothing is sent.
- `browser-signals` [BR-5]: The measurement does not start and nothing is sent when the browser sends Global Privacy Control or Do Not Track. The module reads both before every send.
- `production-only` [BR-5]: The site identifier is a build-time setting, and empty means nothing is rendered: nothing is measured outside production.

### sending: Sending without any harm

- `sent-directly` [BR-9] answers `contracts`: The module sends to the tool's collection itself, on the site's own domain, with only the keys the specification lists; the tool's script is not loaded.
- `after-the-page` [BR-11] answers `reliability`, `performance`: The measurement starts when the page is loaded and idle, and no failure of the module, the network or the collection reaches the page; a test proves it.
- `silence-is-noticed` answers `observability`: Since no failure reaches the page, somebody looks: after each release, one visit is made on the live site and found in the tool. A week without a single visit is treated as a failure, not as a figure.
- `proxy-opens-one-route` [BR-10] answers `security`: The reverse proxy relays the collection route only, for the method the tool uses, the site's own origin, a JSON body and a bounded size, writes the client address itself, and keeps no access log of the route.
- `tool-and-database-apart` [BR-12] answers `security`, `personal-data`: The tool has its own database that no application role reads, makes no outgoing call, and has its administration off the Internet. Where it has no retention setting, a purge keeps the stated duration.

### source: Texts the rules follow

- `sources`: The rules draw on the authority's guidelines and recommendation on cookies and other trackers (the exemption, the lifetime and retention figures), and on its self-assessment tool for an audience measurement exempt from consent, July 2025 (the conditions, the excluded features, the anonymity analysis). The README names the authority's texts by title.
- `product-sources`: What the rules say of a product draws on the authority's configuration guide for it where one exists (for Matomo), and on the product's own documentation and source for the version in use (for Umami).
- `regulator-prevails`: The plugin paraphrases these sources. A paraphrase that has drifted is rewritten against the text, and the plugin says that the regulator's current text prevails.
- `generic` [BR-1]: The module is generic. The product (Umami, with Matomo as another) is a worked example and never a requirement; no rule names a setting a project cannot map onto another product.

## Data

### exempt

- `exemption`: The authority's allowance to measure without consent when its conditions hold.

### counting

- `catalogue`: The closed list of events and their values.
- `template`: An address with its variable segment replaced by a placeholder.

## Contract

### counting

- `detector-command`: `detect-direct-tracker-calls.sh --module <dir> <root>`, which runs `scrumia detect web-audience`, lists the source files outside the measurement module that contain the queue's name, `_paq` by default; `--queue` changes it, or gives the collection path for a module that sends directly. Exit codes: `0` clean, `1` tool failure, `2` bad usage, `3` a file outside the module mentions the queue.

### shipping: What the module ships

- `implement-entries`: The plugin `scrumia-web-audience` contributes to `implement`, opened by `scrumia-github-pull-requests` through `scrumia-ticket`: nine refusals, the checklist as one norm, and the audit as one optional method.
- `review-entries`: It contributes to `review`, opened through `scrumia-review`: the three refusals a diff can break, and the checklist as one norm.

## Technical

### exempt

- `dated-by-the-audit`: The audit asks when the regulator's documents were last read. A project that cannot answer reads them again before the answers count.

### counting

- `detector-limit`: Known limit: the detector reads text, so a queue called through an alias is not found; the audit says so wherever it reports.

### shipping

- `layout`: `plugins/scrumia-web-audience/` holds `rules/` (`closed-event-catalogue`, `one-module-declarative-markup`, `cleaned-addresses`, `send-to-the-collection-directly`, `the-proxy-opens-one-route`, `measurement-after-the-page`, `production-only-and-browser-signals`, `opt-out-that-lasts`, `tool-and-database-apart`, `exemption-conditions`), `scripts/detect-direct-tracker-calls.sh`, `skills/web-audience-audit/SKILL.md`, `extends.json`, `studio.json`, `README.md`, `CHANGELOG.md` and `.claude-plugin/plugin.json`.

## Criteria

- `event-outside-the-catalogue` (nominal) [AC-1, BR-2] proves `closed-catalogue`: Given a specification whose catalogue lists `page-view` and `store-click`, and code that sends `hero-hover`, when the audit's first question is answered, then a finding names the file, the rule (`closed-event-catalogue`) and that the name is not in the specification's table; a name present in both the table and the typed constant is not a finding. Test: none automated. The audit is run on such an app.
- `call-outside-the-module` (nominal) [AC-2, BR-3] proves `one-module-owns-the-tracker`, `detector-command`: Given a measurement module directory and a page outside it containing `_paq.push`, when `scripts/detect-direct-tracker-calls.sh --module <dir> <root>` runs, then it prints that page and exits 3; with no such page it prints nothing and exits 0; a missing directory exits 1, and missing arguments exit 2. Test: `a_call_outside_the_module_that_owns_the_tracker_is_told`.
- `raw-address` (nominal) [AC-3, BR-4] proves `cleaned-addresses`: Given code that lets the tracker read the page's own address, or sends a path with its query string, when the audit's third question is answered, then a finding names the file, the rule (`cleaned-addresses`) and which of query, fragment, variable segment or full referrer was sent. Test: none automated. The audit is run on such an app.
- `literal-identifier-or-ignored-signal` (nominal) [AC-4, BR-5] proves `production-only`, `browser-signals`: Given a literal site identifier in the source, or a tracker loaded although `navigator.globalPrivacyControl` is true, when the audit's seventh question is answered, then a finding names the file and the rule (`production-only-and-browser-signals`); an empty identifier that renders no script, no configuration and no control is not a finding. Test: none automated. The audit is run on such an app.
- `opt-out-too-short` (nominal) [AC-5, BR-6] proves `objection-that-lasts`: Given a refusal cookie whose lifetime is shorter than the measurement cookie's, or a module that sends when the refusal marker cannot be read, when the audit's eighth question is answered, then a finding names the rule (`opt-out-that-lasts`) and, for a cookie, both durations; a missing control in the privacy policy is a finding of the same rule. Test: none automated. The audit is run on such an app.
- `marker-without-expiry-passes` (limit) [AC-5, BR-6] proves `objection-that-lasts`: Given a storage marker with no expiry that the policy says lasts until cleared, when the same question is answered, then it is not a finding. Test: none automated. The audit is run on such an app.
- `question-by-question` (nominal) [AC-6, BR-7, BR-13] proves `checklist-of-closed-questions`, `no-cookie-is-not-no-tracker`: Given a measured app and the rule `exemption-conditions.md`, when the audit's tenth question is answered, then each of the fifteen questions is reported yes, no or not verifiable, with the file or setting that answered it; a question about the server is answered from the server's configuration and the report says so; a campaign tag kept from the address is reported as outside the exemption; and a privacy policy that says "no tracker" for a computed identifier, or "anonymous" for stored lines that carry it, is reported against question 11 or 12. Test: none automated. The audit is run on such an app.
- `vendor-script-or-loose-body` (nominal) [AC-8, BR-9] proves `sent-directly`: Given a page that loads the tool's own script, a module that posts to another domain, or a payload carrying a key the specification does not list, when the audit's fourth question is answered, then a finding names the file and the rule (`send-to-the-collection-directly`); a module that posts the listed keys to a path on the site's own domain is not a finding. Test: none automated. The audit is run on such an app.
- `proxy-relays-too-much` (nominal) [AC-9, BR-10] proves `proxy-opens-one-route`: Given a reverse proxy configuration that relays the whole prefix, leaves the client address header to the visitor, or logs the route, when the audit's fifth question is answered from it, then a finding names the file and the rule (`the-proxy-opens-one-route`). Test: none automated. The audit is run on such a configuration.
- `no-proxy-configuration` (limit) [AC-9, BR-10] proves `unverifiable-is-not-yes`: Given no proxy configuration in the repository, when the same question is answered, then it is reported not verifiable, never yes. Test: none automated. The audit is run on such a repository.
- `failure-reaches-the-page` (nominal) [AC-10, BR-11] proves `after-the-page`: Given a module with no test that makes the send throw, reject or reach nothing, when the audit's sixth question is answered, then a finding names the rule (`measurement-after-the-page`); a module that starts only after load and idle, with those three tests, is not a finding. Test: none automated. The audit is run on such an app.
- `shared-database` (nominal) [AC-11, BR-12] proves `tool-and-database-apart`: Given a tool whose schema sits in the application's database, an application role that can read the tool's, or a tool with no retention and no purge, when the audit's ninth question is answered from the deployment's configuration, then a finding names the rule (`tool-and-database-apart`). Test: none automated. The audit is run on such a deployment.
- `generic-and-passes-the-gate` (nominal) [AC-7, BR-1] proves `generic`: Given the plugin's tree, when `scrumia-module check plugins/scrumia-web-audience` and `python3 tools/validate.py` run, then both pass with no finding; no file of the plugin names a project, a repository outside this one or a ticket; Umami and Matomo appear only as examples, never as a condition of a rule. Test: those two commands for the gate; the files are read for the rest.
- `visit-found-after-a-release` (nominal) proves `silence-is-noticed`: Given a release, when the measurement is audited, then the date of the last visit made on purpose and found in the tool is given; none since the release is a finding. Test: none automated. The audit asks.

## Assessment

- `personal-data` (treated): The exemption can be lost silently, and `detector-limit` says one kind of direct call is not found. Probability 2.
- `errors` (irrelevant): The visitor never meets a failure of the measurement, so there is nothing for them to read.
