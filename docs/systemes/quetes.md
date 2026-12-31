Système de Quête : Les Aventures des Chatons Multiplicateurs

Mécanique de Quêtes
Un système de progression où les chatons accomplissent des missions en maîtrisant les tables de multiplication, débloquant des récompenses et des zones secrètes !
________________________________________
> **État du prototype HTML :** les règles de cet encadré sont celles du jeu. Le reste du document contient des pistes de conception, pas des fonctions implémentées. Les montants sont provisoires.

### Quêtes de la taverne

La taverne a deux onglets : « Quêtes » (le tableau) et « Écouter » (les conversations, voir le [lore](../lore/README.md)). Chaque village a sa taverne : on y entend ses propres conversations et on y trouve les quêtes qu'elles révèlent. Les quêtes du jour s'affichent dans toutes les tavernes.

**Conversations.** Elles se jouent sur scène, une réplique à la fois : la bulle est au-dessus de deux personnages, et celui qui parle est mis en avant. Les deux personnages se font face : ceux de `leftFacingPortraits` (`src/data.js`) sont dessinés tournés vers la gauche, tous les autres vers la droite, et l'image est retournée quand il le faut. Un nouveau portrait tourné vers la gauche doit être ajouté à cette liste. Trois petits points annoncent que l'autre va répondre. Sous la scène, un fil montre un visage par réplique, et le bouton indique qui prend la parole, puis mène à la quête à la fin. On avance en touchant la scène ou ce bouton, et on peut revenir en arrière. Un nouveau venu prend la place de celui qui ne vient pas de parler. Si un seul habitant parle, le chaton l'écoute en face. La conversation compte comme écoutée, et sa quête est annoncée par une notification, à la dernière réplique ; quittée avant, elle reste nouvelle.

**Quêtes d'histoire.** Une chaîne de chapitres par village. Chaque chapitre apparaît au tableau après avoir écouté la conversation qui l'introduit. Réclamer sa récompense débloque la conversation du chapitre suivant. Une quête d'histoire ne se fait qu'une fois. Si son objectif est déjà atteint au moment de l'accepter, elle est tout de suite prête à être réclamée.

