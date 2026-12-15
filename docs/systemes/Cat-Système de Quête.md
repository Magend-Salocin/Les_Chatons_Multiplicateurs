Système de Quête : Les Aventures des Chatons Multiplicateurs

Mécanique de Quêtes
Un système de progression où les chatons accomplissent des missions en maîtrisant les tables de multiplication, débloquant des récompenses et des zones secrètes !
________________________________________
> **État du prototype HTML :** un premier tableau de quêtes suivies est disponible au village. Le chaton peut accepter les missions ci-dessous, suivre leur progression et réclamer une récompense en pièces. Les montants sont provisoires. Les niveaux de difficulté, badges de quête, objets bonus, zones secrètes et autres exemples de ce document restent des pistes de conception, pas des fonctions implémentées. Le badge « Maître des Tables » existe séparément : il réduit de 10 % le prix affiché en boutique (arrondi à l'entier inférieur), et non le supplément de marchandage.

### Quêtes actuellement jouables

| Quête | Objectif suivi | Récompense provisoire |
|---|---|---:|
| La pelote porte-bonheur | Découvrir le Couloir des Pelotes | 25 pièces |
| Petit champion des tables | Réussir une épreuve de table | 30 pièces |
| Sauveur du village | Vaincre le Roi des Souris | 50 pièces |

La progression est propre à chaque profil de chaton et conservée dans sa sauvegarde. Un objectif atteint reste à réclamer au tableau du village ; les mêmes quêtes ne peuvent pas être réclamées deux fois. Si l'objectif a déjà été atteint avant l'acceptation, la quête est immédiatement prête à être réclamée.

1. Introduction
Les quêtes permettent aux joueurs de gagner des récompenses, de débloquer des zones et de faire évoluer leur chaton en maîtrisant les tables de multiplication. Chaque quête est associée à un niveau de difficulté, lié à la maîtrise d’une table spécifique (de 2 à 10).
________________________________________
2. Structure des Quêtes
A. Niveaux de Quêtes
Les quêtes sont classées en 4 niveaux de difficulté :
Niveau	Tables à maîtriser	Type de quête	Récompense typique
Débutant	Tables de 2 et 3	Quêtes simples	20-30 pièces + badge
Intermédiaire	Tables de 4, 5 et 6	Quêtes d’exploration	40-60 pièces + objet basique
Avancé	Tables de 7 et 8	Quêtes tactiques	70-90 pièces + objet rare
Légendaire	Tables de 9 et 10	Quêtes épiques	100+ pièces + équipement unique
________________________________________
B. Test d’Accès aux Quêtes
Pour débloquer un niveau de quête, le joueur doit réussir un test de table :
1.	Le joueur pioche 5 multiplications aléatoires de la table concernée.
2.	Il doit répondre correctement à au moins 4/5 pour débloquer le niveau.
3.	Exemple :
o	Test pour la table de 5 : 5×3, 5×7, 5×2, 5×9, 5×4 → 4/5 bonnes réponses → Niveau "Intermédiaire" débloqué.
________________________________________
3. Types de Quêtes
A. Quêtes par Niveau
Niveau	Exemple de Quête	Récompense
Débutant	"Trouve 3 pelotes de laine dans la forêt."	20 pièces + badge "Apprenti Chat"
Intermédiaire	"Bat 2 souris voleurs près du puits."	40 pièces + collier basique
Avancé	"Résous l’énigme du vieux chat sage."	70 pièces + griffe acérée
Légendaire	"Vaincs le boss final : le Roi des Souris."	150 pièces + couronne légendaire
________________________________________
B. Quêtes Spéciales
•	Quêtes avec allié : Un PNJ temporaire accompagne le chaton pour une mission scénarisée (ex : "Aide le castor à réparer le pont").
•	Quêtes à étapes : Plusieurs objectifs à accomplir (ex : "Trouve la clé, ouvre le coffre, et rapporte le trésor").
•	Quêtes aléatoires : Piochez une carte "Quête Surprise" (ex : "Un chaton perdu a besoin d’aide !").
________________________________________
4. Récompenses et Badges
A. Badges
Chaque niveau de quête débloqué donne un badge au joueur, visible sur sa fiche de chaton. Les badges peuvent offrir des bonus passifs :
Badge	Bonus
Apprenti Chat	+5 PV
Griffe Affûtée	+1 au dé de critique
Esprit Vif	Relance un dé d’attaque une fois par exploration du donjon
Maître des Tables	-10% sur le prix affiché en boutique
________________________________________
B. Récompenses Matérielles
•	Pièces d’or : Pour acheter des objets en boutique.
•	Objets : Potions, colliers, griffes, etc.
•	Accès à des zones secrètes : Ex : "Forêt Interdite", "Donjon des Souris".
________________________________________
5. Exemple Complet de Progression
Scénario : Un joueur débute et veut accéder aux quêtes "Intermédiaire".
1.	Test de la table de 4 :
o	Multiplications : 4×3, 4×7, 4×5, 4×9, 4×2.
o	Réponses : 12, 28, 20, 36, 8 → 4/5 bonnes réponses → Test réussi !
2.	Quête débloquée : "Bat 2 souris voleurs près du puits."
o	Le joueur accomplit la quête et gagne 40 pièces + un collier basique.
3.	Badge obtenu : "Griffe Affûtée" → +1 au dé de critique.
4.	Nouveau test : Le joueur tente la table de 7 pour accéder aux quêtes "Avancé".
________________________________________
6. Intégration au Gameplay
•	Gagner des quêtes :
o	En explorant le plateau (cases "Quête").
o	En battant des ennemis (certains donnent des quêtes).
o	En visitant des PNJ (ex : le "Vieux Chat Sage").
•	Stratégie :
o	Faut-il accomplir une quête facile maintenant ou économiser ses forces pour une quête plus rentable ?
o	Le joueur peut abandonner une quête en cours.
________________________________________
7. Conseils pour Équilibrer les Quêtes
•	Adaptez la difficulté : Utilisez des tables simples (2-5) pour les débutants, et des tables complexes (6-10) pour les experts.
•	Variez les objectifs : Mélangez quêtes de combat, d’exploration et d’énigmes.
•	Ajoutez des alliés : Certaines quêtes font intervenir un PNJ qui aide le chaton dans un passage difficile.
________________________________________
8. Exemple de Fiche de Quête
**Quête : "Le Trésor du Vieux Chat"**
- **Niveau** : Avancé (Table de 7)
- **Objectif** : Résous l’énigme du vieux chat pour obtenir la clé du coffre.
- **Récompense** : 80 pièces + une griffe acérée.
- **Indice** : "Je suis un multiple de 7, entre 30 et 50. Qui suis-je ?" (Réponse : 35 ou 42).
________________________________________
9. Exemple de Fiche de Progression
**Fiche de Whiskers**
- **Badges** : Apprenti Chat, Griffe Affûtée
- **Quêtes accomplies** : 3 (Débutant : 2, Intermédiaire : 1)
- **Quête en cours** : "Vaincs le chien gardien du pont."
- **Zones débloquées** : Forêt, Village, Rivière

