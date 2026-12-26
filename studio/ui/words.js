"use strict";
/** The interface in French, by its English sentence. A name between braces is replaced when the
 * sentence is shown. What a project wrote is never in here. */
const FR = {
  // The menu
  "Features": "Fonctionnalités", "Everything the product does, by area": "Tout ce que fait le produit, par domaine",
  "Relations": "Relations", "One brick, what it is made of and what it reaches": "Une brique, de quoi elle est faite et ce qu'elle touche",
  "Map": "Carte", "Every brick at once, and what ties them": "Toutes les briques d'un coup, et leurs liens",
  "To do": "À faire", "What waits for you": "Ce qui vous attend", "wait for a person": "attendent une personne",
  "Decisions": "Décisions", "What was settled, by whom, and what is open": "Ce qui est tranché, par qui, et ce qui reste ouvert",
  "Roadmap": "Feuille de route", "What comes next, later, or not at all": "Ce qui vient ensuite, plus tard, ou pas du tout",
  "Tickets": "Tickets", "What is ready, under way and done": "Ce qui est prêt, en cours et fini",
  "Analysis": "Analyse", "What each feature weighs": "Ce que pèse chaque fonctionnalité",
  "Documentation": "Documentation", "The guides of the project and its modules": "Les guides du projet et de ses modules",
  "Links": "Liens", "Environments and official documentation": "Les environnements et la documentation officielle",
  "My display": "Mon affichage", "The language, the typeface, the theme and your colours": "La langue, la police, le thème et vos couleurs",
  "Menu": "Menu", "Screens": "Écrans", "Search": "Rechercher",

  // Kinds, types of information, marks
  "Feature": "Fonctionnalité", "Constraint": "Contrainte", "Constraints": "Contraintes", "Data": "Données", "Mechanism": "Mécanisme", "Mechanisms": "Mécanismes",
  "what the product does": "ce que fait le produit", "what must always hold": "ce qui doit toujours être respecté", "what is kept, and its shape": "ce qui est gardé, et sa forme", "how it works": "comment cela marche",
  "Why": "Pourquoi", "Who it is for": "À qui cela sert",
  "Screen": "Écran", "What the person sees": "Ce que la personne voit",
  "Rules": "Règles", "What it does": "Ce que cela fait", "What must always be respected": "Ce qui doit toujours être respecté",
  "Contract": "Contrat", "Contract and data": "Contrat et données", "What is exchanged and kept": "Ce qui est échangé et gardé",
  "Acceptance criterion": "Critère d'acceptation", "Acceptance criteria": "Critères d'acceptation", "how it is checked": "comment on vérifie",
  "Technical": "Technique", "How it is built": "Comment c'est construit",
  "Criteria": "Critères", "How it is checked": "Comment on vérifie",
  "All": "Tout", "Product": "Produit", "Developer": "Développeur", "Test": "Test",
  "limit case": "cas limite", "accessibility": "accessibilité",
  "Accessibility": "Accessibilité", "No automated test": "Aucun test automatique", "Ideas waiting": "Idées en attente", "Decisions waiting": "Décisions en attente",
  "Teal": "Vert d'eau", "Red": "Rouge", "Blue": "Bleu", "Ink": "Encre", "Violet": "Violet", "Gold": "Or", "Pink": "Rose", "Green": "Vert", "Slate": "Ardoise",
  "Flag": "Drapeau", "Star": "Étoile", "Window": "Fenêtre", "Stop sign": "Panneau stop", "Lock": "Cadenas", "Shield": "Bouclier", "Cylinder": "Cylindre", "Table": "Tableau", "Sheet": "Feuille", "Gear": "Engrenage", "Bolt": "Éclair", "Play": "Lecture",

  // States
  "Next version": "Prochaine version", "Later": "Plus tard", "To decide": "À décider", "Declined": "Refusé",
  "Chosen by an agent alone": "Choisi par un agent seul", "Decided by a person": "Décidé par une personne",
  "Suggested answer": "Réponse conseillée", "An agent chose, nobody has confirmed": "Un agent a choisi, personne n'a confirmé", "Decided": "Décidé",
  "UX": "UX", "Security": "Sécurité", "Legal": "Juridique", "Process": "Organisation",
  "High impact": "Impact fort", "Medium impact": "Impact moyen", "Low impact": "Impact faible", "Blocks work": "Bloque le travail",

  // Counts
  "{n} feature": "{n} fonctionnalité", "{n} features": "{n} fonctionnalités",
  "{n} other feature": "{n} autre fonctionnalité", "{n} other features": "{n} autres fonctionnalités",
  "{n} other brick": "{n} autre brique", "{n} other bricks": "{n} autres briques",
  "In common: {names}": "En commun : {names}", "Only the same constraint": "Seulement la même contrainte",
  "These features follow a common constraint. Nothing else ties them.": "Ces fonctionnalités suivent une contrainte commune. Rien d'autre ne les relie.",
  "Shares no data and no mechanism with another feature.": "Ne partage ni donnée ni mécanisme avec une autre fonctionnalité.",
  "{features} only follow the same constraint.": "Contrainte commune seulement : {features}.",
  "{n} word": "{n} mot", "{n} words": "{n} mots", "{n} ticket": "{n} ticket", "{n} tickets": "{n} tickets",
  "{n} thing": "{n} point", "{n} things": "{n} points", "{n} question": "{n} question", "{n} questions": "{n} questions",
  "{n} of {all}": "{n} sur {all}", "{kept} of {all}": "{kept} sur {all}",

  // Features
  "What the product does": "Ce que fait le produit",
  "Choose one to know more, or unfold it to see what it is made of.": "Choisissez-en une pour en savoir plus, ou dépliez-la pour voir de quoi elle est faite.",
  "Keep only": "Ne garder que", "Show": "Afficher", "Marks": "Repères", "Included bricks": "Briques incluses",
  "No feature has all these marks.": "Aucune fonctionnalité n'a tous ces repères.",
  "What {name} includes": "Ce qu'inclut {name}", "Without an area": "Sans domaine", "Not converted yet": "Pas encore converties", "Still in the older format.": "Encore dans l'ancien format.",

  // The drawer
  "Close": "Fermer", "Read it": "Lire", "See its relations": "Voir ses relations", "words, all included": "mots, tout compris", "criteria with a test": "critères avec un test", "shared bricks": "briques partagées", "features reached": "fonctionnalités touchées",
  "Ideas waiting on it": "Idées en attente à son sujet", "Made of": "Composée de", "Included by": "Incluse par",
  "Change its icon": "Changer son icône", "The choice holds for the whole project. Icons other bricks carry are left out.": "Le choix vaut pour tout le projet. Les icônes déjà prises ne sont pas proposées.",
  "Its icon is changed, for everyone who opens this project.": "Son icône est changée, pour tous ceux qui ouvrent ce projet.",

  // To do
  "Nothing waits for you": "Rien ne vous attend",
  "The most pressing first. Each has a suggested answer.": "Les plus pressées d'abord. Chacune a une réponse conseillée.",
  "Chosen without you": "Choisi sans vous", "An agent settled them while working. Confirm them, or choose otherwise.": "Un agent les a tranchées en travaillant. Confirmez-les, ou choisissez autrement.",
  "To repair": "À réparer", "To look at": "À regarder", "Open": "Ouvrir",
  "Questions on an idea": "Questions sur une idée", "The idea stays closed until someone answers.": "L'idée reste fermée tant que personne ne répond.",
  "Ready to be approved": "Prêtes à être approuvées", "Nothing blocks them: approving writes them into the specs.": "Rien ne les bloque\u00a0: les approuver les écrit dans les specs.",
  "Ideas to sort": "Idées à trier", "Next version, later, or declined.": "Prochaine version, plus tard, ou refusée.",

  // Map and relations
  "What the specs are made of": "De quoi les specs sont faites",
  "Each feature on the right is assembled from the bricks before it. Point at one to see everything it is tied to, open it to read it.": "Chaque fonctionnalité, à droite, est assemblée à partir des briques qui la précèdent. Passez sur l'une pour voir tous ses liens, ouvrez-la pour la lire.",
  "Brought by {name}": "Venue avec {name}", "Also in {features}": "Aussi dans {features}", "Only here": "Seulement ici",
  "Includes it directly": "L'inclut directement", "Through another brick": "Par une autre brique", "includes directly": "inclut directement", "through another brick": "par une autre brique",
  "What it includes": "Ce qu'elle inclut", "In the centre": "Au centre", "Features sharing these bricks": "Fonctionnalités qui partagent ces briques", "Features it reaches": "Fonctionnalités touchées",
  "Put another brick in the centre": "Mettre une autre brique au centre",
  "Changing its shared bricks can reach {features}.": "Changer ses briques partagées peut toucher {features}.", "Changing it can reach {features}.": "La changer peut toucher {features}.",
  "Changing its bricks reaches no other feature.": "Changer ses briques ne touche aucune autre fonctionnalité.", "Changing it reaches no feature.": "La changer ne touche aucune fonctionnalité.",

  // One brick
  "Read": "Lire", "Comes with the module {name}, and is changed there.": "Vient avec le module {name}, et se change là-bas.",
  "Given": "Au départ", "When": "Quand", "Then": "Alors", "Test: {name}": "Test\u00a0: {name}",
  "Shared: changing it reaches {features}": "Partagée\u00a0: la changer touche {features}",
  "Essential": "Essentiel", "Summary to read again": "Résumé à relire", "no automated test": "pas de test automatique", "From {name}": "Vient de {name}",
  "{n} criterion": "{n} critère", "{n} criteria": "{n} critères",
  "Numbers mark what this feature brings. Grey is what is there without it.": "Les numéros montrent ce que cette fonctionnalité apporte. En gris, ce qui existe sans elle.",
  "Sketch of {name}": "Croquis de {name}", "What the drawing shows": "Ce que montre le dessin", "The rest of the screen": "Le reste de l'écran",
  "At a glance": "En un coup d'œil", "rules": "règles", "criteria": "critères", "{own} its own, {brought} brought by shared bricks": "{own} à elle, {brought} apportées par des briques partagées", "{n} name an automated test": "{n} nomment un test automatique",
  "Decisions behind it": "Décisions liées", "Thought of, not approved": "Envisagé, pas approuvé",
  "Shares bricks with": "Partage des briques avec", "Shares no brick with another feature.": "Ne partage aucune brique avec une autre fonctionnalité.", "Reaches no feature.": "Ne touche aucune fonctionnalité.",
  "Show and hide": "Afficher et masquer", "Ready-made reading": "Lecture toute prête", "Reading length": "Longueur de lecture", "Summaries": "Résumés", "Titles": "Titres", "In full": "Complet",
  "Types of information": "Types d'information", "Origin": "Origine", "Hide": "Masquer", "Hide {name}": "Masquer {name}",
  "Nothing here for this reading. Choose a type of information to show.": "Rien ici pour cette lecture. Choisissez un type d'information à afficher.",

  // Analysis
  "under 1 %": "moins de 1\u00a0%", "{words}, {share} its own": "{words}, dont {share} à elle", "Its own text": "Son propre texte", "Brought in from shared bricks": "Apporté par des briques partagées",
  "The words an agent holds in its context if it brings in the whole feature. The middle one here is {words}.": "Les mots qu'un agent garde en tête s'il prend la fonctionnalité entière. Celle du milieu, ici, fait {words}.",
  "Words": "Mots", "Criteria with a test": "Critères avec un test", "Checks met": "Contrôles réussis",
  "also in {bricks}": "aussi dans {bricks}", "only here": "seulement ici", "Open this brick": "Ouvrir cette brique",
  "{words} once everything is brought in": "{words} une fois tout réuni", "{times} times the middle feature of this project ({words}).": "{times} fois la fonctionnalité du milieu de ce projet ({words}).",
  "What can be checked by counting": "Ce qui se vérifie en comptant", "Yes": "Oui", "No": "Non", "Longest sentence to read:": "La phrase la plus longue\u00a0:",
  "It says why it exists": "Elle dit pourquoi elle existe", "It has criteria": "Elle a des critères", "Every criterion names an automated test": "Chaque critère nomme un test automatique", "At least one criterion covers a limit case": "Au moins un critère couvre un cas limite", "Its screen is drawn": "Son écran est dessiné",
  "{words}, status {status}. Still one directory of files: it can be searched here, and read there.": "{words}, état {status}. Encore un dossier de fichiers\u00a0: on peut y chercher d'ici, et la lire là-bas.", "Its index names": "Son sommaire cite",

  // Tickets
  "Draft": "Brouillon", "None.": "Aucun.", "No sprint": "Sans sprint", "Closed without being finished": "Fermés sans être finis", "Discussion": "Discussion", "Discussions": "Discussions",
  "Reading the tickets…": "Lecture des tickets…", "The tickets could not be read": "Les tickets n'ont pas pu être lus", "What follows is from the last time.": "Ce qui suit date de la dernière fois.",
  "Read at {time}.": "Lu à {time}.", "Finished tickets are left out.": "Les tickets finis ne sont pas montrés.", "Nothing can be changed from here.": "Rien ne se change d'ici.",
  "Only {read} of {all} are shown: the tracker holds more than one reading brings.": "Seulement {read} sur {all} sont montrés\u00a0: il y en a plus qu'une lecture n'en rapporte.",
  "By column": "Par colonne", "By sprint": "Par sprint", "Read again": "Relire", "With finished ones": "Avec les finis",
  "No ticket names it. One that writes {name} in its text shows here.": "Aucun ticket ne la nomme. Celui qui écrit {name} dans son texte apparaît ici.",

  // Links and documentation
  "They open in your own browser.": "Ils s'ouvrent dans votre navigateur.", "This project": "Ce projet", "this project": "ce projet",
  "What the project and its modules give to read. The search looks in it too.": "Ce que le projet et ses modules donnent à lire. La recherche y regarde aussi.",

  // Roadmap
  "The roadmap": "La feuille de route",
  "Nothing here is built, and nobody should build it: a proposal enters the specs only when it is approved. Declined ones stay, so the same idea is not studied twice.": "Rien de ceci n'est construit, et personne ne doit le construire\u00a0: une proposition n'entre dans les specs qu'une fois approuvée. Les refusées restent, pour ne pas étudier deux fois la même idée.",
  "{things} to settle first": "{things} à régler d'abord", "Ready, {tickets}": "Prête, {tickets}",
  "New brick": "Nouvelle brique", "Includes": "Inclut", "Adds": "Ajoute", "Rewords": "Reformule", "Removes": "Retire",
  "What it changes": "Ce qu'elle change", "Today": "Aujourd'hui", "Proposed": "Proposé", "Also concerns": "Concerne aussi",
  "To settle first": "À régler d'abord", "Features to check again": "Fonctionnalités à revérifier", "Tickets it would open": "Tickets qu'elle ouvrirait", "after {bricks}": "après {bricks}",
  "This is a read-only copy. Decide from the application, or tell your agent.": "Ceci est une copie en lecture seule. Décidez depuis l'application, ou dites-le à votre agent.",
  "Now: {state}.": "Maintenant\u00a0: {state}.", "Written into the specs": "Écrit dans les specs",
  "“{title}” is now part of the specs on this branch, and the proposal is gone from the folder: git keeps it. Nothing was committed or sent to the tracker.": "«\u00a0{title}\u00a0» fait maintenant partie des specs sur cette branche, et la proposition a quitté le dossier\u00a0: git la garde. Rien n'a été validé dans git ni envoyé vers les tickets.",
  "Your decision": "Votre décision", "Reason": "Raison", "Approve and write into the specs": "Approuver et écrire dans les specs", "Move to {state}": "Passer à «\u00a0{state}\u00a0»",

  // Decisions
  "What was decided, and what is open": "Ce qui est décidé, et ce qui reste ouvert", "{questions}, the most pressing first.": "{questions}, les plus pressées d'abord.",
  "State": "État", "Domain": "Sujet", "Impact": "Impact", "{state}: ": "{state}\u00a0: ",
  "Tell the agents at work": "Prévenir les agents au travail", "What changed since the last commit, by name only. Each agent opens what concerns it.": "Ce qui a changé depuis le dernier commit, par nom seulement. Chaque agent ouvre ce qui le concerne.", "Write the message": "Écrire le message",
  "For": "Pour", "Against": "Contre", "No answer suggested yet.": "Pas encore de réponse conseillée.", "Drawing for: {name}": "Dessin pour\u00a0: {name}",
  "The choices": "Les choix", "Suggested": "Conseillé", "Chosen": "Choisi", "Chosen by an agent": "Choisi par un agent", "Where it comes from": "D'où elle vient", "It concerns": "Elle concerne", "Another answer would reach {features}": "Une autre réponse toucherait {features}",
  "Your reason, if you want to leave one": "Votre raison, si vous voulez en laisser une", "Another answer": "Une autre réponse", "Another answer, written beside": "Une autre réponse, écrite à côté",
  "Write your answer, or choose one of the others.": "Écrivez votre réponse, ou choisissez-en une autre.", "Decided. The bricks it concerns may need rewording.": "C'est décidé. Les briques concernées sont peut-être à reformuler.",
  "Confirm it, or choose otherwise": "Confirmez, ou choisissez autrement", "Change your mind": "Changer d'avis", "Answer": "Réponse", "Why this answer": "Pourquoi cette réponse", "Decide": "Décider",
  "Translate into {language}": "Traduire en {language}", "Translating…": "Traduction en cours…", "Only to read it here. Nothing is written in the project.": "Seulement pour lire ici. Rien n'est écrit dans le projet.",
  "Automatic translation.": "Traduction automatique.", "It may be wrong: the original is what counts.": "Elle peut se tromper : c'est l'original qui compte.", "Show the original": "Afficher l'original",

  // Search
  "Search or go to": "Rechercher ou aller à", "A feature, a rule, a view": "Une fonctionnalité, une règle, un écran", "Answers": "Réponses", "Go to": "Aller à", "Shared bricks": "Briques partagées",
  "Closest to “{words}”": "Le plus proche de «\u00a0{words}\u00a0»", "Nothing for “{words}”": "Rien pour «\u00a0{words}\u00a0»", "Nothing for “{words}”.": "Rien pour «\u00a0{words}\u00a0».",
  "Looking in the rules…": "Recherche dans les règles…", "Type part of a name.": "Tapez une partie du nom.", "Every rule close to “{words}”": "Toutes les règles proches de «\u00a0{words}\u00a0»",

  // My display
  "Language of the interface": "Langue de l'interface", "Same as the system": "Celle du système", "Typeface": "Police", "Your system's": "Celle de votre système", "Theme": "Thème", "Light": "Clair", "Dark": "Sombre",
  "Yours alone: it follows you in every project, and no repository holds it.": "Pour vous seul\u00a0: ces choix vous suivent dans tous les projets, et aucun dépôt ne les garde.",
  "Titles and summaries are read in the language chosen. The rules stay in the one the project is written in.": "Les titres et les résumés se lisent dans la langue choisie. Les règles restent dans la langue du projet.", "Language of the project's texts": "Langue des textes du projet", "Same as the interface": "Comme l'interface",
  "My marks for each type of information": "Mes repères pour chaque type d'information", "My marks for each module": "Mes repères pour chaque module", "Each module comes with its own. They tell where a rule, a guide or a link comes from.": "Chaque module arrive avec les siens. Ils disent d'où vient une règle, un guide ou un lien.", "Another icon": "Une autre icône", "Tick": "Coche", "Target": "Cible", "Medal": "Médaille", "Colour, frame and name say the kind. The picture inside says which brick it is.": "La couleur, le cadre et le nom disent la sorte. Le dessin à l'intérieur dit de quelle brique il s'agit.",
  "Colour": "Couleur", "Symbol": "Symbole", "Back to the first settings": "Revenir aux réglages de départ", "Kept in": "Gardé dans", "This copy keeps them in the browser.": "Cette copie les garde dans le navigateur.",
  "This browser keeps nothing: the choice lasts until the page closes.": "Ce navigateur ne garde rien\u00a0: le choix tient jusqu'à la fermeture de la page.", "Your preferences could not be read.": "Vos préférences n'ont pas pu être lues.",

  // The window
  "Not here any more": "Ce n'est plus là", "{name} is not in this project.": "{name} n'est pas dans ce projet.", "Which project?": "Quel projet\u00a0?", "Folder that holds specs/bricks": "Dossier qui contient specs/bricks",
};
