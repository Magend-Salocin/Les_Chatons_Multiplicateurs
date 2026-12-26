# File des images à générer

Ordre de génération utilisé par le skill `generer-images`. Les prompts sont dans [prompts-images.md](prompts-images.md). Une case cochée veut dire : image générée, détourée, enregistrée et branchée dans le jeu.

Colonnes : fichier, section du prompt, image de référence jointe (dans `assets/visuel/game/atlas-metiers/`), branchement.

## Habitants sans portrait

- [x] `pnj/pnj-biscotte.png` | 3 | planche-05-haut-droite-cuisinier.png | `villagerPortraits["Biscotte la boulangère"]`
- [x] `pnj/pnj-docteur-ronron.png` | 3 | planche-04-haut-gauche-apothicaire.png | `villagerPortraits["Docteur Ronron"]`
- [x] `pnj/pnj-madame-page.png` | 3 | planche-02-haut-droite-clerc.png | `villagerPortraits["Madame Page"]`
- [x] `pnj/pnj-mamie-mitaine.png` | 3 | planche-04-bas-gauche-barde.png | `villagerPortraits["Mamie Mitaine"]`
- [x] `pnj/pnj-bigorneau.png` | 3 | planche-03-haut-droite-pirate.png | `villagerPortraits["Matelot Bigorneau"]`

## Ennemis

- [x] `ennemis/mouse.png` | 4 | planche-02-bas-gauche-voleur-eclaireur.png | `enemies.mouse.image`
- [x] `ennemis/magpie.png` | 4 | planche-02-bas-gauche-voleur-eclaireur.png | `enemies.magpie.image`
- [x] `ennemis/boss.png` | 4 | planche-02-bas-droite-chevalier.png | `enemies.boss.image`
- [x] `ennemis/crab.png` | 4 | planche-03-haut-droite-pirate.png | `enemies.crab.image`
- [x] `ennemis/seagull.png` | 4 | planche-03-haut-droite-pirate.png | `enemies.seagull.image`
- [x] `ennemis/captain.png` | 4 | planche-03-haut-droite-pirate.png | `enemies.captain.image`

## Marchands et habitants déjà illustrés par une découpe de l'atlas

- [x] `pnj/merchant-fishmonger.png` | 3 | planche-05-haut-droite-cuisinier.png | `portrait` de la boutique `fishmonger`
- [x] `pnj/merchant-yarnshop.png` | 3 | planche-03-bas-gauche-barde.png | `portrait` de `yarnshop` et de l'atelier
- [x] `pnj/merchant-clawsmith.png` | 3 | planche-05-bas-gauche-forgeron.png | `portrait` de `clawsmith`
- [x] `pnj/merchant-harbor.png` | 3 | planche-05-haut-gauche-cartographe.png | `portrait` de `harbor`
- [x] `pnj/pnj-tavernier.png` | 3 | planche-04-haut-droite-tavernier.png | `portrait` de la taverne des chatons
- [x] `pnj/pnj-professeure.png` | 3 | planche-01-haut-droite-mage.png | `portrait` de la classe
- [x] `pnj/pnj-capitaine.png` | 3 | planche-03-haut-droite-pirate.png | `portrait` de la taverne du port

## Nouveaux marchands et hôtes (plan de rééquilibrage, 0.59.0 à 0.62.0)

État au 25 décembre 2026 : les cinq images sont générées et branchées (0.65.0). Le portrait de Père Hublot sert aussi à la Cabane du Hublot, la taverne de l'Épave.

Prioritaires : ils remplacent des découpes de l'atlas. Les autres nouveaux marchands (Mécano Miaou, Père Sureau, Filou, Flocon, Papi Rabot, les Marmottes, Dame Sépia) sont déjà dans la section « Personnages des arcs 4 à 7 » ; leur image remplace aussi le `portrait` de leur boutique ou de leur lieu.

- [x] `pnj/pnj-pere-hublot.png` | 3 | planche-03-bas-droite-explorateur.png | `portrait` de l'Atelier des Hublots (lieu `workshop` du Grand Thon)
- [x] `pnj/merchant-sailmaker.png` | 3 | planche-03-haut-droite-pirate.png | `portrait` de `sailmaker`
- [x] `pnj/merchant-galley.png` | 3 | planche-04-haut-droite-tavernier.png | `portrait` de `galley`
- [x] `pnj/merchant-diving-shop.png` | 3 | planche-04-bas-gauche-barde.png | `portrait` de `diving-shop`
- [x] `pnj/merchant-bakery.png` | 3 | planche-05-haut-droite-cuisinier.png | `portrait` de `bakery`

## Vignettes des lieux

