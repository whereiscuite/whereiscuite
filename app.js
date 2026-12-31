import { createApi } from "./data.js";
import { BASE_CHARACTERS, charOf } from "./characters.js";
import { ACCESSORIES, ITEM, SLOT_TABS, THEME_TABS, WISH_CATEGORIES, MOOD_PRESETS, EXTRA_STATUSES,
  isUnlocked, pendingUnlocks, wishUnlocks, applyMood, resonance, normalizeOutfit, normalizeUnlocks, normalizeMood,
  PRESET_OUTFITS, PRESET, presetUnlocked, CHARACTERS } from "./assetsPack.js";
import { avatarSVG, avatarInner, itemThumb, sceneSVG } from "./art.js";
import { cnyInfo } from "./cny-date.js";
// 春節程式只在活動期間才載入
let CNYM = null;
const ensureCny = async () => { if (!CNYM && cnyInfo().on) CNYM = await import("./cny.js"); return CNYM; };
const cnyM = (fn, ...args) => (CNYM && CNYM[fn] ? CNYM[fn](...args) : "");
import { rideSVG } from "./ride.js";
import { houseSVG, ITEMS as HITEMS, SLOTS as HSLOTS, WALLS as HWALLS, FLOORS as HFLOORS, DEFAULT_LAYOUT, isGot } from "./house.js";
import { FACES } from "./dressup.js";
import { taipeiDateStr } from "./questions.js";
import { renderDiary, renderLife, diaryMemoryHTML, drawCalendar, DIARY_MOODS, setDiaryTab } from "./pages2.js";
import { trophyMemoryHTML } from "./cards.js";
import { DESTS, DEST, postcardHTML, CHALLENGES, pickChallenges, resolveTrip, isXmasSeason } from "./travel.js";
import { BAG, BAG_ITEM, COMPANIONS, COMPANION, companionArt, meetCompanion } from "./companions.js";
import { CITIES, WX, getWeather, cachedWeather, phaseOf, wxIcon } from "./weather.js";
import { pushSupported, pushPermission, currentSub, enablePush, disablePush, wrapNotify } from "./push.js";
import { AMBIENTS, musicOptions, soundCfg, soundOn, setSound, toggleSound, refreshSoundAuto, initSound, setWeatherSource, onSoundChange } from "./sound.js";
import { setDrive, driveOn, drivePing, driveUpload, driveGet, enqueueOriginal, flushOriginals } from "./drive.js";

const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const app = $("#app");

let api, state, tab = "island", memTab = "timeline";

// ---------- 小工具 ----------
function toast(msg, ms = 2800) {
  document.querySelectorAll(".toast").forEach((x) => x.remove());
  const t = document.createElement("div");
  t.className = "toast"; t.textContent = msg;
  document.body.append(t);
  setTimeout(() => t.classList.add("show"), 10);
  setTimeout(() => { t.classList.remove("show"); setTimeout(() => t.remove(), 300); }, ms);
}
function sheet(html, onMount) {
  const wrap = document.createElement("div");
  wrap.className = "sheet-wrap";
  wrap.innerHTML = `<div class="sheet-backdrop"></div><div class="sheet" role="dialog">${html}</div>`;
  document.body.append(wrap);
  requestAnimationFrame(() => wrap.classList.add("open"));
  const close = () => { wrap.classList.remove("open"); setTimeout(() => wrap.remove(), 250); };
  wrap.querySelector(".sheet-backdrop").onclick = close;
  onMount?.(wrap.querySelector(".sheet"), close);
  return close;
}
const taipeiHour = () => Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Taipei", hour: "2-digit", hourCycle: "h23" }).format(new Date()));
const tpDate = (iso) => taipeiDateStr(new Date(iso));
const daysTogether = (a) => a ? Math.round((Date.parse(taipeiDateStr()) - Date.parse(a)) / 864e5) + 1 : null;
async function compress(file, max, q = 0.82) {
  const img = await createImageBitmap(file);
  const k = Math.min(1, max / Math.max(img.width, img.height));
  const c = document.createElement("canvas");
  c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
  c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
  return new Promise((r) => c.toBlob(r, "image/jpeg", q));
}
async function act(fn, okMsg) {
  try { await fn(); if (okMsg) toast(okMsg); await refresh(); }
  catch (e) { toast("出了點問題：" + e.message); }
}
const islanderOf = (userId) => state.islanders.find((i) => i.owner_id === userId);
const moodOf = (userId) => normalizeMood(state.statuses[userId]?.mood);
const pname = () => state.partner?.name || "另一半";
const tagOf = (id) => state.unlocks.find((u) => u.item_id === id)?.memory_tag || "";
const unlockedCount = () => ACCESSORIES.filter((i) => isUnlocked(i.id, state.unlocks)).length;

// ---------- 登入 / 建島 ----------
function renderAuth() {
  app.innerHTML = `
  <div class="center-page">
    <div class="hero">${avatarSVG("cat", "tabby", { prop: "prop_tea" }, null, { withScene: false, size: 110 })}${avatarSVG("rabbit", "default", { headwear: "hat_straw" }, null, { withScene: false, size: 110 })}</div>
    <h1>雙人小島</h1>
    <p class="muted">只屬於你們兩個人的地方</p>
    <form id="auth" class="card form">
      <label>Email<input name="email" type="email" required autocomplete="email"></label>
      <label>密碼<input name="pw" type="password" required minlength="6" autocomplete="current-password"></label>
      <button class="btn primary">登入</button>
      <button class="btn ghost" type="button" id="signup">第一次使用？註冊</button>
    </form>
  </div>`;
  const f = $("#auth");
  f.onsubmit = async (e) => { e.preventDefault(); try { await api.signIn(f.email.value, f.pw.value); boot(); } catch (err) { toast(err.message); } };
  $("#signup").onclick = async () => { if (!f.reportValidity()) return; try { await api.signUp(f.email.value, f.pw.value); boot(); } catch (err) { toast(err.message); } };
}

function speciesPicker(name, selected = "cat") {
  return `<div class="species">${Object.values(BASE_CHARACTERS).map((c) => `
    <label class="sp"><input type="radio" name="${name}" value="${c.id}" ${c.id === selected ? "checked" : ""}>
      ${avatarSVG(c.id, "default", {}, null, { withScene: false, size: 72 })}<span>${c.name}</span></label>`).join("")}</div>`;
}
function renderOnboard() {
  app.innerHTML = `
  <div class="center-page">
    <h1>來蓋一座小島</h1>
    <div class="seg"><button class="on" data-m="create">我先建島</button><button data-m="join">我有邀請碼</button></div>
    <form id="ob" class="card form">
      <label>你的暱稱<input name="nick" required maxlength="12"></label>
      <div class="field-label">選一位代表你的角色</div>
      ${speciesPicker("species")}
      <label>角色的名字<input name="islander" required maxlength="8" placeholder="例如：糰糰"></label>
      <label class="only-create">在一起的日子<input name="anniv" type="date"></label>
      <label class="only-join hidden">對方給你的邀請碼<input name="code" maxlength="6" placeholder="6 碼" autocapitalize="characters"></label>
      <button class="btn primary">完成</button>
    </form>
  </div>`;
  let mode = "create";
  app.querySelectorAll(".seg button").forEach((b) => b.onclick = () => {
    mode = b.dataset.m;
    app.querySelectorAll(".seg button").forEach((x) => x.classList.toggle("on", x === b));
    app.querySelectorAll(".only-create").forEach((x) => x.classList.toggle("hidden", mode !== "create"));
    app.querySelectorAll(".only-join").forEach((x) => x.classList.toggle("hidden", mode !== "join"));
  });
  const f = $("#ob");
  f.onsubmit = async (e) => {
    e.preventDefault();
    const p = { name: f.nick.value.trim(), species: f.species.value, islander: f.islander.value.trim() };
    try {
      if (mode === "create") { const r = await api.createCouple({ ...p, anniversary: f.anniv.value }); toast("小島蓋好了！邀請碼 " + r.invite_code); }
      else { await api.joinCouple({ ...p, code: f.code.value }); toast("歡迎登島！"); }
      boot();
    } catch (err) { toast(err.message); }
  };
}

// ---------- 主畫面 ----------
function shell() {
  app.innerHTML = `
    <main id="view"></main>
    <nav class="tabs">
      ${[["island", "🏝️", "小島"], ["diary", "📖", "日記"], ["life", "🧺", "生活"], ["us", "🫶", "我們"]]
        .map(([k, i, l]) => `<button data-tab="${k}" class="${tab === k ? "on" : ""}"><span>${i}</span>${l}</button>`).join("")}
    </nav>
    ${api.mode === "demo" ? `<button class="demo-chip" id="demoSwitch">示範模式・現在是「${esc(state.me.name)}」⇄</button>` : ""}`;
  app.querySelectorAll(".tabs button").forEach((b) => b.onclick = () => { tab = b.dataset.tab; cnyMode = false; render(); });
  $("#demoSwitch")?.addEventListener("click", () => { api.switchUser(); refresh(); toast("已切換身分"); });
}

function renderIsland(v) {
  if (cnyMode && CNYM) return CNYM.renderCnyPage(v, cnyCtx(), cnyWant), (cnyWant = null);
  if (houseMode) return renderHouse(v);
  const mineI = islanderOf(state.me.id), theirI = state.partner && islanderOf(state.partner.id);
  const myS = state.statuses[state.me.id], theirS = state.partner && state.statuses[state.partner.id];
  const skies = islandSkies(!!theirI), phase = skies.phase;
  const days = daysTogether(state.couple.anniversary);
  const bubble = (s, who) => s ? `<div class="bubble">${esc(s.emoji)} ${esc(s.text)}</div>` : `<div class="bubble empty">${who === "me" ? "設定狀態" : "…"}</div>`;
  const reso = theirI ? resonance(mineI.outfit, theirI.outfit) : null;
  const giftedToday = mineI.gifted_on === taipeiDateStr();
  const trip = state.trip, away = trip && Date.parse(trip.returns_at) > Date.now(), back = trip && !away;
  const names = [mineI.name, theirI?.name].filter(Boolean).map(esc).join("和");
  v.innerHTML = `
  <header class="topbar">
    <div class="days">${days ? `在一起第 <b>${days}</b> 天` : `<span class="muted">到「我們」設定紀念日</span>`}</div>
    <div class="pills"><button class="nourish" id="energyBtn" aria-label="旅行能量">🍃 ${state.energy ?? 0}</button><button class="nourish" id="houseBtn" aria-label="小屋">🏡</button>${cnyInfo().on ? `<button class="nourish cny-pill" id="cnyBtn" aria-label="小島新春">🧧</button>` : ""}<button class="nourish" id="closetCount">👗 ${unlockedCount()}/${ACCESSORIES.length}</button><button class="nourish snd-btn ${soundOn() ? "on" : ""}" id="soundBtn" aria-label="背景聲音">${soundOn() ? "🎵" : "🔇"}</button></div>
  </header>
  <section class="scene ph-${phase} ${back ? "has-mail" : ""} ${away ? "riding" : ""}">
    ${away ? rideScene(trip, mineI, theirI, phase, skies.kind) + skies.chips : skies.html}
    ${away ? `<div class="away-wrap"><div class="away-status">${awayChip(mineI.name, myS, true)}${theirI ? awayChip(theirI.name, theirS, false) : ""}</div>
      <button class="away-sign" id="awaySign">${SIGN_SVG}<b>🧳 ${names} 去旅行了</b><small>${etaText(trip.returns_at)}</small></button></div>` : `${theirI ? `<button class="islander partner" id="partnerI">${bubble(theirS, "them")}
        ${avatarSVG(theirI.species, theirI.variant, theirI.outfit, moodOf(state.partner.id), { withScene: false, face: tempFace("partner") })}
        <span class="tag">${esc(theirI.name)}</span></button>`
      : `<div class="islander partner waiting"><div class="bubble">等另一半登島中…</div></div>`}
    <button class="islander me" id="myI">${bubble(myS, "me")}
      ${avatarSVG(mineI.species, mineI.variant, mineI.outfit, moodOf(state.me.id), { withScene: false, face: tempFace("me") })}
      <span class="tag">${esc(mineI.name)}</span></button>`}
    ${reso && !away ? effectHTML(reso) : ""}
    ${away ? "" : cnyM("cnyIslandHTML", cnyCtx())}
  </section>
  ${trip ? quizBanner(away) : ""}
  ${back ? `<button class="postcard-banner" id="pcBanner">📮 明信片寄到了！點開看看</button>` : ""}
  ${cnyM("cnyIslandBanner")}
  ${nyInfo().on ? `<div class="ny-banner"><button id="nyWishBtn">🎯 ${nyInfo().year} 新年願望</button><button id="nyRevBtn">📖 ${nyInfo().year - 1} 年回顧</button></div>` : ""}
  <div class="island-actions">
    <button class="btn" id="statusBtn">${myS ? esc(myS.emoji) + " 換狀態" : "🙂 狀態"}</button>
    <button class="btn poke-btn" id="pokeBtn" ${!theirI || away ? "disabled" : ""}>👉 戳戳</button>
    <label class="btn primary">📷 隨拍<input type="file" accept="image/*" capture="environment" id="snap" hidden></label>
  </div>
  <p class="hint">${away ? `島民不在家的時候，換裝和戳戳先休息一下` : `點自己的角色換裝${theirI ? `・點 ${esc(theirI.name)} ${giftedToday ? "今天已經幫他挑過穿搭了" : "幫他挑今天的穿搭（每天一次）"}` : ""}`}</p>`;

  $("#statusBtn").onclick = openStatus;
  $("#closetCount").onclick = () => openWardrobe("self");
  $("#houseBtn").onclick = () => { houseMode = true; houseEdit = false; render(); };
  $("#cnyBtn")?.addEventListener("click", () => openCny());
  cnyM("bindCnyIsland", v, cnyCtx());
  $("#energyBtn").onclick = openTravel;
  $("#soundBtn").onclick = openSound;
  $("#wx-me").onclick = () => openWeather("me");
  $("#wx-partner")?.addEventListener("click", () => openWeather("partner"));
  $("#awaySign")?.addEventListener("click", openTravel);
  $("#pcBanner")?.addEventListener("click", () => openPostcard(trip));
  $("#quizBanner")?.addEventListener("click", openQuiz);
  $("#nyWishBtn")?.addEventListener("click", () => openNyWishes(nyInfo().year));
  $("#nyRevBtn")?.addEventListener("click", () => openYearReview(nyInfo().year - 1));
  $("#myStatusChip")?.addEventListener("click", openStatus);
  $("#pokeBtn").onclick = doPoke;
  $("#myI")?.addEventListener("click", () => { flashFace("me", "happy", 1400); setTimeout(() => openWardrobe("self"), 450); });
  $("#partnerI")?.addEventListener("click", () => { flashFace("partner", "happy", 1400); setTimeout(() => openWardrobe("partner"), 450); });
  v.querySelector(".mailbox")?.addEventListener("click", () => { tab = "diary"; setDiaryTab("mem"); render(); });
  $("#snap").onchange = async (e) => {
    const file = e.target.files[0]; if (!file) return;
    const { preview: blob, original } = await preparePhoto(file);
    const url = URL.createObjectURL(blob);
    sheet(`<h3>送出這張隨拍？</h3><img class="preview" src="${url}"><input class="input" id="cap" maxlength="40" placeholder="寫一句話（可空白）">
      <div class="row"><button class="btn ghost" data-x>取消</button><button class="btn primary" data-ok>送出</button></div>`, (s, close) => {
      s.querySelector("[data-x]").onclick = close;
      s.querySelector("[data-ok]").onclick = () => { close(); act(async () => { const id = await api.addSnap(blob, s.querySelector("#cap").value.trim()); await queueOriginal("snap", id, original); }, original ? "隨拍送出了，原圖備份中 ☁️" : "隨拍送出了"); };
    });
  };
}

