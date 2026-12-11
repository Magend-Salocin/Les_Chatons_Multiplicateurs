(function (root) {
  "use strict";

  const directions = {
    north: { x: 0, y: -1, opposite: "south" },
    east: { x: 1, y: 0, opposite: "west" },
    south: { x: 0, y: 1, opposite: "north" },
    west: { x: -1, y: 0, opposite: "east" }
  };

  function rollDie(sides, random) {
    const source = random || Math.random;
    return Math.floor(source() * sides) + 1;
  }

  function createQuestion(table, random) {
    const factor = rollDie(9, random) + 1;
    return { left: table, right: factor, answer: table * factor };
  }

  function createTableTest(table, random) {
    return Array.from({ length: 5 }, function () {
      const factor = rollDie(9, random) + 1;
      return { left: table, right: factor, answer: table * factor };
    });
  }

  function connectedRooms(roomId, rooms) {
    const room = rooms.find(function (item) { return item.id === roomId; });
    if (!room) return [];
    return room.doors.reduce(function (result, direction) {
      const offset = directions[direction];
      if (!offset) return result;
      const neighbor = rooms.find(function (candidate) {
        return candidate.x === room.x + offset.x &&
          candidate.y === room.y + offset.y &&
          candidate.doors.indexOf(offset.opposite) !== -1;
      });
      if (neighbor) result.push(neighbor.id);
      return result;
    }, []);
  }

  function rollAttack(random, bonusDice) {
    const dice = Array.from({ length: 3 + (bonusDice || 0) }, function () { return rollDie(6, random); });
    const critical = rollDie(6, random);
    return { dice: dice, critical: critical, total: dice.reduce(function (sum, die) { return sum + die; }, 0) };
  }

  function rollEnemyAttack(enemy, random) {
    let total = enemy.attackBonus || 0;
    for (let index = 0; index < enemy.attackDice; index += 1) total += rollDie(6, random);
    return total;
  }

  function createPlayer(character, label) {
    return {
      id: character.id,
      name: label || character.name,
      image: character.image,
      jobName: character.jobName,
      jobImage: character.jobImage,
      jobDescription: character.jobDescription,
      hp: 100,
      maxHp: 100,
      gold: 50,
      roomId: 0,
      previousRoomId: 0,
      inventory: {},
      badges: [],
      activeQuests: [],
      completedQuests: [],
      visitedRooms: [],
      defeatedRooms: [],
      unlockedTables: [],
      xp: 0,
      level: 1,
      rerollUsed: false,
      turnsLost: 0
    };
  }

  function canEnter(room, state) {
    return room.kind !== "victory" || state.bossDefeated;
  }

  function accessibleRooms(player, state, rooms) {
    return connectedRooms(player.roomId, rooms).filter(function (id) {
      const room = rooms.find(function (item) { return item.id === id; });
      return room && canEnter(room, state);
    });
  }

  function advanceQuestProgress(activeQuests, trigger, quests) {
    const becameReady = [];
    const updated = activeQuests.map(function (activeQuest) {
      if (activeQuest.readyToClaim) return activeQuest;
      const definition = quests.find(function (quest) { return quest.id === activeQuest.id; });
      if (!definition || definition.trigger !== trigger) return activeQuest;
      const progress = Math.min(definition.target, activeQuest.progress + 1);
      const readyToClaim = progress >= definition.target;
      if (readyToClaim) becameReady.push(definition.id);
      return Object.assign({}, activeQuest, { progress: progress, readyToClaim: readyToClaim });
    });
    return { activeQuests: updated, becameReady: becameReady };
  }

  const api = {
    rollDie: rollDie,
    createQuestion: createQuestion,
    createTableTest: createTableTest,
    connectedRooms: connectedRooms,
    rollAttack: rollAttack,
    rollEnemyAttack: rollEnemyAttack,
    createPlayer: createPlayer,
    accessibleRooms: accessibleRooms,
    advanceQuestProgress: advanceQuestProgress
  };

  root.GameRules = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
