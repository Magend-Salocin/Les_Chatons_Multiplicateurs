# Documentation

| Dossier ou fichier | Contenu | Statut |
|---|---|---|
| [ROADMAP.md](ROADMAP.md) | Feuille de route : état actuel et jalons à venir | À jour |
| [plans/](plans/) | Plans d'exécution en autonomie, une étape par version ([rééquilibrage des villages](plans/2026-12-24-reequilibrage-villages.md)) | En cours |
| [systemes/](systemes/) | Règles de référence ([regles-de-reference.md](systemes/regles-de-reference.md)), combat, marchandage, quêtes, personnage, [garde-robe](systemes/garde-robe.md), [plans des villages et du royaume](systemes/plans.md), [mosaïques](systemes/mosaiques.md), [chargement](systemes/chargement.md), [livraison](systemes/livraison.md), [croquettes](systemes/croquettes.md), [énigmes](systemes/enigmes.md), [maison](systemes/maison.md), [cartes](systemes/cartes.md) et leur [catalogue](systemes/cartes-catalogue.md), [compétences de métier](systemes/metiers.md), [alliés PNJ](systemes/allies.md), [Taverne des Moustaches](systemes/taverne.md), [Patrouille du Chaton](systemes/patrouille.md), [Forge de Brindille](systemes/forge.md), [économie et équilibrage](systemes/economie.md) | Référence |
| [donjon/](donjon/) | Système de donjon, carte des salles, affichage d'une salle | Référence |
| [lore/](lore/) | Bible narrative et questions ouvertes ([QUESTIONS.md](lore/QUESTIONS.md)) | En cours de validation |
| [style/](style/) | Direction artistique et [prompts des images](style/prompts-images.md) à produire | Référence |
| [maquette/](maquette/) | Maquette v1 et captures du parcours donjon et quêtes | Référence visuelle |
| [comptes-rendus/](comptes-rendus/) | Comptes rendus des séances de travail, un fichier par date | Historique |
| [archive/](archive/) | Documents remplacés, gardés pour mémoire, et [guide PWA](archive/guide-pwa-hors-ligne-github-pages.md) réutilisable sur d'autres projets | Obsolète, sauf le guide |

## Règles de rangement

- En cas de conflit, le code ([src/data.js](../src/data.js), [src/game.js](../src/game.js)) fait foi, puis les documents de `systemes/` et `donjon/`.
- Un document remplacé va dans `archive/` au lieu d'être dupliqué.
- Noms de fichiers en minuscules, mots séparés par des tirets, sans espace ni accent (`systeme-donjon.md`). Les comptes rendus se nomment `AAAA-MM-JJ.md`.
- Une décision prise en séance est reportée dans le document de référence concerné et, si elle change le plan, dans la feuille de route.
