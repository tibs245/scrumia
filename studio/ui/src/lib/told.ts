import { language } from "./language";

/** What the engine answers about branches and folders, word for word as it writes it, and its French.
 * Whatever is not here, such as what git itself says, is shown as it came. */
export const TOLD: Record<string, string> = {
  // Beyond what the specs ask.
  "`{aspect}` is {status}, and yet a rule answers it: {}": "`{aspect}` est {status}, et pourtant une règle y répond\u00a0: {2}",
  "`{a}` is no aspect of this project": "`{a}` n'est pas un aspect de ce projet",
  ignored: "laissé de côté exprès",
  irrelevant: "sans objet",
  "The aspect `{name}` of `{module}` is switched on or off: write true or false.":
    "L'aspect `{name}` de `{module}` est allumé ou éteint\u00a0: écrivez true ou false.",
  "The aspect `{name}` is not one of `{module}`: say in a sentence what it asks.":
    "L'aspect `{name}` ne vient pas de `{module}`\u00a0: dites en une phrase ce qu'il demande.",
  "`{}` measures the area `{a}`, which no feature hangs from.": "`{0}` mesure le domaine `{a}`, où il n'y a aucune fonctionnalité.",
  "The configuration does not say which repository: it lacks `project.repo`.":
    "La configuration ne dit pas quel dépôt\u00a0: il manque `project.repo`.",
  "There are too many tickets: only some were read.": "Il y a trop de tickets\u00a0: seule une partie a été lue.",
  // About the modules of the project.
  "{what} These features lose its rules: {}.": "{what} Ces fonctionnalités perdent ses règles\u00a0: {1}.",
  "`{m}` was withdrawn: `{source}` does not publish it. Declare what replaces it, or take it out of `{CONFIG}`.":
    "`{m}` a été retiré\u00a0: `{source}` ne le publie pas. Déclarez ce qui le remplace, ou enlevez-le de `{CONFIG}`.",
  "`{m}` is not installed on this machine: what it adds does not show.":
    "`{m}` n'est pas installé sur cette machine\u00a0: ce qu'il apporte ne s'affiche pas.",
  "`{m}` is installed in two versions and neither is chosen: what it adds does not show.":
    "`{m}` est installé en deux versions, et aucune n'est choisie\u00a0: ce qu'il apporte ne s'affiche pas.",
  "`{m}` comes from elsewhere, and nobody has read what it tells your agents: it does not count until you have.":
    "`{m}` vient d'ailleurs, et personne n'a lu ce qu'il dit à vos agents\u00a0: il ne compte pas tant que vous ne l'avez pas lu.",
  "`settings.marketplaces` in {CONFIG} is not a list of marketplaces: the modules are read.":
    "`settings.marketplaces` dans {CONFIG} n'est pas une liste de marketplaces\u00a0: les modules sont à lire.",
  "`settings.marketplaces` in {CONFIG} says neither `trusted` nor `read` for `{name}`: its modules are read.":
    "`settings.marketplaces` dans {CONFIG} ne dit ni `trusted` ni `read` pour `{name}`\u00a0: ses modules sont à lire.",
  "`{name}` is not the name of a marketplace: it is written `owner/name`.":
    "`{name}` n'est pas le nom d'une marketplace\u00a0: il s'écrit `owner/name`.",
  "No module here was installed by Claude Code: there is nowhere to look.":
    "Aucun module d'ici n'a été installé par Claude Code\u00a0: il n'y a nulle part où chercher.",
  "Nothing was kept: this module has changed since it was shown. Read it again.":
    "Rien n'a été gardé\u00a0: ce module a changé depuis qu'il a été affiché. Relisez-le.",
  "What waits to be read could not be listed: {e}": "Ce qui attend d'être lu n'a pas pu être listé\u00a0: {e}",
  "`{m}` is not declared in `{CONFIG}`, and rules of it are used here.":
    "`{m}` n'est pas déclaré dans `{CONFIG}`, alors que ses règles servent ici.",
  "{who} {own} from the module {m}, which is not here": "{who} {own} du module {m}, qui n'est pas là",
  "Git is not installed on this machine.": "Git n'est pas installé sur cette machine.",
  "Claude Code was not found on this machine: the modules of this project cannot be read.":
    "Claude Code est introuvable sur cette machine\u00a0: les modules de ce projet ne peuvent pas être lus.",
  "`jq` is not installed on this machine: the modules of this project cannot be read.":
    "`jq` n'est pas installé sur cette machine\u00a0: les modules de ce projet ne peuvent pas être lus.",
  "`yq` is not installed on this machine: the modules of this project cannot be read.":
    "`yq` n'est pas installé sur cette machine\u00a0: les modules de ce projet ne peuvent pas être lus.",
  "Your system does not let the studio read this folder. On a Mac: System Settings, Privacy & Security, Files and Folders.":
    "Votre système ne laisse pas le studio lire ce dossier. Sur Mac\u00a0: Réglages Système, Confidentialité et sécurité, Fichiers et dossiers.",
  "This folder holds no project: neither specs nor a ScrumIA configuration. Your agent can add them: its prompt is in My projects.":
    "Ce dossier ne contient pas de projet\u00a0: ni specs, ni configuration ScrumIA. Votre agent peut les ajouter\u00a0: son prompt est dans Mes projets.",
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
  "`{kind}` is no kind of branch.": "`{kind}` n'est pas un type de branche.",
  "There is already something at {}: move it away first.": "Il y a déjà quelque chose à cet endroit, {0} : déplacez-le d'abord.",
  "No folder was made.": "Aucun dossier n'a été créé.",
  "The name of this folder cannot be read.": "Le nom de ce dossier est illisible.",
  "This is no folder of the project any more.": "Ce dossier ne fait plus partie du projet.",
  "The folder was not taken away.": "Le dossier n'a pas été supprimé.",
  "The folder was not taken away: {why}": "Le dossier n'a pas été supprimé : {why}",
  "all the others hang on it.": "tous les autres en dépendent.",
  "it is the one on screen. Open another one first.": "c'est celui qui est à l'écran. Ouvrez-en un autre d'abord.",
  "someone asked git to keep it, perhaps an agent at work there.":
    "quelqu'un a demandé à git de le garder, peut-être un agent qui y travaille.",
  "{} not recorded there. Open it and record first.": "{0} non enregistré(s) dedans. Ouvrez-le et enregistrez d'abord.",
  "it is on no branch, so what was recorded there would be lost. Open it and start a branch first.":
    "il n'est sur aucune branche, donc ce qui y est enregistré serait perdu. Ouvrez-le et commencez une branche d'abord.",
  "files that git ignores appeared there. Look at the list again.": "des fichiers que git ignore y sont apparus. Relisez la liste.",
  "The folder is gone. `{branch}` is still there, with all that was recorded.":
    "Le dossier est supprimé. `{branch}` est toujours là, avec tout ce qui est enregistré.",
  "`{name}` is not on this machine: there is nothing to delete here.":
    "`{name}` n'est pas sur cette machine : il n'y a rien à supprimer ici.",
  "`{name}` is everyone's branch: it stays.": "`{name}` est la branche commune : elle reste.",
  "You are on `{name}`: work on another branch first.": "Vous êtes sur `{name}` : passez d'abord sur une autre branche.",
  "`{name}` is open in another folder, {}: take that folder away first.":
    "`{name}` est ouverte dans un autre dossier, {1} : supprimez d'abord ce dossier.",
  "`{name}` was not deleted: it holds work that is nowhere else. Work on it and send it first.":
    "`{name}` n'a pas été supprimée : elle contient du travail qui n'existe nulle part ailleurs. Allez dessus et envoyez-le d'abord.",
  "The branch was not deleted.": "La branche n'a pas été supprimée.",
  "`{name}` is no longer on this machine. It is still on the server.":
    "`{name}` n'est plus sur cette machine. Elle est toujours sur le serveur.",
  "`{name}` is deleted: everyone's branch holds all it said.": "`{name}` est supprimée : la branche commune contient déjà tout.",
  "`{on}` cannot be proposed to itself: choose another branch.":
    "`{on}` ne peut pas être proposée à elle-même : choisissez une autre branche.",
  "`{main}` was never sent: nothing can be proposed to it yet.": "`{main}` n'a jamais été envoyée : on ne peut encore rien lui proposer.",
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
  "Nothing was done: what git runs in this project has changed. Read it first, then try again.":
    "Rien n'a été fait\u00a0: ce que git lance dans ce projet a changé. Lisez-le d'abord, puis recommencez.",
  "Nothing was recorded.": "Rien n'a été enregistré.",
  "No branch was started.": "Aucune branche n'a été commencée.",
  "The branch was not switched.": "La branche n'a pas changé.",
  // About contracts, data and their types.
  "{id} has {v}: only a brick of the kind `{kind}` does": "{id} a {v}\u00a0: seule une brique de la sorte `{kind}` en a",
  "{here} says no type between parentheses: expected {}": "{here} ne dit pas son type entre parenthèses. On attend {1}",
  "{id} is one thing only: `Fields`, `Values` or a `type`": "{id} ne peut être qu'une seule chose\u00a0: `Fields`, `Values` ou un `type`",
  "{id} has one value: a choice has at least 2": "{id} n'a qu'une valeur\u00a0: un choix en a au moins 2",
  "{id} is a value: its `type` is text, a number, a date or a choice, and each field says whether it is `optional` or `unique`":
    "{id} est une valeur\u00a0: son `type` est un texte, un nombre, une date ou un choix, et c'est à chaque champ de dire s'il est `optional` ou `unique`",
  "{id} can never be made: each needs the other to be there first, {}. Make one of these fields `optional`":
    "{id} ne pourra jamais être créée\u00a0: chacune a besoin que l'autre existe d'abord, {1}. Rendez un de ces champs `optional`",
  "{id} has a `type`: only a kind of data does": "{id} a un `type`\u00a0: seule une donnée en a un",
  "{id} says who provides or calls it, or its effect: only a contract does":
    "{id} dit qui la fournit ou l'appelle, ou son effet\u00a0: seul un contrat le fait",
  "{here} is a {to}, which does not exist": "{here} est {to}, qui n'existe pas",
  "{here} is a {to}, which says neither its `Fields`, its `Values` nor its `type`":
    "{here} est {to}, qui ne dit ni ses `Fields`, ni ses `Values`, ni son `type`",
  "{id} says neither what is sent nor what is received": "{id} ne dit ni ce qui est envoyé, ni ce qui revient",
  "{id} does not say its effect: `- effect: reads` when asking twice changes nothing, else `- effect: changes`":
    "{id} ne dit pas son effet\u00a0: `- effect: reads` quand demander deux fois ne change rien, sinon `- effect: changes`",
  "{id} has no example that goes well: a criterion marked `nominal`, given, when, then":
    "{id} n'a pas d'exemple où tout se passe bien\u00a0: un critère marqué `nominal`, étant donné, quand, alors",
  "{id} may refuse with `{}`, and no example shows it": "{id} peut refuser avec `{1}`, et aucun exemple ne le montre",
  "{id} does not say which app provides it: `- provided: <app>`":
    "{id} ne dit pas quelle application le fournit\u00a0: `- provided: <app>`",
  "{id} names the app `{app}`, which the configuration does not": "{id} nomme l'application `{app}`, que la configuration ne connaît pas",
  "{}.{} is `{}`, and {}.{} is `{}`: the same thing has the same limits, or another name":
    "{0}.{1} est `{2}`, et {3}.{4} est `{5}`\u00a0: la même chose a les mêmes limites, ou un autre nom",
  "{} are the same choice, {}: write it once as a `data/<name>` with its `Values`":
    "{0} sont le même choix, {1}\u00a0: écrivez-le une seule fois, dans une `data/<name>` avec ses `Values`",
  "`{flag}` is written twice": "`{flag}` est écrit deux fois",
  "the values of a list are separated by `|`": "les valeurs d'une liste sont séparées par `|`",
  "a list holds `data/<name>`, or a type with no limit of its own, not `{of}`":
    "une liste contient `data/<name>`, ou un type sans limite propre, pas `{of}`",
  "a list says how many it holds: `list of data/line, 1 to 100`":
    "une liste dit combien elle en contient\u00a0: `list of data/line, 1 to 100`",
  "a text has at least 1 character: one that may be missing is `optional`":
    "un texte a au moins 1 caractère\u00a0: celui qui peut manquer est `optional`",
  "a text says its length: `text, 1 to 80`": "un texte dit sa longueur\u00a0: `text, 1 to 80`",
  "an integer says its limits: `integer, 1 to 999`": "un nombre entier dit ses limites\u00a0: `integer, 1 to 999`",
  "a decimal says its limits and how many decimals it has: `decimal, 0 to 9999.99, 2 decimals`":
    "un nombre à virgule dit ses limites et combien de chiffres il a après la virgule\u00a0: `decimal, 0 to 9999.99, 2 decimals`",
  "`{kind}` is not a type": "`{kind}` n'est pas un type",
  "`{kind}` takes no limit": "`{kind}` ne prend pas de limite",
  "`{bad}` is not a value: lowercase letters, digits and hyphens":
    "`{bad}` n'est pas une valeur\u00a0: des minuscules, des chiffres et des traits d'union",
  "the value `{twice}` is written twice": "la valeur `{twice}` est écrite deux fois",
  "a choice has at least 2 values": "un choix a au moins 2 valeurs",
  "{e}, with at most {decimals} decimals": "{e}, avec au plus {decimals} chiffres après la virgule",
  "`{range}` is not a pair of limits, as `1 to 999`": "`{range}` n'est pas une paire de limites, comme `1 to 999`",
  "`{range}` ends before it starts": "`{range}` finit avant de commencer",
  "`{range}` leaves room for nothing": "`{range}` ne laisse de place à rien",
  "`{precision}` is not a number of decimals, from 1 to {DECIMALS}: `2 decimals`":
    "`{precision}` n'est pas un nombre de chiffres après la virgule, de 1 à {DECIMALS}\u00a0: `2 decimals`",
  "This project has no contract yet.": "Ce projet n'a pas encore de contrat.",
  "The contracts have to be corrected first: {}": "Il faut d'abord corriger les contrats\u00a0: {0}",
  "{id} comes with the module {m}, and is changed there.": "{id} vient du module {m}, et se change là-bas.",
  "{id} does not exist": "{id} n'existe pas",
  "{from} does not exist": "{from} n'existe pas",
  "`{}` is not a name: lowercase letters, digits and hyphens":
    "`{0}` n'est pas un nom : des minuscules, des chiffres et des traits d'union",
  "{} already exists": "{0} existe déjà",
  "{}: no title": "{0} : pas de titre",
  "{}: one of its lines cannot be written as it is. Look at its brackets and its quotes.":
    "{0} : une de ses lignes ne peut pas être écrite ainsi. Regardez ses parenthèses et ses guillemets.",
  "{file} has to be repaired first: {problem}": "{file} est à réparer d'abord : {problem}",
  "{id} cannot go: {} still rely on it.": "{id} ne peut pas partir : {0} s'appuient encore dessus.",
  "An area needs a name without brackets, an icon, a colour and what it covers.":
    "Un domaine a besoin d'un nom sans parenthèses, d'une icône, d'une couleur et de ce qu'il couvre.",
  "There is already an area called `{}`.": "Il y a déjà un domaine appelé `{0}`.",
  "There is no area called `{was}`.": "Il n'y a pas de domaine appelé `{was}`.",
  "No model answers on this machine.": "Aucun modèle ne répond sur cette machine.",
  "The model is not on this machine yet. To get it: ollama pull {}":
    "Le modèle n'est pas encore sur cette machine. Pour l'avoir\u00a0: ollama pull {0}",
  "{} refused the key. It is read from {KEY}, and sent only to {KEY_HOST}.":
    "{0} a refusé la clé. Elle est lue dans {KEY}, et envoyée seulement à {KEY_HOST}.",
  "The model did not answer: {} said {other}.": "Le modèle n'a pas répondu\u00a0: {0} a dit {other}.",
  "{} cannot be reached: {e}": "{0} est injoignable\u00a0: {e}",
  "The answer of the model could not be read.": "La réponse du modèle n'a pas pu être lue.",
  "The model answers with another size than before.": "Le modèle ne répond plus avec la même taille qu'avant.",
  "The configuration does not say which board: it lacks `project_number`, the number at the end of the board's address.":
    "La configuration ne dit pas quel tableau : il manque `project_number`, le numéro à la fin de l'adresse du tableau.",
  "The configuration does not say whose board it is: it lacks `project.repo`.":
    "La configuration ne dit pas à qui est le tableau : il manque `project.repo`.",
  "No module of this project brings tickets.": "Aucun module de ce projet n'apporte de tickets.",
  "This machine holds no key for GitHub. Give one to the studio in “This machine”, or sign in with GitHub's own command: gh auth login --scopes read:project.":
    "Cette machine n'a pas de clé pour GitHub. Donnez-en une au studio dans «\u00a0Cette machine\u00a0», ou connectez-vous avec la commande de GitHub\u00a0: gh auth login --scopes read:project.",
  "This machine holds no key for GitHub. Give one to the studio in “This machine”, or sign in with GitHub's own command: gh auth login.":
    "Cette machine n'a pas de clé pour GitHub. Donnez-en une au studio dans «\u00a0Cette machine\u00a0», ou connectez-vous avec la commande de GitHub\u00a0: gh auth login.",
  "GitHub refused the key of this machine: it is too old, or was withdrawn. Give another to the studio in “This machine”.":
    "GitHub a refusé la clé de cette machine\u00a0: elle est trop vieille, ou a été retirée. Donnez-en une autre au studio dans «\u00a0Cette machine\u00a0».",
  "The key of this machine may not read projects: it lacks the right `read:project`. “This machine” says how to give one that may.":
    "La clé de cette machine ne peut pas lire les projets\u00a0: il lui manque le droit `read:project`. «\u00a0Cette machine\u00a0» dit comment en donner une qui peut.",
  "The organization of this project wants this key approved for it first: on GitHub, in the settings of your keys, “Configure SSO”.":
    "L'organisation de ce projet veut d'abord que cette clé soit autorisée\u00a0: sur GitHub, dans les réglages de vos clés, «\u00a0Configure SSO\u00a0».",
  "GitHub does not let this key do it: it may not see this project, or lacks the right to write pull requests. “This machine” says which rights it needs.":
    "GitHub ne laisse pas cette clé le faire\u00a0: elle ne voit pas ce projet, ou n'a pas le droit d'écrire des pull requests. «\u00a0Cette machine\u00a0» dit quels droits il lui faut.",
  "The server of this project is not a GitHub: propose your branch there, on its own page.":
    "Le serveur de ce projet n'est pas un GitHub\u00a0: proposez votre branche là-bas, sur sa propre page.",
  "The keychain of this machine did not answer: {e}": "Le trousseau de cette machine n'a pas répondu\u00a0: {e}",
  "This is not a key of GitHub: paste it whole, and nothing else.":
    "Ce n'est pas une clé de GitHub\u00a0: collez-la en entier, et rien d'autre.",
  "The answer of GitHub could not be read.": "La réponse de GitHub n'a pas pu être lue.",
  "GitHub cannot be reached: {e}": "GitHub est injoignable : {e}",
  "GitHub asks to wait: this key asked too much, or may not ask. Try again in a few minutes.":
    "GitHub demande d'attendre : cette clé a trop demandé, ou n'a pas le droit de demander. Réessayez dans quelques minutes.",
  "GitHub did not answer: it said {other}.": "GitHub n'a pas répondu : il a dit {other}.",
  "GitHub shows no board number {number} for `{owner}` to this key. Look at the number in the configuration, and at whether the key may read projects.":
    "GitHub ne montre à cette clé aucun tableau numéro {number} pour `{owner}`. Vérifiez le numéro dans la configuration, et que la clé peut lire les projets.",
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
  const [, what, rest] = /^((?:Nothing|No branch|The branch|No folder|The folder) [^.]+\.) (.+)$/s.exec(text) ?? [];
  if (what && rest && TOLD[what]) return `${TOLD[what]} ${told(rest)}`;
  // The field is named first, then what is wrong with its type.
  const [, field, wrong] = /^([\w:-]+\/[\w-]+\.[\w-]+): (.+)$/s.exec(text) ?? [];
  if (field && wrong) return `${field}\u00a0: ${told(wrong)}`;
  return COUNTED.reduce((s, [en, fr]) => s.replace(en, fr), text)
    .replace(/\b1 (\w+)\(s\)/g, "1 $1")
    .replace(/\(s\)/g, "s");
}
export const reason = (error: unknown) => told(error instanceof Error ? error.message : String(error));
