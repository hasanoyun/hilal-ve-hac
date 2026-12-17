// Hilal ve Haç — 1190 · Ses efektleri (Astra'nın tasarımı; Claude ve Gemini setleriyle ölçülerek karşılaştırıldı)
// Karşılaştırma ve dinleme: design/gorsel3d/ses/dinle.html · diğer setler aynı klasörde.
// Yakında ahşap ve deri, avluda çift telli ud, surlarda boru ve kös.
// Tüm kaynaklar burada örnek örnek üretilir. Canlı ve çevrimdışı miks birbirinden bağımsızdır.

const VOL_KEY = 'hh-sfx-vol';
const MUTE_KEY = 'hh-sfx-mute';
const clamp = (x, lo, hi) => Math.max(lo, Math.min(x, hi));
const rand = (a, b) => a + (b - a) * Math.random();
const gain = db => 10 ** (db / 20);
const hz = midi => 440 * 2 ** ((midi - 69) / 12);
const TAU = 2 * Math.PI;
const RATE = 22050; // Sentez bandı dar. Çıkış hızına dönüşümü AudioBufferSource yapar.
const frames = t => Math.round(t * RATE);
const smooth = x => x * x * (3 - 2 * x);
const unit = x => clamp(x, 0, 1);

let volume = 0.8, muted = false, live = null;
try {
  const saved = localStorage.getItem(VOL_KEY);
  if (saved && saved.trim() && Number.isFinite(+saved)) volume = unit(+saved);
  muted = localStorage.getItem(MUTE_KEY) === '1';
} catch { /* Özel gezinmede bellekte devam et. */ }

// Grup, kuru tepe (dB), salon gönderimi, tekrar aralığı (sn), perde sapması (sent).
const MIX = {
  click:      ['ui',     -22,   0,    .052, 52],
  tab:        ['ui',     -19,   .014, .075, 32],
  panelOpen:  ['ui',     -18.5, .032, .13,  38],
  panelClose: ['ui',     -19.5, .025, .13,  38],
  select:     ['ui',     -20.5, .018, .08,  44],
  notify:     ['ui',     -17,   .07,  .58,  11],
  error:      ['ui',     -18,   .016, .30,  28],
  speed:      ['ui',     -19,   .022, .09,  18],

  build:      ['world',  -14,   .13,  .32,  40],
  built:      ['world',  -14,   .21,  .64,  11],
  drums:      ['world',  -14,   .18,  .48,  33],
  heal:       ['world',  -15.5, .29,  .64,  10],
  horn:       ['world',  -14,   .26,  .96,   9],
  moveReady:  ['world',  -15.5, .11,  .33,  18],
  reinforce:  ['world',  -14,   .2,   .58,  12],

  clash:      ['battle', -12,   .17,  .72,  65],
  win:        ['battle',  -8.5, .33,  1.4,   9],
  lose:       ['battle', -11,   .32,  1.45, 12],
  flag:       ['battle', -14,   .16,  .75,  23],
  threat:     ['alert',   -6,   .17,  3.6,   8],
  siege:      ['battle',  -8,   .3,   2.6,  13],
  holy:       ['battle',  -8,   .45,  4.8,   6],

  coins:      ['reward', -14.5, .13,  .32,  46],
  spend:      ['reward', -16,   .07,  .24,  40],
  levelup:    ['reward', -11,   .26,  .84,   9],
  celebrate:  ['reward', -11.7, .24,  .85,  10],
  reveal1:    ['reward', -16,   .08,  .19,  19],
  reveal2:    ['reward', -13.5, .21,  .32,  12],
  reveal3:    ['reward', -11.2, .36,  .76,   8],

  chest:      ['reward', -16,   .08,  .28,  35],
  chestLand:  ['reward', -13,   .16,  .35,  27],
  chestRise:  ['reward', -15,   .13,  .83,   8],
  chestOpen:  ['reward', -13,   .14,  .32,  27],
  chestBoom:  ['reward', -10.4, .34,  .74,   7],
};

// Bir sesin tüm katmanlarını aynı stereo alanda topla. Merkez mono uyumludur.
class Score {
  constructor(seconds) {
    this.left = new Float32Array(frames(seconds));
    this.right = new Float32Array(this.left.length);
    this.end = 0;
  }

  span(t, duration, pan) {
    const start = frames(t);
    const count = Math.min(frames(duration), this.left.length - start);
    this.end = Math.max(this.end, start + count);
    return [start, count, Math.sqrt(1 - pan), Math.sqrt(1 + pan)];
  }

  // Tek rezonans. Darbeden sonra gerilim ve dolayısıyla perde üstel olarak iner.
  mode(t, f, amp, duration, pan = 0, bend = 0, attack = .0016, settle = .018) {
    const [start, n, l, r] = this.span(t, duration, pan);
    const up = Math.max(1, frames(attack));
    const fall = Math.exp(-6.6 / Math.max(1, n - up));
    const relax = Math.exp(-1 / (RATE * settle));
    const step = TAU * f / RATE;
    let delta = step * bend, phase = 0, level = amp;
    for (let i = 0; i < n; i++) {
      const v = Math.sin(phase) * (i < up ? amp * i / up : level);
      this.left[start + i] += v * l;
      this.right[start + i] += v * r;
      phase += step + delta;
      delta *= relax;
      if (i >= up) level *= fall;
    }
  }

