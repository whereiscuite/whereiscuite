// 小屋卡牌：單人冒險（只存在這支手機）、雙人對決、合作挑戰。
const KEY = "ci_cards_v1";
const COLORS = { p: { name: "粉", em: "🧸", bg: "#f6c9cf" }, g: { name: "綠", em: "🪴", bg: "#c5e1b8" }, b: { name: "藍", em: "🛁", bg: "#bcd8ee" }, o: { name: "橘", em: "🛋️", bg: "#f8d1a4" } };
const FX = {
  cat: { sh: "對方抽2", em: "🐱", name: "貓咪搗蛋", tip: "對方抽 2 張" },
  night: { sh: "對方跳過", em: "🌙", name: "夜班", tip: "對方跳過一回合" },
  sweep: { sh: "手牌全換", em: "🧹", name: "大掃除", tip: "手牌全部換新" },
  gift: { sh: "互換一張", em: "🎁", name: "交換禮物", tip: "跟對方換一張牌" },
  rain: { sh: "任意顏色", em: "🌈", name: "彩虹", tip: "任何時候都能出，自己選顏色" },
  snack: { sh: "再出一張", em: "🍰", name: "點心時間", tip: "再出一張，不用對顏色" },
  umbrella: { sh: "擋一次", em: "☂️", name: "雨傘", tip: "擋掉下一次被罰抽的牌" },
  firework: { sh: "抽1丟1", em: "🎆", name: "煙火", tip: "對方抽 1 張，你丟掉 1 張" },
};
// 合作模式裡功能牌的效果不一樣（打怪用）
const COOPFX = {
  cat: { sh: "傷害+4", tip: "貓咪抓怪物：造成 4 點傷害" }, night: { sh: "怪物睡", tip: "怪物睡著，這輪不會作亂" },
  sweep: { sh: "手牌全換", tip: "手牌全部換新" }, gift: { sh: "送一張", tip: "送一張牌給另一半" },
  rain: { sh: "+2選色", tip: "造成 2 點傷害，自己選顏色" }, snack: { sh: "再出一張", tip: "再出一張，不用對顏色" },
  umbrella: { sh: "擋一次", tip: "擋掉一次怪物的攻擊" }, firework: { sh: "傷害+6", tip: "造成 6 點傷害" },
};
const fxOf = (k) => (mode === "coop" ? { ...FX[k], ...COOPFX[k] } : FX[k]);
const POOL = ["rain", "snack", "cat", "night", "gift", "sweep", "umbrella", "firework"];
const LEVELS = [
  { name: "島民小咪", em: "🐱", hand: 6, extra: [], style: "easy", intro: "先來熱身，規則跟接龍一樣！" },
  { name: "慢吞吞烏龜", em: "🐢", hand: 7, extra: [], style: "turtle", intro: "牠手牌很多，但每兩回合才出一次牌。" },
  { name: "塞牌狐狸", em: "🦊", hand: 5, extra: ["cat", "cat"], style: "cat", intro: "牠很愛塞牌給你，小心手牌別超過 7 張。" },
  { name: "夜貓頭鷹", em: "🦉", hand: 5, extra: ["night", "night"], style: "owl", intro: "很愛出 🌙 夜班，常讓你跳過回合。" },
  { name: "颱風阿颯", em: "🌀", hand: 7, extra: ["night", "cat"], style: "boss", boss: true, intro: "中 Boss！每 3 回合颳一次颱風：雙方互換一張牌，你還要多抽 1 張。" },
  { name: "囤積松鼠", em: "🐿️", hand: 6, extra: ["gift"], style: "squirrel", intro: "每 2 回合會偷走你一張功能牌，再塞給你一顆橡實（抽 1 張）。" },
  { name: "梅雨鋒面", em: "🌧️", hand: 6, extra: ["rain"], style: "rainy", intro: "每 2 回合下一場雨，桌上的顏色會隨機改變。" },
  { name: "八爪章魚", em: "🐙", hand: 7, extra: [], style: "octo", intro: "八隻手很忙，能出的話一回合會出兩次牌。" },
  { name: "變身狸貓", em: "🦝", hand: 5, extra: ["gift", "gift", "sweep"], style: "tanuki", intro: "很愛跟你交換禮物，你的手牌會一直變。" },
  { name: "失眠夜魔", em: "🌑", hand: 7, extra: ["cat", "night", "snack", "rain"], style: "final", boss: true, intro: "最終 Boss！每 3 回合放出惡夢：你抽 1 張，桌上換成牠最多的顏色。" },
];
const MAXH = 7;
const BASE = () => {
  const d = [];
  for (const c of "pgbo") for (let n = 1; n <= 4; n++) d.push({ k: "n", c, n });
  d.push({ k: "cat", c: "p" }, { k: "night", c: "b" }, { k: "sweep", c: "g" }, { k: "gift", c: "o" });
  return d;
};

let S = load(), el = null, sel = [], CX = null, mode = (() => { try { return localStorage.getItem("ci_cards_mode") || "solo"; } catch { return "solo"; } })();
function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) return s; } catch {}
  return { v: 1, run: null, coll: [], hist: [], stats: { w: 0, l: 0 } };
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} }
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const rc = () => "pgbo"[Math.floor(Math.random() * 4)];
const mk = (k) => (k === "rain" ? { k } : { k, c: rc() });
const clone = (a) => a.map((x) => ({ ...x }));

// ---------- 一輪冒險 ----------
function newRun() { S.run = { lv: 0, picks: [], phase: "map", g: null, offer: null }; save(); }
function deckOf(side) {
  const r = S.run;
  if (side === "me") { if (!r.deckList || r.deckList.length !== 20 + r.picks.length) r.deckList = [...BASE(), ...r.picks.map(mk)]; return clone(r.deckList); }
  return [...BASE(), ...LEVELS[r.lv].extra.map(mk)];
}
function startLevel() {
  const r = S.run, L = LEVELS[r.lv];
  const g = { me: [], ai: [], meDraw: shuffle(deckOf("me")), aiDraw: shuffle(deckOf("ai")), top: null, color: null, turn: "me", log: L.intro, aiTurns: 0, free: false, pickColor: false, over: null };
  r.g = g; r.phase = "play";
  for (let i = 0; i < 5; i++) draw(g, "me", false);
  for (let i = 0; i < L.hand; i++) draw(g, "ai", false);
  let t; do { t = g.meDraw.pop() || { k: "n", c: rc(), n: 1 }; } while (t.k !== "n");
  g.top = t; g.color = t.c;
  save(); render();
}
function draw(g, side, check = true) {
  const pile = side === "me" ? "meDraw" : "aiDraw";
  if (!g[pile].length) g[pile] = shuffle(deckOf(side));
  g[side].push(g[pile].pop());
  if (check && g[side].length > MAXH) end(g, side === "me" ? "ai" : "me", side === "me" ? "手牌超過 7 張，小屋塞爆了！" : `${LEVELS[S.run.lv].name}的手牌塞爆了！`);
}
// 被罰抽牌：撐著雨傘就擋掉一次
function pen(g, side, n, drawFn) {
  g.shield ??= {};
  if (g.shield[side]) { g.shield[side] = false; return "（被雨傘擋掉了）"; }
  for (let i = 0; i < n && !g.over; i++) drawFn(side);
  return "";
}
function legal(g, c) {
  if (g.free || c.k === "rain") return true;
  if (c.c === g.color) return true;
  if (c.k === "n" && g.top.k === "n" && c.n === g.top.n) return true;
  if (c.k !== "n" && c.k === g.top.k) return true;
  return false;
}
// 一次出多張：同數字可以一起出
function canGroup(cards) { return cards.length === 1 || (cards.every((c) => c.k === "n") && cards.every((c) => c.n === cards[0].n)); }