// ---------- 小島天氣：左半邊跟著對方的城市、右半邊跟著你的城市 ----------
const wxCity = (who = "me") => state.cities?.[who] || "台北";
const isTyping = () => document.activeElement?.closest?.("#view") && document.activeElement.matches("input, textarea, select");
const wxOf = (who) => state.weather?.[who] || cachedWeather(wxCity(who));
async function updateWeather(force) {
  const [me, partner] = await Promise.all([getWeather(wxCity("me")), getWeather(wxCity("partner"))]);
  const w = { me, partner }, changed = JSON.stringify(w) !== JSON.stringify(state.weather);
  state.weather = w;
  if ((changed || force) && tab === "island" && !isTyping()) render();
  refreshSoundAuto();
}
setInterval(() => { if (state.couple && tab === "island" && !isTyping()) { render(); updateWeather(); } }, 10 * 60e3);
function weatherFx(kind) {
  if (kind === "rain") return `<div class="raindrops"></div>`;
  if (kind === "storm") return `<div class="raindrops heavy"></div><div class="flash"></div>`;
  if (kind === "fog") return `<div class="fogband"></div><div class="fogband b2"></div>`;
  if (kind === "snow") return `<div class="snowfall"></div>`;
  return "";
}
// 兩半各畫一次：同一座島、各自的天空和天氣，中間柔和地接起來
// 聖誕活動：12 月整個月島上有聖誕佈置；12/24、12/25 不管真實天氣都會下雪
function nyHello() {
  const n = nyInfo(); if (!n.on) return;
  const opened = taipeiDateStr().slice(5) <= "01-03";
  const k = `ci_ny_${n.year}_${opened ? "open" : "start"}`;
  try { if (localStorage.getItem(k)) return; localStorage.setItem(k, "1"); } catch { return; }
  setTimeout(() => toast(opened ? `🎉 新年快樂！${n.year} 的新年願望打開了，去看看對方寫了什麼吧` : `🎆 跨年活動開始了！一起寫下 ${n.year} 的新年願望吧`, 5000), 1800);
}
function xmasHello() {
  if (!xmasSeason()) return;
  const k = "ci_xmas_" + taipeiDateStr().slice(0, 4);
  try { if (localStorage.getItem(k)) return; localStorage.setItem(k, "1"); } catch { return; }
  setTimeout(() => toast("🎄 小島換上聖誕佈置了！🎵 裡也多了聖誕音樂盒", 4500), 1500);
}
const xmasSeason = () => { const md = taipeiDateStr().slice(5); return md >= "12-01" && md <= "12-28"; };
// 跨年活動：每年 12/29～1/3；year 是要迎接的那一年
function nyInfo() { const d = taipeiDateStr(), md = d.slice(5), y = Number(d.slice(0, 4)); const on = md >= "12-29" || md <= "01-03"; return { on, year: md >= "12-29" ? y + 1 : y, opened: md <= "01-03" || md < "12-29" }; }
const xmasSnowDay = () => ["12-24", "12-25"].includes(taipeiDateStr().slice(5));
function islandSkies(hasPartner) {
  const me = wxOf("me"), pt = hasPartner ? wxOf("partner") : me;
  const pm = phaseOf(me), pp = phaseOf(pt), km = me?.kind || "clear", kp = pt?.kind || "clear";
  const same = !hasPartner || (pm === pp && km === kp);
  const xm = xmasSeason(), eve = xmasSnowDay(), nyy = nyInfo().on ? nyInfo().year : 0;
  const snowFx = eve ? `<div class="wxfx xsnow">${weatherFx("snow")}</div>` : "";
  const chip = (who, w, ph, name) => `<button class="wx-chip ${who}" id="wx-${who}">${w ? `${wxIcon(w, ph)} ${esc(w.city)} ${w.temp}°` : `🌤️ ${esc(wxCity(who))}`}${hasPartner ? `<small>${esc(name)}</small>` : ""}</button>`;
  const sky = same ? `${sceneSVG({ phase: pm, kind: km, xmas: xm, ny: nyy })}<div class="wxfx">${weatherFx(km)}</div>${snowFx}`
    : `${sceneSVG({ phase: pp, kind: kp, side: "left", xmas: xm, ny: nyy })}<div class="sky-right">${sceneSVG({ phase: pm, kind: km, side: "right", mailbox: false, xmas: xm, ny: nyy })}</div>
       <div class="wxfx half-left">${weatherFx(kp)}</div><div class="wxfx half-right">${weatherFx(km)}</div>${snowFx}`;
  const chips = (hasPartner ? chip("partner", pt, pp, pname()) : "") + chip("me", me, pm, "你");
  return { html: sky + chips, chips, phase: pm, kind: km };
}
function openWeather(who = "me") {
  const w = wxOf(who), mine = who === "me";
  const list = [["me", "你"], ...(state.partner ? [["partner", pname()]] : [])].map(([k, n]) => {
    const x = wxOf(k);
    return `<p>${k === "me" ? "右半邊" : "左半邊"}・${esc(n)}：${x ? `${wxIcon(x, phaseOf(x))} ${esc(x.city)} ${esc((WX[x.kind] || WX.clear).label)} ${x.temp}°C・日出 ${esc(x.sunrise)}・日落 ${esc(x.sunset)}` : `${esc(wxCity(k))}（暫時拿不到天氣，先顯示晴天）`}</p>`;
  }).join("");
  sheet(`<h3>🌦️ 小島的天氣</h3>
    <p class="muted small">小島分成兩半：左邊是 ${esc(pname())} 那裡、右邊是你這裡。天空跟著各自城市的日出日落變成清晨、白天、黃昏、夜晚，天氣也即時跟著變（每 20 分鐘更新）。</p>
    ${list}
    <p class="small"><b>${mine ? "你在哪個城市？" : `${esc(pname())} 的城市要由 ${esc(pname())} 自己設定，下面改的是你的城市`}</b></p>
    <div class="city-grid">${Object.keys(CITIES).map((c) => `<button class="schip ${c === wxCity("me") ? "on" : ""}" data-city="${c}">${c}</button>`).join("")}</div>
    <button class="btn wide" data-x>好</button>`, (s, close) => {
    s.querySelector("[data-x]").onclick = close;
    s.querySelectorAll("[data-city]").forEach((b) => b.onclick = async () => {
      const c = b.dataset.city; close();
      try { await api.saveMyCity(c); state.cities = { ...(state.cities || {}), me: c }; toast(`你那半邊的天氣改成跟著 ${c}`); await updateWeather(true); }
      catch (e) { toast("出了點問題：" + e.message); }
    });
  });
}

