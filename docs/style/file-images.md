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

## Vignettes des lieux

Référence : le décor du lieu dans `assets/visuel/game/village/`, et non une découpe de l'atlas. Le prompt demande de reprendre le trait et la palette du décor, mais de dessiner le lieu seul en icône. Sortie : `place-{kind}.png` détouré (512 px de côté au plus) et `place-{kind}.webp` (192 px) chargé par le jeu.

- [x] `village/place-market.png` | 2 | village-market.png | `PLACE_IMAGES.market` de `src/views/village.js`
- [x] `village/place-tavern.png` | 2 | village-tavern.png | `PLACE_IMAGES.tavern`
- [ ] `village/place-classroom.png` | 2 | village-classroom.png | `PLACE_IMAGES.classroom`
- [ ] `village/place-workshop.png` | 2 | village-square.png | `PLACE_IMAGES.workshop`
- [ ] `village/place-quay.png` | 2 | port-square.png | `PLACE_IMAGES.quay`
- [ ] `village/place-travel.png` | 2 | port-square.png | `PLACE_IMAGES.travel`
