// assetsPack.js — 角色、配件、心情穿搭、雙人同框組合的唯一資料來源
// 配件與角色都是向量圖層（dressup.js），所有圖層共用同一個 200×200 畫布。
// 之後換成插畫師的正式圖：在配件上填 img: "路徑"（200×200 透明 PNG，對齊角色錨點）即可，會優先使用。

// ---------- 角色（繪製在 characters.js）----------
export const CHARACTERS = {
  cat:    { id: "cat",    name: "圓圓貓", en: "Mochi Cat",    note: "奶油斑紋、瞇眼微胖、慵懶治癒" },
  dog:    { id: "dog",    name: "暖暖狗", en: "Toffee Pup",   note: "奶茶色、焦糖垂耳、黏人愛搖尾巴" },
  bear:   { id: "bear",   name: "憨厚熊", en: "Honey Bear",   note: "焦糖棕、厚實圓耳、溫和沈穩" },
  rabbit: { id: "rabbit", name: "旅人兔", en: "Pip Rabbit",   note: "長垂耳、軟白、靈動溫文" },
};

// ---------- 分頁 ----------
export const SLOT_TABS = [
  { key: "preset", label: "套裝", slots: [] },
  { key: "headwear", label: "頭飾", slots: ["headwear"] },
  { key: "outfit", label: "衣服", slots: ["outfit"] },
  { key: "prop", label: "手持", slots: ["prop"] },
  { key: "stage", label: "場景/底座", slots: ["base", "scene"] },
];
export const THEME_TABS = [
  { key: "all", label: "全部" }, { key: "daily", label: "日常" }, { key: "ss", label: "春夏" },
  { key: "aw", label: "秋冬" }, { key: "festive", label: "節慶" }, { key: "date", label: "約會" },
];
export const WISH_CATEGORIES = [
  { key: "movie", label: "電影院", icon: "🎬", verb: "一起看電影" },
  { key: "cafe", label: "咖啡廳", icon: "☕", verb: "一起去咖啡廳" },
  { key: "camping", label: "露營", icon: "⛺", verb: "一起去露營" },
  { key: "aquarium", label: "水族館・遊樂園", icon: "🐳", verb: "一起去水族館或遊樂園" },
  { key: "izakaya", label: "居酒屋宵夜", icon: "🏮", verb: "一起吃宵夜" },
  { key: "other", label: "其他", icon: "✨", verb: "" },
];
export const FESTIVALS = {
  valentine: { label: "情人節", icon: "💝" }, halloween: { label: "萬聖節", icon: "🎃" },
  christmas: { label: "聖誕節", icon: "🎄" }, newyear: { label: "農曆新年", icon: "🧧" },
  birthday: { label: "在一起紀念日", icon: "🎂" }, countdown: { label: "跨年", icon: "🎆" },
};
const SEASON_TAG = { spring: "🌸 春季限定", summer: "🍉 夏季限定", autumn: "🍁 秋季限定", winter: "❄️ 冬季限定", home: "🏡 居家" };
const SEASON_QA = { spring: 1, summer: 3, autumn: 7, winter: 15, home: 30 };

// fit：圖片在 200×200 畫布上的擺放位置（見 art.js 的 FITS）
// outfit 類用 SVG 依身形繪製（shape + colors），衣櫃縮圖用素材插畫
const D = { type: "default" };
const S = (season) => ({ type: "qa", n: SEASON_QA[season] });
const W = (cat) => ({ type: "wish", cat });
const F = (key) => ({ type: "festival", key });

