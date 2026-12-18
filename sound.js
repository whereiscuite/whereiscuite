// 背景聲音：音樂盒 + 環境白噪音，全部在手機上即時合成，不需要音檔
const KEY = "ci_sound";
export const AMBIENTS = [
  { id: "off", emoji: "🔇", name: "不要" },
  { id: "auto", emoji: "🌤️", name: "跟著天氣" },
  { id: "waves", emoji: "🌊", name: "海浪" },
  { id: "rain", emoji: "🌧️", name: "雨聲" },
  { id: "fire", emoji: "🔥", name: "營火" },
  { id: "night", emoji: "🌙", name: "夜晚蟲鳴" },
];
export const TIMERS = [0, 15, 30, 60];

let cfg = { music: false, amb: "off", vol: 0.6, timer: 0 };
try { Object.assign(cfg, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch {}
const saveCfg = () => { try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch {} };

let ctx = null, master, musicBus, ambBus, verb, noiseW, noiseP, noiseB;
let musicGen = null, ambGen = null, ambKind = null, timerId = null, stopAt = 0, paused = false;
let weatherNow = () => ({ kind: "clear", phase: "day" });

export const soundCfg = () => ({ ...cfg });
export const soundOn = () => !paused && (cfg.music || cfg.amb !== "off");
export const sleepLeft = () => (stopAt && !paused ? Math.max(0, Math.ceil((stopAt - Date.now()) / 60e3)) : 0);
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
  if (stopAt && Date.now() >= stopAt) { stopAt = 0; paused = true; apply(); onChange(); return; }
  const h = ctx.currentTime + 1.6;
  musicGen?.step(h); ambGen?.step(h);
}
let onChange = () => {};
export function onSoundChange(fn) { onChange = fn; }

function apply() {
  const want = soundOn();
  if (!want) {
    if (ctx) {
      musicGen?.stop(); musicGen = null; ambGen?.stop(); ambGen = null; ambKind = null;
      clearInterval(timerId); timerId = null;
      setTimeout(() => { if (!soundOn() && ctx.state === "running") ctx.suspend(); }, 1600);
    }
    return;
  }
  ensure();
  if (ctx.state !== "running") ctx.resume();
  const t = ctx.currentTime;
  master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(master.gain.value, t); master.gain.linearRampToValueAtTime(cfg.vol, t + 0.4);
  if (cfg.music && !musicGen) musicGen = startGen(musicBox, musicBus);
  if (!cfg.music && musicGen) { musicGen.stop(); musicGen = null; }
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
  if ("music" in patch || "amb" in patch || "timer" in patch) stopAt = cfg.timer ? Date.now() + cfg.timer * 60e3 : 0;
  apply(); onChange();
}
export function toggleSound() {
  if (soundOn()) { paused = true; stopAt = 0; }
  else { paused = false; if (!cfg.music && cfg.amb === "off") { cfg.music = true; cfg.amb = "auto"; saveCfg(); } stopAt = cfg.timer ? Date.now() + cfg.timer * 60e3 : 0; }
  apply(); onChange();
}
// 天氣或日夜變了，「跟著天氣」就換聲音
export function refreshSoundAuto() { if (ctx && soundOn() && cfg.amb === "auto" && resolveAmb() !== ambKind) apply(); }

// 瀏覽器規定要先點一下畫面才能出聲：上次有開，就在第一次點擊時接著播
export function initSound() {
  if (!(cfg.music || cfg.amb !== "off")) return;
  paused = true;
  const go = (e) => {
    removeEventListener("pointerdown", go, true);
    if (e.target?.closest?.("#soundBtn")) return; // 點的就是聲音按鈕：交給按鈕自己處理
    paused = false; stopAt = cfg.timer ? Date.now() + cfg.timer * 60e3 : 0; apply(); onChange();
  };
  addEventListener("pointerdown", go, true);
}
