import { language } from "./language";

/** What the engine answers about branches and folders, word for word as it writes it, and its French.
 * Whatever is not here, such as what git itself says, is shown as it came. */
export const TOLD: Record<string, string> = {
  // About the modules of the project.
  "{what} These features lose its rules: {}.": "{what} Ces fonctionnalités perdent ses règles\u00a0: {1}.",
  "`{m}` was withdrawn: `{source}` does not publish it. Declare what replaces it, or take it out of `{CONFIG}`.":
    "`{m}` a été retiré\u00a0: `{source}` ne le publie pas. Déclarez ce qui le remplace, ou enlevez-le de `{CONFIG}`.",
  "`{m}` is not installed on this machine: what it adds does not show.":
    "`{m}` n'est pas installé sur cette machine\u00a0: ce qu'il apporte ne s'affiche pas.",
  "`{m}` is installed in two versions and neither is chosen: what it adds does not show.":
    "`{m}` est installé en deux versions, et aucune n'est choisie\u00a0: ce qu'il apporte ne s'affiche pas.",
  "`{m}` is not declared in `{CONFIG}`, and rules of it are used here.":
    "`{m}` n'est pas déclaré dans `{CONFIG}`, alors que ses règles servent ici.",
  "{who} {own} from the module {m}, which is not here": "{who} {own} du module {m}, qui n'est pas là",
  "Git is not installed on this machine.": "Git n'est pas installé sur cette machine.",
  "This folder holds no project: neither specs nor a ScrumIA configuration.":
    "Ce dossier ne contient pas de projet\u00a0: ni specs, ni configuration ScrumIA.",
  "{id} is still cited by {}. Archive it, or correct them first.":
    "{id} est encore citée par {1}. Archivez-la, ou corrigez d'abord ces briques.",
  "This project is not kept in git, so it has no branches and nothing can be recorded or sent.":
    "Ce projet n'est pas suivi par git\u00a0: il n'a pas de branche, et rien ne peut être enregistré ni envoyé.",
  "Two versions are being put together by another tool, and that is not finished: finish it there first.":
    "Un autre outil est en train de réunir deux versions, et ce n'est pas terminé\u00a0: finissez-le là-bas d'abord.",
  "This folder is on no branch: start one, and what is here will follow.":
    "Ce dossier n'est sur aucune branche\u00a0: commencez-en une, et ce qui est ici suivra.",
  "`{on}` is everyone's branch: start a branch first, then {what} there.":
    "`{on}` est la branche de tout le monde\u00a0: commencez d'abord une branche, puis reprenez là-bas.",
  "This project is on this machine only: it has no `origin` to share with.":
    "Ce projet n'est que sur cette machine\u00a0: il n'a pas d'`origin` où le partager.",
  "There is nothing new on {from}.": "Il n'y a rien de nouveau sur {from}.",
  "Nothing was changed: what comes from {from} touches {} you changed and did not record: {}. Record first, then try again.":
    "Rien n'a changé\u00a0: ce qui vient de {from} touche {1} que vous avez modifiés sans les enregistrer\u00a0: {2}. Enregistrez d'abord, puis réessayez.",
  "Received {} from {from}.": "Reçu\u00a0: {0} depuis {from}.",
  "Nothing was changed: here and on {from}, the same lines were written differently in {}: {}. Someone has to choose between them, with a tool that shows both.":
    "Rien n'a changé\u00a0: ici et sur {from}, les mêmes lignes ont été écrites différemment dans {1}\u00a0: {2}. Quelqu'un doit choisir, avec un outil qui montre les deux.",
  "Nothing was changed: this branch and {from} have no beginning in common.":
    "Rien n'a changé\u00a0: cette branche et {from} n'ont aucun début en commun.",
  "Nothing was changed: git could not tell whether both sides fit together. It needs version 2.38 or newer.":
    "Rien n'a changé\u00a0: git n'a pas su dire si les deux côtés vont ensemble. Il faut la version 2.38 ou plus récente.",
  "Nothing was sent: someone sent changes to `{on}` since. Receive them first, then send.":
    "Rien n'a été envoyé\u00a0: quelqu'un a envoyé des modifications sur `{on}` entre-temps. Recevez-les d'abord, puis envoyez.",
  "Give the branch a title with letters or digits.": "Donnez à la branche un titre avec des lettres ou des chiffres.",
  "There is already a branch called `{other}`: choose another title, or switch to it.":
    "Une branche s'appelle déjà `{other}`\u00a0: choisissez un autre titre, ou passez sur elle.",
  "You are now on the new branch `{name}`.{followed}": "Vous êtes maintenant sur la nouvelle branche `{name}`.{followed}",
  " {} not recorded yet came along.": " {0} pas encore enregistrés ont suivi.",
  "You are already on `{name}`.": "Vous êtes déjà sur `{name}`.",
  "{} not recorded yet: record {} before switching to another branch.":
    "{0} pas encore enregistrés\u00a0: enregistrez-les avant de changer de branche.",
  "`{name}` is already open in another folder, {}: open that folder instead.":
    "`{name}` est déjà ouverte dans un autre dossier, {1}\u00a0: ouvrez plutôt ce dossier.",
  "You are now on `{name}`.": "Vous êtes maintenant sur `{name}`.",
  "Say in a few words what changed: nothing is recorded without it.":
    "Dites en quelques mots ce qui a changé\u00a0: rien n'est enregistré sans cela.",
  "Choose at least one file to record.": "Choisissez au moins un fichier à enregistrer.",
  "Nothing was recorded: `{other}` is not among the changed files. Look at the list again, it may have moved.":
    "Rien n'a été enregistré\u00a0: `{other}` n'est pas parmi les fichiers modifiés. Regardez de nouveau la liste, elle a pu bouger.",
  "Recorded {} on `{on}`, on this machine only until you send.":
    "Enregistré\u00a0: {0} sur `{on}`, sur cette machine seulement jusqu'à l'envoi.",
  "Nothing is recorded yet, so there is nothing to send.": "Rien n'est encore enregistré\u00a0: il n'y a rien à envoyer.",
  "`{on}` is sent: others can see it.{left}": "`{on}` est envoyée\u00a0: les autres peuvent la voir.{left}",
  " What is not recorded stayed here: {}.": " Ce qui n'est pas enregistré est resté ici\u00a0: {0}.",
  "`{on}` was never sent, so nobody can have added to it: there is nothing to receive.":
    "`{on}` n'a jamais été envoyée\u00a0: personne n'a pu y ajouter quoi que ce soit, il n'y a rien à recevoir.",
  "`origin` has no main branch to catch up with.": "`origin` n'a pas de branche principale à rattraper.",
  "This text changed since you read it. It is shown again: read it, then decide.":
    "Ce texte a changé depuis que vous l'avez lu. Le voici de nouveau\u00a0: lisez-le, puis décidez.",
  "Give the proposal a title.": "Donnez un titre à la proposition.",
  "Nothing is recorded yet, so there is nothing to propose.": "Rien n'est encore enregistré\u00a0: il n'y a rien à proposer.",
  "`{on}` has nothing more than `{main}`: record something first.":
    "`{on}` n'a rien de plus que `{main}`\u00a0: enregistrez d'abord quelque chose.",
  "`{on}` is already proposed: {}": "`{on}` est déjà proposée\u00a0: {1}",
  "The proposal was sent, but GitHub gave no address for it: look for it there.":
    "La proposition est envoyée, mais GitHub n'a pas donné son adresse\u00a0: cherchez-la là-bas.",
  "Proposing goes through GitHub's own command, `gh`, which is not installed on this machine.":
    "Proposer passe par la commande de GitHub, `gh`, qui n'est pas installée sur cette machine.",
  "GitHub does not know you on this machine yet: run `gh auth login` once, then try again.":
    "GitHub ne vous connaît pas encore sur cette machine\u00a0: lancez `gh auth login` une fois, puis réessayez.",
  "GitHub did not accept. {}": "GitHub n'a pas accepté. {0}",
  "This project has no main branch to compare with: neither the one `origin` names, nor `main`, nor `master`.":
    "Ce projet n'a pas de branche principale à laquelle comparer\u00a0: ni celle que nomme `origin`, ni `main`, ni `master`.",
  "There is no branch called `{name}` here or on `origin`.": "Aucune branche ne s'appelle `{name}`, ni ici ni sur `origin`.",
  "`{name}` and `{against}` have no beginning in common, so they cannot be compared.":
    "`{name}` et `{against}` n'ont aucun début en commun\u00a0: on ne peut pas les comparer.",
  "The server does not know who you are on this machine: sign in to it first (for GitHub, `gh auth login`).":
    "Le serveur ne sait pas qui vous êtes sur cette machine\u00a0: connectez-vous d'abord (pour GitHub, `gh auth login`).",
  "The server cannot be reached: look at your connection, then try again.":
    "Le serveur est injoignable\u00a0: vérifiez votre connexion, puis réessayez.",
  "The `origin` of this project is not an address others can reach.":
    "L'`origin` de ce projet n'est pas une adresse que les autres peuvent atteindre.",
  "This is not a link made by the studio, or a part of it is missing.":
    "Ce n'est pas un lien fait par le studio, ou il en manque un morceau.",
  "Another program is using git on this project right now: try again in a moment.":
    "Un autre programme utilise git sur ce projet en ce moment\u00a0: réessayez dans un instant.",
  "This is the answer that came back: {}": "Voici la réponse reçue\u00a0: {0}",
  "Nothing was received.": "Rien n'a été reçu.",
  "`{module}` is not a module of ScrumIA.": "`{module}` n'est pas un module de ScrumIA.",
  "`{name}` is not a folder of this project any more.": "`{name}` n'est plus un dossier de ce projet.",
  "`{module}` is not declared there any more.": "`{module}` n'est plus déclaré à cet endroit.",
  "`{module}` has no setting `{name}`.": "`{module}` n'a pas de réglage `{name}`.",
  "`{}` does not take {value}.": "`{0}` n'accepte pas {value}.",
  "{CONFIG} was not changed. {e}": "`{CONFIG}` n'a pas changé. {e}",
  "{CONFIG} could not be read: {e}": "`{CONFIG}` n'a pas pu être lu : {e}",
  "This file is written in a way the studio does not change: do it by hand.":
    "Ce fichier est écrit d'une façon que le studio ne sait pas modifier : changez-le à la main.",
  "Claude Code was not found on this machine: it is what installs a module. Install it from https://claude.com/claude-code, then try again.":
    "Claude Code est introuvable sur cette machine : c'est lui qui installe un module. Installez-le depuis https://claude.com/claude-code, puis réessayez.",
  "Claude Code did not do it: {why}": "Claude Code n'a pas pu le faire : {why}",
  "Claude Code gave a list that could not be read: {e}": "La liste donnée par Claude Code n'a pas pu être lue : {e}",
  "Claude Code does not list the modules of ScrumIA once added.": "Claude Code ne trouve pas les modules de ScrumIA après leur ajout.",
  "`{module}` was not installed by Claude Code: it is updated where it is.":
    "`{module}` n'a pas été installé par Claude Code : il se met à jour là où il se trouve.",
  "Nothing was changed.": "Rien n'a changé.",
  "Nothing was sent.": "Rien n'a été envoyé.",
  "Nothing was recorded.": "Rien n'a été enregistré.",
  "No branch was started.": "Aucune branche n'a été commencée.",
  "The branch was not switched.": "La branche n'a pas changé.",
};

