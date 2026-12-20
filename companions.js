// 旅途夥伴：依行李遇到不同的小動物，會隨機出現在明信片裡（全部原創向量，100×100 畫布，腳踩在 y≈92）
const INK = "#7A6656";
const o = (w = 2.2) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const eye = (x, y, r = 2.8) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.18}" fill="#4A433E"/><circle cx="${x + 0.9}" cy="${y - 1.1}" r="${r * 0.36}" fill="#fff"/>`;
const eyes = (x1, x2, y, r) => eye(x1, y, r) + eye(x2, y, r);
const blush = (x1, x2, y, c = "#EBB2A6") => `<ellipse cx="${x1}" cy="${y}" rx="5" ry="2.8" fill="${c}" opacity=".6"/><ellipse cx="${x2}" cy="${y}" rx="5" ry="2.8" fill="${c}" opacity=".6"/>`;
const smile = (x, y) => `<path d="M${x - 3} ${y} q1.5 2 3 0 q1.5 2 3 0" stroke="${INK}" stroke-width="1.4" fill="none" stroke-linecap="round"/>`;
const shadow = (w = 26) => `<ellipse cx="50" cy="93" rx="${w}" ry="3.6" fill="#000" opacity=".12"/>`;
const feet = (c, x1 = 40, x2 = 60, y = 89) => `<ellipse cx="${x1}" cy="${y}" rx="7" ry="4.6" fill="${c}" ${o()}/><ellipse cx="${x2}" cy="${y}" rx="7" ry="4.6" fill="${c}" ${o()}/>`;
function spikes(cx, cy, r1, r2, from, to, n) {
  const pts = [];
  for (let i = 0; i <= n * 2; i++) {
    const a = ((from + ((to - from) * i) / (n * 2)) * Math.PI) / 180, r = i % 2 ? r1 : r2;
    pts.push(`${(cx + Math.cos(a) * r).toFixed(1)} ${(cy + Math.sin(a) * r).toFixed(1)}`);
  }
  return `M${pts.join(" L")} Z`;
}

