// 2.21 小島新春：除夕前三天到元宵（之後再留兩天補放天燈）
// 每天的小卡、大掃除、春聯、年夜飯、紅包、守歲、走春、接財神、送窮、大樂透、開工打氣卡、刮刮樂、比大小、安太歲、元宵
import { CNY as C } from "./cny-content.js";

import { cnyInfo, LNY, tpDate, tpHM, addD } from "./cny-date.js";
export { cnyInfo };
const revealAt = (lny) => `${lny}T00:00:00+08:00`;
const lottoAt = (lny) => Date.parse(`${addD(lny, 4)}T20:00:00+08:00`);

// ---------- 資料 ----------
let ST = null, loading = null;
export const cnyState = () => ST;
export async function cnyLoad(api, force) {
  const I = cnyInfo(); if (!I.on) { ST = null; return null; }
  if (ST && !force && ST.year === I.year) return ST;
  loading ??= api.cnyGet(I.year).then((r) => { ST = { year: I.year, ...r }; return ST; }).finally(() => { loading = null; });
  return loading;
}
const D = () => ST?.data || {};
const fqOf = (u) => D().fq?.[u] || 0;

// ---------- 小東西 ----------
const L1 = `stroke="#7A6656" stroke-width="1.6" stroke-linejoin="round"`;
const lant = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 -14 V-9" stroke="#7A6656" stroke-width="1.2"/><ellipse cx="0" cy="0" rx="9" ry="10" fill="#D9584C" stroke="#7A3A30" stroke-width="1.2"/><path d="M-4 -9 Q-7 0 -4 9 M4 -9 Q7 0 4 9" stroke="#E8806E" stroke-width="1" fill="none"/><rect x="-5" y="-12" width="10" height="3" fill="#E8B84E"/><rect x="-5" y="9" width="10" height="3" fill="#E8B84E"/><path d="M0 12 v6" stroke="#E8B84E" stroke-width="1.6"/></g>`;
const sheep = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${[[-10, -4], [0, -9], [10, -4], [-12, 5], [12, 5], [0, 4]].map(([dx, dy]) => `<circle cx="${dx}" cy="${dy}" r="9" fill="#FFFDF7" stroke="#7A6656" stroke-width="1.4"/>`).join("")}
  <ellipse cx="0" cy="2" rx="7" ry="8" fill="#F3DFC8" stroke="#7A6656" stroke-width="1.4"/><circle cx="-2.5" cy="1" r="1.2" fill="#4A3D33"/><circle cx="2.5" cy="1" r="1.2" fill="#4A3D33"/><ellipse cx="-4" cy="5" rx="1.6" ry="1" fill="#F2B8B0"/><ellipse cx="4" cy="5" rx="1.6" ry="1" fill="#F2B8B0"/>
  <path d="M-7 -5 q-7 -3 -6 4 q1 4 5 1" fill="none" stroke="#B89A7A" stroke-width="2"/><path d="M7 -5 q7 -3 6 4 q-1 4 -5 1" fill="none" stroke="#B89A7A" stroke-width="2"/>
  <rect x="-8" y="12" width="4" height="7" rx="2" fill="#7A6656"/><rect x="4" y="12" width="4" height="7" rx="2" fill="#7A6656"/></g>`;
const rnd = (a) => a[Math.floor(Math.random() * a.length)];
const nm = (s, ctx) => String(s).replaceAll("{A}", ctx.meName()).replaceAll("{B}", ctx.themName());
const av = (ctx, who, face) => { const i = who === "me" ? ctx.meI() : ctx.themI(); return i ? `<svg viewBox="0 0 200 200">${ctx.avatarInner(i.species, i.variant, face ? { ...i.outfit, _face: face } : i.outfit, null, false)}</svg>` : ""; };

// 新春限定物品（和 GPT 寫的 limitedItems 同一個順序）
const PRIZE = [
  ["hat_tiger_luck", "c"], ["hat_mandarin", "c"], ["cape_red_velvet", "c"], ["prop_ingot_bag", "c"], ["clip_plum", "c"], ["scarf_tangyuan", "c"],
  ["lantern2", "f"], ["orangetree", "f"], ["hotpot", "f"], ["candybox", "f"], ["plumscreen", "f"], ["tangyuanchair", "f"],
].map(([id, k], i) => ({ id, k, ...C.limitedItems[i] }));
const owned = (ctx, p) => (p.k === "c" ? ctx.hasItem(p.id) : ctx.houseGot().includes(p.id));
async function givePrize(ctx, pick) {
  const left = PRIZE.filter((p) => !owned(ctx, p));
  const p = pick || (left.length ? rnd(left) : null);
  if (!p) return null;
  if (p.k === "c") await ctx.unlockItems([{ item_id: p.id, source: "cny", memory_tag: `${tpDate()} 小島新春` }]);
  else await ctx.addHouseGot(p.id);
  return p;
}

// 年夜飯：14 道菜（GPT 畫的圖）
const DISH_KEY = { 花生湯圓: "tangyuan", 八寶芋泥: "taro", 紅燒獅子頭: "lionhead", 蒜炒花枝: "squid", 元寶水餃: "dumpling", 發粿: "fagui", 甜年糕: "niangao", 蘿蔔糕: "radish", 櫻花蝦米糕: "ricecake", 滷蹄膀: "pork", 佛跳牆: "fotiao", 白斬雞: "chicken", 清蒸全魚: "fish", 長年菜: "greens" };
const DISH_AR = { tangyuan: 0.771 };
const dishImg = (n) => `dish-${DISH_KEY[n]}.webp`;
// 五桌，每桌擺三天；元宵換湯圓
const TABLES = [[-2, 1, "除夕前一天～初二"], [2, 4, "初三～初五"], [5, 7, "初六～初八"], [8, 10, "初九～十一"], [11, 13, "十二～十四"]];
const tableOf = (off) => TABLES.findIndex(([a, b]) => off >= a && off <= b);

// ====================================================================
// 小島：大掃除灰塵、紅燈籠、羊年小羊、走春進行中
// ====================================================================
const DUST = [[40, 200], [80, 236], [130, 214], [168, 250], [210, 222], [250, 246], [292, 214], [326, 238], [60, 262], [190, 274], [306, 270], [112, 270]];
export function cnyIslandHTML(ctx) {
  const I = cnyInfo(); if (!I.on || !ST) return "";
  const d = D(), cleanedN = DUST.filter((_, i) => d["dust:" + i]).length, cleaned = cleanedN >= DUST.length;
  const showDust = I.off <= -1 && !cleaned;
  const deco = cleaned || I.off >= 0;
  const cord = `<path d="M0 22 Q90 44 180 26 T360 24" stroke="#7A6656" stroke-width="1" fill="none"/>`;
  const dust = showDust ? DUST.map(([x, y], i) => d["dust:" + i] ? "" : `<g class="cny-dust" data-dust="${i}"><circle cx="${x}" cy="${y}" r="12" fill="#B7AFA6" stroke="#8A7F76" stroke-width="1.4" stroke-dasharray="3 2"/><circle cx="${x - 4}" cy="${y - 2}" r="1.6" fill="#4A3D33"/><circle cx="${x + 4}" cy="${y - 2}" r="1.6" fill="#4A3D33"/><path d="M${x - 2} ${y + 3} q2 2 4 0" stroke="#4A3D33" stroke-width="1.2" fill="none"/></g>`).join("") : "";
  return `<svg class="cny-over" viewBox="0 0 360 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${deco ? cord + [[40, 36], [110, 44], [180, 34], [250, 40], [320, 34]].map(([x, y], i) => lant(x, y + 10, i % 2 ? 0.8 : 1)).join("") : ""}${sheep(322, 200, 1.1)}${dust}</svg>`;
}
export function cnyIslandBanner() {
  const I = cnyInfo(); if (!I.on || !ST) return "";
  const d = D(), cleanedN = DUST.filter((_, i) => d["dust:" + i]).length;
  const bits = [];
  if (I.off <= -1 && cleanedN < DUST.length) bits.push(`🧹 大掃除 ${cleanedN}/${DUST.length}・點灰塵小球`);
  const w = d.walk; if (w && w.step >= 0 && !d.walk_pc) bits.push(`🧧 走春中・第 ${w.step + 1} 站「${STEPS[w.step].t}」`);
  return bits.length ? `<button class="cny-banner" id="cnyBanner">${bits.join("　")} ›</button>` : "";
}
export function bindCnyIsland(v, ctx) {
  v.querySelectorAll(".cny-dust").forEach((g) => g.addEventListener("click", async (e) => {
    e.stopPropagation(); g.classList.add("gone");
    const i = g.dataset.dust, I = cnyInfo();
    try {
      await ctx.api.cnyClaim(I.year, "dust:" + i, ctx.meId());
      await cnyLoad(ctx.api, true);
      if (DUST.every((_, k) => D()["dust:" + k])) { await ctx.api.cnyClaim(I.year, "clean_bonus:" + ctx.meId(), true, 5); await cnyLoad(ctx.api, true); ctx.toast("✨ 大掃除完成！紅燈籠掛上去了，福氣 +5"); }
      setTimeout(ctx.rerender, 350);
    } catch (err) { ctx.toast(err.message); }
  }));
  v.querySelector("#cnyBanner")?.addEventListener("click", () => ctx.openCny(D().walk && !D().walk_pc ? "walk" : "today"));
}

