/** The interface in French, by its English sentence. A name between braces is replaced when the
 * sentence is shown. What a project wrote is never in here. */
export const FR: Record<string, string> = {
  "Added": "Ajouté", "Changed": "Modifié", "Removed": "Retiré",
  // The menu
  "Features": "Fonctionnalités", "Everything the product does, by area": "Tout ce que fait le produit, par domaine",
  "Relations": "Relations", "One brick, what it is made of and what it reaches": "Une brique, de quoi elle est faite et ce qu'elle touche",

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
  "Made of": "Composée de", "Included by": "Incluse par",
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
  "under 1 %": "moins de 1\u00a0%", "Its own text": "Son propre texte", 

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
  "They open in your own browser.": "Ils s'ouvrent dans votre navigateur.", "This project": "Ce projet", 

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
  "Search or go to": "Rechercher ou aller à", "A feature, a rule, a view": "Une fonctionnalité, une règle, un écran", "Go to": "Aller à", "Shared bricks": "Briques partagées",
  "Closest to “{words}”": "Le plus proche de «\u00a0{words}\u00a0»", "Nothing for “{words}”": "Rien pour «\u00a0{words}\u00a0»", "Nothing for “{words}”.": "Rien pour «\u00a0{words}\u00a0».",
  "Looking in the rules…": "Recherche dans les règles…", "Type part of a name.": "Tapez une partie du nom.", "Every rule close to “{words}”": "Toutes les règles proches de «\u00a0{words}\u00a0»",

  // My display
  "Language of the interface": "Langue de l'interface", "Same as the system": "Comme le système", "Typeface": "Police", "Your system's": "Celle de votre système", "Theme": "Thème", "Light": "Clair", "Dark": "Sombre",
  "Yours alone: it follows you in every project, and no repository holds it.": "Pour vous seul\u00a0: ces choix vous suivent dans tous les projets, et aucun dépôt ne les garde.",
  "Titles and summaries are read in the language chosen. The rules stay in the one the project is written in.": "Les titres et les résumés se lisent dans la langue choisie. Les règles restent dans la langue du projet.", "Language of the project's texts": "Langue des textes du projet", "Same as the interface": "Comme l'interface",
  "My marks for each type of information": "Mes repères pour chaque type d'information", "My marks for each module": "Mes repères pour chaque module", "Each module comes with its own. They tell where a rule, a guide or a link comes from.": "Chaque module arrive avec les siens. Ils disent d'où vient une règle, un guide ou un lien.", "Another icon": "Une autre icône", "Tick": "Coche", "Target": "Cible", "Medal": "Médaille", "Colour, frame and name say the kind. The picture inside says which brick it is.": "La couleur, le cadre et le nom disent la sorte. Le dessin à l'intérieur dit de quelle brique il s'agit.",
  "Colour": "Couleur", "Symbol": "Symbole", "Back to the first settings": "Revenir aux réglages de départ", "Kept in": "Gardé dans", "This copy keeps them in the browser.": "Cette copie les garde dans le navigateur.",
  "This browser keeps nothing: the choice lasts until the page closes.": "Ce navigateur ne garde rien\u00a0: le choix tient jusqu'à la fermeture de la page.", "Your preferences could not be read.": "Vos préférences n'ont pas pu être lues.",

  // The window
  "Not here any more": "Ce n'est plus là", "{name} is not in this project.": "{name} n'est pas dans ce projet.", "Which project?": "Quel projet\u00a0?", "Folder that holds specs/bricks": "Dossier qui contient specs/bricks",

  // The application
  "Reading the project…": "Lecture du projet…", "Where you are": "Où vous êtes", "Change project": "Changer de projet", "Open another project": "Ouvrir un autre projet",
  "See the branches": "Voir les branches", "For all my projects": "Pour tous mes projets", "Understand": "Comprendre", "Move forward": "Avancer", "Project": "Projet",
  "The screens, and the paths people take": "Les écrans, et les chemins que l'on prend", "Work under way, and what each branch changes": "Le travail en cours, et ce que change chaque branche",
  "What the project asks for, shared by its whole team": "Ce que demande le projet, partagé par toute l'équipe", "Everything at once": "Tout en même temps", "Around one brick": "Autour d'une brique",
  "Leads to": "Mène à", "Ideas around it": "Idées autour", "From here one goes to": "D'ici, on va vers", "Journeys that cross it": "Parcours qui passent par là",
  "No decision matches.": "Aucune décision ne correspond.", "Searching…": "Recherche…", "Animations": "Animations", "None": "Aucune",

  // Analysis
  "{features} weigh more than twice the middle one. The heaviest is {name}.": "{features} pèsent plus du double de celle du milieu. La plus lourde\u00a0: {name}.",
  "{name} is the shared brick that weighs the most: {features} bring it in. Shortening it lightens them all.": "{name} est la brique partagée qui pèse le plus\u00a0: {features} l'incluent. La raccourcir les allège toutes.",
  "{features} have criteria and no automated test.": "{features} avec des critères, mais sans test automatique.",
  "Every feature that has criteria names an automated test.": "Chaque fonctionnalité qui a des critères nomme un test automatique.",
  "A feature weighs what has to be read to work on it: its own words, and those of all it includes. The longer it is, the more an agent spends and the more it can miss.": "Une fonctionnalité pèse ce qu'il faut lire pour travailler dessus\u00a0: ses propres mots, et ceux de tout ce qu'elle inclut. Plus c'est long, plus un agent coûte et plus il peut passer à côté d'une règle.",
  "What stands out": "Ce qui ressort", "From the heaviest to the lightest": "De la plus lourde à la plus légère",
  "Point at a section to know what it is, choose it to open the feature. The middle feature of this project holds {words}; {share} of all that is read is written in the features themselves.": "Passez sur une section pour savoir ce que c'est, cliquez pour ouvrir la fonctionnalité. Celle du milieu contient {words}\u00a0; {share} de tout ce qui se lit est écrit dans les fonctionnalités elles-mêmes.",
  "Where its words come from": "D'où viennent ses mots",
  "Each section is one brick. Point at it to know which, choose it to read it below.": "Chaque section est une brique. Passez dessus pour savoir laquelle, cliquez pour la lire en dessous.",
  "{share} of the whole": "{share} du total", "{kind} it includes": "{kind} qu'elle inclut",
  "Written in this feature alone: changing it concerns nobody else.": "Écrit dans cette fonctionnalité seulement\u00a0: le changer ne touche rien d'autre.",
  "What must always hold. Shared: other features follow the same ones.": "Ce qui doit toujours être vrai. Partagé\u00a0: d'autres fonctionnalités suivent les mêmes.",
  "What is kept, and its shape. Shared with the features that read or write it.": "Ce qui est gardé, et sa forme. Partagé avec les fonctionnalités qui le lisent ou l'écrivent.",
  "How something works. Shared with the features that use it.": "Comment quelque chose fonctionne. Partagé avec les fonctionnalités qui s'en servent.",
  "The biggest: {name}.": "Le plus gros morceau\u00a0: {name}.",

  // Branches
  "Its heading": "Son en-tête", "Before": "Avant", "On this branch": "Sur cette branche", "Open this brick as it is here": "Ouvrir cette brique telle qu'elle est ici",
  "Now includes": "Inclut maintenant", "No longer includes": "N'inclut plus", "Includes with other values": "Inclut avec d'autres valeurs",
  "What it changes compared to {main}, whether already accepted or not.": "Ce qu'elle change par rapport à {main}, que ce soit déjà accepté ou non.",
  "Reading what it changes…": "Lecture de ce qu'elle change…", "Changed on both sides": "Changé des deux côtés",
  "The same rules moved here and on the other side: someone has to choose.": "Les mêmes règles ont bougé ici et de l'autre côté\u00a0: quelqu'un doit choisir.",
  "Decisions that wait for a person": "Décisions qui attendent une personne", "Work on this branch to answer them.": "Travaillez sur cette branche pour y répondre.",
  "Decisions taken": "Décisions prises", "Specs changed": "Spécifications modifiées", "Ideas": "Idées", "Not to be built as they are.": "À ne pas construire telles quelles.",
  "To correct on this branch": "À corriger sur cette branche", "It changes nothing in the specs.": "Elle ne change rien dans les spécifications.", "No spec changed": "Aucune spécification modifiée",
  "It has {changes} of its own.": "Elle a {changes} à elle.", "`{main}` has moved on by {changes}.": "`{main}` a avancé de {changes}.", "You are here": "Vous êtes ici",
  "Everyone's branch": "La branche de tous", "On this machine only": "Sur cette machine seulement", "{who}, {day}.": "{who}, {day}.", "See what it changes": "Voir ce qu'elle change",
  "Branches": "Branches",
  "A branch is a copy where one can work without disturbing anyone. What it changes reaches the others only once it is proposed and accepted.": "Une branche est une copie où l'on travaille sans gêner personne. Ce qu'elle change n'arrive chez les autres qu'une fois proposé et accepté.",
  "Reading the branches…": "Lecture des branches…", "This project is not kept in git, so it has no branch.": "Ce projet n'est pas suivi par git\u00a0: il n'a pas de branche.",
  "All the branches": "Toutes les branches", "As last received. The most recent first.": "Telles que reçues la dernière fois. Les plus récentes d'abord.", "Start a branch": "Commencer une branche",
  "The word git has for it": "Le mot de git pour cela", "{files} outside the specs": "{files} hors des spécifications", "What changed, in a few words": "Ce qui a changé, en quelques mots",
  "Record {files}": "Enregistrer {files}", "Choose a file": "Choisir un fichier", "The draft is proposed.": "Le brouillon est proposé.",
  "Shows your work to the others for reading. As a draft, nothing is merged.": "Montre votre travail aux autres pour relecture. En brouillon, rien n'est fusionné.", "Propose": "Proposer",
  "Proposed as a draft.": "Proposé en brouillon.", "Proposed, ready to be read.": "Proposé, prêt à être relu.", "Asking GitHub…": "Question à GitHub…", "Not proposed yet.": "Pas encore proposé.",
  "Nothing to propose yet: record something first.": "Rien à proposer pour l'instant\u00a0: enregistrez d'abord quelque chose.", "Propose a draft": "Proposer un brouillon", "Its title": "Son titre",
  "What the reader has to know": "Ce que le relecteur doit savoir", "Send and propose": "Envoyer et proposer", "This project is on this machine only.": "Ce projet n'est que sur cette machine.",
  "You are on {branch}": "Vous êtes sur {branch}", "You are on no branch": "Vous n'êtes sur aucune branche",
  "It is everyone's branch: start one of your own to change something.": "C'est la branche de tous\u00a0: commencez la vôtre pour changer quelque chose.", "Receive": "Recevoir",
  "Brings here what the others sent on this branch.": "Apporte ici ce que les autres ont envoyé sur cette branche.", "Nothing new as last heard.": "Rien de nouveau aux dernières nouvelles.",
  "Brings here what changed on everyone's branch since this one began.": "Apporte ici ce qui a changé sur la branche de tous depuis le début de celle-ci.", "Catch up with {main}": "Rattraper {main}",
  "Record": "Enregistrer",
  "Keeps a step of your work, with a sentence to find it again. On this machine only.": "Garde une étape de votre travail, avec une phrase pour la retrouver. Sur cette machine seulement.",
  "{files} changed and not recorded.": "{files} à enregistrer.", "Everything is recorded.": "Tout est enregistré.", "Start a branch first, below": "Commencez d'abord une branche, plus bas",
  "Send": "Envoyer", "Puts what you recorded where the others can see it.": "Met ce que vous avez enregistré là où les autres peuvent le voir.",
  "Everything recorded is sent.": "Tout ce qui est enregistré est envoyé.", "What are you going to work on?": "Sur quoi allez-vous travailler\u00a0?",
  "Clearer sign-in screen": "Écran de connexion plus clair",
  "The name of the branch is made from it. What you have not recorded yet comes along.": "Le nom de la branche en est tiré. Ce que vous n'avez pas encore enregistré vous suit.",
  "Start this branch": "Commencer cette branche", "Record your changes first: they would be left behind.": "Enregistrez d'abord vos modifications\u00a0: elles resteraient derrière.",
  "Work on this one": "Travailler sur celle-ci",

  // Documentation

  "The guides of the project first, then those each module brings. The search looks inside them too.": "Les guides du projet d'abord, puis ceux qu'apporte chaque module. La recherche regarde aussi dedans.",
  "Find a guide by its name": "Trouver un guide par son nom",
  "No guide is called so. The search in the menu looks inside the texts.": "Aucun guide ne s'appelle ainsi. La recherche du menu regarde dans les textes.",
  "Brought by this module, the same in every project that runs it.": "Apportés par ce module, les mêmes dans tous les projets qui l'utilisent.",
  "Written here, by the people of this project.": "Écrits ici, par les gens de ce projet.", "In this guide": "Dans ce guide", "Other guides": "Autres guides", "Reading the guide…": "Lecture du guide…",
  "Read on": "Lire la suite",

  // Journeys
  "No screen offers this move: write it, or change the journey.": "Aucun écran n'offre ce passage\u00a0: écrivez-le, ou changez le parcours.", "Reached from anywhere": "Accessible de partout",
  "See the screen": "Voir l'écran", "Who": "Qui", "Goal": "But", "Every move is offered by a screen.": "Chaque passage est offert par un écran.",
  "Dead end: it leads nowhere": "Impasse\u00a0: ne mène nulle part", "Journeys": "Parcours",
  "The paths people take to reach a goal, then every screen and where it leads. A journey that needs a move no screen offers shows it.": "Les chemins que l'on prend pour atteindre un but, puis chaque écran et où il mène. Un parcours qui demande un passage qu'aucun écran n'offre le signale.",
  "From a goal to its last step": "D'un but à sa dernière étape",
  "No journey is written yet. One is a goal, and the screens crossed to reach it.": "Aucun parcours n'est encore écrit. C'est un but, et les écrans traversés pour l'atteindre.",
  "Map of the screens": "Plan des écrans",
  "From where people arrive to the furthest. Point at a screen to light those it is joined to.": "De là où l'on arrive jusqu'au plus loin. Passez sur un écran pour éclairer ceux auxquels il est relié.",
  "No move between these screens is written yet, so nothing says how one goes from one to the next.": "Aucun passage entre ces écrans n'est encore écrit\u00a0: rien ne dit comment on va de l'un à l'autre.",
  "{n} steps away": "À {n} pas", "Nothing leads there": "Rien n'y mène", "The screens": "Les écrans", "Where people arrive": "Là où l'on arrive",
  "The first screens they see.": "Les premiers écrans vus.", "One step away": "À un pas", "One move from an arrival.": "Un passage depuis une arrivée.", "Two steps away": "À deux pas",
  "Two moves from an arrival.": "Deux passages depuis une arrivée.", "The further it is, the harder it is to find.": "Plus c'est loin, plus c'est dur à trouver.",

  // Projects and settings
  "In a file manager, copy the address of the folder and paste it here.": "Dans le gestionnaire de fichiers, copiez l'adresse du dossier et collez-la ici.", "On screen": "À l'écran",
  "The folder is not there any more": "Le dossier n'est plus là", "The folder stays as it is: only this list forgets it.": "Le dossier reste tel quel\u00a0: seule cette liste l'oublie.",
  "Take off this list": "Retirer de la liste", "My projects": "Mes projets",
  "One window for all of them. This list is yours: no project holds it.": "Une seule fenêtre pour tous. Cette liste est à vous\u00a0: aucun projet ne la contient.",
  "Set in {file}, under {line}.": "Réglé dans {file}, sous {line}.", "This project's settings": "Réglages du projet",
  "Shared by its whole team: they are files of the project, and a change to them is reviewed like any other. What only concerns you is under “For all my projects”.": "Partagés par toute l'équipe\u00a0: ce sont des fichiers du projet, relus comme les autres quand ils changent. Ce qui ne concerne que vous est sous «\u00a0Pour tous mes projets\u00a0».",
  "Its modules": "Ses modules", "Each one brings rules, guides and links.": "Chacun apporte des règles, des guides et des liens.",
  "It works for the agents, and shows nothing here.": "Il sert aux agents, et ne montre rien ici.", "Its languages": "Ses langues",
  "the one its rules are written in": "celle où sont écrites ses règles", "What the studio shows of it": "Ce que le studio en montre",
  "Read from its tracker, {shown} first.": "Lus depuis son outil de suivi, d'abord {shown}.", "by column": "par colonne", "by sprint": "par sprint",
  "No tracker is read here.": "Aucun outil de suivi n'est lu ici.", "It names none itself.": "Il n'en nomme aucun lui-même.",

  // A link to share
  "Share": "Partager", "Share this page": "Partager cette page", "Copy the link": "Copier le lien", "The link is copied.": "Le lien est copié.", "Making the link…": "Préparation du lien…",
  "Not everything is sent": "Tout n'est pas envoyé", "Go to the branches": "Aller aux branches",
  "Your branch is only on this computer: send it first, or nobody will find it.": "Votre branche n'est que sur cet ordinateur\u00a0: envoyez-la d'abord, sinon personne ne la trouvera.",
  "Something here is not sent yet: the others will see it without that.": "Quelque chose ici n'est pas encore envoyé\u00a0: les autres ne le verront pas.",
  "Whoever has the studio pastes it in the search, and arrives here.": "La personne qui a le studio le colle dans la recherche, et arrive ici.",
  "Shared with you": "Partagé avec vous", "Open this shared page": "Ouvrir cette page partagée", "Following the link…": "Ouverture du lien…", "This link leads nowhere": "Ce lien ne mène nulle part",
  "Open the page as it is here": "Ouvrir la page telle qu'elle est ici", "Get {name} first": "Il vous faut d'abord {name}",
  "This link is about a project the studio never opened on this computer.": "Ce lien parle d'un projet que le studio n'a jamais ouvert sur cet ordinateur.",
  "Not on this computer yet?": "Pas encore sur cet ordinateur\u00a0?", "Copy it from its address, with the tool you use for that.": "Copiez-le depuis son adresse, avec votre outil habituel.", "See the project online": "Voir le projet en ligne",
  "Already on this computer?": "Déjà sur cet ordinateur\u00a0?", "Open its folder once: the link then leads to its page.": "Ouvrez son dossier une fois\u00a0: le lien mène ensuite à sa page.",
  "This page is in another project": "Cette page est dans un autre projet", "The studio will show {name} in place of the project on screen.": "Le studio affichera {name} à la place du projet à l'écran.", "Open this project": "Ouvrir ce projet",
  "This page is on another branch": "Cette page est sur une autre branche", "It was shared from {branch}, and you are on {on}.": "Elle a été partagée depuis {branch}, et vous êtes sur {on}.", "It was shared from {branch}.": "Elle a été partagée depuis {branch}.",
  "Something new was sent here": "Du nouveau a été envoyé ici", "Receive it to see the page as it was shared with you.": "Recevez-le pour voir la page telle qu'on vous l'a partagée.",
  "This branch is not to be found": "Cette branche est introuvable", "{branch} was not sent, or was taken away once accepted.": "{branch} n'a pas été envoyée, ou a été retirée une fois acceptée.",

  // Why a shared brick exists
  "Why it exists": "Pourquoi elle existe", "What it protects": "Ce qu'elle protège", "What it asks for": "Ce qu'elle demande",
  "Nobody has written down why it exists.": "Personne n'a encore écrit pourquoi elle existe.", "Nobody has written it down.": "Personne ne l'a noté.",

  // Counted
  "{n} rule": "{n} règle", "{n} rules": "{n} règles", "{n} decision to take": "{n} décision à prendre", "{n} decisions to take": "{n} décisions à prendre",
  "{n} decision changed": "{n} décision modifiée", "{n} decisions changed": "{n} décisions modifiées", "{n} contradiction": "{n} contradiction", "{n} contradictions": "{n} contradictions",
  "{n} spec changed": "{n} spécification modifiée", "{n} specs changed": "{n} spécifications modifiées", "{n} record": "{n} enregistrement", "{n} records": "{n} enregistrements",
  "{n} file": "{n} fichier", "{n} files": "{n} fichiers", "{n} record to receive": "{n} enregistrement à recevoir", "{n} records to receive": "{n} enregistrements à recevoir",
  "{n} record to send": "{n} enregistrement à envoyer", "{n} records to send": "{n} enregistrements à envoyer", "{n} guide": "{n} guide", "{n} guides": "{n} guides", "{n} step": "{n} étape",
  "{n} steps": "{n} étapes", "{n} move nobody offers": "{n} passage que rien n'offre", "{n} moves nobody offers": "{n} passages que rien n'offre", "{n} screen": "{n} écran", "{n} screens": "{n} écrans",
  "{n} shared brick": "{n} brique partagée", "{n} shared bricks": "{n} briques partagées", "{n} link": "{n} lien", "{n} links": "{n} liens",
};
