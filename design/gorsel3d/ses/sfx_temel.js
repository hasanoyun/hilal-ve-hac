// Ses efektleri: Web Audio ile anlık sentezlenir (dosya gerekmez), taş salon yankısıyla.
// assets/manifest.json'da "sfx/<ad>" varsa o kayıt çalınır. Boru sesleri (horn, threat, win, lose) gerçek kayıttır:
// "War Horns" — Eldritch Grim, OpenGameArt.org, CC0 (tools/cut_sfx.py ile kesildi).
//
// Sesler: arayüz (click, tab, panelOpen/Close, select, notify, error, speed), şehir/ordu (build, built, drums, heal, horn, moveReady, reinforce),
// savaş (clash, win, lose, flag, threat, siege, holy), ödül (coins, spend, levelup, celebrate, reveal1-3), sandık (chest…chestBoom).
// Dönem paleti: ud, kudüm/nakkare, kös, def, zil, ney; ahşap/parşömen arayüz. Tasarım: design/gorsel3d/ses/.

const VOL_KEY = 'hh-sfx-vol';
const MUTE_KEY = 'hh-sfx-mute';

let ctx = null, master = null, dry = null, wet = null, buses = {};
const buffers = {}, lastAt = {};
let vol = 0.8, muted = false;
try { vol = +(localStorage.getItem(VOL_KEY) ?? 0.8); muted = localStorage.getItem(MUTE_KEY) === '1'; } catch { /* yok say */ }

// Aynı ses art arda çok çalmasın (yapay zekâ savaşları vb.)
const MIN_GAP = { clash: 0.9, win: 1.2, lose: 1.2, flag: 0.8, threat: 4, siege: 3, holy: 5, built: 0.6, click: 0.05, tab: 0.05, select: 0.08, notify: 0.6, error: 0.3, coins: 0.4, spend: 0.3, levelup: 0.5, celebrate: 1, reveal1: 0.2, reveal2: 0.2, reveal3: 0.4 };

// Karışım grafiği: ses → grup (ui/world/battle/reward/alert) → dry → master → kompresör
// Yankı dönüşü 180 Hz altını ve 3.6 kHz üstünü keser: davul kuyrukları salonda birikmez, telefonda çamurlaşmaz.
function graph(c, withComp = true) {
  ctx = c;
  master = c.createGain();
  master.gain.value = muted ? 0 : vol;
  if (withComp) {
    const comp = c.createDynamicsCompressor();
    comp.threshold.value = -12; comp.knee.value = 8; comp.ratio.value = 3.5; comp.attack.value = 0.003; comp.release.value = 0.25;
    const post = c.createGain(); post.gain.value = 1.5; // karışım hedefleri düşük tutuldu: kompresörden sonra toparla
    master.connect(comp).connect(post).connect(c.destination);
  } else master.connect(c.destination);
  dry = c.createGain(); dry.connect(master);
  buses = {};
  for (const b of ['ui', 'world', 'battle', 'reward', 'alert']) { const g = c.createGain(); g.connect(dry); buses[b] = g; }
  const conv = c.createConvolver();
  const len = Math.floor(c.sampleRate * 2.2);
  const ir = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = ir.getChannelData(ch);
    for (let i = 0; i < len; i++) {
      const t = i / c.sampleRate;
      d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6) * (t < 0.012 ? t / 0.012 : 1);
    }
  }
  conv.buffer = ir;
  const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 180;
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3600;
  wet = c.createGain(); wet.gain.value = 0.28;
  wet.connect(conv).connect(hp).connect(lp).connect(master);
}

function init() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  graph(new AC());
  return ctx;
}

// Tarayıcılar sesi ancak bir dokunuştan sonra açar
export function unlockAudio() {
  const once = () => {
    const c = init();
    if (c && c.state === 'suspended') c.resume();
    // Kayıtları önceden çöz: ilk çalışta gecikme olmasın
    if (c) for (const k of Object.keys(window.__art || {})) if (k.startsWith('sfx/')) loadFile(k.slice(4));
    window.removeEventListener('pointerdown', once, true);
    window.removeEventListener('keydown', once, true);
  };
  window.addEventListener('pointerdown', once, true);
  window.addEventListener('keydown', once, true);
}

export const isMuted = () => muted;
// Dinleme sayfası için: ses bağlamını bir dokunuşla hemen açar (oyun bunu kullanmaz)
export async function audioReady() { const c = init(); if (c && c.state !== 'running') { try { await c.resume(); } catch { /* yok say */ } } return c?.state || 'yok'; }
export function setMuted(m) {
  muted = m;
  try { localStorage.setItem(MUTE_KEY, m ? '1' : '0'); } catch { /* yok say */ }
  if (master) master.gain.setTargetAtTime(m ? 0 : vol, ctx.currentTime, 0.05);
}
export function setVolume(v) {
  vol = Math.max(0, Math.min(1, v));
  try { localStorage.setItem(VOL_KEY, String(vol)); } catch { /* yok say */ }
  if (master && !muted) master.gain.setTargetAtTime(vol, ctx.currentTime, 0.05);
}

