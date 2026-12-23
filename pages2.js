// 2.0 新頁面：交換日記（含今日一問）、生活（共用清單・行事曆與排班・今晚吃什麼）
import { taipeiDateStr } from "./questions.js";
import { drawLedger } from "./ledger.js";
import { FOOD_DEFAULTS } from "./data.js";

export const DIARY_MOODS = [
  { key: "happy", icon: "😊", label: "開心", color: "#F3D3A3" },
  { key: "loved", icon: "🥰", label: "被愛", color: "#F1C4C0" },
  { key: "excited", icon: "✨", label: "期待", color: "#EED89A" },
  { key: "calm", icon: "🍵", label: "平靜", color: "#CCD9BE" },
  { key: "tired", icon: "😪", label: "好累", color: "#D6CFE2" },
  { key: "sad", icon: "🌧️", label: "低落", color: "#C3D1DE" },
  { key: "angry", icon: "💢", label: "生氣", color: "#E9B9AC" },
  { key: "sick", icon: "🤒", label: "不舒服", color: "#DDD3C5" },
];
const MOOD = Object.fromEntries(DIARY_MOODS.map((m) => [m.key, m]));
// 台灣國定假日與補假（行政院人事行政總處 115、116 年辦公日曆表）；週六日另外用顏色標示
export const HOLIDAYS = {
  "2026-01-01": "元旦",
  "2026-02-14": "春節", "2026-02-15": "小年夜", "2026-02-16": "除夕", "2026-02-17": "初一", "2026-02-18": "初二", "2026-02-19": "初三", "2026-02-20": "春節補假", "2026-02-21": "春節", "2026-02-22": "春節",
  "2026-02-27": "和平紀念日補假", "2026-02-28": "和平紀念日",
  "2026-04-03": "兒童節補假", "2026-04-04": "兒童節", "2026-04-05": "清明節", "2026-04-06": "清明節補假",
  "2026-05-01": "勞動節", "2026-06-19": "端午節", "2026-09-25": "中秋節", "2026-09-28": "教師節",
  "2026-10-09": "國慶日補假", "2026-10-10": "國慶日", "2026-10-25": "光復節", "2026-10-26": "光復節補假", "2026-12-25": "行憲紀念日",
  "2027-01-01": "元旦",
  "2027-02-04": "小年夜", "2027-02-05": "除夕", "2027-02-06": "初一", "2027-02-07": "初二", "2027-02-08": "初三", "2027-02-09": "春節補假", "2027-02-10": "春節補假",
  "2027-02-28": "和平紀念日", "2027-03-01": "和平紀念日補假",
  "2027-04-04": "兒童節", "2027-04-05": "清明節", "2027-04-06": "兒童節補假",
  "2027-04-30": "勞動節補假", "2027-05-01": "勞動節", "2027-06-09": "端午節", "2027-09-15": "中秋節", "2027-09-28": "教師節",
  "2027-10-10": "國慶日", "2027-10-11": "國慶日補假", "2027-10-25": "光復節", "2027-12-24": "行憲紀念日補假", "2027-12-25": "行憲紀念日",
  "2027-12-31": "元旦補假", "2028-01-01": "元旦",
};
const isWeekend = (d) => { const w = new Date(d + "T00:00:00Z").getUTCDay(); return w === 0 || w === 6; };
const dayCls = (d) => `${HOLIDAYS[d] ? "holiday" : ""} ${isWeekend(d) ? "weekend" : ""}`;
const LIST_ICONS = ["🛒", "✅", "🏠", "🎁", "✈️", "📚", "💊", "🐱"];
const WEEK = ["日", "一", "二", "三", "四", "五", "六"];