  // Sürtünme, nefes ve deri için kayan bant geçiren gürültü.
  // Her 32 örnekte merkez frekansı güncellenir. Q artınca bant daralır.
  air(t, duration, from, to, amp, pan = 0, crest = .1, q = 1, flutter = 0) {
    const [start, n, l, r] = this.span(t, duration, pan);
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0, b = 0, a1 = 0, a2 = 0;
    const phase = rand(0, TAU);
    for (let i = 0; i < n; i++) {
      const u = i / n;
      if ((i & 31) === 0) {
        const w = TAU * from * (to / from) ** u / RATE;
        const alpha = Math.sin(w) / (2 * q);
        b = alpha / (1 + alpha);
        a1 = 2 * Math.cos(w) / (1 + alpha);
        a2 = (alpha - 1) / (1 + alpha);
      }
      const x = Math.random() * 2 - 1;
      const y = b * (x - x2) + a1 * y1 + a2 * y2;
      x2 = x1; x1 = x; y2 = y1; y1 = y;
      const env = u < crest ? smooth(u / crest) : ((1 - u) / (1 - crest)) ** 2;
      const pulse = flutter ? .69 + .31 * Math.sin(phase + TAU * flutter * i / RATE) : 1;
      const v = amp * y * env * pulse;
      this.left[start + i] += l * v;
      this.right[start + i] += r * v;
    }
  }

  wood(t, f, a, pan = 0, length = .1) {
    this.mode(t, f, a, length, pan, .18, .0013, .004);
    this.mode(t, f * 1.63, .41 * a, length * .64, pan, .055, .0009);
    this.mode(t, f * 2.72, .22 * a, length * .45, pan);
    this.air(t, .022, 1650, 740, .68 * a, pan, .045, 1.2);
  }

  // Bronzun iki yakın titreşimi birbirini yavaşça keser.
  metal(t, f, a, length, pan = 0) {
    this.air(t, .033, 2400, 1330, a * .82, pan, .035);
    for (const [ratio, level, decay] of [[1, .72, 1], [1.013, .22, .61],
      [1.47, .42, .74], [2.31, .28, .55], [2.91, .15, .37], [4.15, .1, .24]]) {
      if (f * ratio < 2850) {
        this.mode(t, f * ratio, a * level, length * decay, pan, .002, .0011);
      }
    }
  }

  // Kös ve nakkare. Merkez deri, kenar ve ahşap kasnak ayrı söner.
  drum(t, f, a, length, pan = 0) {
    this.mode(t, f, a, length, pan, .46, .0035, .028);
    this.mode(t, f * 1.59, a * .56, length * .68, pan, .24, .002);
    this.mode(t, f * 2.14, a * .32, length * .42, pan, .19);
    this.mode(t, f * 3.57, a * .17, .086, pan, .11);
    this.air(t, .085, 1500, 330, a * 1.15, pan, .024, .82);
    this.air(t + .004, length * .53, 390, 146, a * .49, pan, .09, 1.4);
  }

  frame(t, a, pan) {
    this.drum(t, 181, a, .34, pan);
    this.air(t + .006, .15, 2250, 1420, .65 * a, pan, .12, 1.2, 31);
    this.metal(t + .013, 1280, .14 * a, .24, pan);
    this.metal(t + .038, 1470, .09 * a, .17, pan);
  }

  // Udun iki teli birkaç sent ve bir mızrap genişliği kadar ayrılır.
  oud(t, midi, a, length = .85, pan = 0) {
    const f = hz(midi) * rand(.9985, 1.0015);
    const touch = rand(.155, .215);
    this.air(t, .035, 1930, 620, a * .68, pan, .04, 1.6);
    this.mode(t, 196, .16 * a, .18, pan, .04);
    for (let k = 1; k <= 9 && k * f < 2840; k++) {
      const freq = k * f * (1 + .00011 * k * k);
      const weight = Math.sin(Math.PI * k * touch) / k ** 1.23;
      const duration = length / k ** .53;
      this.mode(t, freq, a * weight, duration, pan, .006, .0025);
      if (k <= 4) this.mode(t + .0032, freq * 1.0035, a * weight * .54,
        duration * .92, pan * .72, .004, .003);
    }
  }

