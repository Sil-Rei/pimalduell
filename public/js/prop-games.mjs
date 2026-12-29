import {esc} from './ui.mjs';
import {propImage} from './prop-art.mjs';
import * as audio from './audio.mjs';

const picture=item=>item ? `<img draggable="false" alt="" src="${propImage(item.id)}">` : '';
const itemIndex=items=>new Map(items.map(item=>[item.id,item]));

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