const ART = {
  hedgehog: () => `${shadow()}
    <path d="${spikes(50, 60, 38, 27, 160, 380, 9)}" fill="#9C7356" ${o()}/>
    <ellipse cx="50" cy="66" rx="25" ry="23" fill="#F5E3CC" ${o()}/>
    <path d="M30 52 q20 -14 40 0" fill="#9C7356" stroke="none"/>
    ${feet("#E9CDAE", 40, 60, 88)}
    ${eyes(41, 59, 64)}${blush(34, 66, 71)}
    <ellipse cx="50" cy="70" rx="3.2" ry="2.4" fill="#4A433E"/>${smile(50, 74)}`,
  squirrel: () => `${shadow()}
    <path d="M62 86 C92 88 98 54 82 36 C72 26 58 32 64 44 C72 56 80 62 66 74 Z" fill="#E7B07A" ${o()}/>
    <path d="M70 46 C78 52 82 62 74 72" stroke="#F3D3AE" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M30 40 L28 22 L40 32 Z M64 32 L70 18 L72 36 Z" fill="#D9925A" ${o()}/>
    <ellipse cx="48" cy="66" rx="20" ry="22" fill="#D9925A" ${o()}/>
    <ellipse cx="48" cy="72" rx="12" ry="13" fill="#F6E2C6"/>
    <circle cx="48" cy="46" r="20" fill="#D9925A" ${o()}/>
    <ellipse cx="48" cy="52" rx="11" ry="8" fill="#F6E2C6"/>
    ${feet("#D9925A", 40, 56, 89)}
    <ellipse cx="48" cy="76" rx="6" ry="5" fill="#A9784E" ${o(1.6)}/><path d="M42 74 q6 -6 12 0" fill="#7E5A3C"/>
    ${eyes(40, 56, 45)}${blush(34, 62, 52)}<ellipse cx="48" cy="50" rx="2.2" ry="1.7" fill="#4A433E"/>${smile(48, 53)}`,
  penguin: () => `${shadow(22)}
    <path d="M28 70 q-8 4 -6 12 q6 -2 10 -6 Z M72 70 q8 4 6 12 q-6 -2 -10 -6 Z" fill="#5D6B85" ${o()}/>
    <path d="M50 18 C72 18 78 46 76 66 C74 86 64 90 50 90 C36 90 26 86 24 66 C22 46 28 18 50 18 Z" fill="#5D6B85" ${o()}/>
    <path d="M50 34 C38 26 30 36 33 48 C36 62 38 76 50 86 C62 76 64 62 67 48 C70 36 62 26 50 34 Z" fill="#FBF7F0"/>
    ${feet("#F0B35E", 42, 58, 90)}
    ${eyes(42, 58, 46)}${blush(36, 64, 54)}
    <path d="M46 51 L54 51 L50 57 Z" fill="#F0B35E" ${o(1.4)}/>`,
  owl: () => `${shadow(24)}
    <path d="M28 30 L32 16 L42 26 Z M72 30 L68 16 L58 26 Z" fill="#A9845F" ${o()}/>
    <path d="M50 20 C74 20 80 44 78 64 C76 84 66 90 50 90 C34 90 24 84 22 64 C20 44 26 20 50 20 Z" fill="#A9845F" ${o()}/>
    <path d="M26 56 q8 16 4 28 M74 56 q-8 16 -4 28" stroke="${INK}" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    <ellipse cx="50" cy="72" rx="15" ry="14" fill="#E9D3AE"/>
    <path d="M44 68 l3 3 l3 -3 M50 74 l3 3 l3 -3 M42 77 l3 3 l3 -3" stroke="#B9946E" stroke-width="1.4" fill="none" stroke-linecap="round"/>
    <circle cx="39" cy="44" r="11" fill="#F5E8D2" ${o(1.8)}/><circle cx="61" cy="44" r="11" fill="#F5E8D2" ${o(1.8)}/>
    ${eyes(39, 61, 44, 3.6)}<path d="M47 52 L53 52 L50 58 Z" fill="#E7A55A" ${o(1.3)}/>
    ${feet("#E7A55A", 42, 58, 91)}`,
  fawn: () => `${shadow(22)}
    <path d="M26 40 C12 36 10 28 18 26 C26 26 32 32 34 38 Z M74 40 C88 36 90 28 82 26 C74 26 68 32 66 38 Z" fill="#D6A774" ${o()}/>
    <path d="M20 30 C24 30 28 33 30 36" stroke="#F2C9B4" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M80 30 C76 30 72 33 70 36" stroke="#F2C9B4" stroke-width="3" fill="none" stroke-linecap="round"/>
    <ellipse cx="50" cy="74" rx="18" ry="16" fill="#D6A774" ${o()}/>
    <circle cx="44" cy="70" r="2" fill="#FBF3E6"/><circle cx="56" cy="74" r="2" fill="#FBF3E6"/><circle cx="50" cy="80" r="1.6" fill="#FBF3E6"/>
    <path d="M42 86 v5 M58 86 v5" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M42 86 v5 M58 86 v5" stroke="#C4915E" stroke-width="2.6" stroke-linecap="round"/>
    <ellipse cx="50" cy="44" rx="19" ry="18" fill="#D6A774" ${o()}/>
    <ellipse cx="50" cy="53" rx="10" ry="7" fill="#F6E6D0"/>
    ${eyes(42, 58, 42)}${blush(35, 65, 50)}<ellipse cx="50" cy="50" rx="2.8" ry="2" fill="#4A433E"/>${smile(50, 54)}`,
  otter: () => `${shadow(22)}
    <path d="M66 82 C86 84 90 72 84 66" stroke="${INK}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M66 82 C86 84 90 72 84 66" stroke="#9B7458" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M50 26 C68 26 74 46 72 64 C70 84 62 90 50 90 C38 90 30 84 28 64 C26 46 32 26 50 26 Z" fill="#9B7458" ${o()}/>
    <circle cx="33" cy="32" r="5" fill="#9B7458" ${o()}/><circle cx="67" cy="32" r="5" fill="#9B7458" ${o()}/>
    <ellipse cx="50" cy="70" rx="13" ry="15" fill="#D9BC9C"/>
    <ellipse cx="50" cy="46" rx="13" ry="9" fill="#E6CFB3"/>
    <path d="M44 72 q6 -8 12 0 q-6 6 -12 0 z" fill="#F1D2D4" ${o(1.4)}/><path d="M50 66 v10" stroke="${INK}" stroke-width="1"/>
    <path d="M40 70 q-4 4 -2 8 M60 70 q4 4 2 8" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/>
    ${feet("#86644B", 42, 58, 90)}
    ${eyes(41, 59, 40)}<ellipse cx="50" cy="44" rx="3.4" ry="2.4" fill="#4A433E"/>${smile(50, 48)}
    <path d="M36 46 h-8 M37 50 h-8 M64 46 h8 M63 50 h8" stroke="${INK}" stroke-width="0.9" opacity=".6"/>`,
  fox: () => `${shadow(26)}
    <path d="M62 84 C88 90 96 64 84 52 C78 70 70 74 60 74 Z" fill="#E09A5A" ${o()}/><path d="M88 64 C90 58 88 54 84 52 C82 60 80 64 78 66 Z" fill="#FBF7F0"/>
    <path d="M30 34 L26 12 L44 26 Z M70 34 L74 12 L56 26 Z" fill="#E09A5A" ${o()}/><path d="M29 22 L27 13 L34 19 Z M71 22 L73 13 L66 19 Z" fill="#6B5446"/>
    <ellipse cx="50" cy="72" rx="18" ry="18" fill="#E09A5A" ${o()}/><ellipse cx="50" cy="76" rx="10" ry="11" fill="#FBF3E6"/>
    <path d="M50 22 C68 22 74 34 74 42 C74 54 62 60 50 60 C38 60 26 54 26 42 C26 34 32 22 50 22 Z" fill="#E09A5A" ${o()}/>
    <path d="M28 46 C36 48 44 52 50 60 C56 52 64 48 72 46 C72 54 62 60 50 60 C38 60 28 54 28 46 Z" fill="#FBF3E6"/>
    ${feet("#C9854A", 42, 58, 90)}
    ${eyes(41, 59, 40)}${blush(34, 66, 49)}<ellipse cx="50" cy="51" rx="2.6" ry="2" fill="#4A433E"/>${smile(50, 54)}`,
  duckling: () => `${shadow(22)}
    <path d="M24 62 q-6 6 -2 14 q8 -2 10 -10 Z M76 62 q6 6 2 14 q-8 -2 -10 -10 Z" fill="#F0C855" ${o()}/>
    <ellipse cx="50" cy="66" rx="26" ry="24" fill="#F6D86E" ${o()}/>
    <path d="M48 42 q-4 -10 2 -12 q0 6 4 4 q-2 6 -6 8 z" fill="#F6D86E" ${o(1.6)}/>
    ${feet("#EFA54E", 41, 59, 90)}
    ${eyes(41, 59, 58)}${blush(34, 66, 66)}
    <path d="M42 64 q8 -5 16 0 q-8 7 -16 0 z" fill="#EFA54E" ${o(1.5)}/>`,
  seal: () => `${shadow(30)}
    <path d="M18 82 C10 86 8 92 16 92 C22 92 26 88 28 84 Z M82 82 C90 86 92 92 84 92 C78 92 74 88 72 84 Z" fill="#C4CED8" ${o()}/>
    <path d="M50 30 C74 30 84 52 82 70 C80 88 66 92 50 92 C34 92 20 88 18 70 C16 52 26 30 50 30 Z" fill="#DDE3E8" ${o()}/>
    <circle cx="34" cy="62" r="1.4" fill="#B8C3CE"/><circle cx="68" cy="70" r="1.6" fill="#B8C3CE"/><circle cx="62" cy="80" r="1.2" fill="#B8C3CE"/>
    <path d="M30 76 q-4 6 0 10 M70 76 q4 6 0 10" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/>
    ${eyes(40, 60, 54, 3.6)}${blush(32, 68, 62)}
    <ellipse cx="50" cy="61" rx="7" ry="4.6" fill="#F3F5F7"/><ellipse cx="50" cy="59" rx="2.6" ry="1.8" fill="#4A433E"/>${smile(50, 63)}
    <circle cx="44" cy="62" r=".8" fill="${INK}"/><circle cx="56" cy="62" r=".8" fill="${INK}"/>`,
};

