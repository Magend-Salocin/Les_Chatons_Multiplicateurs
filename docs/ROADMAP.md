# Feuille de route

Mise à jour le 18 décembre 2026, version 0.10.0. Le détail de ce qui a été livré est dans le [journal des versions](../CHANGELOG.md).

## État actuel

Prototype jouable sur téléphone, diffusé sur GitHub Pages, en jeu solo avec un profil de sauvegarde par chaton. Il s'installe sur l'écran d'accueil et se joue hors ligne.

| Domaine | Contenu en jeu |
|---|---|
| Villages | Village des Chatons (place, marché et trois boutiques, taverne, salle de classe, Atelier des Mosaïques) et Port des Moustaches (taverne, boutique), ouvert après le premier Arbre à Chat terminé |
| Donjons | Arbre à Chat avec son annexe le Jardin des Croquettes (11 salles), Épave du Grand Thon (10 salles), sans boutique : on s'équipe au village. Le chaton entre dans la salle avant que son action s'affiche. Déplacement libre, donjons refaisables sans limite, pièces divisées par deux après le premier passage réussi |
| Histoire | Arc 1 en 5 chapitres, arc 2 en 4 chapitres, conversations de taverne, quêtes secondaires et trois quêtes du jour |
| Progression | Tables de 2 à 10 gagnées dans l'ordre, XP, badges, équipement à porter ou retirer |
| Mini-jeux | La Grande Dépixelisation : 10 mosaïques (tables 2 à 10 et révision) effacées par des souris colorées chargées de croquettes en multiplications, chacune cachant un portrait, pour gagner de l'or |
| Combat | Dé de combat, défis de multiplication, animations courtes, respect de la réduction des animations |
| Habillage | Musique et effets synthétisés, voix du chaton. Onze décors de village illustrés (places, marchés, tavernes, classe, quatre boutiques) ; le reste est en CSS ou en découpes provisoires de l'atlas |
| Installation | Application web installable (PWA), jouable hors ligne après une première visite, mise à jour en arrière-plan. Seuls les fichiers du jeu sont publiés |
| Qualité | 40 tests automatisés (`node --test tests/game.test.js`) |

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
| Vérifier l'économie avec les donjons refaisables | Humain puis code | Pas d'accumulation de pièces trop rapide. Sinon, ajuster le partage par deux ou les prix |
| Corriger les problèmes relevés | Code | Tests à jour, nouvelle version publiée |
| Compléter l'adresse postale de la page À propos | Humain | Mentions légales complètes avant diffusion publique |

### J2. Lore validé et reporté dans le jeu

Objectif : figer le lore pour écrire la suite sans contradiction.

| Tâche | Qui | Critère de fin |
|---|---|---|
| Trancher Q3, Q4, Q8, Q10, Q11 et Q13 de [QUESTIONS.md](lore/QUESTIONS.md) | Humain | Plus de question ouverte |
| Reporter les quatre écarts listés dans [QUESTIONS.md](lore/QUESTIONS.md) (Milo et les calculs, « moussaillon », textes accordés chaton ou chatonne, lanterne temporaire) | Code | Textes de [src/data.js](../src/data.js) alignés |
| Ajouter les éléments validés absents du jeu : Riton, Ariane, Biscotte et Docteur Ronron au village | Code | Personnages et conversations en jeu |
| Supprimer le brouillon [lore/brouillon.md](lore/brouillon.md) | Humain | Fichiers thématiques validés |

### J3. Visuels

Objectif : remplacer les visuels provisoires. Liste et prompts dans [style/prompts-images.md](style/prompts-images.md).

| Tâche | Qui | Critère de fin |
|---|---|---|
| Générer les images restantes : vignettes des lieux, PNJ, ennemis, salle de l'Épave, atlas d'objets, trophées | Humain (générateur d'images) | Fichiers aux chemins indiqués |
| Étendre `ROOM_IMAGE` et `SPRITE_KINDS` de [src/views/dungeon.js](../src/views/dungeon.js) à l'Épave | Code | Chaque donjon a son décor |
| Brancher chaque image sur son emplacement `data-art-slot` | Code | Plus de découpe provisoire visible |

### J4. Arc 3 : la Forêt Interdite

Objectif : troisième région, sur le modèle du Port. Dépend de J2 pour la répartition des tables (Q10).

| Tâche | Qui | Critère de fin |
|---|---|---|
| Écrire l'arc : chapitres, conversations, quêtes, PNJ | Humain puis code | Scénario ajouté à [lore/05-scenario.md](lore/05-scenario.md) |
| Créer le lieu, son accès et sa taverne | Code | Accessible après l'arc 2 |
| Créer le donjon et le boss, le Gardien Mousseux | Code | Donjon jouable, tables 7 et 8 |
| Récompense de fin d'arc : une Pelote et une page du Livre des Multiplications | Code | Visible dans le journal |

### J5. Systèmes à définir

Chaque point demande d'abord une décision de conception, puis un document dans `systemes/`.

| Sujet | Question à trancher |
|---|---|
| Alliés PNJ temporaires | Quand un PNJ vient-il aider (combat difficile, énigme) et que fait-il ? Pistes dans [lore/07-pistes.md](lore/07-pistes.md) |
| Métiers | Les métiers restent-ils décoratifs ou donnent-ils un effet ? |
| Carnet du héros | Faut-il un journal qui se remplit seul (histoires, tables, personnages, Pelotes) ? |

### Plus tard

Arcs 4 à 6 : Collines des Moulins, Montagnes des Bâtisseurs, Grande Bibliothèque et final avec le Roi des Souris. Ordre et boss dans [lore/05-scenario.md](lore/05-scenario.md).

## Ordre conseillé

1. J1, pour tester ce qui existe avant d'ajouter du contenu.
2. J2 en parallèle, car il ne demande que des décisions et des changements de texte.
3. J5, au moins les alliés PNJ, pour pouvoir les intégrer dès l'arc 3.
4. J4.
5. J3 au fil de l'eau, quand les images sont prêtes.

## Décisions déjà prises

- Jeu solo, un profil par chaton (15 décembre 2026).
- Après un K.-O., le chaton garde ses gains et la mission recommence depuis l'entrée (15 décembre 2026).
- Donjons refaisables sans limite, équipement acheté une seule fois (16 décembre 2026, version 0.4.0).
- On avance sur le gameplay ; les images finales remplaceront les emplacements `data-art-slot` plus tard (15 décembre 2026).
- Hébergement sur GitHub Pages ; seuls les fichiers du jeu sont publiés (16 décembre 2026, version 0.5.0).
- Jeu installable et jouable hors ligne ; les sauvegardes restent dans le localStorage (16 décembre 2026, version 0.5.0).
- Pas de boutique dans les donjons : on s'équipe au village (16 décembre 2026, version 0.7.0).
- Le Port des Moustaches ouvre après le premier Arbre à Chat terminé, et non plus avec la table de 5 (16 décembre 2026, version 0.7.0).
- Rouille-Poil s'installe au village dès l'arc 1 avec l'Atelier des Mosaïques. Après un pixel, une souris reste sur place et cherche le suivant (règle A). (17 décembre 2026, version 0.8.0).
- Mosaïques : les charges de croquettes en multiplications remplacent le comptage avant la partie, et chaque mosaïque cache un portrait. Pas d'échec possible : l'enjeu est de ne gaspiller aucune croquette (17 décembre 2026, version 0.9.0).
- Mosaïques : défaite si les 4 terriers sont pris par des souris coincées, pour que les mauvais choix comptent. Plus de rappel de souris. Un essai à 2 terriers a été jugé trop dur (18 décembre 2026, version 0.10.0).
