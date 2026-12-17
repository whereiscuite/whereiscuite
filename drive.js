// 照片原圖備份到 Google 雲端硬碟（透過你們自己部署的 Apps Script）
// 上傳失敗或沒網路時，原圖先存在這支手機（IndexedDB），之後自動補傳。

let cfg = null;
export function setDrive(s) { cfg = s && s.drive_url && s.drive_key ? { url: s.drive_url.trim(), key: s.drive_key.trim() } : null; }
export const driveOn = () => !!cfg;

const blobToB64 = (blob) => new Promise((res, rej) => { const f = new FileReader(); f.onload = () => res(String(f.result).split(",")[1]); f.onerror = rej; f.readAsDataURL(blob); });
const b64ToBlob = (b64, mime) => { const bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return new Blob([u], { type: mime || "image/jpeg" }); };

// Apps Script 不接受預檢請求，所以用純文字 POST（瀏覽器視為簡單請求）
async function call(body, c = cfg, timeout = 45000) {
  if (!c) throw new Error("還沒設定雲端硬碟");
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), timeout);
  try {
    const r = await fetch(c.url, { method: "POST", body: JSON.stringify({ ...body, key: c.key }), signal: ctl.signal, redirect: "follow" });
    const j = await r.json();
    if (!j.ok) throw new Error(j.error || "雲端硬碟沒有回應");
    return j;
  } catch (e) {
    throw new Error(e.name === "AbortError" ? "連線逾時" : e.message === "Failed to fetch" ? "連不上 Apps Script" : e.message);
  } finally { clearTimeout(t); }
}
export async function drivePing(url, key) { return call({ action: "ping" }, { url: url.trim(), key: key.trim() }, 20000); }
export async function driveUpload(blob, name) { return (await call({ action: "upload", name, mime: blob.type || "image/jpeg", data: await blobToB64(blob) })).id; }
const cache = new Map();
export async function driveGet(id) {
  if (cache.has(id)) return cache.get(id);
  const j = await call({ action: "get", id });
  const url = URL.createObjectURL(b64ToBlob(j.data, j.mime));
  cache.set(id, url);
  return url;
}

// ---------- 待補傳佇列（IndexedDB）----------
const DB = "ci_photos", STORE = "pending";
const idb = () => new Promise((res, rej) => {
  const r = indexedDB.open(DB, 1);
  r.onupgradeneeded = () => r.result.createObjectStore(STORE, { keyPath: "qid", autoIncrement: true });
  r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
});
const tx = async (mode, fn) => { const d = await idb(); return new Promise((res, rej) => { const t = d.transaction(STORE, mode); const out = fn(t.objectStore(STORE)); t.oncomplete = () => res(out?.result ?? out); t.onerror = () => rej(t.error); }); };
export async function enqueueOriginal(kind, ref, blob, name) { try { await tx("readwrite", (s) => s.add({ kind, ref, blob, name, at: Date.now() })); } catch (e) { console.warn("原圖暫存失敗", e); } }
export async function pendingCount() { try { return await tx("readonly", (s) => s.count()); } catch { return 0; } }

let running = false;
// 把佇列裡的原圖一張張傳到雲端硬碟，成功後告訴 Supabase 原圖編號
export async function flushOriginals(setOriginal, onDone) {
  if (running || !cfg) return 0;
  running = true; let n = 0;
  try {
    const items = await tx("readonly", (s) => s.getAll());
    for (const it of items) {
      try {
        const id = await driveUpload(it.blob, it.name);
        await setOriginal(it.kind, it.ref, id);
        await tx("readwrite", (s) => s.delete(it.qid));
        n++;
      } catch (e) { console.warn("原圖補傳失敗，稍後再試", e); break; }
    }
  } catch (e) { console.warn(e); } finally { running = false; }
  if (n) onDone?.(n);
  return n;
}
