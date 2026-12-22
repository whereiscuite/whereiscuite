// 旅行中的小島畫面：兩隻島民騎白色摩托車雙載出遊（白天／黃昏／晚上跟著自己的城市）
import { avatarSVG } from "./art.js";
import { ART_CHARACTERS } from "./dressup.js";

const INK = "#7A6656";
const SKY = { day: ["#BFE3F2", "#F4F1E6"], dusk: ["#F2B8A0", "#F8E3C8"], night: ["#2E3A5C", "#5A5F86"] };
const C = ART_CHARACTERS;
// 月亮跟小島上的一樣：彎彎的月牙
const crescent = (x, y, r) => `<path d="M${x} ${y} a${r} ${r} 0 1 0 ${r * 0.8} ${r * 1.6} a${r * 0.8} ${r * 0.8} 0 1 1 ${-r * 0.8} ${-r * 1.6} z" fill="#F4E7C6"/>`;

// rider 的第一個參數是 { species, variant, outfit }：沿用身上的衣服，帽子和手上的東西換成安全帽
function strip(w, fn) { return fn(0) + fn(w); } // 兩段接起來，捲動時不會斷
function hills(night) {
  const c1 = night ? "#3E5A5E" : "#A9CDA0", c2 = night ? "#344E54" : "#93BF8C";
  return strip(360, (o) => `<path d="M${o} 210 Q${o + 40} 160 ${o + 90} 196 T${o + 190} 186 T${o + 290} 192 T${o + 360} 205 V300 H${o} Z" fill="${c1}"/>
    <path d="M${o} 222 Q${o + 70} 190 ${o + 140} 214 T${o + 270} 210 T${o + 360} 220 V300 H${o} Z" fill="${c2}"/>`);
}
function trees(night) {
  const tr = night ? "#2F4A44" : "#6FA07A", trunk = night ? "#4A3C34" : "#A97E5C";
  const t = (x, s) => `<g transform="translate(${x} 224) scale(${s})"><rect x="-2.5" y="-8" width="5" height="12" fill="${trunk}"/><circle cx="0" cy="-18" r="13" fill="${tr}" stroke="${INK}" stroke-width="1.4"/></g>`;
  const lamp = (x) => night ? `<g transform="translate(${x} 228)"><rect x="-1.5" y="-46" width="3" height="46" fill="#6C6270"/><circle cx="0" cy="-48" r="4" fill="#FFE9A8"/><circle cx="0" cy="-48" r="14" fill="#FFE9A8" opacity=".18"/></g>` : "";
  return strip(360, (o) => t(o + 30, 1) + t(o + 70, .8) + lamp(o + 130) + t(o + 190, 1.1) + t(o + 250, .85) + lamp(o + 300) + t(o + 320, 1));
}
function road(night) {
  const base = night ? "#5C5866" : "#B9AFA4", dash = night ? "#D9D2C2" : "#FBF7F0";
  return `<rect x="0" y="240" width="360" height="60" fill="${base}"/><rect x="0" y="238" width="360" height="4" fill="${night ? "#4A4652" : "#A39889"}"/>` +
    `<g class="near">${strip(360, (o) => [0, 1, 2, 3, 4, 5].map((i) => `<rect x="${o + i * 60 + 10}" y="268" width="30" height="4" rx="2" fill="${dash}"/>`).join(""))}</g>` +
    `<rect x="0" y="292" width="360" height="8" fill="${night ? "#4A4652" : "#A39889"}"/>`;
}
function helmet(color) {
  // 半罩安全帽：蓋在頭頂，耳朵照樣露出來
  return `<path d="M54 76 C54 28 146 28 146 76 Z" fill="${color}" stroke="${INK}" stroke-width="3"/><path d="M64 62 C74 44 96 38 112 40" stroke="#FFFFFF" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/><path d="M52 76 H148" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M52 76 H148" stroke="#F3E3C8" stroke-width="4" stroke-linecap="round"/><path d="M56 80 Q56 104 64 118 M144 80 Q144 104 136 118" stroke="${INK}" stroke-width="1.6" fill="none"/>`;
}
const TAIL_RE = /<path d="M13[46] 1(56|60) C[^"]*"[^>]*\/>|<circle cx="14[46]" cy="16[04]"[^>]*\/>/g;
function rider(sp, x, y, s, hc, extra = "", noTail = false, flipTail = false) {
  // 拿掉角色原本放在肚子前的兩隻手，騎車時手另外畫（騎車的握把手、後座的抱著前面）
  const inner = avatarSVG(sp.species, sp.variant, { ...(sp.outfit || {}), headwear: null, prop: null, base: null }, null, { withScene: false }).replace(/^<svg[^>]*>|<\/svg>$/g, "")
    .replace(/<ellipse cx="(86|114)" cy="146"[^>]*\/>/g, "")
    // 騎車的不顯示尾巴（貓狗的尾巴線條、兔熊的圓尾巴）
    .replace(noTail ? TAIL_RE : /$^/, "");
  // 後座的尾巴左右翻過來，朝車尾的方向（畫在身體後面）
  let body = inner;
  if (flipTail) {
    const tails = (inner.match(TAIL_RE) || []).join("");
    body = `<g transform="translate(200 0) scale(-1 1)">${tails}</g>` + inner.replace(TAIL_RE, "");
  }
  return `<g transform="translate(${x} ${y}) scale(${s})">${body}${helmet(hc)}${extra}</g>`;
}
function scooter(night) {
  const W = "#FBFBF8", Wd = "#E9E6DF";
  const wheel = (cx) => `<g class="wheel"><circle cx="${cx}" cy="252" r="17" fill="#4E4650" stroke="${INK}" stroke-width="2"/><circle cx="${cx}" cy="252" r="9" fill="#D9D4CC"/><g class="spokes"><path d="M${cx - 8} 252 H${cx + 8} M${cx} 244 V260" stroke="#8C8478" stroke-width="2"/><circle cx="${cx}" cy="252" r="2.5" fill="#8C8478"/></g></g>`;
  return `
    ${night ? `<path d="M255 160 L340 138 L340 202 Z" fill="#FFF3C4" opacity=".28"/>` : ""}
    ${wheel(120)}${wheel(236)}
    <path d="M226 232 Q236 220 252 232" fill="${W}" stroke="${INK}" stroke-width="2"/>
    <!-- 後車身 -->
    <path d="M100 236 C96 214 108 198 132 196 H190 C198 200 198 214 194 228 L186 240 H108 Z" fill="${W}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M112 226 C120 214 150 212 176 218" stroke="${Wd}" stroke-width="5" fill="none" stroke-linecap="round"/>
    <circle cx="104" cy="214" r="4" fill="#E98478" stroke="${INK}" stroke-width="1.2"/>
    <!-- 腳踏板與前擋板 -->
    <path d="M186 240 L188 232 H214 L222 206 C224 196 222 190 218 186 L228 182 C235 192 237 202 234 212 L226 240 Z" fill="${W}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
    <!-- 龍頭：立管＋圓圓的車頭（前面是大燈）＋後照鏡 -->
    <path d="M221 186 L225 166 H235 L231 186 Z" fill="${W}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M226 140 L230 154" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/><ellipse cx="224" cy="137" rx="5" ry="3.6" fill="#CFE4EE" stroke="${INK}" stroke-width="1.4" transform="rotate(-15 224 137)"/>
    <rect x="214" y="152" width="38" height="17" rx="8.5" fill="${W}" stroke="${INK}" stroke-width="2.2"/>
    <path d="M220 156 H238" stroke="${Wd}" stroke-width="3" stroke-linecap="round"/>
    <circle cx="249" cy="160.5" r="6.5" fill="${night ? "#FFF3C4" : "#FDFCF7"}" stroke="${INK}" stroke-width="2"/><circle cx="250" cy="159" r="2" fill="#FFFFFF"/>
    <circle cx="238" cy="190" r="2.6" fill="#F3B35E" stroke="${INK}" stroke-width="1"/>
    <!-- 排氣管 -->
    <rect x="94" y="240" width="22" height="6" rx="3" fill="#B9B2A8" stroke="${INK}" stroke-width="1.4"/>
    <circle class="puff" cx="92" cy="242" r="5" fill="#FFFFFF"/><circle class="puff" style="animation-delay:.4s" cx="92" cy="242" r="5" fill="#FFFFFF"/><circle class="puff" style="animation-delay:.8s" cx="92" cy="242" r="5" fill="#FFFFFF"/>`;
}
function seat() { return `<path d="M112 198 C114 188 194 186 204 194 L202 202 H114 Z" fill="#8A6A55" stroke="${INK}" stroke-width="2"/>`; }