  // Doğal boru, ney ve insan sesi. Hava basıncıyla koyu ve açık tını arasında geçiş.
  wind(kind, t, midi, duration, a, pan = 0, force = 1, bend = 0) {
    const horn = kind === 'horn', voice = kind === 'voice';
    const f = hz(midi) * rand(.998, 1.002);
    const attack = Math.min(duration * .35, voice ? .34 : horn ? .047 : .082);
    const release = voice ? .42 : horn ? .105 : .15;
    const [start, n, l, r] = this.span(t, duration + release, pan);
    const [dark, open] = timbre(kind, f);
    const speed = rand(4.5, 5.45), offset = rand(0, TAU);
    // Yavaş değişen nefesi blok başına bir kez hesapla, arayı örnek örnek doldur.
    let phase = 0, rough = 0, pressure = 0, color = 0, pitch = 1;
    for (let base = 0; base < n; base += 16) {
      const end = Math.min(n, base + 16);
      const s = end / RATE, u = s / duration;
      const rise = smooth(unit(s / attack));
      const tail = smooth(unit((s - duration) / release));
      const swell = Math.sin(Math.PI * unit(u));
      const vibrato = Math.sin(TAU * speed * s + offset) * unit(s * 3.5);
      rough = .42 * rough + .16 * (Math.random() - .5);
      const target = rise * (1 - tail) * (.83 + .17 * swell + .035 * vibrato + rough * .28);
      const lip = (horn ? .064 : .027) * Math.exp(-s / (attack * .52));
      const tuning = 1 - lip + (horn ? .0036 : .006) * vibrato + rough * .014
        + bend * smooth(unit((u - .53) / .47)) - .018 * tail;
      const brightness = unit(force * target * (.9 + .1 * Math.sin(19 * s + offset)));
      const dp = (target - pressure) / (end - base);
      const dc = (brightness - color) / (end - base);
      const df = (tuning - pitch) / (end - base);
      for (let i = base; i < end; i++) {
        pressure += dp;
        color += dc;
        pitch += df;
        const j = phase | 0, frac = phase - j;
        const low = dark[j] + frac * (dark[j + 1] - dark[j]);
        const high = open[j] + frac * (open[j + 1] - open[j]);
        const v = a * pressure * (low + color * (high - low));
        this.left[start + i] += l * v;
        this.right[start + i] += r * v;
        phase += f * pitch * TABLE / RATE;
        if (phase >= TABLE) phase -= TABLE;
      }
    }
    if (!voice) {
      this.air(t, attack + .055, horn ? 820 : 1860, 720, a * .49, pan, .23, 1.35);
      this.air(t, duration + release, f * 3.1, f * 2.6, a * (horn ? .2 : .68),
        pan, .28, 1.9, 6);
    }
  }

  // Menteşenin yük altında tutunup bırakması.
  hinge(t, length, a, pan) {
    this.air(t, length, 440, 970, a, pan, .48, 3, 21);
    for (let dt = 0; dt < length; dt += rand(.011, .024)) {
      const u = dt / length;
      const f = (320 + 220 * Math.sin(u * 2.7)) * rand(.92, 1.07);
      const power = a * Math.sin(Math.PI * u) * rand(.24, .49);
      this.mode(t + dt, f, power, .055, pan, -.1);
      this.mode(t + dt, 2.17 * f, power * .32, .034, pan, .05);
    }
  }

  // Süzgeçler ve gerçek stereo tepe ölçümü, miks tablosundaki kazançtan önce.
  buffer(ctx) {
    const size = this.end;
    const result = ctx.createBuffer(2, size, RATE);
    let peak = 0;
    for (const data of [this.left, this.right]) {
      let bass = 0, lp = 0, soft = 0;
      for (let i = 0; i < size; i++) {
        bass += .019 * (data[i] - bass);
        lp += .64 * (data[i] - bass - lp);
        soft += .64 * (lp - soft);
        data[i] = soft * Math.min(1, (size - 1 - i) / 96);
        peak = Math.max(peak, Math.abs(data[i]));
      }
    }
    const scale = 1 / Math.max(peak, 1e-8);
    for (let ch = 0; ch < 2; ch++) {
      const src = ch ? this.right : this.left;
      const dst = result.getChannelData(ch);
      for (let i = 0; i < size; i++) dst[i] = src[i] * scale;
    }
    return result;
  }
}

// Perde yükseldikçe üst armonikleri buda. Sesli harf için iki formant kullan.
const TABLE = 1024;
function timbre(kind, f) {
  const dark = new Float32Array(TABLE + 1), open = new Float32Array(TABLE + 1);
  const formant = (x, center, width) => Math.exp(-.5 * ((x - center) / width) ** 2);
  for (let k = 1; k <= 18 && k * f < 2850; k++) {
    const x = k * f;
    let a, b;
    if (kind === 'horn') {
      a = k === 1 ? .73 : .6 / k ** 1.57;
      b = (.48 + .55 * formant(x, 780, 385) + .25 * formant(x, 1550, 420)) / k ** .68;
    } else if (kind === 'ney') {
      a = k === 1 ? .77 : .15 / k ** 1.6;
      b = k === 1 ? .8 : (k % 2 ? .63 : .44) / k ** 1.45;
    } else {
      a = (.2 + .9 * formant(x, 410, 115) + .32 * formant(x, 920, 155)) / k;
      b = (.23 + 1.13 * formant(x, 650, 165) + .62 * formant(x, 1110, 190)) / k;
    }
    const shift = .31 * Math.sin(k * 1.85);
    for (let i = 0; i <= TABLE; i++) {
      const wave = Math.sin(TAU * k * i / TABLE + shift);
      dark[i] += a * wave;
      open[i] += b * wave;
    }
  }
  return [dark, open];
}

// Re ekseninde kısa çağrılar. Hicaz rengi Mi bemol ile Fa diyez arasındaki açıklıktan gelir.
function plucks(s, notes, length) {
  for (const [time, midi, level, pan] of notes) s.oud(time, midi, level, length, pan);
}

function coin(s, t, f, a, pan) {
  s.metal(t, f, a, rand(.21, .34), pan);
  s.mode(t, f * .54, a * .33, .077, pan, .032);
  s.air(t, .032, 1930, 1040, a * .6, pan, .06, 1.7);
}

