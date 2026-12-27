#!/usr/bin/env python3
"""Erzeugt alle Geräusche und Musikstücke der Show rechnerisch, ohne fremde Samples.
   python3 tools/build-sound.py public/audio     (braucht numpy, scipy, ffmpeg)"""
import sys,os,subprocess
import numpy as np
from scipy.signal import butter,sosfilt,lfilter,fftconvolve
out=sys.argv[1];os.makedirs(out,exist_ok=True);SR=32000;R=np.random.default_rng(11)
T=lambda d:np.arange(int(d*SR))/SR
def bp(x,lo,hi,o=2): return sosfilt(butter(o,[lo,min(hi,SR/2-100)],'band',fs=SR,output='sos'),x)
def lp(x,f,o=2): return sosfilt(butter(o,f,'low',fs=SR,output='sos'),x)
def hp(x,f,o=2): return sosfilt(butter(o,f,'high',fs=SR,output='sos'),x)
def noise(d): return R.normal(size=int(d*SR))
def res(x,f,bw):
    r=np.exp(-np.pi*bw/SR);return lfilter([1-r],[1,-2*r*np.cos(2*np.pi*f/SR),r*r],x)
def env(d,a=.005,rel=.1,k=0):
    t=T(d);e=np.minimum(1,t/a)*np.minimum(1,np.maximum(0,(d-t)/rel));return e*np.exp(-k*t)
def room(sec,decay,sig=0): 
    n=int(sec*SR);l=R.normal(size=(2,n))*np.exp(-np.arange(n)/SR*decay);l=np.stack([lp(c,6500) for c in l]);return l/np.sqrt((l**2).sum(1,keepdims=True))
HALL=room(1.8,3.2);ROOM=room(.6,9)
def st(x,pan=0): return np.stack([x*np.cos((pan+1)*np.pi/4),x*np.sin((pan+1)*np.pi/4)])*1.2
def verb(x,ir=HALL,wet=.25):
    x=x if x.ndim==2 else st(x);return np.stack([np.concatenate([x[c],np.zeros(ir.shape[1])])+wet*np.pad(fftconvolve(x[c],ir[c]),(0,1))[:x.shape[1]+ir.shape[1]] for c in (0,1)])
class Mix:
    def __init__(s,d): s.b=np.zeros((2,int(d*SR)))
    def add(s,x,at=0,g=1,pan=0):
        x=x if x.ndim==2 else st(x,pan);i=int(at*SR);n=min(x.shape[1],s.b.shape[1]-i)
        if n>0: s.b[:,i:i+n]+=x[:,:n]*g
        return s
    def loop(s,L): n=int(L*SR);b=s.b[:,:n].copy();t=s.b[:,n:];b[:,:t.shape[1]]+=t[:,:n];return b
def save(name,x,peak=.85,loop=False,kb=96):
    x=x if x.ndim==2 else st(x);x=x/np.abs(x).max()*peak
    if loop: x=np.concatenate([x[:,-int(.25*SR):],x,x[:,:int(.25*SR)]],1)   # Rand für nahtlose Schleifen
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','libmp3lame','-b:a',f'{kb}k','-map_metadata','-1',f'{out}/{name}.mp3'],input=x.T.astype('<f4').tobytes(),check=True)
# ---------- Stimmen für das Publikum ----------
F={'u':(320,700,2300),'o':(450,850,2500),'a':(800,1250,2600),'e':(480,1900,2600),'i':(300,2200,2900)}
def voice(d,f0,vow,breath=.08,vib=5,female=False):
    n=int(d*SR);t=T(d);f=np.interp(np.linspace(0,1,n),np.linspace(0,1,len(f0)),f0)*(1+.012*np.sin(2*np.pi*vib*t+R.uniform(0,6))+.01*lp(R.normal(size=n),6)*20)
    ph=np.cumsum(f)/SR;src=2*(ph%1)-1+R.normal(size=n)*breath;src=lp(src,3800);k=1.17 if female else 1
    y=sum(res(src,fr*k,bw)*g for fr,bw,g in zip(F[vow],(90,110,170),(1,.7,.35)));return y/np.abs(y).max()
