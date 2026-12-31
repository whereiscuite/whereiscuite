// 資料層：同一組介面，兩種實作。
const addDaysIso = (d, k) => { const t = new Date(d + "T00:00:00Z"); t.setUTCDate(t.getUTCDate() + k); return t.toISOString().slice(0, 10); };
// - 示範模式：資料存在這台手機的 localStorage，可切換兩人身分試玩。
// - 正式模式：config.js 填了 Supabase 設定後自動啟用，兩支手機即時同步。
import { QUESTIONS, taipeiDateStr, questionIndexFor, questionTextFor } from "./questions.js";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "./config.js";

const uid = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random());
const nowIso = () => new Date().toISOString();

// 回憶時間軸：把同一天的日記（自己的＋翻開的對方那頁）合成一張
function diaryDays(entries) {
  const by = {};
  for (const e of entries) (by[e.day] ??= { type: "diary", at: e.day, mine: null, theirs: null })[e.mine ? "mine" : "theirs"] = e;
  return Object.values(by);
}
export const FOOD_DEFAULTS = ["拉麵", "火鍋", "便當", "義大利麵", "壽司", "滷肉飯", "韓式炸雞", "早午餐"];
// 示範模式的範例：昨天兩人的日記、一張購物清單、晚餐選項、幾個行程
function lifeSeed(today, yesterday) {
  const d = (n) => taipeiDateStr(new Date(Date.now() + n * 864e5));
  const e1 = uid(), shop = uid(), food = uid();
  return {
    diary: [
      { id: e1, author: "b", day: yesterday, mood: "tired", body: "今天值班好長，回家看到你留的便當，整個人被救回來了。", photo: null, updated_at: nowIso() },
      { id: uid(), author: "a", day: yesterday, mood: "happy", body: "下班路上的晚霞超漂亮，拍給你看了。明天想吃拉麵！", photo: null, updated_at: nowIso() },
    ],
    notes: [{ id: uid(), entry: e1, author: "a", kind: "hug", body: "", at: nowIso() }, { id: uid(), entry: e1, author: "a", kind: "note", body: "辛苦了，今天早點睡 🫶", at: nowIso() }],
    lists: [{ id: shop, title: "購物清單", icon: "🛒", kind: "list", created_at: nowIso() }, { id: food, title: "今晚吃什麼", icon: "🍽️", kind: "food", created_at: nowIso() }],
    items: [
      ...["牛奶", "雞蛋", "衛生紙", "貓砂"].map((t, i) => ({ id: uid(), list: shop, text: t, done_at: i === 3 ? nowIso() : null, done_by: i === 3 ? "b" : null, created_at: nowIso() })),
      ...FOOD_DEFAULTS.map((t) => ({ id: uid(), list: food, text: t, done_at: null, done_by: null, created_at: nowIso() })),
    ],
    events: [
      { id: uid(), day: d(3), kind: "event", title: "看電影", at_time: "19:30", note: "", owner: null },
      { id: uid(), day: d(10), kind: "event", title: "交換禮物", at_time: null, note: "", owner: null },
      { id: uid(), day: d(6), kind: "event", title: "回診", at_time: "10:00", note: "", owner: "a" },
    ],
  };
}

// 示範模式：一個進行中的存錢目標
function playSeed() {
  const g = uid();
  return {
    pokes: [], trips: [],
    goals: [{ id: g, title: "一起去日本", icon: "✈️", target: 60000, created_at: nowIso(), done_at: null }],
    savings: [
      { id: uid(), goal: g, author: "a", amount: 5000, note: "十二月薪水", at: nowIso() },
      { id: uid(), goal: g, author: "b", amount: 3000, note: "", at: nowIso() },
    ],
  };
}

