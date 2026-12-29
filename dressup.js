// dressup.js — 雙人小島 換裝向量圖層（柔和手繪風）1.4
// 規則：所有圖層都是 200×200 的完整畫布，疊在同一個 1:1 容器裡（inset-0 w-full h-full）。
// 四隻角色共用同一個坐姿身形，衣服照這個身形畫一次就能服貼四隻。
// 疊放順序：底座 → 角色後層（尾巴、身體） → 衣服 → 頭與臉 → 腳與爪 → 手持物 → 爪（握住） → 頭飾 → 穿出帽子的耳朵

export const INK = "#7A6656";
const o = (w = 2.2) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const shade = (d, a = 0.07) => `<path d="${d}" fill="${INK}" opacity="${a}"/>`;

// ---------- 共用身形 ----------
const BODY = "M64 114 C52 138 54 174 100 176 C146 174 148 138 136 114 C124 104 76 104 64 114 Z";
const HEAD = { cx: 100, cy: 90, rx: 47, ry: 41 };
const head = (fill) => `<ellipse cx="${HEAD.cx}" cy="${HEAD.cy}" rx="${HEAD.rx}" ry="${HEAD.ry}" fill="${fill}" ${o()}/>`;

export const ART_CHARACTERS = {
  cat:    { id: "cat", name: "圓圓貓", en: "Mochi Cat", fur: "#FBF5EC", patch: "#EBC59E", inner: "#F1C9BD", nose: "#E3A39A" },
  dog:    { id: "dog", name: "暖暖狗", en: "Toffee Pup", fur: "#F6E6CF", ear: "#C9925F", light: "#FCF6EC", nose: "#5E4A3E" },
  bear:   { id: "bear", name: "憨厚熊", en: "Honey Bear", fur: "#C99A6E", light: "#EBD3B4", inner: "#DDB48C", nose: "#5E4A3E" },
  rabbit: { id: "rabbit", name: "旅人兔", en: "Pip Rabbit", fur: "#FCF9F5", inner: "#F2C7C0", nose: "#E3A39A" },
};

// 耳朵（單獨一層，戴「穿耳帽」時會再畫一次蓋在帽子上）
function ears(sp) {
  const c = ART_CHARACTERS[sp];
  if (sp === "cat") return `<path d="M60 70 L64 34 L92 54 Z" fill="${c.patch}" ${o()}/><path d="M68 60 L69 44 L83 55 Z" fill="${c.inner}"/>
    <path d="M140 70 L136 34 L108 54 Z" fill="${c.fur}" ${o()}/><path d="M132 60 L131 44 L117 55 Z" fill="${c.inner}"/>`;
  if (sp === "rabbit") return `<path d="M82 62 C70 26 74 4 86 4 C98 4 98 30 94 60 Z" fill="${c.fur}" ${o()}/><path d="M84 50 C78 28 80 14 86 14 C92 14 91 32 89 50 Z" fill="${c.inner}"/>
    <path d="M118 62 C130 26 126 4 114 4 C102 4 102 30 106 60 Z" fill="${c.fur}" ${o()}/><path d="M116 50 C122 28 120 14 114 14 C108 14 109 32 111 50 Z" fill="${c.inner}"/>`;
  if (sp === "bear") return `<circle cx="62" cy="58" r="16" fill="${c.fur}" ${o()}/><circle cx="62" cy="58" r="8.5" fill="${c.inner}"/><circle cx="138" cy="58" r="16" fill="${c.fur}" ${o()}/><circle cx="138" cy="58" r="8.5" fill="${c.inner}"/>`;
  return "";  // 狗狗的垂耳畫在頭的上面（見 dogEars）
}
export const EARS_CAN_POKE = { cat: true, rabbit: true, bear: false, dog: false };
const DOG_EAR = "M70 56 C52 52 40 74 44 100 C46 114 60 116 66 102 C70 90 76 72 70 56 Z";
const mirror = (d) => d.replace(/([MC ,])(\d+(?:\.\d+)?) (\d+(?:\.\d+)?)/g, (m, c, x, y) => `${c}${200 - +x} ${y}`);
function dogEars() {
  const c = ART_CHARACTERS.dog;
  return `<path d="${DOG_EAR}" fill="${c.ear}" ${o()}/><path d="${mirror(DOG_EAR)}" fill="${c.ear}" ${o()}/>`;
}

// 角色後層：尾巴＋身體
function charBack(sp) {
  const c = ART_CHARACTERS[sp];
  let tail = "", fluff = "";
  if (sp === "cat") tail = `<path d="M136 160 C166 160 174 128 160 114" stroke="${INK}" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M136 160 C166 160 174 128 160 114" stroke="${c.patch}" stroke-width="7.6" fill="none" stroke-linecap="round"/>`;
  if (sp === "rabbit") tail = `<circle cx="146" cy="160" r="12" fill="${c.fur}" ${o()}/>`;
  if (sp === "bear") tail = `<circle cx="144" cy="164" r="8" fill="${c.fur}" ${o()}/>`;
  if (sp === "dog") tail = `<path d="M134 156 C156 152 164 132 156 116" stroke="${INK}" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M134 156 C156 152 164 132 156 116" stroke="${c.ear}" stroke-width="6.6" fill="none" stroke-linecap="round"/>`;
  const body = `<path d="${BODY}" fill="${c.fur}" ${o()}/>` + shade("M128 120 C146 140 144 168 112 174 C134 164 140 142 128 120 Z", 0.06);
  const belly = sp === "bear" || sp === "dog" ? `<ellipse cx="100" cy="152" rx="25" ry="18" fill="${c.light}" opacity=".9"/>` : "";
  const wool = "";
  return `${tail}${fluff}${body}${belly}${wool}`;
}