// ---------- 島民旅行 ----------
const SIGN_SVG = `<svg viewBox="0 0 120 90" aria-hidden="true"><rect x="56" y="40" width="8" height="48" rx="3" fill="#B48A60" stroke="#7A6656" stroke-width="2"/><rect x="14" y="10" width="92" height="40" rx="8" fill="#E9D3AE" stroke="#7A6656" stroke-width="2"/><path d="M28 24 h64 M28 36 h44" stroke="#B48A60" stroke-width="3" stroke-linecap="round"/><path d="M84 78 l10 -6 l6 10 z" fill="#93ABC6"/></svg>`;
function etaText(iso) {
  const ms = Date.parse(iso) - Date.now();
  if (ms <= 0) return "快到家了";
  const h = Math.floor(ms / 36e5), m = Math.ceil((ms % 36e5) / 6e4);
  return h ? `大約 ${h} 小時${m > 5 ? ` ${m} 分` : ""}後回來` : `大約 ${m} 分鐘後回來`;
}
const couplePair = () => [islanderOf(state.me.id), state.partner && islanderOf(state.partner.id)].filter(Boolean);
// 明信片定格：記下兩人當下的名字、角色、穿搭和表情
const pcSnap = () => couplePair().map((i) => ({ name: i.name, species: i.species, variant: i.variant, outfit: { ...(i.outfit || {}) } }));
const pcSnapping = new Set();
function pcWho(it) {
  if (Array.isArray(it.pc_snap) && it.pc_snap.length) return it.pc_snap;
  if (it.cnyWalk) return pcSnap();
  // 舊明信片還沒定格：用現在的樣子補存一次，之後就固定
  const s = pcSnap(); it.pc_snap = s;
  if (!pcSnapping.has(it.id)) { pcSnapping.add(it.id); api.snapPostcard(it.id, s).catch(() => pcSnapping.delete(it.id)); }
  return s;
}
const pcSaveBtn = `<button class="btn ghost wide pc-save" data-pcsave>💾 存到手機</button>`;
// 把回憶卡片（明信片或打怪紀念）畫成一張 PNG
async function memBlob(card) {
  const pc = card.querySelector(".postcard");
  const art = (pc ? pc.querySelector(".pc-art") : card.querySelector(".trophy-art")).cloneNode(true);
  art.setAttribute("xmlns", "http://www.w3.org/2000/svg"); art.setAttribute("width", 900); art.setAttribute("height", 540);
  const img = new Image();
  img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(art));
  await img.decode();
  const stamp = pc ? pc.querySelector(".pc-stamp")?.textContent || "" : "🏆 打敗本週魔王";
  const date = pc ? pc.querySelector(".pc-body time")?.textContent || "" : (card.querySelector("time")?.textContent || "").split("・")[0];
  const texts = pc ? [...pc.querySelectorAll(".pc-body p")].map((p) => p.textContent) : [...card.querySelectorAll(":scope > p")].map((p) => p.textContent);
  const W = 900, FONT = "'LXGW WenKai TC', serif", m = document.createElement("canvas").getContext("2d");
  const lines = [];
  texts.forEach((t, k) => { m.font = `${k ? 30 : 34}px ${FONT}`; let l = ""; for (const ch of t) { if (m.measureText(l + ch).width > W - 72) { lines.push([l, k]); l = ""; } l += ch; } lines.push([l, k]); });
  const H = 540 + 140 + lines.length * 48 + 30, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const g = cv.getContext("2d"); g.fillStyle = "#FFFDF9"; g.fillRect(0, 0, W, H); g.drawImage(img, 0, 0, W, 540);
  g.font = `30px ${FONT}`; const sw = g.measureText(stamp).width + 28;
  g.setLineDash([8, 6]); g.strokeStyle = "#C0705E"; g.lineWidth = 3; g.strokeRect(36, 570, sw, 46); g.setLineDash([]);
  g.fillStyle = "#C0705E"; g.fillText(stamp, 50, 604);
  lines.forEach(([l, k], i) => { g.font = `${k ? 30 : 34}px ${FONT}`; g.fillStyle = k ? "#C0705E" : "#5A4A3E"; g.fillText(l, 36, 668 + i * 48); });
  g.fillStyle = "#9A8A7C"; g.font = "26px sans-serif"; g.fillText(date + "  ・雙人小島", 36, H - 26);
  const blob = await new Promise((r) => cv.toBlob(r, "image/png"));
  const name = `${pc ? "明信片" : "打怪紀念"}_${date.replace(/\//g, "-").trim()}_${stamp.replace(/[^\p{L}\p{N}]/gu, "")}.png`;
  return { blob, name };
}
async function savePostcard(card) {
  try {
    const { blob, name } = await memBlob(card);
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast("已存到手機的「下載」資料夾 📥");
  } catch (e) { toast("存圖失敗：" + e.message); }
}
// 備份到 Google 雲端硬碟（跟照片原圖同一個資料夾），兩個人都看得到「已備份」
async function cloudMemory(card, btn) {
  const ref = card.dataset.ref, kind = card.dataset.mkind;
  if (api.mode !== "demo" && !driveOn()) return toast("還沒連接 Google 雲端硬碟，到「我們 → 設定」設定後就能備份 ☁️");
  btn.disabled = true; btn.textContent = "☁️ 上傳中…";
  try {
    const { blob, name } = await memBlob(card);
    const id = api.mode === "demo" ? "demo-" + Date.now() : await driveUpload(blob, name);
    await api.markDrive(kind, ref, id);
    btn.textContent = "☁️ 已備份"; toast("已存到雲端硬碟 ☁️");
  } catch (e) { btn.disabled = false; btn.textContent = "☁️ 存雲端"; toast("備份失敗：" + e.message); }
}
function deletePostcard(card) {
  sheet(`<h3>刪掉這張明信片？</h3><p class="muted small">會真的刪掉，兩個人的回憶裡都不會再出現。帶回來的紀念品、遇到的旅途夥伴和葉子都不受影響，已經存到手機或雲端的圖也還在。</p>
    <div class="row"><button class="btn ghost" data-x>留著</button><button class="btn primary" data-ok>刪掉</button></div>`, (s, close) => {
    s.querySelector("[data-x]").onclick = close;
    s.querySelector("[data-ok]").onclick = async () => { close(); try { await api.hidePostcard(card.dataset.ref); card.remove(); toast("刪掉了"); } catch (e) { toast("刪除失敗：" + e.message); } };
  });
}
const memActs = (it) => `<div class="mem-acts"><button class="btn ghost" data-memsave>💾 存手機</button><button class="btn ghost" data-memcloud ${it.drive ? "disabled" : ""}>${it.drive ? "☁️ 已備份" : "☁️ 存雲端"}</button>${it.type === "postcard" && !it.cnyWalk ? `<button class="btn ghost mem-del" data-memdel aria-label="刪除">🗑️</button>` : ""}</div>`;
function openTravel() {
  const trip = state.trip, e = state.energy ?? 0;
  if (trip && Date.parse(trip.returns_at) > Date.now())
    return sheet(`<h3>🧳 旅行中</h3><p>島民出門去了，最後會去哪裡，要看你們在路上的小選擇。回來時會寄明信片。</p>
      ${(trip.bag || []).length ? `<p>這趟帶了：${trip.bag.map((b) => BAG_ITEM[b] ? esc(`${BAG.food.includes(BAG_ITEM[b]) ? "便當" : "行李"} ${BAG_ITEM[b].emoji} ${BAG_ITEM[b].name}`) : "").join("、")}<br><span class="muted small">說不定會遇到喜歡這些東西的夥伴</span></p>` : ""}
      <p class="muted">${etaText(trip.returns_at)}</p><button class="btn wide" data-x>好</button>`, (s, close) => s.querySelector("[data-x]").onclick = close);
  if (trip) return openPostcard(trip);
  const cost = state.tripCost ?? 20, ok = e >= cost;
  sheet(`<h3>🍃 旅行能量 ${e}</h3>
    <div class="energy-bar"><i style="width:${Math.min(100, (e / cost) * 100)}%"></i></div>
    <p>存到 ${cost} 點，兩位島民就能一起出門旅行，大約半天後寄回一張明信片，還會帶一件紀念品放進衣櫃。</p>
    <p class="muted small">一起回答今日一問、寫交換日記、在日記留言、隨拍、完成願望，都會累積能量。</p>
    ${ok ? `<div class="bag" id="packBox"></div>` : ""}
    <button class="btn ghost wide pal-book" id="palBook">🐾 旅途夥伴圖鑑</button>
    <div class="row"><button class="btn ghost" data-x>晚點再說</button><button class="btn primary" data-go ${ok ? "" : "disabled"}>${ok ? "不等了，先出發" : `還差 ${cost - e} 點`}</button></div>`, (s, close) => {
    const SLOT = { food: { label: "便當", icon: "🍱", items: BAG.food.filter((x) => !x.season || isXmasSeason()) }, gear: { label: "行李", icon: "🎒", items: BAG.gear } };
    let choosing = null, busy = false;
    const souvenirPick = () => { const pool = ACCESSORIES.filter((i) => !isUnlocked(i.id, state.unlocks) && i.unlock.type !== "default" && i.unlock.type !== "prize"); return pool.length ? pool[Math.floor(Math.random() * pool.length)].id : null; };
    const started = (byMe) => { close(); toast(api.mode === "demo" ? "🧳 便當和行李都準備好了，出發！（示範模式 2 分鐘後回來）" : "🧳 便當和行李都準備好了，兩位島民出發囉！"); if (byMe) api.notify("trip_start").catch(() => {}); refresh(); };
    const draw = () => {
      const box = s.querySelector("#packBox"); if (!box) return;
      if (state.trip) { close(); toast("🧳 兩位島民出發了！"); return; }
      const p = state.pack || {};
      const mine = p.food_by === "me" ? "food" : p.gear_by === "me" ? "gear" : null;
      const free = ["food", "gear"].filter((k) => !p[k + "_by"]);
      const slot = mine || choosing || (free.length === 1 ? free[0] : null);
      const card = (k) => { const it = BAG_ITEM[p[k]], who = p[k + "_by"];
        return `<div class="pack-slot ${it ? "done" : ""}"><span class="pk-ic">${it ? it.emoji : SLOT[k].icon}</span><span><b>${SLOT[k].label}</b><br><span class="muted small">${it ? `${esc(it.name)}・${who === "me" ? "你準備的" : esc(pname()) + " 準備的"}` : "還沒準備"}</span></span></div>`; };
      let body;
      if (!slot) body = `<p class="pk-q">你要負責準備哪一樣？另一樣交給 ${esc(pname())}</p><div class="row"><button class="btn" data-choose="food">🍱 我來準備便當</button><button class="btn" data-choose="gear">🎒 我來準備行李</button></div>`;
      else {
        const other = slot === "food" ? "gear" : "food";
        const head = mine ? (p[other] ? "" : `等 ${esc(pname())} 準備${SLOT[other].label}…兩樣都準備好就會自動出發`) : p[other] ? `${esc(pname())} 準備好${SLOT[other].label}了，換你準備${SLOT[slot].label}` : `你負責準備${SLOT[slot].label}`;
        body = `${head ? `<p class="pk-q">${head}</p>` : ""}<div class="bag-row">${SLOT[slot].items.map((x) => `<button class="bag-opt ${p[slot] === x.id ? "on" : ""}" data-b="${x.id}"><span>${x.emoji}</span>${x.name}</button>`).join("")}</div>
          ${!mine && !p[other] && free.length === 2 ? `<button class="linkish" data-choose="">換成準備${SLOT[other].label}</button>` : ""}`;
      }
      const dv = p.driver || "turn";
      const rideRow = `<div class="ride-pick"><span>🛵 誰騎車</span>${[["me", "我騎"], ["partner", `${esc(pname())}騎`], ["turn", "輪流"]].map(([k, l]) => `<button class="bag-opt ${dv === k ? "on" : ""}" data-drv="${k}">${l}</button>`).join("")}</div>`;
      box.innerHTML = `<p class="snd-h">🎒 出發準備（帶的東西不同，路上會遇到不同的夥伴）</p><div class="pack-slots">${card("food")}${card("gear")}</div>${body}${rideRow}`;
      box.querySelectorAll("[data-drv]").forEach((b) => b.onclick = async () => {
        try { await api.setDriver(b.dataset.drv === "turn" ? null : b.dataset.drv); await refresh(); } catch (e) { toast(e.message); }
      });
      box.querySelectorAll("[data-choose]").forEach((b) => b.onclick = () => { choosing = b.dataset.choose || (slot === "food" ? "gear" : "food"); draw(); });
      box.querySelectorAll("[data-b]").forEach((b) => b.onclick = async () => {
        if (busy) return; busy = true;
        try {
          const item = p[slot] === b.dataset.b && mine ? "" : b.dataset.b;
          const r = await api.packItem(slot, item, souvenirPick(), pickChallenges());
          if (r?.started) return started(true);
          if (item) api.notify("pack").catch(() => {});
          await refresh();
        } catch (e) { toast(e.message); await refresh(); }
        finally { busy = false; }
      });
    };
    const onRefresh = () => { if (!s.isConnected) return document.removeEventListener("ci-refresh", onRefresh); draw(); };
    document.addEventListener("ci-refresh", onRefresh);
    draw();
    s.querySelector("#palBook").onclick = openPalBook;
    s.querySelector("[data-x]").onclick = close;
    s.querySelector("[data-go]").onclick = async () => {
      const p = state.pack || {};
      if (!p.food && !p.gear && !confirm("便當和行李都還沒準備，要直接出發嗎？")) return;
      try { await api.departNow(souvenirPick(), pickChallenges()); started(true); } catch (e) { toast(e.message); }
    };
  });
}
async function openPalBook() {
  let met = [];
  try { met = await api.companions(); } catch (e) { return toast("讀取失敗：" + e.message); }
  const count = (id) => met.filter((x) => x === id).length;
  const seen = COMPANIONS.filter((c) => count(c.id)).length;
  sheet(`<h3>🐾 旅途夥伴圖鑑 ${seen}/${COMPANIONS.length}</h3>
    <p class="muted small">出門前準備的便當和行李，會影響路上遇到誰。還沒遇過的夥伴，這裡有一點小提示。</p>
    <div class="pal-grid">${COMPANIONS.map((c) => { const n = count(c.id); return `<div class="pal ${n ? "" : "unknown"}">
      <svg viewBox="0 0 100 100">${companionArt(c.id)}</svg>${c.season ? `<span class="pill o-both">🎄 聖誕限定</span>` : ""}<b>${n ? esc(c.name) : "？？？"}</b>
      <span class="muted small">${n ? `遇見過 ${n} 次・喜歡 ${c.likes.map((l) => BAG_ITEM[l]?.emoji || "").join("")}` : esc(c.hint)}</span></div>`; }).join("")}</div>
    <button class="btn ghost wide" data-x>好</button>`, (s, close) => s.querySelector("[data-x]").onclick = close);
}
async function openPostcard(trip) {
  try {
    const r = resolveTrip(trip, state.tripAnswers || []);
    const pal = meetCompanion(trip.id, trip.bag || [], r.dest, isXmasSeason(trip.started_at));
    const t = await api.openTrip(trip.id, r.dest, r.bonus, pal);
    const fresh = t.souvenir && ITEM[t.souvenir] && !isUnlocked(t.souvenir, state.unlocks) ? [{ item_id: t.souvenir, source: "trip", memory_tag: `${taipeiDateStr()} ${DEST[t.dest]?.name || "旅行"}帶回來的紀念品` }] : [];
    if (fresh.length) await api.unlock(fresh);
    const snap = pcSnap(); api.snapPostcard(t.id, snap).catch(() => {});
    sheet(`<h3>📮 一張明信片寄到了</h3><div class="pc-wrap">${postcardHTML(t.dest, snap, taipeiDateStr(), esc, t.companion, t.id)}${pcSaveBtn}</div>
      ${t.companion && COMPANION[t.companion] ? `<div class="souvenir"><span class="tthumb"><svg viewBox="0 0 100 100">${companionArt(t.companion)}</svg></span><span>旅途中遇見了 <b>${esc(COMPANION[t.companion].name)}</b><br><span class="muted small">已經記到夥伴圖鑑裡了</span></span></div>` : ""}
      ${r.recap.length ? `<div class="recap">${r.recap.map((x) => `<div><b>${esc(x.q)}</b><span>你 ${x.mine ? esc(x.mine.icon + " " + x.mine.label) : "沒選"}・${esc(pname())} ${x.theirs ? esc(x.theirs.icon + " " + x.theirs.label) : "沒選"}${x.match ? " 💞" : ""}</span></div>`).join("")}
        <p class="recap-sum">默契 ${r.same}/${r.total}${r.bonus ? `・旅行能量回饋 +${r.bonus} 🍃` : ""}</p></div>` : ""}
      ${t.souvenir && ITEM[t.souvenir] ? `<div class="souvenir"><span class="tthumb">${itemThumb(t.souvenir)}</span><span>帶回來的紀念品：<b>${esc(ITEM[t.souvenir].name)}</b><br><span class="muted small">${fresh.length ? "已經放進衣櫃了" : "衣櫃裡已經有了"}</span></span></div>` : ""}
      <p class="muted small">明信片收進「回憶」了，換衣服或表情也不會改到它。</p><button class="btn primary wide" data-x>收好 💌</button>`, (s, close) => { s.querySelector("[data-x]").onclick = close; s.querySelector("[data-pcsave]").onclick = () => savePostcard(s.querySelector(".pc-wrap")); });
    await refresh();
  } catch (e) { toast(e.message); }
}

// 旅行中：兩隻島民騎白色摩托車雙載；這趟誰騎車記在 trip.driver（舊的旅行沒有記，就由自己騎）
function rideScene(trip, mineI, theirI, phase, kind) {
  const me = { species: mineI.species, variant: mineI.variant, outfit: mineI.outfit };
  const them = theirI ? { species: theirI.species, variant: theirI.variant, outfit: theirI.outfit } : null;
  const partnerDrives = them && trip.driver && trip.driver !== state.me.id;
  return rideSVG({ driver: partnerDrives ? them : me, passenger: partnerDrives ? me : them, phase, kind });
}
const awayChip = (name, st, mine) => `<${mine ? 'button id="myStatusChip"' : "div"} class="astatus ${st ? "" : "empty"}"><b>${esc(name)}</b>${st ? `${esc(st.emoji)} ${esc(st.text)}` : mine ? "設定狀態" : "還沒設定狀態"}</${mine ? "button" : "div"}>`;
// ---------- 旅途小挑戰 ----------
function tripQuiz() {
  const t = state.trip; if (!t) return null;
  const ans = state.tripAnswers || [];
  const items = (t.challenges || []).map((cid, pos) => ({ pos, c: CHALLENGES[cid], mine: ans.find((a) => a.idx === pos && a.mine), theirs: ans.find((a) => a.idx === pos && !a.mine) })).filter((x) => x.c);
  return { items, open: items.filter((x) => !x.mine).length };
}
function quizBanner(away) {
  const q = tripQuiz(); if (!q || !q.items.length) return "";
  if (q.open) return `<button class="quiz-banner" id="quizBanner">🧭 旅途中有 ${q.open} 個小選擇等你決定${away ? "" : "（拆明信片前還能選）"}</button>`;
  const done = q.items.filter((x) => x.theirs);
  const same = done.filter((x) => x.mine.choice === x.theirs.choice).length;
  return `<button class="quiz-banner done" id="quizBanner">${done.length < q.items.length ? `🧭 你選好了，等 ${esc(pname())} 選…` : `🧭 旅途小選擇：默契 ${same}/${q.items.length} ${same === q.items.length ? "💞" : ""}`}</button>`;
}
function openQuiz() {
  const q = tripQuiz(); if (!q) return;
  const t = state.trip;
  sheet(`<h3>🧭 旅途小挑戰</h3><p class="muted small">兩個人各自選，選完才會看到對方選了什麼。你們的選擇會決定島民最後去了哪裡，選得一樣還會回饋旅行能量。</p>
    ${q.items.map((x) => `<div class="quiz-q"><b>${esc(x.c.q)}</b>
      ${x.mine ? `<div class="quiz-res"><span>你：${esc(x.c.opts[x.mine.choice].icon)} ${esc(x.c.opts[x.mine.choice].label)}</span>
          <span>${esc(pname())}：${x.theirs ? `${esc(x.c.opts[x.theirs.choice].icon)} ${esc(x.c.opts[x.theirs.choice].label)}` : "還在想…"}</span>
          ${x.theirs ? `<em>${x.theirs.choice === x.mine.choice ? "一樣！默契 +1 💞" : "不一樣，島民只好兩邊都逛逛"}</em>` : ""}</div>`
        : `<div class="quiz-opts">${x.c.opts.map((o, i) => `<button class="quiz-opt" data-pos="${x.pos}" data-ch="${i}"><span>${esc(o.icon)}</span>${esc(o.label)}</button>`).join("")}</div>`}
    </div>`).join("")}
    <button class="btn wide" data-x>好</button>`, (s, close) => {
    s.querySelector("[data-x]").onclick = close;
    s.querySelectorAll(".quiz-opt").forEach((b) => b.onclick = async () => {
      try { await api.answerTrip(t.id, Number(b.dataset.pos), Number(b.dataset.ch)); close(); await refresh(); openQuiz(); }
      catch (e) { toast("出了點問題：" + e.message); }
    });
  });
}