export const ACCESSORIES = [
  // ===== 日常（一開始就有）=====
  { id: "headwear_glasses", name: "圓框小眼鏡", slot: "headwear", tab: "daily", fit: "glasses", unlock: D },
  { id: "hat_star_nightcap", name: "星星睡帽", slot: "headwear", tab: "daily", fit: "cap", unlock: D },
  { id: "hat_strawberry", name: "草莓帽", slot: "headwear", tab: "daily", fit: "hat", unlock: D },
  { id: "prop_book", name: "小書本", slot: "prop", tab: "daily", fit: "prop", unlock: D },
  { id: "prop_tea", name: "熱茶杯", slot: "prop", tab: "daily", fit: "prop", unlock: D },
  { id: "prop_onigiri", name: "飯糰", slot: "prop", tab: "daily", svg: "onigiri", unlock: D },
  { id: "prop_pillow", name: "小枕頭", slot: "prop", tab: "daily", svg: "pillow", unlock: D },
  { id: "prop_heart_balloon", name: "愛心氣球", slot: "prop", tab: "daily", fit: "balloon", unlock: D },
  { id: "prop_lantern", name: "提燈", slot: "prop", tab: "daily", fit: "prop_tall", unlock: D },
  { id: "prop_vintage_camera", name: "復古相機", slot: "prop", tab: "daily", fit: "prop", unlock: D },
  { id: "hat_chef", name: "廚師帽", slot: "headwear", tab: "daily", svg: "chef_hat", fit: "cap", unlock: D },
  { id: "outfit_raincoat", name: "黃色小雨衣", slot: "outfit", tab: "daily", shape: "coat", colors: ["#EBCB6E", "#C9A443"], unlock: D },
  { id: "base_tent", name: "小帳篷", slot: "base", tab: "daily", fit: "tent", unlock: D },
  { id: "base_tatami", name: "榻榻米坐墊", slot: "base", tab: "daily", svg: "tatami", unlock: D },
  { id: "scene_meadow", name: "晴天草地", slot: "scene", tab: "daily", scene: { sky: ["#E6EEEA", "#F7F2E9"], ground: "#C9D3B4", deco: "meadow" }, unlock: D },
  // 居家（一起完成第 30 題）
  { id: "scene_cozy_cabin", name: "暖光木屋", slot: "scene", tab: "daily", season: "home", scene: { sky: ["#F1E0C8", "#F8EEDF"], ground: "#C9A27E", deco: "cabin" }, unlock: S("home") },
  { id: "outfit_knit_sweater", name: "麻花針織毛衣", slot: "outfit", tab: "daily", shape: "sweater", colors: ["#E7D3B6", "#CDB592"], pattern: "knit", unlock: D },
  { id: "outfit_chef_apron", name: "廚師圍裙", slot: "outfit", tab: "daily", shape: "apron", colors: ["#F4EBDD", "#C9B9A3"], unlock: D },

  // ===== 春夏 =====
  { id: "hat_cherry_blossom", name: "櫻花花瓣帽", slot: "headwear", tab: "ss", season: "spring", fit: "hat", unlock: S("spring") },
  { id: "clip_sakura", name: "櫻花髮夾", slot: "headwear", tab: "ss", season: "spring", fit: "clip", unlock: S("spring") },
  { id: "cape_picnic_plaid", name: "野餐格紋斗篷", slot: "outfit", tab: "ss", season: "spring", shape: "cape", colors: ["#EBCFB0", "#C99A72"], pattern: "check", unlock: S("spring") },
  { id: "prop_dango", name: "三色花見糰子", slot: "prop", tab: "ss", season: "spring", fit: "prop_tall", unlock: S("spring") },
  { id: "prop_picnic_basket", name: "野餐編織籃", slot: "prop", tab: "ss", season: "spring", fit: "prop", unlock: S("spring") },
  { id: "scene_sakura_meadow", name: "櫻花草地", slot: "scene", tab: "ss", season: "spring", scene: { sky: ["#F6E4DE", "#FBF7F0"], ground: "#C9D3B4", deco: "sakura" }, unlock: S("spring") },
  { id: "hat_straw", name: "繫藍絲帶草帽", slot: "headwear", tab: "ss", season: "summer", fit: "hat_wide", unlock: D },
  { id: "hat_watermelon", name: "西瓜漁夫帽", slot: "headwear", tab: "ss", season: "summer", fit: "hat", unlock: S("summer") },
  { id: "outfit_yukata", name: "夏日祭典浴衣", slot: "outfit", tab: "ss", season: "summer", shape: "robe", colors: ["#9DADCF", "#4F5F86"], pattern: "flowers", unlock: S("summer") },
  { id: "prop_ramune", name: "彈珠汽水", slot: "prop", tab: "ss", season: "summer", fit: "prop_tall", unlock: S("summer") },
  { id: "prop_hand_fan", name: "日式團扇", slot: "prop", tab: "ss", season: "summer", fit: "prop_tall", unlock: S("summer") },
  { id: "scene_engawa", name: "緣側風鈴", slot: "scene", tab: "ss", season: "summer", scene: { sky: ["#DCE8EC", "#F7F2E9"], ground: "#B89A78", deco: "engawa" }, unlock: S("summer") },

  // ===== 秋冬 =====
  { id: "hat_acorn_beret", name: "橡果貝雷帽", slot: "headwear", tab: "aw", season: "autumn", fit: "beret", unlock: S("autumn") },
  { id: "scarf_maple_leaf", name: "楓葉針織圍巾", slot: "outfit", tab: "aw", season: "autumn", shape: "scarf", colors: ["#D9946A", "#B4693F"], pattern: "check", unlock: S("autumn") },
  { id: "outfit_corduroy_vest", name: "燈芯絨小背心", slot: "outfit", tab: "aw", season: "autumn", shape: "vest", colors: ["#C9965F", "#9C6B3F"], pattern: "cord", unlock: S("autumn") },
  { id: "prop_sweet_potato", name: "熱騰騰烤地瓜", slot: "prop", tab: "aw", season: "autumn", fit: "prop", unlock: S("autumn") },
  { id: "prop_chestnut_bag", name: "烤栗子布袋", slot: "prop", tab: "aw", season: "autumn", fit: "prop", unlock: S("autumn") },
  { id: "base_leaf_pile", name: "落葉堆", slot: "base", tab: "aw", season: "autumn", svg: "leaves", unlock: S("autumn") },
  { id: "headwear_earmuffs", name: "毛絨耳罩", slot: "headwear", tab: "aw", season: "winter", fit: "muffs", unlock: S("winter") },
  { id: "outfit_checkered_coat", name: "格紋冬裝外套", slot: "outfit", tab: "aw", season: "winter", shape: "coat", colors: ["#93A182", "#5F6E52"], pattern: "check", unlock: S("winter") },
  { id: "prop_hot_cocoa", name: "熱可可馬克杯", slot: "prop", tab: "aw", season: "winter", fit: "prop", unlock: S("winter") },
  { id: "outfit_kotatsu", name: "日式暖桌被", slot: "outfit", tab: "aw", season: "winter", shape: "kotatsu", colors: ["#D99883", "#A9654F"], pattern: "check", unlock: S("winter") },
  { id: "base_snow_bunny", name: "迷你雪兔", slot: "base", tab: "aw", season: "winter", fit: "side", unlock: S("winter") },

  // ===== 節慶 =====
  { id: "headwear_twin_hearts", name: "雙心髮箍", slot: "headwear", tab: "festive", festival: "valentine", fit: "band", unlock: F("valentine") },
  { id: "prop_chocolate_box", name: "愛心巧克力盒", slot: "prop", tab: "festive", festival: "valentine", fit: "prop", unlock: F("valentine") },
  { id: "hat_witch", name: "萬聖女巫尖帽", slot: "headwear", tab: "festive", festival: "halloween", fit: "cap", unlock: F("halloween") },
  { id: "outfit_ghost_cape", name: "小幽靈斗篷", slot: "outfit", tab: "festive", festival: "halloween", shape: "sheet", colors: ["#FBF7F0", "#CFC6BA"], unlock: F("halloween") },
  { id: "headwear_reindeer", name: "聖誕麋鹿角", slot: "headwear", tab: "festive", festival: "christmas", fit: "band", unlock: F("christmas") },
  { id: "prop_holiday_gift", name: "聖誕禮物盒", slot: "prop", tab: "festive", festival: "christmas", fit: "prop", unlock: F("christmas") },
  { id: "hat_santa", name: "聖誕老人帽", slot: "headwear", tab: "festive", festival: "christmas", fit: "cap", unlock: F("christmas") },
  { id: "scarf_xmas", name: "紅白條紋圍巾", slot: "outfit", tab: "festive", festival: "christmas", shape: "scarf", colors: ["#C9574C", "#FBF7F0"], pattern: "stripe", unlock: F("christmas") },
  { id: "outfit_xmas_sweater", name: "聖誕毛衣", slot: "outfit", tab: "festive", festival: "christmas", shape: "sweater", colors: ["#B9584C", "#FBF7F0"], pattern: "xmas", unlock: F("christmas") },
  { id: "hat_party", name: "跨年派對帽", slot: "headwear", tab: "festive", festival: "countdown", fit: "cap", unlock: F("countdown") },
  { id: "headwear_star_glasses", name: "星星派對眼鏡", slot: "headwear", tab: "festive", festival: "countdown", fit: "glasses", unlock: F("countdown") },
  { id: "prop_sparkler", name: "仙女棒", slot: "prop", tab: "festive", festival: "countdown", fit: "prop", unlock: F("countdown") },
  { id: "hat_red_packet", name: "新春紅包帽", slot: "headwear", tab: "festive", festival: "newyear", fit: "hat", unlock: F("newyear") },
  { id: "prop_gold_ingot", name: "迷你金元寶", slot: "prop", tab: "festive", festival: "newyear", fit: "prop", unlock: F("newyear") },
  // 2.21 小島新春限定：刮刮樂、大樂透抽到，或去廟口安太歲收到
  { id: "hat_tiger_luck", name: "招福虎頭帽", slot: "headwear", tab: "festive", festival: "newyear", fit: "cap", unlock: { type: "prize" } },
  { id: "hat_mandarin", name: "橘子小帽", slot: "headwear", tab: "festive", festival: "newyear", fit: "cap", unlock: { type: "prize" } },
  { id: "cape_red_velvet", name: "紅絨小斗篷", slot: "outfit", tab: "festive", festival: "newyear", shape: "cape", colors: ["#C9302C", "#FBF7F0"], unlock: { type: "prize" } },
  { id: "prop_ingot_bag", name: "元寶小背包", slot: "prop", tab: "festive", festival: "newyear", fit: "prop", unlock: { type: "prize" } },
  { id: "clip_plum", name: "梅花小髮夾", slot: "headwear", tab: "festive", festival: "newyear", fit: "clip", unlock: { type: "prize" } },
  { id: "scarf_tangyuan", name: "團圓圍巾", slot: "outfit", tab: "festive", festival: "newyear", shape: "scarf", colors: ["#D9484F", "#FBF7F0"], unlock: { type: "prize" } },
  { id: "prop_mouse_charm", name: "雙鼠平安符", slot: "prop", tab: "festive", festival: "newyear", fit: "prop", unlock: { type: "prize", how: "taisui" } },
  { id: "headwear_birthday_crown", name: "生日金色小皇冠", slot: "headwear", tab: "festive", festival: "birthday", fit: "crown", unlock: F("birthday") },
  { id: "prop_strawberry_cake", name: "草莓切片蛋糕", slot: "prop", tab: "festive", festival: "birthday", fit: "prop", unlock: F("birthday") },

  // ===== 約會記憶（願望清單完成時解鎖）=====
  { id: "headwear_3d_glasses", name: "電影院3D眼鏡", slot: "headwear", tab: "date", wish: "movie", fit: "glasses", unlock: W("movie") },
  { id: "prop_popcorn_bucket", name: "爆米花桶", slot: "prop", tab: "date", wish: "movie", fit: "prop", unlock: W("movie") },
  { id: "base_love_sofa", name: "雙人小沙發", slot: "base", tab: "date", wish: "movie", svg: "sofa", unlock: W("movie") },
  { id: "clip_croissant", name: "可頌小髮夾", slot: "headwear", tab: "date", wish: "cafe", fit: "clip", unlock: W("cafe") },
  { id: "prop_latte_art", name: "拉花熱拿鐵", slot: "prop", tab: "date", wish: "cafe", fit: "prop", unlock: W("cafe") },
  { id: "headwear_headlamp", name: "露營探險頭燈", slot: "headwear", tab: "date", wish: "camping", fit: "band", offsets: { all: { offsetX: 0, offsetY: 0, scale: 0.78 } }, unlock: W("camping") },
  { id: "base_campfire", name: "營火堆", slot: "base", tab: "date", wish: "camping", fit: "side", unlock: W("camping") },
  { id: "scene_star_camp", name: "星空營地", slot: "scene", tab: "date", wish: "camping", scene: { sky: ["#4F5873", "#7D8196"], ground: "#6F7D62", deco: "stars", night: true }, unlock: W("camping") },
  { id: "hat_whale", name: "水族館小鯨魚帽", slot: "headwear", tab: "date", wish: "aquarium", fit: "cap", unlock: W("aquarium") },
  { id: "prop_polaroid", name: "拍立得相機", slot: "prop", tab: "date", wish: "aquarium", fit: "prop", unlock: W("aquarium") },
  { id: "headwear_cheers", name: "乾杯啤酒髮箍", slot: "headwear", tab: "date", wish: "izakaya", fit: "band", unlock: W("izakaya") },
  { id: "prop_takoyaki", name: "章魚燒紙船", slot: "prop", tab: "date", wish: "izakaya", fit: "prop", unlock: W("izakaya") },
];
export const ITEM = Object.fromEntries(ACCESSORIES.map((i) => [i.id, i]));

