# Le Restaurant des Moustaches (prototype)

Mini-jeu autonome de gestion d'un restaurant : [src/minijeux/taverne/](../../src/minijeux/taverne/). Il s'appelait « La Taverne des Moustaches » ; le dossier, l'identifiant `taverne` et la clé de sauvegarde gardent l'ancien nom pour ne perdre aucune partie. C'est un lieu de la place et de la carte de chaque village, séparé de la taverne (histoires, quêtes, jukebox). Il ouvre après un chapitre :

| Village | Restaurant | Hôte | Chapitre à rendre |
|---|---|---|---|
| Village des Chatons | Le Restaurant des Moustaches | Tavernier Moustache | « La pelote porte-bonheur » |
| Port des Moustaches | Le Restaurant du Phare | Capitaine Barbe-Grise | « Le crabe de la cabine » |
| Épave du Grand Thon | La Cantine du Grand Thon | Coquillette la cuisinière | « Le mécanisme noyé » |
| Collines des Moulins | Le Restaurant du Moulin | Gustave le meunier | « Les souris bricoleuses » |
| Forêt Interdite | La Marmite des Racines | Père Sureau le jardinier | « Le pont des anciens » |
| Montagnes des Bâtisseurs | La Table des Cimes | Flocon | « Le passage des hauteurs » |
| Grande Bibliothèque | Le Café des Archives | Dame Sépia | « Le secret d'Ariane » |

Noms, hôtes, textes des cartes et chapitres : `villages` de l'entrée `taverne` dans [launcher.js](../../src/minijeux/launcher.js). Une conversation annonce chaque ouverture, sauf au Village des Chatons (`*-kitchen` dans `src/data.js`).

