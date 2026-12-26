# Lore des Chatons Multiplicateurs

Bible narrative du jeu. Mise à jour le 18 décembre 2026.

## Référence

Les trois fichiers suivants sont exacts et complets. Ils ne sont pas modifiés. En cas de conflit, ils l'emportent sur les fiches thématiques et sur le jeu.

| Fichier | Contenu |
|---|---|
| [b_chronologie.md](b_chronologie.md) | Chronologie officielle, des origines à l'arrivée du héros |
| [b_ty.md](b_ty.md) | Le savoir oublié : légendes, personnages, familles de savoir, régions, Pelotes |
| [b_scenario.md](b_scenario.md) | Scénario général des 7 régions, puis bible détaillée du Village et de l'Arbre à Chat |

## Fiches thématiques

Le contenu des fichiers de référence, rangé par thème pour travailler sur le jeu.

| Fichier | Contenu |
|---|---|
| [01-univers.md](01-univers.md) | Concept, thème, règles de cohérence et règles narratives |
| [02-histoire.md](02-histoire.md) | Chronologie, Ariane, Pelotes, Roi des Souris, légendes, mystères |
| [03-lieux.md](03-lieux.md) | Régions, villages et donjons |
| [04-personnages.md](04-personnages.md) | Habitants, PNJ des régions, adversaires |
| [05-scenario.md](05-scenario.md) | Arcs, chapitres, quêtes, conversations, récompenses, Carnet du héros |
| [06-ecriture.md](06-ecriture.md) | Règles d'écriture des dialogues |
| [07-pistes.md](07-pistes.md) | Idées hors référence, non validées |
| [QUESTIONS.md](QUESTIONS.md) | Points à trancher et écarts entre le lore et le jeu |

## Cartes

[map/](map/) contient la carte du royaume ([00-royaume.svg](map/00-royaume.svg)) et une carte par région (`01-chatons.svg` à `07-bibliotheque.svg`) : lieux du village à gauche, plan du donjon à droite, tables, boss et condition d'ouverture en bas.

Les noms et les plans de donjon viennent de [src/data.js](../../src/data.js) ; la géographie (côte à l'ouest, forêt au nord, montagnes au nord-est) est un choix de carte, le lore ne donne pas d'orientation. Après un changement des données : `node tools/build_lore_maps.js`.

Le texte exact des conversations en jeu est dans `conversations` de [src/data.js](../../src/data.js). La première proposition de lore est archivée dans [docs/archive](../archive/lore-proposition-2026-12-15.md).