// ---------- 示範模式 ----------
function demoApi() {
  const KEY = "ci_demo_v2";
  const seed = () => {
    const today = taipeiDateStr(), yesterday = taipeiDateStr(new Date(Date.now() - 864e5));
    const dqY = uid();
    return {
      current: "a",
      users: { a: { id: "a", name: "小葵" }, b: { id: "b", name: "阿哲" } },
      couple: { id: "demo", invite_code: "DEMO01", anniversary: "2025-12-24" },
      statuses: { b: { emoji: "🍙", text: "想吃東西", mood: "hungry", updated_at: nowIso() } },
      dqs: { [yesterday]: { id: dqY, date: yesterday }, [today]: { id: uid(), date: today } },
      answers: [
        { dq: dqY, user: "a", body: "看到你傳來的晚霞照片", at: nowIso() },
        { dq: dqY, user: "b", body: "你幫我買了熱可可", at: nowIso() },
      ],
      islanders: {
        a: { id: "ia", owner_id: "a", species: "cat", variant: "tabby", name: "糰糰", auto_mood: true, gifted_on: null, outfit: { prop: "prop_tea", headwear: "headwear_glasses" }, updated_by: "a", updated_at: nowIso() },
        b: { id: "ib", owner_id: "b", species: "rabbit", variant: "default", name: "麻麻", auto_mood: true, gifted_on: null, outfit: { headwear: "hat_strawberry", prop: "prop_onigiri" }, updated_by: "b", updated_at: nowIso() },
      },
      unlocks: [],
      wishes: [
        { id: uid(), title: "去看一場電影", category: "movie", done_at: null, created_at: nowIso() },
        { id: uid(), title: "週末去山上露營", category: "camping", done_at: null, created_at: nowIso() },
      ],
      snaps: [],
      ...lifeSeed(today, yesterday),
      ...playSeed(),
    };
  };
  let db;
  try { db = JSON.parse(localStorage.getItem(KEY)) || seed(); } catch { db = seed(); }
  if (!db.diary) Object.assign(db, lifeSeed(taipeiDateStr(), taipeiDateStr(new Date(Date.now() - 864e5))));
  if (!db.trips) Object.assign(db, playSeed());
  const demoSubs = [];
  const demoPack = () => { const p = db.pack; if (!p) return null; const who = (u) => (u ? (u === db.current ? "me" : "partner") : null); return { food: p.food, gear: p.gear, food_by: who(p.food_by), gear_by: who(p.gear_by), driver: who(p.driver) }; };
  // 這趟誰騎車：有選照選，沒選就換上次沒騎的人
  const demoAssignDriver = (choice) => {
    const t = db.trips.find((x) => !x.opened_at); if (!t) return;
    if (choice) { t.driver = choice; return; }
    const last = [...db.trips].filter((x) => x.driver && x !== t).sort((a, b) => (a.started_at < b.started_at ? 1 : -1))[0];
    t.driver = last ? (last.driver === "a" ? "b" : "a") : db.current;
  };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { console.warn("示範資料存不下", e); } };
  save();
  const me = () => db.current, other = () => (db.current === "a" ? "b" : "a");
  const todayDq = () => { const d = taipeiDateStr(); if (!db.dqs[d]) { db.dqs[d] = { id: uid(), date: d }; save(); } return db.dqs[d]; };
  const qText = (date) => questionTextFor(date);
  // 示範模式多送 20 點旅行能量，方便試玩
  const TRIP_COST = 20; // 2.25：每趟 20；以前的旅行照舊算 10（t.cost）
  const demoEnergy = () => 30 + db.answers.length + db.diary.length + db.notes.filter((n) => n.kind === "note").length + db.snaps.length
    + 3 * db.wishes.filter((w) => w.done_at).length - db.trips.reduce((a, t) => a + (t.cost ?? 10) - (t.bonus || 0), 0) - (db.leafGone || 0);
  // 各自的城市（示範模式預設：小葵在台北、阿哲在高雄）
  const demoCities = () => { const c = db.cities || { a: "台北", b: "高雄" }; return { me: c[me()] || "台北", partner: c[other()] || "台北" }; };
  // 旅途小挑戰：自己選了那一題，才看得到對方的選擇
  const demoTripAnswers = () => {
    const t = db.trips.find((x) => !x.opened_at); if (!t) return [];
    const all = (db.tripAnswers || []).filter((a) => a.trip === t.id);
    const mineIdx = new Set(all.filter((a) => a.user === me()).map((a) => a.idx));
    return all.filter((a) => a.user === me() || mineIdx.has(a.idx)).map((a) => ({ idx: a.idx, choice: a.choice, mine: a.user === me() }));
  };
  const pairs = () => Object.values(db.dqs).filter((d) => db.answers.filter((a) => a.dq === d.id).length >= 2).length;

  return {
    mode: "demo",
    async session() { return { id: me() }; },
    async myEmail() { return me() === "a" ? "xiaokui@example.com" : "azhe@example.com"; },
    async notify() {}, async savePush() { throw new Error("示範模式不能開通知，正式版才可以"); }, async deletePush() {},
    async pendingEmail() { return ""; },
    async changeEmail() { throw new Error("示範模式不能換 Email，正式版才可以"); },
    async changePassword() { throw new Error("示範模式不能改密碼，正式版才可以"); },
    async load() {
      const dq = todayDq(), ans = db.answers.filter((a) => a.dq === dq.id);
      const mine = ans.find((a) => a.user === me()), theirs = ans.find((a) => a.user === other());
      return {
        me: db.users[me()], partner: db.users[other()], couple: db.couple,
        islanders: Object.values(db.islanders), statuses: db.statuses,
        unlocks: db.unlocks, qaPairs: pairs(),
        pokes: db.pokes.filter((p) => Date.now() - Date.parse(p.at) < 180e3).map((p) => ({ id: p.id, mine: p.from === me(), at: p.at })),
        trip: db.trips.find((t) => !t.opened_at) || null, pack: demoPack(), energy: demoEnergy(), tripCost: TRIP_COST, settings: null, tripAnswers: demoTripAnswers(), cities: demoCities(),
        today: { id: dq.id, text: qText(dq.date), answered_count: ans.length, i_answered: !!mine, mine: mine?.body ?? null, theirs: mine && theirs ? theirs.body : null },
      };
    },
    async setStatus(emoji, text, mood) { db.statuses[me()] = { emoji, text, mood: mood || null, updated_at: nowIso() }; save(); },
    async answer(dqId, body) { db.answers.push({ dq: dqId, user: me(), body, at: nowIso() }); save(); },
    async dressSelf({ outfit, species, variant, auto_mood }) {
      const i = db.islanders[me()];
      Object.assign(i, { outfit, updated_by: me(), updated_at: nowIso() });
      if (species) i.species = species; if (variant) i.variant = variant; if (auto_mood != null) i.auto_mood = auto_mood;
      save();
    },
    async dressPartner(outfit) {
      const today = taipeiDateStr(), mine = db.islanders[me()];
      if (mine.gifted_on === today) throw new Error("今天已經幫對方挑過穿搭了，明天再來吧");
      Object.assign(db.islanders[other()], { outfit, updated_by: me(), updated_at: nowIso() });
      mine.gifted_on = today; save();
    },
    async unlock(list) {
      for (const u of list) if (!db.unlocks.some((x) => x.item_id === u.item_id)) db.unlocks.push({ ...u, unlocked_at: nowIso() });
      save();
    },
    async wishes() { return [...db.wishes].sort((a, b) => (!!a.done_at - !!b.done_at) || (b.created_at > a.created_at ? 1 : -1)); },
    async addWish(title, category) { db.wishes.push({ id: uid(), title, category, done_at: null, created_at: nowIso() }); save(); },
    async completeWish(id) { const w = db.wishes.find((x) => x.id === id); if (w) w.done_at = nowIso(); save(); },
    async deleteWish(id) { db.wishes = db.wishes.filter((x) => x.id !== id); save(); },
    async renameMine(name) { db.islanders[me()].name = name; save(); },
    async setMyName(name) { db.users[me()].name = name; save(); },
    async setAnniversary(date) { db.couple.anniversary = date; save(); },
    async addSnap(blob, caption) {
      const url = await new Promise((r) => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(blob); });
      const id = uid();
      db.snaps.unshift({ id, author: me(), url, caption, at: nowIso() });
      if (db.snaps.length > 12) db.snaps.length = 12;
      save(); return id;
    },
    async memories() {
      const items = [];
      for (const dq of Object.values(db.dqs)) {
        const ans = db.answers.filter((a) => a.dq === dq.id);
        const mine = ans.find((a) => a.user === me()), theirs = ans.find((a) => a.user === other());
        if (!mine) continue;
        items.push({ type: "qa", at: dq.date, question: qText(dq.date), mine: mine.body, theirs: theirs ? theirs.body : null });
      }
      for (const s of db.snaps) items.push({ type: "snap", at: s.at, url: s.url, caption: s.caption, mine: s.author === me() });
      items.push(...diaryDays(await this.diaryRange("2000-01-01", "2999-12-31")));
      for (const t of db.trips) if (t.opened_at) items.push({ type: "postcard", id: t.id, at: t.opened_at, dest: t.dest, souvenir: t.souvenir, bonus: t.bonus || 0, companion: t.companion || null, pc_snap: t.pc_snap || null, drive: t.pc_drive || null });
      for (const t of db.cardsCoop?.trophies || []) items.push({ type: "trophy", id: "trophy-" + t.week, at: new Date(t.at).toISOString(), week: t.week, m: t.m, dmg: t.dmg, snap: t.snap, drive: t.drive || null });
      for (const [y, c] of Object.entries(db.cny || {})) if (c.data?.walk_pc) items.push({ type: "postcard", id: "cnywalk-" + y, at: c.data.walk_pc.at, dest: "cny", bonus: 0, companion: null, pc_snap: c.data.walk_pc.snap || null, cnyWalk: true });
      return items.sort((x, y) => (y.at > x.at ? 1 : -1));
    },
    // ---- 一起戳戳 ----
    async poke() {
      db.pokes = db.pokes.filter((p) => Date.now() - Date.parse(p.at) < 864e5); db.pokes.push({ id: uid(), from: me(), at: nowIso() }); save();
      // 示範模式：對方 2 秒後會戳回來，方便試貼貼動畫
      const who = me(), back = db.pokes.some((p) => p.from !== who && Date.now() - Date.parse(p.at) < 15e3);
      if (!back) setTimeout(() => { if (me() !== who) return; db.pokes.push({ id: uid(), from: other(), at: nowIso() }); save(); demoSubs.forEach((f) => f()); }, 2000);
    },
    // ---- 島民旅行 ----
    async companions() { return [...new Set([...(db.compSeen || []), ...db.trips.filter((t) => t.opened_at && t.companion).map((t) => t.companion)])]; },
    async packItem(slot, item, souvenir, challenges = []) {
      if (db.trips.some((t) => !t.opened_at)) throw new Error("島民已經在旅行中了");
      if (demoEnergy() < TRIP_COST) throw new Error("旅行能量還不夠，再一起留下一些紀錄吧");
      const p = (db.pack ??= { food: null, food_by: null, gear: null, gear_by: null });
      const other_ = slot === "food" ? "gear" : "food";
      if (p[slot + "_by"] && p[slot + "_by"] !== me()) throw new Error(slot === "food" ? "便當已經由另一半準備了" : "行李已經由另一半準備了");
      if (p[other_ + "_by"] === me()) throw new Error(slot === "food" ? "你已經負責行李了，便當交給另一半吧" : "你已經負責便當了，行李交給另一半吧");
      p[slot] = item || null; p[slot + "_by"] = item ? me() : null; save();
      if (p.food && p.gear) { const bag = [p.food, p.gear], drv = p.driver || null; db.pack = null; await this.startTrip("?", souvenir, challenges, bag); demoAssignDriver(drv); save(); return { started: true }; }
      // 示範模式：另一半 3 秒後會把另一樣準備好
      const who = me();
      if (item && !p[other_]) setTimeout(() => {
        const q = db.pack; if (!q || q[other_] || me() !== who || db.trips.some((t) => !t.opened_at)) return;
        const pool = other_ === "food" ? ["onigiri", "cookie", "strawberry", "fish", "honey", "carrot"] : ["scope", "rod", "kite", "lantern", "radio", "scarf"];
        q[other_] = pool[Math.floor(Math.random() * pool.length)]; q[other_ + "_by"] = other();
        if (q.food && q.gear) { const bag = [q.food, q.gear], drv = q.driver || null; db.pack = null; db.trips.push({ id: uid(), dest: "?", souvenir, challenges, bag, companion: null, bonus: 0, cost: TRIP_COST, started_by: other(), started_at: nowIso(), returns_at: new Date(Date.now() + 120e3).toISOString(), opened_at: null }); demoAssignDriver(drv); }
        save(); demoSubs.forEach((f) => f());
      }, 3000);
      return { started: false };
    },
    async departNow(souvenir, challenges = []) {
      const p = db.pack || {}; const bag = [p.food, p.gear].filter(Boolean), drv = p.driver || null; db.pack = null;
      await this.startTrip("?", souvenir, challenges, bag); demoAssignDriver(drv); save(); return { started: true };
    },
    async snapPostcard(id, snap) { const t = db.trips.find((x) => x.id === id); if (t && !t.pc_snap) { t.pc_snap = snap; save(); } },
    async setDriver(who) {
      db.pack ??= { food: null, food_by: null, gear: null, gear_by: null };
      db.pack.driver = who === "me" ? me() : who === "partner" ? other() : null; save();
    },
    async startTrip(dest, souvenir, challenges = [], bag = []) {
      if (db.trips.some((t) => !t.opened_at)) throw new Error("島民已經在旅行中了");
      if (demoEnergy() < TRIP_COST) throw new Error("旅行能量還不夠，再一起留下一些紀錄吧");
      db.trips.push({ id: uid(), dest, souvenir, challenges, bag: bag.slice(0, 2), companion: null, bonus: 0, cost: TRIP_COST, started_by: me(), started_at: nowIso(), returns_at: new Date(Date.now() + 120e3).toISOString(), opened_at: null }); // 示範模式 2 分鐘就回來
      save();
    },
    async answerTrip(tripId, idx, choice) {
      db.tripAnswers ??= [];
      if (db.tripAnswers.some((a) => a.trip === tripId && a.user === me() && a.idx === idx)) throw new Error("這題已經選過了");
      db.tripAnswers.push({ trip: tripId, user: me(), idx, choice, at: nowIso() }); save();
    },
    async openTrip(id, dest, bonus = 0, companion = null) {
      const t = db.trips.find((x) => x.id === id);
      if (!t || t.opened_at || Date.parse(t.returns_at) > Date.now()) throw new Error("明信片還在路上");
      t.opened_at = nowIso(); if (dest) t.dest = dest; t.bonus = Math.max(0, Math.min(5, bonus)); t.companion = companion || null; save(); return t;
    },
    // ---- 共同存錢 ----
    async goals() {
      return db.goals.map((g) => ({ ...g, entries: db.savings.filter((s) => s.goal === g.id).map((s) => ({ id: s.id, amount: s.amount, note: s.note, mine: s.author === me(), at: s.at })).sort((a, b) => (b.at > a.at ? 1 : -1)) }));
    },
    async addGoal(title, icon, target) { db.goals.push({ id: uid(), title, icon, target, created_at: nowIso(), done_at: null }); save(); },
    async deleteGoal(id) { db.goals = db.goals.filter((g) => g.id !== id); db.savings = db.savings.filter((s) => s.goal !== id); save(); },
    async finishGoal(id) { const g = db.goals.find((x) => x.id === id); if (g) g.done_at = nowIso(); save(); },
    async addSaving(goalId, amount, note) { db.savings.push({ id: uid(), goal: goalId, author: me(), amount, note, at: nowIso() }); save(); },
    async deleteSaving(id) { db.savings = db.savings.filter((s) => !(s.id === id && s.author === me())); save(); },
    async setTripFund(goalId) { for (const g of db.goals) g.is_trip_fund = g.id === goalId; save(); },
    // ---- 小屋 ----
    async house() { const h = db.house || {}; return { wall: h.wall || 0, floor: h.floor || 0, layout: h.layout || {}, got: h.got || [] }; },
    async saveHouse(patch) { db.house = { ...(db.house || {}), ...patch }; save(); },
    async houseInfo() {
      const done = db.trips.filter((t) => t.opened_at);
      return { dests: done.map((t) => t.dest), companions: done.map((t) => t.companion).filter(Boolean), snaps: db.snaps.slice(0, 8).map((s) => s.url).filter(Boolean) };
    },
    // ---- 2.22 小屋卡牌（雙人） ----
    async cardsDuoGet() { return structuredClone(db.cardsDuo || { g: null, wins: {}, last: null }); },
    async cardsDuoPut({ g, last, winner, base }) {
      const cur = (db.cardsDuo ??= { g: null, wins: {}, last: null });
      if (base >= 0 && (!cur.g || cur.g.n !== base)) throw new Error("牌局已經更新");
      if (winner) cur.wins[winner] = (cur.wins[winner] || 0) + 1;
      cur.g = g || null; cur.last = last || null; save();
    },
    // ---- 2.26 明信片刪除、雲端備份標記 ----
    // 示範版：真的刪掉；花掉的葉子記到 leafGone、夥伴記到 compSeen，所以葉子和圖鑑都不變（正式版是 couples.leaves 直接存剩幾片）
    async hidePostcard(id) {
      const i = db.trips.findIndex((x) => x.id === id); if (i < 0) return;
      const t = db.trips[i];
      db.leafGone = (db.leafGone || 0) + (t.cost ?? 10) - (t.bonus || 0);
      if (t.companion) db.compSeen = [...new Set([...(db.compSeen || []), t.companion])];
      db.trips.splice(i, 1); save();
    },
    async markDrive(kind, ref, fileId) {
      if (kind === "postcard") { const t = db.trips.find((x) => x.id === ref); if (t) t.pc_drive = fileId; }
      else { const t = (db.cardsCoop?.trophies || []).find((x) => "trophy-" + x.week === ref); if (t) t.drive = fileId; }
      save();
    },
    async cardsCoopGet() { return structuredClone(db.cardsCoop || { g: null, results: [], trophies: [] }); },
    async cardsCoopPut({ g, results, trophies, base }) {
      const cur = (db.cardsCoop ??= { g: null, results: [], trophies: [] });
      cur.trophies = trophies || cur.trophies || [];
      if (base >= 0 && (!cur.g || cur.g.n !== base)) throw new Error("牌局已經更新");
      cur.g = g || null; cur.results = results || []; save();
    },
    // ---- 2.21 小島新春 ----
    async cnyGet(y) {
      const s = ((db.cny ??= {})[y] ??= { data: {}, packets: [] });
      const now = Date.now();
      return { data: s.data, me: me(), them: other(), packets: s.packets.filter((p) => p.from === me() || (p.to === me() && now >= Date.parse(p.reveal_at))).map((p) => ({ ...p, mine: p.from === me() })) };
    },
    async cnySet(y, k, v) { const s = ((db.cny ??= {})[y] ??= { data: {}, packets: [] }); if (v == null) delete s.data[k]; else s.data[k] = v; save(); },
    async cnyClaim(y, k, v = true, fq = 0) {
      const s = ((db.cny ??= {})[y] ??= { data: {}, packets: [] }); if (k in s.data) return false;
      s.data[k] = v ?? true; if (fq > 0) { s.data.fq ??= {}; s.data.fq[me()] = (s.data.fq[me()] || 0) + Math.min(fq, 50); } save(); return true;
    },
    async cnySpend(y, amt) {
      const s = ((db.cny ??= {})[y] ??= { data: {}, packets: [] }); s.data.fq ??= {}; const b = s.data.fq[me()] || 0;
      if (b < amt) throw new Error("福氣不夠了"); s.data.fq[me()] = b - amt; save(); return b - amt;
    },
    async cnySendPacket(y, msg, amt, reveal) {
      const s = ((db.cny ??= {})[y] ??= { data: {}, packets: [] });
      if (Date.now() >= Date.parse(reveal)) throw new Error("已經過了除夕，紅包包不了囉");
      const old = s.packets.find((p) => p.from === me());
      if (old) { s.data.fq[me()] = (s.data.fq?.[me()] || 0) + old.amt; s.packets = s.packets.filter((p) => p !== old); }
      await this.cnySpend(y, amt);
      s.packets.push({ id: uid(), from: me(), to: other(), msg: msg.slice(0, 60), amt, reveal_at: reveal, opened_at: null }); save();
    },
    async cnyOpenPacket(y, id) {
      const s = ((db.cny ??= {})[y] ??= { data: {}, packets: [] }); const p = s.packets.find((x) => x.id === id && x.to === me());
      if (!p) throw new Error("找不到紅包"); if (Date.now() < Date.parse(p.reveal_at)) throw new Error("初一才能拆喔"); if (p.opened_at) return 0;
      p.opened_at = nowIso(); await this.cnyClaim(y, "pkt_open:" + p.id, true, p.amt); return p.amt;
    },
    // ---- 新年願望（1/1 之前只看得到自己寫的）----
    async nyWishes(year) {
      const open = taipeiDateStr() >= `${year}-01-01`;
      return (db.nyw || []).filter((w) => w.year === year && (w.author === me() || open)).map((w) => ({ id: w.id, body: w.body, mine: w.author === me(), done: !!w.done_at }));
    },
    async nyWishCounts(year) { const l = (db.nyw || []).filter((w) => w.year === year); return { mine: l.filter((w) => w.author === me()).length, theirs: l.filter((w) => w.author !== me()).length }; },
    async addNyWish(year, body) { (db.nyw ??= []).push({ id: uid(), year, author: me(), body: body.slice(0, 60), done_at: null, at: nowIso() }); save(); },
    async deleteNyWish(id) { db.nyw = (db.nyw || []).filter((w) => !(w.id === id && w.author === me())); save(); },
    async toggleNyWish(id, done) { const w = (db.nyw || []).find((x) => x.id === id); if (w) w.done_at = done ? nowIso() : null; save(); },
    // ---- 今年回顧 ----
    async yearStats(y) {
      const inY = (iso) => iso && taipeiDateStr(new Date(iso)).startsWith(String(y));
      const diary = db.diary.filter((e) => String(e.day).startsWith(String(y)));
      const dqIds = Object.values(db.dqs).filter((d) => String(d.date).startsWith(String(y))).map((d) => d.id);
      const ledger = (db.ledger || []).filter((e) => e.scope === "shared" && e.kind === "expense" && String(e.day).startsWith(String(y)));
      return {
        diaryMine: diary.filter((e) => e.author === me()).length, diaryTheirs: diary.filter((e) => e.author !== me()).length, moods: diary.map((e) => e.mood),
        qaPairs: dqIds.filter((id) => db.answers.filter((a) => a.dq === id).length >= 2).length,
        snaps: db.snaps.filter((s) => inY(s.at)).length,
        trips: db.trips.filter((t) => inY(t.opened_at)).map((t) => ({ dest: t.dest, companion: t.companion || null })),
        saved: db.savings.filter((s) => s.amount > 0 && inY(s.at)).reduce((a, s) => a + s.amount, 0),
        ledger: ledger.map((e) => ({ amount: e.amount, category: e.category })),
        wishesDone: db.wishes.filter((w) => inY(w.done_at)).length,
      };
    },
    // ---- 記帳本 ----
    async ledger(from, to) {
      return (db.ledger || []).filter((e) => e.day >= from && e.day <= to && (e.scope === "shared" || !e.private || e.created_by === me()))
        .sort((a, b) => (a.day === b.day ? (b.created_at > a.created_at ? 1 : -1) : b.day > a.day ? 1 : -1))
        .map((e) => ({ ...e, mine: e.created_by === me(), paidByMe: e.paid_by === me() }));
    },
    async ledgerDebts() {
      return (db.ledger || []).filter((e) => e.scope === "shared" && (e.kind === "expense" || e.kind === "settle") && !e.goal_id).map((e) => ({ kind: e.kind, amount: e.amount, split: e.split, owed: e.owed ?? null, byMe: e.paid_by === me() }));
    },
    async saveLedger(id, p) {
      db.ledger ??= [];
      const amt = Math.round(Number(p.amount));
      if (!(amt > 0)) throw new Error("金額要大於 0");
      let old = null;
      if (id) {
        old = db.ledger.find((e) => e.id === id);
        if (!old) throw new Error("找不到這筆帳");
        if (old.scope === "personal" && old.created_by !== me()) throw new Error("這是另一半自己的帳，只能看不能改");
        db.ledger = db.ledger.filter((e) => e.id !== id);
        if (old.saving_id) db.savings = db.savings.filter((s) => s.id !== old.saving_id);
      }
      const scope = p.scope || "shared", kind = p.kind;
      let goal = kind === "save" || kind === "expense" ? p.goal_id || null : null, sid = null;
      if (kind === "save" && !goal) throw new Error("選一個存錢罐");
      if (goal) {
        sid = uid();
        db.savings.push({ id: sid, goal, author: me(), amount: kind === "save" ? amt : -amt, note: ((kind === "save" ? "記帳結餘" : "旅行花費") + (p.note ? "：" + p.note : "")).slice(0, 40), at: nowIso() });
      }
      db.ledger.push({ id: id || uid(), created_by: old?.created_by || me(), kind, scope, private: scope === "personal" && p.private !== false, amount: amt,
        category: p.category || "other", note: (p.note || "").slice(0, 60), day: p.day || taipeiDateStr(),
        paid_by: scope === "personal" ? me() : p.paidBy === "partner" ? other() : me(), split: scope === "personal" ? "payer" : p.split || "half",
        owed: scope === "shared" && (kind === "expense" || kind === "settle") ? (goal && kind === "expense" ? 0 : Math.max(0, Math.min(amt, Math.round(Number(p.owed ?? (kind === "settle" ? amt : p.split === "other" ? amt : p.split === "payer" ? 0 : amt / 2)))))) : null,
        goal_id: goal, saving_id: sid, created_at: nowIso() });
      save();
    },
    async deleteLedger(id) {
      const old = (db.ledger || []).find((e) => e.id === id); if (!old) return;
      if (old.scope === "personal" && old.created_by !== me()) throw new Error("這是另一半自己的帳，只能看不能改");
      db.ledger = db.ledger.filter((e) => e.id !== id);
      if (old.saving_id) db.savings = db.savings.filter((s) => s.id !== old.saving_id);
      save();
    },
    async budgets() { return Object.entries(db.budgets || {}).map(([category, amount]) => ({ category, amount })); },
    async saveBudgets(map) { db.budgets = Object.fromEntries(Object.entries(map).filter(([, v]) => v > 0)); save(); },
    // ---- 交換日記 ----
    async diaryRange(from, to) {
      const today = taipeiDateStr();
      const open = (d) => d < today || db.diary.some((e) => e.day === d && e.author === me());
      return db.diary.filter((e) => e.day >= from && e.day <= to && (e.author === me() || open(e.day))).map((e) => ({
        id: e.id, mine: e.author === me(), day: e.day, mood: e.mood, body: e.body, photo: e.photo || null, updated_at: e.updated_at,
        notes: db.notes.filter((n) => n.entry === e.id).map((n) => ({ id: n.id, mine: n.author === me(), kind: n.kind, body: n.body, at: n.at })),
      }));
    },
    async saveDiary({ day, mood, body, photo, removePhoto }) {
      let e = db.diary.find((x) => x.day === day && x.author === me());
      if (!e) { e = { id: uid(), author: me(), day }; db.diary.push(e); }
      Object.assign(e, { mood, body, updated_at: nowIso() });
      if (photo) e.photo = await new Promise((r) => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(photo); });
      if (removePhoto) e.photo = null;
      save(); return e.id;
    },
    async setOriginal() {},
    async saveMyCity(city) { db.cities ??= { a: "台北", b: "高雄" }; db.cities[me()] = city; save(); },
    async saveSettings() { throw new Error("示範模式不能連接雲端硬碟，正式版才可以"); },
    async myPhotosToTidy() { return []; },
    async addNote(entryId, body) { db.notes.push({ id: uid(), entry: entryId, author: me(), kind: "note", body, at: nowIso() }); save(); },
    async toggleHug(entryId) {
      const i = db.notes.findIndex((n) => n.entry === entryId && n.author === me() && n.kind === "hug");
      if (i >= 0) db.notes.splice(i, 1); else db.notes.push({ id: uid(), entry: entryId, author: me(), kind: "hug", body: "", at: nowIso() });
      save();
    },
    async deleteNote(id) { db.notes = db.notes.filter((n) => !(n.id === id && n.author === me())); save(); },
    // ---- 共用清單 ----
    async lists() {
      return db.lists.map((l) => ({ ...l, items: db.items.filter((i) => i.list === l.id).map((i) => ({ id: i.id, text: i.text, done_at: i.done_at, done_by_me: i.done_by === me(), created_at: i.created_at })) }));
    },
    async addList(title, icon, kind = "list") { const id = uid(); db.lists.push({ id, title, icon, kind, created_at: nowIso() }); save(); return id; },
    async deleteList(id) { db.lists = db.lists.filter((l) => l.id !== id); db.items = db.items.filter((i) => i.list !== id); save(); },
    async addItem(listId, text) { db.items.push({ id: uid(), list: listId, text, done_at: null, done_by: null, created_at: nowIso() }); save(); },
    async addItems(listId, texts) { for (const t of texts) db.items.push({ id: uid(), list: listId, text: t, done_at: null, done_by: null, created_at: nowIso() }); save(); },
    async setItemDone(id, done) { const i = db.items.find((x) => x.id === id); if (i) Object.assign(i, done ? { done_at: nowIso(), done_by: me() } : { done_at: null, done_by: null }); save(); },
    async deleteItem(id) { db.items = db.items.filter((i) => i.id !== id); save(); },
    async clearDone(listId) { db.items = db.items.filter((i) => !(i.list === listId && i.done_at)); save(); },
    // ---- 行事曆 ----
    async events(from, to) {
      return db.events.filter((e) => (e.end_day || e.day) >= from && e.day <= to).map((e) => ({ ...e, owner: e.owner == null ? "both" : e.owner === me() ? "me" : "them" }));
    },
    async addEvent({ day, title, at_time, owner, note, end_day, end_time }) {
      db.events.push({ id: uid(), day, kind: "event", title, at_time: at_time || null, end_day: end_day || null, end_time: end_time || null, note: note || "", owner: owner === "both" ? null : owner === "me" ? me() : other() }); save();
    },
    async deleteEvent(id) { db.events = db.events.filter((e) => e.id !== id); save(); },
    subscribe(cb) { demoSubs.push(cb); addEventListener("storage", (e) => { if (e.key === KEY) { db = JSON.parse(e.newValue); cb(); } }); },
    switchUser() { db.current = other(); save(); },
    reset() { localStorage.removeItem(KEY); location.reload(); },
  };
}

