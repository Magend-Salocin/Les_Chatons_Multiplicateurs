# Prompts pour les images du jeu

Ce document liste les images à produire pour remplacer les visuels provisoires (voir la [feuille de route](../ROADMAP.md)) : décors en CSS, emojis et découpes de l'atlas. Chaque prompt est prêt à coller dans un générateur d'images (les planches actuelles ont été faites avec ChatGPT Image).

## Mode d'emploi

1. Coller le **bloc de style commun** en tête de chaque prompt, ou une seule fois en début de conversation.
2. Générer, puis comparer avec les planches existantes de [atlas-metiers](../../assets/visuel/game/atlas-metiers/) pour garder le même trait.
3. Pour un fond transparent, générer sur fond blanc uni puis détourer avec `python tools/detour_cutouts.py dossier/source dossier/cible`.
4. Enregistrer le PNG sous le nom et le chemin indiqués (il sert de source).
5. Pour les décors, lancer `python tools/optimize_scenes.py` : il produit à côté un `.webp` en 1024 × 640 (environ 100 Ko au lieu de 2 Mo), seul fichier chargé par le jeu. Ajouter ensuite l'emplacement dans `SCENE_IMAGES` de [src/views/village.js](../../src/views/village.js).
6. Pour les autres images, brancher le fichier sur l'emplacement `data-art-slot` correspondant.

Les personnages et lieux viennent du [lore](../lore/README.md), qui reste à valider : si un nom ou un caractère change, adapter le prompt avant de générer.

## Bloc de style commun

```text
Style : illustration de jeu vidéo pour enfants de 7 à 10 ans, inspirée des RPG japonais rétro des années 90.
Mignon et aventureux. Contours noirs épais façon « ligne claire », formes arrondies, ombres douces.
Palette vive et saturée : bleu ciel, vert émeraude, rouge rubis, jaune doré. Contraste élevé.
Les chatons sont en proportions chibi : grosse tête ronde, grands yeux expressifs, grandes oreilles pointues, corps trapu, pattes courtes et dodues, queue en panache.
Les ennemis sont « mignons mais menaçants » : jamais effrayants pour un enfant.
Aucun texte, aucune lettre, aucun chiffre, aucune signature, aucun filigrane dans l'image.
```

## Récapitulatif

| # | Image | Fichier | Format | Fond | Branchement | État |
|---|---|---|---|---|---|---|
| 1 | Place du Village des Chatons | `assets/visuel/game/village/village-square.webp` | 1024 × 640 | Opaque | `village-square` | Intégrée |
| 2 | Place du Port des Moustaches | `assets/visuel/game/village/port-square.webp` | 1024 × 640 | Opaque | `port-square` | Intégrée |
| 3 | Marché | `assets/visuel/game/village/village-market.webp` | 1024 × 640 | Opaque | `village-market` | Intégrée |
| 4 | Taverne des Pelotes | `assets/visuel/game/village/village-tavern.webp` | 1024 × 640 | Opaque | `village-tavern` | Intégrée |
| 5 | Taverne du Phare | `assets/visuel/game/village/port-tavern.webp` | 1024 × 640 | Opaque | `port-tavern` | Intégrée |
| 6 | Salle de classe | `assets/visuel/game/village/village-classroom.webp` | 1024 × 640 | Opaque | `village-classroom` | Intégrée |
| 7 | Intérieurs des 4 boutiques | `assets/visuel/game/village/shop-{id}.webp` | 1024 × 640 | Opaque | `village-shop-{id}` | Intégrée |
| 7 bis | Marché du Port | `assets/visuel/game/village/port-market.webp` | 1024 × 640 | Opaque | `port-market` | Intégrée |
| 8 | Vignettes des lieux | `assets/visuel/game/village/place-{kind}.webp` | 512 × 512, WebP 192 | Transparent | `PLACE_IMAGES` | En cours ([file](file-images.md)) |
| 9 | Marchands et PNJ | `assets/visuel/game/pnj/{id}.webp` | 1024 × 1024 | Transparent | `merchant-{id}`, portraits | Intégrée |
| 10 | Ennemis | `assets/visuel/game/ennemis/{id}.webp` | 1024 × 1024 | Transparent | Écran de combat | Intégrée |
| 11 | Salle de l'Épave | `assets/visuel/game/donjon/salle-epave.webp` | 512 × 512 | Opaque | `ROOM_IMAGES` | Intégrée |
| 12 | Atlas d'objets du Jardin | `assets/visuel/game/donjon/jardin-items-atlas.webp` | 768 × 768 | Transparent | `SPRITE_KINDS` | Intégrée |
| 13 | Atlas d'objets de la Crique | `assets/visuel/game/donjon/crique-items-atlas.webp` | 768 × 768 | Transparent | `SPRITE_KINDS` | En cours ([file](file-images.md)) |
| 14 | Objets de boutique | `assets/visuel/game/objets/items-atlas.webp` | 1024 × 512 | Transparent | Cartes de la boutique et du sac | À faire |
| 15 | Trophées et objets de quête | `assets/visuel/game/objets/trophees-atlas.webp` | 768 × 512 | Transparent | Journal, quêtes | À faire |