// ====================================================================
// 小屋：春聯（在「布置」裡選）、年夜飯（小屋下方）
// ====================================================================
const vtext = (x, y, s, fs) => [...s].map((ch, i) => `<text x="${x}" y="${y + i * (fs + 1.2)}" font-size="${fs}" text-anchor="middle" fill="#2E2A26" font-weight="700" font-family="serif">${ch}</text>`).join("");
export function cnyHouseExtra() {
  const I = cnyInfo(); if (!I.on || I.off > 14 || !ST) return "";
  const cp = D().couplet; if (!cp || cp.i < 0) return "";
  const c = C.couplets[cp.i] || C.couplets[0], dou = cp.dou || "春";
  return `<g class="cny-couplet"><rect x="139" y="32" width="10.5" height="72" rx="1.5" fill="#C9302C" stroke="#8E2A22" stroke-width="1"/>${vtext(144.25, 42, c.right, 8.2)}
    <rect x="210.5" y="32" width="10.5" height="72" rx="1.5" fill="#C9302C" stroke="#8E2A22" stroke-width="1"/>${vtext(215.75, 42, c.left, 8.2)}
    <rect x="150" y="6" width="60" height="16" rx="1.5" fill="#C9302C" stroke="#8E2A22" stroke-width="1"/><text x="180" y="18" font-size="10.5" text-anchor="middle" fill="#2E2A26" font-weight="700" font-family="serif" letter-spacing="2">${c.top}</text>
    <g transform="translate(180 124) rotate(45)"><rect x="-9" y="-9" width="18" height="18" fill="#C9302C" stroke="#8E2A22" stroke-width="1"/></g><text x="180" y="128.5" font-size="11" text-anchor="middle" fill="#2E2A26" font-weight="700" font-family="serif" transform="rotate(180 180 124.5)">${dou}</text></g>`;
}
export function cnyEditHTML(ctx) {
  const I = cnyInfo(); if (!I.on || I.off > 14 || !ST) return "";
  const cp = D().couplet || { i: -1, dou: "春" }, esc = ctx.esc;
  return `<div class="card house-style cny-cpl"><b>🧧 春聯 <span class="muted small">（春節限定，元宵後自動收起來）</span></b>
    <div class="cpl-list"><button data-cp="-1" class="${cp.i < 0 ? "on" : ""}">不貼春聯</button>${C.couplets.map((c, i) => `<button data-cp="${i}" class="${i === cp.i ? "on" : ""}">${esc(c.right)}｜${esc(c.left)}<br><small>橫批：${esc(c.top)}</small></button>`).join("")}</div>
    <div class="row" style="margin-top:8px"><span class="small muted">斗方</span>${C.doufang.map((ch) => `<button class="chip ${ch === (cp.dou || "春") ? "on" : ""}" data-dou="${esc(ch)}">${esc(ch)}</button>`).join("")}</div></div>`;
}
export function bindCnyEdit(v, ctx) {
  const I = cnyInfo(); if (!I.on) return;
  const save = async (patch) => { const cur = D().couplet || { i: -1, dou: "春" }; try { await ctx.api.cnySet(I.year, "couplet", { ...cur, ...patch, by: ctx.meId() }); await cnyLoad(ctx.api, true); ctx.rerender(); } catch (e) { ctx.toast(e.message); } };
  v.querySelectorAll("[data-cp]").forEach((b) => b.onclick = () => save({ i: Number(b.dataset.cp) }));
  v.querySelectorAll("[data-dou]").forEach((b) => b.onclick = () => save({ dou: b.dataset.dou }));
}

function dinnerSVG(ctx, t, yuan, feast) {
  const d = D(), me = ctx.meId(), them = ctx.themId();
  const all = yuan ? [] : [...(d[`dish:${t}:${me}`] || []).map((n) => [n, "me"]), ...(them ? (d[`dish:${t}:${them}`] || []) : []).map((n) => [n, "them"])];
  const ring = [[108, 114], [180, 106], [252, 114], [316, 156], [252, 198], [180, 204], [108, 198], [44, 156]];
  const plates = ring.map(([x, y], i) => {
    const it = all[i];
    if (!it) return `<ellipse cx="${x}" cy="${y}" rx="26" ry="13" fill="#FFFDF9" opacity=".5" stroke="#E3D3C0" stroke-width="2" stroke-dasharray="3 3"/>`;
    const k = DISH_KEY[it[0]], w = 64, h = w * (DISH_AR[k] || 0.796);
    return `<g data-dish="${it[0]}" style="cursor:pointer"><ellipse cx="${x}" cy="${(y + h * 0.28).toFixed(1)}" rx="28" ry="8" fill="#7A2A20" opacity=".25"/><image href="${dishImg(it[0])}" x="${x - w / 2}" y="${(y - h / 2).toFixed(1)}" width="${w}" height="${h.toFixed(1)}"/>
      <circle cx="${x + 24}" cy="${(y - h / 2 + 6).toFixed(1)}" r="4" fill="${it[1] === "me" ? "#E59A8C" : "#93ABC6"}" stroke="#fff" stroke-width="1.4"/></g>`;
  }).join("");
  const pot = feast ? `<g transform="translate(180 152) scale(1.25)"><ellipse cx="0" cy="6" rx="22" ry="8" fill="#7A6656"/><ellipse cx="0" cy="0" rx="20" ry="9" fill="#E9875F" stroke="#7A6656" stroke-width="1.4"/><ellipse cx="0" cy="-1" rx="15" ry="5" fill="#F6C27A"/>${[-8, 0, 8].map((x) => `<path d="M${x} -8 q-4 -8 0 -14 q4 -6 0 -12" stroke="#fff" stroke-width="2.2" fill="none" opacity=".75" stroke-linecap="round"><animate attributeName="opacity" values=".2;.8;.2" dur="2.4s" begin="${(x + 8) / 10}s" repeatCount="indefinite"/></path>`).join("")}</g>` : "";
  const bowls = yuan ? [128, 232].map((x) => `<image href="${dishImg("花生湯圓")}" x="${x - 46}" y="114" width="92" height="71"/>`).join("") : "";
  const a = ctx.meI(), b = ctx.themI();
  return `<svg class="dinner" viewBox="0 0 360 240"><rect width="360" height="240" fill="${feast ? "#EBD8C2" : "#F3E6D6"}"/>${feast ? `<rect width="360" height="240" fill="#3A2E40" opacity=".18"/>` : ""}
    ${b ? `<svg x="52" y="4" width="96" height="96" viewBox="0 0 200 200">${ctx.avatarInner(b.species, b.variant, b.outfit, null, false)}</svg>` : ""}
    <svg x="212" y="4" width="96" height="96" viewBox="0 0 200 200">${ctx.avatarInner(a.species, a.variant, a.outfit, null, false)}</svg>
    <ellipse cx="180" cy="162" rx="176" ry="76" fill="#A9784F"/><ellipse cx="180" cy="154" rx="172" ry="72" fill="#C9483C" stroke="#8E2A22" stroke-width="2"/><ellipse cx="180" cy="154" rx="160" ry="64" fill="none" stroke="#E8B84E" stroke-width="1.4" stroke-dasharray="6 4"/>
    ${plates}${pot}${bowls}</svg>`;
}
export function cnyDinnerHTML(ctx) {
  const I = cnyInfo(); if (!I.on || I.off < -2 || !ST) return "";
  const d = D(), me = ctx.meId(), them = ctx.themId(), esc = ctx.esc;
  const yuan = I.off >= 14, t = tableOf(I.off);
  if (!yuan && t < 0) return "";
  const feast = (I.off === -1 && tpHM() >= "18:00") || I.off === 0;
  const mine = d[`dish:${t}:${me}`] || [], theirs = them ? d[`dish:${t}:${them}`] || [] : [];
  const prevHas = t > 0 && ((d[`dish:${t - 1}:${me}`] || []).length || (them && (d[`dish:${t - 1}:${them}`] || []).length));
  const ask = !yuan && t > 0 && !mine.length && !theirs.length && prevHas && !d[`table_new:${t}`];
  return `<div class="card cny-dinner"><h3>🍲 ${yuan ? "元宵湯圓" : `年夜飯・第 ${t + 1} 桌`}</h3>
    <p class="muted small">${yuan ? "元宵這天，桌上換成兩碗花生湯圓。" : `這一桌擺在 ${TABLES[t][2]}。每人挑 4 道，點桌上的菜看吉祥意思。${I.off <= -1 ? "除夕 18:00 兩人一起圍爐。" : ""}`}</p>
    ${ask ? `<div class="adv"><b>這桌菜擺三天了 🍲</b><br>要換一桌新菜嗎？兩個人都可以重新挑。<div class="row" style="margin-top:8px"><button class="btn primary" id="cnyNewTable">換一桌新菜</button><button class="btn ghost" id="cnyKeepTable">繼續吃這桌</button></div></div>` : ""}
    ${dinnerSVG(ctx, ask ? t - 1 : t, yuan, feast)}
    ${yuan || ask ? "" : `<p class="small muted" style="margin:8px 0 4px">你挑了 ${mine.length}/4 道・紅點是你、藍點是 ${esc(ctx.themName())}</p>
    <div class="row cny-dishes">${C.dishes.map((x) => { const m = mine.includes(x.name), th = theirs.includes(x.name); return `<button class="chip ${m ? "mine" : th ? "theirs" : ""}" data-pick="${esc(x.name)}" ${th ? "disabled" : ""}><img src="${dishImg(x.name)}" alt=""> ${esc(x.name)}</button>`; }).join("")}</div>`}</div>`;
}
export function bindCnyDinner(v, ctx) {
  const I = cnyInfo(); if (!I.on) return;
  const t = tableOf(I.off), me = ctx.meId(), them = ctx.themId();
  v.querySelectorAll(".cny-dinner [data-dish]").forEach((g) => g.addEventListener("click", () => { const x = C.dishes.find((z) => z.name === g.dataset.dish); ctx.toast(`${x.name}：${x.meaning}`); }));
  v.querySelectorAll(".cny-dinner [data-pick]").forEach((b) => b.onclick = async () => {
    const n = b.dataset.pick, cur = [...(D()[`dish:${t}:${me}`] || [])], i = cur.indexOf(n);
    if (i >= 0) cur.splice(i, 1); else if (cur.length >= 4) return ctx.toast("每人最多 4 道菜喔"); else { cur.push(n); const x = C.dishes.find((z) => z.name === n); ctx.toast(`${x.name}：${x.meaning}`); }
    try { await ctx.api.cnySet(I.year, `dish:${t}:${me}`, cur); await cnyLoad(ctx.api, true); ctx.rerender(); } catch (e) { ctx.toast(e.message); }
  });
  v.querySelector("#cnyNewTable")?.addEventListener("click", async () => { await ctx.api.cnySet(I.year, `table_new:${t}`, true); await cnyLoad(ctx.api, true); ctx.toast("桌子收乾淨了，一起挑新的菜吧"); ctx.rerender(); });
  v.querySelector("#cnyKeepTable")?.addEventListener("click", async () => {
    const d = D();
    await ctx.api.cnySet(I.year, `dish:${t}:${me}`, d[`dish:${t - 1}:${me}`] || []);
    if (them) await ctx.api.cnySet(I.year, `dish:${t}:${them}`, d[`dish:${t - 1}:${them}`] || []);
    await cnyLoad(ctx.api, true); ctx.toast("好，繼續吃這桌 😋"); ctx.rerender();
  });
}

