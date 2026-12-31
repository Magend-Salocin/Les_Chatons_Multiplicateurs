# File des images à générer

Ordre de génération utilisé par le skill `generer-images`. Les prompts sont dans [prompts-images.md](prompts-images.md). Une case cochée veut dire : image générée, détourée, enregistrée et branchée dans le jeu.

Colonnes : fichier, section du prompt, image de référence jointe (dans `assets/visuel/game/atlas-metiers/`), branchement.

## Habitants sans portrait

- [x] `pnj/pnj-biscotte.webp` | 3 | planche-05-haut-droite-cuisinier.webp | `villagerPortraits["Biscotte la boulangère"]`
- [x] `pnj/pnj-docteur-ronron.webp` | 3 | planche-04-haut-gauche-apothicaire.webp | `villagerPortraits["Docteur Ronron"]`
- [x] `pnj/pnj-madame-page.webp` | 3 | planche-02-haut-droite-clerc.webp | `villagerPortraits["Madame Page"]`
- [x] `pnj/pnj-mamie-mitaine.webp` | 3 | planche-04-bas-gauche-barde.webp | `villagerPortraits["Mamie Mitaine"]`
- [x] `pnj/pnj-bigorneau.webp` | 3 | planche-03-haut-droite-pirate.webp | `villagerPortraits["Matelot Bigorneau"]`

## Ennemis

- [x] `ennemis/mouse.webp` | 4 | planche-02-bas-gauche-voleur-eclaireur.webp | `enemies.mouse.image`
- [x] `ennemis/magpie.webp` | 4 | planche-02-bas-gauche-voleur-eclaireur.webp | `enemies.magpie.image`
- [x] `ennemis/boss.webp` | 4 | planche-02-bas-droite-chevalier.webp | `enemies.boss.image`
- [x] `ennemis/crab.webp` | 4 | planche-03-haut-droite-pirate.webp | `enemies.crab.image`
- [x] `ennemis/seagull.webp` | 4 | planche-03-haut-droite-pirate.webp | `enemies.seagull.image`
- [x] `ennemis/captain.webp` | 4 | planche-03-haut-droite-pirate.webp | `enemies.captain.image`

## Marchands et habitants déjà illustrés par une découpe de l'atlas

- [x] `pnj/merchant-fishmonger.webp` | 3 | planche-05-haut-droite-cuisinier.webp | `portrait` de la boutique `fishmonger`
- [x] `pnj/merchant-yarnshop.webp` | 3 | planche-03-bas-gauche-barde.webp | `portrait` de `yarnshop` et de l'atelier
- [x] `pnj/merchant-clawsmith.webp` | 3 | planche-05-bas-gauche-forgeron.webp | `portrait` de `clawsmith`
- [x] `pnj/merchant-harbor.webp` | 3 | planche-05-haut-gauche-cartographe.webp | `portrait` de `harbor`
- [x] `pnj/pnj-tavernier.webp` | 3 | planche-04-haut-droite-tavernier.webp | `portrait` de la taverne des chatons
- [x] `pnj/pnj-professeure.webp` | 3 | planche-01-haut-droite-mage.webp | `portrait` de la classe
- [x] `pnj/pnj-capitaine.webp` | 3 | planche-03-haut-droite-pirate.webp | `portrait` de la taverne du port

## Nouveaux marchands et hôtes (plan de rééquilibrage, 0.59.0 à 0.62.0)

État au 25 décembre 2026 : les cinq images sont générées et branchées (0.65.0). Le portrait de Père Hublot sert aussi à la Cabane du Hublot, la taverne de l'Épave.

Prioritaires : ils remplacent des découpes de l'atlas. Les autres nouveaux marchands (Mécano Miaou, Père Sureau, Filou, Flocon, Papi Rabot, les Marmottes, Dame Sépia) sont déjà dans la section « Personnages des arcs 4 à 7 » ; leur image remplace aussi le `portrait` de leur boutique ou de leur lieu.

- [x] `pnj/pnj-pere-hublot.webp` | 3 | planche-03-bas-droite-explorateur.webp | `portrait` de l'Atelier des Hublots (lieu `workshop` du Grand Thon)
- [x] `pnj/merchant-sailmaker.webp` | 3 | planche-03-haut-droite-pirate.webp | `portrait` de `sailmaker`
- [x] `pnj/merchant-galley.webp` | 3 | planche-04-haut-droite-tavernier.webp | `portrait` de `galley`
- [x] `pnj/merchant-diving-shop.webp` | 3 | planche-04-bas-gauche-barde.webp | `portrait` de `diving-shop`
- [x] `pnj/merchant-bakery.webp` | 3 | planche-05-haut-droite-cuisinier.webp | `portrait` de `bakery`

## Vignettes des lieux

Référence : le décor du lieu dans `assets/visuel/game/village/`, et non une découpe de l'atlas. Le prompt demande de reprendre le trait et la palette du décor, mais de dessiner le lieu seul en icône. Sortie : `place-{kind}.webp` détouré (192 px) chargé par le jeu ; le PNG intermédiaire n'est pas conservé.

