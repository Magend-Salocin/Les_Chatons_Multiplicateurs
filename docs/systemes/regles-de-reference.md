# Règles de référence du prototype HTML

Ce document est issu de la conception d'un jeu de société à plusieurs joueurs. L'application mobile est un jeu solo : les règles ci-dessous priment sur le reste du document.

## Jeu solo

- Le joueur incarne un seul chaton, qui évolue au fil des missions (XP, niveaux, badges, objets, quêtes). Il n'y a pas d'équipe de chatons.
- Chaque chaton a son profil de sauvegarde. Plusieurs enfants peuvent jouer sur le même appareil avec des profils différents.
- Dans le donjon, le chaton se déplace librement d'une salle à une salle voisine. Il n'y a pas de dé de déplacement ni de tour de jeu.
- Pas de limite de passages : un donjon terminé peut être refait aussitôt (depuis 0.69.0). Les pièces qu'il rapporte sont divisées par deux après le premier passage réussi. Une exploration interrompue reprend là où elle s'était arrêtée.
- K.-O. : le chaton rentre au village, ses PV sont restaurés et la mission recommence depuis l'entrée du donjon. Ce qu'il a gagné est conservé.
- Les mécaniques collectives (quêtes coopératives, attaques combinées) sont remplacées par des alliés PNJ temporaires, scénarisés dans les futurs donjons : par exemple un PNJ qui arrive pendant un combat difficile.
- Chaque chaton a une compétence active, donnée par son métier : voir les [compétences de métier](metiers.md).

## Départ et progression

- Un chaton commence avec 100 PV et 50 pièces, sans table gagnée. Les tables se gagnent dans l'ordre, de 2 à 10 ; la salle de classe permet de réviser toutes les tables.
- Il monte d'un niveau tous les 50 XP, avec 10 PV maximum de plus à chaque niveau.
- Une bonne réponse au défi de salle rapporte 10 pièces ; une mauvaise réponse renvoie dans la salle précédente.
- Après le premier passage réussi dans un donjon, seules ses pièces sont divisées par deux : l'XP et les objets restent entiers.
- Un équipement ne s'achète qu'une fois et ne donne son bonus que s'il est porté. Les objets de soin s'achètent autant de fois que voulu.

## Autres règles

- Prix et marchandage : voir le [système de marchandage](../systemes/marchandage.md).
- Le chrono est facultatif et désactivé par défaut ; s'il est activé, il dure 30 secondes en combat et 15 secondes en boutique.
- Si le joueur ne peut pas payer le total après marchandage, l'achat est annulé sans frais.

Le reste de ce document contient des idées et exemples de conception ; ils ne sont pas des règles actives s'ils ne correspondent pas aux règles de référence ci-dessus.

---

