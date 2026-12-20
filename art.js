// 分層繪製（同一個 200×200 畫布）：場景 → 底座 → 角色身體 → 衣服 → 頭與臉 → 腳與爪 → 手持 → 握住的爪 → 頭飾 → 穿出帽子的耳朵
import { charOf } from "./characters.js";
import { ITEM } from "./assetsPack.js";
import { layerParts, sceneArt, thumbArt } from "./dressup.js";

const moodCls = (mood) => (mood === "miss_you" ? "char breathe" : mood === "sleeping" || mood === "calm_down" ? "char sway" : "char");

export function avatarInner(species, variant, outfit = {}, mood = null, withScene = true, face = null) {
  const get = (s) => (ITEM[outfit[s]] && ITEM[outfit[s]].slot === s ? outfit[s] : undefined);
  const o = { headwear: get("headwear"), outfit: get("outfit"), prop: get("prop"), base: get("base") };
  const scene = withScene ? sceneArt(ITEM[get("scene")] || ITEM.scene_meadow) : "";
  const { back, char, zz } = layerParts(charOf(species).id, { ...o, _face: outfit?._face }, mood, face);
  return `${scene}${back}<g class="${moodCls(mood)}">${char}</g>${zz}`;
}
export function avatarSVG(species, variant, outfit, mood, { withScene = true, size = null, cls = "", face = null, view = "0 0 200 200" } = {}) {
  return `<svg class="avatar ${cls}" viewBox="${view}" ${size ? `width="${size}" height="${size}"` : ""} aria-hidden="true">${avatarInner(species, variant, outfit, mood, withScene, face)}</svg>`;
}

// 衣櫃圓形卡片裡的插圖
export function itemThumb(id) {
  const it = ITEM[id];
  if (!it) return "";
  return thumbArt(id, it.slot === "scene" ? it : null);
}