L'image 13 demande d'étendre [src/views/dungeon.js](../../src/views/dungeon.js) : `SPRITE_KINDS` ne sert qu'à l'Arbre à Chat, Jardin des Croquettes compris.

## 1. Décors du village

Les décors servent d'arrière-plan aux scènes. Le bas de l'image est recouvert par la bulle de dialogue et les cartes de lieux : garder le centre et le tiers haut lisibles, et le tiers bas simple (sol, pavés).

Fonctionnement dans le jeu : `renderScene` cherche l'emplacement dans `SCENE_IMAGES` ([src/views/village.js](../../src/views/village.js)). S'il y trouve une image, la scène reçoit la classe `scene--illustrated` et l'image en fond (cadrée en haut, `cover`) ; les formes CSS animées sont masquées. Sinon, le décor CSS reste affiché. Les emplacements du Village des Chatons commencent par `village-`, ceux des autres villages par leur identifiant (`port-square`, `port-tavern`, `port-market`).

Les générations actuelles sortent en 1586 × 992 : le script recadre au centre en 1024 × 640, la perte est négligeable.

### 1.1 Place du Village des Chatons (fait)

```text
Décor de jeu vu de face, légère plongée, format paysage 16:10.
La place centrale du Village des Chatons, par une matinée ensoleillée.
Maisons en forme de paniers en osier, toits en tuiles rondes rouges et bleues, une fontaine en forme de poisson au centre qui crache de l'eau.
Au fond, collines en forme de nuages et arbres en forme de champignons. À droite, au loin, un grand arbre à chat géant dépasse des toits (c'est le donjon).
Fanions colorés entre les maisons, pavés arrondis, quelques pelotes de laine décoratives.
Aucun personnage. Tiers bas de l'image dégagé et peu détaillé.
```

### 1.2 Place du Port des Moustaches (fait)

```text
Décor de jeu vu de face, légère plongée, format paysage 16:10.
Le Port des Moustaches, petit village de pêcheurs chatons, en fin d'après-midi.
Quai en bois, maisons de pêcheurs aux volets bleus, filets et casiers à homards, barques arrondies amarrées.
Au fond sur un rocher, un phare blanc et rouge dont la lanterne est éteinte. Au large, la silhouette d'un vieux bateau échoué en forme de thon (c'est le donjon).
Mouettes stylisées dans le ciel, mer turquoise.
Aucun personnage. Tiers bas de l'image dégagé et peu détaillé.
```

### 1.3 Marché (fait)

```text
Décor de jeu vu de face, format paysage 16:10.
Le marché couvert du Village des Chatons : trois étals sous des auvents rayés.
À gauche, un étal de poissons sur glace pilée (auvent bleu). Au centre, un étal de pelotes de laine multicolores et de colliers brillants (auvent rose). À droite, un étal de griffes en métal, boucliers en carton et petites armures (auvent rouge).
Lanternes en papier, caisses en bois, pavés.
Aucun personnage. Les trois étals bien séparés pour que chacun soit reconnaissable.
```

### 1.4 Taverne des Pelotes (fait)

```text
Décor de jeu, intérieur, format paysage 16:10.
La Taverne des Pelotes : salle chaleureuse éclairée par une cheminée.
Comptoir en bois arrondi à gauche avec des tasses et une théière. Au mur à droite, un grand tableau de liège avec des parchemins de quêtes punaisés (sans texte lisible).
Tables rondes, tabourets en forme de bobines, pelotes de laine posées sur les étagères, un vieux chapeau d'explorateur accroché près du comptoir.
Lumière orangée et douce. Aucun personnage.
```

