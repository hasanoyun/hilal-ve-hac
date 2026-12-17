// Hilal ve Haç — 1190 | Tamamen Sentez Dönemsel Ses Motoru (Web Audio API, ES Modül)
// Dönem dokusu: Nefir/boynuz boru, kös, kudüm/nakkare, bendir/def, ud, kanun, ney, bronz çan, halile/zil,
// ceviz/şimşir minyatür masa taşları, parşömen fermanlar, Şam çeliği ve dövme demir mekanizmalar.
// Akustik: L2-normalize erken yansımalı taş kubbe IR, 120–300 Hz telefon gövdesi, 3–5 kHz kulak yorgunluğu koruması.

const VOL_KEY = 'hh-sfx-vol';
const MUTE_KEY = 'hh-sfx-mute';

const clamp = (x, a, b) => (Number.isFinite(x) ? Math.max(a, Math.min(b, x)) : a);
const rnd = (a, b) => a + Math.random() * (b - a);
const dbToGain = (d) => Math.pow(10, d / 20);
const N = (m) => 440 * Math.pow(2, (m - 69) / 12); // MIDI -> Hz (Re ekseni: D3=50, A3=57, D4=62, A4=69, D5=74)

let ctx = null;
let master = null;
let dry = null;
let wet = null;
let buses = {};
let duckState = {};
let unlockBound = false;

const lastAt = {};
let lastUiAt = -1;

let vol = 0.8;
let muted = false;
try {
  const sv = localStorage.getItem(VOL_KEY);
  if (sv !== null && Number.isFinite(+sv)) vol = clamp(+sv, 0, 1);
  const sm = localStorage.getItem(MUTE_KEY);
  muted = sm === '1' || sm === 'true';
} catch { /* gizli sekme / depolama kapalıysa varsayılanla devam et */ }

// Aynı sesin üst üste spam çalmasını önleyen en kısa aralıklar (saniye)
const MIN_GAP = {
  click: 0.04, tab: 0.05, panelOpen: 0.08, panelClose: 0.08, select: 0.065,
  notify: 0.45, error: 0.24, speed: 0.06,
  build: 0.22, built: 0.5, drums: 0.28, heal: 0.35, horn: 0.9, moveReady: 0.18, reinforce: 0.35,
  clash: 0.75, win: 1.2, lose: 1.2, flag: 0.65, threat: 3.5, siege: 2.6, holy: 4.5,
  coins: 0.3, spend: 0.24, levelup: 0.5, celebrate: 0.9, reveal1: 0.18, reveal2: 0.2, reveal3: 0.35,
  chest: 0.25, chestLand: 0.25, chestRise: 0.5, chestOpen: 0.3, chestBoom: 0.4,
};

// Her AudioContext için özel dalga tabloları, gürültü tamponları ve doygunluk eğrisi önbelleği
const ctxAssets = new WeakMap();

function getAssets(c) {
  let a = ctxAssets.get(c);
  if (a) return a;

  const sr = c.sampleRate || 44100;
  const nLen = Math.floor(sr * 2.4);
  const white = c.createBuffer(1, nLen, sr);
  const pink = c.createBuffer(1, nLen, sr);
  const wd = white.getChannelData(0);
  const pd = pink.getChannelData(0);

  // Beyaz ve doğal 1/f pembe gürültü (parşömen, nefes, kumaş ve deri dokuları için)
  let b0 = 0, b1 = 0, b2 = 0, maxP = 0.001;
  for (let i = 0; i < nLen; i++) {
    const w = Math.random() * 2 - 1;
    wd[i] = w;
    b0 = 0.99765 * b0 + w * 0.099046;
    b1 = 0.96300 * b1 + w * 0.2965164;
    b2 = 0.57000 * b2 + w * 1.0526913;
    const p = b0 + b1 + b2 + w * 0.1848;
    pd[i] = p;
    if (Math.abs(p) > maxP) maxP = Math.abs(p);
  }
  const pScale = 0.96 / maxP;
  for (let i = 0; i < nLen; i++) pd[i] *= pScale;

  // Yumuşak akustik doygunluk eğrisi (kös ve savaş borularında telefon hoparlörü gövdesi sağlar)
  const curveLen = 1024;
  const satCurve = new Float32Array(curveLen);
  const normTanh = Math.tanh(1.35);
  for (let i = 0; i < curveLen; i++) {
    const x = (i * 2) / (curveLen - 1) - 1;
    satCurve[i] = Math.tanh(1.35 * x) / normTanh;
  }

  const makeWave = (amps) => {
    const real = new Float32Array(amps.length);
    const imag = new Float32Array(amps.length);
    for (let i = 1; i < amps.length; i++) imag[i] = amps[i];
    return c.createPeriodicWave(real, imag);
  };

  // Nefir / Boynuz boru: güçlü alt-orta doğuşkanlar, yuvarlatılmış üst spektrum
  const waveHorn = makeWave([0, 1.0, 0.86, 0.70, 0.52, 0.36, 0.24, 0.15, 0.09, 0.05, 0.028, 0.015]);
  // Anadolu Neyi: boğazlı kamış harmonikleri
  const waveReed = makeWave([0, 1.0, 0.40, 0.34, 0.09, 0.13, 0.04, 0.025]);
  // Ud & Kanun teli: 1/7 mızrap noktasının doğal Fourier dizisi
  const strAmps = [0];
  for (let n = 1; n <= 13; n++) strAmps.push(Math.sin((n * Math.PI) / 7) / Math.pow(n, 1.16));
  const waveString = makeWave(strAmps);
  // Taş kubbe halesi: yumuşak vokal/yaylı harmonikleri
  const waveChoir = makeWave([0, 1.0, 0.62, 0.30, 0.16, 0.07, 0.03]);

  a = { white, pink, satCurve, waveHorn, waveReed, waveString, waveChoir };
  ctxAssets.set(c, a);
  return a;
}

// Taş kale salonu / kubbeli kervansaray yankısı: 12 ms ön-gecikme + ayrık erken yansımalar + sönümlü difüz kuyruk
function buildStoneHallIR(c) {
  const sr = c.sampleRate || 44100;
  const dur = 1.85;
  const len = Math.floor(sr * dur);
  const ir = c.createBuffer(2, len, sr);
  const preSamples = Math.floor(sr * 0.012); // İlk 12 ms kuru vuruş tepelerini %100 korur
  const earlyTaps = [
    [0.014, 0.42, -0.30], [0.021, -0.34, 0.38], [0.029, 0.28, 0.24],
    [0.038, -0.22, -0.27], [0.049, 0.19, -0.17], [0.063, -0.15, 0.16],
  ];

  // Deterministik tohumlu sözde-rastgele üreteç: her çalışta ve testte tutarlı taş salon akustiği
  let seed = 11901190;
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return (seed / 2147483648) - 1;
  };

  for (let ch = 0; ch < 2; ch++) {
    const d = ir.getChannelData(ch);
    for (const [tTap, gL, gR] of earlyTaps) {
      const idx = Math.floor(tTap * sr);
      const g = ch === 0 ? gL : gR;
      for (let k = 0; k < 24 && idx + k < len; k++) {
        d[idx + k] += g * Math.exp(-k * 0.18) * (k % 2 === 0 ? 1 : 0.6);
      }
    }
    let lp = 0;
    let energy = 0;
    for (let i = preSamples; i < len; i++) {
      const t = (i - preSamples) / sr;
      const rise = t < 0.022 ? t / 0.022 : 1;
      const decay = 0.64 * Math.exp(-t / 0.27) + 0.36 * Math.exp(-t / 0.58);
      const damp = 0.52 - 0.34 * (i / len); // Taş duvarlar zamanla tizleri daha hızlı emer
      lp += damp * (nextRand() - lp);
      d[i] += lp * rise * decay;
    }
    for (let i = 0; i < len; i++) energy += d[i] * d[i];
    // L2-norm normalizasyonu: sampleRate değişse bile Convolver kazancı sabit kalır
    const norm = 0.92 / Math.sqrt(Math.max(1e-6, energy));
    for (let i = 0; i < len; i++) d[i] *= norm;
  }
  return ir;
}

