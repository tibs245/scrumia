/** What the engine answers: studio/engine/src/studio.rs, workspace.rs and projects.rs are the source. */
export type Kind = "feature" | "constraint" | "contract" | "data" | "mechanism";
/** A criterion is no brick, yet it wears a mark of its own and is found the same way. */
export type Marked = Kind | "criterion";
export type View =
  | "Why"
  | "Scope"
  | "Sends"
  | "Receives"
  | "Refusals"
  | "Fields"
  | "Values"
  | "Rules"
  | "Screen"
  | "Contract"
  | "Data"
  | "Technical"
  | "Criteria";
/** A type with its limits, as `studio/engine/src/shape.rs` reads it. */
export type Shape =
  | { is: "text"; min: number; max: number }
  | { is: "integer"; min: number; max: number; room: "small" | "normal" | "large" }
  | { is: "decimal"; min: string; max: string; decimals: number }
  | { is: "boolean" | "date" | "time" | "datetime" | "identifier" }
  | { is: "choice"; among: string[] }
  | { is: "data"; id: string }
  | { is: "list"; of: Shape; min: number; max: number };
export type Field = Shape & { name: string; view: View; text: string; optional: boolean; unique: boolean };
export type Args = Record<string, string>;
export type Fact = {
  name: string;
  view: View;
  case: string | null;
  was: string[];
  /** What a criterion proves: a rule of its brick by its name, another by its whole one. */
  proves: string[];
  /** The group of its brick it is read in. */
  group: string | null;
  text: string;
};
/** Rules of one brick read together, under one name. */
export type Group = { name: string; title: string };
export type SummaryLine = { facts: string[]; text: string; old?: boolean };
export type Stage = "draft" | "complete" | "ready" | "implemented" | "obsolete";
/** One thing missing, the step it holds back, and the rules, bricks or decisions it is about. */
export type Point = { before: Stage; what: string; n: number; about: string[] };
/** `studio/engine/src/standing.rs` works it out. */
export type Standing = {
  stage: Stage;
  apps: string[];
  /** All that each step asks, answered; `lack` names the point that is missing. */
  checks: { before: Stage; says: string; lack: string | null }[];
  lacks: Point[];
  debt: Point[];
  owed: number;
  parts: [built: number, all: number] | null;
};
export type Move = { id: string; by: string };
export type Weight = {
  total: number;
  parts: { id: string; args: Args; words: number }[];
  criteria: number;
  tested: number;
  /** All that a criterion may prove, and what one does. */
  rules: number;
  proved: number;
  checks: { what: string; met: boolean; of?: [number, number] | null }[];
  longest: [string, number] | null;
};
export type Brick = {
  /** Says which text of it is on screen: only that one can be written over. */
  mark: string;
  id: string;
  kind: Kind;
  module: string | null;
  title: string;
  icon: string | null;
  area: string | null;
  /** The features it is made of, in the order they are read, and the one it is a part of. */
  parts: string[];
  part_of: string | null;
  /** Why it is meant for the whole product, whoever uses it today. */
  generic: string | null;
  /** Where it belongs, worked out from the features that use it. */
  home: { by: string[]; at: string | null; area: string | null } | null;
  groups: Group[];
  /** By language: what each group is called, and what it holds. */
  group_words: Record<string, Record<string, [name: string, says: string]>>;
  params: string[];
  uses: { id: string; args: Args }[];
  overwrites: { target: string; by: string }[];
  facts: Fact[];
  /** Its lines that carry a type, read. */
  fields: Field[];
  /** What a data that is one single value looks like. */
  shape: Shape | null;
  effect: "reads" | "changes" | null;
  /** The apps that answer a contract, and those that call it. */
  provided: string[];
  called: string[];
  /** For a feature, the apps or the folders where it is built. */
  implemented: string[];
  /** Why it is to go, and what takes its place. */
  /** Why somebody holds it back as a draft. */
  draft: string | null;
  obsolete: string | null;
  /** What is known not to hold in what is built. */
  debts: string[];
  /** How far a feature is; none for a shared brick. */
  standing: Standing | null;
  titles: Record<string, string>;
  summaries: Record<string, SummaryLine[]>;
  sketch: { html: string; rules: string[]; sizes: Size[] } | null;
  weight: Weight;
  used_by: string[];
  reaches: string[];
  proposals: string[];
  decisions: string[];
  leads?: Move[];
  reached?: string | null;
};
export type DecisionState = "open" | "settled-by-agent" | "settled-by-person";
export type Decision = {
  /** Says which text of it is on screen: only that one can be decided on. */
  mark: string;
  id: string;
  title: string;
  situation: string;
  state: DecisionState;
  answer: string | null;
  impact: string;
  domain: string;
  blocks?: boolean;
  about: string[];
  settled?: string | null;
  said?: string | null;
  /** The GitHub account of who settled it. */
  by?: string | null;
  archived?: string | null;
  /** The accounts it is for. */
  asked: string[];
  why: string[];
  context: string[];
  options: { name: string; text: string; gains: string[]; costs: string[] }[];
  drawn: string | null;
  /** How else people ask it: only the search reads them. */
  other_words: string[];
  reach: string[];
};
export type ProposalState = "next" | "later" | "undecided" | "declined";
export type Proposal = {
  mark: string;
  id: string;
  title: string;
  state: ProposalState;
  reason: string;
  questions: string[];
  touches: string[];
  bricks: string[];
  changes: { op: "create" | "use" | "add" | "change" | "remove"; target: string; before: string | null; after: string | null }[];
  blockers: string[];
  recheck: string[];
  tickets: { title: string; after: string[] }[];
};
export type Area = { name: string; icon: string; colour: string; text: string };
/** An area as it is to be, with its words in the language read when that is another one. */
export type AreaSent = Area & { was: string | null; told: { language: string; name: string; text: string } | null };
export type Page = { id: string; title: string; path: string; source: string; module: string | null; text?: string };
export type Link = { name: string; address: string; module: string | null };
export type Look = { module: string; icon: string; colour: string };
export type Finding = { error: boolean; about: string; message: string };
export type Step = { at: string; rule: string | null; text: string; offered: boolean; by: string | null };
/** What leaves the main way, and where it comes back; without a way back, it ends there. */
export type Detour = {
  name: string;
  way: "Alternative" | "Failure";
  when: string;
  after: number;
  steps: Step[];
  back: { to: number; offered: boolean; by: string | null } | null;
};
export type Size = "phone" | "half" | "computer";
export type Journey = {
  id: string;
  title: string;
  who: string;
  goal: string;
  steps: Step[];
  detours: Detour[];
};
export type Screen = { id: string; depth: number | null; to: Move[]; from: string[]; journeys: string[] };
/** No domain listed: all of them. */
export type Decider = { login: string; domains: string[]; from: "low" | "medium" | "high" };
/** What a module says it offers, installed or not. Its sentences are English; `words` has them in other languages. */
export type Offer = {
  module: string;
  /** Published with ScrumIA: only those are added from the studio. */
  official: boolean;
  icon: string;
  colour: string;
  group: "work" | "code" | "quality" | "interface" | "mobile" | "other";
  says: string;
  /** The rules the agents follow with it. */
  rules: number;
  goes: string[];
  /** Its page on the site, by language. */
  pages: Record<string, string>;
  readme: string | null;
  commands: { run: string; with: string; says: string; group: "start" | "ticket" | "review" | "quality" | "setup" }[];
  settings: Setting[];
  words: Record<string, Record<string, string>>;
};
export type SettingValue = string | number | boolean;
export type Setting = {
  /** Where it is written under the module, `sprint.max_tickets`. */
  key: string;
  says: string;
  kind: "text" | "number" | "switch" | "choice";
  /** What holds when nothing is written. */
  usual: string | null;
  among: { value: string; says: string }[];
};
export type ModuleState = "ready" | "update" | "absent" | "withdrawn" | "conflict" | "unread" | "unknown";
export type Folder = {
  /** None for the whole project. */
  name: string | null;
  path: string | null;
  modules: {
    module: string;
    official: boolean;
    state: ModuleState;
    version: string | null;
    /** A later version can be had. */
    available: string | null;
    /** False when it was read from an older form of the configuration, which the studio does not write. */
    written: boolean;
    /** The value written for each of its settings; absent when none is. */
    values: Record<string, SettingValue>;
  }[];
};
/** Each needs the next, and the last needs the first: bricks, or the apps that call each other. */
export type Circle = { apps: boolean; through: string[] };
/** Written and not recorded, or recorded on this branch only. */
export type Where = "unsaved" | "branch";
export type Fresh = {
  bricks: Record<string, { at: Where; new: boolean; facts: Record<string, Where> }>;
  journeys: Record<string, Where>;
  decisions: Record<string, Where>;
  proposals: Record<string, Where>;
  /** When each brick was last recorded with a change, in seconds. */
  changed: Record<string, number>;
};
export type Studio = {
  views: View[];
  bricks: Brick[];
  middle: number;
  areas: Area[];
  area_words: Record<string, Record<string, [string, string]>>;
  /** By language, then by the sentence as the project writes it. */
  words: Record<string, Record<string, string>>;
  deciders: Decider[];
  languages: { code: string; name: string; main?: boolean }[];
  legacy: { id: string; title: string; brief: string; words: number; status: string; links: string[] }[];
  decisions: Decision[];
  proposals: Proposal[];
  findings: Finding[];
  links: Link[];
  tickets: { shown: "board" | "sprints" } | null;
  pages: Page[];
  looks: Look[];
  modules: string[];
  /** From elsewhere, and nobody has read yet what they tell the agents. */
  unread: string[];
  offers: Offer[];
  /** The whole project first, then each of its folders. */
  folders: Folder[];
  /** Where modules come from. Those of a trusted one are never read first. */
  marketplaces: { name: string; modules: string[]; looked: string | null; trusted: boolean }[];
  circles: Circle[];
  /** What a module offers to look at beyond what the specs ask; none without that module. */
  maturity: Measured | null;
  fresh: Fresh;
  journeys?: Journey[];
  screens?: Screen[];
};

