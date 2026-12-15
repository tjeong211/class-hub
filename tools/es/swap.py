"""Make a Spanish copy of an English PDF by swapping the text in place (figures, lines and boxes stay).
Usage: python swap.py in.pdf spec.py out.pdf
spec.py defines T = {'page.block': value}. value:
  'html'                      replace the whole block (all its lines) with this text
  ['=', 'html', '+', ...]     one item per line: '=' keep the line, '+' join this line to the item before
  None                        text hidden under a patch in the original: leave it, and do not count it as in the way
A text may start with |c| (center) or |r| (right). <b>, <i>, <sup> work. Blocks not in T are kept.
Prints every text that had to shrink, so it can be made shorter."""
import re, sys, runpy, pymupdf

FONTS = '/usr/share/fonts/opentype/inter/'
# MuPDF picks one face per family for any bold weight, so each weight gets its own family name
CSS = ''.join(f"@font-face{{font-family:{fam};src:url({f});font-weight:{w};font-style:{st}}}"
              for fam, f, w, st in [('I', 'Inter-Regular.otf', 'normal', 'normal'), ('I', 'Inter-Italic.otf', 'normal', 'italic'),
                                    ('IB', 'Inter-Bold.otf', 'bold', 'normal'), ('IB', 'Inter-BoldItalic.otf', 'bold', 'italic'),
                                    ('IS', 'Inter-SemiBold.otf', 'bold', 'normal'), ('IS', 'Inter-SemiBoldItalic.otf', 'bold', 'italic')])
ARCH = pymupdf.Archive(FONTS)

