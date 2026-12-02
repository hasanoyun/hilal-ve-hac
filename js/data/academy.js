// Oyuncu komutanlarını güçlendiren kalıcı sistemler:
//  • Temel özellik çarpanı: oyuncu komutanlarının Saldırı/Savunma/Liderlik/Sevk etkileri ×PLAYER_CORE.
//  • Özellik puanı: her seviyede CORE_PTS_PER_LV puan, oyuncu istediği temel özelliğe dağıtır.
//  • Savunma'nın ikinci etkisi (Koruma): puan başına kayıpların GUARD'ı ölmek yerine yaralı döner.
//  • Yetenek ağacı gücü: oyuncu komutanlarında sabit (ihtimalsiz) düğümler ×TALENT_STAT, 🎲 düğümler ×TALENT_CHANCE.
//  • Harp Akademisi: tüm komutanlara etki eden hesap çapında ağaç; kaynakla yükseltilir, Hanedan'da da korunur.

export const PLAYER_CORE = 3;
export const CORE_PTS_PER_LV = 3;
export const corePoints = (lv) => (lv - 1) * CORE_PTS_PER_LV;
export const GUARD = 0.001;        // Savunma puanı başına +%0,1 yaralı dönüş
export const GUARD_MAX = 0.3;
export const TALENT_STAT = 2;
export const TALENT_CHANCE = 1.25;

export const ACAD_MAX = 5;
export const ACADEMY = {
  harp:    { icon: '🎓', name: 'Harp Okulu', desc: (r) => `Tüm komutanların temel özellikleri +%${8 * r}`, eff: (r) => ({ core: 0.08 * r }) },
  hastane: { icon: '⛺', name: 'Sahra Hastanesi', desc: (r) => `Kayıpların +%${4 * r}'i ölmek yerine yaralı döner`, eff: (r) => ({ wounded: 0.04 * r }) },
  talim:   { icon: '🏋️', name: 'Talim Meydanı', desc: (r) => `Komutanlı ordularda tüm birlikler can +%${4 * r}`, eff: (r) => ({ hp: 1 + 0.04 * r }) },
  silah:   { icon: '⚒️', name: 'Silah Ustaları', desc: (r) => `Komutanlı ordularda tüm birlikler saldırı +%${4 * r}`, eff: (r) => ({ atk: 1 + 0.04 * r }) },
  casus:   { icon: '🕵️', name: 'Casus Ağı', desc: (r) => `Saldırdığın garnizonların savunması −%${3 * r}`, eff: (r) => ({ enemyDef: 1 - 0.03 * r }) },
  kurmay:  { icon: '📜', name: 'Kurmay Heyeti', desc: (r) => `Komutanlar +%${12 * r} daha fazla tecrübe kazanır`, eff: (r) => ({ xp: 0.12 * r }) },
};
export const ACAD_ORDER = Object.keys(ACADEMY);
// r: mevcut kademe → bir sonraki kademenin bedeli ve gereken Saray seviyesi
export const acadCost = (r) => {
  const n = r + 1;
  return { gold: Math.round(250 * n * n), iron: Math.round(300 * n * n), stone: Math.round(200 * n * n) };
};
export const acadSaray = (r) => 1 + r * 2; // Kd.1: Saray 1 · Kd.2: 3 · Kd.3: 5 · Kd.4: 7 · Kd.5: 9
