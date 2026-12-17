// Komutan sistemi: sahiplik, ordulara atama, kiralama, görevler ve savaş etkileri.
// Game sınıfına karışım (mixin) olarak eklenir.
import { AP_MAX, AP_REGEN } from '../data/commanders.js';
import { unitTotal } from '../data/units.js';
import { gearLines } from '../data/gear.js';
import { mkArmy, ROMAN } from './game.js';
import { COMMANDERS, TIERS, FACTION_SIDE, CMD_MAX_LEVEL, starterCommander, coreMult, coreStats, CORE2, xpToNext, ITEMS_PER_RESPECT, MAX_RESPECT, respectOf, RESPECT_NAMES } from '../data/commanders.js';
import { MAX_RANK, BRANCHES, subReq, talentPoints, talentNodes, autoTalents, respecCost, tierK } from '../data/talents.js';
import { CORE, CORE_ORDER, ROLES } from '../data/commanders.js';
import { PLAYER_CORE, corePoints, GUARD, GUARD_MAX, TALENT_STAT, TALENT_CHANCE, ACADEMY, ACAD_ORDER, ACAD_MAX, acadCost, acadSaray } from '../data/academy.js';

export function initCommanders(s) {
  s.cmd = { owned: ['starter'], done: [], claimed: [], lv: {}, items: { starter: ITEMS_PER_RESPECT } };
  s.stats ||= { wins: 0, cityCaptures: 0, capitals: 0, alliances: 0 };
  s.armies.forEach((a) => { a.cmd = null; });
  s.armies[0].cmd = 'starter';
}

const emptyEff = () => ({ atk: {}, def: {}, hp: {}, march: 1, siege: 1, first: 1, enemyAtk: 1, enemyDef: 1, wallMult: 1, wounded: 0, loot: 0, xp: 0, banditLoot: 0, procs: [] });
const ADD_KEYS = new Set(['wounded', 'loot', 'xp', 'banditLoot']);

// Bir etki nesnesini (yetenek ya da düğüm) e'ye işler; 'proc'lar ad ile birlikte listeye eklenir.
function mergeEff(e, eff, name) {
  for (const [k, v] of Object.entries(eff)) {
    if (k === 'atk' || k === 'def' || k === 'hp') for (const [u, m] of Object.entries(v)) e[k][u] = (e[k][u] || 1) * m;
    else if (k === 'proc') e.procs.push({ ...v, name });
    else if (ADD_KEYS.has(k)) e[k] += v;
    else e[k] *= v;
  }
}

// Yeni orduya komutanla birlikte gelen maiyet (kademeye göre)
const RETINUE = {
  1: { piyade: 80, okcu: 50 },
  2: { piyade: 110, okcu: 70, suvari: 40 },
  3: { piyade: 140, okcu: 90, suvari: 70 },
};

