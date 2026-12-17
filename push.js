// 手機推播：訂閱這支手機、通知對方
// 下面是推播用的「公開金鑰」，本來就可以公開；對應的私密金鑰只放在 Supabase 的 Secrets 裡
export const VAPID_PUBLIC_KEY = "BE5iiCMDEnvI9S0KIXcWlfl7HbAyJhFYFMBw9cv9U15qNBpeRe0SuEIZGm1iqm0-zYM--9qDGsQzbC3RCOjnsNw";

const b64ToU8 = (s) => { const p = "=".repeat((4 - (s.length % 4)) % 4), b = atob((s + p).replace(/-/g, "+").replace(/_/g, "/")); return Uint8Array.from(b, (c) => c.charCodeAt(0)); };
export const pushSupported = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window && location.protocol === "https:";
export const pushPermission = () => (("Notification" in window) ? Notification.permission : "unsupported");

export async function currentSub() {
  if (!pushSupported()) return null;
  const reg = await navigator.serviceWorker.ready;
  return reg.pushManager.getSubscription();
}
// 問使用者要不要開通知，答應了就訂閱並存到 Supabase
export async function enablePush(api) {
  if (!pushSupported()) throw new Error("這個瀏覽器不支援通知，請用 Chrome 打開小島");
  const perm = await Notification.requestPermission();
  if (perm !== "granted") throw new Error(perm === "denied" ? "通知被封鎖了：到 Chrome 的網站設定把「通知」改成允許" : "沒有開啟通知");
  const reg = await navigator.serviceWorker.ready;
  const sub = (await reg.pushManager.getSubscription()) || (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToU8(VAPID_PUBLIC_KEY) }));
  await api.savePush(sub.toJSON());
  return sub;
}
export async function disablePush(api) {
  const sub = await currentSub(); if (!sub) return;
  await api.deletePush(sub.endpoint).catch(() => {});
  await sub.unsubscribe();
}
// 做完某件事之後通知對方（失敗也不影響原本的動作）
const NOTIFY_ON = { answer: "answer", saveDiary: "diary", addNote: "note", startTrip: "trip_start", answerTrip: "trip_answer", setStatus: "status" };
export function wrapNotify(api) {
  if (api.mode === "demo" || api.__wrapped) return api;
  for (const [m, type] of Object.entries(NOTIFY_ON)) {
    const f = api[m]?.bind(api); if (!f) continue;
    api[m] = async (...a) => { const r = await f(...a); api.notify(type).catch(() => {}); return r; };
  }
  api.__wrapped = true;
  return api;
}