| Chapitre | Quête | Objectif | Récompense |
|---|---|---|---:|
| 1 | La pelote porte-bonheur | Trouver la pelote du Couloir des Pelotes (ouvre le reste de l'arbre) | 20 pièces |
| 2 | Les premières cachettes | Gagner la table de 2 | 25 pièces |
| 3 | Les croquettes du jardin | Battre la Pie chapardeuse | 25 pièces |
| 4 | Petit champion des tables | Gagner la table de 3 | 30 pièces et badge |
| 5 | Les rouages oubliés | Gagner la table de 4 | 40 pièces et badge |
| 6 | Sauveur du village | Battre le Roi des Souris | 50 pièces et badge |
| 7 | Gardien de l'Arbre à Chat | Terminer l'Arbre à Chat trois fois | 60 pièces et badge |

Une quête qui demande une table est prête dès que la table est gagnée, même avant d'accepter la quête. Après le Roi, la conversation « Les pages du Trésor Royal » de Miaouline présente le Livre des Multiplications.

Histoire du Port des Moustaches (taverne du Phare, ouverte avec la table de 5) :

| Chapitre | Quête | Objectif | Récompense |
|---|---|---|---:|
| 1 | Une perle pour Bernique | Trouver la perle de la Grotte aux Perles | 25 pièces |
| 2 | Le crabe de la cabine | Battre le Crabe pinceur | 30 pièces |
| 3 | La mouette rieuse | Battre la Mouette rieuse | 30 pièces |
| 4 | Le phare rallumé | Battre le Capitaine Pince-d'Or | 70 pièces |

Histoire des Collines des Moulins (Taverne du Moulin, ouverte quand l'Épave du Grand Thon est terminée) :

| Chapitre | Quête | Objectif | Récompense |
|---|---|---|---:|
| 1 | Les ailes du moulin | Trouver la roue dentée de la Remise des Ailes (ouvre le reste du moulin) | 35 pièces |
| 2 | Les souris bricoleuses | Battre le Mulot Tournevis | 40 pièces |
| 3 | Les pièces disparues | Gagner la table de 8 (ouvre les grandes meules) | 45 pièces |
| 4 | Le Moulin des Engrenages | Battre le Grand Grincheux | 90 pièces et badge |

**Quêtes secondaires.** Révélées par une conversation de lore, sans ordre imposé. Elles se font une seule fois. Leur objectif ne compte qu'à partir du moment où la quête est acceptée.

| Quête | Révélée par | Objectif | Récompense |
|---|---|---|---:|
| Le chapeau du tavernier | Le chapeau perdu (après un donjon terminé) | Passer par le Sentier Moussu | 30 pièces |
| Des pelotes pour Milo | Pourquoi les pelotes brillent (niveau 2) | Trouver la pelote du Couloir lors de trois explorations | 40 pièces |
| La bouteille à la mer | Le message du mousse (port, chapitre 2) | Passer par le Coffre du Capitaine | 35 pièces |
| Le rouage perdu | Le rouage perdu (Collines, chapitre 2) | Passer par la Cachette de Rouille-Poil | 35 pièces |

**Missions de calcul.** Des quêtes secondaires où un habitant présente sa mission dans une conversation de la taverne. Une fois la quête acceptée, sa fiche affiche « Aider (habitant) ». L'habitant pose trois multiplications tirées de son métier, une à la fois. Une mauvaise réponse n'est pas punie : un encouragement s'affiche et la même question revient. Après la dernière bonne réponse, la quête est prête et la récompense se réclame au tableau.

| Mission | Habitant | Conversation ouverte par | Tables | Récompense |
|---|---|---|---|---:|
| Les paniers de poissons | Mina | « Les croquettes du jardin » réclamée | 2 | 20 pièces |
| Le tableau effacé | Miaouline | « Petit champion des tables » réclamée | 2 et 3 | 20 pièces |
| Les fournées de Biscotte | Biscotte | Table de 3 gagnée | 2 et 3 | 25 pièces |
| La potion de trop | Docteur Ronron | Table de 4 gagnée | 2 à 4 | 30 pièces |
| Le plan mystérieux | Papi Rabot (au village) | Épave du Grand Thon terminée | 7 et 8 | 35 pièces |
| Les sacs de farine | Gustave (Collines) | « Les ailes du moulin » réclamée | 7 | 30 pièces |

Les questions sont dans `errand.questions` de chaque quête (`left`, `right` et la phrase de l'habitant). Le déclencheur est `errand-` suivi de l'id de la quête.

**Mes quêtes.** L'onglet « Quêtes » et la tuile « Mes quêtes » du chaton montrent la même page : les quêtes en cours, puis les quêtes terminées, rangées par village avec leur nombre. Un village pas encore atteint n'y apparaît pas. Les quêtes du jour n'y sont pas gardées.

**Carnet du héros.** Une tuile de la page du chaton. Cinq parties repliables : les histoires (un récit par chapitre réclamé), les tables (une page et un conseil de Miaouline par table gagnée), les découvertes (lieux), les personnages (habitants dont on a écouté une conversation, et les boss vaincus) et les Pelotes. Le carnet n'est pas sauvegardé à part : il se calcule à partir de la progression, donc les parties déjà commencées le voient rempli. Les entrées sont dans `notebook` de [src/data.js](../../src/data.js), chacune avec une condition `when` : `{ quest }`, `{ table }`, `{ dungeon }` ou `{ met }`.

**Quêtes du jour.** Chaque jour, trois quêtes sont tirées au hasard parmi la liste ci-dessous. Le tirage dépend du profil et de la date : il ne change pas si on recharge le jeu. Le lendemain, les quêtes du jour non terminées disparaissent ; celles déjà terminées restent à réclamer.

| Quête | Objectif | Récompense |
|---|---|---:|
| Chasse aux souris | Battre une souris voleuse | 15 pièces |
| La pie du jardin | Battre la Pie chapardeuse | 15 pièces |
| Calcul du jour | Réussir le défi de la Salle des Griffoirs | 15 pièces |
| Pelote du jour | Trouver la pelote du Couloir des Pelotes | 15 pièces |
| Bonne affaire | Négocier un objet en réussissant le calcul du marchand | 15 pièces |
| Leçon du jour | Réussir une épreuve de table, même en révision | 15 pièces |
| Exploration du jour | Terminer un donjon | 20 pièces |
| Petit chasseur | Gagner trois combats | 20 pièces |
| Sans faute | Réussir une épreuve de table avec 5/5 | 20 pièces |
| Pinces en vue (port) | Battre un crabe pinceur | 15 pièces |
| Perle du jour (port) | Trouver la perle de la Grotte aux Perles | 15 pièces |
| Tournevis en vue (Collines) | Battre un Mulot Tournevis | 15 pièces |
| Roue du jour (Collines) | Trouver la roue dentée de la Remise des Ailes | 15 pièces |

Les quêtes marquées « port » ne sont tirées qu'une fois le Port des Moustaches débloqué.

**Épreuves de table.** Les tables se gagnent dans l'ordre, de 2 à 10 : au Trésor Royal, seule la table suivante est proposée. En classe, on peut réviser toutes les tables de 1 à 10, mais une épreuve réussie ne fait gagner une table que si c'est la suivante. Il faut 4 bonnes réponses sur 5. Une table gagnée rapporte 20 XP, des pièces (20 pour les tables 2 et 3, 50 de 4 à 6, 80 pour 7 et 8, 100 pour 9 et 10) et, pour certaines, un badge.

| Table | Badge | Effet |
|---|---|---|
| 2 | Apprenti Chat (Apprentie Chatte) | +5 PV maximum |
| 3 | Griffe Affûtée | +1 au dé de critique |
| 4 | Esprit Vif | Relancer un dé d'attaque une fois par exploration du donjon |
| 10 | Maître des Tables (Maîtresse des Tables) | -10 % sur le prix affiché en boutique, arrondi à l'entier inférieur (avant la remise ou le supplément de négociation) |

Les autres tables donnent le badge « Table de n maîtrisée », sans effet.

**Badges d'histoire.** Sans effet de jeu, gagnés en réclamant certaines quêtes d'histoire.

| Quête | Badge |
|---|---|
| Petit champion des tables | Petit champion (Petite championne) |
| Les rouages oubliés | Petit mécanicien (Petite mécanicienne) |
| Sauveur du village | Sauveur du village (Sauveuse du village) |
| Gardien de l'Arbre à Chat | Gardien de l'Arbre à Chat (Gardienne de l'Arbre à Chat) |

Les badges sont enregistrés par identifiant (`table-2`, `champion`…) et affichés accordés au chaton ou à la chatonne. Les noms enregistrés par les sauvegardes d'avant la version 0.16.0 sont convertis au chargement.

La progression est propre à chaque profil de chaton et conservée dans sa sauvegarde.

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