// ---------- Yapı taşları ----------
// Her ses kendi grubuna, kendi seviyesiyle ve hafif bir stereo konumla gider; o anki sesin ayarı CUR'dadır
let CUR = { bus: 'world', lvl: 1, pan: 0, rv: 1 };
const out = (g, rev = 0.3) => {
  let node = g;
  if (CUR.lvl !== 1) { const l = ctx.createGain(); l.gain.value = CUR.lvl; node.connect(l); node = l; }
  if (CUR.pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = CUR.pan; node.connect(p); node = p; }
  node.connect(buses[CUR.bus] || dry);
  const r = rev * CUR.rv;
  if (r > 0) { const sg = ctx.createGain(); sg.gain.value = r; node.connect(sg).connect(wet); }
  return g;
};
const env = (g, t, a, peak, d, sus = 0, rel = 0.05, len = 0) => {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(peak, t + a);
  if (len) {
    g.gain.setTargetAtTime(sus * peak, t + a, d / 3);
    g.gain.setTargetAtTime(0.0001, t + len, rel / 3);
  } else g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
};
let noiseBuf = null;
const noise = () => {
  if (noiseBuf) return noiseBuf;
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 1.5, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return noiseBuf;
};
const rnd = (a, b) => a + Math.random() * (b - a);

// Pirinç nefesli: 3 hafif akortsuz testere dalga + alt oktav, açılan filtre (pirinç "patlaması"),
// notanın başında aşağıdan kayma, gecikmeli vibrato ve nefes sesi
function brass(t, freq, len, peak = 0.22, bright = 1) {
  const g = ctx.createGain();
  const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 2.2;
  const cut = freq * 2.2 * bright;
  f.frequency.setValueAtTime(freq * 1.1, t);
  f.frequency.exponentialRampToValueAtTime(Math.min(9000, freq * 7 * bright), t + 0.06);
  f.frequency.setTargetAtTime(Math.min(7000, cut * 1.6), t + 0.07, 0.12);
  f.frequency.setTargetAtTime(freq * 1.5, t + len - 0.02, 0.05);
  f.connect(g);
  const lfo = ctx.createOscillator(); lfo.frequency.value = 5.3;
  const lfoG = ctx.createGain(); lfoG.gain.setValueAtTime(0, t); lfoG.gain.linearRampToValueAtTime(freq * 0.006, t + Math.min(0.35, len));
  lfo.connect(lfoG);
  const oscs = [[-5, 'sawtooth', 0.5], [0, 'sawtooth', 0.6], [6, 'sawtooth', 0.5], [-1200, 'triangle', 0.35]];
  for (const [cents, type, lv] of oscs) {
    const o = ctx.createOscillator(); o.type = type;
    const fr = freq * Math.pow(2, cents / 1200);
    o.frequency.setValueAtTime(fr * 0.97, t);
    o.frequency.exponentialRampToValueAtTime(fr, t + 0.045);
    lfoG.connect(o.frequency);
    const og = ctx.createGain(); og.gain.value = lv;
    o.connect(og).connect(f);
    o.start(t); o.stop(t + len + 0.3);
  }
  lfo.start(t); lfo.stop(t + len + 0.3);
  // Nefes: notanın başında bant geçiren gürültü
  const n = ctx.createBufferSource(); n.buffer = noise();
  const nf = ctx.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.value = freq * 3; nf.Q.value = 1.2;
  const ng = ctx.createGain(); env(ng, t, 0.01, peak * 0.25, 0.09);
  n.connect(nf).connect(ng).connect(out(ctx.createGain(), 0.2));
  n.start(t); n.stop(t + 0.15);
  env(g, t, 0.03, peak, 0.15, 0.78, 0.09, len);
  out(g, 0.38);
}

// Davul: perdesi düşen alçak sinüs + deri tokadı (gürültü)
function drum(t, peak = 0.7, f0 = 110, f1 = 48) {
  const o = ctx.createOscillator(); o.type = 'sine';
  o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + 0.18);
  const g = ctx.createGain(); env(g, t, 0.004, peak, 0.55);
  o.connect(g); out(g, 0.35);
  o.start(t); o.stop(t + 0.7);
  // Telefon hoparlörü 100 Hz altını vermez: gövdeyi 2. harmonikle duyulur kıl
  const o2 = ctx.createOscillator(); o2.type = 'sine';
  o2.frequency.setValueAtTime(f0 * 2, t); o2.frequency.exponentialRampToValueAtTime(f1 * 2, t + 0.15);
  const g2 = ctx.createGain(); env(g2, t, 0.003, peak * 0.35, 0.25);
  o2.connect(g2); out(g2, 0.3); o2.start(t); o2.stop(t + 0.4);
  const n = ctx.createBufferSource(); n.buffer = noise();
  const nf = ctx.createBiquadFilter(); nf.type = 'lowpass'; nf.frequency.value = 1400;
  const ng = ctx.createGain(); env(ng, t, 0.002, peak * 0.35, 0.09);
  n.connect(nf).connect(ng); out(ng, 0.3);
  n.start(t); n.stop(t + 0.15);
}