function play(g, side, cards) {
  const opp = side === "me" ? "ai" : "me", who = side === "me" ? "你" : LEVELS[S.run.lv].name;
  for (const c of cards) g[side].splice(g[side].indexOf(c), 1);
  const last = cards[cards.length - 1];
  g.top = last; g.free = false;
  if (last.c) g.color = last.c;
  let msg = `${who}出了 ${cards.map(label).join("、")}`, again = false;
  const D1 = (x) => draw(g, x);
  if (cards.length >= 3) msg += "，連鎖爆擊！對方抽 1 張" + pen(g, opp, 1, D1);
  if (last.k === "cat") msg += "，對方抽 2 張" + pen(g, opp, 2, D1);
  if (last.k === "umbrella") { (g.shield ??= {})[side] = true; msg += "，撐起雨傘"; }
  if (last.k === "firework") { msg += "，對方抽 1 張" + pen(g, opp, 1, D1); if (g[side].length && !g.over) { g[side].splice(Math.floor(Math.random() * g[side].length), 1); msg += "，自己丟掉 1 張"; } }
  if (last.k === "night") { msg += "，對方跳過一回合"; again = true; }
  if (last.k === "snack") { msg += "，再出一張不用對顏色"; g.free = true; again = true; }
  if (last.k === "sweep") { const n = g[side].length; g[side] = []; for (let i = 0; i < n; i++) draw(g, side, false); msg += "，手牌全部換新"; }
  if (last.k === "gift" && g[side].length && g[opp].length) {
    const a = Math.floor(Math.random() * g[side].length), b = Math.floor(Math.random() * g[opp].length);
    [g[side][a], g[opp][b]] = [g[opp][b], g[side][a]]; msg += "，跟對方換了一張牌";
  }
  g.log = msg;
  if (g.over) return;
  if (!g[side].length) return end(g, side, side === "me" ? "你先出完了！" : `${who}先出完了`);
  if (last.k === "rain") {
    if (side === "me") { g.pickColor = true; return; }
    g.color = bestColor(g.ai); g.log += `，換成${COLORS[g.color].name}色`;
  }
  g.turn = again ? side : opp;
}
function bestColor(hand) {
  const cnt = { p: 0, g: 0, b: 0, o: 0 };
  hand.forEach((c) => c.c && cnt[c.c]++);
  return Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0];
}
function end(g, winner, why) {
  g.over = { win: winner === "me", why };
  const r = S.run;
  if (winner === "me") {
    S.stats.w++;
    if (r.lv >= LEVELS.length - 1) { r.phase = "done"; hist(true); }
    else { r.phase = "reward"; r.offer = shuffle([...POOL]).slice(0, 3); }
  } else { S.stats.l++; r.phase = "lose"; hist(false); }
}
function hist(win) {
  S.hist.unshift({ d: new Date().toISOString().slice(0, 10), lv: S.run.lv + 1, win });
  S.hist = S.hist.slice(0, 20); // 只留最近 20 局
}

// ---------- 電腦 ----------
function aiMove() {
  const g = S.run.g; if (!g || g.over || g.turn !== "ai") return;
  const L = LEVELS[S.run.lv];
  g.aiTurns++; g.octo = false;
  const swap = () => { const a = Math.floor(Math.random() * g.me.length), b = Math.floor(Math.random() * g.ai.length); [g.me[a], g.ai[b]] = [g.ai[b], g.me[a]]; };
  let ev = "";
  if (L.style === "turtle" && g.aiTurns % 2 === 0) { g.log = "🐢 烏龜慢慢想……這回合先不出"; g.turn = "me"; save(); return render(); }
  if (L.style === "boss" && g.aiTurns % 3 === 0 && g.me.length && g.ai.length) { swap(); const b = pen(g, "me", 1, (x) => draw(g, x)); ev = `🌀 颱風來了！雙方各被吹走一張牌換給對方，還飛來一張給你${b}`; }
  if (L.style === "squirrel" && g.aiTurns % 2 === 0) {
    const i = g.me.findIndex((c) => c.k !== "n");
    if (i >= 0) { const [c] = g.me.splice(i, 1); (g.stash ??= []).push(c); const b = pen(g, "me", 1, (x) => draw(g, x)); ev = `🐿️ 松鼠偷走了你的${FX[c.k].name}，還塞給你一顆橡實（抽 1 張）${b}`; }
  }
  if (L.style === "rainy" && g.aiTurns % 2 === 0) { const c = "pgbo".replace(g.color, "")[Math.floor(Math.random() * 3)]; g.color = c; ev = `🌧️ 下雨了，桌上變成${COLORS[c].name}色`; }
  if (L.style === "final" && g.aiTurns % 3 === 0) { const b = pen(g, "me", 1, (x) => draw(g, x)); if (g.over) { save(); return render(); } g.color = bestColor(g.ai); ev = `🌑 惡夢來襲！你抽 1 張${b}，桌上變成${COLORS[g.color].name}色`; }
  if (ev) { g.log = ev; save(); render(); setTimeout(() => aiPlay(g, L), 1100); return; }
  aiPlay(g, L);
}
function aiPlay(g, L) {
  let opts = g.ai.filter((c) => legal(g, c));
  if (!opts.length) {
    draw(g, "ai");
    if (g.over) { save(); return render(); }
    const nc = g.ai[g.ai.length - 1];
    if (legal(g, nc)) opts = [nc];
    else { g.log = `${L.name}抽了一張牌`; g.turn = "me"; save(); return render(); }
  }
  const fav = { cat: "cat", owl: "night", tanuki: "gift" }[L.style];
  const pri = (c) => (fav && c.k === fav ? 9 : c.k === "rain" ? -1 : c.k !== "n" ? 3 : 1);
  opts.sort((a, b) => pri(b) - pri(a));
  if (L.style === "easy") opts = shuffle(opts); // 小咪很隨性，不太會算
  let pick = [opts[0]];
  if (pick[0].k === "n" && L.style !== "easy") pick = [opts[0], ...g.ai.filter((c) => c !== opts[0] && c.k === "n" && c.n === opts[0].n)];
  play(g, "ai", pick);
  // 章魚：能出的話再出一次
  if (L.style === "octo" && !g.octo && !g.over && g.turn === "me" && g.ai.some((c) => legal(g, c))) {
    g.octo = true; g.turn = "ai"; save(); render(); setTimeout(() => aiPlay(g, L), 1000); return;
  }
  save(); render();
  if (!g.over && g.turn === "ai") setTimeout(aiMove, 1100);
}

