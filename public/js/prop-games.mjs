import {esc} from './ui.mjs';
import {propImage} from './prop-art.mjs';
import * as audio from './audio.mjs';

const currency=new Intl.NumberFormat('de-DE',{style:'currency',currency:'EUR'});
export const euros=cents=>currency.format(cents/100);
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const picture=item=>item ? `<img draggable="false" alt="" src="${propImage(item.id)}">` : '';
const itemIndex=items=>new Map(items.map(item=>[item.id,item]));
const withPrice=item=>`${picture(item)}<span>${esc(item.name)}</span><b>${euros(item.price)}</b>`;

export function mountCheckout(el,s,submit,draft){
 const q=s.question, locked=s.myGuess!==null, chosen=new Set(s.myGuess??s.myDraft?.guess??[]);
 el.innerHTML=`
 <div class="game-strip"><h1>Kassensturz</h1><div class="register-label"><small>Budget</small><b>${euros(q.budget)}</b></div></div>
 <div class="checkout-items">
  ${q.items.map(item=>`<button class="checkout-item" type="button" aria-pressed="false" data-item="${esc(item.id)}">${withPrice(item)}</button>`).join('')}
 </div>
 <div class="shop-bottom"><div><p class="shop-feedback" role="status"></p><div class="budget-meter" aria-hidden="true"><i></i></div></div>
  <div class="basket-actions"><button type="button" class="go plain" id="emptyBasket">Korb leeren</button>
  <button type="button" class="go" id="sendBasket">${locked?'Eingeloggt':'Korb einloggen'}</button></div></div>`;
 const buttons=[...el.querySelectorAll('[data-item]')],send=el.querySelector('#sendBasket'),empty=el.querySelector('#emptyBasket');
 const feedback=el.querySelector('.shop-feedback'),meter=el.querySelector('.budget-meter');
 function render(){
  const total=q.items.reduce((sum,item)=>sum+(chosen.has(item.id)?item.price:0),0);
  const rest=q.budget-total;
  buttons.forEach(b=>{
   b.disabled=locked;
   b.setAttribute('aria-pressed',String(chosen.has(b.dataset.item)));
  });
  feedback.innerHTML=`<b>${euros(total)}</b> im Korb <span>${rest===0?'Budget genau getroffen':rest<0?`Über Budget um ${euros(-rest)}`:`${euros(rest)} übrig`}</span>`;
  meter.classList.toggle('over',rest<0);
  meter.querySelector('i').style.width=Math.min(100,total/q.budget*100)+'%';
  send.disabled=locked||!chosen.size;
  empty.hidden=locked;
  empty.disabled=!chosen.size;
 }
 buttons.forEach(b=>b.onclick=()=>{
  const id=b.dataset.item;
  if(chosen.has(id))chosen.delete(id);else chosen.add(id);
  draft(chosen.size?[...chosen]:null);
  audio.detent(1,'click',.65);
  render();
 });
 empty.onclick=()=>{chosen.clear();draft(null);render()};
 send.onclick=()=>submit([...chosen]);
 render();
}

function basketStatus(entry,budget){
 if(entry.total===null)return 'Kein Korb';
 const rest=budget-entry.total;
 if(rest<0)return `Über Budget um ${euros(-rest)}`;
 if(rest===0)return 'Budget genau getroffen';
 return `${euros(rest)} unter Budget`;
}

export function checkoutResult(s){
 const r=s.result,index=itemIndex(r.items);
 return `<div class="game-strip"><h1>Die Kasse rechnet ab</h1><div class="register-label"><small>Budget</small><b>${euros(r.budget)}</b></div></div>
 <div class="scan-lanes">${r.entries.map((entry,i)=>`<article class="scan-lane side${i}">
  <div class="scan-header"><strong>${esc(entry.name)}${i===s.me?' (du)':''}</strong>
    <output class="scan-total" aria-label="Kassensumme">${euros(0)}</output></div>
  <div class="scan-track"><span class="scan-head" aria-hidden="true"></span>
    <ol>${(entry.guess||[]).map(id=>`<li>${withPrice(index.get(id))}</li>`).join('')}</ol>
  </div>
  <div class="scan-ticket" hidden><span>${basketStatus(entry,r.budget)}</span>
    <b>${entry.won?'✓ Runde gewonnen':entry.tie?'Unentschieden':''}</b></div>
 </article>`).join('')}</div>
 ${r.entries.every(e=>e.total!==null&&e.total>r.budget)?'<p class="result-note">Beide Körbe liegen über dem Budget. Die Runde bleibt punktlos.</p>':''}`;
}