// Çekiç: tahta/taş vuruşu + kısa metal çınlama
function hammer(t, peak = 0.5, pitch = 1, metal = 1) {
  const n = ctx.createBufferSource(); n.buffer = noise();
  const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1700 * pitch; bp.Q.value = 1.8;
  const ng = ctx.createGain(); env(ng, t, 0.001, peak, 0.07);
  n.connect(bp).connect(ng); out(ng, 0.25);
  n.start(t, rnd(0, 1)); n.stop(t + 0.12);
  const o = ctx.createOscillator(); o.type = 'sine';
  o.frequency.setValueAtTime(190 * pitch, t); o.frequency.exponentialRampToValueAtTime(80 * pitch, t + 0.08);
  const g = ctx.createGain(); env(g, t, 0.002, peak * 0.9, 0.12);
  o.connect(g); out(g, 0.2);
  o.start(t); o.stop(t + 0.2);
  for (const [r, lv] of [[2350, 0.1], [3710, 0.06], [5230, 0.035]]) {
    const m = ctx.createOscillator(); m.frequency.value = r * pitch * rnd(0.98, 1.02);
    const mg = ctx.createGain(); env(mg, t, 0.001, peak * lv * metal, 0.22);
    m.connect(mg); out(mg, 0.35);
    m.start(t); m.stop(t + 0.3);
  }
}

// Çan: kilise/saray çanı kısmi frekansları, uzun sönüm
function bell(t, freq, peak = 0.18, dec = 1.8) {
  for (const [r, lv, dk] of [[0.5, 0.35, 1.2], [1, 1, 1], [1.19, 0.45, 0.7], [1.5, 0.35, 0.6], [2, 0.5, 0.55], [2.52, 0.25, 0.4], [3.01, 0.18, 0.3], [4.2, 0.1, 0.2]]) {
    const o = ctx.createOscillator(); o.frequency.value = freq * r;
    const g = ctx.createGain(); env(g, t, 0.002, peak * lv, dec * dk);
    o.connect(g); out(g, 0.45);
    o.start(t); o.stop(t + dec * dk + 0.1);
  }
}

// Kılıç çarpışması: inarmonik metal kısmiler + keskin gürültü
function clang(t, peak = 0.35, pitch = 1) {
  const n = ctx.createBufferSource(); n.buffer = noise();
  const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 2500;
  const ng = ctx.createGain(); env(ng, t, 0.001, peak * 0.8, 0.06);
  n.connect(hp).connect(ng); out(ng, 0.3);
  n.start(t, rnd(0, 1)); n.stop(t + 0.1);
  for (const [r, lv, d] of [[1, 0.5, 0.5], [2.76, 0.35, 0.38], [5.40, 0.22, 0.28], [8.93, 0.03, 0.12], [1.47, 0.18, 0.32]]) {
    const o = ctx.createOscillator(); o.frequency.value = 690 * pitch * r * rnd(0.99, 1.01);
    const g = ctx.createGain(); env(g, t, 0.001, peak * lv, d);
    o.connect(g); out(g, 0.5);
    o.start(t); o.stop(t + d + 0.05);
  }
}

// Hışırtı: bayrak dalgalanması / parşömen
function swish(t, peak = 0.25, len = 0.35, f0 = 600, f1 = 3000) {
  const n = ctx.createBufferSource(); n.buffer = noise();
  const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 0.9;
  bp.frequency.setValueAtTime(f0, t); bp.frequency.exponentialRampToValueAtTime(f1, t + len);
  const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + len * 0.4); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  n.connect(bp).connect(g); out(g, 0.3);
  n.start(t, rnd(0, 1)); n.stop(t + len + 0.05);
}

// Sikke şıngırtısı
function coin(t, peak = 0.12, f = rnd(1600, 2500)) {
  for (const [r, lv] of [[1, 1], [1.42, 0.4], [2.03, 0.15]]) {
    const o = ctx.createOscillator(); o.frequency.value = f * r;
    const g = ctx.createGain(); env(g, t, 0.001, peak * lv, rnd(0.12, 0.3));
    o.connect(g); out(g, 0.4);
    o.start(t); o.stop(t + 0.4);
  }
}

// Gıcırtı: tahta kapak (düzensiz darbeler, bant geçiren)
function creak(t, len = 0.45, peak = 0.3) {
  const o = ctx.createOscillator(); o.type = 'sawtooth';
  o.frequency.setValueAtTime(38, t); o.frequency.linearRampToValueAtTime(70, t + len * 0.6); o.frequency.linearRampToValueAtTime(45, t + len);
  const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 900; bp.Q.value = 4;
  const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + 0.05); g.gain.setTargetAtTime(0.0001, t + len - 0.08, 0.04);
  o.connect(bp).connect(g); out(g, 0.3);
  o.start(t); o.stop(t + len + 0.1);
}

// Kilit dili / mandal: kısa keskin tık + çelik kısmi frekanslar + gövdeden gelen boğuk vuruş
function latch(t, peak = 0.4, pitch = 1, body = 1) {
  const n = ctx.createBufferSource(); n.buffer = noise();
  const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 1800 * pitch;
  const ng = ctx.createGain(); env(ng, t, 0.0005, peak, 0.025);
  n.connect(hp).connect(ng); out(ng, 0.12);
  n.start(t, rnd(0, 1)); n.stop(t + 0.05);
  for (const [f, lv, d] of [[2150, 0.32, 0.07], [3420, 0.22, 0.05], [5130, 0.14, 0.035], [6870, 0.08, 0.025]]) {
    const o = ctx.createOscillator(); o.frequency.value = f * pitch * rnd(0.98, 1.02);
    const g = ctx.createGain(); env(g, t, 0.0005, peak * lv, d);
    o.connect(g); out(g, 0.15);
    o.start(t); o.stop(t + d + 0.03);
  }
  if (body > 0) {
    const o = ctx.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(170 * pitch, t); o.frequency.exponentialRampToValueAtTime(70, t + 0.07);
    const g = ctx.createGain(); env(g, t, 0.001, peak * 0.9 * body, 0.1);
    o.connect(g); out(g, 0.1);
    o.start(t); o.stop(t + 0.15);
  }
}