- [x] `village/place-market.webp` | 2 | village-market.webp | `PLACE_IMAGES["chatons-market"]` de `src/views/village.js`
- [x] `village/place-tavern.webp` | 2 | village-tavern.webp | `PLACE_IMAGES["chatons-tavern"]`
- [x] `village/place-classroom.webp` | 2 | village-classroom.webp | `PLACE_IMAGES["chatons-classroom"]`
- [x] `village/place-workshop.webp` | 2 | village-square.webp | `PLACE_IMAGES["chatons-workshop"]`
- [x] `village/place-quay.webp` | 2 | port-square.webp | `PLACE_IMAGES["port-quay"]`
- [x] `village/place-travel.webp` | 2 | port-square.webp | `PLACE_IMAGES.travel` (toutes les destinations)

## Personnages des arcs 3 à 7

Prioritaires : ils remplacent des découpes de l'atlas ou des emojis. La section 3 bis concerne les PNJ qui ne sont pas des chats. Un tavernier a deux branchements : le `portrait` de la taverne et `villagerPortraits` pour les conversations.

- [x] `pnj/pnj-gustave.webp` | 3 | planche-05-haut-droite-cuisinier.webp | `portrait` de la taverne des Collines et `villagerPortraits["Gustave le meunier"]`
- [x] `pnj/pnj-sylve.webp` | 3 | planche-05-bas-droite-apothicaire-aventurier.webp | `portrait` de la taverne de la Forêt et `villagerPortraits["Sylve la gardienne"]`
- [x] `pnj/pnj-maitre-rocaille.webp` | 3 | planche-05-bas-gauche-forgeron.webp | `portrait` de la taverne des Montagnes et `villagerPortraits["Maître Rocaille"]`
- [x] `pnj/pnj-dame-sepia.webp` | 3 | planche-05-haut-gauche-cartographe.webp | `portrait` de la taverne de la Bibliothèque et `villagerPortraits["Dame Sépia"]`
- [x] `ennemis/grumbler.webp` | 4 | planche-02-bas-droite-chevalier.webp | `enemies.grumbler.image`
- [x] `ennemis/moss-guardian.webp` | 4 | planche-02-bas-droite-chevalier.webp | `enemies["moss-guardian"].image`
- [x] `ennemis/ibex.webp` | 4 | planche-02-bas-droite-chevalier.webp | `enemies.ibex.image`
- [x] `ennemis/mouse-king-final.webp` | 4 | ennemis/boss.webp (même souris) | `enemies["mouse-king-final"].image`
- [x] `ennemis/vole.webp` | 4 | planche-02-bas-gauche-voleur-eclaireur.webp | `enemies.vole.image`
- [x] `ennemis/squirrel.webp` | 4 | planche-02-bas-gauche-voleur-eclaireur.webp | `enemies.squirrel.image`
- [x] `ennemis/hedgehog.webp` | 4 | planche-02-bas-gauche-voleur-eclaireur.webp | `enemies.hedgehog.image`
- [x] `ennemis/octopus.webp` | 4 | planche-03-haut-droite-pirate.webp | `enemies.octopus.image`
- [x] `ennemis/ram.webp` | 4 | planche-02-bas-gauche-voleur-eclaireur.webp | `enemies.ram.image`
- [x] `ennemis/bookworm.webp` | 4 | planche-02-bas-gauche-voleur-eclaireur.webp | `enemies.bookworm.image`
- [x] `pnj/pnj-mecano-miaou.webp` | 3 | planche-05-haut-gauche-cartographe.webp | `villagerPortraits["Mécano Miaou"]`
- [x] `pnj/pnj-papi-rabot.webp` | 3 | planche-05-bas-gauche-forgeron.webp | `villagerPortraits["Papi Rabot"]`
- [x] `pnj/pnj-pere-sureau.webp` | 3 | planche-05-haut-droite-cuisinier.webp | `villagerPortraits["Père Sureau le jardinier"]`
- [x] `pnj/pnj-rouille-poil.webp` | 3 bis | planche-02-bas-gauche-voleur-eclaireur.webp | `villagerPortraits["Rouille-Poil"]`
- [x] `pnj/pnj-filou.webp` | 3 bis | planche-02-bas-gauche-voleur-eclaireur.webp | `villagerPortraits["Filou le renard"]`
- [x] `pnj/pnj-flocon.webp` | 3 bis | planche-02-bas-gauche-voleur-eclaireur.webp | `villagerPortraits["Flocon"]`
- [x] `pnj/pnj-marmottes.webp` | 3 bis | planche-02-bas-gauche-voleur-eclaireur.webp | `villagerPortraits["Les Marmottes bâtisseuses"]`
- [x] `pnj/pnj-pistache.webp` | 3 | planche-03-bas-droite-explorateur.webp | `portrait` du Relais des Coursiers (`post`) dans `src/data.js`

## Salle de l'Épave