1. Concept de Base
Thème : Un univers où les joueurs incarnent de jeunes chatons aventuriers. Leur mission ? Explorer un monde fantastique (une forêt, un château, une ville de chatons) en résolvant des énigmes et défis basés sur la multiplication pour avancer, gagner des récompenses (comme des poissons, des pelotes de laine, ou des accessoires pour leurs chatons), et sauver leur royaume des méchants (des chiens malicieux, des souris voleurs, etc.).
Mécaniques principales :
•	Déplacement : Les joueurs lancent un dé pour avancer sur un plateau illustré.
•	Défis : À chaque case spéciale (ou après un certain nombre de tours), ils tirent une carte "défi multiplication". S’ils réussissent, ils gagnent une récompense ou évitent un piège.
•	Rôle-playing envisagé : chaque chaton pourrait avoir une compétence spéciale (ex : "Griffe rapide" ou "Ronron apaisant"). Les compétences individuelles ne sont pas encore intégrées au prototype.
________________________________________
2. Matériel Nécessaire
•	Plateau de jeu : Un parcours avec des cases "défi", "récompense", "piège", et "événement".
•	Cartes défis : Des cartes avec des multiplications adaptées au niveau des joueurs (ex : 3×4 pour les débutants, 7×8 pour les plus avancés).
•	Pions chatons : Des figurines ou images de chatons personnalisables.
•	Accessoires : Des jetons pour les récompenses (poissons, pelotes, etc.).
•	Dés : Un dé classique pour avancer, et éventuellement un dé spécial pour les compétences.
________________________________________
3. Exemple de Règles Simples
•	But du jeu : Atteindre la case "Château des Chatons" en premier, en collectant un certain nombre de poissons (ou autres objets).
•	Déroulement d’un tour : 
1.	Le joueur lance le dé et avance.
2.	S’il tombe sur une case "défi", il pioche une carte et doit résoudre la multiplication.
3.	S’il réussit, il gagne un poisson. S’il échoue, il recule d’une case (ou perd un tour).
4.	Les cases "événement" ajoutent des surprises (ex : "Tu trouves une pelote de laine ! Avance de 2 cases.").
________________________________________
4. Personnalisation et Niveaux
•	Niveaux de difficulté : Créez des cartes de couleurs différentes (vert = facile, bleu = moyen, rouge = difficile).
•	Évolution : Les joueurs peuvent "faire grandir" leur chaton en gagnant des accessoires, ce qui leur donne des avantages (ex : un collier magique pour sauter un tour de défi).
________________________________________
5. Design et Ambiance
•	Visuel : Dessinez ou imprimez des illustrations de chatons mignons, des décors colorés, et des éléments fantaisistes.
•	Histoire : Ajoutez une petite introduction pour immerger les joueurs (ex : "Les chatons doivent retrouver les pelotes de laine volées par les souris pour sauver la fête des étoiles !").
________________________________________
6. Prochaines Étapes
•	Prototypage : Commencez par un plateau simple sur papier, des cartes écrites à la main, et des pions improvisés.
•	Test : Jouez avec des amis ou des enfants pour ajuster les règles et l’équilibre du jeu.
________________________________________
Question pour toi : Veux-tu que je t’aide à créer un exemple de plateau, de cartes défis, ou de règles détaillées ? Ou préfères-tu commencer par brainstormer sur l’univers et les personnages ? 😊
(Je peux aussi te proposer un modèle de carte ou de plateau en SVG si tu veux un support visuel !)
















Mécaniques Principales Détaillées

Mécaniques de combats

Principe : Chaque chaton a des dés d’attaque (ex : 3d6) et un dé de critique (ex : 1d10). Le joueur lance ses dés d’attaque, additionne le résultat, puis lance le dé de critique et multiplie les deux résultats pour déterminer les dégâts infligés à l’ennemi.
Exemple :
•	Dés d’attaque : 3d6 → 2, 4, 5 → Total = 11
•	Dé de critique : 1d6 → 3
•	Dégâts = 11 × 3 = 33 PV
________________________________________
2. Gestion du Timer
Pourquoi un timer ? Cela ajoute de la tension et encourage les joueurs à calculer rapidement, renforçant la maîtrise des tables de multiplication.
Proposition :
•	Durée : 30 secondes par tour de combat lorsque le chrono facultatif est activé ; il est désactivé par défaut.
•	Conséquences : 
o	Si le joueur répond correctement dans le temps, les dégâts sont appliqués normalement.
o	les dégâts des dées additionner s’appliqué.
Outils :
•	Utilisez un sablier, un minuteur de cuisine.
________________________________________
3. Points de Vie (PV) et Équilibre
Ennemis :
•	PV adaptés : Les ennemis ont des PV basés sur des multiples de 10 pour faciliter les calculs (ex : 50 PV, 100 PV).
•	Types d’ennemis : 
o	Souris voleurs (30 PV) : Faibles mais rapides.
o	Chiens gardiens (80 PV) : Résistants, nécessitent une stratégie.
o	Boss final (150 PV) : Avec des mécaniques spéciales (ex : "Si tu rates ton dé de critique, il contre-attaque").
Chatons :
•	PV de base : 100 PV par chaton.
•	Compétences spéciales (exemples) : 
o	"Griffe acérée" : +2 au résultat du dé de critique.
o	"Ronron apaisant" : Peut relancer un dé d’attaque une fois par combat.
o	"Pelote de laine" : Soigne 20 PV si utilisé en dehors du combat.
--------------------------------------------------------------------------------------------------------------------------------------