// Anahtarın kilide girişi: metal üstünde kayan sürtünme (titreşimli bant geçiren gürültü)
function keyScrape(t, len = 0.2, peak = 0.12) {
  const n = ctx.createBufferSource(); n.buffer = noise();
  const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 6;
  bp.frequency.setValueAtTime(2800, t); bp.frequency.linearRampToValueAtTime(4200, t + len);
  const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t);
  // Pimlerin üstünden geçerken titreşir
  const steps = 6;
  for (let k = 0; k < steps; k++) {
    const tt = t + (len * k) / steps;
    g.gain.linearRampToValueAtTime(peak, tt + 0.008);
    g.gain.linearRampToValueAtTime(peak * 0.25, tt + len / steps);
  }
  g.gain.linearRampToValueAtTime(0.0001, t + len + 0.02);
  n.connect(bp).connect(g); out(g, 0.15);
  n.start(t, rnd(0, 1)); n.stop(t + len + 0.05);
}


// Ahşap tık: minyatür masada tahta piyon / kapak (üçgen dalga, hızlı perde düşüşü + kısa temas gürültüsü)
function wood(t, f, peak = 0.3, dec = 0.06, rev = 0.05) {
  const o = ctx.createOscillator(); o.type = 'triangle';
  o.frequency.setValueAtTime(f * 2.2, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.012);
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2400;
  const g = ctx.createGain(); env(g, t, 0.001, peak, dec);
  o.connect(lp).connect(g); out(g, rev); o.start(t); o.stop(t + dec + 0.05);
  const n = ctx.createBufferSource(); n.buffer = noise();
  const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = Math.min(4000, f * 4.5); bp.Q.value = 2.5;
  const ng = ctx.createGain(); env(ng, t, 0.0005, peak * 0.6, 0.012);
  n.connect(bp).connect(ng); out(ng, rev); n.start(t, rnd(0, 1)); n.stop(t + 0.03);
}
// Saf ton (perde kaydırmalı), yumuşak katman için
function tone(t, f0, f1, peak, dec, type = 'sine', rev = 0.2) {
  const o = ctx.createOscillator(); o.type = type;
  o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dec * 0.8);
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1800;
  const g = ctx.createGain(); env(g, t, 0.003, peak, dec);
  o.connect(lp).connect(g); out(g, rev); o.start(t); o.stop(t + dec + 0.05);
}