export function scanBaskets(el,s,after,done){
 const index=itemIndex(s.result.items);
 const lanes=[...el.querySelectorAll('.scan-lane')].map((lane,i)=>({
  lane,entry:s.result.entries[i],tokens:[...lane.querySelectorAll('li')],sum:0,
 }));
 const count=Math.max(...lanes.map(l=>l.tokens.length));
 if(!reduced()){
  for(let i=0;i<count;i++)after(()=>{
   let scanned=false;
   for(const l of lanes){
    if(!l.tokens[i])continue;
    const head=l.lane.querySelector('.scan-head');
    const token=l.tokens[i];
    head.style.left=(token.offsetLeft+token.offsetWidth/2)+'px';
    token.classList.add('scanned');
    l.sum+=index.get(l.entry.guess[i]).price;
    l.lane.querySelector('output').value=euros(l.sum);
    scanned=true;
   }
   if(scanned)audio.detent(1,'register',.55);
  },250+i*335);
 }
 after(()=>{
  for(const l of lanes){
   l.tokens.forEach(token=>token.classList.add('scanned'));
   l.lane.querySelector('output').value=l.entry.total===null?'–':euros(l.entry.total);
   l.lane.querySelector('.scan-ticket').hidden=false;
   l.lane.querySelector('.scan-head').hidden=true;
   l.lane.classList.toggle('over',l.entry.total>s.result.budget);
   l.lane.classList.toggle('best',l.entry.won);
  }
  done();
 },reduced()?0:300+count*335);
}

const classicStage={
 id:'classic',
 name:'Bühnenbrett',
 spots:['Hinten links','Hinten Mitte','Hinten rechts','Vorne links','Vorne Mitte','Vorne rechts']
  .map((label,i)=>({x:20+30*(i%3),y:i<3?27:73,label,surface:'plank'})),
};
function stageMarkup(layout,inner,cls=''){
 return `<div class="mini-stage ${cls}" data-layout="${esc(layout.id)}" role="group" aria-label="Bühne · ${esc(layout.name)}">
  <div class="mini-stage-label" aria-hidden="true">${esc(layout.name)}</div>
  <div class="mini-stage-floor">${inner}</div>
 </div>`;
}
const spotPosition=({x,y})=>`style="--spot-x:${x}%;--spot-y:${y}%"`;

