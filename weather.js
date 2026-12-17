// 小島天氣：依台灣城市的即時天氣（Open-Meteo，免金鑰）變化；日出日落決定清晨、白天、黃昏、夜晚
export const CITIES = {
  台北: [25.04, 121.56], 新北: [25.01, 121.46], 基隆: [25.13, 121.74], 桃園: [24.99, 121.3], 新竹: [24.8, 120.97], 苗栗: [24.56, 120.82],
  台中: [24.15, 120.67], 彰化: [24.08, 120.54], 南投: [23.91, 120.68], 雲林: [23.71, 120.54], 嘉義: [23.48, 120.45], 台南: [22.99, 120.21],
  高雄: [22.63, 120.3], 屏東: [22.67, 120.49], 宜蘭: [24.76, 121.75], 花蓮: [23.99, 121.6], 台東: [22.76, 121.14],
  澎湖: [23.57, 119.58], 金門: [24.43, 118.32], 馬祖: [26.16, 119.95],
};
const KIND = (c) => (c <= 1 ? "clear" : c === 2 ? "partly" : c === 3 ? "cloudy" : c === 45 || c === 48 ? "fog"
  : (c >= 71 && c <= 77) || c === 85 || c === 86 ? "snow" : c >= 95 ? "storm" : "rain");
export const WX = {
  clear: { icon: "☀️", night: "🌙", label: "晴" }, partly: { icon: "🌤️", night: "☁️", label: "晴時多雲" }, cloudy: { icon: "☁️", label: "陰" },
  fog: { icon: "🌫️", label: "起霧" }, rain: { icon: "🌧️", label: "下雨" }, storm: { icon: "⛈️", label: "雷雨" }, snow: { icon: "❄️", label: "下雪" },
};
const TTL = 20 * 60e3;
const read = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

export function cachedWeather(city) { return read("ci_wx_" + city)?.data || null; }
export async function getWeather(city) {
  const key = "ci_wx_" + city, c = read(key);
  if (c && Date.now() - c.at < TTL) return c.data;
  const [lat, lon] = CITIES[city] || CITIES["台北"];
  try {
    const u = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,is_day,weather_code,precipitation&daily=sunrise,sunset&timezone=Asia%2FTaipei&forecast_days=1`;
    const r = await fetch(u); if (!r.ok) throw new Error(r.status);
    const j = await r.json();
    const code = j.current.weather_code;
    const data = { city, code, kind: KIND(code), temp: Math.round(j.current.temperature_2m), isDay: !!j.current.is_day,
      sunrise: j.daily?.sunrise?.[0]?.slice(11, 16) || "06:30", sunset: j.daily?.sunset?.[0]?.slice(11, 16) || "17:30" };
    write(key, { at: Date.now(), data });
    return data;
  } catch { return c?.data || null; }
}

// 台北時間的「幾點幾分」→ 一天中的第幾分鐘
const mins = (hhmm) => { const [h, m] = hhmm.split(":").map(Number); return h * 60 + m; };
const nowMins = () => { const p = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Taipei", hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date()); return mins(p.replace(/^24/, "00")); };
export function phaseOf(wx) {
  const n = nowMins(), rise = mins(wx?.sunrise || "06:30"), set = mins(wx?.sunset || "17:30");
  if (n >= rise - 40 && n < rise + 50) return "dawn";
  if (n >= rise + 50 && n < set - 60) return "day";
  if (n >= set - 60 && n < set + 30) return "dusk";
  return "night";
}
export const wxIcon = (wx, phase) => { const w = WX[wx?.kind] || WX.clear; return phase === "night" && w.night ? w.night : w.icon; };
export const PHASE_LABEL = { dawn: "清晨", day: "白天", dusk: "黃昏", night: "夜晚" };