Mécanique de Marchandage (Version Révisée)
1. Principe de Base
•	Lieu : Boutiques du village (ex : "La Boutique à Poissons", "L’Atelier de Pelotes").
•	Objectif : Acheter des objets à un prix fixe, mais avec un risque de supplément si le joueur échoue une multiplication.
•	Règle : 
o	Le joueur choisit un objet (ex : Potion de soin, prix fixe = 30 pièces).
o	Le marchand lui propose une multiplication simple (ex : 6 × 4).
o	Si le joueur réussit : il paie le prix fixe (30 pièces).
o	Si le joueur échoue : il paie le prix fixe + un supplément (ex : prix fixe × résultat d’un 1d6).
Exemple :
•	Objet : Potion de soin (prix fixe = 30 pièces).
•	Multiplication : 6 × 4 → Le joueur répond 24 (correct) → il paie 30 pièces.
•	Si le joueur répond 18 (échec) : 
o	Il lance 1d6 → 3 → Supplément = 30 × 3 = 90 pièces.
o	Prix total = 30 + 90 = 120 pièces (les chatons en profitent !).
________________________________________
2. Pourquoi cette mécanique ?
•	Éducatif : Encourage à réussir les multiplications pour éviter de payer trop cher.
•	Ludique : Reflète le caractère espiègle des chatons (et des marchands !).
•	Stratégique : Le joueur peut choisir de tenter sa chance sur des objets chers ou jouer la sécurité.
________________________________________
3. Variantes et compétences envisagées (non intégrées)
•	Compétences de chaton : 
o	"Négociateur rusé" : Le joueur peut relancer le d6 une fois s’il échoue la multiplication.
o	"Griffes généreuses" : Le supplément est divisé par 2 (arrondi à l’entier supérieur).
•	Événements spéciaux : 
o	"Jour de marché" : Pas de supplément si la multiplication est échouée.
o	"Marchand radin" : Le supplément est doublé !
Objet	Prix fixe	Exemple de multiplication
Potion de soin	30	6 × 4
Poisson grillé	15	3 × 5
Pelote de laine	20	4 × 5
Collier magique	50	7 × 7
Griffe acérée	40	8 × 5

5. Intégration au Gameplay
•	Gagner des pièces : 
o	En battant des ennemis (ex : 10 pièces par souris, 25 pièces par chien).
o	En accomplissant des quêtes (ex : 50 pièces pour "Rapporter 3 pelotes").
•	Stratégie : 
o	Faut-il acheter une potion maintenant (au risque de payer cher) ou attendre d’avoir plus de pièces ?
o	Les joueurs peuvent aussi voler des objets (avec un risque de punition !), mais ça, c’est une autre mécanique 😼.

6. Exemple de Tour en Boutique
1.	Le joueur entre dans "L’Atelier de Pelotes" et voit un Collier magique (prix fixe = 50 pièces).
2.	Le marchand lui demande : "Combien font 7 × 7 ?" 
o	Le joueur répond 49 (correct) → il paie 50 pièces.
o	S’il répond 35 (échec) : 
	Il lance 1d6 → 2 → Supplément = 50 × 2 = 100 pièces.
	Prix total = 50 + 100 = 150 pièces (oups !).

________________________________________
2. Négociation et Compétences (variantes non intégrées)
•	Bonus de négociation :
o	Certains chatons peuvent avoir une compétence comme "Charme félin" : "-1 au résultat du d6" (ex : 4 → 3, donc 10 × 3 = 30 pièces).
o	Ou "Marchand avisé" : "Relance le d6 une fois par visite en boutique".
•	Échec critique :
o	Si le joueur lance un 1, le prix est doublé (ex : 10 × 2 = 20 pièces).
o	S’il lance un 6, il obtient un rabais de 10% (arrondi à l’entier inférieur).
________________________________________
3. Types de Boutiques et Objets (propositions non intégrées)
Voici des exemples de boutiques et d’objets à vendre, avec leurs prix de base et effets :
Boutiques et Objets
Boutique	Objet	Prix de base	Effet
La Boutique à Poissons	Potion de soin	10	+20 PV
	Poisson grillé	5	+10 PV (utilisable en combat)
L’Atelier de Pelotes	Pelote de laine	8	Soigne 15 PV ou annule un piège
	Collier magique	15	+1 au dé de critique
L’Armurerie des Griffes	Griffe acérée	12	+1d6 d’attaque
	Bouclier en carton	10	Réduit les dégâts subis de 5 PV

