# Prompt Gemini : direction artistique des mini-jeux

Joindre [planche-minijeux.jpg](planche-minijeux.jpg) (captures du 31 décembre 2026), puis coller le premier message. Le second se colle dans la même conversation, une fois un thème choisi.

## Message 1 : trouver le thème commun

```text
Tu es directeur artistique de jeux mobiles pour enfants. L'image jointe montre les 7 mini-jeux de mon jeu, 3 écrans par mini-jeu. Chaque écran a un repère (1A, 1B, 1C, 2A…) : utilise ces repères dans ta réponse. Les écrans RA, RB et RC, sur fond vert, viennent du jeu principal et servent de référence de style.

LE JEU
« Les Chatons Multiplicateurs » est un jeu d'aventure en français pour réviser les tables de multiplication, de 7 à 10 ans. Des chatons aventuriers voyagent de village en village et affrontent les souris voleuses du Roi des Souris. Style visé : RPG japonais des années 90, mignon et aventureux, contours noirs épais, formes rondes, couleurs vives. Les pelotes de laine, les croquettes, les pattes de chat et les pancartes en bois reviennent partout.

LES 7 MINI-JEUX
1. La Grande Dépixelisation : des souris alliées effacent une mosaïque pixel par pixel et découvrent un portrait. Hôte : Milo le tricoteur, dans son atelier.
2. La Cargaison de Pelotes : des paires de pelotes tombent dans la cale d'un bateau, on regroupe les couleurs. Hôte : Matelot Bigorneau, au port.
3. La Livraison de croquettes : course sur trois voies, on attrape le colis qui porte le bon résultat. Hôte : Pistache la coursière, dans les collines.
4. Le royaume des territoires : jeu de cartes contre un marchand, on pose des chats sur cinq lieux pour les contrôler.
5. La Forge de Brindille : chauffer, marteler, tremper, adoucir et polir une griffe d'aventurier. Hôte : Brindille la forgeronne.
6. La Taverne des Moustaches : gérer une taverne, cuisiner et servir les clients. Hôte : Tavernier Moustache.
7. Le Salon des Énigmes : énigmes de logique sans calcul. Hôte : Madame Page, à la bibliothèque.
Un 8e mini-jeu arrivera plus tard : le thème doit pouvoir l'accueillir.

LE PROBLÈME
Chaque mini-jeu a été fait séparément. Les jeux 1, 2, 3, 4 et 7 partagent l'interface du jeu principal, mais 5 et 6 ont leurs propres couleurs, boutons et titres. Des portraits détaillés côtoient des emojis et des dessins très simples.

CE QUE JE TE DEMANDE
1. Diagnostic : les 5 incohérences visuelles les plus gênantes, avec les repères des écrans concernés. Puis ce qui marche déjà et qu'il faut garder.
2. Trois propositions de thème commun, vraiment différentes. Pour chacune : un nom, l'idée en deux phrases, ce qui relie les mini-jeux, comment chaque mini-jeu garde sa personnalité, et le principal risque.
3. Ta recommandation parmi les trois, avec la raison.
4. Pour le thème recommandé, un kit commun :
   - palette avec codes hexadécimaux et rôle de chaque couleur, plus une couleur d'accent par mini-jeu ;
   - cadre, pancarte de titre, boutons, compteurs, bulle de l'hôte, écran de résultat ;
   - règles pour les icônes et illustrations : épaisseur du contour, ombres, niveau de détail ;
   - trois animations courtes à réutiliser partout.
5. Un tableau, une ligne par mini-jeu : ce qui change en premier, le décor, les emojis ou dessins à remplacer, l'effort (petit, moyen, grand).
6. Les 5 changements à faire d'abord, du plus rentable au moins rentable.

CONTRAINTES
- Garder les règles, la disposition générale et les personnages existants.
- Téléphone en portrait d'abord, 430 pixels de large. Boutons d'au moins 44 pixels.
- Les chiffres et les calculs restent l'élément le plus lisible de l'écran. Contraste d'au moins 4,5:1 pour les textes.
- Ne jamais donner une information par la couleur seule.
- Réalisable en HTML, CSS, SVG et canvas, sans moteur de jeu. Les illustrations sont des images fixes légères.
- Palette actuelle du jeu principal, à faire évoluer sans rupture : encre #4a2e1b, crème #fff4dc, papier #fffdf6, bois #e8b26a, bois foncé #9b5e28, vert #2d8118, bleu #2172c4, orange #f8a928, rouge #ec4a3e, ciel #9fdcf7.

Réponds en français, avec des indications assez précises pour qu'un développeur les applique. Si un détail est illisible sur l'image, dis-le au lieu de le deviner. Ne génère pas d'image pour l'instant : je choisis d'abord le thème.
```

## Message 2 : voir le résultat en image

Remplacer les deux passages entre crochets.

```text
Je choisis le thème [nom du thème]. Génère une maquette de l'écran [repère, par exemple 5B] avec ce thème et ton kit commun.

- Un seul écran de téléphone en portrait, vu de face, sans cadre de téléphone ni main.
- Même disposition et mêmes éléments que la capture d'origine, seul l'habillage change.
- Même style que les personnages de la planche : contours noirs épais, formes rondes, couleurs vives.
- Textes en français, identiques à ceux de la capture.

Sous l'image, liste ce que tu as changé et les illustrations à produire séparément, chacune avec un prompt prêt à l'emploi (fond blanc uni, aucun texte dans l'image).
```

Commencer par 5B (forge) et 6C (taverne), les plus éloignés du jeu principal, puis 1B pour vérifier que le thème tient aussi sur un écran déjà cohérent.
