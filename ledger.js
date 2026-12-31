// 2.13 記帳本：共同收支＋分帳、各自的帳、每月預算、圖表、旅行預算基金、結餘存進存錢罐
import { taipeiDateStr } from "./questions.js";

export const EXP = [
  { id: "food", e: "🍜", n: "餐飲", c: "#E8A87C" }, { id: "grocery", e: "🛒", n: "日用", c: "#9CC3A6" },
  { id: "home", e: "🏠", n: "居家", c: "#C9A6D8" }, { id: "transport", e: "🚗", n: "交通", c: "#8FB8DE" },
  { id: "date", e: "💕", n: "約會", c: "#EFA3B5" }, { id: "fun", e: "🎬", n: "娛樂", c: "#F2CC6B" },
  { id: "gift", e: "🎁", n: "禮物", c: "#E58F8F" }, { id: "travel", e: "✈️", n: "旅行", c: "#7FC9C3" },
  { id: "health", e: "💊", n: "醫療", c: "#B5C98A" }, { id: "clothes", e: "👕", n: "服飾", c: "#D9B38C" },
  { id: "sub", e: "📱", n: "訂閱", c: "#A7B0E0" }, { id: "pet", e: "🐾", n: "寵物", c: "#CDB59A" },
  { id: "other", e: "📦", n: "其他", c: "#BDB3AA" },
];
export const INC = [
  { id: "salary", e: "💼", n: "薪水" }, { id: "bonus", e: "💰", n: "獎金" }, { id: "redenv", e: "🧧", n: "紅包" },
  { id: "refund", e: "🔁", n: "退款" }, { id: "side", e: "🌱", n: "副業" }, { id: "other_in", e: "📦", n: "其他" },
];
const CAT = Object.fromEntries([...EXP, ...INC].map((c) => [c.id, c]));
const cat = (id) => CAT[id] || CAT.other;
const money = (n) => (n < 0 ? "−$" : "$") + Math.abs(Math.round(n)).toLocaleString("zh-TW");

let ym = null, view = "shared";
// 個人帳要不要把「共同帳本裡自己負擔的部分」也算進來（預設要，才知道一個月總共花多少）
let incShared = (() => { try { return localStorage.getItem("ci_ledger_incshared") !== "0"; } catch { return true; } })();
const myPartOf = (e) => { const ow = e.owed ?? (e.split === "half" ? e.amount / 2 : e.split === "other" ? e.amount : 0); return e.paidByMe ? e.amount - ow : ow; };
const monthOf = (d) => d.slice(0, 7);
function shiftYm(s, n) { const [y, m] = s.split("-").map(Number); const d = new Date(Date.UTC(y, m - 1 + n, 1)); return d.toISOString().slice(0, 7); }
function lastDay(s) { const [y, m] = s.split("-").map(Number); return new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10); }

function sums(list) {
  const s = { income: 0, expense: 0, save: 0, byCat: {} };
  for (const e of list) {
    if (e.kind === "income") s.income += e.amount;
    else if (e.kind === "expense") { s.expense += e.amount; s.byCat[e.category] = (s.byCat[e.category] || 0) + e.amount; }
    else if (e.kind === "save") s.save += e.amount;
  }
  s.balance = s.income - s.expense - s.save;
  return s;
}
// 分帳：正數＝另一半要給我；負數＝我要給另一半
function netDebt(rows) {
  let net = 0;
  for (const r of rows) {
    const owe = r.owed != null ? r.owed : r.kind === "settle" ? r.amount : r.split === "half" ? r.amount / 2 : r.split === "other" ? r.amount : 0;
    net += r.byMe ? owe : -owe;
  }
  return Math.round(net);
}
function donut(byCat) {
  const items = EXP.map((c) => [c, byCat[c.id] || 0]).filter(([, v]) => v > 0);
  const total = items.reduce((a, [, v]) => a + v, 0);
  if (!total) return "";
  const R = 42, C = 2 * Math.PI * R;
  let off = 0;
  const arcs = items.map(([c, v]) => { const len = (v / total) * C; const a = `<circle cx="60" cy="60" r="${R}" fill="none" stroke="${c.c}" stroke-width="18" stroke-dasharray="${len.toFixed(2)} ${(C - len).toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}" transform="rotate(-90 60 60)"/>`; off += len; return a; }).join("");
  return `<svg viewBox="0 0 120 120" class="ldonut"><circle cx="60" cy="60" r="${R}" fill="none" stroke="#F1EBE3" stroke-width="18"/>${arcs}<text x="60" y="56" text-anchor="middle" font-size="9" fill="#9A8C80">支出</text><text x="60" y="70" text-anchor="middle" font-size="12" font-weight="700" fill="#5B4F45">${money(total)}</text></svg>`;
}
function trend(months, list) {
  const vals = months.map((m) => sums(list.filter((e) => monthOf(e.day) === m)).expense);
  const max = Math.max(1, ...vals);
  return `<div class="ltrend">${months.map((m, i) => `<div class="lt-col ${m === ym ? "on" : ""}"><span class="lt-v">${vals[i] ? money(vals[i]).replace("$", "") : ""}</span><i style="height:${Math.round((vals[i] / max) * 64) + 2}px"></i><span class="lt-m">${Number(m.slice(5))}月</span></div>`).join("")}</div>`;
}