// ---------- Dönem çalgıları ----------
// Kudüm / nakkare: küçük gergin deri, perdeli kısa vuruş ("düm" ve "tek")
function kudum(t, peak = 0.5, f = 180, dry2 = false) {
  const o = ctx.createOscillator(); o.type = 'sine';
  o.frequency.setValueAtTime(f * 1.5, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.03);
  const g = ctx.createGain(); env(g, t, 0.002, peak, dry2 ? 0.12 : 0.32);
  o.connect(g); out(g, 0.25); o.start(t); o.stop(t + 0.45);
  const o2 = ctx.createOscillator(); o2.type = 'sine'; o2.frequency.value = f * 2.3;
  const g2 = ctx.createGain(); env(g2, t, 0.001, peak * 0.25, 0.08);
  o2.connect(g2); out(g2, 0.2); o2.start(t); o2.stop(t + 0.15);
  const n = ctx.createBufferSource(); n.buffer = noise();
  const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = dry2 ? 3200 : 1800; bp.Q.value = 1.2;
  const ng = ctx.createGain(); env(ng, t, 0.001, peak * (dry2 ? 0.6 : 0.3), 0.03);
  n.connect(bp).connect(ng); out(ng, 0.15); n.start(t, rnd(0, 1)); n.stop(t + 0.06);
}
// Kös: büyük savaş davulu, uzun ve derin
function kos(t, peak = 0.8) {
  drum(t, peak, 75, 34);
  const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(52, t); o.frequency.exponentialRampToValueAtTime(38, t + 0.5);
  const g = ctx.createGain(); env(g, t, 0.006, peak * 0.6, 1.1);
  o.connect(g); out(g, 0.45); o.start(t); o.stop(t + 1.3);
}
// Def: çerçeve davul + halkaların şıngırtısı
function def(t, peak = 0.35, jingle = 1) {
  kudum(t, peak * 0.7, 140, false);
  for (let k = 0; k < 3; k++) {
    const n = ctx.createBufferSource(); n.buffer = noise();
    const hp = ctx.createBiquadFilter(); hp.type = 'bandpass'; hp.frequency.value = rnd(6000, 8500); hp.Q.value = 2;
    const g = ctx.createGain(); env(g, t + k * 0.012, 0.001, peak * 0.35 * jingle, 0.09);
    n.connect(hp).connect(g); out(g, 0.3); n.start(t + k * 0.012, rnd(0, 1)); n.stop(t + 0.15 + k * 0.012);
  }
}
// Zil: parmak zili / küçük pirinç zil — inarmonik, parlak, uzun kuyruk
function zil(t, peak = 0.12, f = 2200, dec = 1.4) {
  for (const [r, lv, dk] of [[1, 1, 1], [1.51, 0.6, 0.8], [2.27, 0.4, 0.6], [3.12, 0.25, 0.45], [4.07, 0.15, 0.3]]) {
    const o = ctx.createOscillator(); o.frequency.value = f * r * rnd(0.995, 1.005);
    const g = ctx.createGain(); env(g, t, 0.001, peak * lv, dec * dk);
    o.connect(g); out(g, 0.5); o.start(t); o.stop(t + dec * dk + 0.1);
  }
}
// Ney: nefesli kamış — yumuşak sinüs + üçgen, yavaş açılış, gecikmeli vibrato, bol nefes
function ney(t, freq, len = 0.6, peak = 0.12) {
  const g = ctx.createGain(); env(g, t, Math.min(0.12, len * 0.3), peak, 0.2, 0.85, 0.18, len);
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = freq * 4; lp.connect(g);
  const lfo = ctx.createOscillator(); lfo.frequency.value = 5;
  const lg = ctx.createGain(); lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(freq * 0.012, t + len * 0.6); lfo.connect(lg);
  for (const [r, type, lv] of [[1, 'sine', 0.8], [2, 'triangle', 0.18], [3, 'sine', 0.06]]) {
    const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(freq * r * 0.985, t); o.frequency.linearRampToValueAtTime(freq * r, t + 0.08);
    lg.connect(o.frequency);
    const og = ctx.createGain(); og.gain.value = lv; o.connect(og).connect(lp); o.start(t); o.stop(t + len + 0.3);
  }
  lfo.start(t); lfo.stop(t + len + 0.3);
  const n = ctx.createBufferSource(); n.buffer = noise();
  const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = freq * 2.5; bp.Q.value = 0.8;
  const ng = ctx.createGain(); env(ng, t, 0.05, peak * 0.45, 0.2, 0.5, 0.15, len);
  n.connect(bp).connect(ng); out(ng, 0.5); n.start(t, rnd(0, 0.5)); n.stop(t + len + 0.3);
  out(g, 0.55);
}
// Ud teli: koparılmış tel — harmonikler ayrı ayrı söner (tizler hızlı), parlaklık kapanan filtreyle azalır, mızrap tıkı
function oud(t, freq, peak = 0.25, dec = 0.9) {
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 0.7;
  lp.frequency.setValueAtTime(Math.min(8000, freq * 9), t); lp.frequency.exponentialRampToValueAtTime(Math.max(400, freq * 2), t + dec * 0.6);
  const g = ctx.createGain(); g.gain.value = 1; lp.connect(g); out(g, 0.35);
  const det = rnd(-3, 3);
  for (let n = 1; n <= 7; n++) {
    const o = ctx.createOscillator(); o.frequency.value = freq * n * (1 + 0.0007 * n * n); o.detune.value = det;
    const og = ctx.createGain(); env(og, t, 0.002, peak * (n === 1 ? 0.8 : 0.9 / Math.pow(n, 1.15)), dec / Math.pow(n, 0.6));
    o.connect(og).connect(lp); o.start(t); o.stop(t + dec + 0.1);
  }
  const n = ctx.createBufferSource(); n.buffer = noise();
  const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = Math.min(5000, freq * 6); bp.Q.value = 1.5;
  const ng = ctx.createGain(); env(ng, t, 0.0005, peak * 0.5, 0.015);
  n.connect(bp).connect(ng); out(ng, 0.2); n.start(t, rnd(0, 1)); n.stop(t + 0.03);
}