// ---------- 首頁小島：天空隨清晨／白天／黃昏／夜晚變化，天氣另外疊上（雲、雨、霧、雪）----------
const SKY = {
  dawn: { sky: ["#F4D2C2", "#FBEEE2"], sea: "#B7C8D4", sand: "#EFDCB8", grass: "#BCD0A2" },
  day: { sky: ["#CDE4EF", "#F5F1E8"], sea: "#A7CAD8", sand: "#F0DDB8", grass: "#B5CC9B" },
  dusk: { sky: ["#EFBFA6", "#F8E4D3"], sea: "#BFAEBF", sand: "#E9CFAA", grass: "#AFC092" },
  night: { sky: ["#3E4868", "#6A6F90"], sea: "#4C5A7A", sand: "#A39479", grass: "#6F8468" },
};
const GREY = { sky: ["#C3CBD2", "#E8E8E4"], sea: "#9DAEB8", nightSky: ["#363C4E", "#555B6C"], nightSea: "#465163" };
const cloud = (x, y, s, fill) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${fill}"><ellipse cx="0" cy="8" rx="30" ry="12"/><circle cx="-12" cy="2" r="13"/><circle cx="8" cy="-4" r="17"/><circle cx="24" cy="4" r="11"/></g>`;
let skySeq = 0;
export function sceneSVG({ phase = "day", kind = "clear", side = null, mailbox = true, xmas = false, ny = 0 } = {}) {
  const gid = `sky${++skySeq}`;
  const P = SKY[phase] || SKY.day, wet = ["cloudy", "rain", "storm", "fog", "snow"].includes(kind), night = phase === "night";
  const sky = wet ? (night ? GREY.nightSky : GREY.sky) : P.sky, sea = wet ? (night ? GREY.nightSea : GREY.sea) : P.sea;
  // 太陽、月亮放在自己那半邊
  const sunXY = side === "left" ? { dawn: [60, 150], day: [96, 56], dusk: [130, 150] }[phase] : side === "right" ? { dawn: [230, 150], day: [272, 58], dusk: [300, 150] }[phase] : { dawn: [70, 150], day: [272, 58], dusk: [292, 150] }[phase];
  const mx = side === "left" ? 96 : 286;
  const sun = !wet && sunXY ? `<circle cx="${sunXY[0]}" cy="${sunXY[1]}" r="${phase === "day" ? 22 : 26}" fill="${phase === "day" ? "#F7DC92" : "#F3B48E"}" opacity=".95"/>` : "";
  const moon = night && kind !== "rain" && kind !== "storm" ? `<path d="M${mx} 46 a20 20 0 1 0 16 32 a16 16 0 1 1 -16 -32 z" fill="#F4E7C6"/>` : "";
  const stars = night && (kind === "clear" || kind === "partly") ? [[40, 40], [90, 70], [150, 30], [200, 58], [240, 26], [120, 110], [60, 120], [330, 104]].map(([x, y], i) => `<circle class="twinkle" style="animation-delay:${i * 0.4}s" cx="${x}" cy="${y}" r="${i % 3 ? 1.4 : 2}" fill="#F6E9C8"/>`).join("") : "";
  const cf = night ? (wet ? "#6B7080" : "#8A8FAB") : wet ? "#F3F3F1" : "#FFFDF9";
  const clouds = kind === "partly" ? cloud(96, 64, 0.9, cf) : wet ? cloud(80, 56, 1.1, cf) + cloud(230, 40, 1.3, cf) + cloud(320, 84, 0.8, cf) : phase === "day" ? cloud(110, 52, 0.7, cf) : "";
  const sand = night ? SKY.night.sand : P.sand, grass = night ? SKY.night.grass : P.grass;
  return `
  <svg viewBox="0 0 360 300" preserveAspectRatio="xMidYMid slice" class="scene-svg" aria-hidden="true">
    <defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient></defs>
    <rect width="360" height="300" fill="url(#${gid})"/>
    ${stars}${sun}${moon}${clouds}
    <rect y="188" width="360" height="112" fill="${sea}"/>
    <path d="M36 204 h30 M150 198 h24 M276 206 h34 M20 286 h26 M318 280 h22" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" opacity="${night ? 0.25 : 0.55}"/>
    <ellipse cx="290" cy="190" rx="34" ry="6" fill="${grass}" opacity=".55"/>
    <ellipse cx="180" cy="266" rx="176" ry="40" fill="${sand}"/>
    <ellipse cx="180" cy="256" rx="152" ry="30" fill="${grass}"/>
    <path d="M70 248 q6 -4 12 0 M270 252 q6 -4 12 0 M168 270 q6 -4 12 0" stroke="#7A6656" stroke-width="1.4" fill="none" opacity=".25" stroke-linecap="round"/>
    ${xmas ? xmasDeco(night) : ""}${ny ? nyDeco(night, ny) : ""}
    ${mailbox ? "" : "<!--"}<g transform="translate(30 190)" class="mailbox" role="button" aria-label="回憶信箱"><rect x="10" y="20" width="4" height="40" rx="2" fill="#C9A27E"/><rect x="0" y="0" width="24" height="22" rx="9" fill="#E2A99B" stroke="#7A6656" stroke-width="1.8"/><path d="M5 9 h14" stroke="#FBF7F0" stroke-width="1.8" stroke-linecap="round"/>${xmas ? `<path d="M7 -1 q5 -5 10 0 q-5 5 -10 0 z M12 -1 l-3 6 M12 -1 l3 6" fill="#D2584C" stroke="#D2584C" stroke-width="1.6"/><circle cx="12" cy="-1" r="2" fill="#B9433A"/>` : ""}</g>${mailbox ? "" : "-->"}
  </svg>`;
}

