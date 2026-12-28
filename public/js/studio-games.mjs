import {run,frames,countdown} from './run.mjs';
import * as audio from './audio.mjs';

export function mountDictation(el,s,submit,draft){
 el.innerHTML='<form class="dict"><div class="deck"><div class="cassette"><i></i><b></b><i></i></div><div><h1>Diktat</h1><p>Großschreibung und Satzzeichen zählen.</p></div><button type="button" class="go">▶ Noch mal hören</button></div><label>Dein Satz<input id="field" placeholder="Genau hinhören …" required maxlength="160" spellcheck="false" autocomplete="off" autocorrect="off"></label><button class="go">Einloggen ↵</button></form>';
 const field=el.querySelector('input'),button=el.querySelector('button');
 field.value=s.myDraft?.guess??'';
 field.oninput=()=>draft(field.value.trim()||null);
 const playLabel='▶ Noch mal hören';
 let recording,source,request=0,paused=Boolean(s.frozen),closed=false;
 function stop(){
  request++;
  if(source){source.onended=null;source.stop();source=null}
  el.classList.remove('spin');
 }
 async function listen(){
  if(paused||closed)return;
  stop();
  const turn=request;
  audio.unlock();
  button.textContent=playLabel;
  if(document.getElementById('mixer')?.hidden)field.focus({preventScroll:true});
  try{
   recording??=audio.loadDictation(s.question.clip);
   if(!recording){button.textContent='▶ Audio ist hier nicht verfügbar';return}
   const buffer=await recording;
   if(turn!==request)return;
   source=audio.playDictation(buffer);
   if(!source){button.textContent='▶ Satz abspielen';return}
   source.onended=()=>{source=null;el.classList.remove('spin')};
   el.classList.add('spin');
  }catch{
   recording=null;
   if(turn===request)button.textContent='▶ Ton erneut laden';
  }
 }
 button.onclick=listen;
 el.querySelector('form').onsubmit=e=>{e.preventDefault();if(field.value.trim())submit(field.value)};
 const timer=setTimeout(listen,350);
 return {
  syncStudio(next){paused=Boolean(next.frozen);if(paused)stop()},
  destroy(){closed=true;clearTimeout(timer);stop()},
 };
}

function paint(g,p,count){
 const t=p.tick,rect=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)};
 const dot=(c,x,y,r)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()};
 const text=(s,x,y,size=23,c='#fff6d9')=>{g.fillStyle=c;g.font='900 '+size+'px monospace';g.fillText(s,x,y)};
 const sky=g.createLinearGradient(0,0,0,300);sky.addColorStop(0,'#1a2543');sky.addColorStop(.55,'#ac5661');sky.addColorStop(1,'#ffb266');rect(sky,0,0,720,400);
 dot('#ffdc97',540,140,68);
 for(let i=0;i<42;i++)rect('#ffe4bb',(i*187)%720,42+i*i%94,2,2);
 for(let l=0;l<3;l++)for(let i=-1;i<13;i++){
  const x=i*84-t*(l+1)*.52%84,y=137+l*51+38*Math.sin(i*37+Math.floor(t*(l+1)*.52/84)*37);
  const c=['#784563','#413651','#193947'][l];
  dot(c,x,y+80,84);rect(c,x-64,y+70,128,160);
 }
 rect('#122730',0,320,720,80);rect('#92c28c',0,320,720,7);
 for(let i=0;i<20;i++)rect('#40605a',i*40-t*5%40,334,26,4);
 for(const o of p.obstacles){
  const x=176+(o.at-t)*5;
  if(x>755||x< -40)continue;
  const c=o.checked==='hit'?'#ff3e37':'#ce572e';
  if(o.high){
   rect('#563023',x-24,231,48,54);rect(c,x-21,235,42,45);
   text('▼',x-13,269,29);rect('#edbe75',x-2,168,4,64);
   for(let j=0;j<3;j++)dot('#275247',x-23+23*j,165-j%2*13,28);
  }else{
   rect('#62302b',x-22,279,44,41);rect(c,x-18,282,36,33);
   text('▲',x-12,309,27);
  }
  const left=o.at-44-t;
  if(left>0&&left<70){
   dot('#86e9ca',o.star,318-left*3,13);text('✳',o.star-10,325-left*3,21,'#145954');
  }
 }
 const x=p.x,y=320-p.y,d=p.duck?25:51,red=t-p.hit<13?'#ff5346':'#ffaf58';
 const stride=p.y?1:Math.sin(t*.38);
 for(const side of [-1,1]){
  const foot=x+side*stride*13;
  rect('#652e2a',foot-4,y-15,9,13);
  rect('#ffe6ae',foot-5,y-7-Math.max(0,side*Math.cos(t*.38)*6),14,7);
 }
 rect('#ae5236',x-14,y-d+13,28,d-17);rect(red,x-16,y-d,33,19);
 rect('#fff2d6',x-6,y-d+5,23,10);rect('#302539',x+9,y-d+6,5,7);rect(red,x-12,y-d-6,21,7);
 rect('#ffdb91',x-29,y-d+16,28,5);
 rect('#e87241',x-34,y-d+15+Math.sin(t*.2)*4,9,5);
 rect('#f6b476',x-5+stride*12,y-d+22,10,9);
 if(!p.duck)rect('#844139',x-8,y-d-11,12,6);
 if(t-p.hit<22)text('AUTSCH',x-40,y-d-17,20,'#ffb3a5');
 if(t-p.bonus<20)text('+25',x-18,y-d-31,22,'#95ffcd');
 rect('#111b2b',0,0,720,44);text('WOLLFLUCHT',20,30);text(String(p.score).padStart(4,'0')+' PTS',310,30,24,'#96edba');text(Math.ceil((frames-t)/60)+' s',630,30);
 text('×'+p.combo+' SERIE',24,378,18);rect('#385660',175,362,520,8);rect('#e3ebb3',175,362,520*t/frames,8);
 if(count>0||t===frames){rect('#131f30ce',208,125,304,112);text(count?'START IN '+count:'ZIEL!',count?245:295,194,41)}
 for(let i=0;i<400;i+=4)rect('#10091320',0,i,720,1);
}