Référence : le décor du lieu dans `assets/visuel/game/village/`, et non une découpe de l'atlas. Le prompt demande de reprendre le trait et la palette du décor, mais de dessiner le lieu seul en icône. Sortie : `place-{kind}.webp` détouré (192 px) chargé par le jeu ; le PNG intermédiaire n'est pas conservé.

- [x] `village/place-market.webp` | 2 | village-market.webp | `PLACE_IMAGES["chatons-market"]` de `src/views/village.js`
- [x] `village/place-tavern.webp` | 2 | village-tavern.webp | `PLACE_IMAGES["chatons-tavern"]`
- [x] `village/place-classroom.webp` | 2 | village-classroom.webp | `PLACE_IMAGES["chatons-classroom"]`
- [x] `village/place-workshop.webp` | 2 | village-square.webp | `PLACE_IMAGES["chatons-workshop"]`
- [x] `village/place-quay.webp` | 2 | port-square.webp | `PLACE_IMAGES["port-quay"]`
- [x] `village/place-travel.webp` | 2 | port-square.webp | `PLACE_IMAGES.travel` (toutes les destinations)

## Personnages des arcs 4 à 7

Prioritaires : ils remplacent des découpes de l'atlas ou des emojis. La section 3 bis concerne les PNJ qui ne sont pas des chats. Un tavernier a deux branchements : le `portrait` de la taverne et `villagerPortraits` pour les conversations.

- [ ] `pnj/pnj-gustave.png` | 3 | planche-05-haut-droite-cuisinier.png | `portrait` de la taverne des Collines et `villagerPortraits["Gustave le meunier"]`
- [ ] `pnj/pnj-sylve.png` | 3 | planche-05-bas-droite-apothicaire-aventurier.png | `portrait` de la taverne de la Forêt et `villagerPortraits["Sylve la gardienne"]`
- [ ] `pnj/pnj-maitre-rocaille.png` | 3 | planche-05-bas-gauche-forgeron.png | `portrait` de la taverne des Montagnes et `villagerPortraits["Maître Rocaille"]`
- [ ] `pnj/pnj-dame-sepia.png` | 3 | planche-05-haut-gauche-cartographe.png | `portrait` de la taverne de la Bibliothèque et `villagerPortraits["Dame Sépia"]`
- [ ] `ennemis/grumbler.png` | 4 | planche-02-bas-droite-chevalier.png | `enemies.grumbler.image`
- [ ] `ennemis/moss-guardian.png` | 4 | planche-02-bas-droite-chevalier.png | `enemies["moss-guardian"].image`
- [ ] `ennemis/ibex.png` | 4 | planche-02-bas-droite-chevalier.png | `enemies.ibex.image`
- [ ] `ennemis/mouse-king-final.png` | 4 | planche-02-bas-droite-chevalier.png | `enemies["mouse-king-final"].image`
- [ ] `ennemis/vole.png` | 4 | planche-02-bas-gauche-voleur-eclaireur.png | `enemies.vole.image`
- [ ] `ennemis/squirrel.png` | 4 | planche-02-bas-gauche-voleur-eclaireur.png | `enemies.squirrel.image`
- [ ] `ennemis/hedgehog.png` | 4 | planche-02-bas-gauche-voleur-eclaireur.png | `enemies.hedgehog.image`
- [ ] `ennemis/ram.png` | 4 | planche-02-bas-gauche-voleur-eclaireur.png | `enemies.ram.image`
- [ ] `ennemis/bookworm.png` | 4 | planche-02-bas-gauche-voleur-eclaireur.png | `enemies.bookworm.image`
- [ ] `pnj/pnj-mecano-miaou.png` | 3 | planche-05-haut-gauche-cartographe.png | `villagerPortraits["Mécano Miaou"]`
- [ ] `pnj/pnj-papi-rabot.png` | 3 | planche-05-bas-gauche-forgeron.png | `villagerPortraits["Papi Rabot"]`
- [ ] `pnj/pnj-pere-sureau.png` | 3 | planche-05-haut-droite-cuisinier.png | `villagerPortraits["Père Sureau le jardinier"]`
- [ ] `pnj/pnj-rouille-poil.png` | 3 bis | planche-02-bas-gauche-voleur-eclaireur.png | `villagerPortraits["Rouille-Poil"]`
- [ ] `pnj/pnj-filou.png` | 3 bis | planche-02-bas-gauche-voleur-eclaireur.png | `villagerPortraits["Filou le renard"]`
- [ ] `pnj/pnj-flocon.png` | 3 bis | planche-02-bas-gauche-voleur-eclaireur.png | `villagerPortraits["Flocon"]`
- [ ] `pnj/pnj-marmottes.png` | 3 bis | planche-02-bas-gauche-voleur-eclaireur.png | `villagerPortraits["Les Marmottes bâtisseuses"]`