// ---------- Sesler ----------
const N = (m) => 440 * Math.pow(2, (m - 69) / 12); // MIDI → Hz
const SOUNDS = {
  // ----- Arayüz: kuru, yakın, yormayan (minyatür masa) -----
  click(t) { wood(t, 260 * rnd(0.94, 1.06), 0.6, 0.022, 0); },
  tab(t) { const p = rnd(0.95, 1.05); wood(t, 560 * p, 0.5, 0.04, 0); wood(t + 0.035, 840 * p, 0.22, 0.03, 0); },
  panelOpen(t) { swish(t, 0.3, 0.13, 420, 1700); wood(t + 0.09, 320 * rnd(0.96, 1.04), 0.35, 0.05); },
  panelClose(t) { swish(t, 0.25, 0.1, 1450, 380); wood(t + 0.07, 240 * rnd(0.96, 1.04), 0.3, 0.045); },
  select(t) { const p = rnd(0.96, 1.04); wood(t, 285 * p, 0.5, 0.07); tone(t + 0.005, 440 * p, 440 * p, 0.08, 0.1); },
  notify(t) { zil(t, 0.12, 1180, 0.5); tone(t + 0.06, 1760, 1760, 0.04, 0.25); },
  error(t) { tone(t, 230, 175, 0.5, 0.05, 'triangle', 0.05); tone(t + 0.065, 185, 135, 0.5, 0.06, 'triangle', 0.05); },
  // Hız: hız arttıkça daha çok ve daha tiz nakkare vuruşu
  speed(t, k = 0) { const n = Math.min(4, (k | 0) + 1); for (let j = 0; j < n; j++) kudum(t + j * 0.06, 0.4, 180 + j * 45, true); },

  // ----- Şehir ve ordu -----
  horn(t) {
    const seq = [[55, 0, 0.13], [60, 0.15, 0.13], [64, 0.3, 0.13], [67, 0.45, 0.42], [64, 0.9, 0.12], [67, 1.04, 0.62]];
    for (const [m, dt, len] of seq) brass(t + dt, N(m), len, 0.2);
    drum(t + 0.45, 0.35, 95, 45);
  },
  // İnşaat: üç usta vuruşu — tahta, tahta, taş/demir; ritim her seferinde biraz farklı
  build(t) {
    hammer(t, 0.5, rnd(0.95, 1.05), 0.25);
    hammer(t + rnd(0.17, 0.2), 0.38, rnd(1.05, 1.15), 0.15);
    hammer(t + rnd(0.39, 0.42), 0.55, rnd(0.88, 0.95), 0.6);
    swish(t + 0.46, 0.05, 0.2, 300, 900);
  },
  // İnşaat bitti: tahta kapanış + ud ile Re–La onayı + küçük zil
  built(t) {
    wood(t, 220, 0.5, 0.08);
    oud(t + 0.06, N(62), 0.25, 0.8);
    oud(t + 0.2, N(69), 0.22, 0.9);
    zil(t + 0.22, 0.05, 1760, 0.7);
  },
  // Eğitim: kudüm "düm–tek–düm" + alçak davul
  drums(t) {
    kudum(t, 0.55, 150); kudum(t + 0.17, 0.32, 270, true); kudum(t + 0.34, 0.5, 150);
    drum(t + 0.34, 0.35, 110, 55);
  },
  // İyileştirme: dingin ney + ud teli
  heal(t) { ney(t, N(74), 0.55, 0.1); oud(t + 0.05, N(62), 0.15, 0.6); },
  // Hareket hakkı dolu: çevik nakkare
  moveReady(t) { kudum(t, 0.4, 240, true); kudum(t + 0.09, 0.35, 300, true); wood(t + 0.2, 320, 0.25, 0.05); },
  // Takviye: iki kudüm + kısa boru
  reinforce(t) { kudum(t, 0.5, 170); kudum(t + 0.14, 0.45, 220); brass(t + 0.22, N(57), 0.3, 0.12, 0.8); },

  // ----- Savaş -----
  clash(t) {
    clang(t, 0.3, rnd(0.86, 0.94));
    clang(t + rnd(0.14, 0.18), 0.2, rnd(1, 1.08));
    swish(t, 0.06, 0.16, 1650, 550);
  },
  win(t) {
    const seq = [[62, 0, 0.12], [67, 0.13, 0.12], [69, 0.26, 0.12], [74, 0.4, 0.55]];
    for (const [m, dt, len] of seq) brass(t + dt, N(m), len, 0.18, 1.15);
    drum(t + 0.4, 0.4, 100, 50);
  },
  lose(t) {
    brass(t, N(57), 0.32, 0.17, 0.7);
    brass(t + 0.36, N(53), 0.4, 0.17, 0.65);
    brass(t + 0.8, N(50), 0.7, 0.15, 0.55);
    drum(t + 0.8, 0.5, 80, 38);
  },
  // Toprak alındı: davul + sancak kumaşı
  flag(t) {
    drum(t, 0.4, 150, 85);
    swish(t + 0.04, 0.35, 0.3, 450, 2100);
    swish(t + 0.3, 0.22, 0.22, 700, 1600);
  },
  threat(t) {
    kos(t, 0.7); kos(t + 0.35, 0.5); kos(t + 0.76, 0.8);
    brass(t + 0.76, N(50), 0.9, 0.15, 0.55);
  },
  // Kuşatma: ağır kös, mancınık gıcırtısı, alçak uzun boru
  siege(t) {
    kos(t, 0.75);
    creak(t + 0.15, 0.62, 0.22);
    kos(t + 0.48, 0.6);
    swish(t + 0.72, 0.18, 0.24, 900, 350);
    brass(t + 0.95, N(50), 0.82, 0.14, 0.55);
    kos(t + 1.3, 0.5);
  },
  // Kutsal şehir: derin çan, ud Re–La, ney süslemesi, ince zil
  holy(t) {
    bell(t, N(50), 0.12, 1.8);
    oud(t + 0.14, N(62), 0.2, 0.7);
    oud(t + 0.39, N(69), 0.18, 0.8);
    ney(t + 0.65, N(74), 0.48, 0.1);
    ney(t + 1.2, N(69), 0.3, 0.08);
    ney(t + 1.55, N(74), 0.95, 0.1);
    zil(t + 1.7, 0.04, 1760, 1.3);
  },

  // ----- Ödül -----
  coins(t) { for (let k = 0; k < 4; k++) coin(t + k * rnd(0.04, 0.07), 0.1); },
  spend(t) { coin(t, 0.1, 2050); coin(t + 0.07, 0.08, 1550); wood(t + 0.12, 200, 0.25, 0.06); },
  // Seviye: ud ile Re–Fa–La–Re + zil + def
  levelup(t) {
    [62, 65, 69, 74].forEach((m, k) => oud(t + k * 0.115, N(m), 0.24, 0.5));
    zil(t + 0.37, 0.05, 1760, 0.7);
    def(t + 0.35, 0.18);
  },
  // Kutlama şeridi: def çifti + ud Re–Sol–La–Re + zil
  celebrate(t) {
    def(t, 0.3); def(t + 0.16, 0.2);
    [62, 67, 69, 74].forEach((m, k) => oud(t + 0.08 + k * 0.1, N(m), 0.22, 0.55));
    zil(t + 0.42, 0.06, 1480, 1.1);
  },
  // Eşya kartları: kademe yükseldikçe daha çok nota, daha değerli malzeme, daha geniş mekân
  reveal1(t) { swish(t, 0.12, 0.1, 550, 1450); wood(t + 0.045, 340, 0.3, 0.055); oud(t + 0.07, N(62), 0.18, 0.35); },
  reveal2(t) {
    swish(t, 0.16, 0.14, 500, 2000);
    oud(t + 0.06, N(62), 0.2, 0.45); oud(t + 0.18, N(69), 0.2, 0.55);
    zil(t + 0.23, 0.06, 1760, 0.6);
  },
  reveal3(t) {
    swish(t, 0.2, 0.22, 350, 2400);
    def(t + 0.05, 0.3);
    [62, 65, 69, 74].forEach((m, k) => oud(t + 0.12 + k * 0.09, N(m), 0.22, 0.6));
    ney(t + 0.5, N(74), 0.6, 0.08);
    zil(t + 0.5, 0.06, 1760, 1.1);
    zil(t + 0.62, 0.035, 2350, 0.9);
  },

  // ----- Sandık -----
  chest(t) {
    keyScrape(t, 0.2, 0.05);
    latch(t + 0.3, 0.16, 1.25, 0.2);
    latch(t + 0.42, 0.18, 1.18, 0.2);
    latch(t + 0.54, 0.2, 1.1, 0.3);
  },
  chestOpen(t) {
    latch(t, 0.6, 0.82, 0.95);
    latch(t + 0.055, 0.25, 1.3, 0.3);
    creak(t + 0.14, 0.26, 0.1);
  },
  chestLand(t) { drum(t, 0.55, 145, 75); wood(t + 0.01, 150, 0.35, 0.12); swish(t, 0.06, 0.12, 500, 180); },
  // Gerilim: yükselen hava + alttan yükselen ton (Re3 → Re4); kapak öncesi kısa boşluk bırakır
  chestRise(t) { swish(t, 0.4, 0.24, 280, 1850); tone(t, N(50), N(62), 0.18, 0.26, 'triangle', 0.3); },
  chestBoom(t) { kos(t, 0.7); wood(t + 0.025, 185, 0.4, 0.16); },
};