// ---------- 畫面 ----------
function label(c) { return c.k === "n" ? `${COLORS[c.c].name}${c.n}` : FX[c.k].name; }
// 桌上那張的底色跟著「現在的顏色」走（梅雨、灰塵兔、夜魔換色時卡面也會變）
const topCard = (g) => (g.top.k === "rain" && g.pickColor ? g.top : { ...g.top, c: g.color });
// 右邊的牌堆：上面對手、下面自己，寫剩幾張；抽完會自動洗一副新的
function pilesHTML(mine, theirs, theirName) {
  const one = (n, who, cls) => `<div class="cg-deck ${cls}"><i></i><i></i><i></i><b>${n}</b><small>${who}</small></div>`;
  return `<div class="cg-decks">${one(theirs, theirName, "them")}${one(mine, "你", "me")}</div>`;
}
function cardHTML(c, i, opts = {}) {
  const bg = c.c ? COLORS[c.c].bg : "linear-gradient(135deg,#f6c9cf,#f8d1a4,#c5e1b8,#bcd8ee)";
  const inner = c.k === "n"
    ? `<b class="cg-n">${c.n}</b><span class="cg-em">${COLORS[c.c].em}</span>`
    : `<span class="cg-em big">${FX[c.k].em}</span><small>${FX[c.k].name}</small><i class="cg-sh">${fxOf(c.k).sh}</i>`;
  return `<button class="cg-card ${opts.cls || ""}" ${i != null ? `data-i="${i}"` : ""} style="background:${bg}" ${opts.dis ? "disabled" : ""}>${inner}</button>`;
}
function tabs() { return `<span class="cg-tabs"><button data-mode="solo" class="${mode === "solo" ? "on" : ""}">單人冒險</button><button data-mode="duo" class="${mode === "duo" ? "on" : ""}">雙人對決${duoBadge()}</button><button data-mode="coop" class="${mode === "coop" ? "on" : ""}">合作挑戰${coopBadge()}</button></span>`; }
function tipLine(hand) {
  const f = sel.map((i) => hand[i]).find((c) => c && c.k !== "n");
  return f ? `<div class="cg-tip">${FX[f.k].em} <b>${FX[f.k].name}</b>：${fxOf(f.k).tip}</div>` : "";
}
function render() {
  if (!el || !el.isConnected) return;
  if (mode === "duo") return renderDuo();
  if (mode === "coop") return renderCoop();
  const r = S.run;
  let body = "";
  if (!r) body = `<div class="cg-center"><div class="cg-big">🃏</div><p>小屋接龍・單人冒險</p><p class="muted small">打敗 10 位島民，沿路收集新卡牌。第 5、10 關是 Boss。</p><button class="btn" data-a="new">開始冒險</button></div>`;
  else if (r.phase === "map") body = mapHTML();
  else if (r.phase === "play") body = playHTML();
  else if (r.phase === "reward") body = `${playHTML(true)}<div class="cg-over"><p><b>🎉 過關！</b>${r.g.over.why}</p><p class="small">選一張新牌加入牌組：</p><div class="cg-offer">${r.offer.map((k, i) => `<div>${cardHTML(mk(k), null, { cls: "pick" }).replace("<button", `<button data-pick="${i}"`)}<small>${FX[k].tip}</small></div>`).join("")}</div></div>`;
  else if (r.phase === "lose") body = `${playHTML(true)}<div class="cg-over"><p><b>😵 輸了</b>　${r.g.over.why}</p>${r.picks.length ? `<p class="small muted">這輪選到的 ${r.picks.length} 張牌已經收進收藏冊。</p>` : ""}<button class="btn" data-a="new">再挑戰一次</button></div>`;
  else if (r.phase === "done") body = `<div class="cg-center"><div class="cg-big">🏆</div><p><b>失眠夜魔被你趕走了！</b></p><p class="muted small">十關全破，今晚小屋可以好好睡覺。</p><button class="btn" data-a="new">再玩一輪</button></div>`;
  el.innerHTML = `<div class="cg-head"><b>🃏 小屋卡牌</b>${tabs()}</div>${body}<div class="cg-foot muted small">戰績 ${S.stats.w} 勝 ${S.stats.l} 敗・收藏 ${new Set(S.coll).size}/${POOL.length} 種・只存在這支手機</div>`;
}
function mapHTML() {
  const r = S.run;
  return `<div class="cg-map">${LEVELS.map((L, i) => `<div class="cg-stop ${i < r.lv ? "done" : i === r.lv ? "now" : ""} ${L.boss ? "boss" : ""}"><span>${i < r.lv ? "✅" : L.em}</span><small>${i + 1}. ${L.name}</small></div>`).join("")}</div>
    <p class="small cg-intro">${LEVELS[r.lv].intro}</p>
    <p class="muted small">你的牌組：基本 20 張${r.picks.length ? " ＋ " + r.picks.map((k) => FX[k].em + FX[k].name).join("、") : ""}</p>
    <button class="btn" data-a="go">挑戰第 ${r.lv + 1} 關</button>`;
}
function playHTML(frozen) {
  const g = S.run.g, L = LEVELS[S.run.lv], myTurn = g.turn === "me" && !g.over && !g.pickColor && !frozen;
  const hand = g.me.map((c, i) => cardHTML(c, i, { cls: (sel.includes(i) ? "sel " : "") + (myTurn && legal(g, c) ? "ok" : ""), dis: !myTurn })).join("");
  const backs = Array.from({ length: g.ai.length }, () => `<i class="cg-back"></i>`).join("");
  const can = myTurn && sel.length && canGroup(sel.map((i) => g.me[i])) && sel.some((i) => legal(g, g.me[i]));
  return `<div class="cg-opp"><span class="cg-av">${L.em}</span><span><b>${L.name}</b> <small class="muted">第 ${S.run.lv + 1}/${LEVELS.length} 關${L.boss ? "・Boss" : ""}</small>${g.shield?.ai ? " ☂️" : ""}<br><span class="cg-backs">${backs}</span> <small class="${g.ai.length >= 6 ? "warn" : "muted"}">${g.ai.length}/${MAXH}</small></span></div>
    <div class="cg-table"><div class="cg-pile">${cardHTML(topCard(g), null, { cls: "top" })}<small>現在：<b style="color:#8a5a44">${COLORS[g.color].em}${COLORS[g.color].name}色</b>${g.free ? "（下一張隨便出）" : ""}</small></div><div class="cg-log">${g.log}</div>${pilesHTML(g.meDraw.length, g.aiDraw.length, L.name)}</div>
    ${g.pickColor ? `<div class="cg-colors">選顏色：${Object.entries(COLORS).map(([k, v]) => `<button data-color="${k}" style="background:${v.bg}">${v.em}${v.name}</button>`).join("")}</div>` : ""}
    <div class="cg-turn small">${g.over ? "" : g.pickColor ? "" : myTurn ? "輪到你：點牌選取，同數字可以一起出" : `${L.name}思考中…`}　<span class="${g.me.length >= 6 ? "warn" : "muted"}">手牌 ${g.me.length}/${MAXH}${g.shield?.me ? " ☂️" : ""}</span></div>
    ${tipLine(g.me)}<div class="cg-hand">${hand}</div>
    <div class="cg-acts"><button class="btn" data-a="play" ${can ? "" : "disabled"}>出牌${sel.length > 1 ? ` ×${sel.length}` : ""}</button><button class="btn ghost" data-a="draw" ${myTurn ? "" : "disabled"}>抽一張</button><button class="btn ghost" data-a="help">規則</button></div>`;
}
const HELP = `出牌要跟桌上那張「同顏色」或「同數字」。同數字可以一次出好幾張，3 張以上是連鎖爆擊，對方抽 1 張。
🐱 貓咪搗蛋：對方抽 2　🌙 夜班：對方跳過　🧹 大掃除：手牌全換　🎁 交換禮物：互換一張
🌈 彩虹：隨時能出、自己選色　🍰 點心時間：再出一張不用對色
☂️ 雨傘：擋掉下一次被罰抽牌　🎆 煙火：對方抽 1、你丟 1
先出完的人贏；手牌超過 7 張就輸。`;