def crowd(d,count,make,spread=.25):
    m=Mix(d+2)
    for _ in range(count): m.add(make(),R.uniform(0,spread),R.uniform(.25,1),R.uniform(-1,1))
    return m.b
def claps(d,count,rate=4.6,fade=1.5):
    m=Mix(d+.5)
    kinds=[bp(noise(.03),R.uniform(700,1300),R.uniform(1900,3800))*np.exp(-T(.03)*R.uniform(130,260)) for _ in range(40)];kinds=[k/np.abs(k).max() for k in kinds]
    for _ in range(count):
        t=R.uniform(0,.5);end=d-R.uniform(0,fade);r=rate*R.uniform(.75,1.25);g=R.uniform(.15,1)**1.5;p=R.uniform(-1,1);k=kinds[R.integers(40)]
        while t<end: m.add(k,t,g*R.uniform(.7,1)*min(1,(end-t)*2+.2),p);t+=1/r*R.uniform(.88,1.12)
    return m.b
def whistle(): d=R.uniform(.5,.9);t=T(d);f=np.interp(t,[0,d*.3,d*.5,d],[1700,2700,2100,3000]);return np.sin(2*np.pi*np.cumsum(f)/SR)*env(d,.03,.1)*.5
def person(vow,lo,hi,shape,d):
    fem=R.random()<.45;b=R.uniform(lo,hi)*(1.75 if fem else 1);dd=d*R.uniform(.7,1.1);return voice(dd,[b*s for s in shape],vow,R.uniform(.05,.3),R.uniform(4,6.5),fem)*env(dd,R.uniform(.05,.2),R.uniform(.2,.5))
woo=lambda d=1.6:person('u',170,260,(1,1.5,1.75,1.6,1.1),d)
yeah=lambda d=1.3:person('a',130,210,(1.1,1.4,1.25,.95),d)
save('applause',verb(claps(4.2,90),HALL,.35));
big=Mix(9);big.add(claps(7,150,5.2,2.2));
for _ in range(34): big.add(woo(R.uniform(1,2.2)),R.uniform(0,4.5),R.uniform(.05,.22),R.uniform(-1,1))
for _ in range(26): big.add(yeah(),R.uniform(0,4),R.uniform(.05,.2),R.uniform(-1,1))
for _ in range(7): big.add(whistle(),R.uniform(.3,4.5),.1,R.uniform(-1,1))
save('ovation',verb(big.b,HALL,.4))
c=Mix(4.5);c.add(claps(3.2,60,5.5,1.2),0,.7)
for _ in range(38): c.add(yeah(1.4) if R.random()<.6 else woo(1.4),R.uniform(0,.5),R.uniform(.08,.3),R.uniform(-1,1))
save('cheer',verb(c.b,HALL,.4))
save('boo',verb(crowd(2.8,60,lambda:person('u',95,150,(1.12,1.05,1,.92,.8),2.6),.5),HALL,.4))
save('gasp',verb(crowd(1.6,46,lambda:person('o',120,190,(1,1.35,1.2,.95),1.2),.18),HALL,.4))
save('aww',verb(crowd(2,46,lambda:person('o',130,190,(1.35,1.3,1.05,.8),1.6),.3),HALL,.4))
def laugh():
    fem=R.random()<.5;b=R.uniform(130,200)*(1.7 if fem else 1);m=np.zeros(int(2.6*SR));t=0;k=R.integers(5,10)
    for j in range(k):
        d=.13;y=voice(d,[b*(1.35-.05*j),b*(1.05-.05*j)],'a' if fem else 'e',.35,5,fem)*env(d,.015,.06);i=int(t*SR);m[i:i+len(y)]+=y[:len(m)-i]*(1-.07*j);t+=R.uniform(.17,.23)
    return m
