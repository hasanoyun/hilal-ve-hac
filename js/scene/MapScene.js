// Phaser sahnesi: harita çizimi, kamera (sürükle / tekerlek / iki parmak yakınlaştırma), seçim ve ordu simgeleri.
/* global Phaser */
import { HEX_SIZE, hexCorners, pixelToTile } from '../game/hex.js';
import { FACTIONS } from '../data/factions.js';
import { unitTotal } from '../data/units.js';
import { COMMANDERS, TIERS } from '../data/commanders.js';
import { isRaid } from '../game/raids.js';

const hexA = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
const mmss = (s) => { s = Math.max(0, Math.ceil(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
import { renderTerrainCanvas, drawOwnership } from './render.js';
import { ROMAN } from '../game/game.js';
import { mapImg } from '../ui/art.js';
import { HOLY } from '../data/holy.js';
import { in3d, cityArt, depArt } from '../data/region3d.js';

// Yürüyen ordu şeridi: 8 kare (0-3 atlı komutan, 4-7 asker), her biri MARCH_CELL piksel
const MARCH_CELL = 128;
// Komutan önde, üç asker arkada (sağa bakarken). y büyük olan önde çizilir.
const FORMATION = [{ x: -17, y: -3, s: 0.19 }, { x: -9, y: 3, s: 0.19 }, { x: -22, y: 5, s: 0.19 }, { x: 4, y: 1, s: 0.27, cmd: true }];
// 3D görünümlü şerit: figürler daha detaylı, okunsun diye biraz daha büyük ve aralıklı
const FORMATION3D = [{ x: -20, y: -4, s: 0.25 }, { x: -11, y: 3, s: 0.25 }, { x: -27, y: 5, s: 0.25 }, { x: 5, y: 2, s: 0.36, cmd: true }];

const MAX_ZOOM = 3;

export class MapScene extends Phaser.Scene {
  constructor() { super('map'); }

  init(data) {
    this.g = data.game;
    this.world = data.world;
    this.onSelect = data.onSelect || (() => {});
    this.onReady = data.onReady;
  }

  create() {
    const w = this.world;
    // Büyük harita: zemin parçalar halinde çizilir. 3D karolu karalı parçalar ×1,6 (yakında net görünsün),
    // eski görünümde ×1,2, yalnızca açık deniz olan parçalar ×0,35 çözünürlükte (düz su bulanık görünmez).
    // Bellek: parça düz görsel olarak eklenir (CanvasTexture tuvalin bir kopyasını daha tutar); WebGL'de
    // görüntü ekran kartına yüklendikten sonra tuval boşaltılır.
    const ts = 1.2, CH = 1024;
    const land = w.tiles.filter((t) => t.terrain !== 'su');
    const r3 = mapImg('terrain3d/ova_1') ? land.filter(in3d) : [];
    const gl = this.game.renderer.type === Phaser.WEBGL;
    let n = 0;
    for (let cy = 0; cy < w.height; cy += CH) {
      for (let cx = 0; cx < w.width; cx += CH) {
        const rect = { x: cx, y: cy, w: Math.min(CH, w.width - cx), h: Math.min(CH, w.height - cy) };
        const M = 60;
        const hasLand = land.some((t) => t.x > rect.x - M && t.x < rect.x + rect.w + M && t.y > rect.y - M && t.y < rect.y + rect.h + M);
        const k = hasLand ? (r3.length ? 1.6 : ts) : 0.35;
        const key = `terrain${n++}`;
        const cnv = renderTerrainCanvas(w, k, rect);
        this.textures.addImage(key, cnv);
        this.add.image(cx, cy, key).setOrigin(0).setScale(1 / k);
        if (gl) cnv.width = cnv.height = 1;
      }
    }

    // Sahiplik katmanı yarım çözünürlükte (yalnızca sınır çizgileri)
    this.ownK = 0.5;
    this.ownTex = this.textures.createCanvas('own', Math.ceil(w.width * this.ownK), Math.ceil(w.height * this.ownK));
    this.add.image(0, 0, 'own').setOrigin(0).setScale(1 / this.ownK);
    this.redrawOwn();
    this.initBuildings3d();
    this.initBadges3d(r3);

    this.flash = this.add.graphics();
    this.sel = this.add.graphics();
    this.selIdx = -1;
    this.tweens.add({ targets: this.sel, alpha: { from: 1, to: 0.45 }, duration: 700, yoyo: true, repeat: -1 });

    // Şehir adları
    this.labels = w.tiles.filter((t) => t.city).map((t) => {
      const holy = HOLY.find((h) => h.name === t.city.name);
      const txt = this.add.text(t.x, t.y + HEX_SIZE * (in3d(t) && this.b3d ? 0.6 : 0.5), holy ? `${holy.icon} ${t.city.name}` : t.city.name, {
        fontFamily: 'Inter, sans-serif', fontSize: t.capitalOf ? '13px' : '11px', fontStyle: t.capitalOf ? 'bold' : '600',
        color: holy ? '#ffe08a' : '#fffaf0', stroke: '#2b1d10', strokeThickness: 3,
      }).setOrigin(0.5, 0).setResolution(2);
      return { txt, t };
    });

    this.initMarchArt();
    this.initCapitalFlags();

    // Ordular
    this.pathG = this.add.graphics();
    const color = Phaser.Display.Color.HexStringToColor(FACTIONS[this.g.pf].color).color;
    // Ordu sayısı sınırsız: sonradan kurulan ordular için nesne gerektikçe üretilir (makeArmyObj)
    this.armyColor = color;
    this.makeArmyObj = (k) => {
      const a = this.g.s.armies[k];
      const c = this.add.container(0, 0);
      const troop = this.makeTroop(this.g.pf, color, 0xfff6dc);
      const roman = ROMAN[k] || String(k + 1);
      let parts;
      if (troop) {
        // Ordu numarası küçük bir rozet olarak sayının yanında
        const cnt = this.add.text(0, troop.top, '', { fontFamily: 'Inter, sans-serif', fontSize: '10px', fontStyle: 'bold', color: '#fff', backgroundColor: 'rgba(30,20,10,0.8)', padding: { x: 3, y: 1 } }).setOrigin(0.5).setResolution(2);
        c.add([troop.c, cnt]);
        c.setVisible(false);
        return { c, cnt, troop, roman };
      }
      const disc = this.add.circle(0, 0, 10, color).setStrokeStyle(2.5, 0xfff6dc);
      const num = this.add.text(0, 0, roman, { fontFamily: 'Cinzel, serif', fontSize: '10px', fontStyle: 'bold', color: '#fff' }).setOrigin(0.5).setResolution(2);
      const cnt = this.add.text(0, -20, '', { fontFamily: 'Inter, sans-serif', fontSize: '10px', fontStyle: 'bold', color: '#fff', backgroundColor: 'rgba(30,20,10,0.75)', padding: { x: 3, y: 1 } }).setOrigin(0.5).setResolution(2);
      parts = [disc, num, cnt];
      c.add(parts);
      c.setVisible(false);
      return { c, cnt };
    };
    this.armyObjs = this.g.s.armies.map((a, k) => this.makeArmyObj(k));

    this.raidObjs = new Map();
    this.convoyObjs = new Map();
    this.etaObjs = new Map();
    this.banditObjs = new Map();
    this.siegeObjs = new Map();
    this.abandonObjs = new Map();
    this.guardG = this.add.graphics();

    this.setupCamera();
    this.setupInput();

    this.g.on('owner', (i, old, f) => {
      if (i >= 0 && f && f !== this.g.pf && old !== f) this.pulse(i, FACTIONS[f].color);
      // Bayrak dikme: oyuncunun her fethinde, yapay zekânın şehir fethinde
      if (i >= 0 && f && old !== f && (f === this.g.pf || this.world.tiles[i].city)) this.plantFlag(i, f, f === this.g.pf ? 1 : 0.75);
    });
    // Savaş efekti: kıvılcımlar, toz ve çapraz kılıçlar
    this.g.on('clash', (i) => this.battleFx(i));
    this.dustT = 0;
    this.onReady?.(this);
  }

  // ---------- Kamera ----------
  setupCamera() {
    const cam = this.cameras.main;
    const w = this.world;
    cam.setBackgroundColor('#22506f');
    cam.setBounds(0, 0, w.width, w.height);
    this.fitMinZoom();
    cam.setZoom(Math.max(this.minZoom, 1.3));
    this.focus(this.g.capIdx, false);
    this.scale.on('resize', () => { this.fitMinZoom(); this.setZoom(cam.zoom); });
  }
  fitMinZoom() {
    this.minZoom = Math.max(this.scale.width / this.world.width, this.scale.height / this.world.height);
  }
  setZoom(z, sx = this.scale.width / 2, sy = this.scale.height / 2) {
    const cam = this.cameras.main;
    const z0 = cam.zoom, z1 = Phaser.Math.Clamp(z, this.minZoom, MAX_ZOOM);
    const W = cam.width, H = cam.height;
    const wx = cam.scrollX + W / 2 + (sx - W / 2) / z0;
    const wy = cam.scrollY + H / 2 + (sy - H / 2) / z0;
    cam.setZoom(z1);
    cam.scrollX = wx - W / 2 - (sx - W / 2) / z1;
    cam.scrollY = wy - H / 2 - (sy - H / 2) / z1;
  }
  screenToWorld(sx, sy) {
    const cam = this.cameras.main;
    return { x: cam.scrollX + cam.width / 2 + (sx - cam.width / 2) / cam.zoom, y: cam.scrollY + cam.height / 2 + (sy - cam.height / 2) / cam.zoom };
  }
  focus(i, smooth = true) {
    const t = this.world.tiles[i];
    const cam = this.cameras.main;
    if (smooth) cam.pan(t.x, t.y, 400, 'Sine.easeInOut');
    else cam.centerOn(t.x, t.y);
  }

  // ---------- Girdi ----------
  setupInput() {
    const cam = this.cameras.main;
    this.input.addPointer(2);
    let start = null, dragging = false, pinch = null;
    this.input.on('pointerdown', (p) => {
      start = { x: p.x, y: p.y, sx: cam.scrollX, sy: cam.scrollY };
      dragging = false;
    });
    this.input.on('pointermove', (p) => {
      const p1 = this.input.pointer1, p2 = this.input.pointer2;
      if (p1.isDown && p2.isDown) {
        const d = Phaser.Math.Distance.Between(p1.x, p1.y, p2.x, p2.y);
        if (!pinch) pinch = { d, z: cam.zoom };
        else this.setZoom((pinch.z * d) / pinch.d, (p1.x + p2.x) / 2, (p1.y + p2.y) / 2);
        dragging = true;
        start = null;
        return;
      }
      pinch = null;
      if (!p.isDown || !start) return;
      const dx = p.x - start.x, dy = p.y - start.y;
      if (!dragging && Math.hypot(dx, dy) < 8) return;
      dragging = true;
      cam.scrollX = start.sx - dx / cam.zoom;
      cam.scrollY = start.sy - dy / cam.zoom;
    });
    this.input.on('pointerup', (p) => {
      if (!dragging && start) this.tap(p.x, p.y);
      start = null;
      dragging = false;
      if (!this.input.pointer1.isDown || !this.input.pointer2.isDown) pinch = null;
    });
    this.input.on('wheel', (p, _o, _dx, dy) => this.setZoom(cam.zoom * (dy > 0 ? 0.88 : 1.14), p.x, p.y));
  }
  tap(sx, sy) {
    const wp = this.screenToWorld(sx, sy);
    // Düşman ordusuna dokunulursa hedef aldığı bölge seçilir.
    const rad = 16 / this.cameras.main.zoom * Math.max(1, this.cameras.main.zoom / 1.1);
    for (const r of this.g.s.raids) {
      const p = this.g.pathPos(r);
      if (Math.hypot(p.x - wp.x, p.y - wp.y) < rad) { this.select(r.state === 'out' ? r.target : r.path[r.path.length - 1]); return; }
    }
    const { col, row } = pixelToTile(wp.x, wp.y);
    if (col < 0 || row < 0 || col >= this.world.cols || row >= this.world.rows) return;
    this.select(row * this.world.cols + col);
  }
  select(i) {
    this.selIdx = i;
    this.sel.clear();
    if (i >= 0) {
      const t = this.world.tiles[i];
      this.sel.lineStyle(3, 0xffd75e, 1);
      this.sel.strokePoints(hexCorners(t.x, t.y, HEX_SIZE - 1), true);
    }
    this.onSelect(i);
  }

  // ---------- Efektler ----------
  // Yürüyen ordunun arkasında kaybolan küçük toz bulutu
  dust(x, y, color) {
    const z = this.cameras.main.zoom;
    const c = this.add.circle(x + (Math.random() - 0.5) * 6 / z, y, 2.2 / Math.min(1, z), color, 0.55).setDepth(2);
    this.tweens.add({ targets: c, scale: 2.6, alpha: 0, y: y - 4 / z, duration: 700, ease: 'Quad.easeOut', onComplete: () => c.destroy() });
  }
  // Savaş: kıvılcımlar dışa saçılır, toz bulutları büyür, ortada çapraz kılıç belirir
  battleFx(i) {
    const t = this.world.tiles[i], cam = this.cameras.main;
    if (!cam.worldView.contains(t.x, t.y)) return; // görünmeyen savaşlar için çizim yapma
    const s = Phaser.Math.Clamp(1.7 / cam.zoom, 1, 2.6);
    for (let k = 0; k < 4; k++) {
      const p = this.add.circle(t.x + (Math.random() - 0.5) * 14 * s, t.y + (Math.random() - 0.3) * 10 * s, 5 * s, 0x9b8460, 0.55).setDepth(7);
      this.tweens.add({ targets: p, scale: 2.4, alpha: 0, duration: 900 + k * 120, ease: 'Quad.easeOut', onComplete: () => p.destroy() });
    }
    const g = this.add.graphics().setDepth(8);
    const sparks = Array.from({ length: 14 }, () => ({ a: Math.random() * Math.PI * 2, v: (14 + Math.random() * 18) * s, c: Math.random() < 0.5 ? 0xffd76a : 0xff8a3a }));
    const st = { p: 0 };
    this.tweens.add({ targets: st, p: 1, duration: 600, ease: 'Cubic.easeOut',
      onUpdate: () => {
        g.clear();
        for (const sp of sparks) {
          const r1 = sp.v * st.p, r0 = Math.max(0, r1 - 6 * s);
          g.lineStyle(1.8 * s, sp.c, 1 - st.p);
          g.lineBetween(t.x + Math.cos(sp.a) * r0, t.y + Math.sin(sp.a) * r0, t.x + Math.cos(sp.a) * r1, t.y + Math.sin(sp.a) * r1);
        }
      },
      onComplete: () => g.destroy() });
    const sw = this.add.text(t.x, t.y - 4 * s, '⚔', { fontFamily: 'serif', fontSize: '22px', color: '#fff1c4', stroke: '#3b1d0a', strokeThickness: 4 }).setOrigin(0.5).setResolution(2).setDepth(9).setScale(0.2 * s);
    this.tweens.add({ targets: sw, scale: 1.15 * s, duration: 260, ease: 'Back.easeOut', yoyo: false,
      onComplete: () => this.tweens.add({ targets: sw, alpha: 0, y: sw.y - 10 * s, delay: 450, duration: 400, onComplete: () => sw.destroy() }) });
  }
  // Bayrak dikme: direk düşer, bayrak dalgalanır, sonra yavaşça kaybolur
  plantFlag(i, fid, size = 1) {
    const t = this.world.tiles[i], cam = this.cameras.main;
    if (!cam.worldView.contains(t.x, t.y)) return;
    const s = Phaser.Math.Clamp(1.7 / cam.zoom, 1, 2.6) * size;
    const col = Phaser.Display.Color.HexStringToColor(FACTIONS[fid].color).color;
    const c = this.add.container(t.x, t.y - 30 * s).setDepth(9).setAlpha(0);
    const pole = this.add.rectangle(0, -9 * s, 1.8 * s, 22 * s, 0x3b2a1a).setStrokeStyle(0.8 * s, 0xe0b955);
    const knob = this.add.circle(0, -20 * s, 1.8 * s, 0xe0b955);
    const flag = this.textures.exists(`flag_${fid}`)
      ? this.add.image(0.8 * s, -20.5 * s, `flag_${fid}`).setOrigin(0, 0).setDisplaySize(15 * s, 13.4 * s)
      : this.add.triangle(1 * s, -19 * s, 0, 0, 13 * s, 4 * s, 0, 8 * s, col).setOrigin(0, 0).setStrokeStyle(0.8 * s, 0xfff1c4);
    const ring = this.add.circle(0, 2 * s, 4 * s, 0x000000, 0).setStrokeStyle(1.5 * s, 0xe0b955);
    c.add([ring, pole, flag, knob]);
    this.tweens.add({ targets: c, y: t.y, alpha: 1, duration: 420, ease: 'Back.easeOut' });
    this.tweens.add({ targets: ring, scale: 3, alpha: 0, delay: 380, duration: 600, ease: 'Quad.easeOut' });
    this.tweens.add({ targets: flag, scaleX: flag.scaleX * 0.75, duration: 260, yoyo: true, repeat: 5, delay: 420, ease: 'Sine.easeInOut' });
    this.tweens.add({ targets: c, alpha: 0, delay: 2600, duration: 700, onComplete: () => c.destroy() });
  }

  pulse(i, color) {
    const t = this.world.tiles[i];
    const c = Phaser.Display.Color.HexStringToColor(color).color;
    const g = this.add.graphics();
    g.fillStyle(c, 0.8);
    g.fillPoints(hexCorners(t.x, t.y, HEX_SIZE), true);
    this.tweens.add({ targets: g, alpha: 0, duration: 1400, onComplete: () => g.destroy() });
  }

  redrawOwn() {
    drawOwnership(this.ownTex.context, this.world, this.g.s.owner, this.g.pf, this.ownK);
    this.updateCapitalFlags?.();
    this.ownTex.refresh();
    this.ownVer = this.g.ownerVersion;
    this.ownAt = this.time.now;
  }

  update(_time, delta) {
    this.g.tick(delta / 1000);
    // Toz izi sıklığı (kare başına değil, ~6/sn) ve yalnızca yakınlaşınca
    this.dustT += delta;
    this.dustOk = false;
    if (this.dustT > 160) { this.dustT = 0; this.dustOk = this.cameras.main.zoom > 0.7; }

    if (this.ownVer !== this.g.ownerVersion && this.time.now - this.ownAt > 250) this.redrawOwn();
    this.cull3d();

    // Etiket ölçeği
    const z = this.cameras.main.zoom;
    if (z !== this.lastZoom) {
      this.lastZoom = z;
      const s = Phaser.Math.Clamp(1.15 / z, 0.55, 1.6);
      for (const { txt, t } of this.labels) {
        txt.setScale(s);
        txt.setVisible(!!t.capitalOf || z > 0.75 || t.city.level >= 7);
      }
      for (const o of this.armyObjs) o.c.setScale(Phaser.Math.Clamp(1.1 / z, 0.7, 1.8));
      for (const o of this.raidObjs.values()) { o.c.setScale(Phaser.Math.Clamp(1.1 / z, 0.7, 1.8)); o.name.setVisible(z > 0.85); }
      for (const o of this.convoyObjs.values()) o.c.setScale(Phaser.Math.Clamp(1.1 / z, 0.7, 1.8));
      for (const o of this.abandonObjs.values()) o.setScale(Phaser.Math.Clamp(1.1 / z, 0.6, 1.6));
      for (const o of this.banditObjs.values()) o.setScale(Phaser.Math.Clamp(1.1 / z, 0.6, 1.6));
      for (const o of this.siegeObjs.values()) o.setScale(Phaser.Math.Clamp(1.1 / z, 0.6, 1.6));
    }

    // Ordular ve rotalar
    this.pathG.clear();
    this.guardG.clear();
    const tiles = this.world.tiles;
    this.g.s.armies.forEach((a, k) => {
      const o = (this.armyObjs[k] ||= this.makeArmyObj(k));
      if (a.state === 'home') { o.c.setVisible(false); return; }
      const pos = this.g.armyPos(a);
      // Yürürken hafif sallanma ve toz izi
      const moving = a.state === 'out' || a.state === 'back';
      const bob = moving && !o.troop ? Math.abs(Math.sin(this.time.now / 140 + k)) * -2.2 * o.c.scaleX : 0;
      if (o.troop) this.stepTroop(o.troop, pos.x, moving);
      o.c.setVisible(true).setPosition(pos.x, pos.y + bob);
      if (moving && this.dustOk) this.dust(pos.x, pos.y + 6 * o.c.scaleX, 0xcdb68a);
      o.cnt.setText(o.troop ? `${o.roman} · ${unitTotal(a.units)}` : String(unitTotal(a.units)));
      if (a.state === 'guard') {
        const t = tiles[a.target];
        this.guardG.lineStyle(3, 0x8fd0ff, 0.95);
        this.guardG.strokePoints(hexCorners(t.x, t.y, HEX_SIZE - 3), true);
        return;
      }
      const toward = a.state === 'out';
      this.dashPath(pos, a, toward ? (a.mission === 'guard' ? 0x8fd0ff : 0xffe08a) : 0xcfe8ff, 0.9);
      if (toward) {
        const target = tiles[a.target];
        this.pathG.lineStyle(2.5, a.mission === 'guard' ? 0x8fd0ff : 0xff6a3d, 1);
        this.pathG.strokeCircle(target.x, target.y, HEX_SIZE * 0.55);
      }
    });

    // Düşman seferleri
    const live = new Set();
    for (const r of this.g.s.raids) {
      live.add(r.id);
      let o = this.raidObjs.get(r.id);
      if (!o) { o = this.makeRaidObj(r); this.raidObjs.set(r.id, o); }
      const pos = this.g.pathPos(r);
      const rb = o.troop ? 0 : Math.abs(Math.sin(this.time.now / 130 + r.id)) * -2.2 * o.c.scaleX;
      if (o.troop) this.stepTroop(o.troop, pos.x, true);
      o.c.setPosition(pos.x, pos.y + rb);
      if (this.dustOk) this.dust(pos.x, pos.y + 6 * o.c.scaleX, r.state === 'out' ? 0xb89a6a : 0x8a7a5a);
      o.cnt.setText(String(unitTotal(r.units)));
      o.c.setAlpha(r.state === 'out' ? 1 : 0.55);
      const raid = isRaid(r);
      if (o.isRaid !== raid) { o.isRaid = raid; o.ring.setStrokeStyle(2, raid ? 0xff3b2f : o.col); if (o.troop) this.setTroopRaid(o.troop, raid); }
      if (r.state === 'out') {
        const target = tiles[r.target];
        if (raid) {
          // Oyuncuya saldırı: kırmızı rota ve yanıp sönen hedef
          this.dashPath(pos, r, 0xff4a3a, 1, 2.5);
          const pulse = 0.55 + 0.45 * Math.abs(Math.sin(this.time.now / 300));
          this.pathG.lineStyle(3, 0xff3b2f, pulse);
          this.pathG.strokePoints(hexCorners(target.x, target.y, HEX_SIZE - 2), true);
        } else {
          this.dashPath(pos, r, o.col, 0.75, 1.8);
          this.pathG.lineStyle(2, o.col, 0.8);
          this.pathG.strokeCircle(target.x, target.y, HEX_SIZE * 0.5);
        }
      }
    }
    this.drawEtas(tiles);
    this.drawBandits(tiles);
    this.drawSieges(tiles);
    for (const [id, o] of this.raidObjs) if (!live.has(id)) { o.c.destroy(); this.raidObjs.delete(id); }

    // Takviye kafileleri
    const liveC = new Set();
    for (const cv of this.g.s.convoys) {
      liveC.add(cv.id);
      let o = this.convoyObjs.get(cv.id);
      if (!o) { o = this.makeConvoyObj(); this.convoyObjs.set(cv.id, o); }
      const pos = this.g.pathPos(cv);
      o.c.setPosition(pos.x, pos.y);
      o.cnt.setText('+' + unitTotal(cv.units));
      this.dashPath(pos, cv, 0x8ff0a4, 0.85);
    }
    for (const [id, o] of this.convoyObjs) if (!liveC.has(id)) { o.c.destroy(); this.convoyObjs.delete(id); }

    // Terk edilen bölgeler: karartma ve geri sayım
    const ab = this.g.s.abandon, liveA = new Set();
    for (const k of Object.keys(ab)) {
      const i = +k, t = tiles[i];
      liveA.add(i);
      let txt = this.abandonObjs.get(i);
      if (!txt) {
        txt = this.add.text(t.x, t.y - HEX_SIZE * 0.15, '', { fontFamily: 'Inter, sans-serif', fontSize: '11px', fontStyle: 'bold', color: '#ffd9a0', backgroundColor: 'rgba(30,15,5,0.85)', padding: { x: 3, y: 1 } }).setOrigin(0.5).setResolution(2).setDepth(4);
        txt.setScale(Phaser.Math.Clamp(1.1 / this.cameras.main.zoom, 0.6, 1.6));
        this.abandonObjs.set(i, txt);
      }
      const left = Math.max(0, Math.ceil((ab[k] - this.g.s.t) / this.g.s.speed));
      txt.setText(`⏳ ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`);
      this.guardG.fillStyle(0x120a04, 0.45);
      this.guardG.fillPoints(hexCorners(t.x, t.y, HEX_SIZE - 1), true);
    }
    for (const [i, o] of this.abandonObjs) if (!liveA.has(i)) { o.destroy(); this.abandonObjs.delete(i); }
  }

  // ---------- Bayraklar ----------
  // Her başkentin üstünde, o başkente sahip devletin bayrağı dalgalanır
  initCapitalFlags() {
    for (const fid of Object.keys(FACTIONS)) {
      const img = mapImg(`flags/${fid}`);
      if (img && !this.textures.exists(`flag_${fid}`)) this.textures.addImage(`flag_${fid}`, img);
    }
    this.capFlags = [];
    for (const [fid, i] of Object.entries(this.world.capitals)) {
      const t = this.world.tiles[i];
      const c = this.add.container(t.x + 11, t.y - 8).setDepth(3);
      const pole = this.add.rectangle(0, -11, 1.6, 24, 0x3b2a1a).setStrokeStyle(0.6, 0xe0b955);
      const knob = this.add.circle(0, -23, 1.6, 0xe0b955);
      const flag = this.add.image(0.6, -22.5, `flag_${fid}`).setOrigin(0, 0).setDisplaySize(16, 14.3);
      c.add([pole, flag, knob]);
      // Rüzgârda hafif dalgalanma
      this.tweens.add({ targets: flag, scaleX: flag.scaleX * 0.86, duration: 900 + Math.random() * 500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      this.capFlags.push({ i, c, flag, fid: null });
    }
    this.updateCapitalFlags();
  }
  updateCapitalFlags() {
    for (const o of this.capFlags || []) {
      const f = this.g.s.owner[o.i];
      if (f === o.fid) continue;
      o.fid = f;
      const ok = f && this.textures.exists(`flag_${f}`);
      o.c.setVisible(!!ok);
      if (ok) o.flag.setTexture(`flag_${f}`); // bayrakların hepsi aynı boyutta: ölçek ve dalgalanma korunur
    }
  }

  // ---------- Yürüyen ordu görselleri ----------
  // Her devletin şeridi bir sprite sayfası olarak eklenir; komutan ve asker için ayrı yürüme döngüsü
  initMarchArt() {
    // marchOk[fid] = { key, c: [ilk, son], s: [ilk, son], cf, sf } — komutan ve asker yürüme kareleri
    this.marchOk = {};
    for (const fid of Object.keys(FACTIONS)) {
      // 3D görünümlü şerit (12 kare: 0-7 atlı komutan, 8-11 asker) varsa o, yoksa eski 8 karelik şerit
      const img3 = mapImg(`march3d/${fid}`), img = img3 || mapImg(`march/${fid}`);
      if (!img) continue;
      const key = img3 ? `march3d_${fid}` : `march_${fid}`;
      const m = img3 ? { key, c: [0, 7], s: [8, 11], cf: 10, sf: 8 } : { key, c: [0, 3], s: [4, 7], cf: 6, sf: 7 };
      if (!this.textures.exists(key)) this.textures.addSpriteSheet(key, img, { frameWidth: MARCH_CELL, frameHeight: MARCH_CELL });
      if (!this.anims.exists(`${key}_c`)) this.anims.create({ key: `${key}_c`, frames: this.anims.generateFrameNumbers(key, { start: m.c[0], end: m.c[1] }), frameRate: m.cf, repeat: -1 });
      if (!this.anims.exists(`${key}_s`)) this.anims.create({ key: `${key}_s`, frames: this.anims.generateFrameNumbers(key, { start: m.s[0], end: m.s[1] }), frameRate: m.sf, repeat: -1 });
      this.marchOk[fid] = m;
    }
  }

  // ---------- 3D bölge yapıları ----------
  // Şehirler ve kaynak yerleşimleri zemine gömülmez; ayrı görsel olarak çizilir (önde olan sonra çizilir)
  initBuildings3d() {
    this.b3d = !!mapImg('map3d/baskent');
    if (!this.b3d) return;
    const list = this.world.tiles.filter((t) => in3d(t) && (t.city || t.dep)).sort((a, b) => a.y - b.y);
    this.buildings3d = list.map((t) => {
      const a = t.city ? cityArt(t) : depArt(t);
      if (!mapImg(a.key) && a.alt) a.key = a.alt;
      const img = mapImg(a.key);
      if (!img) return null;
      if (!this.textures.exists(a.key)) this.textures.addImage(a.key, img);
      // Yapının tabanı altıgenin alt yarısına oturur; yükseklik genişlikten orantılı
      const im = this.add.image(t.x, t.y + HEX_SIZE * (t.city ? 0.55 : 0.5), a.key).setOrigin(0.5, 1);
      im.setScale(a.w / img.width);
      return im;
    }).filter(Boolean);
  }

  // Seviye rozetleri yalnızca yakınlaşınca belirir (uzakta harita sade kalsın). Rozet başına küçük bir görsel;
  // harita 512 px'lik hücrelere bölünür, yalnız ekrandaki hücreler çizilir.
  initBadges3d(r3) {
    if (!r3.length) return;
    const LV_COL = { 1: '#b8ad94', 3: '#c9b98f', 5: '#d8c27a', 15: '#e3b54a', 25: '#e89b3a', 50: '#e5673a' }, S = 4;
    for (const [lv, col] of Object.entries(LV_COL)) {
      const w = lv.length > 1 ? 11 : 8, c = document.createElement('canvas');
      c.width = (w + 1) * S; c.height = 8.2 * S;
      const ctx = c.getContext('2d');
      ctx.scale(S, S); ctx.translate((w + 1) / 2, 4.1);
      ctx.fillStyle = 'rgba(25,16,8,0.72)';
      ctx.beginPath(); ctx.roundRect(-w / 2, -3.6, w, 7.2, 3.6); ctx.fill();
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = 'bold 5.6px Inter, sans-serif';
      ctx.fillStyle = col; ctx.fillText(lv, 0, 0.3);
      this.textures.addImage(`lvb${lv}`, c);
    }
    const CH = 512, cells = new Map();
    for (const t of r3) {
      if (t.city || t.dep || !LV_COL[t.level]) continue;
      const cx = Math.floor(t.x / CH), cy = Math.floor(t.y / CH), id = cy * 1000 + cx;
      let cell = cells.get(id);
      if (!cell) {
        cell = { x: cx * CH, y: cy * CH, s: CH, on: false, layer: this.add.layer().setVisible(false) };
        cells.set(id, cell);
      }
      cell.layer.add(this.add.image(t.x, t.y + HEX_SIZE * 0.52, `lvb${t.level}`).setScale(1 / S));
    }
    this.badgeCells = [...cells.values()];
  }

  // Ekran dışındaki 3D yapılar ve rozetler çizilmez (tüm dünyada binlerce görsel var)
  cull3d() {
    // Görünür alan kameranın şimdiki konumundan hesaplanır (worldView bir kare geriden gelir)
    const cam = this.cameras.main, z = cam.zoom, w = cam.width / z, h = cam.height / z;
    const x = cam.scrollX + (cam.width - w) / 2, y = cam.scrollY + (cam.height - h) / 2;
    const key = `${x | 0},${y | 0},${z}`;
    if (key === this.cullKey) return;
    this.cullKey = key;
    const v = { x, y, right: x + w, bottom: y + h };
    const inView = (x, y, w, h, P) => x < v.right + P && x + w > v.x - P && y < v.bottom + P && y + h > v.y - P;
    for (const b of this.buildings3d || []) {
      const on = inView(b.x - b.displayWidth / 2, b.y - b.displayHeight, b.displayWidth, b.displayHeight, 8);
      if (on !== b.visible) b.setVisible(on);
    }
    const a = Phaser.Math.Clamp((z - 1.7) / 0.6, 0, 1);
    for (const c of this.badgeCells || []) {
      const on = a > 0 && inView(c.x, c.y, c.s, c.s, 12);
      if (on !== c.on) { c.on = on; c.layer.setVisible(on); }
      if (on) c.layer.setAlpha(a);
    }
  }

  // Komutan + 3 asker; ayak altında devlet renginde halka. Görsel yoksa null (eski daire kullanılır).
  makeTroop(fid, col, edge) {
    const m = this.marchOk?.[fid];
    if (!m) return null;
    const key = m.key;
    const c = this.add.container(0, 0);
    const base = this.add.ellipse(-8, 2, 40, 12, col, 0.5).setStrokeStyle(1.5, edge, 0.9);
    const body = this.add.container(0, 0);
    const sprites = (m.c[1] > 3 ? FORMATION3D : FORMATION).map((f, n) => {
      const sp = this.add.sprite(f.x, f.y, key, f.cmd ? m.c[0] : m.s[0]).setOrigin(0.5, 1).setScale(f.s);
      const len = f.cmd ? m.c[1] - m.c[0] + 1 : m.s[1] - m.s[0] + 1;
      sp.play({ key: f.cmd ? `${key}_c` : `${key}_s`, startFrame: (n * 2 + 1) % len });
      return sp;
    });
    body.add(sprites);
    c.add([base, body]);
    return { c, body, base, sprites, edge, lastX: null, dir: 1, moving: true, top: m.c[1] > 3 ? -50 : -30 };
  }
  // Hareket yönüne göre dön; dururken yürüme döngüsü durur
  stepTroop(t, x, moving) {
    if (t.lastX != null && Math.abs(x - t.lastX) > 0.05) {
      const d = x > t.lastX ? 1 : -1;
      if (d !== t.dir) { t.dir = d; t.body.setScale(d, 1); }
    }
    t.lastX = x;
    if (moving !== t.moving) {
      t.moving = moving;
      for (const sp of t.sprites) { if (moving) sp.anims.resume(); else sp.anims.pause(); }
    }
  }
  setTroopRaid(t, raid) {
    t.base.setStrokeStyle(raid ? 2.5 : 1.5, raid ? 0xff3b2f : t.edge, 0.95);
  }

  makeConvoyObj() {
    const c = this.add.container(0, 0);
    const disc = this.add.circle(0, 0, 7, 0x2f8f4e).setStrokeStyle(2, 0xd9ffe2);
    const icon = this.add.text(0, 0, '+', { fontFamily: 'Inter, sans-serif', fontSize: '11px', fontStyle: 'bold', color: '#fff' }).setOrigin(0.5).setResolution(2);
    const cnt = this.add.text(0, -16, '', { fontFamily: 'Inter, sans-serif', fontSize: '10px', fontStyle: 'bold', color: '#eaffef', backgroundColor: 'rgba(20,70,35,0.85)', padding: { x: 3, y: 1 } }).setOrigin(0.5).setResolution(2);
    c.add([disc, icon, cnt]);
    c.setScale(Phaser.Math.Clamp(1.1 / this.cameras.main.zoom, 0.7, 1.8));
    c.setDepth(4);
    return { c, cnt };
  }

  makeRaidObj(r) {
    const col = Phaser.Display.Color.HexStringToColor(FACTIONS[r.fid].color).color;
    const tier = COMMANDERS[r.cmd]?.tier || 1;
    const c = this.add.container(0, 0);
    const raid = isRaid(r);
    const ring = this.add.circle(0, 0, 13, 0x000000, 0).setStrokeStyle(2, raid ? 0xff3b2f : col);
    const tierCol = Phaser.Display.Color.HexStringToColor(TIERS[tier].color).color;
    const troop = this.makeTroop(r.fid, col, tierCol);
    if (troop) ring.setVisible(false);
    const disc = troop ? troop.c : this.add.circle(0, 0, 10, col).setStrokeStyle(2.5, tierCol);
    const num = this.add.text(0, 0, troop ? '' : '⚔', { fontFamily: 'Inter, sans-serif', fontSize: '11px', fontStyle: 'bold', color: '#fff' }).setOrigin(0.5).setResolution(2);
    const cnt = this.add.text(0, troop ? troop.top : -21, '', { fontFamily: 'Inter, sans-serif', fontSize: '10px', fontStyle: 'bold', color: '#fff', backgroundColor: 'rgba(120,20,10,0.85)', padding: { x: 3, y: 1 } }).setOrigin(0.5).setResolution(2);
    const C = COMMANDERS[r.cmd];
    const short = C ? C.name.split(' ').slice(-1)[0] : '';
    const name = this.add.text(0, 17, `${short} · Sv.${r.lv || 1}`, { fontFamily: 'Inter, sans-serif', fontSize: '9px', fontStyle: 'bold', color: '#fff', backgroundColor: hexA(FACTIONS[r.fid].color, 0.85), padding: { x: 3, y: 1 } }).setOrigin(0.5, 0).setResolution(2);
    name.setVisible(this.cameras.main.zoom > 0.85);
    c.add([ring, disc, num, cnt, name]);
    c.setScale(Phaser.Math.Clamp(1.1 / this.cameras.main.zoom, 0.7, 1.8));
    c.setDepth(5);
    if (troop) this.setTroopRaid(troop, raid);
    return { c, cnt, ring, col, name, isRaid: raid, troop };
  }

  // Eşkıya kampları: tehlike rengine göre kurukafa ve seviye; yakınlaşınca dağılmaya kalan süre
  drawBandits(tiles) {
    const g = this.g, b = g.s.bandits, z = this.cameras.main.zoom;
    for (const [k, o] of this.banditObjs) {
      const cur = b[k];
      if (!cur || cur.lv !== o.lv) { o.destroy(); this.banditObjs.delete(k); }
    }
    for (const k of Object.keys(b)) {
      let txt = this.banditObjs.get(k);
      if (!txt) {
        const t = tiles[+k], band = g.banditBand(b[k]);
        txt = this.add.text(t.x, t.y - HEX_SIZE * 0.12, '', { fontFamily: 'Inter, sans-serif', fontSize: '11px', fontStyle: 'bold', color: '#fff', backgroundColor: hexA(band.color, 0.92), padding: { x: 4, y: 1 } }).setOrigin(0.5).setResolution(2).setDepth(3);
        txt.setScale(Phaser.Math.Clamp(1.1 / z, 0.6, 1.6));
        txt.lv = b[k].lv;
        this.banditObjs.set(k, txt);
      }
      const left = Math.max(0, (b[k].until - g.s.t) / g.s.speed);
      txt.setText(z > 1.15 ? `☠ ${b[k].lv} · ${mmss(left)}` : `☠ ${b[k].lv}`);
    }
  }

  // Kuşatılan şehirler: sur canı yüzdesi
  drawSieges(tiles) {
    const g = this.g, S = g.s.sieges || {}, z = this.cameras.main.zoom;
    for (const [k, o] of this.siegeObjs) if (!S[k]) { o.destroy(); this.siegeObjs.delete(k); }
    for (const k of Object.keys(S)) {
      let txt = this.siegeObjs.get(k);
      if (!txt) {
        const t = tiles[+k];
        txt = this.add.text(t.x, t.y + HEX_SIZE * 0.42, '', { fontFamily: 'Inter, sans-serif', fontSize: '10px', fontStyle: 'bold', color: '#fff', backgroundColor: 'rgba(120,80,30,0.92)', padding: { x: 4, y: 1 } }).setOrigin(0.5).setResolution(2).setDepth(4);
        txt.setScale(Phaser.Math.Clamp(1.1 / z, 0.6, 1.6));
        this.siegeObjs.set(k, txt);
      }
      txt.setText(`🧱 ${Math.max(0, Math.ceil((100 * S[k].hp) / S[k].max))}%`);
    }
  }

  // Hedef altıgenin üstünde varışa kalan süre: yapay zekâ seferleri ve oyuncunun yürüyen orduları
  drawEtas(tiles) {
    const g = this.g, z = this.cameras.main.zoom, sp = g.s.speed;
    const scale = Phaser.Math.Clamp(1.1 / z, 0.6, 1.6);
    const items = [];
    for (const r of g.s.raids) {
      if (r.state !== 'out') continue;
      const raid = isRaid(r);
      if (!raid && z < 0.6) continue;
      items.push({ key: 'r' + r.id, tile: r.target, left: g.marchLeft(r), label: `${raid ? '⚠' : '⚔'} ${FACTIONS[r.fid].short}`, bg: raid ? 'rgba(170,25,15,0.92)' : hexA(FACTIONS[r.fid].color, 0.88) });
    }
    g.s.armies.forEach((a, k) => {
      if (a.state !== 'out') return;
      items.push({ key: 'a' + a.id, tile: a.target, left: g.armyEta(a), label: `${a.mission === 'guard' ? '🛡' : '⚔'} ${['I', 'II', 'III'][k] || k + 1}. Ordu`, bg: 'rgba(120,85,20,0.92)' });
    });
    const stack = new Map(), live = new Set();
    for (const it of items) {
      live.add(it.key);
      const n = stack.get(it.tile) || 0;
      stack.set(it.tile, n + 1);
      let txt = this.etaObjs.get(it.key);
      if (!txt) {
        txt = this.add.text(0, 0, '', { fontFamily: 'Inter, sans-serif', fontSize: '10px', fontStyle: 'bold', color: '#fff', padding: { x: 4, y: 1 } }).setOrigin(0.5, 1).setResolution(2).setDepth(6);
        this.etaObjs.set(it.key, txt);
      }
      const t = tiles[it.tile];
      if (txt.bg !== it.bg) { txt.bg = it.bg; txt.setBackgroundColor(it.bg); }
      txt.setText(`${it.label} ⏱ ${mmss(it.left / sp)}`);
      txt.setScale(scale);
      txt.setPosition(t.x, t.y - HEX_SIZE * 0.55 - n * 15 * scale);
    }
    for (const [k, o] of this.etaObjs) if (!live.has(k)) { o.destroy(); this.etaObjs.delete(k); }
  }

  // Kalan rotayı kesik çizgiyle çizer.
  dashPath(pos, a, color, alpha, width = 2) {
    const tiles = this.world.tiles;
    this.pathG.lineStyle(width, color, alpha);
    const pts = [pos];
    let k2 = 0;
    while (k2 < a.cum.length - 1 && a.cum[k2 + 1] <= a.el) k2++;
    for (let m = k2 + 1; m < a.path.length; m++) pts.push(tiles[a.path[m]]);
    for (let m = 0; m < pts.length - 1; m++) {
      const A = pts[m], B = pts[m + 1];
      const len = Math.hypot(B.x - A.x, B.y - A.y), n = Math.max(1, Math.floor(len / 6));
      for (let q = 0; q < n; q += 2) {
        const f0 = q / n, f1 = Math.min(1, (q + 1) / n);
        this.pathG.lineBetween(A.x + (B.x - A.x) * f0, A.y + (B.y - A.y) * f0, A.x + (B.x - A.x) * f1, A.y + (B.y - A.y) * f1);
      }
    }
  }
}