// Karışım grafiği: ses -> grup (ui/world/battle/reward/alert) -> dry (+ wet Convolver) -> toneBus -> master -> comp+limiter
function graph(c, withComp = true) {
  ctx = c;
  master = c.createGain();
  master.gain.value = muted ? 0 : vol;

  // Telefon hoparlörü ve uzun oyun konforu için ortak akustik şekillendirici
  const hpMain = c.createBiquadFilter();
  hpMain.type = 'highpass';
  hpMain.frequency.value = 74;
  hpMain.Q.value = 0.707;

  // 3–5 kHz kulak yoran sivri bölgeyi yumuşatan ipeksi çukur filtre
  const antiHarsh = c.createBiquadFilter();
  antiHarsh.type = 'peaking';
  antiHarsh.frequency.value = 3900;
  antiHarsh.Q.value = 1.35;
  antiHarsh.gain.value = -3.4;

  const toneBus = hpMain;
  hpMain.connect(antiHarsh);
  antiHarsh.connect(master);

  if (withComp) {
    const comp = c.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.knee.value = 10;
    comp.ratio.value = 3.2;
    comp.attack.value = 0.004;
    comp.release.value = 0.20;

    const makeup = c.createGain();
    makeup.gain.value = 1.18;

    // Kırpılmayı (clipping) kesin olarak engelleyen son katman koruyucu limiter
    const limiter = c.createDynamicsCompressor();
    limiter.threshold.value = -1.0;
    limiter.knee.value = 0;
    limiter.ratio.value = 20;
    limiter.attack.value = 0.001;
    limiter.release.value = 0.06;

    master.connect(comp);
    comp.connect(makeup);
    makeup.connect(limiter);
    limiter.connect(c.destination);
  } else {
    master.connect(c.destination);
  }

  dry = c.createGain();
  dry.connect(toneBus);

  buses = {};
  duckState = {};
  for (const b of ['ui', 'world', 'battle', 'reward', 'alert']) {
    const g = c.createGain();
    g.connect(dry);
    buses[b] = g;
    duckState[b] = { t0: 0, t1: 0, t2: 0, t3: 0, v0: 1, minG: 1 };
  }

  // Tek ConvolverNode ile taş salon yankısı (190 Hz altı ve 3.1 kHz üstü kesilir: çamurlaşma ve tiz parlaması olmaz)
  const conv = c.createConvolver();
  try { conv.normalize = false; } catch { /* eski tarayıcı yok sayar */ }
  conv.buffer = buildStoneHallIR(c);

  const wetHp = c.createBiquadFilter();
  wetHp.type = 'highpass';
  wetHp.frequency.value = 195;

  const wetLp = c.createBiquadFilter();
  wetLp.type = 'lowpass';
  wetLp.frequency.value = 3100;

  wet = c.createGain();
  wet.gain.value = 0.30;
  wet.connect(conv);
  conv.connect(wetHp);
  wetHp.connect(wetLp);
  wetLp.connect(toneBus);
}

function init() {
  if (ctx) return ctx;
  const G = typeof window !== 'undefined' ? window : globalThis;
  const AC = G.AudioContext || G.webkitAudioContext;
  if (!AC) return null;
  graph(new AC(), true);
  return ctx;
}

// İlk dokunuş/tuşta (ve iOS Safari arka plan dönüşlerinde) AudioContext'i uyandırır
export function unlockAudio() {
  if (unlockBound || typeof window === 'undefined') return;
  unlockBound = true;
  const wake = () => {
    const c = init();
    if (!c) return;
    if (c.state !== 'running') {
      try {
        c.resume().catch(() => {});
        // iOS Safari donanım kanalını kesin uyandıran 1 örneklik sessiz darbe
        const b = c.createBuffer(1, 1, c.sampleRate || 44100);
        const s = c.createBufferSource();
        s.buffer = b;
        s.connect(c.destination);
        s.start(0);
      } catch { /* yok say */ }
    }
  };
  window.addEventListener('pointerdown', wake, { capture: true, passive: true });
  window.addEventListener('touchend', wake, { capture: true, passive: true });
  window.addEventListener('keydown', wake, { capture: true, passive: true });
}

export const isMuted = () => muted;

export async function audioReady() {
  const c = init();
  if (c && c.state !== 'running') {
    try { await c.resume(); } catch { /* yok say */ }
  }
  return c?.state || 'suspended';
}

export function setMuted(m) {
  muted = !!m;
  try { localStorage.setItem(MUTE_KEY, muted ? '1' : '0'); } catch { /* yok say */ }
  if (master && ctx) master.gain.setTargetAtTime(muted ? 0 : vol, ctx.currentTime, 0.04);
}

export function setVolume(v) {
  vol = clamp(+v, 0, 1);
  try { localStorage.setItem(VOL_KEY, String(vol)); } catch { /* yok say */ }
  if (master && ctx && !muted) master.gain.setTargetAtTime(vol, ctx.currentTime, 0.04);
}

// ---------- Aktif Ses Yönlendirme ve Zarf Yardımcıları ----------
let CUR = { dry: null, wet: null };

function beginVoice(name, customLvl = null, noPan = false) {
  const m = MIX[name] || ['world', 0.2, 0.5, 0];
  const busNode = buses[m[0]] || dry;
  const jit = customLvl !== null ? 1 : rnd(0.96, 1.04);
  const lvl = clamp((customLvl !== null ? customLvl : m[1]) * jit, 0.0001, 3);
  const panVal = !noPan && m[3] ? clamp(rnd(-m[3], m[3]), -0.8, 0.8) : 0;

  const vDry = ctx.createGain();
  vDry.gain.value = lvl;
  if (Math.abs(panVal) > 0.001 && ctx.createStereoPanner) {
    const p = ctx.createStereoPanner();
    p.pan.value = panVal;
    vDry.connect(p);
    p.connect(busNode);
  } else {
    vDry.connect(busNode);
  }

  let vWet = null;
  if (m[2] > 0 && wet) {
    vWet = ctx.createGain();
    vWet.gain.value = lvl * m[2];
    vWet.connect(wet);
  }
  CUR = { dry: vDry, wet: vWet };
}

function out(node, rev = 0.3) {
  if (CUR.dry) node.connect(CUR.dry);
  if (rev > 0 && CUR.wet) {
    const sg = ctx.createGain();
    sg.gain.value = clamp(rev, 0, 2);
    node.connect(sg);
    sg.connect(CUR.wet);
  }
  return node;
}

// NaN ve sıfır-ramp hatasından korumalı zarf üreteci
function env(g, t, a, peak, d, sus = 0, rel = 0.06, len = 0) {
  const t0 = Math.max(0, t);
  const att = Math.max(0.0005, a);
  const pk = clamp(peak, 0.0001, 4);
  const dec = Math.max(0.005, d);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.linearRampToValueAtTime(pk, t0 + att);
  if (len > 0) {
    const sp = clamp(sus * pk, 0.0001, 4);
    const tRel = t0 + Math.max(att + 0.004, len);
    g.gain.setTargetAtTime(sp, t0 + att, dec / 3);
    g.gain.setTargetAtTime(0.0001, tRel, Math.max(0.008, rel / 3));
  } else {
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + att + dec);
  }
}

function playNoise(t, dur, usePink = true) {
  const a = getAssets(ctx);
  const src = ctx.createBufferSource();
  src.buffer = usePink ? a.pink : a.white;
  src.loop = true;
  src.start(t, rnd(0, 1.4));
  src.stop(t + Math.max(0.02, dur) + 0.04);
  return src;
}

function makeShaper() {
  const ws = ctx.createWaveShaper();
  ws.curve = getAssets(ctx).satCurve;
  ws.oversample = '2x';
  return ws;
}

// ---------- Fiziksel ve Dönemsel Yapı Taşları (Birim Tepe ~1.0 Normalize) ----------

// Minyatür masa ahşap taşı (ceviz/şimşir): 2 gövde modu + kısa keçe/ahşap temas dokusu
function miniWood(t, f = 260, peak = 0.5, dec = 0.045, rev = 0.02) {
  const fr = clamp(f, 70, 3200);
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 2500;
  lp.Q.value = 0.7;
  out(lp, rev);

  const o1 = ctx.createOscillator();
  o1.type = 'triangle';
  o1.frequency.setValueAtTime(clamp(fr * 1.65, 80, 6000), t);
  o1.frequency.exponentialRampToValueAtTime(fr, t + 0.009);
  const g1 = ctx.createGain();
  env(g1, t, 0.0008, peak * 0.72, dec);
  o1.connect(g1);
  g1.connect(lp);
  o1.start(t);
  o1.stop(t + dec + 0.04);

  const o2 = ctx.createOscillator();
  o2.type = 'sine';
  o2.frequency.value = clamp(fr * 2.38, 120, 7500);
  const g2 = ctx.createGain();
  env(g2, t, 0.0006, peak * 0.24, dec * 0.52);
  o2.connect(g2);
  g2.connect(lp);
  o2.start(t);
  o2.stop(t + dec * 0.6 + 0.03);

  const n = playNoise(t, 0.018, true);
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = clamp(fr * 3.8, 350, 2800);
  bp.Q.value = 2.0;
  const ng = ctx.createGain();
  env(ng, t, 0.0005, peak * 0.16, 0.010);
  n.connect(bp);
  bp.connect(ng);
  ng.connect(lp);
}

// Yumuşak yardımcı ton
function softTone(t, f0, f1, peak, dec, type = 'sine', rev = 0.15) {
  const o = ctx.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(clamp(f0, 40, 8000), t);
  if (Math.abs(f1 - f0) > 0.5) {
    o.frequency.exponentialRampToValueAtTime(clamp(f1, 40, 8000), t + Math.max(0.01, dec * 0.82));
  }
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 1900;
  const g = ctx.createGain();
  env(g, t, 0.002, peak, dec);
  o.connect(lp);
  lp.connect(g);
  out(g, rev);
  o.start(t);
  o.stop(t + dec + 0.05);
}

