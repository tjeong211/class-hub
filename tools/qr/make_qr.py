"""Homework QR codes for the class hub.

What it does
  1. tools/qr/png/  — one QR picture per lesson (about 2.5 cm wide when printed),
     pointing at the period-free lesson link, e.g. https://tjeong211.github.io/class-hub/#math-u5-l2
     with "Help & videos / Ayuda y videos" under it.
  2. tools/qr/in/*.pdf → tools/qr/out/*.pdf (same file name): the lesson's QR is stamped in the
     top-right corner of page 1, only where that corner is empty. A PDF with no empty corner is skipped
     and listed at the end. The lesson comes from the file name ("Unit 5 Lesson 2 - ..." or "Unit 4 Project - ...").

The in/, out/ and png/ folders are git-ignored: PDFs never go into the repository.

Run (from the repo folder):
  pip install -r tools/qr/requirements.txt
  python tools/qr/make_qr.py              # all lessons + every PDF in tools/qr/in/
  python tools/qr/make_qr.py --only "Unit 5 Lesson 1"
Needs Node.js (reads the lessons from site/data/*.js).
"""
import argparse, json, re, subprocess, sys
from pathlib import Path

import pymupdf
import qrcode

ROOT = Path(__file__).resolve().parents[2]
HERE = Path(__file__).resolve().parent
SITE = 'https://tjeong211.github.io/class-hub/'
CM = 72 / 2.54                       # PDF points in 1 cm
QR_W = 2.5 * CM                      # printed QR width
CAP = ('Help & videos', 'Ayuda y videos')
CAP_SIZE = 6.2                       # caption font size (pt)
CAP_H = 2 * (CAP_SIZE + 1.2) + 2     # caption height under the QR
BOX_W, BOX_H = QR_W, QR_W + CAP_H
PAD = 6                              # the empty space needed around the stamp (pt)


def lessons():
    """Every Math lesson / unit project and Social Studies reading, read from the site's data files."""
    js = r"""
    global.window = {}; const fs = require('fs'), vm = require('vm'), ctx = {window:{}};
    vm.createContext(ctx);
    for (const f of ['math.js', 'social-studies.js']) vm.runInContext(fs.readFileSync(process.argv[1] + '/site/data/' + f, 'utf8'), ctx);
    const out = vm.runInContext(`[...LESSONS.map(l => ({f:'math', u:l.unit, n:l.n, p:!!l.project, t:l.title.en})),
                                  ...READINGS.map(l => ({f:'ss', u:l.unit, n:l.n, p:false, r:true, t:l.title.en}))]`, ctx);
    console.log(JSON.stringify(out));
    """
    data = json.loads(subprocess.check_output(['node', '-e', js, str(ROOT)], text=True))
    for l in data:
        key = 'p' if l['p'] else ('r' if l.get('r') else 'l') + str(l['n'])
        l['hash'] = f"{l['f']}-u{l['u']}-{key}"
        l['url'] = SITE + '#' + l['hash']
        l['name'] = f"Unit {l['u']} " + ('Project' if l['p'] else ('Reading ' if l.get('r') else 'Lesson ') + str(l['n']))
    return data


def draw_stamp(page, x, y, url):
    """QR (vector squares) + two caption lines, top-left corner at (x, y)."""
    q = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_M, border=0)
    q.add_data(url); q.make(fit=True)
    m = q.get_matrix(); n = len(m); cell = QR_W / n
    sh = page.new_shape()
    for r, row in enumerate(m):
        c = 0
        while c < n:                                  # one rectangle per run of dark modules
            if row[c]:
                s = c
                while c < n and row[c]: c += 1
                sh.draw_rect(pymupdf.Rect(x + s * cell, y + r * cell, x + c * cell, y + (r + 1) * cell + 0.05))
            else:
                c += 1
    sh.finish(color=None, fill=(0, 0, 0), width=0)
    sh.commit()
    for i, line in enumerate(CAP):
        w = pymupdf.get_text_length(line, fontname='helv', fontsize=CAP_SIZE)
        page.insert_text((x + (QR_W - w) / 2, y + QR_W + 2 + (i + 1) * (CAP_SIZE + 1.2) - 1.2), line,
                         fontname='helv', fontsize=CAP_SIZE, color=(0, 0, 0))


def make_png(l, folder):
    doc = pymupdf.open(); m = 4
    page = doc.new_page(width=BOX_W + 2 * m, height=BOX_H + 2 * m)
    draw_stamp(page, m, m, l['url'])
    out = folder / f"{l['name']} - QR.png"
    page.get_pixmap(dpi=600).save(out)
    return out


def blank(page, rect):
    """True if the rectangle (plus PAD around it) has no ink on the page."""
    r = pymupdf.Rect(rect.x0 - PAD, rect.y0 - PAD, rect.x1 + PAD, rect.y1 + PAD) & page.rect
    pix = page.get_pixmap(clip=r, dpi=100, colorspace=pymupdf.csGRAY)
    return min(pix.samples) > 235 if pix.samples else False


def find_spot(page):
    """Top-right corner: right edge lined up with the page content, as high as possible."""
    right = max([b[2] for b in page.get_text('blocks')] + [d['rect'].x1 for d in page.get_drawings()] + [0])
    right = min(right, page.rect.width - 0.5 * CM)
    for top in range(int(0.8 * CM), int(4 * CM)):   # 0.8 cm: printers cannot print at the very edge
        r = pymupdf.Rect(right - BOX_W, top, right, top + BOX_H)
        if blank(page, r):
            return r
    return None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--only', help='e.g. "Unit 5 Lesson 1" (one lesson only)')
    a = ap.parse_args()
    ls = lessons()
    if a.only:
        ls = [l for l in ls if l['name'] == a.only]
        if not ls: sys.exit(f'No lesson called "{a.only}" in site/data.')
    for d in ('in', 'out', 'png'): (HERE / d).mkdir(exist_ok=True)
    for l in ls:
        make_png(l, HERE / 'png')
    print(f'QR pictures: {len(ls)} in tools/qr/png/')

    done, skipped = [], []
    for pdf in sorted((HERE / 'in').glob('*.pdf')):
        m = re.search(r'Unit\s*(\d+)\s*Lesson\s*(\d+)', pdf.name, re.I)
        pm = re.search(r'Unit\s*(\d+)\s*Project', pdf.name, re.I)
        if m:
            l = next((x for x in ls if x['f'] == 'math' and not x['p'] and x['u'] == int(m[1]) and x['n'] == int(m[2])), None)
        else:
            l = pm and next((x for x in ls if x['f'] == 'math' and x['p'] and x['u'] == int(pm[1])), None)
        if not l:
            if not a.only: skipped.append((pdf.name, 'no matching lesson on the site'))
            continue
        doc = pymupdf.open(pdf); page = doc[0]
        spot = find_spot(page)
        if not spot:
            skipped.append((pdf.name, 'no empty space in the top-right corner')); continue
        draw_stamp(page, spot.x0, spot.y0, l['url'])
        doc.save(HERE / 'out' / pdf.name, garbage=3, deflate=True)
        done.append((pdf.name, l['url']))
    for n, u in done: print(f'OK      {n}  →  {u}')
    for n, why in skipped: print(f'SKIPPED {n}  ({why})')


if __name__ == '__main__':
    main()
