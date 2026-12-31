# La Maison du Chaton

Petite maison à meubler, à côté du Salon des Énigmes, avec Papi Rabot. Elle donne un usage aux pelotes d'or des [énigmes](enigmes.md). Le code fait foi : règles dans [src/minijeux/maison/rules.js](../../src/minijeux/maison/rules.js), écran dans [src/minijeux/maison/view.js](../../src/minijeux/maison/view.js).

## Déblocage

Comme le salon : chapitre 2 de la Bibliothèque, « Le livre incomplet », rendu. La conversation « Le salon de Madame Page » annonce les deux lieux.

## Déroulement

1. Acheter un meuble avec des pelotes d'or. Il est aussitôt choisi, prêt à poser.
2. Toucher une case libre pour le poser. Toucher un meuble posé permet de le déplacer ou de le ranger dans la réserve.
3. Chaque invité a deux ou trois envies, cochées au fur et à mesure. Quand toutes sont remplies en même temps, il est content.
4. Les trois invités d'une pièce contents, la pièce suivante s'ouvre avec ses meubles.

Un invité content le reste, même si la pièce change ensuite. La maison terminée, Papaye s'installe au grenier et ouvre le [Perroquet messager](perroquet.md).

## Pièces

Grille de 4 × 3 cases. Les éléments fixes occupent une case.

| Pièce | Éléments fixes | Six meubles | Prix total | Invités |
|---|---|---|---|---|
| Petit salon | Cheminée, porte | Canapé, étagère, bougeoir, plante, horloge, pelotes | 50 | Mamie Mitaine, Milo, Madame Page |
| Chambre | Fenêtre, porte | Lit, ours, miroir, violon, valise, bouquet | 70 | Docteur Ronron, Biscotte, Rouille-Poil |
| Cuisine | Fourneau, fenêtre, porte | Table, chaise, théière, gâteau, seau, aquarium | 80 | Mina, Tavernier Moustache, Gustave |
| Grenier | Fenêtre, trappe, perchoir | Longue-vue, globe, échelle, boîte à outils, boule de cristal, piano | 100 | Capitaine Barbe-Grise, Maître Rocaille, Dame Sépia |

Total : 300 pelotes d'or. Un meuble acheté peut aller dans n'importe quelle pièce ouverte. Il ne se revend pas.

## Trésors de Papi Rabot

Douze meubles de décoration, qu'aucun invité ne demande. Ils sont en vente une fois la maison terminée, pour ne jamais prendre les pelotes nécessaires à un invité. Dans `rules.js`, ils portent `treasure: true`.

| Pièce où ils sont vendus | 20 pelotes | 30 pelotes | 40 pelotes |
|---|---|---|---|
| Petit salon | Tableau | Radio | Lanterne |
| Chambre | Poupées russes | Carillon | Petit manège |
| Cuisine | Pot de miel | Panier de pique-nique | Présentoir à gâteaux |
| Grenier | Cerf-volant | Boussole | Voilier miniature |

Total : 360 pelotes d'or. Avec les meubles des invités (300) et les livraisons du perroquet (130), tout acheter demande 790 pelotes sur 930 possibles sans les énigmes bonus. Les 140 restantes laissent une marge pour les erreurs. Les 36 meubles tiennent tous dans les 38 cases libres de la maison.

## Envies

| `kind` | Sens |
|---|---|
| `near` | Juste à gauche, à droite, au-dessus ou en dessous. Pas en diagonale |
| `away` | Dans la même pièce, mais pas à côté |
| `corner` | Dans un des quatre coins |
| `together` | Dans la même pièce, n'importe laquelle |
| `apart` | Dans deux pièces différentes |

`near`, `away` et `corner` ne comptent que dans la pièce de l'invité. Tous les objets cités doivent être posés.

## Gains

Chaque invité content donne une pièce-indice. Madame Page, Rouille-Poil, Gustave et Dame Sépia donnent aussi une énigme bonus au salon (`bonusGuest` dans les règles des énigmes). Pas de pièces d'or : l'équilibrage des arcs ne change pas.

## Sauvegarde

| Champ de `player` | Contenu |
|---|---|
| `houseItems` | Meubles achetés |
| `houseLayout` | Place de chaque meuble posé (`{ sofa: "salon:2" }`), cases de 0 à 11, ligne par ligne |
| `houseGuests` | Invités contents |

Les pelotes restantes se calculent : total des énigmes moins le prix des meubles et des [livraisons](perroquet.md) achetés. Une place impossible dans la sauvegarde remet le meuble dans la réserve.

## Vérification automatique

[tests/maison.test.js](../../tests/maison.test.js) finit la maison entière pièce par pièce : meubles payables, et une disposition qui contente les trois invités à la fois. Il vérifie aussi que les trésors attendent la fin de la maison et que tous les meubles y tiennent. À relancer après tout changement de prix ou d'envie.
