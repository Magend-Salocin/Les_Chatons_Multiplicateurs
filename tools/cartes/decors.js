// Décors des cartes du royaume : plusieurs lieux par village, dans un cadre de 500 × 440.
// Le personnage occupe le milieu : ce qui raconte le lieu va sur les côtés et en haut.
"use strict";

const LINE = "#5b3a22";

const path = (d, fill, more) => `<path d="${d}" fill="${fill}"${more ? " " + more : ""}/>`;
const line = (d, color, width) => `<path d="${d}" fill="none" stroke="${color || LINE}" stroke-width="${width || 3}"/>`;
const rect = (x, y, w, h, fill, rx) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${rx ? ` rx="${rx}"` : ""}/>`;
const circle = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const plain = (content) => `<g stroke="none">${content}</g>`;
const at = (x, y, scale, content) => `<g transform="translate(${x} ${y}) scale(${scale || 1})">${content}</g>`;
const range = (count, draw) => Array.from({ length: count }, (unused, index) => draw(index)).join("");

// Fond en dégradé, puis sol.
const sky = (top, bottom) => `<linearGradient id="ciel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient><path d="M0 0H500V440H0Z" fill="url(#ciel)" stroke="none"/>`;
const ground = (y, color) => path(`M-10 ${y}Q120 ${y - 14} 250 ${y}T510 ${y - 4}V450H-10Z`, color);
const floor = (y, color) => rect(-10, y, 520, 460 - y, color) + line(`M-10 ${y + 34}H510M-10 ${y + 76}H510`, LINE, 2);

// --- Dehors -------------------------------------------------------------------

const cloud = (x, y, scale) => at(x, y, scale, plain(path("M-50 14C-64 -8 -34 -22 -24 -12C-16 -36 22 -36 26 -12C48 -20 62 4 48 14Z", "#ffffff", 'opacity=".85"')));
const sun = (x, y) => plain(circle(x, y, 46, "#fff3b8") + circle(x, y, 30, "#ffdf73"));
const star = (x, y, r) => plain(path(`M${x} ${y - r}L${x + r * 0.28} ${y - r * 0.28}L${x + r} ${y}L${x + r * 0.28} ${y + r * 0.28}L${x} ${y + r}L${x - r * 0.28} ${y + r * 0.28}L${x - r} ${y}L${x - r * 0.28} ${y - r * 0.28}Z`, "#fff3b8"));
const tree = (x, y, scale, color) => at(x, y, scale, path("M-10 0L-7 -60H7L10 0Z", "#9a6a40") + path("M-46 -56C-70 -84 -44 -112 -30 -108C-24 -142 26 -142 32 -108C58 -108 66 -72 44 -56Q0 -40 -46 -56Z", color) + line("M-26 -78q8 7 16 0M8 -104q8 7 16 0M10 -70q8 7 16 0", "#2f6b3a", 2.5));
const pine = (x, y, scale, color, snow) => at(x, y, scale, path("M-8 0V-24H8V0Z", "#8a5a3a") + path("M-48 -20L-22 -62H-36L-12 -100H-24L0 -146L24 -100H12L36 -62H22L48 -20Q0 -10 -48 -20Z", color) + (snow ? plain(path("M-16 -114L0 -144L16 -114L6 -120L0 -112L-7 -120ZM-28 -74L-13 -98L-4 -84L6 -92L13 -98L28 -74L12 -80L0 -72L-12 -80Z", "#ffffff")) : ""));
const house = (x, y, scale, roof, wall) => at(x, y, scale, path("M-46 0V-72H46V0Z", wall) + path("M-60 -66L-34 -118H34L60 -66Q0 -56 -60 -66Z", roof) + line("M-40 -84H40M-30 -101H30", LINE, 2) + path("M-14 0V-34Q0 -52 14 -34V0Z", "#8a4f22") + rect(-38, -48, 16, 18, "#ffdf73", 3) + rect(22, -48, 16, 18, "#ffdf73", 3));
const mountain = (x, y, scale, color) => at(x, y, scale, path("M-120 0L-40 -130L-20 -108L14 -178L120 0Z", color) + path("M14 -178L-14 -120L0 -128L12 -112L26 -128L44 -124ZM-40 -130L-62 -94L-46 -100L-34 -88L-26 -114Z", "#ffffff"));
const wheat = (y, color) => range(18, (i) => at(i * 30 - 5, y + (i % 3) * 10, 1, line("M0 70Q4 20 0 0", "#c9962e", 4) + path("M0 6Q-14 -8 0 -36Q14 -8 0 6Z", color) + line("M0 0V-26", "#c9962e", 2)));
const windmill = (x, y, scale) => at(x, y, scale, path("M-38 0L-26 -110H26L38 0Z", "#fff6e6") + path("M-32 -106Q-28 -146 0 -150Q28 -146 32 -106Q0 -96 -32 -106Z", "#e2503a") + path("M-13 0V-32Q0 -48 13 -32V0Z", "#8a4f22") + circle(0, -66, 9, "#ffdf73") + `<g transform="translate(0 -118) rotate(18)">${range(4, (i) => `<g transform="rotate(${i * 90})">${path("M-3 0V-84H22V-20H3V0Z", "#fff3d2")}${line("M0 -40H22M0 -60H22", LINE, 2)}</g>`)}</g>` + circle(0, -118, 7, "#c9803c"));
const flowers = (places) => places.map(([x, y, color]) => at(x, y, 1, line("M0 22V0", "#5c8240", 3) + plain(range(5, (i) => circle(Math.round(Math.cos(i * 1.257) * 8), Math.round(Math.sin(i * 1.257) * 8), 5.5, color)) + circle(0, 0, 5, "#ffdf73")))).join("");
const mushroom = (x, y, scale, color) => at(x, y, scale, path("M-9 0Q-6 -18 -9 -32H9Q6 -18 9 0Z", "#fff6e6") + path("M-34 -28Q-30 -66 0 -68T34 -28Q0 -18 -34 -28Z", color) + plain(circle(-14, -44, 5, "#fff") + circle(6, -54, 5, "#fff") + circle(17, -38, 4, "#fff")));
const glow = (places) => plain(places.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r * 2.4}" fill="#fff7a8" opacity=".3"/>` + circle(x, y, r, "#fff7a8")).join(""));

// --- Mer ------------------------------------------------------------------------

const sea = (y, color) => rect(-10, y, 520, 460 - y, color) + line(`M20 ${y + 26}q14 -9 28 0t28 0M400 ${y + 22}q14 -9 28 0t28 0M50 ${y + 60}q14 -9 28 0t28 0M430 ${y + 62}q14 -9 28 0`, "#e6f9ff", 4);
const boat = (x, y, scale, sail) => at(x, y, scale, line("M0 -10V-112", "#8a5a3a", 7) + path("M6 -108Q60 -70 54 -24H6Z", sail) + path("M-6 -96Q-40 -60 -42 -24H-6Z", "#fff6e6") + path("M-62 -14H66L48 18H-44Z", "#a8622c") + path("M0 -112L24 -120L0 -130Z", "#e5533d"));
const barrel = (x, y, scale) => at(x, y, scale, path("M-26 0Q-36 -34 -26 -68H26Q36 -34 26 0Z", "#b9824f") + line("M-31 -20H31M-31 -48H31", "#6d8fae", 6) + line("M-10 -66Q-14 -34 -10 -2M10 -66Q14 -34 10 -2", LINE, 2));
const crate = (x, y, scale, fill) => at(x, y, scale, rect(-34, -58, 68, 58, fill || "#d9a566", 3) + line("M-34 -44H34M-34 -14H34M-26 -16L26 -42", LINE, 3));
const net = (x, y, w, h) => line(range(6, (i) => `M${x + i * w / 5} ${y}Q${x + i * w / 5 - 14} ${y + h / 2} ${x + i * w / 5} ${y + h}`) + range(5, (i) => `M${x} ${y + i * h / 4}Q${x + w / 2} ${y + i * h / 4 + 22} ${x + w} ${y + i * h / 4}`), "#b98a52", 3);
const fish = (x, y, scale, color) => at(x, y, scale, path("M22 0L44 -16V16Z", color) + path("M-34 0Q-6 -28 26 0Q-6 28 -34 0Z", color) + plain(circle(-18, -4, 4, LINE)));
const bubbles = (places) => places.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffffff" fill-opacity=".3" stroke="#eafaff" stroke-width="3"/>`).join("");
const weed = (x, y, scale, color) => at(x, y, scale, path("M-8 0C-28 -40 6 -60 -12 -104C-22 -132 -4 -150 0 -160C2 -132 24 -118 12 -84C2 -56 24 -34 10 0Z", color));
const coral = (x, y, scale, color) => at(x, y, scale, line("M0 0V-60M0 -24Q-32 -26 -30 -66M0 -36Q30 -36 28 -80M-30 -46L-46 -60M28 -58L44 -70", LINE, 20) + line("M0 0V-60M0 -24Q-32 -26 -30 -66M0 -36Q30 -36 28 -80M-30 -46L-46 -60M28 -58L44 -70", color, 14));

// --- Dedans ---------------------------------------------------------------------

const planks = (color) => rect(-10, -10, 520, 470, color) + line(range(9, (i) => `M${i * 62 + 6} -10V450`), LINE, 2.5);
const stones = (color) => rect(-10, -10, 520, 470, color) + line(range(9, (row) => `M-10 ${row * 50 + 30}H510` + range(7, (i) => `M${i * 84 + (row % 2) * 42} ${row * 50 - 20}v50`)), LINE, 2.5);
const beams = () => rect(-10, -10, 520, 34, "#9a6a40") + rect(18, -10, 26, 470, "#a87848") + rect(456, -10, 26, 470, "#a87848");
const windowPane = (x, y, scale, day) => at(x, y, scale, rect(-44, -52, 88, 104, "#a8622c", 8) + rect(-34, -42, 68, 84, day || "#a9dcf5", 4) + line("M0 -42V42M-34 0H34", "#a8622c", 6));
const porthole = (x, y, scale) => at(x, y, scale, circle(0, 0, 50, "#d9a03f") + circle(0, 0, 37, "#5fb7d8") + plain(path("M-30 16Q-14 4 0 14T32 12Q24 36 0 37T-30 16Z", "#3a8fb8") + range(8, (i) => circle(Math.round(Math.cos(i * 0.785) * 43), Math.round(Math.sin(i * 0.785) * 43), 3.5, "#7a4c12"))));
const lantern = (x, y) => line(`M${x} -10V${y - 34}`, LINE, 4) + plain(`<circle cx="${x}" cy="${y}" r="58" fill="#ffe08a" opacity=".32"/>`) + path(`M${x - 20} ${y - 24}H${x + 20}L${x + 15} ${y + 26}H${x - 15}Z`, "#ffdf73") + path(`M${x - 24} ${y - 24}Q${x} ${y - 48} ${x + 24} ${y - 24}Z`, "#6d5a4a") + rect(x - 19, y + 24, 38, 9, "#6d5a4a", 3);
const candle = (x, y) => plain(`<circle cx="${x}" cy="${y - 44}" r="44" fill="#ffd97a" opacity=".38"/>`) + rect(x - 8, y - 32, 16, 32, "#fff6e6", 2) + path(`M${x} ${y - 34}q-12 -10 0 -28q12 18 0 28z`, "#ffb52e") + rect(x - 18, y - 4, 36, 9, "#c98a1c", 4);
const shelf = (x, y, w) => rect(x, y, w, 11, "#9a6a40", 2);
const BOOK_COLORS = ["#c05a4a", "#4f86a8", "#e0b04a", "#6f9b62", "#8a6fb5", "#d98a5a"];
const books = (x, y, w, seed) => {
  let drawn = "";
  for (let left = x, i = seed; left < x + w - 14; i += 1) {
    const width = 13 + (i * 7) % 9;
    const height = 44 + (i * 11) % 18;
    drawn += rect(left, y - height, width, height, BOOK_COLORS[i % BOOK_COLORS.length], 2);
    left += width + 1;
  }
  return drawn + shelf(x - 4, y, w + 8);
};
const bookcase = (x, w, seed) => rect(x - 10, -10, w + 20, 470, "#b98556") + range(5, (row) => books(x, 72 + row * 84, w, seed + row * 3));
const JAR_COLORS = ["#9ed0b8", "#f0b27a", "#b9a5dc", "#f2d57e", "#ef9aa5"];
const jars = (x, y, count, seed) => range(count, (i) => at(x + i * 36, y, 1, path("M-13 0V-28Q-13 -36 -7 -36H7Q13 -36 13 -28V0Z", JAR_COLORS[(i + seed) % 5]) + rect(-9, -44, 18, 9, "#c99a63", 2))) + shelf(x - 22, y, count * 36 + 8);
const pans = (x, y) => line(`M${x - 10} ${y}H${x + 118}`, "#6d5a4a", 6) + range(3, (i) => at(x + 12 + i * 42, y, 1, line("M0 0V34", LINE, 5) + path("M-17 34H17Q16 62 0 62T-17 34Z", ["#d98a4a", "#8fa3ad", "#c96a4a"][i])));
const gear = (x, y, r, color) => at(x, y, 1, range(8, (i) => `<g transform="rotate(${i * 45})">${rect(-r * 0.17, -r * 1.24, r * 0.34, r * 0.4, color, 2)}</g>`) + circle(0, 0, r, color) + circle(0, 0, r * 0.38, "#f3e0bd"));
const yarn = (x, y, r, color) => circle(x, y, r, color) + line(`M${x - r * 0.8} ${y - r * 0.3}Q${x} ${y - r * 0.9} ${x + r * 0.8} ${y - r * 0.2}M${x - r * 0.9} ${y + r * 0.2}Q${x} ${y - r * 0.4} ${x + r * 0.8} ${y + r * 0.4}M${x - r * 0.4} ${y + r * 0.8}Q${x - r * 0.3} ${y} ${x + r * 0.3} ${y - r * 0.9}`, LINE, 2);
const tools = (x, y) => shelf(x - 10, y - 8, 120) + at(x + 14, y, 1, rect(-4, 0, 8, 60, "#c99a63", 2) + rect(-18, 46, 36, 20, "#8fa3ad", 3)) + at(x + 52, y, 1, path("M-10 0H10V18H-10ZM-9 18H9L6 74H-6Z", "#c96a4a")) + at(x + 88, y, 1, path("M-9 0H9V20H-9Z", "#c99a63") + path("M-12 20H12L4 80H-4Z", "#cfd6d8"));
const bread = (x, y, scale) => at(x, y, scale, path("M-34 0Q-42 -26 0 -28T34 0Z", "#d9964a") + line("M-16 -22l8 14M0 -26l8 16M16 -22l6 12", "#a8622c", 3));
const oven = (x, y) => at(x, y, 1, path("M-78 90V-20Q-78 -92 0 -92T78 -20V90Z", "#c9896a") + line("M-78 -10H-46M-74 34H-46M46 -10H78M46 34H74M-40 -78L-26 -52M40 -78L26 -52", LINE, 2.5) + path("M-44 60V0Q-44 -44 0 -44T44 0V60Z", "#4a2a1e") + plain(path("M-32 58Q-36 24 -14 4Q-14 22 -4 24Q-2 -4 14 -16Q14 10 28 24Q36 42 30 58Z", "#f28a2e") + path("M-16 58Q-16 36 0 26Q16 38 16 58Z", "#ffd85e")));

// Chaque lieu : un fond, puis ses objets.
const SCENES = {
  // Village des Chatons
  rue: () => sky("#9fdcf6", "#e9f7dc") + sun(80, 66) + cloud(390, 50, 1) + path("M-10 290Q90 210 220 264T510 236V450H-10Z", "#a8d67c") + house(76, 320, 1.25, "#e2694a", "#fff1d6") + house(428, 312, 1.3, "#4f93c9", "#ffe9c4") + ground(330, "#ecd09a") + flowers([[24, 372, "#ff9db5"], [476, 366, "#ffffff"], [52, 398, "#b9a5dc"]]),
  ruisseau: () => sky("#9fdcf6", "#e9f7dc") + sun(424, 60) + cloud(100, 50, 1) + path("M-10 230Q90 170 220 214T510 186V450H-10Z", "#a8d67c") + house(440, 236, 0.9, "#e2694a", "#fff1d6") + tree(56, 262, 1.2, "#6fb35c") + sea(268, "#6cc3e0") + rect(-10, 350, 520, 110, "#c99a63") + line("M-10 384H510M70 350V384M200 350V384M340 350V384M450 350V384", LINE, 2.5) + weed(24, 352, 0.6, "#5a9a4e") + weed(478, 352, 0.7, "#5a9a4e") + at(436, 312, 1, plain(`<ellipse cx="0" cy="0" rx="34" ry="11" fill="#5ea35a"/>` + circle(4, -6, 9, "#ff9db5"))),
  marche: () => sky("#a9e0f7", "#fdf0cf") + cloud(250, 40, 0.8) + house(424, 250, 1, "#7a9b52", "#fff1d6") + ground(290, "#ecd09a") + line("M26 110V400M474 110V400", "#a8622c", 11) + path("M-10 62H510V112Q484 138 458 112Q432 138 406 112Q380 138 354 112Q328 138 302 112Q276 138 250 112Q224 138 198 112Q172 138 146 112Q120 138 94 112Q68 138 42 112Q16 138 -10 112Z", "#fff6e6") + plain(range(5, (i) => path(`M${42 + i * 104} 64V112Q${68 + i * 104} 138 ${94 + i * 104} 112V64Z`, "#e5694f"))) + crate(58, 330, 1.2) + fish(48, 246, 0.8, "#7db9d8") + fish(76, 262, 0.8, "#5a9cc0") + crate(446, 330, 1.2) + plain(circle(424, 254, 13, "#e5694f") + circle(450, 250, 13, "#f2b84a") + circle(472, 256, 13, "#7fae52")),
  taverne: () => planks("#e2b27c") + beams() + lantern(110, 100) + lantern(396, 92) + shelf(330, 208, 126) + range(3, (i) => at(352 + i * 38, 208, 1, rect(-13, -34, 26, 34, "#d9a03f", 3) + path("M-15 -34Q-10 -48 0 -44T15 -34Z", "#fff6e6"))) + barrel(70, 330, 1.35) + barrel(444, 336, 1.1) + floor(330, "#c08a55") + rect(-10, 316, 130, 20, "#8a5a3a", 4),
  cuisine: () => stones("#ecd6b4") + rect(-10, -10, 520, 30, "#9a6a40") + pans(26, 62) + oven(430, 240) + jars(48, 220, 3, 1) + floor(330, "#c98f62") + crate(56, 350, 1.1) + bread(56, 288, 0.9),
  forge: () => stones("#c7a78a") + rect(-10, -10, 520, 28, "#8a5a3a") + oven(84, 220) + tools(364, 90) + floor(320, "#a37a5a") + at(436, 330, 1.15, path("M-54 -62H46Q42 -40 18 -36V-14H30V0H-34V-14H-20V-36Q-44 -42 -54 -62Z", "#7f8d96") + rect(-34, 0, 64, 40, "#9a6a40", 3)),
  laine: () => planks("#f0d3a6") + shelf(8, 116, 118) + yarn(38, 88, 26, "#e46a8f") + yarn(92, 90, 24, "#5fae9f") + shelf(8, 232, 118) + yarn(40, 206, 24, "#f2b84a") + yarn(94, 204, 26, "#5a9cc9") + windowPane(424, 112, 1.1) + floor(336, "#d29a62") + yarn(444, 324, 40, "#b98ad0") + line("M480 344Q500 372 456 384T410 404", "#b98ad0", 6),
  ecole: () => rect(-10, -10, 520, 470, "#f6dfae") + rect(18, 30, 464, 190, "#9a6a40", 8) + rect(32, 44, 436, 162, "#4c7f68", 4) + `<g fill="#f4fbef" stroke="none" font-family="Arial,sans-serif" font-weight="700" font-size="44"><text x="42" y="100">6×7</text><text x="52" y="160">42</text><text x="390" y="100">3×4</text><text x="414" y="160">12</text></g>` + floor(320, "#d29a62") + at(52, 330, 1, rect(-40, -20, 80, 16, "#c05a4a", 3) + rect(-34, -36, 70, 16, "#4f86a8", 3) + rect(-38, -52, 74, 16, "#e0b04a", 3)) + at(448, 326, 1.1, circle(0, -48, 34, "#8fd0e8") + plain(path("M-20 -66Q0 -76 8 -62T-6 -42Q-24 -44 -20 -66ZM10 -46Q26 -48 24 -34T6 -22Z", "#7fae52")) + rect(-4, -14, 8, 14, "#c98a1c") + rect(-20, -2, 40, 9, "#c98a1c", 4)),
  souterrain: () => stones("#b7a3bb") + path("M170 450V150Q170 60 250 60T330 150V450Z", "#6d5a7a") + candle(62, 150) + candle(438, 150) + floor(330, "#a08cae") + plain(range(12, (i) => rect(12 + (i % 3) * 32, 206 + Math.floor(i / 3) * 28, 27, 23, BOOK_COLORS[(i * 5) % 6], 3) + rect(396 + (i % 3) * 32, 206 + Math.floor(i / 3) * 28, 27, 23, BOOK_COLORS[(i * 5 + 2) % 6], 3))),
  tresor: () => stones("#a99ac0") + path("M20 -10H480L440 92Q250 40 60 92Z", "#b8432f") + line("M60 92Q250 40 440 92", "#f0bd3e", 8) + candle(54, 180) + candle(446, 180) + floor(340, "#8d7ba6") + [[60, 372], [446, 370]].map(([x, y]) => plain(path(`M${x - 74} ${y + 80}Q${x} ${y - 100} ${x + 74} ${y + 80}Z`, "#f2c14a")) + [[-22, 0], [10, -6], [34, 28], [-42, 36], [-6, 30]].map(([dx, dy]) => circle(x + dx, y + dy, 13, "#ffdf73")).join("")).join(""),
  remparts: () => sky("#9fd3f2", "#fdeec9") + cloud(100, 44, 1) + cloud(420, 80, 0.8) + path("M-10 250Q120 200 250 236T510 210V450H-10Z", "#a8d67c") + at(72, 340, 1, rect(-44, -210, 88, 210, "#d9cbb8") + path("M-52 -210V-246H-30V-228H-11V-246H11V-228H30V-246H52V-210Z", "#d9cbb8") + path("M-12 -130Q0 -152 12 -130V-100H-12Z", "#6b4a3a") + line("M-44 -60H-14M10 -84H44M-20 -30H20", LINE, 2.5)) + at(436, 340, 1, rect(-30, -190, 9, 190, "#a8622c") + path("M-21 -186Q20 -204 56 -180L42 -152L56 -124Q20 -140 -21 -124Z", "#c9503f")) + rect(-10, 316, 520, 140, "#cdbda6") + line("M-10 356H510M60 316V356M190 316V356M320 316V356M440 316V356", LINE, 2.5),

  // Port des Moustaches
  quai: () => sky("#9bdcf5", "#eaf8f4") + sun(420, 60) + cloud(110, 46, 1) + sea(220, "#56b4d8") + boat(74, 236, 1.25, "#e5694f") + boat(436, 230, 1, "#f2b84a") + rect(-10, 330, 520, 130, "#c99a63") + line("M-10 362H510M80 330V362M210 330V362M350 330V362M470 330V362", LINE, 2.5) + barrel(456, 350, 0.95) + at(46, 344, 1, path("M-16 0V-34H-24V-46H24V-34H16V0Z", "#6d5a4a")),
  pont: () => sky("#8fd4f3", "#e6f6f6") + cloud(400, 60, 1.1) + sea(280, "#4aa3cc") + line("M78 -10V360", "#8a5a3a", 20) + path("M88 34Q230 60 214 190Q160 210 88 200Z", "#fff6e6") + path("M88 34Q230 60 228 86H88Z", "#e5694f") + line("M78 40L500 300M78 10L500 210", LINE, 4) + rect(-10, 336, 520, 120, "#b9824f") + line("M-10 366H510", LINE, 2.5) + rect(-10, 300, 520, 14, "#a8622c", 4) + line("M20 314V336M150 314V336M330 314V336M460 314V336", "#a8622c", 12) + at(440, 262, 1.1, circle(0, 0, 38, "#e5533d") + circle(0, 0, 18, "#7cc4e0") + line("M-28 -28L-13 -13M28 -28L13 -13M-28 28L-13 13M28 28L13 13", "#ffffff", 13)),
  plage: () => sky("#9fe0f5", "#fdf3d2") + sun(90, 70) + cloud(400, 56, 1) + sea(200, "#5fc0dc") + boat(430, 214, 0.75, "#fff6e6") + path("M-10 300Q120 262 260 290T510 268V450H-10Z", "#f2d79c") + at(444, 330, 1, path("M0 -60L16 -22H56L24 2L36 42L0 18L-36 42L-24 2L-56 -22H-16Z", "#ef8f5a")) + at(52, 350, 1.1, path("M-40 0Q-40 -50 0 -54T40 0Q0 14 -40 0Z", "#f0b1c4") + line("M0 4V-50M-20 2L-14 -46M20 2L14 -46", LINE, 2.5)) + coral(90, 260, 0.6, "#e58272"),
  voilerie: () => planks("#dbb488") + beams() + windowPane(420, 120, 1.15, "#7cc4e0") + path("M50 40H150V236Q100 210 50 240Z", "#fff6e6") + path("M50 96H150V140H50Z", "#5a9cc9") + net(368, 214, 92, 100) + floor(330, "#b98556") + at(70, 356, 1, range(4, (i) => `<ellipse cx="0" cy="${-i * 15}" rx="46" ry="15" fill="#e8c07a"/>`)) + barrel(452, 380, 0.9),
  entrepot: () => planks("#c9a27a") + beams() + lantern(388, 96) + crate(66, 330, 1.5) + crate(78, 243, 1.2, "#c98f55") + net(10, 60, 116, 100) + barrel(440, 330, 1.5) + floor(330, "#a87848") + crate(478, 380, 1, "#c98f55"),

  // Épave du Grand Thon
  fonds: () => sky("#6fd0e0", "#1f6d96") + plain(path("M60 -10L-10 300V-10ZM180 -10L120 330L210 320L240 -10ZM400 -10L440 300L510 240V-10Z", "#ffffff", 'opacity=".12"')) + weed(40, 400, 1.7, "#3f9b72") + weed(92, 410, 1.1, "#5bb488") + coral(444, 390, 1.5, "#f0897a") + fish(74, 80, 0.9, "#f7b84a") + fish(420, 110, 0.75, "#ef7d9a") + fish(456, 170, 0.55, "#f7b84a") + bubbles([[130, 50, 12], [150, 90, 7], [376, 60, 10], [28, 190, 8], [470, 250, 9]]) + ground(376, "#e6cf98"),
  epave: () => sky("#5fbdd2", "#205f86") + at(86, 350, 1, path("M-110 -190Q-20 -230 70 -170L40 20H-110Z", "#9a6a40") + line("M-110 -140Q-10 -160 62 -118M-110 -84Q-10 -100 54 -60M-110 -30Q-10 -44 48 -10", LINE, 3) + circle(-34, -118, 22, "#d9a03f") + circle(-34, -118, 13, "#ffdf73")) + at(440, 370, 1, line("M0 0L28 -300", "#8a5a3a", 18) + path("M22 -250Q-50 -230 -62 -150L8 -120Z", "#d8ccb0")) + fish(390, 70, 0.8, "#f7b84a") + weed(480, 410, 1.2, "#3f9b72") + bubbles([[166, 60, 11], [186, 98, 7], [360, 130, 8], [30, 80, 12]]) + ground(378, "#d9c18c"),
  cale: () => planks("#8f6a4e") + rect(-10, -10, 520, 30, "#6d4a32") + porthole(86, 116, 1.15) + porthole(420, 116, 1.15) + barrel(60, 330, 1.35) + crate(448, 330, 1.4, "#b98556") + floor(330, "#7a573e") + net(370, 178, 110, 70),
  cambuse: () => planks("#b98a62") + rect(-10, -10, 520, 28, "#8a5a3a") + porthole(76, 104, 1.1) + pans(356, 52) + jars(364, 226, 4, 0) + floor(330, "#96694a") + barrel(58, 336, 1.3) + at(446, 330, 1, path("M-48 -56H48Q50 0 0 0T-48 -56Z", "#5f6f80") + rect(-54, -66, 108, 14, "#7f8d96", 5) + plain(path("M-20 -74Q-34 -96 -18 -112M12 -74Q-2 -98 14 -118", "none", 'stroke="#ffffff" stroke-width="6" opacity=".6"'))),
  scaphandres: () => stones("#8fb0b5") + porthole(424, 108, 1.2) + tools(20, 70) + at(76, 300, 1.2, circle(0, -40, 46, "#d9a03f") + circle(0, -42, 25, "#7cc4e0") + rect(-42, -4, 84, 20, "#b98030", 5)) + floor(330, "#6f8f96") + at(446, 330, 1.1, rect(-20, -92, 40, 92, "#d5a03a", 16) + rect(-9, -108, 18, 16, "#7f8d96", 3) + line("M-20 -56H20", LINE, 3)),

  // Collines des Moulins
  moulin: () => sky("#a5def5", "#fdf1cc") + cloud(250, 40, 0.9) + path("M-10 270Q100 190 250 250T510 220V450H-10Z", "#b9d877") + windmill(76, 300, 1.35) + windmill(446, 256, 0.85) + ground(326, "#e9cf7a") + wheat(356, "#f2c14a"),
  bles: () => sky("#8fd1f2", "#fdeab8") + sun(414, 74) + cloud(110, 60, 1.1) + path("M-10 240Q150 180 300 226T510 200V450H-10Z", "#d3d977") + windmill(462, 232, 0.55) + tree(50, 280, 1, "#7db85a") + wheat(250, "#f5d272") + wheat(300, "#f2c14a") + wheat(350, "#e9b23a"),
  boulangerie: () => stones("#f3dcb4") + rect(-10, -10, 520, 28, "#a8622c") + oven(78, 222) + shelf(364, 110, 122) + bread(396, 110, 0.9) + bread(454, 110, 0.9) + shelf(364, 208, 122) + bread(396, 208, 0.9) + bread(454, 208, 0.9) + floor(330, "#d29a62") + at(442, 340, 1.1, path("M-36 0Q-46 -46 -20 -60H20Q46 -46 36 0Z", "#f6ecd6") + path("M-22 -60Q0 -76 22 -60Q0 -52 -22 -60Z", "#ffffff") + line("M-14 -30H14M0 -44V-16", "#c9a05a", 4)),
  mecanique: () => planks("#d3a878") + gear(70, 96, 50, "#b98a4a") + gear(136, 176, 28, "#8fa3ad") + gear(428, 90, 42, "#8fa3ad") + gear(472, 172, 34, "#c9803c") + tools(374, 226) + floor(330, "#a87848") + crate(56, 336, 1.2) + at(50, 266, 1, line("M-20 0V-16L20 -24V-40L-20 -48", "#7f8d96", 6)),
  ciel: () => sky("#84c9f2", "#f7f0dc") + sun(80, 76) + cloud(404, 70, 1.4) + cloud(86, 200, 1.1) + cloud(440, 220, 0.9) + path("M-10 370Q120 318 260 356T510 326V450H-10Z", "#a8d67c") + windmill(440, 356, 0.7) + at(48, 340, 0.7, line("M0 40V-60", "#8a5a3a", 8) + path("M-50 -66H28V-82L56 -56L28 -30V-46H-50Z", "#e5694f")),

  // Forêt Interdite
  sousbois: () => sky("#a8dcae", "#e3f2c0") + tree(40, 300, 1.7, "#5ea35a") + tree(464, 296, 1.8, "#4d9156") + tree(140, 250, 0.9, "#8cc47c") + tree(370, 246, 0.9, "#8cc47c") + ground(320, "#8fbf62") + mushroom(50, 380, 0.9, "#e5533d") + mushroom(456, 376, 0.8, "#d98a3a") + flowers([[96, 350, "#ffffff"], [486, 350, "#ff9db5"]]),
  sanctuaire: () => sky("#2f6a5c", "#7fb98a") + path("M-10 -10H150Q96 90 104 240Q110 340 60 450H-10Z", "#6b4f3a") + path("M510 -10H360Q414 80 398 230Q390 350 440 450H510Z", "#6b4f3a") + line("M44 40Q70 200 30 380M456 40Q426 200 466 380", "#4a3324", 5) + path("M-10 -10H510V50Q440 84 390 50Q330 86 280 54Q220 90 170 54Q110 88 60 54Q20 80 -10 60Z", "#3f8d57") + ground(350, "#5a9a5e") + mushroom(70, 384, 1, "#7fd6c8") + mushroom(440, 384, 0.9, "#b9a5dc") + glow([[130, 130, 5], [96, 220, 4], [386, 120, 5], [420, 210, 4], [370, 180, 3], [150, 80, 3]]),
  menuiserie: () => planks("#c9a06a") + windowPane(424, 110, 1.1, "#9fd6a0") + tools(18, 66) + floor(330, "#a87848") + at(62, 340, 1, circle(-22, -22, 24, "#d9a566") + circle(30, -22, 24, "#d9a566") + circle(4, -64, 24, "#d9a566") + line("M-32 -22a10 10 0 1 0 20 0M20 -22a10 10 0 1 0 20 0M-6 -64a10 10 0 1 0 20 0", LINE, 2.5)) + at(448, 330, 1, rect(-60, -52, 120, 16, "#d9a566", 3) + rect(-46, -36, 14, 40, "#a8622c") + rect(32, -36, 14, 40, "#a8622c") + plain(path("M-30 -54q8 -18 18 -4q10 -16 18 2q10 -14 18 2z", "#f3d9a8"))),
  herbes: () => sky("#b5e2c0", "#f0f5cf") + tree(462, 230, 1.4, "#5ea35a") + tree(26, 230, 1.2, "#6fb067") + line("M-10 58Q130 88 250 60T510 60", "#a8622c", 5) + range(5, (i) => at(40 + i * 104, 66 + (i % 2) * 8, 1, path("M0 0L-15 44Q0 56 15 44Z", i % 2 ? "#8a6fb5" : "#6f9b62"))) + ground(300, "#9cc76a") + rect(-10, 330, 520, 120, "#8a5f3e") + range(4, (i) => at([30, 86, 414, 470][i], 346, 1, path("M0 0Q-30 -14 -22 -42Q-4 -36 0 0Q4 -36 22 -42Q30 -14 0 0Z", "#6cb04a") + plain(circle(0, -4, 11, i % 2 ? "#e5694f" : "#f2914a")))),

  // Montagnes des Bâtisseurs
  sommet: () => sky("#8ec5ec", "#eaf5fb") + mountain(80, 330, 1.35, "#93a7c4") + mountain(430, 330, 1.55, "#a5b6cf") + cloud(250, 60, 0.9) + ground(320, "#f6fbff") + pine(40, 380, 0.9, "#4f8f7a", true) + pine(464, 376, 1, "#4f8f7a", true) + plain(range(12, (i) => circle((i * 83) % 500, (i * 57) % 300 + 20, 4, "#ffffff"))),
  chalet: () => planks("#c98f5c") + rect(-10, -10, 520, 30, "#8a5a3a") + windowPane(76, 110, 1.2, "#cfe8f8") + plain(path("M36 150L70 96L88 118L102 100L118 150Z", "#ffffff")) + line("M76 56V164M34 110H118", "#a8622c", 6) + shelf(362, 130, 124) + at(426, 130, 1, path("M-46 0V-32L26 -56Q46 -46 46 -32V0Z", "#ffd75e") + plain(circle(-14, -14, 7, "#e5ab35") + circle(16, -22, 8, "#e5ab35") + circle(30, -8, 5, "#e5ab35"))) + floor(330, "#a8703f") + oven(438, 260) + at(56, 346, 1, circle(0, -30, 40, "#ffd75e") + path("M-40 -30Q0 -4 40 -30V-10Q0 20 -40 -10Z", "#e5ab35")),
  chantier: () => sky("#a5d3ef", "#f3ead2") + mountain(250, 300, 1.7, "#b4c0d4") + ground(320, "#d8c6a4") + line("M20 400V40M116 400V40", "#a8622c", 12) + line("M20 60L116 160M20 160L116 260", "#c9803c", 7) + rect(-10, 146, 150, 14, "#d9a566", 2) + rect(-10, 256, 150, 14, "#d9a566", 2) + rect(388, 250, 120, 100, "#cbb8a0") + line("M388 284H508M388 318H508M428 250V284M470 284V318M420 318V350M470 250V250", LINE, 3) + line("M404 240V30H500", "#a8622c", 10) + line("M476 30V116", LINE, 4) + rect(452, 116, 48, 36, "#b7a894", 3),
  nuit: () => sky("#2f3f7a", "#8f8fd0") + star(60, 60, 18) + star(110, 130, 11) + star(430, 56, 20) + star(380, 120, 10) + star(470, 160, 13) + star(30, 180, 10) + star(330, 34, 11) + plain(path("M176 24a34 34 0 1 0 34 46a28 28 0 1 1 -34 -46z", "#fff3b8")) + mountain(70, 380, 1.3, "#6a76ac") + mountain(440, 380, 1.4, "#7682b8") + ground(366, "#dfe6fa"),

  // Grande Bibliothèque
  rayons: () => rect(-10, -10, 520, 470, "#f0d3a0") + bookcase(6, 122, 0) + bookcase(372, 122, 4) + path("M150 450V130Q150 40 250 40T350 130V450Z", "#fbe9c4") + floor(400, "#b98556"),
  infirmerie: () => rect(-10, -10, 520, 470, "#e3f0e4") + jars(32, 100, 3, 0) + jars(32, 190, 3, 3) + windowPane(428, 112, 1.15) + floor(330, "#c9b28a") + rect(396, 268, 120, 74, "#ffffff", 8) + rect(396, 296, 120, 60, "#9ed0b8", 6) + at(60, 330, 1, rect(-40, -58, 80, 58, "#ffffff", 6) + path("M-8 -48H8V-37H19V-21H8V-10H-8V-21H-19V-37H-8Z", "#e5694f")),
  archives: () => rect(-10, -10, 520, 470, "#5d4a74") + `<g opacity=".72">${bookcase(6, 112, 2) + bookcase(384, 112, 5)}</g>` + path("M150 450V120Q150 30 250 30T350 120V450Z", "#4a3a62") + candle(62, 240) + candle(440, 240) + floor(380, "#6d5684") + glow([[160, 90, 4], [346, 110, 4], [250, 46, 4]]),
  ecritoire: () => rect(-10, -10, 520, 470, "#f2dbb0") + windowPane(80, 116, 1.35, "#bfe3f2") + bookcase(376, 118, 1) + floor(340, "#b98556") + at(66, 344, 1, rect(-70, -46, 140, 14, "#a8622c", 3) + path("M-34 -50L-22 -84L34 -84L24 -50Z", "#fffaf0") + line("M-14 -74H22M-18 -64H18", "#8a7a66", 3) + path("M42 -46V-62H62V-46Z", "#3b4a72") + path("M52 -62Q54 -104 80 -118Q82 -84 52 -62Z", "#ffffff"))
};

// Le contour du décor est plus clair que celui du personnage, qui reste devant.
function draw(name) {
  return `<g stroke="${LINE}" stroke-width="3.5" stroke-opacity=".6" stroke-linejoin="round" stroke-linecap="round">${SCENES[name]()}</g>`;
}

module.exports = { SCENES, draw };
