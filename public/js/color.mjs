import {esc} from './ui.mjs';
import * as audio from './audio.mjs';

let serial=0;
function doll(n,color){
 const id='knit'+serial++,skin=['#efb18a','#88af54','#dd883e','#ad6748','#e5a678','#f1b092','#b76845','#f8e6cc'][n];
 const yarn='var(--dye)',cream='#fff0cc',ink='#442922',hair=['#613825','','','#773d24','#442e26','#fff5dc','#422520',''][n];
 const oval=(x,y,w,h,c)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${c}"/>`;
 const path=(d,c)=>`<path d="${d}" fill="${c}"/>`;
 const pair=fn=>fn+'<g transform="translate(260 0) scale(-1 1)">'+fn+'</g>';
 const hat=[
  oval(130,100,92,88,yarn),
  pair(oval(89,80,31,34,skin))+path('M103 61L94 20L116 38L130 9L144 38L166 20L157 61Z','#edb949'),
  pair(path('M55 101L44 33Q46 20 101 62Z',skin)+path('M60 77L54 44L85 65Z','#ffb8a4')),
  '',pair(oval(65,118,22,44,hair)),pair(oval(63,94,30,43,hair)+oval(69,145,30,33,hair))+oval(130,48,57,38,hair),
  '',pair(oval(93,64,23,61,cream)+oval(93,64,12,49,'#eba18d'))
 ][n];
 const top=[
  pair(path('M65 100Q52 39 130 47Q128 76 65 100',hair)),
  '',path('M51 83L80 34L171 23L195 66Z',yarn)+oval(131,74,95,13,yarn)+path('M171 59Q218 42 204 4Q172 13 171 59',cream),
  path('M53 79Q57 40 170 20L204 91Z',yarn)+path('M47 64L209 80L204 93L52 88Z','#57372c')+path('M75 70Q25 37 40 9Q81 14 75 70',cream),
  path('M58 78L60 16H200L202 78Z',yarn)+oval(130,77,80,11,ink)+oval(130,42,13,13,cream),
  pair(oval(96,65,41,26,hair)+oval(74,76,23,22,hair)) + pair(oval(95,114,27,24,'none').replace('<ellipse','<ellipse stroke="#604635" stroke-width="4"')),
  oval(130,61,80,46,yarn)+pair(oval(90,63,45,24,yarn))+oval(130,67,13,18,cream),
  ''
 ][n];
 const eyeY=n===1?80:113;
 return `<svg class="doll" viewBox="0 0 260 270" style="--dye:${color}" aria-hidden="true">
 <defs><pattern id="${id}" patternUnits="userSpaceOnUse" width="8" height="9"><path d="M0 0L3.5 6L7 0" fill="none" stroke="#35130b" stroke-opacity=".22" stroke-width="2"/><path d="M0 1L3.5 6" stroke="white" stroke-opacity=".26" stroke-width="2"/></pattern><g id="${id}shape">
 ${hat}
 ${pair(oval(92,246,28,17,ink)+oval(66,201,23,31,yarn)+oval(64,222,19,17,skin))}
 ${oval(130,199,62,54,yarn)+oval(130,117,73,61,skin)}
 ${hair?pair(oval(68,93,15,28,hair)):''}
 ${n===2||n===7?pair(oval(115,142,22,17,cream)):''}
 ${pair(oval(95,eyeY,11,13,ink)+oval(92,eyeY-4,3.8,4,'white')+oval(83,137,10,5,'#df8068'))}
 ${top}
 ${n===1?'':oval(130,131,8,6,n===2||n===7?ink:'#da8469')}
 <path d="M116 146Q130 159 144 146" stroke="${ink}" stroke-width="4" stroke-linecap="round" fill="none"/>
 ${n===4?pair(oval(111,142,21,7,ink)):''}
 ${oval(130,179,59,12,cream)+oval(130,193,9,9,ink)+oval(130,220,6,6,cream)}
 </g><mask mask-type="alpha" id="${id}cut"><use href="#${id}shape"/></mask></defs>
 <use href="#${id}shape"/><rect width="260" height="270" fill="url(#${id})" mask="url(#${id}cut)"/></svg>`;
}

