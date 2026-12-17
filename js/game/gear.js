// Komutan teçhizatı: envanter, takma/çıkarma, satış ve sandıktan düşme. Game sınıfına karışım olarak eklenir.
// Durum: s.gear = { inv: [{ u: benzersiz no, id: eşya, lv: güçlendirme 0-5 }], eq: { komutan: { yuva: u } }, next }
import { GEAR, GEAR_BY_ID, GEAR_DROP, GEAR_SELL, GEAR_SLOT_ORDER, GEAR_MAX_LV, gearUpCost, scaleGear } from '../data/gear.js';

export function initGear(s) {
  s.gear ||= { inv: [], eq: {}, next: 1 };
  s.gear.inv ||= []; s.gear.eq ||= {}; s.gear.next ||= 1;
}

export const GearMixin = {
  gearState() { initGear(this.s); return this.s.gear; },
  gearDef(id) { return GEAR_BY_ID[id]; },
  gearInv(slot = null) { return this.gearState().inv.filter((x) => GEAR_BY_ID[x.id] && (!slot || GEAR_BY_ID[x.id].slot === slot)); },
  // Bir eşya örneğini kim takıyor (yoksa null)
  gearWearer(u) {
    for (const [cmd, slots] of Object.entries(this.gearState().eq)) for (const v of Object.values(slots)) if (v === u) return cmd;
    return null;
  },
  // Komutanın taktığı eşyalar: { yuva: eşya tanımı (+u) }
  cmdGear(cmd) {
    const st = this.gearState(), slots = st.eq[cmd] || {}, out = {};
    for (const s of GEAR_SLOT_ORDER) {
      const u = slots[s];
      if (u == null) continue;
      const inst = st.inv.find((x) => x.u === u);
      if (inst && GEAR_BY_ID[inst.id]) out[s] = this.gearItem(inst);
    }
    return out;
  },
  // Envanterdeki bir örneğin (güçlendirilmiş) tanımı
  gearItem(inst) { return { ...scaleGear(GEAR_BY_ID[inst.id], inst.lv || 0), u: inst.u }; },
  gearSellValue(inst) { return Math.round(GEAR_SELL[GEAR_BY_ID[inst.id].tier] * (1 + 0.4 * (inst.lv || 0))); },
  gearUpCheck(u) {
    const inst = this.gearState().inv.find((x) => x.u === u);
    if (!inst) return 'Eşya yok';
    const lv = inst.lv || 0;
    if (lv >= GEAR_MAX_LV) return 'Azami güç (+5)';
    const c = gearUpCost(GEAR_BY_ID[inst.id].tier, lv);
    for (const [k, v] of Object.entries(c)) if (this.s.res[k] < v) return `Yetersiz ${k === 'gold' ? 'altın' : 'demir'}`;
    const who = this.gearWearer(u), a = who && this.cmdArmy(who);
    if (a && a.state === 'out') return 'Komutan yolda';
    return null;
  },
  gearUp(u) {
    const e = this.gearUpCheck(u);
    if (e) return e;
    const inst = this.gearState().inv.find((x) => x.u === u), def = GEAR_BY_ID[inst.id];
    const c = gearUpCost(def.tier, inst.lv || 0);
    for (const [k, v] of Object.entries(c)) this.s.res[k] -= v;
    inst.lv = (inst.lv || 0) + 1;
    this.log(`⚒️ ${def.name} +${inst.lv} oldu.`, 'info');
    this.emit('change');
    return null;
  },
  // Teçhizatın temel özellik puanları
  gearCore(cmd) {
    const c = { atk: 0, def: 0, lead: 0, spd: 0 };
    for (const it of Object.values(this.cmdGear(cmd))) for (const [k, v] of Object.entries(it.core || {})) c[k] += v;
    return c;
  },
  addGear(id, src = '') {
    const st = this.gearState(), def = GEAR_BY_ID[id];
    if (!def) return null;
    const inst = { u: st.next++, id };
    st.inv.push(inst);
    this.emit('change');
    return { ...inst, src };
  },
  equipCheck(cmd, u) {
    if (!this.s.cmd.owned.includes(cmd)) return 'Bu komutana sahip değilsin';
    const inst = this.gearState().inv.find((x) => x.u === u);
    if (!inst) return 'Eşya yok';
    const a = this.cmdArmy(cmd);
    if (a && a.state === 'out') return 'Komutan yolda — durunca teçhizat değiştirebilirsin';
    return null;
  },
  // Takar; eşya başka bir komutandaysa ondan alınır, aynı yuvadaki eski eşya depoya döner
  equip(cmd, u) {
    const e = this.equipCheck(cmd, u);
    if (e) return e;
    const st = this.gearState(), slot = GEAR_BY_ID[st.inv.find((x) => x.u === u).id].slot;
    const prev = this.gearWearer(u);
    if (prev) { const a = this.cmdArmy(prev); if (a && a.state === 'out') return 'Bu eşyayı taşıyan komutan yolda'; for (const k of Object.keys(st.eq[prev])) if (st.eq[prev][k] === u) delete st.eq[prev][k]; }
    (st.eq[cmd] ||= {})[slot] = u;
    this.emit('change');
    return null;
  },
  unequip(cmd, slot) {
    const st = this.gearState();
    const a = this.cmdArmy(cmd);
    if (a && a.state === 'out') return 'Komutan yolda — durunca teçhizat değiştirebilirsin';
    if (st.eq[cmd]) delete st.eq[cmd][slot];
    this.emit('change');
    return null;
  },
  sellGear(u) {
    const st = this.gearState(), inst = st.inv.find((x) => x.u === u);
    if (!inst) return 'Eşya yok';
    if (this.gearWearer(u)) return 'Önce komutandan çıkar';
    const def = GEAR_BY_ID[inst.id], val = this.gearSellValue(inst);
    st.inv = st.inv.filter((x) => x !== inst);
    this.s.res.gold += val;
    this.log(`🪙 ${def.name} eritildi: +${val} altın.`, 'info');
    this.emit('change');
    return null;
  },
  // Sandıktan teçhizat zarı: kademe ağırlığına göre rastgele eşya
  rollGear(type, jackpot = false) {
    const D = GEAR_DROP[type];
    if (!D) return { hit: false, got: [] };
    const hit = Math.random() < D.p;
    const got = [];
    if (hit) {
      const n = D.n * (jackpot ? 2 : 1);
      for (let k = 0; k < n; k++) {
        let r = Math.random() * D.w.reduce((a, b) => a + b, 0), tier = 1;
        for (let t = 0; t < 3; t++) { if (r < D.w[t]) { tier = t + 1; break; } r -= D.w[t]; }
        const pool = GEAR.filter((x) => x.tier === tier);
        const def = pool[Math.floor(Math.random() * pool.length)];
        got.push(this.addGear(def.id, 'sandık'));
      }
    }
    return { hit, got, p: D.p };
  },
};