// ---------- 日期小工具（一律用台北日期字串 YYYY-MM-DD）----------
const pad = (n) => String(n).padStart(2, "0");
const ymOf = (d) => d.slice(0, 7);
const shiftYm = (ym, k) => { const [y, m] = ym.split("-").map(Number); const t = new Date(Date.UTC(y, m - 1 + k, 1)); return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}`; };
const monthDays = (ym) => { const [y, m] = ym.split("-").map(Number); return new Date(Date.UTC(y, m, 0)).getUTCDate(); };
const firstWeekday = (ym) => { const [y, m] = ym.split("-").map(Number); return new Date(Date.UTC(y, m - 1, 1)).getUTCDay(); };
const addDays = (d, k) => { const t = new Date(d + "T00:00:00Z"); t.setUTCDate(t.getUTCDate() + k); return t.toISOString().slice(0, 10); };
const weekdayOf = (d) => WEEK[new Date(d + "T00:00:00Z").getUTCDay()];
export const prettyDay = (d) => `${Number(d.slice(5, 7))}月${Number(d.slice(8, 10))}日（${weekdayOf(d)}）`;
const monthLabel = (ym) => `${ym.slice(0, 4)} 年 ${Number(ym.slice(5))} 月`;

function monthGrid(ym, cell) {
  const n = monthDays(ym), lead = firstWeekday(ym);
  const cells = Array.from({ length: lead }, () => `<div class="cal-cell blank"></div>`);
  for (let i = 1; i <= n; i++) cells.push(cell(`${ym}-${pad(i)}`, i));
  return `<div class="cal-week">${WEEK.map((w) => `<span>${w}</span>`).join("")}</div><div class="cal-grid">${cells.join("")}</div>`;
}

// =====================================================================
//  日記
// =====================================================================
let diaryTab = "today", diaryYm = null;
export const setDiaryTab = (t) => { diaryTab = t; };

export async function renderDiary(v, ctx) {
  const { esc } = ctx;
  diaryYm ??= ymOf(taipeiDateStr());
  // 日記和回憶合在一起：今天寫、日記本翻、回憶看全部、願望清單
  v.innerHTML = `<header class="topbar"><div class="seg mseg">${[["today", "今天"], ["book", "日記本"], ["mem", "回憶"], ["wish", "願望"]].map(([k, l]) => `<button data-d="${k}" class="${diaryTab === k ? "on" : ""}">${l}</button>`).join("")}</div></header><div id="dbody"></div>`;
  v.querySelectorAll("[data-d]").forEach((b) => b.onclick = () => { diaryTab = b.dataset.d; renderDiary(v, ctx); });
  const box = v.querySelector("#dbody");
  try {
    if (diaryTab === "today") {
      const today = taipeiDateStr();
      box.innerHTML = `${ctx.questionCard()}<div class="card dpage" id="todayPage"><p class="muted">翻開日記中…</p></div>`;
      ctx.bindQuestion(box);
      const entries = await ctx.api.diaryRange(today, today);
      drawPage(box.querySelector("#todayPage"), today, entries, ctx, () => renderDiary(v, ctx));
    } else if (diaryTab === "mem") { box.className = "muted pad"; box.textContent = "翻找郵筒中…"; await ctx.drawTimeline(box); }
    else if (diaryTab === "wish") await ctx.drawWishes(box);
    else await drawBook(box, ctx, () => renderDiary(v, ctx));
  } catch (e) { box.innerHTML = `<div class="card muted">讀取失敗：${esc(e.message)}</div>`; }
}

async function drawBook(box, ctx, rerender) {
  const { esc, api, pname } = ctx;
  const ym = diaryYm, today = taipeiDateStr();
  const entries = await api.diaryRange(`${ym}-01`, `${ym}-${pad(monthDays(ym))}`);
  const byDay = {};
  for (const e of entries) (byDay[e.day] ??= {})[e.mine ? "mine" : "theirs"] = e;
  const count = (who) => DIARY_MOODS.map((m) => [m, entries.filter((e) => e.mine === (who === "me") && e.mood === m.key).length]).filter(([, n]) => n);
  const summary = (who, name) => { const c = count(who); return `<div class="msum"><b>${esc(name)}</b>${c.length ? c.map(([m, n]) => `<span class="mchip" style="background:${m.color}">${m.icon}×${n}</span>`).join("") : `<span class="muted small">這個月還沒有紀錄</span>`}</div>`; };
  box.innerHTML = `
    <div class="card cal-card">
      <div class="cal-head"><button class="pg" data-k="-1" aria-label="上個月">‹</button><b>${monthLabel(ym)}</b><button class="pg" data-k="1" aria-label="下個月" ${ym >= ymOf(today) ? "disabled" : ""}>›</button></div>
      ${monthGrid(ym, (d, i) => {
        const p = byDay[d] || {}, fut = d > today;
        const dot = (e) => e ? `<span class="mdot" style="background:${MOOD[e.mood]?.color || "#ddd"}">${MOOD[e.mood]?.icon || "·"}</span>` : `<span class="mdot empty"></span>`;
        return `<button class="cal-cell ${dayCls(d)} ${d === today ? "today" : ""}" data-day="${d}" ${fut ? "disabled" : ""}><span class="num">${i}</span><span class="dots">${dot(p.mine)}${dot(p.theirs)}</span></button>`;
      })}
      <p class="muted small center">每格左邊是你、右邊是 ${esc(pname())} 的心情。點一天翻開那一頁，也可以補寫。</p>
    </div>
    <div class="card">${summary("me", "你")}${summary("them", pname())}</div>`;
  box.querySelectorAll(".cal-head .pg").forEach((b) => b.onclick = () => { diaryYm = shiftYm(diaryYm, Number(b.dataset.k)); rerender(); });
  box.querySelectorAll("[data-day]").forEach((b) => b.onclick = () => openDay(b.dataset.day, ctx, rerender));
}

function openDay(day, ctx, after) {
  ctx.sheet(`<h3>${prettyDay(day)}</h3><div class="dpage" id="sheetPage"><p class="muted">翻開日記中…</p></div><button class="btn ghost wide" data-x>關上日記</button>`, async (s, close) => {
    s.querySelector("[data-x]").onclick = () => { close(); after(); };
    const load = async () => drawPage(s.querySelector("#sheetPage"), day, await ctx.api.diaryRange(day, day), ctx, load);
    await load();
  });
}

function drawPage(el, day, entries, ctx, rerender, editing = false) {
  const { esc, api, pname, toast } = ctx, pn = esc(pname());
  const mine = entries.find((e) => e.mine), theirs = entries.find((e) => !e.mine);
  const today = taipeiDateStr(), isToday = day === today;
  const moodTag = (e) => { const m = MOOD[e.mood] || DIARY_MOODS[0]; return `<span class="mood-tag" style="background:${m.color}">${m.icon} ${m.label}</span>`; };
  const notesHTML = (e) => {
    const hugs = e.notes.filter((n) => n.kind === "hug"), notes = e.notes.filter((n) => n.kind === "note");
    return `${hugs.length ? `<div class="hugline">🫶 ${hugs.map((h) => (h.mine ? "你" : pn)).join("、")} 貼貼了</div>` : ""}
      ${notes.map((n) => `<div class="note ${n.mine ? "mine" : ""}"><b>${n.mine ? "你" : pn}</b>${esc(n.body)}${n.mine ? `<button class="del sm" data-dn="${n.id}" aria-label="刪除留言">×</button>` : ""}</div>`).join("")}
      <form class="note-form" data-entry="${e.id}"><input class="input" maxlength="200" placeholder="留一句話…"><button class="btn sm">送出</button></form>`;
  };
  const entryHTML = (e, who) => `
    <div class="dentry ${who}">
      <div class="dhead"><b>${who === "mine" ? "你的這一頁" : `${pn} 的這一頁`}</b>${moodTag(e)}</div>
      ${e.body ? `<p class="dbody">${esc(e.body)}</p>` : ""}
      ${e.photo ? `<img class="dphoto ph" loading="lazy" src="${esc(e.photo)}" data-orig="${esc(e.original || "")}" alt="">` : ""}
      <div class="dactions">${who === "mine" ? `<button class="btn sm ghost" data-edit>✏️ 修改</button>` : `<button class="btn sm ${e.notes.some((n) => n.kind === "hug" && n.mine) ? "hugged" : ""}" data-hug="${e.id}">🫶 ${e.notes.some((n) => n.kind === "hug" && n.mine) ? "已貼貼" : "貼貼"}</button>`}</div>
      <div class="notes">${notesHTML(e)}</div>
    </div>`;

  let mineHTML;
  if (!mine || editing) {
    const cur = mine || { mood: "", body: "", photo: null };
    mineHTML = `
    <form class="dentry mine dform">
      <div class="dhead"><b>${mine ? "修改你的這一頁" : isToday ? "今天的你" : "補寫這一天"}</b></div>
      <div class="mood-pick">${DIARY_MOODS.map((m) => `<label class="mp" style="--c:${m.color}"><input type="radio" name="mood" value="${m.key}" ${cur.mood === m.key ? "checked" : ""}><span>${m.icon}</span><small>${m.label}</small></label>`).join("")}</div>
      <textarea class="input" name="body" rows="5" maxlength="2000" placeholder="今天發生了什麼？想對${pn}說的話也可以寫在這裡">${esc(cur.body)}</textarea>
      <div class="photo-row">
        ${cur.photo ? `<img class="dthumb" src="${esc(cur.photo)}" alt=""><label class="small"><input type="checkbox" name="rmphoto"> 拿掉這張照片</label>` : ""}
        <label class="btn sm">📷 ${cur.photo ? "換一張" : "加照片"}<input type="file" accept="image/*" name="photo" hidden></label><span class="muted small pname"></span>
      </div>
      <div class="row">${mine ? `<button type="button" class="btn ghost" data-cancel>取消</button>` : ""}<button class="btn primary">寫好了 📖</button></div>
      <p class="muted small">${isToday ? `兩個人都寫好就會一起翻開；過了今天也會自動翻開。` : "這一天已經過去，寫好後兩個人都看得到。"}</p>
    </form>`;
  } else mineHTML = entryHTML(mine, "mine");

  let theirsHTML;
  if (theirs) theirsHTML = entryHTML(theirs, "theirs");
  else if (!mine && isToday) theirsHTML = `<div class="dentry covered">📖<p>寫下你的這一頁，就能翻開 ${pn} 的</p></div>`;
  else theirsHTML = `<div class="dentry waiting"><p class="muted">${isToday ? `${pn} 還沒寫，寫好會出現在這裡 ✉️` : `${pn} 這天沒有寫日記`}</p></div>`;

  el.innerHTML = `${el.id === "todayPage" ? `<div class="dtitle">📖 ${prettyDay(day)} 的交換日記</div>` : ""}${mineHTML}${theirsHTML}`;

  // ---- 事件 ----
  const form = el.querySelector(".dform");
  if (form) {
    let blob = null, original = null;
    form.photo.onchange = async (ev) => {
      const f = ev.target.files[0]; if (!f) return;
      ({ preview: blob, original } = await ctx.preparePhoto(f));
      form.querySelector(".pname").textContent = "已選好照片 ✓";
    };
    form.querySelector("[data-cancel]")?.addEventListener("click", () => drawPage(el, day, entries, ctx, rerender, false));
    form.onsubmit = async (ev) => {
      ev.preventDefault();
      const mood = form.mood.value;
      if (!mood) return toast("先選一個今天的心情貼紙");
      const btn = form.querySelector(".btn.primary"); btn.disabled = true; btn.textContent = "收進日記本…";
      try {
        const eid = await api.saveDiary({ day, mood, body: form.body.value.trim(), photo: blob, removePhoto: !!form.rmphoto?.checked });
        if (blob && original) await ctx.queueOriginal("diary", eid, original);
        toast(mine ? "改好了" : "寫好了，收進日記本 📖");
        rerender();
      } catch (e) { btn.disabled = false; btn.textContent = "寫好了 📖"; toast("沒存成功：" + e.message); }
    };
  }
  el.querySelector("[data-edit]")?.addEventListener("click", () => drawPage(el, day, entries, ctx, rerender, true));
  el.querySelectorAll("[data-hug]").forEach((b) => b.onclick = async () => { try { await api.toggleHug(b.dataset.hug); rerender(); } catch (e) { toast("出了點問題：" + e.message); } });
  el.querySelectorAll("[data-dn]").forEach((b) => b.onclick = async () => { try { await api.deleteNote(b.dataset.dn); rerender(); } catch (e) { toast("出了點問題：" + e.message); } });
  el.querySelectorAll(".note-form").forEach((f) => f.onsubmit = async (ev) => {
    ev.preventDefault();
    const t = f.querySelector("input").value.trim(); if (!t) return;
    try { await api.addNote(f.dataset.entry, t); rerender(); } catch (e) { toast("出了點問題：" + e.message); }
  });
}

// 回憶時間軸裡的日記卡
export function diaryMemoryHTML(it, ctx) {
  const { esc, pname } = ctx;
  const part = (e, who) => {
    if (!e) return "";
    const m = MOOD[e.mood] || DIARY_MOODS[0];
    return `<div class="dmem"><span class="mood-tag" style="background:${m.color}">${m.icon}</span><div><b>${who}</b>${e.body ? `<p>${esc(e.body.length > 140 ? e.body.slice(0, 140) + "…" : e.body)}</p>` : ""}${e.photo ? `<img class="ph" loading="lazy" src="${esc(e.photo)}" data-orig="${esc(e.original || "")}" alt="">` : ""}</div></div>`;
  };
  return `<article class="card mem"><time>${esc(it.at)}・📖 交換日記</time>${part(it.mine, "你")}${part(it.theirs, esc(pname()))}</article>`;
}

// =====================================================================
//  生活：清單・行事曆・吃什麼
// =====================================================================
let lifeTab = "lists", calYm = null, wheelRot = 0;

export async function renderLife(v, ctx) {
  const { esc } = ctx;
  v.innerHTML = `<header class="topbar"><div class="seg mseg">
      <button data-l="lists" class="${lifeTab === "lists" ? "on" : ""}">清單</button>
      <button data-l="cal" class="${lifeTab === "cal" ? "on" : ""}">行事曆</button>
      <button data-l="ledger" class="${lifeTab === "ledger" ? "on" : ""}">記帳</button>
      <button data-l="save" class="${lifeTab === "save" ? "on" : ""}">存錢</button>
      <button data-l="food" class="${lifeTab === "food" ? "on" : ""}">吃什麼</button></div></header><div id="lbody" class="muted pad">整理中…</div>`;
  v.querySelectorAll("[data-l]").forEach((b) => b.onclick = () => { lifeTab = b.dataset.l; renderLife(v, ctx); });
  const box = v.querySelector("#lbody"), again = () => renderLife(v, ctx);
  try {
    box.className = "";
    if (lifeTab === "lists") await drawLists(box, ctx, again);
    else if (lifeTab === "cal") await drawCalendar(box, ctx, again);
    else if (lifeTab === "save") await drawSavings(box, ctx, again);
    else if (lifeTab === "ledger") await drawLedger(box, ctx, again);
    else await drawFood(box, ctx, again);
  } catch (e) { box.innerHTML = `<div class="card muted">讀取失敗：${esc(e.message)}</div>`; }
}

// ---------- 清單 ----------
async function drawLists(box, ctx, again) {
  const { esc, api, pname, sheet, toast } = ctx;
  const lists = (await api.lists()).filter((l) => l.kind === "list");
  const run = async (fn) => { try { await fn(); again(); } catch (e) { toast("出了點問題：" + e.message); } };
  box.innerHTML = lists.map((l) => {
    const items = [...l.items].sort((a, b) => (!!a.done_at - !!b.done_at) || (a.created_at > b.created_at ? 1 : -1));
    const done = items.filter((i) => i.done_at).length;
    return `<div class="card list-card">
      <div class="lhead"><b>${esc(l.icon)} ${esc(l.title)}</b><span class="muted small">${done}/${items.length}</span>
        ${done ? `<button class="btn sm ghost" data-clear="${l.id}">清掉已完成</button>` : ""}<button class="del" data-dl="${l.id}" aria-label="刪除清單">×</button></div>
      <form class="add-row" data-add="${l.id}"><input class="input" maxlength="60" placeholder="加一項…"><button class="btn sm primary">加入</button></form>
      <ul class="items">${items.map((i) => `<li class="${i.done_at ? "done" : ""}">
        <button class="check" data-tick="${i.id}" data-on="${i.done_at ? 1 : 0}" aria-label="${i.done_at ? "取消完成" : "完成"}">${i.done_at ? "✓" : ""}</button>
        <span class="itext"><span class="t">${esc(i.text)}</span>${i.done_at ? `<small>${i.done_by_me ? "你" : esc(pname())} 完成</small>` : ""}</span>
        <button class="del sm" data-di="${i.id}" aria-label="刪除">×</button></li>`).join("") || `<li class="muted small">還沒有東西</li>`}</ul>
    </div>`;
  }).join("") + (lists.length ? `<div class="pad"><button class="btn wide" id="newList">＋ 新增一張清單</button></div>`
    : `<div class="card center"><p>兩個人一起用的清單：買東西、要辦的事，勾掉時對方也看得到。</p><div class="row"><button class="btn" id="newList">自己建一張</button><button class="btn primary" id="starter">建立 🛒購物＋✅待辦</button></div></div>`);
  box.querySelector("#starter")?.addEventListener("click", () => run(async () => { await api.addList("購物清單", "🛒"); await api.addList("待辦事項", "✅"); }));
  box.querySelector("#newList").onclick = () => sheet(`<h3>新增清單</h3>
      <div class="icon-pick">${LIST_ICONS.map((ic, i) => `<label><input type="radio" name="ic" value="${ic}" ${i === 0 ? "checked" : ""}><span>${ic}</span></label>`).join("")}</div>
      <input class="input" id="lt" maxlength="20" placeholder="清單名稱，例如：週末要買的">
      <div class="row"><button class="btn ghost" data-x>取消</button><button class="btn primary" data-ok>建立</button></div>`, (s, close) => {
    s.querySelector("[data-x]").onclick = close;
    s.querySelector("[data-ok]").onclick = () => {
      const t = s.querySelector("#lt").value.trim(); if (!t) return toast("幫清單取個名字");
      close(); run(() => api.addList(t, s.querySelector("input[name=ic]:checked").value));
    };
  });
  box.querySelectorAll("[data-add]").forEach((f) => f.onsubmit = (e) => { e.preventDefault(); const t = f.querySelector("input").value.trim(); if (t) run(() => api.addItem(f.dataset.add, t)); });
  box.querySelectorAll("[data-tick]").forEach((b) => b.onclick = () => run(() => api.setItemDone(b.dataset.tick, b.dataset.on !== "1")));
  box.querySelectorAll("[data-di]").forEach((b) => b.onclick = () => run(() => api.deleteItem(b.dataset.di)));
  box.querySelectorAll("[data-clear]").forEach((b) => b.onclick = () => run(() => api.clearDone(b.dataset.clear)));
  box.querySelectorAll("[data-dl]").forEach((b) => b.onclick = () => {
    const l = lists.find((x) => x.id === b.dataset.dl);
    sheet(`<h3>刪除「${esc(l.title)}」？</h3><p class="muted">裡面的 ${l.items.length} 項也會一起刪掉，兩個人都看不到了。</p>
      <div class="row"><button class="btn ghost" data-x>留著</button><button class="btn primary" data-ok>刪除</button></div>`, (s, close) => {
      s.querySelector("[data-x]").onclick = close; s.querySelector("[data-ok]").onclick = () => { close(); run(() => api.deleteList(l.id)); };
    });
  });
}

// ---------- 行事曆（放在「生活」分頁）----------
// 快速設定：一鍵帶入常用行程；值班是早上 8 點到隔天早上 8 點
const QUICK = [
  { k: "duty", icon: "🏥", title: "值班", at: "08:00", next: true, endAt: "08:00", owner: "me" },
  { k: "off", icon: "🛌", title: "休假", at: "", owner: "me" },
  { k: "date", icon: "💕", title: "約會", at: "18:00", owner: "both" },
  { k: "trip", icon: "🧳", title: "出遊", at: "", owner: "both" },
];
let dutyMode = false;
const spans = (e, d) => e.day <= d && d <= (e.end_day || e.day);
const isDuty = (e) => e.title === "值班" && e.owner === "me" && e.end_day;
export async function drawCalendar(box, ctx, again) {
  const { esc, api, pname, toast } = ctx;
  calYm ??= ymOf(taipeiDateStr());
  const ym = calYm, today = taipeiDateStr();
  const end = `${ym}-${pad(monthDays(ym))}`, upTo = addDays(today, 45);
  const evs = (await api.events(`${ym}-01` < today ? `${ym}-01` : today, end > upTo ? end : upTo)).filter((e) => e.kind === "event");
  const on = (d) => evs.filter((e) => spans(e, d));
  const ownerCls = { me: "o-me", them: "o-them", both: "o-both" };
  const who = (o) => (o === "me" ? "你" : o === "them" ? esc(pname()) : "一起");
  const when = (e) => e.end_day === e.day ? `${prettyDay(e.day)} ${e.at_time || ""}–${e.end_time || ""}` : e.end_day ? `${prettyDay(e.day)} ${e.at_time || ""} → ${e.end_day === addDays(e.day, 1) ? "隔天" : prettyDay(e.end_day)} ${e.end_time || ""}` : `${prettyDay(e.day)}${e.at_time ? ` ${e.at_time}` : ""}`;
  const upcoming = [
    ...evs.filter((e) => (e.end_day || e.day) >= today && e.day <= upTo),
    ...Object.entries(HOLIDAYS).filter(([d]) => d >= today && d <= upTo).map(([day, title]) => ({ day, title, holiday: true })),
  ].sort((a, b) => ((a.day + (a.at_time || "")) > (b.day + (b.at_time || "")) ? 1 : -1)).slice(0, 10);
  const dutyN = evs.filter((e) => isDuty(e) && e.day.startsWith(ym)).length;
  box.innerHTML = `
    <div class="card cal-card ${dutyMode ? "duty-mode" : ""}">
      <div class="cal-head"><button class="pg" data-k="-1" aria-label="上個月">‹</button><b>${monthLabel(ym)}</b><button class="pg" data-k="1" aria-label="下個月">›</button></div>
      ${dutyMode ? `<div class="duty-bar"><span>🏥 排值班中：點日期加上／取消值班<br><small>每班 08:00 到隔天 08:00・這個月 ${dutyN} 班</small></span><button class="btn sm primary" id="dutyDone">完成</button></div>`
        : `<div class="legend-row"><span class="legend"><i class="o-me"></i>你　<i class="o-them"></i>${esc(pname())}　<i class="o-both"></i>一起</span><span class="legend"><i class="hol"></i>國定假日</span></div>`}
      ${monthGrid(ym, (d, i) => {
        const ev = on(d);
        return `<button class="cal-cell ${dayCls(d)} ${d === today ? "today" : ""}" data-day="${d}"><span class="num">${i}</span>
          ${HOLIDAYS[d] ? `<span class="hname">${esc(HOLIDAYS[d].replace("補假", "補").slice(0, 4))}</span>` : ""}
          ${ev.slice(0, 2).map((e) => `<span class="evtag ${ownerCls[e.owner]} ${e.day !== d ? "cont" : ""}">${e.day !== d ? "↳" : ""}${esc(e.title.slice(0, e.day !== d ? 3 : 4))}</span>`).join("")}${ev.length > 2 ? `<span class="evmore">+${ev.length - 2}</span>` : ""}</button>`;
      })}
      ${dutyMode ? "" : `<div class="cal-foot"><span class="muted small">點日期可以加行程</span><button class="btn sm ghost" id="dutyBtn">🏥 排值班</button></div>`}
    </div>
    <div class="card"><b>接下來</b>
      ${upcoming.length ? `<ul class="uplist">${upcoming.map((e) => e.holiday
        ? `<li class="holi"><span class="when">${prettyDay(e.day)}</span><span class="pill hol">放假</span>${esc(e.title)}</li>`
        : `<li><span class="when">${when(e)}</span><span class="${ownerCls[e.owner]} pill">${who(e.owner)}</span>${esc(e.title)}</li>`).join("")}</ul>`
        : `<p class="muted small">接下來還沒有行程，點日期就能加。</p>`}
    </div>`;
  box.querySelectorAll(".cal-head .pg").forEach((b) => b.onclick = () => { calYm = shiftYm(calYm, Number(b.dataset.k)); again(); });
  box.querySelector("#dutyBtn")?.addEventListener("click", () => { dutyMode = true; again(); });
  box.querySelector("#dutyDone")?.addEventListener("click", () => { dutyMode = false; again(); });
  box.querySelectorAll("[data-day]").forEach((b) => b.onclick = async () => {
    const d = b.dataset.day;
    if (!dutyMode) return openCalDay(d, on(d), ctx, again);
    try {
      const had = evs.find((e) => isDuty(e) && e.day === d);
      if (had) await api.deleteEvent(had.id);
      else await api.addEvent({ day: d, title: "值班", at_time: "08:00", end_day: addDays(d, 1), end_time: "08:00", owner: "me" });
      again();
    } catch (err) { toast("出了點問題：" + err.message); }
  });
}

function openCalDay(day, evs, ctx, again) {
  const { esc, api, pname, sheet, toast } = ctx;
  evs = [...evs].sort((a, b) => ((a.at_time || "") > (b.at_time || "") ? 1 : -1));
  const who = (o) => (o === "me" ? "你" : o === "them" ? esc(pname()) : "一起");
  const tag = HOLIDAYS[day] ? `<span class="pill hol">${esc(HOLIDAYS[day])}</span>` : isWeekend(day) ? `<span class="pill wk">週末</span>` : "";
  const time = (e) => !e.end_day ? e.at_time || "整天" : e.end_day === e.day ? `${e.at_time || ""}–${e.end_time || ""}` : e.day === day ? `${e.at_time || ""}→` : e.end_day === day ? `→${e.end_time || ""}` : "整天";
  sheet(`<h3>${prettyDay(day)} ${tag}</h3>
    <ul class="uplist">${evs.map((e) => `<li><span class="when">${time(e)}</span><span class="pill o-${e.owner}">${who(e.owner)}</span>${esc(e.title)}${e.end_day && e.day !== day ? (e.title === "值班" ? `<span class="off-tag">off</span>` : `<small class="muted">（${prettyDay(e.day)} 開始）</small>`) : ""}<button class="del sm" data-de="${e.id}" aria-label="刪除">×</button></li>`).join("") || `<li class="muted small">這天還沒有行程</li>`}</ul>
    <form class="form evform"><b>加一個行程</b>
      <div class="quick">${QUICK.map((q) => `<button type="button" class="chip-q" data-q="${q.k}">${q.icon} ${q.title}</button>`).join("")}</div>
      <input class="input" name="title" maxlength="40" placeholder="例如：一起看電影、回診、朋友婚禮" required>
      <div class="row" style="margin:0"><input class="input" type="time" name="t"><select class="input" name="owner"><option value="both">一起</option><option value="me">我的</option><option value="them">${esc(pname())} 的</option></select></div>
      <div class="span-row muted small">結束（可不填；結束時間比開始早，會自動算到隔天）</div>
      <div class="row span-end" style="margin:0"><input class="input" type="date" name="ed" value="${day}" min="${day}"><input class="input" type="time" name="et"></div>
      <div class="row"><button type="button" class="btn ghost" data-x>關閉</button><button class="btn primary">加入</button></div></form>`, (s, close) => {
    s.querySelector("[data-x]").onclick = close;
    s.querySelectorAll("[data-de]").forEach((b) => b.onclick = async () => { try { await api.deleteEvent(b.dataset.de); close(); again(); } catch (e) { toast("出了點問題：" + e.message); } });
    const f = s.querySelector(".evform");
    s.querySelectorAll("[data-q]").forEach((b) => b.onclick = () => {
      const q = QUICK.find((x) => x.k === b.dataset.q);
      s.querySelectorAll("[data-q]").forEach((x) => x.classList.toggle("on", x === b));
      f.title.value = q.title; f.t.value = q.at; f.owner.value = q.owner;
      f.ed.value = q.next ? addDays(day, 1) : day; f.et.value = q.next ? q.endAt : "";
    });
    f.onsubmit = async (e) => {
      e.preventDefault();
      // 有填結束就自己延長：結束日期比今天晚就跨日；同一天但結束時間比開始早（例如 22:00→06:00）就算到隔天
      let ed = f.ed.value && f.ed.value > day ? f.ed.value : day; const et = f.et.value || null;
      if (ed === day && et && f.t.value && et <= f.t.value) ed = addDays(day, 1);
      const hasEnd = ed > day || !!et;
      try { await api.addEvent({ day, title: f.title.value.trim(), at_time: f.t.value || null, owner: f.owner.value, end_day: hasEnd ? ed : null, end_time: hasEnd ? et : null }); close(); toast(ed > day ? `加進行事曆了（到 ${prettyDay(ed)}）` : "加進行事曆了"); again(); }
      catch (err) { toast("出了點問題：" + err.message); }
    };
  });
}

// ---------- 共同存錢目標 ----------
const GOAL_ICONS = ["✈️", "🏠", "💍", "🎁", "🐱", "📷", "🚗", "🎂"];
const money = (n) => "$" + Math.round(n).toLocaleString("zh-TW");
function jarSVG(pct) {
  const h = Math.max(0, Math.min(1, pct)) * 70, y = 92 - h;
  return `<svg viewBox="0 0 80 100" aria-hidden="true"><defs><clipPath id="jarc"><path d="M14 30 Q12 24 20 22 H60 Q68 24 66 30 V86 Q66 96 56 96 H24 Q14 96 14 86 Z"/></clipPath></defs>
    <g clip-path="url(#jarc)"><rect x="0" y="0" width="80" height="100" fill="#FFFDF9"/><rect x="0" y="${y.toFixed(1)}" width="80" height="${(h + 8).toFixed(1)}" fill="#EBCB72"/>
      ${h > 6 ? `<circle cx="30" cy="${(y + 8).toFixed(1)}" r="5" fill="#E2B653"/><circle cx="48" cy="${(y + 12).toFixed(1)}" r="5" fill="#E2B653"/>` : ""}</g>
    <path d="M14 30 Q12 24 20 22 H60 Q68 24 66 30 V86 Q66 96 56 96 H24 Q14 96 14 86 Z" fill="none" stroke="#7A6656" stroke-width="2.2"/>
    <rect x="22" y="12" width="36" height="10" rx="3" fill="#C9A27E" stroke="#7A6656" stroke-width="2"/></svg>`;
}

async function drawSavings(box, ctx, again) {
  const { esc, api, pname, sheet, toast } = ctx;
  const goals = await api.goals();
  const run = async (fn, msg) => { try { await fn(); if (msg) toast(msg); again(); } catch (e) { toast("出了點問題：" + e.message); } };
  const active = goals.filter((g) => !g.done_at), done = goals.filter((g) => g.done_at);
  const card = (g) => {
    const total = g.entries.reduce((a, e) => a + e.amount, 0), mine = g.entries.filter((e) => e.mine).reduce((a, e) => a + e.amount, 0);
    const pct = total / g.target, reached = total >= g.target;
    return `<div class="card goal ${g.done_at ? "done" : ""}">
      <div class="lhead"><b>${esc(g.icon)} ${esc(g.title)}</b>${g.done_at ? `<span class="pill o-both">達成</span>` : `<button class="pill fundtag ${g.is_trip_fund ? "on" : ""}" data-fund="${g.id}">${g.is_trip_fund ? "✈️ 旅行預算基金" : "設為旅行基金"}</button>`}<button class="del" data-dg="${g.id}" aria-label="刪除目標">×</button></div>
      <div class="goal-main"><div class="jar">${jarSVG(pct)}</div>
        <div class="goal-num"><div class="big">${money(total)}</div><div class="muted small">目標 ${money(g.target)}・${Math.floor(Math.min(1, pct) * 100)}%</div>
          <div class="split"><i class="o-me" style="width:${total > 0 ? Math.max(0, (mine / total) * 100) : 0}%"></i><i class="o-them" style="width:${total > 0 ? Math.max(0, ((total - mine) / total) * 100) : 0}%"></i></div>
          <div class="muted small">你 ${money(mine)}・${esc(pname())} ${money(total - mine)}</div></div></div>
      ${g.done_at ? "" : `<div class="row">${reached ? `<button class="btn primary" data-fin="${g.id}">🎉 目標達成</button>` : ""}<button class="btn ${reached ? "" : "primary"}" data-add="${g.id}">🐷 存一筆</button></div>`}
      ${g.entries.length ? `<ul class="uplist saves">${g.entries.slice(0, 5).map((e) => `<li><span class="when">${esc(String(e.at).slice(5, 10).replace("-", "/"))}</span><span class="pill ${e.mine ? "o-me" : "o-them"}">${e.mine ? "你" : esc(pname())}</span><span class="${e.amount < 0 ? "neg" : ""}">${e.amount < 0 ? "−" : "+"}${money(Math.abs(e.amount))}</span><span class="muted small">${esc(e.note)}</span>${e.mine && !g.done_at && !/^(記帳結餘|旅行花費)/.test(e.note || "") ? `<button class="del sm" data-ds="${e.id}" aria-label="刪除這筆">×</button>` : ""}</li>`).join("")}</ul>` : `<p class="muted small">還沒有存入紀錄，第一筆就從今天開始吧。</p>`}
    </div>`;
  };
  box.innerHTML = (active.length ? active.map(card).join("") : `<div class="card center"><div class="big-emoji">🐷</div><p>一起為一個目標存錢：旅行、新家、想買的東西。兩個人存的都會放進同一個存錢罐。</p></div>`)
    + `<div class="pad"><button class="btn wide" id="newGoal">＋ 新的存錢目標</button></div>`
    + (done.length ? `<p class="muted small pad">完成的目標</p>${done.map(card).join("")}` : "");
  box.querySelector("#newGoal").onclick = () => sheet(`<h3>新的存錢目標</h3>
      <div class="icon-pick">${GOAL_ICONS.map((ic, i) => `<label><input type="radio" name="ic" value="${ic}" ${i === 0 ? "checked" : ""}><span>${ic}</span></label>`).join("")}</div>
      <input class="input" id="gt" maxlength="20" placeholder="目標名稱，例如：一起去日本">
      <input class="input" id="ga" type="number" inputmode="numeric" min="1" placeholder="目標金額（元）" style="margin-top:8px">
      <div class="row"><button class="btn ghost" data-x>取消</button><button class="btn primary" data-ok>建立</button></div>`, (s, close) => {
    s.querySelector("[data-x]").onclick = close;
    s.querySelector("[data-ok]").onclick = () => {
      const t = s.querySelector("#gt").value.trim(), a = Math.round(Number(s.querySelector("#ga").value));
      if (!t) return toast("幫目標取個名字"); if (!(a > 0)) return toast("填一個目標金額");
      close(); run(() => api.addGoal(t, s.querySelector("input[name=ic]:checked").value, a), "存錢罐準備好了 🐷");
    };
  });
  box.querySelectorAll("[data-add]").forEach((b) => b.onclick = () => sheet(`<h3>存一筆</h3>
      <div class="seg mseg" id="dir"><button class="on" data-v="1">存入</button><button data-v="-1">拿出來用</button></div>
      <input class="input" id="am" type="number" inputmode="numeric" min="1" placeholder="金額（元）" style="margin-top:10px">
      <input class="input" id="nt" maxlength="40" placeholder="備註（可空白），例如：年終獎金" style="margin-top:8px">
      <div class="row"><button class="btn ghost" data-x>取消</button><button class="btn primary" data-ok>記下來</button></div>`, (s, close) => {
    let sign = 1;
    s.querySelectorAll("#dir button").forEach((x) => x.onclick = () => { sign = Number(x.dataset.v); s.querySelectorAll("#dir button").forEach((y) => y.classList.toggle("on", y === x)); });
    s.querySelector("[data-x]").onclick = close;
    s.querySelector("[data-ok]").onclick = () => {
      const a = Math.round(Number(s.querySelector("#am").value));
      if (!(a > 0)) return toast("填一個金額");
      close(); run(() => api.addSaving(b.dataset.add, sign * a, s.querySelector("#nt").value.trim()), sign > 0 ? "存進去了 🐷" : "記下來了");
    };
  }));
  box.querySelectorAll("[data-fund]").forEach((b) => b.onclick = () => {
    const g = goals.find((x) => x.id === b.dataset.fund);
    run(() => api.setTripFund(g.is_trip_fund ? null : g.id), g.is_trip_fund ? "取消旅行基金了" : `「${g.title}」變成旅行預算基金了，記帳時可以直接從這裡扣 ✈️`);
  });
  box.querySelectorAll("[data-ds]").forEach((b) => b.onclick = () => run(() => api.deleteSaving(b.dataset.ds)));
  box.querySelectorAll("[data-fin]").forEach((b) => b.onclick = () => run(() => api.finishGoal(b.dataset.fin), "🎉 一起達成了！"));
  box.querySelectorAll("[data-dg]").forEach((b) => b.onclick = () => {
    const g = goals.find((x) => x.id === b.dataset.dg);
    sheet(`<h3>刪除「${esc(g.title)}」？</h3><p class="muted">裡面 ${g.entries.length} 筆存入紀錄也會一起刪掉（只是紀錄，不會動到真的錢）。</p>
      <div class="row"><button class="btn ghost" data-x>留著</button><button class="btn primary" data-ok>刪除</button></div>`, (s, close) => {
      s.querySelector("[data-x]").onclick = close; s.querySelector("[data-ok]").onclick = () => { close(); run(() => api.deleteGoal(g.id)); };
    });
  });
}

// ---------- 今晚吃什麼 ----------
const WHEEL_COLORS = ["#F3D3A3", "#CCD9BE", "#F1C4C0", "#C3D1DE", "#EED89A", "#D6CFE2", "#E9B9AC", "#DDE5D0"];
function wheelSVG(opts) {
  const n = opts.length, r = 96, c = 100;
  if (!n) return "";
  const slice = (i) => {
    const a0 = (i / n) * 2 * Math.PI - Math.PI / 2, a1 = ((i + 1) / n) * 2 * Math.PI - Math.PI / 2;
    const p = (a) => `${(c + r * Math.cos(a)).toFixed(2)} ${(c + r * Math.sin(a)).toFixed(2)}`;
    const mid = (a0 + a1) / 2, tx = c + r * 0.62 * Math.cos(mid), ty = c + r * 0.62 * Math.sin(mid);
    const rot = (mid * 180) / Math.PI;   // 字沿著半徑由內往外讀，轉盤轉到哪都一致
    const label = opts[i].text.length > 5 ? opts[i].text.slice(0, 5) + "…" : opts[i].text;
    return `<path d="M${c} ${c} L${p(a0)} A${r} ${r} 0 ${n === 1 ? 1 : 0} 1 ${n === 1 ? `${c - 0.01} ${c - r}` : p(a1)} Z" fill="${WHEEL_COLORS[i % WHEEL_COLORS.length]}" stroke="#FFFDF9" stroke-width="2"/>
      <text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" transform="rotate(${rot.toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)})" text-anchor="middle" dominant-baseline="middle" font-size="${n > 10 ? 9 : 11}" fill="#4A433E">${label.replace(/[&<>]/g, "")}</text>`;
  };
  return `<svg viewBox="0 0 200 200">${opts.map((_, i) => slice(i)).join("")}<circle cx="100" cy="100" r="16" fill="#FFFDF9" stroke="#E9DFD1" stroke-width="2"/><text x="100" y="101" text-anchor="middle" dominant-baseline="middle" font-size="14">🍽️</text></svg>`;
}