// Parşömen ferman, sancak kumaşı ve rüzgar dokusu (pembe gürültü tabanlı)
function parchment(t, peak = 0.4, len = 0.18, f0 = 450, f1 = 1850, rev = 0.18) {
  const d = Math.max(0.03, len);
  const n = playNoise(t, d + 0.03, true);
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.Q.value = 0.85;
  bp.frequency.setValueAtTime(clamp(f0, 120, 6000), t);
  bp.frequency.exponentialRampToValueAtTime(clamp(f1, 120, 6000), t + d);

  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 3200;

  const g = ctx.createGain();
  const att = d * 0.36;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(clamp(peak * 1.72, 0.0001, 4), t + att);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);

  n.connect(bp);
  bp.connect(lp);
  lp.connect(g);
  out(g, rev);
}

// Büyük savaş kösü: bakır kazan derinliği + telefon hoparlörü için 120–290 Hz doygun harmonik gövde
function kosDrum(t, peak = 0.75, pitch = 1) {
  const p = clamp(pitch, 0.6, 1.6);
  const mix = ctx.createGain();
  const shaper = makeShaper();
  const outG = ctx.createGain();
  outG.gain.value = clamp(peak, 0.001, 2);
  mix.connect(shaper);
  shaper.connect(outG);
  out(outG, 0.38);

  // Alt kazan temeli
  const o1 = ctx.createOscillator();
  o1.type = 'sine';
  o1.frequency.setValueAtTime(106 * p, t);
  o1.frequency.exponentialRampToValueAtTime(47 * p, t + 0.26);
  const g1 = ctx.createGain();
  env(g1, t, 0.004, 0.52, 0.78);
  o1.connect(g1);
  g1.connect(mix);
  o1.start(t);
  o1.stop(t + 0.88);

  // 120–230 Hz telefon hoparlörü gövdesi
  const o2 = ctx.createOscillator();
  o2.type = 'triangle';
  o2.frequency.setValueAtTime(212 * p, t);
  o2.frequency.exponentialRampToValueAtTime(116 * p, t + 0.16);
  const g2 = ctx.createGain();
  env(g2, t, 0.003, 0.34, 0.38);
  o2.connect(g2);
  g2.connect(mix);
  o2.start(t);
  o2.stop(t + 0.45);

  // Bakır kazan inarmonik rezonansı
  const o3 = ctx.createOscillator();
  o3.type = 'sine';
  o3.frequency.setValueAtTime(292 * p, t);
  o3.frequency.exponentialRampToValueAtTime(166 * p, t + 0.12);
  const g3 = ctx.createGain();
  env(g3, t, 0.003, 0.15, 0.24);
  o3.connect(g3);
  g3.connect(mix);
  o3.start(t);
  o3.stop(t + 0.30);

  // Keçe tokmak darbesi
  const n = playNoise(t, 0.11, true);
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = clamp(520 * p, 220, 1400);
  bp.Q.value = 0.9;
  const ng = ctx.createGain();
  env(ng, t, 0.002, 0.28, 0.085);
  n.connect(bp);
  bp.connect(ng);
  ng.connect(mix);
}

// Kudüm / Nakkare: Bessel deri modlu (1.0x ve 1.59x) bakır kase vuruşu ("düm" ve "tek")
function kudumHit(t, peak = 0.5, f = 185, isTek = false) {
  const fr = clamp(f, 110, 520);
  const dec = isTek ? 0.13 : 0.28;
  const sum = ctx.createGain();
  out(sum, isTek ? 0.18 : 0.25);

  const o1 = ctx.createOscillator();
  o1.type = 'sine';
  o1.frequency.setValueAtTime(fr * 1.46, t);
  o1.frequency.exponentialRampToValueAtTime(fr, t + 0.024);
  const g1 = ctx.createGain();
  env(g1, t, 0.0015, peak * 0.64, dec);
  o1.connect(g1);
  g1.connect(sum);
  o1.start(t);
  o1.stop(t + dec + 0.05);

  const o2 = ctx.createOscillator();
  o2.type = 'sine';
  o2.frequency.setValueAtTime(fr * 1.82, t);
  o2.frequency.exponentialRampToValueAtTime(fr * 1.59, t + 0.018);
  const g2 = ctx.createGain();
  env(g2, t, 0.001, peak * 0.22, dec * 0.45);
  o2.connect(g2);
  g2.connect(sum);
  o2.start(t);
  o2.stop(t + dec * 0.5 + 0.04);

  const n = playNoise(t, 0.04, true);
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = isTek ? 2050 : 1220;
  bp.Q.value = 1.3;
  const ng = ctx.createGain();
  env(ng, t, 0.0008, peak * 0.30, 0.026);
  n.connect(bp);
  bp.connect(ng);
  ng.connect(sum);
}

// Bendir / Zilli Def: sıcak çerçeve davul + 5.8–7.4 kHz hava bandında ipeksi bronz pullar
function bendirDef(t, peak = 0.45, jingle = 1) {
  kudumHit(t, peak * 0.74, 152, false);
  if (jingle <= 0) return;
  for (let k = 0; k < 3; k++) {
    const dt = k * 0.012;
    const n = playNoise(t + dt, 0.11, false);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = rnd(5800, 7300);
    bp.Q.value = 1.9;
    const g = ctx.createGain();
    env(g, t + dt, 0.001, peak * 0.24 * jingle * (1 - k * 0.2), 0.085);
    n.connect(bp);
    bp.connect(g);
    out(g, 0.28);
  }
}

// Ortaçağ Nefir / Boynuz & Bakır Savaş Borusu
function nobleHorn(t, freq, len, peak = 0.4, opts = {}) {
  const fr = clamp(freq, 65, 1800);
  const d = Math.max(0.08, len);
  const bright = opts.bright ?? 1;
  const growl = opts.growl ?? 0;
  const glide = opts.glide ?? 0.968;
  const ensemble = opts.ensemble !== false;
  const assets = getAssets(ctx);

  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.Q.value = 1.35;
  lp.frequency.setValueAtTime(clamp(fr * 1.35, 160, 5000), t);
  lp.frequency.exponentialRampToValueAtTime(clamp(fr * 5.6 * bright, 350, 5600), t + 0.06);
  lp.frequency.setTargetAtTime(clamp(fr * 3.8 * bright, 280, 4400), t + 0.075, 0.12);
  lp.frequency.setTargetAtTime(clamp(fr * 1.5, 160, 2600), t + Math.max(0.06, d - 0.03), 0.05);

  // Boynuz/bakır boru gövde formantı
  const bodyEq = ctx.createBiquadFilter();
  bodyEq.type = 'peaking';
  bodyEq.frequency.value = clamp(fr * 2.3, 280, 1450);
  bodyEq.Q.value = 1.2;
  bodyEq.gain.value = 2.4;

  const vca = ctx.createGain();
  env(vca, t, Math.min(0.038, d * 0.28), peak, 0.14, 0.80, 0.09, d);

  if (growl > 0) {
    const pre = ctx.createGain();
    pre.gain.value = 1 + growl * 0.45;
    const sh = makeShaper();
    const trim = ctx.createGain();
    trim.gain.value = 1 / (1 + growl * 0.28);
    lp.connect(bodyEq);
    bodyEq.connect(pre);
    pre.connect(sh);
    sh.connect(trim);
    trim.connect(vca);
  } else {
    lp.connect(bodyEq);
    bodyEq.connect(vca);
  }
  out(vca, 0.42);

  // Gecikmeli doğal nefes vibratosu
  const lfo = ctx.createOscillator();
  lfo.frequency.value = rnd(4.6, 5.2);
  const lfoG = ctx.createGain();
  lfoG.gain.setValueAtTime(0, t);
  lfoG.gain.linearRampToValueAtTime(fr * 0.006, t + Math.min(0.32, d * 0.7));
  lfo.connect(lfoG);
  lfo.start(t);
  lfo.stop(t + d + 0.3);

  const voices = ensemble
    ? [[-4.5, 0.46, 0], [5.0, 0.36, 0.011]]
    : [[0, 0.78, 0]];

  for (const [cents, lv, dt] of voices) {
    const o = ctx.createOscillator();
    o.setPeriodicWave(assets.waveHorn);
    const vf = fr * Math.pow(2, cents / 1200);
    o.frequency.setValueAtTime(vf * glide, t + dt);
    o.frequency.exponentialRampToValueAtTime(vf, t + dt + 0.045);
    lfoG.connect(o.frequency);
    const og = ctx.createGain();
    og.gain.value = lv;
    o.connect(og);
    og.connect(lp);
    o.start(t + dt);
    o.stop(t + d + 0.3);
  }

  // Telefon hoparlöründe bas boruların dolgun duyulması için 140–320 Hz harmonik destek
  const sub = ctx.createOscillator();
  sub.type = 'triangle';
  const subF = fr < 185 ? fr * 2 : fr * 0.5;
  sub.frequency.setValueAtTime(subF * glide, t);
  sub.frequency.exponentialRampToValueAtTime(subF, t + 0.045);
  const sg = ctx.createGain();
  sg.gain.value = fr < 185 ? 0.24 : 0.18;
  sub.connect(sg);
  sg.connect(lp);
  sub.start(t);
  sub.stop(t + d + 0.3);

  // Dil ve ağızlık hava atağı ("Tu")
  const n = playNoise(t, 0.09, true);
  const nf = ctx.createBiquadFilter();
  nf.type = 'bandpass';
  nf.frequency.value = clamp(fr * 2.7, 400, 2600);
  nf.Q.value = 1.4;
  const ng = ctx.createGain();
  env(ng, t, 0.006, peak * 0.16, 0.065);
  n.connect(nf);
  nf.connect(ng);
  out(ng, 0.2);
}

