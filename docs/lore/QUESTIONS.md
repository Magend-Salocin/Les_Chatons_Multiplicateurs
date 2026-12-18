# Points à trancher et écarts avec le jeu

Chaque réponse est reportée dans le fichier concerné, puis le point est retiré.

## Décisions du 18 décembre 2026

- [b_chronologie.md](b_chronologie.md), [b_scenario.md](b_scenario.md) et [b_ty.md](b_ty.md) sont la référence du lore. Ils l'emportent sur les fiches thématiques, sur les décisions antérieures et sur le jeu.
- Ordre des régions : Village et Arbre à Chat, Port, Épave du Grand Thon, Collines des Moulins, Forêt Interdite, Montagnes des Bâtisseurs, Grande Bibliothèque.
- L'Épave du Grand Thon devient un arc à part après le port, avec Octave pour boss. Pince-d'Or n'y est plus : il a sa propre cachette au port.
- Les règles de jeu suivent aussi les fichiers b_ : port ouvert par la table de 5, Rouille-Poil dans les Collines, donjons qui se réinitialisent chaque jour.
- Les incohérences internes à b_scenario sont tranchées dans les réponses ci-dessous. Pour l'arc 1, la « Bible narrative » (chapitres 1 à 7) l'emporte sur le plan général.

Questions de la version précédente réglées par ces fichiers :

| Question | Réponse |
|---|---|
| Q3, autres légendes | Gardées : Maîtresse Pattes-de-Bois, Papyrus, le grand moulin |
| Q4, souris de l'arbre | Oui : le Roi envoie de nouvelles équipes chaque nuit. L'idée de souris venues pour la chaleur est abandonnée |
| Q8, réseau des Pelotes | Non : les Pelotes sont confiées à certains lieux importants |
| Q10, tables | Deux tables par arc à partir du port : 5-6, 6-7, 7-8, 8-9, 9-10, puis révision |
| Q13, fin du port | Le phare rallumé montre au loin la Forêt Interdite (voir Q16) et rapporte une partie du Livre. Pas d'inscription ni de fête maritime |

Décisions antérieures remplacées :

| Avant | Maintenant |
|---|---|
| Pince-d'Or a volé lui-même la Pelote du phare | Le Roi a volé toutes les Pelotes ; Pince-d'Or a récupéré celle du phare dans le désordre qui a suivi |
| La perle sert à une lanterne temporaire | La perle sert à une soupe spéciale pour les marins |
| Forêt Interdite avant les Collines | Collines avant la Forêt |
| L'Épave reste le donjon du port | L'Épave est un arc à part |
| Le passé du Roi est révélé tard | Il le raconte lui-même lors du premier combat |
| Port ouvert après le premier Arbre à Chat terminé (0.7.0) | Port ouvert par la table de 5 |
| Rouille-Poil au village dès l'arc 1 (0.8.0) | Rouille-Poil vit dans les Collines ; Milo tient l'Atelier des Mosaïques |

## Réponses du 18 décembre 2026 (après-midi)

| Question | Réponse |
|---|---|
| Q11, noms | La vieille chatte s'appelle Mamie Mitaine, le chaton marin Matelot Bigorneau, le vieux mousse de l'Épave Père Hublot |
| Q14, Atelier des Mosaïques | Milo tient l'atelier au village. Rouille-Poil n'apparaît que dans les Collines |
| Q15, nouveaux habitants | Biscotte et Docteur Ronron au village dès l'arc 1 (« Les recettes oubliées » à l'ouverture du port). Papi Rabot vit au village, apparaît à l'ouverture des Collines avec « Le vieux plan », puis accompagne le héros aux Montagnes. Madame Page ouvre une petite bibliothèque au village après l'arc 2, y garde les pages retrouvées, puis part à la Grande Bibliothèque pour l'arc 7 |
| Q16, rejouer les donjons | Un passage réussi par jour : un donjon terminé reste fermé jusqu'au lendemain. Après un K.-O., on peut réessayer le même jour |
| Q16, deux « Appel de la mer » | La conversation du chaton marin qui ouvre le port garde ce titre. Le chapitre de transition vers l'Épave devient « Le navire disparu » |
| Q16, phare rallumé | Un indice lointain : la lumière du phare éclaire au loin la lisière de la Forêt Interdite. On la voit, on n'y va qu'à l'arc 5 |
| Q16, Roi vaincu | Le héros récupère une partie des Pelotes ; les autres ont été emportées ailleurs |
| Q16, première quête | Au début, seul le Couloir des Pelotes est ouvert. « La pelote porte-bonheur » ouvre le reste de l'Arbre à Chat |
| Q17, « moussaillon » | Réservé à Barbe-Grise. Papi Rabot dit « Une bonne maison, ça commence par de bonnes mesures ! ». « Les provisions du moussaillon » est donnée par Barbe-Grise |
| Badges des tables | Accordés pour une chatonne (« Apprentie Chatte », « Maîtresse des Tables »), avec conversion des sauvegardes, en même temps que J2.4 |

Plus aucune question ouverte.

## À reporter dans le jeu

Écarts entre le lore de référence et [src/data.js](../../src/data.js), regroupés par chantier.

Textes : faits en version 0.12.0. Choix chaton ou chatonne et textes accordés : faits en version 0.13.0.

Arc 1 :

- Ajouter le chapitre 2 « Les premières cachettes » (table de 2) et le chapitre 5 « Les mécanismes oubliés » (table de 4, Brindille, badge « Petit mécanicien »).
- Le Roi raconte son passé pendant le combat ; dialogue de défaite.
- Trésor Royal : pages du Livre des Multiplications, dialogue de Miaouline.
- Conversations et quêtes absentes : « Secrets de la forge », « Les paniers de poissons », « Le tableau effacé ».
- Badges « Petit champion », « Petit mécanicien », « Sauveur du village », « Gardien de l'Arbre à Chat », et badges des tables accordés avec conversion des sauvegardes.
- Le Roi vaincu laisse reprendre une partie des Pelotes.
- Biscotte et Docteur Ronron au village, avec leurs conversations et quêtes.

Règles de jeu : faites en version 0.15.0.

- Port ouvert par la table de 5, conversation « L'appel de la mer » de Matelot Bigorneau.
- Un passage réussi par jour et par donjon, nouvel essai possible après un K.-O. ; « Gardien de l'Arbre à Chat » sur trois journées différentes ; message de retour après un K.-O.
- Au début, seul le Couloir des Pelotes est ouvert ; « La pelote porte-bonheur » ouvre le reste de l'Arbre à Chat.
- Milo tient l'Atelier des Mosaïques ; Rouille-Poil quitte le village.
- Noms : Mamie Mitaine, Matelot Bigorneau.

Arc 2 et Épave :

- Port : Grotte aux Perles, cabine du Crabe pinceur, nid de la Mouette et cachette de Pince-d'Or deviennent des zones du port, hors de l'Épave.
- Chapitre de transition « Le navire disparu » vers l'Épave ; le phare rallumé montre au loin la Forêt Interdite.
- Madame Page ouvre sa bibliothèque au village après l'arc 2.
- L'Épave devient l'arc 3 : trois chapitres, tables 6 et 7, Octave pour boss, Père Hublot.

Nouveaux systèmes :

- Carnet du héros (cinq sections, rempli automatiquement).
- Récompenses narratives des tables.
