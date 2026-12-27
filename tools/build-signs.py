#!/usr/bin/env python3
"""Baut sign-art.json: Flaggen (flag-icons, MIT) und Buchstabenformen für die Kennzeichen (Barlow Condensed und Noto Sans, beide SIL Open Font License).
   python3 tools/build-signs.py <node_modules mit flag-icons und @fontsource/*> <Ordner mit svgo-verkleinerten Flaggen> sign-art.json    (braucht fonttools, brotli)"""
import sys,json,re,glob,os
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
mods,flags,out=sys.argv[1:4]
def glyphs(files,chars):
    r={}
    for f in files:
        font=TTFont(f);cmap=font.getBestCmap();gs=font.getGlyphSet();k=1000/font['head'].unitsPerEm
        for c in chars:
            if c in r or ord(c) not in cmap: continue
            pen=SVGPathPen(gs,ntos=lambda v:str(round(v)));gs[cmap[ord(c)]].draw(TransformPen(pen,(k,0,0,-k,0,0)));r[c]=[round(gs[cmap[ord(c)]].width*k),pen.getCommands()]
    missing=[c for c in chars if c not in r];assert not missing,missing;return r
latin='ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÜabcdefghijklmnopqrstuvwxyz0123456789 .,-·’?'
b=lambda w:glob.glob(f'{mods}/@fontsource/barlow-condensed/files/barlow-condensed-latin-{w}-normal.woff2')
asia=lambda n:sorted(glob.glob(f'{mods}/@fontsource/noto-sans-{n}/files/*-[0-9]*-500-normal.woff2'))+sorted(glob.glob(f'{mods}/@fontsource/noto-sans-{n}/files/*-500-normal.woff2'))
art={'glyphs':{'plate':glyphs(b(600),latin),'cjk':{**glyphs(asia('jp'),'品川さ'),**glyphs(asia('sc'),'京'),**glyphs(asia('kr'),'가')}},'flags':{}}
for f in sorted(glob.glob(f'{flags}/??.svg')): art['flags'][os.path.basename(f)[:2]]=open(f,encoding='utf-8').read()
json.dump(art,open(out,'w'),ensure_ascii=False,separators=(',',':'));print(len(art['flags']),'Flaggen',os.path.getsize(out)//1024,'KB')