// 聖誕佈置：中間一棵聖誕樹（站在兩位島民之間）、沙灘上的小雪人；晚上燈串會亮
function xmasDeco(night) {
  const lights = [[172, 192], [186, 196], [166, 206], [180, 210], [194, 206], [160, 220], [174, 224], [188, 224], [200, 220]];
  const cols = ["#F3D36B", "#E98478", "#9CC8E8", "#F7EBC4"];
  const bulbs = lights.map(([x, y], i) => `${night ? `<circle cx="${x}" cy="${y}" r="5" fill="${cols[i % 4]}" opacity=".35" class="xglow" style="animation-delay:${(i % 3) * 0.5}s"/>` : ""}<circle cx="${x}" cy="${y}" r="2.2" fill="${cols[i % 4]}" class="xlight" style="animation-delay:${(i % 3) * 0.5}s"/>`).join("");
  return `<g class="xmas-deco">
    <ellipse cx="180" cy="236" rx="26" ry="4" fill="#000" opacity=".1"/>
    <rect x="175" y="224" width="10" height="12" rx="2" fill="#A97E5C" stroke="#7A6656" stroke-width="1.6"/>
    <path d="M180 196 L208 228 H152 Z" fill="#5E9470" stroke="#7A6656" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M180 184 L202 212 H158 Z" fill="#6AA27B" stroke="#7A6656" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M180 172 L196 196 H164 Z" fill="#77AE86" stroke="#7A6656" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M160 218 Q180 212 200 222 M164 204 Q180 198 196 206" stroke="#F7EBC4" stroke-width="1.4" fill="none" opacity=".8"/>
    ${bulbs}
    <path d="M180 162 l2.6 5.4 l5.9 .8 l-4.3 4.1 l1 5.8 l-5.2 -2.8 l-5.2 2.8 l1 -5.8 l-4.3 -4.1 l5.9 -.8 z" fill="#F3D36B" stroke="#C9A04A" stroke-width="1" class="${night ? "xglow" : ""}"/>
    <rect x="196" y="228" width="12" height="9" rx="1.5" fill="#D2584C" stroke="#7A6656" stroke-width="1.4"/><path d="M202 228 v9 M196 232 h12" stroke="#F7EBC4" stroke-width="1.6"/>
    <rect x="152" y="230" width="10" height="7" rx="1.5" fill="#9CC8E8" stroke="#7A6656" stroke-width="1.4"/><path d="M157 230 v7" stroke="#FBF7F0" stroke-width="1.4"/>
    <g transform="translate(8 248)">
      <ellipse cx="14" cy="36" rx="16" ry="3" fill="#000" opacity=".1"/>
      <circle cx="14" cy="25" r="11" fill="#FFFFFF" stroke="#7A6656" stroke-width="1.6"/>
      <circle cx="14" cy="10" r="8" fill="#FFFFFF" stroke="#7A6656" stroke-width="1.6"/>
      <circle cx="11" cy="9" r="1.1" fill="#4A433E"/><circle cx="17" cy="9" r="1.1" fill="#4A433E"/>
      <path d="M14 11 l6 1.5 l-6 1.2 z" fill="#E8955A"/>
      <path d="M7 16 q7 4 14 0 l1 3 q-8 4 -16 0 z" fill="#D2584C"/><path d="M18 18 l2 7 l3 -1 l-2 -7 z" fill="#D2584C"/>
      <circle cx="14" cy="22" r="1" fill="#7A6656"/><circle cx="14" cy="27" r="1" fill="#7A6656"/>
    </g>
  </g>`;
}

// 跨年佈置：天空掛一串彩旗、中間立一塊新年小木牌綁著氣球（ny 是要迎接的年份）
function nyDeco(night, year) {
  const cols = ["#E98478", "#F3D36B", "#8FB8DE", "#9CC3A6", "#C9A6D8"];
  const flags = Array.from({ length: 15 }, (_, i) => { const x = 14 + i * 23, y = 128 + Math.sin((i / 14) * Math.PI) * 18; return `<path d="M${x} ${y} l9 0 l-4.5 11 z" fill="${cols[i % 5]}" stroke="#7A6656" stroke-width="1"/>`; }).join("");
  const balloon = (x, y, c, dx) => `<path d="M${x} ${y + 12} q${dx} 16 ${dx * 0.4} 34" stroke="#7A6656" stroke-width="1" fill="none"/><ellipse cx="${x}" cy="${y}" rx="8" ry="10" fill="${c}" stroke="#7A6656" stroke-width="1.4"/><path d="M${x - 3} ${y - 4} q2 -3 5 -2" stroke="#FFFFFF" stroke-width="1.6" fill="none" opacity=".7"/>`;
  return `<g class="ny-deco">
    <path d="M14 128 Q180 164 346 128" stroke="#7A6656" stroke-width="1" fill="none" opacity=".7"/>${flags}
    ${balloon(166, 176, "#E98478", 6)}${balloon(194, 172, "#8FB8DE", -6)}${balloon(180, 166, "#F3D36B", 0)}
    <rect x="178" y="214" width="4" height="22" fill="#A97E5C"/>
    <rect x="158" y="198" width="44" height="20" rx="4" fill="#F3E3C8" stroke="#7A6656" stroke-width="1.6"/>
    <text x="180" y="212" text-anchor="middle" font-size="10" font-weight="700" fill="#B9584C" font-family="sans-serif">${year}</text>
    ${night ? `<circle cx="180" cy="208" r="26" fill="#F3D36B" opacity=".08"/>` : ""}
  </g>`;
}