// ---------- 一起戳戳 ----------
async function doPoke() {
  const b = $("#pokeBtn"); if (b) b.disabled = true;
  try {
    await api.poke();
    navigator.vibrate?.(30);
    await refresh();
    if (!pokeHugged) { document.querySelector(".islander.me")?.classList.add("poking"); flashFace("me", "wink", 1300); }
    api.notify(pokeHugged ? "hug" : "poke").catch(() => {});
    if (!pokeHugged) toast(`👉 戳了 ${pname()} 一下，15 秒內對方也戳你就會貼貼`);
  } catch (e) { toast("出了點問題：" + e.message); }
}
let pokeHugged = false;
function handlePokes() {
  pokeHugged = false;
  const list = (state.pokes || []).slice().sort((a, b) => (a.at > b.at ? 1 : -1));
  const mine = list.filter((p) => p.mine).at(-1), theirs = list.filter((p) => !p.mine).at(-1);
  const seen = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  const mark = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
  const kP = "ci_poke_seen_" + state.me.id, kH = "ci_hug_seen_" + state.me.id;
  if (mine && theirs && Math.abs(Date.parse(mine.at) - Date.parse(theirs.at)) <= 15e3 && seen(kH) !== mine.id + theirs.id) {
    mark(kH, mine.id + theirs.id); mark(kP, theirs.id); pokeHugged = true;
    if (tab !== "island") return toast(`🫶 你和 ${pname()} 同時戳了對方，貼貼！`);
    const sc = document.querySelector(".scene");
    if (sc) playHug(sc);
    navigator.vibrate?.([60, 40, 60]);
    toast(`🫶 你和 ${pname()} 同時戳了對方，貼貼！`);
  } else if (theirs && seen(kP) !== theirs.id && Date.now() - Date.parse(theirs.at) < 120e3) {
    mark(kP, theirs.id);
    document.querySelector(".islander.partner")?.classList.add("wiggle");
    flashFace("me", "surprised", 1800); flashFace("partner", "wink", 1500);
    navigator.vibrate?.(80);
    toast(`👉 ${pname()} 戳了你一下，15 秒內戳回去就會貼貼`, 4000);
  }
}

// ---------- 表情：互動反應、平常的小動作 ----------
const temp = { me: null, partner: null };
function tempFace(who) { const t = temp[who]; return t && t.until > Date.now() ? t.face : null; }
function redrawAvatar(who) {
  const svg = document.querySelector(`.islander.${who} > svg.avatar`);
  const isl = who === "me" ? islanderOf(state.me.id) : state.partner && islanderOf(state.partner.id);
  if (!svg || !isl) return;
  const uid = who === "me" ? state.me.id : state.partner.id;
  svg.outerHTML = avatarSVG(isl.species, isl.variant, isl.outfit, moodOf(uid), { withScene: false, face: tempFace(who) });
}
function flashFace(who, face, ms) {
  if (tab !== "island") return;
  const t = { face, until: Date.now() + ms };
  temp[who] = t; redrawAvatar(who);
  setTimeout(() => { if (temp[who] === t) { temp[who] = null; redrawAvatar(who); } }, ms);
}
setInterval(() => {
  if (!state?.couple || tab !== "island" || document.hidden || document.querySelector(".sheet-wrap, .scene.hugging, .away-wrap")) return;
  if (Math.random() > 0.3) return;
  const who = state.partner && Math.random() < 0.5 ? "partner" : "me";
  if (temp[who]) return;
  const r = Math.random();
  if (r < 0.45) {
    const el = document.querySelector(`.islander.${who}`);
    el?.classList.add("tilt"); setTimeout(() => el?.classList.remove("tilt"), 1900);
  } else if (r < 0.75) flashFace(who, "yawn", 2200);
  else flashFace(who, "wink", 900);
}, 7000);

// ---------- 小屋裝飾 ----------
// ---------- 2.21 小島新春 ----------
let cnyMode = false, cnyWant = null;
async function openCny(want) { await ensureCny(); cnyMode = true; cnyWant = want || null; houseMode = false; tab = "island"; render(); scrollTo(0, 0); }
function cnyCtx() {
  const isl = (uid) => { const i = uid && islanderOf(uid); return i && { name: i.name, species: i.species, variant: i.variant, outfit: i.outfit }; };
  return {
    api, esc, sheet, toast, avatarInner, sceneSVG, rideSVG, postcardHTML, pcSnap,
    meId: () => state.me.id, themId: () => state.partner?.id || null,
    meI: () => isl(state.me.id), themI: () => isl(state.partner?.id),
    meName: () => islanderOf(state.me.id)?.name || "你", themName: () => (state.partner ? pname() : "另一半"),
    rerender: () => render(), openCny, closeCny: () => { cnyMode = false; render(); }, openHouse: () => { cnyMode = false; houseMode = true; houseEdit = false; render(); },
    hasItem: (id) => isUnlocked(id, state.unlocks), houseGot: () => houseCache?.got || [],
    unlockItems: async (list) => { await api.unlock(list); state = normalize(await api.load()); },
    addHouseGot: async (id) => { const h = await api.house(); if (!h.got.includes(id)) await api.saveHouse({ got: [...h.got, id] }); houseCache = null; },
    refreshFq: () => { const f = document.querySelector(".cny-top .fq"); if (f) f.textContent = `福氣 ${CNYM?.cnyState()?.data?.fq?.[state.me.id] || 0}`; },
  };
}
let houseMode = false, houseEdit = false, houseCache = null, houseInfoCache = null, houseRot = null;
async function loadHouse(force) {
  const [h, info] = await Promise.all([
    !force && houseCache ? houseCache : api.house(),
    !force && houseInfoCache && Date.now() - houseInfoCache.at < 60e3 ? houseInfoCache : api.houseInfo().then((x) => ({ ...x, at: Date.now() })),
  ]);
  houseCache = h; houseInfoCache = info;
  if (!h.layout || !Object.keys(h.layout).length) h.layout = { ...DEFAULT_LAYOUT };
  return { h, info: { ...info, xmas: xmasSeason() } };
}
async function saveHouse(patch, msg) {
  try { houseCache = { ...(houseCache || {}), ...patch }; render(); await api.saveHouse(patch); if (msg) toast(msg); }
  catch (e) { toast("出了點問題：" + e.message); houseCache = null; render(); }
}
async function renderHouse(v) {
  v.innerHTML = `<div class="house-top"><button class="btn sm ghost" id="hBack">← 回小島</button><b>🏡 我們的小屋</b><button class="btn sm ${houseEdit ? "" : "primary"}" id="hEdit">${houseEdit ? "✅ 完成" : "✏️ 布置"}</button></div>
    <section class="scene house" id="houseScene"><div class="muted small center pad">打開小屋中…</div></section><div id="houseMore"></div>`;
  $("#hBack").onclick = () => { houseMode = false; houseEdit = false; render(); };
  $("#hEdit").onclick = () => { houseEdit = !houseEdit; render(); if (houseEdit) toast("點虛線格子放家具，再點一次可以換掉或收起來"); };
  let h, info;
  if (cnyInfo().on) await ensureCny().then((m) => m.cnyLoad(api)).catch(() => {});
  try { ({ h, info } = await loadHouse()); } catch (e) { $("#houseScene").innerHTML = `<p class="muted small center pad">讀取失敗：${esc(e.message)}</p>`; return; }
  if (!$("#houseScene")) return;
  // 2.17.1：已經布置過的小屋補上暖爐和餐桌（只做一次，空格才放、小圓桌換成餐桌）
  if (!h.got.includes("_fx1")) {
    const L = { ...h.layout }, has = (id) => Object.values(L).some((x) => x?.id === id);
    if (!has("heater")) { const k = ["f2", "f3", "f1", "f4"].find((s) => !L[s]); if (k) L[k] = { id: "heater" }; }
    if (!has("dining")) { const k = Object.keys(L).find((s) => L[s]?.id === "table") || ["f3", "f2", "f4", "f1"].find((s) => !L[s]); if (k) L[k] = { id: "dining" }; }
    h.layout = L; h.got = [...h.got, "_fx1"]; houseCache = h;
    api.saveHouse({ layout: L, got: h.got }).catch(() => {});
  }
  // 新拿到的特殊家具（旅行、夥伴、節日）：記下來，之後一直留著
  const fresh = Object.keys(HITEMS).filter((id) => HITEMS[id].need && !h.got.includes(id) && isGot(id, h.got, info));
  if (fresh.length) { h.got = [...h.got, ...fresh]; api.saveHouse({ got: h.got }).catch(() => {}); toast(`🎁 小屋拿到新家具：${fresh.map((id) => HITEMS[id].n).join("、")}`); }
  // 會動的家具要用的資料
  const live = { photos: info.snaps || [] };
  live.cards = info.dests.slice(-4).reverse().map((d) => DEST[d]?.sky?.[0] || "#F6E6C8").map((c) => c);
  try {
    const goals = await api.goals(), g = goals.find((x) => x.is_trip_fund && !x.done_at) || goals.find((x) => !x.done_at);
    if (g) { const sum = g.entries.reduce((s, e) => s + e.amount, 0); live.jar = Math.max(0, Math.min(1, g.target ? sum / g.target : 0)); }
  } catch {}
  live.cal = await nextMark();
  const mineI = islanderOf(state.me.id), theirI = state.partner && islanderOf(state.partner.id);
  const isl = (i, uid) => i && { species: i.species, variant: i.variant, outfit: i.outfit, mood: moodOf(uid) };
  const counts = {}; for (const c of info.companions) counts[c] = (counts[c] || 0) + 1;
  const friends = Object.keys(counts).filter((c) => counts[c] >= 3);
  const guest = friends.length ? friends[Number(taipeiDateStr().replace(/-/g, "")) % friends.length] : null;
  const { phase, kind } = islandSkies(!!theirI);
  $("#houseScene").innerHTML = houseSVG({ wall: h.wall, floor: h.floor, layout: h.layout, phase, kind, edit: houseEdit, me: isl(mineI, state.me.id), them: isl(theirI, state.partner?.id), away: !!state.trip, guest, live, extra: cnyM("cnyHouseExtra"), cabinet: true });
  // 整面換風格只在「布置」時出現
  $("#houseMore").innerHTML = !houseEdit ? `<p class="muted small house-tip">點家具可以看是誰擺的。想換家具、壁紙或地板${cnyInfo().on && cnyInfo().off <= 14 ? "、春聯" : ""}，按右上角「✏️ 布置」。</p>${cnyM("cnyDinnerHTML", cnyCtx())}<div id="cardGame" class="card cg-wrap"></div>` : `${cnyM("cnyEditHTML", cnyCtx())}<div class="card house-style"><b>🎨 整面換風格</b>
      <div class="hrow"><span>壁紙</span>${HWALLS.map(([a, b], i) => `<button class="hsw ${h.wall === i ? "on" : ""}" data-w="${i}" style="background:linear-gradient(135deg, ${a} 50%, ${b} 50%)"></button>`).join("")}</div>
      <div class="hrow"><span>地板</span>${HFLOORS.map(([a, b], i) => `<button class="hsw ${h.floor === i ? "on" : ""}" data-f="${i}" style="background:repeating-linear-gradient(60deg, ${a} 0 8px, ${b} 8px 10px)"></button>`).join("")}</div>
      <p class="muted small">點上面虛線格子放家具；這裡換整面的壁紙和地板。改完按「✅ 完成」。</p></div>`;
  $("#houseMore").querySelectorAll("[data-w]").forEach((b) => b.onclick = () => saveHouse({ wall: Number(b.dataset.w) }));
  cnyM("bindCnyEdit", $("#houseMore"), cnyCtx()); cnyM("bindCnyDinner", $("#houseMore"), cnyCtx());
  const cardCtx = () => ({ ...cnyCtx(), souvenirs: async () => (await api.memories()).filter((it) => it.type === "postcard" && it.souvenir && ITEM[it.souvenir]).map((it) => ({ name: ITEM[it.souvenir].name, dest: DEST[it.dest]?.name || "旅行", at: it.at })) });
  import("./cards.js").then((m) => { if ($("#cardGame")) m.mountCards($("#cardGame"), cardCtx()); m.fillCabinet?.(cardCtx()); const c = $("#hCab"); if (c) c.onclick = (e) => { e.stopPropagation(); m.openCabinet(cardCtx()); }; });
  $("#houseMore").querySelectorAll("[data-f]").forEach((b) => b.onclick = () => saveHouse({ floor: Number(b.dataset.f) }));
  $("#houseScene").querySelectorAll(".hslot").forEach((el) => el.onclick = (e) => { e.stopPropagation(); houseSlot(el.dataset.k, h, info); });
  // 相框每 4 秒換一張
  clearInterval(houseRot);
  if (live.photos.length > 1) { let i = 0; houseRot = setInterval(() => { const img = document.querySelector("#houseScene .hph"); if (!img) return clearInterval(houseRot); i = (i + 1) % live.photos.length; img.setAttribute("href", live.photos[i]); }, 4000); }
}
async function nextMark() {
  const today = taipeiDateStr();
  try {
    const end = new Date(Date.parse(today) + 60 * 864e5).toISOString().slice(0, 10);
    const ev = (await api.events(today, end))[0];
    if (ev) return { month: `${Number(ev.day.slice(5, 7))}月`, label: `${Number(ev.day.slice(5, 7))}/${Number(ev.day.slice(8))} ${ev.title}`.slice(0, 9) };
  } catch {}
  const ann = state.couple?.anniversary;
  if (ann) { const y = Number(today.slice(0, 4)); let d = `${y}-${ann.slice(5)}`; if (d < today) d = `${y + 1}-${ann.slice(5)}`; return { month: `${Number(d.slice(5, 7))}月`, label: `${Number(d.slice(5, 7))}/${Number(d.slice(8))} 紀念日` }; }
  return { month: `${Number(today.slice(5, 7))}月`, label: "" };
}
function houseSlot(k, h, info) {
  const p = h.layout[k];
  const whoName = (by) => (!by ? "" : by === state.me.id ? "你擺的" : `${pname()}擺的`);
  if (!houseEdit) { if (p && HITEMS[p.id]) toast(`${HITEMS[p.id].n}${p.by ? "・" + whoName(p.by) : ""}`); return; }
  const type = HSLOTS[k].t;
  const list = Object.entries(HITEMS).filter(([, it]) => it.t === type);
  sheet(`<h3>${type === "wall" ? "牆面" : type === "rug" ? "地毯" : "地板"}要放什麼？</h3><p class="muted small">${p && HITEMS[p.id] ? `現在是「${HITEMS[p.id].n}」${p.by ? "，" + whoName(p.by) : ""}` : "這格還是空的"}</p>
    <div class="hgrid">${list.map(([id, it]) => { const ok = isGot(id, h.got, info); return `<button class="hit ${ok ? "" : "locked"} ${p?.id === id ? "cur" : ""}" data-id="${id}"><svg viewBox="0 0 100 100">${it.svg({})}</svg>${it.n}<span class="src">${ok ? it.src + (it.live ? "・會動" : "") : "🔒 " + it.lock}</span></button>`; }).join("")}
      ${p ? `<button class="hit" data-id=""><svg viewBox="0 0 100 100"><path d="M30 40 h40 l-4 44 h-32 z" fill="#E9E6DF" stroke="#7A6656" stroke-width="2"/><path d="M26 40 h48 M42 34 h16" stroke="#7A6656" stroke-width="2.4" stroke-linecap="round"/></svg>收起來<span class="src">放回倉庫</span></button>` : ""}</div>
    <button class="btn ghost wide" data-x>關閉</button>`, (s, close) => {
    s.querySelector("[data-x]").onclick = close;
    s.querySelectorAll("[data-id]").forEach((b) => b.onclick = () => {
      const id = b.dataset.id;
      if (id && !isGot(id, h.got, info)) return toast(HITEMS[id].lock);
      const layout = { ...h.layout };
      if (id) layout[k] = { id, by: state.me.id }; else delete layout[k];
      close(); saveHouse({ layout }, id ? `放好${HITEMS[id].n}了` : "收起來了");
    });
  });
}