function onClick(e) {
  const t = e.target.closest("button"); if (!t || !el.contains(t)) return;
  if (t.dataset.mode) { mode = t.dataset.mode; try { localStorage.setItem("ci_cards_mode", mode); } catch {} sel = []; return render(); }
  if (mode === "duo") return duoClick(t);
  if (mode === "coop") return coopClick(t);
  const r = S.run, g = r?.g;
  if (t.dataset.a === "new") { newRun(); return render(); }
  if (t.dataset.a === "go") { sel = []; return startLevel(); }
  if (t.dataset.a === "help") return alertBox(HELP);
  if (t.dataset.pick != null) {
    const k = r.offer[Number(t.dataset.pick)];
    r.picks.push(k); S.coll.push(k); S.coll = [...new Set(S.coll)];
    r.lv++; r.phase = "map"; r.g = null; r.offer = null; save(); return render();
  }
  if (t.dataset.color && g?.pickColor) {
    g.color = t.dataset.color; g.pickColor = false; g.log += `，換成${COLORS[g.color].name}色`; g.turn = "ai";
    save(); render(); return setTimeout(aiMove, 900);
  }
  if (!g || g.over || g.turn !== "me") return;
  if (t.dataset.i != null) {
    const i = Number(t.dataset.i);
    sel = sel.includes(i) ? sel.filter((x) => x !== i) : [...sel, i];
    if (!canGroup(sel.map((x) => g.me[x]))) sel = [i];
    return render();
  }
  if (t.dataset.a === "play") {
    // 合法的那張先出，其它同數字跟在後面；最後一張決定顏色
    const cards = sel.map((i) => g.me[i]);
    const first = cards.find((c) => legal(g, c));
    const order = [first, ...cards.filter((c) => c !== first)];
    sel = [];
    play(g, "me", order); save(); render();
    if (!g.over && g.turn === "ai") setTimeout(aiMove, 1000);
    return;
  }
  if (t.dataset.a === "draw") {
    sel = []; draw(g, "me");
    if (!g.over) {
      const nc = g.me[g.me.length - 1];
      if (legal(g, nc)) g.log = `你抽到 ${label(nc)}，可以直接出`;
      else { g.log = `你抽到 ${label(nc)}，換對方`; g.turn = "ai"; setTimeout(aiMove, 1000); }
    }
    save(); return render();
  }
}
function deckBox(deck, title, extraNote = "") {
  const nums = deck.filter((c) => c.k === "n"), fx = deck.filter((c) => c.k !== "n");
  const mini = (c) => `<span class="cg-mini" style="background:${c.c ? COLORS[c.c].bg : "linear-gradient(135deg,#f6c9cf,#f8d1a4,#c5e1b8,#bcd8ee)"}">${c.k === "n" ? c.n : FX[c.k].em}</span>`;
  const rows = Object.entries(COLORS).map(([k, v]) => { const l = nums.filter((c) => c.c === k).sort((a, b) => a.n - b.n); return l.length ? `<div class="cg-row">${v.em}${v.name}　${l.map(mini).join("")}</div>` : ""; }).join("");
  const fxl = fx.map((c) => `<div class="cg-row">${mini(c)} <b>${FX[c.k].name}</b>${c.c ? `（${COLORS[c.c].name}）` : ""}：${fxOf(c.k).tip}</div>`).join("");
  return `<hr><b>🗂️ ${title}（共 ${deck.length} 張）</b><div class="small">數字牌</div>${rows}<div class="small" style="margin-top:4px">功能牌</div>${fxl}${extraNote}`;
}
function myDeckHTML() {
  if (mode === "coop") { const g = C?.g; return g && !g.over ? deckBox(g.deckList?.[me()] || [], "這局你的牌組") : ""; }
  if (mode === "duo") { const g = dLoad().g; return g ? deckBox(g.deckList?.[me()] || [...BASE(), ...g.extra[me()].map((k) => ({ k }))], "這局你的牌組") : ""; }
  const r = S.run; if (!r) return "";
  const deck = r.deckList || [...BASE(), ...r.picks.map((k) => ({ k }))];
  const coll = [...new Set(S.coll)];
  return deckBox(deck, "這輪你的牌組", `<div class="small muted" style="margin-top:6px">📖 收藏冊：${coll.length ? coll.map((k) => FX[k].em + FX[k].name).join("、") : "還沒有，過關就能收集"}（${coll.length}/${POOL.length}）</div>`);
}
function alertBox(text) {
  const d = document.createElement("div");
  d.className = "cg-help"; d.innerHTML = `<div>${text.replace(/\n/g, "<br>")}${myDeckHTML()}<br><button class="btn">知道了</button></div>`;
  d.onclick = () => d.remove(); document.body.appendChild(d);
}

