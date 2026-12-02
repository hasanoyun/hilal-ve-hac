#!/usr/bin/env python3
"""Devlet bayrakları: ChatGPT'de üretilen 2×5 bayrak ızgarasını (düz magenta zemin) tek tek bayraklara böler.

Kullanım:  python3 tools/flags.py <izgara.png> [devlet1 devlet2 ...] [--dir=map]
Sıra (soldan sağa, üst satır sonra alt satır) verilen devletlerle (verilmezse FIDS) aynı olmalıdır; iki satır, her satırda yarısı.
Çıktı: assets/flags/<devlet>.png (en uzun kenar SIZE px, şeffaf) ve manifest'te 'flags/<devlet>'.
"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from clean_bg import read_png
from sprite_sheet import key_out, runs, crop, resize

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'assets', 'flags')
FIDS = ['bizans', 'selcuklu', 'eyyubi', 'hacli', 'venedik', 'macar', 'gurcu', 'abbasi', 'sicilya', 'bulgar']
SIZE = 128


def main(src, fids=FIDS, sub='flags', size=SIZE):
    out_dir = os.path.join(ROOT, 'assets', sub)
    per = len(fids) // 2
    w, h, px = read_png(src)
    px = key_out(w, h, px)
    alpha = lambda x, y: px[(y * w + x) * 4 + 3] > 40
    rows = [sum(1 for x in range(0, w, 2) if alpha(x, y)) > 2 for y in range(h)]
    bands = sorted(sorted(runs(rows, 12, 40), key=lambda r: r[1] - r[0], reverse=True)[:2])
    boxes = []
    for y0, y1 in bands:
        cols = [any(alpha(x, y) for y in range(y0, y1 + 1, 2)) for x in range(w)]
        segs = sorted(runs(cols, 8, 30), key=lambda s: s[1] - s[0], reverse=True)[:per]
        if len(segs) != per:
            raise SystemExit(f'Satırda {per} bayrak bulunamadı ({len(segs)})')
        for x0, x1 in sorted(segs):
            # Her bayrağın kendi dikey sınırları
            ys = [y for y in range(y0, y1 + 1) if any(alpha(x, y) for x in range(x0, x1 + 1, 2))]
            boxes.append((x0, x1, ys[0], ys[-1]))
    if len(boxes) != len(fids):
        raise SystemExit(f'{len(fids)} bayrak bulunamadı ({len(boxes)})')
    os.makedirs(out_dir, exist_ok=True)
    man_p = os.path.join(ROOT, 'assets', 'manifest.json')
    man = json.load(open(man_p))
    from clean_bg import write_png
    for fid, (x0, x1, y0, y1) in zip(fids, boxes):
        cw, ch, c = crop(w, px, x0, x1, y0, y1)
        s = size / max(cw, ch)
        rw, rh, rc = resize(cw, ch, c, max(1, round(cw * s)), max(1, round(ch * s)))
        out = os.path.join(out_dir, f'{fid}.png')
        write_png(out, rw, rh, rc)
        man[f'{sub}/{fid}'] = f'{sub}/{fid}.png'
        print(f'{fid}: {rw}x{rh}')
    json.dump(dict(sorted(man.items())), open(man_p, 'w'), indent=1, ensure_ascii=False)


if __name__ == '__main__':
    # --dir=map → assets/map/<ad>.png (ör. seviye simgeleri); varsayılan bayraklar
    args = [a for a in sys.argv[2:] if not a.startswith('--')]
    sub = next((a[6:] for a in sys.argv[2:] if a.startswith('--dir=')), 'flags')
    size = int(next((a[7:] for a in sys.argv[2:] if a.startswith('--size=')), SIZE))
    main(sys.argv[1], args or FIDS, sub, size)