def main(src, specf, out):
    T = runpy.run_path(specf)['T']
    d = pymupdf.open(src)
    jobs = {}
    used = set()
    hidden = {}  # page -> numbers of the text blocks hidden under patches
    for pn, p in enumerate(d):
        for b in p.get_text('rawdict')['blocks']:
            if b['type']: continue
            for l_ in b['lines']:
                for s_ in l_['spans']: s_['text'] = ''.join(c['c'] for c in s_['chars'])
            key = f'{pn}.{b["number"]}'
            if key not in T: continue
            used.add(key)
            v = T[key]; lines = b['lines']
            if v is None: hidden.setdefault(pn, set()).add(b['number']); continue
            if isinstance(v, str): v = [v] + ['+'] * (len(lines) - 1)
            assert len(v) == len(lines), f'{key}: {len(v)} items for {len(lines)} lines'
            groups = []
            for item, ln in zip(v, lines):
                if isinstance(item, list):
                    # [(old, new), ...]: swap only these words of the line; the rest (a fraction…) stays put
                    text, rects = '', []
                    for s_ in ln['spans']:  # one box per character, so only the swapped words are wiped
                        text += s_['text']; rects += [pymupdf.Rect(c['bbox']) for c in s_['chars']]
                    for old, new, *al in item:
                        i = text.index(old)
                        r = pymupdf.Rect(rects[i])
                        for q in rects[i:i + len(old)]: r |= q
                        sp = [s_ for s_ in ln['spans'] if s_['text'].strip() and pymupdf.Rect(s_['bbox']).intersects(r)]
                        al = al[0] if al else ''
                        a = ('|r|' if 'r' in al else '|c|' if 'c' in al else '') + '|n|' + ('|L|' if 'L' in al else '') + ('|R|' if 'R' in al else '')
                        jobs.setdefault(pn, []).append((r, a + new, max(s_['size'] for s_ in sp), '#%06x' % sp[0]['color'],
                                                        sp[0]['size'] * 1.3, key))
                    continue
                if item == '=': continue
                if item == '+': groups[-1][1].append(ln); continue
                groups.append([item, [ln]])
            for html, lns in groups:
                r = pymupdf.Rect(lns[0]['bbox'])
                for l in lns[1:]: r |= pymupdf.Rect(l['bbox'])
                sp = [s for l in lns for s in l['spans'] if s['text'].strip()]
                size = max(s['size'] for s in sp)
                col = '#%06x' % sp[0]['color']
                ys = sorted(l['bbox'][1] for l in lns)  # lines side by side (within 3pt) count once
                rows = 1 + sum(1 for a, b_ in zip(ys, ys[1:]) if b_ - a > 3)
                lh = (r.height / rows) if rows > 1 else size * 1.3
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
        gone = [j[0] for j in js if not j[1]]  # text swapped for nothing: not in the way of its neighbours
        hid = hidden.get(pn, set())
        lines_ = [pymupdf.Rect(l['bbox']) for b in p.get_text('dict')['blocks'] if b['type'] == 0 and b['number'] not in hid
                  for l in b['lines'] if ''.join(s['text'] for s in l['spans']).strip()
                  and not any(pymupdf.Rect(l['bbox']).intersects(g) for g in gone)]
        texts = lines_ + [j[0] for j in js if j[1]]
        drawn = [pymupdf.Rect(x['rect']) for x in p.get_drawings()]
        def floor(r, c, x1):
            # the text may grow down to whatever is drawn or written below it (or the box bottom)
            below = [t.y0 for t in texts + drawn if t.y0 > r.y1 - 1 and t.x1 > r.x0 and t.x0 < x1]
            lim = c.y1 - 4 if c else p.rect.height - 40
            return min([lim] + [y - 2 for y in below])
        def right(r, y1):
            # the text may grow right up to the first thing drawn or written beside it
            beside = [t.x0 for t in texts + drawn if t.x0 >= r.x1 - 1 and t.y0 < y1 and t.y1 > r.y0 + 1
                      and not (t.width < 3 and t.height < 3)]
            return min(beside) - 4 if beside else p.rect.width - 45
        def left(r, y1):
            beside = [t.x1 for t in texts + drawn if t.x1 <= r.x0 + 1 and t.y0 < y1 and t.y1 > r.y0 + 1
                      and not (t.width < 3 and t.height < 3)]
            return max(beside) + 4 if beside else 45
        # |e| = also wipe the blank lines drawn under this text (the text brings its own ____ blanks)
        erase = [r for r, html, *_ in js if '|e|' in html[:12]]
        if erase:
            for r in erase:
                # only the thin blank lines just under the text (never a card or table border)
                for q in drawn:
                    if q.height < 2.5 and r.y1 - 3 <= q.y0 <= r.y1 + 5 and q.x0 >= r.x0 - 2 and q.x0 < r.x1 + 40 and q.width < 200:
                        p.add_redact_annot(pymupdf.Rect(q.x0 - 1, q.y0 - 1, q.x1 + 1, q.y1 + 1))
            p.apply_redactions(images=pymupdf.PDF_REDACT_IMAGE_NONE, graphics=pymupdf.PDF_REDACT_LINE_ART_REMOVE_IF_COVERED,
                               text=pymupdf.PDF_REDACT_TEXT_NONE)
            drawn[:] = [pymupdf.Rect(x['rect']) for x in p.get_drawings()]
        for r, *_ in js:
            p.add_redact_annot(pymupdf.Rect(r.x0, r.y0 + 1, r.x1, r.y1 - 1), fill=False)
        p.apply_redactions(images=pymupdf.PDF_REDACT_IMAGE_NONE, graphics=pymupdf.PDF_REDACT_LINE_ART_NONE)
        for r, html, size, col, lh, key in js:
            al = 'left'
            html = html.replace('|e|', '', 1)
            if html.startswith('|c|'): al, html = 'center', html[3:]
            elif html.startswith('|r|'): al, html = 'right', html[3:]
            css = CSS + f"body{{font-family:I}} *{{font-size:{size:.2f}px;color:{col};line-height:{lh:.2f}px;margin:0;text-align:{al}}} body{{padding-top:3px}} b{{font-family:IB;font-weight:bold}} strong{{font-family:IS;font-weight:bold}} b strong,strong b{{font-family:IB}}"
            mx = re.match(r'\|x=(\d+)\|', html)  # |x=N| = the text may run right up to x = N
            if mx: html = html[mx.end():]
            one = html.startswith('|1|')  # |1| = one line, may run a few points past the original end
            if one: html = html[3:]
            narrow = html.startswith('|n|')  # |n| = keep the original width (text before a blank line): shrink instead
            if narrow: html = html[3:]
            growl = html.startswith('|L|')  # |L| / |R| = may grow left / right into free room
            if growl: html = html[3:]
            growr = html.startswith('|R|')
            if growr: html = html[3:]
            wide = html.startswith('|w|')  # |w| = may use the page width (titles on a picture banner)
            if wide: html = html[3:]
            c = room(r)
            x1 = max(r.x1 + 2, min(c.x1 - 5 if c else 9999, right(r, r.y1 + 3)))
            if not c: x1 = min(x1, max(r.x1 + 2, p.rect.width - 64))  # free text keeps off the cut line
            if wide: x1 = p.rect.width - 45
            if narrow: x1, c = r.x1 + 1, None
            if one: x1, c, narrow = r.x1 + 6, None, True
            if mx: x1 = float(mx.group(1))
            x0 = r.x0
            if growl: x0 = min(x0, left(r, r.y1 + 1))
            if growr: x1 = max(x1, right(r, r.y1 + 1))
            if al == 'center' and c: x0 = min(r.x0, c.x0 + 5)
            if al == 'center' and not wide and not mx and not narrow:
                # stay centred on the original text, as wide as the free room on both sides allows
                cx = (r.x0 + r.x1) / 2
                hw = max(r.width / 2 + 1, min(cx - max(x0, left(r, r.y1 + 3)), min(x1, right(r, r.y1 + 3)) - cx))
                x0, x1 = cx - hw, cx + hw
            y1 = max(r.y1 + 6, floor(r, c, x1)) if al == 'left' else r.y1 + 6
            if al == 'left' and not wide: x1 = max(r.x1 + 2, min(x1, right(r, y1)))
            if narrow: y1 = max(r.y1, r.y0 + lh) + 1.5  # one line only
            box = pymupdf.Rect(x0, r.y0 - 3.5, x1, y1)  # 3px of top padding below keeps ² and accents from being clipped
            spare, scale = p.insert_htmlbox(box, html, css=css, archive=ARCH, scale_low=0.55)
            if spare < 0: print(f'DOES NOT FIT {key}: {html[:60]}')
            elif scale < 0.93: print(f'shrunk {scale:.2f} {key}: {html[:70]}')
    d.subset_fonts()
    d.save(out, garbage=4, deflate=True, use_objstms=True)

if __name__ == '__main__':
    main(*sys.argv[1:4])
