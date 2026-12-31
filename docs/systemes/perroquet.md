# Le Perroquet messager

Mini-jeu de la [Maison du Chaton](maison.md) : tendre des cordes pour que Papaye, le perroquet, rebondisse jusqu'au destinataire. Il donne un usage aux pelotes d'or qui restent après les meubles. Le code fait foi : règles dans [src/minijeux/perroquet/rules.js](../../src/minijeux/perroquet/rules.js), écran dans [src/minijeux/perroquet/view.js](../../src/minijeux/perroquet/view.js).

## Déblocage

La maison terminée (douze invités contents), la liste des livraisons apparaît en haut de la Maison du Chaton.

## Déroulement

1. Toucher deux clous pour tendre une corde. Toucher la corde, ou les deux mêmes clous, pour l'enlever.
2. « Envole-toi, Papaye ! » : il quitte le perchoir, tombe et rebondit sur chaque corde.
3. S'il rate, son trajet reste en pointillés. Les cordes restent en place et les essais sont illimités.
4. Après trois essais, « Montre-moi une bonne corde » tend la solution corde par corde.

Avant le premier vol, les pointillés montrent sa chute sans corde.

| Fin du vol | Cause |
|---|---|
| Livré | Il touche le destinataire avec le colis |
| Pattes vides | Il touche le destinataire sans avoir ramassé le colis |
| Orage | Il touche un nuage |
| Sorti du ciel | Il passe sous l'écran ou sur les côtés. Il peut sortir par le haut et revenir |
| Fatigué | Le vol dure plus de 9 secondes |

## Livraisons

| Livraison | Cordes | Prix | Particularité |
|---|---|---|---|
| Mamie Mitaine | 1 | Gratuit | |
| Biscotte | 1 | Gratuit | Orage |
| Gustave | 2 | 10 | |
| Maître Rocaille | 2 | 10 | Colis à ramasser |
| Docteur Ronron | 2 | 15 | Orage |
| Père Sureau | 2 | 15 | Colis et orage |
| Mécano Miaou | 3 | 20 | Colis |
| Sylve | 3 | 20 | Colis et orage |
| Capitaine Barbe-Grise | 3 | 20 | Colis et deux orages |
| Madame Page | 4 | 20 | Colis et orage |

Total : 130 pelotes d'or. Avec les meubles des invités (300) et les [trésors](maison.md#trésors-de-papi-rabot) (360), tout acheter en demande 790 sur 930 possibles sans les énigmes bonus. Les livraisons s'achètent dans n'importe quel ordre : une livraison difficile ne bloque pas les autres.

## Gains

Une pièce-indice par première livraison. Pas de pièces d'or.

## Vol

Le vol est calculé d'un coup au départ, puis montré image par image : les mêmes cordes donnent toujours le même vol, sur tous les appareils. Le rebond suit l'angle de la corde et repart toujours avec la même force. Si l'appareil réduit les animations, le résultat s'affiche tout de suite.

## Sauvegarde

| Champ de `player` | Contenu |
|---|---|
| `parrotRoutes` | Livraisons achetées |
| `parrotDone` | Livraisons réussies |

Les pelotes restantes se calculent : total des énigmes, moins les meubles, moins les livraisons achetées. Un vol en cours n'est pas sauvegardé.

## Ajouter une livraison

Ajouter une entrée à `LEVELS` dans `rules.js`, dans un ciel de 100 × 120, avec une `solution`. [tests/perroquet.test.js](../../tests/perroquet.test.js) vérifie que la solution marche, qu'aucune livraison ne réussit avec moins de cordes et que les clous sont assez espacés pour le doigt. Changer la gravité, la force du rebond ou une taille demande de revoir toutes les livraisons.
