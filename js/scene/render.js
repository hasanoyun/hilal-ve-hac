// Haritanın statik arazi katmanını ve sahiplik katmanını Canvas2D ile çizer.
import { HEX_SIZE, hexCorners } from '../game/hex.js';
import { TERRAIN, RES_INFO } from '../data/terrain.js';
import { FACTIONS } from '../data/factions.js';
import { RIVERS_PX, rand01 } from '../game/world.js';
import * as G from '../data/geo.js';
import { mapImg } from '../ui/art.js';
import { in3d } from '../data/region3d.js';

// 3D bölgede altıgenin karo görseli (her arazinin 3 çeşidi; çeşit altıgene göre sabit)
// Doğa seviyesi arttıkça coğrafi işaret büyür: 1 sade · 3 zenginleşir · 5 belirgin · 15/25/50 anıtsal işaret
// (kurgan, göl, peribacası, karlı dev zirve, vaha…). Şehir ve kaynak yatağının zemini sade (Sv. 1) karodur.
function tile3d(t) {
  if (!in3d(t)) return null;
  const r = rand01(t.col, t.row, 41), lv = t.city || t.dep ? 1 : t.level;
  const key = lv >= 15 ? `${t.terrain}_l${lv >= 50 ? 50 : lv >= 25 ? 25 : 15}`
    : lv >= 3 ? `${t.terrain}_l${lv >= 5 ? 5 : 3}_${1 + Math.floor(r * 2)}`
      : `${t.terrain}_${1 + Math.floor(r * 3)}`;
  // Anıtsal seviyelerin ikinci çeşidi (varsa) yarı yarıya kullanılır; aynı işaret yan yana tekrarlanmasın
  const alt = lv >= 15 && r < 0.5 && mapImg(`terrain3d/${key}_b`);
  return alt || mapImg(`terrain3d/${key}`) || mapImg(`terrain3d/${t.terrain}_${1 + Math.floor(r * 3)}`);
}

function rgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
}
function shade(hex, f) {
  const [r, g, b] = rgb(hex).map((v) => Math.max(0, Math.min(255, Math.round(v * f))));
  return `rgb(${r},${g},${b})`;
}
export function rgba(hex, a) {
  const [r, g, b] = rgb(hex);
  return `rgba(${r},${g},${b},${a})`;
}
function hexPath(ctx, x, y, s) {
  const c = hexCorners(x, y, s);
  ctx.moveTo(c[0].x, c[0].y);
  for (let k = 1; k < 6; k++) ctx.lineTo(c[k].x, c[k].y);
  ctx.closePath();
}