// 卡片底部的小標籤 + 解鎖提示
for (const it of ACCESSORIES) {
  const u = it.unlock;
  if (it.festival) it.tag = `${FESTIVALS[it.festival].icon} ${FESTIVALS[it.festival].label}限定`;
  else if (it.wish) { const c = WISH_CATEGORIES.find((w) => w.key === it.wish); it.tag = `${c.icon} 願望清單：${c.verb}解鎖`; }
  else if (it.season) it.tag = SEASON_TAG[it.season];
  else it.tag = "🌿 日常款";
  it.hint = u.type === "default" ? "一開始就有"
    : u.type === "qa" ? `兩人一起完成第 ${u.n} 題每日一問就會收到`
    : u.type === "wish" ? `在願望清單完成一次「${WISH_CATEGORIES.find((w) => w.key === u.cat).label}」約會`
    : u.type === "prize" ? (u.how === "taisui" ? "春節期間到新春廟會安太歲就會收到" : "春節的刮刮樂、大樂透有機會抽到")
    : `${FESTIVALS[u.key].label}期間打開小島就會收到`;
}

// ---------- 舊版配件 id 對照（1.1 以前存下的穿搭與解鎖紀錄會自動換成新 id）----------
const LEGACY = {
  glasses: "headwear_glasses", star_nightcap: "hat_star_nightcap", strawberry_hat: "hat_strawberry", straw_hat: "hat_straw",
  book: "prop_book", tea: "prop_tea", onigiri: "prop_onigiri", hug_pillow: "prop_pillow", heart_balloon: "prop_heart_balloon",
  tent: "base_tent", meadow: "scene_meadow", cozy_cabin: "scene_cozy_cabin", beanbag: "base_tatami",
  knit_sweater: "outfit_knit_sweater", chef_apron: "outfit_chef_apron", traveler_cape: "cape_picnic_plaid", sakura_pin: "clip_sakura",
  picnic_shawl: "cape_picnic_plaid", hanami_dango: "prop_dango", dandelion_mat: "base_tatami", sakura_meadow: "scene_sakura_meadow",
  watermelon_hat: "hat_watermelon", dot_yukata: "outfit_yukata", ramune: "prop_ramune", engawa_chime: "scene_engawa",
  acorn_beret: "hat_acorn_beret", caramel_scarf: "scarf_maple_leaf", sweet_potato: "prop_sweet_potato", ginkgo_pile: "base_leaf_pile",
  earmuffs: "headwear_earmuffs", kotatsu: "outfit_kotatsu", hot_cocoa: "prop_hot_cocoa", snow_bunny: "base_snow_bunny",
  double_heart_band: "headwear_twin_hearts", handmade_choco: "prop_chocolate_box", witch_hat: "hat_witch", ghost_sheet: "outfit_ghost_cape",
  antlers: "headwear_reindeer", xmas_sweater: "outfit_xmas_sweater", candy_cane: "prop_holiday_gift", red_envelope_pin: "hat_red_packet",
  gold_ingot: "prop_gold_ingot", gold_crown: "headwear_birthday_crown", strawberry_cake: "prop_strawberry_cake",
  glasses_3d: "headwear_3d_glasses", popcorn: "prop_popcorn_bucket", love_sofa: "base_love_sofa", croissant_pin: "clip_croissant",
  latte_art: "prop_latte_art", head_lamp: "headwear_headlamp", campfire: "base_campfire", star_camp: "scene_star_camp",
  whale_hood: "hat_whale", instant_camera: "prop_polaroid", kanpai_band: "headwear_cheers", takoyaki: "prop_takoyaki",
};
const SLOT_KEYS = ["scene", "base", "outfit", "headwear", "prop"];
export const fixId = (id) => (ITEM[id] ? id : LEGACY[id] || null);
export function normalizeOutfit(o = {}) {
  const out = {};
  for (const s of SLOT_KEYS) { const id = fixId(o[s]); if (id && ITEM[id].slot === s) out[s] = id; }
  for (const k of ["_manualOutfit", "_moodBase", "_preset", "_face"]) if (o[k]) out[k] = o[k];
  return out;
}
export const normalizeUnlocks = (list = []) => list.map((u) => ({ ...u, item_id: fixId(u.item_id) })).filter((u) => u.item_id);
export const normalizeMood = (m) => (m === "out_going" ? "going_out" : m || null);

