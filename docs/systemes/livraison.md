# La Livraison de croquettes

Mini-jeu du Relais des Coursiers, aux Collines des Moulins, tenu par Pistache la coursière (nom et portrait provisoires). Une tournée terminée avance la quête du jour « Livraison du jour » (Collines uniquement). Le code fait foi : règles dans [src/minijeux/livraison/rules.js](../../src/minijeux/livraison/rules.js), écran dans [src/minijeux/livraison/view.js](../../src/minijeux/livraison/view.js).

## Principe

Le chaton coursier descend une route à trois voies. Une commande s'affiche : une multiplication, « 6 × 7 = ? ». Une rangée de trois colis arrive, un par voie, et un seul porte le bon résultat. L'enfant change de voie pour l'attraper. Entre deux rangées, des croquettes à ramasser, des souris et des flaques à éviter.

## Règles

| Élément | Règle |
|---|---|
| Route | 3 voies. Le chaton est aux 78 % de la hauteur, les objets descendent du haut |
| Commande | `facteur × table`, facteur de 1 à 10, jamais deux fois le même d'affilée |
| Colis | Une rangée de 3 : le bon résultat sur une voie au hasard, deux faux résultats proches (voisins dans la table, ou ±1), tous positifs et différents |
| Bon colis | Livraison comptée, nouvelle commande, les deux autres colis de la rangée disparaissent |
| Mauvais colis | −3 s, série remise à zéro, la même commande revient. Le bandeau affiche le bon résultat |
| Rangée manquée | Elle sort de l'écran, une nouvelle rangée arrive avec la même commande, sans pénalité |
| Croquette | +1 croquette ramassée (bonus d'or) |
| Souris, flaque | −3 s et série remise à zéro, sauf sous turbo |
| Turbo | 1,5 s : route 25 % plus rapide, souris et flaques sans effet. Puis 6 s de recharge |
| Temps | 60 s par tournée. Les pénalités le raccourcissent |
| Victoire | Toutes les commandes livrées |
| Défaite | Temps écoulé. Pas d'or, on peut réessayer |

Une rangée de colis n'apparaît que lorsqu'il n'y en a plus sur la route. Entre deux rangées : croquette 60 %, souris 20 %, flaque 20 %.

Commandes : flèches gauche et droite, flèche du haut pour le turbo, Espace pour la pause. Sur l'écran, glisser le doigt vers la gauche ou la droite, ou les touches pattes.

### Écran

La tournée remplace toute la page, sans en-tête ni onglets :

1. Carte de départ : consigne, commandes, « En route ! » et « Autres tournées ».
2. Tournée : compteurs en haut, touches en bas, la route prend toute la hauteur restante. « Terminé » abandonne la tournée et ramène à la liste. Téléphone couché : compteurs à gauche, touches à droite.
3. Résultat ou défaite : la tournée se rejoue sans repasser par la carte de départ.

« En route ! » et « Reprendre » demandent aussi le plein écran du navigateur. S'il est refusé ou absent (iPhone), la tournée remplit la page. Quitter le plein écran (Échap, geste retour) met la tournée en pause. Le plein écran se ferme avec la tournée.

### Dessin de la route

[road.js](../../src/minijeux/livraison/road.js) dessine la route, le coursier et les effets (poussière, étincelles, textes, secousse). Le décor dépend de la tournée (`LEVEL_THEMES`) : village, verger, collines ou forêt. Avec le réglage « réduire les animations », la route défile mais les effets disparaissent.

La route est dessinée pour 400 px de large, puis agrandie ou réduite. Sa largeur ne dépasse pas 95 % de la hauteur : sur un écran large, elle reste au centre et la prairie remplit les côtés.

## Les 8 tournées

Chaque tournée s'ouvre quand l'épreuve de sa table est réussie. Les Collines s'ouvrant après l'Épave, les tables 2 à 5 sont en général déjà acquises à l'arrivée.

| # | Tournée | Table | Colis | Vitesse (hauteurs/s) |
|---|---|---|---|---|
| 1 | La rue du Moulin | 2 | 5 | 0,295 |
| 2 | La boulangerie | 3 | 5 | 0,31 |
| 3 | Le chemin du lavoir | 4 | 6 | 0,325 |
| 4 | Le verger | 5 | 6 | 0,34 |
| 5 | La ferme des Collines | 6 | 7 | 0,355 |
| 6 | Le vieux pont | 7 | 7 | 0,37 |
| 7 | Le sommet de la colline | 8 | 8 | 0,385 |
| 8 | Le Grand Moulin | 9 | 8 | 0,40 |

## Le Relais des Sentiers de la Forêt (0.62.0)

Filou le renard tient un second relais, ouvert par le chapitre 2 de la Forêt. Deux tournées de plus, mêmes règles, un peu plus longues et plus rapides (noms provisoires) :

| Tournée | Table | Colis |
|---|---|---|
| Le sentier des fougères | 8 | 9 |
| Le pont des racines | 9 | 9 |

## Or

10 pièces + 3 par numéro de tournée, + 5 sans aucun mauvais colis, + 1 par tranche de 5 croquettes. Une tournée déjà faite rapporte la moitié, arrondie au-dessus. Exemple : la rue du Moulin, sans faute avec 11 croquettes, rapporte 13 + 5 + 2 = 20 pièces, puis 10.

## Sauvegarde

`player.completedDeliveries` compte les tournées faites (`{ moulin: 2 }`). Les anciennes sauvegardes reçoivent un objet vide.

## Vérification automatique

`node --test tests/livraison.test.js` : tables et ouverture des tournées, commandes, faux résultats, bon et mauvais colis, souris et turbo, bords de la route, victoire, défaite, or, rendu de l'écran.