## Salle de l'Épave

Référence : `assets/visuel/game/donjon/Salle_ (1).png`, dont il faut garder la géométrie (portes, angles). Pas de détourage : image opaque, recadrée en 512 × 512. Vérifier la position des portes avant de brancher (voir la section 5.1 de prompts-images.md).

- [ ] `donjon/salle-epave.png` | 5.1 | Salle_ (1).png | `ROOM_IMAGE` par donjon dans `src/views/dungeon.js` (aujourd'hui une seule image pour tous)

## Objets de donjon

Un objet par image, détouré, 192 px de côté au plus, rangé dans le dossier indiqué. Référence : `assets/visuel/game/donjon/donjon-items-atlas.png`. Quand toutes les images d'un groupe sont faites, les assembler dans l'atlas du groupe (grille de 192 px, comme `donjon-items-atlas.png`) et étendre `SPRITE_KINDS` de `src/views/dungeon.js`, qui ne gère que l'Arbre à Chat.

Jardin des Croquettes, atlas `donjon/jardin-items-atlas.png` :

- [ ] `donjon/jardin/clearing.png` | 5.2 | donjon-items-atlas.png | atlas du Jardin
- [ ] `donjon/jardin/bridge.png` | 5.2 | donjon-items-atlas.png | atlas du Jardin
- [ ] `donjon/jardin/magpie.png` | 5.2 | donjon-items-atlas.png | atlas du Jardin

Épave du Grand Thon, atlas `donjon/epave-items-atlas.png` :

- [ ] `donjon/epave/start.png` | 5.2 | donjon-items-atlas.png | atlas de l'Épave
- [ ] `donjon/epave/quiz.png` | 5.2 | donjon-items-atlas.png | atlas de l'Épave
- [ ] `donjon/epave/fight-crab.png` | 5.2 | donjon-items-atlas.png | atlas de l'Épave
- [ ] `donjon/epave/treasure.png` | 5.2 | donjon-items-atlas.png | atlas de l'Épave
- [ ] `donjon/epave/shop.png` | 5.2 | donjon-items-atlas.png | atlas de l'Épave
- [ ] `donjon/epave/quest.png` | 5.2 | donjon-items-atlas.png | atlas de l'Épave
- [ ] `donjon/epave/fight-seagull.png` | 5.2 | donjon-items-atlas.png | atlas de l'Épave
- [ ] `donjon/epave/clearing.png` | 5.2 | donjon-items-atlas.png | atlas de l'Épave
- [ ] `donjon/epave/boss.png` | 5.2 | donjon-items-atlas.png | atlas de l'Épave
- [ ] `donjon/epave/victory.png` | 5.2 | donjon-items-atlas.png | atlas de l'Épave

## Objets et trophées

Même traitement que les objets de donjon, même référence. Quand un groupe est complet, l'assembler dans son atlas et l'afficher sur les cartes concernées.

Objets de boutique, atlas `objets/items-atlas.png` (cartes de la boutique et du sac) :

- [ ] `objets/items/potion.png` | 6.1 | donjon-items-atlas.png | atlas des objets
- [ ] `objets/items/fish.png` | 6.1 | donjon-items-atlas.png | atlas des objets
- [ ] `objets/items/yarn.png` | 6.1 | donjon-items-atlas.png | atlas des objets
- [ ] `objets/items/collar.png` | 6.1 | donjon-items-atlas.png | atlas des objets
- [ ] `objets/items/claw.png` | 6.1 | donjon-items-atlas.png | atlas des objets
- [ ] `objets/items/shield.png` | 6.1 | donjon-items-atlas.png | atlas des objets
- [ ] `objets/items/soup.png` | 6.1 | donjon-items-atlas.png | atlas des objets
- [ ] `objets/items/shell.png` | 6.1 | donjon-items-atlas.png | atlas des objets

Trophées et objets de quête, atlas `objets/trophees-atlas.png` (journal, quêtes) :

- [ ] `objets/trophees/crown.png` | 6.2 | donjon-items-atlas.png | atlas des trophées
- [ ] `objets/trophees/lighthouse-yarn.png` | 6.2 | donjon-items-atlas.png | atlas des trophées
- [ ] `objets/trophees/lucky-yarn.png` | 6.2 | donjon-items-atlas.png | atlas des trophées
- [ ] `objets/trophees/pearl.png` | 6.2 | donjon-items-atlas.png | atlas des trophées
- [ ] `objets/trophees/hat.png` | 6.2 | donjon-items-atlas.png | atlas des trophées
- [ ] `objets/trophees/bottle.png` | 6.2 | donjon-items-atlas.png | atlas des trophées