// 頭＋臉（耳朵在頭的後面）
// 表情：心情自動對應，也可以自己挑或在互動時短暫變化
export const FACES = {
  normal: "平常", happy: "開心", love: "愛心眼", excited: "閃亮亮", shy: "害羞", wink: "眨眼",
  surprised: "驚訝", focus: "認真", pout: "嘟嘴", sad: "委屈", hungry: "嘴饞", sleepy: "想睡",
};
export const MOOD_FACE = { busy: "focus", hungry: "hungry", sleeping: "sleepy", miss_you: "love", going_out: "happy", calm_down: "pout" };
const BLINKS = new Set(["normal", "hungry", "focus", "surprised", "sad"]);
function charHead(sp, face) {
  const c = ART_CHARACTERS[sp];
  let h = ears(sp);
  h += head(c.fur);

  if (sp === "cat") h += `<path d="M108 52 C128 50 146 64 146 84 C136 78 120 72 108 52 Z" fill="${c.patch}" opacity=".9"/>`;
  if (sp === "bear") h += `<ellipse cx="100" cy="106" rx="20" ry="14" fill="${c.light}"/>`;
  if (sp === "dog") h += `<path d="M84 62 C88 52 112 52 116 62 C110 66 90 66 84 62 Z" fill="${c.ear}" opacity=".55"/><ellipse cx="100" cy="106" rx="19" ry="13.5" fill="${c.light}"/>` + dogEars();
  // 臉
  const L = sp === "rabbit" ? 85 : 84, R = 200 - L, ey = 94, ny = 101;
  const ln = (d, w = 2.4) => `<path d="${d}" stroke="${INK}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const dot = (x, rx = 3.6, ry = 4.4, y = ey) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#4A433E"/><circle cx="${x + 1.2}" cy="${y - 1.5}" r="${Math.min(rx, ry) * 0.34}" fill="#fff"/>`;
  const arcUp = (x) => `M${x - 6} ${ey + 1} q6 -6 12 0`;
  const arcDown = (x) => `M${x - 6} ${ey} q6 5 12 0`;
  const heart = (x) => `<path d="M${x} ${ey + 5} C${x - 9} ${ey - 1} ${x - 5} ${ey - 8} ${x} ${ey - 3} C${x + 5} ${ey - 8} ${x + 9} ${ey - 1} ${x} ${ey + 5} Z" fill="#E06C75" stroke="#B85460" stroke-width="1"/>`;
  const star = (x) => `<path d="M${x} ${ey - 7} L${x + 2} ${ey - 2} L${x + 7} ${ey} L${x + 2} ${ey + 2} L${x} ${ey + 7} L${x - 2} ${ey + 2} L${x - 7} ${ey} L${x - 2} ${ey - 2} Z" fill="#4A433E"/><circle cx="${x + 1}" cy="${ey - 1}" r="1.1" fill="#fff"/>`;
  const plain = sp === "cat" ? ln(arcUp(L) + " " + arcUp(R)) : dot(L) + dot(R);
  const smileW = ln(`M94 ${ny + 4} q3 3.5 6 0 q3 3.5 6 0`, 1.8);
  const openSmile = `<path d="M93 ${ny + 4} q7 10 14 0 z" fill="#D98A80" ${o(1.6)}/>`;
  let eyes = plain, mouth = smileW, extra = "", blushOp = 0.55;
  switch (face) {
    case "happy": eyes = ln(arcUp(L) + " " + arcUp(R)); mouth = openSmile; break;
    case "love": eyes = heart(L) + heart(R); mouth = openSmile; blushOp = 0.8; break;
    case "excited": eyes = star(L) + star(R); mouth = openSmile; break;
    case "shy": eyes = ln(`M${L - 5} ${ey - 4} l7 4 l-7 4 M${R + 5} ${ey - 4} l-7 4 l7 4`, 2.2); mouth = ln(`M93 ${ny + 6} q2 -2 3.5 0 q1.75 2 3.5 0 q1.75 -2 3.5 0 q1.75 2 3.5 0`, 1.6); blushOp = 0.95;
      extra = ln(`M62 ${ey + 7} l3 4 M68 ${ey + 6} l3 4 M130 ${ey + 6} l3 4 M136 ${ey + 7} l3 4`, 1.1); break;
    case "wink": eyes = dot(L) + ln(arcUp(R)); mouth = smileW + `<path d="M101 ${ny + 6} q3 5 6 0 z" fill="#E59A93"/>`; break;
    case "surprised": eyes = dot(L, 4.6, 5.6) + dot(R, 4.6, 5.6); mouth = `<ellipse cx="100" cy="${ny + 8}" rx="3.6" ry="4.6" fill="#B86A62" ${o(1.4)}/>`; break;
    case "focus": eyes = dot(L, 3.4, 3.8, ey + 1) + dot(R, 3.4, 3.8, ey + 1); mouth = ln(`M96 ${ny + 6} h8`, 1.8);
      extra = ln(`M${L - 7} ${ey - 10} l11 3 M${R + 7} ${ey - 10} l-11 3`, 2); break;
    case "pout": eyes = ln(`M${L - 6} ${ey + 1} h12 M${R - 6} ${ey + 1} h12`) + ln(`M${L - 6} ${ey - 3} q6 -3 12 0 M${R - 6} ${ey - 3} q6 -3 12 0`, 1.2);
      mouth = ln(`M98 ${ny + 4} q4 2 0 4 q4 2 0 4`, 1.8); blushOp = 0.75; break;
    case "sad": eyes = dot(L) + dot(R) + `<path d="M${R + 4} ${ey + 5} q2 5 0 7 q-2 -2 0 -7 z" fill="#9CC3E6"/>`;
      mouth = ln(`M95 ${ny + 8} q5 -5 10 0`, 1.8); extra = ln(`M${L - 7} ${ey - 8} l10 -3 M${R + 7} ${ey - 8} l-10 -3`, 1.8); break;
    case "hungry": mouth = `<path d="M95 ${ny + 5} q5 7 10 0 z" fill="#D99A90" ${o(1.6)}/><path d="M106 ${ny + 8} q2 5 0 7 q-2 -2 0 -7 z" fill="#BFE0F2"/>`; break;
    case "sleepy": eyes = ln(arcDown(L) + " " + arcDown(R)); mouth = ln(`M97 ${ny + 6} q3 2 6 0`, 1.6); break;
    case "yawn": eyes = ln(`M${L - 6} ${ey + 1} q6 -4 12 0 M${R - 6} ${ey + 1} q6 -4 12 0`) ; mouth = `<ellipse cx="100" cy="${ny + 9}" rx="5" ry="6.5" fill="#B86A62" ${o(1.4)}/>`;
      extra = `<path d="M${R + 6} ${ey + 4} q2 4 0 6 q-2 -2 0 -6 z" fill="#BFE0F2"/>`; break;
  }
  const nose = sp === "bear" || sp === "dog" ? `<ellipse cx="100" cy="${ny}" rx="5.5" ry="4" fill="${c.nose}"/>` : `<path d="M97 ${ny} h6 l-3 3 z" fill="${c.nose || "#D99A90"}"/>`;
  const blush = `<ellipse cx="70" cy="${ey + 9}" rx="8" ry="4.5" fill="#EBB2A6" opacity="${blushOp}"/><ellipse cx="130" cy="${ey + 9}" rx="8" ry="4.5" fill="#EBB2A6" opacity="${blushOp}"/>`;
  const whisk = sp === "cat" || sp === "rabbit" ? `<path d="M56 100 h-12 M57 106 h-11 M144 100 h12 M143 106 h11" stroke="${INK}" stroke-width="1.1" opacity=".55" stroke-linecap="round"/>` : "";
  const blinkable = BLINKS.has(face) && !(sp === "cat" && face === "normal");
  return h + blush + `<g class="eyes${blinkable ? " blink" : ""}">${eyes}</g>` + extra + nose + mouth + whisk;
}

// 腳與爪（在衣服之上）
function feet(sp) {
  const c = ART_CHARACTERS[sp], f = c.fur;
  const pad = `<g fill="${sp === "bear" ? c.light : "#F0C2B8"}"><ellipse cx="78" cy="175" rx="5" ry="3.4"/><ellipse cx="122" cy="175" rx="5" ry="3.4"/></g>`;
  return `<ellipse cx="78" cy="174" rx="15" ry="9.5" fill="${f}" ${o()}/><ellipse cx="122" cy="174" rx="15" ry="9.5" fill="${f}" ${o()}/>${pad}`;
}
function paws(sp) {
  const f = ART_CHARACTERS[sp].fur;
  return `<ellipse cx="86" cy="146" rx="10" ry="7.5" fill="${f}" ${o()}/><ellipse cx="114" cy="146" rx="10" ry="7.5" fill="${f}" ${o()}/>`;
}

// 捧書時兩隻爪子扶在書的左右兩側
function bookPaws(sp) {
  const f = ART_CHARACTERS[sp].fur;
  return `<ellipse cx="68" cy="146" rx="8.5" ry="10" fill="${f}" ${o()}/><ellipse cx="132" cy="146" rx="8.5" ry="10" fill="${f}" ${o()}/>`;
}

// ---------- 衣服（依共用身形繪製）----------
const TORSO = "M60 110 C52 136 54 166 68 172 L132 172 C146 166 148 136 140 110 C128 100 72 100 60 110 Z";
const SLEEVES = (fill) => `<path d="M64 116 C58 132 66 148 80 152 L94 146 C90 132 82 122 72 112 Z" fill="${fill}" ${o()}/><path d="M136 116 C142 132 134 148 120 152 L106 146 C110 132 118 122 128 112 Z" fill="${fill}" ${o()}/>`;
const clipTorso = (id, inner) => `<defs><clipPath id="${id}"><path d="${TORSO}"/></clipPath></defs><g clip-path="url(#${id})">${inner}</g>`;
const check = (col, step = 12) => Array.from({ length: 14 }, (_, i) => `<path d="M${40 + i * step} 100 V180" stroke="${col}" stroke-width="3.2" opacity=".5"/>`).join("") + [118, 132, 146, 160].map((y) => `<path d="M40 ${y} H160" stroke="${col}" stroke-width="3.2" opacity=".5"/>`).join("");