### 1.5 Taverne du Phare (fait)

```text
Décor de jeu, intérieur, format paysage 16:10.
La Taverne du Phare, au port : intérieur de bois sombre façon cabine de bateau.
Hublots ronds donnant sur la mer, filets et bouées accrochés au plafond, une ancre au mur, une maquette de phare sur le comptoir.
Un tableau de liège avec des parchemins et une carte marine (sans texte lisible).
Lumière de lanternes à huile. Aucun personnage.
```

### 1.6 Salle de classe (fait)

```text
Décor de jeu, intérieur, format paysage 16:10.
La salle de classe du Village des Chatons : petite école joyeuse.
Grand tableau noir au centre avec des dessins de pattes et d'étoiles à la craie (pas de chiffres ni de lettres), bureau de la maîtresse avec une pile de livres et une pomme, pupitres en bois à la taille de chatons.
Fenêtres sur le village, guirlande de pelotes, boulier coloré dans un coin.
Lumière du matin. Aucun personnage.
```

### 1.7 Intérieurs des boutiques

Une image par boutique, fichier `shop-{id}.webp`. Garder le centre libre : le marchand (section 3) y sera superposé.

```text
Décor de jeu, intérieur, format paysage 16:10. Centre de l'image dégagé derrière le comptoir pour y placer un personnage.
[DESCRIPTION]
Aucun personnage.
```

| `id` | Remplacer `[DESCRIPTION]` par |
|---|---|
| `fishmonger` (fait) | La Boutique à Poissons : comptoir en bois couvert de glace pilée et de poissons brillants, potions rouges en fiole sur une étagère, filets au mur, carrelage bleu et blanc. |
| `yarnshop` (fait) | L'Atelier de Pelotes : étagères remplies de pelotes de toutes les couleurs, rouet, aiguilles à tricoter géantes, présentoir de colliers à pendentif étoile qui scintillent. |
| `clawsmith` (fait) | L'Armurerie des Griffes : forge avec enclume et braises, râtelier de griffes en métal doré, boucliers en carton décorés de pattes, petits casques en forme de poisson. |
| `harbor` (fait) | Le Comptoir du Port, étal amarré dans une épave : planches de bateau, marmite de soupe fumante, coquillages solides empilés, cordages, lumière verte filtrant par la coque. |

### 1.8 Marché du Port

Le marché du port (emplacement `port-market`, fichier `port-market.webp`) est intégré.

```text
Décor de jeu vu de face, format paysage 16:10.
Le petit marché du Port des Moustaches, sur le quai : un seul étal de marin sous une voile tendue en guise d'auvent.
Marmite de soupe fumante, coquillages empilés, casiers à homards, cordages et bouées. La mer turquoise et le phare au fond.
Aucun personnage. Tiers bas de l'image dégagé et peu détaillé.
```

## 2. Vignettes des lieux

Petites illustrations des cartes cliquables de la place (emplacement `village-{kind}`). Elles s'affichent en petit : silhouettes simples et reconnaissables.

```text
Icône illustrée d'un lieu, vue de trois quarts, objet isolé centré sur fond blanc uni, sans sol ni décor autour.
[LIEU]
Lisible même affichée à 64 pixels de large : formes simples, peu de détails, contours épais.
```

| Fichier | Remplacer `[LIEU]` par |
|---|---|
| `place-market.webp` | Un étal de marché avec un auvent rayé jaune et rouge, des poissons et des pelotes posés dessus. |
| `place-tavern.webp` | Une petite taverne en forme de panier avec une enseigne en forme de tasse fumante et une fenêtre éclairée. |
| `place-classroom.webp` | Une petite école avec une cloche sur le toit et un tableau noir devant la porte. |
| `place-travel.webp` | Un panneau indicateur en bois avec deux flèches, une vers une maison, une vers un voilier. |
| `place-workshop.webp` | Un petit atelier en bois avec une porte en forme de trou de souris, un chevalet et une mosaïque de carreaux colorés posée devant. |
| `place-quay.webp` | Un ponton en bois avec un petit voilier amarré, un filet et une caisse remplie de pelotes de laine colorées prêtes à embarquer. |
| `place-dungeon-arbre.webp` | Un arbre à chat géant et un peu inquiétant, avec une porte ronde à sa base et des traces de pattes. |
| `place-dungeon-epave.webp` | Un vieux bateau échoué en forme de thon, coque trouée, algues et coquillages. |