// Anadolu Udu: çift tel (course), mızrap perde esnemesi ve ahşap tekne rezonansı
function oudPluck(t, freq, peak = 0.4, dec = 0.85, rev = 0.34) {
  const fr = clamp(freq, 80, 2400);
  const assets = getAssets(ctx);
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.Q.value = 0.75;
  lp.frequency.setValueAtTime(clamp(fr * 8.2, 600, 5200), t);
  lp.frequency.exponentialRampToValueAtTime(clamp(fr * 2.1, 340, 2200), t + dec * 0.62);
  out(lp, rev);

  for (const [cents, lv] of [[-3.5, 0.48], [3.5, 0.44]]) {
    const o = ctx.createOscillator();
    o.setPeriodicWave(assets.waveString);
    const vf = fr * Math.pow(2, cents / 1200);
    o.frequency.setValueAtTime(vf * 1.008, t); // Mızrap çekiş esnemesi (+14 cent -> 0)
    o.frequency.exponentialRampToValueAtTime(vf, t + 0.028);
    const og = ctx.createGain();
    env(og, t, 0.002, peak * lv, dec);
    o.connect(og);
    og.connect(lp);
    o.start(t);
    o.stop(t + dec + 0.08);
  }

  // Ud teknesi ahşap gövde rezonansı + rîşe dokunuşu
  const body = ctx.createOscillator();
  body.type = 'sine';
  body.frequency.setValueAtTime(215, t);
  body.frequency.exponentialRampToValueAtTime(165, t + 0.045);
  const bg = ctx.createGain();
  env(bg, t, 0.001, peak * 0.13, 0.048);
  body.connect(bg);
  bg.connect(lp);
  body.start(t);
  body.stop(t + 0.07);

  const n = playNoise(t, 0.025, true);
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = clamp(fr * 4.5, 900, 2700);
  bp.Q.value = 1.6;
  const ng = ctx.createGain();
  env(ng, t, 0.0006, peak * 0.16, 0.014);
  n.connect(bp);
  bp.connect(ng);
  ng.connect(lp);
}

// Saray Kanunu / Santur: parlak çift tel + hafif üst oktav ışıltısı
function kanunPluck(t, freq, peak = 0.35, dec = 0.95, rev = 0.38) {
  const fr = clamp(freq, 130, 3200);
  const assets = getAssets(ctx);
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.Q.value = 0.75;
  lp.frequency.setValueAtTime(clamp(fr * 9.5, 900, 6400), t);
  lp.frequency.exponentialRampToValueAtTime(clamp(fr * 2.6, 500, 2800), t + dec * 0.7);
  out(lp, rev);

  for (const [cents, lv] of [[-2.2, 0.45], [2.4, 0.43]]) {
    const o = ctx.createOscillator();
    o.setPeriodicWave(assets.waveString);
    o.frequency.setValueAtTime(fr * Math.pow(2, cents / 1200) * 1.005, t);
    o.frequency.exponentialRampToValueAtTime(fr * Math.pow(2, cents / 1200), t + 0.018);
    const og = ctx.createGain();
    env(og, t, 0.0015, peak * lv, dec);
    o.connect(og);
    og.connect(lp);
    o.start(t);
    o.stop(t + dec + 0.08);
  }

  const oct = ctx.createOscillator();
  oct.type = 'sine';
  oct.frequency.value = clamp(fr * 2, 260, 6800);
  const og2 = ctx.createGain();
  env(og2, t, 0.001, peak * 0.13, dec * 0.45);
  oct.connect(og2);
  og2.connect(lp);
  oct.start(t);
  oct.stop(t + dec * 0.5 + 0.05);

  const n = playNoise(t, 0.02, true);
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = 2350;
  bp.Q.value = 1.8;
  const ng = ctx.createGain();
  env(ng, t, 0.0005, peak * 0.14, 0.011);
  n.connect(bp);
  bp.connect(ng);
  ng.connect(lp);
}

// Anadolu Neyi: boğazlı kamış tınısı, legato perde kayması ve başpare "hû" nefesi
function neyFlute(t, freq, len = 0.65, peak = 0.3, glideFrom = 0) {
  const fr = clamp(freq, 180, 2400);
  const d = Math.max(0.12, len);
  const assets = getAssets(ctx);

  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = clamp(fr * 4.4, 700, 3200);
  const g = ctx.createGain();
  env(g, t, Math.min(0.11, d * 0.28), peak * 0.86, 0.22, 0.84, 0.16, d);
  lp.connect(g);
  out(g, 0.52);

  const lfo = ctx.createOscillator();
  lfo.frequency.value = 4.7;
  const lg = ctx.createGain();
  lg.gain.setValueAtTime(0, t);
  lg.gain.linearRampToValueAtTime(fr * 0.011, t + d * 0.55);
  lfo.connect(lg);
  lfo.start(t);
  lfo.stop(t + d + 0.3);

  const startF = glideFrom > 40 ? clamp(glideFrom, 150, 2600) : fr * 0.984;
  const o1 = ctx.createOscillator();
  o1.setPeriodicWave(assets.waveReed);
  o1.frequency.setValueAtTime(startF, t);
  o1.frequency.exponentialRampToValueAtTime(fr, t + 0.085);
  lg.connect(o1.frequency);
  const og1 = ctx.createGain();
  og1.gain.value = 0.80;
  o1.connect(og1);
  og1.connect(lp);
  o1.start(t);
  o1.stop(t + d + 0.3);

  const o2 = ctx.createOscillator();
  o2.type = 'sine';
  o2.frequency.setValueAtTime(startF * 2, t);
  o2.frequency.exponentialRampToValueAtTime(fr * 2, t + 0.085);
  const og2 = ctx.createGain();
  og2.gain.value = 0.16;
  o2.connect(og2);
  og2.connect(lp);
  o2.start(t);
  o2.stop(t + d + 0.3);

  const n = playNoise(t, d + 0.22, true);
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = clamp(fr * 2.15, 500, 2600);
  bp.Q.value = 1.25;
  const ng = ctx.createGain();
  env(ng, t, 0.045, peak * 0.26, 0.18, 0.52, 0.15, d);
  n.connect(bp);
  bp.connect(ng);
  out(ng, 0.48);
}

// Taş kubbe akustik halesi (kutsal şehir ve efsanevi anlar için sıcak beşli rezonans)
function domePad(t, f1, f2, len = 1.6, peak = 0.25) {
  const assets = getAssets(ctx);
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 1350;
  const g = ctx.createGain();
  env(g, t, Math.min(0.38, len * 0.3), peak, 0.4, 0.78, 0.32, len);
  lp.connect(g);
  out(g, 0.65);

  for (const [fr, lv] of [[f1, 0.54], [f2, 0.44]]) {
    const o = ctx.createOscillator();
    o.setPeriodicWave(assets.waveChoir);
    o.frequency.value = clamp(fr, 70, 1600);
    const og = ctx.createGain();
    og.gain.value = lv;
    o.connect(og);
    og.connect(lp);
    o.start(t);
    o.stop(t + len + 0.45);
  }
}

// Tarihi döküm bronz çan: küçük üçlü (1.183x) kısmi frekanslı otantik Ortaçağ çanı
function bronzeBell(t, freq, peak = 0.35, dec = 1.9) {
  const fr = clamp(freq, 90, 2200);
  const partials = [
    [0.5, 0.14, 1.25], [1.0, 0.33, 1.0], [1.183, 0.18, 0.78],
    [1.50, 0.13, 0.66], [2.0, 0.15, 0.54], [2.51, 0.06, 0.36], [2.99, 0.04, 0.26],
  ];
  for (let i = 0; i < partials.length; i++) {
    const [r, lv, dk] = partials[i];
    const pf = fr * r;
    if (pf > 7500) continue;
    const dt = i * 0.0005;
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.value = pf * rnd(0.998, 1.002);
    const g = ctx.createGain();
    env(g, t + dt, 0.002, peak * lv, dec * dk);
    o.connect(g);
    out(g, 0.46);
    o.start(t + dt);
    o.stop(t + dt + dec * dk + 0.08);
  }
  // Bronz çan tokmağı darbesi
  miniWood(t, clamp(fr * 1.2, 160, 620), peak * 0.14, 0.04, 0.2);
}

