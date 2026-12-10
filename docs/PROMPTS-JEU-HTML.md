# Prompts pour creer le jeu HTML/JavaScript

## 0. Contexte a fournir a chaque prompt

```text
Tu travailles dans le depot "Les Chatons Multiplicateurs".

Creer un jeu web HTML/CSS/JavaScript, sans framework obligatoire, jouable sur ordinateur et adapte aux mobiles.

Respecter ces contraintes :
- JavaScript moderne, modules ES si possible.
- Structure simple : index.html, styles.css, src/main.js, src/game.js, src/data.js.
- Aucun serveur obligatoire : le jeu doit fonctionner en ouvrant index.html ou via un serveur statique.
- Sauvegarde locale avec localStorage.
- Accessibilite : boutons clavier, contrastes suffisants, textes lisibles, alternatives aux couleurs.
- Interface en francais.
- Style mignon, aventure epique, retro, avec contours epais, formes arrondies et couleurs vives.
- Ne pas inventer de mecanique absente des sources quand une decision importante est demandee.
- Creer une etape de verification apres chaque modification :
  1. tester le rendu principal,
  2. tester au moins un parcours de victoire,
  3. tester une partie perdante ou bloquee,
  4. verifier les erreurs console,
  5. ajouter des tests simples si possible.

Sources principales du projet :
- docs/donjon/ : cartes, salle et textures du donjon.
- docs/style/Style Visuel.md : direction artistique.
- assets/visuel/concept/Final/ : cartes des chatons utilisées dans le jeu.
- assets/visuel/game/donjon/ : décor et objets du donjon.
- assets/visuel/game/atlas-metiers/ : portraits des métiers des chatons.
- assets/visuel/concept/ : concepts visuels.
- Les fichiers docs/*.md restants sont des emplacements prets a etre remplis : ne pas inventer leur contenu a ta place.
```

## 1. Initialiser le squelette du jeu

```text
Utilise le contexte precedent.

Mission :
- Creer la structure complete d'une MVP jouable.
- Ajouter index.html, styles.css et les modules JavaScript necessaires.
- Construire une page d'accueil avec :
  - titre du jeu,
  - choix du nombre de joueurs,
  - choix ou selection d'au moins trois chatons disponibles,
  - bouton Nouvelle partie,
  - bouton Reprendre la partie si une sauvegarde existe.
- Ajouter une zone de jeu contenant :
  - plateau,
  - fiche des joueurs,
  - journal d'evenements,
  - boutons d'action principaux.
- Ajouter un panneau de parametrage adapte mobile.
- Ne pas implemeter les mecanique qui seront traitees dans les prompts suivants.

Livrables :
- fiche projet dans README.md,
- architecture breve,
- lancement local simple.

Verification :
- tester sans erreur sur une ouverture locale,
- verifier le responsive,
- verifier qu'une sauvegarde peut etre creee puis chargee.
```

## 2. Creer le plateau modulaire

```text
Utilise le contexte precedent.

Mission :
- Transformer les informations des fichiers docs/donjon/carte_donjon.txt et
  docs/donjon/Système de donjon  Les Aventures de.txt en donnees JavaScript.
- Creer au minimum une phase jouable avec une grille de salles.
- Representer les portes haut, bas, gauche et droite.
- Commencer par une petite carte deterministe :
  - Entrée de l'Arbre,
  - Salle des Griffoirs,
  - Salle des Pelotes ou Couloir des Pelotes,
  - Salle du Trésor Royal,
  - Salle de la Victoire.
- Permettre ensuite la generation aleatoire d'autres salles.
- Verifier les correspondances des portes avant de connecter deux salles.
- Ajouter une bulle ou une legende indiquant les themes.

Contraintes :
- chaque salle doit avoir un identifiant unique,
- chaque salle doit avoir : nom, niveau, portes, theme, decor, ambiance,
- utiliser assets/visuel/game/donjon/Salle_ (1).png comme décor de salle et les planches item*.png pour les objets,
- conserver une salle neutre si aucune image correspondante n'existe.

Verification :
- aucune porte ne doit pointer vers une salle inexistante,
- les salles accessibles correspondent aux portes ouvertes,
- le bouton de test doit permettre de visualiser toutes les salles.
```

## 3. Integrer les personnages

```text
Utilise le contexte precedent.

Mission :
- Lire assets/visuel/concept/Final/card_player_*.jpg comme fiches disponibles.
- Lire les exemples du fichier docs/style/Style Visuel.md.
- Creer 8 chatons jouables ou au moins un modele reutilisable pour 8 personnages.
- Pour chaque personnage definir :
  - nom,
  - classe,
  - illustration,
  - points de vie,
  - pieces d'or,
  - competences,
  - badges,
  - description courte.
- Fournir un selecteur de personnage avant la partie.
- Afficher une fiche compacte pendant la partie.

Ne pas inventer de statistiques definitives absentes des sources :
- conserver des valeurs d'equilibre claires dans src/data.js,
- expliquer quelles valeurs sont provisoires dans README.md.

Verification :
- toutes les cartes affichent une illustration valide,
- un personnage peut etre cree, choisi et sauvegarde,
- aucune fiche ne deborde sur mobile.
```

## 4. Implementer les deplacements et tours