// ---------- 正式模式（Supabase） ----------
async function supabaseApi() {
  const { createClient } = await import("https://esm.sh/@supabase/supabase-js@2");
  const sb = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  const must = (r) => { if (r.error) throw new Error(r.error.message); return r.data; };
  // 照片連結一次給 7 天，存在手機裡重複使用；同一張照片的網址不變，手機才能直接用存好的圖，不必每次重新下載
  const SIGN_TTL = 7 * 86400, SIGN_KEY = "ci_sign";
  let signCache = {};
  try { signCache = JSON.parse(localStorage.getItem(SIGN_KEY) || "{}"); } catch {}
  async function signPaths(paths) {
    const now = Date.now(), uniq = [...new Set(paths.filter(Boolean))];
    const need = uniq.filter((p) => !(signCache[p] && signCache[p].exp - now > 864e5));
    if (need.length) {
      const r = must(await sb.storage.from("snaps").createSignedUrls(need, SIGN_TTL));
      r.forEach((x, i) => { if (x?.signedUrl) signCache[need[i]] = { url: x.signedUrl, exp: now + SIGN_TTL * 1000 }; });
      for (const k of Object.keys(signCache)) if (signCache[k].exp < now) delete signCache[k];
      try { localStorage.setItem(SIGN_KEY, JSON.stringify(signCache)); } catch {}
    }
    return paths.map((p) => signCache[p]?.url || null);
  }
  let cid = null, myId = null, partnerId = null;

  return {
    mode: "live",
    async session() { const { data } = await sb.auth.getUser(); myId = data.user?.id ?? null; return data.user; },
    async signIn(email, password) { must(await sb.auth.signInWithPassword({ email, password })); },
    async signUp(email, password) {
      const d = must(await sb.auth.signUp({ email, password }));
      if (!d.session) throw new Error("已寄出確認信，請到信箱點連結後再登入（或在 Supabase 關閉 Confirm email）");
    },
    async signOut() { await sb.auth.signOut(); location.reload(); },
    async myEmail() { const { data } = await sb.auth.getUser(); return data.user?.email || ""; },
    // ---- 推播通知 ----
    async savePush(sub) {
      must(await sb.from("push_subscriptions").upsert({ endpoint: sub.endpoint, user_id: myId, couple_id: cid, p256dh: sub.keys.p256dh, auth: sub.keys.auth }));
    },
    async deletePush(endpoint) { must(await sb.from("push_subscriptions").delete().eq("endpoint", endpoint)); },
    async notify(type) {
      const { error } = await sb.functions.invoke("notify", { body: { type } });
      if (error) {
        // 把函式回傳的錯誤原因讀出來，方便知道是哪裡沒設定好
        let detail = "";
        try { const r = error.context; detail = r ? `${r.status} ${JSON.stringify(await r.json())}` : ""; } catch { try { detail = String(error.context?.status || ""); } catch {} }
        throw new Error(detail || error.message);
      }
    },
    async pendingEmail() { const { data } = await sb.auth.getUser(); return data.user?.new_email || ""; },
    // 換 Email：Supabase 會寄確認信（預設寄到新舊兩個信箱），點完連結才會換成新的
    async changeEmail(email) {
      const { data } = must(await sb.auth.updateUser({ email }, { emailRedirectTo: location.origin + location.pathname }));
      return data?.user?.email === email ? "done" : "sent";
    },
    async changePassword(password) { must(await sb.auth.updateUser({ password })); },
    async createCouple(p) { return must(await sb.rpc("create_couple", { p_name: p.name, p_species: p.species, p_islander: p.islander, p_anniversary: p.anniversary || null })); },
    async joinCouple(p) { return must(await sb.rpc("join_couple", { p_code: p.code, p_name: p.name, p_species: p.species, p_islander: p.islander })); },
    async load() {
      cid = must(await sb.rpc("my_couple_id"));
      if (!cid) return { me: { id: myId }, couple: null };
      const since = new Date(Date.now() - 180e3).toISOString();
      const [couple, members, islanders, statusRows, today, unlocks, qaPairs, pokes, trips, energy, settings, packRow] = await Promise.all([
        sb.from("couples").select("*").eq("id", cid).single().then(must),
        sb.from("couple_members").select("user_id").eq("couple_id", cid).then(must),
        sb.from("islanders").select("*").eq("couple_id", cid).then(must),
        sb.from("statuses").select("*").eq("couple_id", cid).then(must),
        sb.rpc("today_question").then(must),
        sb.from("couple_unlocks").select("*").eq("couple_id", cid).then(must),
        sb.rpc("qa_pair_count").then(must),
        sb.from("pokes").select("id, from_id, created_at").eq("couple_id", cid).gte("created_at", since).then(must),
        sb.from("trips").select("*").eq("couple_id", cid).is("opened_at", null).limit(1).then(must),
        sb.rpc("trip_energy").then(must),
        sb.from("app_settings").select("*").eq("couple_id", cid).maybeSingle().then((r) => r.data || null),
        sb.from("trip_packs").select("*").eq("couple_id", cid).maybeSingle().then((r) => r.data || null),
      ]);
      const by = (u) => (u ? (u === myId ? "me" : "partner") : null);
      const pack = packRow ? { food: packRow.food, gear: packRow.gear, food_by: by(packRow.food_by), gear_by: by(packRow.gear_by), driver: by(packRow.driver) } : null;
      const ids = members.map((m) => m.user_id);
      const profiles = must(await sb.from("profiles").select("id, display_name").in("id", ids));
      const name = (id) => profiles.find((p) => p.id === id)?.display_name || "";
      partnerId = ids.find((i) => i !== myId) || null;
      let mine = null, theirs = null;
      if (today?.i_answered) {
        const rows = must(await sb.from("answers").select("user_id, body").eq("daily_question_id", today.id));
        mine = rows.find((r) => r.user_id === myId)?.body ?? null;
        theirs = rows.find((r) => r.user_id !== myId)?.body ?? null;
      }
      return {
        me: { id: myId, name: name(myId) }, partner: partnerId ? { id: partnerId, name: name(partnerId) } : null,
        couple, islanders, statuses: Object.fromEntries(statusRows.map((s) => [s.user_id, s])),
        unlocks, qaPairs, today: today && { ...today, mine, theirs },
        pokes: pokes.map((p) => ({ id: p.id, mine: p.from_id === myId, at: p.created_at })), trip: trips[0] || null, pack, energy: energy?.energy ?? 0, tripCost: energy?.cost ?? 20, settings,
        cities: await sb.from("user_cities").select("user_id, city").eq("couple_id", cid).then((r) => {
          const rows = r.data || [], def = settings?.weather_city || "台北";
          return { me: rows.find((x) => x.user_id === myId)?.city || def, partner: rows.find((x) => x.user_id !== myId)?.city || def };
        }),
        tripAnswers: trips[0] ? must(await sb.from("trip_answers").select("idx, choice, user_id").eq("trip_id", trips[0].id)).map((a) => ({ idx: a.idx, choice: a.choice, mine: a.user_id === myId })) : [],
      };
    },
    async setStatus(emoji, text, mood) {
      must(await sb.from("statuses").upsert({ user_id: myId, couple_id: cid, emoji, text, mood: mood || null, updated_at: nowIso() }));
    },
    async answer(dqId, body) { must(await sb.from("answers").insert({ daily_question_id: dqId, user_id: myId, body })); },
    async dressSelf({ outfit, species, variant, auto_mood }) {
      must(await sb.rpc("dress_self", { p_outfit: outfit, p_species: species ?? null, p_variant: variant ?? null, p_auto: auto_mood ?? null }));
    },
    async dressPartner(outfit) { must(await sb.rpc("dress_partner", { p_outfit: outfit })); },
    async unlock(list) {
      if (!list.length) return;
      must(await sb.from("couple_unlocks").upsert(list.map((u) => ({ ...u, couple_id: cid })), { onConflict: "couple_id,item_id", ignoreDuplicates: true }));
    },
    async wishes() {
      const rows = must(await sb.from("wishes").select("*").eq("couple_id", cid).order("created_at", { ascending: false }));
      return rows.sort((a, b) => !!a.done_at - !!b.done_at);
    },
    async addWish(title, category) { must(await sb.from("wishes").insert({ couple_id: cid, author_id: myId, title, category })); },
    async completeWish(id) { must(await sb.from("wishes").update({ done_at: nowIso() }).eq("id", id)); },
    async deleteWish(id) { must(await sb.from("wishes").delete().eq("id", id)); },
    async renameMine(name) { must(await sb.rpc("rename_islander", { p_name: name })); },
    async setMyName(name) { must(await sb.from("profiles").upsert({ id: myId, display_name: name })); },
    async setAnniversary(date) { must(await sb.from("couples").update({ anniversary: date || null }).eq("id", cid)); },
    async addSnap(blob, caption) {
      const path = `${cid}/${uid()}.jpg`;
      must(await sb.storage.from("snaps").upload(path, blob, { contentType: "image/jpeg" }));
      return must(await sb.from("snaps").insert({ couple_id: cid, author_id: myId, path, caption }).select("id").single()).id;
    },
    async memories() {
      const dqs = must(await sb.from("daily_questions").select("id, assigned_on, questions(text)").eq("couple_id", cid).order("assigned_on", { ascending: false }).limit(60));
      const ans = dqs.length ? must(await sb.from("answers").select("daily_question_id, user_id, body").in("daily_question_id", dqs.map((d) => d.id))) : [];
      const items = [];
      for (const d of dqs) {
        const a = ans.filter((x) => x.daily_question_id === d.id);
        const mine = a.find((x) => x.user_id === myId), theirs = a.find((x) => x.user_id !== myId);
        if (!mine) continue;
        items.push({ type: "qa", at: d.assigned_on, question: d.questions?.text, mine: mine.body, theirs: theirs?.body ?? null });
      }
      const snaps = must(await sb.from("snaps").select("*").eq("couple_id", cid).order("created_at", { ascending: false }).limit(60));
      if (snaps.length) {
        const signed = await signPaths(snaps.map((s) => s.path));
        snaps.forEach((s, i) => items.push({ type: "snap", at: s.created_at, url: signed[i], caption: s.caption, mine: s.author_id === myId, original: s.original_id || null }));
      }
      items.push(...diaryDays(await this.diaryRange(taipeiDateStr(new Date(Date.now() - 120 * 864e5)), taipeiDateStr())));
      const trips = must(await sb.from("trips").select("*").eq("couple_id", cid).not("opened_at", "is", null).order("opened_at", { ascending: false }).limit(60));
      for (const t of trips) items.push({ type: "postcard", id: t.id, at: t.opened_at, dest: t.dest, souvenir: t.souvenir, bonus: t.bonus || 0, companion: t.companion || null, pc_snap: t.pc_snap || null, drive: t.pc_drive || null });
      // 合作挑戰打倒本週魔王
      const co = must(await sb.from("cards_coop").select("trophies").eq("couple_id", cid).maybeSingle());
      for (const t of co?.trophies || []) items.push({ type: "trophy", id: "trophy-" + t.week, at: new Date(t.at).toISOString(), week: t.week, m: t.m, dmg: t.dmg, snap: t.snap, drive: t.drive || null });
      // 春節走春寄回來的新春廟會明信片
      const cnys = must(await sb.from("cny_state").select("year, data").eq("couple_id", cid));
      for (const c of cnys) if (c.data?.walk_pc) items.push({ type: "postcard", id: "cnywalk-" + c.year, at: c.data.walk_pc.at, dest: "cny", bonus: 0, companion: null, pc_snap: c.data.walk_pc.snap || null, cnyWalk: true });
      return items.sort((x, y) => (y.at > x.at ? 1 : -1));
    },
    // ---- 一起戳戳 ----
    async poke() {
      must(await sb.from("pokes").insert({ couple_id: cid, from_id: myId }));
      await sb.from("pokes").delete().eq("from_id", myId).lt("created_at", new Date(Date.now() - 864e5).toISOString());
    },
    // ---- 島民旅行 ----
    async startTrip(dest, souvenir, challenges = [], bag = []) { must(await sb.rpc("start_trip", { p_dest: dest, p_souvenir: souvenir, p_hours: 6 + Math.random() * 12, p_challenges: challenges, p_bag: bag.slice(0, 2) })); },
    async packItem(slot, item, souvenir, challenges = []) { return must(await sb.rpc("pack_item", { p_slot: slot, p_item: item || "", p_souvenir: souvenir, p_hours: 6 + Math.random() * 12, p_challenges: challenges })); },
    async snapPostcard(id, snap) { must(await sb.rpc("snap_postcard", { p_trip: id, p_snap: snap })); },
    async setDriver(who) { must(await sb.rpc("set_driver", { p_driver: who === "me" ? myId : who === "partner" ? partnerId : null })); },
    async departNow(souvenir, challenges = []) { return must(await sb.rpc("depart_now", { p_souvenir: souvenir, p_hours: 6 + Math.random() * 12, p_challenges: challenges })); },
    async companions() {
      const [tr, c] = await Promise.all([sb.from("trips").select("companion").eq("couple_id", cid).not("companion", "is", null), sb.from("couples").select("companions_seen").eq("id", cid).maybeSingle()]);
      return [...new Set([...(c.data?.companions_seen || []), ...must(tr).map((t) => t.companion)])];
    },
    async answerTrip(tripId, idx, choice) { must(await sb.from("trip_answers").insert({ trip_id: tripId, couple_id: cid, user_id: myId, idx, choice })); },
    async openTrip(id, dest, bonus = 0, companion = null) { return must(await sb.rpc("open_trip", { p_id: id, p_dest: dest || null, p_bonus: bonus, p_companion: companion })); },
    // ---- 共同存錢 ----
    async goals() {
      const [gs, es] = await Promise.all([
        sb.from("savings_goals").select("*").eq("couple_id", cid).order("created_at").then(must),
        sb.from("savings_entries").select("*").eq("couple_id", cid).order("created_at", { ascending: false }).then(must),
      ]);
      return gs.map((g) => ({ ...g, entries: es.filter((s) => s.goal_id === g.id).map((s) => ({ id: s.id, amount: s.amount, note: s.note, mine: s.author_id === myId, at: s.created_at })) }));
    },
    async addGoal(title, icon, target) { must(await sb.from("savings_goals").insert({ couple_id: cid, title, icon, target, created_by: myId })); },
    async deleteGoal(id) { must(await sb.from("savings_goals").delete().eq("id", id)); },
    async finishGoal(id) { must(await sb.from("savings_goals").update({ done_at: nowIso() }).eq("id", id)); },
    async addSaving(goalId, amount, note) { must(await sb.from("savings_entries").insert({ goal_id: goalId, couple_id: cid, author_id: myId, amount, note })); },
    async deleteSaving(id) { must(await sb.from("savings_entries").delete().eq("id", id)); },
    async setTripFund(goalId) {
      must(await sb.from("savings_goals").update({ is_trip_fund: false }).eq("couple_id", cid).eq("is_trip_fund", true));
      if (goalId) must(await sb.from("savings_goals").update({ is_trip_fund: true }).eq("id", goalId));
    },
    // ---- 小屋 ----
    async house() {
      const h = must(await sb.from("houses").select("*").eq("couple_id", cid).maybeSingle());
      return { wall: h?.wall || 0, floor: h?.floor || 0, layout: h?.layout || {}, got: h?.got || [] };
    },
    async saveHouse(patch) { must(await sb.from("houses").upsert({ couple_id: cid, ...patch, updated_by: myId, updated_at: nowIso() })); },
    async houseInfo() {
      const [trips, snaps] = await Promise.all([
        sb.from("trips").select("dest, companion").eq("couple_id", cid).not("opened_at", "is", null).then(must),
        sb.from("snaps").select("path").eq("couple_id", cid).order("created_at", { ascending: false }).limit(8).then(must),
      ]);
      return { dests: trips.map((t) => t.dest), companions: trips.map((t) => t.companion).filter(Boolean), snaps: (await signPaths(snaps.map((x) => x.path))).filter(Boolean) };
    },
    // ---- 2.22 小屋卡牌（雙人） ----
    async cardsDuoGet() {
      const r = must(await sb.from("cards_duo").select("g, wins, last").eq("couple_id", cid).maybeSingle());
      return r ? { g: r.g, wins: r.wins || {}, last: r.last } : { g: null, wins: {}, last: null };
    },
    async hidePostcard(id) { must(await sb.rpc("hide_postcard", { p_trip: id })); },
    async markDrive(kind, ref, fileId) {
      if (kind === "postcard") must(await sb.rpc("set_postcard_drive", { p_trip: ref, p_file: fileId }));
      else must(await sb.rpc("set_trophy_drive", { p_week: Number(String(ref).replace("trophy-", "")), p_file: fileId }));
    },
    async cardsCoopGet() {
      const r = must(await sb.from("cards_coop").select("g, results, trophies").eq("couple_id", cid).maybeSingle());
      return r ? { g: r.g, results: r.results || [], trophies: r.trophies || [] } : { g: null, results: [], trophies: [] };
    },
    async cardsCoopPut({ g, results, trophies, base }) { must(await sb.rpc("cards_coop_put", { p_g: g ?? null, p_results: results ?? [], p_trophies: trophies ?? [], p_base: base })); },
    async cardsDuoPut({ g, last, winner, base }) { must(await sb.rpc("cards_duo_put", { p_g: g ?? null, p_last: last ?? null, p_winner: winner ?? null, p_base: base })); },
    // ---- 2.21 小島新春 ----
    async cnyGet(y) {
      const [st, pk] = await Promise.all([
        sb.from("cny_state").select("data").eq("couple_id", cid).eq("year", y).maybeSingle().then(must),
        sb.from("cny_packets").select("*").eq("couple_id", cid).eq("year", y).then(must),
      ]);
      return { data: st?.data || {}, me: myId, them: partnerId, packets: pk.map((p) => ({ id: p.id, from: p.from_user, to: p.to_user, msg: p.msg, amt: p.amt, reveal_at: p.reveal_at, opened_at: p.opened_at, mine: p.from_user === myId })) };
    },
    async cnySet(y, k, v) { must(await sb.rpc("cny_set", { p_year: y, p_key: k, p_val: v ?? null })); },
    async cnyClaim(y, k, v = true, fq = 0) { return must(await sb.rpc("cny_claim", { p_year: y, p_key: k, p_val: v ?? true, p_fq: fq })); },
    async cnySpend(y, amt) { return must(await sb.rpc("cny_spend", { p_year: y, p_amt: amt })); },
    async cnySendPacket(y, msg, amt, reveal) { must(await sb.rpc("cny_send_packet", { p_year: y, p_msg: msg, p_amt: amt, p_reveal: reveal })); },
    async cnyOpenPacket(y, id) { return must(await sb.rpc("cny_open_packet", { p_id: id })); },
    // ---- 新年願望（1/1 之前只看得到自己寫的）----
    async nyWishes(year) {
      const rows = must(await sb.from("ny_wishes").select("*").eq("couple_id", cid).eq("year", year).order("created_at"));
      return rows.map((w) => ({ id: w.id, body: w.body, mine: w.author_id === myId, done: !!w.done_at }));
    },
    async nyWishCounts(year) { return must(await sb.rpc("ny_wish_counts", { p_year: year })); },
    async addNyWish(year, body) { must(await sb.from("ny_wishes").insert({ couple_id: cid, author_id: myId, year, body: body.slice(0, 60) })); },
    async deleteNyWish(id) { must(await sb.from("ny_wishes").delete().eq("id", id)); },
    async toggleNyWish(id, done) { must(await sb.from("ny_wishes").update({ done_at: done ? nowIso() : null }).eq("id", id)); },
    // ---- 今年回顧 ----
    async yearStats(y) {
      const from = `${y}-01-01`, to = `${y}-12-31`, fromTs = `${y}-01-01T00:00:00+08:00`, toTs = `${y + 1}-01-01T00:00:00+08:00`;
      const cnt = (r) => { if (r.error) throw new Error(r.error.message); return r.count || 0; };
      const [diary, dqs, snaps, trips, saves, ledger, wishesDone] = await Promise.all([
        sb.from("diary_entries").select("author_id, mood").eq("couple_id", cid).gte("day", from).lte("day", to).then(must),
        sb.from("daily_questions").select("id").eq("couple_id", cid).gte("assigned_on", from).lte("assigned_on", to).then(must),
        sb.from("snaps").select("id", { count: "exact", head: true }).eq("couple_id", cid).gte("created_at", fromTs).lt("created_at", toTs).then(cnt),
        sb.from("trips").select("dest, companion").eq("couple_id", cid).gte("opened_at", fromTs).lt("opened_at", toTs).then(must),
        sb.from("savings_entries").select("amount").eq("couple_id", cid).gt("amount", 0).gte("created_at", fromTs).lt("created_at", toTs).then(must),
        sb.from("ledger_entries").select("amount, category").eq("couple_id", cid).eq("scope", "shared").eq("kind", "expense").gte("day", from).lte("day", to).then(must),
        sb.from("wishes").select("id", { count: "exact", head: true }).eq("couple_id", cid).gte("done_at", fromTs).lt("done_at", toTs).then(cnt),
      ]);
      let qaPairs = 0;
      if (dqs.length) {
        const ans = must(await sb.from("answers").select("daily_question_id, user_id").in("daily_question_id", dqs.map((d) => d.id)));
        const by = {}; for (const a of ans) (by[a.daily_question_id] ??= new Set()).add(a.user_id);
        qaPairs = Object.values(by).filter((s) => s.size >= 2).length;
      }
      return {
        diaryMine: diary.filter((e) => e.author_id === myId).length, diaryTheirs: diary.filter((e) => e.author_id !== myId).length, moods: diary.map((e) => e.mood),
        qaPairs, snaps, trips, saved: saves.reduce((a, s) => a + s.amount, 0), ledger, wishesDone,
      };
    },
    // ---- 記帳本 ----
    async ledger(from, to) {
      const rows = must(await sb.from("ledger_entries").select("*").eq("couple_id", cid).gte("day", from).lte("day", to).order("day", { ascending: false }).order("created_at", { ascending: false }));
      return rows.map((e) => ({ ...e, mine: e.created_by === myId, paidByMe: e.paid_by === myId }));
    },
    async ledgerDebts() {
      const rows = must(await sb.from("ledger_entries").select("kind, amount, paid_by, split, owed").eq("couple_id", cid).eq("scope", "shared").in("kind", ["expense", "settle"]).is("goal_id", null));
      return rows.map((e) => ({ kind: e.kind, amount: e.amount, split: e.split, owed: e.owed, byMe: e.paid_by === myId }));
    },
    async saveLedger(id, p) {
      const { paidBy, ...rest } = p;
      must(await sb.rpc("ledger_save", { p_id: id || null, p: { ...rest, paid_by: paidBy === "partner" ? partnerId : myId } }));
    },
    async deleteLedger(id) { must(await sb.rpc("ledger_delete", { p_id: id })); },
    async budgets() { return must(await sb.from("ledger_budgets").select("category, amount").eq("couple_id", cid)); },
    async saveBudgets(map) {
      must(await sb.from("ledger_budgets").delete().eq("couple_id", cid));
      const rows = Object.entries(map).filter(([, v]) => v > 0).map(([category, amount]) => ({ couple_id: cid, category, amount }));
      if (rows.length) must(await sb.from("ledger_budgets").insert(rows));
    },
    // ---- 交換日記 ----
    async diaryRange(from, to) {
      const rows = must(await sb.from("diary_entries").select("*").eq("couple_id", cid).gte("day", from).lte("day", to).order("day"));
      if (!rows.length) return [];
      const notes = must(await sb.from("diary_notes").select("*").in("entry_id", rows.map((r) => r.id)).order("created_at"));
      const withPhoto = rows.filter((r) => r.photo_path);
      const signed = withPhoto.length ? await signPaths(withPhoto.map((r) => r.photo_path)) : [];
      const url = Object.fromEntries(withPhoto.map((r, i) => [r.id, signed[i] || null]));
      return rows.map((e) => ({
        id: e.id, mine: e.author_id === myId, day: e.day, mood: e.mood, body: e.body, photo: url[e.id] || null, original: e.photo_original_id || null, updated_at: e.updated_at,
        notes: notes.filter((n) => n.entry_id === e.id).map((n) => ({ id: n.id, mine: n.author_id === myId, kind: n.kind, body: n.body, at: n.created_at })),
      }));
    },
    async saveDiary({ day, mood, body, photo, removePhoto }) {
      const row = { couple_id: cid, author_id: myId, day, mood, body, updated_at: nowIso() };
      if (photo) {
        const path = `${cid}/diary/${uid()}.jpg`;
        must(await sb.storage.from("snaps").upload(path, photo, { contentType: "image/jpeg" }));
        row.photo_path = path; row.photo_original_id = null;
      } else if (removePhoto) { row.photo_path = null; row.photo_original_id = null; }
      return must(await sb.from("diary_entries").upsert(row, { onConflict: "couple_id,author_id,day" }).select("id").single()).id;
    },
    // ---- 原圖備份到雲端硬碟 ----
    async setOriginal(kind, ref, fileId) {
      if (kind === "snap") must(await sb.from("snaps").update({ original_id: fileId }).eq("id", ref));
      else must(await sb.from("diary_entries").update({ photo_original_id: fileId }).eq("id", ref));
    },
    async saveMyCity(city) { must(await sb.from("user_cities").upsert({ user_id: myId, couple_id: cid, city, updated_at: nowIso() })); },
    async saveCity(city) { must(await sb.from("app_settings").upsert({ couple_id: cid, weather_city: city, updated_at: nowIso() })); },
    async saveSettings(url, key) { must(await sb.from("app_settings").upsert({ couple_id: cid, drive_url: url, drive_key: key, updated_at: nowIso() })); },
    async myPhotosToTidy() {
      const [sn, di] = await Promise.all([
        sb.from("snaps").select("id, path").eq("author_id", myId).is("original_id", null).then(must),
        sb.from("diary_entries").select("id, photo_path").eq("author_id", myId).not("photo_path", "is", null).is("photo_original_id", null).then(must),
      ]);
      return [...sn.map((x) => ({ kind: "snap", id: x.id, path: x.path })), ...di.map((x) => ({ kind: "diary", id: x.id, path: x.photo_path }))];
    },
    async fetchStored(path) { return must(await sb.storage.from("snaps").download(path)); },
    async replaceStored(path, blob) { must(await sb.storage.from("snaps").upload(path, blob, { upsert: true, contentType: "image/jpeg" })); },
    async addNote(entryId, body) { must(await sb.from("diary_notes").insert({ entry_id: entryId, couple_id: cid, author_id: myId, kind: "note", body })); },
    async toggleHug(entryId) {
      const mine = must(await sb.from("diary_notes").select("id").eq("entry_id", entryId).eq("author_id", myId).eq("kind", "hug"));
      if (mine.length) must(await sb.from("diary_notes").delete().eq("id", mine[0].id));
      else must(await sb.from("diary_notes").insert({ entry_id: entryId, couple_id: cid, author_id: myId, kind: "hug" }));
    },
    async deleteNote(id) { must(await sb.from("diary_notes").delete().eq("id", id)); },
    // ---- 共用清單 ----
    async lists() {
      const [ls, items] = await Promise.all([
        sb.from("lists").select("*").eq("couple_id", cid).order("created_at").then(must),
        sb.from("list_items").select("*").eq("couple_id", cid).order("created_at").then(must),
      ]);
      return ls.map((l) => ({ ...l, items: items.filter((i) => i.list_id === l.id).map((i) => ({ id: i.id, text: i.text, done_at: i.done_at, done_by_me: i.done_by === myId, created_at: i.created_at })) }));
    },
    async addList(title, icon, kind = "list") { return must(await sb.from("lists").insert({ couple_id: cid, title, icon, kind, created_by: myId }).select("id").single()).id; },
    async deleteList(id) { must(await sb.from("lists").delete().eq("id", id)); },
    async addItem(listId, text) { must(await sb.from("list_items").insert({ list_id: listId, couple_id: cid, text, created_by: myId })); },
    async addItems(listId, texts) { if (texts.length) must(await sb.from("list_items").insert(texts.map((text) => ({ list_id: listId, couple_id: cid, text, created_by: myId })))); },
    async setItemDone(id, done) { must(await sb.from("list_items").update(done ? { done_at: nowIso(), done_by: myId } : { done_at: null, done_by: null }).eq("id", id)); },
    async deleteItem(id) { must(await sb.from("list_items").delete().eq("id", id)); },
    async clearDone(listId) { must(await sb.from("list_items").delete().eq("list_id", listId).not("done_at", "is", null)); },
    // ---- 行事曆 ----
    async events(from, to) {
      const rows = must(await sb.from("events").select("*").eq("couple_id", cid).gte("day", addDaysIso(from, -3)).lte("day", to).order("day"));
      return rows.filter((e) => (e.end_day || e.day) >= from).map((e) => ({ id: e.id, day: e.day, kind: e.kind, title: e.title, at_time: e.at_time ? e.at_time.slice(0, 5) : null, note: e.note,
        end_day: e.end_day || null, end_time: e.end_time ? e.end_time.slice(0, 5) : null,
        owner: e.owner_id == null ? "both" : e.owner_id === myId ? "me" : "them" }));
    },
    async addEvent({ day, title, at_time, owner, note, end_day, end_time }) {
      must(await sb.from("events").insert({ couple_id: cid, day, kind: "event", title, at_time: at_time || null, end_day: end_day || null, end_time: end_time || null, note: note || "", created_by: myId,
        owner_id: owner === "both" ? null : owner === "me" ? myId : partnerId }));
    },
    async deleteEvent(id) { must(await sb.from("events").delete().eq("id", id)); },
    // 2.28：卡牌只通知卡牌自己更新，不再整頁重讀；切回 App 時離開超過 20 秒才重讀
    subscribe(cb, cardsCb) {
      let t, t2, hiddenAt = 0; const fire = () => { clearTimeout(t); t = setTimeout(cb, 600); };
      const fireCards = () => { clearTimeout(t2); t2 = setTimeout(() => (cardsCb || cb)(), 300); };
      const ch = sb.channel("island");
      for (const table of ["statuses", "answers", "islanders", "snaps", "couple_members", "couple_unlocks", "wishes", "diary_entries", "diary_notes", "lists", "list_items", "events", "pokes", "trips", "savings_goals", "savings_entries", "app_settings", "trip_answers", "user_cities", "trip_packs", "cny_state", "cny_packets", "ledger_entries", "ledger_budgets", "ny_wishes", "houses"])
        ch.on("postgres_changes", { event: "*", schema: "public", table }, fire);
      for (const table of ["cards_duo", "cards_coop"]) ch.on("postgres_changes", { event: "*", schema: "public", table }, fireCards);
      ch.subscribe();
      document.addEventListener("visibilitychange", () => { if (document.hidden) hiddenAt = Date.now(); else if (Date.now() - hiddenAt > 20000) { fire(); fireCards(); } });
    },
  };
}

export async function createApi() {
  const forceDemo = new URLSearchParams(location.search).has("demo"); // 網址加 ?demo 可隨時試玩示範模式
  const configured = !forceDemo && SUPABASE_URL && SUPABASE_ANON_KEY && !SUPABASE_URL.includes("你的");
  return configured ? supabaseApi() : demoApi();
}