// ---------- 解鎖 ----------
export const QA_MILESTONES = [1, 3, 7, 15, 30];
const LUNAR_NEW_YEAR = ["2027-02-06", "2028-01-26", "2029-02-13", "2030-02-03"];
const near = (today, dates, before, after) => dates.some((d) => { const x = (Date.parse(today) - Date.parse(d)) / 864e5; return x >= -before && x <= after; });
export function activeFestivals(today, anniversary) {
  const md = today.slice(5), out = [];
  if (md >= "02-07" && md <= "02-14") out.push("valentine");
  if (md >= "10-24" && md <= "10-31") out.push("halloween");
  if (md >= "12-01" && md <= "12-28") out.push("christmas");
  if (md >= "12-29" || md <= "01-03") out.push("countdown");
  if (near(today, LUNAR_NEW_YEAR, 7, 7)) out.push("newyear");
  if (anniversary && near(today, [`${today.slice(0, 4)}-${anniversary.slice(5)}`], 3, 3)) out.push("birthday");
  return out;
}
export const isUnlocked = (id, unlocked) => !!ITEM[id] && (ITEM[id].unlock.type === "default" || unlocked.some((u) => u.item_id === id));
export function pendingUnlocks({ unlocked, qaPairs, today, anniversary }) {
  const fests = activeFestivals(today, anniversary), out = [];
  for (const it of ACCESSORIES) {
    if (isUnlocked(it.id, unlocked)) continue;
    if (it.unlock.type === "qa" && qaPairs >= it.unlock.n) out.push({ item_id: it.id, source: "qa", memory_tag: `${today} 一起完成第 ${it.unlock.n} 題每日一問` });
    if (it.unlock.type === "festival" && fests.includes(it.unlock.key)) out.push({ item_id: it.id, source: "festival", memory_tag: `${today} ${FESTIVALS[it.unlock.key].label}` });
  }
  return out;
}
export const wishUnlocks = (cat, title, today) =>
  ACCESSORIES.filter((i) => i.unlock.type === "wish" && i.unlock.cat === cat).map((i) => ({ item_id: i.id, source: "wish", memory_tag: `${today} ${title}` }));