// ---------- 跨年：煙火、倒數、新年願望、今年回顧 ----------
function tpClock() { const p = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Taipei", hour12: false, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" }).format(new Date()); return { md: p.slice(5, 10), hms: p.slice(11, 19) }; }
function spawnFirework(sc) {
  const cols = ["#F3D36B", "#E98478", "#8FB8DE", "#9CC3A6", "#C9A6D8", "#FFFFFF"], c = cols[Math.floor(Math.random() * cols.length)];
  const el = document.createElement("div");
  el.className = "fw"; el.style.left = 8 + Math.random() * 84 + "%"; el.style.top = 6 + Math.random() * 34 + "%"; el.style.setProperty("--c", c);
  el.innerHTML = Array.from({ length: 14 }, (_, i) => `<i style="--a:${(i / 14) * 360}deg"></i>`).join("");
  sc.append(el); setTimeout(() => el.remove(), 1700);
}
let nyOverlay = null;
setInterval(() => {
  const n = nyInfo(); if (!n.on || tab !== "island" || document.hidden) { nyOverlay?.remove(); nyOverlay = null; return; }
  const sc = document.querySelector(".scene"); if (!sc) return;
  const { md, hms } = tpClock();
  const counting = md === "12-31" && hms >= "23:59:50", celebrating = md === "01-01" && hms < "00:02:00";
  if (counting || celebrating) {
    if (!nyOverlay || !sc.contains(nyOverlay)) { nyOverlay?.remove(); nyOverlay = document.createElement("div"); nyOverlay.className = "ny-count"; sc.append(nyOverlay); }
    const txt = counting ? String(60 - Number(hms.slice(6))) : `🎉 新年快樂！<small>${n.year}</small>`;
    if (nyOverlay.dataset.t !== txt) { nyOverlay.dataset.t = txt; nyOverlay.classList.toggle("cel", celebrating); nyOverlay.innerHTML = `<b>${txt}</b>`; if (celebrating) navigator.vibrate?.([60, 40, 60]); }
  } else if (nyOverlay) { nyOverlay.remove(); nyOverlay = null; }
  const night = sc.classList.contains("ph-night") || sc.classList.contains("ph-dusk");
  if (celebrating) { spawnFirework(sc); spawnFirework(sc); }
  else if (night && Math.random() < 0.55) spawnFirework(sc);
}, 1000);

async function openNyWishes(year) {
  let list = [], counts = { mine: 0, theirs: 0 };
  try { [list, counts] = await Promise.all([api.nyWishes(year), api.nyWishCounts(year)]); } catch (e) { return toast("讀取失敗：" + e.message); }
  const open = taipeiDateStr() >= `${year}-01-01`;
  const mine = list.filter((w) => w.mine), theirs = list.filter((w) => !w.mine);
  const row = (w) => `<li class="nyw ${w.done ? "done" : ""}">${open ? `<button class="nyw-ck" data-ck="${w.id}" aria-label="完成">${w.done ? "✅" : "⬜"}</button>` : "<span>✨</span>"}<span class="nyw-t">${esc(w.body)}</span>${w.mine ? `<button class="del sm" data-del="${w.id}" aria-label="刪除">×</button>` : ""}</li>`;
  const done = list.filter((w) => w.done).length;
  sheet(`<h3>🎯 ${year} 新年願望</h3>
    <p class="muted small">${open ? `兩個人一起許下的願望都在這裡，做到了就打勾。${list.length ? `目前完成 ${done}/${list.length} 個。` : ""}` : `寫下明年想一起做的事。${year}/1/1 00:00 之前，兩個人都看不到對方寫了什麼，跨年那一刻一起打開。`}</p>
    <form class="row nyw-form" id="nywf" style="margin:8px 0"><input class="input" id="nywi" maxlength="60" placeholder="例如：一起去看一次日出"><button class="btn primary">許願</button></form>
    <p class="snd-h">你的願望（${mine.length}）</p><ul class="nyw-list">${mine.map(row).join("") || `<li class="muted small">還沒寫，想到什麼都可以寫</li>`}</ul>
    <p class="snd-h">${esc(pname())} 的願望（${open ? theirs.length : counts.theirs}）</p>
    ${open ? `<ul class="nyw-list">${theirs.map(row).join("") || `<li class="muted small">${esc(pname())} 還沒寫</li>`}</ul>`
      : `<div class="nyw-lock">🔒 ${counts.theirs ? `${esc(pname())} 已經寫了 ${counts.theirs} 個願望` : `${esc(pname())} 還沒寫`}<br><span class="muted small">${year}/1/1 00:00 一起打開</span></div>`}
    <button class="btn ghost wide" data-x>好</button>`, (s, close) => {
    s.querySelector("[data-x]").onclick = close;
    s.querySelector("#nywf").onsubmit = async (e) => {
      e.preventDefault(); const v = s.querySelector("#nywi").value.trim(); if (!v) return;
      try { await api.addNyWish(year, v); close(); toast("許好願了 ✨"); openNyWishes(year); } catch (er) { toast("出了點問題：" + er.message); }
    };
    s.querySelectorAll("[data-del]").forEach((b) => b.onclick = async () => { try { await api.deleteNyWish(b.dataset.del); close(); openNyWishes(year); } catch (er) { toast(er.message); } });
    s.querySelectorAll("[data-ck]").forEach((b) => b.onclick = async () => {
      const w = list.find((x) => x.id === b.dataset.ck);
      try { await api.toggleNyWish(w.id, !w.done); close(); if (!w.done) toast("🎉 又完成一個願望了！"); openNyWishes(year); } catch (er) { toast(er.message); }
    });
  });
}

async function openYearReview(y) {
  let st, wishes = [];
  try { [st, wishes] = await Promise.all([api.yearStats(y), api.nyWishes(y).catch(() => [])]); } catch (e) { return toast("讀取失敗：" + e.message); }
  const money2 = (n) => "$" + Math.round(n).toLocaleString("zh-TW");
  const moodTop = (() => { const c = {}; for (const m of st.moods) c[m] = (c[m] || 0) + 1; return Object.entries(c).sort((a, b) => b[1] - a[1])[0]; })();
  const places = [...new Set(st.trips.map((t) => t.dest).filter((d) => DEST[d]))];
  const pals = [...new Set(st.trips.map((t) => t.companion).filter((c) => COMPANION[c]))];
  const cats = {}; for (const e of st.ledger) cats[e.category] = (cats[e.category] || 0) + e.amount;
  const spent = st.ledger.reduce((a, e) => a + e.amount, 0), topCat = Object.entries(cats).sort((a, b) => b[1] - a[1])[0];
  const CATN = { food: "🍜 餐飲", grocery: "🛒 日用", home: "🏠 居家", transport: "🚗 交通", date: "💕 約會", fun: "🎬 娛樂", gift: "🎁 禮物", travel: "✈️ 旅行", health: "💊 醫療", clothes: "👕 服飾", sub: "📱 訂閱", pet: "🐾 寵物", other: "📦 其他" };
  const ann = state.couple?.anniversary, endDay = taipeiDateStr() < `${y}-12-31` ? taipeiDateStr() : `${y}-12-31`;
  const together = ann ? Math.max(0, Math.round((Date.parse(endDay) - Date.parse(ann)) / 864e5) + 1) : null;
  const stat = (icon, big, label) => `<div class="yr-stat"><span>${icon}</span><b>${big}</b><small>${label}</small></div>`;
  const wd = wishes.filter((w) => w.done).length;
  sheet(`<div class="yr"><h3>📖 ${y} 年的我們</h3>
    ${together ? `<p class="yr-lead">到 ${Number(endDay.slice(5, 7))}/${Number(endDay.slice(8))}，我們在一起第 <b>${together}</b> 天</p>` : ""}
    <div class="yr-grid">
      ${stat("📖", st.diaryMine + st.diaryTheirs, `篇交換日記<br>你 ${st.diaryMine}・${esc(pname())} ${st.diaryTheirs}`)}
      ${stat("💬", st.qaPairs, "題每日一問<br>兩個人都回答了")}
      ${stat("📸", st.snaps, "張隨拍")}
      ${stat("🧳", st.trips.length, "次一起旅行")}
      ${stat("🐷", money2(st.saved), "一起存下來的錢")}
      ${stat("🎯", st.wishesDone, "個願望清單完成")}
    </div>
    ${moodTop ? `<div class="card yr-card">今年日記裡最常出現的心情是 <b>${(() => { const m = DIARY_MOODS.find((x) => x.key === moodTop[0]); return m ? esc(m.icon + " " + m.label) : esc(moodTop[0]); })()}</b>（${moodTop[1]} 次）</div>` : ""}
    ${places.length ? `<div class="card yr-card"><b>📮 島民今年去過</b><p>${places.map((d) => esc(DEST[d].name)).join("、")}</p>${pals.length ? `<p class="muted small">路上遇見：${pals.map((c) => esc(COMPANION[c].name)).join("、")}</p>` : ""}</div>` : ""}
    ${spent ? `<div class="card yr-card"><b>🧾 共同花費 ${money2(spent)}</b>${topCat ? `<p class="muted small">花最多的是 ${CATN[topCat[0]] || "其他"}（${money2(topCat[1])}）</p>` : ""}</div>` : ""}
    ${wishes.length ? `<div class="card yr-card"><b>🎯 ${y} 新年願望完成 ${wd}/${wishes.length}</b><ul class="nyw-list">${wishes.map((w) => `<li class="nyw ${w.done ? "done" : ""}"><span>${w.done ? "✅" : "⬜"}</span><span class="nyw-t">${esc(w.body)}</span></li>`).join("")}</ul></div>` : ""}
    <p class="yr-end">謝謝這一年的每一天 ❤️</p>
    <button class="btn primary wide" data-x>收進心裡</button></div>`, (s, close) => s.querySelector("[data-x]").onclick = close);
}

// ---------- 背景聲音 ----------
setWeatherSource(() => { const me = state?.weather?.me || (state && wxOf("me")); return { kind: me?.kind || "clear", phase: phaseOf(me) }; });
onSoundChange(() => {
  const b = $("#soundBtn"); if (b) { b.textContent = soundOn() ? "🎵" : "🔇"; b.classList.toggle("on", soundOn()); }
  document.dispatchEvent(new Event("ci-sound"));
});
function openSound() {
  sheet(`<h3>🎵 背景聲音</h3>
    <p class="muted small">只在這支手機播放，聲音都是即時合成的。開著時把 app 切到背景通常也會繼續播。</p>
    <div class="snd-play"><button class="btn primary wide" id="sPlay"></button></div>
    <p class="snd-h">音樂</p><div class="snd-grid" id="sMus"></div>
    <p class="snd-h">環境聲</p><div class="snd-grid" id="sAmb"></div>
    <label class="snd-vol">🔈<input type="range" id="sVol" min="0" max="100">🔊</label>
    <button class="btn ghost wide" data-x>好</button>`, (s, close) => {
    const draw = () => {
      const c = soundCfg();
      s.querySelector("#sPlay").textContent = soundOn() ? "⏸ 暫停" : "▶ 播放";
      s.querySelector("#sMus").innerHTML = musicOptions().map((x) => `<button class="snd-opt ${(c.music === "xmas" && !musicOptions().some((m) => m.id === "xmas") ? "box" : c.music) === x.id ? "on" : ""}" data-m="${x.id}"><span>${x.emoji}</span>${x.name}</button>`).join("");
      s.querySelectorAll("[data-m]").forEach((b) => b.onclick = () => setSound({ music: b.dataset.m }));
      s.querySelector("#sAmb").innerHTML = AMBIENTS.map((x) => `<button class="snd-opt ${c.amb === x.id ? "on" : ""}" data-a="${x.id}"><span>${x.emoji}</span>${x.name}</button>`).join("");
      s.querySelector("#sVol").value = Math.round(c.vol * 100);
      s.querySelectorAll("[data-a]").forEach((b) => b.onclick = () => setSound({ amb: b.dataset.a }));
    };
    s.querySelector("#sPlay").onclick = toggleSound;
    s.querySelector("#sVol").oninput = (e) => setSound({ vol: Number(e.target.value) / 100 });
    const off = () => document.removeEventListener("ci-sound", draw);
    document.addEventListener("ci-sound", draw);
    s.querySelector("[data-x]").onclick = () => { off(); close(); };
    s.parentElement.querySelector(".sheet-backdrop").addEventListener("click", off);
    draw();
  });
}
initSound();

// ---------- 貼貼動畫：依兩人的角色挑對應的動畫（左邊是對方、右邊是自己） ----------
const HUG_SP = { rabbit: "bunny", cat: "cat", bear: "bear", dog: "dog" };
const HUG_FILES = new Set(["bunny-bunny", "cat-bear", "cat-bunny", "cat-cat", "cat-dog", "dog-bear", "dog-bunny", "dog-dog", "bear-bear", "bear-bunny"]);
function hugFile() {
  if (!state.partner) return null;
  const sp = (id) => HUG_SP[charOf(islanderOf(id)?.species).id];
  const L = sp(state.partner.id), R = sp(state.me.id);
  if (!L || !R) return null;
  if (HUG_FILES.has(`${L}-${R}`)) return { src: `hug-${L}-${R}.webp`, flip: false };
  if (HUG_FILES.has(`${R}-${L}`)) return { src: `hug-${R}-${L}.webp`, flip: true };
  return null;
}
const hugBlobs = {};
function hugBlob(src) {
  return (hugBlobs[src] ??= fetch(src).then((r) => (r.ok ? r.blob() : Promise.reject(new Error(r.status)))).catch((e) => { delete hugBlobs[src]; throw e; }));
}
function preloadHug() { const h = hugFile(); if (h) hugBlob(h.src).catch(() => {}); }
async function playHug(sc) {
  const h = hugFile();
  let url = null;
  try { if (h) url = URL.createObjectURL(await hugBlob(h.src)); } catch {}
  sc = document.querySelector(".scene") || sc; // 等待下載時畫面可能已重畫
  if (!url) { // 沒有對應動畫時，用原本的愛心效果
    sc.classList.add("hug"); flashFace("me", "shy", 3600); flashFace("partner", "shy", 3600);
    sc.insertAdjacentHTML("beforeend", `<div class="hug-hearts">${Array.from({ length: 7 }, (_, i) => `<span style="--i:${i}">${HEART}</span>`).join("")}</div>`);
    setTimeout(() => { sc.classList.remove("hug"); sc.querySelector(".hug-hearts")?.remove(); }, 3200);
    return;
  }
  hugEl?.remove();
  const el = document.createElement("div");
  el.className = "hug-anim" + (h.flip ? " flip" : "");
  el.innerHTML = `<img alt="" src="${url}">`;
  el.querySelector("img").onerror = function () { this.onerror = null; this.src = h.src; }; // 有些環境不給用 blob 網址
  hugEl = el;
  sc.classList.add("hugging"); sc.append(el);
  setTimeout(() => el.classList.add("out"), 5000);
  setTimeout(() => {
    el.remove(); URL.revokeObjectURL(url);
    if (hugEl === el) { hugEl = null; document.querySelector(".scene")?.classList.remove("hugging"); flashFace("me", "shy", 4000); flashFace("partner", "shy", 4000); }
  }, 5600);
}
let hugEl = null;
// 播放途中畫面重畫（對方的即時更新）時，把動畫搬到新的場景裡繼續播
function reattachHug() {
  const sc = document.querySelector(".scene");
  if (!hugEl || !sc || sc.contains(hugEl)) return;
  sc.classList.add("hugging"); sc.append(hugEl);
}

