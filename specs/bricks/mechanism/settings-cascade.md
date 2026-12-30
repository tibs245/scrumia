# How a module's settings resolve

- icon: layers-2
- impact: 3
- usage: 4

## Why

- `serves`: A person setting up modules: they can set a value for the whole project, for one module or for their own machine only, and know which one a module will use.
- `origin`: Settings were still filed under categories the module list had dropped, and nothing said which of the two places won. `docs/adr/0021`

## Rules

### layers: Which value wins

- `order-decides` [BR-14]: The order of the layers is what decides, and nothing about how a value is written may outrank it. The order is stated where the layers are, so it can be checked: an order only applied, never written, can invert without anything failing.
- `own-key-in-params` [BR-14]: A key one module reads belongs in that module's `params:`; `settings:` holds what is no module's, such as `settings.team.roles`, which declares the team, is owned by `feature/agent-team` and is read by three modules.
- `per-machine-layer` [BR-14]: Layer 3 lets one developer run a different value without changing what the repository says. The cost is stated: two machines can resolve different settings from one repository, so a composition is reproducible in its modules, which the qualified key guarantees, and not necessarily in its values. Whoever needs to know what a machine actually resolved asks the tooling rather than reading the file.
- `read-through-the-cascade` [BR-15]: A module reads its configuration through the cascade, never out of the raw configuration file: reading `settings:` directly resolves layer 1 and silently discards the other two, so a documented per-machine override changes nothing for the only thing that consumes it.
- `provenance-names-what-answered` answers `observability`: A layer left carrying nothing once its bare keys are dropped is not named among the layers that answered: the provenance names what resolved, never what merely exists.

### empty-values: Keys left empty

- `value-never-absence` [BR-14]: A layer overrides with a value and never with an absence: a key written with no value carries nothing, at any depth, and the layer beneath answers. Writing keys bare is what migrating one at a time produces, and it must not erase the layer it defers to.
- `what-a-higher-layer-keeps` [BR-14]: Written in a higher layer, a value overwrites the lower one; an empty block keeps every key the lower layer held, since blocks merge; an empty list replaces the lower list, since lists replace. Writing `[]` is therefore the one way a layer removes what is beneath it, and a layer writing only `[]` counts as having answered.
- `no-other-subtraction` [BR-14]: No layer can otherwise subtract what a lower one carried. A project that needs a key genuinely absent removes it from the layer that carries it.

### failing: When settings are missing

- `unresolved-stops` [BR-16, BR-3] answers `errors`, `reliability`: A module that cannot resolve its configuration, the resolver absent or no layer carrying the block it reads, names what it could not resolve and for which module, proposes the next step, and stops. It does not answer from its own defaults: there is no degraded mode to continue in, because every later answer would be well-formed and wrong, on values nobody chose.
- `a-diagnostic-reports` [BR-16] answers `observability`: A command whose purpose is to diagnose the composition reports an unresolved configuration as one of its checks instead of stopping.
- `defaults-said-out-loud` answers `observability`: A module may carry a default for a knob it can sensibly do without, and says so when one stands in. It may not carry one for the thing it exists to resolve, where the default is indistinguishable from a resolved answer. Which of its keys is which is the module's own to state, in its README.
- `unresolvable-is-never-cleared` [BR-16]: The state where a configuration cannot be resolved is reached by no layer carrying the block, never by clearing one.

### old-shape: The old way of writing

- `names-its-retired-nest` [BR-15] answers `maintainability`: While a module still reads keys under a retired `settings.<slot>` nest, it names that nest to the resolver when it asks: the cascade reconciles the two shapes, and only for a nest it has been told about.

## Data

### layers

- `three-layers` [BR-14]: Three layers, each overriding the one before: 1, `settings:` in `.scrumia/config.yaml`, versioned; 2, the module's own `modules[<key>].params:`, versioned, over which the same block under an app's `modules` wins when the settings are read for that app; 3, `.scrumia/config.local.yaml`, gitignored and never committed.

## Technical

### empty-values

- `merged-per-key`: Merging is per key rather than by choosing a block: a resolver that picked the block that looked newer would drop every key the other still carried onto the consumer's built-in defaults, a well-formed answer nobody configured.
- `nulls-dropped-first`: Nulls are dropped from every layer before the layers combine, at the top of a block or inside one.

### old-shape

- `normalised-before-merging`: `docs/adr/0021` moves what `settings.<slot>` held into the module's `params:`, so the same key exists in two shapes while a project migrates. The resolver, not the consumer, reconciles them: every layer is normalised to the current shape before the layers combine. Reconciled after the merge, shape would decide where the layer must, and the unmigrated per-machine layer, never committed and so carried forward by nothing, would be the one discarded.
- `shape-within-a-layer`: At the top level of a layer, the key is read there: the current shape wins within its layer. Only under that layer's retired `settings.<slot>` nest, it is read there for the deprecation window. Both in one layer, they merge, the top-level key winning per key and never per block. Both in different layers, the later layer's value is read whichever shape carries it.
- `absent-nest-is-clean`: A nest no layer carries resolves clean and empty: a fully migrated project names one that is gone, and a resolver that failed on it would stop every consumer the moment the migration succeeded.
- `nest-closes-consumers-first` answers `maintainability`: Reading the retired nest is a deprecation like any other, and `feature/release-versioning` decides when it closes. The release that removes it is named in the module's own changelog, under `Deprecated`, where a project updating a module actually reads. It closes in the consumers first and in the resolver last: the resolver cannot drop the mapping while a module still names one.

## Criteria

