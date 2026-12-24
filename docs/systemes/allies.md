# Alliés PNJ temporaires

> **Statut : intégré au jeu en 0.30.0.** Table `allies` dans [src/data.js](../../src/data.js), règles dans [src/game.js](../../src/game.js) (`allyFor`, mêmes fonctions que les compétences de métier), boutons dans le combat, le défi de la salle et la salle. Valeurs et textes provisoires, à relire.

## Principe

- Un allié est un PNJ déjà connu du joueur qui **rejoint le chaton à un chapitre précis de l'histoire** et l'accompagne le temps de ce chapitre.
- **Un seul allié à la fois.**
- L'allié arrive quand le chapitre est accepté à la taverne, et repart quand ce chapitre est **réclamé** à la taverne.
- Il aide **une fois par passage du donjon**, selon son rôle. Il ne remplace jamais le calcul de l'enfant.

## Rôles possibles

| Rôle | Aide apportée |
|---|---|
| Combat | Inflige des dégâts à l'ennemi ou soigne le chaton |
| Calcul | Donne un indice sur le calcul en cours, ou accorde une seconde chance après une erreur |
| Exploration | Révèle une salle ou ouvre une porte |

Chaque allié a un rôle unique, annoncé dans la conversation où il rejoint le chaton.

## Règles précises

- **Utilisation** : un bouton portant le nom de l'allié apparaît dans la zone où son aide s'applique, et se grise une fois employé.
- **Remise à zéro** : l'aide est de nouveau disponible à chaque nouvelle entrée dans un donjon, comme la compétence de métier.
- **Boss** : l'aide de combat respecte les règles du boss (voir [combat.md](combat.md)). L'aide de calcul ne s'applique pas aux épreuves de table.
- **Sauvegarde** : le profil retient l'allié actuel et si son aide a servi dans le passage en cours. Une ancienne sauvegarde n'a aucun allié.
- **Affichage** : un bandeau « 🤝 … t'accompagne pour ce chapitre » apparaît dans la salle du donjon, un bouton au nom de l'allié apparaît là où son aide s'applique, et son arrivée comme son départ sont annoncés par une notification et dans le journal, avec une réplique du PNJ.

## Les alliés

Un allié accompagne un chapitre de l'histoire : il arrive quand ce chapitre est accepté à la taverne, et repart quand sa récompense est réclamée. Aucun autre chapitre n'a d'allié.

| Village | Chapitre | Allié | Rôle | Aide (une fois par passage du donjon) |
|---|---|---|---|---|
| Village des Chatons | 2 · Les premières cachettes | Madame Page | Calcul | Indice : nombre de dizaines du résultat |
| Village des Chatons | 3 · Les croquettes du jardin | Biscotte la boulangère | Combat | Rend 25 PV |
| Village des Chatons | 4 · Petit champion des tables | Mamie Mitaine | Calcul | Seconde chance sur le calcul en cours |
| Village des Chatons | 6 · Sauveur du village | Brindille la forgeronne | Combat | Coup de marteau : 30 dégâts sans calcul |
| Port | 1 · Une perle pour Bernique | Matelot Bigorneau | Exploration | Révèle le contenu des salles voisines |
| Port | 2 · Le crabe de la cabine | Mina la poissonnière | Combat | Rend 25 PV |
| Port | 4 · Le phare rallumé | Capitaine Barbe-Grise | Combat | Coup de sabre : 30 dégâts sans calcul |
| Épave du Grand Thon | 1 · Les caisses du Grand Thon | Père Hublot | Exploration | Révèle le contenu des salles voisines |
| Collines des Moulins | 2 · Les souris bricoleuses | Rouille-Poil | Exploration | Révèle le contenu des salles voisines |
| Collines des Moulins | 3 · Les pièces disparues | Mécano Miaou | Calcul | Indice : nombre de dizaines du résultat |

Les effets réutilisent ceux des compétences de métier ([metiers.md](metiers.md)). Les valeurs (25 PV, 30 dégâts) sont provisoires.

## Pour l'intégration

- Donnée : table `allies` indexée par l'identifiant de la quête de chapitre, avec le rôle, l'effet, les textes d'arrivée et de départ.
- Joueur : `allyUsed` (booléen), remis à `false` dans `startDungeonRun`. Il n'y a pas de champ « allié actuel » : l'allié se déduit des quêtes en cours (`allyFor`), donc rien à migrer dans les sauvegardes.
- Un seul allié à la fois : un allié n'est pris que dans le village du donjon exploré, et un village n'a qu'un chapitre en cours.
- Tests : table cohérente, arrivée et départ selon la quête, aide unique par passage et indépendante de la compétence de métier, sauvegardes, boutons.

## Questions ouvertes

- Les textes d'arrivée et de départ sont des brouillons à relire ou réécrire.
- Les valeurs (25 PV, 30 dégâts) sont à calibrer avec le combat et les compétences de métier.
- Faut-il un portrait pour chaque allié ? Aujourd'hui, seul son icône est affichée.
- Les chapitres de l'Arbre sans allié (1, 5, 7), du Port (3) et de l'Épave (2, 3) restent en solo : à revoir selon le ressenti au test.