// ---------- 照片：預覽圖放 Supabase、原圖備份到雲端硬碟 ----------
async function preparePhoto(file) {
  if (driveOn()) return { preview: await compress(file, 720, 0.72), original: await compress(file, 2560, 0.9) };
  return { preview: await compress(file, api.mode === "demo" ? 720 : 1440), original: null };
}
const flushDrive = () => flushOriginals((k, r, id) => api.setOriginal(k, r, id), (n) => toast(`☁️ ${n} 張原圖已備份到雲端硬碟`));
async function queueOriginal(kind, ref, blob) {
  if (!blob || !ref) return;
  await enqueueOriginal(kind, ref, blob, `${kind}-${taipeiDateStr()}-${String(ref).slice(0, 8)}.jpg`);
  flushDrive();
}
// 點任何一張照片：先顯示預覽圖，有原圖就換成清晰版並可下載
document.addEventListener("click", async (ev) => {
  const img = ev.target.closest?.("img.ph");
  if (!img) return;
  const orig = img.dataset.orig;
  sheet(`<div class="viewer"><img id="vimg" src="${esc(img.src)}" alt=""><p class="muted small center" id="vnote">${orig && driveOn() ? "正在從雲端硬碟拿原圖…" : orig ? "原圖在雲端硬碟（到「我們」設定後就能看）" : "這張還沒有原圖備份"}</p>
    <div class="row"><button class="btn ghost" data-x>關閉</button>${orig && driveOn() ? `<a class="btn primary hidden" id="vdl" download="island-photo.jpg">下載原圖</a>` : ""}</div></div>`, async (s, close) => {
    s.querySelector("[data-x]").onclick = close;
    if (!(orig && driveOn())) return;
    try {
      const url = await driveGet(orig);
      s.querySelector("#vimg").src = url;
      s.querySelector("#vnote").textContent = "原圖";
      const a = s.querySelector("#vdl"); a.href = url; a.classList.remove("hidden");
    } catch (e) { s.querySelector("#vnote").textContent = "原圖暫時拿不到（" + e.message + "），先看預覽圖"; }
  });
});
// 把舊照片的原圖補傳到雲端硬碟，並把 Supabase 裡的檔案換成小預覽圖
async function tidyOldPhotos(btn) {
  const rows = await api.myPhotosToTidy();
  if (!rows.length) return toast("你的照片都已經備份好了 ✓");
  btn.disabled = true;
  let ok = 0;
  for (const r of rows) {
    btn.textContent = `整理中 ${ok + 1}/${rows.length}…`;
    try {
      const blob = await api.fetchStored(r.path);
      const id = await driveUpload(blob, `${r.kind}-old-${String(r.id).slice(0, 8)}.jpg`);
      await api.setOriginal(r.kind, r.id, id);
      await api.replaceStored(r.path, await compress(blob, 720, 0.72));
      ok++;
    } catch (e) { toast(`第 ${ok + 1} 張沒成功：${e.message}，之後可以再按一次`); break; }
  }
  btn.disabled = false; btn.textContent = "整理我的舊照片";
  if (ok) toast(`☁️ 整理好 ${ok} 張舊照片`);
}

// ---------- 雙人同框特效 ----------
const HEART = `<svg viewBox="0 0 20 18"><path d="M10 17 C-6 7 2 -4 10 4 C18 -4 26 7 10 17 Z" fill="#E2A99B" stroke="#C87A68" stroke-width="1.2"/></svg>`;
const SPARKLE = `<svg viewBox="0 0 20 20"><path d="M10 0 L12 8 L20 10 L12 12 L10 20 L8 12 L0 10 L8 8 Z" fill="#D9A76E"/></svg>`;
function effectHTML(r) {
  const n = { hearts: 6, cheers: 6, fireflies: 14, snow: 26, sparks: 12 }[r.effect] || 6;
  const parts = Array.from({ length: n }, (_, i) => {
    const x = (i * 37 + 11) % 100, delay = ((i * 0.47) % 3).toFixed(2), dur = (3 + (i % 4) * 0.7).toFixed(1);
    const inner = r.effect === "hearts" ? HEART : r.effect === "cheers" ? SPARKLE : "";
    return `<span style="--x:${x}%;--d:${delay}s;--t:${dur}s;--i:${i}">${inner}</span>`;
  }).join("");
  return `<div class="fx fx-${r.effect}" aria-hidden="true">${parts}</div><div class="reso-caption">${esc(r.text)}</div>`;
}

// ---------- 狀態 + 心情自動穿搭 ----------
async function setStatus(emoji, text, mood) {
  await api.setStatus(emoji, text, mood);
  const mine = islanderOf(state.me.id);
  if (!mine.auto_mood) return;
  let next = mood ? applyMood(mine.outfit, mood, state.unlocks) : { ...mine.outfit };
  if (!mood && next._moodBase) { delete next.base; delete next._moodBase; }
  if (JSON.stringify(next) !== JSON.stringify(mine.outfit)) {
    await api.dressSelf({ outfit: next });
    toast(`${mine.name} 換上了「${MOOD_PRESETS[normalizeMood(mood)]?.label || "日常"}」的打扮`);
  }
}
function openStatus() {
  const mine = islanderOf(state.me.id);
  const curFace = mine.outfit?._face || "auto";
  const faceChip = (k, label, face) => `<button class="face-chip ${curFace === k ? "on" : ""}" data-f="${k}">${avatarSVG(mine.species, mine.variant, {}, null, { withScene: false, face, view: "42 34 116 100" })}<span>${label}</span></button>`;
  sheet(`<h3>現在的你</h3>
    <div class="field-label">表情<span class="muted small">（選「自動」會跟著心情變）</span></div>
    <div class="face-row">${faceChip("auto", "自動", null)}${Object.entries(FACES).map(([k, n]) => faceChip(k, n, k)).join("")}</div>
    <div class="field-label">心情${mine.auto_mood ? "（會自動換上對應穿搭）" : ""}</div>
    <div class="status-grid">${Object.entries(MOOD_PRESETS).map(([k, m]) => `<button class="chip" data-m="${k}">${m.emoji} ${m.text}</button>`).join("")}</div>
    <div class="field-label">其他</div>
    <div class="status-grid">${EXTRA_STATUSES.map(([e, t]) => `<button class="chip" data-e="${e}" data-t="${t}">${e} ${t}</button>`).join("")}</div>
    <div class="row"><input class="input" id="ce" maxlength="2" placeholder="😊" style="width:56px"><input class="input" id="ct" maxlength="16" placeholder="自訂一句話"><button class="btn primary" id="cs">好</button></div>`,
  (s, close) => {
    s.querySelectorAll(".chip[data-m]").forEach((b) => b.onclick = () => { const m = MOOD_PRESETS[b.dataset.m]; close(); act(() => setStatus(m.emoji, m.text, b.dataset.m)); });
    s.querySelectorAll("[data-f]").forEach((b) => b.onclick = () => {
      const outfit = { ...mine.outfit };
      if (b.dataset.f === "auto") delete outfit._face; else outfit._face = b.dataset.f;
      close(); act(() => api.dressSelf({ outfit }), b.dataset.f === "auto" ? "表情會跟著心情變 ✨" : `換成「${FACES[b.dataset.f]}」的表情了`);
    });
    s.querySelectorAll(".chip[data-e]").forEach((b) => b.onclick = () => { close(); act(() => setStatus(b.dataset.e, b.dataset.t, null)); });
    s.querySelector("#cs").onclick = () => {
      const t = s.querySelector("#ct").value.trim(); if (!t) return;
      close(); act(() => setStatus(s.querySelector("#ce").value.trim() || "💬", t, null));
    };
  });
}

// ---------- 衣櫃（自己 / 幫對方）----------
function openWardrobe(who) {
  const isSelf = who === "self";
  const target = isSelf ? islanderOf(state.me.id) : islanderOf(state.partner.id);
  const used = !isSelf && islanderOf(state.me.id).gifted_on === taipeiDateStr();
  const d = { outfit: { ...target.outfit }, species: charOf(target.species).id, variant: target.variant || "default", auto: target.auto_mood !== false };
  const mood = moodOf(target.owner_id);
  let slotTab = "preset", themeTab = "all", page = 0;
  const PER = 12;

  sheet(`<h3>${isSelf ? "我的衣櫃" : `幫 ${esc(target.name)} 挑今天的穿搭`}</h3>
    <div class="ward-preview"></div>
    ${isSelf ? `<div class="char-row"></div><div class="variant-row"></div>` : ""}
    ${used ? `<div class="notice">今天已經幫 ${esc(pname())} 挑過一次了，明天再來 🌙<br><span class="muted small">你還是可以逛逛衣櫃</span></div>` : ""}
    <div class="seg wseg">${SLOT_TABS.map((t) => `<button data-s="${t.key}">${t.label}</button>`).join("")}</div>
    <div class="theme-row">${THEME_TABS.map((t) => `<button class="tchip" data-t="${t.key}">${t.label}</button>`).join("")}</div>
    <div class="closet"></div>
    <div class="pager"></div>
    ${isSelf ? `<label class="switch"><input type="checkbox" id="auto" ${d.auto ? "checked" : ""}> 狀態自動換裝<span class="muted small">切換心情時自動換頭飾、手持與底座；手動穿上的衣服會保留</span></label>` : ""}
    <div class="row sticky-row"><button class="btn ghost" data-x>算了</button>
      <button class="btn primary" data-ok ${used ? "disabled" : ""}>${isSelf ? "穿上並同步" : "送給他 🎁"}</button></div>`,
  (s, close) => {
    const drawChars = () => {
      if (!isSelf) return;
      s.querySelector(".char-row").innerHTML = Object.values(BASE_CHARACTERS).map((c) =>
        `<button class="char-chip ${c.id === d.species ? "on" : ""}" data-c="${c.id}">${avatarSVG(c.id, c.id === d.species ? d.variant : "default", {}, null, { withScene: false, size: 54 })}<span>${c.name}</span></button>`).join("");
      const ch = BASE_CHARACTERS[d.species];
      const vs = Object.entries(ch.variants);
      s.querySelector(".variant-row").innerHTML = (vs.length > 1 ? vs.map(([k, v]) =>
        `<button class="item ${k === d.variant ? "on" : ""}" data-v="${k}">${v.name}</button>`).join("") : "") + `<span class="muted small">${esc(ch.en)}・${esc(ch.note)}</span>`;
      s.querySelectorAll("[data-c]").forEach((b) => b.onclick = () => { d.species = b.dataset.c; d.variant = "default"; draw(); });
      s.querySelectorAll("[data-v]").forEach((b) => b.onclick = () => { d.variant = b.dataset.v; draw(); });
    };
    const draw = () => {
      s.querySelector(".ward-preview").innerHTML = avatarSVG(d.species, d.variant, d.outfit, mood, { withScene: true });
      drawChars();
      s.querySelectorAll(".wseg button").forEach((b) => b.classList.toggle("on", b.dataset.s === slotTab));
      s.querySelectorAll(".tchip").forEach((b) => b.classList.toggle("on", b.dataset.t === themeTab));
      s.querySelector(".theme-row").style.display = slotTab === "preset" ? "none" : "";
      if (slotTab === "preset") {
        s.querySelector(".pager").innerHTML = "";
        s.querySelector(".closet").innerHTML = `<div class="closet-grid">${PRESET_OUTFITS.map((p) => {
          const ok = presetUnlocked(p, state.unlocks), on = d.outfit._preset === p.id;
          return `<button class="cell ${on ? "on" : ""} ${ok ? "" : "locked"}" data-p="${p.id}"><div class="orb t-daily">${avatarSVG(d.species, d.variant, p.items, null, { withScene: false })}${ok ? "" : `<span class="lock">🔒</span>`}</div>
            <div class="nm">${esc(p.name)}</div><div class="ctag">${esc(p.en)}</div></button>`;
        }).join("")}</div><p class="muted small center">一鍵換上整套，四隻角色都能穿</p>`;
        s.querySelectorAll(".cell[data-p]").forEach((b) => b.onclick = () => {
          const p = PRESET[b.dataset.p];
          if (!presetUnlocked(p, state.unlocks)) {
            const miss = Object.values(p.items).filter((id) => !isUnlocked(id, state.unlocks)).map((id) => ITEM[id].name);
            return toast(`🔒 還差：${miss.join("、")}`);
          }
          d.outfit = { ...p.items, _preset: p.id };
          if (p.items.outfit) d.outfit._manualOutfit = true;
          draw();
        });
        return;
      }
      const slots = SLOT_TABS.find((t) => t.key === slotTab).slots;
      const list = ACCESSORIES.filter((i) => slots.includes(i.slot) && (themeTab === "all" || i.tab === themeTab));
      const pages = Math.max(1, Math.ceil(list.length / PER));
      page = Math.min(page, pages - 1);
      const shown = list.slice(page * PER, page * PER + PER);
      s.querySelector(".closet").innerHTML = shown.length ? `<div class="closet-grid">${shown.map((it) => {
        const ok = isUnlocked(it.id, state.unlocks);
        const on = d.outfit[it.slot] === it.id || (it.slot === "scene" && !d.outfit.scene && it.id === "scene_meadow");
        const memo = ok && tagOf(it.id);
        return `<button class="cell ${on ? "on" : ""} ${ok ? "" : "locked"}" data-id="${it.id}" aria-label="${esc(it.name)}">
          <div class="orb t-${it.tab}">${itemThumb(it.id)}${ok ? "" : `<span class="lock">🔒</span>`}</div>
          <div class="nm">${esc(it.name)}</div>
          <div class="ctag">${esc(memo ? "🏷 " + memo : it.tag)}</div></button>`;
      }).join("")}</div>` : `<p class="muted small center">這一類還沒有配件</p>`;
      s.querySelector(".pager").innerHTML = pages > 1 ? `<button class="pg" data-p="-1" ${page === 0 ? "disabled" : ""}>‹</button>${Array.from({ length: pages }, (_, i) => `<span class="dot ${i === page ? "on" : ""}"></span>`).join("")}<button class="pg" data-p="1" ${page === pages - 1 ? "disabled" : ""}>›</button>` : "";
      s.querySelectorAll(".pg").forEach((b) => b.onclick = () => { page += Number(b.dataset.p); draw(); });
      s.querySelectorAll(".cell").forEach((b) => b.onclick = () => {
        const it = ITEM[b.dataset.id];
        if (!isUnlocked(it.id, state.unlocks)) return toast(`🔒 ${it.name}：${it.hint}`);
        if (d.outfit[it.slot] === it.id) delete d.outfit[it.slot]; else d.outfit[it.slot] = it.id;
        delete d.outfit._preset;
        if (it.slot === "base") delete d.outfit._moodBase;
        draw();
      });
    };
    s.querySelectorAll(".wseg button").forEach((b) => b.onclick = () => { slotTab = b.dataset.s; page = 0; draw(); });
    s.querySelectorAll(".tchip").forEach((b) => b.onclick = () => { themeTab = b.dataset.t; page = 0; draw(); });
    draw();
    s.querySelector("[data-x]").onclick = close;
    s.querySelector("[data-ok]").onclick = () => {
      const outfit = { ...d.outfit };
      // 手動穿上衣服 → 心情自動換裝不會覆蓋它
      if (outfit.outfit) { if (outfit.outfit !== target.outfit.outfit || !isSelf) outfit._manualOutfit = true; } else delete outfit._manualOutfit;
      close();
      if (isSelf) {
        const auto = s.querySelector("#auto").checked;
        act(() => api.dressSelf({ outfit, species: d.species, variant: d.variant, auto_mood: auto }), "換好了，已同步 ✨");
      } else act(() => api.dressPartner(outfit), `新穿搭送給 ${pname()} 了 🎁`);
    };
  });
}

