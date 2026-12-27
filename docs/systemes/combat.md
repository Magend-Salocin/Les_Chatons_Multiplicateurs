Système de Combat : Les Aventures des Chatons Multiplicateurs

Système de Combat
Un mélange de stratégie, de calcul mental et de chance pour des duels épiques entre chatons et ennemis !
________________________________________
> **Prototype HTML :** le chrono de 30 secondes est facultatif et désactivé par défaut. Les combats ont de courtes animations CSS d'entrée, d'attaque, de riposte, de soin et de victoire ; elles n'affectent pas les règles et respectent `prefers-reduced-motion`. Les valeurs des ennemis sont provisoires. Les exemples de compétences individuelles ci-dessous sont des propositions non intégrées ; les effets actuellement jouables sont ceux des badges et objets intégrés au jeu. Le jeu est solo : un K.-O. renvoie le chaton au village avec ses PV restaurés, et la mission recommence depuis l'entrée du donjon.
>
> **Règles de référence du jeu :** un combat commence quand le chaton entre dans une salle gardée. Les ennemis ripostent après chaque attaque. Les boss ne ripostent qu'après un calcul faux ou un temps écoulé. Une victoire rapporte 10 XP (50 pour le boss), les pièces et l'objet du tableau ci-dessous. Une fois un donjon terminé, les pièces gagnées dans ce même donjon (ennemis, défi, trésor) sont divisées par deux, arrondi au supérieur ; l'XP et les objets restent entiers. Le premier passage dans un nouveau donjon paie plein tarif.
>
> **Équipement (depuis 0.58.0) :** le chaton porte un objet par emplacement : une arme, une protection, un porte-bonheur. L'arme ajoute des dés d'attaque (`attackDice`, jamais plus d'un) et un bonus de dégâts (`damageBonus`) ajouté **après** la multiplication : le calcul demandé reste (somme des dés) × critique, puis le bonus s'ajoute aux dégâts ; une mauvaise réponse divise le coup entier par deux. La protection retire ses points (`defense`) à chaque riposte. Le porte-bonheur ajoute au dé de critique (`crit`, plafond 6) et peut augmenter l'or gagné en combat (`goldBonus`, en part : 0,1 = +10 %). Voir [personnage.md](personnage.md).
>
> **Petit écran (depuis 0.79.0) :** d'un tour à l'autre, le pavé de chiffres garde sa place à l'écran : la fenêtre ne remonte pas en haut après une réponse. Les objets de soin (🎒) et les capacités (⚡ : métier, allié, relance d'un dé) s'ouvrent chacun dans une petite fenêtre, refermée dès qu'on en utilise une ou un.
>
> Valeurs calées par le simulateur (0.60.0, [economie.md](economie.md)). Un ennemi qui revient dans un donjon plus lointain y est plus fort (`inDungeon` dans `src/data.js`). Les boss lancent 3 dés, les autres 1 ou 2, plus un bonus.
>
> | Ennemi du jeu | Donjon | PV | Attaque | Récompense |
> |---|---|---|---|---|
> | Souris voleuse | L'Arbre à Chat | 150 | 2d6 + 12 | 20 pièces + poisson grillé |
> | Roi des Souris | L'Arbre à Chat | 350 | 3d6 + 12 | 100 pièces + une partie des Pelotes Étoilées |
> | Pie chapardeuse | L'Arbre à Chat | 170 | 1d6 + 16 | 25 pièces + pelote de laine |
> | Crabe pinceur | La Crique des Moustaches | 160 | 2d6 + 28 | 25 pièces + poisson grillé |
> | Mouette rieuse | La Crique des Moustaches | 170 | 1d6 + 32 | 30 pièces + soupe de la mer |
> | Capitaine Pince-d'Or | La Crique des Moustaches | 360 | 3d6 + 28 | 130 pièces + la Pelote Étoilée du phare |
> | Crabe pinceur | L'Épave du Grand Thon | 165 | 2d6 + 36 | 30 pièces + thé des hublots |
> | Mouette rieuse | L'Épave du Grand Thon | 175 | 1d6 + 40 | 35 pièces + thé des hublots |
> | Octave le Gardien | L'Épave du Grand Thon | 380 | 3d6 + 36 | 140 pièces + un plan d'invention du Grand Thon |
> | Mulot Tournevis | Le Moulin des Engrenages | 180 | 2d6 + 50 | 35 pièces + galette du meunier |
> | Souris voleuse | Le Moulin des Engrenages | 180 | 2d6 + 50 | 35 pièces + galette du meunier |
> | Grand Grincheux | Le Moulin des Engrenages | 390 | 3d6 + 50 | 150 pièces + la Pelote Bleue du Grand Moulin |
> | Écureuil chapardeur | Le Sanctuaire des Racines | 195 | 2d6 + 61 | 35 pièces + miel des racines |
> | Hérisson grognon | Le Sanctuaire des Racines | 205 | 2d6 + 61 | 40 pièces + miel des racines |
> | Gardien Mousseux | Le Sanctuaire des Racines | 440 | 3d6 + 61 | 160 pièces + la Pelote des jardins et une page du Livre des Multiplications |
> | Souris voleuse | Les Grands Ouvrages | 200 | 2d6 + 71 | 40 pièces + soupe des cimes |
> | Bélier têtu | Les Grands Ouvrages | 210 | 2d6 + 71 | 40 pièces + soupe des cimes |
> | Rocambole le Gardien | Les Grands Ouvrages | 460 | 3d6 + 71 | 170 pièces + la Pelote Étoilée de la forteresse |
> | Ver gourmand | Les Archives de la Grande Tricoteuse | 215 | 2d6 + 118 | 55 pièces + infusion des archives |
> | Roi des Souris | Les Archives de la Grande Tricoteuse | 470 | 3d6 + 118 | 200 pièces + la dernière page du Livre des Multiplications |
>
> Le tableau de la section 4 et les compétences de boss de la section 5 sont des pistes de conception.