// ---------- 雙人對決 ----------
// 範例：存在示範版的共用儲存；正式版會改成 Supabase 的一列（每出一張就覆蓋）。
// 正式版存在 Supabase 的 cards_duo（每對情侶一列，每出一張就覆蓋）；示範版存在示範資料裡。
const STALE = 7 * 864e5;
let D = null, dBusy = false;
const EMPTY = () => ({ g: null, wins: {}, last: null });
async function dFetch() {
  try { D = (await CX.api.cardsDuoGet()) || EMPTY(); } catch (e) { console.warn(e); D = D || EMPTY(); }
  if (D.g && Date.now() - D.g.upd > STALE) { const d = dLoad(); d.last = { why: "超過 7 天沒人出牌，這局自動結束了", at: Date.now() }; d.g = null; await dSave(d); }
}
function dLoad() { const d = structuredClone(D || EMPTY()); d.base = D?.g ? D.g.n : -1; return d; }
// 存檔：base 是這一步之前的步數，對方剛好也動過就會被擋下，重新整理畫面
async function dSave(d) {
  if (dBusy) return; dBusy = true;
  const wasTurn = D?.g?.turn, fresh = d.base === -1 && d.g;
  try {
    await CX.api.cardsDuoPut({ g: d.g, last: d.last, winner: d.winner || null, base: d.base });
    D = { g: d.g, wins: d.wins, last: d.last };
    const notify = (t) => CX.api.notify?.(t)?.catch?.(() => {});
    if (fresh) notify("cards_new");
    else if (!d.g && d.winner) notify("cards_end");
    else if (d.g && d.g.turn !== me() && !d.g.pickColor) notify("cards_turn");
  } catch (e) {
    console.warn(e); CX.toast?.("對方剛剛動過牌局，已經幫你更新畫面");
    await dFetch();
  } finally { dBusy = false; render(); }
}
const me = () => CX?.meId?.() || "a", them = () => CX?.themId?.() || "b";
const other = (u) => (u === me() ? them() : me());
const fmt = (t, U) => (t || "").replace(/\{U\}|\{L\}/g, nm(U)).replace(/\{O\}/g, nm(other(U)));
const nm = (u) => (u === me() ? "你" : CX?.themName?.() || "對方");
function duoBadge() { if (!D) return ""; const d = D; return d.g && d.g.turn === me() && !d.g.over ? '<i class="cg-dot"></i>' : ""; }
function dDeck(u, g) { g.deckList = g.deckList || {}; if (!g.deckList[u]) g.deckList[u] = [...BASE(), ...g.extra[u].map(mk)]; return shuffle(clone(g.deckList[u])); }
function dDraw(d, u, check = true) {
  const g = d.g;
  if (!g.draw[u].length) g.draw[u] = dDeck(u, g);
  g.hands[u].push(g.draw[u].pop());
  if (check && g.hands[u].length > MAXH) dEnd(d, other(u), "{L}的手牌超過 7 張，塞爆了！", u);
}
function dNew() {
  const d = dLoad(), a = me(), b = them();
  const ex = () => shuffle([...POOL]).slice(0, 2);
  d.g = { hands: { [a]: [], [b]: [] }, draw: {}, extra: { [a]: ex(), [b]: ex() }, top: null, color: null, turn: a, log: "{U}開了一局，先出牌", logU: a, free: false, pickColor: null, over: null, by: a, upd: Date.now(), n: 0 };
  d.g.draw[a] = dDeck(a, d.g); d.g.draw[b] = dDeck(b, d.g);
  for (let i = 0; i < 5; i++) { dDraw(d, a, false); dDraw(d, b, false); }
  let t; do { t = d.g.draw[b].pop(); } while (t.k !== "n");
  d.g.top = t; d.g.color = t.c; d.last = null; d.base = -1;
  return dSave(d);
}
function dPlay(d, u, cards) {
  const g = d.g, o = other(u);
  for (const c of cards) g.hands[u].splice(g.hands[u].findIndex((x) => x === c), 1);
  const last = cards[cards.length - 1];
  g.top = last; g.free = false; if (last.c) g.color = last.c;
  let msg = `{U}出了 ${cards.map(label).join("、")}`, again = false;
  const D1 = (x) => dDraw(d, x);
  if (cards.length >= 3) msg += "，連鎖爆擊！{O}抽 1 張" + pen(g, o, 1, D1);
  if (last.k === "cat") msg += "，{O}抽 2 張" + pen(g, o, 2, D1);
  if (last.k === "umbrella") { (g.shield ??= {})[u] = true; msg += "，撐起雨傘"; }
  if (last.k === "firework") { msg += "，{O}抽 1 張" + pen(g, o, 1, D1); if (d.g && g.hands[u].length) { g.hands[u].splice(Math.floor(Math.random() * g.hands[u].length), 1); msg += "，自己丟掉 1 張"; } }
  if (last.k === "night") { msg += "，{O}跳過一回合"; again = true; }
  if (last.k === "snack") { msg += "，再出一張不用對顏色"; g.free = true; again = true; }
  if (last.k === "sweep") { const n = g.hands[u].length; g.hands[u] = []; for (let i = 0; i < n; i++) dDraw(d, u, false); msg += "，手牌全部換新"; }
  if (last.k === "gift" && g.hands[u].length && g.hands[o].length) {
    const a = Math.floor(Math.random() * g.hands[u].length), b = Math.floor(Math.random() * g.hands[o].length);
    [g.hands[u][a], g.hands[o][b]] = [g.hands[o][b], g.hands[u][a]]; msg += "，跟{O}換了一張牌";
  }
  g.log = msg; g.logU = u; g.n++; g.upd = Date.now();
  if (g.over) return;
  if (!g.hands[u].length) return dEnd(d, u, "{U}先出完了！", u);
  if (last.k === "rain") { g.pickColor = u; return; }
  g.turn = again ? u : o;
}
function dEnd(d, winner, why, actor) {
  d.wins[winner] = (d.wins[winner] || 0) + 1; d.winner = winner;
  d.last = { winner, why, actor, at: Date.now(), n: d.g.n };
  d.g.over = true; d.g = null; // 結束就刪掉牌局細節，只留勝負
}
function renderDuo() {
  if (!D) { el.innerHTML = `<div class="cg-head"><b>🃏 小屋卡牌</b>${tabs()}</div><p class="muted small" style="text-align:center">載入牌局中…</p>`; dFetch().then(render); return; }
  if (!them() || them() === me()) { el.innerHTML = `<div class="cg-head"><b>🃏 小屋卡牌</b>${tabs()}</div><p class="muted small" style="text-align:center">另一半加入小島後就能雙人對決。</p>`; return; }
  const d = dLoad(), g = d.g, u = me(), o = them();
  const score = `<div class="cg-score"><span>你 <b>${d.wins[u] || 0}</b> 勝</span><span class="muted">vs</span><span>${nm(o)} <b>${d.wins[o] || 0}</b> 勝</span></div>`;
  let body;
  if (!g) {
    const last = d.last ? `<p class="small">${d.last.winner ? (d.last.winner === u ? "🏆 上一局你贏了！" : `上一局${nm(o)}贏了`) : "⏳"}　${fmt(d.last.why, d.last.actor)}</p>` : "";
    body = `${score}<div class="cg-center">${last}<p class="muted small">輪流出牌，不用同時在線。輪到誰，誰就會收到通知。<br>超過 7 天沒人出牌會自動結束。</p><button class="btn" data-a="dnew">${d.last ? "再來一局" : `找${nm(o)}來一局`}</button></div>`;
  } else {
    const myTurn = g.turn === u && !g.pickColor, hand = g.hands[u];
    const backs = Array.from({ length: g.hands[o].length }, () => `<i class="cg-back"></i>`).join("");
    const can = myTurn && sel.length && canGroup(sel.map((i) => hand[i])) && sel.some((i) => legal(g, hand[i]));
    const ago = Math.max(1, Math.round((Date.now() - g.upd) / 60000));
    body = `${score}<div class="cg-opp"><span class="cg-av">💞</span><span><b>${nm(o)}</b><br><span class="cg-backs">${backs}</span> <small class="${g.hands[o].length >= 6 ? "warn" : "muted"}">${g.hands[o].length}/${MAXH}</small></span></div>
    <div class="cg-table"><div class="cg-pile">${cardHTML(topCard(g), null, { cls: "top" })}<small>現在：<b style="color:#8a5a44">${COLORS[g.color].em}${COLORS[g.color].name}色</b>${g.free ? "（下一張隨便出）" : ""}</small></div><div class="cg-log">${fmt(g.log, g.logU)}<br><small class="muted">${ago < 60 ? ago + " 分鐘前" : Math.round(ago / 60) + " 小時前"}</small></div>${pilesHTML(g.draw[u]?.length ?? 0, g.draw[o]?.length ?? 0, nm(o))}</div>
    ${g.pickColor === u ? `<div class="cg-colors">選顏色：${Object.entries(COLORS).map(([k, v]) => `<button data-color="${k}" style="background:${v.bg}">${v.em}${v.name}</button>`).join("")}</div>` : ""}
    <div class="cg-turn small">${g.pickColor ? (g.pickColor === u ? "" : `等${nm(o)}選顏色…`) : myTurn ? "輪到你：點牌選取，同數字可以一起出" : `等${nm(o)}出牌…（已經通知了）`}　<span class="${hand.length >= 6 ? "warn" : "muted"}">手牌 ${hand.length}/${MAXH}</span></div>
    ${tipLine(hand)}<div class="cg-hand">${hand.map((c, i) => cardHTML(c, i, { cls: (sel.includes(i) ? "sel " : "") + (myTurn && legal(g, c) ? "ok" : ""), dis: !myTurn })).join("")}</div>
    <div class="cg-acts"><button class="btn" data-a="dplay" ${can ? "" : "disabled"}>出牌${sel.length > 1 ? ` ×${sel.length}` : ""}</button><button class="btn ghost" data-a="ddraw" ${myTurn ? "" : "disabled"}>抽一張</button><button class="btn ghost" data-a="help">規則</button></div>
    <p class="muted small" style="text-align:center;margin:6px 0 0">這局你的特殊牌：${g.extra[u].map((k) => FX[k].em + FX[k].name).join("、")}</p>`;
  }
  el.innerHTML = `<div class="cg-head"><b>🃏 小屋卡牌</b>${tabs()}</div>${body}<div class="cg-foot muted small">雙人：只存目前這一局，結束後只留勝場數</div>`;
}
function duoClick(t) {
  if (t.dataset.a === "help") return alertBox(HELP);
  if (dBusy) return;
  if (t.dataset.a === "dnew") { sel = []; dNew(); return; }
  const d = dLoad(), g = d.g, u = me(); if (!g) return;
  if (t.dataset.color && g.pickColor === u) {
    g.color = t.dataset.color; g.pickColor = null; g.log += `，換成${COLORS[g.color].name}色`; g.turn = them(); g.upd = Date.now();
    dSave(d); return;
  }
  if (g.turn !== u || g.pickColor) return;
  const hand = g.hands[u];
  if (t.dataset.i != null) {
    const i = Number(t.dataset.i);
    sel = sel.includes(i) ? sel.filter((x) => x !== i) : [...sel, i];
    if (!canGroup(sel.map((x) => hand[x]))) sel = [i];
    return render();
  }
  if (t.dataset.a === "dplay") {
    const cards = sel.map((i) => hand[i]), first = cards.find((c) => legal(g, c));
    sel = []; dPlay(d, u, [first, ...cards.filter((c) => c !== first)]); dSave(d); return;
  }
  if (t.dataset.a === "ddraw") {
    sel = []; dDraw(d, u);
    if (d.g) { const nc = hand[hand.length - 1]; if (legal(g, nc)) { g.log = `{U}抽到一張牌，可以直接出`; g.logU = u; } else { g.log = "{U}抽了一張牌"; g.logU = u; g.turn = them(); } g.upd = Date.now(); }
    dSave(d); return;
  }
}

