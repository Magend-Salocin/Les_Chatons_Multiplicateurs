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
        <section class="village-square" aria-labelledby="village-title">
          <div class="village-scene-placeholder" data-art-slot="village-background" role="img" aria-label="Décor temporaire de la place du village">
            <span class="village-scene-sun"></span>
            <span class="village-scene-cloud village-cloud-one"></span>
            <span class="village-scene-cloud village-cloud-two"></span>
            <span class="village-scene-hill village-hill-back"></span>
            <span class="village-scene-hill village-hill-front"></span>
            <span class="village-scene-house village-house-one"><i></i></span>
            <span class="village-scene-house village-house-two"><i></i></span>
            <span class="village-scene-house village-house-three"><i></i></span>
          </div>
          <div class="village-square-content">
            <div class="village-status">
              <span class="village-day">🌤️ Place du village</span>
              <span class="village-wallet" aria-label="${player.gold} pièces d'or">💰 ${player.gold}</span>
            </div>
            <div class="village-guide">
              <div class="village-guide-portrait" data-art-slot="village-guide-character">
                <img class="village-guide-sprite" src="assets/pnj/Chat_001.png" alt="Un petit capitaine chaton t'accueille" fetchpriority="high">
              </div>
              <div class="village-guide-dialogue">
                <strong id="village-title">Miaou, bienvenue !</strong>
                <p>Que veux-tu faire aujourd'hui ? Le donjon t'attend quand tu seras prêt.</p>
                <span class="village-dialogue-tail" aria-hidden="true"></span>
              </div>
            </div>
          </div>
        </section>
        <div class="village-destination-heading">
          <div><p class="eyebrow">À toi de choisir</p><h2>Où veux-tu aller ?</h2></div>
          <div class="village-health" aria-label="${player.hp} points de vie sur ${player.maxHp}">❤️ ${player.hp}/${player.maxHp}</div>
        </div>
        <nav class="village-places" aria-label="Lieux du village">
          <button class="village-place village-dungeon" type="button" data-action="enter-dungeon">
            <span class="village-place-art village-dungeon-art" data-art-slot="village-dungeon" aria-hidden="true"><span>🚪</span><i>🗺️</i></span>
            <span class="village-place-copy"><strong>Partir au donjon</strong>
            <small>${ctx.state.bossDefeated ? "Le Roi des Souris est vaincu !" : "Tu reprendras à : " + escapeHtml(currentRoom ? currentRoom.name : "l'entrée")}</small></span>
            <span class="village-place-arrow" aria-hidden="true">›</span>
          </button>
          <button class="village-place village-shop" type="button" data-action="village-shop">
            <span class="village-place-art village-shop-art" data-art-slot="village-merchants" aria-hidden="true"><span>🏘️</span><i>🐟</i></span>
            <span class="village-place-copy"><strong>Visiter les marchands</strong>
            <small>Poissons, pelotes et équipement.</small></span>
            <span class="village-place-arrow" aria-hidden="true">›</span>
          </button>
          <button class="village-place village-quests" type="button" data-action="village-quests" ${allTablesCompleted ? "disabled" : ""}>
            <span class="village-place-art village-quest-art" data-art-slot="village-quest-board" aria-hidden="true"><span>📋</span><i>⭐</i></span>
            <span class="village-place-copy"><strong>Voir les défis</strong>
            <small>${allTablesCompleted ? "Bravo ! Toutes les tables sont réussies." : "Réussis une table pour gagner des pièces."}</small></span>
            <span class="village-place-arrow" aria-hidden="true">›</span>
          </button>
        </nav>
        <details class="village-team">
          <summary>🐾 Voir mon équipe (${ctx.state.players.length})</summary>
          <div class="village-team-list">${ctx.state.players.map(function (teamPlayer, index) {
            return characterView.renderPlayerRow(ctx, teamPlayer, index);
          }).join("")}</div>
        </details>
      </section>`;
  };
})(window);
