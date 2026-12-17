// Nüfuz ve Hükümdarlık Mührü
//  • Tutulan her altıgen saatte (oyun süresi) Nüfuz üretir; Nüfuz YALNIZCA topraklardan gelir.
//    Yüksek seviyeli altıgen daha zor alınır ama çok daha fazla Nüfuz verir.
//  • Nüfuz iki işe yarar: Mührün seviyesini yükseltmek ve Mühür yeteneklerini açmak.
//  • Mühür seviyesi toprak sınırını artırır (Saray ve şehirlerle birlikte).

// Seviyeye göre saatlik Nüfuz (altıgen seviyesi → Nüfuz/saat)
export const NUFUZ_PER_HOUR = { 1: 1, 3: 2, 5: 3, 15: 6, 25: 10, 50: 18, 200: 40, 300: 60 };
export const SEAL_MAX = 20;
export const SEAL_CAP_PER_LV = 8;          // her Mühür seviyesi toprak sınırına +8
// n → n+1 için gereken Nüfuz
export const sealCost = (lv) => Math.round(80 * Math.pow(lv, 1.5));

// Mühür yetenekleri: bir kez açılır (Nüfuz harcanır), gereken Mühür seviyesi vardır
export const SEAL_SKILLS = {
  vergi:      { lv: 2,  cost: 150,  icon: '📜', name: 'Vergi Düzeni',       desc: 'Tüm kaynak üretimi +%8' },
  menzil:     { lv: 3,  cost: 250,  icon: '🐎', name: 'Menzilhaneler',      desc: 'Ordularının yürüyüş hızı +%10' },
  karakol:    { lv: 4,  cost: 400,  icon: '🗼', name: 'Sınır Karakolları',  desc: 'Kendi bölgelerinin garnizonu +%20' },
  sifa:       { lv: 5,  cost: 600,  icon: '⚕️', name: 'Darüşşifalar',       desc: 'Yaralı iyileştirme maliyeti ve süresi −%25' },
  kervan:     { lv: 6,  cost: 800,  icon: '🐫', name: 'Kervansaraylar',     desc: 'Altın üretimi +%15' },
  seferberlik:{ lv: 8,  cost: 1200, icon: '🥁', name: 'Seferberlik',        desc: 'Asker eğitim süresi −%20' },
  lagim:      { lv: 10, cost: 1800, icon: '⛏️', name: 'Lağımcı Ocağı',      desc: 'Kuşatma hasarı +%30' },
  divan:      { lv: 12, cost: 2500, icon: '🏛️', name: 'Divan-ı Harp',       desc: 'Komutan hareket hakkı %25 daha hızlı yenilenir' },
  hukumran:   { lv: 15, cost: 4000, icon: '👑', name: 'Hükümranlık',        desc: 'Toprak sınırı +20' },
  cihangir:   { lv: 20, cost: 8000, icon: '⚔️', name: 'Cihangir',           desc: 'Komutanlı ordularda tüm birlikler saldırı +%5' },
};
export const SEAL_ORDER = Object.keys(SEAL_SKILLS);
