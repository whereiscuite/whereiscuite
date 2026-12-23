// 島民旅行：目的地、明信片插畫與文案（全部向量，柔和手繪風）
import { avatarInner } from "./art.js";
import { COMPANION, companionInPostcard } from "./companions.js";

const L = `stroke="#7A6656" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"`;
const house = (x, y, w, h, wall, roof) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${wall}" ${L}/><path d="M${x - 3} ${y} L${x + w / 2} ${y - h * 0.7} L${x + w + 3} ${y} Z" fill="${roof}" ${L}/><rect x="${x + w * 0.38}" y="${y + h * 0.45}" width="${w * 0.24}" height="${h * 0.55}" fill="#A9765A" opacity=".7"/>`;
const pine = (x, y, s, c = "#7E9A72") => `<path d="M${x} ${y - 30 * s} L${x - 12 * s} ${y} L${x + 12 * s} ${y} Z" fill="${c}" ${L}/><path d="M${x} ${y - 44 * s} L${x - 9 * s} ${y - 20 * s} L${x + 9 * s} ${y - 20 * s} Z" fill="${c}" ${L}/>`;
const blob = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const dock = `<rect x="52" y="152" width="196" height="12" rx="2" fill="#C9A06A" stroke="#7A6656" stroke-width="1.6"/>${[70, 120, 180, 230].map((x) => `<rect x="${x}" y="164" width="6" height="16" fill="#A97E52"/>`).join("")}<path d="M60 158 H240" stroke="#A97E52" stroke-width="1"/>`;
const stars = (pts) => pts.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r || 1.4}" fill="#F6E9C8"/>`).join("");
const burst = (x, y, r, c) => Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return `<path d="M${(x + Math.cos(a) * r * 0.35).toFixed(1)} ${(y + Math.sin(a) * r * 0.35).toFixed(1)} L${(x + Math.cos(a) * r).toFixed(1)} ${(y + Math.sin(a) * r).toFixed(1)}" stroke="${c}" stroke-width="2" stroke-linecap="round"/><circle cx="${(x + Math.cos(a) * r * 1.12).toFixed(1)}" cy="${(y + Math.sin(a) * r * 1.12).toFixed(1)}" r="1.4" fill="${c}"/>`; }).join("");
const balloon = (x, y, s, c1, c2) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 -22 C-16 -22 -18 -4 -8 6 L-4 12 H4 L8 6 C18 -4 16 -22 0 -22 Z" fill="${c1}" ${L}/><path d="M0 -22 C-6 -18 -6 0 -2 10 M0 -22 C6 -18 6 0 2 10" stroke="${c2}" stroke-width="3" fill="none"/><path d="M-4 12 L-3 18 M4 12 L3 18" stroke="#7A6656" stroke-width="1"/><rect x="-4" y="18" width="8" height="6" rx="1" fill="#B88A5E" ${L}/></g>`;
const pumpkin = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="14" ry="10" fill="#E8955A" ${L}/><path d="M-5 -9 Q-8 0 -5 9 M5 -9 Q8 0 5 9" stroke="#C9733F" stroke-width="1.4" fill="none"/><path d="M0 -10 q1 -5 4 -6" stroke="#6E8A5A" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>`;
const lanternR = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 -14 V-10" stroke="#7A6656" stroke-width="1.2"/><ellipse cx="0" cy="0" rx="9" ry="10" fill="#D9584C" ${L}/><rect x="-5" y="-12" width="10" height="3" fill="#E8B84E"/><rect x="-5" y="9" width="10" height="3" fill="#E8B84E"/><path d="M0 12 v6" stroke="#E8B84E" stroke-width="1.6"/></g>`;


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
  { key: "forest", name: "森林秘境", sky: ["#DCE8D6", "#F4F1E6"],
    art: () => `<path d="M0 120 Q150 108 300 122 V180 H0 Z" fill="#9DB77E"/>${[[24, 124, 1.2, "#6E8A5A"], [62, 118, 1.5, "#7E9A72"], [228, 120, 1.4, "#6E8A5A"], [270, 126, 1.2, "#7E9A72"], [150, 108, 0.9, "#8AA86F"]].map(([x, y, sc, c]) => pine(x, y, sc, c)).join("")}
      ${[[110, 150], [196, 156], [40, 160]].map(([x, y]) => `<path d="M${x - 7} ${y} q7 -12 14 0 z" fill="#D9776B" ${L}/><rect x="${x - 2}" y="${y}" width="4" height="6" fill="#FBF7F0"/>`).join("")}
      ${[[120, 60], [180, 48], [90, 40]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.4" fill="#F6E2A4"/>`).join("")}`,
    msg: (a, b) => `${a}和${b}在森林裡跟著螢火蟲走，找到一圈會發光的小蘑菇。` },
  { key: "desert", name: "沙漠綠洲", sky: ["#F6E3C6", "#FBF3E6"],
    art: () => `<circle cx="240" cy="44" r="20" fill="#F2C46E"/><path d="M0 120 Q70 96 140 116 T300 110 V180 H0 Z" fill="#EBC98F"/><path d="M0 146 Q150 128 300 148 V180 H0 Z" fill="#E2B878"/>
      <ellipse cx="72" cy="128" rx="34" ry="7" fill="#9DC0CF" ${L}/><path d="M60 126 L58 92" stroke="#A67654" stroke-width="3"/><path d="M58 92 q-14 -2 -18 6 M58 92 q12 -8 20 0 M58 92 q-4 -12 4 -16" stroke="#7E9A72" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M252 132 v-22 a6 6 0 0 1 12 0 v22 M246 118 h-6 v-8 M270 114 h6 v-8" stroke="#7E9A72" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    msg: (a, b) => `${a}和${b}騎著駱駝找到一片小綠洲，喝到旅途中最甜的一口水。` },
  // 2.20 新增一般目的地
  { key: "fair", name: "星光遊樂園", sky: ["#F6DCE3", "#F7F0E6"],
    art: () => `<path d="M0 128 Q150 118 300 130 V180 H0 Z" fill="#C9D9B5"/>
      <g><circle cx="44" cy="62" r="38" fill="none" stroke="#B9A7C9" stroke-width="3"/>${Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return `<path d="M44 62 L${(44 + Math.cos(a) * 38).toFixed(1)} ${(62 + Math.sin(a) * 38).toFixed(1)}" stroke="#B9A7C9" stroke-width="1.6"/><rect x="${(44 + Math.cos(a) * 38 - 6).toFixed(1)}" y="${(62 + Math.sin(a) * 38 - 4).toFixed(1)}" width="12" height="10" rx="3" fill="${["#E9B8B2", "#F6E2A4", "#9CC8E8", "#B5CC9F"][i % 4]}" ${L}/>`; }).join("")}<circle cx="44" cy="62" r="5" fill="#F6E2A4" ${L}/><path d="M30 128 L44 62 L58 128" stroke="#8E7CA6" stroke-width="3" fill="none"/></g>
      <path d="M232 92 L262 70 L292 92 Z" fill="#E98478" ${L}/><path d="M247 81 L262 70 L277 81" fill="#FBF7F0"/><rect x="236" y="92" width="52" height="34" fill="#FBF7F0" ${L}/><path d="M248 92 v34 M262 92 v34 M276 92 v34" stroke="#D8CEC2" stroke-width="1.4"/><circle cx="262" cy="66" r="3" fill="#F3D36B"/>
      ${[[110, 30, "#E98478"], [126, 22, "#9CC8E8"], [190, 28, "#F3D36B"]].map(([x, y, c]) => `<ellipse cx="${x}" cy="${y}" rx="7" ry="9" fill="${c}" ${L}/><path d="M${x} ${y + 9} q3 10 -2 22" stroke="#7A6656" stroke-width="1" fill="none"/>`).join("")}`,
    msg: (a, b) => `${a}和${b}坐上摩天輪，轉到最高點的時候，整個遊樂園的燈剛好一起亮了。` },
  { key: "aqua", name: "海底水族館", sky: ["#3F6B8A", "#7FB0C6"],
    art: () => `<path d="M10 168 V60 Q150 -10 290 60 V168 Z" fill="#5C93B0" ${L}/><path d="M24 168 V66 Q150 8 276 66 V168" stroke="#A9D3E2" stroke-width="2" fill="none" opacity=".7"/>
      ${[[50, 70, "#F3B26B", 1], [240, 90, "#E98478", -1], [200, 54, "#F6E2A4", 1], [80, 104, "#9CC8E8", -1]].map(([x, y, c, d]) => `<g transform="translate(${x} ${y}) scale(${d} 1)"><ellipse cx="0" cy="0" rx="11" ry="6" fill="${c}" ${L}/><path d="M10 0 L18 -6 V6 Z" fill="${c}" ${L}/><circle cx="-5" cy="-1" r="1.3" fill="#4A3D33"/></g>`).join("")}
      <g transform="translate(150 40)"><path d="M-12 0 Q-12 -14 0 -14 Q12 -14 12 0 Z" fill="#E9C8E8" opacity=".9" ${L}/>${[-8, -3, 2, 7].map((x) => `<path d="M${x} 0 q3 8 0 16" stroke="#D7A9D6" stroke-width="1.6" fill="none"/>`).join("")}</g>
      ${[[120, 80, 3], [128, 66, 2], [270, 120, 3], [262, 104, 2], [30, 130, 2.5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#E4F2F6" stroke-width="1.2"/>`).join("")}
      <path d="M0 160 Q150 150 300 160 V180 H0 Z" fill="#E7D9BE"/><path d="M36 160 q-6 -16 0 -30 q6 14 0 30 M272 160 q-8 -20 2 -36 q4 18 -2 36" fill="#7E9A72"/>`,
    msg: (a, b) => `${a}和${b}在大水族箱前面站了好久，有一隻小魚一直跟著他們游來游去。` },
  { key: "canyon", name: "熱氣球峽谷", sky: ["#F7DCC3", "#FBF1E4"],
    art: () => `<path d="M0 110 L40 92 L70 104 L110 86 L150 100 L200 84 L250 98 L300 88 V180 H0 Z" fill="#D9A06E"/><path d="M0 132 L60 118 L120 130 L190 116 L250 128 L300 120 V180 H0 Z" fill="#C98657"/><path d="M0 150 Q150 140 300 152 V180 H0 Z" fill="#E7C38F"/>
      ${balloon(40, 46, 1.1, "#E98478", "#F6E2A4")}${balloon(150, 30, 0.8, "#9CC8E8", "#FBF7F0")}${balloon(250, 52, 1, "#B5CC9F", "#F6E2A4")}${balloon(206, 22, 0.55, "#F3B26B", "#FBF7F0")}`,
    msg: (a, b) => `${a}和${b}搭著熱氣球慢慢升高，太陽從峽谷另一邊爬上來，臉都被照得暖暖的。` },
  { key: "train", name: "山間小火車", sky: ["#DCEBE6", "#F7F2E9"],
    art: () => `<path d="M0 100 Q60 70 120 96 T240 88 T300 96 V180 H0 Z" fill="#B5CC9F"/><path d="M0 140 H300" stroke="#8A6E58" stroke-width="3"/><path d="M0 146 H300" stroke="#8A6E58" stroke-width="2"/>${Array.from({ length: 16 }, (_, i) => `<rect x="${i * 20 + 2}" y="138" width="4" height="10" fill="#A9845F"/>`).join("")}
      <g transform="translate(240 120) scale(.62)"><rect x="0" y="6" width="34" height="24" rx="4" fill="#D9584C" ${L}/><rect x="34" y="0" width="22" height="30" rx="3" fill="#D9584C" ${L}/><rect x="38" y="5" width="14" height="10" rx="2" fill="#F6E2A4" ${L}/><rect x="6" y="-4" width="8" height="10" fill="#5E5250" ${L}/><rect x="60" y="12" width="30" height="18" rx="3" fill="#93ABC6" ${L}/><rect x="66" y="16" width="8" height="7" fill="#F6E2A4"/><rect x="77" y="16" width="8" height="7" fill="#F6E2A4"/>${[8, 26, 46, 68, 84].map((x) => `<circle cx="${x}" cy="32" r="5" fill="#5E5250" ${L}/>`).join("")}</g>
      <path d="M246 112 q-6 -8 3 -13 q-2 -8 8 -10 q3 -6 11 -3" stroke="#FFFFFF" stroke-width="6" fill="none" stroke-linecap="round" opacity=".9"/>${pine(30, 110, 0.9)}${pine(58, 104, 0.7)}`,
    msg: (a, b) => `${a}和${b}搭上山裡的小火車，每過一個山洞就一起大喊一聲。` },
  { key: "lavender", name: "薰衣草花田", sky: ["#E5E2F2", "#F7F2E9"],
    art: () => `<circle cx="250" cy="40" r="14" fill="#F6D98E"/><path d="M0 104 Q150 92 300 104 V180 H0 Z" fill="#B5CC9F"/>
      ${[0, 1, 2, 3, 4].map((i) => `<path d="M${-40 + i * 40} 180 Q${60 + i * 28} 130 ${110 + i * 22} 104" stroke="${i % 2 ? "#9B86C4" : "#B29ED6"}" stroke-width="${14 - i}" fill="none" stroke-linecap="round"/>`).join("")}
      ${[0, 1, 2, 3].map((i) => `<path d="M${200 + i * 30} 180 Q${210 + i * 14} 130 ${196 + i * 6} 104" stroke="${i % 2 ? "#9B86C4" : "#B29ED6"}" stroke-width="${12 - i * 2}" fill="none" stroke-linecap="round"/>`).join("")}
      <g transform="translate(40 60)"><rect x="-6" y="0" width="12" height="40" fill="#FBF7F0" ${L}/><path d="M-8 0 L0 -8 L8 0 Z" fill="#C87A68" ${L}/>${[0, 90, 180, 270].map((r) => `<path d="M0 -2 L-4 -26 L4 -26 Z" fill="#EFE6D8" ${L} transform="rotate(${r + 20} 0 -2)"/>`).join("")}</g>`,
    msg: (a, b) => `${a}和${b}在紫色的花田裡迷了路，衣服上都是薰衣草的香味。` },
  { key: "clouds", name: "雲海山頂", sky: ["#F2D6C9", "#FBF0E3"],
    art: () => `<circle cx="150" cy="82" r="22" fill="#F6C98A" opacity=".9"/><path d="M0 88 Q40 70 80 86 Q120 66 160 84 Q200 64 240 82 Q270 70 300 80 V120 H0 Z" fill="#FBF7F2"/><path d="M0 104 Q60 88 120 104 Q180 88 240 102 Q270 94 300 100 V130 H0 Z" fill="#F1E9E0"/>
      <path d="M0 132 L40 112 L90 128 L150 106 L210 126 L260 110 L300 124 V180 H0 Z" fill="#8A9E7A"/><path d="M0 154 Q150 140 300 156 V180 H0 Z" fill="#7E9A63"/>
      <path d="M262 110 V84 M262 84 l14 5 l-14 5" stroke="#7A6656" stroke-width="1.6" fill="#E98478"/>`,
    msg: (a, b) => `${a}和${b}半夜起床爬上山頂，等到太陽從一片雲海裡冒出頭來。` },
];
// 聖誕季限定（每年 12 月）：不在一般目的地名單裡，只有聖誕季出門才可能抵達
const XMAS_DEST = { key: "xmastown", name: "聖誕小鎮", season: "xmas", sky: ["#B9C6DE", "#EEF1F7"],
  art: () => `${stars([[30, 20], [70, 34], [250, 18], [280, 40], [140, 14]])}
    <path d="M0 112 Q150 100 300 114 V180 H0 Z" fill="#F7F9FC"/><path d="M0 150 Q150 140 300 152 V180 H0 Z" fill="#E9EEF5"/>
    ${house(22, 86, 34, 26, "#E7C9A8", "#B9584C")}${house(244, 84, 36, 28, "#D9B89A", "#6F8F78")}
    <path d="M19 86 L39 68 L59 86" stroke="#FFFFFF" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M241 84 L262 64 L283 84" stroke="#FFFFFF" stroke-width="4" fill="none" stroke-linecap="round"/>
    <rect x="31" y="96" width="8" height="8" fill="#F6D98A"/><rect x="254" y="94" width="8" height="8" fill="#F6D98A"/>
    <rect x="146" y="104" width="8" height="10" fill="#A97E5C" ${L}/>
    <path d="M150 34 L176 106 H124 Z" fill="#5E9470" ${L}/><path d="M150 28 L170 80 H130 Z" fill="#6AA27B" ${L}/>
    <path d="M150 22 l2.4 5 l5.4 .7 l-4 3.8 l1 5.4 l-4.8 -2.6 l-4.8 2.6 l1 -5.4 l-4 -3.8 l5.4 -.7 z" fill="#F3D36B" ${L}/>
    ${[[140, 60, "#E98478"], [158, 66, "#F3D36B"], [146, 82, "#9CC8E8"], [160, 92, "#E98478"], [136, 96, "#F3D36B"], [152, 48, "#9CC8E8"]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="3" fill="${c}"/>`).join("")}
    <path d="M60 70 Q100 82 120 76 M180 76 Q210 84 240 70" stroke="#7A6656" stroke-width="1" fill="none"/>${[[72, 75], [88, 78], [104, 78], [196, 79], [212, 79], [228, 75]].map(([x, y], k) => `<circle cx="${x}" cy="${y}" r="2.4" fill="${["#F3D36B", "#E98478", "#9CC8E8"][k % 3]}"/>`).join("")}
    ${[[20, 40], [60, 56], [100, 30], [200, 44], [230, 60], [270, 28], [120, 64], [180, 22], [290, 70], [10, 70]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8" fill="#FFFFFF" opacity=".9"/>`).join("")}`,
  msg: (a, b) => `${a}和${b}走進了下著雪的聖誕小鎮，大樹上的燈一盞一盞亮起來，空氣裡都是熱可可的味道。` };
export const isXmasSeason = (iso) => { const md = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Taipei" }).format(iso ? new Date(iso) : new Date()).slice(5); return md >= "12-01" && md <= "12-28"; };
// 2.20 季節限定：只有在這段時間出門，才有機會抵達（每年都會回來）
const tpMd = (iso) => new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Taipei" }).format(iso ? new Date(iso) : new Date());
const addD = (d, k) => { const x = new Date(d + "T00:00:00Z"); x.setUTCDate(x.getUTCDate() + k); return x.toISOString().slice(0, 10); };
// 農曆新年（初一）與中秋節的國曆日期
const LUNAR_NY = ["2027-02-06", "2028-01-26", "2029-02-13", "2030-02-03", "2031-01-23", "2032-02-11", "2033-01-31", "2034-02-19", "2035-02-08", "2036-01-28"];
const MID_AUTUMN = ["2027-09-15", "2028-10-03", "2029-09-22", "2030-09-12", "2031-10-01", "2032-09-19", "2033-09-08", "2034-09-27", "2035-09-16", "2036-10-04"];
const SEASON_WINDOW = {
  cny: (d) => LUNAR_NY.some((ny) => d >= addD(ny, -4) && d <= addD(ny, 14)),   // 除夕前 3 天到元宵
  fireworks: (d) => d.slice(5) >= "07-01" && d.slice(5) <= "08-31",
  midautumn: (d) => MID_AUTUMN.some((m) => d >= addD(m, -3) && d <= addD(m, 3)),
  halloween: (d) => d.slice(5) >= "10-15" && d.slice(5) <= "10-31",
};
const SEASONAL_DESTS = [
  { key: "cny", name: "新春廟會", when: "春節前後（除夕前 3 天到元宵）", sky: ["#F6D8C8", "#FBF1E4"],
    art: () => `<path d="M0 130 H300 V180 H0 Z" fill="#E7D2B4"/><path d="M190 64 Q245 40 300 64 L292 70 H198 Z" fill="#C24A3E" ${L}/><path d="M184 66 q4 -8 12 -6 M304 66 q-4 -8 -12 -6" stroke="#E8B84E" stroke-width="3" fill="none" stroke-linecap="round"/><rect x="206" y="70" width="80" height="60" fill="#D9584C" ${L}/><rect x="232" y="94" width="28" height="36" fill="#7A3A30" ${L}/><rect x="236" y="76" width="20" height="12" fill="#E8B84E" ${L}/>
      ${lanternR(20, 40)}${lanternR(48, 52, 0.8)}${lanternR(160, 36, 0.9)}<path d="M0 26 Q90 50 180 26" stroke="#7A6656" stroke-width="1" fill="none"/>
      <g transform="translate(28 100)">${[0, 1, 2, 3].map((i) => `<rect x="${i % 2 ? 2 : -4}" y="${i * 7}" width="6" height="6" rx="1" fill="#D9584C" ${L}/>`).join("")}<path d="M1 0 v-8" stroke="#7A6656" stroke-width="1"/></g>`,
    msg: (a, b) => `${a}和${b}去廟會逛了一整圈，抽到的籤說：今年也會一直在一起。` },
  { key: "fireworks", name: "夏日煙火祭", when: "7/1–8/31", sky: ["#2E3654", "#5A4E74"], night: true,
    art: () => `${burst(60, 44, 22, "#F3D36B")}${burst(150, 26, 16, "#E98478")}${burst(244, 48, 24, "#9CC8E8")}${burst(200, 20, 10, "#B5CC9F")}
      <path d="M0 128 Q150 116 300 128 V180 H0 Z" fill="#3E4A5C"/><path d="M0 142 Q150 132 300 144" stroke="#6F86A8" stroke-width="2" fill="none" opacity=".6"/>
      ${[[18, "#E98478"], [262, "#F3D36B"]].map(([x, c]) => `<path d="M${x} 112 h30 l-4 -10 h-22 z" fill="${c}" ${L}/><rect x="${x + 3}" y="112" width="24" height="18" fill="#FBF7F0" ${L}/>`).join("")}`,
    msg: (a, b) => `${a}和${b}穿著浴衣看煙火，最大的那一發炸開的時候，兩個人同時「哇」了出來。` },
  { key: "midautumn", name: "中秋賞月", when: "中秋節前後一週", sky: ["#2F3B5E", "#5B5F86"], night: true,
    art: () => `<circle cx="226" cy="48" r="28" fill="#F6E7B8"/><circle cx="216" cy="40" r="4" fill="#EAD9A4"/><circle cx="234" cy="56" r="6" fill="#EAD9A4"/>${stars([[30, 24], [80, 40], [130, 18], [170, 50], [280, 90]])}
      <path d="M0 126 Q150 114 300 128 V180 H0 Z" fill="#5E7356"/>
      <g transform="translate(250 136)"><rect x="-18" y="-6" width="36" height="10" rx="2" fill="#5E5250" ${L}/><path d="M-14 -6 h28" stroke="#E98478" stroke-width="2"/><path d="M-12 4 l-4 12 M12 4 l4 12" stroke="#7A6656" stroke-width="2"/><path d="M-6 -12 q-3 -6 0 -10 M4 -12 q-3 -6 0 -10" stroke="#D8CEC2" stroke-width="1.6" fill="none"/></g>
      <g transform="translate(34 146)"><circle cx="0" cy="0" r="10" fill="#C9D98A" ${L}/><path d="M0 -10 q2 -4 6 -4" stroke="#6E8A5A" stroke-width="2" fill="none"/><circle cx="16" cy="4" r="6" fill="#F3D9A8" ${L}/></g>`,
    msg: (a, b) => `${a}和${b}一邊烤肉一邊賞月，月亮圓到好像伸手就摸得到。` },
  { key: "halloween", name: "萬聖南瓜田", when: "10/15–10/31", sky: ["#E9B98F", "#F6E2C8"],
    art: () => `<path d="M0 118 Q150 104 300 120 V180 H0 Z" fill="#A8946A"/><path d="M262 120 V60 M262 80 l-16 -14 M262 72 l14 -16 M262 92 l12 -8" stroke="#6B5646" stroke-width="4" fill="none" stroke-linecap="round"/>
      ${[[50, 72], [70, 60], [220, 40]].map(([x, y]) => `<path d="M${x} ${y} q-6 -6 -12 -2 q4 2 4 6 q4 -2 8 0 q4 -2 8 0 q0 -4 4 -6 q-6 -4 -12 2 z" fill="#5E5250"/>`).join("")}
      ${pumpkin(30, 150, 1.1)}${pumpkin(60, 162, 0.8)}${pumpkin(250, 152, 1.2)}${pumpkin(282, 164, 0.7)}${pumpkin(150, 168, 0.6)}
      <circle cx="150" cy="40" r="16" fill="#FBF2DC" opacity=".9"/>`,
    msg: (a, b) => `${a}和${b}在南瓜田裡挑了一顆最圓的南瓜，一起刻了一個笑臉。` },
];
export const seasonalDestAt = (iso) => { const d = tpMd(iso); return SEASONAL_DESTS.find((s) => SEASON_WINDOW[s.key](d)) || null; };
export const DEST = Object.fromEntries([...DESTS, XMAS_DEST, ...SEASONAL_DESTS].map((d) => [d.key, d]));

// 一張明信片：插畫＋兩位島民＋文案
// ---------- 旅途小挑戰：兩人各自選，選擇決定目的地 ----------
const ALL = () => DESTS.map((d) => d.key);
export const CHALLENGES = [
  { q: "島民走到路口，要往哪邊？", opts: [{ icon: "🌲", label: "走進森林小徑", dests: ["forest", "lake", "maple", "train"] }, { icon: "🏜️", label: "往沙漠方向", dests: ["desert", "stars", "canyon"] }] },
  { q: "這趟想去山上還是海邊？", opts: [{ icon: "⛰️", label: "山上", dests: ["snow", "tea", "sakura", "clouds", "train"] }, { icon: "🌊", label: "海邊", dests: ["sea", "lighthouse", "aqua"] }] },
  { q: "想去熱鬧的地方，還是安靜一點？", opts: [{ icon: "🏮", label: "熱鬧的小鎮", dests: ["lantern", "sea", "lighthouse", "fair", "aqua"] }, { icon: "🌻", label: "安靜的鄉間", dests: ["sunflower", "tea", "lake", "lavender", "clouds"] }] },
  { q: "什麼時候出發？", opts: [{ icon: "☀️", label: "一早就出發", dests: ["sunflower", "sakura", "sea", "tea", "forest", "clouds", "canyon", "train"] }, { icon: "🌙", label: "等晚上再走", dests: ["stars", "lantern", "fair"] }] },
  { q: "想去涼一點，還是暖一點的地方？", opts: [{ icon: "❄️", label: "涼涼的", dests: ["snow", "maple", "lake", "clouds", "aqua"] }, { icon: "🌞", label: "暖暖的", dests: ["sunflower", "sea", "desert", "canyon", "lavender"] }] },
  { q: "路上帶什麼點心？", opts: [{ icon: "🍙", label: "飯糰" }, { icon: "🍡", label: "三色糰子" }] },
  { q: "遇到岔路了…", opts: [{ icon: "🦋", label: "跟著蝴蝶走" }, { icon: "💧", label: "跟著小溪走" }] },
  { q: "今晚住哪裡？", opts: [{ icon: "⛺", label: "星空帳篷" }, { icon: "🏠", label: "溫暖小木屋" }] },
  { q: "突然下雨了！", opts: [{ icon: "☔", label: "躲雨等雨停" }, { icon: "🌧️", label: "穿雨衣繼續走" }] },
  { q: "紀念品要帶什麼？", opts: [{ icon: "🎁", label: "送給彼此的小禮物" }, { icon: "🏝️", label: "放在小島上的擺飾" }] },
];
const DIRECTION = [0, 1, 2, 3, 4], FLAVOR = [5, 6, 7, 8, 9];
const pickOne = (a) => a[Math.floor(Math.random() * a.length)];
// 一趟旅行 1～2 題：一題決定方向，一半機率再加一題默契題
export const pickChallenges = () => (Math.random() < 0.5 ? [pickOne(DIRECTION)] : [pickOne(DIRECTION), pickOne(FLAVOR)]);
const hash = (s) => [...String(s)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

// 依兩人的選擇算出目的地、默契與回饋（每題一樣 +2，全部一樣再 +1，最多 5）
export function resolveTrip(trip, answers) {
  const ids = trip.challenges || [];
  let pool = null, same = 0;
  const recap = ids.map((cid, pos) => {
    const c = CHALLENGES[cid]; if (!c) return null;
    const m = answers.find((a) => a.idx === pos && a.mine), t = answers.find((a) => a.idx === pos && !a.mine);
    const both = m && t, match = both && m.choice === t.choice;
    if (match) same++;
    if (c.opts[0].dests) {
      const picked = both ? (match ? c.opts[m.choice].dests : [...c.opts[0].dests, ...c.opts[1].dests]) : m ? c.opts[m.choice].dests : t ? c.opts[t.choice].dests : null;
      if (picked) pool = pool ? pool.filter((d) => picked.includes(d)) : picked;
    }
    return { q: c.q, mine: m && c.opts[m.choice], theirs: t && c.opts[t.choice], match };
  }).filter(Boolean);
  if (!pool || !pool.length) pool = ALL();
  let dest = pool[hash(trip.id) % pool.length];
  // 聖誕季出門：有機會抵達聖誕小鎮，帶了拐杖糖一定會到
  if (isXmasSeason(trip.started_at) && ((trip.bag || []).includes("candycane") || hash(trip.id + "xmas") % 100 < 35)) dest = "xmastown";
  // 其他季節限定：在期間內出門，35% 機率抵達
  else { const s = seasonalDestAt(trip.started_at); if (s && hash(trip.id + s.key) % 100 < 35) dest = s.key; }
  const bonus = Math.min(5, same * 2 + (ids.length && same === ids.length ? 1 : 0));
  return { dest, bonus, recap, same, total: ids.length };
}

let pcSeq = 0;
export function postcardHTML(destKey, islanders, dateText, esc, companion = null, seed = "") {
  const d = DEST[destKey] || DESTS[0], id = `pc${++pcSeq}`;
  const [a, b] = islanders;
  const pals = islanders.map((i, k) => `<svg x="${k ? 160 : 66}" y="${d.night ? 92 : 86}" width="78" height="78" viewBox="0 0 200 200">${avatarInner(i.species, i.variant, i.outfit, null, false)}</svg>`).join("");
  return `<div class="postcard">
    <svg class="pc-art" viewBox="0 0 300 180" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${d.sky[0]}"/><stop offset="1" stop-color="${d.sky[1]}"/></linearGradient></defs>
      <rect width="300" height="180" fill="url(#${id})"/>${d.art()}${pals}${companion ? companionInPostcard(companion, seed || destKey) : ""}</svg>
    <div class="pc-body"><div class="pc-stamp">${esc(d.name)}</div><p>${esc(d.msg(a?.name || "島民", b?.name || "另一位島民"))}</p>${companion && COMPANION[companion] ? `<p class="pc-pal">🐾 路上遇見了${esc(COMPANION[companion].name)}，一起拍了照！</p>` : ""}<time>${esc(dateText)}</time></div>
  </div>`;
}
