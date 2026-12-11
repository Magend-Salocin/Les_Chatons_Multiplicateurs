(function (root) {
  "use strict";

  const views = root.GameViews = root.GameViews || {};
  const escapeHtml = views.common.escapeHtml;
  const characterView = views.character;

  views.village = function (ctx, player) {
    const currentRoom = ctx.roomById(player.roomId);
    const allTablesCompleted = player.unlockedTables.length >= 9;
    return `
      <section class="village-view" aria-labelledby="village-title">
        <div class="village-welcome">
          <div>
            <p class="eyebrow">Ton aventure, ton refuge</p>
            <h2 id="village-title">Bienvenue au village !</h2>
            <p>Prépare-toi, fais tes achats ou choisis un défi. Tu peux retourner au donjon quand tu veux.</p>
          </div>
          <div class="village-player-card">
            <img src="${player.image}" alt="">
            <div><strong>${escapeHtml(player.name)}</strong><span>❤️ ${player.hp}/${player.maxHp} · 💰 ${player.gold}</span></div>
          </div>
        </div>
        <nav class="village-places" aria-label="Lieux du village">
          <button class="village-place village-dungeon" type="button" data-action="enter-dungeon">
            <span class="village-place-icon" aria-hidden="true">🗺️</span>
            <strong>Explorer le donjon</strong>
            <small>${ctx.state.bossDefeated ? "Le Roi des Souris est vaincu !" : "Reprendre à : " + escapeHtml(currentRoom ? currentRoom.name : "l'entrée")}</small>
          </button>
          <button class="village-place village-shop" type="button" data-action="village-shop">
            <span class="village-place-icon" aria-hidden="true">🛍️</span>
            <strong>Boutique du village</strong>
            <small>Achète des objets avec tes pièces.</small>
          </button>
          <button class="village-place village-quests" type="button" data-action="village-quests" ${allTablesCompleted ? "disabled" : ""}>
            <span class="village-place-icon" aria-hidden="true">📜</span>
            <strong>Tableau des quêtes</strong>
            <small>${allTablesCompleted ? "Bravo ! Toutes les tables sont réussies." : "Choisis une table et gagne des pièces et un badge."}</small>
          </button>
        </nav>
        <section class="village-team panel" aria-labelledby="village-team-title">
          <h2 id="village-team-title">Ton équipe</h2>
          <div class="village-team-list">${ctx.state.players.map(function (teamPlayer, index) {
            return characterView.renderPlayerRow(ctx, teamPlayer, index);
          }).join("")}</div>
        </section>
      </section>`;
  };
})(window);