// ====================================================================
// 每天第一次打開：春節小卡＋小島農民曆
// ====================================================================
function cardHTML(ctx, idx) {
  const d = C.dailyCards[idx], al = C.almanac[idx], esc = ctx.esc, goat = idx === 3 || idx === 4;
  return `<div class="cny-card"><div class="cny-head"><small>${esc(d.day)}</small><b>${esc(d.title)}</b><div class="fu"><span>${esc(C.doufang[idx % C.doufang.length])}</span></div></div>
    <div class="cny-body"><p>${esc(d.custom)}</p><p class="tip">💌 ${esc(nm(d.tip, ctx))}</p>
      ${goat ? `<div class="goat">🐑 ${esc(C.yearOfGoat.intro)}<br><b>${C.yearOfGoat.greetings.slice(0, 4).map(esc).join("・")}</b></div>` : ""}
      ${idx >= 0 && idx <= 18 ? `<div class="adv small">🐭 ${esc(C.taiSui.advice[idx % C.taiSui.advice.length])}</div>` : ""}
      <div class="alm"><h4>📖 小島農民曆 <span class="muted small">（小島版，不是真的農民曆）</span></h4>
        <div class="l"><span class="k yi">宜</span><span class="tags">${al.yi.map((x) => `<span>${esc(x)}</span>`).join("")}</span></div>
        <div class="l"><span class="k ji">忌</span><span class="tags">${al.ji.map((x) => `<span>${esc(x)}</span>`).join("")}</span></div>
        <div class="lucky"><span>🎨 幸運色・${esc(al.luckyColor)}</span><span>🧭 幸運方位・${esc(al.luckyDirection)}</span></div></div></div></div>`;
}
export async function cnyDailyCard(ctx) {
  const I = cnyInfo(); if (!I.on || I.idx == null) return;
  await cnyLoad(ctx.api);
  const k = `ci_cnycard_${I.date}_${ctx.meId()}`;
  try { if (localStorage.getItem(k)) return; localStorage.setItem(k, "1"); } catch { return; }
  const got = D()[`card:${I.idx}:${ctx.meId()}`];
  ctx.sheet(`${cardHTML(ctx, I.idx)}<div class="row"><button class="btn ghost" data-go>🧧 看今天的活動</button><button class="btn primary" data-x>${got ? "收好了" : "收下福氣 🧧 +3"}</button></div>`, (s, close) => {
    s.querySelector("[data-x]").onclick = async () => { close(); if (!got) { try { if (await ctx.api.cnyClaim(I.year, `card:${I.idx}:${ctx.meId()}`, true, 3)) ctx.toast("🧧 福氣 +3"); await cnyLoad(ctx.api, true); } catch (e) { ctx.toast(e.message); } } };
    s.querySelector("[data-go]").onclick = async () => { close(); if (!got) { try { await ctx.api.cnyClaim(I.year, `card:${I.idx}:${ctx.meId()}`, true, 3); await cnyLoad(ctx.api, true); } catch {} } ctx.openCny("today"); };
  });
}

// ====================================================================
// 除夕 23:59:50 守歲倒數
// ====================================================================
let eveTimer = null, eveShown = false;
export function cnyEveWatch(ctx) {
  if (eveTimer) return;
  eveTimer = setInterval(() => {
    const I = cnyInfo(), hm = tpHM();
    if (eveShown || !I.on || I.off !== -1 || hm < "23:59:50" || document.hidden) return;
    eveShown = true; runEve(ctx);
  }, 1000);
}
function runEve(ctx) {
  const o = document.createElement("div"); o.className = "cny-eve";
  o.innerHTML = `<div class="cracker l">${"<i></i>".repeat(9)}</div><div class="cracker r">${"<i></i>".repeat(9)}</div><div class="msg"><div class="sub">除夕夜・守歲中</div><div class="count">10</div><div class="sub">${ctx.esc(ctx.meName())} 和 ${ctx.esc(ctx.themName())} 一起等新年</div></div><button class="x" aria-label="關閉">×</button>`;
  document.body.appendChild(o);
  o.querySelector(".x").onclick = () => o.remove();
  const tick = () => {
    const now = new Date(), I = cnyInfo(tpDate(now));
    const left = I.off === -1 ? Math.max(0, Math.ceil((Date.parse(revealAt(addD(I.date, 1))) - now) / 1000)) : 0;
    if (left > 0) { o.querySelector(".count").textContent = left; return setTimeout(tick, 250); }
    o.querySelectorAll(".cracker").forEach((c) => c.classList.add("pop"));
    o.querySelector(".msg").innerHTML = `<b>新年快樂</b><div class="g">🐑 羊年大吉・${ctx.esc(C.yearOfGoat.greetings[1])}</div><div class="sub">${ctx.esc(C.yearOfGoat.intro)}</div><div class="sub" style="margin-top:8px">🧧 紅包可以拆囉！</div>`;
    for (let k = 0; k < 7; k++) setTimeout(() => {
      const cx = 40 + Math.random() * (innerWidth - 80), cy = 60 + Math.random() * innerHeight * 0.35, col = ["#F3D36B", "#E98478", "#9CC8E8", "#B5CC9F"][k % 4];
      for (let i = 0; i < 22; i++) { const s = document.createElement("i"); s.className = "spark"; const a = (i / 22) * Math.PI * 2, r = 50 + Math.random() * 30; s.style.cssText = `left:${cx}px;top:${cy}px;background:${col};--dx:${Math.cos(a) * r}px;--dy:${Math.sin(a) * r}px`; o.appendChild(s); setTimeout(() => s.remove(), 1500); }
    }, k * 380);
    setTimeout(() => o.remove(), 20000);
  };
  tick();
}

// ====================================================================
// 新春頁（小島上方的 🧧 按鈕）
// ====================================================================
const TAB_DEF = [
  ["today", "📜 今天", () => true],
  ["walk", "🙏 走春", (o) => o >= 0 && o <= 4],
  ["sleep", "😴 睡飽飽", (o) => o >= 2 && o <= 4],
  ["god", "💰 接財神", (o) => o >= 3 && o <= 5],
  ["bags", "🗑️ 送窮", (o) => o >= 4 && o <= 6],
  ["cheer", "💼 開工", (o) => o >= 5 && o <= 9],
  ["packet", "🧧 紅包", () => true],
  ["scratch", "🎫 刮刮樂", () => true],
  ["lotto", "🎱 大樂透", (o) => o >= -1],
  ["dice", "🎲 比大小", () => true],
  ["taisui", "🏮 安太歲", (o) => o <= 14],
  ["yuan", "🏮 元宵", (o) => o >= 13],
];
let tab = "today";
const local = { jiao: null };
export function cnyPill() { return cnyInfo().on ? `<button class="nourish cny-pill" id="cnyBtn" aria-label="小島新春">🧧</button>` : ""; }

export async function renderCnyPage(v, ctx, want) {
  const I = cnyInfo();
  if (want) tab = want;
  if (!I.on) { v.innerHTML = `<header class="topbar"><button class="btn ghost" id="cnyBack">← 回小島</button></header><div class="card muted">春節活動結束了，明年見 🧧</div>`; v.querySelector("#cnyBack").onclick = ctx.closeCny; return; }
  await cnyLoad(ctx.api);
  const tabs = TAB_DEF.filter(([, , ok]) => ok(I.off));
  if (!tabs.some(([k]) => k === tab)) tab = "today";
  const body = { today: vToday, walk: vWalk, sleep: vSleep, god: vGod, bags: vBags, cheer: vCheer, packet: vPacket, scratch: vScratch, lotto: vLotto, dice: vDice, taisui: vTaisui, yuan: vYuan }[tab](ctx, I);
  v.innerHTML = `<header class="cny-top"><button class="btn sm ghost" id="cnyBack">← 回小島</button><b>🧧 新春・${I.name}</b><span class="fq">福氣 ${fqOf(ctx.meId())}</span></header>
    <div class="cny-tabs">${tabs.map(([k, l]) => `<button data-ctab="${k}" class="${k === tab ? "on" : ""}">${l}</button>`).join("")}</div>
    <div id="cnyBody">${body}</div>`;
  v.querySelector("#cnyBack").onclick = ctx.closeCny;
  v.querySelectorAll("[data-ctab]").forEach((b) => b.onclick = () => { tab = b.dataset.ctab; renderCnyPage(v, ctx); scrollTo(0, 0); });
  bindPage(v, ctx, I);
}
const again = (v, ctx) => cnyLoad(ctx.api, true).then(() => renderCnyPage(v, ctx));

// ---------- 今天 ----------
function vToday(ctx, I) {
  const items = [];
  if (I.off <= -1) items.push(["🧹", "大掃除", "小島上的灰塵小球點一下就清掉，兩人一起清完福氣 +5", "island"]);
  if (I.off >= -4 && I.off <= 14) items.push(["🧧", "春聯", "到小屋按「✏️ 布置」選一組春聯", "house"]);
  if (I.off >= -2) items.push(["🍲", I.off >= 14 ? "元宵湯圓" : "年夜飯", I.off >= 14 ? "小屋下方的桌上換成湯圓了" : "到小屋下方挑菜，每人 4 道", "house"]);
  if (I.off <= -1) items.push(["🧧", "包紅包", "除夕 23:59 前包給對方，初一 00:00 才能拆", "packet"]);
  if (I.off === -1) items.push(["🎆", "守歲", "今晚 23:59:50 一起倒數迎新年", null]);
  for (const [k, l, ok] of TAB_DEF) if (!["today", "packet"].includes(k) && ok(I.off)) items.push([l.split(" ")[0], l.split(" ")[1], TIP[k], k]);
  return `${I.idx != null ? cardHTML(ctx, I.idx) : ""}
    <div class="card"><h3>今天可以做的事</h3>${items.map(([ic, t, d, go]) => `<button class="cny-todo" ${go ? `data-go="${go}"` : ""}><span>${ic}</span><span><b>${t}</b><small>${d}</small></span>${go ? "<i>›</i>" : ""}</button>`).join("")}</div>`;
}
const TIP = { walk: "一站一站去廟裡拜年，擲筊抽籤、逛廟口（初一到初五都可以）", sleep: "伸個懶腰，領雙倍福氣", god: "財神從小島飄過，點他撒福氣", bags: "把過年垃圾丟上垃圾車，送走窮神", cheer: "傳一張開工打氣卡給對方", scratch: "每天第一張免費", lotto: "除夕到初五選號，初五 20:00 開獎", dice: "兩人比大小，一天 5 回合", taisui: "兩人都安太歲，光明燈會亮起來", yuan: "放天燈、猜燈謎" };