function drawTree(ctx, x, y, r) {
  ctx.fillStyle = '#4a3422';
  ctx.fillRect(x - 0.5, y + r * 0.6, 1, r * 0.7);
  ctx.fillStyle = '#3e6a2c';
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(160,200,110,0.35)';
  ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.45, 0, Math.PI * 2); ctx.fill();
}
function drawMountain(ctx, x, y, w, h) {
  ctx.fillStyle = '#7b6f64';
  ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.lineTo(x, y - h); ctx.lineTo(x + w / 2, y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5f554c';
  ctx.beginPath(); ctx.moveTo(x, y - h); ctx.lineTo(x + w / 2, y); ctx.lineTo(x + w * 0.1, y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2efe8';
  ctx.beginPath(); ctx.moveTo(x - w * 0.14, y - h * 0.72); ctx.lineTo(x, y - h); ctx.lineTo(x + w * 0.14, y - h * 0.72); ctx.closePath(); ctx.fill();
}
export function drawCastle(ctx, x, y, s, capital) {
  const w = s * 1.25, h = s * 0.75;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath(); ctx.ellipse(0, h * 0.55, w * 0.75, h * 0.25, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = capital ? '#f4e6c0' : '#e6dccb';
  ctx.strokeStyle = '#3b2a1a';
  ctx.lineWidth = s * 0.09;
  // gövde
  ctx.beginPath(); ctx.rect(-w / 2, -h / 2, w, h); ctx.fill(); ctx.stroke();
  // kuleler
  const tw = w * 0.3, th = h * 1.45;
  for (const sx of [-w / 2, w / 2 - tw]) { ctx.beginPath(); ctx.rect(sx, h / 2 - th, tw, th); ctx.fill(); ctx.stroke(); }
  // kapı
  ctx.fillStyle = '#4a3422';
  ctx.beginPath(); ctx.arc(0, h / 2, w * 0.13, Math.PI, 0); ctx.fill();
  if (capital) {
    ctx.strokeStyle = '#3b2a1a';
    ctx.beginPath(); ctx.moveTo(0, -h / 2); ctx.lineTo(0, -h * 1.5); ctx.stroke();
    ctx.fillStyle = '#c9a227';
    ctx.beginPath(); ctx.moveTo(0, -h * 1.5); ctx.lineTo(w * 0.4, -h * 1.3); ctx.lineTo(0, -h * 1.1); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

// Altıgenin seviye görseli: boş arazide doğa yoğunlaşır (seyrek ağaç → sık kadim orman, düz kum → büyük kumullar…);
// kaynak yataklarında seviyeye göre yerleşim (kulübe → kale); şehirlerin zemini Sv. 1 doğa.
export function levelKey(t) {
  if (t.dep && !t.city) return `terrain/${t.terrain}_${t.level}`;
  return `terrain/${t.terrain}_n${t.city ? 1 : t.level}`;
}

// rect: dünyanın çizilecek parçası (büyük harita GPU doku sınırına sığsın diye parçalara bölünür)
export function renderTerrainCanvas(world, scale = 2, rect = { x: 0, y: 0, w: world.width, h: world.height }) {
  const c = document.createElement('canvas');
  c.width = Math.ceil(rect.w * scale);
  c.height = Math.ceil(rect.h * scale);
  const ctx = c.getContext('2d');
  ctx.scale(scale, scale);
  ctx.translate(-rect.x, -rect.y);
  // Parçanın dışında kalan altıgenler çizilmez (kenarda taşanlar için pay bırakılır)
  const M = 40;
  const vis = world.tiles.filter((t) => t.x > rect.x - M && t.x < rect.x + rect.w + M && t.y > rect.y - M && t.y < rect.y + rect.h + M);
  ctx.fillStyle = '#2b5b80';
  ctx.fillRect(0, 0, world.width, world.height);
  const tiles = world.tiles;

  // Zemin
  for (const t of vis) {
    const v = 0.93 + rand01(t.col, t.row, 5) * 0.12;
    let col = TERRAIN[t.terrain].color;
    if (t.terrain === 'su') {
      const coastalWater = t.nb.some((j) => j >= 0 && tiles[j].terrain !== 'su');
      col = coastalWater ? '#4482ad' : '#336c96';
    }
    ctx.fillStyle = shade(col, t.terrain === 'su' ? 0.98 + rand01(t.col, t.row, 9) * 0.04 : v);
    ctx.beginPath(); hexPath(ctx, t.x, t.y, HEX_SIZE + 0.6); ctx.fill();
    // Arazi dokusu (görsel varsa): altıgene kırpılır; tekrar göze batmasın diye rastgele çevrilir ve kaydırılır
    // Seviye görseli (levelKey): boş arazide doğanın yoğunluğu, kaynak yatağında yerleşim.
    const t3 = tile3d(t);
    if (t3) {
      // Önceden render edilmiş altıgen karo: altıgeni tam kaplar (komşularla boşluk kalmasın diye biraz taşar)
      const hw = HEX_SIZE * Math.sqrt(3) * 1.04, hh = HEX_SIZE * 2 * 1.04;
      ctx.save();
      ctx.beginPath(); hexPath(ctx, t.x, t.y, HEX_SIZE + 0.6); ctx.clip();
      ctx.drawImage(t3, t.x - hw / 2, t.y - hh / 2, hw, hh);
      ctx.restore();
      continue;
    }
    const lvImg = t.terrain !== 'su' ? mapImg(levelKey(t)) : null;
    const img = lvImg || mapImg(`terrain/${t.terrain}`);
    if (img) {
      const s = HEX_SIZE * (lvImg ? 2.05 : 2.3), fx = rand01(t.col, t.row, 31) < 0.5 ? -1 : 1;
      // Seviye görselleri ortalanır (yapılar kesilmesin); düz doku rastgele kaydırılır
      const k = lvImg ? 0.06 : 0.25;
      const ox = (rand01(t.col, t.row, 32) - 0.5) * s * k, oy = (rand01(t.col, t.row, 33) - 0.5) * s * k;
      ctx.save();
      ctx.beginPath(); hexPath(ctx, t.x, t.y, HEX_SIZE + 0.6); ctx.clip();
      ctx.globalAlpha = t.terrain === 'su' ? 0.55 : 1;
      ctx.translate(t.x, t.y); ctx.scale(fx, 1);
      ctx.drawImage(img, -s / 2 + ox, -s / 2 + oy, s, s);
      ctx.restore();
      // Hafif ton farkı: her altıgen biraz farklı aydınlıkta
      if (t.terrain !== 'su') { ctx.fillStyle = v < 1 ? `rgba(0,0,0,${(1 - v) * 1.2})` : `rgba(255,250,230,${(v - 1) * 0.9})`; ctx.beginPath(); hexPath(ctx, t.x, t.y, HEX_SIZE + 0.6); ctx.fill(); }
    }
  }

  // Izgara
  ctx.strokeStyle = 'rgba(50,35,20,0.13)';
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  for (const t of vis) if (t.terrain !== 'su') hexPath(ctx, t.x, t.y, HEX_SIZE);
  ctx.stroke();

  // Kıyı şeridi
  ctx.lineCap = 'round';
  for (const pass of [{ w: 3.2, c: 'rgba(240,228,185,0.9)' }, { w: 1, c: 'rgba(60,70,60,0.45)' }]) {
    ctx.strokeStyle = pass.c;
    ctx.lineWidth = pass.w;
    ctx.beginPath();
    for (const t of vis) {
      if (t.terrain === 'su') continue;
      const cs = hexCorners(t.x, t.y, HEX_SIZE);
      t.nb.forEach((j, e) => {
        if (j >= 0 && tiles[j].terrain === 'su') {
          ctx.moveTo(cs[e].x, cs[e].y);
          ctx.lineTo(cs[(e + 1) % 6].x, cs[(e + 1) % 6].y);
        }
      });
    }
    ctx.stroke();
  }

  // Süslemeler
  for (const t of vis) {
    if (t.city || tile3d(t) || mapImg(levelKey(t)) || (mapImg(`terrain/${t.terrain}`) && t.terrain !== 'dag')) continue; // görselli arazide çizim süslemesi yok (dağ zirveleri okunurluk için kalır)
    const r = (k) => rand01(t.col, t.row, 20 + k) - 0.5;
    const { x, y } = t;
    switch (t.terrain) {
      case 'orman':
        drawTree(ctx, x - 6 + r(1) * 3, y - 2 + r(2) * 3, 3.6);
        drawTree(ctx, x + 6 + r(3) * 3, y - 4 + r(4) * 3, 3.4);
        drawTree(ctx, x + r(5) * 3, y + 5 + r(6) * 2, 3.8);
        break;
      case 'dag':
        drawMountain(ctx, x - 5 + r(1) * 2, y + 6, 13, 13);
        drawMountain(ctx, x + 5 + r(2) * 2, y + 7, 15, 16);
        break;
      case 'tepe':
        ctx.strokeStyle = '#8f7a51'; ctx.lineWidth = 1.4;
        for (const [dx, dy, w] of [[-5, 2, 7], [5, -3, 6], [3, 7, 5]]) {
          ctx.beginPath(); ctx.arc(x + dx + r(dx) * 2, y + dy, w, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
        }
        break;
      case 'col':
        ctx.strokeStyle = 'rgba(170,135,70,0.55)'; ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.moveTo(x - 9, y + 3); ctx.quadraticCurveTo(x - 3, y - 3 + r(1) * 3, x + 4, y + 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x - 2, y + 9); ctx.quadraticCurveTo(x + 4, y + 4, x + 9, y + 8); ctx.stroke();
        break;
      case 'verimli':
        ctx.strokeStyle = 'rgba(90,120,40,0.55)'; ctx.lineWidth = 1.1;
        for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(x - 7, y + k * 4 + 2); ctx.lineTo(x + 7, y + k * 4 - 2); ctx.stroke(); }
        break;
      case 'bozkir':
        ctx.strokeStyle = 'rgba(120,110,50,0.6)'; ctx.lineWidth = 1;
        for (const [dx, dy] of [[-6, -2], [4, -5], [0, 5], [7, 3]]) {
          const px = x + dx + r(dx + dy) * 3, py = y + dy;
          ctx.beginPath(); ctx.moveTo(px - 2, py - 3); ctx.lineTo(px, py); ctx.lineTo(px + 2, py - 3); ctx.stroke();
        }
        break;
      default:
        break;
    }
  }

  // Nehirler
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  for (const [w, c] of [[4.2, 'rgba(40,80,120,0.35)'], [2.4, '#5b9bcc']]) {
    ctx.strokeStyle = c;
    ctx.lineWidth = w;
    for (const rv of RIVERS_PX) {
      const p = rv.pts;
      ctx.beginPath();
      ctx.moveTo(p[0].x, p[0].y);
      for (let k = 1; k < p.length - 1; k++) {
        const mx = (p[k].x + p[k + 1].x) / 2, my = (p[k].y + p[k + 1].y) / 2;
        ctx.quadraticCurveTo(p[k].x, p[k].y, mx, my);
      }
      ctx.lineTo(p[p.length - 1].x, p[p.length - 1].y);
      ctx.stroke();
    }
  }

  // Deniz adları
  ctx.fillStyle = 'rgba(225,240,255,0.42)';
  ctx.textAlign = 'center';
  const seaLabels = [
    ['A K D E N İ Z', 24.5, 33.6, 22], ['K A R A D E N İ Z', 34.5, 43.3, 20], ['E G E', 25.2, 37.4, 13],
    ['A D R İ Y A T İ K', 16.2, 42.6, 11, -0.62], ['HAZAR', 50.0, 41.8, 12, 1.45], ['İ Y O N', 19.0, 37.5, 12],
    ['A T L A S  O K Y A N U S U', -9.0, 47.5, 22, -1.2], ['K U Z E Y  D E N İ Z İ', 3.5, 56.0, 18], ['B A L T I K', 19.2, 56.2, 16, -0.5],
    ['B İ S K A Y', -4.5, 45.6, 13], ['T İ R E N', 12.0, 40.0, 13], ['N O R V E Ç  D E N İ Z İ', 2.0, 65.5, 20],
    ['B A R E N T S', 40.0, 70.3, 18], ['A L B O R A N', -3.0, 36.2, 9], ['B O T N İ', 20.0, 62.0, 11, -1.0],
  ];
  for (const [txt, lon, lat, size, rot = 0] of seaLabels) {
    const p = G.lonLatToPx(lon, lat);
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(rot);
    ctx.font = `italic 600 ${size}px Cinzel, Georgia, serif`;
    ctx.fillText(txt, 0, 0);
    ctx.restore();
  }

  // Seviye rozeti (yatakların rozeti kendi simgesinde). Seviye görseli olmayan arazide küçük yerleşim simgesi.
  const LV_ICON = { 3: 11, 5: 14, 15: 18, 25: 21, 50: 23 };
  const LV_COL = { 1: '#b8ad94', 3: '#c9b98f', 5: '#d8c27a', 15: '#e3b54a', 25: '#e89b3a', 50: '#e5673a' };
  for (const t of vis) {
    if (t.city || t.terrain === 'su' || !LV_COL[t.level]) continue;
    const img = !tile3d(t) && !mapImg(levelKey(t)) && LV_ICON[t.level] && mapImg(`map/lv${t.level}`);
    if (img) {
      const s = t.dep ? Math.min(LV_ICON[t.level], 17) : LV_ICON[t.level];
      const h = (s * img.height) / img.width, base = t.y + (t.dep ? -1 : 3);
      ctx.drawImage(img, t.x - s / 2, base - h, s, h);
    }
    if (!t.dep && !tile3d(t)) { // 3D bölgede rozetler ayrı katmanda (yalnız yakınlaşınca görünür)
      const txt = String(t.level), w = txt.length > 1 ? 11 : 8, y = t.y + HEX_SIZE * 0.52;
      ctx.fillStyle = 'rgba(25,16,8,0.72)';
      ctx.beginPath(); ctx.roundRect(t.x - w / 2, y - 3.6, w, 7.2, 3.6); ctx.fill();
      ctx.fillStyle = LV_COL[t.level];
      ctx.font = 'bold 5.6px Inter, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(txt, t.x, y + 0.3);
    }
  }

  // Şehir simgeleri: seviye büyüdükçe kale büyür (25 · 50 · 200 · başkent 300)
  const CITY_SIZE = { 25: 21, 50: 26, 200: 31, 300: 35 };
  for (const t of vis) {
    if (!t.city || (tile3d(t) && mapImg('map3d/baskent'))) continue; // 3D bölgede yapılar sahnede çizilir
    const ci = mapImg(t.capitalOf ? 'map/capital' : 'map/castle') || mapImg('map/castle');
    if (ci) { const s = CITY_SIZE[t.level] || 27; ctx.drawImage(ci, t.x - s / 2, t.y - s * 0.62, s, s); }
    else drawCastle(ctx, t.x, t.y - 1, t.capitalOf ? 13 : 10, !!t.capitalOf);
  }

  // Kaynak yatakları: simge + seviye rozeti (seviye arttıkça çerçeve altınlaşır)
  const LVC = ['#8a7a66', '#a88a5a', '#c79a45', '#e0b43a', '#f6d25a'];
  for (const t of vis) {
    if (!t.dep) continue;
    if (tile3d(t) && mapImg('map3d/koy')) {
      // 3D bölgede yerleşim yapısı sahnede; burada yalnız seviye rozeti
      const bx = t.x + HEX_SIZE * 0.5, by = t.y + HEX_SIZE * 0.42;
      ctx.fillStyle = LVC[t.dep.lv - 1];
      ctx.beginPath(); ctx.arc(bx, by, 4.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1d140b'; ctx.font = 'bold 4.8px Inter, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(String(t.level), bx, by + 0.3);
      continue;
    }
    const x = t.x, y = t.y + HEX_SIZE * 0.28;
    ctx.fillStyle = 'rgba(248,236,206,0.95)';
    ctx.strokeStyle = LVC[t.dep.lv - 1];
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(x - 3, y, 6.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    const ri = mapImg(`ui/${t.dep.res}`);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (ri) ctx.drawImage(ri, x - 8.6, y - 5.6, 11.2, 11.2);
    else { ctx.font = '7px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; ctx.fillText(RES_INFO[t.dep.res].icon, x - 3, y + 0.5); }
    // Rozet: altıgenin standart seviyesi (15 · 25 · 50)
    ctx.fillStyle = LVC[t.dep.lv - 1];
    ctx.beginPath(); ctx.arc(x + 5.5, y + 3, 4.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1d140b';
    ctx.font = 'bold 5px Inter, sans-serif';
    ctx.fillText(String(t.level), x + 5.5, y + 3.3);
  }

  // Kenar gölgesi
  const g = ctx.createRadialGradient(world.width / 2, world.height / 2, world.height * 0.45, world.width / 2, world.height / 2, world.width * 0.75);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(20,10,0,0.35)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, world.width, world.height);
  return c;
}

// 3D bölgenin seviye rozetleri: şeffaf ayrı katman (uzakta gizlenir, yakınlaşınca belirir)
export function renderLevelBadges3d(world, scale, rect) {
  const c = document.createElement('canvas');
  c.width = Math.ceil(rect.w * scale); c.height = Math.ceil(rect.h * scale);
  const ctx = c.getContext('2d');
  ctx.scale(scale, scale); ctx.translate(-rect.x, -rect.y);
  const LV_COL = { 1: '#b8ad94', 3: '#c9b98f', 5: '#d8c27a', 15: '#e3b54a', 25: '#e89b3a', 50: '#e5673a' };
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = 'bold 5.6px Inter, sans-serif';
  for (const t of world.tiles) {
    if (t.city || t.dep || !LV_COL[t.level] || !tile3d(t)) continue;
    const txt = String(t.level), w = txt.length > 1 ? 11 : 8, y = t.y + HEX_SIZE * 0.52;
    ctx.fillStyle = 'rgba(25,16,8,0.72)';
    ctx.beginPath(); ctx.roundRect(t.x - w / 2, y - 3.6, w, 7.2, 3.6); ctx.fill();
    ctx.fillStyle = LV_COL[t.level];
    ctx.fillText(txt, t.x, y + 0.3);
  }
  return c;
}

export function drawOwnership(ctx, world, owner, pf, k = 1) {
  // Altıgenlerin içi boyanmaz (arazi görünsün); yalnızca toprakların dış sınırı çizilir.
  // Sınırın iç yanında ince, yarı saydam bir şerit toprağın hangi tarafta olduğunu belli eder.
  const tiles = world.tiles;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.setTransform(k, 0, 0, k, 0, 0);
  const byF = {};
  owner.forEach((o, i) => { if (o) (byF[o] ||= []).push(i); });
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const edges = (list, fid, inset) => {
    ctx.beginPath();
    for (const i of list) {
      const t = tiles[i];
      const cs = hexCorners(t.x, t.y, HEX_SIZE - inset);
      t.nb.forEach((j, e) => {
        if (j < 0 || owner[j] !== fid) {
          ctx.moveTo(cs[e].x, cs[e].y);
          ctx.lineTo(cs[(e + 1) % 6].x, cs[(e + 1) % 6].y);
        }
      });
    }
  };
  for (const [fid, list] of Object.entries(byF)) {
    const col = FACTIONS[fid].color, me = fid === pf;
    // İç şerit (toprağın içine doğru renk geçişi)
    edges(list, fid, 4.2);
    ctx.strokeStyle = rgba(col, me ? 0.45 : 0.35);
    ctx.lineWidth = 4.5;
    ctx.stroke();
    // Asıl sınır
    edges(list, fid, 1.4);
    if (me) {
      ctx.strokeStyle = 'rgba(255,248,220,0.9)';
      ctx.lineWidth = 5.5;
      ctx.stroke();
    } else {
      ctx.strokeStyle = 'rgba(20,12,4,0.45)';
      ctx.lineWidth = 4;
      ctx.stroke();
    }
    ctx.strokeStyle = shade(col, me ? 0.95 : 0.9);
    ctx.lineWidth = me ? 3 : 2.6;
    ctx.stroke();
  }
}