function card(s, tier) {
  const length = .085 + tier * .038;
  s.air(0, length, 470, 1720, .89, -.15, .4, 1.1, 17);
  s.air(.024, length, 1130, 560, .62, .19, .45, 1.6);
  s.wood(length * .51, 370 - tier * 45, .51, 0, .084);
  s.oud(length * .63, 62, .78, .33 + tier * .15, -.12);
  if (tier >= 2) {
    s.oud(.182, 69, .8, .82, .22);
    s.metal(.206, 1320, .24, .68, .25);
  }
  if (tier === 3) {
    s.frame(.303, .59, -.16);
    s.oud(.312, 74, .92, 1.04, -.22);
    s.wind('ney', .35, 78, .135, .36, .18);
    s.wind('ney', .49, 79, .088, .3, .18);
    s.wind('ney', .58, 78, .46, .41, .18, .86, -.012);
    s.wind('voice', .23, 50, .81, .51, -.22);
    s.metal(.53, 1760, .14, 1.04, -.46);
  }
}

const SOUNDS = {
  // Minyatür masa. Sık kullanılan sesler kısa ve melodisiz.
  click(s) {
    s.wood(0, rand(425, 470), .86, 0, .053);
    s.mode(.004, 248, .29, .058, 0, .09);
  },
  tab(s) {
    s.wood(0, 398, .6, -.13, .06);
    s.air(.002, .071, 780, 1570, .52, 0, .46);
    s.wood(.038, 596, .79, .13, .077);
  },
  panelOpen(s) {
    s.wood(0, 258, .42, -.11, .064);
    s.air(0, .168, 395, 1840, 1.42, -.09, .45, 1.35, 23);
    s.air(.035, .126, 920, 2100, .51, .16, .49, 2);
    s.wood(.113, 366, .68, .11, .094);
  },
  panelClose(s) {
    s.air(0, .124, 1530, 315, 1.24, .09, .29, 1.1, 20);
    s.wood(.072, 252, .75, -.09, .092);
    s.wood(.096, 340, .19, -.09, .043);
  },
  select(s) {
    s.air(0, .046, 780, 510, .67, 0, .16, 1.6);
    s.wood(.004, rand(284, 312), .75, 0, .103);
    s.mode(.015, 443, .23, .116, 0, .008, .005);
  },
  notify(s) {
    s.oud(0, 69, .65, .35, -.04);
    s.metal(.082, 880, .41, .48, .06);
    s.mode(.085, 659.25, .22, .37, 0, 0, .009);
  },
  error(s) {
    s.wood(0, 235, .76, 0, .086);
    s.air(.012, .12, 670, 302, .54, 0, .42, 1.9, 34);
    s.wood(.084, 178, .83, 0, .115);
    s.mode(.084, 263, .29, .105, 0, .08);
  },
  speed(s, k) {
    for (let i = 0; i <= k; i++) {
      const t = i * (.072 - k * .008);
      const f = [215, 287, 361, 430][i];
      s.drum(t, f, i === k ? .73 : .4, i === k ? .13 : .081, (i - k / 2) * .09);
      s.wood(t + .001, 1.75 * f, .28, 0, .04);
    }
  },

  // Şehir ve ordu
  build(s) {
    for (const [t, f, a, p] of [[0, 223, .81, -.18], [rand(.135, .16), 261, .56, .1],
      [rand(.345, .38), 181, .96, .04]]) {
      s.wood(t, f, a, p, .19);
      s.air(t, .084, 1790, 435, 1.17 * a, p, .027, .84);
      s.metal(t + .002, 4.45 * f, (f === 181 ? .39 : .18) * a, .27, p);
    }
    s.air(.405, .21, 710, 290, .49, .23, .16, 1.5, 29);
  },
  built(s) {
    s.wood(0, 209, .73, 0, .16);
    plucks(s, [[.04, 57, .7, -.24], [.157, 62, .95, .13], [.186, 66, .6, .24]], .87);
    s.metal(.19, 1174.7, .22, .92, .19);
  },
  drums(s) {
    s.drum(0, 143, .91, .52, -.16);
    s.drum(.174, 251, .54, .2, .15);
    s.drum(.249, 249, .33, .16, .16);
    s.drum(.405, 140, 1, .6, -.13);
    s.wood(.408, 396, .26, .1, .09);
  },
  heal(s) {
    s.oud(0, 57, .73, .95, -.22);
    s.oud(.055, 64, .52, .84, .12);
    s.wind('ney', .047, 71, .21, .45, .09, .6, .012);
    s.wind('ney', .265, 73, .095, .32, .1);
    s.wind('ney', .37, 74, .5, .45, .15, .64);
    s.mode(.385, 293.66, .18, .96, -.12, 0, .11);
  },
  horn(s) {
    // Doğal dizinin 3., 4., 6. sesleri. İlk nefes sandık mandalına yer açar.
    s.air(0, .117, 550, 1160, .38, 0, .48);
    s.wind('horn', .042, 57, .154, .68, -.1, .94);
    s.wind('horn', .226, 62, .206, .76, -.08);
    s.drum(.448, 129, .57, .48, .1);
    s.wind('horn', .47, 69, .51, .84, -.08, 1, -.009);
    s.wind('horn', .535, 62, .39, .32, .34, .64);
  },
  moveReady(s) {
    s.wood(0, 318, .64, -.13, .084);
    s.drum(.063, 220, .6, .19, .1);
    s.oud(.139, 69, .91, .42, .04);
  },
  reinforce(s) {
    for (const [t, f, p] of [[0, 158, -.24], [.11, 224, .23], [.268, 152, -.06]]) {
      s.drum(t, f, .71, .32, p);
      s.metal(t + .017, 1020, .14, .18, p);
    }
    s.wind('horn', .265, 57, .37, .49, .14, .72);
  },

  // Savaş
  clash(s) {
    s.air(0, .12, 470, 1720, 1, -.17, .57, .95);
    s.metal(.046, rand(660, 730), .97, .64, -.22);
    s.wood(.048, 198, .59, -.13, .15);
    s.air(.05, .145, 2350, 700, .92, .12, .029, .74);
    const t = rand(.156, .192);
    s.metal(t, rand(899, 971), .68, .43, .29);
    s.drum(t + .005, 145, .46, .31, .09);
    s.metal(t + .071, 534, .23, .235, .2);
  },
  win(s) {
    s.frame(0, .65, -.16);
    s.wind('horn', .006, 62, .17, .65, -.17);
    s.wind('horn', .203, 66, .12, .64, -.17);
    s.wind('horn', .347, 69, .26, .74, -.17);
    s.wind('horn', .366, 62, .22, .42, .26, .76);
    s.drum(.672, 123, .82, .84);
    s.wind('horn', .683, 74, .66, .82, -.19, .97);
    s.wind('horn', .71, 69, .58, .49, .31, .89);
    s.wind('horn', .747, 50, .52, .36, .07, .62);
    s.metal(.69, 1174.7, .31, 1.14, .42);
  },
  lose(s) {
    s.drum(0, 122, .74, .71);
    s.wind('horn', .031, 57, .31, .68, .06, .62, -.027);
    s.wind('horn', .43, 53, .29, .6, .06, .56, -.017);
    s.wind('horn', .81, 50, .69, .67, .06, .43, -.054);
    s.oud(.822, 50, .57, .94, -.25);
    s.air(.94, .86, 670, 186, .35, -.14, .14, 1.7, 9);
  },
  flag(s) {
    s.wood(0, 176, .81, -.12, .183);
    s.metal(.021, 860, .15, .21, -.12);
    s.air(.02, .31, 335, 1380, 1.58, .08, .46, .91, 12);
    s.air(.198, .25, 1200, 410, 1.24, .28, .26, 1.22, 15);
    s.frame(.25, .47, -.11);
  },
  threat(s) {
    // İki kesik uyarı ve yarım perde yukarıda uzun, çözümsüz bir çağrı.
    for (const t of [0, .282]) {
      s.drum(t, 133, .76, .42);
      s.wind('horn', t + .016, 57, .147, .96, 0, 1.19);
    }
    s.drum(.613, 118, .9, .91);
    s.wind('horn', .627, 58, .69, 1.08, -.07, 1.17, -.023);
    s.wind('horn', .673, 53, .56, .48, .23, .91);
    s.metal(.622, 736, .23, .52, -.24);
  },
  siege(s) {
    s.drum(0, 116, .82, .84, -.09);
    s.hinge(.086, .49, .66, -.28);
    s.wind('horn', .208, 50, .99, .64, .23, .65, -.023);
    s.air(.46, .296, 1690, 310, 1.14, .05, .68, .84);
    s.drum(.684, 109, 1.12, 1.16);
    s.wood(.69, 175, .73, .12, .21);
    s.air(.684, .78, 740, 177, 1.48, -.1, .038, .71, 14);
    for (let i = 0; i < 13; i++) {
      const t = .73 + i * .046 + rand(0, .036);
      s.wood(t, rand(165, 522), .36 * (1 - i / 15), rand(-.52, .52), rand(.06, .16));
    }
    s.drum(1.324, 127, .51, .77, .27);
  },
  holy(s) {
    // Uzak büyük çanın alt oktavı, ardından iki yandan açılan insan sesleri.
    for (const [ratio, a, len] of [[.5, .51, 3.16], [1, .73, 2.73], [1.0027, .32, 2.53],
      [1.196, .22, 1.65], [1.5, .31, 2.14], [2, .38, 1.84], [2.54, .18, 1.22],
      [3.01, .12, .98], [4.17, .09, .69]]) {
      s.mode(0, hz(62) * ratio, a, len, .05, 0, .008);
    }
    s.air(0, .126, 1370, 420, .48, 0, .1);
    s.wind('voice', .125, 50, 2.19, .59, -.38);
    s.wind('voice', .32, 57, 2.05, .51, .43);
    s.wind('voice', .73, 62, 1.78, .4, -.19);
    s.oud(.427, 57, .63, 1.19, -.32);
    s.oud(.686, 62, .72, 1.28, .25);
    s.wind('ney', .79, 69, .34, .56, .12, .69);
    s.wind('ney', 1.16, 70, .12, .41, .12, .73);
    s.wind('ney', 1.29, 73, .21, .51, .12);
    s.wind('ney', 1.54, 74, .91, .61, .12, .78);
    s.metal(1.554, 1174.66, .21, 1.51, -.44);
    s.mode(1.57, 880, .13, 1.57, .48, 0, .09);
  },

  // Ödüller
  coins(s) {
    // Sikkeler saçılıp giderek daha kısa aralıklarla seker.
    for (const [t, f, a, pan] of [[.015, 1110, .79, -.21], [.083, 1478, .7, .16],
      [.142, 1318, .62, -.07], [.184, 1760, .51, .33], [.216, 1478, .3, .22]]) {
      coin(s, t + rand(0, .008), f * rand(.984, 1.016), a, pan);
    }
    s.wood(.098, 386, .35, .01, .107);
  },
  spend(s) {
    coin(s, 0, 1440, .68, .14);
    coin(s, .068, 984, .58, -.08);
    s.air(.051, .131, 1390, 343, .79, 0, .48, 1.4);
    s.wood(.117, 232, .67, -.04, .1);
  },
  levelup(s) {
    plucks(s, [[0, 62, .73, -.24], [.102, 63, .67, -.11], [.193, 66, .79, .1],
      [.293, 69, .84, .21], [.46, 74, .96, .05]], .89);
    s.frame(.451, .61, -.13);
    s.metal(.475, hz(86), .42, 1.12, .24);
    s.wind('ney', .493, 74, .36, .41, -.2, .65);
  },
  celebrate(s) {
    s.air(0, .34, 450, 1670, .88, -.21, .36, 1, 13);
    s.frame(.03, .84, -.2);
    s.frame(.182, .51, .21);
    s.frame(.412, .7, -.05);
    plucks(s, [[.068, 69, .87, -.15], [.186, 67, .7, .16], [.27, 66, .69, .19],
      [.408, 69, .77, -.21], [.442, 74, .81, .22]], .71);
    s.metal(.465, 1320, .29, .9, .28);
  },
  reveal1(s) { card(s, 1); },
  reveal2(s) { card(s, 2); },
  reveal3(s) { card(s, 3); },

  // Sandık. Mandal ilk 220 ms içinde oturur.
  chest(s) {
    s.air(0, .122, 1050, 2120, .92, -.09, .37, 3.3, 45);
    for (const [t, f, a] of [[.018, 1440, .32], [.069, 1140, .39], [.137, 822, .71]]) {
      s.metal(t, f, a, .113, -.07);
      s.wood(t, f * .31, .53 * a, .03, .075);
    }
    s.wood(.165, 237, .51, .11, .068);
  },
  chestLand(s) {
    s.drum(0, 118, .98, .58);
    s.wood(.006, 183, .76, -.18, .214);
    s.air(.006, .237, 870, 214, 1.03, .13, .13, .88);
    s.wood(.099, 231, .33, .19, .117);
    s.metal(.119, 819, .27, .21, .23);
    s.metal(.164, 820, .14, .12, .21);
  },
  chestRise(s) {
    // Gerilen teller ve hızlanan pimler. Kapak açılmadan önce nefes payı.
    s.air(0, .915, 218, 1840, 1.31, -.2, .88, 1.35, 8);
    s.air(.114, .795, 387, 1230, .92, .24, .86, 2.6, 13);
    for (const [f, p] of [[146.83, -.13], [220, .16], [293.66, .26], [440, -.33]]) {
      s.mode(.012, f, .27, .906, p, -.11, .78, .32);
    }
    for (let j = 0; j < 9; j++) {
      const u = j / 8;
      s.metal(.138 + .698 * (1 - (1 - u) ** 1.52), 662 + 439 * u, .078 + u * .16,
        .092, j % 2 ? -.23 : .23);
    }
  },
  chestOpen(s) {
    s.wood(0, 276, .76, -.08, .12);
    s.metal(.002, 933, .62, .23, .12);
    s.metal(.047, 1380, .3, .14, -.18);
    s.hinge(.066, .223, .51, -.21);
    s.air(.063, .365, 470, 1830, .98, .21, .55, 1.13);
    s.wood(.31, 210, .44, .04, .165);
  },
  chestBoom(s) {
    // Efsanevi sandıkta aynı anda çalan borunun ve sikkelerin altına yerleşir.
    s.drum(.021, 112, 1.05, 1.13);
    s.air(.018, .62, 890, 172, 1.47, 0, .064, .8);
    s.mode(.039, hz(50), .54, 1.28, 0, .13, .022, .062);
    s.wind('voice', .074, 57, .72, .61, -.36);
    s.wind('voice', .101, 62, .69, .52, .36);
    s.metal(.142, 587.33, .37, 1.04, .34);
    s.mode(.184, 880, .22, 1.22, -.39, 0, .027);
  },
};

