# Feuille de route — Les Chatons Multiplicateurs

Cette feuille de route distingue les fonctions déjà présentes dans le prototype des évolutions à réaliser. Les éléments marqués « à valider » concernent des choix de règles ou de personnages qui ne sont pas encore définis de façon cohérente dans les documents.

## État actuel

- Le jeu propose une aventure jouable dans 11 salles réparties entre le donjon de l'Arbre à Chat et son annexe, le Jardin des Croquettes, avec déplacements, défis de multiplication, combats, boutique, badges et sauvegarde locale.
- L’interface suit la maquette v1 (`docs/maquette/v1/`) : en-tête avec pièces et PV, menu ☰, onglets inférieurs Village, Carte, Quêtes, Chaton et Sac au village, et Salle, Plan, Chaton, Sac et Journal au donjon. Les illustrations détaillées de la maquette restent à produire : les décors sont en CSS et les personnages sont les découpes provisoires de l’atlas.
- La carte du village et le menu ☰ permettent de partir au donjon ; le menu permet d’en revenir. Depuis la place, le marché mène à trois boutiques illustrées avec leurs marchands ; les objets restent visibles dans la boutique, et seul le calcul de marchandage ouvre une fenêtre de défi.
- La taverne accueille le tavernier et affiche directement les trois quêtes, leur progression et les boutons pour les accepter ou réclamer les récompenses, sans fenêtre modale.
- Le jeu est solo : un profil par chaton, plusieurs profils possibles sur un même appareil. Le déplacement dans le donjon est libre, un seul donjon peut être terminé par jour et un K.-O. fait recommencer la mission depuis le village.
- Quitter le donjon met l'exploration en pause ; les ressources et l'endroit visité sont sauvegardés.
- Les 8 portraits ont chacun un métier/costume provisoire visible pendant le choix et sur la fiche du chaton ; les métiers sont cosmétiques et sans pouvoir individuel.
- L’atlas contient 20 découpes ; les huit premières sont affectées aux portraits dans l’ordre pour le prototype, comme correspondance provisoire retenue.
- Le tableau du village propose trois quêtes suivies par chaton : découvrir une pelote, réussir une épreuve de table et vaincre le Roi des Souris. La progression est sauvegardée et les pièces de récompense doivent être réclamées ; les montants restent provisoires.
- Les combats contre la souris et le Roi des Souris incluent de courtes animations CSS d'attaque, de riposte, de soin et de victoire ; la réduction des animations est respectée.
- Le Jardin des Croquettes ajoute trois salles connectées et une Pie chapardeuse ; ses statistiques et récompenses sont provisoires.

## Étapes à réaliser

| Priorité | Étape | Livrable | Autonomie |
|---|---|---|---|
| **P0 — terminé** | Harmoniser les règles et la documentation | Référence alignée sur le prototype : prix actuels, supplément de marchandage, achat annulé sans frais si le total est inabordable, chrono facultatif désactivé par défaut, bonus de badge et absence de compétences individuelles. Les règles retenues ont été confirmées. | Terminé : code et documentation harmonisés. |
| **P1 — terminé** | Créer le village | Place centrale, menu supérieur vers le donjon et lieux secondaires pour les activités du village ; retour sans perdre la progression. | Terminé : le marché, les boutiques et la taverne sont des scènes dédiées et leur emplacement est sauvegardé. |
| **P2 — terminé** | Ajouter plusieurs marchands | Marché du village, trois personnages commerçants, boutique à Poissons, Atelier de Pelotes et Armurerie des Griffes avec inventaires distincts. | Terminé : chaque boutique a sa scène d'accueil, son personnage temporaire et ses objets dédiés ; le marchandage existant est conservé. |
| **P3 — terminé** | Donner une identité aux chatons | Les 8 portraits ont un métier/costume provisoire visible dans la sélection et la fiche du chaton. Les métiers sont cosmétiques, sans pouvoir individuel, conformément au choix retenu. | Terminé : les associations provisoires et le rôle uniquement visuel sont retenus pour le prototype. |
| **P4 — terminé** | Ajouter des quêtes suivies | Taverne du village avec trois missions, progression visible et récompense en pièces à réclamer. | Terminé : découverte d'une pelote, réussite d'une épreuve de table et défaite du Roi des Souris ; récompenses provisoires de 25, 30 et 50 pièces. |
| **P5 — terminé** | Animer les combats | Petites animations de coup, de dégâts, de soin et de victoire, sans bloquer les commandes ni gêner les personnes qui réduisent les animations. | Terminé : animations CSS autonomes, raccourcies par `prefers-reduced-motion` ; aucune nouvelle illustration requise. |
| **P6 — terminé** | Étendre les zones et le contenu | Ajouter une zone annexe, ses salles et un nouvel ennemi sans modifier la victoire finale. | Terminé : le Jardin des Croquettes ajoute trois salles accessibles depuis le Couloir des Pelotes et une Pie chapardeuse. Les visuels restent des placeholders et les statistiques sont provisoires, à valider en jeu. |
| **P8 — terminé** | Passer en jeu solo | Suppression du multijoueur local, du dé de déplacement et des tours ; profils de sauvegarde par chaton ; un donjon terminé par jour ; K.-O. avec retour au village et mission recommencée. | Terminé : règles, code, tests et documents alignés. Les alliés PNJ temporaires restent à scénariser dans les futurs donjons. |
| **P7 — validation humaine restante** | Tester et préparer une version stable | Tests des règles, des sauvegardes, des parcours, des boutiques et des vues mobiles ; vérification sur téléphone et correction des problèmes trouvés. | Vérifications autonomes effectuées : 27 tests automatisés et un parcours navigateur complet (quête sauvegardée après rechargement, achat, donjon, récompense réclamée) sans débordement horizontal sur mobile. Les essais sur téléphone réel, avec des enfants et la validation de la difficulté restent à faire avant de déclarer la version stable. |