## 3. Marchands et PNJ

Portraits en pied, même échelle et même cadrage que les découpes de l'[atlas des métiers](../../assets/visuel/game/atlas-metiers/README.md). Le tavernier, la professeure et le capitaine utilisent aujourd'hui une découpe de l'atlas : les régénérer n'est utile que si l'on veut un personnage distinct des chatons jouables.

```text
Personnage de jeu en pied, de face, légèrement de trois quarts, centré sur fond blanc uni, sans ombre portée ni décor.
Un chat adulte anthropomorphe en proportions chibi (un peu plus grand et plus détaillé que les chatons jouables).
[PERSONNAGE]
Expression accueillante, pose qui invite à entrer dans la boutique ou à discuter.
```

| Fichier | Remplacer `[PERSONNAGE]` par |
|---|---|
| `merchant-fishmonger.webp` | Mina la poissonnière : chatte rousse généreuse, tablier bleu, foulard dans les cheveux, tient un gros poisson brillant dans une patte. |
| `merchant-yarnshop.webp` | Milo le tricoteur : chat gris rêveur aux grands yeux, écharpe tricotée multicolore, aiguilles à tricoter derrière l'oreille, une pelote étoilée dans les pattes. |
| `merchant-clawsmith.webp` | Brindille la forgeronne : chatte tigrée musclée et pratique, tablier de cuir, lunettes de forge sur le front, marteau sur l'épaule. |
| `merchant-harbor.webp` | Bernique la marchande : chatte calico débrouillarde, ciré jaune, bandana, louche à la main au-dessus d'une marmite de soupe. |
| `pnj-tavernier.webp` | Tavernier Moustache : vieux chat roux à grandes moustaches blanches, ancien explorateur, gilet de cuir, torchon sur l'épaule, tête nue (il a perdu son chapeau). |
| `pnj-professeure.webp` | Professeure Miaouline : chatte siamoise souriante pleine d'humour, lunettes rondes, robe violette, baguette de maîtresse en forme de craie. |
| `pnj-capitaine.webp` | Capitaine Barbe-Grise : vieux chat marin bourru mais protecteur, barbe grise touffue, caban bleu marine, casquette de capitaine, pipe éteinte. |
| `pnj-mamie-mitaine.webp` | Mamie Mitaine, la doyenne du village, observatrice : vieille chatte à la fourrure blanche un peu ébouriffée, châle tricoté aux couleurs vives, petites lunettes rondes, debout appuyée sur une canne, une tasse de thé fumante dans l'autre patte. |
| `pnj-bigorneau.webp` | Matelot Bigorneau, jeune chat marin bavard : marinière rayée, bonnet rouge, sac de voyage sur l'épaule, longue-vue à la ceinture. |
| `pnj-docteur-ronron.webp` | Docteur Ronron, l'apothicaire : vieux chat gris tigré savant et un peu distrait, petites lunettes sur le bout du nez, blouse verte à grandes poches pleines de fioles, tient un vieux grimoire de recettes d'où dépassent des notes. |
| `pnj-madame-page.webp` | Madame Page, la bibliothécaire : chatte noire élégante aux yeux verts, chignon tenu par un crayon, gilet bordeaux, lunettes en demi-lune au bout d'une chaînette, serre contre elle une pile de vieux livres. |
| `pnj-biscotte.webp` | Biscotte la boulangère : chatte crème et dorée toute ronde et joyeuse, joues farinées, toque blanche et tablier blanc taché de farine, tient une grande plaque de petits pains dorés tout juste sortis du four. |
| `pnj-gustave.webp` | Gustave le meunier, tavernier des Collines : vieux chat gris enfariné et jovial, bonnet de meunier, tablier blanc poudré de farine, un sac de farine sur l'épaule. |
| `pnj-mecano-miaou.webp` | Mécano Miaou, l'inventeur : chat roux énergique, lunettes de protection relevées sur le front, salopette bleue, tournevis à la patte, petits rouages dorés accrochés à la ceinture. |
| `pnj-papi-rabot.webp` | Papi Rabot, le vieux charpentier : chat brun âgé et calme, moustaches blanches, crayon sur l'oreille, mètre pliant en bois dans une patte, rabot dans l'autre. |
| `pnj-sylve.webp` | Sylve la gardienne, tavernière de la Forêt Interdite : chatte tigrée vert mousse au regard doux, cape de feuilles, bâton de bois noueux orné d'une petite lanterne. |
| `pnj-pere-sureau.webp` | Père Sureau le jardinier : vieux chat blanc et roux souriant, grand chapeau de paille, tablier vert, sécateur à la ceinture, gourde de tisane à la patte. |
| `pnj-maitre-rocaille.webp` | Maître Rocaille, tavernier des Montagnes : vieux chat tailleur de pierre robuste, barbe grise poussiéreuse, tablier de cuir, burin et maillet. |
| `pnj-dame-sepia.webp` | Dame Sépia, gardienne des archives de la Grande Bibliothèque : vieille chatte mystérieuse et bienveillante, châle couleur sépia, lunettes rondes, tient une lanterne dorée. |
| `pnj-pere-hublot.webp` | Père Hublot, vieux marin de l'Épave : chat tigré brun aux moustaches broussailleuses, vieux caban rapiécé, bonnet de laine, un chiffon dans une patte et un hublot de cuivre sous le bras. |
| `merchant-sailmaker.webp` | Cordage le voilier : chat noir et blanc souriant, marinière, rouleau de corde sur l'épaule, grosse aiguille de voilier à la patte, pan de voile blanche plié sous le bras. |
| `merchant-galley.webp` | Coquillette la cuisinière de l'Épave : petite chatte tricolore joyeuse, tablier rayé bleu et blanc, foulard de marin, théière fumante à la patte. |
| `merchant-diving-shop.webp` | Boulon le scaphandrier : chat gris costaud et calme, combinaison de plongée en toile, casque de scaphandrier en cuivre tenu sous le bras, palmes à la ceinture. |
| `merchant-bakery.webp` | Farinette la boulangère des Collines : chatte rousse dynamique, foulard à fleurs, tablier jaune saupoudré de farine, panier rempli de galettes dorées. |
| `pnj-pistache.webp` | Pistache la coursière du Relais des Collines : jeune chatte beige et brune, vive et sportive, casquette de coursière verte, foulard jaune au vent, grande sacoche en bandoulière pleine de sachets de croquettes, un colis ficelé dans une patte, prête à s'élancer. |