// Taş avlu. İlk yansımalar iki yanda farklı, dağınık kuyruk aynı mekâna ait.
function courtyard(ctx) {
  const rate = ctx.sampleRate;
  const ir = ctx.createBuffer(2, Math.round(rate * 1.78), rate);
  let seed = 1190;
  for (let ch = 0; ch < 2; ch++) {
    const data = ir.getChannelData(ch);
    let energy = 0;
    for (let i = Math.round(.027 * rate); i < data.length; i++) {
      const t = i / rate - .027;
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const sample = (seed / 2147483648 - 1) * Math.min(1, t * 27) * Math.exp(-4.2 * t);
      data[i] = sample;
      energy += sample * sample;
    }
    const level = .76 / Math.sqrt(energy);
    for (let i = 0; i < data.length; i++) data[i] *= level;
    const times = ch ? [19, 26, 43, 55, 81] : [15, 31, 38, 63, 77];
    times.forEach((ms, i) => {
      data[Math.round(rate * ms / 1000)] += [.32, -.25, .2, .15, -.12][i];
    });
  }
  return ir;
}

function dynamics(ctx, input, output) {
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -12;
  comp.knee.value = 7;
  comp.ratio.value = 2.6;
  comp.attack.value = .004;
  comp.release.value = .19;
  const trim = ctx.createGain();
  trim.gain.value = .67;
  // Kompresörden kaçan anlık tepeleri simetrik, yumuşak bir tavanla sınırla.
  const limiter = ctx.createWaveShaper();
  const curve = new Float32Array(4097);
  for (let i = 0; i < curve.length; i++) {
    const x = i / 2048 - 1;
    const excess = Math.max(0, Math.abs(x) - .68);
    curve[i] = excess ? Math.sign(x) * (.68 + .26 * Math.tanh(excess / .26)) : x;
  }
  limiter.curve = curve;
  input.connect(comp);
  comp.connect(trim);
  trim.connect(limiter);
  limiter.connect(output);
}

