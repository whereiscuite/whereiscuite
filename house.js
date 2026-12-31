// 2.17 小屋裝飾：側面剖面的小屋，牆面 4 格、地板 4 格、地毯 1 格，兩個人一起布置
import { avatarSVG } from "./art.js";
import { companionArt } from "./companions.js";

const INK = "#7A6656";
// 月亮跟小島上的一樣：彎彎的月牙
const crescent = (x, y, r) => `<path d="M${x} ${y} a${r} ${r} 0 1 0 ${r * 0.8} ${r * 1.6} a${r * 0.8} ${r * 0.8} 0 1 1 ${-r * 0.8} ${-r * 1.6} z" fill="#F4E7C6"/>`;

const o = (w = 2) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
export const ITEMS = {
  // 牆面
  frame: { n: "相框", t: "wall", src: "基本", live: true, svg: (L = {}) => L.photos?.length ? `<rect x="14" y="14" width="72" height="62" rx="6" fill="#C9A27E" ${o()}/><svg x="22" y="22" width="56" height="46" viewBox="0 0 56 46" preserveAspectRatio="xMidYMid slice"><rect width="56" height="46" fill="#F3EDE2"/><image class="hph" href="${L.photos[0]}" width="56" height="46" preserveAspectRatio="xMidYMid slice"/></svg>` : `<rect x="14" y="14" width="72" height="62" rx="6" fill="#C9A27E" ${o()}/><rect x="22" y="22" width="56" height="46" rx="3" fill="#F3EDE2"/>
      <g class="fade"><rect x="22" y="22" width="56" height="46" fill="#BFE3F2"/><circle cx="62" cy="34" r="6" fill="#FFF1C9"/><path d="M22 68 L40 46 L52 58 L62 50 L78 68 Z" fill="#9CC3A6"/></g>
      <g class="fade" style="animation-delay:3s"><rect x="22" y="22" width="56" height="46" fill="#F8E3DD"/><circle cx="42" cy="48" r="9" fill="#FFFFFF" ${o(1.4)}/><circle cx="58" cy="48" r="9" fill="#E7C9A8" ${o(1.4)}/><path d="M50 36 c-3 -5 -9 -2 -6 3 l6 6 l6 -6 c3 -5 -3 -8 -6 -3z" fill="#E98478"/></g>
      <g class="fade" style="animation-delay:6s"><rect x="22" y="22" width="56" height="46" fill="#F6E6C8"/><ellipse cx="50" cy="56" rx="18" ry="6" fill="#FFFFFF" ${o(1.4)}/><path d="M38 54 q12 -16 24 0" fill="#E8A87C" ${o(1.4)}/><circle cx="44" cy="46" r="2" fill="#E98478"/><circle cx="54" cy="44" r="2" fill="#9CC3A6"/></g>` },
  cork: { n: "明信片牆", t: "wall", src: "基本", live: true, svg: (L = {}) => `<rect x="8" y="16" width="84" height="62" rx="5" fill="#D8B68E" ${o()}/>
      ${(L.cards?.length ? L.cards.slice(0, 4).map((c, i) => [[14, 22, -6], [44, 20, 4], [20, 48, 5], [52, 46, -4]][i].concat(c)) : [[14, 22, -6, "#BFE3F2"], [44, 20, 4, "#F8E3DD"], [20, 48, 5, "#E7F4F3"], [52, 46, -4, "#F6E6C8"]]).map(([x, y, r, c]) => `<g transform="rotate(${r} ${x + 14} ${y + 10})"><rect x="${x}" y="${y}" width="30" height="22" rx="2" fill="${c}" ${o(1.2)}/><rect x="${x + 3}" y="${y + 3}" width="13" height="10" fill="#FFFFFF" opacity=".7"/><circle cx="${x + 15}" cy="${y + 1}" r="2" fill="#E98478"/></g>`).join("")}` },
  clock: { n: "咕咕鐘", t: "wall", src: "基本", svg: () => `<path d="M22 40 L50 14 L78 40 Z" fill="#A97E5C" ${o()}/><rect x="26" y="38" width="48" height="46" rx="4" fill="#C9A27E" ${o()}/><circle cx="50" cy="58" r="15" fill="#FFFDF7" ${o(1.6)}/>
      <g transform="translate(50 58)"><path d="M0 0 V-9" stroke="${INK}" stroke-width="2" stroke-linecap="round"/><g class="tick"><path d="M0 0 H10" stroke="#C46E62" stroke-width="1.6" stroke-linecap="round"/></g></g><path d="M46 84 v10 M54 84 v6" stroke="#8C8478" stroke-width="2"/><circle cx="46" cy="96" r="3" fill="#F3D36B"/>` },
  shelfjar: { n: "層架＋存錢罐", t: "wall", src: "基本", live: true, svg: (L = {}) => `<rect x="10" y="70" width="80" height="7" rx="2" fill="#A97E5C" ${o(1.6)}/><path d="M22 77 l6 10 M78 77 l-6 10" stroke="#8B6A50" stroke-width="3"/>
      <path d="M30 36 h26 v6 c6 4 8 10 8 16 v6 c0 6 -4 6 -8 6 h-26 c-4 0 -8 0 -8 -6 v-6 c0 -6 2 -12 8 -16 z" fill="#EAF4FA" fill-opacity=".8" ${o(1.6)}/>
      <clipPath id="jarc"><path d="M30 36 h26 v6 c6 4 8 10 8 16 v6 c0 6 -4 6 -8 6 h-26 c-4 0 -8 0 -8 -6 v-6 c0 -6 2 -12 8 -16 z"/></clipPath>
      <rect x="20" y="${70 - 34 * (L.jar ?? 0.62)}" width="48" height="40" fill="#F3D36B" clip-path="url(#jarc)" opacity=".85"/><rect x="28" y="30" width="30" height="7" rx="2" fill="#C9A27E" ${o(1.4)}/>
      <text x="43" y="62" text-anchor="middle" font-size="9" fill="#8B6A50" font-family="sans-serif">${Math.round((L.jar ?? 0.62) * 100)}%</text><rect x="70" y="50" width="12" height="20" rx="2" fill="#9CC3A6" ${o(1.2)}/>` },
  cal: { n: "月曆", t: "wall", src: "基本", live: true, svg: (L = {}) => `<rect x="24" y="16" width="52" height="66" rx="4" fill="#FFFDF7" ${o()}/><rect x="24" y="16" width="52" height="14" rx="4" fill="#E98478" ${o(1.6)}/><text x="50" y="27" text-anchor="middle" font-size="9" fill="#fff" font-family="sans-serif">${L.cal?.month || "12月"}</text>
      ${Array.from({ length: 20 }, (_, i) => `<circle cx="${32 + (i % 5) * 9}" cy="${38 + Math.floor(i / 5) * 10}" r="1.6" fill="#BDB3AA"/>`).join("")}<circle cx="59" cy="58" r="5" fill="none" stroke="#C46E62" stroke-width="1.8"/><text x="50" y="80" text-anchor="middle" font-size="7" fill="#C46E62" font-family="sans-serif">${L.cal?.label || "紀念日"}</text>` },
  painting: { n: "風景畫", t: "wall", src: "基本", svg: () => `<rect x="12" y="20" width="76" height="54" rx="3" fill="#E7C9A8" ${o()}/><rect x="18" y="26" width="64" height="42" fill="#DDEFF6"/><path d="M18 68 L38 44 L50 56 L62 40 L82 68 Z" fill="#9CC3A6"/><circle cx="70" cy="34" r="5" fill="#F7C98A"/>` },
  lights: { n: "星星燈串", t: "wall", src: "節日", need: { season: "xmas" }, lock: "聖誕季（12/1～12/28）打開小屋就會拿到，之後一直留著", svg: () => `<path d="M4 30 Q50 56 96 30" stroke="${INK}" stroke-width="1.2" fill="none"/>${[[12, 36], [28, 43], [44, 46], [60, 45], [76, 40], [90, 33]].map(([x, y], i) => `<path class="flick" style="animation-delay:${i * .3}s" d="M${x} ${y} l2 4 l4.5 .6 l-3.3 3.1 l.8 4.4 l-4 -2.1 l-4 2.1 l.8 -4.4 l-3.3 -3.1 l4.5 -.6 z" fill="${["#F3D36B", "#E98478", "#9CC8E8"][i % 3]}"/>`).join("")}` },
  wreath: { n: "聖誕花圈", t: "wall", src: "節日", need: { season: "xmas" }, lock: "聖誕季（12/1～12/28）打開小屋就會拿到，之後一直留著", svg: () => `<circle cx="50" cy="50" r="26" fill="none" stroke="#5E9470" stroke-width="12"/><circle cx="50" cy="50" r="26" fill="none" stroke="#77AE86" stroke-width="5" stroke-dasharray="6 6"/>${[[30, 36], [66, 32], [74, 60], [40, 74], [24, 58]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#D2584C"/>`).join("")}<path d="M42 80 q8 -10 16 0 q-8 6 -16 0 z" fill="#D2584C"/>` },
  // 地板
  sofa: { n: "雙人沙發", t: "floor", src: "基本", svg: () => `<rect x="6" y="40" width="88" height="34" rx="12" fill="#E8A87C" ${o()}/><rect x="14" y="58" width="72" height="20" rx="8" fill="#F2BD97" ${o(1.6)}/><rect x="2" y="52" width="16" height="32" rx="7" fill="#E8A87C" ${o()}/><rect x="82" y="52" width="16" height="32" rx="7" fill="#E8A87C" ${o()}/><path d="M14 84 v8 M86 84 v8" stroke="#8B6A50" stroke-width="4" stroke-linecap="round"/><rect x="58" y="46" width="18" height="14" rx="5" fill="#F8E3DD" ${o(1.4)}/>` },
  table: { n: "小圓桌＋茶杯", t: "floor", src: "基本", svg: () => `<ellipse cx="50" cy="56" rx="36" ry="9" fill="#C9A27E" ${o()}/><path d="M50 64 V90 M36 92 H64" stroke="#8B6A50" stroke-width="4" stroke-linecap="round"/><path d="M34 42 h12 v8 a6 6 0 0 1 -12 0 z" fill="#FFFFFF" ${o(1.4)}/><path d="M56 44 h12 v7 a6 6 0 0 1 -12 0 z" fill="#FFFFFF" ${o(1.4)}/><path d="M40 36 q2 -4 0 -8 M62 38 q2 -4 0 -8" stroke="#BDB3AA" stroke-width="1.4" fill="none"/>` },
  bed: { n: "雙人小床", t: "floor", src: "基本", svg: () => `<rect x="4" y="36" width="14" height="56" rx="4" fill="#A97E5C" ${o()}/><rect x="10" y="58" width="86" height="24" rx="6" fill="#F6F1E8" ${o()}/><rect x="10" y="58" width="58" height="24" rx="6" fill="#BFD7E8" ${o(1.6)}/><ellipse cx="24" cy="56" rx="10" ry="6" fill="#FFFFFF" ${o(1.4)}/><path d="M12 82 v10 M90 82 v10" stroke="#8B6A50" stroke-width="4" stroke-linecap="round"/>` },
  plant: { n: "龜背芋", t: "floor", src: "基本", svg: () => `<path d="M36 70 h28 l-4 24 h-20 z" fill="#D9B38C" ${o()}/>${[[-30, 30], [0, 22], [28, 30], [-16, 44], [16, 42]].map(([dx, h], i) => `<path d="M50 70 Q${50 + dx / 2} ${70 - h / 2} ${50 + dx} ${70 - h}" stroke="#5E9470" stroke-width="2" fill="none"/><ellipse cx="${50 + dx}" cy="${70 - h}" rx="11" ry="8" fill="${i % 2 ? "#77AE86" : "#6AA27B"}" ${o(1.4)} transform="rotate(${dx} ${50 + dx} ${70 - h})"/>`).join("")}` },
  lamp: { n: "落地燈", t: "floor", src: "基本", svg: () => `<path d="M34 30 h32 l8 22 h-48 z" fill="#F6E6C8" ${o()}/><path d="M50 52 V90 M38 92 H62" stroke="#8C8478" stroke-width="3.4" stroke-linecap="round"/><ellipse class="flick" cx="50" cy="56" rx="24" ry="8" fill="#FFF1C4" opacity=".5"/>` },
  books: { n: "書櫃", t: "floor", src: "基本", svg: () => `<rect x="18" y="14" width="64" height="80" rx="4" fill="#C9A27E" ${o()}/><path d="M18 40 H82 M18 66 H82" stroke="${INK}" stroke-width="2"/>${[[24, "#E98478"], [32, "#8FB8DE"], [40, "#9CC3A6"], [48, "#F3D36B"], [58, "#C9A6D8"]].map(([x, c], i) => `<rect x="${x}" y="${i % 2 ? 20 : 22}" width="7" height="${i % 2 ? 20 : 18}" fill="${c}" ${o(1)}/><rect x="${x + 4}" y="${i % 2 ? 48 : 46}" width="7" height="${i % 2 ? 18 : 20}" fill="${["#9CC3A6", "#F3D36B", "#E98478", "#8FB8DE", "#C9A6D8"][i]}" ${o(1)}/>`).join("")}<circle cx="66" cy="80" r="7" fill="#77AE86" ${o(1.2)}/>` },
  dining: { n: "餐桌＋椅子", t: "floor", src: "基本", svg: () => `<path d="M12 56 v36 M12 74 h14 v18 M26 74 v-10" stroke="#8B6A50" stroke-width="4" stroke-linecap="round" fill="none"/><rect x="4" y="50" width="14" height="10" rx="3" fill="#C9A27E" ${o(1.4)}/>
      <path d="M88 56 v36 M88 74 h-14 v18 M74 74 v-10" stroke="#8B6A50" stroke-width="4" stroke-linecap="round" fill="none"/><rect x="82" y="50" width="14" height="10" rx="3" fill="#C9A27E" ${o(1.4)}/>
      <rect x="20" y="54" width="60" height="9" rx="3" fill="#C9A27E" ${o()}/><path d="M28 63 V92 M72 63 V92" stroke="#8B6A50" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M22 54 h56 v4 h-56 z" fill="#F8E3DD"/><ellipse cx="42" cy="50" rx="9" ry="3.5" fill="#FFFFFF" ${o(1.3)}/><path d="M37 49 q5 -6 10 0" fill="#E8A87C"/><ellipse cx="60" cy="50" rx="7" ry="3" fill="#FFFFFF" ${o(1.3)}/><path d="M58 46 v-6 h4 v6" fill="#F3D36B" ${o(1)}/>` },
  rug: { n: "圓地毯", t: "rug", src: "基本", svg: () => `<ellipse cx="50" cy="60" rx="46" ry="14" fill="#F2C9C0" ${o(1.6)}/><ellipse cx="50" cy="60" rx="34" ry="9" fill="none" stroke="#FBEDEA" stroke-width="3" stroke-dasharray="4 4"/>` },
  rug2: { n: "條紋地毯", t: "rug", src: "基本", svg: () => `<rect x="6" y="50" width="88" height="20" rx="4" fill="#BFD7E8" ${o(1.6)}/><path d="M6 56 H94 M6 64 H94" stroke="#EAF4FA" stroke-width="3"/>` },
  heater: { n: "暖爐", t: "floor", src: "基本", svg: () => `<rect x="20" y="30" width="60" height="62" rx="6" fill="#C46E62" ${o()}/><rect x="30" y="50" width="40" height="32" rx="16" fill="#4A3C34" ${o(1.4)}/><path class="flick" d="M42 80 q-4 -12 6 -18 q-2 8 4 8 q2 -6 4 -10 q8 10 2 20 z" fill="#F3B35E"/><rect x="16" y="26" width="68" height="8" rx="3" fill="#A97E5C" ${o(1.4)}/>` },
  shell: { n: "貝殼燈", t: "floor", src: "旅行", need: { dest: "sea" }, lock: "島民去過「海邊小鎮」就會帶回來", svg: () => `<path d="M30 70 Q50 20 70 70 Z" fill="#FBEDEA" ${o()}/><path d="M50 30 V70 M40 40 L44 70 M60 40 L56 70" stroke="#E2A99B" stroke-width="1.6"/><rect x="40" y="70" width="20" height="22" rx="3" fill="#BFD7E8" ${o(1.6)}/><ellipse class="flick" cx="50" cy="56" rx="26" ry="18" fill="#FFF1C4" opacity=".35"/>` },
  igloo: { n: "企鵝送的冰雕", t: "floor", src: "夥伴", need: { pal: "penguin" }, lock: "旅途中遇見企鵝啾啾 3 次後收到", svg: () => `<path d="M20 92 Q20 40 50 40 Q80 40 80 92 Z" fill="#EAF4FA" ${o()}/><path d="M26 70 H74 M22 82 H78 M38 52 V70 M62 52 V70 M50 70 V82" stroke="#BFD7E8" stroke-width="1.6"/><path d="M42 92 Q42 76 50 76 Q58 76 58 92 Z" fill="#9CC8E8" ${o(1.4)}/>` },
  tree: { n: "室內聖誕樹", t: "floor", src: "節日", need: { season: "xmas" }, lock: "聖誕季（12/1～12/28）打開小屋就會拿到，之後一直留著", svg: () => `<rect x="44" y="80" width="12" height="12" fill="#A97E5C" ${o(1.4)}/><path d="M50 30 L78 82 H22 Z" fill="#5E9470" ${o()}/><path d="M50 16 L70 56 H30 Z" fill="#77AE86" ${o()}/><path d="M50 8 l2.4 5 l5.4 .7 l-4 3.8 l1 5.4 l-4.8 -2.6 l-4.8 2.6 l1 -5.4 l-4 -3.8 l5.4 -.7 z" fill="#F3D36B"/>${[[40, 48], [58, 44], [36, 70], [62, 68], [50, 60]].map(([x, y], i) => `<circle class="flick" style="animation-delay:${i * .4}s" cx="${x}" cy="${y}" r="3" fill="${["#E98478", "#F3D36B", "#9CC8E8"][i % 3]}"/>`).join("")}` },
  // 2.21 小島新春限定
  lantern2: { n: "雙喜小燈籠", t: "wall", src: "新春", need: { prize: true }, lock: "春節的刮刮樂、大樂透有機會抽到", svg: () => `${[34, 66].map((x, i) => `<path d="M${x} 8 V20" stroke="${INK}" stroke-width="1.6"/><ellipse cx="${x}" cy="${40 + i * 6}" rx="14" ry="17" fill="#D9484F" ${o()}/><rect x="${x - 8}" y="${21 + i * 6}" width="16" height="5" fill="#E9C46A"/><rect x="${x - 8}" y="${55 + i * 6}" width="16" height="5" fill="#E9C46A"/><text x="${x}" y="${45 + i * 6}" font-size="12" text-anchor="middle" fill="#F6E2A4" font-family="serif">囍</text><path d="M${x} ${60 + i * 6} v12" stroke="#E9C46A" stroke-width="2"/>`).join("")}` },
  orangetree: { n: "橘子盆栽", t: "floor", src: "新春", need: { prize: true }, lock: "春節的刮刮樂、大樂透有機會抽到", svg: () => `<path d="M34 72 h32 l-4 22 h-24 z" fill="#C9302C" ${o()}/><rect x="36" y="76" width="28" height="4" fill="#E9C46A"/><path d="M50 72 V56" stroke="#7A5A3A" stroke-width="3"/><circle cx="50" cy="42" r="26" fill="#7E9A63" ${o()}/>${[[38, 34], [58, 30], [46, 48], [64, 46], [34, 52], [52, 20]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.5" fill="#F3A03C" ${o(1.2)}/>`).join("")}` },
  hotpot: { n: "暖呼呼圍爐", t: "floor", src: "新春", need: { prize: true }, lock: "春節的刮刮樂、大樂透有機會抽到", svg: () => `<ellipse cx="50" cy="66" rx="40" ry="10" fill="#C9A27E" ${o()}/><path d="M24 70 V92 M76 70 V92" stroke="#8B6A50" stroke-width="4" stroke-linecap="round"/><path d="M34 58 q16 14 32 0 v-8 h-32 z" fill="#5E5250" ${o()}/><ellipse cx="50" cy="50" rx="16" ry="5" fill="#E98A5F" ${o(1.4)}/>${[44, 56].map((x) => `<path d="M${x} 44 q-4 -8 0 -14 q4 -6 0 -12" stroke="#fff" stroke-width="2" fill="none" opacity=".75"/>`).join("")}<ellipse cx="18" cy="62" rx="8" ry="3.4" fill="#FFFDF7" ${o(1.2)}/><ellipse cx="82" cy="62" rx="8" ry="3.4" fill="#FFFDF7" ${o(1.2)}/>` },
  candybox: { n: "花生糖果盒", t: "floor", src: "新春", need: { prize: true }, lock: "春節的刮刮樂、大樂透有機會抽到", svg: () => `<path d="M40 68 V92 M60 68 V92" stroke="#8B6A50" stroke-width="4" stroke-linecap="round"/><ellipse cx="50" cy="66" rx="26" ry="7" fill="#C9A27E" ${o()}/><path d="M28 60 l8 -12 h28 l8 12 l-8 6 h-28 z" fill="#C9302C" ${o()}/><path d="M36 48 l6 -8 h16 l6 8 z" fill="#D9484F" ${o(1.4)}/><circle cx="50" cy="44" r="4" fill="#E9C46A"/>` },
  plumscreen: { n: "迎春梅花屏", t: "floor", src: "新春", need: { prize: true }, lock: "春節的刮刮樂、大樂透有機會抽到", svg: () => `${[14, 38, 62].map((x) => `<rect x="${x}" y="22" width="24" height="68" rx="2" fill="#F6EBDD" stroke="#8B6A50" stroke-width="3"/>`).join("")}<path d="M20 80 q14 -20 10 -40 M30 60 q12 -6 24 -20 M56 44 q8 -8 20 -10 M70 70 q-4 -14 6 -26" stroke="#6B4A36" stroke-width="2" fill="none"/>${[[30, 42], [42, 52], [54, 40], [74, 34], [24, 62], [72, 52], [64, 62]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.4" fill="#E98AA0"/>`).join("")}` },
  tangyuanchair: { n: "湯圓雙人椅", t: "floor", src: "新春", need: { prize: true }, lock: "春節的刮刮樂、大樂透有機會抽到", svg: () => `${[30, 70].map((x, i) => `<ellipse cx="${x}" cy="${78}" rx="22" ry="16" fill="${i ? "#F8E3DD" : "#FFFDF8"}" ${o()}/><ellipse cx="${x - 6}" cy="70" rx="7" ry="3.5" fill="#fff" opacity=".8"/>`).join("")}<circle cx="30" cy="80" r="1.6" fill="#4A3D33"/><circle cx="38" cy="80" r="1.6" fill="#4A3D33"/><circle cx="66" cy="80" r="1.6" fill="#4A3D33"/><circle cx="74" cy="80" r="1.6" fill="#4A3D33"/>` },
  record: { n: "唱片機", t: "floor", src: "夥伴", need: { pal: "fox" }, lock: "旅途中遇見狐狸阿橘 3 次後收到", svg: () => `<rect x="20" y="60" width="60" height="32" rx="4" fill="#A97E5C" ${o()}/><ellipse cx="44" cy="58" rx="18" ry="5" fill="#4A433E" ${o(1.4)}/><path d="M66 58 Q72 30 84 20 Q92 30 80 40 Q74 46 66 58" fill="#F3D36B" ${o(1.4)}/>` },
};
// ---------- 格子 ----------
export const SLOTS = {
  w1: { t: "wall", x: 4, y: 30, s: 78 }, w2: { t: "wall", x: 76, y: 26, s: 68 },
  w3: { t: "wall", x: 216, y: 26, s: 68 }, w4: { t: "wall", x: 282, y: 30, s: 76 },
  f1: { t: "floor", x: -4, y: 134, s: 116 }, f2: { t: "floor", x: 104, y: 154, s: 92 },
  f3: { t: "floor", x: 184, y: 154, s: 92 }, f4: { t: "floor", x: 254, y: 130, s: 110 },
  rug: { t: "rug", x: 96, y: 170, s: 168 },
};
export const WALLS = [["#F6EBDD", "#EFDFCB", "dots"], ["#E7F1EA", "#D6E7DB", "stripe"], ["#F8E3DD", "#F0CFC6", "dots"], ["#E9EEF6", "#D7DFEC", "grid"]];
export const FLOORS = [["#D9B38C", "#C9A27E"], ["#E9DFD1", "#DCCFBE"], ["#B9C6C2", "#A9B8B3"]];
function wallpaper(i) {
  const [a, b, p] = WALLS[i];
  const pat = p === "dots" ? `<pattern id="wp" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="9" cy="9" r="2" fill="${b}"/></pattern>`
    : p === "stripe" ? `<pattern id="wp" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="8" height="16" fill="${b}"/></pattern>`
    : `<pattern id="wp" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M0 0 H20 M0 0 V20" stroke="${b}" stroke-width="2"/></pattern>`;
  return `<defs>${pat}</defs><rect width="360" height="226" fill="${a}"/><rect width="360" height="226" fill="url(#wp)"/>`;
}
function floorSVG(i) { const [a, b] = FLOORS[i]; return `<rect y="226" width="360" height="74" fill="${a}"/>${[0, 1, 2, 3, 4, 5, 6, 7].map((k) => `<path d="M${k * 48 - 20} 300 L${k * 48 + 20} 226" stroke="${b}" stroke-width="2"/>`).join("")}<rect y="222" width="360" height="6" fill="#A97E5C"/>`; }
// 窗外跟小島同一套規則：陰雨天灰灰的、下雨沒有月亮、只有晴朗的夜晚才有星星
const WET = ["cloudy", "rain", "storm", "fog", "snow"];
function windowSVG(t, kind = "clear") {
  const wet = WET.includes(kind), night = t === "night";
  const sky = wet ? (night ? ["#363C4E", "#555B6C"] : ["#C3CBD2", "#E8E8E4"]) : night ? ["#2E3A5C", "#5A5F86"] : t === "dusk" ? ["#F2B8A0", "#F8E3C8"] : ["#BFE3F2", "#EEF6F2"];
  const moon = night && kind !== "rain" && kind !== "storm" ? crescent(194, 38, 9) : "";
  const stars = night && (kind === "clear" || kind === "partly") ? `<circle cx="166" cy="60" r="1.4" fill="#FFF6DA"/><circle cx="180" cy="44" r="1.2" fill="#FFF6DA"/>` : "";
  const sun = !night && !wet ? `<circle cx="196" cy="50" r="8" fill="${t === "dusk" ? "#F7C98A" : "#FFF1C9"}"/>` : "";
  const cloud = !night || wet ? `<ellipse cx="168" cy="66" rx="10" ry="4" fill="${wet ? (night ? "#6B7080" : "#F3F3F1") : "#FFFFFF"}" opacity=".9"/>${wet ? `<ellipse cx="198" cy="48" rx="12" ry="5" fill="${night ? "#6B7080" : "#F3F3F1"}" opacity=".9"/>` : ""}` : "";
  const fall = kind === "rain" || kind === "storm" ? [[158, 52], [172, 74], [186, 58], [200, 78], [164, 86], [194, 40]].map(([x, y]) => `<path d="M${x} ${y} l-2 6" stroke="#B9CBDA" stroke-width="1.4" stroke-linecap="round"/>`).join("")
    : kind === "snow" ? [[158, 50], [172, 72], [188, 56], [202, 76], [166, 86], [196, 40]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6" fill="#FFFFFF"/>`).join("") : "";
  return `<defs><linearGradient id="ws" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient></defs>
    <rect x="148" y="28" width="64" height="76" rx="30" fill="url(#ws)" stroke="${INK}" stroke-width="3"/>
    ${sun}${moon}${stars}${cloud}${fall}
    <path d="M152 92 Q180 78 208 92 V100 H152 Z" fill="${t === "night" ? "#344E54" : "#9CC3A6"}"/>
    <path d="M180 30 V104 M150 66 H210" stroke="${INK}" stroke-width="2.4"/><rect x="142" y="102" width="76" height="8" rx="3" fill="#A97E5C" stroke="${INK}" stroke-width="1.6"/>
    <path d="M138 24 Q150 70 140 112 M222 24 Q210 70 220 112" stroke="#E98478" stroke-width="8" fill="none" opacity=".8"/><path d="M134 22 H226" stroke="#8B6A50" stroke-width="3" stroke-linecap="round"/>`;
}

// 窗台下的展示櫃：裡面的小獎盃由 cards.js 填進 #hCabItems
function cabinetSVG() {
  return `<g id="hCab" class="hcab" style="cursor:pointer">
    <rect x="150" y="111" width="60" height="40" rx="4" fill="#C79A72" stroke="${INK}" stroke-width="2"/>
    <rect x="154" y="114" width="52" height="33" rx="2" fill="#EAF4F6" opacity=".85" stroke="${INK}" stroke-width="1.2"/>
    <path d="M154 130.5 H206" stroke="#C79A72" stroke-width="2"/><path d="M158 116 l6 12 M190 116 l5 10" stroke="#FFFFFF" stroke-width="1.4" opacity=".8"/>
    <g id="hCabItems"></g>
    <circle cx="203" cy="131" r="1.3" fill="${INK}"/></g>`;
}
export const DEFAULT_LAYOUT = { w1: { id: "frame" }, w3: { id: "cal" }, w4: { id: "cork" }, f1: { id: "sofa" }, f2: { id: "heater" }, f3: { id: "dining" }, f4: { id: "plant" }, rug: { id: "rug" } };
// 這件家具拿到了沒：基本款一開始就有；旅行、夥伴、節日的看條件，拿到過的記在 got 裡
export function isGot(id, got, info) {
  const it = ITEMS[id]; if (!it?.need) return true;
  if (got.includes(id)) return true;
  const n = it.need;
  if (n.dest) return info.dests.includes(n.dest);
  if (n.pal) return info.companions.filter((c) => c === n.pal).length >= 3;
  if (n.season === "xmas") return info.xmas;
  return false;
}
const K = 0.46; // 島民在屋裡的大小
function islander(isl, x, cls, y = 200, hop = true) {
  const inner = avatarSVG(isl.species, isl.variant, { ...(isl.outfit || {}), base: null }, isl.mood || null, { withScene: false }).replace(/^<svg[^>]*>|<\/svg>$/g, "");
  return `<g class="${cls}"><g transform="translate(${x} ${y}) scale(${K})"><g class="${hop ? "hop" : ""}">${inner}</g></g></g>`;
}
// opts: { wall, floor, layout, phase, edit, me, them, away, guest, live }
export function houseSVG({ wall = 0, floor = 0, layout = {}, phase = "day", kind = "clear", edit = false, me, them, away = false, guest = null, live = {}, extra = "", cabinet = false }) {
  const t = phase === "night" ? "night" : phase === "dusk" || phase === "dawn" ? "dusk" : "day";
  const P = layout, sofaSlot = Object.keys(P).find((k) => P[k]?.id === "sofa");
  const item = (k) => { const s = SLOTS[k], p = P[k]; if (!p || !ITEMS[p.id]) return ""; return `<svg x="${s.x}" y="${s.y}" width="${s.s}" height="${s.s}" viewBox="0 0 100 100" overflow="visible" class="hslot" data-k="${k}">${ITEMS[p.id].svg(live)}</svg>`; };
  const hint = (k) => { const s = SLOTS[k]; return edit ? `<g class="hslot" data-k="${k}"><rect class="hhint" x="${s.x + 3}" y="${s.y + 3}" width="${s.s - 6}" height="${s.s - 6}" rx="10"/>${P[k] ? "" : `<text x="${s.x + s.s / 2}" y="${s.y + s.s / 2 + 6}" text-anchor="middle" font-size="18" fill="#C46E62">＋</text>`}</g>` : (P[k] ? `<rect class="hslot" data-k="${k}" x="${s.x}" y="${s.y}" width="${s.s}" height="${s.s}" fill="transparent"/>` : ""); };
  const ss = sofaSlot && SLOTS[sofaSlot];
  let people = "";
  if (!away && me) {
    people = ss
      ? `${islander(me, ss.x + ss.s * 0.42 - 100 * K, "", ss.y + ss.s * 0.64 - 170 * K, false)}${them ? islander(them, 210, "walk2") : ""}`
      : `${islander(me, 70, "walk1")}${them ? islander(them, 210, "walk2") : ""}`;
  }
  const guestSVG = guest ? `<g transform="translate(316 246) scale(.42)">${companionArt(guest)}</g>` : "";
  const lit = Object.values(P).some((x) => ["lamp", "shell", "heater", "tree"].includes(x?.id));
  const dark = t === "night" ? `<rect width="360" height="300" fill="#2A2440" opacity="${lit ? ".1" : ".22"}" pointer-events="none"/>` : "";
  const awayNote = away ? `<g><rect x="96" y="246" width="168" height="26" rx="13" fill="#FFFDF9" opacity=".92" stroke="#E7DCCF"/><text x="180" y="263" text-anchor="middle" font-size="11" fill="#7A6656" font-family="sans-serif">島民出門旅行了，留了一盞燈等他們回來</text></g>` : "";
  return `<svg class="house-svg" viewBox="0 0 360 300" preserveAspectRatio="xMidYMid slice">
      ${wallpaper(wall)}${floorSVG(floor)}${windowSVG(t, kind)}${extra}${cabinet && !edit ? cabinetSVG() : ""}
      <rect y="214" width="360" height="10" fill="#FFFDF7" opacity=".6" pointer-events="none"/>
      ${item("rug")}${["w1", "w2", "w3", "w4", "f1", "f2", "f3", "f4"].map(item).join("")}
      ${people}${guestSVG}${dark}${awayNote}
      ${["rug", "w1", "w2", "w3", "w4", "f1", "f2", "f3", "f4"].map(hint).join("")}
    </svg>`;
}
