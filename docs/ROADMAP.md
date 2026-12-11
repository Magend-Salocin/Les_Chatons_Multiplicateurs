# Feuille de route — Les Chatons Multiplicateurs

Cette feuille de route distingue les fonctions déjà présentes dans le prototype des évolutions à réaliser. Les éléments marqués « à valider » concernent des choix de règles ou de personnages qui ne sont pas encore définis de façon cohérente dans les documents.

## État actuel

- Le jeu propose une aventure jouable dans un donjon de 8 salles, avec déplacements, défis de multiplication, combat, boutique, badges et sauvegarde locale.
- L’interface mobile dispose d’un menu supérieur et d’onglets inférieurs pour afficher la carte, le chaton, l’équipe, le sac ou le journal.
- Le village central permet d'accéder au donjon, à la boutique et au tableau des défis. Les déplacements, le tour et les ressources sont conservés lorsqu'on revient au village.
- Une boutique et un marchandage par multiplication existent déjà ; plusieurs commerces distincts et des quêtes suivies restent à créer.
- Les 8 portraits de chatons sont proposés au démarrage, mais les personnages restent génériques et n’ont pas de compétences propres.
- L’atlas des métiers contient 20 découpes de personnages individuelles. Les métiers sont provisoires et ne sont pas reliés aux chatons jouables.
- Le donjon permet un test de tables et l’obtention de badges, mais ne comporte pas encore de missions avec objectifs suivis.
- Les combats fonctionnent contre une souris et le Roi des Souris, sans animation dédiée.

## Étapes à réaliser

| Priorité | Étape | Livrable | Autonomie |
|---|---|---|---|
| **P0 — terminé** | Harmoniser les règles et la documentation | Référence alignée sur le prototype : prix actuels, supplément de marchandage, achat annulé sans frais si le total est inabordable, chrono facultatif désactivé par défaut, bonus de badge et absence de compétences individuelles. Les règles retenues ont été confirmées. | Terminé : code et documentation harmonisés. |
| **P1 — terminé** | Créer le village | Lieu central avec accès au donjon, à la boutique et au tableau des défis ; retour au village sans perdre la salle, le tour ni les ressources. | Terminé : le hub réutilise la boutique et l'épreuve de tables existantes. Les marchands séparés et les quêtes suivies restent en P2/P4. |
| **P2** | Ajouter plusieurs marchands | Boutique à Poissons, Atelier de Pelotes et Armurerie des Griffes, avec inventaires et prix propres. Réutiliser le marchandage existant et afficher clairement le prix final. | Le développement est autonome ; les nouveaux prix ou effets ajoutés au contenu devront être décidés. |
| **P3** | Donner une identité aux chatons | Associer les portraits et les métiers, afficher nom, métier et compétence sur la fiche du chaton, puis intégrer les compétences au jeu. | L’interface et le modèle de données sont autonomes. L’association personnage/métier et l’équilibrage des pouvoirs sont à valider. |
| **P4** | Ajouter des quêtes suivies | Accepter une quête au village, afficher son objectif et sa progression, puis récupérer sa récompense. Commencer par quelques missions simples : rapporter des pelotes, battre des souris ou réussir une épreuve. | Un premier ensemble de quêtes peut être créé à partir des idées existantes, avec des récompenses provisoires. |
| **P5** | Animer les combats | Petites animations de coup, de dégâts, de soin et de victoire, sans bloquer les commandes ni gêner les personnes qui réduisent les animations. | Les animations CSS sont autonomes avec les visuels disponibles. Des animations plus riches nécessiteraient de nouvelles poses ou illustrations. |
| **P6** | Étendre les zones et le contenu | Ajouter progressivement de nouvelles zones, salles et ennemis, puis relier le village à une aventure plus vaste. | La structure et les tests peuvent être développés en autonomie. Les nouveaux visuels et l’équilibrage demanderont une validation. |
| **P7** | Tester et préparer une version stable | Tests des règles, des sauvegardes, des parcours, des boutiques et des vues mobiles ; vérification sur téléphone et correction des problèmes trouvés. | Les tests automatisés et vérifications techniques sont autonomes. Les essais avec des enfants et la validation de la difficulté nécessitent des testeurs humains. |

## Points à valider

1. **Personnages** : quelles découpes de métiers correspondent aux 8 portraits jouables ? Les métiers représentent-ils des classes avec des pouvoirs, ou seulement des costumes ?
2. **Boutiques à venir** : décider si les trois commerces proposés auront des inventaires séparés ou partageront certains objets.
3. **Quêtes** : quelles récompenses et quelle progression souhaite-t-on conserver ?
4. **Direction artistique** : les ressources déjà présentes suffisent-elles pour le village, ou faut-il créer de nouvelles illustrations ?

## Ce qui peut être lancé en autonomie

Sans accès ou service externe, le travail peut avancer sur le code du village, les trois écrans de boutique, la navigation entre zones, les vues et fiches de personnage, le suivi de quêtes, les animations CSS, les tests automatisés et la mise à jour des documents.

Les éléments qui ne peuvent pas être validés automatiquement sont les choix de règles des fonctionnalités à venir, l’association canonique des métiers aux personnages, l’équilibrage pédagogique et les essais réels auprès d’enfants. La publication sur un hébergement nécessiterait également un accès ou une autorisation dédiée.

## Ordre conseillé

1. ✅ Harmoniser les règles et les documents.
2. ✅ Construire le village et ses accès.
3. Ajouter les trois marchands en réutilisant le marchandage actuel.
4. Relier les chatons aux métiers et compétences après validation des associations.
5. Ajouter les quêtes suivies.
6. Animer les combats, puis étendre les zones et le contenu.
7. Tester l’ensemble et corriger les problèmes avant diffusion.

## Références du projet

- [README du projet](../README.md)
- [Données du jeu](../src/data.js)
- [Index des découpes de métiers](../assets/visuel/game/atlas-metiers/README.md)
- [Système de donjon](./donjon/Cat-Système%20de%20donjon.md)
- [Système de marchandage](./systemes/Cat-Système%20de%20Marchandage.md)
- [Système de quêtes](./systemes/Cat-Système%20de%20Quête.md)
- [Système de combat](./systemes/Cat-Système%20de%20Combat.md)