________________________________________
4. Quêtes et Récompenses
•	Quêtes simples :
o	Exemple : "Rapporte 3 pelotes de laine à la vieille chatte du village" → Récompense : 50 pièces ou un objet rare.
o	Pour accepter une quête, le joueur doit payer un prix symbolique (ex : lancer 1d6 × 5 pièces) ou réussir un mini-défi (ex : résoudre une multiplication).
•	Quêtes aléatoires :
o	Le joueur pioche une carte "Quête" en boutique et doit accomplir l’objectif avant de revenir pour obtenir sa récompense.
________________________________________
5. Exemple de Tour en Boutique (variante non intégrée)
1.	Le joueur arrive à "La Boutique à Poissons" et voit une Potion de soin (prix de base : 10).
2.	Il lance 1d6 → 3 → Prix final = 10 × 3 = 30 pièces.
3.	S’il a la compétence "Charme félin", il soustrait 1 → Prix final = 10 × 2 = 20 pièces.
4.	Il paie et obtient la potion.
________________________________________
6. Intégration au Gameplay
•	Équilibre : 
o	Les joueurs gagnent des pièces en battant des ennemis (ex : 10 pièces par souris, 30 pièces par chien).
o	Les boutiques sont placées sur le plateau comme des cases spéciales (ex : "Village des Chatons").
•	Stratégie : 
o	Faut-il dépenser ses pièces tout de suite pour une potion, ou économiser pour un objet rare ?
o	Les quêtes offrent des récompenses plus importantes, mais prennent du temps.

________________________________________
4. Progression et Récompenses
Expérience (XP) :
•	Les joueurs gagnent des points d’expérience en battant des ennemis ou en résolvant des énigmes.
•	Niveaux : Tous les 50 XP, le chaton monte d’un niveau et gagne un bonus (ex : +1d6 d’attaque, +10 PV).
Récompenses :
•	Objets : Pelotes de laine (soins), colliers (bonus de critique), poissons (bonus de PV).
•	Équipement : Chapeaux, armures, ou accessoires purement cosmétiques pour personnaliser son chaton.
________________________________________
5. Exemple de Tour de Jeu
1.	Phase d’attaque :
o	Le joueur lance 3d6 → 3, 5, 2 → Total = 10.
o	Il lance 1d6 pour le critique → 4 → Dégâts = 10 × 4 = 40 PV.
o	Le timer est respecté : l’ennemi perd 40 PV.
2.	Phase de défense :
o	L’ennemi contre-attaque avec ses propres dés (ex : 2d6 + 1d4).
o	Le joueur doit calculer les dégâts subis et soustraire les PV de son chaton.
3.	Fin du tour :
o	Le joueur peut utiliser une compétence ou un objet s’il en a.
________________________________________
Prochaines Étapes
1.	Prototypage :
o	Créez des fiches pour les chatons et les ennemis avec leurs stats.
o	Testez les dés et le timer avec des amis ou en solo pour ajuster l’équilibre.
2.	Support visuel :
o	Je peux te générer des exemples de cartes d’ennemis, de dés, ou de plateaux en SVG si tu veux !
3.	Règles avancées :
o	Ajouter des éléments comme des "quêtes" (ex : "Bat 3 souris pour gagner un collier magique").
o	Introduire des événements aléatoires (ex : "Une pelote de laine tombe du ciel ! +10 PV").

J’adore cette idée d’un système d’attribution de quêtes progressif, basé sur la maîtrise des tables de multiplication ! Cela permet de structurer la difficulté, de motiver les joueurs avec des "succès" (ou badges), et d’ajouter une dimension RPG à ton jeu. Voici comment on pourrait le concevoir ensemble :
________________________________________
Système de Quêtes Progressives
1. Principe Général
•	Niveaux de quêtes : Chaque niveau correspond à la maîtrise d’une table de multiplication (de la table de 2 à la table de 10).
•	Test d’accès : Pour débloquer un niveau de quête, le joueur doit réussir un test de table (ex : 5 multiplications aléatoires de la table concernée).
•	Succès : Chaque niveau débloqué donne un badge (ou un "succès") et permet d’accéder à des quêtes plus difficiles et mieux récompensées.
________________________________________
2. Structure des Niveaux et Quêtes
Niveaux de Quêtes et Récompenses
Niveau	Table à maîtriser	Exemple de test	Type de quête débloquée	Récompense typique	Succès/Badge
1	Table de 2	2×3, 2×7, 2×5, 2×9, 2×4	Quête "Débutant" (ex : "Trouver 3 pelotes dans la forêt")	20 pièces + potion mineure	"Apprenti Chat"
2	Table de 3	3×4, 3×8, 3×6, 3×2, 3×7	Quête "Explorateur" (ex : "Battre 2 souris voleurs")	40 pièces + collier basique	"Griffe Affûtée"
3	Table de 4	4×5, 4×9, 4×3, 4×6, 4×8	Quête "Aventurier" (ex : "Résoudre l’énigme du vieux chat")	60 pièces + griffe acérée	"Esprit Vif"
...	...	...	...	...	...
9	Table de 10	10×7, 10×3, 10×9, 10×6, 10×8	Quête "Légendaire" (ex : "Vaincre le boss final")	200 pièces + équipement rare	"Maître des Tables"