function graph(ctx, offline = false) {
  const master = ctx.createGain(), sum = ctx.createGain();
  master.gain.value = offline ? 1 : muted ? 0 : volume;
  master.connect(ctx.destination);
  if (offline) sum.connect(master);
  else dynamics(ctx, sum, master);

  const room = ctx.createConvolver();
  room.normalize = false;
  room.buffer = courtyard(ctx);
  const hp = ctx.createBiquadFilter(), lp = ctx.createBiquadFilter();
  hp.type = 'highpass'; hp.frequency.value = 194; hp.Q.value = -3;
  lp.type = 'lowpass'; lp.frequency.value = 3180; lp.Q.value = -3;
  room.connect(hp);
  hp.connect(lp);
  lp.connect(sum);

  const groups = {};
  for (const name of ['ui', 'world', 'battle', 'reward', 'alert']) {
    const dry = ctx.createGain(), send = ctx.createGain();
    dry.connect(sum);
    send.connect(room);
    groups[name] = { dry, send, dips: [] };
  }
  return { ctx, master, groups, cache: new Map(), last: new Map(), offline, rise: null };
}

// Bekleme, geri dönüş (sn) ve grup başına kısma (dB). Alarm yolu hep açık.
const DUCK = {
  threat:    [1.29, .53, { ui: -4, world: -10, battle: -9, reward: -10 }],
  siege:     [1.28, .59, { ui: -2, world: -6, reward: -7 }],
  holy:      [2.24, .84, { ui: -5, world: -9, reward: -9 }],
  win:       [1.08, .48, { world: -6, reward: -4 }],
  lose:      [1.15, .51, { world: -5, reward: -5 }],
  reveal3:   [.84, .39, { world: -5, ui: -3 }],
  chestBoom: [.47, .35, { ui: -4, battle: -3 }],
};