export function mountProps(el,state,submit,draft){
 const q=state.question, count=q.items.length, index=itemIndex(q.items);
 const layout=q.layout??classicStage,spots=layout.spots;
 const locked=state.myGuess!==null;
 const places=[...(state.myGuess??state.myDraft?.guess??Array(count).fill(null))];
 const save=()=>draft(places.some(Boolean)?[...places]:null);
 let chosen=null,frame=0,preview=Boolean(q.sample&&!locked);
 el.innerHTML=`
  <div class="game-strip"><h1>Requisiten-Memory</h1><div class="position-count" aria-live="polite"></div></div>
  ${stageMarkup(layout,spots.map((spot,i)=>`<button type="button" class="prop-slot" data-spot="${i}" data-surface="${esc(spot.surface)}" ${spotPosition(spot)}><span>${esc(spot.label)}</span></button>`).join(''))}
  <progress class="observation" max="5000" aria-label="Zeit zum Einprägen"></progress>
  <div class="prop-controls" hidden><div class="prop-tray">
   ${q.items.map(item=>`<button type="button" data-item="${esc(item.id)}" draggable="true" aria-pressed="false">${picture(item)}<span>${esc(item.name)}</span></button>`).join('')}
  </div><div class="prop-actions"><p class="prop-hint">Wähl eine Requisite und dann ihren Platz. Ziehen geht auch.</p>
   <button type="button" class="go plain" id="clearProps">Leeren</button>
   <button type="button" class="go" id="sendProps">${locked?'Eingeloggt':'Aufbau einloggen'}</button></div></div>`;
 const slots=[...el.querySelectorAll('[data-spot]')],tray=[...el.querySelectorAll('[data-item]')];
 const controls=el.querySelector('.prop-controls'),progress=el.querySelector('.observation'),countLabel=el.querySelector('.position-count');
 const reset=el.querySelector('#clearProps'),send=el.querySelector('#sendProps');
 function render(){
  const display=preview?q.sample:places;
  slots.forEach((slot,i)=>{
   const item=index.get(display[i]);
   const label=spots[i].label;
   slot.innerHTML=`${picture(item)}<span>${esc(label)}</span>`;
   slot.setAttribute('aria-label',label+(item?' · '+item.name:' · frei'));
   slot.setAttribute('aria-pressed',String(Boolean(item&&item.id===chosen)));
   slot.disabled=preview||locked;
   slot.draggable=Boolean(item&&!slot.disabled);
  });
  tray.forEach(button=>{
   button.setAttribute('aria-pressed',String(button.dataset.item===chosen));
   button.classList.toggle('placed',places.includes(button.dataset.item));
   button.disabled=locked;
  });
  const placed=places.filter(Boolean).length;
  progress.hidden=!preview;
  controls.hidden=preview||locked;
  reset.disabled=!placed;
  send.disabled=!placed||locked||preview;
  countLabel.textContent=preview?'Bühne einprägen':locked?'Eingeloggt':`${placed} von ${count} platziert`;
 }
 function put(id,slot){
  if(!index.has(id)||preview||locked||state.frozen)return;
  const previous=places.indexOf(id);
  if(previous===slot)return;
  if(previous>=0)places[previous]=places[slot];
  places[slot]=id;
  chosen=null;
  save();
  audio.detent(1,'pin',.7);
  render();
 }
 function dragStart(event,id){
  if(!id||preview||locked||state.frozen){event.preventDefault();return}
  event.dataTransfer.setData('text/plain',id);
  event.dataTransfer.effectAllowed='move';
 }
 tray.forEach(button=>{
  button.onclick=()=>{chosen=chosen===button.dataset.item?null:button.dataset.item;render()};
  button.ondragstart=e=>dragStart(e,button.dataset.item);
 });
 slots.forEach((slot,i)=>{
  slot.onclick=()=>{
   if(chosen&&chosen!==places[i])put(chosen,i);
   else if(places[i]){chosen=chosen===places[i]?null:places[i];render()}
  };
  slot.ondragstart=e=>dragStart(e,places[i]);
  slot.ondragover=e=>{if(!slot.disabled){e.preventDefault();e.dataTransfer.dropEffect='move'}};
  slot.ondrop=e=>{e.preventDefault();put(e.dataTransfer.getData('text/plain'),i)};
 });
 const trayEl=el.querySelector('.prop-tray');
 trayEl.ondragover=e=>{if(!preview&&!locked){e.preventDefault();e.dataTransfer.dropEffect='move'}};
 trayEl.ondrop=e=>{
  e.preventDefault();
  if(preview||locked||state.frozen)return;
  const i=places.indexOf(e.dataTransfer.getData('text/plain'));
  if(i>=0){places[i]=null;chosen=null;save();render()}
 };
 reset.onclick=()=>{places.fill(null);chosen=null;save();render()};
 send.onclick=()=>submit([...places]);
 function tick(){
  const left=state.question.until-(state.frozen?.since??(Date.now()+state.offset));
  if(left>0){progress.value=left;frame=requestAnimationFrame(tick);return}
  preview=false;
  audio.play('flip',{gain:.55});
  render();
  tray[0]?.focus({preventScroll:true});
 }
 render();
 if(preview)tick();
 return {destroy(){cancelAnimationFrame(frame)},syncStudio(next){state=next}};
}

export function propsResult(s){
 const r=s.result,index=itemIndex(r.items);
 const layout=r.layout??classicStage;
 return `<div class="game-strip"><h1>So stand die Bühne</h1><p class="prop-legend"><i></i> Originalposition</p></div>
 <div class="prop-results">${r.entries.map((entry,i)=>{
  const cells=layout.spots.map((spot,j)=>{
   const name=esc(spot.label);
   const item=index.get(entry.guess?.[j]),original=index.get(r.answer[j]),correct=item?.id===original.id;
   const overlay=correct?'':`<div class="prop-ghost" title="${esc(original.name)} am Originalplatz">${picture(original)}<span>Original</span></div>`;
   return `<div class="prop-slot ${correct?'correct':''}" data-surface="${esc(spot.surface)}" ${spotPosition(spot)} title="${name} · ${item?esc(item.name):'frei'}">${picture(item)}${overlay}<span>${correct?'✓ ':''}${name}</span></div>`;
  }).join('');
  return `<article class="prop-result side${i} ${entry.won?'won':''}">
   <div class="scan-header"><b>${esc(entry.name)}${i===s.me?' (du)':''}</b><strong>${entry.hits===null?'Kein Aufbau':`${entry.hits} von 6 richtig`}</strong></div>
   ${stageMarkup(layout,cells,'comparison-stage')}
  </article>`;
 }).join('')}</div>`;
}