// 出發準備：一個人準備便當、一個人準備行李
export const BAG = {
  food: [
    { id: "onigiri", emoji: "🍙", name: "飯糰" },
    { id: "cookie", emoji: "🍪", name: "手工餅乾" },
    { id: "strawberry", emoji: "🍓", name: "草莓" },
    { id: "fish", emoji: "🐟", name: "小魚乾" },
    { id: "honey", emoji: "🍯", name: "蜂蜜罐" },
    { id: "carrot", emoji: "🥕", name: "胡蘿蔔" },
    { id: "candycane", emoji: "🍬", name: "拐杖糖", season: "xmas" },
  ],
  gear: [
    { id: "scope", emoji: "🔭", name: "望遠鏡" },
    { id: "rod", emoji: "🎣", name: "釣竿" },
    { id: "kite", emoji: "🪁", name: "風箏" },
    { id: "lantern", emoji: "🏮", name: "小燈籠" },
    { id: "radio", emoji: "📻", name: "收音機" },
    { id: "scarf", emoji: "🧣", name: "圍巾" },
  ],
};
export const BAG_ITEM = Object.fromEntries([...BAG.food, ...BAG.gear].map((x) => [x.id, x]));

export const COMPANIONS = [
  { id: "hedgehog", name: "小刺蝟 栗栗", likes: ["strawberry", "scarf"], places: ["forest", "maple", "sakura"], hint: "好像喜歡紅紅甜甜的水果，怕冷" },
  { id: "squirrel", name: "松鼠 噗噗", likes: ["cookie", "kite"], places: ["forest", "maple", "tea"], hint: "聞到烤餅乾的香味就會跑過來" },
  { id: "penguin", name: "企鵝 啾啾", likes: ["fish", "scarf"], places: ["snow", "lighthouse", "sea"], hint: "住在很冷的地方，最愛吃魚" },
  { id: "owl", name: "貓頭鷹 呼呼", likes: ["lantern", "scope"], places: ["stars", "forest", "lantern"], hint: "晚上才出來，喜歡亮亮的東西和看星星" },
  { id: "fawn", name: "小鹿 點點", likes: ["carrot", "kite"], places: ["sakura", "lake", "sunflower"], hint: "喜歡在草地上追著會飛的東西跑" },
  { id: "otter", name: "水獺 嚕嚕", likes: ["rod", "fish"], places: ["lake", "sea", "tea"], hint: "常在水邊，對釣魚很有興趣" },
  { id: "fox", name: "狐狸 阿橘", likes: ["onigiri", "radio"], places: ["lantern", "maple", "desert"], hint: "喜歡熱鬧的音樂，也喜歡米飯做的點心" },
  { id: "duckling", name: "小鴨 呱呱", likes: ["cookie", "radio"], places: ["lake", "tea", "sunflower"], hint: "會跟著音樂搖來搖去，也愛吃碎餅乾" },
  { id: "seal", name: "海豹 圓圓", likes: ["fish", "honey"], places: ["sea", "lighthouse", "snow"], hint: "圓滾滾的，喜歡魚，也偷偷喜歡甜的" },
  { id: "reindeer", name: "麋鹿寶寶 叮叮", season: "xmas", likes: ["candycane", "carrot"], places: ["xmastown", "snow"], hint: "🎄 聖誕限定：喜歡拐杖糖，只在聖誕季（12/1～12/28）出現" },
  { id: "snowman", name: "小雪人 白白", season: "xmas", likes: ["scarf", "candycane"], places: ["xmastown", "snow", "stars"], hint: "🎄 聖誕限定：怕熱，喜歡圍巾，只在聖誕季（12/1～12/28）出現" },
  { id: "bee", name: "熊蜂 嗡嗡", likes: ["honey", "strawberry"], places: ["sunflower", "sakura", "tea"], hint: "在花田附近嗡嗡飛，愛甜甜的東西" },
];
ART.bee = () => `${shadow(18)}
  <ellipse cx="34" cy="40" rx="12" ry="9" fill="#EAF4FA" opacity=".9" ${o(1.6)} transform="rotate(-25 34 40)"/><ellipse cx="66" cy="40" rx="12" ry="9" fill="#EAF4FA" opacity=".9" ${o(1.6)} transform="rotate(25 66 40)"/>
  <ellipse cx="50" cy="64" rx="24" ry="22" fill="#F4CF5A" ${o()}/>
  <path d="M28 60 q22 8 44 0 M27 70 q23 8 46 0" stroke="#5E5148" stroke-width="5" fill="none"/>
  <path d="M42 44 q-4 -10 -8 -12 M58 44 q4 -10 8 -12" stroke="${INK}" stroke-width="1.8" fill="none" stroke-linecap="round"/><circle cx="34" cy="32" r="2.4" fill="${INK}"/><circle cx="66" cy="32" r="2.4" fill="${INK}"/>
  ${eyes(42, 58, 54)}${blush(35, 65, 60)}${smile(50, 60)}
  <path d="M50 86 l0 6" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`;
