#!/usr/bin/env node
// Simulateur d'économie : joue le parcours arc par arc et mesure l'or, le niveau du héros
// et les chances de terminer chaque donjon (docs/systemes/economie.md).
// Usage : node tools/simuler_economie.js [--cible] [--parties 2000] [--justesse 0.8]
"use strict";

const data = require("../src/data.js");

// Un arc par village, dans l'ordre de l'histoire.
const ARC_VILLAGES = ["chatons", "port", "grand-thon", "collines", "foret", "montagnes", "bibliotheque"];
// Tables dont l'épreuve se passe pendant l'arc (la table de 5 ouvre le Port, dès l'arc 1).
const ARC_TABLES = [[2, 3, 4, 5], [], [6, 7], [8], [9], [10], []];
// Jours de jeu par arc après le premier passage du donjon : une partie par jour (plus pour l'arc 1, qui demande 3 passages).
const EXTRA_DAYS = [2, 2, 2, 2, 2, 2, 2];
const DAILY_QUEST_GOLD = 50;      // trois quêtes du jour, 15 à 20 pièces chacune
const MINIGAME_SESSIONS = 2;      // séances de mini-jeux par jour
const MINIGAME_GOLD = 12;         // gain moyen d'une séance (les mini-jeux rapportent moitié moins en rejeu)
const HEAL_BELOW = 0.3;           // le héros boit un soin sous 30 % de ses PV
const TREASURE_HEAL = 10;

// Catalogue cible du plan (docs/plans/2026-12-24-reequilibrage-villages.md), utilisé avec --cible
// tant que les articles ne sont pas dans src/data.js.
const TARGET_CATALOG = [
  { heal: { amount: 20, price: 30 }, weapon: { dice: 1, damage: 0, price: 60 }, armor: { defense: 5, price: 40 }, charm: { crit: 1, goldBonus: 0, price: 80 } },
  { heal: { amount: 30, price: 35 }, weapon: { dice: 1, damage: 3, price: 280 }, armor: { defense: 7, price: 190 } },
  { heal: { amount: 35, price: 40 }, weapon: { dice: 1, damage: 6, price: 320 }, armor: { defense: 9, price: 220 }, charm: { crit: 1, goldBonus: 0.1, price: 260 } },
  { heal: { amount: 40, price: 45 }, weapon: { dice: 1, damage: 9, price: 350 }, armor: { defense: 11, price: 240 } },
  { heal: { amount: 50, price: 55 }, weapon: { dice: 1, damage: 12, price: 380 }, armor: { defense: 13, price: 260 }, charm: { crit: 2, goldBonus: 0, price: 280 } },
  { heal: { amount: 60, price: 65 }, weapon: { dice: 1, damage: 15, price: 410 }, armor: { defense: 15, price: 280 } },
  { heal: { amount: 80, price: 80 }, weapon: { dice: 1, damage: 18, price: 440 }, armor: { defense: 17, price: 300 }, charm: { crit: 2, goldBonus: 0.2, price: 290 } }
];

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function die(random) {
  return Math.floor(random() * 6) + 1;
}

// --- Lecture des données du jeu ---

function arcOfVillage(villageId) {
  return ARC_VILLAGES.indexOf(villageId);
}

// A quest belongs to its village; quests without villageId belong to the village their id starts with, else the Chatons.
function questArc(quest) {
  if (quest.villageId) return arcOfVillage(quest.villageId);
  const prefixed = ARC_VILLAGES.find(function (id) { return quest.id.indexOf(id + "-") === 0; });
  return arcOfVillage(prefixed || "chatons");
}

function dungeonOfArc(gameData, arc) {
  const village = gameData.villages.find(function (entry) { return entry.id === ARC_VILLAGES[arc]; });
  const rooms = gameData.rooms.filter(function (room) { return room.dungeon === village.dungeonId; });
  return {
    id: village.dungeonId,
    fights: rooms.filter(function (room) { return room.enemy && room.kind !== "boss"; }).map(function (room) { return room.enemy; }),
    boss: rooms.find(function (room) { return room.kind === "boss"; }).enemy,
    treasures: rooms.filter(function (room) { return room.treasure; }).length,
    quizzes: rooms.filter(function (room) { return room.kind === "quiz"; }).length
  };
}

function tableTestGold(table) {
  return table <= 3 ? 20 : table <= 6 ? 50 : table <= 8 ? 80 : 100;
}