// ---------- 心情自動穿搭 MOOD_PRESETS ----------
// wear 的每個槽位可以給多個候選，會選第一個已解鎖的；null 代表脫下
export const MOOD_PRESETS = {
  busy:      { label: "專注忙碌", emoji: "📖", text: "專注忙碌中", wear: { headwear: ["headwear_glasses"], prop: ["prop_book"] } },
  hungry:    { label: "想吃點心", emoji: "🍡", text: "想吃點心", wear: { headwear: ["hat_strawberry"], prop: ["prop_dango", "prop_onigiri"] } },
  sleeping:  { label: "充電休息", emoji: "😴", text: "充電休息中", wear: { headwear: ["hat_star_nightcap"], prop: ["prop_pillow"] } },
  miss_you:  { label: "想你", emoji: "💗", text: "想你了", wear: { headwear: ["headwear_twin_hearts"], prop: ["prop_heart_balloon"] } },
  going_out: { label: "出門散步", emoji: "👒", text: "出門散步", wear: { headwear: ["hat_straw"], prop: ["prop_vintage_camera"] } },
  calm_down: { label: "需要冷靜", emoji: "🍵", text: "需要冷靜一下", wear: { headwear: null, base: ["base_campfire", "base_tent"], prop: ["prop_tea"] } },
};
export const EXTRA_STATUSES = [["🍜", "吃飯中"], ["🚗", "移動中"], ["🏥", "值班中"], ["🌴", "休假中"], ["🥳", "心情很好"], ["🤒", "不太舒服"]];