const OUTFITS = {
  yukata: () => `<path d="${TORSO}" fill="#AFC0DA" ${o()}/>` + clipTorso("cy", [[70, 132], [92, 160], [124, 138], [134, 164], [78, 166], [112, 124]].map(([x, y]) => `<g fill="#FBF7F0" opacity=".85">${[0, 72, 144, 216, 288].map((r) => `<ellipse cx="${x}" cy="${y - 3}" rx="2.2" ry="3" transform="rotate(${r} ${x} ${y})"/>`).join("")}</g><circle cx="${x}" cy="${y}" r="1.4" fill="#E3BE7A"/>`).join("")
    + `<rect x="40" y="148" width="120" height="12" fill="#5D6B8F"/><path d="M40 148 H160 M40 160 H160" stroke="${INK}" stroke-width="1.4" opacity=".5"/>`) +
    `<path d="M84 118 L100 146 L116 118" stroke="#FBF7F0" stroke-width="6" fill="none" stroke-linejoin="round"/><path d="M84 118 L100 146 L116 118" ${o(1.4)} fill="none"/><path d="M112 154 l10 -6 l2 12 z" fill="#5D6B8F" ${o(1.4)}/>` + SLEEVES("#AFC0DA"),
  coat: () => `<path d="${TORSO}" fill="#9BA98A" ${o()}/>` + clipTorso("cc", check("#76845F", 13)) +
    `<path d="M66 120 Q100 150 134 120" stroke="${INK}" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M66 120 Q100 150 134 120" stroke="#F0E4CF" stroke-width="10" fill="none" stroke-linecap="round"/>` +
    `<path d="M100 140 V172" ${o(1.6)}/>${[150, 162].map((y) => `<rect x="93" y="${y - 2.5}" width="14" height="5" rx="2.5" fill="#E8D8BC" ${o(1.2)}/>`).join("")}` + SLEEVES("#9BA98A"),
  sweater: () => `<path d="${TORSO}" fill="#EBDCC3" ${o()}/>` + clipTorso("cs", [72, 88, 112, 128].map((x) => `<path d="M${x} 120 c4 4 -4 8 0 12 c4 4 -4 8 0 12 c4 4 -4 8 0 12 c4 4 -4 8 0 12" stroke="#C9B08C" stroke-width="2.4" fill="none"/>`).join("") + `<rect x="40" y="163" width="120" height="10" fill="#DFCCAE"/>`) +
    `<path d="M74 122 Q100 138 126 122" stroke="#DFCCAE" stroke-width="7" fill="none" stroke-linecap="round"/>` + SLEEVES("#EBDCC3"),
  cape: () => `<path d="M58 114 C48 132 52 148 58 152 Q66 146 72 154 Q80 146 88 154 Q96 146 104 154 Q112 146 120 154 Q128 146 136 154 Q142 148 148 152 C152 140 152 126 142 114 C126 102 74 102 58 114 Z" fill="#EFCFB8" ${o()}/>` +
    `<defs><clipPath id="cpc"><path d="M58 114 C48 132 52 148 58 152 L148 152 C152 140 152 126 142 114 C126 102 74 102 58 114 Z"/></clipPath></defs><g clip-path="url(#cpc)">${check("#D79F82", 11)}</g>` +
    `<path d="M92 132 q-10 -6 -12 4 q10 4 12 -4 z M108 132 q10 -6 12 4 q-10 4 -12 -4 z" fill="#A9765A" ${o(1.3)}/><path d="M98 134 l-4 12 M102 134 l4 12" stroke="#A9765A" stroke-width="2.4" stroke-linecap="round"/><circle cx="100" cy="132" r="3" fill="#A9765A"/>`,
  vest: () => `<path d="M60 110 C52 136 54 166 68 172 L96 172 L96 126 Q84 118 72 108 Z" fill="#C9955F" ${o()}/><path d="M140 110 C148 136 146 166 132 172 L104 172 L104 126 Q116 118 128 108 Z" fill="#C9955F" ${o()}/>` +
    `<g stroke="#A97946" stroke-width="1.4" opacity=".7">${[66, 72, 78, 84, 90, 110, 116, 122, 128, 134].map((x) => `<path d="M${x} ${x < 100 ? 122 : 122} V168"/>`).join("")}</g>${[146, 158].map((y) => `<circle cx="92" cy="${y}" r="2.6" fill="#7A5233"/>`).join("")}<path d="M66 160 h14 v8 h-14 z" fill="#B8844F" ${o(1.2)}/>`,
  apron: () => `<path d="M78 124 H122 L126 170 Q100 176 74 170 Z" fill="#FBF8F2" ${o()}/><path d="M78 126 L68 108 M122 126 L132 108" ${o(2)}/><rect x="88" y="148" width="24" height="14" rx="3" fill="#F1E8DA" ${o(1.4)}/><path d="M74 140 H126" stroke="#E2D4C0" stroke-width="2"/>`,
  xmas: () => `<path d="${TORSO}" fill="#C46E62" ${o()}/>` + clipTorso("cx", `<path d="M40 136 l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6" stroke="#FBF7F0" stroke-width="3" fill="none"/>` +
    [[76, 154], [100, 158], [124, 154]].map(([x, y]) => `<path d="M${x} ${y - 9} l6 10 h-12 z" fill="#7E9A72"/><circle cx="${x}" cy="${y - 11}" r="1.6" fill="#E9C46A"/>`).join("") + `<rect x="40" y="164" width="120" height="9" fill="#B05F54"/>`) +
    `<path d="M74 122 Q100 138 126 122" stroke="#B05F54" stroke-width="7" fill="none" stroke-linecap="round"/>` + SLEEVES("#C46E62"),
  raincoat: () => `<path d="M48 104 C42 60 70 40 100 40 C130 40 158 60 152 104 C146 84 126 70 100 70 C74 70 54 84 48 104 Z" fill="#EBCB72" ${o()}/>` +
    `<path d="${TORSO}" fill="#EBCB72" ${o()}/><path d="M100 128 V172" ${o(1.6)}/>${[142, 156].map((y) => `<path d="M94 ${y} h12" stroke="#B89236" stroke-width="3.5" stroke-linecap="round"/>`).join("")}` + SLEEVES("#EBCB72"),
};
// 圍巾、暖桌被畫在頭的上層
const OVER_HEAD = {
  xscarf: () => `<path d="M60 118 Q100 142 140 118 L142 132 Q100 156 58 132 Z" fill="#FBF7F0" ${o()}/>` +
    `<path d="M66 121 q4 6 4 14 M80 128 q3 6 3 14 M96 131 q2 6 2 14 M112 130 q-1 6 -1 14 M126 125 q-2 6 -2 14" stroke="#D2584C" stroke-width="6" fill="none"/>` +
    `<path d="M116 140 l4 28 l15 -3 l-3 -30 z" fill="#FBF7F0" ${o()}/><path d="M117 147 l15 -2 M118 155 l15 -2 M119 163 l15 -2" stroke="#D2584C" stroke-width="4"/><path d="M121 168 v6 M127 167 v6 M133 166 v6" stroke="#D2584C" stroke-width="2" stroke-linecap="round"/>`,
  scarf: () => `<path d="M60 118 Q100 142 140 118 L142 132 Q100 156 58 132 Z" fill="#DA9466" ${o()}/><path d="M116 140 l4 28 l15 -3 l-3 -30 z" fill="#DA9466" ${o()}/>` +
    `<path d="M70 124 v12 M84 130 v12 M100 132 v12 M116 130 v12 M130 124 v12" stroke="#B4693F" stroke-width="1.8" opacity=".55"/><path d="M121 168 v6 M127 167 v6 M133 166 v6" ${o(1.6)}/>`,
  kotatsu: () => `<path d="M14 196 L24 150 H176 L186 196 Z" fill="#DDA090" ${o()}/>` + Array.from({ length: 7 }, (_, i) => `<path d="M${36 + i * 22} 152 L${30 + i * 23} 194" stroke="#B9776A" stroke-width="3" opacity=".45"/>`).join("") +
    `<path d="M22 172 H178" stroke="#B9776A" stroke-width="3" opacity=".45"/><rect x="10" y="140" width="180" height="12" rx="4" fill="#C49A70" ${o()}/><circle cx="158" cy="132" r="8" fill="#E39A57" ${o(1.6)}/><path d="M158 124 l3 -4" stroke="#7E9A72" stroke-width="3" stroke-linecap="round"/>`,
};