async function drawFood(box, ctx, again) {
  const { esc, api, pname, toast } = ctx;
  const lists = await api.lists();
  const food = lists.find((l) => l.kind === "food");
  if (!food) {
    box.innerHTML = `<div class="card center"><div class="big-emoji">🍽️</div><p>想不出今晚吃什麼？放進幾個選項，轉一下讓小島幫你們決定。</p>
      <button class="btn primary" id="seed">用常見選項開始</button></div>`;
    box.querySelector("#seed").onclick = async () => { try { const id = await api.addList("今晚吃什麼", "🍽️", "food"); await api.addItems(id, FOOD_DEFAULTS); again(); } catch (e) { toast("出了點問題：" + e.message); } };
    return;
  }
  const opts = food.items;
  box.innerHTML = `
    <div class="card wheel-card">
      <div class="wheel-wrap"><div class="pointer">▼</div><div class="wheel" style="transform: rotate(${wheelRot}deg)">${wheelSVG(opts)}</div></div>
      <div class="wheel-result" id="wres">${opts.length >= 2 ? "轉一下看看今晚吃什麼" : "至少放兩個選項才能轉喔"}</div>
      <div class="row"><button class="btn primary" id="spin" ${opts.length < 2 ? "disabled" : ""}>轉一下 🎲</button></div>
    </div>
    <div class="card"><b>選項</b><p class="muted small">兩個人共用，隨時增減</p>
      <div class="opt-chips">${opts.map((o) => `<span class="ochip">${esc(o.text)}<button data-do="${o.id}" aria-label="刪除 ${esc(o.text)}">×</button></span>`).join("")}</div>
      <form class="add-row" id="addOpt"><input class="input" maxlength="20" placeholder="加一個選項，例如：咖哩"><button class="btn sm primary">加入</button></form>
    </div>`;
  const wheel = box.querySelector(".wheel");
  box.querySelector("#spin").onclick = () => {
    const n = opts.length, k = Math.floor(Math.random() * n);
    const target = 360 - ((k + 0.5) / n) * 360;               // 讓第 k 格的中心停在上方指針
    const base = wheelRot - (wheelRot % 360);
    wheelRot = base + 360 * 5 + target;
    wheel.style.transition = "transform 3.2s cubic-bezier(.17,.67,.2,1)";
    wheel.style.transform = `rotate(${wheelRot}deg)`;
    const btn = box.querySelector("#spin"); btn.disabled = true;
    setTimeout(() => {
      const pick = opts[k].text;
      box.querySelector("#wres").innerHTML = `今晚就吃 <b>${esc(pick)}</b>！`;
      btn.disabled = false; btn.textContent = "再轉一次";
      const send = document.createElement("button");
      send.className = "btn"; send.textContent = `告訴 ${pname()}`;
      send.onclick = async () => { try { await api.setStatus("🍽️", `今晚想吃${pick}`, "hungry"); toast(`已經把「今晚想吃${pick}」放到你的狀態了`); send.remove(); } catch (e) { toast("出了點問題：" + e.message); } };
      box.querySelector(".wheel-card .row").append(send);
    }, 3300);
  };
  box.querySelectorAll("[data-do]").forEach((b) => b.onclick = async () => { try { await api.deleteItem(b.dataset.do); again(); } catch (e) { toast("出了點問題：" + e.message); } });
  box.querySelector("#addOpt").onsubmit = async (e) => {
    e.preventDefault(); const t = e.target.querySelector("input").value.trim(); if (!t) return;
    try { await api.addItem(food.id, t); again(); } catch (err) { toast("出了點問題：" + err.message); }
  };
}
