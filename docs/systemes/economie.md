# Économie et équilibrage des arcs

Ce document fixe les cibles d'équilibrage du parcours (or, équipement, difficulté des donjons) et explique comment les vérifier avec le simulateur.

## Simulateur

```
node tools/simuler_economie.js            # données actuelles de src/data.js
node tools/simuler_economie.js --cible    # catalogue cible du plan de rééquilibrage
node tools/simuler_economie.js --parties 5000 --justesse 0.7
```

Le simulateur joue les sept arcs dans l'ordre de l'histoire (un arc par village) avec un joueur qui répond juste à 80 % :

- à l'arrivée dans un arc, il achète l'équipement de l'arc (arme, protection, porte-bonheur s'il y en a un) et deux soins ;
- il passe le donjon une première fois, puis joue deux jours de plus (l'arc 1 compte trois passages au total) ;
- chaque jour rapporte un passage de donjon (or divisé par deux en rejeu), trois quêtes du jour (50 pièces) et deux séances de mini-jeux (12 pièces chacune) ;
- l'or d'un arc compte aussi les chapitres et quêtes secondaires du village, et les épreuves de tables passées pendant l'arc (20, 50, 80 ou 100 pièces).

Pour chaque arc, il mesure les chances de terminer la mission (tous les combats du donjon puis le boss, en partant avec tous ses PV) avec 0, 1 ou 2 soins. Le héros a alors le niveau gagné jusque-là, plus l'expérience des combats qui précèdent le boss. Le héros boit un soin quand il passe sous 30 % de ses PV, ou quand le prochain coup de l'ennemi pourrait le mettre K.-O. Les soins bus sont rachetés au prix de la boutique ; les soins laissés par les ennemis ne sont pas comptés (marge en faveur du joueur).

Modèle de combat, identique au jeu :

- attaque du héros : (somme des dés) × dé de critique ;
- le bonus de dégâts de l'arme s'ajoute après la multiplication ;
- une mauvaise réponse divise le coup par deux ;
- un ennemi riposte à chaque tour, un boss seulement après une mauvaise réponse ;
- la protection retire ses points à chaque riposte ;
- chaque trésor rend 10 PV.

Le simulateur ne compte ni les compétences de métier ni les alliés : ce sont des aides en plus.

## Cibles

1. **Difficulté.** Avec l'équipement de son arc, le héros termine la mission dans 60 à 80 % des cas sans soin, et dans 95 % des cas au moins avec 2 soins.
2. **Équipement abordable.** L'or du début de l'arc plus l'or gagné avant le boss (chapitres, quêtes secondaires, épreuves de tables, premier passage) paie l'équipement de l'arc et deux soins.
3. **Pas de trésor qui dort.** Après avoir acheté l'équipement de l'arc et deux soins, il reste moins de 250 pièces au héros.

La cible 3 était de 150 pièces dans le plan. Elle passe à 250 : l'arc 1 rapporte beaucoup (trois passages et quatre épreuves de tables), et des prix plus hauts au Port rendraient l'équipement de l'arc 7 trop cher avant son boss.

## Catalogue calé (étape 1)

Prix et effets calés par le simulateur sur l'or actuel des quêtes et des ennemis. L'étape 4 les revoit si les récompenses changent.

| Arc | Soin | Arme | Protection | Porte-bonheur | Total avec 2 soins |
|---|---|---|---|---|---|
| 1 | 20 PV (30) | +1 dé (60) | −5 (40) | +1 critique (80) | 240 |
| 2 | 30 PV (35) | +1 dé, +3 dégâts (280) | −7 (190) | — | 540 |
| 3 | 35 PV (40) | +1 dé, +6 (320) | −9 (220) | +1 critique, +10 % d'or (260) | 880 |
| 4 | 50 PV (50) | +1 dé, +9 (350) | −11 (240) | — | 680 |
| 5 | 60 PV (60) | +1 dé, +12 (380) | −13 (260) | +2 critique (280) | 1 030 |
| 6 | 70 PV (70) | +1 dé, +15 (410) | −15 (280) | — | 820 |
| 7 | 80 PV (80) | +1 dé, +18 (440) | −17 (300) | +2 critique, +20 % d'or (290) | 1 190 |

Résultat du simulateur avec ce catalogue (`--cible`, avant le rééquilibrage des ennemis) :

| Arc | Or au début | Reste après achats | Or gagné avant le boss | Or gagné dans l'arc |
|---|---|---|---|---|
| 1 | 50 | −190 | 548 | 950 |
| 2 | 760 | 220 | 171 | 641 |
| 3 | 861 | −19 | 254 | 758 |
| 4 | 739 | 59 | 353 | 886 |
| 5 | 945 | −85 | 349 | 871 |
| 6 | 786 | −34 | 378 | 884 |
| 7 | 850 | −340 | 344 | 1 010 |

Avant l'étape 4, avec les ennemis d'origine, le héros terminait toutes les missions sans soin (100 %) en 4 à 6 attaques pour tout le donjon.

## Ennemis et récompenses calés (étape 4, 0.60.0)

Méthode : pour chaque arc, les PV des ennemis valent environ 2,5 coups moyens du héros équipé (5,5 pour le boss), puis le bonus d'attaque est monté jusqu'à atteindre 60 à 80 % de missions terminées sans soin. L'or des ennemis a été relevé pour payer les soins bus pendant ces combats plus longs, et chaque ennemi laisse le soin de son arc.

| Ennemi (donjon) | Avant : PV, attaque, or | Après : PV, attaque, or |
|---|---|---|
| Souris voleuse (Arbre) | 30, 2d6, 10 | 150, 2d6 + 12, 20 |
| Pie chapardeuse | 40, 1d6 + 8, 15 | 170, 1d6 + 16, 25 |
| Roi des Souris (Arbre) | 150, 4d6 + 5, 80 | 350, 3d6 + 12, 100 |
| Crabe pinceur (Crique / Épave) | 45, 2d6 + 3, 15 | 160, 2d6 + 28, 25 / 165, 2d6 + 36, 30 |
| Mouette rieuse (Crique / Épave) | 50, 1d6 + 10, 18 | 170, 1d6 + 32, 30 / 175, 1d6 + 40, 35 |
| Capitaine Pince-d'Or | 180, 4d6 + 7, 100 | 360, 3d6 + 28, 130 |
| Octave le Gardien | 170, 4d6 + 6, 100 | 380, 3d6 + 36, 140 |
| Mulot Tournevis | 55, 2d6 + 4, 20 | 180, 2d6 + 50, 35 |
| Souris voleuse (Moulin / Ouvrages) | 30, 2d6, 10 | 180, 2d6 + 50, 35 / 200, 2d6 + 71, 40 |
| Grand Grincheux | 190, 4d6 + 7, 110 | 390, 3d6 + 50, 150 |
| Écureuil chapardeur | 55, 2d6 + 5, 18 | 195, 2d6 + 61, 35 |
| Hérisson grognon | 60, 2d6 + 6, 20 | 205, 2d6 + 61, 40 |
| Gardien Mousseux | 200, 4d6 + 8, 110 | 440, 3d6 + 61, 160 |
| Bélier têtu | 60, 2d6 + 6, 20 | 210, 2d6 + 71, 40 |
| Rocambole le Gardien | 200, 4d6 + 8, 110 | 460, 3d6 + 71, 170 |
| Ver gourmand | 55, 2d6 + 6, 20 | 215, 2d6 + 118, 55 |
| Roi des Souris (Archives) | 200, 4d6 + 8, 120 | 470, 3d6 + 118, 200 |

Les soins des arcs 4 à 6 ont aussi été renforcés pour que 2 soins suffisent à 95 % : Galette du meunier 50 PV (50 pièces), Miel des racines 60 PV (60), Soupe des cimes 70 PV (70). Les chapitres et quêtes gardent leurs récompenses.

Résultat (`node tools/simuler_economie.js`) :

| Arc | Village | Niv. | PV | Or début | Équipement + 2 soins | Reste | Or avant le boss | Or de l'arc | Soins bus | Or fin | 0 soin | 1 soin | 2 soins | Tours |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | chatons | 1 | 100 | 50 | 240 | -190 | 568 | 1030 | 99 | 741 | 70 % | 87 % | 96 % | 12.9 |
| 2 | port | 7 | 165 | 741 | 540 | 201 | 193 | 745 | 114 | 832 | 72 % | 87 % | 95 % | 11.2 |
| 3 | grand-thon | 12 | 215 | 832 | 880 | -48 | 289 | 915 | 131 | 736 | 78 % | 90 % | 97 % | 11.5 |
| 4 | collines | 18 | 275 | 736 | 690 | 46 | 397 | 1062 | 162 | 946 | 76 % | 90 % | 97 % | 11.4 |
| 5 | foret | 23 | 325 | 946 | 1040 | -94 | 386 | 1046 | 196 | 756 | 71 % | 90 % | 97 % | 11.2 |
| 6 | montagnes | 28 | 375 | 756 | 830 | -74 | 428 | 1104 | 218 | 812 | 76 % | 93 % | 98 % | 11.4 |
| 7 | bibliotheque | 33 | 425 | 812 | 1190 | -378 | 386 | 1286 | 246 | 662 | 69 % | 87 % | 97 % | 8.2 |

Le test `tests/economie.test.js` échoue si un arc sort des cibles.

Les grands nombres de la fin du jeu (ripostes de plus de 100 PV à la Bibliothèque) viennent des PV du héros : +10 PV par niveau, soit plus de 400 PV à l'arc 7. Les chiffres des ripostes ne sont jamais calculés par l'enfant.

## Or des mini-jeux des villages (étape 6)

Le simulateur compte deux séances de mini-jeux par jour à 12 pièces. Les nouveaux lieux (0.62.0) ajoutent deux niveaux chacun à l'Épave, en Forêt, dans les Montagnes et à la Bibliothèque : environ 80 pièces de plus la première fois, dans les arcs 3, 5, 6 et 7. Le reste après achats y est négatif ou faible (−48, −94, −74, −378) : même avec ces 80 pièces, il reste sous 250 au début de l'arc suivant. La Taverne au Port, dans les Collines et à la Bibliothèque partage le même compteur d'or par jour que celle du Village (moitié prix dès la deuxième journée).

## Constats sur les données actuelles

- L'or s'accumule : sans nouveaux articles, il reste plus de 4 000 pièces à l'arc 7.
- Un boss ne riposte qu'après une mauvaise réponse : le danger vient surtout des combats avant le boss.
- Le dé de critique est plafonné à 6. Le badge de la table de 3 donne déjà +1 : un porte-bonheur à +2 donne une moyenne de 5,5 au lieu de 3,5.