/** `studio/engine/src/maturity.rs`: what may be looked at beyond what the specs must say. None of it is required. */
export type Looked = {
  aspect: string;
  /** None when nobody looked. */
  status: "treated" | "ignored" | "irrelevant" | null;
  reason: string;
  /** Its own rules that answer it, then the bricks it includes that do. */
  rules: string[];
  by: string[];
  impact: number | null;
  probability: number | null;
  /** Impact times probability; 0 is unknown, never low. */
  risk: number;
};
export type Maturity = {
  aspects: Looked[];
  highest: number;
  risks: number;
  unknown: number;
  accepted: number;
  included: [id: string, highest: number][];
  impact: number | null;
  usage: number | null;
  reaches: number;
  confirmed: [who: string, day: string] | null;
  /** The bricks that changed since it was confirmed. */
  changed: string[];
  incoherent: string[];
};
export type Measured = {
  module: string;
  /** False until the project chose its aspects: nothing shows before. */
  ready: boolean;
  aspects: { name: string; title: string; asks: string }[];
  off: string[];
  areas: string[];
  bricks: Record<string, Maturity>;
};
export type Stability = "unknown" | "stable" | "to watch" | "not stable" | "unstable";
/** The bugs of the last days, open or closed. */
export type Recent = {
  bugs: {
    number: number | null;
    title: string;
    url: string | null;
    features: string[];
    impact: number | null;
    probability: number | null;
  }[];
  /** Why the count cannot be trusted. */
  unread: string | null;
  /** Only the features that have one. */
  levels: Record<string, Stability>;
};