// Halile / Parmak Zili: 3–5 kHz sert bölgesini atlayan parlak altın/bronz modlar
function fingerZil(t, peak = 0.16, f = 1980, dec = 1.0) {
  const fr = clamp(f, 1200, 2500);
  const modes = [[1.0, 0.45, 1.0], [1.32, 0.24, 0.74], [2.76, 0.16, 0.46], [3.38, 0.10, 0.32]];
  for (const [r, lv, dk] of modes) {
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.value = clamp(fr * r * rnd(0.996, 1.004), 1000, 9200);
    const g = ctx.createGain();
    env(g, t, 0.001, peak * lv, dec * dk);
    o.connect(g);
    out(g, 0.45);
    o.start(t);
    o.stop(t + dec * dk + 0.08);
  }
  const n = playNoise(t, 0.03, false);
  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.value = 5600;
  const ng = ctx.createGain();
  env(ng, t, 0.0006, peak * 0.10, 0.018);
  n.connect(hp);
  hp.connect(ng);
  out(ng, 0.25);
}

// Kılıç ve meşe kalkan çarpışması
function swordClash(t, peak = 0.5, pitch = 1) {
  const p = clamp(pitch, 0.7, 1.4);
  const mix = ctx.createGain();
  const sh = makeShaper();
  const outG = ctx.createGain();
  outG.gain.value = clamp(peak, 0.001, 2);
  mix.connect(sh);
  sh.connect(outG);
  out(outG, 0.42);

  // Meşe kalkan / zırh gövde darbesi
  const thud = ctx.createOscillator();
  thud.type = 'triangle';
  thud.frequency.setValueAtTime(198 * p, t);
  thud.frequency.exponentialRampToValueAtTime(98, t + 0.085);
  const tg = ctx.createGain();
  env(tg, t, 0.0015, 0.34, 0.095);
  thud.connect(tg);
  tg.connect(mix);
  thud.start(t);
  thud.stop(t + 0.14);

  // Şam çeliği inarmonik modal çınlama (3.2–4.9 kHz boşluklu)
  const modes = [[790, 0.22, 0.36], [1440, 0.18, 0.30], [2340, 0.14, 0.24], [5580, 0.09, 0.16], [6820, 0.06, 0.12]];
  for (const [mf, lv, d] of modes) {
    const o = ctx.createOscillator();
    o.type = 'sine';
    const fr = clamp(mf * p * rnd(0.99, 1.01), 300, 9500);
    o.frequency.setValueAtTime(fr * 1.012, t);
    o.frequency.exponentialRampToValueAtTime(fr, t + 0.015);
    const g = ctx.createGain();
    env(g, t, 0.0008, lv, d);
    o.connect(g);
    g.connect(mix);
    o.start(t);
    o.stop(t + d + 0.04);
  }

  // Çelik sürtünmesi ("şşing")
  const n = playNoise(t, 0.10, false);
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.Q.value = 1.6;
  bp.frequency.setValueAtTime(2450 * p, t);
  bp.frequency.exponentialRampToValueAtTime(1450 * p, t + 0.08);
  const ng = ctx.createGain();
  env(ng, t, 0.001, 0.28, 0.075);
  n.connect(bp);
  bp.connect(ng);
  ng.connect(mix);
}

// Marangoz / taş ustası / demirci çekici
function hammerHit(t, peak = 0.5, pitch = 1, metal = 0.4) {
  const p = clamp(pitch, 0.6, 1.5);
  const sum = ctx.createGain();
  out(sum, 0.26);

  const o = ctx.createOscillator();
  o.type = 'triangle';
  o.frequency.setValueAtTime(215 * p, t);
  o.frequency.exponentialRampToValueAtTime(92 * p, t + 0.08);
  const g = ctx.createGain();
  env(g, t, 0.0015, peak * 0.48, 0.11);
  o.connect(g);
  g.connect(sum);
  o.start(t);
  o.stop(t + 0.16);

  const n = playNoise(t, 0.09, true);
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = clamp(1520 * p, 500, 2700);
  bp.Q.value = 1.5;
  const ng = ctx.createGain();
  env(ng, t, 0.001, peak * 0.52, 0.065);
  n.connect(bp);
  bp.connect(ng);
  ng.connect(sum);

  if (metal > 0) {
    for (const [rf, lv] of [[1840, 0.14], [2680, 0.09], [5460, 0.05]]) {
      const m = ctx.createOscillator();
      m.type = 'sine';
      m.frequency.value = clamp(rf * p * rnd(0.985, 1.015), 600, 8800);
      const mg = ctx.createGain();
      env(mg, t, 0.001, peak * lv * metal, 0.20);
      m.connect(mg);
      mg.connect(sum);
      m.start(t);
      m.stop(t + 0.25);
    }
  }
}

// Stick-slip fiziksel ahşap/halat gıcırtısı (mancınık kurma ve ağır meşe sandık kapağı)
function woodCreak(t, len = 0.45, peak = 0.35, fBase = 380) {
  const d = Math.max(0.14, len);
  const steps = Math.max(7, Math.min(18, Math.floor(d * 28)));
  const fb = clamp(fBase, 200, 900);
  let curT = t;
  const stepBase = d / steps;

  for (let k = 0; k < steps; k++) {
    const prog = k / (steps - 1);
    const shape = Math.sin(Math.PI * clamp(prog * 0.92 + 0.05, 0.05, 0.95));
    const grainP = fb * (0.88 + 0.26 * Math.sin(prog * 2.4)) * rnd(0.97, 1.03);
    miniWood(curT, grainP, peak * shape * 0.96, 0.022, 0.18);
    curT += stepBase * (0.78 + 0.44 * prog) * rnd(0.92, 1.08);
  }
}

// Döküm altın dinar / gümüş dirhem
function goldCoin(t, peak = 0.3, f = 1920) {
  const fr = clamp(f, 1350, 2500);
  for (const [r, lv, dk] of [[1.0, 0.54, 0.22], [1.36, 0.25, 0.16], [2.88, 0.15, 0.11]]) {
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.value = clamp(fr * r * rnd(0.995, 1.005), 1200, 8800);
    const g = ctx.createGain();
    env(g, t, 0.0008, peak * lv, dk * rnd(0.9, 1.15));
    o.connect(g);
    out(g, 0.32);
    o.start(t);
    o.stop(t + dk + 0.06);
  }
  miniWood(t, 440, peak * 0.12, 0.016, 0.08);
}

// Dövme demir kilit dili ve sandık gövde tepkisi
function ironLatch(t, peak = 0.5, pitch = 1, body = 1) {
  const p = clamp(pitch, 0.65, 1.5);
  const sum = ctx.createGain();
  out(sum, 0.16);

  for (const [mf, lv, d] of [[1420, 0.24, 0.065], [2340, 0.18, 0.048], [5480, 0.11, 0.032], [6780, 0.07, 0.024]]) {
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.value = clamp(mf * p * rnd(0.985, 1.015), 700, 9200);
    const g = ctx.createGain();
    env(g, t, 0.0006, peak * lv, d);
    o.connect(g);
    g.connect(sum);
    o.start(t);
    o.stop(t + d + 0.03);
  }

  const n = playNoise(t, 0.035, false);
  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.value = 2100;
  const ng = ctx.createGain();
  env(ng, t, 0.0005, peak * 0.26, 0.022);
  n.connect(hp);
  hp.connect(ng);
  ng.connect(sum);

  if (body > 0) {
    const bo = ctx.createOscillator();
    bo.type = 'triangle';
    bo.frequency.setValueAtTime(188 * p, t);
    bo.frequency.exponentialRampToValueAtTime(84, t + 0.075);
    const bg = ctx.createGain();
    env(bg, t, 0.001, peak * 0.34 * body, 0.095);
    bo.connect(bg);
    bg.connect(sum);
    bo.start(t);
    bo.stop(t + 0.14);
  }
}

// Demir anahtarın kilit pimlerinden kayarak geçişi
function keySlide(t, len = 0.20, peak = 0.45) {
  const d = Math.max(0.08, len);
  const n = playNoise(t, d + 0.04, true);
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.Q.value = 4.2;
  bp.frequency.setValueAtTime(2150, t);
  bp.frequency.linearRampToValueAtTime(2950, t + d);

  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  const pins = 5;
  for (let k = 0; k < pins; k++) {
    const tt = t + (d * k) / pins;
    g.gain.linearRampToValueAtTime(peak * 1.9, tt + 0.008);
    g.gain.linearRampToValueAtTime(peak * 0.45, tt + d / pins);
  }
  g.gain.linearRampToValueAtTime(0.0001, t + d + 0.02);
  n.connect(bp);
  bp.connect(g);
  out(g, 0.16);
}