Référence : `assets/visuel/game/donjon/Salle_ (1).webp`, dont il faut garder la géométrie (portes, angles). Pas de détourage : image opaque, recadrée en 512 × 512. Vérifier la position des portes avant de brancher (voir la section 5.1 de prompts-images.md).

- [x] `donjon/salle-epave.webp` | 5.1 | Salle_ (1).webp | `ROOM_IMAGES["grand-thon"]` dans `src/views/dungeon.js`

## Objets de donjon

Un objet par image, détouré, 192 px de côté au plus, rangé dans le dossier indiqué. Référence : `assets/visuel/game/donjon/donjon-items-atlas.webp`. Quand toutes les images d'un groupe sont faites, les assembler dans l'atlas du groupe (grille de 192 px, comme `donjon-items-atlas.webp`) et étendre `SPRITE_KINDS` de `src/views/dungeon.js`, qui ne gère que l'Arbre à Chat.

Jardin des Croquettes, atlas `donjon/jardin-items-atlas.webp`. Assemblé et branché : `clearing`, `bridge` et `magpie` occupent les trois premières cases.

- [x] `donjon/jardin/clearing.webp` | 5.2 | donjon-items-atlas.webp | atlas du Jardin
- [x] `donjon/jardin/bridge.webp` | 5.2 | donjon-items-atlas.webp | atlas du Jardin
- [x] `donjon/jardin/magpie.webp` | 5.2 | donjon-items-atlas.webp | atlas du Jardin

Crique des Moustaches (donjon `crique`), atlas `donjon/crique-items-atlas.webp`. Les images « prête » sont déjà générées et détourées dans `donjon/crique/` : ne pas les refaire. Il manque `clearing`, `boss` et `victory` pour assembler et brancher l'atlas.

- [ ] `donjon/crique/start.webp` | 5.2 | donjon-items-atlas.webp | atlas de la Crique (image prête, à brancher)
- [ ] `donjon/crique/quiz.webp` | 5.2 | donjon-items-atlas.webp | atlas de la Crique (image prête, à brancher)
- [ ] `donjon/crique/fight-crab.webp` | 5.2 | donjon-items-atlas.webp | atlas de la Crique (image prête, à brancher)
- [ ] `donjon/crique/treasure.webp` | 5.2 | donjon-items-atlas.webp | atlas de la Crique (image prête, à brancher)
- [ ] `donjon/crique/passage.webp` | 5.2 | donjon-items-atlas.webp | atlas de la Crique (image prête, à brancher)
- [ ] `donjon/crique/quest.webp` | 5.2 | donjon-items-atlas.webp | atlas de la Crique (image prête, à brancher)
- [ ] `donjon/crique/fight-seagull.webp` | 5.2 | donjon-items-atlas.webp | atlas de la Crique (image prête, à brancher)
- [ ] `donjon/crique/clearing.webp` | 5.2 | donjon-items-atlas.webp | atlas de la Crique
- [ ] `donjon/crique/boss.webp` | 5.2 | donjon-items-atlas.webp | atlas de la Crique
- [ ] `donjon/crique/victory.webp` | 5.2 | donjon-items-atlas.webp | atlas de la Crique

## Objets et trophées

Même traitement que les objets de donjon, même référence. Quand un groupe est complet, l'assembler dans son atlas et l'afficher sur les cartes concernées.

Objets de boutique, atlas `objets/items-atlas.webp` (cartes de la boutique et du sac) :

- [ ] `objets/items/potion.webp` | 6.1 | donjon-items-atlas.webp | atlas des objets
- [ ] `objets/items/fish.webp` | 6.1 | donjon-items-atlas.webp | atlas des objets
- [ ] `objets/items/yarn.webp` | 6.1 | donjon-items-atlas.webp | atlas des objets
- [ ] `objets/items/collar.webp` | 6.1 | donjon-items-atlas.webp | atlas des objets
- [ ] `objets/items/claw.webp` | 6.1 | donjon-items-atlas.webp | atlas des objets
- [ ] `objets/items/shield.webp` | 6.1 | donjon-items-atlas.webp | atlas des objets
- [ ] `objets/items/soup.webp` | 6.1 | donjon-items-atlas.webp | atlas des objets
- [ ] `objets/items/shell.webp` | 6.1 | donjon-items-atlas.webp | atlas des objets

Trophées et objets de quête, atlas `objets/trophees-atlas.webp` (journal, quêtes) :

- [ ] `objets/trophees/crown.webp` | 6.2 | donjon-items-atlas.webp | atlas des trophées
- [ ] `objets/trophees/lighthouse-yarn.webp` | 6.2 | donjon-items-atlas.webp | atlas des trophées
- [ ] `objets/trophees/lucky-yarn.webp` | 6.2 | donjon-items-atlas.webp | atlas des trophées
- [ ] `objets/trophees/pearl.webp` | 6.2 | donjon-items-atlas.webp | atlas des trophées
- [ ] `objets/trophees/hat.webp` | 6.2 | donjon-items-atlas.webp | atlas des trophées
- [ ] `objets/trophees/bottle.webp` | 6.2 | donjon-items-atlas.webp | atlas des trophées