// Equipment of the game data, by arc: the arc of an item is the arc of the first village whose shops sell it.
// Items with a slot use its fields; older items are read from their effect.
function catalogFromData(gameData) {
  const catalog = ARC_VILLAGES.map(function () { return {}; });
  gameData.villages.forEach(function (village) {
    const arc = arcOfVillage(village.id);
    (village.shopIds || []).forEach(function (shopId) {
      const shop = gameData.shops.find(function (entry) { return entry.id === shopId; });
      shop.itemIds.forEach(function (itemId) {
        const item = gameData.items.find(function (entry) { return entry.id === itemId; });
        const owner = ARC_VILLAGES.findIndex(function (id, index) {
          const other = gameData.villages.find(function (entry) { return entry.id === id; });
          return index <= arc && (other.shopIds || []).some(function (otherShop) {
            return gameData.shops.find(function (entry) { return entry.id === otherShop; }).itemIds.indexOf(itemId) !== -1;
          });
        });
        if (owner !== arc) return;
        addToCatalog(catalog[arc], item);
      });
    });
  });
  return catalog;
}

function addToCatalog(tier, item) {
  const slot = item.slot || (item.effect === "attackDie" ? "weapon" : item.effect === "defense" ? "armor" : item.effect === "crit" ? "charm" : null);
  if (item.effect === "heal") {
    if (!tier.heal || item.amount > tier.heal.amount) tier.heal = { amount: item.amount, price: item.price };
    return;
  }
  const entry = {
    price: item.price,
    dice: item.attackDice || (item.effect === "attackDie" ? item.amount : 0),
    damage: item.damageBonus || 0,
    defense: item.defense || (item.effect === "defense" ? item.amount : 0),
    crit: item.crit || (item.effect === "crit" ? item.amount : 0),
    goldBonus: item.goldBonus || 0
  };
  if (slot && (!tier[slot] || entry.price > tier[slot].price)) tier[slot] = entry;
}

// Best equipment and heal bought so far, arc by arc.
function gearAtArc(catalog, arc) {
  const gear = { weapon: null, armor: null, charm: null, heal: null };
  for (let index = 0; index <= arc; index += 1) {
    ["weapon", "armor", "charm", "heal"].forEach(function (slot) {
      if (catalog[index][slot]) gear[slot] = catalog[index][slot];
    });
  }
  return gear;
}

// --- Combat ---

function badgeBonus(gameData, badgeIds, key) {
  return badgeIds.reduce(function (total, id) { return total + ((gameData.badges[id] || {})[key] || 0); }, 0);
}

function heroStats(gameData, hero, gear) {
  return {
    maxHp: 100 + 10 * (hero.level - 1) + badgeBonus(gameData, hero.badges, "maxHp"),
    dice: 3 + (gear.weapon ? gear.weapon.dice : 0),
    damage: gear.weapon ? gear.weapon.damage : 0,
    crit: (gear.charm ? gear.charm.crit : 0) + badgeBonus(gameData, hero.badges, "crit"),
    defense: gear.armor ? gear.armor.defense : 0,
    goldBonus: gear.charm ? gear.charm.goldBonus : 0
  };
}

// The equipment damage bonus is added after the multiplication; a wrong answer halves the whole hit.
function heroHit(stats, accuracy, random) {
  let total = 0;
  for (let index = 0; index < stats.dice; index += 1) total += die(random);
  const critical = Math.min(6, die(random) + stats.crit);
  const hit = total * critical + stats.damage;
  const correct = random() < accuracy;
  return { damage: correct ? hit : Math.ceil(hit / 2), correct: correct };
}

function enemyHit(enemy, random) {
  let total = enemy.attackBonus || 0;
  for (let index = 0; index < enemy.attackDice; index += 1) total += die(random);
  return total;
}

// Plays one fight; returns false when the hero is knocked out. Bosses only strike back after a wrong answer.
function fight(gameData, enemyKey, hero, stats, run, accuracy, random) {
  const enemy = gameData.enemies[enemyKey];
  let enemyHp = enemy.hp;
  run.rounds = run.rounds || 0;
  while (enemyHp > 0) {
    if (hero.hp < stats.maxHp * HEAL_BELOW && run.heals > 0 && run.healAmount) {
      hero.hp = Math.min(stats.maxHp, hero.hp + run.healAmount);
      run.heals -= 1;
      run.healsUsed += 1;
    }
    const hit = heroHit(stats, accuracy, random);
    run.rounds += 1;
    enemyHp -= hit.damage;
    if (enemyHp <= 0) break;
    if (!enemy.boss || !hit.correct) hero.hp -= Math.max(0, enemyHit(enemy, random) - stats.defense);
    if (hero.hp <= 0) return false;
  }
  return true;
}

