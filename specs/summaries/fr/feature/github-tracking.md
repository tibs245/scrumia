# Le suivi sur GitHub [8b8d023b]

- `### planning` [6b2b63c0]: Sprints et grands sujets: Comment les tickets sont groupés et leur avancement compté.
- `### merge-reading` [0652d06d]: Ce que lit la fusion: Les fichiers et l’avis regardés avant de fusionner.
- `### tracker` [985c089e]: Le rôle de GitHub: La part que GitHub prend dans la façon de travailler.

- `value` [d2173722]: Pour qui pilote ou fait la relecture d’un ticket, un seul endroit montre ce qui est prêt, ce qui tourne et ce qui est livré, à côté du code. Le statut et le code ne se désynchronisent plus, sans recopie à la main.
- `measure` [1dda2d50]: Chaque changement d’état est daté sur le tableau ou le ticket. La qualité se mesure donc, sans être estimée : temps par colonne, tickets fermés sans pull request, écarts selon la case où ils tombent.
- `out-of-scope-setup, out-of-scope-reachability` [7cbd6057]: Hors champ : la création du projet et de ses colonnes, ainsi que les pannes d’accès au tableau, comme une connexion ou un droit manquant.
- `scoping-signal-not-searchable-yet` [eeb7a5be]: Hors sujet : chercher ces remarques dans tout le projet. Chacune est seulement sur son ticket.
- `dev-flow-owns-the-process` [258ceca7]: Hors sujet : la façon de travailler le code. Le parcours de développement la fixe.
- `no-other-tracker-with-github-pull-requests` [3a614e36]: Aujourd’hui, aucun outil de tickets autre que GitHub ne peut s’associer aux pull requests GitHub.
- `milestone-is-a-sprint` [dc09090b]: Un jalon délimite un seul sprint : sans jalon, les tickets prêts sont toute la colonne, pas un sprint.
- `epic-has-native-sub-issues, epic-progress-from-github` [fd748db4]: Un epic est fait de vrais sous-tickets GitHub, pas de l’étiquette. GitHub calcule seul son avancement, d’après l’état des enfants.
- `gate-3-reads-the-full-file-set` [d4a6a62b]: Le contrôle 3 compte chaque fichier touché par la branche, même annulé depuis, pas les étiquettes ni les messages.
- `gate-3-reads-the-branch` [12db0f7a]: Le contrôle 3 lit la liste des fichiers sur la pull request, jamais sur la copie de travail, qui peut avoir avancé.
- `gate-3-reads-the-signed-verdict` [3a813e22]: Le contrôle 3 lit la signature du rôle, pas le compte des commentaires. Sur le ticket, ou sur la pull request du sprint en `sprint-fast`.
- `gate-3-reads-who-posted` [ae773409]: Les comptes sont lus sur GitHub : le nom écrit dans un commentaire ne prouve rien.
- `gate-3-ignores-the-labels` [720d3675]: Le contrôle 3 ignore les étiquettes de périmètre et de risque : seul compte ce que le changement touche.
- `the-slot-does-three-things` [d18b070a]: Le module de suivi gère les tickets, le tableau et le cycle de code, par choix et non par nécessité.
- `each-step-has-its-github-artefact` [8d5895b5]: Chaque étape devient un objet GitHub : la proposition est une pull request, l’avancement est un changement de colonne.
- `scoping-signal-posted-when-found` [05b1fddb]: La remarque sur un ticket mal mesuré est postée sur le ticket dès qu’on la trouve.
- `implemented-by` [5b8b726b]: Le module GitHub livré avec ScrumIA réalise cette fonctionnalité, pas une application de ce projet.
- `milestone-scopes-ready` [7f8ee0f3]: Lire les tickets prêts d’un jalon ne rend que ceux qui portent ce jalon.
- `signature-is-not-the-account` [cb91ddf9]: Un commentaire signé du nom d'un rôle est jugé d'après le compte qui l'a posté.
