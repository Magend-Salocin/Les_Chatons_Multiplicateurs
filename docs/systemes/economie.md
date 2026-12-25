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

Pour chaque arc, il mesure les chances de terminer la mission (tous les combats du donjon puis le boss, en partant avec tous ses PV) avec 0, 1 ou 2 soins. Le héros a alors le niveau gagné jusque-là, plus l'expérience des combats qui précèdent le boss. Le héros boit un soin quand il passe sous 30 % de ses PV.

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
| 4 | 40 PV (45) | +1 dé, +9 (350) | −11 (240) | — | 680 |
| 5 | 50 PV (55) | +1 dé, +12 (380) | −13 (260) | +2 critique (280) | 1 030 |
| 6 | 60 PV (65) | +1 dé, +15 (410) | −15 (280) | — | 820 |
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

Les cibles d'or sont atteintes. La cible de difficulté ne l'est pas encore : avec les ennemis actuels, le héros termine toutes les missions sans soin (100 %), en 4 à 6 attaques seulement pour tout le donjon. Le héros gagne des niveaux (et des PV) bien plus vite que les ennemis ne se renforcent. C'est l'objet de l'étape 4, qui doit aussi allonger les combats : environ 2 à 3 attaques par ennemi et 5 à 6 contre un boss, pour que chaque passage fasse travailler une quinzaine de multiplications.

## Constats sur les données actuelles

- L'or s'accumule : sans nouveaux articles, il reste plus de 4 000 pièces à l'arc 7.
- Un boss ne riposte qu'après une mauvaise réponse : le danger vient surtout des combats avant le boss.
- Le dé de critique est plafonné à 6. Le badge de la table de 3 donne déjà +1 : un porte-bonheur à +2 donne une moyenne de 5,5 au lieu de 3,5.
