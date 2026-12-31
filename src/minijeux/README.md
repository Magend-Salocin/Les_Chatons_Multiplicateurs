# Mini-jeux

Un dossier par mini-jeu, avec son code, ses styles et ses images. Deux sortes de mini-jeux :

| Dossier | Mini-jeu | Sorte | Où on le trouve | Déblocage |
| --- | --- | --- | --- | --- |
| [mosaique/](mosaique/) | La Grande Dépixelisation | intégré | Atelier des Mosaïques (Village des Chatons), Atelier des Hublots (Épave), Atelier des Vitraux (Bibliothèque) | par table, voir [règles](../../docs/systemes/mosaiques.md) |
| [cargaison/](cargaison/) | La Cargaison de Pelotes | intégré | Quai de chargement (Port des Moustaches), Monte-charge des bâtisseurs (Montagnes) | par table, voir [règles](../../docs/systemes/chargement.md) |
| [livraison/](livraison/) | La Livraison de croquettes | intégré | Relais des Coursiers (Collines des Moulins), Relais des Sentiers (Forêt) | par table, voir [règles](../../docs/systemes/livraison.md) |
| [croquettes/](croquettes/) | La Pluie de Croquettes, jeu classique de pièces qui tombent | intégré | Réserve de Croquettes (Village des Chatons), Grenier du Moulin (Collines des Moulins) | niveau par niveau, voir [règles](../../docs/systemes/croquettes.md) |
| [cartes/](cartes/) | Le royaume des territoires | intégré | chez chaque commerçant, qui devient l'adversaire, voir [règles](../../docs/systemes/cartes.md) | quête « Sauveur du village » rendue (Roi des Souris battu) |
| [enigmes/](enigmes/) | Le Salon des Énigmes, voir [étude et catalogue](enigmes-etude-layton.md) | intégré | Salon des Énigmes (Bibliothèque) | chapitre 2 de la Bibliothèque, voir [règles](../../docs/systemes/enigmes.md) |
| [maison/](maison/) | La Maison du Chaton, meublée avec les pelotes d'or des énigmes | intégré | Maison du Chaton (Bibliothèque) | chapitre 2 de la Bibliothèque, voir [règles](../../docs/systemes/maison.md) |
| [perroquet/](perroquet/) | Le Perroquet messager, dont les cordes se paient en pelotes d'or | intégré | Maison du Chaton (Bibliothèque) | maison terminée, voir [règles](../../docs/systemes/perroquet.md) |
| [patrouille/](patrouille/) | La Patrouille du Chaton, voir [règles](../../docs/systemes/patrouille.md) | autonome | tavernes de l'Épave, de la Forêt et des Montagnes | chapitre 2 de l'Épave, chapitre 1 de la Forêt, chapitre 2 des Montagnes |
| [forge/](forge/) | La Forge de Brindille, voir [règles](../../docs/systemes/forge.md) | autonome | Armurerie des Griffes (Brindille), Chantier des Bâtisseurs (Papi Rabot) | même quête |
| [taverne/](taverne/) | La Taverne des Moustaches (prototype), voir [règles](../../docs/systemes/taverne.md) | autonome, avec sa propre sauvegarde | tavernes du Village des Chatons, du Port, des Collines et de la Bibliothèque (une seule partie par profil, l'hôte change) | un chapitre par village : « La pelote porte-bonheur », « Le crabe de la cabine », chapitre 2 des Collines, chapitre 3 de la Bibliothèque |

Captures de l'état actuel et points à améliorer : [screenshots/](screenshots/README.md), refaites avec `node tools/capture_minijeux.js`.

## Lieux de mini-jeux dans les villages

Chaque village décrit ses lieux de mini-jeux intégrés dans `places` (`src/data.js`) :

```js
places: [{ kind: "quay", levelIds: ["barque", "canot"], unlockQuest: "port-crab", name: "…", keeper: "…", portrait: "…", greeting: "…", cardText: "…", mapLabel: "…" }]
```

- `kind` : `workshop` (Mosaïques), `quay` (Cargaison), `post` (Livraison), `silo` (Croquettes), `salon` (Énigmes) ou `house` (Maison, sans niveaux) ; un lieu de chaque sorte par village au plus.
- `levelIds` : niveaux proposés, dans l'ordre (tous les niveaux s'il est absent). Les niveaux sont définis dans le `rules.js` du mini-jeu ; leur progression (`completedMosaics`, `completedCargo`, `completedDeliveries`, `completedCroquettes`, `riddleBest`) est commune à tous les lieux.
- `unlockQuest` : chapitre à rendre pour que le lieu apparaisse sur la place et sur la carte.
- Les autres champs remplacent ceux du lieu par défaut (`workshop`, `quay`, `post`, `silo`, `salon`, `house` dans `src/data.js`).

Règles : `GameRules.villagePlace(village, kind, player, defaults)` et `GameRules.placeLevels(place, levels)` dans [src/game.js](../game.js).

## Musique

Chaque mini-jeu a son morceau dans [src/sound/soundtracks/](../sound/soundtracks/), joué par le jeu et coupé par son réglage de musique.

- Lieux de village : `PLACE_MUSIC` dans [src/app.js](../app.js). Le morceau commence dès l'entrée dans le lieu.
- Partie de cartes : `cartes`, pendant la partie seulement.
- Pages autonomes : champ `music` de `GAMES` dans [launcher.js](launcher.js). À la fermeture, le morceau du lieu reprend.

Un nouveau morceau s'ajoute dans [index.html](../../index.html), dans la liste de [src/sound/index.js](../sound/index.js) et dans `jukebox` de [src/data.js](../data.js), qui remplit le jukebox des tavernes.