// Sandık açılışı öncesi yükselen mistik gerilim (~0.85 sn yükseliş + kapak öncesi nefes boşluğu)
function riserTone(t, f0, f1, len = 0.84, peak = 0.5) {
  const assets = getAssets(ctx);
  const d = Math.max(0.2, len);
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.Q.value = 1.4;
  lp.frequency.setValueAtTime(310, t);
  lp.frequency.exponentialRampToValueAtTime(2600, t + d * 0.9);

  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(clamp(peak, 0.01, 2), t + d * 0.88);
  g.gain.linearRampToValueAtTime(0.0001, t + d);
  lp.connect(g);
  out(g, 0.48);

  for (const [mul, lv] of [[1.0, 0.62], [1.5, 0.34]]) {
    const o = ctx.createOscillator();
    o.setPeriodicWave(assets.waveChoir);
    o.frequency.setValueAtTime(clamp(f0 * mul, 70, 2000), t);
    o.frequency.exponentialRampToValueAtTime(clamp(f1 * mul, 90, 3000), t + d * 0.92);
    const og = ctx.createGain();
    og.gain.value = lv;
    o.connect(og);
    og.connect(lp);
    o.start(t);
    o.stop(t + d + 0.06);
  }
}

// ---------- 34 Zorunlu Oyun Sesi (Tümü Re [D] Armonik Ekseninde Uyumlu) ----------
const SOUNDS = {
  // ----- Arayüz: kuru, dokunsal, minyatür masa ve parşömen hissi -----
  click(t) {
    miniWood(t, 245 * rnd(0.95, 1.05), 1.0, 0.022, 0);
  },
  tab(t) {
    const p = rnd(0.96, 1.04);
    miniWood(t, 380 * p, 0.65, 0.028, 0);
    parchment(t, 0.22, 0.055, 620, 1500, 0);
    miniWood(t + 0.032, 540 * p, 0.96, 0.032, 0.05);
  },
  panelOpen(t) {
    const p = rnd(0.97, 1.03);
    miniWood(t, 260 * p, 0.46, 0.03, 0.08);
    parchment(t + 0.01, 0.68, 0.14, 420, 1850, 0.18);
    miniWood(t + 0.095, 345 * p, 0.92, 0.05, 0.16);
  },
  panelClose(t) {
    const p = rnd(0.97, 1.03);
    parchment(t, 0.60, 0.11, 1600, 420, 0.14);
    miniWood(t + 0.072, 198 * p, 0.95, 0.055, 0.14);
  },
  select(t) {
    const p = rnd(0.96, 1.04);
    miniWood(t, 420 * p, 0.30, 0.016, 0.05);
    miniWood(t + 0.014, 215 * p, 0.88, 0.055, 0.12);
    softTone(t + 0.015, 330 * p, 322 * p, 0.12, 0.08, 'sine', 0.12);
  },
  notify(t) {
    const p = rnd(0.99, 1.01);
    kanunPluck(t, N(69) * p, 0.70, 0.55, 0.35);
    bronzeBell(t + 0.075, N(74) * p, 0.84, 0.78);
    fingerZil(t + 0.078, 0.12, 1760 * p, 0.55);
  },
  error(t) {
    const p = rnd(0.97, 1.03);
    miniWood(t, 196 * p, 0.72, 0.055, 0.08);
    softTone(t, 174 * p, 140 * p, 0.28, 0.065, 'triangle', 0.08);
    miniWood(t + 0.082, 148 * p, 0.70, 0.075, 0.10);
    softTone(t + 0.082, 136 * p, 108 * p, 0.28, 0.085, 'triangle', 0.10);
  },
  speed(t, k = 1) {
    const s = clamp(Number.isFinite(+k) ? (+k | 0) : 1, 0, 3);
    if (s === 0) {
      kudumHit(t, 0.96, 215, true);
      miniWood(t + 0.072, 165, 0.72, 0.06, 0.1);
      return;
    }
    const n = s + 1;
    const step = 0.068 - s * 0.008;
    for (let j = 0; j < n; j++) {
      const lv = j === n - 1 ? 0.98 : 0.66 + j * 0.07;
      kudumHit(t + j * step, lv, 195 + j * 42 + s * 14, true);
    }
  },

  // ----- Şehir ve Ordu -----
  build(t) {
    hammerHit(t, 0.76, rnd(0.95, 1.04), 0.20);
    parchment(t + 0.08, 0.24, 0.14, 520, 1420, 0.18);
    hammerHit(t + rnd(0.18, 0.21), 0.64, rnd(1.06, 1.15), 0.25);
    hammerHit(t + rnd(0.38, 0.42), 0.98, rnd(0.88, 0.95), 0.65);
  },
  built(t) {
    kosDrum(t, 0.46, 1.24);
    miniWood(t + 0.005, 190, 0.46, 0.09, 0.25);
    oudPluck(t + 0.07, N(62), 0.70, 0.85, 0.40);
    kanunPluck(t + 0.19, N(69), 0.74, 0.90, 0.45);
    kanunPluck(t + 0.31, N(74), 0.82, 1.0, 0.50);
    fingerZil(t + 0.32, 0.15, 1760, 0.85);
  },
  drums(t) {
    const p = rnd(0.96, 1.04);
    kudumHit(t, 0.74, 165 * p, false);
    kudumHit(t + 0.16, 0.48, 285 * p, true);
    kudumHit(t + 0.27, 0.54, 298 * p, true);
    kosDrum(t + 0.40, 0.66, 1.08 * p);
    kudumHit(t + 0.40, 0.34, 175 * p, false);
  },
  heal(t) {
    oudPluck(t, N(62), 0.56, 0.85, 0.45);
    kanunPluck(t + 0.09, N(69), 0.50, 0.90, 0.50);
    neyFlute(t + 0.06, N(74), 0.68, 0.74, N(72));
    fingerZil(t + 0.28, 0.14, 1760, 0.80);
  },
  horn(t) {
    // Tarihsel doğal nefir/savaş borusu beşli ve oktav çağrısı (Re3 - La3 - Re4 - Mi4 - Re4)
    const p = rnd(0.99, 1.01);
    nobleHorn(t, N(50) * p, 0.18, 0.62, { bright: 0.9, glide: 0.95 });
    nobleHorn(t + 0.19, N(57) * p, 0.22, 0.76, { bright: 1.0, glide: 0.97 });
    kosDrum(t + 0.42, 0.40, 1.0);
    nobleHorn(t + 0.42, N(62) * p, 0.44, 0.66, { bright: 1.12, growl: 0.28 });
    nobleHorn(t + 0.88, N(64) * p, 0.14, 0.64, { bright: 1.05, ensemble: false });
    nobleHorn(t + 1.03, N(62) * p, 0.68, 0.72, { bright: 1.18, growl: 0.35 });
    nobleHorn(t + 1.05, N(57) * p, 0.64, 0.26, { bright: 0.82, ensemble: false });
  },
  moveReady(t) {
    const p = rnd(0.96, 1.04);
    kudumHit(t, 0.64, 250 * p, true);
    kudumHit(t + 0.085, 0.90, 315 * p, true);
    fingerZil(t + 0.088, 0.10, 2320 * p, 0.24);
    miniWood(t + 0.175, 355 * p, 0.54, 0.05, 0.20);
  },
  reinforce(t) {
    const p = rnd(0.98, 1.02);
    kudumHit(t, 0.66, 175 * p, false);
    kudumHit(t + 0.13, 0.70, 232 * p, true);
    nobleHorn(t + 0.21, N(57) * p, 0.16, 0.62, { bright: 0.88 });
    nobleHorn(t + 0.36, N(62) * p, 0.34, 0.96, { bright: 0.98 });
  },

  // ----- Savaş -----
  clash(t) {
    const p = rnd(0.93, 1.07);
    parchment(t, 0.28, 0.09, 1850, 640, 0.15);
    swordClash(t + 0.024, 0.95, 0.94 * p);
    swordClash(t + rnd(0.16, 0.21), 0.74, 1.12 * p);
  },
  win(t) {
    kudumHit(t, 0.50, 210, false);
    nobleHorn(t, N(62), 0.14, 0.50, { bright: 1.05 });
    kudumHit(t + 0.15, 0.40, 285, true);
    nobleHorn(t + 0.15, N(67), 0.14, 0.56, { bright: 1.10 });
    nobleHorn(t + 0.30, N(69), 0.15, 0.68, { bright: 1.14 });
    kosDrum(t + 0.47, 0.42, 1.05);
    nobleHorn(t + 0.47, N(74), 0.78, 0.48, { bright: 1.20, growl: 0.24 });
    nobleHorn(t + 0.49, N(69), 0.74, 0.22, { bright: 0.95, ensemble: false });
    kanunPluck(t + 0.48, N(74), 0.22, 0.90, 0.50);
    fingerZil(t + 0.48, 0.13, 1980, 1.10);
  },
  lose(t) {
    nobleHorn(t, N(57), 0.34, 0.76, { bright: 0.72, glide: 0.98 });
    nobleHorn(t + 0.36, N(53), 0.38, 0.74, { bright: 0.64, glide: 1.02 });
    oudPluck(t + 0.38, N(50), 0.22, 0.90, 0.45);
    kosDrum(t + 0.76, 0.54, 0.85);
    nobleHorn(t + 0.76, N(50), 0.88, 0.54, { bright: 0.54, glide: 1.035 });
    bronzeBell(t + 0.78, N(45), 0.16, 1.50);
  },
  flag(t) {
    kosDrum(t, 0.62, 1.20);
    miniWood(t + 0.008, 175, 0.36, 0.08, 0.20);
    parchment(t + 0.04, 0.80, 0.28, 380, 2100, 0.35);
    oudPluck(t + 0.10, N(62), 0.40, 0.55, 0.35);
    parchment(t + 0.28, 0.50, 0.22, 950, 1650, 0.30);
  },
  threat(t) {
    // En yüksek öncelikli baskın uyarısı: büyüyen savaş kösleri + nöbetçi kale çanı + çift kükreyen boynuz borusu
    kosDrum(t, 0.68, 0.95);
    kudumHit(t, 0.26, 195, true);
    kosDrum(t + 0.32, 0.56, 1.02);
    bronzeBell(t + 0.32, N(57), 0.34, 1.10);
    kosDrum(t + 0.68, 0.62, 0.88);
    nobleHorn(t + 0.70, N(50), 0.98, 0.54, { bright: 0.88, growl: 0.72, glide: 0.93 });
    nobleHorn(t + 0.73, N(57), 0.92, 0.25, { bright: 0.82, growl: 0.58, ensemble: false, glide: 1.03 });
  },
  siege(t) {
    kosDrum(t, 0.84, 0.90);
    woodCreak(t + 0.14, 0.52, 0.44, 340);
    ironLatch(t + 0.68, 0.40, 0.76, 0.80);
    parchment(t + 0.70, 0.54, 0.24, 1120, 260, 0.35);
    kosDrum(t + 0.94, 0.64, 0.82);
    hammerHit(t + 0.95, 0.34, 0.65, 0.20);
    nobleHorn(t + 0.98, N(50), 0.90, 0.50, { bright: 0.68, growl: 0.62, glide: 0.96 });
    kosDrum(t + 1.42, 0.50, 0.88);
  },
  holy(t) {
    // Kutsal şehir: derin bronz çan, taş kubbe halesi, ud-kanun beşlisi ve ruhani ney taksimi
    bronzeBell(t, N(50), 0.74, 2.30);
    domePad(t + 0.05, N(50), N(57), 2.10, 0.22);
    oudPluck(t + 0.18, N(62), 0.56, 1.0, 0.50);
    kanunPluck(t + 0.42, N(69), 0.60, 1.10, 0.55);
    kanunPluck(t + 0.56, N(74), 0.66, 1.20, 0.60);
    neyFlute(t + 0.72, N(74), 0.52, 0.52, N(72));
    neyFlute(t + 1.26, N(76), 0.28, 0.44, N(74));
    neyFlute(t + 1.56, N(74), 0.95, 0.56, N(76));
    oudPluck(t + 1.60, N(62), 0.34, 1.10, 0.55);
    fingerZil(t + 1.62, 0.17, 1760, 1.40);
  },

  // ----- Ödül -----
  coins(t) {
    miniWood(t, 280, 0.26, 0.04, 0.10);
    const times = [0.005, 0.052, 0.098, 0.150, 0.208, 0.275];
    const freqs = [1680, 1890, 1760, 2080, 1960, 2260];
    const amps = [0.70, 0.82, 0.68, 0.96, 0.74, 0.84];
    for (let k = 0; k < 6; k++) {
      goldCoin(t + times[k] + rnd(-0.004, 0.004), amps[k], freqs[k] * rnd(0.98, 1.02));
    }
  },
  spend(t) {
    goldCoin(t, 0.86, 2120 * rnd(0.98, 1.02));
    goldCoin(t + 0.068, 0.72, 1680 * rnd(0.98, 1.02));
    parchment(t + 0.09, 0.26, 0.09, 1300, 500, 0.10);
    miniWood(t + 0.135, 195, 0.95, 0.065, 0.15);
  },
  levelup(t) {
    bendirDef(t, 0.54, 0.8);
    const notes = [62, 65, 69, 74];
    for (let k = 0; k < notes.length; k++) {
      const dt = k * 0.105;
      oudPluck(t + dt, N(notes[k]), 0.50, 0.65, 0.40);
      kanunPluck(t + dt + 0.014, N(notes[k]), 0.40, 0.75, 0.45);
    }
    nobleHorn(t + 0.34, N(62), 0.42, 0.32, { bright: 1.0 });
    fingerZil(t + 0.35, 0.16, 1960, 0.90);
  },
  celebrate(t) {
    bendirDef(t, 0.70, 1.0);
    parchment(t, 0.26, 0.18, 500, 2000, 0.30);
    kudumHit(t + 0.15, 0.50, 275, true);
    bendirDef(t + 0.30, 0.52, 0.9);
    const notes = [62, 66, 69, 74];
    for (let k = 0; k < notes.length; k++) {
      const dt = 0.07 + k * 0.09;
      kanunPluck(t + dt, N(notes[k]), 0.60, 0.75, 0.45);
      oudPluck(t + dt + 0.01, N(notes[k]), 0.32, 0.65, 0.35);
    }
    fingerZil(t + 0.37, 0.20, 1760, 1.10);
    fingerZil(t + 0.47, 0.15, 2200, 0.95);
  },
  reveal1(t) {
    parchment(t, 0.54, 0.11, 520, 1600, 0.20);
    miniWood(t + 0.048, 320, 0.66, 0.055, 0.15);
    oudPluck(t + 0.068, N(62), 0.92, 0.55, 0.30);
  },
  reveal2(t) {
    parchment(t, 0.60, 0.15, 460, 2100, 0.30);
    oudPluck(t + 0.055, N(62), 0.68, 0.65, 0.40);
    kanunPluck(t + 0.155, N(69), 0.76, 0.75, 0.45);
    kanunPluck(t + 0.255, N(74), 0.84, 0.90, 0.50);
    fingerZil(t + 0.262, 0.16, 1980, 0.85);
  },
  reveal3(t) {
    parchment(t, 0.54, 0.22, 340, 2350, 0.40);
    bendirDef(t + 0.04, 0.64, 1.0);
    kosDrum(t + 0.04, 0.32, 1.15);
    const notes = [62, 66, 69, 74, 81];
    for (let k = 0; k < notes.length; k++) {
      const dt = 0.10 + k * 0.078;
      kanunPluck(t + dt, N(notes[k]), k === 4 ? 0.54 : 0.62, 0.85, 0.55);
      if (k < 4) oudPluck(t + dt + 0.01, N(notes[k]), 0.30, 0.70, 0.40);
    }
    domePad(t + 0.42, N(62), N(69), 0.95, 0.24);
    neyFlute(t + 0.45, N(74), 0.68, 0.46, N(72));
    fingerZil(t + 0.44, 0.20, 1760, 1.20);
    fingerZil(t + 0.56, 0.15, 2350, 1.00);
  },

  // ----- Sandık Sekansı (chest -> chestLand -> chestRise -> chestOpen + coins + chestBoom + horn) -----
  chest(t) {
    keySlide(t, 0.20, 0.44);
    ironLatch(t + 0.26, 0.66, 1.22, 0.35);
    ironLatch(t + 0.37, 0.78, 1.12, 0.45);
    ironLatch(t + 0.49, 0.98, 0.98, 0.65);
  },
  chestLand(t) {
    kosDrum(t, 0.68, 1.15);
    miniWood(t + 0.006, 145, 0.32, 0.11, 0.20);
    ironLatch(t + 0.026, 0.30, 0.90, 0.20);
    goldCoin(t + 0.058, 0.18, 1860);
  },
  chestRise(t) {
    parchment(t, 0.42, 0.84, 240, 2200, 0.45);
    riserTone(t, N(50), N(62), 0.84, 0.50);
    const climb = [50, 53, 57, 60, 62, 65, 69, 74];
    for (let k = 0; k < climb.length; k++) {
      kanunPluck(t + 0.08 + k * 0.092, N(climb[k]), 0.10 + k * 0.02, 0.32, 0.35);
    }
  },
  chestOpen(t) {
    ironLatch(t, 0.96, 0.82, 0.95);
    ironLatch(t + 0.052, 0.50, 1.25, 0.40);
    fingerZil(t + 0.08, 0.15, 2150, 0.65);
    woodCreak(t + 0.09, 0.27, 0.45, 450);
    miniWood(t + 0.36, 170, 0.46, 0.08, 0.25);
  },
  chestBoom(t) {
    kosDrum(t, 0.70, 0.92);
    miniWood(t + 0.012, 165, 0.30, 0.12, 0.30);
    parchment(t + 0.015, 0.42, 0.32, 1400, 280, 0.45);
    kanunPluck(t + 0.055, N(62), 0.38, 0.95, 0.55);
    bronzeBell(t + 0.062, N(62), 0.24, 1.30);
    kanunPluck(t + 0.085, N(69), 0.38, 1.00, 0.55);
    fingerZil(t + 0.092, 0.16, 1980, 1.10);
    kanunPluck(t + 0.115, N(74), 0.42, 1.05, 0.55);
  },
};