// ---------- 今日一問 ----------
// 今日一問（放在「日記 → 今天」最上面）
function questionCard() {
  const q = state.today, pn = esc(pname());
  if (!q) return `<div class="card">題目準備中…</div>`;
  let body;
  if (!q.i_answered) {
    body = `<textarea id="ans" class="input" rows="3" maxlength="300" placeholder="寫下你的回答，${pn} 也回答後才會同時揭曉"></textarea>
      <button class="btn primary" id="send">封好信封送出 ✉️</button>
      <p class="muted small">${q.answered_count > 0 ? `${pn} 已經回答了，正在等你 💭` : "題目不會過期，想好再寫也沒關係。"}</p>`;
  } else if (q.theirs == null) {
    body = `<div class="ans mine"><b>你的回答</b><p>${esc(q.mine)}</p></div><div class="ans covered">🂠<p>${pn} 的卡片還蓋著，等他寫完就會同時翻開</p></div>`;
  } else {
    body = `<div class="reveal"><div class="ans mine"><b>你</b><p>${esc(q.mine)}</p></div><div class="ans theirs"><b>${pn}</b><p>${esc(q.theirs)}</p></div></div>`;
  }
  const next = [1, 3, 7, 15, 30].find((n) => n > state.qaPairs);
  return `<div class="card qcard"><div class="qlabel">💭 今日一問<span class="muted small">一起完成 ${state.qaPairs} 題${next ? `・再 ${next - state.qaPairs} 題解鎖新配件` : ""}</span></div><div class="qtext">${esc(q.text)}</div>${body}</div>`;
}
function bindQuestion(root) {
  root.querySelector("#send")?.addEventListener("click", () => {
    const t = root.querySelector("#ans").value.trim(); if (!t) return toast("先寫一點點再送出吧");
    act(() => api.answer(state.today.id, t), "送出了！");
  });
}
const ctx = {
  get api() { return api; }, get state() { return state; },
  esc, sheet, toast, act, compress, pname, questionCard, bindQuestion, preparePhoto, queueOriginal,
  drawTimeline: (box) => drawTimeline(box), drawWishes: (box) => drawWishes(box),
};

// ---------- 回憶 + 願望清單 ----------
async function renderMemories(v) {
  v.innerHTML = `<header class="topbar"><div class="seg mseg"><button data-m="timeline" class="${memTab === "timeline" ? "on" : ""}">回憶</button><button data-m="wishes" class="${memTab === "wishes" ? "on" : ""}">願望清單</button></div></header><div id="mbody" class="muted pad">翻找郵筒中…</div>`;
  v.querySelectorAll(".mseg button").forEach((b) => b.onclick = () => { memTab = b.dataset.m; render(); });
  const box = $("#mbody");
  if (memTab === "cal") memTab = "timeline";
  try { memTab === "timeline" ? await drawTimeline(box) : await drawWishes(box); }
  catch (e) { box.textContent = "讀取失敗：" + e.message; }
}
// 回憶分類：全部／隨拍／每日一問／交換日記／明信片
const MEM_KINDS = [["all", "全部"], ["snap", "📷 隨拍"], ["qa", "💬 每日一問"], ["diary", "📖 日記"], ["postcard", "📮 明信片"], ["trophy", "🏆 打怪"]];
let memKind = "all";
async function drawTimeline(box, cached) {
  const all = cached || await api.memories(), pn = esc(pname());
  const items = memKind === "all" ? all : all.filter((it) => it.type === memKind);
  const kname = MEM_KINDS.find(([k]) => k === memKind)?.[1] || "";
  box.className = "timeline";
  box.innerHTML = `<div class="mem-kinds">${MEM_KINDS.map(([k, l]) => `<button data-kind="${k}" class="${memKind === k ? "on" : ""}">${l}</button>`).join("")}</div>` + (items.length ? items.map((it) => it.type === "trophy" ? trophyMemoryHTML(it, esc, tpDate, memActs(it)).replace('<article class="card mem">', `<article class="card mem" data-mkind="trophy" data-ref="${esc(it.id)}">`) : it.type === "diary" ? diaryMemoryHTML(it, ctx) : it.type === "postcard" ? `<article class="card mem" data-mkind="postcard" data-ref="${esc(it.id)}"><time>${esc(tpDate(it.at))}・📮 旅行明信片</time>${postcardHTML(it.dest, pcWho(it), tpDate(it.at), esc, it.companion, it.id)}${it.souvenir && ITEM[it.souvenir] ? `<p class="muted small">帶回來的紀念品：${esc(ITEM[it.souvenir].name)}</p>` : ""}${it.bonus ? `<p class="muted small">旅途默契回饋 +${it.bonus} 🍃</p>` : ""}${memActs(it)}</article>` : it.type === "qa" ? `
    <article class="card mem"><time>${esc(String(it.at).slice(0, 10))}</time><div class="qtext small-q">${esc(it.question)}</div>
      <p><b>你：</b>${esc(it.mine)}</p>${it.theirs ? `<p><b>${pn}：</b>${esc(it.theirs)}</p>` : `<p class="muted">等待揭曉中…</p>`}</article>` : `
    <article class="card mem snap"><time>${esc(tpDate(it.at))}・${it.mine ? "你拍的" : pn + " 拍的"}</time>
      <img class="ph" loading="lazy" src="${esc(it.url)}" data-orig="${esc(it.original || "")}" alt="">${it.caption ? `<p>${esc(it.caption)}</p>` : ""}</article>`).join("")
    : `<div class="card muted">${memKind === "all" ? "還沒有回憶，從今日一問、交換日記或一張隨拍開始吧。" : `還沒有${esc(kname.replace(/^\S+\s/, ""))}的回憶。`}</div>`);
  box.querySelectorAll("[data-kind]").forEach((b) => b.onclick = () => { memKind = b.dataset.kind; drawTimeline(box, all); box.scrollIntoView({ block: "start" }); });
  box.querySelectorAll("[data-pcsave],[data-memsave]").forEach((b) => b.onclick = () => savePostcard(b.closest(".mem")));
  box.querySelectorAll("[data-memcloud]").forEach((b) => b.onclick = () => cloudMemory(b.closest(".mem"), b));
  box.querySelectorAll("[data-memdel]").forEach((b) => b.onclick = () => deletePostcard(b.closest(".mem")));
}
async function drawWishes(box) {
  const wishes = await api.wishes();
  const cat = (k) => WISH_CATEGORIES.find((c) => c.key === k) || WISH_CATEGORIES.at(-1);
  box.className = "";
  const nyY = nyInfo().on ? nyInfo().year : Number(taipeiDateStr().slice(0, 4)), revY = taipeiDateStr().slice(5) >= "12-29" ? nyY - 1 : Number(taipeiDateStr().slice(0, 4)) - 1;
  box.innerHTML = `<div class="ny-banner in-mem"><button id="nyWishM">🎯 ${nyY} 新年願望</button><button id="nyRevM">📖 ${revY} 年回顧</button></div>
    <form class="card form" id="wf"><div class="row" style="margin:0"><input class="input" name="title" required maxlength="30" placeholder="想一起做的事，例如：看新上映的動畫"></div>
      <div class="row" style="margin:0"><select class="input" name="cat">${WISH_CATEGORIES.map((c) => `<option value="${c.key}">${c.icon} ${c.label}</option>`).join("")}</select><button class="btn primary">加入</button></div></form>
    ${wishes.map((w) => {
      const c = cat(w.category), rewards = ACCESSORIES.filter((i) => i.unlock.type === "wish" && i.unlock.cat === w.category).map((i) => i.name);
      return `<div class="card wish ${w.done_at ? "done" : ""}">
        <button class="check" data-done="${w.id}" ${w.done_at ? "disabled" : ""} aria-label="完成">${w.done_at ? "✓" : ""}</button>
        <div class="wbody"><div>${c.icon} ${esc(w.title)}</div>
          <div class="muted small">${w.done_at ? `${esc(tpDate(w.done_at))} 完成` : rewards.length ? `完成可解鎖：${rewards.join("、")}` : c.label}</div></div>
        ${w.done_at ? "" : `<button class="del" data-del="${w.id}" aria-label="刪除">×</button>`}</div>`;
    }).join("") || `<div class="card muted">還沒有願望，寫下第一個吧。</div>`}`;
  $("#nyWishM").onclick = () => openNyWishes(nyY);
  $("#nyRevM").onclick = () => openYearReview(revY);
  const f = $("#wf");
  f.onsubmit = (e) => { e.preventDefault(); act(() => api.addWish(f.title.value.trim(), f.cat.value), "加進願望清單了"); };
  box.querySelectorAll("[data-del]").forEach((b) => b.onclick = () => act(() => api.deleteWish(b.dataset.del)));
  box.querySelectorAll("[data-done]").forEach((b) => b.onclick = () => {
    const w = wishes.find((x) => x.id === b.dataset.done), list = wishUnlocks(w.category, w.title, taipeiDateStr());
    const fresh = list.filter((u) => !state.unlocks.some((x) => x.item_id === u.item_id));
    sheet(`<h3>完成「${esc(w.title)}」了嗎？</h3>
      <p class="muted">${fresh.length ? `衣櫃會新增：${fresh.map((u) => ITEM[u.item_id].name).join("、")}，並記下這次約會當作配件回憶。` : "會記進願望清單的完成紀錄。"}</p>
      <div class="row"><button class="btn ghost" data-x>還沒</button><button class="btn primary" data-ok>完成了 🎉</button></div>`, (s, close) => {
      s.querySelector("[data-x]").onclick = close;
      s.querySelector("[data-ok]").onclick = () => { close(); act(async () => { await api.completeWish(w.id); await api.unlock(fresh); },
        fresh.length ? `🎁 衣櫃新增：${fresh.map((u) => ITEM[u.item_id].name).join("、")}` : "完成了！"); };
    });
  });
}