## Petits sons

[effects/minijeux.js](../sound/effects/minijeux.js) regroupe les sons courts des gestes (`mini-…`) : boutons, déplacements, cartes, pelotes posées, turbo, enclume, soufflet. Ils suivent l'interrupteur des effets du jeu et restent plus doux que les effets de victoire ou de défaite. Les boutons simples des mini-jeux intégrés sont dans `MINI_GAME_TAPS` de [src/app.js](../app.js). Les pages autonomes (forge, taverne, patrouille) chargent elles-mêmes les fichiers de sons et ont leur bouton 🔊.

## Effets visuels

[fx.js](fx.js) et [fx.css](fx.css) (`window.GameFx`) servent à tous les mini-jeux : étincelles (`burst`), texte flottant (`floatText`), objet qui vole (`fly`), bannière (`banner`), confettis (`confetti`), secousse et rebond (`shake`, `pop`). Ils ne jouent aucun son eux-mêmes et ne font rien si l'appareil réduit les animations. Le calque est hors de `#app` : un nouveau rendu ne coupe pas les effets en cours.

## Mini-jeu intégré

Dessiné dans l'écran du jeu, avec accès à la sauvegarde (or, quêtes) :

- `rules.js` : règles pures, partagées avec les tests (`window.GameMosaic`, `window.GameCargo`, `window.GameDelivery`, `window.GameCards`, `window.GameRiddles`, `window.GameHouse`, `window.GameParrot`, `window.GameCroquettes`).
- `view.js` : gabarits HTML (`GameViews.mosaic`, `GameViews.cargo`, `GameViews.delivery`, `GameViews.cards`, `GameViews.riddles`, `GameViews.house`, `GameViews.parrot`, `GameViews.croquettes`).
- `styles.css` : styles propres. Les classes communes aux deux jeux (liste des niveaux, résultat, animations) sont dans [commun.css](commun.css).
- La boucle de jeu (minuteries, touches, récompense) reste pour l'instant dans [src/app.js](../app.js), sauf pour la Pluie de Croquettes : la sienne est dans [croquettes/play.js](croquettes/play.js), et `app.js` ne garde que l'ouverture des niveaux et la récompense.

Chaque fichier est chargé par [index.html](../../index.html).

## Les Échoppes de la Guilde

[echoppe.css](echoppe.css) donne aux pages autonomes l'habillage du jeu principal : auvent (`shop-awning`), enseigne (`shop-sign`), étapes (`steps`), bulle de l'hôte (`advice`), panneau de commandes (`controls`), boutons (`btn`, `btn-go`), étoiles et jauges. La forge, la taverne et la patrouille l'utilisent.

Pour l'adopter : charger `echoppe.css` avant le `styles.css` de la page, mettre la classe `shop` sur `<main>` et régler deux couleurs.

```css
:root { --shop-accent: #d9411e; --shop-accent-dark: #c43816; }
```

`--shop-accent` colore l'auvent. `--shop-accent-dark` sert de fond aux textes blancs, avec un contraste d'au moins 4,5:1.

## Mini-jeu autonome

Une page à part (`index.html`, `styles.css`, `game.js`) que [launcher.js](launcher.js) ouvre en plein écran par-dessus le jeu, dans une iframe. La page ne lit ni n'écrit la sauvegarde du jeu. Elle peut garder sa propre partie par profil (`perProfile`, identifiant après le `#`) et signaler un résultat au jeu par `GameMiniGamePage.tell`. Le jeu le reçoit par `GameMiniGames.onResult` et peut répondre (exemple : l'or de la Taverne des Moustaches, voir [règles](../../docs/systemes/taverne.md)).

La page s'ouvre directement sur ce qu'il y a à faire, sans écran titre : le lieu et son hôte servent déjà d'accueil. Le parcours est le même pour tous : invitation dans le lieu, préparation, partie, bilan. Le bouton qui lance la partie est vert.

Le lanceur affiche le bandeau du jeu (nom et flèche de retour). [page.js](page.js) (`window.GameMiniGamePage`), à charger avant le code de la page, fait le lien avec lui :

- `guardLeave(<id>, <texte>)` : quitter demande une confirmation et affiche ce texte ; un texte vide lève la question. À appeler au début et à la fin d'une partie qui serait perdue.
- `close(<id>)` : ferme la page (bouton « Terminé » du bilan, affiché si `embedded` est vrai).
- `tell(<id>, <message>)` : envoie un résultat au jeu.
- Le lanceur envoie `{ type: "pause" }` quand il affiche la confirmation.

Pour en ajouter un :

1. Créer `src/minijeux/<id>/index.html` (+ `styles.css`, `game.js`). La page doit fonctionner seule.
2. Ajouter une entrée à `GAMES` dans [launcher.js](launcher.js) : quête de déblocage et boutiques (`shopIds`) qui le proposent, ou tavernes de village (`villages` : `{ <village>: <chapitre> }`), texte du bouton, morceau (`music`). Ouverte depuis une taverne, une page `perProfile` reçoit aussi le nom de l'hôte (`#profil=<id>&hote=<nom>`).
3. Les fichiers sont publiés par [tools/build_site.py](../../tools/build_site.py) (`src/minijeux/*/index.html`, `**/*.css`, `**/*.js`). Des images éventuelles demandent un motif de plus dans ce script.

Avec `versusMerchant`, le nom du commerçant passe après le `#` de l'adresse (`<id>/index.html#Brindille%20la%20forgeronne`) : le service worker sert `index.html` pour toute navigation qui ne finit pas par `.html`, un `?` casserait la page.