function hex(h,s,l){
 const a=s/100*Math.min(l/100,1-l/100);
 return '#'+[0,8,4].map(n=>{
  const k=(n+h/30)%12;
  return Math.round(255*(l/100-a*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,'0');
 }).join('');
}
function components(color){
 const [r,g,b]=color.slice(1).match(/../g).map(channel=>parseInt(channel,16)/255);
 const min=Math.min(r,g,b), max=Math.max(r,g,b), span=max-min;
 const light=(min+max)/2;
 if(!span)return [0,0,Math.round(light*100)];
 let hue;
 if(max===r)hue=(g-b)/span;
 else if(max===g)hue=(b-r)/span+2;
 else hue=(r-g)/span+4;
 hue=Math.round(((hue+6)%6)*60)%360;
 return [hue,Math.round(span/(1-Math.abs(2*light-1))*100),Math.round(light*100)];
}
export function mountMixer(el,state,submit,draft){
 const q=state.question,locked=state.myGuess!==null,saved=state.myDraft?.guess;
 const sliders=saved?components(saved):[20,45,60];
 el.innerHTML=`<div class="dye-portrait">${doll(q.figure,state.myGuess||q.sample||'#999999')}</div>
 <div class="dye-panel"><p class="topic">Farbgefühl · ${esc(q.prompt)}</p>
 <h1>${locked?'Farbe eingeloggt':'Merk dir die Wollfarbe!'}</h1>
 <div class="memorize"><p>Gleich verschwindet die Farbe. Achte auf den Pullover.</p><progress max="4500"></progress></div>
 <form hidden>${['Farbton','Sättigung','Helligkeit'].map((label,i)=>`<label>${label}<input type="range" min="0" max="${i?100:359}" value="${sliders[i]}"><output></output></label>`).join('')}
 <button class="go"><i></i>Farbe einloggen</button></form></div>`;
 const form=el.querySelector('form'),portrait=el.querySelector('.doll'),memory=el.querySelector('.memorize'),ranges=[...form.querySelectorAll('input')];
 memory.hidden=locked;
 if(locked)return null;
 let id,editing=false,color;
 function mix(exact){
  const [h,s,l]=ranges.map(r=>+r.value);
  color=exact??hex(h,s,l);
  portrait.style.setProperty('--dye',color);
  form.style.setProperty('--dye',color);
  ranges[1].style.background='linear-gradient(to right,#888,hsl('+h+' 100% 50%))';
  ranges[2].style.background='linear-gradient(to right,#111,hsl('+h+' '+s+'% 50%),#fff)';
  ranges.forEach((r,i)=>r.nextElementSibling.value=r.value+(i?'%':'°'));
 }
 form.oninput=()=>{mix();draft(color);audio.detent()};
 form.onsubmit=e=>{e.preventDefault();submit(color)};
 function frame(){
  const left=state.question.until-(state.frozen?.since??(Date.now()+state.offset));
  if(left>0&&q.sample){memory.querySelector('progress').value=left;id=requestAnimationFrame(frame);return}
  editing=true;memory.hidden=true;form.hidden=false;
  el.querySelector('h1').textContent='Misch die Farbe nach!';
  mix(saved);audio.play('flip');ranges[0].focus({preventScroll:true});
 }
 frame();
 return {destroy(){cancelAnimationFrame(id)},syncStudio(next){state=next;if(!editing){cancelAnimationFrame(id);if(!next.frozen)frame()}}};
}

export function comparison(s){
 const r=s.result;
 const swatch=(color,label,caption,won)=>`<div class="sample ${won?'best':''}"><b>${esc(label)}</b>${doll(r.figure,color||'#bba890')}<span>${caption}</span></div>`;
 return `<div class="samples">${[s.me,null,1-s.me].map(i=>{
  if(i===null)return swatch(r.answer,'Original',esc(r.prompt),false);
  const e=r.entries[i];
  return swatch(e.guess,e.name,e.error===null?'Keine Farbe':e.error===0?'Exakt getroffen!':'Abstand '+e.error.toFixed(2).replace('.',','),e.won);
 }).join('')}</div><p class="color-note">Der kleinere Farbabstand gewinnt. Null ist ein Volltreffer.</p>`;
}