// ---------- 我們 ----------
function renderUs(v) {
  const mineI = islanderOf(state.me.id);
  const tags = [...state.unlocks].sort((a, b) => (b.unlocked_at > a.unlocked_at ? 1 : -1)).slice(0, 30);
  v.innerHTML = `<header class="topbar"><div class="days">我們</div></header>
  <div class="card form">
    <label>我的暱稱<input class="input" id="nm" value="${esc(state.me.name)}" maxlength="12"></label>
    <label>我的角色名字<input class="input" id="iname" value="${esc(mineI.name)}" maxlength="8"></label>
    <label>在一起的日子<input class="input" id="anniv" type="date" value="${esc(state.couple.anniversary || "")}"></label>
    <button class="btn primary" id="saveUs">儲存</button>
  </div>
  ${!state.partner ? `<div class="card"><b>邀請另一半</b><p class="code">${esc(state.couple.invite_code)}</p><p class="muted small">請他註冊後選「我有邀請碼」輸入這 6 碼。</p></div>` : ""}
  <div class="card"><b>配件回憶</b><p class="muted small">衣櫃收藏 ${unlockedCount()}/${ACCESSORIES.length}・兩人共用</p>
    ${tags.length ? `<ul class="tags">${tags.map((u) => `<li><span class="tthumb">${itemThumb(u.item_id)}</span><span><b>${esc(ITEM[u.item_id]?.name || u.item_id)}</b><br><span class="muted small">${esc(u.memory_tag)}</span></span></li>`).join("")}</ul>`
      : `<p class="muted small">一起完成每日一問、勾掉願望清單、或在節日打開小島，就會收到新配件。</p>`}</div>
  <div class="card form notif-card"><b>🔔 手機通知</b>
    <p class="muted small" id="pushInfo">${api.mode === "demo" ? "示範模式不能開通知，正式版才可以。" : "檢查中…"}</p>
    <p class="muted small">開啟後，小島關著也會收到通知：對方戳你、回答今日一問、寫好日記、在日記留言、換了狀態、送島民出門旅行、選好旅途小選擇，還有明信片寄到的時候。兩支手機要各自開啟。</p>
    ${api.mode === "demo" ? "" : `<div class="row" style="margin:0"><button class="btn primary" id="pushOn">開啟通知</button><button class="btn" id="pushTest">傳一則測試</button></div><button class="btn ghost hidden" id="pushOff">關閉這支手機的通知</button>`}
  </div>
  <div class="card form drive-card"><b>☁️ 照片原圖備份到 Google 雲端硬碟</b>
    <p class="muted small">${driveOn() ? "已連接：新照片的原圖會自動存進雲端硬碟，小島裡只放小預覽圖。" : "還沒設定：照片目前全部存在 Supabase。照著設定說明部署 Apps Script，把網址和密鑰貼在這裡（兩個人只要一個人設定）。"}</p>
    <label>Apps Script 網址<input class="input" id="durl" value="${esc(state.settings?.drive_url || "")}" placeholder="https://script.google.com/macros/s/…/exec"></label>
    <label>密鑰<input class="input" id="dkey" value="${esc(state.settings?.drive_key || "")}" placeholder="執行 setup 後記錄裡的那串字"></label>
    <div class="row" style="margin:0"><button class="btn" id="dtest">測試連線</button><button class="btn primary" id="dsave">儲存</button></div>
    ${driveOn() ? `<button class="btn ghost" id="dtidy">整理我的舊照片</button><p class="muted small">把你以前上傳的照片補一份到雲端硬碟，並把小島裡的檔案換成小預覽圖、騰出空間。兩個人各自按一次。</p>` : ""}
  </div>
  <div class="card small"><b>小提示</b><p>在 Chrome 選單點「加到主畫面」，就能像 App 一樣從桌面打開。</p>
    <p class="muted">版本 ${window.APP_VERSION}・${api.mode === "demo" ? "示範模式（資料只存在這支手機）" : "已連線同步"}</p>
    <button class="btn ghost sm" id="diagBtn">🩺 診斷紀錄</button></div>
  ${api.mode === "demo" ? `<div class="row pad"><button class="btn" id="sw">切換身分</button><button class="btn ghost" id="rs">重設示範資料</button></div>`
    : `<div class="card form acct"><b>🔐 登入帳號</b>
        <p class="small">目前的 Email：<span id="curEmail" class="muted">讀取中…</span></p><p class="small muted" id="pendEmail"></p>
        <div class="row" style="margin:0"><button class="btn" id="chEmail">更換 Email</button><button class="btn" id="chPw">修改密碼</button></div></div>
      <div class="pad"><button class="btn ghost" id="out">登出</button></div>`}`;
  $("#diagBtn").onclick = () => {
    let a = []; try { a = JSON.parse(localStorage.getItem("ci_diag") || "[]"); } catch {}
    const txt = a.length ? a.map((x) => `${x.t.slice(5, 16).replace("T", " ")} v${x.v} [${x.kind}] ${x.tab || ""} ${x.msg}`).join("\n") : "目前沒有紀錄";
    sheet(`<h3>🩺 診斷紀錄</h3><p class="muted small">App 出錯、閃退重開的時候會記在這支手機。遇到問題時複製給 Claude 看。</p><pre class="diag">${esc(txt)}</pre>
      <div class="row"><button class="btn ghost" data-clr>清除</button><button class="btn primary" data-cp>複製</button></div>`, (sh, close) => {
      sh.querySelector("[data-cp]").onclick = async () => { try { await navigator.clipboard.writeText(`雙人小島 v${window.APP_VERSION}\n${navigator.userAgent}\n${txt}`); toast("複製好了"); } catch { toast("複製失敗，可以長按選取文字"); } };
      sh.querySelector("[data-clr]").onclick = () => { try { localStorage.removeItem("ci_diag"); } catch {} close(); toast("清掉了"); };
    });
  };
  $("#saveUs").onclick = () => act(async () => {
    const nm = $("#nm").value.trim(), iname = $("#iname").value.trim(), an = $("#anniv").value;
    if (nm && nm !== state.me.name) await api.setMyName(nm);
    if (iname && iname !== mineI.name) await api.renameMine(iname);
    if (an !== (state.couple.anniversary || "")) await api.setAnniversary(an);
  }, "已儲存");
  $("#sw")?.addEventListener("click", () => { api.switchUser(); refresh(); });
  $("#rs")?.addEventListener("click", () => sheet(`<h3>清空示範資料？</h3><p class="muted">回到一開始的範例內容。</p>
    <div class="row"><button class="btn ghost" data-x>取消</button><button class="btn primary" data-ok>清空</button></div>`,
    (s, close) => { s.querySelector("[data-x]").onclick = close; s.querySelector("[data-ok]").onclick = () => api.reset(); }));
  $("#out")?.addEventListener("click", () => api.signOut());
  if ($("#pushOn")) {
    const showPush = async () => {
      const info = $("#pushInfo"); if (!info) return;
      if (!pushSupported()) { info.textContent = "這個瀏覽器不支援通知：請用 Android 的 Chrome 打開，最好先「加到主畫面」。"; $("#pushOn").disabled = true; return; }
      const sub = await currentSub().catch(() => null), perm = pushPermission();
      info.textContent = sub && perm === "granted" ? "✓ 這支手機已開啟通知" : perm === "denied" ? "通知被封鎖了：到 Chrome 的網站設定把「通知」改成允許，再按一次開啟。" : "這支手機還沒開啟通知";
      $("#pushOn").textContent = sub ? "重新連接通知" : "開啟通知";
      $("#pushOff").classList.toggle("hidden", !sub);
    };
    showPush();
    $("#pushOn").onclick = async () => { try { await enablePush(api); toast("🔔 通知開好了，按「傳一則測試」試試看"); } catch (e) { toast(e.message, 5000); } showPush(); };
    $("#pushTest").onclick = async () => {
      if (!(await currentSub().catch(() => null))) return toast("先按「開啟通知」");
      try { await api.notify("test"); toast("測試通知送出了，幾秒內手機上方會跳出來"); } catch (e) { toast("送不出去：" + (e.message || e), 10000); }
    };
    $("#pushOff").onclick = async () => { try { await disablePush(api); toast("這支手機不會再收到通知了"); } catch (e) { toast(e.message); } showPush(); };
  }
  if ($("#curEmail")) {
    api.myEmail().then((e) => { const x = $("#curEmail"); if (x) x.textContent = e; });
    api.pendingEmail().then((e) => { const x = $("#pendEmail"); if (x && e) x.textContent = `等待確認中：${e}（到信箱點確認連結後才會換成這個）`; });
  }
  $("#chEmail")?.addEventListener("click", () => sheet(`<h3>更換登入 Email</h3>
      <p class="muted small">Supabase 會寄確認信到新的信箱（通常舊信箱也會收到一封）。點完確認連結之前，還是用原本的 Email 登入；確認後就改用新的 Email，密碼不變，小島的資料都不會動。</p>
      <input class="input" id="ne" type="email" autocomplete="email" placeholder="新的 Email">
      <div class="row"><button class="btn ghost" data-x>取消</button><button class="btn primary" data-ok>寄出確認信</button></div>`, (s, close) => {
    s.querySelector("[data-x]").onclick = close;
    s.querySelector("[data-ok]").onclick = async () => {
      const e = s.querySelector("#ne").value.trim();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) return toast("Email 格式看起來不太對");
      try { const r = await api.changeEmail(e); close(); toast(r === "done" ? `已經換成 ${e}，下次用新的 Email 登入` : `確認信寄出了，到 ${e} 的信箱點連結就完成（也看看舊信箱）`, 6000); render(); }
      catch (err) { toast("沒換成功：" + err.message); }
    };
  }));
  $("#chPw")?.addEventListener("click", () => sheet(`<h3>修改密碼</h3>
      <input class="input" id="np" type="password" autocomplete="new-password" minlength="6" placeholder="新密碼（至少 6 個字）">
      <input class="input" id="np2" type="password" autocomplete="new-password" placeholder="再輸入一次" style="margin-top:8px">
      <div class="row"><button class="btn ghost" data-x>取消</button><button class="btn primary" data-ok>更新密碼</button></div>`, (s, close) => {
    s.querySelector("[data-x]").onclick = close;
    s.querySelector("[data-ok]").onclick = async () => {
      const a = s.querySelector("#np").value, b = s.querySelector("#np2").value;
      if (a.length < 6) return toast("密碼至少 6 個字"); if (a !== b) return toast("兩次輸入的不一樣");
      try { await api.changePassword(a); close(); toast("密碼改好了，下次用新密碼登入"); } catch (err) { toast("沒改成功：" + err.message); }
    };
  }));
  $("#dtest").onclick = async () => {
    const b = $("#dtest"); b.disabled = true; b.textContent = "連線中…";
    try { const r = await drivePing($("#durl").value, $("#dkey").value); toast(`✓ 連上了：${r.folder}`); }
    catch (e) { toast("連不上：" + e.message); } finally { b.disabled = false; b.textContent = "測試連線"; }
  };
  $("#dsave").onclick = () => {
    const u = $("#durl").value.trim(), k = $("#dkey").value.trim();
    if (u && !/^https:\/\/script\.google\.com\/macros\/s\/.+\/exec$/.test(u)) return toast("網址要是 https://script.google.com/macros/s/…/exec 這種格式");
    act(() => api.saveSettings(u, k), u ? "已儲存，之後的照片會備份原圖" : "已關閉雲端硬碟備份");
  };
  $("#dtidy")?.addEventListener("click", (e) => tidyOldPhotos(e.currentTarget));
}

// ---------- 通知類檢查 ----------
function giftCheck() {
  const mine = islanderOf(state.me.id);
  if (!mine || !state.partner || mine.updated_by !== state.partner.id) return;
  const k = "ci_seen_outfit_" + state.me.id;
  let seen = ""; try { seen = localStorage.getItem(k) || ""; } catch {}
  if (seen < mine.updated_at) {
    try { localStorage.setItem(k, mine.updated_at); } catch {}
    setTimeout(() => toast(`🎁 ${pname()} 幫你挑了今天的穿搭`), 600);
  }
}
let unlocking = false;
async function unlockCheck() {
  if (unlocking) return;
  const list = pendingUnlocks({ unlocked: state.unlocks, qaPairs: state.qaPairs, today: taipeiDateStr(), anniversary: state.couple.anniversary });
  if (!list.length) return;
  unlocking = true;
  try {
    await api.unlock(list);
    state = normalize(await api.load()); render();
    setTimeout(() => toast(`🎁 衣櫃新增：${list.map((u) => ITEM[u.item_id].name).join("、")}`, 4000), 300);
  } catch (e) { console.warn(e); } finally { unlocking = false; }
}

function render() {
  if (!state.couple) return renderOnboard();
  shell();
  const v = $("#view");
  ({ island: renderIsland, diary: (x) => renderDiary(x, ctx), life: (x) => renderLife(x, ctx), memories: (x) => { tab = "diary"; setDiaryTab("mem"); renderDiary(x, ctx); }, us: renderUs })[tab](v);
  reattachHug();
}
// 舊版的配件 id / 心情代號自動轉成新版
function normalize(st) {
  if (!st.couple) return st;
  st.islanders = st.islanders.map((i) => ({ ...i, outfit: normalizeOutfit(i.outfit) }));
  st.unlocks = normalizeUnlocks(st.unlocks);
  // 示範模式全部解鎖，方便試穿每一件與每一組套裝（正式模式照常要一起解鎖）
  if (api.mode === "demo") for (const it of ACCESSORIES) if (!st.unlocks.some((u) => u.item_id === it.id)) st.unlocks.push({ item_id: it.id, memory_tag: "示範模式試穿", unlocked_at: "" });
  return st;
}
// 同時只跑一次；跑的時候又有新通知，就等這次結束再補跑一次
let refreshing = null, refreshAgain = false, lastLoadSig = "";
async function refresh(opts = {}) {
  if (refreshing) { refreshAgain = true; return refreshing; }
  refreshing = (async () => { try { await refreshOnce(opts); } finally { refreshing = null; if (refreshAgain) { refreshAgain = false; setTimeout(() => refresh(), 50); } } })();
  return refreshing;
}
async function refreshOnce(opts) {
  const fresh = await api.load();
  // 資料完全沒變（例如自己剛剛的動作回音）就不重畫，避免畫面一直閃、一直重新整理
  let sig = ""; try { sig = JSON.stringify(fresh); } catch {}
  if (!opts.force && sig && sig === lastLoadSig && state?.couple) { document.dispatchEvent(new Event("ci-refresh")); return; }
  lastLoadSig = sig;
  state = normalize(fresh);
  setDrive(state.settings);
  updateWeather();
  if (driveOn()) flushDrive();
  // 正在日記或生活頁打字時，對方那邊的即時更新不要把畫面洗掉
  const typing = (tab !== "island" || cnyMode) && document.activeElement?.closest?.("#view") && document.activeElement.matches("input, textarea, select");
  houseCache = null; // 另一半改了小屋時重新讀
  if (cnyInfo().on) await ensureCny().then((m) => m.cnyLoad(api, true)).catch(() => {});
  if (!typing) render();
  if (state.couple) { preloadHug(); handlePokes(); }
  if (state.couple) { giftCheck(); unlockCheck(); xmasHello(); nyHello(); if (cnyInfo().on && CNYM) { CNYM.cnyDailyCard(cnyCtx()).catch(() => {}); CNYM.cnyEveWatch(cnyCtx()); } }
  document.dispatchEvent(new Event("ci-refresh"));
}
async function boot() {
  try {
    api ??= wrapNotify(await createApi());
    document.body.classList.toggle("demo", api.mode === "demo");
    const user = await api.session();
    if (!user) return renderAuth();
    await refresh({ force: true });
    if (!boot.subscribed) { api.subscribe(refresh, () => document.dispatchEvent(new Event("ci-cards"))); boot.subscribed = true; }
  } catch (e) {
    app.innerHTML = `<div class="center-page"><h1>連不上小島</h1><p class="muted">${esc(e.message)}</p><button class="btn primary" onclick="location.reload()">再試一次</button></div>`;
  }
}
// 診斷紀錄：最近 20 筆錯誤存在這支手機，設定頁可以複製給 Claude 看
const DIAG = "ci_diag";
function diagLog(kind, msg) {
  try { const a = JSON.parse(localStorage.getItem(DIAG) || "[]"); a.unshift({ t: new Date().toISOString(), v: window.APP_VERSION, kind, msg: String(msg).slice(0, 300), tab }); localStorage.setItem(DIAG, JSON.stringify(a.slice(0, 20))); } catch {}
}
window.addEventListener("error", (e) => diagLog("error", `${e.message} @${(e.filename || "").split("/").pop()}:${e.lineno}`));
window.addEventListener("unhandledrejection", (e) => diagLog("promise", e.reason?.message || e.reason));
try { if (sessionStorage.getItem("ci_alive")) diagLog("reload", "頁面重新載入"); sessionStorage.setItem("ci_alive", "1"); } catch {}
boot();
// 有新版時：強制抓最新檔案，新版接手後自動重新整理一次
if ("serviceWorker" in navigator && location.protocol === "https:") {
  const hadOld = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register("./sw.js", { updateViaCache: "none" }).then((r) => r.update()).catch(() => {});
  let reloaded = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => { if (hadOld && !reloaded) { reloaded = true; location.reload(); } });
}
