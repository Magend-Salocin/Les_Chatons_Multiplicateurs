// Le Restaurant des Moustaches : écrans, navigation et boucle du service.
// Écrans : gestion (préparation et ses sous-écrans), service, bilan. La page s'ouvre sur la préparation du jour.
(function () {
  "use strict";
  const D = window.TaverneData;
  const R = window.TaverneRules;
  const S = window.TaverneService;
  const FX = window.TaverneFx;
  const esc = FX.escapeHtml;

  const app = document.getElementById("app");
  // Ouverte depuis le jeu, la page reçoit le profil après le # (#profil=…) et lui envoie ses bilans.
  const profileMatch = /profil=([^&]+)/.exec(window.location.hash);
  const saveKey = R.saveKey(profileMatch ? decodeURIComponent(profileMatch[1]) : "");
  // Hôte du restaurant du village d'où la page est ouverte (le Tavernier Moustache par défaut).
  const hostMatch = /hote=([^&]+)/.exec(window.location.hash);
  const host = hostMatch ? decodeURIComponent(hostMatch[1]) : "";
  // Le chaton de l'enfant tient la cuisine ; jamais personnalisé, il laisse la place au tavernier.
  const kittenMatch = /chaton=([^&]+)/.exec(window.location.hash);
  const heroLook = kittenMatch ? window.KittenCatalog.decode(decodeURIComponent(kittenMatch[1])) : null;
  const chef = heroLook ? { look: heroLook, prop: "cuillere" } : D.TAVERN_KEEPER;
  const MINETTE = D.STAFF.find(function (member) { return member.id === "minette"; });
  const REACTION_MS = 1500;
  const page = window.GameMiniGamePage;
  const LEAVE_WARNING = "La journée en cours sera annulée. Tes pièces et tes ingrédients ne bougent pas.";
  let state = loadGame() || R.newGame();
  let screen = "hub";        // hub | panel | service | report
  let panel = null;          // menu | pantry | staff | upgrades | objectives | help
  let service = null;
  let report = null;
  let modal = null;          // { kind, ... } : nouvelle partie, calcul, pause
  let frameId = null;
  let chefReaction = null;   // { attitude, until } : joie ou déception passagère du chef.

  // ---------- Sauvegarde ----------

  function loadGame() {
    try {
      return R.deserialize(localStorage.getItem(saveKey) || "");
    } catch (error) {
      return null;
    }
  }

  function saveGame() {
    try {
      localStorage.setItem(saveKey, R.serialize(state));
    } catch (error) {
      // Navigation privée ou stockage plein : la partie continue sans sauvegarde.
    }
  }

  // Effets sonores partagés avec le jeu (src/sound) ; la page reste muette s'ils ne sont pas chargés.
  function sound(name) {
    if (window.GameSound) window.GameSound.effect(name);
  }

  function soundsOn() {
    return !window.GameSound || window.GameSound.areEffectsEnabled();
  }

  // Icônes des ingrédients d'une recette : 🐟🐟🌾 pour deux poissons et une farine.
  function ingredientIcons(recipe) {
    return D.INGREDIENTS.map(function (ingredient) { return ingredient.icon.repeat(recipe.ingredients[ingredient.id] || 0); }).join("");
  }

  // Applique le résultat d'une action de gestion : message, objectifs, sauvegarde, nouveau rendu.
  function apply(result) {
    FX.toast(result.message, result.ok ? "good" : "bad");
    sound(result.ok ? "achat" : "achat-refuse");
    if (result.ok) {
      R.checkObjectives(state).forEach(announceObjective);
      saveGame();
    }
    render();
  }

  function announceObjective(objective) {
    FX.toast("🎯 Objectif réussi : " + objective.text + " (+" + objective.reward + " 🪙)", "gold");
  }

  // ---------- Petits gabarits ----------

  function stars(count, max) {
    let html = "";
    for (let i = 0; i < max; i++) html += i < count ? "★" : "☆";
    return '<span class="rating" role="img" aria-label="' + count + " sur " + max + '">' + html + "</span>";
  }

  function hud() {
    return '<div class="hud">' +
      '<span class="hud-chip" title="Pièces">🪙 <b>' + state.coins + "</b></span>" +
      '<span class="hud-chip" title="Réputation">⭐ <b>' + state.reputation + "</b></span>" +
      D.INGREDIENTS.map(function (ingredient) {
        return '<span class="hud-chip" title="' + ingredient.name + '">' + ingredient.icon + " <b>" + state.ingredients[ingredient.id] + "</b></span>";
      }).join("") +
      '<span class="hud-chip" title="Jour">📅 Jour <b>' + state.day + "</b></span>" +
      '<span class="hud-chip" title="Employés">🐾 <b>' + R.staffCount(state) + "</b>/4</span>" +
      "</div>";
  }

  function soundButton() {
    if (!window.GameSound) return "";
    const on = soundsOn();
    return '<button class="btn btn-small btn-ghost sound-btn" data-action="toggle-sound" aria-pressed="' + on + '" aria-label="' + (on ? "Couper les sons" : "Remettre les sons") + '">' + (on ? "🔊" : "🔇") + "</button>";
  }

  function topBar(title, back) {
    return '<header class="topbar">' +
      (back ? '<button class="btn btn-small back-btn" data-action="' + back + '" aria-label="Retour à la préparation">←</button>' : "") +
      '<h1 class="shop-sign">' + title + "</h1>" + soundButton() + "</header>";
  }

  function hostPortrait() {
    const file = D.HOST_PORTRAITS[host] || D.HOST_PORTRAITS["Tavernier Moustache"];
    return '<img src="../../../assets/visuel/game/pnj/' + file + '" alt="" width="60" height="60">';
  }

  function eventCard(event, compact) {
    if (!event) return "";
    const reward = event.reward;
    const rewardText = "+" + reward.coins + " 🪙 · +" + reward.reputation + " ⭐" + (reward.recipe ? " · nouvelle recette" : "");
    return '<div class="card event-card"><div class="event-icon">' + event.icon + "</div><div>" +
      "<h3>Événement : " + esc(event.name) + "</h3>" +
      (compact ? "" : "<p>" + esc(event.description) + "</p>") +
      '<p class="muted">Récompense : ' + rewardText + "</p></div></div>";
  }

  // ---------- Gestion (phase de préparation) ----------

  // Accueil de l'hôte, le premier jour seulement. Texte provisoire pour les hôtes des autres villages.
  function greeting() {
    if (state.day > 1) return "";
    if (!host || host === "Tavernier Moustache") return "Bienvenue, chef ! Mon restaurant a besoin de toi. ";
    return "Bienvenue, chef ! " + host + " te prête sa cuisine. ";
  }

  // Conseil du Tavernier Moustache selon la situation du jour.
  function moustacheAdvice() {
    const event = R.eventForDay(state.day);
    if (R.needsCharity(state)) return "Plus de pièces ni d'ingrédients ? Va voir Bernique au garde-manger, elle peut t'aider.";
    if (event && event.focus && !event.focus.some(function (id) { return state.menu.indexOf(id) !== -1; })) {
      const names = event.focus.filter(function (id) { return state.unlockedRecipes.indexOf(id) !== -1; }).map(function (id) { return R.recipe(id).name; });
      return "Aujourd'hui, c'est « " + event.name + " » ! Mets " + (names.join(" ou ") || "la bonne recette") + " au menu.";
    }
    const missing = R.missingIngredients(state);
    const short = D.INGREDIENTS.filter(function (ingredient) { return missing[ingredient.id] > 0; });
    if (short.length) {
      return "Il manque des ingrédients pour aujourd'hui : " + short.map(function (ingredient) { return ingredient.icon + " " + missing[ingredient.id]; }).join(", ") + ". Passe au garde-manger !";
    }
    if (state.day === 1) return "Vérifie ton menu, puis ouvre le restaurant. Je compte sur toi !";
    const next = R.nextTavernLevel(state);
    if (next && state.coins >= next.cost && state.reputation >= next.reputation) return "Tu as de quoi agrandir le restaurant ! Regarde les améliorations.";
    if (R.staffCount(state) === 0 && state.coins >= 30) return "Une cuisinière t'aiderait beaucoup. Minette cherche du travail !";
    return event ? "Grand jour aujourd'hui : " + event.name + " ! " : "Tout est prêt ? Les clients ont faim !";
  }

  function renderHub() {
    const event = R.eventForDay(state.day);
    const objectives = R.openObjectives(state).map(function (objective) {
      const value = Math.min(objective.target, R.objectiveValue(state, objective.stat));
      return '<li><span>' + esc(objective.text) + '</span><span class="muted">' + value + "/" + objective.target + " · +" + objective.reward + " 🪙</span></li>";
    }).join("");
    const menu = state.menu.map(function (id) { const recipe = R.recipe(id); return '<span class="menu-pill">' + recipe.icon + " " + esc(recipe.name) + "</span>"; }).join("");
    return topBar("Jour " + state.day + " · Préparation") + hud() +
      FX.tavernScene(state, D, R, chef) +
      '<div class="advice">' + hostPortrait() + '<p>' + esc(greeting() + moustacheAdvice()) + "</p></div>" +
      eventCard(event) +
      '<div class="card"><h3>📜 Menu du jour</h3><div class="menu-pills">' + menu + "</div></div>" +
      '<nav class="hub-nav">' +
      '<button class="btn nav-btn" data-action="panel" data-id="menu">🍲<span>Cuisine et menu</span></button>' +
      '<button class="btn nav-btn" data-action="panel" data-id="pantry">🧺<span>Garde-manger</span></button>' +
      '<button class="btn nav-btn" data-action="panel" data-id="staff">🐾<span>Employés</span></button>' +
      '<button class="btn nav-btn" data-action="panel" data-id="upgrades">🔨<span>Améliorations</span></button>' +
      "</nav>" +
      '<div class="card"><h3>🎯 Objectifs <button class="link" data-action="panel" data-id="objectives">tout voir</button></h3><ul class="objectives">' + (objectives || "<li>Tous les objectifs sont réussis. Bravo, chef !</li>") + "</ul></div>" +
      '<button class="btn btn-big btn-go open-btn" data-action="open">☀️ Ouvrir le restaurant · ' + R.customerCount(state, event) + " clients attendus</button>" +
      '<div class="hub-foot"><button class="link" data-action="panel" data-id="help">Comment jouer</button> · <button class="link" data-action="new-game">Recommencer à zéro</button></div>';
  }

  // ---------- Sous-écrans de gestion ----------

  function recipeStats(recipe) {
    return '<span class="recipe-stats">' + ingredientIcons(recipe) + " · 🪙 " + recipe.price + " · ⏱ " + recipe.prepSeconds + " s · " + stars(recipe.difficulty, 3) + "</span>";
  }

  function renderMenuPanel() {
    const level = R.tavernLevel(state);
    const rows = D.RECIPES.map(function (recipe) {
      const known = state.unlockedRecipes.indexOf(recipe.id) !== -1;
      const onMenu = state.menu.indexOf(recipe.id) !== -1;
      let action;
      if (known) {
        action = '<button class="btn btn-small ' + (onMenu ? "btn-green" : "") + '" data-action="toggle-menu" data-id="' + recipe.id + '">' + (onMenu ? "✓ Au menu" : "+ Ajouter") + "</button>";
      } else if (recipe.event) {
        const event = R.byId(D.EVENTS, recipe.event);
        action = '<span class="tag">🎁 ' + esc(event.name) + "</span>";
      } else {
        const ready = state.reputation >= recipe.reputation;
        action = '<button class="btn btn-small btn-gold" data-action="unlock-recipe" data-id="' + recipe.id + '"' + (ready ? "" : " disabled") + ">Débloquer · " + recipe.cost + " 🪙</button>" +
          (ready ? "" : '<span class="muted small">⭐ ' + recipe.reputation + " requis</span>");
      }
      return '<li class="recipe-row' + (known ? "" : " locked") + '"><span class="recipe-icon">' + (known ? recipe.icon : "🔒") + "</span>" +
        '<span class="recipe-info"><b>' + esc(recipe.name) + "</b>" + recipeStats(recipe) + "</span>" +
        '<span class="recipe-action">' + action + "</span></li>";
    }).join("");
    return topBar("Cuisine et menu", "hub") + hud() +
      '<div class="card"><p>Choisis les plats proposés aujourd\'hui : <b>' + state.menu.length + "/" + level.menuSlots + "</b> places. Agrandir le restaurant ajoute des places.</p>" +
      '<p class="muted small">🐟🌾🥕🥛 ingrédients d\'une portion · 🪙 prix de vente · ⏱ cuisson · ★ difficulté</p></div>' +
      '<ul class="recipe-list">' + rows + "</ul>";
  }

  function renderPantryPanel() {
    const suggested = R.suggestedIngredients(state);
    const fillPrice = R.fillPrice(state);
    const rows = D.INGREDIENTS.map(function (ingredient) {
      const stock = state.ingredients[ingredient.id];
      const need = suggested[ingredient.id];
      const status = stock >= need ? '<span class="tag tag-green">✓ assez</span>' : '<span class="tag tag-warn">il en manque ' + (need - stock) + "</span>";
      const packs = D.INGREDIENT_PACKS.map(function (pack) {
        const price = R.packPrice(state, pack);
        return '<button class="btn btn-small pack-btn" data-action="buy-pack" data-id="' + ingredient.id + ":" + pack.id + '"' + (state.coins < price ? " disabled" : "") + ">+" + pack.quantity + " · " + price + " 🪙</button>";
      }).join("");
      return '<li class="pantry-row"><span class="pantry-icon">' + ingredient.icon + '</span><span class="pantry-info"><b>' + esc(ingredient.name) + "</b>" +
        '<span class="muted small">En stock : <b>' + stock + "</b> · conseillé : " + need + "</span>" + status + '</span><span class="pantry-packs">' + packs + "</span></li>";
    }).join("");
    return topBar("Garde-manger", "hub") + hud() +
      '<div class="card"><p>Chaque recette demande ses propres ingrédients. Moustache a calculé ce qu\'il faut pour les clients du jour et ton menu.</p>' +
      (fillPrice ? '<button class="btn btn-big btn-gold" data-action="buy-missing"' + (state.coins < fillPrice ? " disabled" : "") + ">🧺 Compléter pour aujourd'hui · " + fillPrice + " 🪙</button>"
        : '<p class="tag tag-green">✓ Le garde-manger est prêt pour aujourd\'hui.</p>') +
      '<p class="muted small">Sans le bon ingrédient, impossible de cuisiner : le client repart fâché. Une souris peut aussi en voler pendant le service !</p></div>' +
      '<div class="card"><h3>🐚 Les paniers de Bernique</h3><ul class="pantry-list">' + rows + "</ul>" +
      (R.staffLevel(state, "gaston") ? '<p class="muted small">Gaston a négocié les prix : −' + Math.round(R.staffBonus(state, "gaston") * 100) + " %.</p>" : "") +
      (R.needsCharity(state) ? '<button class="btn btn-gold" data-action="charity">🤝 Demander de l\'aide à Bernique</button>' : "") +
      "</div>";
  }

  function renderStaffPanel() {
    const cards = D.STAFF.map(function (member) {
      const hired = state.staff[member.id];
      let body;
      if (!hired) {
        body = '<p class="muted">' + esc(member.levels[0].label) + "</p>" +
          '<button class="btn btn-gold" data-action="hire" data-id="' + member.id + '"' + (state.coins < member.hireCost ? " disabled" : "") + ">Recruter · " + member.hireCost + " 🪙</button>";
      } else {
        const training = R.trainingCost(state, member.id);
        body = "<p>Niveau " + stars(hired.level, 3) + " · <b>" + esc(member.levels[hired.level - 1].label) + "</b></p>";
        if (training) {
          const ratio = Math.min(1, hired.xp / training.xp);
          body += '<div class="bar"><span style="width:' + Math.round(ratio * 100) + '%"></span></div>' +
            '<p class="muted small">Expérience ' + Math.min(hired.xp, training.xp) + "/" + training.xp + " · niveau suivant : " + esc(member.levels[hired.level].label) + "</p>" +
            '<button class="btn btn-small btn-green" data-action="train" data-id="' + member.id + '"' + (ratio < 1 || state.coins < training.cost ? " disabled" : "") + ">Former · " + training.cost + " 🪙</button>";
        } else {
          body += '<p class="muted small">Niveau maximum atteint. Quelle équipe !</p>';
        }
      }
      return '<li class="card staff-card' + (hired ? " hired" : "") + '">' + FX.cat(member, hired ? "happy" : "neutral", 96) +
        '<div><h3>' + member.name + ' <span class="tag">' + member.job + "</span></h3><p>" + esc(member.skill) + "</p>" + body + "</div></li>";
    }).join("");
    return topBar("Employés", "hub") + hud() +
      '<div class="card"><p>Salaires du jour : <b>' + R.dailyWages(state) + " 🪙</b>, payés au bilan (" + D.WAGE_PER_LEVEL + " 🪙 par niveau). Chaque client servi donne 1 point d'expérience à toute l'équipe.</p></div>" +
      '<ul class="staff-list">' + cards + "</ul>";
  }

  function renderUpgradesPanel() {
    const level = R.tavernLevel(state);
    const next = R.nextTavernLevel(state);
    const levelCard = '<div class="card"><h3>🏠 ' + esc(level.name) + " · niveau " + level.level + "/4</h3>" +
      "<p>" + level.tables + " tables · " + level.burners + " feu(x) · " + level.menuSlots + " plats au menu · jusqu'à " + level.maxCustomers + " clients</p>" +
      (next ? '<div class="next-level"><p><b>Prochain niveau : ' + esc(next.name) + "</b><br>" + esc(next.description) + "</p>" +
        "<p>" + next.tables + " tables · " + next.burners + " feu(x) · " + next.menuSlots + " plats · jusqu'à " + next.maxCustomers + " clients</p>" +
        '<button class="btn btn-gold" data-action="upgrade-tavern"' + (state.coins < next.cost || state.reputation < next.reputation ? " disabled" : "") + ">Agrandir · " + next.cost + " 🪙 · ⭐ " + next.reputation + "</button></div>"
        : "<p>Ton restaurant est le plus beau du village !</p>") + "</div>";
    const equipment = D.EQUIPMENT.map(function (item) {
      const owned = R.hasEquipment(state, item.id);
      const blocked = item.minLevel && state.tavernLevel < item.minLevel;
      const action = owned ? '<span class="tag tag-green">✓ Installé</span>'
        : '<button class="btn btn-small btn-gold" data-action="buy-equipment" data-id="' + item.id + '"' + (blocked || state.coins < item.cost ? " disabled" : "") + ">" + item.cost + " 🪙</button>" +
          (blocked ? '<span class="muted small">Restaurant niveau ' + item.minLevel + "</span>" : "");
      return '<li class="recipe-row"><span class="recipe-icon">' + item.icon + '</span><span class="recipe-info"><b>' + esc(item.name) + "</b><span class=\"muted small\">" + esc(item.description) + '</span></span><span class="recipe-action">' + action + "</span></li>";
    }).join("");
    return topBar("Améliorations", screen === "panel" && report ? "after-report" : "hub") + hud() +
      FX.tavernScene(state, D, R, chef) + levelCard +
      '<div class="card"><h3>🧰 Matériel</h3><ul class="recipe-list">' + equipment + "</ul></div>" +
      (report ? '<button class="btn btn-big btn-go" data-action="after-report">Préparer le jour ' + state.day + " →</button>" : "");
  }

  function renderObjectivesPanel() {
    const rows = D.OBJECTIVES.map(function (objective) {
      const done = state.completedObjectives.indexOf(objective.id) !== -1;
      const value = Math.min(objective.target, R.objectiveValue(state, objective.stat));
      return '<li class="' + (done ? "done" : "") + '"><span>' + (done ? "✅ " : "⬜ ") + esc(objective.text) + '</span><span class="muted">' +
        (done ? "réussi" : value + "/" + objective.target) + " · +" + objective.reward + " 🪙</span></li>";
    }).join("");
    return topBar("Objectifs", "hub") + hud() +
      '<div class="card"><p class="muted">Les trois premiers objectifs non réussis sont suivis. Leur récompense arrive dès qu\'ils sont atteints.</p><ul class="objectives">' + rows + "</ul></div>";
  }

  function renderHelpPanel() {
    return topBar("Comment jouer", "hub") +
      '<div class="card help"><ol>' +
      "<li><b>Prépare</b> ta journée : choisis le menu, achète des ingrédients, recrute et améliore ton restaurant.</li>" +
      "<li><b>Ouvre</b> le restaurant : les clients s'installent aux tables.</li>" +
      "<li>Touche un client avec <b>❗</b> pour prendre sa commande. Sa bulle montre le plat et le nombre de portions.</li>" +
      "<li>En cuisine, touche une <b>recette</b> pour la préparer sur un feu libre. Une portion à la fois !</li>" +
      "<li>Le plat arrive sur le <b>comptoir</b> : touche-le, puis touche le client qui l'a commandé.</li>" +
      "<li>À la <b>caisse</b>, quand un client prend plusieurs portions, calcule le prix : une bonne réponse rapporte une pièce par portion.</li>" +
      "<li>Surveille la <b>jauge de patience</b> : plus tu sers vite, plus le pourboire et la réputation sont grands.</li>" +
      "<li>Une souris dans la cuisine ? Touche-la vite avant qu'elle vole un ingrédient. Touche les tables sales pour les nettoyer.</li>" +
      "</ol></div>" +
      '<button class="btn btn-big btn-go" data-action="hub">C\'est parti !</button>';
  }

  const PANELS = { menu: renderMenuPanel, pantry: renderPantryPanel, staff: renderStaffPanel, upgrades: renderUpgradesPanel, objectives: renderObjectivesPanel, help: renderHelpPanel };

  // ---------- Bilan ----------

  function heroGoldLine(heroGold) {
    return heroGold ? '<p class="hero-gold">🎒 ' + esc(heroGold.hero) + " gagne <b>" + heroGold.gold + " pièces d'or</b> pour son aventure.</p>" : "";
  }

  function renderReport() {
    const r = report;
    const row = function (label, value, kind) { return '<li><span>' + label + '</span><b class="' + (kind || "") + '">' + value + "</b></li>"; };
    const minus = function (value) { return value ? "−" + value : "0"; };
    const signed = function (value) { return (value > 0 ? "+" : "") + value; };
    let eventBlock = "";
    if (r.event) {
      eventBlock = '<div class="card event-card ' + (r.eventWon ? "won" : "lost") + '"><div class="event-icon">' + r.event.icon + "</div><div><h3>" + esc(r.event.name) + "</h3>" +
        (r.eventWon ? "<p>Réussi ! +" + r.event.reward.coins + " 🪙 · +" + r.event.reward.reputation + " ⭐" + (r.rewardRecipe ? "<br>Nouvelle recette : " + r.rewardRecipe.icon + " " + esc(r.rewardRecipe.name) + " !" : "") + "</p>"
          : "<p>Raté de peu : " + r.eventProgress + "/" + r.event.goal.count + ". Il reviendra !</p>") + "</div></div>";
    }
    const xp = r.staffXp.map(function (entry) { return "<li><span>" + esc(entry.name) + "</span><b>+" + entry.xp + " XP</b></li>"; }).join("");
    const objectives = r.objectives.map(function (objective) { return "<li>🎯 " + esc(objective.text) + " · +" + objective.reward + " 🪙</li>"; }).join("");
    const comment = r.perfect ? "Journée parfaite ! Aucun client n'est reparti fâché." : r.left > r.served ? "Journée difficile... Prépare plus d'ingrédients et cuisine en avance !" : "Belle journée, chef !";
    const mood = r.perfect || r.eventWon ? "cheer" : r.left > r.served ? "sad" : "happy";
    return topBar("Bilan du jour " + r.day) +
      (heroLook ? '<div class="report-hero">' + FX.cat({ look: heroLook }, mood, 130) + "</div>" : "") +
      '<div class="advice">' + hostPortrait() + '<p>' + comment + "</p></div>" +
      '<div class="card"><ul class="report" id="report-numbers">' +
      row("😺 Clients servis", r.served) +
      row("😾 Clients partis", r.left, r.left ? "bad" : "") +
      row("💰 Chiffre d'affaires", r.revenue + " 🪙") +
      row("💝 Pourboires", r.tips + " 🪙") +
      (r.calculationBonus ? row("🧮 Calculs justes (" + r.goodCalculations + ")", "+" + r.calculationBonus + " 🪙") : "") +
      row("🧺 Ingrédients achetés", minus(r.ingredientSpend) + " 🪙", r.ingredientSpend ? "bad" : "") +
      row("🐾 Salaires", minus(r.wages) + " 🪙", r.wages ? "bad" : "") +
      row("📈 Bénéfice", signed(r.profit) + " 🪙", r.profit >= 0 ? "good" : "bad") +
      row("⭐ Réputation", signed(r.reputationDelta), r.reputationDelta >= 0 ? "good" : "bad") +
      "</ul>" +
      (r.unpaidWages ? '<p class="muted small">Pas assez de pièces pour tous les salaires : ' + r.unpaidWages + " 🪙 non versées. L'équipe compte sur toi demain !</p>" : "") +
      heroGoldLine(r.heroGold) +
      (r.freeIngredients ? '<p class="muted small">🧺 Bernique a livré ' + r.freeIngredients + " ingrédients offerts pour demain.</p>" : "") +
      "</div>" +
      eventBlock +
      (xp ? '<div class="card"><h3>📚 Expérience de l\'équipe</h3><ul class="report">' + xp + "</ul></div>" : "") +
      (objectives ? '<div class="card"><h3>Objectifs réussis</h3><ul class="objectives">' + objectives + "</ul></div>" : "") +
      '<div class="report-actions">' +
      '<button class="btn btn-big btn-gold" data-action="report-upgrades">🔨 Améliorer le restaurant</button>' +
      '<button class="btn btn-big btn-go" data-action="after-report">Préparer le jour ' + state.day + " →</button>" +
      (page.embedded ? '<button class="btn btn-ghost" data-action="finish">Terminé</button>' : "") + "</div>";
  }

  // ---------- Service ----------

  function renderServiceShell() {
    const event = service.event;
    const recipes = state.menu.map(function (id) {
      const recipe = R.recipe(id);
      return '<button class="recipe-btn" data-action="cook" data-id="' + id + '"><span class="recipe-btn-icon">' + recipe.icon + "</span>" +
        '<span class="recipe-btn-name">' + esc(recipe.name) + '</span><span class="recipe-btn-cost">' + ingredientIcons(recipe) + '</span><span class="recipe-btn-todo" data-todo="' + id + '"></span></button>';
    }).join("");
    return '<div class="service">' +
      '<div class="service-hud"><span class="hud-chip">🪙 <b id="sv-coins"></b></span><span class="hud-chip">👥 <b id="sv-queue"></b></span>' +
      D.INGREDIENTS.map(function (ingredient) { return '<span class="hud-chip" title="' + ingredient.name + '">' + ingredient.icon + ' <b id="sv-ing-' + ingredient.id + '"></b></span>'; }).join("") +
      (event ? '<span class="hud-chip hud-event">' + event.icon + ' <b id="sv-event"></b></span>' : "") +
      soundButton() + '<button class="btn btn-small btn-ghost" data-action="pause" aria-label="Pause">⏸</button></div>' +
      '<p class="service-hint" id="sv-hint"></p>' +
      '<section class="hall" aria-label="Salle"><div class="hall-grid" id="sv-tables">' +
      service.tables.map(function (table) { return '<button class="table-card" data-action="table" data-id="' + table.index + '" id="sv-table-' + table.index + '"></button>'; }).join("") +
      "</div></section>" +
      '<section class="pass" aria-label="Comptoir"><span class="pass-label">Comptoir</span><div class="pass-dishes" id="sv-counter"></div></section>' +
      '<section class="kitchen" aria-label="Cuisine"><div class="kitchen-top"><span class="chef" id="sv-chef"></span><div class="burners" id="sv-burners"></div><div class="mouse-zone" id="sv-mouse"></div></div>' +
      '<div class="recipe-grid">' + recipes + "</div></section>" +
      "</div>";
  }

  // Ne réécrit un élément que si son contenu change : les animations en cours ne sont pas coupées.
  function patch(element, html) {
    if (element && element.__html !== html) {
      element.innerHTML = html;
      element.__html = html;
    }
  }
  function byId(id) { return document.getElementById(id); }

  function patienceLevel(ratio) {
    return ratio > 0.55 ? "ok" : ratio > 0.25 ? "warn" : "danger";
  }

  function tableHtml(table) {
    if (table.status === "empty") return '<span class="table-empty">🪑<br>Table libre</span>';
    if (table.status === "dirty") return '<span class="table-dirty">🧽<br>' + (R.staffLevel(state, "felix") ? "Félix nettoie..." : "Toucher pour nettoyer") + "</span>";
    const customer = table.customer;
    const def = customer.def;
    const order = customer.order;
    const recipe = R.recipe(order.recipeId);
    const ratio = customer.remaining / customer.patience;
    const canServe = customer.phase === "waiting" && service.selected === order.recipeId;
    let mood = customer.phase === "leaving" ? (customer.mood === "happy" ? "cheer" : "angry") : customer.phase === "eating" ? "eating" : ratio < 0.25 ? "angry" : "neutral";
    if (customer.phase === "waiting" && canServe) mood = "happy";
    let bubble;
    if (customer.phase === "ordering") bubble = '<span class="bubble bubble-alert">❗ Commande</span>';
    else if (customer.phase === "waiting") bubble = '<span class="bubble bubble-order"><span class="order-dish">' + recipe.icon + (order.quantity > 1 ? ' <b>× ' + order.quantity + "</b>" : "") + '</span><span class="order-name">' + esc(recipe.name) + "</span></span>";
    else if (customer.phase === "eating") bubble = '<span class="bubble">' + recipe.icon.repeat(order.quantity) + " Miam !</span>";
    else bubble = '<span class="bubble bubble-' + customer.mood + '">' + esc(customer.line) + "</span>";
    const showBar = customer.phase === "ordering" || customer.phase === "waiting";
    return '<span class="table-inner phase-' + customer.phase + (canServe ? " can-serve" : "") + '">' + bubble +
      '<span class="table-cat">' + FX.cat(def, mood, 60) + "</span>" +
      '<span class="table-name">' + (customer.regular ? "⭐ " : "") + esc(def.name) + "</span>" +
      (customer.phase === "waiting" && customer.line ? '<span class="table-line">« ' + esc(customer.line) + " »</span>" : "") +
      (showBar ? '<span class="bar patience patience-' + patienceLevel(ratio) + '"><span data-patience="' + table.index + '"></span></span>' : "") +
      "</span>";
  }

  function burnerHtml(burner, index) {
    if (!burner) return '<div class="burner idle"><span class="pot">🍳</span><span class="burner-label">Feu ' + (index + 1) + " libre</span></div>";
    const recipe = R.recipe(burner.recipeId);
    const blocked = burner.elapsed >= burner.total;
    return '<div class="burner cooking"><span class="pot"><span class="steam">♨</span>' + recipe.icon + '</span><span class="burner-label">' + (blocked ? "Comptoir plein !" : esc(recipe.name)) + "</span>" +
      '<span class="bar"><span data-burner="' + index + '"></span></span></div>';
  }

  // Portions encore à lancer pour chaque recette : commandes en attente moins comptoir et cuisson.
  function portionsToCook() {
    const todo = {};
    service.tables.forEach(function (table) {
      const customer = table.customer;
      if (customer && customer.phase === "waiting") todo[customer.order.recipeId] = (todo[customer.order.recipeId] || 0) + customer.order.quantity;
    });
    Object.keys(service.counter).forEach(function (id) { if (todo[id]) todo[id] -= service.counter[id]; });
    service.burners.forEach(function (burner) { if (burner && todo[burner.recipeId]) todo[burner.recipeId] -= 1; });
    return todo;
  }

  function serviceHint() {
    const customers = service.tables.map(function (table) { return table.customer; }).filter(Boolean);
    if (service.selected) return "👉 Touche le client qui a commandé " + R.recipe(service.selected).name + ".";
    if (customers.some(function (customer) { return customer.phase === "ordering"; })) return "👉 Touche un client avec ❗ pour prendre sa commande.";
    if (Object.keys(service.counter).length) return "👉 Touche un plat sur le comptoir, puis le client.";
    if (customers.some(function (customer) { return customer.phase === "waiting"; })) return "👉 Touche une recette en cuisine pour préparer les commandes.";
    if (service.tables.some(function (table) { return table.status === "dirty"; }) && !R.staffLevel(state, "felix")) return "👉 Touche les tables sales pour les nettoyer.";
    return service.queue > 0 ? "Les clients arrivent..." : "Les derniers clients finissent leur repas.";
  }

  // Le chef cuisine quand un feu est allumé et réagit à ce qui se passe en salle ; Minette l'aide si elle est recrutée.
  function chefHtml() {
    const cooking = service.burners.some(Boolean);
    const attitude = chefReaction && performance.now() < chefReaction.until ? chefReaction.attitude : cooking ? "cooking" : "neutral";
    return FX.cat(chef, attitude, 84) + (R.staffLevel(state, "minette") ? FX.cat(MINETTE, cooking ? "cooking" : "happy", 62) : "");
  }

  function updateService() {
    byId("sv-coins").textContent = state.coins + service.earnings();
    byId("sv-queue").textContent = service.queue + " à venir";
    D.INGREDIENTS.forEach(function (ingredient) {
      const chip = byId("sv-ing-" + ingredient.id);
      chip.textContent = service.ingredients[ingredient.id];
      chip.parentElement.classList.toggle("is-empty", service.ingredients[ingredient.id] === 0);
    });
    if (service.event) byId("sv-event").textContent = Math.min(service.eventProgress(), service.event.goal.count) + "/" + service.event.goal.count;
    byId("sv-hint").textContent = serviceHint();

    service.tables.forEach(function (table) {
      const element = byId("sv-table-" + table.index);
      patch(element, tableHtml(table));
      element.classList.toggle("is-dirty", table.status === "dirty");
      const bar = element.querySelector("[data-patience]");
      if (bar && table.customer) bar.style.width = Math.max(0, table.customer.remaining / table.customer.patience * 100) + "%";
    });

    const burners = byId("sv-burners");
    patch(burners, service.burners.map(burnerHtml).join(""));
    service.burners.forEach(function (burner, index) {
      const bar = burners.querySelector('[data-burner="' + index + '"]');
      if (bar && burner) bar.style.width = (burner.elapsed / burner.total * 100) + "%";
    });
    patch(byId("sv-chef"), chefHtml());

    const dishes = Object.keys(service.counter).map(function (id) {
      const recipe = R.recipe(id);
      return '<button class="dish' + (service.selected === id ? " selected" : "") + '" data-action="dish" data-id="' + id + '" data-dish="' + id + '">' + recipe.icon + "<b>× " + service.counter[id] + "</b></button>";
    }).join("");
    patch(byId("sv-counter"), (dishes || '<span class="muted small">Les plats prêts arrivent ici.</span>') +
      '<span class="pass-count">' + service.counterTotal() + "/" + service.counterCapacity + "</span>");

    patch(byId("sv-mouse"), service.mouse ? '<button class="mouse" data-action="mouse" style="left:' + service.mouse.position + '%" aria-label="Chasser la souris">🐭</button>' : "");

    const todo = portionsToCook();
    const freeBurner = service.burners.indexOf(null) !== -1;
    document.querySelectorAll("[data-todo]").forEach(function (badge) {
      const id = badge.getAttribute("data-todo");
      const count = Math.max(0, todo[id] || 0);
      badge.textContent = count ? "à faire : " + count : "";
      const button = badge.parentElement;
      button.classList.toggle("is-wanted", count > 0);
      button.classList.toggle("is-disabled", !freeBurner || !R.canCook(service.ingredients, R.recipe(id)));
    });
  }

  const SERVICE_SOUNDS = {
    arrive: "taverne-clochette", order: "taverne-commande", cook: "taverne-cuisson", "dish-ready": "taverne-plat-pret",
    served: "taverne-service", paid: "taverne-caisse", left: "taverne-fache", wrong: "achat-refuse",
    mouse: "taverne-souris", "mouse-stole": "taverne-fache", "mouse-caught": "souris-envoyee"
  };

  const CHEF_REACTIONS = { paid: "cheer", "mouse-caught": "cheer", left: "sad", wrong: "sad", "mouse-stole": "sad" };

  function onServiceEvent(type, detail) {
    if (CHEF_REACTIONS[type]) chefReaction = { attitude: CHEF_REACTIONS[type], until: performance.now() + REACTION_MS };
    if (SERVICE_SOUNDS[type]) sound(SERVICE_SOUNDS[type]);
    const table = detail.table !== undefined ? byId("sv-table-" + detail.table) : null;
    if (type === "arrive") FX.preload(service.tables[detail.table].customer.def, ["happy", "cheer", "eating", "angry"]);
    if (type === "arrive") requestAnimationFrame(function () { FX.walkIn(table && table.querySelector(".table-cat")); });
    if (type === "order") requestAnimationFrame(function () { FX.pop(table && table.querySelector(".table-inner")); });
    if (type === "served") FX.fly(byId("sv-counter"), table, R.recipe(detail.recipeId).icon.repeat(detail.quantity));
    if (type === "paid") {
      FX.coins(table, byId("sv-coins"), detail.price + (detail.tip || 0) + (detail.bonus || 0));
      FX.floatText(table, "+" + detail.price + " 🪙", "coin");
      if (detail.tip) FX.floatText(table, "+" + detail.tip + " pourboire", "tip", 250);
      if (detail.bonus) FX.floatText(table, "+" + detail.bonus + " 🧮", "tip", 500);
      if (detail.grade === 2) FX.floatText(table, "⭐ Parfait !", "star", 700);
    }
    if (type === "left") { FX.shake(table); FX.floatText(table, "😾 −2 ⭐", "bad"); }
    if (type === "wrong") FX.shake(table);
    if (type === "dish-ready") requestAnimationFrame(function () { FX.pop(document.querySelector('[data-dish="' + detail.recipeId + '"]')); });
    if (type === "mouse") FX.toast("🐭 Une souris dans la cuisine ! Touche-la vite !", "bad");
    if (type === "mouse-stole") FX.toast("La souris a filé avec " + detail.ingredient.icon + " " + detail.ingredient.name.toLowerCase() + " !", "bad");
    if (type === "mouse-caught") FX.floatText(byId("sv-mouse"), "Ouste ! +1 ⭐", "star");
    if (type === "calculation") { modal = { kind: "calculation", quiz: detail, answered: null }; renderModal(); }
    if (type === "finished") setTimeout(endService, 900);
  }

  function startService() {
    service = S.createService(state);
    service.onEvent = onServiceEvent;
    chefReaction = null;
    FX.preload(chef, ["neutral", "cooking", "cheer", "sad"]);
    FX.preload(MINETTE, ["happy", "cooking"]);
    page.guardLeave("taverne", LEAVE_WARNING);
    screen = "service";
    render();
    let last = performance.now();
    const frame = function (now) {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      service.tick(dt);
      updateService();
      if (!service.finished) frameId = requestAnimationFrame(frame);
    };
    frameId = requestAnimationFrame(frame);
  }

  function stopLoop() {
    if (frameId) cancelAnimationFrame(frameId);
    frameId = null;
  }

  function endService() {
    stopLoop();
    page.guardLeave("taverne", "");
    report = R.settleDay(state, service.result());
    report.objectives.forEach(announceObjective);
    service = null;
    saveGame();
    screen = "report";
    render();
    window.scrollTo(0, 0);
    FX.countUp(document.querySelectorAll("#report-numbers b"));
    sound("mini-recolte");
    if (report.eventWon || report.perfect) {
      sound("victoire");
      window.GameFx.confetti();
    }
    page.tell("taverne", { type: "day-complete", day: report.day, served: report.served, eventWon: report.eventWon });
  }

  // Messages du jeu : pause quand l'enfant demande à quitter, ou l'or gagné par le héros, ajouté au bilan affiché.
  window.addEventListener("message", function (event) {
    if (event.source !== window.parent || event.origin !== window.location.origin) return;
    const message = event.data;
    if (!message || message.game !== "taverne") return;
    if (message.type === "pause") pauseService();
    if (message.type !== "reward" || !report) return;
    report.heroGold = { gold: message.gold, hero: message.hero };
    FX.toast("🎒 " + message.hero + " gagne " + message.gold + " pièces d'or pour son aventure !", "gold");
    // Le bilan s'affiche déjà : seule la ligne d'or s'ajoute, sans couper les nombres qui montent.
    const numbers = byId("report-numbers");
    if (screen === "report" && numbers) numbers.insertAdjacentHTML("afterend", heroGoldLine(report.heroGold));
  });

  function pauseService() {
    if (service && !service.finished && !modal) ACTIONS.pause();
  }

  function abandonDay() {
    stopLoop();
    page.guardLeave("taverne", "");
    service = null;
    modal = null;
    screen = "hub";
    FX.toast("Journée annulée : rien n'a été dépensé.", "info");
    render();
  }

  // ---------- Fenêtres ----------

  function renderModal() {
    let box = byId("modal");
    if (!modal) { if (box) box.remove(); return; }
    if (!box) {
      box = document.createElement("div");
      box.id = "modal";
      box.className = "modal";
      document.body.appendChild(box);
      box.addEventListener("click", handleClick);
    }
    let html = "";
    if (modal.kind === "calculation") {
      const quiz = modal.quiz;
      const dishes = Array.from({ length: quiz.quantity }, function () {
        return '<span class="calc-dish">' + quiz.recipe.icon + "<small>" + quiz.unitPrice + " 🪙</small></span>";
      }).join("");
      const feedback = modal.answered === null ? ""
        : '<p class="calc-feedback ' + (modal.answered ? "good" : "bad") + '">' + (modal.answered ? "Bravo ! " : "Presque ! ") + quiz.quantity + " × " + quiz.unitPrice + " = " + quiz.answer + " pièces</p>";
      html = '<div class="modal-box" role="dialog" aria-modal="true" aria-labelledby="calc-title"><h2 id="calc-title">🧾 La caisse</h2>' +
        "<p>" + esc(quiz.customerName) + " a mangé <b>" + quiz.quantity + " × " + esc(quiz.recipe.name) + "</b> à " + quiz.unitPrice + " pièces.</p>" +
        '<div class="calc-dishes">' + dishes + "</div><p><b>Combien faut-il encaisser ?</b></p>" +
        '<div class="calc-choices">' + quiz.choices.map(function (value) {
          const cls = modal.answered === null ? "" : value === quiz.answer ? " right" : value === modal.picked ? " wrong" : "";
          return '<button class="btn btn-big calc-choice' + cls + '" data-action="answer" data-id="' + value + '"' + (modal.answered === null ? "" : " disabled") + ">" + value + " 🪙</button>";
        }).join("") + "</div>" + feedback + "</div>";
    } else if (modal.kind === "pause") {
      html = '<div class="modal-box" role="dialog" aria-modal="true"><h2>⏸ Pause</h2><p>Les clients attendent sagement.</p>' +
        '<button class="btn btn-big btn-go" data-action="resume">▶ Reprendre</button>' +
        '<button class="btn btn-ghost" data-action="abandon">Annuler la journée</button>' +
        '<p class="muted small">Annuler rend les ingrédients utilisés et ne fait pas passer de jour.</p></div>';
    } else if (modal.kind === "new-game") {
      html = '<div class="modal-box" role="dialog" aria-modal="true"><h2>Recommencer à zéro ?</h2><p>Le restaurant actuel (jour ' + state.day + ") sera effacé.</p>" +
        '<button class="btn btn-big btn-go" data-action="confirm-new-game">Oui, recommencer</button>' +
        '<button class="btn btn-ghost" data-action="close-modal">Non, garder mon restaurant</button></div>';
    }
    box.innerHTML = html;
    const focusable = box.querySelector("button:not([disabled])");
    if (focusable) focusable.focus();
  }

  // ---------- Rendu et actions ----------

  function render() {
    document.body.dataset.screen = screen;
    if (screen === "hub") app.innerHTML = renderHub();
    else if (screen === "panel") app.innerHTML = PANELS[panel]();
    else if (screen === "report") app.innerHTML = renderReport();
    else if (screen === "service") { app.innerHTML = renderServiceShell(); updateService(); }
    renderModal();
  }

  function go(nextScreen, nextPanel) {
    screen = nextScreen;
    panel = nextPanel || null;
    render();
    window.scrollTo(0, 0);
  }

  function startNewGame() {
    state = R.newGame();
    report = null;
    modal = null;
    saveGame();
    go("hub");
  }

  const ACTIONS = {
    "new-game": function () { modal = { kind: "new-game" }; renderModal(); },
    "confirm-new-game": startNewGame,
    "close-modal": function () { modal = null; renderModal(); },
    "finish": function () { page.close("taverne"); },
    "hub": function () { report = null; go("hub"); },
    "panel": function (id) { go("panel", id); },
    "toggle-menu": function (id) { apply(R.toggleMenu(state, id)); },
    "unlock-recipe": function (id) { apply(R.unlockRecipe(state, id)); },
    "buy-pack": function (id) { const parts = id.split(":"); apply(R.buyIngredients(state, parts[0], parts[1])); },
    "buy-missing": function () { apply(R.buyMissing(state)); },
    "toggle-sound": function () {
      if (!window.GameSound) return;
      window.GameSound.toggleEffects();
      document.querySelectorAll(".sound-btn").forEach(function (button) {
        const on = soundsOn();
        button.textContent = on ? "🔊" : "🔇";
        button.setAttribute("aria-pressed", String(on));
        button.setAttribute("aria-label", on ? "Couper les sons" : "Remettre les sons");
      });
    },
    "charity": function () { apply(R.takeCharity(state)); },
    "hire": function (id) { apply(R.hire(state, id)); },
    "train": function (id) { apply(R.train(state, id)); },
    "buy-equipment": function (id) { apply(R.buyEquipment(state, id)); },
    "upgrade-tavern": function () { apply(R.upgradeTavern(state)); },
    "report-upgrades": function () { go("panel", "upgrades"); },
    "after-report": function () { report = null; go("hub"); },
    "open": function () {
      if (!state.menu.some(function (id) { return R.canCook(state.ingredients, R.recipe(id)); })) {
        FX.toast("Pas assez d'ingrédients pour cuisiner ! Passe au garde-manger.", "bad");
        return;
      }
      startService();
    },
    "table": function (id, element) {
      const index = Number(id);
      const table = service.tables[index];
      if (table.status === "dirty") { service.cleanTable(index); sound("mini-frotte"); return; }
      const result = service.serve(index);
      if (!result.ok && result.message) { FX.toast(result.message, "bad"); FX.shake(element); if (result.message.indexOf("Mauvais") !== 0) sound("achat-refuse"); }
    },
    "cook": function (id, element) {
      const result = service.cook(id);
      if (!result.ok) { FX.toast(result.message, "bad"); FX.shake(element); sound("achat-refuse"); } else FX.pop(element);
    },
    "dish": function (id) { service.selectDish(id); },
    "mouse": function () { service.chaseMouse(); },
    "pause": function () { service.paused = true; modal = { kind: "pause" }; renderModal(); },
    "resume": function () { service.paused = false; modal = null; renderModal(); },
    "abandon": abandonDay,
    "answer": function (id) {
      if (!modal || modal.answered !== null) return;
      const value = Number(id);
      const result = service.answerCalculation(value);
      modal.answered = result.correct;
      sound(result.correct ? "couleur-finie" : "achat-refuse");
      modal.picked = value;
      service.paused = true;
      renderModal();
      setTimeout(function () {
        modal = null;
        renderModal();
        if (service) service.paused = false;
      }, 1400);
    }
  };

  // Boutons sans son propre : un petit son de bois. Les achats et la cuisine ont les leurs.
  const TAP_ACTIONS = ["new-game", "confirm-new-game", "close-modal", "finish", "hub", "panel", "report-upgrades", "after-report", "open", "dish", "pause", "resume", "abandon"];

  function handleClick(event) {
    const target = event.target.closest("[data-action]");
    if (!target || target.disabled) return;
    const name = target.getAttribute("data-action");
    const action = ACTIONS[name];
    if (TAP_ACTIONS.indexOf(name) !== -1) sound("mini-appui");
    if (action) action(target.getAttribute("data-id"), target);
  }

  app.addEventListener("click", handleClick);

  // Mettre l'onglet en arrière-plan met le service en pause.
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) pauseService();
  });

  render();
})();
