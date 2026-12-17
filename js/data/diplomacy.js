// 1190 civarındaki tarihi ilişkiler (-100 düşman … +100 dost). Listede olmayan çiftler 0 (nötr) başlar.
// -50 ve altı oyuna savaş hâlinde başlar.
const PAIRS = [
  ['hacli', 'eyyubi', -70],   // 3. Haçlı Seferi sürüyor
  ['bizans', 'bulgar', -60],  // Asen kardeşlerin isyanı (1185)
  ['bizans', 'sicilya', -45], // Normanların Selanik'i yağmalaması (1185)
  ['bizans', 'selcuklu', -30],
  ['bizans', 'venedik', 15],
  ['bizans', 'macar', 35],    // III. Béla, İsaakios'un kayınpederi
  ['bizans', 'hacli', -10],
  ['selcuklu', 'gurcu', -20],
  ['selcuklu', 'eyyubi', -10],
  ['selcuklu', 'hacli', -25], // Barbarossa'nın Konya seferi (1190)
  ['abbasi', 'eyyubi', 25],
  ['abbasi', 'selcuklu', 10],
  ['abbasi', 'gurcu', -10],
  ['hacli', 'venedik', 30],
  ['hacli', 'sicilya', 40],
  ['macar', 'venedik', -35],  // Zara anlaşmazlığı
  ['macar', 'bulgar', -15],
  ['venedik', 'sicilya', 10],
  ['gurcu', 'bizans', 20],
  ['bulgar', 'sicilya', 10],
  // ---- Tüm Avrupa ----
  ['kastilya', 'muvahhid', -60],   // sınır savaşları (Alarcos'a giden yıllar)
  ['portekiz', 'muvahhid', -75],   // 1190: Muvahhidler Silves'i ve Tomar'ı kuşatıyor
  ['aragon', 'muvahhid', -30],
  ['muvahhid', 'benigania', -80],  // Murâbıt artığı Benî Gâniye İfrîkıye'de halifeliğe karşı
  ['benigania', 'eyyubi', 30],     // Karakuş, Takiyüddin'in memlükü
  ['muvahhid', 'eyyubi', -10],     // Selahaddin'in donanma yardımı isteği geri çevrildi
  ['muvahhid', 'sicilya', -20],
  ['kastilya', 'aragon', 20],
  ['kastilya', 'portekiz', 5],
  ['fransa', 'ingiltere', -20],    // birlikte sefere çıkan ama Normandiya'da rakip krallar
  ['fransa', 'hacli', 40],
  ['ingiltere', 'hacli', 40],
  ['ingiltere', 'sicilya', -30],   // Richard ile Tancred'in Messina'daki çekişmesi (1190)
  ['ingiltere', 'aragon', 15],
  ['fransa', 'almanya', 15],
  ['ingiltere', 'almanya', -15],
  ['almanya', 'sicilya', -60],     // VI. Heinrich Sicilya tahtında hak iddia ediyor
  ['almanya', 'hacli', 30],
  ['almanya', 'macar', 30],
  ['almanya', 'bizans', -25],
  ['almanya', 'selcuklu', -40],    // Barbarossa'nın Konya seferi
  ['almanya', 'danimarka', -20],
  ['almanya', 'polonya', 0],
  ['danimarka', 'norvec', -30],
  ['danimarka', 'isvec', -10],
  ['isvec', 'vladimir', -20],      // 1187 Sigtuna baskını sonrası gerginlik
  ['polonya', 'macar', 20],
  ['polonya', 'vladimir', -10],
  ['vladimir', 'bizans', 30],      // Ortodoks bağı
  ['idil', 'vladimir', -55],       // Vsevolod'un 1183–86 İdil seferleri
  ['idil', 'abbasi', 35],          // Halifeye bağlılık
  ['idil', 'selcuklu', 10],
];

const MAP = {};
for (const [a, b, v] of PAIRS) { MAP[a + '|' + b] = v; MAP[b + '|' + a] = v; }
export const baseRelation = (a, b) => MAP[a + '|' + b] ?? 0;
export const pairKey = (a, b) => (a < b ? a + '|' + b : b + '|' + a);

export function relationLabel(r) {
  if (r <= -50) return 'Düşman';
  if (r <= -15) return 'Soğuk';
  if (r < 15) return 'Nötr';
  if (r < 50) return 'Dostane';
  return 'Çok dostane';
}
export const STATUS_INFO = {
  war: { name: 'Savaşta', icon: '⚔️' },
  peace: { name: 'Barışta', icon: '🕊️' },
  ally: { name: 'Müttefik', icon: '🤝' },
};
