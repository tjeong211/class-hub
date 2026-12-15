"""List the text blocks of a PDF so each can be translated. Usage: python dump.py in.pdf > blocks.txt"""
import sys, pymupdf
d = pymupdf.open(sys.argv[1])
for pn, p in enumerate(d):
    for b in p.get_text('dict')['blocks']:
        if b['type']: continue
        out = []
        for ln in b['lines']:
            t = ''
            for s in ln['spans']:
                x = s['text']
                if not x.strip(): t += x; continue
                if s['flags'] & 1: x = f'^{x}^'             # superscript
                if s['flags'] & 16 or 'Bold' in s['font']: x = f'**{x}**'
                t += x
            out.append(t)
        sz = max(s['size'] for l in b['lines'] for s in l['spans'])
        x0, y0, x1, y1 = b['bbox']
        print(f'{pn}.{b["number"]} [{x0:.0f},{y0:.0f},{x1:.0f},{y1:.0f}] {sz:.1f} | ' + ' / '.join(out))
