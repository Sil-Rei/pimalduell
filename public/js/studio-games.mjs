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