export function rideSVG({ driver: drvIn, passenger: psgIn, phase = "day", kind = "clear" }) {
  const t = phase === "night" ? "night" : phase === "dusk" || phase === "dawn" ? "dusk" : "day";
  const night = t === "night", wet = ["cloudy", "rain", "storm", "fog", "snow"].includes(kind);
  const [s1, s2] = wet ? (night ? ["#363C4E", "#555B6C"] : ["#C3CBD2", "#E8E8E4"]) : SKY[t];
  const stars = (night && (kind === "clear" || kind === "partly") ? [[30, 30], [80, 60], [140, 24], [220, 50], [300, 28], [330, 80], [180, 90]].map(([x, y], i) => `<circle class="twinkle" style="animation-delay:${i * .3}s" cx="${x}" cy="${y}" r="1.6" fill="#FFF6DA"/>`).join("") : "") + (night && kind !== "rain" && kind !== "storm" ? crescent(300, 40, 20) : "");
  const sun = wet ? "" : t === "day" ? `<circle cx="300" cy="62" r="20" fill="#FFF1C9"/>` : t === "dusk" ? `<circle cx="300" cy="150" r="26" fill="#F7C98A" opacity=".9"/>` : "";
  const clouds = !night ? `<g class="far">${strip(360, (o) => `<g fill="#FFFFFF" opacity=".85"><ellipse cx="${o + 60}" cy="70" rx="26" ry="9"/><ellipse cx="${o + 74}" cy="64" rx="14" ry="9"/><ellipse cx="${o + 220}" cy="44" rx="20" ry="7"/><ellipse cx="${o + 232}" cy="39" rx="11" ry="7"/></g>`)}</g>` : "";
  // 後座的兩隻手搭在騎車的人身上；騎車的手握著把手
  const drv = drvIn, psg = psgIn;
  const pawB = psg ? (C[psg.species] || C.cat).fur : null, pawA = (C[drv.species] || C.cat).fur;
  const s = 0.68;
  // 屁股（角色 y≈170）坐在座墊上緣（y≈192），後座再高一點
  const aY = 192 - 170 * s, bY = aY - 8;
  const passenger = psg ? `<g class="rider-b">${rider(psg, 124 - 100 * s, bY, s, "#F7D7CF", "", false, true)}</g>` : "";
  const driver = rider(drv, 180 - 100 * s, aY, s, "#CFE4EE", "", true);
  // 後座的手環抱騎車的人；騎車的手握在往後伸的把手上
  const hugPaws = !psg ? "" : `<ellipse cx="148" cy="156" rx="6.5" ry="5.5" fill="${pawB}" stroke="${INK}" stroke-width="1.6"/>`;
  // 把手從車頭往後伸出一小段，黑色握把，騎車的手握在上面
  const grip = `<path d="M220 160 L196 168" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M220 160 L196 168" stroke="#5E5560" stroke-width="5" stroke-linecap="round"/><ellipse cx="199" cy="168" rx="6.5" ry="6" fill="${pawA}" stroke="${INK}" stroke-width="1.6"/><ellipse cx="214" cy="163" rx="6.5" ry="6" fill="${pawA}" stroke="${INK}" stroke-width="1.6"/>`;
  const wind = [[40, 150], [20, 186], [60, 120]].map(([x, y], i) => `<path class="wind" style="animation-delay:${i * .33}s" d="M${x} ${y} H${x + 200}" stroke="${night ? "#C9CDE6" : "#FFFFFF"}" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>`).join("");
  return `
    <svg class="ride-svg" viewBox="0 0 360 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs><linearGradient id="rideSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s1}"/><stop offset="1" stop-color="${s2}"/></linearGradient></defs>
      <rect width="360" height="300" fill="url(#rideSky)"/>${stars}${sun}${clouds}
      <g class="far">${hills(night)}</g>
      <g class="mid">${trees(night)}</g>
      ${road(night)}
      ${wind}
      <g transform="translate(-14 -4) scale(1.06)"><g class="bike">${scooter(night)}${seat()}${passenger}${driver}${hugPaws}${grip}</g></g>
    </svg>`;
}
