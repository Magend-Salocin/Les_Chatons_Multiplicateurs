# Feuille de route

Mise à jour le 31 décembre 2026, version 0.118.0. Le détail de ce qui a été livré est dans le [journal des versions](../CHANGELOG.md).

## État actuel

Prototype jouable sur téléphone, diffusé sur GitHub Pages, en jeu solo avec un profil de sauvegarde par chaton. Il s'installe sur l'écran d'accueil et se joue hors ligne.

| Domaine | Contenu en jeu |
|---|---|
| Villages | Sept villages au plan illustré, reliés par la carte du royaume : Village des Chatons (place, marché et trois boutiques, taverne, salle de classe, Atelier des Mosaïques), Port des Moustaches (taverne, Quai de chargement, ouvert par la table de 5), Épave du Grand Thon, Collines des Moulins, Forêt Interdite, Montagnes des Bâtisseurs et Grande Bibliothèque, chacun ouvert par le donjon précédent. Chaque village après le premier a un marché de deux boutiques (soins et équipement) et un lieu de mini-jeu ouvert par un chapitre ; Restaurant des Moustaches dans les sept villages |
| Donjons | Sept donjons de 10 ou 11 salles : Arbre à Chat avec le Jardin des Croquettes, Crique des Moustaches, Épave du Grand Thon, Moulin des Engrenages, Sanctuaire des Racines, Grands Ouvrages et Archives de la Grande Tricoteuse (révision de toutes les tables). Pas de boutique : on s'équipe au village. Déplacement libre, salles ouvertes chapitre par chapitre. Donjons refaisables sans limite, pièces divisées par deux après le premier passage réussi |
| Histoire | Arcs 1 à 7 jusqu'à la fin de l'aventure (réconciliation avec le Roi des Souris, Fête des étoiles), conversations de taverne, quêtes secondaires, missions de calcul et quêtes du jour par village. Les textes des arcs 4 à 7 sont provisoires |
| Progression | Tables de 2 à 10 gagnées dans l'ordre, XP, badges, équipement à trois emplacements (arme, protection, porte-bonheur) avec un catalogue par arc, Carnet du héros |
| Systèmes | Compétence active par métier, 15 alliés PNJ liés à des chapitres |
| Mini-jeux | La Grande Dépixelisation (14 mosaïques), la Cargaison de Pelotes (8 chargements), le Relais des Coursiers (10 tournées), la Pluie de Croquettes (16 niveaux et 2 parties sans fin), la Patrouille du Chaton (4 routes, 3 difficultés), le Restaurant des Moustaches, la partie de cartes contre les marchands, la Maison du Chaton (4 pièces, 12 invités, 36 meubles), le Perroquet messager (10 livraisons), le Salon des Énigmes (50 énigmes et 4 bonus, voir l'[étude Layton](../src/minijeux/enigmes-etude-layton.md)) |
| Combat | Dé de combat, défis de multiplication, animations courtes, respect de la réduction des animations |
| Habillage | Musique et effets synthétisés, un morceau par village, taverne, donjon et mini-jeu, jukebox dans les tavernes, voix du chaton. Onze décors de village illustrés, portraits de tous les PNJ, vignettes du marché et de la taverne. Tous les ennemis et tous les taverniers sont illustrés. L'Épave du Grand Thon a son décor de salle ; les autres donjons partagent celui de l'Arbre à Chat |
| Installation | Application web installable (PWA), jouable hors ligne après une première visite, mise à jour en arrière-plan. Seuls les fichiers du jeu sont publiés |
| Équilibrage | Simulateur d'économie (`node tools/simuler_economie.js`) : avec l'équipement de son arc, 70 à 80 % de missions réussies sans soin, au moins 95 % avec deux soins ([economie.md](systemes/economie.md)) |
| Qualité | 178 tests automatisés (commande dans le README) |

## Livré le 25 décembre 2026 : rééquilibrage des villages

Plan [2026-12-24-reequilibrage-villages.md](plans/2026-12-24-reequilibrage-villages.md), compte rendu [2026-12-25.md](comptes-rendus/2026-12-25.md). Versions 0.57.0 à 0.64.0 : simulateur, équipement à trois emplacements, deux boutiques par village, ennemis rééquilibrés, lieux de mini-jeux par village, nouveaux niveaux. À relire : noms, textes et prix provisoires listés dans le compte rendu ; à tester avec des enfants : difficulté des arcs.

## Livré le 16 décembre 2026

| Version | Changements |
|---|---|
| 0.5.0 | Jeu installable et jouable hors ligne (PWA). Publication limitée aux fichiers du jeu. Dossier `docs/` rangé et nouvelle feuille de route. [Guide](archive/guide-pwa-hors-ligne-github-pages.md) pour reproduire la PWA sur un autre projet |
| 0.6.0 | Page À propos : hébergeur GitHub Pages indiqué, cache hors ligne expliqué |
| 0.7.0 | Le chaton entre dans la salle avant que l'action s'affiche. Plus de boutique dans les donjons. Port ouvert après le premier Arbre à Chat terminé |

## Jalons

Les jalons sont indépendants, sauf mention contraire. L'ordre conseillé est donné en fin de document.

### J1. Version stable 1.0

Objectif : une version que des enfants peuvent utiliser sans accompagnement.

| Tâche | Qui | Critère de fin |
|---|---|---|
| Essai sur téléphone réel (Android et iOS si possible) | Humain | Parcours complet sans blocage ni débordement |
| Installer le jeu sur téléphone et le lancer en mode avion | Humain | Le jeu démarre hors ligne, une nouvelle version arrive au lancement suivant |
| Séance de jeu avec des enfants de 7 à 10 ans | Humain | Notes sur la difficulté, la lecture des textes et la durée d'une session |
| Vérifier l'économie sans limite de passages | Humain puis code | Pas d'accumulation de pièces trop rapide. Sinon, ajuster le partage par deux ou les prix |
| Corriger les problèmes relevés | Code | Tests à jour, nouvelle version publiée |
| Compléter l'adresse postale de la page À propos | Humain | Mentions légales complètes avant diffusion publique |

### J2. Aligner le jeu sur le lore de référence

Objectif : un jeu fidèle aux fichiers b_ de [lore/](lore/README.md). Liste détaillée des écarts dans [QUESTIONS.md](lore/QUESTIONS.md), section « À reporter dans le jeu ». Chaque étape est une version.

| Étape | Tâche | Qui | Critère de fin |
|---|---|---|---|
| J2.0 | Trancher Q11, Q14 à Q17 de [QUESTIONS.md](lore/QUESTIONS.md) | Humain | Fait le 18 décembre (0.14.0) |
| J2.1 | Textes : Milo et les pelotes, phare et Pince-d'Or, perle pour la soupe, rumeur du marché et Au-delà de l'Arbre à Chat dites par la vieille chatte, chapeau chapardé, « moussaillon » | Code | Fait en 0.12.0 |
| J2.2 | Choix chaton ou chatonne au profil, textes accordés | Code | Fait en 0.13.0 |
| J2.3 | Règles : port ouvert par la table de 5 ; un passage réussi par jour et par donjon, nouvel essai possible après un K.-O. ; Gardien sur trois journées ; message de retour après K.-O. ; seul le Couloir des Pelotes ouvert avant « La pelote porte-bonheur » ; Milo tient l'Atelier des Mosaïques ; noms Mamie Mitaine et Matelot Bigorneau | Code | Fait en 0.15.0 |
| J2.4 | Arc 1 en 7 chapitres : « Les premières cachettes » et « Les mécanismes oubliés », passé du Roi au combat, pages du Trésor Royal, badges (dont ceux des tables accordés, avec conversion des sauvegardes), partie des Pelotes rendue, Biscotte et Docteur Ronron, conversations et quêtes secondaires manquantes | Code | Fait en 0.16.0, 0.17.0 et 0.18.0 |
| J2.5 | Arc 2 : Grotte aux Perles, cabine du Crabe, nid de la Mouette et cachette de Pince-d'Or au port, hors de l'Épave ; transition « Le navire disparu » ; phare qui montre au loin la Forêt ; bibliothèque de Madame Page au village | Code | Fait en 0.19.0 |
| J2.6 | Carnet du héros et récompenses narratives des tables | Code | Fait en 0.20.0 |
| J2.7 | Supprimer le brouillon lore/brouillon.md | Humain | Fait en 0.74.0 |

### J3. Visuels

Objectif : remplacer les visuels provisoires. Liste et prompts dans [style/prompts-images.md](style/prompts-images.md).

| Tâche | Qui | Critère de fin |
|---|---|---|
| Générer les images restantes avec le skill `generer-images` (ChatGPT dans Chrome), dans l'ordre de [style/file-images.md](style/file-images.md) : PNJ, ennemis, marchands, puis vignettes, salles, atlas d'objets, trophées | Code, avec le compte ChatGPT de l'utilisateur | Fichiers aux chemins indiqués |
| Étendre `ROOM_IMAGES` et `SPRITE_KINDS` de [src/views/dungeon.js](../src/views/dungeon.js) aux autres donjons | Code | Chaque donjon a son décor |
| Brancher chaque image sur son emplacement `data-art-slot` | Code | Plus de découpe provisoire visible |

### J4. Arc 3 : l'Épave du Grand Thon

Objectif : l'Épave devient un arc à part, après le port. Dépend de J2.5.

| Tâche | Qui | Critère de fin |
|---|---|---|
| Écrire les dialogues des trois chapitres, du vieux mousse et d'Octave | Humain puis code | Réécrits en 0.42.0 ; relecture humaine à faire |
| Réorganiser le donjon : caisses du Grand Thon, mécanisme noyé, Octave | Code | Fait en 0.27.0 : village « Épave du Grand Thon » (ouvert par le phare rallumé), donjon `grand-thon` de 10 salles, chapitres des tables 6 et 7 puis Octave |
| Récompenses : plan d'invention, piste vers les Collines | Code | Entrées du Carnet faites en 0.27.0. Octave donne le plan d'invention depuis 0.42.0 |

### J5. Arcs 4 à 7

Collines des Moulins (tables 7 et 8, Grand Grincheux), Forêt Interdite (8 et 9, Gardien Mousseux), Montagnes des Bâtisseurs (9 et 10, Rocambole), Grande Bibliothèque (révision, final). Trame dans [b_scenario.md](lore/b_scenario.md).

| Tâche | Qui | Critère de fin |
|---|---|---|
| Villages, donjons, chapitres, quêtes, alliés et Carnet des quatre arcs | Code | Fait en 0.44.0 à 0.47.0 |
| Relire les textes, les récompenses et la force des ennemis (commentaires « provisoire » dans [src/data.js](../src/data.js)) | Humain puis code | Textes validés, commentaires retirés |
| Valider les personnages inventés là où le lore était muet : Maître Rocaille, Dame Sépia, Père Sureau, Filou, les Radicelles, le Ver gourmand | Humain | Noms gardés ou remplacés |
| Corriger le chapitre 1 de la Bibliothèque, prêt à réclamer si le joueur ouvre une salle de page avant de l'accepter (défaut général des quêtes de fouille) | Code | Fait en 0.50.0 |

### J6. Systèmes à définir

Chaque point demande d'abord une décision de conception, puis un document dans `systemes/`.

| Sujet | Question à trancher |
|---|---|
| Alliés PNJ temporaires | Fait en 0.30.0 : alliés sur des chapitres précis, une aide par passage du donjon ([allies.md](systemes/allies.md)). Textes des 8 premiers relus en 0.42.0 ; ceux des arcs 4 à 7 sont provisoires |
| Métiers | Fait en 0.29.0 : une compétence active par métier, une fois par passage du donjon, rôles variés ([metiers.md](systemes/metiers.md)). Le Plan a désormais un brouillard. Reste à valider les valeurs et le brouillard au test avec des enfants |

## Ordre conseillé

1. J1, pour tester ce qui existe avant d'ajouter du contenu.
2. J2 dans l'ordre des étapes, en parallèle de J1. J2.1 ne dépend d'aucune décision.
3. J4 et J5 : relecture des textes et des valeurs provisoires.
4. J6 avant l'arc 4 pour les alliés PNJ.
5. J3 au fil de l'eau, quand les images sont prêtes.

## Décisions déjà prises

- Jeu solo, un profil par chaton (15 décembre 2026).
- Après un K.-O., le chaton garde ses gains et la mission recommence depuis l'entrée (15 décembre 2026).
- Donjons refaisables sans limite, équipement acheté une seule fois (16 décembre 2026, version 0.4.0). Remplacé le 18 décembre (0.15.0) : un passage réussi par jour. Remplacé le 25 décembre (0.69.0) : de nouveau sans limite.
- On avance sur le gameplay ; les images finales remplaceront les emplacements `data-art-slot` plus tard (15 décembre 2026).
- Hébergement sur GitHub Pages ; seuls les fichiers du jeu sont publiés (16 décembre 2026, version 0.5.0).
- Jeu installable et jouable hors ligne ; les sauvegardes restent dans le localStorage (16 décembre 2026, version 0.5.0).
- Pas de boutique dans les donjons : on s'équipe au village (16 décembre 2026, version 0.7.0).
- Le Port des Moustaches ouvre après le premier Arbre à Chat terminé, et non plus avec la table de 5 (16 décembre 2026, version 0.7.0). Remplacé le 18 décembre : retour à la table de 5.
- Rouille-Poil s'installe au village dès l'arc 1 avec l'Atelier des Mosaïques (remplacé le 18 décembre : Rouille-Poil vit dans les Collines, Milo tient l'atelier). Après un pixel, une souris reste sur place et cherche le suivant (règle A). (17 décembre 2026, version 0.8.0).
- Mosaïques : les charges de croquettes en multiplications remplacent le comptage avant la partie, et chaque mosaïque cache un portrait. Pas d'échec possible : l'enjeu est de ne gaspiller aucune croquette (17 décembre 2026, version 0.9.0).
- Mosaïques : défaite si les 4 terriers sont pris par des souris coincées, pour que les mauvais choix comptent. Plus de rappel de souris. Un essai à 2 terriers a été jugé trop dur (18 décembre 2026, version 0.10.0).
- Les fichiers [b_chronologie.md](lore/b_chronologie.md), [b_scenario.md](lore/b_scenario.md) et [b_ty.md](lore/b_ty.md) sont la référence du lore et l'emportent sur le jeu. Ordre des régions : Port, Épave (arc à part), Collines, Forêt, Montagnes, Bibliothèque. Le donjon se réinitialise chaque jour (18 décembre 2026, version 0.11.0).
- Plus de question de lore ouverte : noms (Mamie Mitaine, Matelot Bigorneau, Père Hublot), Milo à l'Atelier des Mosaïques, arrivée des nouveaux habitants, un passage réussi par jour avec nouvel essai après un K.-O., badges accordés (18 décembre 2026, version 0.14.0).
- Épave du Grand Thon : un village à part sur la carte, ouvert par le phare rallumé, pas un second donjon du Port (19 décembre 2026, version 0.27.0).
- Alliés PNJ : combat, calculs et exploration. Métiers : une compétence active par métier (19 décembre 2026).
