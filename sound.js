// 背景聲音：音樂盒 + 環境白噪音，全部在手機上即時合成，不需要音檔
const KEY = "ci_sound";
export const AMBIENTS = [
  { id: "off", emoji: "🔇", name: "不要" },
  { id: "auto", emoji: "🌤️", name: "跟著天氣" },
  { id: "waves", emoji: "🌊", name: "海浪" },
  { id: "rain", emoji: "🌧️", name: "雨聲" },
  { id: "fire", emoji: "🔥", name: "營火" },
  { id: "night", emoji: "🌙", name: "夜晚蟲鳴" },
  { id: "hearth", emoji: "🛋️", name: "暖爐" },
];
// 音樂：聖誕音樂盒只在 12 月出現
import { cnyInfo } from "./cny-date.js";
// 新春音樂盒只在春節活動期間出現（示範版隨時都能試聽）
const inCny = () => cnyInfo().on || /[?&]demo/.test(location.search);
const inDecember = () => { const md = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Taipei" }).format(new Date()).slice(5); return md >= "12-01" && md <= "12-28"; };
export const musicOptions = () => [
  { id: "off", emoji: "🔇", name: "不要" },
  { id: "box", emoji: "🎼", name: "音樂盒" },
  ...(inDecember() ? [{ id: "xmas", emoji: "🎄", name: "聖誕音樂盒" }] : []),
  ...(inCny() ? [{ id: "cny", emoji: "🧧", name: "新春音樂盒" }] : []),
];

let cfg = { music: "off", amb: "off", vol: 0.6 };
try { Object.assign(cfg, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch {}
if (cfg.music === true) cfg.music = "box"; else if (!cfg.music) cfg.music = "off";
const musicKind = () => (cfg.music === "xmas" && !inDecember() ? "box" : cfg.music === "cny" && !inCny() ? "box" : cfg.music);
const saveCfg = () => { try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch {} };

let ctx = null, master, musicBus, ambBus, verb, noiseW, noiseP, noiseB;
let musicGen = null, musicNow = null, ambGen = null, ambKind = null, timerId = null, paused = false;
let weatherNow = () => ({ kind: "clear", phase: "day" });

export const soundCfg = () => ({ ...cfg });
export const soundOn = () => !paused && (cfg.music !== "off" || cfg.amb !== "off");
export function setWeatherSource(fn) { weatherNow = fn; }

// ---------- 基本零件 ----------
function noiseBuffer(type) {
  const len = ctx.sampleRate * 6, b = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = b.getChannelData(ch);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, last = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      if (type === "white") d[i] = w * 0.5;
      else if (type === "pink") {
        b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.969 * b2 + w * 0.153852;
        b3 = 0.8665 * b3 + w * 0.3104856; b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898;
        d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11; b6 = w * 0.115926;
      } else { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; }
    }
  }
  return b;
}
function impulse(sec) {
  const len = ctx.sampleRate * sec, b = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
  return b;
}
const gainN = (v) => { const g = ctx.createGain(); g.gain.value = v; return g; };
const filt = (type, f, q) => { const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; if (q) n.Q.value = q; return n; };
const panN = (p) => { if (!ctx.createStereoPanner) return gainN(1); const n = ctx.createStereoPanner(); n.pan.value = p; return n; };
function loopNoise(buf) { const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.start(0, Math.random() * 5); return s; }
function burst(t, out, { f = 2000, type = "bandpass", q = 1, v = 0.1, len = 0.04, pan = 0 }) {
  const s = ctx.createBufferSource(); s.buffer = noiseW;
  const fl = filt(type, f, q), g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  s.connect(fl).connect(g).connect(panN(pan)).connect(out);
  s.start(t, Math.random() * 5, len + 0.05);
}

function ensure() {
  if (ctx) return;
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  master = gainN(0);
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 3;
  master.connect(comp).connect(ctx.destination);
  musicBus = gainN(0.75); ambBus = gainN(1);
  musicBus.connect(master); ambBus.connect(master);
  verb = ctx.createConvolver(); verb.buffer = impulse(2.8);
  const vg = gainN(0.45); verb.connect(vg).connect(master);
  noiseW = noiseBuffer("white"); noiseP = noiseBuffer("pink"); noiseB = noiseBuffer("brown");
}

// ---------- 環境聲 ----------
const GENS = {
  waves(out) {
    const s = loopNoise(noiseB), lp = filt("lowpass", 400), g = gainN(0.12);
    s.connect(lp).connect(g).connect(out);
    const s2 = loopNoise(noiseP), hp = filt("highpass", 1400), g2 = gainN(0);
    s2.connect(hp).connect(filt("lowpass", 5000)).connect(g2).connect(out);
    let next = ctx.currentTime + 0.1;
    return {
      step(h) {
        while (next < h) {
          const t = next, d = 6 + Math.random() * 4, peak = 0.5 + Math.random() * 0.35;
          g.gain.setValueAtTime(0.12, t); g.gain.linearRampToValueAtTime(peak, t + d * 0.45); g.gain.linearRampToValueAtTime(0.12, t + d);
          lp.frequency.setValueAtTime(350, t); lp.frequency.linearRampToValueAtTime(950, t + d * 0.45); lp.frequency.linearRampToValueAtTime(350, t + d);
          g2.gain.setValueAtTime(0, t); g2.gain.linearRampToValueAtTime(0, t + d * 0.38); g2.gain.linearRampToValueAtTime(peak * 0.16, t + d * 0.52); g2.gain.linearRampToValueAtTime(0, t + d * 0.92);
          next = t + d;
        }
      },
      stop() { s.stop(); s2.stop(); },
    };
  },
  rain(out) {
    const s = loopNoise(noiseP), g = gainN(0.34);
    s.connect(filt("highpass", 600)).connect(filt("lowpass", 6500)).connect(g).connect(out);
    const s2 = loopNoise(noiseB), g2 = gainN(0.16);
    s2.connect(filt("lowpass", 280)).connect(g2).connect(out);
    let next = ctx.currentTime + 0.05;
    return {
      step(h) {
        while (next < h) {
          burst(next, out, { f: 1800 + Math.random() * 3800, q: 4, v: 0.05 + Math.random() * 0.12, len: 0.03 + Math.random() * 0.05, pan: Math.random() * 1.6 - 0.8 });
          next += 0.035 + Math.random() * 0.13;
        }
      },
      stop() { s.stop(); s2.stop(); },
    };
  },
  fire(out) {
    const s = loopNoise(noiseB), g = gainN(0.3);
    s.connect(filt("lowpass", 380)).connect(g).connect(out);
    let next = ctx.currentTime + 0.05, fl = ctx.currentTime;
    return {
      step(h) {
        while (next < h) {
          const n = Math.random() < 0.15 ? 3 + Math.floor(Math.random() * 5) : 1 + Math.floor(Math.random() * 2);
          let t = next;
          for (let i = 0; i < n; i++) {
            burst(t, out, { type: "highpass", f: 1200 + Math.random() * 2500, v: 0.08 + Math.random() * 0.25, len: 0.006 + Math.random() * 0.018, pan: Math.random() * 0.8 - 0.4 });
            t += 0.01 + Math.random() * 0.05;
          }
          next += 0.08 + Math.random() * 0.45;
        }
        while (fl < h) { fl += 0.4; g.gain.linearRampToValueAtTime(0.22 + Math.random() * 0.18, fl); }
      },
      stop() { s.stop(); },
    };
  },
  hearth(out) {
    // 暖爐：低沉溫暖的火聲，劈啪聲比營火少、比較柔
    const s = loopNoise(noiseB), g = gainN(0.36), lp = filt("lowpass", 260);
    s.connect(lp).connect(g).connect(out);
    const s2 = loopNoise(noiseP), g2 = gainN(0.03);
    s2.connect(filt("bandpass", 900, 0.7)).connect(g2).connect(out);
    let next = ctx.currentTime + 0.2, fl = ctx.currentTime;
    return {
      step(h) {
        while (next < h) {
          burst(next, out, { type: "highpass", f: 1500 + Math.random() * 1500, v: 0.05 + Math.random() * 0.12, len: 0.008 + Math.random() * 0.015, pan: Math.random() * 0.6 - 0.3 });
          next += 0.25 + Math.random() * 1.1;
        }
        while (fl < h) { fl += 0.6; g.gain.linearRampToValueAtTime(0.3 + Math.random() * 0.12, fl); }
      },
      stop() { s.stop(); s2.stop(); },
    };
  },
  night(out) {
    const s = loopNoise(noiseP), g = gainN(0.05), lp = filt("lowpass", 500);
    s.connect(lp).connect(g).connect(out);
    const crickets = [
      { f: 4300, period: 0.9, pan: -0.5, next: ctx.currentTime + 0.3 },
      { f: 4750, period: 1.25, pan: 0.55, next: ctx.currentTime + 0.8 },
      { f: 3900, period: 2.1, pan: 0.1, next: ctx.currentTime + 1.6, soft: true },
    ];
    let wind = ctx.currentTime;
    const chirp = (t, c) => {
      const o = ctx.createOscillator(), e = ctx.createGain(), v = c.soft ? 0.006 : 0.011;
      o.type = "sine"; o.frequency.value = c.f * (0.99 + Math.random() * 0.02);
      e.gain.setValueAtTime(0, t);
      const pulses = 3 + (Math.random() < 0.4 ? 1 : 0);
      for (let i = 0; i < pulses; i++) {
        const p = t + i * 0.05;
        e.gain.setValueAtTime(0, p); e.gain.linearRampToValueAtTime(v, p + 0.006); e.gain.linearRampToValueAtTime(v * 0.8, p + 0.02); e.gain.linearRampToValueAtTime(0, p + 0.028);
      }
      o.connect(e).connect(panN(c.pan)).connect(out);
      o.start(t); o.stop(t + pulses * 0.05 + 0.05);
    };
    return {
      step(h) {
        for (const c of crickets) while (c.next < h) {
          if (Math.random() < 0.9) chirp(c.next, c);
          c.next += c.period * (0.92 + Math.random() * 0.16) + (Math.random() < 0.08 ? 2 + Math.random() * 3 : 0);
        }
        while (wind < h) { wind += 3; g.gain.linearRampToValueAtTime(0.03 + Math.random() * 0.05, wind); lp.frequency.linearRampToValueAtTime(350 + Math.random() * 400, wind); }
      },
      stop() { s.stop(); },
    };
  },
};

// ---------- 音樂盒（隨機生成的原創旋律，五聲音階，不會重複也不會刺耳） ----------
const PROGS = [
  [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]],
  [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]],
  [[53, 57, 60], [55, 59, 62], [52, 55, 59], [57, 60, 64]],
];
const PENTA = [72, 74, 76, 79, 81, 84, 86, 88];
function bell(out, m, t, v, dec) {
  const f = 440 * Math.pow(2, (m - 69) / 12);
  const o1 = ctx.createOscillator(), o2 = ctx.createOscillator(), g1 = ctx.createGain(), g2 = ctx.createGain();
  o1.type = "sine"; o1.frequency.value = f; o2.type = "sine"; o2.frequency.value = f * 4.02;
  g1.gain.setValueAtTime(0.0001, t); g1.gain.linearRampToValueAtTime(v, t + 0.005); g1.gain.exponentialRampToValueAtTime(0.0001, t + dec);
  g2.gain.setValueAtTime(0.0001, t); g2.gain.linearRampToValueAtTime(v * 0.22, t + 0.003); g2.gain.exponentialRampToValueAtTime(0.0001, t + dec * 0.25);
  o1.connect(g1); o2.connect(g2); g1.connect(out); g2.connect(out); g1.connect(verb); g2.connect(verb);
  o1.start(t); o2.start(t); o1.stop(t + dec + 0.05); o2.stop(t + dec + 0.05);
}
function musicBox(out) {
  const beat = 60 / 66;
  let next = ctx.currentTime + 0.2, bar = 0, prog = PROGS[0], last = 79;
  return {
    step(h) {
      while (next < h) {
        const ch = prog[bar % 4], t0 = next;
        bell(out, ch[0] - 12, t0, 0.09, 3.4);
        if (Math.random() < 0.6) bell(out, ch[0] - 5, t0 + 2 * beat, 0.05, 2.6);
        const arp = [0, 1, 2, 1, 0, 1, 2, 1];
        for (let i = 0; i < 8; i++) if (Math.random() < 0.7) bell(out, ch[arp[i]] + 12, t0 + (i * beat) / 2, 0.028, 1.4);
        for (let b = 0; b < 4; b++) {
          if (Math.random() < (b === 0 ? 0.08 : 0.28)) continue;
          const tones = ch.map((n) => (n % 12));
          let pool = PENTA.filter((n) => Math.abs(n - last) <= 5);
          if (b % 2 === 0) { const ct = pool.filter((n) => tones.includes(n % 12)); if (ct.length) pool = ct; }
          const n = pool[Math.floor(Math.random() * pool.length)] ?? last;
          last = n;
          bell(out, n, t0 + b * beat, 0.085, 2.3);
          if (Math.random() < 0.22) {
            const n2 = PENTA[Math.max(0, Math.min(PENTA.length - 1, PENTA.indexOf(n) + (Math.random() < 0.5 ? -1 : 1)))];
            bell(out, n2, t0 + b * beat + beat / 2, 0.065, 1.8); last = n2;
          }
        }
        bar++;
        if (bar % 8 === 0) prog = PROGS[Math.floor(Math.random() * PROGS.length)];
        next += 4 * beat;
      }
    },
    stop() {},
  };
}