// ---------- 頭飾 ----------
// poke：貓、兔的耳朵會從這頂帽子穿出
const HATS = {
  straw: { poke: true, svg: `<ellipse cx="100" cy="60" rx="60" ry="13" fill="#E9CF96" ${o()}/><path d="M68 60 C68 26 132 26 132 60 Z" fill="#E9CF96" ${o()}/><path d="M69 50 Q100 56 131 50 L131 58 Q100 64 69 58 Z" fill="#93ABC6"/><path d="M128 54 q14 -8 14 4 q-10 4 -14 -4 z M128 54 q10 10 2 14" fill="#93ABC6" ${o(1.4)}/><path d="M76 40 q24 -6 48 0" stroke="#CFAF6E" stroke-width="1.4" fill="none"/>` },
  strawberry: { poke: false, svg: `<path d="M54 74 C50 26 150 26 146 74 Q100 84 54 74 Z" fill="#D97B72" ${o()}/>${[[72, 56], [88, 44], [106, 42], [124, 48], [134, 62], [80, 68], [100, 60], [118, 66]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.8" ry="2.8" fill="#F6E3A8"/>`).join("")}<path d="M84 34 q16 -4 32 0 l-6 6 l-10 -4 l-10 4 z" fill="#8EAE7C" ${o(1.6)}/><path d="M100 30 v-8" ${o(2.4)}/>` },
  party: { poke: false, svg: `<path d="M74 66 L104 6 L128 66 Z" fill="#8FB8DE" ${o()}/><path d="M82 50 L118 46 M90 34 L113 32 M97 20 L108 19" stroke="#F3D36B" stroke-width="4"/><circle cx="104" cy="6" r="6" fill="#E98478" ${o(1.4)}/><path d="M72 66 Q101 74 130 66" stroke="${INK}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M72 66 Q101 74 130 66" stroke="#F3D36B" stroke-width="4.4" fill="none" stroke-linecap="round"/>` },
  starglasses: { poke: false, svg: `${[84, 116].map((x) => `<path d="M${x} 82 l3.6 7.4 l8.2 1.2 l-5.9 5.7 l1.4 8.1 l-7.3 -3.8 l-7.3 3.8 l1.4 -8.1 l-5.9 -5.7 l8.2 -1.2 z" fill="#F3D36B" fill-opacity=".75" stroke="#C99A3A" stroke-width="2"/>`).join("")}<path d="M95 94 q5 -3 10 0" stroke="#C99A3A" stroke-width="2" fill="none"/>` },
  santa: { poke: false, svg: `<path d="M54 70 C58 34 104 20 152 26 C140 42 142 56 146 70 Z" fill="#D2584C" ${o()}/><path d="M86 40 C104 30 124 26 140 28" stroke="#E98478" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/><path d="M52 70 Q100 82 148 70" stroke="${INK}" stroke-width="14" fill="none" stroke-linecap="round"/><path d="M52 70 Q100 82 148 70" stroke="#FBF7F0" stroke-width="11" fill="none" stroke-linecap="round"/><circle cx="154" cy="27" r="9" fill="#FBF7F0" ${o()}/>` },
  nightcap: { poke: false, svg: `<path d="M54 70 C58 34 104 22 150 22 C136 40 140 54 146 70 Z" fill="#93A6C8" ${o()}/>${[[80, 50], [104, 40], [126, 52], [96, 62]].map(([x, y]) => `<path d="M${x} ${y - 4} l1.2 2.8 l3 .3 l-2.3 2 l.7 3 l-2.6 -1.5 l-2.6 1.5 l.7 -3 l-2.3 -2 l3 -.3 z" fill="#F3DE9C"/>`).join("")}<path d="M52 70 Q100 82 148 70" stroke="${INK}" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M52 70 Q100 82 148 70" stroke="#FBF7F0" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="152" cy="22" r="8" fill="#FBF7F0" ${o()}/>` },
  beret: { poke: true, svg: `<path d="M58 60 C58 36 142 34 144 58 C130 66 70 68 58 60 Z" fill="#A06E4B" ${o()}/><path d="M98 36 q2 -8 8 -9" ${o(2.6)} fill="none"/>` },
  earmuffs: { poke: false, svg: `<path d="M54 96 C52 40 148 40 146 96" stroke="${INK}" stroke-width="7" fill="none"/><path d="M54 96 C52 40 148 40 146 96" stroke="#C9A389" stroke-width="4.4" fill="none"/>${[52, 148].map((x) => `<circle cx="${x}" cy="98" r="15" fill="#F3E8D8" ${o()}/><path d="M${x - 8} 92 q4 -4 8 0 q4 -4 8 0 M${x - 9} 102 q4 4 9 0 q4 4 9 0" stroke="#D9C8B0" stroke-width="1.4" fill="none"/>`).join("")}` },
  glasses: { poke: false, svg: `<circle cx="84" cy="95" r="11" fill="#fff" fill-opacity=".25" stroke="#6E5A4C" stroke-width="2.2"/><circle cx="116" cy="95" r="11" fill="#fff" fill-opacity=".25" stroke="#6E5A4C" stroke-width="2.2"/><path d="M95 94 q5 -3 10 0" stroke="#6E5A4C" stroke-width="2" fill="none"/>` },
  chef: { poke: false, svg: `${[[78, 38, 15], [100, 30, 17], [122, 38, 15]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#FFFDF8" ${o()}/>`).join("")}<path d="M66 44 H134 V64 Q100 70 66 64 Z" fill="#FFFDF8" ${o()}/><path d="M66 56 Q100 62 134 56" stroke="#E6DCCD" stroke-width="2" fill="none"/>` },
  witch: { poke: true, svg: `<ellipse cx="100" cy="62" rx="58" ry="12" fill="#6F648A" ${o()}/><path d="M72 62 C80 40 96 16 126 6 C112 24 122 40 128 62 Z" fill="#6F648A" ${o()}/><path d="M74 54 Q100 60 127 54 L128 62 Q100 68 73 62 Z" fill="#D9B45E"/><circle cx="126" cy="6" r="3" fill="#E9C46A"/>` },
  antlers: { poke: false, svg: `<path d="M56 92 C54 46 146 46 144 92" stroke="${INK}" stroke-width="6" fill="none"/><path d="M56 92 C54 46 146 46 144 92" stroke="#B9946E" stroke-width="3.6" fill="none"/>
    ${[["M72 54 C66 38 60 30 52 26 M64 40 L52 40 M62 34 L66 22", "L"], ["M128 54 C134 38 140 30 148 26 M136 40 L148 40 M138 34 L134 22", "R"]].map(([d]) => `<path d="${d}" stroke="${INK}" stroke-width="7.4" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#A67C5A" stroke-width="4.6" fill="none" stroke-linecap="round"/>`).join("")}<circle cx="90" cy="52" r="3.4" fill="#C9564B"/><circle cx="96" cy="50" r="3.4" fill="#C9564B"/><path d="M84 52 q-4 -6 4 -6 M102 50 q6 -4 4 4" fill="#7E9A72"/>` },
  crown: { poke: false, svg: `<path d="M74 58 L72 28 L86 42 L100 22 L114 42 L128 28 L126 58 Z" fill="#E6C46E" ${o()}/><path d="M74 52 H126" stroke="#C9A24A" stroke-width="2"/><circle cx="100" cy="46" r="3.6" fill="#D9776B"/><circle cx="72" cy="28" r="2.6" fill="#E6C46E" ${o(1.2)}/><circle cx="128" cy="28" r="2.6" fill="#E6C46E" ${o(1.2)}/><circle cx="100" cy="22" r="2.6" fill="#E6C46E" ${o(1.2)}/>` },
  watermelon: { poke: true, svg: `<path d="M60 66 C58 34 142 34 140 66 Z" fill="#E28A80" ${o()}/>${[[80, 52], [100, 44], [120, 52], [90, 60], [110, 60]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.8" ry="3" fill="#4A433E"/>`).join("")}<path d="M52 66 Q100 80 148 66 L144 76 Q100 88 56 76 Z" fill="#8EAE7C" ${o()}/><path d="M60 70 Q100 82 140 70" stroke="#C9DDB8" stroke-width="2" fill="none"/>` },
  sakura: { poke: false, svg: `<g transform="translate(132 64)">${[0, 72, 144, 216, 288].map((r) => `<ellipse cx="0" cy="-6" rx="5" ry="6.5" transform="rotate(${r})" fill="#F2C4C4" ${o(1.3)}/>`).join("")}<circle r="2.6" fill="#E3BE7A"/></g>` },
  glasses3d: { poke: false, svg: `<path d="M66 86 H134 V104 H108 L104 98 H96 L92 104 H66 Z" fill="#FBF7F0" ${o()}/><rect x="72" y="89" width="20" height="12" rx="2" fill="#E28A80" opacity=".85"/><rect x="108" y="89" width="20" height="12" rx="2" fill="#93ABC6" opacity=".85"/>` },
};

// ---------- 手持物（握在右爪 114,146 附近；之後會再畫爪子蓋在上面）----------
const PROPS = {
  tea: `<path d="M118 132 H146 L143 152 Q132 158 121 152 Z" fill="#FBF7F0" ${o()}/><path d="M146 136 q9 0 8 7 q-1 6 -9 6" ${o(2)} fill="none"/><ellipse cx="132" cy="133" rx="14" ry="3.4" fill="#C9A27A"/><path d="M128 126 q-4 -6 0 -12 M136 126 q-4 -6 0 -12" stroke="#D8CEC2" stroke-width="2" fill="none" stroke-linecap="round"/><ellipse cx="132" cy="157" rx="18" ry="3.6" fill="#F1E8DA" ${o(1.6)}/>`,
  cocoa: `<rect x="118" y="128" width="26" height="26" rx="6" fill="#B98B66" ${o()}/><path d="M144 134 q9 0 8 7 q-1 6 -8 6" ${o(2)} fill="none"/><ellipse cx="131" cy="129" rx="12" ry="3" fill="#7A5540"/><rect x="124" y="123" width="7" height="7" rx="2" fill="#FBF7F0" ${o(1.2)}/><rect x="132" y="125" width="6" height="6" rx="2" fill="#FBF7F0" ${o(1.2)}/>`,
  onigiri: `<path d="M130 114 C138 116 152 140 148 150 C144 158 116 158 112 150 C108 140 122 116 130 114 Z" fill="#FFFDF8" ${o()}/><rect x="121" y="140" width="18" height="15" rx="3" fill="#5E6B57"/>`,
  dango: `<path d="M112 160 L150 104" stroke="#B48A60" stroke-width="3" stroke-linecap="round"/><circle cx="142" cy="116" r="8" fill="#F0C2C4" ${o(1.8)}/><circle cx="133" cy="129" r="8" fill="#FBF7F0" ${o(1.8)}/><circle cx="124" cy="142" r="8" fill="#B5CC9F" ${o(1.8)}/>`,
  book: `<path d="M68 122 Q84 116 99 126 L99 132 Q84 124 68 128 Z M132 122 Q116 116 101 126 L101 132 Q116 124 132 128 Z" fill="#FFFDF8" ${o(1.6)}/>
    <path d="M66 126 L98 132 L98 162 L66 156 Z" fill="#C98F7A" ${o()}/><path d="M134 126 L102 132 L102 162 L134 156 Z" fill="#C98F7A" ${o()}/>
    <path d="M98 132 Q100 130 102 132 L102 162 Q100 164 98 162 Z" fill="#A9705E" ${o(1.6)}/>
    <path d="M108 140 L126 137 M108 146 L122 144" stroke="#F3DCC8" stroke-width="2.6" stroke-linecap="round"/><path d="M118 150 l3 -3 l3 3 l-3 3 z" fill="#F3DCC8"/>`,
  balloon: `<path d="M116 146 C124 120 140 96 146 62" stroke="${INK}" stroke-width="1.4" fill="none"/><path d="M146 64 C124 52 128 22 146 32 C164 22 168 52 146 64 Z" fill="#EDA6A6" ${o()}/><path d="M138 34 q-4 4 -2 10" stroke="#FBF7F0" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
  pillow: `<path d="M70 130 Q68 120 80 121 Q100 116 120 121 Q132 120 130 130 Q133 146 130 160 Q132 170 120 168 Q100 172 80 168 Q68 170 70 160 Q67 146 70 130 Z" fill="#DCE3EC" ${o()}/><path d="M84 138 q16 8 32 0" stroke="#AEB9CB" stroke-width="1.6" fill="none"/>`,
  potato: `<path d="M118 126 L146 122 L150 158 L120 160 Z" fill="#E9D6B6" ${o()}/><path d="M124 126 C120 110 140 102 146 114 C148 122 140 126 132 126" fill="#9C6B8F" ${o(1.8)}/><path d="M128 118 q6 -6 14 -2" stroke="#E9C46A" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M122 134 h24" stroke="#CDB894" stroke-width="1.4"/>`,
  ramune: `<path d="M128 104 h10 v8 q8 6 8 16 v26 q0 6 -6 6 h-14 q-6 0 -6 -6 v-26 q0 -10 8 -16 z" fill="#CFE6EE" ${o()}/><circle cx="133" cy="124" r="4.5" fill="#EAF5F8" ${o(1.4)}/><rect x="123" y="134" width="20" height="10" rx="2" fill="#9CC1D6"/>`,
  popcorn: `<path d="M116 128 H150 L145 162 H121 Z" fill="#FBF7F0" ${o()}/><path d="M124 128 L127 162 M133 128 L133 162 M142 128 L139 162" stroke="#D9776B" stroke-width="4"/>${[[120, 124], [128, 118], [137, 121], [146, 124], [132, 112], [142, 114]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.6" fill="#FBF1D8" ${o(1.4)}/>`).join("")}`,
  lantern: `<path d="M134 102 v-8 M126 94 h16" ${o(2)}/><path d="M126 106 h16 l3 8 v22 l-3 8 h-16 l-3 -8 v-22 z" fill="#E7B08C" ${o()}/><rect x="127" y="114" width="14" height="22" rx="3" fill="#F6E2A4"/><circle cx="134" cy="125" r="12" fill="#F6E2A4" opacity=".35"/><path d="M126 144 h16 v6 h-16 z" fill="#C98A68" ${o(1.6)}/>`,
  camera: `<rect x="114" y="128" width="40" height="26" rx="5" fill="#E9E1D3" ${o()}/><rect x="114" y="128" width="40" height="8" rx="3" fill="#8C7464"/><circle cx="134" cy="143" r="9" fill="#5E5650" ${o(1.6)}/><circle cx="134" cy="143" r="4.5" fill="#8EA2B6"/><rect x="142" y="123" width="8" height="5" rx="1.5" fill="#8C7464"/>`,
  cake: `<ellipse cx="134" cy="156" rx="20" ry="4.6" fill="#FBF7F0" ${o(1.6)}/><path d="M118 152 L118 136 L150 128 L150 152 Z" fill="#FBEFD9" ${o()}/><path d="M118 144 L150 137" stroke="#E79C9C" stroke-width="3.6"/><path d="M118 136 L150 128 L140 124 Z" fill="#FBF7F0" ${o(1.6)}/><path d="M140 124 c-2 -8 8 -10 8 -2 c0 4 -6 6 -8 2 z" fill="#D9776B" ${o(1.4)}/>`,
};

// ---------- 底座（畫在角色後面）----------
const BASES = {
  cushion: `<path d="M30 170 Q28 156 44 158 H156 Q172 156 170 170 Q172 188 156 188 H44 Q28 188 30 170 Z" fill="#D9A794" ${o()}/><path d="M44 166 H156" stroke="#C48F7C" stroke-width="1.6"/><circle cx="100" cy="174" r="3" fill="#C48F7C"/>`,
  campfire: `<g transform="translate(-6 0)"><path d="M10 186 L44 174 M14 174 L46 186" stroke="${INK}" stroke-width="8.4" stroke-linecap="round"/><path d="M10 186 L44 174 M14 174 L46 186" stroke="#A67C5A" stroke-width="5.6" stroke-linecap="round"/><path d="M28 176 C14 166 20 150 28 140 C30 152 40 152 38 162 C44 158 44 150 42 146 C52 158 46 172 28 176 Z" fill="#EBA56A" ${o(1.8)}/><path d="M29 172 C24 166 26 158 30 154 C32 160 36 162 34 168 Z" fill="#F6DA8A"/></g>`,
  snowbunny: `<g transform="translate(-4 0)"><path d="M10 184 C8 166 22 158 38 160 C54 162 58 176 54 184 Z" fill="#FBFCFE" ${o()}/><circle cx="24" cy="172" r="1.8" fill="#D9776B"/><circle cx="34" cy="171" r="1.8" fill="#D9776B"/><path d="M22 160 c-6 -10 0 -14 4 -6 M34 160 c2 -10 8 -8 4 0" fill="#9CB88A" ${o(1.3)}/></g>`,
};


// ---------- 1.4 補齊的配件 ----------
const heart = (cx, cy, r, fill, w = 1.8) => `<path d="M${cx} ${cy + r * 0.9} C${cx - r * 1.6} ${cy - r * 0.2} ${cx - r * 0.8} ${cy - r * 1.5} ${cx} ${cy - r * 0.5} C${cx + r * 0.8} ${cy - r * 1.5} ${cx + r * 1.6} ${cy - r * 0.2} ${cx} ${cy + r * 0.9} Z" fill="${fill}" ${o(w)}/>`;
const band = (col) => `<path d="M54 92 C52 40 148 40 146 92" stroke="${INK}" stroke-width="7" fill="none"/><path d="M54 92 C52 40 148 40 146 92" stroke="${col}" stroke-width="4.4" fill="none"/>`;
const spring = (x1, y1, x2, y2) => `<path d="M${x1} ${y1} Q${x1 - 6} ${(y1 + y2) / 2} ${x2} ${y2}" stroke="${INK}" stroke-width="1.8" fill="none"/>`;
const mug = (x, y) => `<rect x="${x - 8}" y="${y - 9}" width="15" height="18" rx="3" fill="#EDC56A" ${o(1.6)}/><path d="M${x + 7} ${y - 5} q6 0 6 5 q0 5 -6 5" ${o(1.6)} fill="none"/><path d="M${x - 9} ${y - 9} q4 -6 8 -2 q4 -5 8 2 z" fill="#FFFDF8" ${o(1.4)}/>`;
Object.assign(HATS, {
  cherry: { poke: false, svg: `<path d="M54 70 C50 28 150 28 146 70 Q100 80 54 70 Z" fill="#F4D3CE" ${o()}/><path d="M60 64 Q100 74 140 64" stroke="#E9B8B2" stroke-width="2.4" fill="none"/>${[[76, 50], [102, 40], [124, 52], [92, 60]].map(([x, y]) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map((r) => `<ellipse cx="0" cy="-3.6" rx="2.6" ry="3.6" transform="rotate(${r})" fill="#EDA9A9"/>`).join("")}<circle r="1.4" fill="#E3BE7A"/></g>`).join("")}<path d="M100 32 q2 -8 9 -9" ${o(2.2)} fill="none"/><path d="M104 26 q6 -6 11 -1 q-6 4 -11 1 z" fill="#9CB88A" ${o(1.3)}/>` },
  hearts: { poke: false, svg: band("#E7A3A3") + spring(84, 52, 80, 30) + spring(116, 52, 122, 30) + heart(80, 26, 9, "#E58C8C") + heart(122, 26, 9, "#E58C8C") },
  redpacket: { poke: true, svg: `<path d="M60 62 C60 32 140 32 140 62 C126 68 74 68 60 62 Z" fill="#C9564B" ${o()}/><path d="M61 56 Q100 64 139 56 L140 62 Q100 70 60 62 Z" fill="#E3BE6A"/><circle cx="100" cy="32" r="5" fill="#E3BE6A" ${o(1.6)}/><rect x="91" y="38" width="18" height="18" rx="2" transform="rotate(45 100 47)" fill="#E3BE6A" ${o(1.4)}/><text x="100" y="52" text-anchor="middle" font-size="11" font-weight="700" fill="#A9423A" font-family="serif">福</text>` },
  croissant: { poke: false, svg: `<g transform="rotate(-18 132 62)"><path d="M112 66 C114 48 150 46 154 64 C148 60 140 58 132 60 C124 58 118 62 112 66 Z" fill="#E2B26E" ${o(1.8)}/><path d="M122 54 q3 4 2 9 M132 51 q2 5 0 9 M142 52 q0 5 -2 9" stroke="#B9853F" stroke-width="1.6" fill="none"/></g>` },
  headlamp: { poke: false, svg: `<path d="M54 74 Q100 50 146 74" stroke="${INK}" stroke-width="8" fill="none"/><path d="M54 74 Q100 50 146 74" stroke="#7E9A72" stroke-width="5.2" fill="none"/><path d="M100 60 L72 20 L128 20 Z" fill="#F6E2A4" opacity=".35"/><rect x="88" y="50" width="24" height="18" rx="6" fill="#A0A9B4" ${o()}/><circle cx="100" cy="59" r="6" fill="#F6E2A4" ${o(1.6)}/>` },
  whale: { poke: false, svg: `<path d="M54 72 C48 30 118 18 144 50 C152 44 160 38 166 30 C168 46 162 58 150 66 Q100 82 54 72 Z" fill="#9DB8CF" ${o()}/><path d="M58 70 Q100 80 148 66 Q100 92 58 70 Z" fill="#E4EDF2"/><circle cx="72" cy="56" r="2.6" fill="#4A433E"/><ellipse cx="78" cy="64" rx="4" ry="2" fill="#EBB2A6" opacity=".7"/><path d="M98 30 q-6 -10 -2 -16 M98 30 q2 -10 8 -14 M98 30 q-10 -4 -14 -10" stroke="#9DB8CF" stroke-width="2.6" fill="none" stroke-linecap="round"/>` },
  cheers: { poke: false, svg: band("#D9A76E") + spring(84, 52, 80, 32) + spring(116, 52, 122, 32) + mug(78, 26) + mug(120, 26) },
});
Object.assign(PROPS, {
  basket: `<path d="M122 132 C120 108 150 108 148 132" stroke="${INK}" stroke-width="6" fill="none"/><path d="M122 132 C120 108 150 108 148 132" stroke="#C9A06A" stroke-width="3.4" fill="none"/><path d="M118 130 L132 122 L152 130 Z" fill="#F3D6CF" ${o(1.4)}/><path d="M114 132 H156 L151 160 H119 Z" fill="#D9B27C" ${o()}/><path d="M116 141 H154 M118 150 H152 M126 132 L126 160 M135 132 V160 M144 132 L144 160" stroke="#B48A55" stroke-width="1.4" opacity=".8"/>`,
  fan: `<path d="M120 156 L132 128" stroke="${INK}" stroke-width="6.4" stroke-linecap="round"/><path d="M120 156 L132 128" stroke="#C9A06A" stroke-width="3.6" stroke-linecap="round"/><circle cx="138" cy="114" r="20" fill="#FBF7F0" ${o()}/><path d="M122 120 q8 -6 16 0 t16 0" stroke="#93ABC6" stroke-width="2.4" fill="none"/><path d="M132 108 c4 -6 12 -4 12 2 c0 5 -8 7 -12 2 l-4 4 l1 -8 z" fill="#E28A80"/>`,
  chestnut: `<path d="M120 128 Q114 160 136 160 Q158 160 152 128 Z" fill="#E8D5B5" ${o()}/>${[[128, 124], [138, 120], [146, 126]].map(([x, y]) => `<path d="M${x - 6} ${y + 4} C${x - 7} ${y - 6} ${x + 7} ${y - 6} ${x + 6} ${y + 4} Z" fill="#8F5E3D" ${o(1.4)}/>`).join("")}<path d="M118 130 Q136 136 154 130" stroke="#A9765A" stroke-width="3" fill="none"/><path d="M146 133 l6 9 M148 133 l-1 10" stroke="#A9765A" stroke-width="2" stroke-linecap="round"/>`,
  choco: heart(136, 140, 13, "#C9564B", 2.2) + `<path d="M136 124 V158" stroke="#F3D6A0" stroke-width="3"/><path d="M136 128 q-8 -8 -10 -2 q4 4 10 2 q8 -8 10 -2 q-4 4 -10 2 z" fill="#F3D6A0" ${o(1.3)}/>`,
  sparkler: `<path d="M128 160 L144 116" stroke="#8B7A6A" stroke-width="3" stroke-linecap="round"/><g class="spark">${Array.from({ length: 10 }, (_, k) => { const a = (k / 10) * Math.PI * 2, r = k % 2 ? 9 : 14; return `<path d="M145 113 l${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}" stroke="${k % 3 ? "#F3D36B" : "#F7A07A"}" stroke-width="2" stroke-linecap="round"/>`; }).join("")}<circle cx="145" cy="113" r="4" fill="#FFF3C4"/></g>`,
  gift: `<rect x="116" y="128" width="34" height="30" rx="3" fill="#C46E62" ${o()}/><rect x="114" y="124" width="38" height="9" rx="2" fill="#D9887A" ${o(1.6)}/><path d="M133 124 V158" stroke="#7E9A72" stroke-width="5"/><path d="M133 124 q-12 -12 -14 -2 q4 4 14 2 q12 -12 14 -2 q-4 4 -14 2 z" fill="#7E9A72" ${o(1.4)}/>`,
  ingot: `<path d="M124 142 C122 126 146 126 146 142 Z" fill="#E9C46A" ${o()}/><path d="M112 138 Q135 152 158 138 L152 156 Q135 164 118 156 Z" fill="#E3B653" ${o()}/><path d="M128 134 q6 -4 12 0" stroke="#FBEBB8" stroke-width="2" fill="none"/>`,
  latte: `<path d="M118 132 H148 L145 152 Q133 158 121 152 Z" fill="#FBF7F0" ${o()}/><path d="M148 136 q9 0 8 7 q-1 6 -9 6" ${o(2)} fill="none"/><ellipse cx="133" cy="133" rx="15" ry="3.6" fill="#C9A27A"/><path d="M133 136 c-4 -3 -4 -6 0 -4 c4 -2 4 1 0 4 z" fill="#FBF7F0"/><ellipse cx="133" cy="157" rx="19" ry="3.6" fill="#F1E8DA" ${o(1.6)}/>`,
  polaroid: `<rect x="114" y="124" width="40" height="32" rx="7" fill="#F3D8D2" ${o()}/><rect x="114" y="124" width="40" height="9" rx="4" fill="#FBF7F0" ${o(1.4)}/><circle cx="134" cy="143" r="10" fill="#5E5650" ${o(1.6)}/><circle cx="134" cy="143" r="5" fill="#8EA2B6"/><rect x="144" y="127" width="6" height="4" rx="1.5" fill="#E28A80"/><path d="M120 156 h28 v6 h-28 z" fill="#FFFDF8" ${o(1.2)}/>`,
  takoyaki: `<path d="M134 146 L150 112" stroke="#C9A06A" stroke-width="2.4" stroke-linecap="round"/>${[[124, 136], [136, 132], [146, 138]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" fill="#D39A5B" ${o(1.6)}/><path d="M${x - 5} ${y - 2} q5 -4 10 0" stroke="#7A4E32" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="${x + 2}" cy="${y - 5}" r="1" fill="#7E9A72"/>`).join("")}<path d="M112 140 H158 L150 158 H120 Z" fill="#F3E6CF" ${o()}/><path d="M112 140 H158" stroke="#C46E62" stroke-width="2.4"/>`,
});
OUTFITS.ghost = () => `<path d="M56 110 C46 130 50 160 54 168 Q62 160 70 170 Q78 160 86 170 Q94 160 102 170 Q110 160 118 170 Q126 160 134 170 Q142 160 148 168 C152 156 154 130 144 110 C128 98 72 98 56 110 Z" fill="#FFFDF8" ${o()}/><path d="M70 130 q6 16 2 34 M130 128 q-4 18 0 36" stroke="#E6DCCD" stroke-width="2" fill="none"/><ellipse cx="88" cy="146" rx="2.6" ry="3.4" fill="#4A433E" opacity=".8"/><ellipse cx="112" cy="146" rx="2.6" ry="3.4" fill="#4A433E" opacity=".8"/><path d="M96 154 q4 3 8 0" stroke="#4A433E" stroke-width="1.6" fill="none" opacity=".8"/>`;
Object.assign(BASES, {
  tent: `<path d="M24 184 L100 40 L176 184 Z" fill="#E9D3AE" ${o()}/><path d="M100 40 L78 184 M100 40 L122 184" stroke="#CDB487" stroke-width="2"/><path d="M78 184 L100 96 L122 184 Z" fill="#B9946E" opacity=".55"/><path d="M100 40 l-6 -12 M100 40 l8 -10" ${o(2)}/><path d="M108 30 l14 4 l-12 6 z" fill="#C87A68" ${o(1.3)}/>`,
  tatami: `<path d="M22 166 H178 L190 192 H10 Z" fill="#D9D3A2" ${o()}/><path d="M22 166 H178 L180 171 H20 Z M14 186 H186 L190 192 H10 Z" fill="#7E9A72"/>${[40, 64, 88, 112, 136, 160].map((x) => `<path d="M${x} 172 L${x + (x - 100) * 0.08} 186" stroke="#C4BD86" stroke-width="1.2"/>`).join("")}`,
  leaves: `<path d="M10 192 C14 170 40 164 60 170 C80 160 120 160 140 170 C160 164 186 170 190 192 Z" fill="#E2A766" ${o()}/>${[[30, 180, "#D17E52"], [56, 174, "#E9C46A"], [150, 176, "#D17E52"], [172, 182, "#B9853F"], [18, 188, "#E9C46A"], [184, 188, "#D17E52"]].map(([x, y, c]) => `<path d="M${x - 7} ${y} q7 -9 14 0 q-7 9 -14 0 z" fill="${c}" ${o(1.3)}/><path d="M${x - 7} ${y} h14" stroke="${INK}" stroke-width="1" opacity=".5"/>`).join("")}`,
  sofa: `<path d="M26 150 V108 Q26 92 44 92 H156 Q174 92 174 108 V150 Z" fill="#D9A196" ${o()}/><path d="M60 100 q4 30 0 48 M140 100 q-4 30 0 48 M100 98 v50" stroke="#C48A7E" stroke-width="2" fill="none"/><rect x="12" y="122" width="30" height="56" rx="12" fill="#D9A196" ${o()}/><rect x="158" y="122" width="30" height="56" rx="12" fill="#D9A196" ${o()}/><path d="M38 150 H162 V176 Q100 184 38 176 Z" fill="#E6B5AA" ${o()}/><path d="M26 182 v8 M174 182 v8" ${o(3)}/>`,
});

// ---------- 2.21 小島新春限定 ----------
Object.assign(HATS, {
  tiger: { poke: false, svg: `${[70, 130].map((x) => `<circle cx="${x}" cy="40" r="11" fill="#F0A24E" ${o()}/><circle cx="${x}" cy="41" r="5.5" fill="#F7C9A8"/>`).join("")}<path d="M56 74 C52 30 148 30 144 74 Q100 84 56 74 Z" fill="#F0A24E" ${o()}/>
    ${[[66, 60, 8], [76, 46, 10], [124, 46, -10], [134, 60, -8]].map(([x, y, r]) => `<path d="M${x} ${y} l${r} 4" stroke="#5A3A20" stroke-width="3" stroke-linecap="round"/>`).join("")}
    <path d="M91 48 h18 M91 55 h18 M91 62 h18 M100 48 v14" stroke="#5A3A20" stroke-width="2.6" stroke-linecap="round"/><path d="M58 70 Q100 80 142 70" stroke="#FBF7F0" stroke-width="5" fill="none" stroke-linecap="round"/>` },
  mandarin: { poke: true, svg: `<path d="M58 70 C54 28 146 28 142 70 Q100 80 58 70 Z" fill="#F3A03C" ${o()}/>${[[76, 54], [92, 44], [110, 46], [126, 56], [100, 62], [84, 64], [118, 64]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.3" fill="#D9802A"/>`).join("")}
    <path d="M100 32 v-8" stroke="#7A5A3A" stroke-width="3" stroke-linecap="round"/><path d="M100 26 q14 -12 24 -2 q-12 10 -24 2 z" fill="#7E9A63" ${o(1.6)}/><path d="M100 28 q-12 -10 -20 -2 q10 8 20 2 z" fill="#8FAE72" ${o(1.6)}/><ellipse cx="80" cy="44" rx="8" ry="4" fill="#FBD08A" opacity=".7" transform="rotate(-24 80 44)"/>` },
  plum: { poke: false, svg: `<g transform="translate(132 64)">${[0, 72, 144, 216, 288].map((r) => `<circle cx="0" cy="-6.5" r="5.4" transform="rotate(${r})" fill="#D9484F" ${o(1.3)}/>`).join("")}<circle r="3" fill="#F3D36B"/>${[0, 72, 144, 216, 288].map((r) => `<path d="M0 0 L0 -4" transform="rotate(${r + 36})" stroke="#F3D36B" stroke-width="1"/>`).join("")}</g><g transform="translate(146 80) scale(.6)">${[0, 72, 144, 216, 288].map((r) => `<circle cx="0" cy="-6.5" r="5.4" transform="rotate(${r})" fill="#E98478" ${o(1.6)}/>`).join("")}<circle r="3" fill="#F3D36B"/></g>` },
});
OUTFITS.redcape = () => `<path d="M58 114 C48 132 52 158 60 166 Q100 176 140 166 C148 158 152 132 142 114 C126 102 74 102 58 114 Z" fill="#C9302C" ${o()}/>` +
  `<path d="M70 124 q30 18 60 0 M66 146 q34 14 68 0" stroke="#A92820" stroke-width="2" fill="none" opacity=".6"/>` +
  [62, 74, 86, 100, 114, 126, 138].map((x, i) => `<circle cx="${x}" cy="${168 - Math.abs(x - 100) * 0.06}" r="7" fill="#FBF7F0" ${o(1.4)}/>`).join("") +
  `<path d="M64 116 Q100 140 136 116" stroke="${INK}" stroke-width="14" fill="none" stroke-linecap="round"/><path d="M64 116 Q100 140 136 116" stroke="#FBF7F0" stroke-width="11" fill="none" stroke-linecap="round"/>` +
  `<circle cx="94" cy="134" r="4" fill="#E9C46A" ${o(1.3)}/><circle cx="106" cy="134" r="4" fill="#E9C46A" ${o(1.3)}/><path d="M98 134 h4" stroke="#E9C46A" stroke-width="2"/>`;
OVER_HEAD.tyscarf = () => `<path d="M60 118 Q100 142 140 118 L142 132 Q100 156 58 132 Z" fill="#D9484F" ${o()}/><path d="M116 140 l4 28 l15 -3 l-3 -30 z" fill="#D9484F" ${o()}/>` +
  `<path d="M70 126 q30 14 60 0" stroke="#F3D36B" stroke-width="2" fill="none" stroke-dasharray="4 4"/>` +
  [[121, 176], [128, 178], [135, 175]].map(([x, y]) => `<path d="M${x} ${y - 8} v4" stroke="${INK}" stroke-width="1.2"/><circle cx="${x}" cy="${y}" r="4.6" fill="#FFFDF8" ${o(1.3)}/>`).join("");
Object.assign(PROPS, {
  ingotbag: `<path d="M124 126 q10 -16 20 0" stroke="${INK}" stroke-width="3" fill="none"/><path d="M118 128 h32 l4 26 q-20 8 -40 0 z" fill="#C9302C" ${o()}/><path d="M118 128 q16 8 32 0" stroke="#E9C46A" stroke-width="3" fill="none"/>
    <path d="M128 146 C127 138 141 138 140 146 Z" fill="#F3D36B" ${o(1.3)}/><path d="M122 144 Q134 152 146 144 L143 152 Q134 156 125 152 Z" fill="#E9C46A" ${o(1.3)}/>`,
  mousecharm: `<path d="M132 112 v8" stroke="#C9302C" stroke-width="2.4"/><circle cx="132" cy="111" r="3" fill="#C9302C"/><rect x="120" y="120" width="26" height="36" rx="5" fill="#E9C46A" ${o()}/>
    ${[126, 140].map((x) => `<circle cx="${x}" cy="132" r="4.4" fill="#C9C0B6" ${o(1)}/><circle cx="${x - (x < 133 ? 3 : -3)}" cy="128" r="2" fill="#C9C0B6"/>`).join("")}
    <path d="M133 150 l-5 -5 a3 3 0 0 1 5 -4 a3 3 0 0 1 5 4 z" fill="#D9584C"/><path d="M128 158 l-2 8 M138 158 l2 8" stroke="#C9302C" stroke-width="2"/>`,
});

// ---------- App 配件 id → 圖層 ----------
const APP_ART = {
  headwear_glasses: "glasses", hat_star_nightcap: "nightcap", hat_strawberry: "strawberry", hat_chef: "chef", hat_cherry_blossom: "cherry",
  clip_sakura: "sakura", hat_straw: "straw", hat_watermelon: "watermelon", hat_acorn_beret: "beret", headwear_earmuffs: "earmuffs",
  headwear_twin_hearts: "hearts", hat_witch: "witch", headwear_reindeer: "antlers", hat_red_packet: "redpacket", headwear_birthday_crown: "crown",
  headwear_3d_glasses: "glasses3d", clip_croissant: "croissant", headwear_headlamp: "headlamp", hat_whale: "whale", headwear_cheers: "cheers",
  prop_book: "book", prop_tea: "tea", prop_onigiri: "onigiri", prop_pillow: "pillow", prop_heart_balloon: "balloon", prop_lantern: "lantern",
  prop_vintage_camera: "camera", prop_dango: "dango", prop_picnic_basket: "basket", prop_ramune: "ramune", prop_hand_fan: "fan",
  prop_sweet_potato: "potato", prop_chestnut_bag: "chestnut", prop_hot_cocoa: "cocoa", prop_chocolate_box: "choco", prop_holiday_gift: "gift",
  prop_gold_ingot: "ingot", prop_strawberry_cake: "cake", prop_popcorn_bucket: "popcorn", prop_latte_art: "latte", prop_polaroid: "polaroid",
  prop_takoyaki: "takoyaki",
  outfit_raincoat: "raincoat", outfit_knit_sweater: "sweater", outfit_chef_apron: "apron", cape_picnic_plaid: "cape", outfit_yukata: "yukata",
  scarf_maple_leaf: "scarf", outfit_corduroy_vest: "vest", outfit_checkered_coat: "coat", outfit_kotatsu: "kotatsu", outfit_ghost_cape: "ghost",
  outfit_xmas_sweater: "xmas", hat_santa: "santa", scarf_xmas: "xscarf", hat_party: "party", headwear_star_glasses: "starglasses", prop_sparkler: "sparkler",
  hat_tiger_luck: "tiger", hat_mandarin: "mandarin", clip_plum: "plum", cape_red_velvet: "redcape", scarf_tangyuan: "tyscarf", prop_ingot_bag: "ingotbag", prop_mouse_charm: "mousecharm",
  base_tent: "tent", base_tatami: "tatami", base_leaf_pile: "leaves", base_snow_bunny: "snowbunny", base_love_sofa: "sofa", base_campfire: "campfire",
};
export const hasArt = (id) => !!APP_ART[id] || String(id).startsWith("scene_");
const outfitArt = (k) => (OUTFITS[k] ? OUTFITS[k]() : "");
const overArt = (k) => (OVER_HEAD[k] ? OVER_HEAD[k]() : "");

// 場景：乾淨的圓角色塊，不放雜亂裝飾
export function sceneArt(it) {
  if (!it || !it.scene) return "";
  const { sky, ground, night } = it.scene;
  const stars = night ? [[40, 40], [150, 30], [168, 64], [62, 70]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8" fill="#F6E9C8"/>`).join("") : "";
  return `<rect x="6" y="6" width="188" height="188" rx="30" fill="${sky[0]}"/><path d="M6 140 Q100 126 194 140 V164 Q194 194 164 194 H36 Q6 194 6 164 Z" fill="${ground}" opacity=".55"/>${stars}`;
}