## Points à valider

1. **Quêtes** : valider ou ajuster les récompenses provisoires et les objectifs après essais de jeu.
2. **Direction artistique** : les ressources déjà présentes suffisent-elles pour le village, ou faut-il créer de nouvelles illustrations ?
3. **Équilibrage** : vérifier en partie la difficulté et la récompense de la Pie chapardeuse.
4. **K.-O.** : le chaton garde ce qu'il a gagné avant un K.-O. et peut retenter le donjon le jour même. À surveiller : un enfant pourrait enchaîner les tentatives pour accumuler des pièces. Si c'est le cas, faire compter un K.-O. comme le donjon du jour.
5. **Alliés PNJ** : définir quand un PNJ temporaire vient aider le chaton (combat difficile, énigme) et ce qu'il apporte.
6. **Métiers** : définir plus tard les effets des métiers sur le chaton.

## Ce qui peut être lancé en autonomie

Sans accès ou service externe, le travail peut avancer sur le code du village, les trois écrans de boutique, la navigation entre zones, les vues et fiches de personnage, le suivi de quêtes, les animations CSS, les tests automatisés et la mise à jour des documents.

Les éléments qui ne peuvent pas être validés automatiquement sont les choix de règles des fonctionnalités à venir, l’équilibrage pédagogique et les essais réels auprès d’enfants. La publication sur un hébergement nécessiterait également un accès ou une autorisation dédiée.

## Ordre conseillé

1. ✅ Harmoniser les règles et les documents.
2. ✅ Construire le village et ses accès.
3. ✅ Ajouter les trois marchands en réutilisant le marchandage actuel.
4. ✅ Donner une identité provisoire aux chatons, avec des métiers cosmétiques.
5. ✅ Ajouter les quêtes suivies.
6. ✅ Ajouter des animations de combat.
7. ✅ Ajouter une zone annexe et un nouvel ennemi.
8. 🧪 Vérifications techniques automatisées et parcours navigateur effectués ; faire les essais sur téléphone réel et avec des testeurs humains avant diffusion.

## Références du projet

- [README du projet](../README.md)
- [Données du jeu](../src/data.js)
- [Index des découpes de métiers](../assets/visuel/game/atlas-metiers/README.md)
- [Système de donjon](./donjon/Cat-Système%20de%20donjon.md)
- [Affichage d'une salle du donjon](./donjon/affichage-salle.md)
- [Système de marchandage](./systemes/Cat-Système%20de%20Marchandage.md)
- [Système de quêtes](./systemes/Cat-Système%20de%20Quête.md)
- [Système de combat](./systemes/Cat-Système%20de%20Combat.md)


## NOte
D'après la feuille de route, le README et l'état du dépôt, le code est prêt : les 25 tests passent (node --test tests/game.test.js) et aucun TODO ne traîne dans src/. Pour finaliser, il reste surtout de la validation et des visuels.

Bloquant avant de déclarer une version stable (étape P7)

Tester sur un vrai téléphone. Jusqu'ici, le rendu mobile n'a été vérifié que dans un navigateur.
Faire jouer des enfants pour valider la difficulté des tables et la lisibilité.
Revoir les proportions des objets dans le donjon. Le compte-rendu du 11/12 indique que ce point n'est pas résolu.
Points de règles encore provisoires (ROADMAP.md, section « Points à valider »)
4. Les récompenses des quêtes (25, 30 et 50 pièces) et leurs objectifs.
5. L'équilibrage de la Pie chapardeuse (statistiques et récompense).

Visuels
6. Les illustrations détaillées de la maquette v1 n'existent pas encore. Les décors sont faits en CSS et les personnages sont les découpes provisoires de l'atlas, sur fond blanc fondu avec mix-blend-mode. Des PNG détourés amélioreraient nettement le rendu.
7. Les métiers des chatons sont aussi des costumes provisoires, affichés comme tels dans l'écran de choix.

Ménage dans le dépôt
8. Tout le passage à la maquette v1 n'est pas commité : environ 2 000 lignes réparties sur 19 fichiers, dont le déplacement des images vers docs/maquette/v1/.
9. ROADMAP.md indique « 15 tests automatisés » alors qu'il y en a 25 aujourd'hui.
10. Il faut choisir un hébergement si vous voulez diffuser le jeu au-delà du réseau local.

Les points 1 à 7 demandent des décisions ou des essais de votre côté. Je peux m'occuper tout de suite des points 8 et 9.

Voulez-vous que je corrige le nombre de tests dans ROADMAP.md et que je commite le travail de la maquette v1 sur main ?