1. Préparation au Combat
•	Déclenchement : Un combat commence quand le chaton entre dans une salle gardée par un ennemi (souris, pie, boss).
•	Matériel nécessaire :
o	3 dés d’attaque (d6).
o	1 dé de critique (d6).
o	1 minuteur (30 secondes).
o	Fiche de chaton (PV, compétences).
o	Fiche d’ennemi (PV, récompense).
________________________________________
2. Déroulement d’un Combat
A. Phase d’Attaque
1.	Lancer les dés d’attaque :
o	Le joueur lance 3 dés d’attaque (d6) et additionne les résultats.
o	Exemple : 2, 4, 5 → Total = 11.
2.	Lancer le dé de critique :
o	Le joueur lance 1 dé de critique (d6).
o	Exemple : 3 → Multiplicateur = 3.
3.	Calcul des dégâts :
o	Dégâts = (Somme des dés d’attaque) × (Dé de critique).
o	Exemple : 11 × 3 = 33 PV infligés.
o	Pas de répétition : pendant un même passage du donjon, une multiplication déjà posée (en combat ou dans une salle de défi) n'est pas reposée tant que les dés en permettent une autre. 3 × 7 et 7 × 3 comptent comme la même. Les 5 questions d'une épreuve de table ont toutes des facteurs différents.
4.	Timer (si le chrono facultatif est activé) :
o	Le joueur a 30 secondes pour calculer les dégâts. Sans chrono, il n'y a pas de limite de temps.
o	Réussite : Les dégâts sont appliqués normalement.
o	Échec : Les dégâts sont divisés par 2 (arrondi à l’entier supérieur).
________________________________________
B. Phase de Défense (Ennemi)
•	L’ennemi riposte automatiquement (sauf pour les boss, voir section 5).
•	Dégâts de l’ennemi :
o	L’ennemi a une valeur d’attaque fixe (ex : Souris = 2d6, Chien = 3d6).
o	Exemple : Un chien lance 3d6 → 3, 5, 2 → Total = 10 PV infligés au chaton.
________________________________________
C. Fin du Combat
•	Le combat se termine quand :
o	L’ennemi est vaincu (PV ≤ 0) → Le joueur gagne la récompense (pièces, objet, badge).
o	Le chaton est vaincu (PV ≤ 0) → Il rentre au village avec ses PV restaurés et la mission recommence depuis l'entrée du donjon.
________________________________________


3. Compétences Spéciales (idées non intégrées)
Les exemples ci-dessous ne sont pas des compétences attribuées aux chatons jouables :
Compétence	Effet
Griffe rapide	Relancez 1 dé d’attaque une fois par combat.
Ronron apaisant	Demandez de l’aide à un allié PNJ présent pour relancer le dé de critique.
Charme félin	Réduisez de 1 le résultat du dé de critique de l’ennemi.
Pelote magique	Annulez les dégâts d’une attaque ennemie une fois par partie.
Saut acrobatique	Évitez un tour de combat (1 fois par partie).
________________________________________
4. Types d’Ennemis et Leurs Stats

Ennemi	PV	Attaque	Récompense
Souris voleur	30	2d6	10 pièces + 1 poisson grillé
Chien gardien	80	3d6	30 pièces + 1 collier basique
Corbeau malin	50	1d6 + 10	20 pièces + 1 pelote de laine
Boss final	150	4d6 + 5	100 pièces + couronne légendaire
________________________________________
5. Combats Spéciaux (Boss)
•	Les boss ont des compétences uniques :
o	Règle du jeu : le Roi des Souris ne riposte qu'après une erreur de calcul.
o	Idée non intégrée : le boss pourrait voler 10 pièces à chaque riposte.
•	Stratégie :
o	Un allié PNJ temporaire peut rejoindre le chaton dans un combat scénarisé (ex : il ajoute un dé d’attaque pendant le combat contre le boss).
o	Certains boss nécessitent des objets spéciaux pour être vaincus (ex : "Collier magique").
________________________________________
6. Exemple Complet de Combat
Scénario : Whiskers (100 PV) affronte un Chien Gardien (80 PV).
1.	Tour 1 :
o	Whiskers lance 3d6 → 2, 4, 5 → Total = 11.
o	Lance 1d6 (critique) → 3 → Dégâts = 11 × 3 = 33 PV.
o	Le chien passe à 80 - 33 = 47 PV.
2.	Riposte du chien :
o	Le chien lance 3d6 → 3, 5, 2 → Total = 10 PV.
o	Whiskers passe à 100 - 10 = 90 PV.
3.	Tour 2 :
o	Whiskers utilise "Griffe rapide" pour relancer un dé d’attaque.
o	Nouveau lancer : 6, 4, 5 → Total = 15.
o	Lance 1d6 → 4 → Dégâts = 15 × 4 = 60 PV.
o	Le chien est vaincu (47 - 60 = -13 PV) !
o	Récompense : 30 pièces + 1 collier basique.

