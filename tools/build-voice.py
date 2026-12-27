#!/usr/bin/env python3
"""Rendert alle Sprechtexte zu MP3 und packt sie nach voice/.

  pip install sherpa-onnx==1.12.40 numpy scipy   (dazu ffmpeg)
  node tools/voice-lines.js > lines.json
  python3 tools/build-voice.py lines.json <Ordner mit den Stimmen> voice/

Stimmen (alle CC0): vits-piper-de_DE-thorsten-high, -thorsten_emotional-medium, -kerstin-low
von github.com/k2-fsa/sherpa-onnx/releases/tag/tts-models. Schon gerenderte Texte werden wiederverwendet.
"""
import sys,os,re,json,glob,hashlib,subprocess
import numpy as np, sherpa_onnx
from scipy.signal import resample_poly, fftconvolve
from fractions import Fraction
src,models,out=sys.argv[1:4]
cache=os.path.join(os.path.dirname(os.path.abspath(src)),'clips');os.makedirs(cache,exist_ok=True);os.makedirs(out,exist_ok=True)
EMO=['amused','angry','disgusted','drunk','neutral','sleepy','surprised','whisper']
def load(name,ns,nw):
    d=glob.glob(f'{models}/{name}/*/')[0]
    return sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(vits=sherpa_onnx.OfflineTtsVitsModelConfig(model=glob.glob(d+'*.onnx')[0],tokens=d+'tokens.txt',data_dir=d+'espeak-ng-data',noise_scale=ns,noise_scale_w=nw),num_threads=2)))
loaded={}
def tts(kind):
    if kind not in loaded: loaded[kind]=load(*{'host':('vits-piper-de_DE-thorsten-high',.7,.8),'emo':('vits-piper-de_DE-thorsten_emotional-medium',.8,.9),'kerstin':('vits-piper-de_DE-kerstin-low',.75,.85)}[kind])
    return loaded[kind]
