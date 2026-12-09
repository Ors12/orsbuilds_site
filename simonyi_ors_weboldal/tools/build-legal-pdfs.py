#!/usr/bin/env python3
"""Az ÁSZF-oldalból tiszta, letölthető PDF-eket készít (public/aszf.pdf, public/elallasi-nyilatkozat.pdf).
Futtatás a projekt gyökeréből: python3 tools/build-legal-pdfs.py  (Playwright + Chromium kell)."""
import re, os, tempfile
from playwright.sync_api import sync_playwright

src = open('public/aszf.html', encoding='utf-8').read()
m = re.search(r'<section class="wrap legal-page">(.*?)</div></section></main>', src, re.S)
body = m.group(1)
body = re.sub(r'<p class="legal-download">.*?</p>', '', body, flags=re.S)
body = re.sub(r'<div class="page-head">.*?</div>(?=\s*<)', '', body, count=1, flags=re.S)
intro = re.search(r'<div class="page-head">.*?</div>', m.group(1), re.S)
head_p = re.search(r'<p>(.*?)</p>', intro.group(0), re.S).group(1) if intro else ''
mel = re.search(r'<section id="melleklet">.*?</section>', body, re.S).group(0)
main_body = body.replace(mel, '')

CSS = '''body{font:11pt/1.5 "Liberation Serif","Times New Roman",serif;color:#111}
h1{font-size:19pt;margin:0 0 4pt} h2{font-size:12.5pt;margin:16pt 0 4pt;break-after:avoid} p,li{margin:4pt 0}
table{border-collapse:collapse;width:100%;margin:6pt 0} th,td{border:1px solid #999;padding:4pt 6pt;text-align:left;vertical-align:top;font-size:10.5pt} th{width:32%;background:#f2f2f2}
a{color:#111;text-decoration:none} ol,ul{padding-left:18pt} .legal-form p{margin:9pt 0} .toc,nav{display:none}
section{break-inside:auto}'''
def doc(title, inner): return f'<!doctype html><html lang="hu"><meta charset="utf-8"><title>{title}</title><style>{CSS}</style><body>{inner}</body></html>'
aszf = doc('Általános Szerződési Feltételek', f'<h1>Általános Szerződési Feltételek</h1><p>{head_p}</p>{main_body}{mel}')
nyil = doc('Elállási nyilatkozat (minta)', mel.replace('<h2>', '<h1>').replace('</h2>', '</h1>'))
foot = '<div style="font-size:8px;width:100%;text-align:center;color:#666">Simonyi Attila Örs · info.orsdigital@gmail.com · <span class="pageNumber"></span>/<span class="totalPages"></span></div>'
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page()
    for name, html, mg in (('aszf', aszf, '18mm'), ('elallasi-nyilatkozat', nyil, '22mm')):
        f = os.path.join(tempfile.mkdtemp(), name + '.html'); open(f, 'w', encoding='utf-8').write(html)
        pg.goto('file://' + f)
        pg.pdf(path=f'public/{name}.pdf', format='A4', margin={'top': mg, 'bottom': mg, 'left': '18mm', 'right': '18mm'}, display_header_footer=True, header_template='<span></span>', footer_template=foot)
    b.close()