// Karışım tablosu: [grup, seviye çarpanı, yankı çarpanı, stereo genişlik]
// Seviyeler tools ile ölçülüp hedef tepe (dB) değerine göre ayarlandı: tıklama en sessiz, saldırı uyarısı en yüksek.
const MIX = {
  click: ['ui', 0.168, 0, 0], tab: ['ui', 0.2, 0, 0], panelOpen: ['ui', 0.385, 0.3, 0], panelClose: ['ui', 0.367, 0.3, 0],
  select: ['ui', 0.24, 0.3, 0], notify: ['ui', 0.804, 0.6, 0], error: ['ui', 0.389, 0.3, 0], speed: ['ui', 0.263, 0.3, 0],
  horn: ['world', 0.55, 0.8, 0], build: ['world', 0.263, 0.6, 0.2], built: ['world', 0.473, 0.8, 0.15], drums: ['world', 0.204, 0.6, 0.15],
  heal: ['world', 0.484, 0.9, 0.1], moveReady: ['world', 0.26, 0.4, 0.1], reinforce: ['world', 0.272, 0.7, 0.15],
  clash: ['battle', 0.55, 0.6, 0.25], win: ['battle', 0.741, 1, 0], lose: ['battle', 0.531, 1, 0], flag: ['battle', 0.417, 0.8, 0.2],
  threat: ['alert', 0.457, 0.7, 0], siege: ['alert', 0.347, 1, 0], holy: ['alert', 1.161, 1.6, 0],
  coins: ['reward', 0.822, 0.4, 0.2], spend: ['reward', 0.562, 0.3, 0.1], levelup: ['reward', 0.556, 1, 0], celebrate: ['reward', 0.513, 1, 0],
  reveal1: ['reward', 0.462, 0.4, 0], reveal2: ['reward', 0.537, 1, 0], reveal3: ['reward', 0.631, 1.5, 0],
  chest: ['reward', 0.151, 0.5, 0], chestOpen: ['reward', 0.211, 0.8, 0], chestLand: ['reward', 0.248, 0.6, 0], chestRise: ['reward', 0.841, 0.8, 0], chestBoom: ['reward', 0.295, 1, 0],
};
// Önemli bir ses gelince diğer grupları kısa süre kıs (dB, bekleme sn, dönüş sn)
const DUCK = {
  threat: [['world', -9], ['reward', -9], ['battle', -5], ['ui', -3], 0.9, 0.6],
  siege: [['world', -6], ['reward', -6], 1.2, 0.55],
  holy: [['world', -9], ['battle', -9], ['reward', -9], ['ui', -8], 2, 0.9],
  win: [['world', -6], 0.9, 0.5], lose: [['world', -6], 0.9, 0.5],
  reveal3: [['world', -5], 0.8, 0.4], chestBoom: [['world', -4], 0.5, 0.3],
};
const db = (x) => Math.pow(10, x / 20);
function duck(name) {
  const d = DUCK[name]; if (!d) return;
  const release = d[d.length - 1], hold = d[d.length - 2], t = ctx.currentTime;
  for (const [bus, amt] of d.slice(0, -2)) {
    const g = buses[bus]?.gain; if (!g) continue;
    if (g.cancelAndHoldAtTime) g.cancelAndHoldAtTime(t); else { const v = g.value; g.cancelScheduledValues(t); g.setValueAtTime(v, t); }
    g.linearRampToValueAtTime(db(amt), t + 0.025);
    g.setValueAtTime(db(amt), t + 0.025 + hold);
    g.linearRampToValueAtTime(1, t + 0.025 + hold + release);
  }
}
const setCur = (name) => { const m = MIX[name] || ['world', 1, 1, 0]; CUR = { bus: m[0], lvl: m[1], rv: m[2], pan: m[3] ? rnd(-m[3], m[3]) : 0 }; };

