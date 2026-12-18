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
export function sceneSVG({ phase = "day", kind = "clear", side = null, mailbox = true } = {}) {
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
    ${mailbox ? "" : "<!--"}<g transform="translate(30 190)" class="mailbox" role="button" aria-label="回憶信箱"><rect x="10" y="20" width="4" height="40" rx="2" fill="#C9A27E"/><rect x="0" y="0" width="24" height="22" rx="9" fill="#E2A99B" stroke="#7A6656" stroke-width="1.8"/><path d="M5 9 h14" stroke="#FBF7F0" stroke-width="1.8" stroke-linecap="round"/></g>${mailbox ? "" : "-->"}
  </svg>`;
}