save('laugh',verb(crowd(2.4,34,laugh,.55),HALL,.35))
def babble(L):
    n=int(L*SR);b=R.uniform(95,150)*(1.7 if R.random()<.45 else 1);t=T(L);f=b*(1+.15*lp(R.normal(size=n),3)*25);src=2*((np.cumsum(f)/SR)%1)-1;y=np.zeros(n);p=0
    while p<n:
        k=int(R.uniform(.09,.24)*SR);v=F[list(F)[R.integers(5)]];seg=src[p:p+k];on=R.random()<.72
        if on and len(seg)>50: y[p:p+k]+=sum(res(seg,fr,110)*g for fr,g in zip(v,(1,.6,.3)))*np.hanning(len(seg))
        p+=k
    return y/np.abs(y).max()
m=Mix(12)
for _ in range(26): m.add(np.roll(babble(12),R.integers(12*SR)),0,R.uniform(.1,.6),R.uniform(-1,1))
w=verb(m.b,HALL,.7);L=12*SR;w2=w[:,:L].copy();w2[:,:w.shape[1]-L]+=w[:,L:];save('murmur',np.stack([lp(c,2200) for c in w2]),.5,True,64)
# ---------- Studiogeräusche ----------
def tone(f,d,k=6,h=(1,.5,.25,.12),a=.004): t=T(d);return sum(g*np.sin(2*np.pi*f*(i+1)*t) for i,g in enumerate(h))*env(d,a,.05,k)
def bell(f,d=1.6): t=T(d);return sum(g*np.sin(2*np.pi*f*r*t)*np.exp(-t*q) for r,g,q in ((1,1,3),(2.01,.6,4),(2.99,.35,6),(4.2,.2,9),(5.4,.12,12)))*env(d,.002,.1)
def boom(f=55,d=1.2): t=T(d);return np.sin(2*np.pi*(f*t+f*1.6/18*(1-np.exp(-t*18))))*np.exp(-t*4)*env(d,.002,.1)
def swoosh(d,lo,hi): 
    n=noise(d);t=T(d);y=np.zeros(len(n));k=24
    for i in range(k): c=lo*(hi/lo)**(i/(k-1));w=np.exp(-((t/d-i/(k-1))/.09)**2);y+=bp(n,c*.75,c*1.3,1)*w
    return y*np.sin(np.pi*t/d)**1.2
def saw(f,d,det=.004,cut=2200):
    t=T(d);return lp(sum(2*((f*(1+x)*t+R.random())%1)-1 for x in (-det,0,det))/3,cut)
