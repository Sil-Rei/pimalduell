#!/usr/bin/env python3
"""Fotografiert die zwölf Figuren für die Lobby nach public/media/figuren.webp (6 mal 2 Bilder zu 200 Pixeln).
   Neu laufen lassen, wenn sich PLAYERS in public/js/lowpoly.mjs ändert.    (braucht playwright, Chrome und einen laufenden Server)
   python3 tools/build-portraits.py http://127.0.0.1:8080 public/media/figuren.webp"""
import sys,base64
from playwright.sync_api import sync_playwright
JS="""async()=>{const T=await import('/vendor/three.min.js'),P=await import('/js/people.mjs'),L=await import('/js/lowpoly.mjs'),N=200,c=document.createElement('canvas');
const r=new T.WebGLRenderer({canvas:c,antialias:true,alpha:true,preserveDrawingBuffer:true});r.setPixelRatio(1);r.setSize(N*3,N*3,false);r.toneMapping=T.NeutralToneMapping;r.setClearColor(0,0);
const s=new T.Scene();s.add(new T.HemisphereLight('#efeaff','#6a58a8',2));for(const [k,x,y,z,n] of [['#fff3e0',1.6,2.8,3.4,2.5],['#b9a4ff',-3,2.2,-2,2.2]]){const d=new T.DirectionalLight(k,n);d.position.set(x,y,z);d.target.position.set(0,1.5,0);s.add(d,d.target);}
const out=document.createElement('canvas');out.width=N*6;out.height=N*2;const g=out.getContext('2d');g.imageSmoothingQuality='high';
L.PLAYERS.forEach((spec,i)=>{const f=P.makeFigure({...spec,seed:2+i*3},P.STAND);for(let k=0;k<30;k++)f.update(.05,.4,{head:[-.03,.1,0]},0,.7);s.add(f.root);const cam=new T.PerspectiveCamera(27,1,.05,20);cam.position.set(.34,1.62,1.62);cam.lookAt(0,1.545,0);r.render(s,cam);g.drawImage(c,i%6*N,Math.floor(i/6)*N,N,N);s.remove(f.root);});
return out.toDataURL('image/webp',.86);}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=b.new_page();pg.goto(sys.argv[1]);d=pg.evaluate(JS);open(sys.argv[2],'wb').write(base64.b64decode(d.split(',')[1]));b.close()
