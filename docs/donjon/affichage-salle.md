# Affichage d'une salle du donjon

Réglages de la vue « Salle » (onglet Salle du donjon), validés le 15 décembre 2026. Les règles sont dans [styles.css](../../styles.css), section « Donjon : salle ».

## Principe

La salle utilise l'image `assets/visuel/game/donjon/Salle_ (1).webp` (512 × 512), sauf l'Épave du Grand Thon qui a la sienne, `salle-epave.webp`. Les images par donjon sont dans `ROOM_IMAGES` ([src/views/dungeon.js](../../src/views/dungeon.js)) et doivent garder les portes au même endroit. Toutes les tailles sont exprimées par rapport à la largeur de la salle, grâce à `container-type: inline-size` sur `.room-frame-wrap`. Le rendu reste donc proportionné sur toutes les largeurs d'écran.

L'échelle de référence est la porte dessinée dans l'image : elle mesure environ 16 % de la largeur de la salle. Un objet plus petit qu'un chaton (une pelote) doit être plus petit qu'une porte ; un meuble (une table, un trône) peut être environ deux fois plus large.

## Taille des objets

Chaque type de salle a sa taille dans la variable `--object-size`. Sans réglage spécifique, un objet prend 26 %.

| Salle (`kind`) | Objet de l'atlas | `--object-size` |
| --- | --- | --- |
| `yarn` | Pelote | 15 % |
| `start` | Bannière | 20 % |
| `quiz` | Livre | 24 % |
| `mouse` | Nid de souris | 26 % |
| `quest` | Coffre | 26 % |
| `boss` | Trône en fromage | 30 % |
| `shop` | Table | 32 % |
| `victory` | Tapis | 40 % |
| Autres (emoji) | `room.icon` | police à `15cqw` |

Exemple pour ajouter un objet de l'atlas à un nouveau type de salle `library` :

1. Ajouter `"library"` à `SPRITE_KINDS` dans [src/views/dungeon.js](../../src/views/dungeon.js).
2. Définir sa case de l'atlas : `.decor-library { background-position: 0 33.3333%; }` (l'atlas fait 4 × 4 cases ; positions 0, 33.3333 %, 66.6667 %, 100 %).
3. Définir sa taille : `.room-frame-object.decor-library { --object-size: 30%; }`.

Ces tailles ne concernent que la salle. Sur le plan, les objets restent à 62 % de la case (`.map-tile-object`).

## Boutons de sortie

- Les flèches sont centrées sur les portes de l'image : 11 % depuis le haut, 91 % pour le bas, 9 % depuis la gauche et 91 % pour la droite (`translate(-50%, -50%)`).
- Taille : `clamp(44px, 13cqw, 50px)`. Le minimum de 44 px garde une cible tactile suffisante sur téléphone.
- Une flèche n'apparaît que pour les portes réelles de la salle (`room.doors`).
- La salle occupe toute la largeur de l'écran, jusqu'à 420 px (`.room-frame-wrap`). Il n'y a pas de bouton « Voir le plan » : le plan s'ouvre avec l'onglet Plan.

## Chaton du joueur

- Le chaton est dans la salle, centré à 30 % de la largeur et 68 % de la hauteur, sur 22 % de la largeur (`.room-cat`). Ce quart bas-gauche ne cache ni l'objet central ni les flèches des portes.
- En entrant, il arrive depuis la porte empruntée (`--from-x` et `--from-y`, calculés avec les positions des portes ci-dessus).
- Il saute de joie en entrant dans une salle sûre ou gagnée (pelote, ennemi vaincu, sortie). Sous 35 % de ses PV, il se balance, fatigué.
- Ce qu'il dit s'affiche dans la bulle sous la salle (`.room-speech`) et dépend de la salle, du défi en cours et de ses PV. La même bulle présente l'activité de la salle (icône, titre, texte) sous un trait pointillé.
- Le toucher le fait réagir et changer de phrase. Cette phrase reste affichée jusqu'au prochain événement (changement de salle ou nouvelle ligne du journal).
- Chaque nouvelle phrase joue un babillage (`GameSound.speak`, [src/sound/effects/voix.js](../../src/sound/effects/voix.js)) : une note par groupe de voyelles, 14 au plus, dont la hauteur dépend de la voyelle. Une phrase identique ne rejoue pas le son.

Si l'image de salle change, il faut remesurer le centre des portes et ajuster ces quatre positions.

## Portes inutiles

L'image montre toujours quatre portes. Pour chaque direction absente de `room.doors`, `renderWallPatches` ajoute un `<span class="room-wall room-wall--{direction}">` dans `.room-frame`. Ce calque reprend la même image, décalée de 24 % le long du mur (`background-position: -24cqw 0` en haut et en bas, `0 -24cqw` à gauche et à droite), et ne l'affiche que sur la zone de la porte grâce à `clip-path` :

| Mur | `clip-path` |
| --- | --- |
| Haut | `inset(0 37% 79% 37%)` |
| Bas | `inset(79% 37% 0 37%)` |
| Gauche | `inset(37% 79% 37% 0)` |
| Droite | `inset(37% 0 37% 79%)` |

Réglages à respecter si on les modifie :

- la zone masquée doit couvrir tout le cadre de porte, qui dépasse un peu de la porte (avec 39 %, un trait du cadre restait visible) ;
- le décalage doit être assez grand pour que le pan de mur recopié ne contienne pas le bord de la porte (avec 20 %, le cadre réapparaissait dans la copie) ;
- il doit rester assez petit pour ne pas atteindre l'angle de la salle, vers 88 %.

L'image de l'Épave a ses propres réglages (`.room-frame--grand-thon .room-wall--…`) : son décor de murs est plus chargé, donc la zone est plus serrée et le décalage d'environ 20 % recopie un hublot entier.

Le plan n'est pas concerné : ses cases montrent encore les quatre portes, et les liaisons sont indiquées par `.map-link`.

## Limites connues

- La taille relative des objets a été vérifiée dans Chrome sur ordinateur. Elle doit encore être confirmée sur un téléphone réel.

## Vérifier le rendu d'une salle

Les profils sont enregistrés dans `localStorage` sous la clé `chatons-multiplicateurs-profiles-v1`. Pour ouvrir directement une salle, servir le projet en local, puis exécuter dans la console du navigateur :

```js
const profile = GameRules.createProfile("test-salle", GameData.characters[0], "Test");
GameRules.startDungeonRun(profile);
profile.area = "dungeon";
profile.player.roomId = 4; // identifiant de la salle, voir rooms dans src/data.js
const key = "chatons-multiplicateurs-profiles-v1";
const others = JSON.parse(localStorage.getItem(key) || "[]").filter((entry) => entry.profileId !== "test-salle");
localStorage.setItem(key, JSON.stringify(others.concat(profile)));
location.reload();
```

Choisir ensuite le profil « Test » sur l'écran d'accueil. Les autres profils ne sont pas modifiés.
