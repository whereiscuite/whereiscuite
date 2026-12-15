// 資料層：同一組介面，兩種實作。
// - 示範模式：資料存在這台手機的 localStorage，可切換兩人身分試玩。
// - 正式模式：config.js 填了 Supabase 設定後自動啟用，兩支手機即時同步。
import { QUESTIONS, taipeiDateStr, questionIndexFor } from "./questions.js";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "./config.js";

const uid = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random());
const nowIso = () => new Date().toISOString();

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
    };
  };
  let db;
  try { db = JSON.parse(localStorage.getItem(KEY)) || seed(); } catch { db = seed(); }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { console.warn("示範資料存不下", e); } };
  save();
  const me = () => db.current, other = () => (db.current === "a" ? "b" : "a");
  const todayDq = () => { const d = taipeiDateStr(); if (!db.dqs[d]) { db.dqs[d] = { id: uid(), date: d }; save(); } return db.dqs[d]; };
  const qText = (date) => QUESTIONS[questionIndexFor(date)][0];
  const pairs = () => Object.values(db.dqs).filter((d) => db.answers.filter((a) => a.dq === d.id).length >= 2).length;

  return {
    mode: "demo",
    async session() { return { id: me() }; },
    async load() {
      const dq = todayDq(), ans = db.answers.filter((a) => a.dq === dq.id);
      const mine = ans.find((a) => a.user === me()), theirs = ans.find((a) => a.user === other());
      return {
        me: db.users[me()], partner: db.users[other()], couple: db.couple,
        islanders: Object.values(db.islanders), statuses: db.statuses,
        unlocks: db.unlocks, qaPairs: pairs(),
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
      db.snaps.unshift({ id: uid(), author: me(), url, caption, at: nowIso() });
      if (db.snaps.length > 12) db.snaps.length = 12;
      save();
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
      return items.sort((x, y) => (y.at > x.at ? 1 : -1));
    },
    subscribe(cb) { addEventListener("storage", (e) => { if (e.key === KEY) { db = JSON.parse(e.newValue); cb(); } }); },
    switchUser() { db.current = other(); save(); },
    reset() { localStorage.removeItem(KEY); location.reload(); },
  };
}

// ---------- 正式模式（Supabase） ----------
async function supabaseApi() {
  const { createClient } = await import("https://esm.sh/@supabase/supabase-js@2");
  const sb = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  const must = (r) => { if (r.error) throw new Error(r.error.message); return r.data; };
  let cid = null, myId = null;

  return {
    mode: "live",
    async session() { const { data } = await sb.auth.getUser(); myId = data.user?.id ?? null; return data.user; },
    async signIn(email, password) { must(await sb.auth.signInWithPassword({ email, password })); },
    async signUp(email, password) {
      const d = must(await sb.auth.signUp({ email, password }));
      if (!d.session) throw new Error("已寄出確認信，請到信箱點連結後再登入（或在 Supabase 關閉 Confirm email）");
    },
    async signOut() { await sb.auth.signOut(); location.reload(); },
    async createCouple(p) { return must(await sb.rpc("create_couple", { p_name: p.name, p_species: p.species, p_islander: p.islander, p_anniversary: p.anniversary || null })); },
    async joinCouple(p) { return must(await sb.rpc("join_couple", { p_code: p.code, p_name: p.name, p_species: p.species, p_islander: p.islander })); },
    async load() {
      cid = must(await sb.rpc("my_couple_id"));
      if (!cid) return { me: { id: myId }, couple: null };
      const [couple, members, islanders, statusRows, today, unlocks, qaPairs] = await Promise.all([
        sb.from("couples").select("*").eq("id", cid).single().then(must),
        sb.from("couple_members").select("user_id").eq("couple_id", cid).then(must),
        sb.from("islanders").select("*").eq("couple_id", cid).then(must),
        sb.from("statuses").select("*").eq("couple_id", cid).then(must),
        sb.rpc("today_question").then(must),
        sb.from("couple_unlocks").select("*").eq("couple_id", cid).then(must),
        sb.rpc("qa_pair_count").then(must),
      ]);
      const ids = members.map((m) => m.user_id);
      const profiles = must(await sb.from("profiles").select("id, display_name").in("id", ids));
      const name = (id) => profiles.find((p) => p.id === id)?.display_name || "";
      const partnerId = ids.find((i) => i !== myId);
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
      must(await sb.from("snaps").insert({ couple_id: cid, author_id: myId, path, caption }));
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
        const signed = must(await sb.storage.from("snaps").createSignedUrls(snaps.map((s) => s.path), 3600));
        snaps.forEach((s, i) => items.push({ type: "snap", at: s.created_at, url: signed[i]?.signedUrl, caption: s.caption, mine: s.author_id === myId }));
      }
      return items.sort((x, y) => (y.at > x.at ? 1 : -1));
    },
    subscribe(cb) {
      let t; const fire = () => { clearTimeout(t); t = setTimeout(cb, 300); };
      const ch = sb.channel("island");
      for (const table of ["statuses", "answers", "islanders", "snaps", "couple_members", "couple_unlocks", "wishes"])
        ch.on("postgres_changes", { event: "*", schema: "public", table }, fire);
      ch.subscribe();
      document.addEventListener("visibilitychange", () => { if (!document.hidden) fire(); });
    },
  };
}

export async function createApi() {
  const forceDemo = new URLSearchParams(location.search).has("demo"); // 網址加 ?demo 可隨時試玩示範模式
  const configured = !forceDemo && SUPABASE_URL && SUPABASE_ANON_KEY && !SUPABASE_URL.includes("你的");
  return configured ? supabaseApi() : demoApi();
}