- `later-layer-wins` (nominal) [AC-18, BR-14] proves `three-layers`, `order-decides`: Given a key present in `settings:`, overridden in a module's `params:`, and overridden again in the project's local layer, when the module reads it, then the local layer's value wins, then the module's, then the base, and the order is stated where the layers are, not only applied. Test: `tools/test_scrumia_extends.py` > `test_ac18_a_setting_resolves_through_three_layers`; `tools/test_init_migration.py` > `test_ac18_the_three_layers_are_stated_in_order`.
- `shared-key-stays-in-the-base` (nominal) [AC-18, BR-14] proves `own-key-in-params`: Given a key several modules write, present only in `settings:`, when each of them reads it, then all of them see it, and nothing requires it to be moved inside one module's block. Test: `tools/test_scrumia_extends.py` > `test_ac18_a_setting_resolves_through_three_layers` (two modules read the same key from `settings:`); `tools/test_init_migration.py` > `test_ac18_the_cascade_reaches_what_the_template_wrote` for one module.
- `raw-read-misses-overrides` (limit) [AC-18, BR-15] proves `read-through-the-cascade`: Given a module that opens `.scrumia/config.yaml` and reads `settings:` for itself, when the same key is overridden in layer 2 or layer 3, then that module resolves the base value and neither override reaches it: the layers are consumed through the cascade, or they are decoration. Test: none automated for a module that reads the file itself, checked by reading how each tool gets its settings. The other side is asserted for the two tools that go through the cascade, which the overrides do reach: `tools/test_settings_cascade_model.py` > `test_layer_three_reaches_the_policy`, `test_layer_two_reaches_the_policy`; `tools/test_settings_cascade_board.py` > `test_layer_three_reaches_the_board`, `test_layer_two_reaches_the_board`.
- `unresolved-says-so` (limit) [AC-19, BR-16] proves `unresolved-stops`: Given a module whose configuration cannot be resolved (the resolver is not reachable, it fails, or no layer carries the block that module reads), when the module runs, then it names what it could not resolve and for which module, proposes the next step, and stops; and it does not fall back to its own built-in defaults, because an answer computed from defaults is indistinguishable from one computed from configuration, for the caller and for the person reading the output afterwards. Test: in part, `tools/test_settings_cascade_model.py` > `test_settings_that_cannot_be_read_stop_the_tool`, `test_no_policy_at_all_stops_the_tool`; `tools/test_settings_cascade_board.py` > `test_unresolved_settings_stop_the_tool`, `test_board_settings_gate_before_the_api` (resolver not reachable, settings that cannot be read, or no layer carrying the block: the tool names what is missing and stops without answering, and the board names the module); none automated for the next step proposed, checked by reading the message.
- `diagnostic-still-runs` (limit) [AC-19] proves `a-diagnostic-reports`: Given a command whose whole purpose is to diagnose the composition, when the configuration cannot be resolved, then it reports the failure and runs on: a diagnostic that cannot run when the composition is broken diagnoses nothing. Test: `tools/test_settings_cascade_board.py` > `test_doctor_diagnoses_rather_than_dies`, `test_doctor_does_not_certify_an_empty_board`.
- `shape-never-outranks-layer` (limit) [AC-20, BR-14, BR-15] proves `shape-within-a-layer`, `order-decides`: Given one layer carrying a module's key under the retired `settings.<slot>` nest and another layer carrying the same key in the current shape, when the module reads it, then the later layer answers whichever shape it wrote the key in. Test: `tools/test_settings_cascade_board.py` > `test_the_rule_is_layer_order_not_a_shape_preference`, `test_a_stale_local_layer_outranks_a_migrated_repository`.
- `both-shapes-in-one-layer` (limit) [AC-20] proves `shape-within-a-layer`: Given one layer carrying that key in both shapes at once, when the module reads it, then the current shape wins, key by key, and the retired nest answers only for what the current shape does not carry. Test: `tools/test_settings_cascade_board.py` > `test_within_one_layer_the_current_shape_wins`.
- `finished-migration-resolves` (limit) [AC-20] proves `absent-nest-is-clean`: Given a module naming a retired nest that no layer carries, when the module reads its configuration, then it resolves, carrying nothing on that nest's account: a project whose migration is finished is not a project whose modules stop resolving. Test: `tools/test_settings_cascade_board.py` > `test_a_retired_nest_no_layer_carries_resolves_clean`.
- `bare-key-defers` (limit) [AC-21, BR-14] proves `value-never-absence`: Given a key written bare in one layer, over a layer that carries a value for it, when the module reads it, then the layer beneath answers, whether the bare key sits at the top of the block or inside one: a key written bare is a key not yet migrated, never a value. Test: `tools/test_settings_cascade_model.py` > `test_a_bare_key_below_the_top_level_does_not_erase_the_layer_beneath`, `test_a_bare_key_mid_migration_is_absence_not_a_value` inside a block; `tools/test_settings_cascade_board.py` > `test_a_layer_of_bare_keys_is_not_named_among_those_that_answered` at the top of one.
- `all-bare-layer-not-named` (limit) [AC-21] proves `provenance-names-what-answered`: Given a layer whose every key is written bare, when the configuration is read, then that layer is not named among the layers that answered: naming a layer whose value is discarded is worse than naming none, on the one output whose job is to make the cascade checkable. Test: `tools/test_settings_cascade_board.py` > `test_a_layer_of_bare_keys_is_not_named_among_those_that_answered`.
- `bare-cell-defers` (limit) [AC-21] proves `value-never-absence`: Given a table a module reads by cell, one cell written bare in the layer above the one carrying the table, when the module reads that cell, then the lower layer's cell answers. A table has a hole where a layer leaves the cell out and never where a layer writes it empty: the two look alike in a file and mean opposite things. Test: none automated. Checked by writing one cell bare in the local layer over a configured table and reading it.

## Assessment

- `maintainability` (treated): Two shapes of the same key live side by side while a project moves to the new one. Probability 2.