// One run of the dungeon from the entrance, with full HP: every fight, the treasures, then the boss.
function playRun(gameData, dungeon, stats, heals, healAmount, accuracy, random) {
  const hero = { hp: stats.maxHp };
  const run = { heals: heals, healAmount: healAmount, healsUsed: 0 };
  for (let index = 0; index < dungeon.fights.length; index += 1) {
    if (!fight(gameData, dungeon.fights[index], hero, stats, run, accuracy, random)) return { won: false, run: run };
    if (index < dungeon.treasures) hero.hp = Math.min(stats.maxHp, hero.hp + TREASURE_HEAL);
  }
  const hpBeforeBoss = hero.hp;
  const won = fight(gameData, dungeon.boss, hero, stats, run, accuracy, random);
  return { won: won, run: run, hpBeforeBoss: hpBeforeBoss };
}

function winRate(gameData, dungeon, stats, heals, healAmount, accuracy, games, seed) {
  const random = mulberry32(seed);
  let wins = 0;
  let rounds = 0;
  for (let game = 0; game < games; game += 1) {
    const result = playRun(gameData, dungeon, stats, heals, healAmount, accuracy, random);
    if (result.won) wins += 1;
    rounds += result.run.rounds;
  }
  return { rate: wins / games, rounds: rounds / games };
}

// --- Économie ---

function runGold(gameData, dungeon, accuracy, replay) {
  const enemies = dungeon.fights.concat([dungeon.boss]).reduce(function (total, key) { return total + gameData.enemies[key].reward; }, 0);
  const found = 10 * dungeon.treasures + Math.round(10 * dungeon.quizzes * accuracy);
  const total = enemies + found;
  return replay ? Math.ceil(total / 2) : total;
}

function runXp(dungeon, accuracy) {
  return 10 * dungeon.fights.length + 50 + Math.round(10 * dungeon.quizzes * accuracy);
}

function simulate(options) {
  const gameData = options.data || data;
  const accuracy = options.accuracy || 0.8;
  const games = options.games || 2000;
  const catalog = options.catalog || catalogFromData(gameData);
  const hero = { gold: 50, xp: 0, level: 1, badges: [] };
  const quests = gameData.quests.filter(function (quest) { return quest.type !== "daily"; });
  const arcs = [];

  ARC_VILLAGES.forEach(function (villageId, arc) {
    const dungeon = dungeonOfArc(gameData, arc);
    const gear = gearAtArc(catalog, arc);
    const goldAtStart = hero.gold;
    // The hero buys the arc's new equipment and two heals when arriving.
    const tier = catalog[arc];
    const gearCost = ["weapon", "armor", "charm"].reduce(function (total, slot) { return total + (tier[slot] ? tier[slot].price : 0); }, 0);
    const healCost = gear.heal ? 2 * gear.heal.price : 0;
    const goldAfterShopping = hero.gold - gearCost - healCost;
    hero.gold = goldAfterShopping;
    // Odds are measured at the first boss attempt: the hero has the xp of the fights before it.
    const levelAtBoss = Math.floor((hero.xp + 10 * dungeon.fights.length) / 50) + 1;
    const stats = heroStats(gameData, Object.assign({}, hero, { level: levelAtBoss }), gear);
    const healAmount = gear.heal ? gear.heal.amount : 0;
    const odds = [0, 1, 2].map(function (heals) {
      return winRate(gameData, dungeon, stats, heals, healAmount, accuracy, games, 1000 * (arc + 1) + heals);
    });

    // Gold of the arc: chapters and side quests, table tests, first run, then the extra days.
    const arcQuests = quests.filter(function (quest) { return questArc(quest) === arc; });
    const questGold = arcQuests.reduce(function (total, quest) { return total + quest.reward; }, 0);
    const bossQuestGold = arcQuests.filter(function (quest) { return quest.trigger === "defeat-" + dungeon.boss; })
      .reduce(function (total, quest) { return total + quest.reward; }, 0);
    const tableGold = ARC_TABLES[arc].reduce(function (total, table) { return total + tableTestGold(table); }, 0);
    const bonus = 1 + stats.goldBonus;
    const firstRun = Math.round(runGold(gameData, dungeon, accuracy, false) * bonus);
    const beforeBoss = questGold - bossQuestGold + tableGold + firstRun - Math.round(gameData.enemies[dungeon.boss].reward * bonus);
    const extraDays = EXTRA_DAYS[arc];
    const dayGold = Math.round(runGold(gameData, dungeon, accuracy, true) * bonus) + DAILY_QUEST_GOLD + MINIGAME_SESSIONS * MINIGAME_GOLD;
    const income = questGold + tableGold + firstRun + extraDays * dayGold;
    // Heals drunk during the runs are bought back.
    const healsPerRun = estimateHealsPerRun(gameData, dungeon, stats, healAmount, accuracy, games, arc);
    const healSpent = gear.heal ? Math.round(healsPerRun * (1 + extraDays) * gear.heal.price) : 0;
    hero.gold += income - healSpent;

    // Experience and badges of the arc.
    hero.xp += (1 + extraDays) * runXp(dungeon, accuracy) + 20 * ARC_TABLES[arc].length;
    hero.level = Math.floor(hero.xp / 50) + 1;
    ARC_TABLES[arc].forEach(function (table) { hero.badges.push("table-" + table); });
    arcQuests.forEach(function (quest) { if (quest.badge) hero.badges.push(quest.badge); });

    arcs.push({
      arc: arc + 1,
      village: villageId,
      level: levelAtBoss,
      maxHp: stats.maxHp,
      goldAtStart: goldAtStart,
      gearCost: gearCost,
      healCost: healCost,
      goldAfterShopping: goldAfterShopping,
      beforeBoss: beforeBoss,
      income: income,
      healSpent: healSpent,
      goldAtEnd: hero.gold,
      boss: dungeon.boss,
      win0: odds[0].rate,
      win1: odds[1].rate,
      win2: odds[2].rate,
      rounds: odds[0].rounds,
      healsPerRun: healsPerRun
    });
  });
  return arcs;
}

