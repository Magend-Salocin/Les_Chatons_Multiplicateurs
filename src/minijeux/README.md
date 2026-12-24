# Mini-jeux

Un dossier par mini-jeu, avec son code, ses styles et ses images. Deux sortes de mini-jeux :

| Dossier | Mini-jeu | Sorte | Où on le trouve | Déblocage |
| --- | --- | --- | --- | --- |
| [mosaique/](mosaique/) | La Grande Dépixelisation | intégré | Atelier des Mosaïques (Village des Chatons) | par table, voir [règles](../../docs/systemes/mosaiques.md) |
| [cargaison/](cargaison/) | La Cargaison de Pelotes | intégré | Quai de chargement (Port des Moustaches) | par table, voir [règles](../../docs/systemes/chargement.md) |
| [livraison/](livraison/) | La Livraison de croquettes | intégré | Relais des Coursiers (Collines des Moulins) | par table, voir [règles](../../docs/systemes/livraison.md) |
| [cartes/](cartes/) | Le royaume des territoires | intégré | chez chaque commerçant, qui devient l'adversaire, voir [règles](../../docs/systemes/cartes.md) | quête « Sauveur du village » rendue (Roi des Souris battu) |
| [forge/](forge/) | La Forge de Brindille (prototype) | autonome | Armurerie des Griffes (Brindille) | même quête |
| [taverne/](taverne/) | La Taverne des Moustaches (prototype), voir [règles](../../docs/systemes/taverne.md) | autonome, avec sa propre sauvegarde | Taverne des Pelotes (Village des Chatons) | quête « La pelote porte-bonheur » rendue |

Captures de l'état actuel et points à améliorer : [screenshots/](screenshots/README.md), refaites avec `node tools/capture_minijeux.js`.

## Mini-jeu intégré

Dessiné dans l'écran du jeu, avec accès à la sauvegarde (or, quêtes) :

- `rules.js` : règles pures, partagées avec les tests (`window.GameMosaic`, `window.GameCargo`, `window.GameDelivery`, `window.GameCards`).
- `view.js` : gabarits HTML (`GameViews.mosaic`, `GameViews.cargo`, `GameViews.delivery`, `GameViews.cards`).
- `styles.css` : styles propres. Les classes communes aux deux jeux (liste des niveaux, résultat, animations) sont dans [commun.css](commun.css).
- La boucle de jeu (minuteries, touches, récompense) reste pour l'instant dans [src/app.js](../app.js).

Chaque fichier est chargé par [index.html](../../index.html).

## Mini-jeu autonome

Une page à part (`index.html`, `styles.css`, `game.js`) que [launcher.js](launcher.js) ouvre en plein écran par-dessus le jeu, dans une iframe. La page ne lit ni n'écrit la sauvegarde du jeu. Elle peut garder sa propre partie par profil (`perProfile`, identifiant après le `#`) et signaler un résultat au jeu par `window.parent.postMessage({ game: <id>, ... })`. Le jeu le reçoit par `GameMiniGames.onResult` et peut répondre (exemple : l'or de la Taverne des Moustaches, voir [règles](../../docs/systemes/taverne.md)).

Pour en ajouter un :

1. Créer `src/minijeux/<id>/index.html` (+ `styles.css`, `game.js`). La page doit fonctionner seule.
2. Ajouter une entrée à `GAMES` dans [launcher.js](launcher.js) : quête de déblocage, boutiques (`shopIds`) ou tavernes de village (`villageIds`) qui le proposent, texte du bouton.
3. Les fichiers sont publiés par [tools/build_site.py](../../tools/build_site.py) (`src/minijeux/*/index.html`, `**/*.css`, `**/*.js`). Des images éventuelles demandent un motif de plus dans ce script.

Avec `versusMerchant`, le nom du commerçant passe après le `#` de l'adresse (`<id>/index.html#Brindille%20la%20forgeronne`) : le service worker sert `index.html` pour toute navigation qui ne finit pas par `.html`, un `?` casserait la page.