// 依序疊放的圖層字串（同一個 200×200 座標系）。分成 back（底座）與 char（角色與穿戴）兩段，方便只讓角色做呼吸動畫
export function faceOf(outfit = {}, mood = null, face = null) {
  if (face) return face;
  if (outfit._face && FACES[outfit._face]) return outfit._face;
  return MOOD_FACE[mood] || "normal";
}
export function layerParts(sp, outfit = {}, mood = null, face = null) {
  const fc = faceOf(outfit, mood, face);
  const sid = ART_CHARACTERS[sp] ? sp : "cat";
  const k = (slot) => APP_ART[outfit[slot]] || null;
  const h = k("headwear"), ou = k("outfit"), p = k("prop"), b = k("base");
  // 帳篷縮小放到角色的外後方（小島上自己那側會鏡像到右邊），角色才不會擋住它
  const back = !(b && BASES[b]) ? "" : b === "tent" ? `<g class="base-tent"><g transform="translate(-12 50) scale(.62)">${BASES[b]}</g></g>` : BASES[b];
  const char = [
    charBack(sid),
    ou ? outfitArt(ou) : "",
    charHead(sid, fc),
    feet(sid) + paws(sid),
    ou ? overArt(ou) : "",
    p && PROPS[p] ? PROPS[p] : "",
    !p || p === "balloon" ? "" : p === "book" ? bookPaws(sid) : paws(sid),
    h && HATS[h] ? HATS[h].svg : "",
    h && HATS[h] && HATS[h].poke && EARS_CAN_POKE[sid] ? ears(sid) : "",
  ].join("");
  const zz = fc === "sleepy" ? `<text x="146" y="52" font-size="15" fill="#9AA8C4" font-family="serif" font-weight="700">z z</text>` : "";
  return { back, char, zz };
}