// ---------- 合作挑戰（每週一隻怪物） ----------
const MONSTERS = [
  { name: "週末大掃除怪", em: "🧺", hp: 50, rounds: 10, act: "laundry", tip: "每輪結束丟髒衣服：兩人各抽 1 張" },
  { name: "碗盤山", em: "🍽️", hp: 30, rounds: 10, act: "heal", tip: "每輪結束長出新碗盤：回復 1 點血" },
  { name: "灰塵兔群", em: "🐇", hp: 38, rounds: 10, act: "color", tip: "每輪結束到處亂跑：桌上換成別的顏色" },
  { name: "賴床鬧鐘怪", em: "⏰", hp: 30, rounds: 10, act: "alarm", tip: "每輪結束響一次：下一位手上最大的數字牌被震掉" },
];
const CMAX = 8, WEEK = 7 * 864e5;
const weekNo = (t = Date.now()) => Math.floor((t + 8 * 36e5 + 3 * 864e5) / WEEK); // 每週一 00:00（台灣時間）換怪物
const monOf = (w) => MONSTERS[w % MONSTERS.length];
let C = null, cBusy = false;
const CEMPTY = () => ({ g: null, results: [] });
async function cFetch() { try { C = (await CX.api.cardsCoopGet()) || CEMPTY(); } catch (e) { console.warn(e); C = C || CEMPTY(); } }
function cLoad() { const c = structuredClone(C || CEMPTY()); c.base = C?.g ? C.g.n : -1; return c; }
async function cSave(c) {
  if (cBusy) return; cBusy = true;
  try {
    await CX.api.cardsCoopPut({ g: c.g, results: c.results, base: c.base });
    C = { g: c.g, results: c.results };
    if (c.g && c.g.turn !== me() && !c.g.over) CX.api.notify?.("coop_turn")?.catch?.(() => {});
  } catch (e) { console.warn(e); CX.toast?.("對方剛剛動過，已經幫你更新畫面"); await cFetch(); }
  finally { cBusy = false; render(); }
}
function cDeck(u, g) { g.deckList ??= {}; if (!g.deckList[u]) g.deckList[u] = [...BASE(), ...g.extra[u].map(mk)]; return shuffle(clone(g.deckList[u])); }
function cDraw(g, u) {
  if (!g.draw[u].length) g.draw[u] = cDeck(u, g);
  g.hands[u].push(g.draw[u].pop());
  if (g.hands[u].length > CMAX && !g.over) g.over = { win: false, why: `{L}的手牌超過 ${CMAX} 張，被家事淹沒了…`, who: u };
}
function cNew() {
  const c = cLoad(), a = me(), b = them(), w = weekNo(), M = monOf(w);
  const ex = () => shuffle([...POOL]).slice(0, 2);
  const g = { week: w, hp: M.hp, max: M.hp, round: 1, half: 0, hands: { [a]: [], [b]: [] }, draw: {}, extra: { [a]: ex(), [b]: ex() }, top: null, color: null, turn: a, log: `{U}開始了本週挑戰：${M.em}${M.name}`, logU: a, free: false, pickColor: null, shield: {}, sleep: false, n: 0, upd: Date.now(), over: null, dmg: { [a]: 0, [b]: 0 } };
  g.draw[a] = cDeck(a, g); g.draw[b] = cDeck(b, g);
  for (let i = 0; i < 5; i++) { cDraw(g, a); cDraw(g, b); }
  let t; do { t = g.draw[b].pop(); } while (t.k !== "n");
  g.top = t; g.color = t.c;
  c.g = g; c.base = -1; return cSave(c);
}
function cPlay(c, u, cards) {
  const g = c.g, o = other(u);
  for (const x of cards) g.hands[u].splice(g.hands[u].indexOf(x), 1);
  const last = cards[cards.length - 1];
  g.top = last; g.free = false; if (last.c) g.color = last.c;
  let dmg = cards.filter((x) => x.k === "n").reduce((a, x) => a + x.n, 0), msg = `{U}出了 ${cards.map(label).join("、")}`, again = false;
  if (cards.length >= 3) { dmg += 3; msg += "，連鎖爆擊"; }
  if (last.k === "cat") dmg += 4;
  if (last.k === "rain") dmg += 2;
  if (last.k === "firework") dmg += 6;
  if (last.k === "night") { g.sleep = true; msg += "，怪物睡著了，這輪不會作亂"; }
  if (last.k === "umbrella") { g.shield[u] = true; msg += "，撐起雨傘"; }
  if (last.k === "snack") { g.free = true; again = true; msg += "，再出一張不用對顏色"; }
  if (last.k === "sweep") { const n = g.hands[u].length; g.hands[u] = []; for (let i = 0; i < n; i++) cDraw(g, u); msg += "，手牌全部換新"; }
  if (last.k === "gift" && g.hands[u].length) { const [x] = g.hands[u].splice(Math.floor(Math.random() * g.hands[u].length), 1); g.hands[o].push(x); msg += `，送了一張${label(x)}給{O}`; if (g.hands[o].length > CMAX) g.over = { win: false, why: "{O}的手牌超過上限，被家事淹沒了…", who: u }; }
  if (dmg) { g.hp = Math.max(0, g.hp - dmg); g.dmg[u] = (g.dmg[u] || 0) + dmg; msg += `，造成 ${dmg} 點傷害`; }
  g.log = msg; g.logU = u; g.n++; g.upd = Date.now();
  if (g.hp <= 0) return cFinish(c, true, "怪物被打倒了！");
  if (g.over) return cFinish(c, false, g.over.why, g.over.who);
  if (!g.hands[u].length) { cDraw(g, u); cDraw(g, u); g.log += "，手牌出完了再補 2 張"; }
  if (last.k === "rain") { g.pickColor = u; return; }
  if (again) return;
  cNext(c, u);
}
// 換人；兩個人都出過一次就算一輪，怪物作亂
function cNext(c, u) {
  const g = c.g, M = monOf(g.week);
  g.turn = other(u); g.half++;
  if (g.half < 2) return;
  g.half = 0;
  if (g.sleep) { g.sleep = false; g.log += `｜😴 ${M.name}睡著了`; }
  else {
    const both = [me(), them()];
    if (M.act === "laundry") { const s = both.map((x) => pen(g, x, 1, (y) => cDraw(g, y))); g.log += `｜${M.em} 丟來髒衣服，兩人各抽 1 張${s.join("")}`; }
    if (M.act === "heal") { g.hp = Math.min(g.max, g.hp + 1); g.log += `｜${M.em} 長出新碗盤，回復 1 點血`; }
    if (M.act === "color") { g.color = "pgbo".replace(g.color, "")[Math.floor(Math.random() * 3)]; g.log += `｜${M.em} 亂跑，桌上變成${COLORS[g.color].name}色`; }
    if (M.act === "alarm") {
      const x = g.turn, h = g.hands[x], nums = h.filter((k) => k.k === "n");
      if (g.shield[x]) { g.shield[x] = false; g.log += `｜${M.em} 鈴響了，被雨傘擋掉`; }
      else if (nums.length) { const big = nums.sort((a, b) => b.n - a.n)[0]; h.splice(h.indexOf(big), 1); g.log += `｜${M.em} 鈴響了，${x === me() ? "你" : nm(x)}的${label(big)}被震掉`; }
    }
    if (g.over) return cFinish(c, false, g.over.why, g.over.who);
  }
  g.round++;
  if (g.round > M.rounds) cFinish(c, false, "回合用完了，怪物還在…");
}
function cFinish(c, win, why, who) {
  const g = c.g;
  g.over = { win, why, who: who || g.logU };
  // 只記「這週的怪物打倒了沒」，換週就不留
  const had = (c.results || []).some((r) => r.week === g.week && r.win);
  c.results = win || had ? [{ week: g.week, win: true }] : [];
}
function coopBadge() { return C?.g && !C.g.over && C.g.turn === me() ? '<i class="cg-dot"></i>' : ""; }
function renderCoop() {
  const head = `<div class="cg-head"><b>🃏 小屋卡牌</b>${tabs()}</div>`;
  if (!C) { el.innerHTML = head + `<p class="muted small" style="text-align:center">載入中…</p>`; cFetch().then(render); return; }
  if (!them() || them() === me()) { el.innerHTML = head + `<p class="muted small" style="text-align:center">另一半加入小島後就能一起挑戰。</p>`; return; }
  const c = C, g = c.g, u = me(), o = them(), w = weekNo(), M = monOf(w);
  const thisWeek = (c.results || []).find((r) => r.week === w && r.win);
  let body;
  if (!g || (g.over && g.week !== w)) {
    body = `<div class="cg-center"><div class="cg-big">${M.em}</div><p><b>本週怪物：${M.name}</b></p><p class="small">${M.tip}</p>
      <p class="muted small">血量 ${M.hp}・${M.rounds} 輪內打倒牠。兩人輪流出牌，數字就是傷害，<br>🐱+4　🌈+2　🎆+6　3 張連鎖再+3，🌙 讓牠睡一輪。</p>
      ${thisWeek ? `<p>🏆 這週已經打倒了！小屋多了一座獎盃</p>` : ""}
      <button class="btn" data-a="cnew">${thisWeek ? "再挑戰一次" : `跟${nm(o)}一起挑戰`}</button></div>`;
  } else if (g.over) {
    const dm = g.dmg || {};
    body = `<div class="cg-center"><div class="cg-big">${g.over.win ? "🏆" : "😵"}</div><p><b>${g.over.win ? `打倒${M.name}了！` : "挑戰失敗"}</b></p><p class="small">${fmt(g.over.why, g.over.who)}</p>
      <p class="small">傷害：你 ${dm[u] || 0}・${nm(o)} ${dm[o] || 0}</p>${g.over.win ? `<p class="small">小屋多了一座 ${M.em} 獎盃擺飾</p>` : ""}
      <button class="btn" data-a="cnew">${g.over.win ? "再打一次" : "再挑戰一次"}</button></div>`;
  } else {
    const myTurn = g.turn === u && !g.pickColor, hand = g.hands[u];
    const can = myTurn && sel.length && canGroup(sel.map((i) => hand[i])) && sel.some((i) => legal(g, hand[i]));
    const pct = Math.round((g.hp / g.max) * 100);
    body = `<div class="cg-boss"><span class="cg-av">${M.em}</span><div style="flex:1"><b>${M.name}</b> <small class="muted">第 ${Math.min(g.round, M.rounds)}/${M.rounds} 輪</small>${g.sleep ? " 😴" : ""}
      <div class="cg-hp"><i style="width:${pct}%"></i><span>${g.hp}/${g.max}</span></div><small class="muted">${M.tip}</small></div></div>
    <div class="small" style="margin:4px 0">💞 ${nm(o)}：手牌 ${g.hands[o].length}/${CMAX}${g.shield[o] ? " ☂️" : ""}</div>
    <div class="cg-table"><div class="cg-pile">${cardHTML(topCard(g), null, { cls: "top" })}<small>現在：<b style="color:#8a5a44">${COLORS[g.color].em}${COLORS[g.color].name}色</b>${g.free ? "（下一張隨便出）" : ""}</small></div><div class="cg-log">${fmt(g.log, g.logU)}</div>${pilesHTML(g.draw[u]?.length ?? 0, g.draw[o]?.length ?? 0, nm(o))}</div>
    ${g.pickColor === u ? `<div class="cg-colors">選顏色：${Object.entries(COLORS).map(([k, v]) => `<button data-color="${k}" style="background:${v.bg}">${v.em}${v.name}</button>`).join("")}</div>` : ""}
    <div class="cg-turn small">${g.pickColor ? (g.pickColor === u ? "" : `等${nm(o)}選顏色…`) : myTurn ? "輪到你：數字越大傷害越高" : `等${nm(o)}出牌…（已經通知了）`}　<span class="${hand.length >= 7 ? "warn" : "muted"}">手牌 ${hand.length}/${CMAX}${g.shield[u] ? " ☂️" : ""}</span></div>
    ${tipLine(hand)}<div class="cg-hand">${hand.map((x, i) => cardHTML(x, i, { cls: (sel.includes(i) ? "sel " : "") + (myTurn && legal(g, x) ? "ok" : ""), dis: !myTurn })).join("")}</div>
    <div class="cg-acts"><button class="btn" data-a="cplay" ${can ? "" : "disabled"}>出牌${sel.length > 1 ? ` ×${sel.length}` : ""}</button><button class="btn ghost" data-a="cdraw" ${myTurn ? "" : "disabled"}>抽一張</button><button class="btn ghost" data-a="help">規則</button></div>`;
  }
  el.innerHTML = head + body + `<div class="cg-foot muted small">本週${M.em}${M.name}：${thisWeek ? "✅ 已經打倒" : "還沒打倒"}・下週一換新怪物</div>`;
}
function coopClick(t) {
  if (t.dataset.a === "help") return alertBox(COOP_HELP);
  if (cBusy) return;
  if (t.dataset.a === "cnew") { sel = []; cNew(); return; }
  const c = cLoad(), g = c.g, u = me(); if (!g || g.over) return;
  if (t.dataset.color && g.pickColor === u) { g.color = t.dataset.color; g.pickColor = null; g.log += `，換成${COLORS[g.color].name}色`; g.upd = Date.now(); cNext(c, u); cSave(c); return; }
  if (g.turn !== u || g.pickColor) return;
  const hand = g.hands[u];
  if (t.dataset.i != null) {
    const i = Number(t.dataset.i);
    sel = sel.includes(i) ? sel.filter((x) => x !== i) : [...sel, i];
    if (!canGroup(sel.map((x) => hand[x]))) sel = [i];
    return render();
  }
  if (t.dataset.a === "cplay") {
    const cards = sel.map((i) => hand[i]), first = cards.find((x) => legal(g, x));
    sel = []; cPlay(c, u, [first, ...cards.filter((x) => x !== first)]); cSave(c); return;
  }
  if (t.dataset.a === "cdraw") {
    sel = []; cDraw(g, u); g.upd = Date.now(); g.n++; g.logU = u;
    if (g.over) { cFinish(c, false, g.over.why, g.over.who); return cSave(c); }
    const nc = hand[hand.length - 1];
    if (legal(g, nc)) g.log = "{U}抽到一張牌，可以直接出";
    else { g.log = "{U}抽了一張牌"; cNext(c, u); }
    cSave(c);
  }
}
const COOP_HELP = `兩人一起打本週的怪物！輪流出牌，規則跟接龍一樣（同顏色或同數字）。
出的數字加起來就是傷害；3 張以上連鎖再 +3。
🐱 +4 傷害　🌈 +2 傷害、選顏色　🎆 +6 傷害
🌙 怪物睡一輪　☂️ 擋掉一次怪物的攻擊　🍰 再出一張
🎁 送一張牌給對方　🧹 手牌全部換新
兩人各出一次算一輪，每輪結束怪物會作亂。手牌超過 ${CMAX} 張或回合用完就失敗。`;

