---
name: generer-images
description: Génère les images du jeu une par une avec ChatGPT dans Chrome (extension Claude in Chrome), puis les détoure, les enregistre et les branche dans le jeu. À utiliser quand l'utilisateur demande de générer, produire ou continuer les images ou visuels, ou de reprendre la file d'images de la roadmap (J3).
---

# Générer les images du jeu avec ChatGPT

La file d'attente est [docs/style/file-images.md](../../../docs/style/file-images.md) : on prend les cases non cochées dans l'ordre. Les prompts sont dans [docs/style/prompts-images.md](../../../docs/style/prompts-images.md).

## Avant de commencer

1. Charger les outils Chrome en un seul appel ToolSearch : `tabs_context_mcp`, `tabs_create_mcp`, `navigate`, `computer`, `find`, `file_upload`, `javascript_tool`, `browser_batch`, `tabs_close_mcp`.
2. `tabs_context_mcp` avec `createIfEmpty: true`, puis travailler dans un onglet du groupe. Si l'extension ne répond pas, le dire et s'arrêter.
3. Le compte ChatGPT de l'utilisateur doit déjà être connecté. Ne jamais saisir d'identifiants.

## Pour chaque image

1. **Nouvelle conversation** : naviguer vers `https://chatgpt.com/`. Une conversation par image, pour que ChatGPT ne dérive pas du style.
2. **Référence** : `find` « hidden file input for photos » puis `file_upload` de l'image de référence indiquée dans la file (dossier `assets/visuel/game/atlas-metiers/`, chemin absolu). Ne jamais cliquer sur le bouton d'ajout de fichier (sélecteur natif).
3. **Prompt**, sur une seule ligne (un retour à la ligne envoie le message), dans cet ordre :
   - « Génère une image. » ;
   - le bloc de style commun de prompts-images.md ;
   - « Reprends exactement le trait, les proportions, le niveau de détail et le cadrage de l'image de référence jointe, mais avec un tout autre personnage. » ;
   - le prompt de la section (3 pour PNJ, 4 pour ennemis), avec `[PERSONNAGE]` ou `[ENNEMI]` remplacé par la ligne du fichier ;
   - « Format carré. »
4. Cliquer dans la zone « Demander à ChatGPT », taper, vérifier par capture, puis cliquer sur le bouton d'envoi.
5. **Attendre** par paliers de 10 secondes (jusqu'à environ 3 minutes) puis faire une capture.
6. **Limite atteinte** (compte gratuit : environ 5 images par jour, la dernière demande peut en donner deux ; ChatGPT indique l'heure de reprise le lendemain) : si ChatGPT répond qu'il ne peut plus générer d'image (limite, quota, « réessayez plus tard », offre payante), s'arrêter là, fermer l'onglet et rendre compte. Ne pas contourner, ne pas changer de compte.
7. **Télécharger** l'image générée avec `javascript_tool` :
   ```js
   const img = Array.from(document.querySelectorAll('main img')).find(i => /^Image générée/.test(i.alt));
   const blob = await fetch(img.src).then(r => r.blob());
   const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'NOM.png';
   document.body.appendChild(a); a.click(); a.remove(); ({ type: blob.type, size: blob.size })
   ```
   Le fichier arrive dans `%USERPROFILE%/Downloads`.
8. **Vérifier** l'image avec Read : style proche de la référence, aucun texte, personnage conforme. Si elle ne va pas, une seule nouvelle tentative dans la même conversation avec une consigne précise, sinon passer à la suivante et le signaler.

## Intégration dans le jeu

1. Déplacer le téléchargement vers `assets/visuel/game/<dossier>/source/NOM.png` (la source, non publiée).
2. Détourer : `python tools/detour_cutouts.py assets/visuel/game/<dossier>/source <scratchpad>/<dossier> "NOM.png"`.
3. Recadrer sur le dessin et réduire à 648 px de haut :
   ```python
   im = Image.open("<scratchpad>/<dossier>/NOM.webp").convert("RGBA"); im = im.crop(im.getbbox())
   im = im.resize((round(im.width * 648 / im.height), 648), Image.LANCZOS)
   im.save("assets/visuel/game/<dossier>/NOM.webp", "WEBP", quality=90, alpha_quality=100, method=6)
   ```
   Regarder le résultat avec Read.
4. Brancher selon la colonne « branchement » de la file :
   - `villagerPortraits[...]` : entrée dans `villagerPortraits` de `src/data.js` ;
   - `enemies.<id>.image` : champ `image` de l'ennemi dans `src/data.js` (la vue de combat l'affiche à la place de l'emoji) ;
   - `portrait` d'une boutique, de la taverne, de la classe ou de l'atelier : remplacer le chemin de la découpe de l'atlas.
   Un nouveau dossier d'images doit être ajouté à `SITE_FILES` de `tools/build_site.py` (fichiers du dossier seulement, pas `source/`).
5. Cocher la case dans file-images.md et passer à l'image suivante.

## Après la série

1. `node --test tests/game.test.js` (un test vérifie que chaque image branchée existe).
2. Fermer les onglets créés.
3. Un seul commit pour la série, avec la règle du projet : version mineure, entrée CHANGELOG, a-propos.html, en-tête de la roadmap.
4. Rendre compte : images faites, image ratée ou refusée, limite atteinte ou non.
