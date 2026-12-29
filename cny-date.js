// 2.21 小島新春的日期判斷（很小，平常也會載入；其他春節程式只在活動期間才下載）
// 農曆初一的國曆日期
export const LNY = ["2027-02-06", "2028-01-26", "2029-02-13", "2030-02-03", "2031-01-23", "2032-02-11", "2033-01-31", "2034-02-19", "2035-02-08", "2036-01-28"];
export const tpDate = (t = new Date()) => new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Taipei" }).format(t);
export const tpHM = (t = new Date()) => new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Taipei", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }).format(t);
const days = (a, b) => Math.round((Date.parse(a + "T00:00:00Z") - Date.parse(b + "T00:00:00Z")) / 864e5);
export const addD = (d, k) => { const x = new Date(d + "T00:00:00Z"); x.setUTCDate(x.getUTCDate() + k); return x.toISOString().slice(0, 10); };
const DAY_NAME = (off) => off <= -2 ? `除夕前${["", "", "一", "兩", "三"][-off]}天` : off === -1 ? "除夕" : off === 0 ? "初一" : off <= 9 ? `初${"一二三四五六七八九十"[off]}` : off === 14 ? "元宵" : `${["", "", "", "", "", "", "", "", "", "", "十一", "十二", "十三", "十四", "", "十六", "十七"][off]}`;

// off：距離初一幾天（除夕 = -1、初一 = 0、元宵 = 14）；活動期間 -4 ～ 16
export function cnyInfo(d = tpDate()) {
  for (const ny of LNY) {
    const off = days(d, ny);
    if (off >= -4 && off <= 16) return { on: true, year: Number(ny.slice(0, 4)), lny: ny, off, idx: off <= 14 ? off + 4 : null, name: DAY_NAME(off), date: d };
  }
  return { on: false };
}