// ---------- 聖誕音樂盒：公版古典聖誕歌（Jingle Bells、Silent Night、We Wish You a Merry Christmas）----------
// 每個音是 [MIDI 音高, 拍數]，0 代表休止；chords 是每小節的低音
const N = { x: 67, y: 69, z: 71, C: 72, D: 74, E: 76, F: 77, G: 79, A: 81, B: 83, c: 84, d: 86, e: 88, f: 89, g: 91 };
const CAROLS = [
  { name: "Jingle Bells", bpm: 116, beats: 4, bells: true,
    notes: "E1 E1 E2|E1 E1 E2|E1 G1 C1.5 D.5|E4|F1 F1 F1.5 F.5|F1 E1 E1 E.5 E.5|E1 D1 D1 E1|D2 G2|E1 E1 E2|E1 E1 E2|E1 G1 C1.5 D.5|E4|F1 F1 F1 F1|F1 E1 E1 E.5 E.5|G1 G1 F1 D1|C4",
    chords: [48, 48, 48, 48, 53, 48, 50, 55, 48, 48, 48, 48, 53, 48, 55, 48] },
  { name: "Silent Night", bpm: 84, beats: 3,
    notes: "G1.5 A.5 G1|E3|G1.5 A.5 G1|E3|d2 d1|B3|c2 c1|G3|A2 A1|c1.5 B.5 A1|G1.5 A.5 G1|E3|A2 A1|c1.5 B.5 A1|G1.5 A.5 G1|E3|d2 d1|f1.5 d.5 B1|c3|e3|c1 G1 E1|G1.5 F.5 D1|C3",
    chords: [48, 48, 48, 48, 55, 55, 48, 48, 53, 53, 48, 48, 53, 53, 48, 48, 55, 55, 48, 48, 48, 55, 48] },
  { name: "We Wish You a Merry Christmas", bpm: 120, beats: 3, pickup: "G1",
    notes: "c1 c.5 d.5 c.5 B.5|A1 A1 A1|d1 d.5 e.5 d.5 c.5|B1 G1 G1|e1 e.5 f.5 e.5 d.5|c1 A1 G.5 G.5|A1 d1 B1|c3",
    chords: [48, 53, 50, 55, 52, 57, 55, 48] },
];
// ---------- 新春音樂盒：公版民謠（新年好、茉莉花）和一首小島自己的新春小曲，配上小鼓和鈸 ----------
const CNY_SONGS = [
  { name: "丟丟銅仔", bpm: 96, beats: 2, perc: "train",
    notes: "G.5 A.5 c.5 d.5|e1 d1|d.5 c.5 A.5 c.5|d2|c.5 A.5 G.5 A.5|G2|A.5 A.5 G.5 A.5|c1 A1|G.5 G.5 E.5 G.5|A1 G1|E.5 D.5 E.5 G.5|A.5 G.5 E.5 D.5|E.5 G.5 A1|G2",
    chords: [48, 55, 53, 55, 57, 48, 57, 53, 48, 57, 48, 57, 55, 48] },
  { name: "廟口鬧熱", bpm: 132, beats: 4, perc: "temple",
    notes: "G.5 A.5 c1 A1 G1|E.5 G.5 A1 G2|c1 d.5 c.5 A1 G1|A4|G.5 A.5 c1 d1 e1|d.5 c.5 A1 c2|A1 G.5 E.5 D1 E1|G4|e1 d1 c1 d1|e.5 d.5 c1 A2|c1 A1 G1 E1|D4|E1 G1 A1 c1|d.5 e.5 d1 c2|A1 G.5 E.5 D1 E1|C4",
    chords: [48, 57, 53, 57, 48, 53, 57, 48, 48, 57, 53, 55, 48, 55, 55, 48] },
  { name: "小島新春", bpm: 120, beats: 4, perc: "temple",
    notes: "G1 A1 c2|A1 G1 E2|G1 E1 D1 C1|D4|E1 G1 A2|c1 A1 G2|E1 D1 E1 G1|C4|c1 c1 A1 G1|A1 c1 d2|e1 d1 c1 A1|G4|A1 G1 E1 D1|E1 G1 A2|G1 E1 D1 E1|C4",
    chords: [48, 57, 48, 55, 48, 53, 48, 48, 53, 53, 48, 52, 53, 57, 55, 48] },
];
// 北管小鑼「鏘」：音高往上滑一點
function luo(out, t) {
  const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain();
  o.type = "triangle"; o.frequency.setValueAtTime(640, t); o.frequency.linearRampToValueAtTime(720, t + 0.15);
  o2.type = "sine"; o2.frequency.setValueAtTime(640 * 1.51, t); o2.frequency.linearRampToValueAtTime(720 * 1.51, t + 0.15);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.045, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
  o.connect(g); o2.connect(g); g.connect(out); g.connect(verb);
  o.start(t); o2.start(t); o.stop(t + 0.6); o2.stop(t + 0.6);
}
function parseBar(str) { return str.trim().split(/\s+/).map((t) => [N[t[0]] ?? 0, Number(t.slice(1))]); }
function carols(out, list = CAROLS) {
  let song = 0, t0 = ctx.currentTime + 0.3, queue = [], qi = 0;
  const load = () => {
    const s = list[song % list.length], beat = 60 / s.bpm; queue = []; qi = 0;
    let t = 0;
    if (s.pickup) for (const [m, d] of parseBar(s.pickup)) { queue.push({ t, m, d, v: 0.09 }); t += d; }
    s.notes.split("|").forEach((bar, bi) => {
      const root = s.chords[bi];
      if (root) { queue.push({ t, m: root, d: s.beats, v: 0.075, bass: true }); queue.push({ t: t + (s.beats === 4 ? 2 : 1), m: root + 7, d: s.beats / 2, v: 0.04, bass: true }); }
      if (s.bells) for (let b = 0; b < s.beats; b++) queue.push({ t: t + b, bell: true });
      if (s.perc === "temple") for (const k of [0, 2]) { queue.push({ t: t + k, drum: true }, { t: t + k + 0.5, drum: true, soft: true }, { t: t + k + 1, luo: true }, { t: t + k + 1, cym: true }); }
      if (s.perc === "train") queue.push({ t, drum: true }, { t: t + 0.5, wood: true }, { t: t + 1, drum: true, soft: true }, { t: t + 1.5, wood: true });
      if (s.drum) { queue.push({ t, drum: true }); if (s.beats === 4) queue.push({ t: t + 2, drum: true, soft: true }); queue.push({ t: t + s.beats - 1, cym: true }); }
      for (const [m, d] of parseBar(bar)) { if (m) queue.push({ t, m, d, v: 0.095 }); t += d; }
    });
    queue.sort((a, b) => a.t - b.t);
    return { beat, len: t };
  };
  let cur = load();
  return {
    step(h) {
      while (true) {
        if (qi >= queue.length) {
          if (t0 + cur.len * cur.beat + 2.2 > h) return;
          t0 += cur.len * cur.beat + 2.2; song++; cur = load();
        }
        const ev = queue[qi], at = t0 + ev.t * cur.beat;
        if (at > h) return;
        if (ev.bell) { for (let k = 0; k < 3; k++) burst(at + k * 0.018, out, { type: "highpass", f: 6500, v: 0.025, len: 0.06, pan: (k - 1) * 0.3 }); }
        else if (ev.drum) { burst(at, out, { type: "lowpass", f: 160, q: 2, v: ev.soft ? 0.12 : 0.2, len: 0.16 }); burst(at, out, { type: "bandpass", f: 420, q: 1.5, v: 0.03, len: 0.05 }); }
        else if (ev.luo) luo(out, at);
        else if (ev.wood) burst(at, out, { type: "bandpass", f: 1700, q: 12, v: 0.11, len: 0.06, pan: -0.15 });
        else if (ev.cym) burst(at, out, { type: "highpass", f: 5200, q: 0.7, v: 0.03, len: 0.35, pan: 0.2 });
        else bell(out, ev.m, at, ev.v, ev.bass ? Math.min(3, ev.d * cur.beat + 0.8) : Math.min(2.4, ev.d * cur.beat + 1));
        qi++;
      }
    },
    stop() {},
  };
}