La page s'ouvre directement sur la préparation du jour ; la partie se crée seule à la première visite. La partie est la même partout ; seul l'accueil du jour 1, dans la bulle de conseil, change (`hote=` dans l'adresse, texte provisoire). « Recommencer à zéro », en bas de la préparation, efface la partie après confirmation. La page se joue aussi seule dans un navigateur.

## Lien avec le jeu principal

- **Une partie par profil.** Le lanceur passe le profil après le `#` de l'adresse (`index.html#profil=<id>&hote=<hôte>`). La partie est gardée dans `localStorage`, clé `taverne-des-moustaches:<id>`. Ouverte seule, la page utilise la clé `taverne-des-moustaches`.
- **Or pour le héros.** À chaque bilan, la page envoie au jeu `{ game: "taverne", type: "day-complete", day, served, eventWon }` par `postMessage`. Le jeu verse l'or, sauvegarde, puis répond `{ type: "reward", gold, hero }`. La page l'affiche dans le bilan. Les messages ne sont acceptés que de la même origine et de la fenêtre du mini-jeu.
- **Montant** (`tavernReward` dans [launcher.js](../../src/minijeux/launcher.js)) : 5 pièces plus 1 par client servi, 20 au plus, et 5 de plus si l'événement du jour est réussi. Dès la deuxième journée de restaurant du même jour calendaire, la moitié (arrondie au-dessus), comme les autres mini-jeux rejoués. Le compteur est `player.tavernRewards = { date, count }`.
- Une journée annulée en pause n'envoie rien.
- Quitter pendant le service met la journée en pause et demande une confirmation : elle serait annulée.

## Fichiers

| Fichier | Rôle |
|---|---|
| `data.js` | Recettes, clients, employés, niveaux du restaurant, matériel, événements, objectifs. L'équilibrage se fait ici. |
| `rules.js` | Règles de gestion sans DOM : achats, bonus, commandes, paiement, bilan, objectifs, sauvegarde. |
| `service.js` | Service en temps réel sans DOM : arrivées, patience, feux, comptoir, souris, caisse. |
| `fx.js` | Chats et salle dessinés en CSS, effets (plats qui volent, arrivée des clients, pièces qui rejoignent la caisse, nombres du bilan). Confettis pour une journée parfaite ou un événement réussi, avec [fx.js](../../src/minijeux/fx.js) des mini-jeux. |
| `ui.js` | Écrans, navigation et boucle d'animation. |

Tests : `node --test tests/taverne.test.js` (dont une journée complète jouée par un robot).

## Habillage

La page suit le thème « Les Échoppes de la Guilde », comme la forge : auvent brun, enseigne avec le nom de l'écran, bulle avec le portrait de l'hôte (`HOST_PORTRAITS` dans `data.js`). Les éléments communs sont dans [echoppe.css](../../src/minijeux/echoppe.css), la salle, la cuisine et les fenêtres dans `taverne/styles.css`. Les plats, les ingrédients et le matériel sont encore des emojis.

Un nouvel hôte demande une entrée dans `HOST_PORTRAITS` ; sans elle, le portrait de Moustache s'affiche.

## Une journée

1. **Préparation** : menu (3 à 6 plats selon le niveau), ingrédients, employés, améliorations.
2. **Service** : un client s'assoit toutes les 3 à 6 s tant qu'une table est libre. Le joueur touche le client (❗) pour prendre la commande, touche une recette pour la cuire sur un feu libre (une portion à la fois), touche le plat sur le comptoir puis le client.
3. **Caisse** : si la commande compte 2 ou 3 portions, le joueur calcule `portions × prix` parmi trois réponses. Une bonne réponse rapporte une pièce par portion.
4. **Bilan** : chiffre d'affaires, pourboires, dépenses (ingrédients achetés dans la journée, salaires), réputation, événement, expérience.
5. **Amélioration**, puis jour suivant.

Annuler une journée en pause ne coûte rien : le service travaille sur une copie et l'état n'est modifié qu'au bilan.

## Règles chiffrées

| Règle | Valeur |
|---|---|
| Patience de base | 34 s × personnalité du client × (1 + Félix + clochette). Elle baisse moitié moins vite avant la prise de commande, qui rend 15 % de la jauge. |
| Note du service | Patience restante au moment de servir : plus de 55 % parfait, plus de 25 % correct, sinon lent. |
| Pourboire | Prix × 0 / 10 / 20 % selon la note × personnalité × (1 + Plume + lanternes), × 1,2 pour un habitué. |
| Réputation | +1 par client parfait (+1 avec le piano dès que le service est correct), +1 par souris chassée, −2 par client parti. |
| Mauvais plat | −15 % de patience, le plat reste sur le comptoir. |
| Clients par jour | 4 + jour, plafonné par le niveau (7, 10, 13, 16), plus les invités d'un événement. |
| Habitués | Un client servi parfaitement revient deux fois plus souvent le lendemain (⭐ devant son nom). |
| Souris | Toutes les 25 à 45 s ; non chassée en 5 s, elle vole un ingrédient d'une famille en stock. |
| Tables sales | Touchées par le joueur, nettoyées en 1,5 s par Félix, ou en 8 s par Moustache pour que la journée ne bloque jamais. |
| Blocage | Avec moins de 3 ingrédients et pas de quoi payer un panier, Bernique offre un ingrédient de chaque famille. |
| Salaires | 3 pièces par niveau d'employé et par jour, payés au bilan dans la limite des pièces disponibles. |

## Ingrédients

Quatre familles : 🐟 poisson, 🌾 farine, 🥕 légumes et herbes, 🥛 lait. Une recette ne cuit que si chaque famille dont elle a besoin est en stock ; sinon le message nomme celle qui manque.

| Recette | Ingrédients | Recette | Ingrédients |
|---|---|---|---|
| Soupe Bernique | 🥕 | Thé à l'herbe à chat | 🥕 |
| Croquettes royales | 🐟🌾 | Tarte aux sardines | 🐟🌾 |
| Poisson grillé | 🐟🐟 | Brochettes de crevettes | 🐟🐟🥕 |
| Gâteau étoilé | 🌾🌾🥛 | Ragoût du Phare | 🐟🐟🥕🥛 |
| Velouté de la Crique | 🥕🥛 | Pudding des étoiles | 🌾🥛🥛 |

- **Conseil de Moustache**, par famille : clients du jour × part moyenne de cette famille dans les plats du menu × 1,6. La marge absorbe le hasard des commandes ; les restes servent le lendemain.
- **Achat** : paniers d'une famille (5 pour 9 pièces, 10 pour 17), ou « Compléter pour aujourd'hui », qui achète ce qui manque dans chaque famille à 2 pièces l'unité. Gaston réduit les deux prix.
- **Départ** : 7 🐟, 3 🌾, 3 🥕, 1 🥛, de quoi servir le premier jour avec le menu de départ. Le Grand garde-manger offre un ingrédient de chaque famille chaque matin.
- **Anciennes sauvegardes** : un stock unique est partagé entre les familles (10 donne 3, 3, 2, 2).

## Sons

La page charge le moteur du jeu ([src/sound/](../../src/sound/)) pour les effets seulement. La musique, « Violon de la taverne » ([soundtracks/taverne.js](../../src/sound/soundtracks/taverne.js)), est jouée par le jeu derrière la fenêtre tant que la page est ouverte. Les effets propres à la cuisine sont dans [effects/taverne.js](../../src/sound/effects/taverne.js) (clochette, commande, cuisson, plat prêt, service, caisse, client fâché, souris). Le bouton 🔊 coupe les effets ; le réglage est partagé avec le jeu.

## Événements

Programmés aux jours 3, 5, 7, 9, 11 et 13, puis repris dans le même ordre tous les trois jours. Pendant un événement, ses recettes sont commandées plus souvent si elles sont au menu.

| Jour | Événement | Objectif | Récompense |
|---|---|---|---|
| 3 | Concours de soupes | 5 portions de soupe | 30 🪙, 5 ⭐, Velouté de la Crique |
| 5 | Festival du poisson | 4 portions de poisson grillé | 40 🪙, 5 ⭐ |
| 7 | Arrivée de voyageurs | 8 clients (3 de plus que d'habitude) | 45 🪙, 6 ⭐ |
| 9 | Fête des Pelotes Étoilées | 3 portions de gâteau étoilé | 40 🪙, 8 ⭐, Pudding des étoiles |
| 11 | Commande de la garde royale | 6 portions de croquettes | 60 🪙, 8 ⭐ |
| 13 | Visite royale | Servir Dame Hermine (3e cliente du jour) | 80 🪙, 15 ⭐ |

## Équilibrage

Simulé avec un joueur efficace qui réagit toutes les 0,8 s : taverne chaleureuse au jour 5, toute l'équipe au jour 4, taverne étoilée vers le jour 14. Un enfant ira moins vite. À rejouer après tout changement de prix.

## Pistes

- Vraies illustrations des personnages.
- Textes et personnage de Dame Hermine à faire relire avec la bible narrative.