```text
Utilise le contexte precedent.

Mission :
- Implementer un tour par joueur.
- Chaque joueur peut se déplacer vers une salle adjacente ouverte.
- Interdire les portes fermees et les murs.
- Marquer clairement la salle active.
- Ajouter les actions :
  - lancer le dé,
  - déplacer,
  - attendre,
  - terminer son tour.
- Conserver un historique lisible des actions.
- Empêcher les actions hors tour ou hors salle valide.

Livrables :
- machine d'etat simple avec etats : accueil, selection, tour, evenement, victoire, defaite,
- transitions explicites dans le code,
- boutons désactivés quand ils ne sont pas utilisables.

Verification :
- deux joueurs alternent correctement,
- une action invalide ne modifie pas l'etat,
- recharger une partie restauree reprend au bon tour.
```

## 5. Ajouter les cartes-defis de multiplication

```text
Utilise le contexte precedent.

Mission :
- Creer des cartes de defis pour les multiplications.
- Une carte affiche une operation simple, par exemple 6 × 4 = ?.
- Permettre une reponse au clavier ou avec des boutons numeriques.
- Generer les questions selon un niveau configurable.
- Donner une recompense en cas de reussite.
- Donner une penalite lisible en cas d'echec.
- Afficher un retour immediat sans masquer la reponse trop vite.

Valeurs pedagogiques :
- niveau debutant : tables simples,
- niveau intermediaire : tables completes,
- niveau avance : plus grand facteur et petite limite de temps optionnelle.

Verification :
- aucune division par zéro,
- aucune reponse multiple acceptée par erreur,
- une partie peut etre jouee sans saisie souris,
- les parametres sont sauvegardes.
```

## 6. Creer les combats

```text
Utilise le contexte precedent.

Mission :
- Lire le fichier source DOCX ou l'emplacement Markdown correspondant avant implementation :
  docs/systemes/Cat-Système de Combat.md est actuellement a completer.
- Ne pas inventer un systeme de combat complet si aucune regle detaillee n'est disponible.
- Proposer une MVP minimaliste uniquement :
  - choix Attaquer, Défendre ou Utiliser une competence,
  - points de vie joueur et ennemi,
  - resultats clairs,
  - victoire, defaite et recompense.
- Centraliser les statistiques de combat dans src/data.js.
- Demander une confirmation avant toute action destructrice ou irreversible.

Livrables :
- interface de combat modale,
- journal des degats,
- resume de recompense apres victoire.

Verification :
- aucune PV negative,
- un ennemi est vaincu exactement une fois,
- defaite suivie d'une phase claire,
- combat accessible au clavier.
```

## 7. Ajouter quetes, boutique et marchandage

```text
Utilise le contexte precedent.

Mission :
- Traiter les fichiers Markdown correspondants comme des emplacements a completer :
  docs/systemes/Cat-Système de Quête.md
  docs/systemes/Cat-Système de Marchandage.md
- Utiliser uniquement les éléments confirmes dans les sources disponibles :
  quetes avec objectif et recompense,
  boutique avec objets,
  monnaie en pieces d'or.
- Creer une boutique simple :
  - affichage du stock,
  - prix,
  - achat possible uniquement si l'or suffit,
  - mise à jour immediate de l'inventaire.
- Creer au moins une quete de base :
  - objectif,
  - progression,
  - recompense.

Verification :
- aucune achat avec fonds insuffisants,
- le stock ne devient pas negatif,
- progression et recompense ne sont attribuees qu'une fois.
```

## 8. Implementer la progression et sauvegarde

```text
Utilise le contexte precedent.

Mission :
- Ajouter progression :
  - niveau,
  - experience ou badges,
  - recompenses,
  - inventaire,
  - verrouillage d'une salle finale.
- Ajouter localStorage avec version de sauvegarde.
- Ajouter Reprendre, Nouvelle partie, Sauvegarder et Effacer la sauvegarde.
- Ajouter une migration simple si le format change.
- Exporter une sauvegarde JSON et permettre son import.
- Ne jamais faire planter le jeu avec une sauvegarde corrompue.

Verification :
- sauvegarde rechargee a l'identique,
- JSON invalide affiche un message,
- nouvelle partie ne laisse aucun ancien etat actif,
- ancienne sauvegarde utilise une migration ou est remplacée proprement.
```

## 9. Finaliser la direction artistique

```text
Utilise le contexte precedent.

Mission :
- Implementer la direction de docs/style/Style Visuel.md.
- Produire un theme cohérent :
  - palette vive,
  - contrastes eleves,
  - contours noirs epais,
  - formes arrondies,
  - cartes rectangulaires arrondies,
  - decor Dragon Quest-like mais original.
- Utiliser les assets existants en priorité.
- Ajouter des états visuels :
  - survol,
  - selection,
  - succes,
  - erreur,
  - danger,
  - désactivé.
- Ajouter prefers-reduced-motion.
- Rendre toutes les illustrations redimensionnables.

Verification :
- controle visuel desktop 1440 x 900,
- controle mobile 390 x 844,
- aucun texte illisible sur les images,
- aucun asset manquant,
- aucune dependance externe nécessaire.
```

## 10. Tests, audit et recette finale

```text
Utilise le contexte precedent.

Mission :
- Ajouter des tests unitaires légers pour les fonctions pures.
- Ajouter un script npm serve ou utiliser une solution sans dépendance.
- Ajouter une checklist de recette dans README.md.
- Vérifier :
  - démarrage,
  - création de partie,
  - sélection des chatons,
  - sauvegarde,
  - chargement,
  - déplacement,
  - multiplication,
  - combat,
  - boutique,
  - victoire,
  - defaite,
  - responsive,
  - accessibilité clavier.
- Corriger les erreurs sans élargir artificiellement le périmètre.

Sortie attendue :
- jeu completement jouable dans le navigateur,
- aucune erreur console,
- aucun asset casse,
- instructions de lancement precises,
- liste des mécaniques encore à concevoir.
```