// Karışım tablosu: [grup, seviye çarpanı, yankı çarpanı, stereo genişlik]
// Hedef tepe hiyerarşisi: threat -6 dB, holy/siege/win -8 dB, büyük ödüller -10..-12 dB,
// dünya/aksiyon -13..-16 dB, arayüz -17..-22 dB (click en sessiz: -22 dB).
const MIX = {
  // Arayüz (-17 .. -22 dB)
  click:      ['ui', 0.080, 0.00, 0.00],
  select:     ['ui', 0.095, 0.15, 0.00],
  tab:        ['ui', 0.103, 0.05, 0.00],
  panelClose: ['ui', 0.110, 0.20, 0.00],
  panelOpen:  ['ui', 0.118, 0.25, 0.00],
  speed:      ['ui', 0.126, 0.20, 0.00],
  error:      ['ui', 0.134, 0.12, 0.00],
  notify:     ['ui', 0.141, 0.45, 0.00],

  // Şehir ve Ordu (-13 .. -16 dB)
  moveReady:  ['world', 0.166, 0.35, 0.08],
  heal:       ['world', 0.182, 0.85, 0.08],
  build:      ['world', 0.192, 0.50, 0.16],
  drums:      ['world', 0.200, 0.55, 0.12],
  reinforce:  ['world', 0.209, 0.65, 0.12],
  built:      ['world', 0.214, 0.70, 0.12],
  horn:       ['world', 0.226, 0.85, 0.00],

  // Savaş (clash/flag -13 dB, win/lose -8..-9 dB)
  clash:      ['battle', 0.224, 0.55, 0.22],
  flag:       ['battle', 0.216, 0.70, 0.18],
  lose:       ['battle', 0.363, 1.05, 0.00],
  win:        ['battle', 0.400, 1.05, 0.00],

  // Kritik Uyarı ve Kutsal Anlar (threat -6 dB, siege/holy -8 dB)
  threat:     ['alert', 0.502, 0.75, 0.00],
  siege:      ['alert', 0.402, 0.95, 0.00],
  holy:       ['alert', 0.398, 1.25, 0.00],

  // Ödüller ve Sandık (büyük ödüller -10..-12 dB, hazırlık/normal ödüller -12.7..-15.2 dB)
  chest:      ['reward', 0.176, 0.40, 0.00],
  spend:      ['reward', 0.196, 0.30, 0.10],
  reveal1:    ['reward', 0.206, 0.40, 0.00],
  chestLand:  ['reward', 0.220, 0.50, 0.00],
  coins:      ['reward', 0.224, 0.40, 0.15],
  chestOpen:  ['reward', 0.236, 0.70, 0.00],
  reveal2:    ['reward', 0.258, 0.80, 0.00],
  chestRise:  ['reward', 0.268, 0.85, 0.00],
  levelup:    ['reward', 0.286, 0.90, 0.00],
  celebrate:  ['reward', 0.296, 0.95, 0.00],
  reveal3:    ['reward', 0.312, 1.20, 0.00],
  chestBoom:  ['reward', 0.320, 1.05, 0.00],
};