// 衣櫃卡片縮圖
const VIEW = { headwear: "40 0 120 120", outfit: "40 96 120 90", prop: "100 96 66 74", base: "0 120 200 76" };
const SPECIAL_VIEW = { balloon: "100 20 70 150", pillow: "60 110 80 70", book: "60 110 80 60", raincoat: "40 36 120 140", kotatsu: "6 116 188 84",
  campfire: "0 130 70 62", snowbunny: "0 130 70 62", tent: "10 24 180 170", sofa: "6 86 188 108", ghost: "40 96 120 80", hearts: "48 10 104 90", cheers: "48 10 104 90", whale: "40 10 132 84", fan: "100 90 66 72" };
export function thumbArt(id, scene) {
  const k = APP_ART[id];
  if (scene) return `<svg viewBox="0 0 200 200">${sceneArt(scene)}</svg>`;
  if (!k) return "";
  const slot = HATS[k] ? "headwear" : PROPS[k] ? "prop" : BASES[k] ? "base" : "outfit";
  const inner = slot === "headwear" ? HATS[k].svg : slot === "prop" ? PROPS[k] : slot === "base" ? BASES[k] : outfitArt(k) || overArt(k);
  return `<svg viewBox="${SPECIAL_VIEW[k] || VIEW[slot]}" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
}