ART.reindeer = () => `${shadow(22)}
  <path d="M34 30 C30 18 22 16 18 10 M30 22 L22 22 M66 30 C70 18 78 16 82 10 M70 22 L78 22" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/>
  <path d="M34 30 C30 18 22 16 18 10 M30 22 L22 22 M66 30 C70 18 78 16 82 10 M70 22 L78 22" stroke="#C9A27E" stroke-width="2.8" fill="none" stroke-linecap="round"/>
  <path d="M26 42 C14 38 12 32 18 30 C24 30 30 34 32 40 Z M74 42 C86 38 88 32 82 30 C76 30 70 34 68 40 Z" fill="#B98762" ${o()}/>
  <ellipse cx="50" cy="74" rx="18" ry="16" fill="#B98762" ${o()}/><ellipse cx="50" cy="78" rx="10" ry="10" fill="#EAD7BF"/>
  <path d="M38 70 q12 8 24 0 l2 4 q-14 9 -28 0 z" fill="#D2584C"/><circle cx="50" cy="80" r="3" fill="#F3D36B" ${o(1.2)}/>
  <path d="M42 86 v5 M58 86 v5" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M42 86 v5 M58 86 v5" stroke="#9C7356" stroke-width="2.6" stroke-linecap="round"/>
  <ellipse cx="50" cy="46" rx="19" ry="18" fill="#B98762" ${o()}/><ellipse cx="50" cy="54" rx="10" ry="7" fill="#EAD7BF"/>
  ${eyes(42, 58, 43)}${blush(35, 65, 51)}<circle cx="50" cy="51" r="4" fill="#D9534A" ${o(1.2)}/><circle cx="48.6" cy="49.6" r="1.1" fill="#fff"/>${smile(50, 56)}`;
