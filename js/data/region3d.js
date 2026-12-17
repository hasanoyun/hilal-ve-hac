// 3D görünümlü görseller tüm dünyada (karada) kullanılır; ilk aşamada yalnız Anadolu'daydı.
// Görsel yoksa eski görünüm kullanılır.
export const in3d = (t) => t.terrain !== 'su';

// Şehir seviyesine göre yapı ve genişliği (dünya pikseli; bir altıgen 34 px genişliğinde)
export function cityArt(t) {
  if (t.capitalOf || t.level >= 300) return { key: 'map3d/baskent', w: 52 };
  if (t.level >= 200) return { key: 'map3d/sehir', w: 46 };
  if (t.level >= 50) return { key: 'map3d/kale', w: 38 };
  return { key: 'map3d/kasaba', w: 34 };
}
// Kaynak yatağı yerleşimi: kaynağa göre yapı; altıgen seviyesi (15 · 25 · 50) büyüdükçe yerleşim büyür ve zenginleşir
const DEP_ART = { food: 'koy', wood: 'kereste', stone: 'tasocagi', iron: 'demir', gold: 'altin' };
const DEP_W = { 15: 24, 25: 30, 50: 37 };
export function depArt(t) {
  const lv = t.level >= 50 ? 50 : t.level >= 25 ? 25 : 15;
  return { key: `map3d/${DEP_ART[t.dep.res]}_${lv}`, alt: `map3d/${DEP_ART[t.dep.res]}`, w: DEP_W[lv] };
}