const HOLE = /\{(\w*)\}/;
const literal = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const rules = Object.entries(TOLD).map(([en, fr]) => {
  const pieces = en.split(HOLE);
  const names = pieces.filter((_, i) => i % 2);
  return { fr, names, all: new RegExp(`^${pieces.map((p, i) => (i % 2 ? "(.*?)" : literal(p))).join("")}$`, "s") };
});
const COUNTED: [RegExp, string][] = [
  [/^uses (?=[\w-]+\/)/, "utilise "],
  [/^leads to (?=[\w-]+\/)/, "mène à "],
  [/\b(\d+) files?( are| is)?\b/g, "$1 fichier(s)"],
  [/\b(\d+) recorded changes?\b/g, "$1 enregistrement(s)"],
  [/` on `origin`/g, "` sur `origin`"],
  [/^(.*) and (\d+) more$/, "$1 et $2 de plus"],
];

/** A sentence of the engine in the language of the interface. */
export function told(text: string): string {
  if (language() === "en") return text;
  for (const { all, names, fr } of rules) {
    const found = all.exec(text);
    if (!found) continue;
    const parts = found.slice(1).map((x) => told(x));
    return fr.replace(/\{(\w+)\}/g, (_, n: string) => (/^\d+$/.test(n) ? parts[Number(n)] : parts[names.indexOf(n)]) ?? "");
  }
  // What failed is named first, then what git said of it.
  const [, what, rest] = /^((?:Nothing|No branch|The branch) [^.]+\.) (.+)$/s.exec(text) ?? [];
  if (what && rest && TOLD[what]) return `${TOLD[what]} ${told(rest)}`;
  return COUNTED.reduce((s, [en, fr]) => s.replace(en, fr), text)
    .replace(/\b1 (\w+)\(s\)/g, "1 $1")
    .replace(/\(s\)/g, "s");
}
export const reason = (error: unknown) => told(error instanceof Error ? error.message : String(error));