export const CommanderMixin = {
  cmdDef(id) { return id === 'starter' ? starterCommander(this.pf) : COMMANDERS[id]; },
  side() { return FACTION_SIDE[this.pf]; },
  // Oyuncunun cephesindeki komutanlar (Hilal ya da Haç)
  sideCommanders() { return Object.keys(COMMANDERS).filter((id) => COMMANDERS[id].side === this.side()); },
  // Eski kayıtlarda karşı cepheye ait komutan varsa aynı yuvadaki kendi cephe komutanıyla değiştir.
  migrateCommanders() {
    const c = this.s.cmd, side = this.side();
    c.lv ||= {};
    // Saygınlık sisteminden önceki kayıtlar: sahip olunan her komutan Saygı I (3 eşya) ile başlar
    c.items ||= {};
    for (const id of c.owned) if ((c.items[id] || 0) < ITEMS_PER_RESPECT) c.items[id] = ITEMS_PER_RESPECT;
    const fix = (id) => (id && id !== 'starter' && COMMANDERS[id] && COMMANDERS[id].side !== side ? COMMANDERS[id].pair : id);
    c.owned = [...new Set(c.owned.map(fix))];
    this.s.armies.forEach((a) => { a.cmd = fix(a.cmd); });
  },
  cmdArmy(id) { return this.s.armies.find((a) => a.cmd === id) || null; },
  // Arayüzde gösterilen ordular: komutanı olanlar, ya da komutansız olsa da askeri/yaralısı/sırası olan ya da sahadaki ordular.
  // Boş ve komutansız ordular gizlidir; yeni komutan açıldıkça sıradaki ordunun başına geçer ve ordu görünür olur.
  armyInUse(a) {
    return !!a.cmd || a.state !== 'home' || unitTotal(a.units) + unitTotal(a.wounded) + unitTotal(a.pending) > 0
      || this.s.tq.some((q) => q.aid === a.id) || (this.s.healq || []).some((q) => q.aid === a.id);
  },
  shownArmies() { return this.s.armies.filter((a) => this.armyInUse(a)); },
  // Komutanların orduları (Ordular ekranı ve saldırı listeleri)
  cmdArmies() { return this.s.armies.filter((a) => a.cmd); },
  activeCommanders() { return this.s.armies.filter((a) => a.cmd).length; },

  // ---------- Seviye ----------
  cmdLevel(id) { return this.s.cmd.lv[id]?.lv || 1; },
  cmdXp(id) { return this.s.cmd.lv[id]?.xp || 0; },
  // Düşman ne kadar güçlüyse (hem mutlak hem kendi ordusuna oranla) o kadar çok tecrübe.
  battleXp(enemyStrength, ownStrength, win) {
    const ratio = Math.max(0.25, Math.min(2.5, enemyStrength / Math.max(1, ownStrength)));
    return Math.max(5, Math.round(enemyStrength * 0.6 * ratio * (win ? 1 : 0.5)));
  },
  gainXp(id, xp) {
    if (!id || xp <= 0) return { xp: 0, levels: 0 };
    const rec = (this.s.cmd.lv[id] ||= { lv: 1, xp: 0 });
    // İlham yeteneği tecrübeyi artırır
    xp = Math.round(xp * (1 + this.cmdEffects({ cmd: id }).xp));
    if (rec.lv >= CMD_MAX_LEVEL) return { xp: 0, levels: 0 };
    rec.xp += xp;
    let levels = 0;
    while (rec.lv < CMD_MAX_LEVEL && rec.xp >= xpToNext(rec.lv)) { rec.xp -= xpToNext(rec.lv); rec.lv++; levels++; }
    if (rec.lv >= CMD_MAX_LEVEL) rec.xp = 0;
    if (levels) {
      this.passAdd(10 * levels);
      const before = talentPoints(rec.lv - levels), now = talentPoints(rec.lv);
      this.log(`🎖️ ${this.cmdDef(id).name} ${rec.lv}. seviyeye yükseldi!${now > before ? ` +${now - before} yetenek puanı` : ''}`, 'lvl', { cmd: id });
    }
    return { xp, levels, lv: rec.lv };
  },

  cmdEffects(a) {
    const e = emptyEff();
    if (!a || !a.cmd) return e;
    // Temel özellikler (seviyeyle büyür)
    const d = this.cmdDef(a.cmd);
    const lv = a.lv ?? this.cmdLevel(a.cmd);
    const player = !a.fid;
    const m = player ? this.cmdCoreMult(a.cmd) : coreMult(d, lv);
    e.atk.all = m.atk; e.def.all = m.def; e.hp.all = m.lead; e.march = m.spd;
    if (player) {
      // Koruma (Savunma'nın ikinci etkisi) ve Harp Akademisi
      e.wounded += this.cmdGuard(a.cmd);
      const A = this.acadEff();
      e.wounded += A.wounded; e.xp += A.xp;
      e.atk.all *= A.atk * (this.hasSeal?.('cihangir') ? 1.05 : 1); e.hp.all *= A.hp; e.enemyDef *= A.enemyDef;
    }
    // Uzmanlık (rol): sabit bonus
    const R = ROLES[d.role || 'denge'];
    if (R?.bonus) mergeEff(e, R.bonus, R.name);
    for (const sk of d.skills) mergeEff(e, sk.eff, sk.name);
    // Teçhizat (oyuncu komutanları): silah, zırh, başlık, değerli emanet
    if (player && this.cmdGear) for (const it of Object.values(this.cmdGear(a.cmd))) mergeEff(e, it.eff || {}, it.name);
    // Yetenek ağacı: oyuncunun seçtikleri ya da yapay zekânın otomatik dağıttıkları
    const tal = a.fid ? autoTalents(a.cmd, lv) : this.cmdTalents(a.cmd);
    // Yetenek etkileri komutanın kademesiyle ölçeklenir (I ×0,8 · II ×1 · III ×1,3)
    const k = tierK(d);
    // Saygı seviyesi kadar dal kullanılabilir (yapay zekâ komutanları tam ağaçla savaşır)
    const open = a.fid ? MAX_RESPECT : this.cmdRespect(a.cmd);
    for (const t of talentNodes(a.cmd)) {
      if (t.bi >= open) continue;
      const r = tal[t.key] || 0;
      if (r > 0) mergeEff(e, t.node.eff(r, player ? this.nodeK(t.node, d) : k), t.node.name);
    }
    return e;
  },

  // Savaş raporu için: komutanın savaşa etki eden her şeyi (temel özellik, doğuştan yetenek, öğrenilen yetenek)
  describeCommander(a) {
    if (!a || !a.cmd) return null;
    const d = this.cmdDef(a.cmd), lv = a.lv ?? this.cmdLevel(a.cmd), k = tierK(d), player = !a.fid;
    const m = player ? this.cmdCoreMult(a.cmd) : coreMult(d, lv);
    const pc = (x) => `${x >= 1 ? '+' : '−'}%${String(Math.round(Math.abs(x - 1) * 1000) / 10).replace('.', ',')}`;
    const items = [{ kind: 'core', name: 'Temel özellikler', text: `Saldırı ${pc(m.atk)}, Savunma ${pc(m.def)}, Can ${pc(m.lead)}${player ? `, kayıpların ${pc(1 + this.cmdGuard(a.cmd))}'i yaralı döner` : ''}` }];
    if (player) {
      const parts = ACAD_ORDER.filter((x) => this.acadRank(x)).map((x) => `${ACADEMY[x].name} Kd. ${this.acadRank(x)}`);
      if (parts.length) items.push({ kind: 'skill', name: '🏛️ Harp Akademisi', text: parts.join(' · ') });
    }
    const R = ROLES[d.role || 'denge'];
    if (R?.desc) items.push({ kind: 'skill', name: `Uzmanlık: ${R.name}`, text: R.desc });
    for (const sk of d.skills) items.push({ kind: 'skill', name: sk.name, text: sk.desc });
    if (player && this.cmdGear) for (const it of Object.values(this.cmdGear(a.cmd))) items.push({ kind: 'gear', name: `${it.icon} ${it.name}${it.lv ? ` +${it.lv}` : ''}`, text: gearLines(it).join(' · '), chance: !!it.eff?.proc });
    const tal = a.fid ? autoTalents(a.cmd, lv) : this.cmdTalents(a.cmd);
    const open = a.fid ? MAX_RESPECT : this.cmdRespect(a.cmd);
    for (const t of talentNodes(a.cmd)) {
      const r = tal[t.key] || 0;
      if (r && t.bi < open) items.push({ kind: 'talent', name: `${t.node.name} (Kd. ${r})`, text: t.node.desc(r, player ? this.nodeK(t.node, d) : k), chance: !!t.node.chance });
    }
    return { name: d.name, lv, tier: d.tier, items };
  },

  // ---------- Hareket hakkı ----------
  // Kayıt: { v: son hesaplanan hak, last: bir sonraki yenilemenin saydığı başlangıç anı }
  apRec(id) {
    const c = this.s.cmd;
    c.ap ||= {};
    const r = (c.ap[id] ||= { v: AP_MAX, last: this.s.t });
    if (r.v >= AP_MAX) { r.v = AP_MAX; r.last = this.s.t; return r; }
    const regen = this.apRegen(id);
    const gained = Math.floor((this.s.t - r.last) / regen);
    if (gained > 0) {
      r.v = Math.min(AP_MAX, r.v + gained);
      r.last = r.v >= AP_MAX ? this.s.t : r.last + gained * regen;
    }
    return r;
  },
  // Sevk: hareket hakkı daha hızlı yenilenir
  apRegen(id) { const d = this.cmdDef(id); return d ? AP_REGEN / (1 + this.cmdCore(id).spd * CORE2.ap) / (this.hasSeal?.('divan') ? 1.25 : 1) : AP_REGEN; },
  // Liderlik: komutanın orduya kattığı ek kapasite
  cmdCapBonus(id) { const d = id && this.cmdDef(id); return d ? this.cmdCore(id).lead * CORE2.cap : 0; },
  apOf(id) { return id ? this.apRec(id).v : 0; },
  // Bir sonraki hakka kalan süre (oyun sn); hak doluysa 0
  apNext(id) { const r = this.apRec(id); return r.v >= AP_MAX ? 0 : Math.max(0, r.last + this.apRegen(id) - this.s.t); },
  apCheck(a) {
    if (!a.cmd) return null;
    if (this.apOf(a.cmd) >= 1) return null;
    const left = Math.ceil(this.apNext(a.cmd));
    return `Komutanın hareket hakkı kalmadı (sonraki ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')})`;
  },
  apSpend(a) {
    if (!a.cmd) return;
    const r = this.apRec(a.cmd);
    if (r.v >= AP_MAX) r.last = this.s.t; // dolu iken harcanınca yenileme şimdi başlar
    r.v = Math.max(0, r.v - 1);
  },

  // ---------- Saygınlık ----------
  cmdItems(id) { return this.s.cmd.items?.[id] || 0; },
  cmdRespect(id) { return respectOf(this.cmdItems(id)); },
  itemOf(id) { return this.cmdDef(id).item; },
  // Saygı eşyası ekler: 3'te komutan açılır, 6'da Saygı II, 9'da Saygı III; fazlası tecrübeye dönüşür
  addItems(id, n, src = '') {
    const c = this.s.cmd, d = this.cmdDef(id);
    if (!d || (id !== 'starter' && COMMANDERS[id]?.side !== this.side())) return null;
    c.items ||= {};
    const before = c.items[id] || 0, cap = ITEMS_PER_RESPECT * MAX_RESPECT;
    const add = Math.max(0, Math.min(n, cap - before)), extra = n - add;
    c.items[id] = before + add;
    const r0 = respectOf(before), r1 = respectOf(c.items[id]);
    const out = { id, n, before, after: c.items[id], unlocked: false, respectUp: r1 > r0 ? r1 : 0, xp: 0 };
    if (r0 === 0 && r1 >= 1 && !c.owned.includes(id)) { this.gainCommander(id); out.unlocked = true; }
    else if (r1 > r0) this.log(`🎖️ ${d.name} ${RESPECT_NAMES[r1]} oldu! Yetenek ağacının ${r1}. dalı açıldı.`, 'lvl', { cmd: id });
    // 9'dan sonraki eşyalar Şan Madalyası'na (ve komutan açıksa tecrübeye) dönüşür
    if (extra > 0) out.medals = this.addMedals(this.medalsFor(id, extra));
    if (extra > 0 && c.owned.includes(id)) out.xp = this.gainXp(id, extra * 300 * d.tier).xp;
    this.emit('change');
    return out;
  },

  // ---------- Temel özellik puanları (oyuncu) ----------
  // Seviyeyle gelen temel değer + oyuncunun dağıttığı puanlar, Harp Okulu ile büyür
  cmdCore(id) {
    const d = this.cmdDef(id), base = coreStats(d, this.cmdLevel(id));
    const cp = this.s.cmd.lv[id]?.cp || {}, h = 1 + this.acadEff().core, gc = this.gearCore ? this.gearCore(id) : {}, out = {};
    for (const k of CORE_ORDER) out[k] = Math.round((base[k] + (cp[k] || 0) + (gc[k] || 0)) * h);
    return out;
  },
  cmdCoreMult(id) {
    const c = this.cmdCore(id), m = {};
    for (const k of CORE_ORDER) m[k] = 1 + c[k] * CORE[k].per * PLAYER_CORE;
    return m;
  },
  cmdGuard(id) { return Math.min(GUARD_MAX, this.cmdCore(id).def * GUARD); },
  coreSpent(id) { const cp = this.s.cmd.lv[id]?.cp || {}; return CORE_ORDER.reduce((n, k) => n + (cp[k] || 0), 0); },
  coreFree(id) { return corePoints(this.cmdLevel(id)) - this.coreSpent(id); },
  addCorePoint(id, k, n = 1) {
    if (!this.s.cmd.owned.includes(id)) return 'Bu komutana sahip değilsin';
    if (!CORE_ORDER.includes(k)) return 'Özellik yok';
    n = Math.min(n, this.coreFree(id));
    if (n <= 0) return 'Özellik puanı yok — komutan seviye atladıkça kazanılır';
    const rec = (this.s.cmd.lv[id] ||= { lv: 1, xp: 0 });
    rec.cp ||= {};
    rec.cp[k] = (rec.cp[k] || 0) + n;
    this.emit('change');
    return null;
  },
  // Oyuncu komutanlarında yetenek gücü: kademe çarpanı × (sabit ×2 · 🎲 ×1,25)
  nodeK(node, d) { return tierK(d) * (node.chance ? TALENT_CHANCE : TALENT_STAT); },

  // ---------- Harp Akademisi (hesap çapında) ----------
  acadRank(k) { return this.s.cmd.acad?.[k] || 0; },
  acadEff() {
    const e = { core: 0, wounded: 0, xp: 0, atk: 1, hp: 1, enemyDef: 1 };
    for (const k of ACAD_ORDER) {
      const r = this.acadRank(k);
      if (!r) continue;
      for (const [x, v] of Object.entries(ACADEMY[k].eff(r))) e[x] = ['atk', 'hp', 'enemyDef'].includes(x) ? e[x] * v : e[x] + v;
    }
    return e;
  },
  acadCheck(k) {
    if (!ACADEMY[k]) return 'Yok';
    const r = this.acadRank(k);
    if (r >= ACAD_MAX) return 'Azami kademe';
    if ((this.s.bld.saray || 1) < acadSaray(r)) return `Saray Sv. ${acadSaray(r)} gerekli`;
    if (!this.canAfford(acadCost(r))) return 'Kaynak yetersiz';
    return null;
  },
  acadUp(k) {
    const e = this.acadCheck(k);
    if (e) return e;
    this.pay(acadCost(this.acadRank(k)));
    this.s.cmd.acad ||= {};
    this.s.cmd.acad[k] = this.acadRank(k) + 1;
    this.log(`🏛️ Harp Akademisi: ${ACADEMY[k].name} Kd. ${this.s.cmd.acad[k]} — ${ACADEMY[k].desc(this.s.cmd.acad[k])}`, 'cmd');
    this.emit('change');
    return null;
  },
  unspentCore() { return this.s.cmd.owned.reduce((n, id) => n + Math.max(0, this.coreFree(id)), 0); },

  // ---------- Yetenek ağacı ----------
  cmdTalents(id) { return this.s.cmd.lv[id]?.tal || {}; },
  // Yalnızca ağaçta var olan düğümler sayılır (kaldırılan düğümlerin puanları kendiliğinden iade edilir)
  talentSpent(id) { const tal = this.cmdTalents(id); return talentNodes(id).reduce((a, t) => a + (tal[t.key] || 0), 0); },
  talentFree(id) { return talentPoints(this.cmdLevel(id)) - this.talentSpent(id); },
  unspentTalents() { return this.s.cmd.owned.reduce((n, id) => n + this.pointsFree(id), 0); },
  pointsFree(id) { return Math.max(0, this.talentFree(id)) + Math.max(0, this.coreFree(id)); },
  talentCheck(id, key) {
    if (!this.s.cmd.owned.includes(id)) return 'Bu komutana sahip değilsin';
    const t = talentNodes(id).find((x) => x.key === key);
    if (!t) return 'Yetenek yok';
    const tal = this.cmdTalents(id);
    if ((tal[key] || 0) >= MAX_RANK) return 'Azami kademe';
    if (t.bi >= this.cmdRespect(id)) return `${RESPECT_NAMES[t.bi + 1]} gerekli — komutanın eşyasından topla`;
    if (this.talentFree(id) <= 0) return 'Yetenek puanı yok — komutan seviye atladıkça kazanılır';
    if (t.slot !== 'main') {
      const need = subReq(BRANCHES[t.branch], t.slot);
      if ((tal[`${t.branch}.main`] || 0) < need) return `Önce ana özellik Kd. ${need}`;
    }
    return null;
  },
  learnTalent(id, key) {
    const e = this.talentCheck(id, key);
    if (e) return e;
    const rec = (this.s.cmd.lv[id] ||= { lv: 1, xp: 0 });
    rec.tal ||= {};
    rec.tal[key] = (rec.tal[key] || 0) + 1;
    this.emit('change');
    return null;
  },
  respecCheck(id) {
    if (this.talentSpent(id) === 0 && this.coreSpent(id) === 0) return 'Dağıtılmış puan yok';
    const a = this.cmdArmy(id);
    if (a && a.state !== 'home') return 'Komutan seferde — başkente dönünce sıfırlanabilir';
    if (!this.canAfford(respecCost(this.cmdLevel(id)))) return 'Altın yetersiz';
    return null;
  },
  respecTalents(id) {
    const e = this.respecCheck(id);
    if (e) return e;
    this.pay(respecCost(this.cmdLevel(id)));
    this.s.cmd.lv[id].tal = {};
    this.s.cmd.lv[id].cp = {};
    this.log(`${this.cmdDef(id).name}'nin yetenekleri sıfırlandı.`, 'cmd');
    this.emit('change');
    return null;
  },

  // Savaş başında ihtimal bazlı yetenekleri zar atarak çözer.
  // expect=true (tahmin ekranı): zar atılmaz, tur başı ihtimaller beklenen değerle hesaplanır.
  rollProcs(e, expect = false) {
    // tried: savaş başında zar atılan yetenekler (tuttu / tutmadı), round: her turda zar atılanlar
    const out = { critA: null, dodgeA: null, pierceA: null, confuseA: null, healA: null, shakeA: null, stun: new Set(), panic: 0, breach: false, weaken: 1, rally: 0, plunder: 1, fired: [], round: [], tried: [] };
    let cp = 0, cm = 1, dp = 0, dm = 1;
    // Tur tur zar atılan yeni yetenekler: ihtimaller toplanır, etki en güçlüsü
    const R = { pierce: [0, 0], confuse: [0, 0], heal: [0, 0], shake: [0, 0] };
    for (const p of e.procs) {
      if (!p.p) continue;
      if (p.type === 'crit') { cp += p.p; cm = Math.max(cm, p.m); out.round.push({ name: p.name, type: p.type, p: p.p, m: p.m }); continue; }
      if (p.type === 'dodge') { dp += p.p; dm = Math.min(dm, p.m); out.round.push({ name: p.name, type: p.type, p: p.p, m: p.m }); continue; }
      if (R[p.type]) { R[p.type][0] += p.p; R[p.type][1] = Math.max(R[p.type][1], p.m); out.round.push({ name: p.name, type: p.type, p: p.p, m: p.m }); continue; }
      if (expect) {
        if (p.type === 'weaken') out.weaken *= 1 - p.p * (1 - p.m);
        continue;
      }
      const hit = Math.random() < Math.min(0.9, p.p);
      out.tried.push({ name: p.name, type: p.type, p: Math.min(0.9, p.p), hit });
      if (!hit) continue;
      out.fired.push(p.name);
      if (p.type === 'stun') out.stun.add(p.unit);
      else if (p.type === 'panic') out.panic = Math.max(out.panic, p.at);
      else if (p.type === 'breach') out.breach = true;
      else if (p.type === 'weaken') out.weaken *= p.m;
      else if (p.type === 'rally') out.rally += p.m;
      else if (p.type === 'plunder') out.plunder = Math.max(out.plunder, p.m);
    }
    if (cp > 0) out.critA = { p: Math.min(0.6, cp), m: cm };
    if (dp > 0) out.dodgeA = { p: Math.min(0.6, dp), m: dm };
    for (const [k, [p, m]] of Object.entries(R)) if (p > 0) out[k + 'A'] = { p: Math.min(0.5, p), m };
    return out;
  },
  // fight() için iki tarafın tur yeteneklerini birleştirir (PA: saldıran, PD: savunan; PD yoksa yalnızca saldıran)
  procOpts(PA, PD = null) {
    const o = {};
    for (const k of ['crit', 'dodge', 'pierce', 'confuse', 'heal', 'shake']) {
      if (PA?.[k + 'A']) o[k + 'A'] = PA[k + 'A'];
      if (PD?.[k + 'A']) o[k + 'D'] = PD[k + 'A'];
    }
    return o;
  },
  statMult(e, stat, unit) { return (e[stat].all || 1) * (e[stat][unit] || 1); },

  assignCheck(aid, id) {
    const a = this.s.armies[aid];
    if (a.state !== 'home') return 'Ordu seferde — dönmesini bekle';
    if (!id) return a.cmd ? null : 'Komutan yok';
    if (!this.s.cmd.owned.includes(id)) return 'Bu komutana sahip değilsin';
    if (id !== 'starter' && COMMANDERS[id]?.side !== this.side()) return 'Bu komutan karşı cephenin';
    const cur = this.cmdArmy(id);
    if (cur && cur.id !== aid && cur.state !== 'home') return 'Komutan başka bir orduyla seferde';
    return null;
  },
  assign(aid, id) {
    const e = this.assignCheck(aid, id);
    if (e) return e;
    const cur = id && this.cmdArmy(id);
    if (cur) cur.cmd = null;
    const a = this.s.armies[aid];
    a.cmd = id || null;
    this.log(id ? `${this.cmdDef(id).name}, ${a.name}'nun başına geçti.` : `${a.name} komutansız kaldı.`, 'cmd');
    this.emit('change');
    return null;
  },
  // Her komutanın kendi ordusu: önce boş ve komutansız bir ordu kullanılır, yoksa yeni ordu kurulur (sınır yok)
  autoAssign(id) {
    const cur = this.cmdArmy(id);
    if (cur) return cur;
    let a = this.s.armies.find((x) => !x.cmd && x.state === 'home' && unitTotal(x.units) < 1);
    if (!a) {
      const k = this.s.armies.length;
      a = mkArmy(k, `${ROMAN[k] || k + 1}. Ordu`, {});
      this.s.armies.push(a);
    }
    a.cmd = id;
    return a;
  },
  ensureArmies() { for (const id of this.s.cmd.owned) this.autoAssign(id); },

  gainCommander(id) {
    if (!id || this.s.cmd.owned.includes(id) || COMMANDERS[id]?.side !== this.side()) return;
    this.s.cmd.owned.push(id);
    const d = COMMANDERS[id];
    const a = this.autoAssign(id);
    // Yeni kurulan (boş) orduya komutan maiyetiyle gelir: ordu hemen sefere çıkabilir
    let retinue = 0;
    if (a && unitTotal(a.units) < 1) {
      const R = RETINUE[d.tier] || RETINUE[1];
      for (const [u, n] of Object.entries(R)) a.units[u] = (a.units[u] || 0) + n;
      retinue = unitTotal(R);
    }
    this.log(`Yeni komutan: ${d.name} (${TIERS[d.tier].name})${a ? ` — ${a.name}'nun başına geçti${retinue ? `, ${retinue} kişilik maiyetiyle` : ''}` : ''}.`, 'big');
    this.emit('change');
  },
};