function estimateHealsPerRun(gameData, dungeon, stats, healAmount, accuracy, games, arc) {
  if (!healAmount) return 0;
  const random = mulberry32(7000 + arc);
  let used = 0;
  for (let game = 0; game < games; game += 1) used += playRun(gameData, dungeon, stats, 2, healAmount, accuracy, random).run.healsUsed;
  return used / games;
}

// Targets of docs/systemes/economie.md; returns the list of misses.
const TARGETS = { win0Min: 0.6, win0Max: 0.8, win2Min: 0.95, leftoverMax: 250 };

function checkTargets(arcs) {
  const misses = [];
  arcs.forEach(function (entry) {
    if (entry.win0 < TARGETS.win0Min || entry.win0 > TARGETS.win0Max) misses.push("arc " + entry.arc + " : " + pct(entry.win0) + " sans soin (cible 60-80 %)");
    if (entry.win2 < TARGETS.win2Min) misses.push("arc " + entry.arc + " : " + pct(entry.win2) + " avec 2 soins (cible 95 %)");
    if (entry.goldAfterShopping + entry.beforeBoss < 0) misses.push("arc " + entry.arc + " : il manque " + (-entry.goldAfterShopping - entry.beforeBoss) + " pièces pour s'équiper avant le boss");
    if (entry.goldAfterShopping > TARGETS.leftoverMax) misses.push("arc " + entry.arc + " : " + entry.goldAfterShopping + " pièces de reste après les achats (cible < 250)");
  });
  return misses;
}

function pct(value) {
  return Math.round(value * 100) + " %";
}

function printReport(arcs) {
  const header = ["Arc", "Village", "Niv.", "PV", "Or début", "Équipement + 2 soins", "Reste", "Or avant le boss", "Or de l'arc", "Soins bus", "Or fin", "0 soin", "1 soin", "2 soins", "Tours"];
  const rows = arcs.map(function (entry) {
    return [entry.arc, entry.village, entry.level, entry.maxHp, entry.goldAtStart, entry.gearCost + entry.healCost, entry.goldAfterShopping, entry.beforeBoss, entry.income,
      entry.healSpent, entry.goldAtEnd, pct(entry.win0), pct(entry.win1), pct(entry.win2), entry.rounds.toFixed(1)];
  });
  console.log("| " + header.join(" | ") + " |");
  console.log("|" + header.map(function () { return "---"; }).join("|") + "|");
  rows.forEach(function (row) { console.log("| " + row.join(" | ") + " |"); });
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const option = function (name, fallback) {
    const index = args.indexOf(name);
    return index === -1 ? fallback : Number(args[index + 1]);
  };
  const arcs = simulate({
    catalog: args.indexOf("--cible") !== -1 ? TARGET_CATALOG : undefined,
    games: option("--parties", 2000),
    accuracy: option("--justesse", 0.8)
  });
  printReport(arcs);
  const misses = checkTargets(arcs);
  console.log(misses.length ? "\nHors cibles :\n- " + misses.join("\n- ") : "\nToutes les cibles sont atteintes.");
}

module.exports = { simulate: simulate, checkTargets: checkTargets, catalogFromData: catalogFromData, TARGET_CATALOG: TARGET_CATALOG, TARGETS: TARGETS, ARC_VILLAGES: ARC_VILLAGES };