### 3 bis. PNJ qui ne sont pas des chats

Même cadrage que la section 3, sans la ligne « Un chat adulte anthropomorphe ».

```text
Personnage de jeu en pied, de face, légèrement de trois quarts, centré sur fond blanc uni, sans ombre portée ni décor.
Un animal anthropomorphe en proportions chibi, au même niveau de détail que les chats du jeu.
[PERSONNAGE]
Expression accueillante, pose qui invite à discuter.
```

| Fichier | Remplacer `[PERSONNAGE]` par |
|---|---|
| `pnj-rouille-poil.webp` | Rouille-Poil, souris bricoleuse amie des chatons : petite souris grise souriante, foulard rouge, sacoche pleine de boulons et de vieilles pièces, une clé à molette dans la patte. |
| `pnj-filou.webp` | Filou le renard, collectionneur de graines : jeune renard roux malicieux, gilet vert à poches débordantes de graines, une loupe à la patte. |
| `pnj-flocon.webp` | Flocon, chèvre des montagnes : petite chèvre blanche joyeuse, clochette dorée au cou, debout sur un petit rocher. |
| `pnj-marmottes.webp` | Les Marmottes bâtisseuses : trois marmottes rondes et souriantes côte à côte, petits casques de chantier, une pelle, une brouette de pierres. |

## 4. Ennemis

