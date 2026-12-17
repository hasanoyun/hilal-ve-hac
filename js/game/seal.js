// Nüfuz üretimi ve Hükümdarlık Mührü. Game sınıfına karışım olarak eklenir.
// Durum: s.seal = { lv, nufuz, skills: { anahtar: true } }
import { NUFUZ_PER_HOUR, SEAL_MAX, SEAL_CAP_PER_LV, sealCost, SEAL_SKILLS } from '../data/seal.js';

export function initSeal(s) {
  s.seal ||= { lv: 1, nufuz: 0, skills: {} };
  s.seal.skills ||= {};
}

export const SealMixin = {
  seal() { initSeal(this.s); return this.s.seal; },
  hasSeal(k) { return !!this.seal().skills[k]; },
  // Saatlik Nüfuz: oyuncunun tuttuğu her altıgen seviyesine göre üretir
  nufuzRate() {
    if (this._nufV === this.ownerVersion) return this._nufR;
    let r = 0;
    const owner = this.s.owner, tiles = this.w.tiles;
    for (let i = 0; i < owner.length; i++) if (owner[i] === this.pf) r += NUFUZ_PER_HOUR[tiles[i].level] || 1;
    this._nufV = this.ownerVersion; this._nufR = r;
    return r;
  },
  sealTick(dt) { this.seal().nufuz += (this.nufuzRate() * dt) / 3600; },
  sealCapBonus() { return (this.seal().lv - 1) * SEAL_CAP_PER_LV + (this.hasSeal('hukumran') ? 20 : 0); },
  sealUpCheck() {
    const S = this.seal();
    if (S.lv >= SEAL_MAX) return 'Azami seviye';
    if (S.nufuz < sealCost(S.lv)) return `Nüfuz yetersiz (${sealCost(S.lv)} gerekli)`;
    return null;
  },
  sealUp() {
    const e = this.sealUpCheck();
    if (e) return e;
    const S = this.seal();
    S.nufuz -= sealCost(S.lv);
    S.lv++;
    this.log(`🔏 Hükümdarlık Mührü Sv. ${S.lv}: toprak sınırı +${SEAL_CAP_PER_LV}.`, 'big');
    this.emit('change');
    return null;
  },
  sealSkillCheck(k) {
    const K = SEAL_SKILLS[k], S = this.seal();
    if (!K) return 'Yok';
    if (S.skills[k]) return 'Açık';
    if (S.lv < K.lv) return `Mühür Sv. ${K.lv} gerekli`;
    if (S.nufuz < K.cost) return `Nüfuz yetersiz (${K.cost} gerekli)`;
    return null;
  },
  sealSkill(k) {
    const e = this.sealSkillCheck(k);
    if (e) return e;
    const S = this.seal(), K = SEAL_SKILLS[k];
    S.nufuz -= K.cost;
    S.skills[k] = true;
    this.log(`🔏 Mühür yeteneği açıldı: ${K.name} — ${K.desc}.`, 'big');
    this.emit('change');
    return null;
  },
};
