# La Cargaison de Pelotes

Mini-jeu du Quai de chargement, au Port des Moustaches, tenu par Matelot Bigorneau. Le code fait foi : règles dans [src/minijeux/cargaison/rules.js](../../src/minijeux/cargaison/rules.js), écran dans [src/minijeux/cargaison/view.js](../../src/minijeux/cargaison/view.js).

## Principe

Des paires de pelotes tombent dans la cale d'un bateau. Le chaton les déplace et les tourne pour regrouper les couleurs. Quand assez de pelotes de même couleur se touchent, Bigorneau en fait un lot et le charge sur le bateau. La commande est une multiplication : « 5 lots de 3 pelotes », soit 5 × 3 = 15. Le compteur avance dans la table du lot : 1 × 3, 2 × 3, 3 × 3…

Quand la commande est remplie, Bigorneau demande combien de pelotes ont été chargées. L'enfant répond avec le clavier de pattes : une bonne réponse donne un bonus.

## Règles

| Élément | Règle |
|---|---|
| Cale | 6 colonnes × 10 rangées |
| Paire | Deux pelotes, couleurs tirées au hasard parmi celles du bateau. Elle apparaît en haut, colonne 3, la seconde pelote au-dessus de la première |
| Commandes | Gauche, droite, tourner (sens horaire, autour de la première pelote), lâcher (tout en bas). Contre un mur ou une pelote, la paire se décale d'une case pour tourner |
| Chute | Automatique, une rangée par tick : 1 000 ms au départ, 50 ms de moins par lot chargé, 450 ms au plus vite. Bouton pause |
| Pose | Quand la paire ne peut plus descendre, elle se pose. Une pelote sans appui tombe au fond de sa colonne : la paire peut se séparer |
| Lot | Un groupe de pelotes de même couleur qui se touchent (haut, bas, gauche, droite) d'au moins la taille du lot est emballé et disparaît. Il compte pour `taille ÷ lot` lots, arrondi en dessous : avec des lots de 3, un groupe de 7 fait 2 lots |
| Réaction en chaîne | Après un emballage, les pelotes restantes tombent ; si de nouveaux groupes se forment, ils sont emballés aussi |
| Victoire | Le nombre de lots commandés est atteint. Un dernier gros groupe peut en charger un peu plus : la question finale porte sur tout ce qui a été chargé |
| Défaite | La paire suivante ne peut pas apparaître : la cale déborde. Pas d'or, on peut réessayer |

La partie n'est pas sauvegardée : quitter le quai l'abandonne. Le plateau est redessiné sur place à chaque tick et à chaque commande, sans redessiner la page.

Commandes au clavier : flèches gauche et droite, flèche du haut pour tourner, flèche du bas pour lâcher, Espace pour la pause.

### Aides et effets à l'écran

- Deux cercles en pointillés montrent où la paire va se poser (`landingCells`).
- La cale clignote en rouge dès qu'une pelote atteint les quatre rangées du haut (`inDanger`).
- Chaque lot affiche « +1 lot », et une réaction en chaîne « Chaîne × 2 ».
- À la question finale, les lots sont dessinés un par un. Le bateau (ou la nacelle du Monte-charge, champ `lift` du niveau) part après la réponse.

## Les 6 bateaux

Le port s'ouvre avec la table de 5 : le premier bateau est prêt dès l'arrivée, les suivants s'ouvrent avec leur table.

| # | Bateau | Table | Lot | Commande | Couleurs |
|---|---|---|---|---|---|
| 1 | La barque de Bigorneau | 5 | 3 | 5 × 3 = 15 | 3 |
| 2 | Le canot du phare | 6 | 3 | 6 × 3 = 18 | 3 |
| 3 | La goélette | 7 | 4 | 7 × 4 = 28 | 3 |
| 4 | Le chalutier | 8 | 4 | 8 × 4 = 32 | 4 |
| 5 | Le navire marchand | 9 | 4 | 9 × 4 = 36 | 4 |
| 6 | Le Grand Voilier | 10 | 5 | 10 × 5 = 50 | 4 |

Le nombre de lots commandés est la table du bateau.

## Le Monte-charge des Montagnes (0.62.0)

Les marmottes bâtisseuses tiennent un second quai, le Monte-charge des bâtisseurs, ouvert par le chapitre 1 des Montagnes. Deux chargements de plus, mêmes règles (noms provisoires) :

| Chargement | Table | Pelotes par lot | Lots | Couleurs |
|---|---|---|---|---|
| Le monte-charge des marmottes | 9 | 4 | 9 | 4 |
| Le grand chantier | 10 | 5 | 10 | 4 |

## Or

10 pièces + 3 par numéro de bateau, + 5 si le compte final est juste. Un bateau déjà parti rapporte la moitié, arrondie au-dessus. Exemple : la barque, bien comptée la première fois, rapporte 13 + 5 = 18 pièces, puis 9.

Chaque bateau parti avance la quête du jour « Cargaison du jour » (port uniquement).

## Sauvegarde

`player.completedCargo` compte les départs de chaque bateau (`{ barque: 2 }`). Les anciennes sauvegardes reçoivent un objet vide.

## Vérification automatique

Les tests vérifient les tables et les lots des bateaux, l'ouverture par table, l'or, les murs, la rotation contre un mur, la chute d'une pelote sans appui, l'emballage d'un groupe de 4 en un lot de 3, une commande menée à son terme et le débordement de la cale.
