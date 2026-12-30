# La Forge de Brindille

Mini-jeu autonome : [src/minijeux/forge/](../../src/minijeux/forge/). Règles dans `rules.js` (le code fait foi), dessin et commandes dans `game.js`.

L'enfant forge un objet tiré au sort parmi trois (poisson porte-bonheur, cuillère de Moustache, griffe d'aventurier), jamais deux fois le même de suite.

## Les cinq étapes

| Étape | Geste | Note sur 100 |
| --- | --- | --- |
| Chauffer | Tenir le soufflet, puis sortir l'acier à partir de 780 °C | 100 entre 780 et 900 °C, 75 au-dessus, −20 chaque fois que l'acier brûle (950 °C) |
| Marteler | Frapper quand le curseur passe au milieu, sur les trois parties | Moyenne des coups : parfait 100, bien 75, raté 40, trop froid 20 |
| Tremper | Une multiplication (table de 2 à 5, multipliée par 3 à 9), trois réponses | 100 si elle est juste, 40 sinon ; le bon calcul est montré |
| Adoucir | Tenir le soufflet et relâcher entre 220 et 300 °C | 100, −25 par surchauffe |
| Polir | Frotter la pièce, ou toucher le bouton | 100 |

Un coup refroidit l'acier de 40 °C. Sous 560 °C, le marteau ne fait presque rien : il faut réchauffer. Aucune erreur ne bloque la partie.

Étoiles selon la moyenne : 3 dès 88, 2 dès 70, 1 sinon.

## Sons

Soufflet tant qu'on le tient, clochette à la bonne chaleur, enclume plus claire quand le coup est parfait, vapeur de la trempe, chiffon. Le bouton 🔊 coupe les effets ; le réglage est partagé avec le jeu.

## Limites

Pas de récompense ni de sauvegarde. Au clavier, Espace ou Entrée maintenue actionne le soufflet.