// ---------- 開關與排程 ----------
function startGen(fn, bus) {
  const g = gainN(0), now = ctx.currentTime;
  g.connect(bus);
  g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(1, now + 1.5);
  const gen = fn(g);
  return {
    step: gen.step,
    stop() {
      const t = ctx.currentTime;
      g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + 1.2);
      setTimeout(() => { try { gen.stop(); } catch {} g.disconnect(); }, 1400);
    },
  };
}
function resolveAmb() {
  if (cfg.amb !== "auto") return cfg.amb;
  const w = weatherNow() || {};
  if (w.kind === "rain" || w.kind === "storm") return "rain";
  if (w.kind === "snow") return "fire";
  if (w.phase === "night") return "night";
  return "waves";
}
function tick() {
  if (!ctx) return;
  const h = ctx.currentTime + 1.6;
  musicGen?.step(h); ambGen?.step(h);
}
let onChange = () => {};
export function onSoundChange(fn) { onChange = fn; }

function apply() {
  const want = soundOn();
  if (!want) {
    if (ctx) {
      musicGen?.stop(); musicGen = null; musicNow = null; ambGen?.stop(); ambGen = null; ambKind = null;
      clearInterval(timerId); timerId = null;
      setTimeout(() => { if (!soundOn() && ctx.state === "running") ctx.suspend(); }, 1600);
    }
    return;
  }
  ensure();
  if (ctx.state !== "running") ctx.resume();
  const t = ctx.currentTime;
  master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(master.gain.value, t); master.gain.linearRampToValueAtTime(cfg.vol, t + 0.4);
  const mk = musicKind();
  if (mk !== musicNow) {
    musicGen?.stop(); musicGen = null; musicNow = mk;
    if (mk === "box") musicGen = startGen(musicBox, musicBus);
    if (mk === "xmas") musicGen = startGen(carols, musicBus);
    if (mk === "cny") musicGen = startGen((o) => carols(o, CNY_SONGS), musicBus);
  }
  const k = resolveAmb();
  if (k !== ambKind) {
    ambGen?.stop(); ambGen = null; ambKind = k;
    if (k !== "off" && GENS[k]) ambGen = startGen(GENS[k], ambBus);
  }
  if (!timerId) timerId = setInterval(tick, 250);
  tick();
}

export function setSound(patch) {
  Object.assign(cfg, patch); saveCfg();
  if ("music" in patch || "amb" in patch) paused = false;
  apply(); onChange();
}
export function toggleSound() {
  if (soundOn()) paused = true;
  else { paused = false; if (cfg.music === "off" && cfg.amb === "off") { cfg.music = inDecember() ? "xmas" : cnyInfo().on ? "cny" : "box"; cfg.amb = "auto"; saveCfg(); } }
  apply(); onChange();
}
// 天氣或日夜變了，「跟著天氣」就換聲音
export function refreshSoundAuto() { if (ctx && soundOn() && cfg.amb === "auto" && resolveAmb() !== ambKind) apply(); }

// 瀏覽器規定要先點一下畫面才能出聲：上次有開，就在第一次點擊時接著播
export function initSound() {
  if (cfg.music === "off" && cfg.amb === "off") return;
  paused = true;
  const go = (e) => {
    removeEventListener("pointerdown", go, true);
    if (e.target?.closest?.("#soundBtn")) return; // 點的就是聲音按鈕：交給按鈕自己處理
    paused = false; apply(); onChange();
  };
  addEventListener("pointerdown", go, true);
}
