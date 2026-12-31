Système de Personnage : Les Aventures des Chatons Multiplicateurs

Mécanique de Quêtes
Un système de progression où les chatons accomplissent des missions en maîtrisant les tables de multiplication, débloquant des récompenses et des zones secrètes !
________________________________________
> **Équipement du chaton dans le jeu (depuis 0.58.0).** Trois emplacements, un objet porté dans chacun :
>
> | Emplacement | Effets possibles | Exemple |
> |---|---|---|
> | Arme | `attackDice` (dés d'attaque en plus, un au maximum), `damageBonus` (dégâts ajoutés après la multiplication) | Griffe acérée : +1 dé |
> | Protection | `defense` (points retirés à chaque riposte) | Bouclier en carton : −5 |
> | Porte-bonheur | `crit` (bonus au dé de critique, plafond 6), `goldBonus` (or des combats en plus) | Collier magique : +1 critique |
>
> - Un objet acheté est porté tout de suite, à la place de celui du même emplacement ; l'ancien reste dans le Sac.
> - La page « Mon Chaton » montre le portrait, puis une tuile par page : « Ma garde-robe » (voir [garde-robe.md](garde-robe.md)), « Mon sac », « Mes quêtes » (au village seulement), « Mes cartes » (une fois le Roi des Souris battu), « Mes mini-jeux » et « Carnet du héros ». Chaque tuile résume son contenu ; une pastille signale une récompense à prendre ou un paquet de cartes incomplet. La flèche ramène aux tuiles.
> - « Mes mini-jeux » liste tous les jeux, les jeux ouverts d'abord : ce que le chaton y a fait, le total et les villages où y jouer. Un jeu fermé garde son lieu secret. La liste se calcule depuis la sauvegarde ([games-log.js](../../src/views/games-log.js)). La Forge et la Taverne n'ont pas de compteur : la première n'enregistre rien, la seconde a sa propre sauvegarde.
> - « Mon sac » a trois onglets, « Équipement », « Objets » et « Badges », sur le même principe : on touche une tuile, sa fiche dit ce que c'est et propose l'action. La fiche reste visible au-dessus de la navigation.
> - « Équipement » montre les trois emplacements et le total de leurs bonus, puis les équipements restés dans le sac. Un objet porté n'apparaît que dans son emplacement. « Retirer » le remet dans le sac, « Équiper » le met à la place de celui que la fiche annonce.
> - « Badges » montre tous les badges du jeu, gagnés ou à gagner, avec leur effet. Un badge de table dit quelle épreuve réussir ; un badge d'histoire reste « Badge mystère » tant qu'il n'est pas gagné.
> - Sauvegardes d'avant 0.58.0 : tous les objets possédés étaient portés, sauf ceux retirés. Chaque emplacement garde le plus cher des objets qui étaient portés (par exemple la Coquille solide plutôt que le Bouclier en carton) ; les autres restent dans le Sac.
> - Les règles sont dans `src/game.js` (`equipItem`, `toggleEquipment`, `equipmentBonuses`, migration dans `normalizeSavedGame`).

> Ce document décrit Sylphie comme personnage conceptuel/PNJ. Elle n'est pas l'un des chatons jouables du prototype HTML. Les 8 chatons jouables ont chacun un métier et une compétence, décrits dans [metiers.md](metiers.md).

Sylphie "L’Écho des Cartes" Vaelthar
(Sylphie : Évoque le vent et le mystère. Vaelthar : Un nom ancien, suggérant une lignée liée aux secrets et aux voyages.)
________________________________________
Titres & Métiers :
•	Marchand-Cartographe des Ombres (spécialisée dans les terres interdites)
•	Libraire des Murmures (grimoires et parchemins rares, souvent volés ou maudits)
•	Bijoutière des Silences (crée des bijoux qui étouffent les rumeurs ou les sorts de divination)
•	Ancienne Danseuse des Lames (un passé de mercenaire élégant et redouté)
•	Informatrice des Tavernes (grâce à son réseau d’aubergistes et de pirates)
________________________________________
Background :
Origines : Née dans les rues de Port-Léthar, une cité portuaire réputée pour ses pirates et ses marchands sans scrupules, Sylphie a grandi entre les criques des contrebandiers et les bibliothèques poussiéreuses des vieux érudits. Sa mère, une alchimiste excentrique, lui a appris l’art des poisons et des potions, tandis que son père, un pirate repenti, lui a légué une carte menant à des terres inconnues… et maudites.
Jeunesse : À 16 ans, elle fut enrôlée de force par une guilde de danseurs des lames, où elle apprit à tuer avec grâce. Mais son esprit rebelle la poussa à fuir, emportant avec elle un grimoire interdit volé à son maître. Ce livre, Les Échos du Néant, lui révéla l’existence de zones blanches sur les cartes – des terres que personne ne pouvait localiser, comme effacées de la mémoire des voyageurs.
Métiers Actuels : Aujourd’hui, Sylphie voyage à bord de sa charrette-caravane, L’Éclipse Roulante, une roulotte blindée et piégée, tirée par deux chevaux-squelettes (un cadeau douteux d’un nécromancien reconnaissant). Elle vend :
•	Des cartes des terres oubliées (qu’elle met à jour après chaque expédition périlleuse).
•	Des bijoux "sourds" : bagues et colliers qui créent une bulle de silence autour de leur porteur, ou qui brouillent les sorts de détection.
•	Des grimoires "à la carte" : elle recopie des extraits de sorts rares (pour un prix exorbitant).
•	Des potions de "discrétion" : des mixtures qui rendent invisible… ou qui effacent temporairement les souvenirs de ceux qui vous voient.
Réseau : Elle est liée à :
•	Une aubergiste de Port-Léthar, qui lui fournit des rumeurs en échange de potions d’oubli.
•	Un forgeron nain, qui lui fabrique des armes silencieuses (lames sans tintement, flèches sans sifflement).
•	Un pirate fantôme, qui lui apporte des cartes des mers du Sud… en échange de "services" (comme faire disparaître un capitaine rival).
Secrets :
•	Elle porte une dague en mithril, Lame-Souffle, qui peut voler les derniers mots d’un mourant.
•	Son vrai nom est Sylphie Duskbane, et elle est recherchée par la Guilde des Cartographes Royaux pour avoir volé leur archive secrète.
•	Elle collectionne les silences : elle a un coffre rempli d’objets qui ont "absorbé" des cris, des aveux ou des sorts (une cloche qui ne sonne jamais, un miroir qui ne reflète rien).
Personnalité :
•	Charismatique : Elle sait convaincre un client de payer trois fois le prix d’une carte… ou de garder le silence.
•	Paranoïaque : Elle dort avec un couteau sous son oreiller et vérifie toujours les coins sombres.
•	Poétique : Elle croit que chaque carte raconte une histoire, et que chaque silence en cache une autre.
Citation : "Une carte, c’est comme un mensonge : ça ne montre que ce que quelqu’un a bien voulu y mettre. Moi, je vends la vérité… ou ce qui en reste quand on a enlevé les cris."
________________________________________
Idées d’Intrigues Liées à Sylphie :
1.	Une carte maudite : Un client lui demande une carte menant à la Cité des Mille Échos, mais celle-ci "disparaît" chaque fois qu’on essaie de la suivre.
2.	Un bijou trop silencieux : Un collier qu’elle a vendu commence à avaler les sons autour de son porteur… y compris sa voix.
3.	Un passé qui la rattrape : La Guilde des Danseurs des Lames envoie un assassin pour récupérer Le Grimoire des Échos.
4.	Un marché dangereux : Un noble lui propose une fortune pour une carte menant à la Tombe du Premier Cartographe… mais la tombe ne figure sur aucune carte.
________________________________________
Pourquoi ce personnage ?
Sylphie est parfaite pour :
•	Un PNJ mystérieux dans une campagne (elle peut être alliée, ennemie, ou les deux).
•	Une héroïne ambiguë dans une histoire (entre mercenaire et gardienne de secrets).
•	Une source de quêtes (ses cartes et ses silences mènent à des aventures uniques).

