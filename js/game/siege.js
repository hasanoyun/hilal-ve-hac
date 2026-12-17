// Kuşatma aşaması: büyük şehirlerde ve başkentlerde savunucular yenilince bölge hemen düşmez.
// Ordu orada kalıp surları döver; sur canı sıfırlanınca bölge ele geçer.
//  • Süre sınırı (SIEGE_TIME) dolarsa surlar onarılır, garnizon geri gelir.
//  • Ordu ayrılırsa (geri çağrılır, başka yere gider) yıkılan sur zamanla kendini onarır.
//  • Kuşatma sırasında askerler kayıp vermez; hasar asker sayısı × kuşatma değeriyle hesaplanır.
// Durum: s.sieges = { altıgen: { hp, max, until, fid } }
import { FACTIONS } from '../data/factions.js';
import { UNIT_ORDER, emptyUnits, unitTotal } from '../data/units.js';

export const SIEGE_TIME = 600;          // oyun saniyesi (hız ×1'de 10 dakika)
export const SIEGE_REGEN = 300;         // ordu yokken sur bu sürede tamamen onarılır
export const SIEGE_WALL_IN_BATTLE = 0.6; // kuşatmalı bölgelerde savaş içi sur etkisi (fazlası surlara taşındı)
// Birim başına saniyelik sur hasarı
export const SIEGE_VAL = { piyade: 0.05, okcu: 0.02, suvari: 0.02, kusatma: 0.75, ozel: 0.06 };
const CITY_WALL = { 5: 5000, 6: 10000, 7: 20000, 8: 32000 };
const CAPITAL_WALL = 50000;

export function initSiege(s) { s.sieges ||= {}; }

export const SiegeMixin = {
  // Bu altıgenin sur canı (0 → kuşatma yok, savaşı kazanınca hemen alınır)
  siegeMax(i) {
    const t = this.w.tiles[i];
    if (t.capitalOf) return Math.round(CAPITAL_WALL * (FACTIONS[t.capitalOf].trait.wall || 1));
    if (!t.city || t.city.level < 5) return 0;
    return CITY_WALL[Math.min(8, t.city.level)];
  },
  siegeAt(i) { return this.s.sieges[i] || null; },
  // Bir ordunun saniyelik sur hasarı
  siegeDps(a) {
    const key = a.cmd + UNIT_ORDER.map((u) => a.units[u]).join();
    this._sdps ||= new Map();
    const c = this._sdps.get(a.id);
    if (c && c.key === key) return c.v;
    const eff = this.cmdEffects(a), m = this.unitMod(this.pf);
    let v = 0;
    for (const u of UNIT_ORDER) {
      let k = SIEGE_VAL[u];
      if (u === 'ozel') k += 0.5 * (m('ozel').siege || 0);
      v += (a.units[u] || 0) * k;
    }
    v *= (eff.siege || 1) * (this.hasSeal('lagim') ? 1.3 : 1);
    this._sdps.set(a.id, { key, v });
    return v;
  },
  // Kuşatmadaki oyuncu orduları
  besiegers(i) {
    return Object.values(this.s.armies).filter((a) => a.state === 'guard' && a.target === i && unitTotal(a.units) > 0);
  },
  siegeRate(i) { return this.besiegers(i).reduce((s, a) => s + this.siegeDps(a), 0); },
  // Savunucular yenildi: kuşatma başlar (ya da yarım kalmış kuşatma kaldığı yerden sürer)
  siegeStart(i, fid, leftover) {
    const max = this.siegeMax(i);
    const S = this.s.sieges[i] && this.s.sieges[i].fid === fid ? this.s.sieges[i] : { hp: max, max, fid };
    S.until = this.s.t + SIEGE_TIME;
    S.max = max;
    this.s.sieges[i] = S;
    // Kalan savunucular kuşatma bitene kadar surların ardında
    this.s.gar[i] = { u: leftover || emptyUnits(), until: S.until };
    return S;
  },
  siegeTick(dt) {
    const sieges = this.s.sieges;
    for (const k of Object.keys(sieges)) {
      const i = +k, S = sieges[k];
      if (this.s.owner[i] !== S.fid) { delete sieges[k]; continue; }
      const rate = this.siegeRate(i);
      if (this.s.t >= S.until) {
        delete sieges[k];
        delete this.s.gar[i];
        if (rate > 0) this.log(`🧱 ${this.tileLabel(i)} kuşatması süresinde bitmedi: surlar onarıldı, garnizon geri döndü.`, 'loss', { tile: i });
        this.emit('change');
        continue;
      }
      if (rate > 0) {
        S.hp -= rate * dt;
        if (S.hp <= 0) {
          delete sieges[k];
          delete this.s.gar[i];
          if (this.reachable(i, this.pf) && this.count[this.pf].tiles < this.cap()) {
            this.captureTile(i, S.fid);
            this.log(`🏰 Surlar yıkıldı! ${this.tileLabel(i)} ele geçirildi.`, 'win', { tile: i });
          } else {
            this.log(`🧱 ${this.tileLabel(i)} surları yıkıldı ama bağlantı ya da toprak sınırı yüzünden alınamadı.`, 'loss', { tile: i });
          }
          this.emit('change');
        }
      } else {
        S.hp += (S.max / SIEGE_REGEN) * dt;
        if (S.hp >= S.max) { delete sieges[k]; delete this.s.gar[i]; this.emit('change'); }
      }
    }
  },
};