// 手動穿上的主服裝（_manualOutfit）不會被心情覆蓋，只換頭飾、手持與底座
export function applyMood(outfit, mood, unlocked) {
  const p = MOOD_PRESETS[normalizeMood(mood)];
  const next = { ...outfit };
  if (next._moodBase && mood !== "calm_down") { delete next.base; delete next._moodBase; }
  if (!p) return next;
  for (const [slot, cands] of Object.entries(p.wear)) {
    if (slot === "outfit" && next._manualOutfit) continue;
    if (cands === null) { delete next[slot]; continue; }
    const pick = cands.find((id) => isUnlocked(id, unlocked));
    if (!pick) continue;
    next[slot] = pick;
    if (slot === "base") next._moodBase = true;
  }
  return next;
}

// ---------- 雙人同框組合 COMBOS ----------
// 由上到下比對，第一個成立的觸發。effect：hearts 愛心 / cheers 乾杯 / fireflies 螢火蟲 / snow 雪花 / sparks 營火星點
const WINTER_WEAR = ["outfit_checkered_coat", "headwear_earmuffs", "outfit_knit_sweater", "scarf_maple_leaf"];
const worn = (o) => ["headwear", "outfit", "prop", "base", "scene"].map((s) => o[s]).filter(Boolean);
const any = (list, ids) => list.some((i) => ids.includes(i));
export const COMBOS = [
  { id: "summer_festival", effect: "fireflies", text: "Summer Festival：手牽手逛市集吧 🏮",
    test: (a, b, ab) => a.includes("outfit_yukata") && b.includes("outfit_yukata") && any(ab, ["hat_straw", "prop_hand_fan", "prop_ramune"]) },
  { id: "winter_snow", effect: "snow", text: "Cozy Winter：一起吃烤地瓜 ❄️",
    test: (a, b, ab) => any(a, WINTER_WEAR) && any(b, WINTER_WEAR) && any(ab, ["prop_sweet_potato", "prop_hot_cocoa"]) },
  { id: "campfire_date", effect: "sparks", text: "暖暖營火約會 🔥",
    test: (a, b, ab) => ab.includes("base_campfire") && any(ab, ["headwear_headlamp", "prop_hot_cocoa", "prop_tea", "prop_sweet_potato", "base_tent"]) },
  { id: "reading_time", effect: "hearts", text: "午後閱讀時光 📖",
    test: (a, b) => (a.includes("prop_book") && any(b, ["prop_tea", "prop_hot_cocoa", "prop_latte_art"])) || (b.includes("prop_book") && any(a, ["prop_tea", "prop_hot_cocoa", "prop_latte_art"])) },
  { id: "tea_time", effect: "cheers", text: "一杯熱茶配點心，慢慢吃 🍵",
    test: (a, b) => { const sw = ["prop_dango", "prop_onigiri", "prop_sweet_potato", "prop_strawberry_cake", "prop_chocolate_box", "prop_chestnut_bag", "prop_takoyaki"], dr = ["prop_tea", "prop_hot_cocoa", "prop_latte_art", "prop_ramune"];
      return (any(a, dr) && any(b, sw)) || (any(b, dr) && any(a, sw)); } },
  { id: "movie_night", effect: "hearts", text: "Date Night：一起看電影，爆米花分你一半 🍿", test: (a, b, ab) => ab.includes("prop_popcorn_bucket") && ab.includes("headwear_3d_glasses") },
  { id: "kanpai", effect: "cheers", text: "乾杯！敬平凡又可愛的一天 🍻", test: (a, b) => a.includes("headwear_cheers") && b.includes("headwear_cheers") },
  { id: "festival_pair", effect: "hearts", text: "", test: (a, b) => !!sharedFestival(a, b) },
  { id: "season_pair", effect: "hearts", text: "", test: (a, b) => !!sharedSeason(a, b) },
  { id: "same_item", effect: "hearts", text: "", test: (a, b) => a.some((i) => b.includes(i) && !i.startsWith("scene_")) },
];
function sharedFestival(a, b) { const f = (l) => new Set(l.map((i) => ITEM[i]?.festival).filter(Boolean)); const fb = f(b); return [...f(a)].find((x) => fb.has(x)); }
function sharedSeason(a, b) { const s = (l) => new Set(l.filter((i) => ITEM[i]?.slot === "headwear").map((i) => ITEM[i]?.season).filter((x) => x && x !== "home")); const sb = s(b); return [...s(a)].find((x) => sb.has(x)); }
const SEASON_WORD = { spring: "春天", summer: "夏天", autumn: "秋天", winter: "冬天" };

