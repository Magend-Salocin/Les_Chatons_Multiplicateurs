Système de Marchandage : Les Aventures des Chatons Multiplicateurs

Marchandage
Un système où les chatons négocient avec malice, où les multiplications réussies paient, et où les échecs coûtent cher !

> **Règles de référence de la version HTML :** les prix de la section 8 sont ceux du jeu. « Acheter » fait payer le prix affiché, sans calcul. « Négocier » pose une multiplication : juste, elle enlève 20 % du prix ; fausse, elle ajoute 10 % (remise et supplément arrondis à l'entier inférieur, `GameRules.bargainPrice`). Une potion à 30 pièces coûte ainsi 30, 24 ou 33 pièces. On peut négocier dès que l'on a de quoi payer le prix réduit ; si le total dépasse ensuite la bourse, l'achat est annulé et aucune pièce n'est retirée. Seule une négociation réussie avance la quête du jour « Bonne affaire ». Le supplément au dé décrit dans les sections 2, 3 et 5 est l'ancienne règle, gardée comme piste. Le chrono de 15 secondes est facultatif et désactivé par défaut. Le calcul porte sur une table déjà gagnée par le chaton, tirée au hasard ; tant qu'il n'en a gagné aucune, c'est la table de 2. Le marchandage sert ainsi de révision.
>
> Le Village des Chatons a trois boutiques ; chaque autre village en a deux, une boutique de soins et une boutique d'équipement (liste en section 8, prix et effets calés dans [economie.md](economie.md)). Les donjons n'ont pas de boutique : on s'équipe au village avant de partir. Tous les objets de soin sont utilisables en combat. Un équipement acheté est porté tout de suite dans son emplacement (arme, protection, porte-bonheur). Les compétences de marchandage et événements décrits ci-dessous sont des idées non intégrées. Le seul bonus de boutique actuellement actif est le badge « Maître des Tables », qui réduit de 10 % le prix affiché.

> Une boutique a trois onglets : « Vente », « Dialogue » (trois questions, la réponse remplace le mot d'accueil dans la bulle du marchand, textes dans `talk` pour chaque boutique de `src/data.js`, textes provisoires) et « Mini-jeux » (ouvert une fois le Roi des Souris battu et la quête rendue).

> **Souvenirs du royaume.** Sous les trois questions, chaque marchand raconte deux ou trois souvenirs (`stories` dans `src/data.js`). Un souvenir s'ouvre quand sa quête d'histoire est rendue ; le suivant est annoncé par le nom de sa quête, sans dévoiler son sujet. Il se lit en plusieurs bulles : on retouche la question pour la suite, puis le mot d'accueil revient. Dans cet onglet, le marchand et sa bulle restent à l'écran pendant que les questions défilent. Une pastille compte les souvenirs non lus sur la boutique et sur l'onglet « Dialogue ». Un souvenir est lu quand sa dernière bulle est affichée (`player.heardStories`). Avec une ancienne sauvegarde, les souvenirs des quêtes déjà rendues sont ouverts et non lus.
>
> Ces textes sont provisoires. Ils suivent le lore, mais ajoutent des détails à valider : le grand-père de Cordage a cousu la voile du Grand Thon, une règle en cuivre marquée du symbole d'Ariane dort dans l'épave, un fil doré est pris dans un chêne de la forêt, Filou a connu un hiver de famine, le Roi des Souris consulte le Docteur Ronron. Les mystères restent ouverts : qui a construit la machine de l'Arbre à Chat, qui a inventé les premières machines, ce qui bruisse sous la forêt.

________________________________________
1. Préparation et Matériel
•	Lieu : Les boutiques du village (ex : "La Boutique à Poissons", "L’Atelier de Pelotes", "L’Armurerie des Griffes").
•	Matériel nécessaire :
o	1 dé de négociation (d6).
o	Cartes "Objet" (avec prix fixe et effet).
o	Fiches de chaton (pièces d’or, compétences).
o	Multiplications tirées dans les tables déjà gagnées par le chaton.
________________________________________
2. Déroulement du Marchandage
A. Choix de l’Objet
•	Le joueur entre dans une boutique et choisit un objet (ex : Potion de soin, Collier magique).
•	Chaque objet a un prix fixe affiché sur sa carte.
B. Test de Multiplication
1.	Le marchand propose une multiplication au joueur (ex : 6 × 4).
2.	Si le chrono facultatif est activé, le joueur a 15 secondes pour répondre. Sans chrono, il n'y a pas de limite de temps.
o	Réussite : Le joueur paie le prix fixe.
o	Échec : Le joueur paie le prix fixe + un supplément (voir section 3).
C. Calcul du Supplément
•	Si le joueur échoue la multiplication :
o	Il lance 1d6 → Supplément = prix fixe × résultat du d6.
o	Prix total = prix fixe + supplément.
Exemple :
•	Objet : Potion de soin (prix fixe = 30 pièces).
•	Multiplication : 6 × 4 → Réponse : 24 (correct) → Prix = 30 pièces.
•	Si échec : 1d6 = 3 → Supplément = 30 × 3 = 90 pièces → Prix total = 120 pièces.
________________________________________
3. Bonus et événements non intégrés
Le badge « Maître des Tables » applique une réduction de 10 % au prix affiché avant le calcul du marchandage. Les exemples ci-dessous sont des pistes de conception ; ils ne modifient pas les règles actuelles.

•	"Jour de marché" : Pas de supplément si la multiplication est échouée.
•	"Marchand radin" : Le supplément est doublé !
•	"Chaton chanceux" : Le joueur peut relancer le d6 de supplément.

Compétences de marchandage envisagées, non attribuées aux chatons :
- « Charme félin » : réduire le résultat du d6 de supplément, avec un minimum de 1.
- « Marchand avisé » : relancer le d6 de supplément une fois par visite.
- « Griffes généreuses » : diviser le supplément par deux, arrondi au supérieur.
- « Pelote chanceuse » : ignorer le supplément une fois par partie.
________________________________________
4. Liste des Objets et Prix Fixes
Voir la section 8 et [economie.md](economie.md) : les prix et effets font foi dans `src/data.js`.
________________________________________
5. Exemple Complet de Marchandage
Scénario : Whiskers entre dans "L'Atelier de Pelotes" et veut acheter un Collier magique (prix fixe = 50 pièces).
1.	Le marchand propose : "Combien font 7 × 7 ?"
o	Whiskers répond 49 (correct) → Prix = 50 pièces.
o	Si Whiskers répond 35 (échec) :
	Lance 1d6 → 4 → Supplément = 50 × 4 = 200 pièces.
	Prix total = 50 + 200 = 250 pièces.
2.	Whiskers paie et obtient le Collier magique.
Si Whiskers ne possède pas 250 pièces, l'achat est annulé sans frais.
________________________________________
6. Conseils pour Équilibrer le Marchandage
•	Adaptez les multiplications : Utilisez des tables simples (2 à 5) pour les débutants, et des tables complexes (6 à 10) pour les experts.
•	Variez les objets : Ajoutez des objets rares ou limités pour motiver les joueurs.
•	Encouragez la stratégie : Les joueurs peuvent économiser pour des objets puissants ou prendre des risques pour des récompenses immédiates.
________________________________________
7. Intégration au Gameplay
•	Gagner des pièces :
o	En battant des ennemis (ex : 10 pièces par souris, 30 pièces par chien).
o	En accomplissant des quêtes (ex : 50 pièces pour "Rapporter 3 pelotes").
•	Stratégie :
o	Faut-il acheter une potion maintenant (au risque de payer cher) ou attendre d’avoir plus de pièces ?
o	Le vol d'objets avec un risque de punition est une idée optionnelle, non implémentée.
________________________________________
8. Inventaires des boutiques

Les marchands marqués * sont nouveaux et provisoires, comme les noms des articles des arcs 2 à 7. Chaque boutique de soins revend les deux meilleurs soins des arcs précédents.

| Village | Boutique | Marchand | Articles (prix) |
|---|---|---|---|
| Village des Chatons | La Boutique à Poissons | Mina la poissonnière | Potion de soin (30), Poisson grillé (15) |
|  | L'Atelier de Pelotes | Milo le tricoteur | Pelote de laine (20), Collier magique (80) |
|  | L'Armurerie des Griffes | Brindille la forgeronne | Griffe acérée (60), Bouclier en carton (40) |
| Port des Moustaches | Le Comptoir du Port | Bernique la marchande | Soupe de la mer (35), Potion de soin, Pelote de laine |
|  | La Voilerie du Port | Cordage le voilier* | Crochet de marin (280), Coquille solide (190) |
| Épave du Grand Thon | La Cambuse de l'Épave | Coquillette la cuisinière* | Thé des hublots (40), Soupe de la mer, Potion de soin |
|  | L'Atelier du Scaphandrier | Boulon le scaphandrier* | Harpon du Grand Thon (320), Casque de scaphandre (220), Boussole porte-bonheur (260) |
| Collines des Moulins | La Boulangerie des Moulins | Farinette la boulangère* | Galette du meunier (50), Thé des hublots, Soupe de la mer |
|  | La Forge des Engrenages | Mécano Miaou | Marteau des moulins (350), Tablier de meunier (240) |
| Forêt Interdite | L'Herboristerie des Racines | Père Sureau le jardinier | Miel des racines (60), Galette du meunier, Thé des hublots |
|  | L'Établi de Filou | Filou le renard | Griffes de ronce (380), Cape d'écorce (260), Trèfle de la forêt (280) |
| Montagnes des Bâtisseurs | La Marmite des Cimes | Flocon | Soupe des cimes (70), Miel des racines, Galette du meunier |
|  | Le Chantier des Bâtisseurs | Papi Rabot | Pic des bâtisseurs (410), Armure de pierre (280) |
| Grande Bibliothèque | L'Infirmerie des Archives | Docteur Ronron | Infusion des archives (80), Soupe des cimes, Miel des racines |
|  | Le Cabinet d'Ariane | Madame Page | Plume d'Ariane (440), Reliure enchantée (300), Étoile d'Ariane (290) |

**Événement du jour proposé, non implémenté** : "Marchand radin" (supplément doublé !)

