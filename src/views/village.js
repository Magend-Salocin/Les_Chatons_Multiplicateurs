(function (root) {
  "use strict";

  const views = root.GameViews = root.GameViews || {};
  const escapeHtml = views.common.escapeHtml;
  const characterView = views.character;

  views.village = function (ctx, player) {
    const savedLocation = ctx.state.villageLocation || "square";
    const shop = ctx.shops.find(function (entry) { return entry.id === ctx.state.villageShopId; });
    const location = savedLocation === "shop" && !shop ? "market" : savedLocation;
    const isShop = location === "shop";
    const isMarket = location === "market";
    const isTavern = location === "tavern";
    const isClassroom = location === "classroom";
    const claimableQuestCount = ctx.rules.countClaimableQuests(player.activeQuests);
    const claimableQuestLabel = claimableQuestCount === 1
      ? "1 récompense à réclamer"
      : claimableQuestCount + " récompenses à réclamer";
    const tavernQuestLabel = claimableQuestCount > 0
      ? `aria-label="Entrer à la taverne. ${claimableQuestLabel}."`
      : "";
    const scene = isShop
      ? { title: shop.name, landmark: shop.icon, name: shop.merchant, greeting: shop.greeting, portrait: shop.portrait }
      : isTavern
        ? { title: ctx.tavern.name, landmark: ctx.tavern.icon, name: ctx.tavern.keeper, greeting: ctx.tavern.greeting, portrait: ctx.tavern.portrait }
        : isClassroom
          ? { title: ctx.classroom.name, landmark: "🏫", name: ctx.classroom.teacher, greeting: "Bienvenue ! La multiplication, c'est l'addition qui a pris un raccourci.", portrait: ctx.classroom.portrait }
        : isMarket
          ? { title: "Le marché du village", landmark: "🏘️", name: "Capitaine Miaou", greeting: "Les boutiques sont ouvertes ! Choisis le marchand que tu veux rencontrer.", portrait: "assets/pnj/Chat_001.png" }
          : { title: "Place du village", landmark: "🌤️", name: "Capitaine Miaou", greeting: "Miaou, bienvenue ! Que veux-tu faire aujourd'hui ?", portrait: "assets/pnj/Chat_001.png" };
    const backButton = isShop
      ? '<button class="btn btn-small village-back" type="button" data-action="village-market">← Retour aux marchands</button>'
      : isMarket || isTavern || isClassroom
        ? '<button class="btn btn-small village-back" type="button" data-action="village-home">← Retour à la place</button>'
        : "";
    let destinationContent = "";
    if (ctx.mobileView === "team") {
      destinationContent = characterView.renderTeam(ctx);
    } else if (ctx.mobileView === "items") {
      destinationContent = characterView.renderInventory(ctx, player);
    } else if (location === "square") {
      destinationContent = `
        <div class="village-destination-heading">
          <div><p class="eyebrow">À toi de choisir</p><h2>Où veux-tu aller ?</h2></div>
        </div>
        <nav class="village-places" aria-label="Lieux du village">
          <button class="village-place village-shop" type="button" data-action="village-market">
            <span class="village-place-art village-shop-art" data-art-slot="village-merchants" aria-hidden="true"><span>🏘️</span><i>🐟</i></span>
            <span class="village-place-copy"><strong>Visiter les marchands</strong><small>Poissons, pelotes et équipement.</small></span>
            <span class="village-place-arrow" aria-hidden="true">›</span>
          </button>
          <button class="village-place village-quests" type="button" data-action="village-tavern" ${tavernQuestLabel}>
            <span class="village-place-art village-quest-art" data-art-slot="village-tavern" aria-hidden="true"><span>🍵</span><i>📜</i>${claimableQuestCount > 0 ? `<span class="village-place-badge" aria-hidden="true">${claimableQuestCount}</span>` : ""}</span>
            <span class="village-place-copy"><strong>Entrer à la taverne</strong><small>Écoute les histoires et choisis une quête.</small></span>
            <span class="village-place-arrow" aria-hidden="true">›</span>
          </button>
          <button class="village-place village-classroom" type="button" data-action="village-classroom">
            <span class="village-place-art village-classroom-art" data-art-slot="village-classroom" aria-hidden="true"><span>🏫</span><i>✖️</i></span>
            <span class="village-place-copy"><strong>Aller en salle de classe</strong><small>Apprends et révise les tables de 1 à 10.</small></span>
            <span class="village-place-arrow" aria-hidden="true">›</span>
          </button>
        </nav>
        ${views.quests.renderTrackedQuests(ctx, player)}
        <details class="village-team">
          <summary>🐾 Voir mon équipe (${ctx.state.players.length})</summary>
          <div class="village-team-list">${ctx.state.players.map(function (teamPlayer, index) {
            return characterView.renderPlayerRow(ctx, teamPlayer, index);
          }).join("")}</div>
        </details>`;
    } else if (isMarket) {
      destinationContent = `<div class="village-market">${backButton}
        <div class="village-section-heading"><div><p class="eyebrow">Qui veux-tu rencontrer ?</p><h2>Choisis une boutique</h2></div></div>
        ${views.shop.renderVillageShopPicker(ctx)}</div>`;
    } else if (isShop) {
      destinationContent = `${backButton}${views.shop.renderVillageShop(ctx, shop)}`;
    } else if (isTavern) {
      destinationContent = `${backButton}
        ${views.quests.renderVillageQuestBoard(ctx)}`;
    } else if (isClassroom) {
      destinationContent = `${backButton}${views.quests.renderClassroomWelcome(ctx)}`;
    } else {
      destinationContent = backButton;
    }

    return `
      <section class="village-view village-view--${isShop ? "shop" : location}" data-mobile-view="${ctx.mobileView}" aria-labelledby="village-title">
        <section class="village-square village-square--${isShop ? "shop" : location}" data-shop-id="${isShop ? shop.id : ""}" aria-labelledby="village-title">
          <div class="village-scene-placeholder" data-art-slot="village-${isShop ? "shop-" + shop.id : location}" role="img" aria-label="Illustration temporaire : ${escapeHtml(scene.title)}">
            <span class="village-scene-sun"></span>
            <span class="village-scene-cloud village-cloud-one"></span>
            <span class="village-scene-cloud village-cloud-two"></span>
            <span class="village-scene-hill village-hill-back"></span>
            <span class="village-scene-hill village-hill-front"></span>
            <span class="village-scene-house village-house-one"><i></i></span>
            <span class="village-scene-house village-house-two"><i></i></span>
            <span class="village-scene-house village-house-three"><i></i></span>
            <div class="village-scene-landmark" aria-hidden="true">${isMarket
              ? '<span class="village-market-stalls"><i>🐟</i><i>🧶</i><i>🛡️</i></span>'
              : `<span>${scene.landmark}</span>`}<strong>${escapeHtml(scene.title)}</strong></div>
          </div>
          <div class="village-square-content">
            <div class="village-status">
              <span class="village-day">${escapeHtml(scene.title)}</span>
            </div>
            <div class="village-guide">
              <div class="village-guide-portrait ${isShop || isTavern || isClassroom ? "village-guide-portrait--cutout" : ""}" data-art-slot="village-guide-character">
                <img class="village-guide-sprite" src="${escapeHtml(scene.portrait)}" alt="${escapeHtml(scene.name)} t'accueille" fetchpriority="high">
              </div>
              <div class="village-guide-dialogue">
                <strong id="village-title">${escapeHtml(scene.name)}</strong>
                <p>${escapeHtml(scene.greeting)}</p>
                <span class="village-dialogue-tail" aria-hidden="true"></span>
              </div>
            </div>
          </div>
        </section>
        <div class="village-destination-content">${destinationContent}</div>
      </section>
      <div class="mobile-bottom-menu mobile-village-menu">
        <nav class="mobile-nav mobile-village-nav" aria-label="Navigation du village">
          ${[
            { id: "map", label: "Village", icon: "🏡" },
            { id: "quests", label: "Quêtes", icon: "📜" },
            { id: "team", label: "Équipe", icon: "🐱" },
            { id: "items", label: "Sac", icon: "🎒" }
          ].map(function (tab) {
            const active = ctx.mobileView === tab.id;
            const questAriaLabel = tab.id === "quests" && claimableQuestCount > 0
              ? `aria-label="Quêtes : ${claimableQuestLabel}"`
              : "";
            const questBadge = tab.id === "quests" && claimableQuestCount > 0
              ? `<i class="mobile-nav-badge" aria-hidden="true">${claimableQuestCount}</i>`
              : "";
            return `<button class="mobile-nav-button ${active ? "active" : ""}" type="button" data-action="mobile-view" data-view="${tab.id}" aria-current="${active ? "page" : "false"}" ${questAriaLabel}>
              <span class="mobile-village-nav-icon" aria-hidden="true">${tab.icon}${questBadge}</span><small>${tab.label}</small>
            </button>`;
          }).join("")}
        </nav>
      </div>`;
  };
})(window);