const CSS = `
.cg-wrap{margin-top:10px;padding:12px;position:relative}
.cg-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:4px}
.cg-boss{display:flex;gap:8px;align-items:center}.cg-boss .cg-av{font-size:40px}
.cg-hp{position:relative;height:16px;background:#eee2d8;border-radius:8px;overflow:hidden;margin:3px 0}.cg-hp i{position:absolute;inset:0 auto 0 0;background:linear-gradient(90deg,#e07a5f,#f2a65a);transition:width .4s}.cg-hp span{position:relative;font-size:11px;font-weight:bold;padding-left:6px;color:#5b4337}
.cg-tabs button{font-size:11px;padding:4px 7px;border-radius:999px;margin-left:4px;background:#f1e7df;color:#a08a7c;border:0;position:relative}
.cg-tabs .on{background:#c96f5d;color:#fff}.cg-dot{position:absolute;top:-3px;right:-3px;width:9px;height:9px;border-radius:50%;background:#e74c3c;border:1.5px solid #fff}
.cg-score{display:flex;justify-content:center;gap:14px;font-size:13px;margin:6px 0}.cg-score b{font-size:18px}
.cg-center{text-align:center;padding:10px 0}.cg-big{font-size:44px}
.cg-map{display:grid;grid-template-columns:repeat(5,1fr);gap:6px 2px;margin:8px 0}
.cg-stop{display:flex;flex-direction:column;align-items:center;font-size:24px;opacity:.45;border-radius:12px;padding:3px 0}.cg-stop small{font-size:10px;text-align:center;line-height:1.2}
.cg-stop.now{opacity:1;background:#fff1e6;outline:2px solid #e9b44c}.cg-stop.done{opacity:.8}.cg-stop.boss small{color:#c0392b;font-weight:bold}
.cg-path{width:28px;border-top:2px dashed #d8c3b5;margin:0 4px 14px}
.cg-intro{text-align:center}
.cg-opp{display:flex;gap:8px;align-items:center}.cg-av{font-size:30px}
.cg-back{display:inline-block;width:12px;height:17px;border-radius:3px;background:#c96f5d;border:1.5px solid #fff;margin-right:-4px;box-shadow:0 1px 2px #0002}
.cg-table{display:flex;gap:10px;align-items:center;margin:10px 0;background:#f4ece5;border-radius:14px;padding:8px}
.cg-pile{display:flex;flex-direction:column;align-items:center;gap:2px;font-size:11px}
.cg-log{flex:1;font-size:13px;line-height:1.4;min-width:0}
.cg-decks{display:flex;flex-direction:column;gap:6px;flex:none}
.cg-deck{position:relative;width:46px;height:44px;display:flex;flex-direction:column;align-items:center;justify-content:flex-end}
.cg-deck i{position:absolute;top:0;left:8px;width:30px;height:28px;border-radius:5px;border:1.5px solid #fff;box-shadow:0 1px 2px #0002;background:repeating-linear-gradient(45deg,#c96f5d 0 4px,#d98a78 4px 8px)}
.cg-deck.me i{background:repeating-linear-gradient(45deg,#7fa86f 0 4px,#96bb87 4px 8px)}
.cg-deck i:nth-child(2){top:2px;left:10px}.cg-deck i:nth-child(3){top:4px;left:12px}
.cg-deck b{position:absolute;top:5px;left:12px;width:30px;text-align:center;color:#fff;font-size:14px;text-shadow:0 1px 2px #0006}
.cg-deck small{font-size:9px;color:#8a7a6e;white-space:nowrap;max-width:56px;overflow:hidden;text-overflow:ellipsis}
.cg-card{width:54px;height:76px;border-radius:10px;border:2px solid #fff;box-shadow:0 2px 4px #0002;display:inline-flex;flex-direction:column;align-items:center;justify-content:center;flex:none;padding:0;position:relative;color:#5b4337;transition:transform .15s}
.cg-card small{font-size:10px;line-height:1.1}
.cg-sh{font-style:normal;font-size:9px;color:#8a5a44;background:#fff9;border-radius:6px;padding:0 3px;margin-top:2px}
.cg-tip{font-size:13px;background:#fff4e0;border-radius:10px;padding:5px 9px;margin-top:6px}
.cg-n{font-size:22px;line-height:1}.cg-em{font-size:18px}.cg-em.big{font-size:22px}
.cg-card.top{width:58px;height:82px}
.cg-card.ok{border-color:#e9b44c}
.cg-card.sel{transform:translateY(-12px);border-color:#c96f5d;box-shadow:0 6px 10px #0003}
.cg-card:disabled{opacity:.85}
.cg-hand{display:flex;gap:4px;overflow-x:auto;padding:14px 2px 6px;min-height:96px}
.cg-acts{display:flex;gap:6px}.cg-acts .btn{flex:1;padding:8px 4px}
.cg-turn{display:flex;justify-content:space-between}
.warn{color:#c0392b;font-weight:bold}
.cg-colors{display:flex;gap:4px;align-items:center;font-size:13px;margin:4px 0}.cg-colors button{border:0;border-radius:10px;padding:6px 8px}
.cg-over{position:absolute;inset:40px 8px 30px;background:#fffaf5f2;border-radius:16px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:10px;box-shadow:0 4px 16px #0002}
.cg-offer{display:flex;gap:10px;justify-content:center}.cg-offer>div{display:flex;flex-direction:column;align-items:center;width:84px;gap:4px}.cg-offer small{font-size:10px}
.cg-foot{margin-top:8px;text-align:center}
.cg-help{position:fixed;inset:0;background:#0005;z-index:99;display:flex;align-items:center;justify-content:center;padding:20px}
.cg-mini{display:inline-flex;width:20px;height:27px;border-radius:4px;align-items:center;justify-content:center;font-size:12px;font-weight:bold;margin:1px;border:1px solid #fff;vertical-align:middle}
.cg-row{font-size:13px;margin:2px 0}
.cg-help hr{border:0;border-top:1px dashed #d8c3b5;margin:10px 0}
.cg-help>div{max-height:85vh;overflow:auto;background:#fffaf5;border-radius:16px;padding:16px;font-size:14px;line-height:1.7;max-width:360px}
`;
export function mountCards(node, ctx) {
  CX = ctx || null;
  if (!document.getElementById("cg-css")) { const s = document.createElement("style"); s.id = "cg-css"; s.textContent = CSS; document.head.appendChild(s); }
  el = node; sel = [];
  el.onclick = onClick;
  render();
  if (CX?.api) Promise.all([dFetch(), cFetch()]).then(render);
  const g = S.run?.g;
  if (g && !g.over && g.turn === "ai" && S.run.phase === "play") setTimeout(aiMove, 800);
}