export function resonance(oa = {}, ob = {}) {
  const a = worn(oa), b = worn(ob), ab = [...a, ...b];
  const c = COMBOS.find((x) => x.test(a, b, ab));
  if (!c) return null;
  let text = c.text;
  if (c.id === "festival_pair") { const f = sharedFestival(a, b); text = f === "birthday" ? "一起過紀念日，謝謝你在 🎂" : `一起過${FESTIVALS[f].label} ${FESTIVALS[f].icon}`; }
  if (c.id === "season_pair") text = `一起換上${SEASON_WORD[sharedSeason(a, b)]}的打扮 🍃`;
  if (c.id === "same_item") text = `一樣的${ITEM[a.find((i) => b.includes(i))].name}，默契滿分 💞`;
  return { id: c.id, effect: c.effect, text };
}

// ---------- 各角色的配件偏移與縮放 FIT_TUNING ----------
// 在 art.js 依角色錨點算出擺放框之後，再套用這裡的 offsetX / offsetY（畫布單位，200×200）與 scale（以框的底部中心縮放）。
// 想微調某件配件在某隻角色身上的位置，改這裡就好；也可以在單一配件上加 offsets: { cat: {...} } 覆蓋。
export const FIT_TUNING = {
  cat: {    // 帽子戴在兩耳之間，耳尖會從帽緣上方露出；手持物靠在胸前小爪
    hat: { offsetX: 0, offsetY: -8, scale: 0.9 }, hat_wide: { offsetX: 0, offsetY: -8, scale: 0.92 }, beret: { offsetX: 0, offsetY: -6, scale: 0.85 },
    cap: { offsetX: 0, offsetY: -8, scale: 0.95 }, band: { offsetX: 0, offsetY: -2, scale: 1 }, muffs: { offsetX: 0, offsetY: 0, scale: 1 },
    glasses: { offsetX: 0, offsetY: 0, scale: 1 }, crown: { offsetX: 0, offsetY: 0, scale: 1 }, clip: { offsetX: 0, offsetY: 2, scale: 1 },
    prop: { offsetX: -4, offsetY: 0, scale: 0.95 }, prop_tall: { offsetX: -2, offsetY: 0, scale: 1 }, stick: { offsetX: 6, offsetY: 0, scale: 1 }, balloon: { offsetX: 0, offsetY: 0, scale: 1 },
  },
  sheep: {  // 耳罩扣在毛茸茸的耳側；手持物貼近胸前
    hat: { offsetX: 0, offsetY: 4, scale: 1 }, hat_wide: { offsetX: 0, offsetY: 4, scale: 1 }, beret: { offsetX: 0, offsetY: 6, scale: 1 },
    cap: { offsetX: 0, offsetY: 4, scale: 1 }, band: { offsetX: 0, offsetY: 4, scale: 1.05 }, muffs: { offsetX: 0, offsetY: -4, scale: 1.12 },
    glasses: { offsetX: 0, offsetY: 0, scale: 1 }, crown: { offsetX: 0, offsetY: 6, scale: 1 }, clip: { offsetX: 4, offsetY: 6, scale: 1 },
    prop: { offsetX: -6, offsetY: 0, scale: 1 }, prop_tall: { offsetX: -4, offsetY: 0, scale: 1 }, stick: { offsetX: 8, offsetY: 0, scale: 1 }, balloon: { offsetX: 0, offsetY: 0, scale: 1 },
  },
  bear: {   // 貝雷帽、皇冠置於兩圓耳中央；3D 眼鏡架在眼部
    hat: { offsetX: 0, offsetY: 2, scale: 0.86 }, hat_wide: { offsetX: 0, offsetY: 2, scale: 0.92 }, beret: { offsetX: 0, offsetY: 4, scale: 0.78 },
    cap: { offsetX: 0, offsetY: 2, scale: 0.9 }, band: { offsetX: 0, offsetY: 0, scale: 1 }, muffs: { offsetX: 0, offsetY: 0, scale: 1.05 },
    glasses: { offsetX: 0, offsetY: 1, scale: 1.05 }, crown: { offsetX: 0, offsetY: 4, scale: 0.9 }, clip: { offsetX: 2, offsetY: 4, scale: 1 },
    prop: { offsetX: -4, offsetY: 0, scale: 1 }, prop_tall: { offsetX: -2, offsetY: 0, scale: 1 }, stick: { offsetX: 8, offsetY: 0, scale: 1 }, balloon: { offsetX: 0, offsetY: 0, scale: 1 },
  },
  rabbit: { // 帽子戴在長耳根部，耳朵從帽頂穿出；手持物在小爪處
    hat: { offsetX: 0, offsetY: -12, scale: 0.95 }, hat_wide: { offsetX: 0, offsetY: -12, scale: 1 }, beret: { offsetX: 0, offsetY: -10, scale: 0.95 },
    cap: { offsetX: 0, offsetY: -14, scale: 0.92 }, band: { offsetX: 0, offsetY: -6, scale: 1 }, muffs: { offsetX: 0, offsetY: 0, scale: 1 },
    glasses: { offsetX: 0, offsetY: 0, scale: 1 }, crown: { offsetX: 0, offsetY: -6, scale: 1 }, clip: { offsetX: 0, offsetY: 4, scale: 1 },
    prop: { offsetX: -4, offsetY: 0, scale: 0.9 }, prop_tall: { offsetX: -2, offsetY: 0, scale: 0.95 }, stick: { offsetX: 6, offsetY: 0, scale: 1 }, balloon: { offsetX: 0, offsetY: 0, scale: 1 },
  },
};
// 會讓耳朵從帽子上方穿出的帽型
export const EARS_THROUGH = ["hat", "hat_wide", "beret", "cap"];

