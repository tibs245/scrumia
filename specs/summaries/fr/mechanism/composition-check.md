# Ce qui échoue dans un assemblage de modules, et qui le dit [4576dfbb]

- `### commands` [5167818a]: Les commandes d'un module: Comment une commande appelée par un module est vérifiée.
- `### registers` [94021871]: Ajouter à un registre: Ce qui se passe quand un module ajoute des règles à une liste commune.
- `### verdicts` [4a90fd12]: Ce qui fait échouer: Quels problèmes bloquent, et lesquels sont seulement signalés.

- `serves` [846fb698]: Il vous dit qu'une commande manque ou qu'un apport est perdu, au lieu de laisser croire à un silence normal.
- `origin` [4ff39f31]: Avant, un appel cassé ne se découvrait qu'en lisant le texte des modules.
- `refusals-elsewhere` [9224ab3c]: Pas traité ici : les problèmes pour trouver un module, et les phrases fausses dans CLAUDE.md.
- `declares-what-it-runs` [87acd1c4]: Chaque module liste les commandes qu'il lance, et qui les fournit.
- `absent-is-not-silent` [b4df2dd2]: Un nom absent n'est jamais lu comme « ce module n'apporte rien » : sinon un module qui attend un redémarrage passe pour sans règles.
- `opening-is-the-promise` [dc88f229]: Ouvrir un registre, c'est promettre de le consulter : ouvert et jamais demandé, il est signalé. Le consulter sans l'ouvrir ne demande aucune déclaration.
- `source-is-a-claim` [ed856199]: Un nom partagé entre plusieurs sources est signalé : la source déclarée sert à le vérifier, jamais à choisir la commande lancée.
- `register-names-carry-no-source` [fc77f72c]: Un registre n'a pas de source : c'est un concept propre aux modules choisis par le projet, pas un nom partagé par tout le système.
- `strict-where-authored` [ecdc7df9]: Sévère chez l'auteur, tolérant chez l'utilisateur : le laxisme d'un tiers ne bloque jamais un projet, et ce dépôt n'en livre aucun.
- `reporting-never-fails` [f537a573]: Montrer seulement ce que le projet utilise n'échoue jamais.
- `limit-check-not-automatic` [028e4d2a]: Limite connue : le contrôle ne tourne pas seul chez un projet consommateur, si bien qu'un module activé sans redémarrage n'apporte rien, en silence.
- `limit-grep-matches-a-string` [32b68340]: Limite connue : la recherche qui vérifie un appel repère un texte, et renommer l'outil ou passer par une variable la déjoue.
- `error-in-both` [52cef674]: Le contrôle du projet et le validateur signalent tous deux en erreur un nom que rien ne publie, ou publié par une autre source.
- `error-in-the-project-check` [e228bf83]: Seul le contrôle du projet signale en erreur une contribution à un registre que personne n'ouvre, deux modules ouvrant le même registre, ou deux outils de suivi. Seuls comptent les modules choisis par le projet.
- `error-in-the-validator` [34c8be51]: Seul le validateur signale en erreur les défauts propres à un module : chemin hors de lui, fichier absent, registre mal relié.
- `softer-in-the-project` [7ee083b1]: Une commande sans source indiquée passe dans votre projet, mais elle est refusée chez celui qui écrit le module. Un fournisseur sans source est seulement signalé.
- `nothing-for-an-empty-register` [98bc06cf]: Un registre que rien n'alimente ne signale rien : un tableau vide est une réponse.
- `orphan-contribution-is-an-error` [fe35958c]: Contribuer à un registre que personne n'ouvre est une erreur : une faute de frappe rendrait la contribution invisible.
- `publisher-on-check-only` [acec67d4]: Le module qui publie une commande se lit dans ses exécutables, et seulement au contrôle.
- `opened-and-never-asked, no-second-list` [f515197b]: Un registre ouvert doit être demandé par un savoir-faire du module, et une seule liste de registres fait foi.
- `unsatisfied-edge-named` [794f37c2]: Le contrôle échoue et nomme chaque cas à part : nom non fourni, contribution sans registre ouvert, registre jamais demandé.
- `same-name-other-source` [a7a354a1]: Un nom publié par deux sources est vérifié auprès du vrai éditeur. Une source qui ne correspond pas est signalée comme autre commande.
- `sourceless-publisher-unverifiable, unqualified-refused-here-reported-there` [986dfb3c]: Un nom sans source est refusé dans ce dépôt, seulement signalé dans un projet consommateur. Un éditeur sans source est invérifiable, jamais satisfait.