for n,f in (('buzz-red',(233,277)),('buzz-blue',(311,392))): t=T(.75);save(n,verb(sum(np.sign(np.sin(2*np.pi*x*t))*.5+saw(x,.75) for x in f)*env(.75,.004,.12),ROOM,.25),.8)
save('lock',verb(boom(48)[:int(1.1*SR)]*1.1+np.pad(tone(587,.5,7)*.35+tone(880,.5,7)*.25,(0,int(.6*SR)))[:int(1.1*SR)],HALL,.3))
save('tick',tone(1900,.05,70,(1,.3))+bp(noise(.05),2500,6000)*np.exp(-T(.05)*180)*.4,.5)
save('tock',tone(1250,.06,60,(1,.3))+bp(noise(.06),1500,4000)*np.exp(-T(.06)*160)*.4,.5)
save('detent',bp(noise(.03),1800,5200)*np.exp(-T(.03)*260)+tone(320,.03,90)*.6,.5)
save('hover',tone(760,.07,40,(1,.1))*.6,.3)
save('click',bp(noise(.05),600,2600)*np.exp(-T(.05)*120)+tone(210,.05,60),.55)
save('flip',swoosh(.16,1200,5200)+np.pad(bp(noise(.03),900,3500)*np.exp(-T(.03)*150),(int(.1*SR),int(.03*SR)))[:int(.16*SR)]*1.2,.6)
save('pin',verb(boom(120,.25)+np.pad(tone(1400,.12,30),(0,int(.13*SR)))*.3,ROOM,.25),.7)
save('count',tone(980,.045,60,(1,.4)),.35)
save('whoosh',verb(swoosh(1.3,180,3800),HALL,.3),.6)
save('zoom',verb(swoosh(.7,300,5200),HALL,.2),.5)
x=Mix(1.8)
for i,f in enumerate((1319,1760,2093,2637)): x.add(bell(f,1.2),i*.05,.5,(-1)**i*.4)
x.add(bp(noise(.12),3000,9000)*np.exp(-T(.12)*40),.22,.8);save('register',verb(x.b,ROOM,.3),.7)
x=Mix(1.6);x.add(bell(784),0,.8,-.2).add(bell(1175),.11,.9,.2);save('right',verb(x.b,HALL,.25),.75)
t=T(.8);save('wrong',verb((saw(146,.8,.01,1400)+saw(155,.8,.01,1400))*env(.8,.01,.2),ROOM,.25),.7)
x=Mix(2.4)
for i,f in enumerate((294,277,262,247)): d=.34 if i<3 else 1.1;tt=T(d);y=saw(f,d,.003,900+600*0)*(1+.0)*env(d,.03,.08);y=y*(1+.35*np.sin(2*np.pi*5.5*tt)*(i==3));x.add(y,i*.36,.8)
save('fail',verb(x.b,ROOM,.3),.7)
x=Mix(3.4);tt=0
while tt<3.0: x.add(bp(noise(.09),160,900)*np.exp(-T(.09)*40),tt,.25+.75*(tt/3)**1.5,R.uniform(-.3,.3));tt+=.045*R.uniform(.85,1.1)
save('drumroll',verb(x.b,HALL,.3),.8)
def brass(f,d,cut=2600): t=T(d);o=np.minimum(1,t/.06);y=saw(f,d,.005,cut)*.7+saw(f*1.002,d,.007,900)*.5;return y*env(d,.02,.12)*(.7+.3*o)
def chord(fs,d,cut=2600): return sum(brass(f,d,cut) for f in fs)/len(fs)
N=lambda n:440*2**((n-69)/12)
def snare(d=.18): return (bp(noise(d),900,7000)*np.exp(-T(d)*24)+tone(190,d,28)*.5)
def kick(): return boom(52,.35)*np.exp(-T(.35)*4)
def hat(k=90): return hp(noise(.06),7000)*np.exp(-T(.06)*k)
def cym(d=2.5): return hp(noise(d),3500)*np.exp(-T(d)*1.8)
x=Mix(3.2);x.add(chord([N(n) for n in (50,57,62,65,69)],1.6,3200),0,1).add(boom(42,1.6),0,1).add(cym(2),0,.35);save('hit',verb(x.b,HALL,.35),.85)
x=Mix(1.6)
for i in range(3): x.add(boom(90,.5),i*.13,.8,(i-1)*.8).add(hp(noise(.5),1500)*np.exp(-T(.5)*9),i*.13+.01,.7,(i-1)*.8)
save('cannon',verb(x.b,HALL,.35),.85)
x=Mix(1.8);x.add(chord([N(n) for n in (62,66,69,74)],.16),0,.8).add(chord([N(n) for n in (62,66,69,74)],.9),.2,1).add(cym(1.4),.2,.25).add(kick(),.2,1);save('point',verb(x.b,HALL,.3),.75)
# ---------- Musik ----------
def bass(f,d): t=T(d);return lp(saw(f,d,.002,700)+np.sin(2*np.pi*f*t),900)*env(d,.006,.05,2)
def pluck(f,d=.5): return (saw(f,d,.006,3000)*np.exp(-T(d)*9))*env(d,.003,.08)
def pad(fs,d,cut=900): return sum(saw(f,d,.007,cut) for f in fs)/len(fs)*env(d,.4,.6)
# Titelmelodie, 15 s, passt auf die Kamerafahrt
b=60/126;x=Mix(19);prog=[(50,53,57),(46,50,53),(53,57,60),(48,52,55)];mel=[(0,74),(1.5,77),(2,76),(3,72),(4,74),(5.5,70),(6,72),(7,69),(8,69),(9.5,72),(10,77),(11,76),(12,76),(13,74),(14,72),(15,73)]
x.add(swoosh(1.9,150,5000),0,.5);o=1.9
for bar in range(7):
    ch=prog[bar%4] if bar<6 else (50,54,57);s=o+bar*4*b;last=bar==6
    if last: x.add(chord([N(n+12) for n in ch]+[N(n) for n in ch],2.6,3400),s,1).add(boom(40,1.8),s,1).add(cym(3),s,.4);break
    x.add(pad([N(n+12) for n in ch],4*b+.5,1500),s,.35)
    for k in range(8): x.add(bass(N(ch[0]-12+(12 if k%2 else 0)),b*.45),s+k*b/2,.8)
    for k in range(4):
        x.add(kick(),s+k*b,.95);x.add(hat(),s+k*b+b/2,.3,.3)
        if k%2: x.add(snare(),s+k*b,.55)
    for k in range(16): x.add(pluck(N(ch[(k*2)%3]+24+(12 if k%5==0 else 0)),.3),s+k*b/4,.16,np.sin(k)*.7)
    if bar%2==0:
        for (p,n) in mel[(bar//2%2)*8:(bar//2%2)*8+8] if bar<4 else mel[:8]: x.add(brass(N(n),b*.9,3000),s+(p%8)*b,.55,.1).add(brass(N(n-12),b*.9,1800),s+(p%8)*b,.3,-.2)
save('theme',verb(x.b,HALL,.22),.85,False,128)
def loop(name,bpm,bars,fill,peak=.6):
    b=60/bpm;L=bars*4*b;m=Mix(L+3);fill(m,b);y=verb(m.loop(L),HALL,.18);n=int(L*SR);z=y[:,:n].copy();z[:,:y.shape[1]-n]+=y[:,n:];save(name,z,peak,True,96);print(name,round(L,4))
def lobby(m,b):
    for bar,ch in enumerate([(50,53,57,60),(55,59,62,65),(48,52,55,59),(53,57,60,64)]*2):
        s=bar*4*b
        for k,p in enumerate((0,1.5,2.5,3)): m.add(bass(N(ch[0]-12+(7 if k==2 else 0)),b*.6),s+p*b,.8)
        for p in (.5,1.5,2.75,3.5): m.add(sum(pluck(N(n+12),.35) for n in ch)/4,s+p*b,.55,.25)
        for k in range(4): m.add(kick() if k%2==0 else snare(.14)*.7,s+k*b,.7);m.add(hat(),s+(k+.5)*b,.25,-.3);m.add(hat(140),s+(k+.75)*b,.12,.3)
        if bar%2: 
            for p,n in ((0,3),(.5,2),(1,1),(2,2)): m.add(bell(N(ch[n]+24),.7),s+p*b,.16,-.4)
def think(m,b):
    for bar,ch in enumerate([(50,57,60,65),(50,56,59,65),(48,55,58,63),(46,53,57,62)]*2):
        s=bar*4*b;m.add(pad([N(n) for n in ch],4*b+.4,750),s,.75)
        for k in range(8): m.add(bass(N(ch[0]-12),b*.3),s+k*b/2,.5 if k%2 else .8)
        for k in (0,): m.add(boom(46,.7),s+k*b,.8);m.add(boom(46,.4),s+(k+.35)*b,.45)
        for k in range(16): m.add(tone(N(ch[k%4]+24),.12,26,(1,.3)),s+k*b/4,.09 if k%4 else .16,np.sin(k*1.7)*.8)
        for k in range(4): m.add(hat(200),s+(k+.5)*b,.16,.4)
def tense(m,b):
    for bar,r in enumerate((50,51,50,53)):
        s=bar*4*b;m.add(pad([N(r),N(r+6),N(r+12)],4*b+.3,1100),s,.6)
        for k in range(16): m.add(bass(N(r-12+(1 if k%4==3 else 0)),b*.2),s+k*b/4,.75)
        for k in range(4): m.add(kick(),s+k*b,.9);m.add(tone(1700,.05,60),s+k*b,.25,.5);m.add(tone(1300,.05,60),s+(k+.5)*b,.2,-.5)
def deskloop(m,b):
    for bar,ch in enumerate([(45,48,52,55),(45,48,52,54),(41,45,48,52),(40,44,47,50)]*2):
        s=bar*4*b;walk=[ch[0],ch[1],ch[2],ch[1]+1]
        for k in range(4): m.add(bass(N(walk[k]-0),b*.8),s+k*b,.85);m.add(hat(60),s+k*b,.2,.3);m.add(hat(150),s+(k+.66)*b,.2,.3)
        for p in (.66,2.66): m.add(chord([N(n+12) for n in ch],.13,2400),s+p*b,.4,-.3)
        for k in (1,3): m.add(snare(.12),s+k*b,.35)
        if bar%2: m.add(brass(N(ch[3]+12),.2,2600),s+3*b,.3,.3)
loop('music-lobby',104,8,lobby);loop('music-think',92,8,think);loop('music-tense',126,4,tense,.65);loop('music-desk',132,8,deskloop)
x=Mix(13);b=60/132;mel=[(0,69,.5),(.5,69,.25),(.75,69,.25),(1,74,1),(2,78,1),(3,81,1.6),(4.75,78,.25),(5,81,2.4)]
for p,n,d in mel: x.add(brass(N(n),d*b+.05,3600),p*b,.8,.1).add(brass(N(n-5 if n!=74 else 69),d*b+.05,2600),p*b,.45,-.3)
s=8*b
for bar,ch in enumerate([(50,54,57,62),(55,59,62,67),(45,49,52,57),(50,54,57,62)]):
    q=s+bar*4*b*.75;x.add(chord([N(n+12) for n in ch],3*b if bar<3 else 3.2,3200),q,.9)
    for k in range(3 if bar<3 else 1): x.add(kick(),q+k*b,.9).add(snare(),q+k*b+b/2,.45)
    for k in range(12 if bar<3 else 24): x.add(bell(N(ch[k%4]+24+(12 if k%8>3 else 0)),.5),q+k*b/4,.13,np.sin(k)*.8)
x.add(cym(3),s,.4).add(cym(4),s+9*b,.5).add(boom(40,2),s+9*b,1)
save('fanfare',verb(x.b,HALL,.3),.88,False,128)
# Tomate trifft: feuchter Klatscher mit tiefem Schlag und ein paar Tropfen
x=Mix(.9);x.add(bp(noise(.22),250,2600)*np.exp(-T(.22)*26),0,1);x.add(boom(92,.3),0,.9);x.add(bp(noise(.3),900,5200)*np.exp(-T(.3)*14)*(.5+.5*np.sin(2*np.pi*31*T(.3))),.03,.45)
for i in range(6): d=.05;t=T(d);x.add(np.sin(2*np.pi*(420+R.uniform(0,500)+2600*t)*t)*np.exp(-t*60),.12+R.uniform(0,.38),.16,R.uniform(-.6,.6))
save('splat',verb(x.b,ROOM,.18),.8)
# Hammer des Notars: zwei trockene Holzschläge
def knock(g=1): t=T(.22);return (np.sin(2*np.pi*(185+90*np.exp(-t*70))*t)*np.exp(-t*30)+.55*np.sin(2*np.pi*640*t)*np.exp(-t*55)+.35*bp(noise(.22),900,4200)*np.exp(-t*90))*g
x=Mix(.9);x.add(knock(),0,1).add(knock(.8),.2,.8)
save('gavel',verb(x.b,ROOM,.22),.85)