________________________________________
3. Mécanique des Tests de Table
•	Déroulement :
1.	Le joueur choisit un niveau de quête (ou le jeu lui propose le niveau suivant).
2.	Il doit réussir 5 multiplications aléatoires de la table correspondante (ex : table de 5).
3.	Réussite : S’il répond correctement à au moins 4/5, il débloque le niveau de quête et gagne le badge.
4.	Échec : Il peut retenter le test plus tard (ou payer une petite somme pour une "leçon" avec un chat savant).
•	Exemple :
o	Test pour la table de 6 : 6×4, 6×7, 6×2, 6×8, 6×5.
o	Réponses : 24, 42, 12, 48, 30 → Test réussi → Quêtes "Expert" débloquées.
________________________________________
4. Types de Quêtes par Niveau
•	Quêtes "Débutant" (Tables 2-3) : 
o	Objectifs simples : ramasser des objets, battre des ennemis faibles.
o	Exemple : "Aide la vieille chatte à retrouver ses 5 pelotes perdues dans le jardin."
•	Quêtes "Intermédiaire" (Tables 4-6) : 
o	Objectifs plus complexes : énigmes, combats en équipe, exploration.
o	Exemple : "Résous l’énigme du puits magique pour obtenir un collier rare."
•	Quêtes "Avancé" (Tables 7-9) : 
o	Défis stratégiques : combats contre des boss, quêtes à étapes.
o	Exemple : "Vaincs le chien gardien du pont pour libérer le village."
•	Quêtes "Légendaire" (Table de 10) : 
o	Épreuves ultimes : quêtes longues, récompenses uniques.
o	Exemple : "Trouve les 3 fragments de la couronne du Roi Chaton."
________________________________________
5. Succès et Évolution
•	Badges : 
o	Chaque badge débloqué est visible sur la fiche du chaton (ex : "Maître de la table de 5").
o	Les badges peuvent donner des bonus passifs (ex : +1 au dé de critique pour le badge "Griffe Affûtée").
•	Évolution du jeu : 
o	Plus un joueur débloque de niveaux, plus il a accès à des zones secrètes du plateau, des ennemis puissants, et des récompenses rares.
o	Exemple : À partir du niveau 5, le joueur peut entrer dans la "Forêt Interdite".
________________________________________
6. Exemple de Session
1.	Joueur : "Je veux tenter le test pour la table de 4 !"
2.	Test : 4×3, 4×7, 4×5, 4×9, 4×2 → Réponses : 12, 28, 20, 36, 8.
3.	Résultat : 4/5 bonnes réponses → Test réussi !
4.	Déblocage : 
o	Quêtes "Aventurier" disponibles.
o	Badge "Esprit Vif" obtenu (+1 en négociation).
5.	Quête choisie : "Résous l’énigme du vieux chat" → Récompense : 60 pièces + griffe acérée.
________________________________________
Prochaines Étapes
1.	Créer les tests : 
o	Liste de multiplications aléatoires pour chaque table (je peux t’aider à en générer !).
2.	Design des quêtes : 
o	Inventer des quêtes adaptées à chaque niveau (ex : des énigmes basées sur les tables).
3.	Supports visuels : 
o	Fiches de badges, cartes de quêtes, ou un "passeport des tables" à cocher.
________________________________________
Question pour toi : Veux-tu qu’on commence par lister des exemples de quêtes pour chaque niveau, ou préfères-tu qu’on travaille d’abord sur les tests de table (avec des multiplications précises) ? 😊 (Ou as-tu d’autres idées pour rendre ce système encore plus immersif ?)