function dipAt(d, t) {
  if (t <= d.start || t >= d.end) return 1;
  if (t < d.low) return 1 - (1 - d.value) * (t - d.start) / (d.low - d.start);
  if (t < d.back) return d.value;
  return d.value + (1 - d.value) * (t - d.back) / (d.end - d.back);
}

// Gecikmiş ve çakışan çağrıları ses saatinde birleştir. En derin kısma öncelikli.
function duck(engine, name, t) {
  const rule = DUCK[name];
  if (!rule) return;
  const [hold, release, targets] = rule;
  const now = engine.ctx.currentTime;
  for (const [id, db] of Object.entries(targets)) {
    const group = engine.groups[id];
    const dips = group.dips.filter(d => d.end > now);
    dips.push({ start: Math.max(now, t - .009), low: t + .017,
      back: t + hold, end: t + hold + release, value: gain(db) });
    group.dips = dips;
    const points = new Set([now]);
    for (const d of dips) {
      for (const time of [d.start, d.low, d.back, d.end]) if (time > now) points.add(time);
    }
    const times = [...points].sort((a, b) => a - b);
    for (const param of [group.dry.gain, group.send.gain]) {
      param.cancelScheduledValues(now);
      for (const time of times) {
        const value = dips.reduce((v, d) => Math.min(v, dipAt(d, time)), 1);
        if (time === now) param.setValueAtTime(value, now);
        else param.linearRampToValueAtTime(value, time);
      }
    }
  }
}

// Her efekt için en fazla iki yorum sakla. Hızın dört kademesi ayrı tutulur.
function soundBuffer(engine, name, arg) {
  const step = name === 'speed' ? clamp(Math.trunc(Number(arg) || 0), 0, 3) : 0;
  const key = name + '/' + step;
  const variants = engine.cache.get(key) || [];
  if (variants.length < 2) {
    const s = new Score(MIX[name][0] === 'ui' ? .72 : 3.4);
    SOUNDS[name](s, step);
    const buffer = s.buffer(engine.ctx);
    variants.push(buffer);
    engine.cache.set(key, variants);
    return buffer;
  }
  return variants[Math.random() < .5 ? 0 : 1];
}

function play(engine, name, delay, arg, lvl = null) {
  const { ctx, groups, offline } = engine;
  const [group, db, wet, , cents] = MIX[name];
  const target = ctx.currentTime + delay + (offline ? .01 : .009);
  const source = ctx.createBufferSource();
  source.buffer = soundBuffer(engine, name, arg);
  // Perdeyi küçük ölçüde değiştirirken tüm vuruşlar birlikte esner.
  source.playbackRate.value = offline ? 1 : 2 ** (rand(-cents, cents) / 1200);
  const fader = ctx.createGain();
  const level = lvl == null ? gain(db) : lvl;
  fader.gain.value = level * (offline ? 1 : gain(rand(-.32, .25)));
  source.connect(fader);
  fader.connect(groups[group].dry);
  if (wet > 0) {
    const send = ctx.createGain();
    send.gain.value = wet;
    fader.connect(send);
    send.connect(groups[group].send);
  }

  const t = Math.max(target, ctx.currentTime + .003);
  if (!offline) {
    duck(engine, name, t);
    // Erken dokunmayla açılan sandıkta gerilim sonradan yükselmesin.
    if (name === 'chestOpen' && engine.rise) {
      const { node, param } = engine.rise;
      param.setTargetAtTime(0, t, .009);
      node.stop(t + .055);
      engine.rise = null;
    }
    if (name === 'chestRise') {
      engine.rise = { node: source, param: fader.gain };
      source.onended = () => {
        if (engine.rise?.node === source) engine.rise = null;
      };
    }
  }
  source.start(t);
}