Une image par ennemi, de face, légèrement tourné vers la gauche (le chaton est à gauche dans l'écran de combat). Fond blanc uni à détourer.

```text
Ennemi de jeu en pied, centré sur fond blanc uni, sans décor, légèrement tourné vers la gauche en posture de combat.
Style « mignon mais menaçant », jamais effrayant pour un enfant de 7 ans.
[ENNEMI]
```

| Fichier | Remplacer `[ENNEMI]` par |
|---|---|
| `mouse.webp` | La Souris voleuse : petite souris grise en couleurs pastel, cape rose, sac de butin rempli de croquettes sur le dos, yeux malicieux, sourire en coin. |
| `magpie.webp` | La Pie chapardeuse : pie noire et blanche aux reflets bleus, attirée par ce qui brille, tient une cuillère dorée et une croquette dans le bec, regard malin. |
| `boss.webp` | Le Roi des Souris, boss : grosse souris vaniteuse, couronne dorée trop grande, cape violette en lambeaux bordée d'or, sceptre en morceau de fromage, assis sur un trône en fromage. Couleurs sombres (violet, rouge foncé) avec détails dorés. |
| `crab.webp` | Le Crabe pinceur : petit crabe rouge-orangé, une pince plus grosse que l'autre levée, petit bandana, yeux sur pédoncules qui louchent. |
| `seagull.webp` | La Mouette rieuse : mouette blanche et grise qui éclate de rire, bec jaune, collier de cuillères volées autour du cou. |
| `captain.webp` | Le Capitaine Pince-d'Or, boss : crabe géant rouge sombre, pinces dorées, tricorne de pirate, longue-vue, tient contre lui une pelote de laine qui brille comme une étoile. Couleurs sombres avec détails dorés. |
| `octopus.webp` | Octave le Gardien, boss : grande pieuvre à huit bras, gardienne d'une épave, air sévère mais pas méchant, vieille casquette de capitaine, une lanterne dans un bras, un plan roulé et un gros engrenage protégés dans d'autres. Couleurs sombres (violet, bleu nuit) avec détails dorés. |
| `vole.webp` | Le Mulot Tournevis : mulot brun espiègle, salopette rapiécée, brandit un grand tournevis, des boulons plein les poches. |
| `grumbler.webp` | Le Grand Grincheux, boss : vieux chat meunier grognon, sourcils broussailleux froncés, tablier taché d'huile, burette d'huile à la patte, devant une grande roue dentée. Couleurs sombres avec détails dorés. |
| `squirrel.webp` | L'Écureuil chapardeur : écureuil roux vif, joues gonflées, serre une brassée de graines brillantes contre lui. |
| `hedgehog.webp` | Le Hérisson grognon : hérisson brun à moitié roulé en boule, piquants dressés, petit nez boudeur. |
| `moss-guardian.webp` | Le Gardien Mousseux, boss : grande créature ronde de mousse et de feuilles, yeux lumineux bienveillants mais sévères, petites fleurs sur la tête, racines en guise de pieds. Couleurs vert sombre avec détails dorés. |
| `ram.webp` | Le Bélier têtu : petit bélier laineux à l'air buté, tête baissée, cornes enroulées. |
| `ibex.webp` | Rocambole le Gardien, boss : grand bouquetin fier aux immenses cornes enroulées, cape de pierre et de lichen, sabots solides. Couleurs gris et bleu nuit avec détails dorés. |
| `bookworm.webp` | Le Ver gourmand : ver vert rigolo à lunettes rondes, qui sort d'un gros livre grignoté, une miette de page à la bouche. |
| `mouse-king-final.webp` | Le Roi des Souris dans la bibliothèque, boss final : la même grosse souris à la couronne dorée trop grande que `boss.webp`, cape violette, serre contre lui un grand livre doré, air perplexe plutôt que méchant. |

## 5. Donjons

### 5.1 Salle de l'Épave

Doit reprendre exactement la géométrie de `Salle_ (1).webp` : les flèches de sortie et les caches de portes sont positionnés en pourcentage (voir [affichage-salle.md](../donjon/affichage-salle.md)). Joindre `Salle_ (1).webp` au prompt comme référence.

```text
Vue de dessus d'une salle de donjon carrée, format 1:1, même cadrage et même géométrie que l'image de référence jointe.
Quatre portes, une au centre de chaque mur ; chaque porte mesure environ 16 % de la largeur de l'image. Centre des portes : 11 % du haut, 91 % du haut pour le bas, 9 % de la gauche, 91 % de la gauche pour la droite.
Sol vide au centre (un objet et un personnage y seront posés), angles de la salle vers 88 % des bords.
Thème : l'intérieur d'un vieux bateau échoué. Planches de bois humide, hublots sur les murs, cordages, algues et coquillages dans les coins, petites flaques d'eau, lumière verdâtre.
Aucun personnage, aucun objet au centre.
```

Vérifier après génération que les portes tombent bien aux positions ci-dessus ; sinon ajuster l'image plutôt que le CSS.

### 5.2 Atlas d'objets

Grille de 4 × 4 cases de 192 px (768 × 768), comme [donjon-items-atlas.webp](../../assets/visuel/game/donjon/donjon-items-atlas.webp). Les générateurs respectent mal les grilles : il est plus fiable de générer chaque objet seul puis d'assembler l'atlas.

```text
Objet de décor de donjon vu de dessus en légère perspective, isolé et centré sur fond blanc uni, sans ombre portée au sol.
[OBJET]
Lisible à 96 pixels de large : silhouette simple, contours épais.
```

Jardin des Croquettes (salles de l'Arbre à Chat sans objet aujourd'hui) :

| `kind` | Remplacer `[OBJET]` par |
|---|---|
| `clearing` | Un buisson de mousse avec un chapeau d'explorateur accroché dessus. |
| `bridge` | Un petit pont de ficelle tressée entre deux piquets. |
| `magpie` | Un nid de pie rempli de croquettes et d'objets brillants (cuillère, bouton doré). |

Crique des Moustaches (donjon `crique`) :

| `kind` | Remplacer `[OBJET]` par |
|---|---|
| `start` | Une passerelle de bois avec une ancre rouillée. |
| `quiz` | Une pile de tonneaux cerclés de fer. |
| `fight` (crabe) | Une couchette de mousse renversée avec des traces de pinces. |
| `treasure` | Une huître ouverte contenant une perle nacrée. |
| `passage` | Un gros rocher arrondi couvert de coquillages, avec un peu d'algues à sa base. |
| `quest` | Une table de cartographe avec une boussole et des cartes roulées. |
| `fight` (mouette) | Un nid de mouette en cordages avec des cuillères volées. |
| `clearing` | Un coffre de capitaine entrouvert avec une bouteille à la mer. |
| `boss` | Un trône en coquillages géants. |
| `victory` | La lanterne du phare qui brille. |

## 6. Objets

### 6.1 Objets de boutique

Huit objets, un par case, pour les cartes de la boutique et du sac. Format carte objet du [style visuel](./style-visuel.md) : l'objet seul, le cadre doré est ajouté en CSS.

```text
Icône d'objet de RPG, vue de trois quarts, isolée et centrée sur fond blanc uni, sans cadre.
[OBJET]
Lisible à 48 pixels de large : silhouette simple, couleurs franches, petit reflet brillant.
```

| `id` | Remplacer `[OBJET]` par |
|---|---|
| `potion` | Potion de soin : fiole ronde au liquide rouge, bouchon de liège, cœur sur l'étiquette. |
| `fish` | Poisson grillé : poisson doré avec des marques de grill, sur une feuille. |
| `yarn` | Pelote de laine : pelote rose moelleuse avec un fil qui dépasse. |
| `collar` | Collier magique : collier de cuir bleu avec un pendentif en forme d'étoile qui brille. |
| `claw` | Griffe acérée : gant de patte avec trois griffes en métal doré. |
| `shield` | Bouclier en carton : bouclier rond en carton, décoré d'une patte, un peu cabossé. |
| `soup` | Soupe de la mer : bol fumant avec un morceau de poisson et une étoile de mer en décoration. |
| `shell` | Coquille solide : grande coquille Saint-Jacques transformée en bouclier, avec une poignée. |

### 6.2 Trophées et objets de quête

Même prompt qu'en 6.1. Seuls `crown` et `lighthouse-yarn` existent dans [src/data.js](../../src/data.js) ; les autres identifiants sont proposés pour les objets trouvés pendant les quêtes.

| `id` | Remplacer `[OBJET]` par |
|---|---|
| `crown` | La couronne légendaire du Roi des Souris : couronne dorée trop grande, sertie de pierres en forme de fromage. |
| `lighthouse-yarn` | La Pelote Étoilée du phare : pelote dorée qui rayonne comme une étoile. |
| `lucky-yarn` | La pelote chanceuse : pelote verte avec un trèfle brodé. |
| `pearl` | La perle nacrée : grosse perle irisée posée sur une demi-coquille. |
| `hat` | Le chapeau du Tavernier Moustache : chapeau d'explorateur en cuir, plume rouge, un peu poussiéreux. |
| `bottle` | La bouteille à la mer : bouteille verte bouchée avec un message roulé à l'intérieur. |

## Hors périmètre

- **Portraits des 8 chatons jouables** : les cartes `card_player_*.webp` et les découpes de métiers existent déjà. Leur remplacement attend la décision sur les métiers (point 5 de la feuille de route).
- **Plan du donjon** : les cases réutilisent les atlas d'objets ; aucune image dédiée n'est nécessaire.
- **Forêt Interdite** : seulement évoquée dans le lore, pas encore de contenu à illustrer.
