"""Make a Spanish copy of an English PDF by swapping the text in place (figures, lines and boxes stay).
Usage: python swap.py in.pdf spec.py out.pdf
spec.py defines T = {'page.block': value}. value:
  'html'                      replace the whole block (all its lines) with this text
  ['=', 'html', '+', ...]     one item per line: '=' keep the line, '+' join this line to the item before
A text may start with |c| (center) or |r| (right). <b>, <i>, <sup> work. Blocks not in T are kept.
Prints every text that had to shrink, so it can be made shorter."""
import re, sys, runpy, pymupdf

FONTS = '/usr/share/fonts/opentype/inter/'
CSS = ''.join(f"@font-face{{font-family:I;src:url({f});font-weight:{w};font-style:{st}}}"
              for f, w, st in [('Inter-Regular.otf', 400, 'normal'), ('Inter-Bold.otf', 700, 'normal'),
                               ('Inter-SemiBold.otf', 600, 'normal'), ('Inter-Italic.otf', 400, 'italic'),
                               ('Inter-BoldItalic.otf', 700, 'italic')])
ARCH = pymupdf.Archive(FONTS)

def main(src, specf, out):
    T = runpy.run_path(specf)['T']
    d = pymupdf.open(src)
    jobs = {}
    used = set()
    for pn, p in enumerate(d):
        for b in p.get_text('dict')['blocks']:
            if b['type']: continue
            key = f'{pn}.{b["number"]}'
            if key not in T: continue
            used.add(key)
            v = T[key]; lines = b['lines']
            if isinstance(v, str): v = [v] + ['+'] * (len(lines) - 1)
            assert len(v) == len(lines), f'{key}: {len(v)} items for {len(lines)} lines'
            groups = []
            for item, ln in zip(v, lines):
                if item == '=': continue
                if item == '+': groups[-1][1].append(ln); continue
                groups.append([item, [ln]])
            for html, lns in groups:
                r = pymupdf.Rect(lns[0]['bbox'])
                for l in lns[1:]: r |= pymupdf.Rect(l['bbox'])
                sp = [s for l in lns for s in l['spans'] if s['text'].strip()]
                size = max(s['size'] for s in sp)
                col = '#%06x' % sp[0]['color']
                lh = (r.height / len(lns)) if len(lns) > 1 else size * 1.3
                jobs.setdefault(pn, []).append((r, html, size, col, lh, key))
    miss = set(T) - used
    if miss: print('NOT FOUND:', sorted(miss))
    for pn, js in jobs.items():
        p = d[pn]
        boxes = [pymupdf.Rect(x['rect']) for x in p.get_drawings() if x['rect'].width > 20 and x['rect'].height > 8]
        def room(r):
            # the smallest drawn box (card, cell, banner) around the text: the text may use its width
            c = [b for b in boxes if b.x0 - 2 <= r.x0 and b.x1 + 2 >= r.x1 and b.y0 - 2 <= r.y0 and b.y1 + 2 >= r.y1
                 and b.get_area() > r.get_area() * 1.1]
            return min(c, key=lambda b: b.get_area()) if c else None
        texts = [pymupdf.Rect(b[:4]) for b in p.get_text('blocks') if b[4].strip()] + [j[0] for j in js]
        def floor(r, c):
            # the text may also grow down to the box bottom, if nothing else is written below it in the box
            below = [t.y0 for t in texts if t.y0 > r.y1 - 1 and t.x1 > r.x0 and t.x0 < r.x1 and t.y0 < c.y1]
            return min(below) - 2 if below else c.y1 - 4
        for r, *_ in js:
            p.add_redact_annot(pymupdf.Rect(r.x0, r.y0 + 1, r.x1, r.y1 - 1), fill=False)
        p.apply_redactions(images=pymupdf.PDF_REDACT_IMAGE_NONE, graphics=pymupdf.PDF_REDACT_LINE_ART_NONE)
        for r, html, size, col, lh, key in js:
            al = 'left'
            if html.startswith('|c|'): al, html = 'center', html[3:]
            elif html.startswith('|r|'): al, html = 'right', html[3:]
            css = CSS + f"*{{font-family:I;font-size:{size:.2f}px;color:{col};line-height:{lh:.2f}px;margin:0;text-align:{al}}} b{{font-weight:700}} strong{{font-weight:600}}"
            mx = re.match(r'\|x=(\d+)\|', html)  # |x=N| = the text may run right up to x = N
            if mx: html = html[mx.end():]
            one = html.startswith('|1|')  # |1| = one line, may run a few points past the original end
            if one: html = html[3:]
            narrow = html.startswith('|n|')  # |n| = keep the original width (text before a blank line): shrink instead
            if narrow: html = html[3:]
            wide = html.startswith('|w|')  # |w| = may use the page width (titles on a picture banner)
            if wide: html = html[3:]
            c = room(r)
            x1 = max(r.x1 + 2, c.x1 - 5) if c else r.x1 + 2
            if wide: x1 = p.rect.width - 45
            if narrow: x1, c = r.x1 + 1, None
            if one: x1, c, narrow = r.x1 + 6, None, True
            if mx: x1 = float(mx.group(1))
            x0 = r.x0
            if al == 'center' and c: x0 = min(r.x0, c.x0 + 5)
            y1 = max(r.y1 + 6, floor(r, c)) if c and al == 'left' else r.y1 + 6
            if narrow: y1 = max(r.y1, r.y0 + lh) + 1.5  # one line only
            box = pymupdf.Rect(x0, r.y0 - 0.5, x1, y1)
            spare, scale = p.insert_htmlbox(box, html, css=css, archive=ARCH, scale_low=0.55)
            if spare < 0: print(f'DOES NOT FIT {key}: {html[:60]}')
            elif scale < 0.93: print(f'shrunk {scale:.2f} {key}: {html[:70]}')
    d.subset_fonts()
    d.save(out, garbage=4, deflate=True, use_objstms=True)

if __name__ == '__main__':
    main(*sys.argv[1:4])