// ---------- 走春 ----------
const STEPS = [
  { k: "ride", t: "騎車去廟口", d: "兩位島民騎著白色小機車出發去走春。", next: "到了！停好車" },
  { k: "street", t: "逛老街", d: "老街掛滿紅燈籠，地上還有鞭炮紙屑。點島民會說一句吉祥話。", next: "走進廟裡 🙏" },
  { k: "temple", t: "廟裡拜拜", d: "點「上香」「拜拜」。抽籤前要先擲筊，擲到聖筊才能抽。", next: "去廟口逛逛" },
  { k: "stalls", t: "廟口逛逛", d: "點攤販或下面的按鈕，島民就會拿著那樣小吃。", next: "牽手回家" },
  { k: "home", t: "回家", d: "夕陽下慢慢走回家，明信片寄到了。", next: "收下明信片 📮" },
];
const SNACK = {
  tanghulu: ["糖葫蘆", `<svg viewBox="0 0 30 70"><path d="M15 70 V8" stroke="#C9A06A" stroke-width="2.4" stroke-linecap="round"/>${[12, 24, 36, 48].map((y) => `<circle cx="15" cy="${y}" r="7" fill="#D9343A" stroke="#7A3A30" stroke-width="1.4"/><ellipse cx="12" cy="${y - 3}" rx="2.4" ry="1.4" fill="#fff" opacity=".8"/>`).join("")}</svg>`],
  sausage: ["烤香腸", `<svg viewBox="0 0 30 70"><path d="M15 70 V30" stroke="#C9A06A" stroke-width="2.4" stroke-linecap="round"/><rect x="8" y="4" width="14" height="40" rx="7" fill="#B9533C" stroke="#7A3A30" stroke-width="1.4"/>${[14, 22, 30].map((y) => `<path d="M10 ${y} l10 -4" stroke="#7A3A30" stroke-width="1.2"/>`).join("")}</svg>`],
  candy: ["棉花糖", `<svg viewBox="0 0 40 70"><path d="M20 70 V30" stroke="#C9A06A" stroke-width="2.4" stroke-linecap="round"/>${[[20, 16, 13], [10, 22, 9], [30, 22, 9], [14, 10, 8], [27, 9, 8], [20, 28, 8]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#F7B6CF"/>`).join("")}</svg>`],
};
const shop = (x, w, wall, door) => `<rect x="${x}" y="96" width="${w}" height="110" fill="${wall}" ${L1}/><path d="M${x - 4} 96 h${w + 8} l-6 -16 h${-w + 4} z" fill="#8E5A44" ${L1}/><rect x="${x + w / 2 - 16}" y="150" width="32" height="56" fill="${door}" ${L1}/>
  <rect x="${x + w / 2 - 26}" y="146" width="7" height="50" fill="#C9302C"/><rect x="${x + w / 2 + 19}" y="146" width="7" height="50" fill="#C9302C"/><rect x="${x + w / 2 - 14}" y="138" width="28" height="7" fill="#C9302C"/>
  <rect x="${x + 10}" y="110" width="20" height="18" fill="#BFE3F2" ${L1}/><rect x="${x + w - 30}" y="110" width="20" height="18" fill="#BFE3F2" ${L1}/>`;
const SCN = {
  street: () => `<rect width="360" height="300" fill="#F4E6D6"/><rect width="360" height="110" fill="#CFE3EC"/>${shop(8, 104, "#F3E3C8", "#A97E5C")}${shop(126, 108, "#EFD2C4", "#8E6A4E")}${shop(248, 104, "#E7E0CC", "#A97E5C")}
    <path d="M0 60 Q90 84 180 64 T360 62" stroke="#7A6656" stroke-width="1" fill="none"/>${[30, 80, 130, 180, 230, 280, 330].map((x, i) => lant(x, 74 + (i % 2) * 4, 0.8)).join("")}
    <path d="M0 206 H360 V300 H0 Z" fill="#D9C4A8"/>${Array.from({ length: 8 }, (_, i) => `<rect x="${i * 46}" y="206" width="44" height="94" fill="none" stroke="#C9B293" stroke-width="1"/>`).join("")}
    ${[[40, 230], [96, 262], [160, 240], [210, 276], [300, 248], [330, 280]].map(([x, y]) => `<rect x="${x}" y="${y}" width="5" height="3" fill="#D9484F" transform="rotate(${x % 50} ${x} ${y})"/>`).join("")}`,
  temple: (lit) => `<rect width="360" height="300" fill="#F3E3CF"/><rect width="360" height="120" fill="#F6D8C2"/>${lit ? `<circle cx="180" cy="70" r="120" fill="#FFE9A8" opacity=".35"/>` : ""}
    <path d="M30 96 Q180 46 330 96 L318 104 H42 Z" fill="#C24A3E" ${L1}/><path d="M22 98 q8 -18 26 -14 M338 98 q-8 -18 -26 -14" stroke="#E8B84E" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M70 64 Q180 30 290 64 L282 70 H78 Z" fill="#D9584C" ${L1}/><circle cx="180" cy="44" r="7" fill="#E8B84E" ${L1}/>
    <rect x="52" y="104" width="256" height="104" fill="#E9C9A6" ${L1}/>${[62, 112, 238, 288].map((x) => `<rect x="${x}" y="104" width="12" height="104" fill="#C9302C" ${L1}/>`).join("")}
    <rect x="142" y="126" width="76" height="82" fill="#8E3A2E" ${L1}/><path d="M180 126 v82" stroke="#E8B84E" stroke-width="2"/>${[[158, 150], [202, 150], [158, 180], [202, 180]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#E8B84E"/>`).join("")}
    <rect x="154" y="110" width="52" height="12" fill="#3A3046"/><text x="180" y="120" font-size="9" text-anchor="middle" fill="#E8B84E" font-family="serif">小島宮</text>
    ${lant(40, 120, 1.1)}${lant(320, 120, 1.1)}<path d="M0 208 H360 V300 H0 Z" fill="#D9C4A8"/>
    <g transform="translate(180 236)"><path d="M-32 -16 h64 l-8 30 h-48 z" fill="#B88A2E" ${L1}/><ellipse cx="0" cy="-16" rx="34" ry="7" fill="#C9A045" ${L1}/><path d="M-26 14 l-6 12 M26 14 l6 12 M0 14 v12" stroke="#7A6656" stroke-width="3"/>
      ${[-8, 0, 8].map((x) => `<path d="M${x} -16 v-18" stroke="#B9583C" stroke-width="2"/><circle cx="${x}" cy="-35" r="1.6" fill="#F3A65A"/>`).join("")}
      ${[-8, 0, 8].map((x, i) => `<path d="M${x} -38 q-6 -10 0 -20 q6 -10 0 -22" stroke="#fff" stroke-width="${lit ? 4 : 2.4}" fill="none" opacity=".7" stroke-linecap="round"><animate attributeName="opacity" values=".2;.8;.2" dur="2.6s" begin="${i * 0.6}s" repeatCount="indefinite"/></path>`).join("")}</g>`,
  stalls: () => `<rect width="360" height="300" fill="#F3E3CF"/><rect width="360" height="110" fill="#F6D8C2"/><path d="M110 70 Q180 40 250 70 L244 74 H116 Z" fill="#C24A3E" opacity=".6"/><rect x="124" y="74" width="112" height="40" fill="#E9C9A6" opacity=".6"/>
    ${[[14, "#E98478", "tanghulu"], [128, "#F3B26B", "sausage"], [242, "#B5A3D6", "candy"]].map(([x, c, k]) => `<g data-snack="${k}" style="cursor:pointer"><rect x="${x}" y="120" width="104" height="70" fill="#FBF7F0" ${L1}/><path d="M${x - 6} 120 h116 l-8 -22 h-100 z" fill="${c}" ${L1}/>${[0, 1, 2, 3].map((i) => `<path d="M${x - 6 + i * 29} 120 q14 10 29 0" fill="#FBF7F0" ${L1}/>`).join("")}
      <text x="${x + 52}" y="160" font-size="14" text-anchor="middle" fill="#5A4A3E">${SNACK[k][0]}</text><svg x="${x + 40}" y="164" width="24" height="26" viewBox="0 0 40 70">${SNACK[k][1].replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "")}</svg></g>`).join("")}
    <path d="M0 196 H360 V300 H0 Z" fill="#D9C4A8"/>`,
  home: () => `<defs><linearGradient id="cnydusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F2B8A0"/><stop offset="1" stop-color="#F8E3C8"/></linearGradient></defs><rect width="360" height="300" fill="url(#cnydusk)"/>
    <circle cx="290" cy="120" r="26" fill="#F7C98A"/><path d="M0 150 Q120 130 240 146 T360 140 V300 H0 Z" fill="#C9D9B5"/>
    <g transform="translate(250 128) scale(.28)"><path d="M30 96 Q180 46 330 96 L318 104 H42 Z" fill="#C24A3E"/><rect x="52" y="104" width="256" height="104" fill="#E9C9A6"/></g>
    <path d="M150 300 Q190 220 270 160" stroke="#E9D9BE" stroke-width="40" fill="none" stroke-linecap="round"/>`,
};
const jiaoSVG = (up) => `<svg viewBox="0 0 60 40" width="56"><path d="M6 30 Q30 ${up ? -6 : 6} 54 30 Q30 ${up ? 18 : 40} 6 30 z" fill="${up ? "#D9484F" : "#B8281F"}" stroke="#7A3A30" stroke-width="2"/></svg>`;
const tube = `<svg viewBox="0 0 90 130" class="tube" id="tube">${[18, 30, 42, 54, 66].map((x, i) => `<rect x="${x}" y="${6 + (i % 2) * 6}" width="6" height="50" rx="2" fill="#E3C79A" stroke="#7A6656" stroke-width="1"/>`).join("")}<path d="M12 40 h66 l-6 84 h-54 z" fill="#C9302C" stroke="#7A3A30" stroke-width="2"/><rect x="30" y="62" width="30" height="40" rx="3" fill="#E8B84E"/><text x="45" y="90" font-size="18" text-anchor="middle" fill="#C9302C" font-family="serif" font-weight="700">籤</text></svg>`;
function walkStage(ctx, st) {
  const me = ctx.meI(), th = ctx.themI();
  if (st.k === "ride") return `<div class="stage">${ctx.rideSVG({ driver: th || me, passenger: me, phase: "day" })}</div>`;
  const d = D(), lit = d["incense:" + ctx.meId()] && (!ctx.themId() || d["incense:" + ctx.themId()]);
  const held = (who, id) => (st.k === "stalls" || st.k === "home") && d["snack:" + id] ? `<span class="held">${SNACK[d["snack:" + id]][1]}</span>` : "";
  const isl = (cls, who, id) => `<div class="isl ${cls} ${st.k === "temple" ? "wa" : ""}" ${st.k === "stalls" ? "" : `data-greet="1"`} style="${st.k === "temple" ? (cls === "a" ? "left:2%;width:30%" : "right:2%;width:30%") : ""}${st.k === "stalls" ? ";pointer-events:none" : ""}">${av(ctx, who)}${held(who, id)}</div>`;
  return `<div class="stage" id="stg"><svg viewBox="0 0 360 300" preserveAspectRatio="xMidYMid slice">${SCN[st.k](lit)}</svg>${th ? isl("a", "them", ctx.themId()) : ""}${isl("b", "me", ctx.meId())}</div>`;
}
function vWalk(ctx, I) {
  const d = D(), w = d.walk, esc = ctx.esc, me = ctx.meId();
  if (d.walk_pc) return `<div class="card"><h3>🧧 今年的走春完成了</h3><p class="muted small">新春廟會明信片收進「日記 → 回憶」了。</p>${ctx.postcardHTML("cny", [ctx.meI(), ctx.themI()].filter(Boolean), d.walk_pc.at.slice(0, 10).replaceAll("-", "/"), esc, null, "cnywalk")}</div>${fortuneCard(ctx)}`;
  if (!w) return `<div class="card" style="text-align:center"><h3>🧧 出門走春</h3><p class="small" style="line-height:1.7">一年一次，不花旅行能量。兩位島民一站一站去廟裡拜年，每一站都由你們按「下一步」前進，兩個人誰按都可以。初一到初五都能出發。</p><button class="btn primary wide" data-walk="start">出門走春 🛵</button></div>`;
  const st = STEPS[w.step], f = d["fortune:" + me];
  let extra = "";
  if (st.k === "temple") {
    const j = local.jiao, inc = d["incense:" + me];
    extra = `<div class="card"><div class="row"><button class="btn" data-walk="incense" ${inc ? "disabled" : ""}>${inc ? "已上香 ✓" : "🪔 上香"}</button><button class="btn" data-walk="bow">🙏 拜拜</button></div></div>
      <div class="card" style="text-align:center"><h3>🌙 擲筊 → 🎋 抽籤</h3>
      ${f != null ? fortuneSlip(ctx, f) : j === "sheng" ? `${tube}<p class="small">聖筊！神明同意了，可以抽籤。</p><button class="btn primary" data-walk="draw">搖一搖，抽一支</button>`
        : `<div class="row" style="justify-content:center;min-height:50px">${j === "xiao" ? jiaoSVG(true) + jiaoSVG(true) : j === "yin" ? jiaoSVG(false) + jiaoSVG(false) : jiaoSVG(true) + jiaoSVG(false)}</div>
           <p class="small">${j === "xiao" ? "笑筊（兩個正面）：神明笑笑，再擲一次。" : j === "yin" ? "陰筊（兩個反面）：時機未到，再擲一次。" : "一正一反是「聖筊」，才能抽籤。"}</p><button class="btn primary" data-walk="toss">擲筊</button>`}</div>`;
  }
  if (st.k === "stalls") extra = `<div class="row" style="margin-top:10px">${Object.entries(SNACK).map(([k, [n, s]]) => `<button class="chip ${d["snack:" + me] === k ? "on" : ""}" data-snack="${k}"><span class="snk">${s}</span> ${n}</button>`).join("")}</div>`;
  return `<div class="row" style="gap:4px;margin:2px 0 8px">${STEPS.map((_, i) => `<span style="flex:1;height:6px;border-radius:9px;background:${i <= w.step ? "#C9483C" : "#EADFD3"}"></span>`).join("")}</div>
    <div class="card" style="margin-bottom:10px"><b>第 ${w.step + 1} 站・${st.t}</b><p class="small muted" style="margin:4px 0 0">${st.d}</p></div>
    ${walkStage(ctx, st)}${extra}<button class="btn primary wide" data-walk="next" style="margin-top:10px">${st.next}</button>`;
}
const fortuneSlip = (ctx, i) => { const f = C.fortunes[i], esc = ctx.esc; return `<div class="slip"><span class="rank">${esc(f.rank)}</span><div class="poem">${f.poem.map(esc).join("<br>")}</div><p class="small" style="line-height:1.7;text-align:left">${esc(f.meaning)}</p></div>`; };
const fortuneCard = (ctx) => { const d = D(), mi = d["fortune:" + ctx.meId()], ti = ctx.themId() ? d["fortune:" + ctx.themId()] : null; return mi == null && ti == null ? "" : `<div class="card"><h3>🎋 今年的籤</h3>${mi != null ? `<p class="small"><b>你的</b></p>${fortuneSlip(ctx, mi)}` : ""}${ti != null ? `<p class="small" style="margin-top:10px"><b>${ctx.esc(ctx.themName())} 的</b></p>${fortuneSlip(ctx, ti)}` : ""}</div>`; };

// ---------- 初三、初四、初五、初六 ----------
function vSleep(ctx, I) {
  const got = D()["sleep:" + ctx.meId()];
  return `<div class="stage">${ctx.sceneSVG({ phase: "dawn", mailbox: false })}<div style="position:absolute;inset:0;background:rgba(40,36,64,.25)"></div>
    ${[[24, 58], [70, 60]].map(([x, y], i) => `<span class="zzz" style="left:${x}%;top:${y}%;animation-delay:${i * 1.1}s">z<small>z</small></span>`).join("")}
    ${ctx.themI() ? `<div class="isl a">${av(ctx, "them", "sleepy")}</div>` : ""}<div class="isl b">${av(ctx, "me", "sleepy")}</div></div>
    <div class="card" style="margin-top:12px"><h3>😴 睡到自然醒</h3><p class="small" style="line-height:1.7">今天島民在家賴床，什麼都不用趕。睡飽了按一下，領雙倍的福氣。</p>
    <button class="btn primary wide" data-act="sleep" ${got ? "disabled" : ""}>${got ? "今天睡飽了 ✓" : "伸個懶腰起床 🧧 +6"}</button></div>`;
}
const godSVG = `<svg viewBox="0 0 100 110"><path d="M22 60 q28 -18 56 0 l6 40 h-68 z" fill="#C9302C" stroke="#7A3A30" stroke-width="2"/><path d="M50 58 v42" stroke="#E8B84E" stroke-width="3"/>
  <circle cx="50" cy="44" r="20" fill="#F6DCC2" stroke="#7A6656" stroke-width="2"/><path d="M38 52 q12 22 24 0 q-2 14 -12 18 q-10 -4 -12 -18z" fill="#3A3330"/>
  <circle cx="43" cy="42" r="2" fill="#3A3330"/><circle cx="57" cy="42" r="2" fill="#3A3330"/><ellipse cx="38" cy="48" rx="3" ry="2" fill="#F2A6A0"/><ellipse cx="62" cy="48" rx="3" ry="2" fill="#F2A6A0"/>
  <path d="M30 30 q20 -22 40 0 z" fill="#C9302C" stroke="#7A3A30" stroke-width="2"/><rect x="28" y="26" width="44" height="7" rx="3" fill="#E8B84E" stroke="#B88A2E" stroke-width="1.4"/><path d="M28 28 l-14 -4 v6 z M72 28 l14 -4 v6 z" fill="#3A3330"/>
  <g transform="translate(50 80)"><path d="M-16 0 q16 -12 32 0 q-4 10 -16 10 q-12 0 -16 -10z" fill="#F3D36B" stroke="#B88A2E" stroke-width="1.6"/><ellipse cx="0" cy="-4" rx="7" ry="5" fill="#F7E08B" stroke="#B88A2E" stroke-width="1.4"/></g></svg>`;
function vGod(ctx, I) {
  const d = D(), got = d["god:" + ctx.meId()], tg = ctx.themId() && d["god:" + ctx.themId()];
  return `<div class="stage" id="stg">${ctx.sceneSVG({ phase: "day", mailbox: false })}${got ? "" : `<div class="god" data-act="god">${godSVG}</div>`}${ctx.themI() ? `<div class="isl a">${av(ctx, "them")}</div>` : ""}<div class="isl b">${av(ctx, "me")}</div></div>
    <div class="card" style="margin-top:12px"><h3>💰 接財神</h3><p class="small" style="line-height:1.7">財神從小島上空飄過去，點他就會撒下福氣 🧧+5。兩人都接到，再各多送 +5。初四到初六都可以接。</p>
    <p class="small">已經接到財神：${[got && "你", tg && ctx.esc(ctx.themName())].filter(Boolean).join("、") || "還沒有"}</p></div>`;
}
const BAGS = [[1, 64], [2, 82], [44, 80], [86, 80], [62, 86]];
const bagSVG = `<svg viewBox="0 0 60 64"><path d="M14 22 q-10 34 8 40 h16 q18 -6 8 -40 z" fill="#5E5A57" stroke="#3A3330" stroke-width="2"/><path d="M22 22 q8 -14 16 0" fill="none" stroke="#3A3330" stroke-width="3"/><path d="M20 18 l6 6 M40 18 l-6 6" stroke="#3A3330" stroke-width="3" stroke-linecap="round"/><circle cx="25" cy="40" r="2" fill="#fff"/><circle cx="35" cy="40" r="2" fill="#fff"/><path d="M27 47 q3 -3 6 0" stroke="#fff" stroke-width="1.6" fill="none"/></svg>`;
const truck = `<div style="position:absolute;left:38%;top:47%;width:24%"><svg viewBox="0 0 120 80" style="width:100%;height:auto;display:block"><rect x="4" y="18" width="74" height="44" rx="6" fill="#F3D36B" stroke="#7A6656" stroke-width="2"/><rect x="78" y="30" width="34" height="32" rx="5" fill="#F7E08B" stroke="#7A6656" stroke-width="2"/><rect x="86" y="36" width="20" height="12" rx="2" fill="#BFE3F2"/><circle cx="26" cy="66" r="9" fill="#5E5250" stroke="#7A6656" stroke-width="2"/><circle cx="94" cy="66" r="9" fill="#5E5250" stroke="#7A6656" stroke-width="2"/><text x="40" y="46" font-size="13" text-anchor="middle" fill="#7A6656">♪ 垃圾車</text></svg></div>`;
function vBags(ctx, I) {
  const d = D(), n = BAGS.filter((_, i) => d["bag:" + i]).length;
  return `<div class="stage" id="stg">${ctx.sceneSVG({ phase: "day", mailbox: false })}${truck}${ctx.themI() ? `<div class="isl a">${av(ctx, "them")}</div>` : ""}<div class="isl b">${av(ctx, "me")}</div>
    ${BAGS.map(([x, y], i) => d["bag:" + i] ? "" : `<div class="cny-bag" data-bag="${i}" style="left:${x}%;top:${y}%">${bagSVG}</div>`).join("")}</div>
    <div class="card" style="margin-top:12px"><h3>🗑️ 送窮・倒過年垃圾 ${n}/${BAGS.length}</h3><p class="small" style="line-height:1.7">${n === BAGS.length ? "垃圾都送上垃圾車了，窮神也一起送走！兩人各得 🧧+3。" : "過年垃圾堆在小島上，點一下就丟上垃圾車，兩個人一起丟比較快。"}</p></div>`;
}
function vCheer(ctx, I) {
  const d = D(), esc = ctx.esc, toMe = ctx.themId() && d["cheer:" + ctx.themId()], mine = d["cheer:" + ctx.meId()];
  return `<div class="card"><h3>💼 開工打氣卡</h3>
    ${toMe ? `<p class="muted small">${esc(ctx.themName())} 傳給你：</p><div class="cheer">${esc(toMe.text)}<div style="font-size:30px;margin-top:6px">💪🧧</div></div>` : `<p class="muted small">${esc(ctx.themName())} 還沒傳打氣卡給你。</p>`}
    <p class="small" style="margin-top:12px"><b>${mine ? "你傳的：" : `挑一張傳給 ${esc(ctx.themName())}`}</b></p>
    ${mine ? `<div class="cheer small">${esc(mine.text)}</div><button class="btn ghost" data-act="recheer" style="margin-top:8px">重傳一張</button>` : `<div class="row">${C.workCheerCards.map((t, i) => `<button class="chip" data-cheer="${i}">${esc(t)}</button>`).join("")}</div>`}</div>`;
}

// ---------- 紅包 ----------
const envSVG = (open, amt) => `<svg viewBox="0 0 180 230" class="env"><rect x="10" y="10" width="160" height="210" rx="12" fill="#C9302C" stroke="#8E2A22" stroke-width="2"/>
  ${open ? `<rect x="22" y="-10" width="136" height="120" rx="8" fill="#FFF8EA" stroke="#E8B84E" stroke-width="2"><animate attributeName="y" from="40" to="-10" dur=".6s" fill="freeze"/></rect>` : ""}
  <path d="M10 22 Q90 ${open ? 0 : 96} 170 22" fill="#B8281F" stroke="#8E2A22" stroke-width="2"/><circle cx="90" cy="${open ? 30 : 92}" r="20" fill="#E8B84E" stroke="#B88A2E" stroke-width="2"/><text x="90" y="${open ? 37 : 99}" font-size="20" text-anchor="middle" fill="#C9302C" font-weight="700" font-family="serif">福</text>
  <text x="90" y="190" font-size="14" text-anchor="middle" fill="#F6D98A" font-family="serif">${open ? `🧧 ${amt} 福氣` : "初一 00:00 才能拆"}</text></svg>`;
function vPacket(ctx, I) {
  const esc = ctx.esc, mine = ST.packets.find((p) => p.mine), toMe = ST.packets.find((p) => !p.mine);
  const canSeal = I.off <= -1 && ctx.themId();
  const send = canSeal ? `<div class="card"><h3>🧧 ${mine ? "重包" : "包紅包給"} ${esc(ctx.themName())}</h3><p class="muted small">除夕 23:59 前都可以包${mine ? "（重包會先把上一包的福氣退回來）" : ""}，初一 00:00 對方才能拆。</p>
    <div class="row">${C.redPacketBlessings.map((b, i) => `<button class="chip" data-bl="${i}">${esc(b)}</button>`).join("")}</div>
    <textarea id="blText" class="input" rows="2" maxlength="40" placeholder="寫一句給對方的話" style="margin-top:8px"></textarea>
    <p class="small"><b>放多少福氣</b>：<span id="amtV">${Math.min(8, Math.max(1, fqOf(ctx.meId())))}</span>（你有 ${fqOf(ctx.meId())}）</p><input type="range" id="amt" min="1" max="${Math.max(1, fqOf(ctx.meId()))}" value="${Math.min(8, Math.max(1, fqOf(ctx.meId())))}" style="width:100%">
    <button class="btn primary wide" data-act="seal" style="margin-top:8px" ${fqOf(ctx.meId()) < 1 ? "disabled" : ""}>${fqOf(ctx.meId()) < 1 ? "先去收下每日小卡存點福氣吧" : "包好了 🧧"}</button></div>` : "";
  const mineCard = mine ? `<div class="card" style="text-align:center"><h3>你給 ${esc(ctx.themName())} 的紅包</h3>${envSVG(false)}<p class="small">「${esc(mine.msg)}」・${mine.amt} 福氣</p><p class="muted small">${mine.opened_at ? "對方已經拆開了 💌" : I.off <= -1 ? "初一 00:00 對方才能拆" : "等對方來拆"}</p></div>` : "";
  const toMeCard = toMe ? `<div class="card" style="text-align:center"><h3>🧧 ${esc(ctx.themName())} 給你的紅包</h3>${envSVG(!!toMe.opened_at, toMe.amt)}
    ${toMe.opened_at ? `<p style="font-size:17px;line-height:1.7">「${esc(toMe.msg)}」</p><p class="muted small">福氣 +${toMe.amt} 已經放進你的口袋</p>` : `<button class="btn primary" data-act="openpkt" data-id="${toMe.id}">拆紅包！</button>`}</div>`
    : I.off >= 0 ? `<div class="card muted small">${esc(ctx.themName())} 今年沒有包紅包給你，或還沒到可以拆的時間。</div>` : "";
  return send + mineCard + toMeCard;
}

// ---------- 刮刮樂 ----------
let prize = null;
function newPrize() {
  const r = Math.random();
  if (r < 0.4) return { kind: "lose", line: rnd(C.scratchPrizes.lose) };
  if (r < 0.8) return { kind: "fq", v: rnd([3, 5, 5, 8, 10, 20]), line: rnd(C.scratchPrizes.win) };
  return { kind: "item", line: rnd(C.scratchPrizes.win) };
}
function vScratch(ctx, I) {
  const free = !D()[`scrfree:${I.date}:${ctx.meId()}`];
  if (!prize) return `<div class="card" style="text-align:center"><h3>🎫 新春刮刮樂</h3><p class="muted small">每天第一張免費，之後每張 5 福氣。可能刮到福氣、新春限定的衣服或小屋家具。</p>
    <button class="btn primary" data-act="buy">${free ? "拿一張（今天免費）" : "買一張（5 福氣）"}</button></div>`;
  const it = prize.item;
  const body = prize.kind === "lose" ? `<div class="big">🍃</div><b>銘謝惠顧</b><div class="small muted">${ctx.esc(prize.line)}</div>`
    : prize.kind === "fq" ? `<div class="big">🧧</div><b>福氣 +${prize.v}</b><div class="small muted">${ctx.esc(prize.line)}</div>`
    : `<div class="big">🎁</div><b>${ctx.esc(it.name)}</b><div class="small muted">新春限定${ctx.esc(it.type)}・${ctx.esc(it.desc)}</div>`;
  return `<div class="card" style="text-align:center"><h3>🎫 新春刮刮樂</h3><p class="muted small">用手指刮開銀色那層</p>
    <div class="scratch"><div class="prize">${body}</div>${prize.claimed ? "" : `<canvas id="cv" width="680" height="360"></canvas>`}</div>
    <button class="btn primary" data-act="buy">${free ? "再拿一張（今天免費）" : "再買一張（5 福氣）"}</button></div>`;
}
function setupScratch(v, ctx, I) {
  const cv = v.querySelector("#cv"); if (!cv) return; const g = cv.getContext("2d");
  const grd = g.createLinearGradient(0, 0, 680, 360); grd.addColorStop(0, "#C9C9CF"); grd.addColorStop(0.5, "#E8E8EC"); grd.addColorStop(1, "#B9B9C1");
  g.fillStyle = grd; g.fillRect(0, 0, 680, 360); g.fillStyle = "#9C9CA6"; g.font = "bold 44px sans-serif"; g.textAlign = "center"; g.fillText("刮刮看 🧧 新春好運", 340, 170); g.font = "28px sans-serif"; g.fillText("小島限定", 340, 220);
  g.globalCompositeOperation = "destination-out";
  let down = false, done = false;
  const pt = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * 680 / r.width, (e.clientY - r.top) * 360 / r.height]; };
  const scr = (e) => { if (!down || done) return; const [x, y] = pt(e); g.beginPath(); g.arc(x, y, 34, 0, Math.PI * 2); g.fill(); };
  const check = () => { const d = g.getImageData(0, 0, 680, 360).data; let c = 0; for (let i = 3; i < d.length; i += 64) if (d[i] === 0) c++; if (c / (d.length / 64) > 0.55 && !done) { done = true; cv.style.transition = "opacity .5s"; cv.style.opacity = 0; reveal(ctx, I); } };
  cv.onpointerdown = (e) => { down = true; cv.setPointerCapture(e.pointerId); scr(e); };
  cv.onpointermove = scr; cv.onpointerup = () => { down = false; check(); };
}
async function reveal(ctx, I) {
  if (!prize || prize.claimed) return; prize.claimed = true;
  try {
    if (prize.kind === "fq") { await ctx.api.cnyClaim(I.year, `scr:${prize.id}`, prize.v, prize.v); ctx.toast(`🧧 福氣 +${prize.v}`); }
    else if (prize.kind === "item") { await ctx.api.cnyClaim(I.year, `scr:${prize.id}`, prize.item.id, 0); ctx.toast(`🎁 ${prize.item.name} 放進${prize.item.k === "c" ? "衣櫃" : "小屋（布置裡可以擺）"}了！`); }
    else ctx.toast(prize.line);
    await cnyLoad(ctx.api, true); ctx.refreshFq?.();
  } catch (e) { ctx.toast(e.message); }
}

// ---------- 大樂透 ----------
function vLotto(ctx, I) {
  const d = D(), esc = ctx.esc, me = ctx.meId(), them = ctx.themId();
  const mine = d["lotto:" + me] || [], theirs = them ? d["lotto:" + them] || [] : [];
  const drawn = d.lotto_draw, open = Date.now() >= lottoAt(I.lny);
  if (open && drawn) {
    const res = (arr) => { const h = arr.filter((x) => drawn.includes(x)).length; const R = C.lotteryLines.result; return [h, h === 4 ? R.jackpot : h === 3 ? R.three : h === 2 ? R.two : h === 1 ? R.one : R.none]; };
    const same = mine.length === 4 && [...mine].sort().join() === [...theirs].sort().join();
    return `<div class="card" style="text-align:center"><h3>🎱 島嶼大樂透・開獎結果</h3><p class="muted small">${esc(C.lotteryLines.opening[I.year % 4])}</p>
      <div class="balls">${drawn.map((n, i) => `<div class="ball" style="animation-delay:${i * 0.5}s">${n}</div>`).join("")}</div>
      ${[["你", mine], [ctx.themName(), theirs]].map(([n, arr]) => { const [h, line] = res(arr); return `<div class="adv" style="text-align:left"><b>${esc(n)}</b>：${arr.length ? arr.map((x) => (drawn.includes(x) ? `<b style="color:var(--terra)">${x}</b>` : x)).join("、") : "沒有選號"}　→ 中 ${h} 個<br>${esc(line)}</div>`; }).join("")}
      ${same ? `<div class="adv">💞 ${esc(C.lotteryLines.result.sameNumbers)}</div>` : ""}
      ${d["lotto_prize:" + me] ? `<p class="muted small">獎品領好了 ✓</p>` : `<button class="btn primary" data-act="lottoPrize">領獎</button>`}</div>`;
  }
  if (open && !drawn) return `<div class="card" style="text-align:center"><h3>🎱 島嶼大樂透</h3><p class="small">${esc(rnd(C.lotteryLines.opening))}</p><button class="btn primary" data-act="lottoDraw">開獎！</button></div>`;
  return `<div class="card"><h3>🎱 島嶼大樂透</h3><p class="small" style="line-height:1.7">除夕到初五，每人選 1–20 的 4 個號碼（可以一直改到開獎前）。初五晚上 20:00 開獎。<br>獎品：中 1 個福氣 +3、2 個 +8、3 個抽一件新春限定物品、4 個全中拿頭獎「紅絨小斗篷」；兩人選到同一組有默契獎 +5。</p>
    <p class="small">你選了 ${mine.length}/4（藍圈是 ${esc(ctx.themName())} 選的）</p>
    <div class="nums">${Array.from({ length: 20 }, (_, i) => i + 1).map((n) => `<button data-num="${n}" class="${mine.includes(n) ? "on" : ""} ${theirs.includes(n) ? "their" : ""}">${n}</button>`).join("")}</div>
    <button class="btn ghost" data-act="quick">🎲 電腦選號</button></div>`;
}

// ---------- 比大小 ----------
const FACE = ["⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];
function diceRound(I, me, them) {
  const d = D(); let r = 0;
  while (r < 5 && d[`dice:${I.date}:${r}:${me}`] && (!them || d[`dice:${I.date}:${r}:${them}`])) r++;
  return r;
}
function vDice(ctx, I) {
  const d = D(), me = ctx.meId(), them = ctx.themId(), esc = ctx.esc;
  if (!them) return `<div class="card muted">等另一半登島後就能一起比大小。</div>`;
  let r = diceRound(I, me, them); const finished = r >= 5; if (finished) r = 4;
  const a = d[`dice:${I.date}:${r}:${me}`], b = d[`dice:${I.date}:${r}:${them}`], done = a && b;
  const sum = (x) => x[0] + x[1] + 2, win = done ? (sum(a) > sum(b) ? "me" : sum(b) > sum(a) ? "them" : null) : null;
  const row = (n, x) => `<div style="margin:6px 0"><b>${esc(n)}</b><div class="dice">${x ? x.map((k) => `<div class="die">${FACE[k]}</div>`).join("") : `<div class="die">?</div><div class="die">?</div>`}</div></div>`;
  const pr = !finished && r > 0 && !a ? [d[`dice:${I.date}:${r - 1}:${me}`], d[`dice:${I.date}:${r - 1}:${them}`]] : null;
  const prLine = pr ? (() => { const [x, y] = pr, w = sum(x) > sum(y) ? "你贏了" : sum(y) > sum(x) ? `${esc(ctx.themName())} 贏了` : "平手"; return `<div class="adv">上一回合：你 ${FACE[x[0]]}${FACE[x[1]]}（${sum(x)}）・${esc(ctx.themName())} ${FACE[y[0]]}${FACE[y[1]]}（${sum(y)}）→ ${w}</div>`; })() : "";
  return `<div class="card" style="text-align:center"><h3>🎲 擲骰子比大小</h3><p class="muted small">兩人各擲一次，點數大的拿 🧧+1。一天 5 回合（今天第 ${r + 1} 回合）。</p>
    ${prLine}${row("你", a)}${row(ctx.themName(), b)}
    ${done ? `<p style="font-size:17px">${win ? `🎉 ${win === "me" ? "你" : esc(ctx.themName())} 贏了！` : "平手！"}</p>${finished ? `<p class="muted small">今天玩夠囉，明天再來</p>` : ""}`
      : a ? `<p class="muted small">等 ${esc(ctx.themName())} 擲…</p>` : `<button class="btn primary" data-act="roll">擲骰子！</button>`}</div>`;
}

// 自己贏的回合：誰先擲都一樣，打開比大小時把福氣補上
async function settleDice(v, ctx, I) {
  const d = D(), me = ctx.meId(), them = ctx.themId(); if (!them) return;
  let got = 0;
  for (let r = 0; r < 5; r++) {
    const a = d[`dice:${I.date}:${r}:${me}`], b = d[`dice:${I.date}:${r}:${them}`];
    if (a && b && a[0] + a[1] > b[0] + b[1] && !d[`dicewin:${I.date}:${r}`] && await ctx.api.cnyClaim(I.year, `dicewin:${I.date}:${r}`, me, 1)) got++;
  }
  if (got) { ctx.toast(`🎉 你贏了 ${got} 回合！福氣 +${got}`); await again(v, ctx); }
}

// ---------- 安太歲 ----------
function vTaisui(ctx, I) {
  const T = C.taiSui, d = D(), mine = d["taisui:" + ctx.meId()], th = ctx.themId() && d["taisui:" + ctx.themId()], both = mine && (th || !ctx.themId());
  const lamp = `<svg viewBox="0 0 120 150" class="lamp ${both ? "glow" : ""}"><path d="M60 6 v14" stroke="#7A6656" stroke-width="2"/><path d="M30 20 h60 l-8 10 h-44 z" fill="#B88A2E"/><path d="M38 30 h44 q10 30 0 70 h-44 q-10 -40 0 -70 z" fill="${both ? "#F6D98A" : "#E9E2D6"}" stroke="#B88A2E" stroke-width="2"/>
    <text x="60" y="74" font-size="16" text-anchor="middle" fill="${both ? "#C9302C" : "#B9AFA4"}" font-family="serif" font-weight="700">光明</text><path d="M30 100 h60 l-8 10 h-44 z" fill="#B88A2E"/><path d="M60 110 v18" stroke="#E8B84E" stroke-width="3"/></svg>`;
  return `<div class="card"><h3>🏮 新春廟會・安太歲</h3><p style="line-height:1.7">${ctx.esc(T.explain)}</p><p class="muted small">元宵以前都可以安，之後這個攤位就收起來了。</p>
    ${lamp}<p style="text-align:center" class="small">${both ? ctx.esc(T.lamp) : `兩人都安完太歲，光明燈就會亮起來（已安：${[mine && "你", th && ctx.esc(ctx.themName())].filter(Boolean).join("、") || "還沒有人"}）`}</p>
    <button class="btn primary wide" data-act="taisui" ${mine ? "disabled" : ""}>${mine ? "你已經安好太歲了 ✓" : "安太歲 🙏"}</button>
    ${mine ? `<p class="small" style="text-align:center;margin-top:8px">🧧 收到「${ctx.esc(T.charm.name)}」：${ctx.esc(T.charm.desc)}（在衣櫃的手持）</p>` : ""}</div>
    <div class="card"><h3>🐭🐭 給兩隻小老鼠的相處提醒</h3>${T.advice.map((x) => `<div class="adv">${ctx.esc(x)}</div>`).join("")}</div>`;
}

// ---------- 元宵：天燈、燈謎 ----------
const SPOTS = [[22, 14], [64, 8], [42, 26], [78, 30], [12, 36], [56, 40]];
const tlSVG = (wish, esc) => `<svg viewBox="0 0 110 140"><defs><radialGradient id="cnytg"><stop offset="0" stop-color="#FFE9A8"/><stop offset="1" stop-color="#F2A65A"/></radialGradient></defs><circle cx="55" cy="70" r="60" fill="#FFD27A" opacity=".18"/>
  <path d="M20 14 h70 l12 100 h-94 z" fill="url(#cnytg)" stroke="#B9783A" stroke-width="2"/><path d="M26 114 h58 l-6 14 h-46 z" fill="#C9783A"/><circle cx="55" cy="122" r="4" fill="#FFF1B8"/>
  ${wish ? `<foreignObject x="24" y="24" width="62" height="84"><div xmlns="http://www.w3.org/1999/xhtml" style="font-size:11px;line-height:1.35;color:#8E2A22;text-align:center;font-family:serif;word-break:break-all">${esc(wish)}</div></foreignObject>` : ""}</svg>`;
const skyBg = () => `<svg viewBox="0 0 360 340" preserveAspectRatio="xMidYMid slice" style="position:absolute;inset:0;width:100%;height:100%">${Array.from({ length: 26 }, (_, i) => `<circle cx="${(i * 137) % 360}" cy="${(i * 71) % 220}" r="${i % 3 ? 1 : 1.6}" fill="#F6E9C8"><animate attributeName="opacity" values=".3;1;.3" dur="${2 + (i % 4)}s" repeatCount="indefinite"/></circle>`).join("")}
  <circle cx="300" cy="50" r="22" fill="#F6E7B8"/><path d="M0 300 Q90 270 180 292 T360 286 V340 H0 Z" fill="#3E4A5C"/><path d="M0 318 Q120 300 240 316 T360 312 V340 H0 Z" fill="#2E3846"/></svg>`;
const lanternIcon = (on) => `<svg viewBox="0 0 40 52"><path d="M20 2 v6" stroke="#7A6656" stroke-width="1.4"/><ellipse cx="20" cy="26" rx="16" ry="17" fill="${on ? "#E9C8A0" : "#D9584C"}" stroke="#7A3A30" stroke-width="1.4"/><rect x="12" y="7" width="16" height="4" fill="#E8B84E"/><rect x="12" y="41" width="16" height="4" fill="#E8B84E"/><text x="20" y="31" font-size="13" text-anchor="middle" fill="#FFF4E2" font-family="serif">${on ? "✓" : "謎"}</text></svg>`;
function vYuan(ctx, I) {
  const d = D(), esc = ctx.esc, me = ctx.meId(), them = ctx.themId();
  const rel = [[me, "你"], [them, ctx.themName()]].filter(([u]) => u && d["lantern:" + u]).map(([u, n]) => ({ u, n, wish: d["lantern:" + u].wish }));
  const solved = C.riddles.map((_, i) => d["rid:" + i]);
  return `<div class="card"><h3>🏮 放天燈</h3><p class="muted small">兩人各寫一個願望，放飛後天燈會一直飄在夜空裡。點天燈可以看願望。</p>
    <div class="sky" id="sky">${skyBg()}${rel.map((r, i) => { const [x, y] = SPOTS[i % SPOTS.length]; return `<div class="tlf" data-wish="${esc(r.n)}：${esc(r.wish)}" style="left:${x}%;top:${y}%;animation-delay:${-i * 1.3}s">${tlSVG("", esc)}<small>${esc(r.n)}</small></div>`; }).join("")}
      <div class="tl" id="tl" hidden></div><div id="skyMsg" class="skymsg">${rel.length ? "點天燈可以看上面寫的願望" : ""}</div></div>
    ${d["lantern:" + me] ? "" : `<textarea id="wish" class="input" rows="2" maxlength="30" placeholder="${esc(C.skyLantern.placeholder)}" style="margin-top:8px"></textarea><button class="btn primary wide" data-act="fly">放飛 🏮</button>`}</div>
    <div class="card"><h3>🧩 猜燈謎（${solved.filter(Boolean).length}/${C.riddles.length}）</h3><p class="muted small">點燈籠看謎題，猜對拿 🧧+2（兩人共用同一組燈謎，誰先猜到算誰的）。</p>
    <div class="lanterns">${C.riddles.map((r, i) => `<button data-rid="${i}" class="${solved[i] ? "solved" : ""}">${lanternIcon(solved[i])}<br>${i + 1}</button>`).join("")}</div><div id="rbox"></div></div>`;
}
function riddle(v, ctx, i) {
  const r = C.riddles[i], s = D()["rid:" + i], esc = ctx.esc;
  v.querySelector("#rbox").innerHTML = `<div class="adv" style="margin-top:10px"><b>第 ${i + 1} 題（${esc(r.type)}）</b><p style="font-size:16px;margin:6px 0">${esc(r.q)}</p>
    ${s ? `<p>答案：<b style="color:var(--terra)">${esc(r.a)}</b> ✓</p>` : `<div class="row"><input id="rans" class="input" style="flex:1" placeholder="你的答案"><button class="btn primary" data-chk="${i}">送出</button></div>
    <div class="row" style="margin-top:6px"><button class="btn ghost" data-hint="${i}">💡 提示</button><button class="btn ghost" data-show="${i}">看答案</button></div><p class="small muted" id="hint"></p>`}</div>`;
  v.querySelector("[data-chk]")?.addEventListener("click", async () => {
    const val = v.querySelector("#rans").value.trim();
    if (val !== r.a) return ctx.toast("好像不太對，再想想～");
    if (await ctx.api.cnyClaim(cnyInfo().year, "rid:" + i, ctx.meId(), 2)) ctx.toast("答對了！🧧+2"); await again(v, ctx); riddle(v, ctx, i);
  });
  v.querySelector("[data-hint]")?.addEventListener("click", () => (v.querySelector("#hint").textContent = "💡 " + r.hint));
  v.querySelector("[data-show]")?.addEventListener("click", async () => { await ctx.api.cnyClaim(cnyInfo().year, "rid:" + i, ctx.meId(), 0); await again(v, ctx); riddle(v, ctx, i); });
}

// ====================================================================
// 新春頁的按鈕
// ====================================================================
function bindPage(v, ctx, I) {
  const api = ctx.api, Y = I.year, me = ctx.meId(), them = ctx.themId();
  const run = async (fn) => { try { await fn(); await again(v, ctx); } catch (e) { ctx.toast(e.message); } };
  v.querySelectorAll(".cny-todo[data-go]").forEach((b) => b.onclick = () => {
    const g = b.dataset.go;
    if (g === "island") return ctx.closeCny(); if (g === "house") return ctx.openHouse();
    tab = g; renderCnyPage(v, ctx); scrollTo(0, 0);
  });
  if (tab === "scratch") setupScratch(v, ctx, I);
  if (tab === "dice") settleDice(v, ctx, I);
  const amt = v.querySelector("#amt"); if (amt) amt.oninput = () => (v.querySelector("#amtV").textContent = amt.value);
  v.querySelectorAll("[data-bl]").forEach((b) => b.onclick = () => (v.querySelector("#blText").value = C.redPacketBlessings[+b.dataset.bl]));
  v.querySelectorAll("[data-greet]").forEach((b) => b.onclick = () => ctx.toast(`「${rnd(C.yearOfGoat.greetings)}！」`));
  v.querySelectorAll("[data-snack]").forEach((b) => b.addEventListener("click", () => run(async () => { await api.cnySet(Y, "snack:" + me, b.dataset.snack); ctx.toast(`買了${SNACK[b.dataset.snack][0]}`); })));
  v.querySelectorAll("[data-cheer]").forEach((b) => b.onclick = () => run(async () => { await api.cnySet(Y, "cheer:" + me, { text: C.workCheerCards[+b.dataset.cheer], at: new Date().toISOString() }); ctx.notify?.("cny_cheer"); ctx.toast("打氣卡送出囉 💌"); }));
  v.querySelectorAll("[data-num]").forEach((b) => b.onclick = () => run(async () => {
    const n = +b.dataset.num, cur = [...(D()["lotto:" + me] || [])], i = cur.indexOf(n);
    if (i >= 0) cur.splice(i, 1); else if (cur.length >= 4) throw new Error("只能選 4 個號碼"); else cur.push(n);
    await api.cnySet(Y, "lotto:" + me, cur);
  }));
  v.querySelectorAll("[data-bag]").forEach((b) => b.onclick = () => { b.classList.add("gone"); setTimeout(() => run(async () => {
    await api.cnyClaim(Y, "bag:" + b.dataset.bag, me); await cnyLoad(api, true);
    if (BAGS.every((_, i) => D()["bag:" + i]) && await api.cnyClaim(Y, "bags_bonus:" + me, true, 3)) ctx.toast("送窮完成！窮神坐垃圾車走了 🚛 福氣 +3");
  }), 500); });
  v.querySelectorAll(".tlf").forEach((b) => b.onclick = () => ctx.toast("🏮 " + b.dataset.wish));
  v.querySelectorAll("[data-rid]").forEach((b) => b.onclick = () => riddle(v, ctx, +b.dataset.rid));
  v.querySelectorAll("[data-walk]").forEach((b) => b.onclick = async () => {
    const k = b.dataset.walk, w = D().walk;
    if (k === "start") return run(() => api.cnySet(Y, "walk", { step: 0, at: new Date().toISOString() }));
    if (k === "next") {
      if (w.step < STEPS.length - 1) return run(async () => { await api.cnySet(Y, "walk", { step: w.step + 1, at: new Date().toISOString() }); local.jiao = null; scrollTo(0, 0); });
      return run(async () => { if (await api.cnyClaim(Y, "walk_pc", { at: new Date().toISOString(), snap: ctx.pcSnap() }, 5)) ctx.toast("📮 新春廟會明信片收進回憶了，福氣 +5"); });
    }
    if (k === "incense") return run(async () => { await api.cnyClaim(Y, "incense:" + me, true, 1); ctx.toast("香插好了，香煙慢慢飄上去"); });
    if (k === "bow") { v.querySelectorAll(".isl.wa").forEach((x) => { x.classList.remove("bowing"); void x.offsetWidth; x.classList.add("bowing"); }); return; }
    if (k === "toss") { const r = Math.random(); local.jiao = r < 0.5 ? "sheng" : r < 0.75 ? "xiao" : "yin"; return renderCnyPage(v, ctx); }
    if (k === "draw") { v.querySelector("#tube")?.classList.add("shake"); setTimeout(() => run(async () => { await api.cnyClaim(Y, "fortune:" + me, Math.floor(Math.random() * C.fortunes.length)); local.jiao = null; }), 1100); }
  });
  v.querySelectorAll("[data-act]").forEach((b) => b.addEventListener("click", async () => {
    const k = b.dataset.act;
    if (k === "sleep") return run(async () => { if (await api.cnyClaim(Y, "sleep:" + me, true, 6)) ctx.toast("睡飽飽！福氣 +6"); });
    if (k === "god") {
      const stg = v.querySelector("#stg"), r = b.getBoundingClientRect(), sr = stg.getBoundingClientRect();
      for (let i = 0; i < 8; i++) { const c = document.createElement("span"); c.className = "coin"; c.textContent = i % 2 ? "🧧" : "🪙"; c.style.left = r.left - sr.left + Math.random() * r.width + "px"; c.style.top = r.top - sr.top + r.height * 0.6 + "px"; c.style.animationDelay = i * 0.08 + "s"; stg.appendChild(c); }
      b.style.display = "none";
      return setTimeout(() => run(async () => {
        if (!(await api.cnyClaim(Y, "god:" + me, true, 5))) return;
        let msg = `財神：「${rnd(C.godOfWealthLines)}」🧧+5`;
        await cnyLoad(api, true);
        if (them && D()["god:" + them] && await api.cnyClaim(Y, "god_both:" + me, true, 5)) msg += "　兩人都接到，再 +5！";
        ctx.toast(msg);
      }), 1100);
    }
    if (k === "recheer") return run(() => api.cnySet(Y, "cheer:" + me, null));
    if (k === "seal") return run(async () => {
      const msg = v.querySelector("#blText").value.trim(); if (!msg) throw new Error("先寫一句祝福吧");
      await api.cnySendPacket(Y, msg, +v.querySelector("#amt").value, revealAt(LNY.find((x) => x.startsWith(String(Y)))));
      ctx.toast("紅包包好了，初一再給對方驚喜 🧧");
    });
    if (k === "openpkt") return run(async () => { const n = await api.cnyOpenPacket(Y, b.dataset.id); if (n) ctx.toast(`🧧 拆開了！福氣 +${n}`); });
    if (k === "buy") return run(async () => {
      if (!(await api.cnyClaim(Y, `scrfree:${I.date}:${me}`, true, 0))) await api.cnySpend(Y, 5);
      prize = newPrize(); prize.id = `${me}:${Date.now()}`;
      if (prize.kind === "item") { const p = await givePrize(ctx); if (p) prize.item = p; else prize = { ...prize, kind: "fq", v: 10 }; }
    });
    if (k === "quick") return run(async () => { const s = new Set(); while (s.size < 4) s.add(1 + Math.floor(Math.random() * 20)); await api.cnySet(Y, "lotto:" + me, [...s]); });
    if (k === "lottoDraw") return run(async () => { const s = new Set(); while (s.size < 4) s.add(1 + Math.floor(Math.random() * 20)); await api.cnyClaim(Y, "lotto_draw", [...s]); });
    if (k === "lottoPrize") return run(async () => {
      const d = D(), drawn = d.lotto_draw, mine = d["lotto:" + me] || [], theirs = them ? d["lotto:" + them] || [] : [];
      const h = mine.filter((x) => drawn.includes(x)).length, same = mine.length === 4 && [...mine].sort().join() === [...theirs].sort().join();
      const fq = (h === 1 ? 3 : h === 2 ? 8 : 0) + (same ? 5 : 0);
      if (!(await api.cnyClaim(Y, "lotto_prize:" + me, h, fq))) return;
      let msg = fq ? `🧧 福氣 +${fq}` : "下次再試試手氣～";
      if (h === 4) { const p = await givePrize(ctx, PRIZE.find((x) => x.id === "cape_red_velvet")); msg = p ? `🎉 頭獎！「${p.name}」放進衣櫃了` : msg; }
      else if (h === 3) { const p = await givePrize(ctx); if (p) msg = `🎁 「${p.name}」放進${p.k === "c" ? "衣櫃" : "小屋"}了`; }
      ctx.toast(msg);
    });
    if (k === "roll") return run(async () => {
      const r = diceRound(I, me, them); if (r >= 5) return;
      const x = [Math.floor(Math.random() * 6), Math.floor(Math.random() * 6)];
      await api.cnyClaim(Y, `dice:${I.date}:${r}:${me}`, x); await cnyLoad(api, true);
      const y = D()[`dice:${I.date}:${r}:${them}`];
      if (y && y[0] + y[1] > x[0] + x[1]) ctx.toast(`${ctx.themName()} 贏了這回合`);
    });
    if (k === "taisui") return run(async () => {
      if (!(await api.cnyClaim(Y, "taisui:" + me, true, 2))) return;
      await ctx.unlockItems([{ item_id: "prop_mouse_charm", source: "cny", memory_tag: `${I.date} 新春廟會安太歲` }]);
      ctx.toast(C.taiSui.anTaiSui);
    });
    if (k === "fly") {
      const wish = v.querySelector("#wish").value.trim(); if (!wish) return ctx.toast("先寫下願望吧");
      const tl = v.querySelector("#tl"), sky = v.querySelector("#sky"), i = v.querySelectorAll(".tlf").length, [x, y] = SPOTS[i % SPOTS.length];
      tl.hidden = false; tl.innerHTML = tlSVG(wish, ctx.esc); tl.style.transition = "transform 4.5s cubic-bezier(.3,.1,.4,1)";
      const sx = sky.clientWidth, sy = sky.clientHeight;
      requestAnimationFrame(() => requestAnimationFrame(() => { tl.style.transform = `translate(${(x / 100) * sx - (sx / 2 - 55)}px, ${(y / 100) * sy - (sy - 160) - 20}px) scale(.42)`; }));
      v.querySelector("#skyMsg").textContent = nm(rnd(C.skyLantern.release), ctx);
      b.disabled = true;
      await api.cnyClaim(Y, "lantern:" + me, { wish, at: new Date().toISOString() }, 2).catch((e) => ctx.toast(e.message));
      setTimeout(() => again(v, ctx), 4700);
    }
  }));
}
