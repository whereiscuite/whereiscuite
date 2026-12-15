// 島民旅行：目的地、明信片插畫與文案（全部向量，柔和手繪風）
import { avatarInner } from "./art.js";

const L = `stroke="#7A6656" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"`;
const house = (x, y, w, h, wall, roof) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${wall}" ${L}/><path d="M${x - 3} ${y} L${x + w / 2} ${y - h * 0.7} L${x + w + 3} ${y} Z" fill="${roof}" ${L}/><rect x="${x + w * 0.38}" y="${y + h * 0.45}" width="${w * 0.24}" height="${h * 0.55}" fill="#A9765A" opacity=".7"/>`;
const pine = (x, y, s, c = "#7E9A72") => `<path d="M${x} ${y - 30 * s} L${x - 12 * s} ${y} L${x + 12 * s} ${y} Z" fill="${c}" ${L}/><path d="M${x} ${y - 44 * s} L${x - 9 * s} ${y - 20 * s} L${x + 9 * s} ${y - 20 * s} Z" fill="${c}" ${L}/>`;
const blob = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const dock = `<rect x="52" y="152" width="196" height="12" rx="2" fill="#C9A06A" stroke="#7A6656" stroke-width="1.6"/>${[70, 120, 180, 230].map((x) => `<rect x="${x}" y="164" width="6" height="16" fill="#A97E52"/>`).join("")}<path d="M60 158 H240" stroke="#A97E52" stroke-width="1"/>`;
const stars = (pts) => pts.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r || 1.4}" fill="#F6E9C8"/>`).join("");

