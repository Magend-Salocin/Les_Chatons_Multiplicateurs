# Musique

La musique est synthétisée dans le navigateur, sans fichier audio. Elle suit l'interrupteur « Musique » du menu.

| Fichier de `src/sound/` | Rôle |
|---|---|
| `core.js` | Moteur, réverbération, notes et percussions |
| `sequencer.js` | Lit les partitions. Leur écriture est expliquée en tête du fichier |
| `instruments.js` | Instruments partagés : `violon`, `violoncelle`, `cordes`, `piano`, `harpe`, `flute`, `cor`… |
| `soundtracks/lieux.js` | Villages, école, carte du royaume |
| `soundtracks/tavernes.js` | Une taverne par village |
| `soundtracks/donjons.js` | Donjons et combats contre les gardiens |
| `soundtracks/*.js` (les autres) | Village des Chatons, Arbre à Chat, combats, boutiques et mini-jeux |

## Quel morceau joue

`currentMusicTrack()` dans [app.js](../../src/app.js) choisit, dans cet ordre :

1. le mini-jeu ouvert dans sa propre page ;
2. le combat (`gardien` contre un gardien de donjon, `combat` sinon) ou le marchandage ;
3. le donjon ;
4. à la taverne, le morceau choisi au jukebox ;
5. la carte du royaume (`voyage`) ;
6. la partie de cartes, la taverne, la boutique, l'école ou le lieu de mini-jeu ;
7. le thème du village : place, marché, plan et autres onglets.

Les morceaux d'un village sont dans son champ `music` (`square`, `tavern`, `dungeon`) de [data.js](../../src/data.js).

Un morceau reprend au début de la mesure où il s'était arrêté, tant que la page n'est pas rechargée.

## Ajouter un morceau

1. L'écrire dans un fichier de `soundtracks/`. `voices` associe un instrument à chaque partie ; `second` reprend la mélodie un passage sur deux.
2. Pour un nouveau fichier, l'ajouter dans [index.html](../../index.html) et dans la liste de [index.js](../../src/sound/index.js).
3. L'ajouter à `jukebox` dans `data.js`. `villageId` le cache tant que ce village est fermé.
4. Lancer `node --test tests/game.test.js` : une partie trop courte ou trop longue est signalée.

`level` règle le volume d'un morceau (1 par défaut). Tous doivent sembler aussi forts les uns que les autres.
