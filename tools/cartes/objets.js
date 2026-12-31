// Objets tenus par les personnages des cartes, dessinés autour de la patte (0, 0) comme ceux de src/chaton/gear.js.
"use strict";

const { INK, GOLD, LEATHER, STEEL, LINEN, light, line, patch, circlePath, flower } = require("../../src/chaton/base.js");

const { HELD } = require("../../src/chaton/gear.js");

const WOOD = "#a06b3a";
const handle = (kit, top, bottom) => kit.shape(`M-7 ${top}H7V${bottom}H-7Z`, WOOD, "", 5);
const make = (angle, draw) => ({ angle, draw });

module.exports = {
  marteau: make(14, (kit) => handle(kit, -120, 56) + kit.shape("M-44 -158H34L48 -140L34 -112H-44Z", "#8f9aa0", line("M-36 -148H28", 6, "#dfe5e6"))),
  cle: make(18, (kit) => kit.shape("M-9 50V-86C-40 -100 -40 -140 -18 -156V-122H18V-156C40 -140 40 -100 9 -86V50Q0 60 -9 50Z", STEEL, line("M-3 -80V44", 4, "#f2f5f4"))),
  tournevis: make(18, (kit) => kit.shape("M-5 -30V-140L-9 -164H9L5 -140V-30Z", STEEL, "", 5) + kit.shape("M-14 -36H14V44Q0 54 -14 44Z", "#c9503f", line("M-5 -30V44M5 -30V44", 3))),
  livre: make(-6, (kit) => kit.shape("M-58 -92H42V30H-58Z", "#8a4f7d", patch("M-58 -92H-42V30H-58Z", "#643859")) + kit.shape("M42 -86L54 -80V38H-46L-58 30H42Z", LINEN, "", 4) + line("M-28 -64H26M-28 -48H12", 6, GOLD)),
  parchemin: make(8, (kit) => kit.shape("M-44 -104H48V22H-44Z", "#f4e2b4", line("M-28 -70Q-8 -96 8 -68T36 -58", 5, "#b8432f") + line("M-30 -36Q-4 -52 30 -30M-30 -8H20", 4, "#8a6b4a") + line("M24 -86L38 -72M38 -86L24 -72", 5, "#b8432f")) + kit.shape("M-52 -116H56V-98H-52ZM-52 14H56V32H-52Z", "#e6cb8d", "", 5)),
  luth: make(24, (kit) => kit.shape("M-8 -170H8V-20H-8Z", LEATHER) + kit.shape("M-20 -204H20L14 -166H-14Z", WOOD) + kit.shape("M0 -50C44 -44 60 0 50 38C40 74 -40 74 -50 38C-60 0 -44 -44 0 -50Z", "#d9964a", `<circle cx="0" cy="6" r="17" fill="${INK}"/>`) + line("M-3 -170V48M4 -170V48", 2, LINEN)),
  longuevue: make(52, (kit) => kit.shape("M-13 40V-34H13V40Z", LEATHER) + kit.shape("M-18 -34V-100H18V-34Z", GOLD) + kit.shape("M-24 -100V-150H24V-100Z", LEATHER, line("M-14 -146V-104", 5, light(LEATHER, 0.4))) + kit.shape("M-29 -164H29V-146H-29Z", GOLD, "", 5)),
  lanterne: make(0, (kit) => `<circle cx="10" cy="-84" r="92" fill="#ffe08a" opacity=".4"/>` + line("M-20 -112Q10 -166 40 -112M10 -138V-4", 6) + kit.shape("M-28 -112H48L38 -30H-18Z", "#ffe27a", patch("M10 -92Q-10 -62 10 -46Q30 -62 10 -92Z", "#f28a2e")) + kit.shape("M-34 -122H54V-106H-34ZM-26 -36H46V-20H-26Z", "#6d5a4a", "", 5)),
  bougie: make(0, (kit) => `<circle cx="0" cy="-112" r="84" fill="#ffe08a" opacity=".45"/>` + kit.shape("M-13 -78H13V-6H-13Z", LINEN) + kit.shape("M0 -82Q-26 -102 0 -142Q26 -102 0 -82Z", "#ffb52e", "", 5) + kit.shape("M-36 -14H36L24 10H-24Z", GOLD)),
  pelote: make(0, (kit) => kit.shape(circlePath(10, -46, 50), "#e46a8f", line("M-34 -62Q10 -98 54 -58M-38 -36Q10 -72 56 -30M-18 -8Q0 -50 30 -92", 5, "#a83f63")) + line("M44 -100L82 -146M20 -100L30 -156", 8) + line("M44 -100L82 -146M20 -100L30 -156", 4, "#e8c07a")),
  pain: make(-10, (kit) => kit.shape("M-66 -38C-70 -90 80 -96 78 -40C74 -10 -58 -8 -66 -38Z", "#d9964a", line("M-34 -70L-18 -40M0 -78L16 -44M36 -74L48 -44", 7, "#f3d08e"))),
  panier: make(0, (kit) => line("M-40 -40Q12 -130 64 -40", 14) + line("M-40 -40Q12 -130 64 -40", 7, WOOD) + kit.shape(circlePath(-12, -50, 20), "#e5694f", "", 5) + kit.shape(circlePath(30, -54, 22), "#f2b84a", "", 5) + kit.shape("M-52 -46H76L60 30H-36Z", "#c99a63", line("M-50 -22H72M-44 4H66M-20 -44V30M12 -44V30M44 -44V30", 4, "#8a5a32"))),
  plume: make(24, (kit) => kit.shape("M0 -20C-44 -80 -30 -160 40 -200C54 -130 44 -70 0 -20Z", LINEN, line("M-18 -78L10 -86M-18 -110L18 -122M22 -70L6 -58", 3, "#b9a78e")) + line("M0 40Q2 -80 30 -170", 5)),
  tasse: make(0, (kit) => line("M-20 -92Q-34 -112 -18 -130M10 -92Q-4 -114 12 -134", 7, "#ffffff") + line("M36 -58Q70 -58 58 -30Q48 -16 30 -20", 14) + line("M36 -58Q70 -58 58 -30Q48 -16 30 -20", 6, LINEN) + kit.shape("M-44 -76H40Q38 0 14 4H-18Q-42 0 -44 -76Z", "#eaf3ee", patch("M-44 -56H40V-42H-44Z", "#4fa59b"))),
  chope: make(0, (kit) => line("M34 -80Q74 -78 62 -34Q52 -14 30 -20", 16) + line("M34 -80Q74 -78 62 -34Q52 -14 30 -20", 7, GOLD) + kit.shape("M-40 -96H38V8H-40Z", "#d9a03f", line("M-18 -92V8M14 -92V8", 4, "#a8722c")) + kit.shape("M-46 -92Q-52 -122 -20 -118Q0 -138 20 -118Q52 -122 44 -92Q0 -78 -46 -92Z", "#fff9ea")),
  loupe: make(24, (kit) => handle(kit, -52, 40) + kit.shape(circlePath(0, -96, 46), GOLD) + kit.shape(circlePath(0, -96, 32), "#cfeaf5", line("M-16 -106Q-10 -120 6 -120", 6, "#ffffff"), 4)),
  corde: make(0, (kit) => [44, 32, 20].map((r) => line(circlePath(8, -40, r), 15) + line(circlePath(8, -40, r), 8, "#e8c07a")).join("")),
  scie: make(26, (kit) => kit.shape("M-16 -20L-10 -176H12L26 -20L18 -30L14 -44L10 -30L6 -44L0 -30L-6 -44Z", STEEL, line("M-2 -160V-50", 4, "#f2f5f4")) + kit.shape("M-24 -24H28V40H-24Z", WOOD, patch("M-8 -8H12V22H-8Z", INK))),
  potion: make(6, (kit) => `<g transform="translate(0 -92)">${HELD.fiole.draw(kit)}</g>`),
  fromage: make(0, (kit) => kit.shape("M-54 -20V-62L46 -108Q74 -84 72 -20Z", "#ffd75e", '<g fill="#e5ab35"><circle cx="-22" cy="-42" r="11"/><circle cx="24" cy="-54" r="14"/><circle cx="50" cy="-32" r="8"/></g>' + line("M-54 -60L74 -66", 4))),
  engrenage: make(0, (kit) => Array.from({ length: 8 }, (unused, i) => `<g transform="translate(8 -52) rotate(${i * 45})">${kit.shape("M-11 -60H11V-40H-11Z", "#c9803c", "", 5)}</g>`).join("") + kit.shape(circlePath(8, -52, 44), "#c9803c") + kit.shape(circlePath(8, -52, 16), LINEN, "", 5)),
  canne: make(20, (kit) => line("M0 60L-4 -230", 13) + line("M0 60L-4 -230", 6, WOOD) + line("M-4 -230Q80 -190 70 -70", 3) + kit.shape(circlePath(70, -62, 11), "#e5533d", "", 4)),
  piece: make(0, (kit) => kit.shape(circlePath(6, -48, 46), GOLD, line(circlePath(6, -48, 32), 5, "#b98a1c")) + `<g fill="#a8722c"><ellipse cx="6" cy="-40" rx="13" ry="10"/><circle cx="-10" cy="-54" r="6"/><circle cx="1" cy="-62" r="6"/><circle cx="13" cy="-62" r="6"/><circle cx="23" cy="-54" r="6"/></g>`),
  gateau: make(0, (kit) => kit.shape("M-46 -14V-54L52 -84L74 -54V-14Z", "#f6dfae", patch("M-46 -40H74V-28H-46Z", "#e46a8f")) + kit.shape("M-50 -48L52 -92L80 -56L74 -44Z", "#fff4ea", "", 5) + kit.shape(circlePath(30, -92, 13), "#e5533d", "", 5)),
  epi: make(16, (kit) => line("M0 50Q6 -60 0 -160M0 40Q-20 -50 -34 -140M0 40Q20 -50 36 -140", 6, "#c9962e") + [[0, -160], [-36, -140], [38, -140]].map(([x, y]) => kit.shape(`M${x} ${y + 34}Q${x - 24} ${y} ${x} ${y - 44}Q${x + 24} ${y} ${x} ${y + 34}Z`, "#f2c14a", line(`M${x} ${y + 26}V${y - 34}M${x - 10} ${y + 8}L${x} ${y + 18}L${x + 10} ${y + 8}`, 3, "#b98a2c"), 5)).join("")),
  bouquet: make(12, (kit) => line("M0 40L-28 -66M0 40V-90M0 40L30 -66", 7, "#5c8240") + flower(-30, -76, 19, "#ffffff", GOLD) + flower(32, -76, 19, "#c3aee0", GOLD) + flower(0, -112, 21, "#ffffff", GOLD)),
  carotte: make(20, (kit) => kit.shape("M0 40C-34 -20 -34 -70 0 -78S34 -20 0 40Z", "#f08a3c", line("M-20 -40H-4M4 -20H18M-14 -10H0", 5, "#b85c1c")) + kit.shape("M0 -74C-40 -90 -34 -130 -20 -128Q-6 -110 0 -92Q2 -134 14 -136C30 -124 28 -90 0 -74Z", "#6cb04a"))
};
