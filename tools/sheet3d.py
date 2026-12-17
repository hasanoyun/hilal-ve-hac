#!/usr/bin/env python3
"""3D görünümlü (önceden render edilmiş) görselleri oyuna aktarır. Kaynak: düz magenta (#FF00FF) fonlu ızgara sayfası.

Kullanım:
  python3 tools/sheet3d.py hexgrid <sayfa.png> <sütun> <satır> <klasör> <adlar> <en> <boy>  (altıgen karolar)
  python3 tools/sheet3d.py grid  <sayfa.png> <sütun> <satır> <klasör> <ad1,ad2,...> <en> <boy> [exact]
      Sayfayı hücrelere böler; her nesnenin fonunu siler, boş kenarını kırpar ve <en>×<boy> kutusuna sığdırır
      (exact: kutuya tam gerilir; altıgen arazi karoları için). Çıktı: assets/<klasör>/<ad>.png
  python3 tools/sheet3d.py march <devlet> <komutan_4x2.png> <piyade_4x2.png>
      12 karelik şerit: 0-7 atlı komutan yürüyüşü, 8-11 piyade yürüyüşü (piyade sayfasının üst satırı).
      Çıktı: assets/march3d/<devlet>.png (her kare 128×128, ayaklar aynı tabanda)
Ardından assets/manifest.json güncellenir. Yalnızca standart kütüphane ve macOS 'sips' kullanır.
"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from clean_bg import write_png
from sprite_sheet import crop, resize, read_png


def key_out(w, h, px):
    """Magenta fonu ayrıştırır: piksel = a·nesne + (1-a)·(k·magenta) kabul edilir. Fon şeffaf olur; kenar sızıntısı ve
    magenta üstüne düşmüş temas gölgesi rengi arındırılmış yarı saydam piksele (gölge → koyu, saydam) dönüşür."""
    for i in range(0, w * h * 4, 4):
        r, g, b = px[i], px[i + 1], px[i + 2]
        m = min(r, b) - g
        if m <= 14 or abs(r - b) > 90:
            continue
        if m > 200 or (r > 200 and b > 200 and g < 70):
            px[i + 3] = 0
            continue
        # Kalan magenta payı; gölge (koyu magenta) yarı saydam koyu gri olur
        mw = (m - 14) / 241
        a = min(1.0, max(0.0, 1 - mw))
        if a < 0.04:
            px[i + 3] = 0
            continue
        sub = mw * min(r, b)
        px[i] = max(0, min(255, int((r - sub) / a)))
        px[i + 2] = max(0, min(255, int((b - sub) / a)))
        px[i + 1] = max(0, min(255, int(g / a)))
        # renk dengesi: magenta kalıntısını yeşil kanalla eşitle
        px[i] = px[i + 2] = min(px[i], px[i + 2], px[i + 1] + 6)
        px[i + 3] = int(px[i + 3] * a)
    return px

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = os.path.join(ROOT, 'assets')
CELL, PAD = 128, 4


def bbox(w, px, x0, y0, x1, y1):
    """Hücredeki görünür piksellerin sınırı (yoksa None)."""
    bx0, by0, bx1, by1 = x1, y1, -1, -1
    for y in range(y0, y1):
        row = y * w
        for x in range(x0, x1):
            if px[(row + x) * 4 + 3] > 40:
                if x < bx0: bx0 = x
                if x > bx1: bx1 = x
                if y < by0: by0 = y
                if y > by1: by1 = y
    return None if bx1 < 0 else (bx0, by0, bx1, by1)


def cells(w, h, px, cols, rows):
    """Eşit hücrelerdeki nesnelerin kutuları (satır satır)."""
    out = []
    for r in range(rows):
        for c in range(cols):
            x0, x1 = round(c * w / cols), round((c + 1) * w / cols)
            y0, y1 = round(r * h / rows), round((r + 1) * h / rows)
            out.append(bbox(w, px, x0, y0, x1, y1))
    return out


def save(rel, w, h, px):
    out = os.path.join(A, rel)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    write_png(out, w, h, px)
    return out


def manifest(keys):
    p = os.path.join(A, 'manifest.json')
    man = json.load(open(p))
    for k, v in keys.items():
        man[k] = v
    json.dump(dict(sorted(man.items())), open(p, 'w'), indent=1, ensure_ascii=False)


def grid(src, cols, rows, folder, names, tw, th, exact=False):
    w, h, px = read_png(src)
    px = key_out(w, h, px)
    boxes = cells(w, h, px, cols, rows)
    keys = {}
    for name, b in zip(names, boxes):
        if not name or name == '-' or not b:
            continue
        x0, y0, x1, y1 = b
        cw, ch, c = crop(w, px, x0, x1, y0, y1)
        if exact:
            nw, nh = tw, th
        else:
            s = min(tw / cw, th / ch, 1)
            nw, nh = max(1, round(cw * s)), max(1, round(ch * s))
        rw, rh, rc = resize(cw, ch, c, nw, nh)
        if exact:  # altıgen karo: kenardaki yarı saydam pikseller tam opak (komşu karolar arasında boşluk kalmasın)
            for i in range(3, len(rc), 4):
                if rc[i] > 90: rc[i] = 255
        save(f'{folder}/{name}.png', rw, rh, rc)
        keys[f'{folder}/{name}'] = f'{folder}/{name}.png'
        print(f'  {folder}/{name}.png  {rw}×{rh}')
    manifest(keys)


def segments(counts, minc=3, mingap=4):
    """Projeksiyondaki dolu aralıklar (aralarında en az mingap boş satır/sütun olan)."""
    segs, start, gap = [], None, 0
    for i, c in enumerate(counts):
        if c >= minc:
            if start is None: start = i
            gap, end = 0, i
        elif start is not None:
            gap += 1
            if gap >= mingap:
                segs.append((start, end)); start = None
    if start is not None: segs.append((start, end))
    return segs


def hexgrid(src, cols, rows, folder, names, tw, th):
    """Altıgen karo sayfası: altıgenler eşit hücrelere oturmayabilir. Satır ve sütunlar aradaki boşluklardan bulunur,
    her altıgen kendi kutusundan kırpılıp karoya tam gerilir (komşu altıgenden şerit girmez, karo ortalanır)."""
    w, h, px = read_png(src)
    px = key_out(w, h, px)
    op = lambda x, y: px[(y * w + x) * 4 + 3] > 40
    ys = segments([sum(op(x, y) for x in range(0, w, 2)) for y in range(h)])
    ys = [s for s in ys if s[1] - s[0] > h / rows * 0.5]
    xs = segments([sum(op(x, y) for y in range(0, h, 2)) for x in range(w)])
    xs = [s for s in xs if s[1] - s[0] > w / cols * 0.4]
    if len(ys) != rows or len(xs) != cols:
        raise SystemExit(f'{src}: {len(xs)}x{len(ys)} altıgen bulundu, {cols}x{rows} bekleniyordu')
    keys = {}
    k = 0
    for (y0, y1) in ys:
        for (x0, x1) in xs:
            name = names[k] if k < len(names) else ''
            k += 1
            if not name or name == '-':
                continue
            b = bbox(w, px, x0, y0, x1 + 1, y1 + 1)
            bx0, by0, bx1, by1 = b
            cw, ch, c = crop(w, px, bx0, bx1, by0, by1)
            rw, rh, rc = resize(cw, ch, c, tw, th)
            for i in range(3, len(rc), 4):
                if rc[i] > 90: rc[i] = 255
            save(f'{folder}/{name}.png', rw, rh, rc)
            keys[f'{folder}/{name}'] = f'{folder}/{name}.png'
            print(f'  {folder}/{name}.png  kutu {bx1 - bx0 + 1}×{by1 - by0 + 1}')
    manifest(keys)


def strip(groups):
    """groups: [(w, h, px, sütun, satır, [hücre no...])...] → şerit. Bir grubun tüm kareleri hücreye göre
    aynı ortak kutuyla kesilir: üretimdeki hizalama korunur, yürürken kayma/titreme olmaz."""
    n = sum(len(g[5]) for g in groups)
    sheet = bytearray(CELL * n * CELL * 4)
    k = 0
    for w, h, px, cols, rows, idx in groups:
        cw_, ch_ = w // cols, h // rows
        rel = []
        for i in idx:
            cx0, cy0 = (i % cols) * cw_, (i // cols) * ch_
            b = bbox(w, px, cx0, cy0, cx0 + cw_, cy0 + ch_)
            if not b: raise SystemExit('Boş kare var')
            rel.append((b[0] - cx0, b[1] - cy0, b[2] - cx0, b[3] - cy0))
        u = (min(r[0] for r in rel), min(r[1] for r in rel), max(r[2] for r in rel), max(r[3] for r in rel))
        bw, bh = u[2] - u[0] + 1, u[3] - u[1] + 1
        s = min((CELL - PAD) / bh, (CELL - 2 * PAD) / bw)
        for i in idx:
            cx0, cy0 = (i % cols) * cw_, (i // cols) * ch_
            cw, ch, c = crop(w, px, cx0 + u[0], cx0 + u[2], cy0 + u[1], cy0 + u[3])
            rw, rh, rc = resize(cw, ch, c, max(1, round(cw * s)), max(1, round(ch * s)))
            ox = k * CELL + (CELL - rw) // 2
            oy = CELL - PAD - rh
            for y in range(rh):
                for x in range(rw):
                    j = (y * rw + x) * 4
                    if rc[j + 3]:
                        o = ((oy + y) * CELL * n + ox + x) * 4
                        sheet[o:o + 4] = rc[j:j + 4]
            k += 1
    return CELL * n, CELL, sheet


def march(fid, cmd_src, inf_src):
    w1, h1, p1 = read_png(cmd_src); p1 = key_out(w1, h1, p1)
    w2, h2, p2 = read_png(inf_src); p2 = key_out(w2, h2, p2)
    W, H, sheet = strip([(w1, h1, p1, 4, 2, range(8)), (w2, h2, p2, 4, 2, range(4))])
    out = save(f'march3d/{fid}.png', W, H, sheet)
    manifest({f'march3d/{fid}': f'march3d/{fid}.png'})
    print(f'{fid}: {os.path.relpath(out, ROOT)} ({os.path.getsize(out) // 1024} KB)')


if __name__ == '__main__':
    a = sys.argv[1:]
    if a and a[0] == 'grid':
        grid(a[1], int(a[2]), int(a[3]), a[4], a[5].split(','), int(a[6]), int(a[7]), len(a) > 8 and a[8] == 'exact')
    elif a[0] == 'hexgrid':
        hexgrid(a[1], int(a[2]), int(a[3]), a[4], a[5].split(','), int(a[6]), int(a[7]))
    elif a and a[0] == 'march':
        march(a[1], a[2], a[3])
    else:
        print(__doc__)
