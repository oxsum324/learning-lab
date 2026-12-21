"""Render only verified MOEX papers. Usage: python scripts/render-exams.py <source folder> <review folder>."""
import hashlib
import json
import pathlib
import re
import sys
import fitz
import numpy as np
from PIL import Image, ImageDraw

source=pathlib.Path(sys.argv[1])
out=pathlib.Path(sys.argv[2])
out.mkdir(parents=True,exist_ok=True)
catalog=json.loads((source/"蒐集紀錄.json").read_text(encoding="utf-8-sig"))['results']
def sha(data):
    return hashlib.sha256(data).hexdigest()
report=[]
pages=[]
for i,r in enumerate(catalog):
    year=r['year']
    code=r['subject_code']
    assert re.fullmatch(r'03\d{2}',code) and 105<=year<=115
    name=f"{year}-{code}"
    pdf=source/r['folder']/f"{year}_{code}.pdf"
    assert sha(pdf.read_bytes())==r['pdf_sha256']
    doc=fitz.open(pdf)
    assert len(doc)==r["page_count"]
    group=dict(year=year,subject=code,url=r['url'],sha256=r["pdf_sha256"],pages=[])
    report.append(group)
    for k,page in enumerate(doc,1):
        scale=1750/page.rect.width
        pix=page.get_pixmap(matrix=fitz.Matrix(scale,scale),alpha=False,annots=False)
        img=Image.frombytes('RGB',(pix.width,pix.height),pix.samples)
        file=out/f'{name}-{k}.webp'
        img.save(file,lossless=True,method=4)
        for quality in range(91, 25, -7):
            if file.stat().st_size <= 350000:
                break
            img.save(file,quality=quality,method=5)
        gray=np.asarray(img.convert("L"))
        ink=gray<210
        w,h=img.size
        col=np.flatnonzero(ink.sum(axis=0)>1)
        # Row coordinates measured in thousandths of the full page height.
        starts=[]
        for b in page.get_text('dict',flags=0)['blocks']:
            for line in b.get('lines',[]):
                s=''.join(sp['text'] for sp in line['spans']).strip()
                x,y,_,_=line['bbox']
                if x<page.rect.width*.21 and (s[:1] in '一二三四五' or year==109 and len(s)>6):
                    starts.append([round(1000*y/page.rect.height),s[:7]])
        group['pages'].append(dict(file=file.name,sha256=sha(file.read_bytes()),size=file.stat().st_size,w=w,h=h,left=int(col[0]),right=int(col[-1]),starts=starts))
        pages.append((i,name,k,img.resize((288,406),Image.Resampling.LANCZOS)))
(out/'index.json').write_text(json.dumps(report,ensure_ascii=False),encoding='utf-8')
for section in range(5):
    subset=[t for t in pages if t[0]//(len(catalog)//5)==section]
    for n in range(0,len(subset),12):
        sheet=Image.new("RGB",(4*318,3*440),"#e7edee")
        draw=ImageDraw.Draw(sheet)
        for j,(i,name,k,img) in enumerate(subset[n:n+12]):
            x=j%4*318;y=j//4*440
            sheet.paste(img,(x+27,y+23))
            draw.text((x+30,y+3),f"{i}: {name} p{k}",fill="#124858")
            for a in range(1,10):
                z=y+23+round(406*a/10)
                draw.text((x,z-6),str(a*100),fill="#125888")
                draw.line((x+22,z,x+29,z),fill="#125888")
        sheet.save(out/f'grid-{section}-{n//12}.png')
print(len(pages),sum(p['size'] for r in report for p in r['pages']),max(p['size'] for r in report for p in r['pages']))
