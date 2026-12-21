# Compétences de métier

> **Statut : intégré au jeu en 0.29.0.** Table `skills` dans [src/data.js](../../src/data.js), règles dans [src/game.js](../../src/game.js) (`applySkill`, `skillBlockedReason`), boutons dans le combat, le défi de la salle et la salle. Valeurs provisoires, à ajuster au test.

## Principe

- Chaque chaton a **une compétence active**, choisie par son métier. Elle ne change pas pendant la partie.
- Elle s'utilise **une fois par passage du donjon**. Elle est de nouveau disponible à chaque nouvelle entrée dans un donjon (même moment que la remise à zéro des salles, voir `startDungeonRun`).
- Les rôles sont variés : combat, soin, calcul, exploration. Les métiers servent des styles de jeu différents, pas une hiérarchie de puissance.
- Une compétence ne répond jamais à la place de l'enfant : elle l'aide à réfléchir, elle ne remplace pas le calcul.

## Les 8 compétences

| Métier | Rôle | Compétence | Effet |
|---|---|---|---|
| Épéiste | Combat | Estoc | Le prochain coup du chaton fait des dégâts doublés |
| Guerrier à la hache | Combat | Coup de hache | Un coup de 50 dégâts, sans calcul ni dé (l'ennemi riposte comme après un bon calcul) |
| Chevalier | Combat | Bouclier de pelote | La prochaine riposte est annulée |
| Clerc | Soin | Ronron guérisseur | Rend 30 PV |
| Mage | Calcul | Éclair de lumière | Affiche un indice sur le calcul en cours : le nombre de dizaines du résultat. Utilisable en combat et dans le défi d'une salle |
| Alchimiste | Calcul | Formule secrète | Une mauvaise réponse ne coûte rien sur ce calcul : pas de riposte, pas de retour à la salle précédente, on peut réessayer. Utilisable en combat et dans le défi d'une salle |
| Voleur éclaireur | Exploration | Passage secret | Révèle sur le Plan le contenu des salles voisines |
| Archer | Exploration | Vue lointaine | Révèle sur le Plan le contenu des salles situées à deux portes |

## Règles précises

- **Utilisation** : un bouton « Compétence » apparaît dans le combat (combat et soin), dans le défi de calcul (calcul) ou dans la salle (exploration). Il est grisé une fois la compétence employée.
- **Boss** : leur règle reste la même (riposte seulement après un calcul faux ou un temps écoulé). Le Bouclier de pelote annule donc la prochaine riposte d'un boss, et la Formule secrète empêche la riposte due à une erreur.
- **Épreuves de table** (Trésor Royal, Atelier du Mousse) : les compétences de calcul n'y sont pas utilisables, pour que la table soit gagnée à la loyale.
- **Chrono facultatif** : s'il est activé, l'Éclair de lumière n'ajoute pas de temps.
- **Cumul avec un allié** : la compétence du chaton et l'aide d'un allié PNJ (voir [allies.md](allies.md)) sont indépendantes, chacune une fois par passage.
- **Interaction avec les objets** : les bonus des objets et badges s'additionnent aux compétences. L'Estoc double le total des dégâts, objets compris.

## Le brouillard du Plan

Pour que les compétences d'exploration aient un effet, le Plan ne montre plus que la salle où se trouve le chaton, les salles déjà visitées, l'entrée et les salles révélées. Les autres salles, voisines comprises, apparaissent avec un « ❓ » et ne sont pas nommées (même pour les lecteurs d'écran). Une salle voisine reste accessible par ses portes. Une salle révélée porte un « 👁️ ». Les salles révélées sont oubliées à la prochaine entrée dans le donjon.

## Questions ouvertes

- Les valeurs (50 dégâts du Coup de hache, 30 PV du Ronron) sont à calibrer avec le combat actuel (PV de 100 au départ, +10 par niveau).
- Le brouillard du Plan est une nouveauté de gameplay : à valider avec des enfants. Pour revenir à une carte complète, il suffit que `roomKnown` (dans [src/views/dungeon.js](../../src/views/dungeon.js)) renvoie toujours `true`.
- Le « passage secret » n'ouvre pas de porte cachée : le donjon n'a pas de portes cachées, la compétence révèle seulement des salles.
- L'Archer et le Voleur partagent l'exploration : l'un voit à une porte, l'autre à deux. À revoir si la différence se sent peu à l'usage.
- Faut-il une illustration ou une animation courte par compétence ? À voir avec J3.