async function loadFile(name) {
  const path = window.__art?.[`sfx/${name}`];
  if (!path) return null;
  if (buffers[name] !== undefined) return buffers[name];
  buffers[name] = null;
  try {
    const r = await fetch(`assets/${path}`);
    buffers[name] = await ctx.decodeAudioData(await r.arrayBuffer());
  } catch { buffers[name] = null; }
  return buffers[name];
}

// Kayıt + eşlik eden sentez katmanı
function playFile(name, b, t) {
  if (name === 'horn') drum(t + 0.27, 0.28, 80, 38); // uzun notanın altında boğuk bir davul
  if (name === 'threat') { kos(t, 0.6); kos(t + 0.35, 0.45); kos(t + 0.76, 0.7); } // kayda kös eşlik eder
  const s = ctx.createBufferSource(); s.buffer = b;
  s.playbackRate.value = rnd(0.99, 1.01); // aynı kayıt her seferinde birebir aynı olmasın
  const g = ctx.createGain(); g.gain.value = 0.4;
  s.connect(g); out(g, 0.15);
  s.start(Math.max(ctx.currentTime, t));
}

let lastUi = 0;
export function sfx(name, delay = 0, arg) {
  if (muted || !SOUNDS[name]) return;
  const c = init();
  if (!c || c.state !== 'running') return; // henüz dokunulmadı: sessiz kal
  const now = c.currentTime;
  if (lastAt[name] && now - lastAt[name] < (MIN_GAP[name] ?? 0.15)) return;
  // Arayüz sesleri üst üste binmesin (düğme + pencere açılışı aynı anda: yalnız ilki)
  if (MIX[name]?.[0] === 'ui' && name !== 'error' && !delay) { if (now - lastUi < 0.045) return; lastUi = now; }
  lastAt[name] = now;
  const t = now + 0.01 + delay;
  if (delay) setTimeout(() => duck(name), delay * 1000); else duck(name);
  if (window.__art?.[`sfx/${name}`]) {
    loadFile(name).then((b) => { setCur(name); if (b) playFile(name, b, t); else SOUNDS[name](t, arg); });
    return;
  }
  setCur(name);
  SOUNDS[name](t, arg);
}
window.__sfx = sfx; // hata ayıklama için
export const SOUND_NAMES = () => Object.keys(SOUNDS);

// Test: bir sesi çevrimdışı (kompresörsüz) işler, tepe (dB) ve RMS döndürür — seviye ayarı için
export async function renderTest(name, secs = 3.5, lvl = null) {
  const save = [ctx, master, dry, wet, buses, noiseBuf];
  graph(new OfflineAudioContext(2, Math.floor(44100 * secs), 44100), false);
  master.gain.value = 1;
  noiseBuf = null;
  setCur(name); CUR.pan = 0; if (lvl != null) CUR.lvl = lvl;
  const path = window.__art?.[`sfx/${name}`];
  if (path) {
    const ab = await (await fetch(`assets/${path}`)).arrayBuffer();
    playFile(name, await ctx.decodeAudioData(ab), 0.01);
  } else SOUNDS[name](0.01, 1);
  const buf = await ctx.startRendering();
  [ctx, master, dry, wet, buses, noiseBuf] = save;
  let peak = 0, sum = 0, n = 0;
  for (let ch = 0; ch < 2; ch++) for (const v of buf.getChannelData(ch)) { peak = Math.max(peak, Math.abs(v)); sum += v * v; n++; }
  return { peak: +(20 * Math.log10(peak || 1e-9)).toFixed(1), rms: +(20 * Math.log10(Math.sqrt(sum / n) || 1e-9)).toFixed(1) };
}
window.__sfxTest = renderTest;
window.__sfxMix = MIX;