// ---------- 10 組一鍵穿搭 PRESET_OUTFITS ----------
// art：素材圖裡畫好的完整插畫（只有 species 那隻角色有）；其他角色套用時用分層方式穿上同樣的單品
export const PRESET_OUTFITS = [
  { id: "spring_picnic", name: "春日野餐", en: "Spring Picnic", species: "cat", art: "combo_spring_picnic", items: { headwear: "hat_strawberry", outfit: "cape_picnic_plaid", prop: "prop_dango", scene: "scene_sakura_meadow" } },
  { id: "summer_festival", name: "夏日祭典", en: "Summer Festival", species: "dog", art: "combo_summer_festival", items: { headwear: "hat_straw", outfit: "outfit_yukata", prop: "prop_ramune", scene: "scene_engawa" } },
  { id: "autumn_camping", name: "秋日露營", en: "Autumn Camping", species: "bear", art: "combo_autumn_camping", items: { headwear: "hat_acorn_beret", outfit: "outfit_corduroy_vest", prop: "prop_sweet_potato", base: "base_campfire" } },
  { id: "cozy_winter", name: "暖暖冬日", en: "Cozy Winter", species: "rabbit", art: "combo_cozy_winter", items: { headwear: "headwear_earmuffs", outfit: "outfit_knit_sweater", prop: "prop_hot_cocoa", base: "base_snow_bunny" } },
  { id: "night_sleep", name: "晚安睡覺", en: "Night & Sleep", species: "cat", art: "combo_night_sleep", items: { headwear: "hat_star_nightcap", prop: "prop_pillow", base: "base_tatami" } },
  { id: "date_night", name: "電影約會", en: "Date Night", species: "bear", art: "combo_date_night", items: { headwear: "headwear_3d_glasses", outfit: "outfit_knit_sweater", prop: "prop_popcorn_bucket", base: "base_love_sofa" } },
  { id: "festival_party", name: "節慶派對", en: "Festival / Party", species: "dog", art: "combo_festival_party", items: { headwear: "headwear_reindeer", outfit: "outfit_xmas_sweater", prop: "prop_lantern" } },
  { id: "rainy_travel", name: "雨天旅行", en: "Rainy / Travel", species: "rabbit", art: "combo_rainy_travel", items: { outfit: "outfit_raincoat", prop: "prop_vintage_camera" } },
  { id: "chef_cooking", name: "小廚師", en: "Chef Cooking", species: "cat", art: "combo_chef_cooking", items: { headwear: "hat_chef", outfit: "outfit_chef_apron" } },
  { id: "anniversary", name: "紀念日", en: "Anniversary", species: "bear", art: "combo_anniversary", items: { headwear: "headwear_birthday_crown", prop: "prop_strawberry_cake" } },
];
export const PRESET = Object.fromEntries(PRESET_OUTFITS.map((p) => [p.id, p]));
export const presetUnlocked = (p, unlocked) => Object.values(p.items).every((id) => isUnlocked(id, unlocked));
// 目前的穿搭是否仍完全等於某個套裝（換掉任何一件就不算）
export function activePreset(outfit, species) {
  const p = PRESET[outfit?._preset];
  if (!p || p.species !== species) return null;
  const slots = ["scene", "base", "outfit", "headwear", "prop"];
  return slots.every((s) => (p.items[s] || null) === (outfit[s] || null) || (s === "scene" && !p.items.scene)) ? p : null;
}