ones='null ein zwei drei vier fünf sechs sieben acht neun zehn elf zwölf dreizehn vierzehn fünfzehn sechzehn siebzehn achtzehn neunzehn'.split()
tens=['','','zwanzig','dreißig','vierzig','fünfzig','sechzig','siebzig','achtzig','neunzig']
def small(n):
    s=''
    if n>=100: s+=ones[n//100]+'hundert';n%=100
    if n>=20: s+=(ones[n%10]+'und' if n%10 else '')+tens[n//10]
    elif n: s+=ones[n]
    return s
def whole(n,last='eins'):
    if n==0: return 'null'
    parts=[]
    for size,sing,plur in ((10**12,'eine Billion','Billionen'),(10**9,'eine Milliarde','Milliarden'),(10**6,'eine Million','Millionen')):
        if n>=size: k=n//size;n%=size;parts.append(sing if k==1 else small(k)+' '+plur)
    w=''
    if n>=1000: w+=small(n//1000)+'tausend';n%=1000
    if n: w+=small(n)
    if w: parts.append(w)
    s=' '.join(parts)
    return s[:-3]+last if s.endswith('ein') else s
def number(x,last='eins'):
    s=repr(x) if isinstance(x,int) else np.format_float_positional(x,trim='-')
    a,_,b=s.partition('.')
    return whole(int(a),last) if not b else whole(int(a))+' Komma '+' '.join('null eins zwei drei vier fünf sechs sieben acht neun'.split()[int(c)] for c in b)
def year(n): return small(n//100)+'hundert'+small(n%100) if 1100<=n<2000 else whole(n)
# Fremde Namen in deutsche Lautschrift übersetzen, siehe aussprache.txt
SAY=dict(l.split('=',1) for l in open(os.path.join(os.path.dirname(os.path.abspath(globals().get('__file__','.'))),'aussprache.txt'),encoding='utf-8').read().split('\n') if '=' in l and not l.startswith('#'))
SAY_RE=re.compile(r'(?<![\wäöüÄÖÜß])(?:'+'|'.join(re.escape(k) for k in sorted(SAY,key=len,reverse=True))+r')(?![\wäöüÄÖÜß])')
def spoken(t):
    if isinstance(t,dict):
        n=t['n'];n=int(n) if float(n).is_integer() else n
        if t['year']: return 'Es war das Jahr '+year(n)+'.'
        u=t['unit'];one=n==1
        fem=u in('Milliarde','Million');last='ein'
        if one: u={'Beine':'Bein','Herzen':'Herz','Tage':'Tag','Tonnen':'Tonne'}.get(u,u);last='eine' if u=='Tonne' else 'ein'
        return 'Richtig sind '+number(n,last)+' '+u+'.'
    t=t.replace('90×200','neunzig mal zweihundert').replace('2×4','zwei mal vier').replace('neundreiviertel','neun drei viertel').replace('1. FC','Erster FC')
    # Kürzel wie „KA wie Karlsruhe“ werden buchstabiert.
    t=re.sub(r'^([A-ZÄÖÜ]{1,3}) wie ',lambda m:', '.join({'Ä':'Äh','Ö':'Öh','Ü':'Üh'}.get(c,c) for c in m[1])+', wie ',t)
    t=SAY_RE.sub(lambda m:SAY[m[0]],t)
    t=re.sub(r'(?<=\d)\.(?=\d{3})','',t)
    t=re.sub(r'/[lL]\b',' pro Liter',t);t=re.sub(r'(?<=\d) g\b',' Gramm',t);t=re.sub(r'\b1-(?=[A-Z])','Ein-',t);t=re.sub(r'(?<=\d)-(?=[A-ZÄÖÜa-z])',' ',t).replace(' à ',' zu je ')
    t=re.sub(r'\b(1[1-9]\d\d)\b(?! (?:PS|Stück|US|Euro|Kalorien|Meter|Quadrat|Kilo|kg|m\b))',lambda m:year(int(m[1])),t)
    t=re.sub(r'\d+,\d+',lambda m:number(float(m[0].replace(',','.'))),t)
    t=re.sub(r'\b\d+\b(?!\.)',lambda m:whole(int(m[0])),t)
    for a,b in (('km/h','Kilometer pro Stunde'),(' kg',' Kilogramm'),(' cm',' Zentimeter'),(' GB',' Gigabyte'),(' KB',' Kilobyte'),(' MB',' Megabyte'),('iPhone','Eifohn'),('iPad','Eipäd'),('iPod','Eipod'),('Game Boy','Gehmboi'),('PlayStation','Plehstehschen'),('Minecraft','Meinkraft'),('Digga','Digger'),('cringe','krinsch'),('Clip ','Klipp '),('clip ','klipp '),('Skill Issue','Skill Ischu'),('AFK','A F K'),('GG!','Dschi Dschi!'),('Bro ','Broh '),('cheatet','tschietet'),('Chat','Tschätt'),('Champion','Tschämpien'),('Move','Muhf'),('move','muhf'),('US-','U S '),('NASA','Nasa'),('%',' Prozent'),('²',' Quadrat')): t=t.replace(a,b)
    return t
def trim(x,sr):
    e=np.abs(x);th=max(.012,e.max()*.02);i=np.where(e>th)[0]
    return x[max(0,i[0]-int(.03*sr)):min(len(x),i[-1]+int(.12*sr))] if len(i) else x
rng=np.random.default_rng(7);ir=rng.normal(size=int(22050*.5))*np.exp(-np.arange(int(22050*.5))/22050*9);ir/=np.sqrt((ir**2).sum())
def render(e):
    v,text=e['voice'],spoken(e['text'])
    if v=='host': a=tts('host').generate(text,sid=0,speed=1.04)
    elif v=='kerstin': a=tts('kerstin').generate(text,sid=0,speed=1.0)
    else: a=tts('emo').generate(text,sid=EMO.index(v),speed=1.0)
    x=np.array(a.samples,dtype=np.float32);sr=a.sample_rate
    if v!='host':
        # Jede Zuschauerstimme bekommt eine eigene Tonhöhe und etwas Saalhall.
        p={'amused':1.09,'angry':.95,'disgusted':1.04,'drunk':.9,'neutral':.98,'sleepy':.93,'surprised':1.13,'whisper':1.0,'kerstin':1.05}[v]*(1+((int(hashlib.md5(e['key'].encode()).hexdigest(),16)%9)-4)/100)
        f=Fraction(22050/(sr*p)).limit_denominator(60);x=resample_poly(x,f.numerator,f.denominator);sr=22050
        x=trim(x,sr);x=np.concatenate([x,np.zeros(int(.35*sr))]);x=x+fftconvolve(x,ir)[:len(x)]*.16
    else: x=trim(x,sr)
    act=x[np.abs(x)>.02];rms=np.sqrt((act**2).mean()) if len(act) else .1
    x=np.tanh(x*(.17 if v=='host' else .15)/rms*1.0)
    return (np.clip(x,-.98,.98)*32767).astype('<i2').tobytes(),sr
lines=json.load(open(src));order=sorted(lines,key=lambda e:(e['voice']=='host' and not e['key'].startswith('h-'),0))
for i,e in enumerate(order):
    h=hashlib.sha1(('v1'+e['voice']+spoken(e['text'])+(e['key'] if e['voice']!='host' else '')).encode()).hexdigest();e['file']=f'{cache}/{h}.mp3'
    if os.path.exists(e['file']): continue
    pcm,sr=render(e)
    subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar',str(sr),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','40k','-map_metadata','-1','-write_xing','0','-id3v2_version','0',e['file']+'.part.mp3'],input=pcm,check=True)
    os.replace(e['file']+'.part.mp3',e['file'])
    if i%100==0: print(i,len(order),flush=True)
index,pack,buf={},0,bytearray()
def flush():
    global pack,buf
    if buf: open(f'{out}/pack-{pack}.bin','wb').write(buf);pack+=1;buf=bytearray()
for e in lines:
    d=open(e['file'],'rb').read()
    if len(buf)+len(d)>8_000_000: flush()
    index[e['key']]=[pack,len(buf),len(d)];buf+=d
flush();json.dump(index,open(f'{out}/index.json','w'),separators=(',',':'))
print('fertig',len(index),'Aufnahmen,',pack,'Pakete')
