# Points à trancher et écarts avec le jeu

Chaque réponse est reportée dans le fichier concerné, puis le point est retiré.

## Décisions du 18 décembre 2026

- [b_chronologie.md](b_chronologie.md), [b_scenario.md](b_scenario.md) et [b_ty.md](b_ty.md) sont la référence du lore. Ils l'emportent sur les fiches thématiques, sur les décisions antérieures et sur le jeu.
- Ordre des régions : Village et Arbre à Chat, Port, Épave du Grand Thon, Collines des Moulins, Forêt Interdite, Montagnes des Bâtisseurs, Grande Bibliothèque.
- L'Épave du Grand Thon devient un arc à part après le port, avec Octave pour boss. Pince-d'Or n'y est plus : il a sa propre cachette au port.
- Les règles de jeu suivent aussi les fichiers b_ : port ouvert par la table de 5, Rouille-Poil dans les Collines, donjons qui se réinitialisent chaque jour.

Questions de la version précédente réglées par ces fichiers :

| Question | Réponse |
|---|---|
| Q3, autres légendes | Gardées : Maîtresse Pattes-de-Bois, Papyrus, le grand moulin |
| Q4, souris de l'arbre | Oui : le Roi envoie de nouvelles équipes chaque nuit. L'idée de souris venues pour la chaleur est abandonnée |
| Q8, réseau des Pelotes | Non : les Pelotes sont confiées à certains lieux importants |
| Q10, tables | Deux tables par arc à partir du port : 5-6, 6-7, 7-8, 8-9, 9-10, puis révision |
| Q13, fin du port | Le phare rallumé révèle la route vers la Forêt Interdite et une partie du Livre. Pas d'inscription ni de fête maritime |

Décisions antérieures remplacées :

| Avant | Maintenant |
|---|---|
| Pince-d'Or a volé lui-même la Pelote du phare | Le Roi a volé toutes les Pelotes ; Pince-d'Or a récupéré celle du phare dans le désordre qui a suivi |
| La perle sert à une lanterne temporaire | La perle sert à une soupe spéciale pour les marins |
| Forêt Interdite avant les Collines | Collines avant la Forêt |
| L'Épave reste le donjon du port | L'Épave est un arc à part |
| Le passé du Roi est révélé tard | Il le raconte lui-même lors du premier combat |
| Port ouvert après le premier Arbre à Chat terminé (0.7.0) | Port ouvert par la table de 5 |
| Rouille-Poil au village dès l'arc 1 (0.8.0) | Rouille-Poil vit dans les Collines |

## Encore ouvert

**Q11. Noms** de la vieille chatte, du chaton marin et du vieux mousse de l'Épave : à choisir ou à laisser sans nom.

**Q14. Atelier des Mosaïques.** Rouille-Poil tient l'atelier au village dans le jeu, mais vit dans les Collines selon les fichiers b_. Qui tient l'atelier en attendant les Collines ? Ou l'atelier est-il déplacé dans les Collines ?

**Q15. Arrivée des nouveaux habitants.** b_ty les annonce au village « progressivement ». b_scenario n'en met aucun dans l'arc 1, place la conversation de Docteur Ronron à « l'accès à la nouvelle région », Papi Rabot dans les Montagnes et Madame Page à la Grande Bibliothèque. Quand arrivent Biscotte, Ronron, Papi Rabot et Madame Page, et où ?

**Q16. Incohérences internes à b_scenario.** La « Bible narrative » de l'arc 1 (chapitres 1 à 7) est plus détaillée que le plan général (chapitres 0 à 5) : elle sert de référence pour l'arc 1, sauf avis contraire. Points qui restent ambigus :

- « L'appel de la mer » est à la fois la conversation qui ouvre le port (chaton marin, table de 5) et le chapitre de transition vers l'Épave (chapitre 10). Faut-il renommer l'un des deux ?
- Le phare rallumé révèle la route vers la Forêt Interdite, mais les deux arcs suivants sont l'Épave et les Collines.
- Au chapitre 6 de l'arc 1, le Roi « abandonne une Pelote » dans le plan général et laisse « reprendre une partie des Pelotes » dans la bible.
- « Gardien de l'Arbre à Chat » : terminer le donjon lors de trois journées différentes. Le donjon peut-il encore être refait plusieurs fois dans la même journée ?
- Chapitre 1 : la quête récompense par l'« accès à l'Arbre à Chat » alors qu'elle se déroule dedans.

**Q17. « Moussaillon ».** Décision du 16 décembre : mot réservé à Barbe-Grise. b_ty le met dans la phrase de Papi Rabot et dans la quête « Les provisions du moussaillon ». On garde la règle ?

## À reporter dans le jeu

Écarts entre le lore de référence et [src/data.js](../../src/data.js), regroupés par chantier.

Textes seuls :

- « Pourquoi les pelotes brillent » : Milo dit qu'elles brillent quand un chaton devient courageux. Remplacer par le texte de b_scenario (énergie, réfléchir, mesurer, compter).
- « Le phare éteint » : Barbe-Grise dit que Pince-d'Or a volé la Pelote. Il l'a récupérée après le grand vol. La perle sert à une soupe spéciale.
- « La rumeur du marché » : dite par la vieille chatte à la taverne, sur le héros qui fait reculer les souris, et non par le chaton marin et Brindille sur les badges.
- « Au-delà de l'Arbre à Chat » : dite par la vieille chatte, avec les lumières et les constructions sous les racines.
- « Le chapeau perdu » : chapeau chapardé par une souris.
- Bernique dit « moussaillon » dans l'accueil du Comptoir du Port (selon Q17).
- Héros : dialogues au masculin alors que le joueur choisira chaton ou chatonne.

Arc 1 :

- Ajouter le chapitre 2 « Les premières cachettes » (table de 2) et le chapitre 5 « Les mécanismes oubliés » (table de 4, Brindille, badge « Petit mécanicien »).
- Le Roi raconte son passé pendant le combat ; dialogue de défaite.
- Trésor Royal : pages du Livre des Multiplications, dialogue de Miaouline.
- Conversations et quêtes absentes : « Secrets de la forge », « Les paniers de poissons », « Le tableau effacé ».
- Badges « Petit champion », « Petit mécanicien », « Sauveur du village », « Gardien de l'Arbre à Chat ».

Règles de jeu :

- Port ouvert par la table de 5, conversation « L'appel de la mer » du chaton marin.
- Donjon réinitialisé chaque jour ; « Gardien de l'Arbre à Chat » sur trois journées différentes ; message de retour après un K.-O.
- Rouille-Poil et l'Atelier des Mosaïques (selon Q14).

Arc 2 et Épave :

- Port : Grotte aux Perles, cabine du Crabe pinceur, nid de la Mouette et cachette de Pince-d'Or deviennent des zones du port, hors de l'Épave.
- Chapitre de transition « L'appel de la mer » vers l'Épave.
- L'Épave devient l'arc 3 : trois chapitres, tables 6 et 7, Octave pour boss, vieux mousse.

Nouveaux systèmes :

- Carnet du héros (cinq sections, rempli automatiquement).
- Récompenses narratives des tables.