// Önemli seslerde diğer grupları geçici kısma (ducking): [[grup, dB], ..., tutmaSn, dönüşSn]
// Not: chestBoom sırasında efsanevi sandıkta eşlik eden horn ('world') boğulmasın diye world hafif (-2 dB) kısılır.
const DUCK = {
  threat:    [['world', -10], ['reward', -10], ['battle', -6], ['ui', -4], 1.05, 0.65],
  holy:      [['world', -11], ['battle', -10], ['reward', -10], ['ui', -7], 2.10, 0.95],
  siege:     [['world', -7], ['reward', -7], ['ui', -3], 1.25, 0.60],
  win:       [['world', -7], ['ui', -3], 0.95, 0.50],
  lose:      [['world', -7], ['ui', -3], 0.95, 0.50],
  reveal3:   [['world', -6], ['battle', -4], 0.85, 0.45],
  celebrate: [['world', -5], ['battle', -4], 0.75, 0.40],
  levelup:   [['world', -4], 0.60, 0.35],
  chestBoom: [['world', -2], ['battle', -5], ['ui', -3], 0.55, 0.35],
};

function evalDuckAt(st, t) {
  if (!st || t >= st.t3 || t <= st.t0) return 1;
  if (t < st.t1) return st.v0 + (st.minG - st.v0) * ((t - st.t0) / Math.max(0.001, st.t1 - st.t0));
  if (t <= st.t2) return st.minG;
  return st.minG + (1 - st.minG) * ((t - st.t2) / Math.max(0.001, st.t3 - st.t2));
}

// Çıtırtısız ve tarayıcılar arası uyumlu (Safari/Chrome/Firefox) zaman-planlı grup kısma
function scheduleDuck(name, startTime) {
  const d = DUCK[name];
  if (!d) return;
  const release = d[d.length - 1];
  const hold = d[d.length - 2];
  const t = Math.max(ctx.currentTime, startTime);

  for (let i = 0; i < d.length - 2; i++) {
    const [bus, amtDb] = d[i];
    const g = buses[bus]?.gain;
    if (!g) continue;
    const st = duckState[bus];
    const curVal = clamp(evalDuckAt(st, t), 0.05, 1);
    const targetG = clamp(dbToGain(amtDb), 0.05, 1);
    const activeMin = t < st.t2 ? Math.min(st.minG, targetG) : targetG;
    const endHold = Math.max(t + 0.025 + hold, t < st.t2 ? st.t2 : 0);
    const endRel = endHold + release;

    g.cancelScheduledValues(t);
    g.setValueAtTime(curVal, t);
    g.linearRampToValueAtTime(activeMin, t + 0.025);
    g.setValueAtTime(activeMin, endHold);
    g.linearRampToValueAtTime(1, endRel);

    duckState[bus] = { t0: t, t1: t + 0.025, t2: endHold, t3: endRel, v0: curVal, minG: activeMin };
  }
}

export function sfx(name, delay = 0, arg) {
  if (muted || !SOUNDS[name]) return;
  const c = ctx || init();
  if (!c || c.state !== 'running') return;

  const now = c.currentTime;
  const d = Number.isFinite(delay) && delay > 0 ? delay : 0;
  const playAt = now + d;

  // Aynı ses için sıklık sınırı (planlanan çalma zamanına göre)
  const gap = MIN_GAP[name] ?? 0.14;
  if (lastAt[name] !== undefined && Math.abs(playAt - lastAt[name]) < gap) return;

  // Özel bir UI sesi (panelOpen, tab, error vb.) az önce çaldıysa kuru düğme click sesini yut
  if (MIX[name]?.[0] === 'ui' && d === 0) {
    if (name === 'click' && now - lastUiAt < 0.05) return;
    if (name !== 'click') lastUiAt = now;
  }

  lastAt[name] = playAt;
  const t = playAt + 0.008;
  scheduleDuck(name, t);
  beginVoice(name);
  SOUNDS[name](t, arg);
}

export const SOUND_NAMES = () => Object.keys(SOUNDS);

// Çevrimdışı (kompresörsüz) seviye ölçümü: { peak: dB, rms: dB } döndürür
export async function renderTest(name, secs = 3.5, lvl = null) {
  const G = typeof window !== 'undefined' ? window : globalThis;
  const OAC = G.OfflineAudioContext || G.webkitOfflineAudioContext;
  const dur = clamp(+secs || 3.5, 0.2, 20);
  const frames = Math.max(256, Math.floor(44100 * dur));
  const saved = [ctx, master, dry, wet, buses, duckState, CUR];

  let buf;
  try {
    graph(new OAC(2, frames, 44100), false);
    master.gain.value = 1;
    if (SOUNDS[name]) {
      beginVoice(name, lvl !== null && Number.isFinite(+lvl) ? +lvl : null, true);
      SOUNDS[name](0.015, 1);
    }
    buf = await ctx.startRendering();
  } finally {
    [ctx, master, dry, wet, buses, duckState, CUR] = saved;
  }

  let peak = 0;
  let sum = 0;
  let n = 0;
  for (let ch = 0; ch < buf.numberOfChannels; ch++) {
    const data = buf.getChannelData(ch);
    for (let i = 0; i < data.length; i++) {
      const v = Math.abs(data[i]);
      if (v > peak) peak = v;
      sum += v * v;
      n++;
    }
  }
  return {
    peak: +(20 * Math.log10(peak || 1e-9)).toFixed(1),
    rms: +(20 * Math.log10(Math.sqrt(sum / Math.max(1, n)) || 1e-9)).toFixed(1),
  };
}

if (typeof window !== 'undefined') {
  window.__sfx = sfx;
  window.__sfxTest = renderTest;
  window.__sfxMix = MIX;
}