export async function drawLedger(box, ctx, again) {
  const { esc, api, pname, sheet, toast } = ctx;
  ym ??= taipeiDateStr().slice(0, 7);
  const months = [-5, -4, -3, -2, -1, 0].map((n) => shiftYm(ym, n));
  const [all, debts, budgetRows, goals] = await Promise.all([
    api.ledger(months[0] + "-01", lastDay(ym)), api.ledgerDebts(), api.budgets(), api.goals(),
  ]);
  const budgets = Object.fromEntries(budgetRows.map((b) => [b.category, b.amount]));
  const fund = goals.find((g) => g.is_trip_fund && !g.done_at);
  const activeGoals = goals.filter((g) => !g.done_at);
  const inView = (e) => (view === "shared" ? e.scope === "shared" : view === "mine" ? e.scope === "personal" && e.mine : e.scope === "personal" && !e.mine);
  // 共同帳本的支出，換算成「我的份」或「另一半的份」，當成個人帳的一筆（旅行基金付的不算，那是存錢罐的錢）
  const shareRows = view === "shared" || !incShared ? [] : all.filter((e) => e.scope === "shared" && e.kind === "expense" && !e.goal_id)
    .map((e) => { const mine = myPartOf(e); return { ...e, amount: Math.round(view === "mine" ? mine : e.amount - mine), _share: true }; }).filter((e) => e.amount > 0);
  const list = [...all.filter(inView), ...shareRows].sort((a, b) => (a.day < b.day ? 1 : a.day > b.day ? -1 : 0));
  const month = list.filter((e) => monthOf(e.day) === ym);
  const prev = sums(list.filter((e) => monthOf(e.day) === shiftYm(ym, -1)));
  const s = sums(month);
  const shareSum = month.filter((e) => e._share).reduce((a, e) => a + e.amount, 0);
  const run = async (fn, msg) => { try { await fn(); if (msg) toast(msg); again(); } catch (e) { toast("出了點問題：" + e.message); } };
  const readOnly = view === "partner";
  const [yy, mm] = ym.split("-");

  // ----- 分帳 -----
  let debtCard = "", settleNet = 0;
  if (view === "shared") {
    const net = netDebt(debts);
    debtCard = `<div class="card ldebt"><div><b>🤝 分帳</b><div class="muted small">${net > 0 ? `${esc(pname())} 要給你` : net < 0 ? `你要給 ${esc(pname())}` : "兩個人目前互不相欠 ✨"}</div></div>
      ${net ? `<div class="ld-r"><span class="big ${net > 0 ? "pos" : "neg"}">${money(Math.abs(net))}</span><button class="btn sm" id="settle">結清</button></div>` : ""}</div>`;
    settleNet = net;
  }
  // ----- 預算 -----
  let budgetCard = "";
  if (view === "shared") {
    const rows = EXP.filter((c) => budgets[c.id]);
    budgetCard = `<div class="card"><div class="lhead"><b>📊 每月預算</b><button class="btn sm ghost" id="setBudget">${rows.length ? "調整" : "設定"}</button></div>
      ${rows.length ? rows.map((c) => { const used = s.byCat[c.id] || 0, b = budgets[c.id], pct = used / b;
        return `<div class="lbud"><span>${c.e} ${c.n}</span><div class="lbar"><i class="${pct >= 1 ? "over" : pct >= 0.8 ? "warn" : ""}" style="width:${Math.min(100, pct * 100).toFixed(1)}%"></i></div><span class="small ${pct >= 1 ? "neg" : ""}">${money(used)} / ${money(b)}</span></div>`; }).join("")
        + (rows.some((c) => (s.byCat[c.id] || 0) >= budgets[c.id]) ? `<p class="small neg">有分類超過預算了，下半個月一起省一點 💪</p>` : rows.some((c) => (s.byCat[c.id] || 0) >= budgets[c.id] * 0.8) ? `<p class="small warn-t">有分類快用完預算囉</p>` : "")
        : `<p class="muted small">幫餐飲、約會這些分類設個每月上限，快超過時會提醒。</p>`}</div>`;
  }
  // ----- 圖表 -----
  const catRows = EXP.filter((c) => s.byCat[c.id]).sort((a, b) => s.byCat[b.id] - s.byCat[a.id]);
  const chartCard = `<div class="card"><b>🍰 這個月花在哪裡</b>
    ${catRows.length ? `<div class="lchart">${donut(s.byCat)}<ul class="llegend">${catRows.map((c) => { const v = s.byCat[c.id], d = v - (prev.byCat[c.id] || 0);
      return `<li><i style="background:${c.c}"></i><span>${c.e} ${c.n}</span><b>${money(v)}</b><span class="small muted">${Math.round((v / s.expense) * 100)}%</span><span class="small ${d > 0 ? "neg" : d < 0 ? "pos" : "muted"}">${prev.expense ? (d > 0 ? "↑" : d < 0 ? "↓" : "＝") + (d ? money(Math.abs(d)) : "") : ""}</span></li>`; }).join("")}</ul></div>` : `<p class="muted small">這個月還沒有支出紀錄。</p>`}
    <div class="muted small" style="margin-top:8px">${prev.expense ? `比上個月${s.expense >= prev.expense ? "多花" : "少花"} ${money(Math.abs(s.expense - prev.expense))}` : ""}</div>
    ${trend(months, list)}</div>`;

  // ----- 明細 -----
  const days = [...new Set(month.map((e) => e.day))];
  const line = (e) => {
    const c = cat(e.category);
    let icon = c.e, title = c.n, sub = e.note ? esc(e.note) : "", amt = e.kind === "income" ? `<span class="pos">+${money(e.amount).slice(1)}</span>` : `<span>−${money(e.amount).slice(1)}</span>`;
    const tags = [];
    if (e.kind === "settle") { icon = "🤝"; title = e.paidByMe ? `你還給 ${esc(pname())}` : `${esc(pname())} 還給你`; amt = `<span class="muted">${money(e.amount)}</span>`; }
    if (e.kind === "save") { const g = goals.find((x) => x.id === e.goal_id); icon = "🐷"; title = `存進「${esc(g?.title || "存錢罐")}」`; }
    if (e.kind === "expense" && e.goal_id) tags.push(`<span class="pill o-both">旅行基金</span>`);
    if (e.kind === "expense" && e.scope === "shared" && !e.goal_id) {
      const ow = e.owed ?? (e.split === "half" ? e.amount / 2 : e.split === "other" ? e.amount : 0);
      const myPart = e.paidByMe ? e.amount - ow : ow;
      tags.push(`<span class="pill ${e.paidByMe ? "o-me" : "o-them"}">${e.paidByMe ? "你付" : esc(pname()) + "付"}</span>`);
      if (ow > 0) sub = `你 ${money(myPart)}・${esc(pname())} ${money(e.amount - myPart)}` + (sub ? `・${sub}` : "");
    }
    if (e.scope === "personal" && e.mine && e.private) tags.push(`<span class="pill">🔒</span>`);
    if (e._share) {
      tags.length = 0; tags.push(`<span class="pill o-both">共同</span>`);
      sub = `共同帳本 ${money(all.find((x) => x.id === e.id)?.amount || 0)} 裡${view === "mine" ? "你" : esc(pname())}的份` + (e.note ? `・${esc(e.note)}` : "");
      amt = `<span>−${money(e.amount).slice(1)}</span>`;
    }
    const can = !(e.scope === "personal" && !e.mine) && !e._share;
    return `<li class="lrow" ${can ? `data-ed="${e.id}"` : ""}><span class="lic">${icon}</span><span class="lmid"><b>${title}</b>${tags.join("")}<br><span class="muted small">${sub}</span></span>${amt}</li>`;
  };
  const listHTML = days.length ? days.map((d) => `<p class="lday">${Number(d.slice(5, 7))}/${Number(d.slice(8))}</p><ul class="llist">${month.filter((e) => e.day === d).map(line).join("")}</ul>`).join("")
    : `<p class="muted small center pad">這個月還沒有紀錄${readOnly ? "" : "，記下第一筆吧"}</p>`;

  box.innerHTML = `<div class="lmonth"><button class="btn sm ghost" id="pm">‹</button><b>${yy} 年 ${Number(mm)} 月</b><button class="btn sm ghost" id="nm" ${ym >= taipeiDateStr().slice(0, 7) ? "disabled" : ""}>›</button></div>
    <div class="seg mseg lview"><button data-v="shared" class="${view === "shared" ? "on" : ""}">共同</button><button data-v="mine" class="${view === "mine" ? "on" : ""}">我的</button><button data-v="partner" class="${view === "partner" ? "on" : ""}">${esc(pname())}的</button></div>
    ${view !== "shared" ? `<label class="lshare"><input type="checkbox" id="incShared" ${incShared ? "checked" : ""}> 含共同帳本裡${view === "mine" ? "我" : esc(pname())}負擔的部分</label>` : ""}
    <div class="card lsum">
      <div><span class="muted small">收入</span><b class="pos">${money(s.income)}</b></div>
      <div><span class="muted small">支出</span><b>${money(s.expense)}</b></div>
      <div><span class="muted small">存起來</span><b>${money(s.save)}</b></div>
      <div><span class="muted small">結餘</span><b class="${s.balance < 0 ? "neg" : ""}">${money(s.balance)}</b></div>
      ${shareSum ? `<p class="muted small lsplit">支出＝個人 ${money(s.expense - shareSum)} ＋ 共同裡${view === "mine" ? "我" : esc(pname())}的份 ${money(shareSum)}</p>` : ""}
    </div>
    ${readOnly ? `<p class="muted small pad">這裡是 ${esc(pname())} 願意給你看的個人帳，只能看不能改。</p>` : `<div class="row lact"><button class="btn primary" id="addExp">－ 記支出</button><button class="btn" id="addInc">＋ 記收入</button>${s.balance > 0 && activeGoals.length ? `<button class="btn" id="toJar">🐷 存結餘</button>` : ""}</div>`}
    ${fund && view === "shared" ? (() => { const left = fund.entries.reduce((a, e) => a + e.amount, 0); return `<div class="card lfund"><span>✈️ 旅行預算基金「${esc(fund.title)}」</span><b class="${left < 0 ? "neg" : ""}">剩 ${money(left)}</b></div>`; })() : ""}
    ${debtCard}${budgetCard}${chartCard}
    <div class="card"><b>🧾 明細</b>${listHTML}</div>`;

  box.querySelector("#pm").onclick = () => { ym = shiftYm(ym, -1); again(); };
  box.querySelector("#nm").onclick = () => { ym = shiftYm(ym, 1); again(); };
  box.querySelectorAll(".lview [data-v]").forEach((b) => b.onclick = () => { view = b.dataset.v; again(); });
  box.querySelector("#incShared")?.addEventListener("change", (ev) => { incShared = ev.target.checked; try { localStorage.setItem("ci_ledger_incshared", incShared ? "1" : "0"); } catch {} again(); });
  box.querySelector("#addExp")?.addEventListener("click", () => openEntry(null, "expense"));
  box.querySelector("#addInc")?.addEventListener("click", () => openEntry(null, "income"));
  box.querySelector("#toJar")?.addEventListener("click", openJar);
  box.querySelector("#setBudget")?.addEventListener("click", openBudget);
  box.querySelector("#settle")?.addEventListener("click", () => {
    const net = settleNet, iPay = net < 0;
    sheet(`<h3>🤝 結清</h3><p>${iPay ? `你要給 ${esc(pname())}` : `${esc(pname())} 要給你`} <b>${money(Math.abs(net))}</b>。<br><span class="muted small">實際把錢給對方之後再按，會記一筆「結清」，分帳就歸零。</span></p>
      <div class="row"><button class="btn ghost" data-x>還沒</button><button class="btn primary" data-ok>已經給了</button></div>`, (sh, close) => {
      sh.querySelector("[data-x]").onclick = close;
      sh.querySelector("[data-ok]").onclick = () => { close(); run(() => api.saveLedger(null, { kind: "settle", scope: "shared", amount: Math.abs(net), category: "other", note: "結清", paidBy: iPay ? "me" : "partner", split: "other", owed: Math.abs(net) }), "結清了，互不相欠 ✨"); };
    });
  });
  box.querySelectorAll("[data-ed]").forEach((li) => li.onclick = () => { const e = all.find((x) => x.id === li.dataset.ed); if (e) openEntry(e, e.kind); });

  function openEntry(e, kind) {
    if (e && (e.kind === "settle" || e.kind === "save")) {
      return sheet(`<h3>${e.kind === "settle" ? "🤝 結清紀錄" : "🐷 存進存錢罐"}</h3><p>${money(e.amount)}・${esc(e.day)}</p><p class="muted small">${e.kind === "save" ? "刪掉的話，存錢罐裡對應的那筆也會一起拿掉。" : "刪掉的話，分帳會回到結清前的狀態。"}</p>
        <div class="row"><button class="btn ghost" data-x>關閉</button><button class="btn" data-del>刪除這筆</button></div>`, (sh, close) => {
        sh.querySelector("[data-x]").onclick = close;
        sh.querySelector("[data-del]").onclick = () => { close(); run(() => api.deleteLedger(e.id), "刪掉了"); };
      });
    }
    const st = {
      kind, amount: e?.amount || "", category: e?.category || (kind === "income" ? "salary" : "food"), note: e?.note || "", day: e?.day || (ym === taipeiDateStr().slice(0, 7) ? taipeiDateStr() : ym + "-01"),
      scope: e?.scope || (view === "mine" ? "personal" : "shared"), paidBy: e ? (e.paidByMe ? "me" : "partner") : "me",
      // 我負擔的金額；null 代表還沒手動改過，總額一變就自動平分
      myShare: e && e.scope === "shared" && e.kind === "expense" ? (() => { const ow = e.owed ?? (e.split === "half" ? e.amount / 2 : e.split === "other" ? e.amount : 0); return e.paidByMe ? e.amount - ow : ow; })() : null,
      private: e ? e.private : true, fund: !!(e?.goal_id),
    };
    sheet(`<h3>${e ? "修改這筆" : kind === "income" ? "記一筆收入" : "記一筆支出"}</h3><div id="ef"></div>`, (sh, close) => {
      const draw = () => {
        const cats = st.kind === "income" ? INC : EXP;
        if (!cats.some((c) => c.id === st.category)) st.category = cats[0].id;
        const shared = st.scope === "shared", isExp = st.kind === "expense";
        sh.querySelector("#ef").innerHTML = `
          <div class="seg mseg"><button data-k="expense" class="${isExp ? "on" : ""}">支出</button><button data-k="income" class="${!isExp ? "on" : ""}">收入</button></div>
          <input class="input lamt" id="amt" type="number" inputmode="numeric" min="1" placeholder="金額" value="${st.amount}">
          <div class="lcats">${cats.map((c) => `<button class="lcat ${st.category === c.id ? "on" : ""}" data-c="${c.id}"><span>${c.e}</span>${c.n}</button>`).join("")}</div>
          <input class="input" id="nt" maxlength="60" placeholder="備註（可空白），例如：週年晚餐" value="${esc(st.note)}">
          <input class="input" id="dy" type="date" value="${st.day}" max="${taipeiDateStr()}" style="margin-top:8px">
          <div class="field-label">這是誰的帳</div>
          <div class="seg mseg"><button data-s="shared" class="${shared ? "on" : ""}">共同的</button><button data-s="personal" class="${!shared ? "on" : ""}">我自己的</button></div>
          ${shared && isExp && fund ? `<label class="switch"><input type="checkbox" id="fd" ${st.fund ? "checked" : ""}> ✈️ 從旅行預算基金「${esc(fund.title)}」付</label>` : ""}
          ${shared && isExp && !st.fund ? `<div class="field-label">誰付的</div>
            <div class="seg mseg"><button data-p="me" class="${st.paidBy === "me" ? "on" : ""}">我付的</button><button data-p="partner" class="${st.paidBy === "partner" ? "on" : ""}">${esc(pname())} 付的</button></div>
            <div class="field-label">各自負擔多少</div>
            <div class="lshare"><label><span>你</span><input class="input" id="sh1" type="number" inputmode="numeric" min="0"></label><label><span>${esc(pname())}</span><input class="input" id="sh2" type="number" inputmode="numeric" min="0"></label></div>
            <div class="lquick"><button data-q="half">一人一半</button><button data-q="me">全部我的</button><button data-q="them">全部${esc(pname())}的</button></div>
            <p class="muted small" id="shHint"></p>` : ""}
          ${!shared ? `<label class="switch"><input type="checkbox" id="pv" ${st.private ? "checked" : ""}> 🔒 只有我看得到</label>` : ""}
          <div class="row">${e ? `<button class="btn ghost" data-del>刪除</button>` : `<button class="btn ghost" data-x>取消</button>`}<button class="btn primary" data-ok>${e ? "改好了" : "記下來"}</button></div>`;
        const keep = () => { st.amount = sh.querySelector("#amt").value; st.note = sh.querySelector("#nt").value; st.day = sh.querySelector("#dy").value || st.day; };
        sh.querySelectorAll("[data-k]").forEach((b) => b.onclick = () => { keep(); st.kind = b.dataset.k; draw(); });
        sh.querySelectorAll("[data-c]").forEach((b) => b.onclick = () => { keep(); st.category = b.dataset.c; draw(); });
        sh.querySelectorAll("[data-s]").forEach((b) => b.onclick = () => { keep(); st.scope = b.dataset.s; draw(); });
        sh.querySelectorAll("[data-p]").forEach((b) => b.onclick = () => { keep(); st.paidBy = b.dataset.p; draw(); });
        const total = () => Math.max(0, Math.round(Number(sh.querySelector("#amt").value) || 0));
        const syncShares = () => {
          const s1 = sh.querySelector("#sh1"), s2 = sh.querySelector("#sh2"), hint = sh.querySelector("#shHint"); if (!s1) return;
          const t = total(), mine = st.myShare == null ? Math.round(t / 2) : Math.min(st.myShare, t);
          if (document.activeElement !== s1) s1.value = t ? mine : "";
          if (document.activeElement !== s2) s2.value = t ? t - mine : "";
          const owed = st.paidBy === "me" ? t - mine : mine;
          hint.textContent = !t ? "先填總金額" : owed ? (st.paidBy === "me" ? `${pname()} 之後要還你 ${money(owed)}` : `你之後要還 ${pname()} ${money(owed)}`) : "不用還錢";
        };
        sh.querySelector("#amt").addEventListener("input", syncShares);
        sh.querySelector("#sh1")?.addEventListener("input", (x) => { const t = total(); st.myShare = Math.max(0, Math.min(t, Math.round(Number(x.target.value) || 0))); syncShares(); });
        sh.querySelector("#sh2")?.addEventListener("input", (x) => { const t = total(); st.myShare = t - Math.max(0, Math.min(t, Math.round(Number(x.target.value) || 0))); syncShares(); });
        sh.querySelectorAll("[data-q]").forEach((b) => b.onclick = () => { const t = total(); st.myShare = b.dataset.q === "half" ? null : b.dataset.q === "me" ? t : 0; if (b.dataset.q === "half") st.myShare = null; syncShares(); });
        syncShares();
        sh.querySelector("#fd")?.addEventListener("change", (x) => { keep(); st.fund = x.target.checked; draw(); });
        sh.querySelector("#pv")?.addEventListener("change", (x) => { st.private = x.target.checked; });
        sh.querySelector("[data-x]")?.addEventListener("click", close);
        sh.querySelector("[data-del]")?.addEventListener("click", () => { close(); run(() => api.deleteLedger(e.id), "刪掉了"); });
        sh.querySelector("[data-ok]").onclick = () => {
          keep();
          const amount = Math.round(Number(st.amount));
          if (!(amount > 0)) return toast("填一個金額");
          const shared2 = st.scope === "shared", useFund = shared2 && st.kind === "expense" && st.fund && fund;
          const mine = st.myShare == null ? Math.round(amount / 2) : Math.min(st.myShare, amount);
          const owed = shared2 && st.kind === "expense" && !useFund ? (st.paidBy === "me" ? amount - mine : mine) : 0;
          close();
          run(() => api.saveLedger(e?.id || null, {
            kind: st.kind, scope: st.scope, amount, category: st.category, note: st.note.trim(), day: st.day,
            paidBy: st.paidBy, split: !shared2 || useFund ? "payer" : "custom", owed, private: !shared2 && st.private, goal_id: useFund ? fund.id : null,
          }), e ? "改好了" : st.kind === "income" ? "收入記下來了 💰" : "記下來了 🧾");
        };
        if (!e) setTimeout(() => sh.querySelector("#amt")?.focus(), 50);
      };
      draw();
    });
  }

  function openJar() {
    sheet(`<h3>🐷 把結餘存進存錢罐</h3><p class="muted small">這個月${view === "shared" ? "共同" : "你自己"}的結餘是 ${money(s.balance)}。存進去之後，記帳裡會記一筆「存起來」，存錢罐也會多一筆。</p>
      <div class="field-label">存進哪個存錢罐</div>
      <div class="ljars">${activeGoals.map((g, i) => `<label><input type="radio" name="jg" value="${g.id}" ${i === 0 ? "checked" : ""}><span>${esc(g.icon)} ${esc(g.title)}${g.is_trip_fund ? "（旅行基金）" : ""}</span></label>`).join("")}</div>
      <input class="input" id="ja" type="number" inputmode="numeric" min="1" value="${Math.max(0, s.balance)}" style="margin-top:8px">
      <div class="row"><button class="btn ghost" data-x>取消</button><button class="btn primary" data-ok>存進去</button></div>`, (sh, close) => {
      sh.querySelector("[data-x]").onclick = close;
      sh.querySelector("[data-ok]").onclick = () => {
        const a = Math.round(Number(sh.querySelector("#ja").value)), g = sh.querySelector("input[name=jg]:checked")?.value;
        if (!(a > 0)) return toast("填一個金額"); if (!g) return toast("選一個存錢罐");
        const lastOfMonth = lastDay(ym), today = taipeiDateStr();
        close(); run(() => api.saveLedger(null, { kind: "save", scope: view === "shared" ? "shared" : "personal", amount: a, category: "save", note: "", day: lastOfMonth < today ? lastOfMonth : today, goal_id: g, private: false }), "存進存錢罐了 🐷");
      };
    });
  }

  function openBudget() {
    sheet(`<h3>📊 每月預算</h3><p class="muted small">只算共同的支出。空白就是不設上限。</p>
      <div class="lbudset">${EXP.map((c) => `<label><span>${c.e} ${c.n}</span><input class="input" type="number" inputmode="numeric" min="0" data-b="${c.id}" value="${budgets[c.id] || ""}" placeholder="不設"></label>`).join("")}</div>
      <div class="row"><button class="btn ghost" data-x>取消</button><button class="btn primary" data-ok>存好</button></div>`, (sh, close) => {
      sh.querySelector("[data-x]").onclick = close;
      sh.querySelector("[data-ok]").onclick = () => {
        const map = {}; sh.querySelectorAll("[data-b]").forEach((i) => { const v = Math.round(Number(i.value)); if (v > 0) map[i.dataset.b] = v; });
        close(); run(() => api.saveBudgets(map), "預算設好了");
      };
    });
  }
}