function init() {
  if (live && live.ctx.state !== 'closed') return live.ctx;
  if (typeof window === 'undefined') return null;
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return null;
  try {
    live = graph(new Audio());
    return live.ctx;
  } catch { return null; }
}

export async function audioReady() {
  const ctx = init();
  if (!ctx) return 'yok';
  if (ctx.state !== 'running') {
    try { await ctx.resume(); } catch { /* Sonraki kullanıcı hareketinde tekrar dene. */ }
  }
  if (ctx.state === 'running') warmUp();
  return ctx.state;
}

export function unlockAudio() {
  if (typeof window === 'undefined') return;
  // Safari kesintiden dönerse sonraki dokunuşta aynı bağlamı uyandır.
  window.addEventListener('pointerdown', wake, true);
  window.addEventListener('keydown', wake, true);
}

function wake() {
  if (live?.ctx.state !== 'running') void audioReady();
}
// Ses açılınca her sesin iki çeşidini boş anlarda önceden üret: ilk çalışta ana iş parçacığı takılmasın (sandık patlaması vb.)
let warmed = false;
function warmUp() {
  if (warmed || !live || live.offline) return;
  warmed = true;
  const jobs = [];
  for (const n of Object.keys(SOUNDS)) if (n !== 'speed') jobs.push(n, n);
  const idle = window.requestIdleCallback ? (f) => window.requestIdleCallback(f, { timeout: 400 }) : (f) => setTimeout(() => f({ timeRemaining: () => 8 }), 40);
  const step = (dl) => {
    let forced = dl.didTimeout ? 4 : 1; // boş an gelmese de (arka plan sekmesi) ilerlesin
    while (jobs.length && (forced-- > 0 || dl.timeRemaining() > 4)) {
      const n = jobs.shift(), v = live.cache.get(n + '/0') || [];
      if (v.length < 2) soundBuffer(live, n, 0);
    }
    if (jobs.length) idle(step);
  };
  idle(step);
}

export const isMuted = () => muted;

function updateMaster() {
  if (!live) return;
  const now = live.ctx.currentTime;
  live.master.gain.cancelScheduledValues(now);
  live.master.gain.setTargetAtTime(muted ? 0 : volume, now, .012);
}

export function setMuted(m) {
  muted = Boolean(m);
  try { localStorage.setItem(MUTE_KEY, muted ? '1' : '0'); } catch {}
  updateMaster();
}

export function setVolume(v) {
  const next = Number(v);
  if (!Number.isFinite(next)) return;
  volume = unit(next);
  try { localStorage.setItem(VOL_KEY, String(volume)); } catch {}
  updateMaster();
}

const known = name => typeof name === 'string' && Object.prototype.hasOwnProperty.call(SOUNDS, name);
export const SOUND_NAMES = () => Object.keys(SOUNDS);

export function sfx(name, delay = 0, arg) {
  if (muted || !known(name) || live?.ctx.state !== 'running') return;
  const wait = Number.isFinite(delay) ? Math.max(0, delay) : 0;
  const now = live.ctx.currentTime;
  const at = now + wait;
  const gap = MIX[name][3];
  const recent = (live.last.get(name) || []).filter(time => time + gap > now);
  if (recent.some(time => Math.abs(time - at) < gap)) return;
  recent.push(at);
  live.last.set(name, recent);
  play(live, name, wait, arg);
}

// Miks ölçümü. lvl verilirse kuru tepe için doğrusal kazançtır.
export async function renderTest(name, secs = 3.5, lvl = null) {
  if (!known(name)) throw new RangeError('Bilinmeyen ses');
  if (!Number.isFinite(secs) || secs <= 0 || (lvl != null && (!Number.isFinite(lvl) || lvl < 0))) {
    throw new RangeError('Geçersiz süre veya seviye');
  }
  const Offline = globalThis.OfflineAudioContext || globalThis.webkitOfflineAudioContext;
  const ctx = new Offline(2, Math.max(1, Math.floor(44100 * secs)), 44100);
  const engine = graph(ctx, true);
  play(engine, name, 0, 1, lvl);
  const audio = await ctx.startRendering();
  let peak = 0, sum = 0;
  for (let ch = 0; ch < 2; ch++) {
    const data = audio.getChannelData(ch);
    for (let i = 0; i < data.length; i++) {
      const v = data[i];
      peak = Math.max(peak, Math.abs(v));
      sum += v * v;
    }
  }
  const db = value => Number((20 * Math.log10(Math.max(1e-9, value))).toFixed(1));
  return { peak: db(peak), rms: db(Math.sqrt(sum / (2 * audio.length))) };
}

if (typeof window !== 'undefined') {
  window.__sfx = sfx;
  window.__sfxTest = renderTest;
}