export const DESTS = [
  { key: "sea", name: "海邊小鎮", sky: ["#CFE3EC", "#F6EFE3"],
    art: () => `<circle cx="236" cy="52" r="18" fill="#F6D98E"/><path d="M0 104 H300 V136 H0 Z" fill="#9DC0CF"/><path d="M20 118 q10 -5 20 0 M120 124 q10 -5 20 0 M220 116 q10 -5 20 0" stroke="#EAF3F6" stroke-width="2" fill="none"/>
      <path d="M0 132 Q150 120 300 134 V180 H0 Z" fill="#F0DDB8"/>${house(24, 80, 26, 24, "#FBF7F0", "#C87A68")}${house(58, 86, 20, 18, "#F3E3C8", "#93ABC6")}
      <path d="M250 150 q6 -8 12 0 q-6 4 -12 0 z" fill="#E9B8B2" ${L}/><circle cx="210" cy="160" r="4" fill="#FBF7F0" ${L}/>`,
    msg: (a, b) => `${a}和${b}在海邊撿了一整口袋的貝殼，夕陽好溫柔，好想你們也在。` },
  { key: "sakura", name: "櫻花山丘", sky: ["#F7E6E3", "#FBF5EE"],
    art: () => `<path d="M0 120 Q80 86 170 112 T300 104 V180 H0 Z" fill="#C9D9B5"/><path d="M0 146 Q120 126 300 144 V180 H0 Z" fill="#B5CC9F"/>
      ${[[60, 92], [210, 86], [250, 100]].map(([x, y]) => `<rect x="${x - 3}" y="${y}" width="6" height="26" fill="#A67654"/>${blob(x - 12, y - 4, 16, "#F2C4C4")}${blob(x + 10, y - 8, 18, "#EDB1B1")}${blob(x, y - 18, 15, "#F6D3D0")}`).join("")}
      ${[[120, 40], [150, 60], [180, 34], [96, 70], [270, 50]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="3" ry="2" fill="#EDA9A9" transform="rotate(30 ${x} ${y})"/>`).join("")}`,
    msg: (a, b) => `${a}和${b}坐在櫻花樹下野餐，花瓣一直掉進茶杯裡。` },
  { key: "snow", name: "雪國溫泉", sky: ["#DDE4EE", "#F4F6F8"],
    art: () => `<path d="M0 110 L60 52 L110 96 L170 40 L240 100 L300 70 V180 H0 Z" fill="#C9D4E2"/><path d="M60 52 L48 64 L72 66 Z M170 40 L156 56 L184 56 Z" fill="#FFFFFF"/>
      <path d="M0 122 Q150 108 300 124 V180 H0 Z" fill="#FBFCFE"/><ellipse cx="150" cy="150" rx="70" ry="16" fill="#B8D3DD" ${L}/>
      <path d="M130 130 q-6 -10 0 -20 M150 128 q-6 -10 0 -20 M170 130 q-6 -10 0 -20" stroke="#FFFFFF" stroke-width="3" fill="none" stroke-linecap="round"/>
      ${[[30, 30], [90, 20], [210, 26], [270, 40], [250, 14]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="#FFFFFF"/>`).join("")}`,
    msg: (a, b) => `${a}和${b}泡在雪地裡的溫泉，雪花一碰到水面就不見了。` },
  { key: "stars", name: "星空草原", sky: ["#3E4A6B", "#7A7C98"], night: true,
    art: () => `${stars([[30, 24], [70, 40, 1], [110, 18, 2], [160, 34], [200, 16, 1], [240, 44], [280, 22, 2], [130, 60, 1]])}<path d="M246 36 a14 14 0 1 0 12 22 a11 11 0 1 1 -12 -22 z" fill="#F6E9C8"/>
      <path d="M0 126 Q150 110 300 128 V180 H0 Z" fill="#5E7356"/><path d="M226 128 L250 92 L274 128 Z" fill="#E9D3AE" ${L}/><path d="M250 92 L244 128 M250 92 L256 128" stroke="#B9946E" stroke-width="1.4"/>`,
    msg: (a, b) => `${a}和${b}在草原上數星星，數到第一百顆就睡著了。` },
  { key: "maple", name: "楓葉山谷", sky: ["#F5E6D3", "#FBF5EE"],
    art: () => `<path d="M0 116 L70 60 L130 104 L200 54 L300 110 V180 H0 Z" fill="#D98C5F"/><path d="M0 132 L80 92 L160 130 L240 96 L300 128 V180 H0 Z" fill="#C46E4F"/>
      <path d="M120 180 Q140 150 150 132 Q160 150 190 180 Z" fill="#A9C6CF"/>${[[40, 50], [90, 36], [230, 40], [270, 60]].map(([x, y]) => `<path d="M${x} ${y} l3 -7 l3 7 l7 -2 l-5 6 l5 4 l-7 0 l-3 6 l-3 -6 l-7 0 l5 -4 l-5 -6 z" fill="#E2A766"/>`).join("")}`,
    msg: (a, b) => `${a}和${b}踩著滿地楓葉散步，每一步都沙沙作響。` },
  { key: "lantern", name: "燈籠夜市", sky: ["#4B3F5C", "#7A5B6B"], night: true,
    art: () => `<path d="M0 36 Q75 56 150 40 T300 40" stroke="#3A3046" stroke-width="1.6" fill="none"/>${[30, 70, 110, 150, 190, 230, 270].map((x, i) => `<circle cx="${x}" cy="${46 + (i % 2) * 4}" r="12" fill="#F6E2A4" opacity=".25"/><ellipse cx="${x}" cy="${46 + (i % 2) * 4}" rx="7" ry="9" fill="${i % 2 ? "#E8A55F" : "#D9776B"}" ${L}/>`).join("")}
      <path d="M0 140 H300 V180 H0 Z" fill="#5C4A55"/>${[[20, "#C87A68"], [110, "#8A9E7A"], [200, "#93ABC6"]].map(([x, c]) => `<path d="M${x} 104 h70 l-6 -14 h-58 z" fill="${c}" ${L}/><rect x="${x + 4}" y="104" width="62" height="36" fill="#F3E3C8" ${L}/>`).join("")}`,
    msg: (a, b) => `${a}和${b}在燈籠夜市吃了三支烤玉米，還幫你們帶了紀念品。` },
  { key: "sunflower", name: "向日葵花田", sky: ["#D8E9F0", "#F7F2E9"],
    art: () => `<circle cx="60" cy="44" r="16" fill="#F6D98E"/><path d="M0 112 Q150 98 300 112 V180 H0 Z" fill="#9DB77E"/>
      ${[[40, 120], [80, 112], [130, 124], [180, 114], [230, 122], [270, 112], [60, 146], [160, 150], [250, 148]].map(([x, y]) => `<path d="M${x} ${y} v26" stroke="#6E8A5A" stroke-width="2.4"/><circle cx="${x}" cy="${y}" r="9" fill="#EBCB5A" ${L}/><circle cx="${x}" cy="${y}" r="4" fill="#8F5E3D"/>`).join("")}`,
    msg: (a, b) => `${a}和${b}迷路在一整片向日葵裡，每朵花都在對他們笑。` },
  { key: "lake", name: "湖畔小屋", sky: ["#E3EEF0", "#F7F2E9"],
    art: () => `<path d="M0 100 Q150 86 300 100 V180 H0 Z" fill="#B9CBA8"/><ellipse cx="170" cy="140" rx="110" ry="22" fill="#A9C6CF" ${L}/>
      ${house(36, 84, 34, 26, "#D9B27C", "#A06E4B")}${pine(250, 104, 1)}${pine(280, 110, 0.8)}${pine(96, 102, 0.9)}<path d="M150 140 q20 -6 40 0" stroke="#EAF3F6" stroke-width="2" fill="none"/>${dock}`,
    msg: (a, b) => `${a}和${b}在湖邊小屋生火煮湯，聽了一整晚的蟲鳴。` },
  { key: "tea", name: "綠意茶園", sky: ["#EAF0E0", "#F7F2E9"],
    art: () => `${[0, 1, 2, 3].map((i) => `<path d="M0 ${96 + i * 22} Q75 ${80 + i * 22} 150 ${96 + i * 22} T300 ${92 + i * 22} V180 H0 Z" fill="${["#B5CC9F", "#9DB77E", "#8AA86F", "#7E9A63"][i]}"/>`).join("")}
      <path d="M210 60 q14 -18 28 0 q-14 10 -28 0 z" fill="#FBF7F0" ${L}/><path d="M216 48 q-2 -8 4 -10 M226 46 q-2 -8 4 -10" stroke="#D8CEC2" stroke-width="2" fill="none"/>`,
    msg: (a, b) => `${a}和${b}在茶園學採茶，泡出來的第一杯有點苦，但很香。` },
  { key: "lighthouse", name: "港口燈塔", sky: ["#F3D9C8", "#FBF2E6"],
    art: () => `<circle cx="80" cy="96" r="22" fill="#F0B08A" opacity=".8"/><path d="M0 106 H300 V180 H0 Z" fill="#93ABC6"/><path d="M0 140 Q150 130 300 142 V180 H0 Z" fill="#7F98B5"/>
      <path d="M226 106 L232 40 H248 L254 106 Z" fill="#FBF7F0" ${L}/><path d="M229 74 H251 L252 86 H228 Z M231 52 H249 L250 62 H230 Z" fill="#D9776B"/><rect x="230" y="30" width="20" height="10" rx="2" fill="#F6E2A4" ${L}/>
      <path d="M100 124 l20 0 l-4 8 h-12 z" fill="#C87A68" ${L}/><path d="M110 124 v-14 l8 10 z" fill="#FBF7F0" ${L}/>${dock}`,
    msg: (a, b) => `${a}和${b}在燈塔下等船回港，海風把帽子吹得好遠。` },
];
export const DEST = Object.fromEntries(DESTS.map((d) => [d.key, d]));

// 一張明信片：插畫＋兩位島民＋文案
let pcSeq = 0;
export function postcardHTML(destKey, islanders, dateText, esc) {
  const d = DEST[destKey] || DESTS[0], id = `pc${++pcSeq}`;
  const [a, b] = islanders;
  const pals = islanders.map((i, k) => `<svg x="${k ? 160 : 66}" y="${d.night ? 92 : 86}" width="78" height="78" viewBox="0 0 200 200">${avatarInner(i.species, i.variant, i.outfit, null, false)}</svg>`).join("");
  return `<div class="postcard">
    <svg class="pc-art" viewBox="0 0 300 180" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${d.sky[0]}"/><stop offset="1" stop-color="${d.sky[1]}"/></linearGradient></defs>
      <rect width="300" height="180" fill="url(#${id})"/>${d.art()}${pals}</svg>
    <div class="pc-body"><div class="pc-stamp">${esc(d.name)}</div><p>${esc(d.msg(a?.name || "島民", b?.name || "另一位島民"))}</p><time>${esc(dateText)}</time></div>
  </div>`;
}