export function mountRun(el,s,submit){
 el.innerHTML='<div class="pad"><b>WOLLFLUCHT</b><span>← → Laufen</span><span>↓ Ducken</span><span>Leertaste · Springen</span><span>✳ +25</span></div><div class="thumbs"><button type="button" data-key="ArrowLeft" aria-label="Nach links">◀</button><button type="button" data-key="ArrowRight" aria-label="Nach rechts">▶</button><button type="button" data-key="ArrowDown">Ducken</button><button type="button" data-key="Space">Springen</button></div>';
 const canvas=document.createElement('canvas');canvas.width=720;canvas.height=400;
 const g=canvas.getContext('2d'),p=run(s.question.seed),inputs=[],held=new Set();
 const keys={ArrowLeft:1,KeyA:1,ArrowRight:2,KeyD:2,Space:4,ArrowUp:4,KeyW:4,ArrowDown:8,KeyS:8};
 const tv=document.createElement('div');tv.className='tv';tv.append(canvas);el.prepend(tv);
 let mask=0,id,retryAt=0;
 function key(e){
  if(!(e.code in keys)||s.frozen||e.ctrlKey||e.altKey||e.metaKey)return;
  e.preventDefault();if(e.type==='keydown')held.add(e.code);else held.delete(e.code);
 }
 el.querySelectorAll('[data-key]').forEach(b=>{
  b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);if(!s.frozen)held.add(b.dataset.key)};
  b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>held.delete(b.dataset.key);
  b.oncontextmenu=e=>e.preventDefault();
 });
 const blur=()=>held.clear();
 addEventListener('keydown',key);addEventListener('keyup',key);addEventListener('blur',blur);
 function frame(){
  if(!s.frozen){
   const elapsed=s.phaseMs-(s.deadline-Date.now()-s.offset)-countdown;
   const until=Math.min(frames,Math.floor(elapsed*.06));
   const next=[...held].reduce((a,k)=>a|keys[k],0);
   while(p.tick<until){
    if(next!==mask&&inputs.length<480){mask=next;inputs.push(p.tick*16+mask)}
    p.step(mask);
    if(p.hit===p.tick)audio.play('hit');
    if(p.bonus===p.tick)audio.play('point',{gain:.4});
    if(p.vy===11-.55)audio.play('flip',{gain:.5});
   }
   paint(g,p,Math.max(0,Math.ceil(-elapsed/1000)));
   if(p.tick===frames&&Date.now()>retryAt){retryAt=Date.now()+1400;submit(inputs)}
  }
  id=requestAnimationFrame(frame);
 }
 frame();
 return {syncStudio(next){s=next;if(next.frozen)blur()},destroy(){
  cancelAnimationFrame(id);removeEventListener('keydown',key);removeEventListener('keyup',key);removeEventListener('blur',blur);
 }};
}
