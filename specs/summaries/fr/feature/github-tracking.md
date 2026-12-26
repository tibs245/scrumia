# Le suivi sur GitHub [8b8d023b]

- `value` [d2173722]: Pour qui pilote ou fait la relecture d’un ticket, un seul endroit montre ce qui est prêt, ce qui tourne et ce qui est livré, à côté du code. Le statut et le code ne se désynchronisent plus, sans recopie à la main.
- `measure` [1dda2d50]: Chaque changement d’état est daté sur le tableau ou le ticket. La qualité se mesure donc, sans être estimée : temps par colonne, tickets fermés sans pull request, écarts selon la case où ils tombent.
- `milestone-is-a-sprint` [dc09090b]: Un jalon délimite un seul sprint : sans jalon, les tickets prêts sont toute la colonne, pas un sprint.
- `epic-has-native-sub-issues, epic-progress-from-github` [f33e5f4c]: Un epic est fait de vrais sous-tickets GitHub, pas de l’étiquette. GitHub calcule seul son avancement, d’après l’état des enfants.
- `scoping-signal-posted-when-found, scoping-signal-not-searchable-yet` [cf2fd4d8]: Le signal de cadrage est posté sur le ticket dès l’écart trouvé. Sans forme fixe ni jeton, il ne se retrouve que sur son ticket.
- `gate-3-reads-the-full-file-set` [a7bd4eed]: Le contrôle 3 compte chaque fichier touché par la branche, même annulé depuis, pas les étiquettes ni les messages.
- `gate-3-reads-the-branch` [12db0f7a]: Le contrôle 3 lit la liste des fichiers sur la pull request, jamais sur la copie de travail, qui peut avoir avancé.
- `gate-3-reads-the-signed-verdict` [43b6a61b]: Le contrôle 3 lit la signature du rôle, pas le compte des commentaires. Sur le ticket, ou sur la pull request du sprint en `sprint-fast`.
- `gate-3-ignores-the-labels` [946adf18]: Le contrôle 3 ignore les étiquettes de périmètre et de risque : seul compte ce que le changement touche.
- `the-slot-does-three-things` [d18b070a]: Le module de suivi gère les tickets, le tableau et le cycle de code, par choix et non par nécessité.
- `dev-flow-governs-the-cycle` [c8b31312]: Le déroulé du cycle de code relève du flux de développement, qui fait foi. Ici, seul compte l’objet GitHub de chaque étape.
- `no-other-tracker-with-github-pull-requests` [3a614e36]: Aujourd’hui, aucun outil de tickets autre que GitHub ne peut s’associer aux pull requests GitHub.
- `out-of-scope-setup, out-of-scope-reachability` [ab21bd17]: Hors champ : la création du projet et de ses colonnes, ainsi que les pannes d’accès au tableau, comme une connexion ou un droit manquant.
- `implemented-by` [5b8b726b]: Le module GitHub livré avec ScrumIA réalise cette fonctionnalité, pas une application de ce projet.
- `milestone-scopes-ready` [7f8ee0f3]: Lire les tickets prêts d’un jalon ne rend que ceux qui portent ce jalon.