export type Ticket = {
  number: number | null;
  title: string;
  url: string | null;
  labels: string[];
  milestone: string | null;
  due: string | null;
  bricks: string[];
  status?: string;
};
export type Board = {
  columns: { name: string; tickets: Ticket[] }[];
  closed: Ticket[];
  discussions: Ticket[];
  colours?: Record<string, string>;
  finished: boolean;
  read: number;
  total: number;
  recent: Recent | null;
};
export type Hit = { at: string; title: string; text: string; source: "brick" | "page" | "decision" | "proposal" | "journey" | "legacy" };

/** Something already written that says nearly the same: a rule, a decision, a proposal, or a file. */
export type Near = { id: string; kind: "decision" | "proposal" | "rule" | "journey" | "adr" | "old"; brief: string };
/** How it was found: by the model, or by words, and then why. */
export type How = { by_meaning: boolean; lack: string | null; sent_to: string | null; read: number; all: number };
export type Compared<T> = { near: T; how: How };
/** A sentence being written, and the name its answer comes back under. */
export type Asking = { key: string; text: string; criterion?: boolean; whole?: boolean };

/** What git would run in a folder and that nobody said yes to. `open` when it is the project on screen. */
export type Doubt = { root: string; known: boolean; open: boolean; scripts: Script[] };
/** `studio/engine/src/unread.rs`: what a module from elsewhere says, new or changed since a person read it. */
export type Unread = {
  key: string;
  module: string;
  known: boolean;
  /** False when one of its files cannot be checked: nobody can say yes. */
  sound: boolean;
  mark: string;
  texts: { name: string; text: string; shown: boolean; changed: boolean; hides: boolean }[];
};
export type Script = { name: string; was: string | null; now: string; shown: boolean };
export type KnownProject = { root: string; name: string; branch: string | null; here: boolean; open: boolean };
/** Who holds the key used for GitHub, as `github.rs` finds it. */
export type Holder = "studio" | "variable" | "gh" | "git";
/** A command of this machine the studio or the agents run, as `tools.rs` finds it. */
export type Tool = {
  name: string;
  state: "ready" | "absent" | "old";
  version: string | null;
  cure: string | null;
  oldest: string | null;
  page: string | null;
};
/** What this studio is, and the pages about it, as `about.rs` gives them. */
export type About = {
  version: string;
  dated: string | null;
  pages: Record<"site" | "help" | "source" | "versions" | "problem" | "licence" | "developer" | "developer_site", string>;
};
export type Published = { version: string; published: string | null; later: boolean };
export type Changed = { path: string; what: What; specs: boolean };
export type What = "added" | "changed" | "removed";
export type Workspace = {
  root: string;
  name: string;
  git: boolean;
  branch: string | null;
  main: string | null;
  remote: boolean;
  published: boolean;
  ahead: number;
  behind: number;
  changed: Changed[];
  clashes: Clash[];
};
/** Two sides that wrote the same lines differently. `with` is null once joining them has begun elsewhere. */
export type Clash = { with: string | null; shared: boolean; files: string[] };
/** Where a shared link leads on this machine. */
export type Followed = {
  project: string;
  address: string;
  at: string;
  branch: string | null;
  root: string | null;
  name: string | null;
  open: boolean;
  on: string | null;
  known: boolean;
  behind: number;
  offline: string | null;
};
export type Branch = {
  name: string;
  current: boolean;
  main: boolean;
  published: boolean;
  local: boolean;
  ahead: number;
  behind: number;
  when: string;
  who: string;
  /** Everyone's branch holds all it says. */
  joined: boolean;
  /** The branch it was started from, when that one is not everyone's. */
  from: string | null;
  /** The other folder it is open in. */
  folder: string | null;
};
/** One folder of the project: git keeps several side by side, each on its own branch. */
export type SideFolder = {
  root: string;
  branch: string | null;
  current: boolean;
  /** All the others hang on it. */
  first: boolean;
  held: boolean;
  gone: boolean;
  changed: number;
  /** What git ignores there, and so keeps nowhere. */
  unkept: string[];
};
export type BranchDecision = {
  id: string;
  title: string;
  situation: string;
  state: DecisionState;
  what: What;
  answer: string | null;
  impact: string;
  about: string[];
};
export type BranchView = {
  name: string;
  against: string;
  bricks: {
    id: string;
    title: string;
    what: What;
    facts: { name: string; view: View; what: What; before: string | null; after: string | null }[];
    uses: { added: string[]; removed: string[] };
    overwrites: { added: string[]; removed: string[] };
  }[];
  decisions: BranchDecision[];
  waiting: BranchDecision[];
  proposals: { id: string; title: string; state: ProposalState; what: What }[];
  problems: Finding[];
  contradictions: string[];
  ahead: number;
  behind: number;
  /** What was recorded, the latest first. */
  records: { title: string; who: string; when: string }[];
  /** The lines added to each changelog. */
  changelogs: { path: string; added: string[] }[];
};
export type PullRequest = { number: number; title: string; url: string; draft: boolean; state: string; into: string | null };

/** A brick as the engine is asked to write it: `features/draft.ts` makes it, and what carries it reads no more than this. */
export type Sent = { id: string; mark: string | null; [line: string]: unknown };