ART.snowman = () => `${shadow(24)}
  <circle cx="50" cy="72" r="21" fill="#FFFFFF" ${o()}/><circle cx="50" cy="40" r="16" fill="#FFFFFF" ${o()}/>
  <path d="M36 22 h28 l-3 -12 h-22 z" fill="#5D6B85" ${o()}/><path d="M33 22 h34" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M33 22 h34" stroke="#5D6B85" stroke-width="2" stroke-linecap="round"/>
  <path d="M35 52 q15 8 30 0 l1 5 q-16 9 -32 0 z" fill="#D2584C" ${o(1.4)}/><path d="M58 56 l3 12 l6 -2 l-3 -11 z" fill="#D2584C" ${o(1.4)}/>
  <path d="M29 66 l-12 -10 M71 66 l12 -10 M20 59 l-4 1 M80 59 l4 1" stroke="#8B6A50" stroke-width="2.4" stroke-linecap="round"/>
  ${eyes(44, 56, 38, 2.4)}${blush(38, 62, 45)}<path d="M50 42 l9 2 l-9 2 z" fill="#E8955A"/>
  <circle cx="50" cy="68" r="1.8" fill="${INK}"/><circle cx="50" cy="77" r="1.8" fill="${INK}"/>`;
export const COMPANION = Object.fromEntries(COMPANIONS.map((c) => [c.id, c]));
export const companionArt = (id) => (ART[id] ? ART[id]() : "");

// 以旅行 id 當種子的亂數：同一趟旅行在兩支手機上算出來都一樣
export function seeded(str) {
  let h = 2166136261;
  for (const ch of String(str)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
}

// 決定這趟會不會遇到夥伴、遇到誰：行李越對味越容易遇到，目的地也有影響
export function meetCompanion(tripId, bag = [], dest, xmas = false) {
  const rnd = seeded("meet" + tripId);
  const pool = COMPANIONS.filter((c) => !c.season || (c.season === "xmas" && (xmas || dest === "xmastown")));
  const liked = pool.filter((c) => c.likes.some((l) => bag.includes(l))).length;
  const chance = Math.min(0.85, 0.3 + bag.length * 0.12 + (liked ? 0.1 : 0));
  if (rnd() > chance) return null;
  const w = pool.map((c) => 1 + 4 * c.likes.filter((l) => bag.includes(l)).length + (c.places.includes(dest) ? 2.5 : 0) + (c.season && dest === "xmastown" ? 4 : 0));
  let x = rnd() * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < w.length; i++) { x -= w[i]; if (x <= 0) return pool[i].id; }
  return pool[pool.length - 1].id;
}

// 夥伴在明信片裡的位置：左右、大小、偶爾從邊邊探出頭
export function companionInPostcard(id, seed) {
  if (!ART[id]) return "";
  const rnd = seeded("pose" + seed);
  const spots = [
    { x: 6, y: 112, s: 56 }, { x: 236, y: 112, s: 58 }, { x: -16, y: 118, s: 62 }, { x: 252, y: 118, s: 62 }, { x: 128, y: 132, s: 42 },
  ];
  const p = spots[Math.floor(rnd() * spots.length)];
  const flip = p.x > 150 ? rnd() < 0.8 : p.x < 60 ? rnd() < 0.2 : rnd() < 0.5;
  const s = p.s * (0.92 + rnd() * 0.16);
  const tf = flip ? `transform="translate(${(p.x * 2 + s).toFixed(1)} 0) scale(-1 1)"` : "";
  return `<g ${tf}><svg x="${p.x}" y="${(p.y + (p.s - s)).toFixed(1)}" width="${s.toFixed(1)}" height="${s.toFixed(1)}" viewBox="0 0 100 100" overflow="visible">${ART[id]()}</svg></g>`;
}
