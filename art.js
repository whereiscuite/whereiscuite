// 分層繪製（同一個 200×200 畫布）：場景 → 底座 → 角色身體 → 衣服 → 頭與臉 → 腳與爪 → 手持 → 握住的爪 → 頭飾 → 穿出帽子的耳朵
import { charOf } from "./characters.js";
import { ITEM } from "./assetsPack.js";
import { layerParts, sceneArt, thumbArt } from "./dressup.js";

const moodCls = (mood) => (mood === "miss_you" ? "char breathe" : mood === "sleeping" || mood === "calm_down" ? "char sway" : "char");

export function avatarInner(species, variant, outfit = {}, mood = null, withScene = true) {
  const get = (s) => (ITEM[outfit[s]] && ITEM[outfit[s]].slot === s ? outfit[s] : undefined);
  const o = { headwear: get("headwear"), outfit: get("outfit"), prop: get("prop"), base: get("base") };
  const scene = withScene ? sceneArt(ITEM[get("scene")] || ITEM.scene_meadow) : "";
  const { back, char, zz } = layerParts(charOf(species).id, o, mood);
  return `${scene}${back}<g class="${moodCls(mood)}">${char}</g>${zz}`;
}
export function avatarSVG(species, variant, outfit, mood, { withScene = true, size = null, cls = "" } = {}) {
  return `<svg class="avatar ${cls}" viewBox="0 0 200 200" ${size ? `width="${size}" height="${size}"` : ""} aria-hidden="true">${avatarInner(species, variant, outfit, mood, withScene)}</svg>`;
}

// 衣櫃圓形卡片裡的插圖
export function itemThumb(id) {
  const it = ITEM[id];
  if (!it) return "";
  return thumbArt(id, it.slot === "scene" ? it : null);
}

// ---------- 首頁背景：乾淨溫暖的奶油色，只隨白天／夜晚／雨天微微變色 ----------
export function sceneSVG({ night, rain }) {
  const bg = night ? ["#E4E3EA", "#F3EEE6"] : rain ? ["#ECEDEA", "#F7F2E9"] : ["#FBF7F0", "#F7F2E9"];
  return `
  <svg viewBox="0 0 360 300" preserveAspectRatio="xMidYMid slice" class="scene-svg" aria-hidden="true">
    <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${bg[0]}"/><stop offset="1" stop-color="${bg[1]}"/></linearGradient></defs>
    <rect width="360" height="300" fill="url(#sky)"/>
    <ellipse cx="180" cy="252" rx="150" ry="14" fill="#4A433E" opacity=".05"/>
    <g transform="translate(26 200)" class="mailbox" role="button" aria-label="回憶信箱"><rect x="10" y="20" width="4" height="34" rx="2" fill="#C9A27E"/><rect x="0" y="0" width="24" height="22" rx="9" fill="#E2A99B" stroke="#7A6656" stroke-width="1.8"/><path d="M5 9 h14" stroke="#FBF7F0" stroke-width="1.8" stroke-linecap="round"/></g>
  </svg>`;
}
