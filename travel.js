// 島民旅行：目的地、明信片插畫與文案（全部向量，柔和手繪風）
import { avatarInner } from "./art.js";
import { COMPANION, companionInPostcard } from "./companions.js";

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
export const DEST = Object.fromEntries([...DESTS, XMAS_DEST].map((d) => [d.key, d]));

// 一張明信片：插畫＋兩位島民＋文案
// ---------- 旅途小挑戰：兩人各自選，選擇決定目的地 ----------
const ALL = () => DESTS.map((d) => d.key);
export const CHALLENGES = [
  { q: "島民走到路口，要往哪邊？", opts: [{ icon: "🌲", label: "走進森林小徑", dests: ["forest", "lake", "maple"] }, { icon: "🏜️", label: "往沙漠方向", dests: ["desert", "stars"] }] },
  { q: "這趟想去山上還是海邊？", opts: [{ icon: "⛰️", label: "山上", dests: ["snow", "tea", "sakura"] }, { icon: "🌊", label: "海邊", dests: ["sea", "lighthouse"] }] },
  { q: "想去熱鬧的地方，還是安靜一點？", opts: [{ icon: "🏮", label: "熱鬧的小鎮", dests: ["lantern", "sea", "lighthouse"] }, { icon: "🌻", label: "安靜的鄉間", dests: ["sunflower", "tea", "lake"] }] },
  { q: "什麼時候出發？", opts: [{ icon: "☀️", label: "一早就出發", dests: ["sunflower", "sakura", "sea", "tea", "forest"] }, { icon: "🌙", label: "等晚上再走", dests: ["stars", "lantern"] }] },
  { q: "想去涼一點，還是暖一點的地方？", opts: [{ icon: "❄️", label: "涼涼的", dests: ["snow", "maple", "lake"] }, { icon: "🌞", label: "暖暖的", dests: ["sunflower", "sea", "desert"] }] },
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
