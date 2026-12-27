'use strict';
const $ = id => document.getElementById(id);
const app = $('app'), connection = $('connection'), leave = $('leave');
const fmt = n => n === null || n === undefined ? '—' : new Intl.NumberFormat('de-DE',{maximumFractionDigits:5}).format(n);
const esc = s => String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const load = (storage,key) => {try{return storage.getItem(key)}catch{return null}};
const save = (storage,key,value) => {try{value===null?storage.removeItem(key):storage.setItem(key,value)}catch{}};
let state = null, session = null, viewKey = '', offset = 0, pending = false, polling = false, toastTimer, lastPhase = '', revealAnimating=false, lastTick='';
let activeMap=null,mapSelection=null,mapRevealTimer=null;
function clearMap(){activeMap?.destroy();activeMap=null;mapSelection=null;clearTimeout(mapRevealTimer);}
const coord=p=>p?Math.abs(p.lat).toFixed(2)+'° '+(p.lat>=0?'N':'S')+' / '+Math.abs(p.lon).toFixed(2)+'° '+(p.lon>=0?'O':'W'):'Kein Tipp';
const km=n=>n===null?'–':new Intl.NumberFormat('de-DE',{maximumFractionDigits:n<10?2:n<100?1:0}).format(n);
function mapMarkup(region){return `<div class="map-shell"><canvas id="geoCanvas" class="map-canvas" tabindex="0" role="application" aria-label="Karte ${esc(region)}. Zum Markieren klicken, Pfeiltasten zum Verschieben des Pins, Plus und Minus zum Zoomen."></canvas><div class="map-controls"><button type="button" data-map-zoom="in" aria-label="Vergrößern">+</button><button type="button" data-map-zoom="out" aria-label="Verkleinern">−</button><button type="button" data-map-zoom="reset" aria-label="Kartenansicht zurücksetzen">↺</button></div><div class="map-status">Karte wird geladen …</div></div>`;}
function renderMapGuess(){
  const q=state.question,locked=state.myGuess!==null;mapSelection=state.myGuess;
  app.innerHTML=`<section class="game">${gameHeader()}<div class="question-panel map-question"><div class="question-top"><span class="category">${esc(q.category)}</span><div class="timer" id="timer" aria-label="Verbleibende Zeit"><span id="timerText">60</span></div></div><h1>${esc(q.prompt)}</h1>${mapMarkup(q.region)}<div class="map-actions"><div class="helper" id="guessHint">${locked?'Dein Pin ist eingeloggt. Dein Gegner sieht ihn noch nicht.':'Klick setzt den Pin · Mausrad zoomt · Ziehen verschiebt'}</div>${locked?'<span class="locked-badge">Pin eingeloggt ✓</span>':'<button class="primary" id="guessButton" disabled>Pin einloggen →</button>'}</div></div></section>`;
  activeMap=GeoMap.mount($('geoCanvas'),{region:q.region,locked,marker:mapSelection,onPick:p=>{mapSelection=p;$('guessHint').textContent='Dein Pin: '+coord(p);if($('guessButton'))$('guessButton').disabled=false;}});if(!locked)$('guessButton').onclick=()=>{if(mapSelection)act('guess',{guess:mapSelection,round:state.round});};
}
function mapResultGuess(e,i){
  return `<div class="result-guess ${i!==state.me?'other':''} ${e.won?'win':''}"><div class="name"><span>${esc(e.name)}${i===state.me?' (du)':''}</span>${e.won?'<span class="point">+1 Punkt</span>':''}</div><div class="guess-number">${e.error===null?'Kein Tipp':km(e.error)+' <small>km</small>'}</div><div class="error">${e.error===null?'Zeit abgelaufen':'Entfernung zum Ziel · '+coord(e.guess)}</div></div>`;
}
function renderMapReveal(){
  const r=state.result,me=r.entries[state.me],other=r.entries[1-state.me],round=state.round;
  const title=me.won&&other.won?'Gleichauf!':me.won?'Du holst den Punkt!':other.won?'Dein Gegner war näher!':'Kein Punkt in dieser Runde.';
  app.innerHTML=`<section class="game">${gameHeader(true)}<div id="revealPanel" class="result-panel geo-result revealing ${other.won&&!me.won?'lost':''}"><div class="question-top"><span class="category">${esc(r.category)}</span></div><div class="result-question">${esc(r.question)}</div><div class="map-reveal-label" id="mapRevealLabel">Die Tipps landen auf der Karte …</div>${mapMarkup(r.region)}<div class="map-legend"><span><i></i>Du</span><span><i class="other"></i>Gegner</span><span><i class="target"></i>Ziel</span></div><div id="geoOutcome" style="visibility:hidden"><div class="result-title ${me.won?'win':other.won?'loss':''}">${title}</div><div class="note">${esc(r.note)}</div><div class="result-grid">${mapResultGuess(me,state.me)}${mapResultGuess(other,1-state.me)}</div></div></div><div class="continue-row"><div class="continue-count" id="continueCount"></div><button class="primary" id="next">Nächste Runde →</button></div></section>`;
  const panel=$('revealPanel');$('next').onclick=()=>act('next',{round:state.round});revealAnimating=true;
  const pins=[{point:me.guess,color:'#ffaf75',label:'Du'},{point:other.guess,color:'#a9d8f8',label:'Gegner'}];
  activeMap=GeoMap.mount($('geoCanvas'),{region:r.region,locked:true});
  const finish=()=>{if(state?.phase!=='reveal'||state.round!==round||$('revealPanel')!==panel)return;activeMap?.setEntries(pins);activeMap?.reveal(r.answer);$('mapRevealLabel').textContent=r.place+' · richtiger Ort';$('geoOutcome').style.visibility='visible';panel.classList.remove('revealing');panel.classList.add('reveal-done');revealAnimating=false;state.players.forEach((p,i)=>{const el=$('score'+i);if(el){el.textContent=p.score;if(r.entries[i].won)el.classList.add('score-pop');}});const reaction=Show.verdict(r,state);Show.cue('point');Show.react(reaction.kind,reaction.line,reaction.crowd,reaction.crowdType, 'Die gesuchte Position ist '+r.place+'. '+(me.won&&me.error!==null?'Du liegst '+km(me.error)+' Kilometer daneben.':other.won&&other.error!==null?other.name+' liegt '+km(other.error)+' Kilometer daneben.':''));patch();};
  if(matchMedia('(prefers-reduced-motion: reduce)').matches||!activeMap){finish();return;}
  mapRevealTimer=setTimeout(()=>{if($('revealPanel')!==panel)return;activeMap?.setEntries(pins.slice(0,1));Show.cue('counter');$('mapRevealLabel').textContent='Dein Pin steht. Jetzt der Gegner …';mapRevealTimer=setTimeout(()=>{if($('revealPanel')!==panel)return;activeMap?.setEntries(pins);Show.cue('counter');$('mapRevealLabel').textContent='Wo ist die richtige Position?';mapRevealTimer=setTimeout(finish,1400);},850);},650);
}
const historyAnswer=r=>r.type==='sort'?SortGame.historyAnswer(r):r.type==='map'?esc(r.place)+' · '+coord(r.answer):fmt(r.answer)+' '+esc(r.unit);
const historyGuess=(r,e)=>r.type==='sort'?SortGame.historyGuess(r,e):r.type==='map'?(e.error===null?'Kein Tipp':km(e.error)+' km Abstand'):fmt(e.guess);
let preferredName = load(localStorage,'pmd-name') || '';
let inviteCode = (new URL(location.href)).searchParams.get('room')?.toUpperCase() || '';
try { session=JSON.parse(load(sessionStorage,'pmd-session') || 'null'); } catch {}
if (inviteCode && session?.code !== inviteCode) session=null;

function toast(message,error=false){const el=$('toast');el.textContent=message;el.hidden=false;el.classList.toggle('error',error);clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.hidden=true,3200)}
function setConnection(online){connection.classList.toggle('offline',!online);connection.innerHTML=`<i></i>${online?(session?'Verbunden':'Lokalspiel'):'Verbindung…'}`;}
function reset(){inviteCode="";clearMap();SortGame.clear();Show.reset();Show.say('Willkommen zurück im Studio. Das nächste Duell wartet.');lastTick='';session=null;state=null;viewKey='';lastPhase='';save(sessionStorage,'pmd-session',null);leave.hidden=true;history.replaceState(null,'',location.pathname);landing();}
async function api(action,data={},auth=true){
  const res=await fetch('/api/'+action,{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',body:JSON.stringify(auth?{...session,...data}:data),signal:AbortSignal.timeout(6000)});
  let result; try{result=await res.json()}catch{throw new Error('Der Server antwortet gerade nicht.')}
  if(!res.ok)throw Object.assign(new Error(result.error||'Etwas ist schiefgelaufen.'),{status:res.status});
  return result;
}
function commit(s){
  if(!s||!session||s.code!==session.code)return;
  if(state&&s.now<state.now)return;
  offset=s.now-Date.now();state=s;setConnection(true);leave.hidden=false;
  const key=s.phase==='lobby'?`lobby:${s.players.length}:${s.total}:${s.mode}:${s.players.map(p=>p.name).join('|')}`:s.phase==='guess'?`guess:${s.round}:${s.myGuess!==null}`:s.phase==='reveal'?`reveal:${s.round}`:`finished:${s.total}`;
  if(key!==viewKey){const oldKey=viewKey;viewKey=key;if(s.phase!=='guess'||!oldKey.startsWith('guess:'+s.round+':'))Show.phase(s);else if(s.myGuess!==null){Show.cue('lock');Show.say(s.players[s.me].name+', dein Tipp steht. Ob das Publikum begeistert sein wird?',false);}render();}
  globalThis.director?.sync(s);patch();lastPhase=s.phase;
}
async function act(action,data={}){
  if(pending)return;pending=true;
  try{const response=await api(action,data);if(action==='leave'){reset();return}commit(response);}
  catch(e){toast(e.message,true);if(e.status===404||e.status===403)reset();}
  finally{pending=false;}
}
async function enter(action,data){
  if(pending)return;pending=true;
  try{const response=await api(action,data,false);session={code:response.state.code,token:response.token};save(sessionStorage,'pmd-session',JSON.stringify(session));preferredName=data.name;save(localStorage,'pmd-name',data.name);history.replaceState(null,'',`${location.pathname}?room=${session.code}`);state=null;viewKey='';commit(response.state);}
  catch(e){toast(e.message,true);}
  finally{pending=false;}
}
function landing(){
  setConnection(true);leave.hidden=true;
  document.body?.setAttribute('data-phase','landing');
  globalThis.director?.home();
  app.innerHTML=`<section class="billboard">
    <h1 aria-label="Pi mal Duell!" class="showlogo"><span>PI MAL </span><strong>DUELL!</strong></h1>
    <div class="tagline">DIE 1 GEGEN 1 QUIZSHOW</div>
    <div class="ticket"><i class="fluting" aria-hidden="true"></i>
      <div class="switch"><button id="newTab" aria-pressed="true">Duell erstellen</button><button id="joinTab" aria-pressed="false">Beitreten</button></div>
      <form id="createForm"><label for="createName">Dein Name</label><div class="field"><input id="createName" maxlength="20" autocomplete="nickname" placeholder="Spitzname eingeben" value="${esc(preferredName)}" required></div><button class="primary wide">Raum erstellen <span>→</span></button></form>
      <form id="joinForm" hidden><label for="joinName">Dein Name</label><div class="field"><input id="joinName" maxlength="20" autocomplete="nickname" placeholder="Spitzname eingeben" value="${esc(preferredName)}" required></div><label for="joinCode">Raumcode</label><input id="joinCode" class="roomcode-input" maxlength="5" spellcheck="false" placeholder="AB2CD" value="${esc(inviteCode)}" required><button class="primary wide">Duell beitreten <span>→</span></button></form>
    </div>
    <button class="how" id="preview"><b>▶</b> Studio ansehen</button><button class="how" id="how"><b>?</b> So geht’s</button>
  </section>`;
  globalThis.decorateNameFields?.();
  function tab(join){
    $('createForm').hidden=join;$('joinForm').hidden=!join;
    $('newTab').setAttribute('aria-pressed',String(!join));$('joinTab').setAttribute('aria-pressed',String(join));
    $(join?'joinName':'createName').value=$(join?'createName':'joinName').value;
  }
  $('newTab').onclick=()=>tab(false);$('joinTab').onclick=()=>tab(true);
  $('preview').onclick=()=>globalThis.director?globalThis.director.preview():toast('Studio wird geladen …');$('how').onclick=()=>$('rules').showModal();if(inviteCode)tab(true);
  $('createForm').onsubmit=e=>{e.preventDefault();enter('create',{name:$('createName').value.trim(),total:10})};
  $('joinForm').onsubmit=e=>{e.preventDefault();enter('join',{name:$('joinName').value.trim(),code:$('joinCode').value.trim().toUpperCase()})};
  $('joinCode').oninput=e=>{e.target.value=e.target.value.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,5)};
}
function roommini(){return `<span class="roommini">RAUM <b>${esc(state.code)}</b></span>`}
function modeChoices(){return `<div class="lobby-modes">${[['mix','Mix','Alle drei Spielarten'],['estimate','Schätzen','Größe, Gewicht, Tempo'],['map','Karten','Orte markieren'],['sort','Sortieren','Fünf Karten · 35 s']].map(([id,title,sub])=>`<button class="mode-choice ${state.mode===id?'selected':''}" data-mode="${id}" ${state.host?'':'disabled'}><strong>${title}</strong><small>${sub}</small></button>`).join('')}</div>`}
function renderLobby(){
  app.innerHTML=`<section class="lobby"><div class="backline"><span class="eyebrow">Studio · 1 gegen 1</span></div><h1>Dein Duell</h1><p class="muted">Lade deinen Gegner ein.</p><div class="panel invite"><div class="eyebrow">Raumcode</div><div class="room-code">${esc(state.code)}</div><div class="invite-actions"><button class="primary" id="copyCode">Code kopieren</button><button class="ghost" id="copyLink">Einladungslink kopieren</button></div></div><div class="lobby-players">${[0,1].map((i)=>{const p=state.players[i];return p?`<div class="lobby-player"><div class="avatar ${i?'p2':''}">${esc(p.name[0])}</div><div style="min-width:0"><div class="player-name">${esc(p.name)}${i===state.me?' (du)':''}</div><div class="player-sub" id="lobbyStatus${i}">${i===0?'Host':'Bereit'}</div></div></div>`:`<div class="lobby-player empty"><div class="avatar empty">?</div><div><div class="player-name">Gegner</div><div class="player-sub">Wartet auf Beitritt</div></div></div>`}).join('')}</div><div class="lobby-settings"><div><strong>Runden</strong><div class="player-sub">60 s Schätzen / Karten · 35 s Sortieren</div></div><div class="segmented">${[5,10,15,20].map(n=>`<button class="choice ${state.total===n?'selected':''}" data-rounds="${n}" ${state.host?'':'disabled'}>${n}</button>`).join('')}</div></div>${modeChoices()}${state.host?`<button id="start" class="primary wide lobby-cta" ${state.players.length<2?'disabled':''}>${state.players.length<2?'Warte auf Spieler 2…':'Duell starten →'}</button>`:`<div class="center muted" style="padding:16px">Der Host startet das Duell.</div>`}<p class="center player-sub" style="margin-top:20px">${state.pool} Schätzfragen + ${state.geoPool||0} Kartenorte + ${state.sortPool||0} Sortieraufgaben · Zufallsmix · Gleiches Spiel, zwei Geräte</p></section>`;
  $('copyCode').onclick=()=>copy(state.code,'Raumcode kopiert.');$('copyLink').onclick=()=>copy(`${location.origin}${location.pathname}?room=${state.code}`,'Einladungslink kopiert.');
  document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>act('settings',{mode:b.dataset.mode}));document.querySelectorAll('[data-rounds]').forEach(b=>b.onclick=()=>act('settings',{total:Number(b.dataset.rounds)}));if($('start'))$('start').onclick=()=>act('start',{televised:true});
}
async function copy(value,success){try{if(navigator.clipboard&&isSecureContext)await navigator.clipboard.writeText(value);else{const el=document.createElement('textarea');el.value=value;el.style.position='fixed';el.style.opacity='0';document.body.appendChild(el);el.select();const ok=document.execCommand('copy');el.remove();if(!ok)throw new Error('copy');}toast(success);}catch{toast('Kopieren ging nicht. Markiere den Code manuell.',true);}}
function scoreboard(beforeAward=false){return `<div class="scoreboard duel-arena">${[state.me,1-state.me].map((i,j)=>{const p=state.players[i],score=p.score-(beforeAward&&state.result?.entries[i]?.won?1:0);return `${j?'<div class="versus">VS</div>':''}<div class="score-card ${j?'other':''}"><div class="avatar">${esc(p.name[0])}</div><div style="min-width:0"><div class="player-name">${esc(p.name)}${j?'':' (du)'}</div><div class="player-sub" id="playerStatus${i}"></div></div><div class="score" id="score${i}">${score}</div></div>`}).join('')}</div>`}
function gameHeader(beforeAward=false){return `${scoreboard(beforeAward)}<div class="round-header"><div class="round-label">Runde <b>${String(state.round).padStart(2,'0')}</b> / ${state.total}</div></div><div class="round-blocks" aria-label="Rundenfortschritt">${Array.from({length:state.total},(_,i)=>`<span class="${i+1<state.round?'done':i+1===state.round?'current':''}"></span>`).join('')}</div>`}
const photos=new Map();
function photoBlock(id,small=false,subject,category){const fallback=Show.photo(subject,category);return `<figure id="roundPhoto" class="round-photo ${small?'round-photo-small':''}" data-photo-id="${Number(id)||0}"><div class="photo-content" id="photoContent">${fallback.html}</div><figcaption id="photoCredit">${fallback.credit}</figcaption></figure>`;}
async function showPhoto(id){
  if(!id)return;
  if(!photos.has(id)){
    if(photos.size>30)photos.delete(photos.keys().next().value);
    photos.set(id,fetch(`/api/photo/${id}`,{cache:'no-store',signal:AbortSignal.timeout(20000)}).then(r=>r.ok?r.json():null).then(r=>r?.photo||null).catch(()=>null));
  }
  const photo=await photos.get(id),frame=$('roundPhoto');
  if(!frame||Number(frame.dataset.photoId)!==id)return;
  if(!photo||!/^data:image\/(?:png|jpeg|gif|webp);base64,/.test(photo.src)){photos.delete(id);return;}
  const img=document.createElement('img');img.src=photo.src;img.alt='Passendes Beispielmotiv zur Schätzfrage';img.decoding='async';
  $('photoContent').replaceChildren(img);
  const caption=$('photoCredit');caption.replaceChildren();caption.append('Beispielbild · ');
  const credit=document.createElement('a');credit.href=photo.fileUrl;credit.target='_blank';credit.rel='noopener noreferrer';credit.textContent=`${photo.author} · ${photo.license}`;caption.append(credit);
}
function parseGuess(txt){
  let s=txt.trim().toLowerCase().replace(/\s+/g,'').replace(/−/g,'-');let factor=1;
  const suffix=[['milliarden',1e9],['mrd.',1e9],['mrd',1e9],['billionen',1e12],['bio.',1e12],['bio',1e12],['millionen',1e6],['mio.',1e6],['mio',1e6],['k',1e3],['m',1e6]];
  for(const [key,f] of suffix)if(s.endsWith(key)){s=s.slice(0,-key.length);factor=f;break;}
  if(s.includes(',')){if(!/^\d+(?:\.\d{3})*,\d+$/.test(s))return NaN;s=s.replace(/\./g,'').replace(',','.');}
  else if(/^\d{1,3}(?:\.\d{3})+$/.test(s))s=s.replace(/\./g,'');
  else if(!/^\d+(?:\.\d+)?$/.test(s))return NaN;
  const value=Number(s)*factor;return Number.isFinite(value)&&value>=0&&value<=1e18?value:NaN;
}
function renderGuess(){if(state.question.type==='sort')return SortGame.renderGuess();if(state.question.type==='map')return renderMapGuess();const q=state.question,locked=state.myGuess!==null;app.innerHTML=`<section class="game">${gameHeader()}<div class="question-panel"><div class="question-top"><span class="category">${esc(q.category)}</span><div class="timer" id="timer" aria-label="Verbleibende Zeit"><span id="timerText">60</span></div></div><div class="question-main">${photoBlock(q.photoId,false,q.imageTitle,q.category)}<h1>${esc(q.prompt)}</h1></div><div>${locked?`<div class="locked-display"><div><div class="locked-title">Dein Tipp</div><strong>${fmt(state.myGuess)} <small style="font:600 14px system-ui">${esc(q.unit)}</small></strong></div><div class="locked-badge">Eingeloggt ✓</div></div><div class="helper" id="guessHint">Der Tipp bleibt geheim. Warte auf deinen Gegner.</div>`:`<form id="guessForm" class="guessform"><div class="input-unit"><input id="guessInput" type="text" inputmode="decimal" autocomplete="off" placeholder="0" aria-label="Dein Tipp in ${esc(q.unit)}" maxlength="42" required><span class="unit">${esc(q.unit)}</span></div><button class="primary" id="guessButton" type="submit">Tipp einloggen →</button></form><div class="helper" id="guessHint">Beispiele: 1,5 · 2.000 · 20k · 1,5 Mio</div>`}</div></div></section>`;
  showPhoto(q.photoId);
  if(!locked){$('guessForm').onsubmit=e=>{e.preventDefault();const n=parseGuess($('guessInput').value);if(!Number.isFinite(n))return toast('Gib eine Zahl ein, zum Beispiel 1.250 oder 12,5.',true);act('guess',{guess:n,round:state.round})};$('guessInput').oninput=e=>{const n=parseGuess(e.target.value);$('guessHint').textContent=e.target.value&&Number.isFinite(n)?`Dein Tipp: ${fmt(n)} ${q.unit}`:'Dezimal mit Komma. Tausender mit Punkt. Auch 1,5 Mio oder 20k.'};if(matchMedia('(pointer:fine)').matches)$('guessInput').focus({preventScroll:true});}}
function resultGuess(entry,index){const other=index!==state.me;return `<div class="result-guess ${other?'other':''} ${entry.won?'win':''}"><div class="name"><span>${esc(entry.name)}${other?'':' (du)'}</span>${entry.won?'<span class="point">+1 Punkt</span>':''}</div><div class="guess-number">${entry.guess===null?'Kein Tipp':fmt(entry.guess)}</div><div class="error">${entry.error===null?'Zeit abgelaufen':entry.error===0?'Exakt getroffen!':`Daneben um ${fmt(entry.error)} ${esc(state.result.unit)}`}</div><div class="accuracy-bar"><div class="accuracy-fill" style="width:${entry.accuracy}%"></div></div><div class="accuracy-label">${entry.guess===null?'—':`${Math.round(entry.accuracy)} % Nähe zum Wert`}</div></div>`}
function numberline(result){const values=[result.answer,...result.entries.filter(e=>e.guess!==null).map(e=>e.guess)];let min=Math.min(...values),max=Math.max(...values);if(min===max){min=Math.max(0,min-1);max+=1;}const pad=(max-min)*.09;min=Math.max(0,min-pad);max+=pad;const pos=v=>Math.min(100,Math.max(0,(v-min)/(max-min)*100));return `<div class="numberline"><div class="numberline-track"></div>${result.entries.map((e,i)=>e.guess===null?'':`<span title="${esc(e.name)}: ${fmt(e.guess)}" class="marker ${i!==state.me?'other':''}" style="--pos:${pos(e.guess)}%"></span>`).join('')}<span title="Richtiger Wert: ${fmt(result.answer)}" class="marker actual" style="--pos:${pos(result.answer)}%"></span><div class="line-caption"><span>${fmt(min)}</span><span>${fmt(max)}</span></div></div><div class="line-legend"><span><i></i>Du</span><span><i class="other"></i>Gegner</span><span><i class="actual"></i>Richtiger Wert</span></div>`}
function spokenUnit(u){return ({'kg':'Kilogramm','g':'Gramm','t':'Tonnen','m':'Meter','cm':'Zentimeter','mm':'Millimeter','km':'Kilometer','km/h':'Kilometer pro Stunde','m/s':'Meter pro Sekunde','m²':'Quadratmeter','km²':'Quadratkilometer','m³':'Kubikmeter','l':'Liter','€':'Euro','%':'Prozent'})[u]||u;}
function animateReveal(r){
  const panel=$('revealPanel'),number=$('answerNumber'),round=state.round;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches||typeof requestAnimationFrame==='undefined';
  const finish=()=>{if($('revealPanel')!==panel)return;revealAnimating=false;number.textContent=fmt(r.answer);panel.classList.remove('revealing');panel.classList.add('reveal-done');state.players.forEach((p,i)=>{const el=$(`score${i}`);if(el){el.textContent=p.score;if(r.entries[i].won)el.classList.add('score-pop');}});const reaction=Show.verdict(r,state);Show.cue('point');Show.react(reaction.kind,reaction.line,reaction.crowd,reaction.crowdType, 'Die richtige Antwort lautet '+fmt(r.answer)+' '+spokenUnit(r.unit)+'.');patch();};
  if(reduced){finish();return;}
  revealAnimating=true;if($('next'))$('next').disabled=true;
  const start=performance.now(),duration=2950,precision=Math.min(5,(String(r.answer).split('.')[1]||'').length),factor=10**precision;let lastBeat=-1;
  function frame(now){
    if(state?.phase!=='reveal'||state.round!==round||$('revealPanel')!==panel)return;
    const progress=Math.max(0,Math.min(1,(now-start)/duration));
    const beat=Math.floor(progress*6);if(beat!==lastBeat&&beat<6){lastBeat=beat;Show.cue('counter');}
    // Slow first beat, rising speed, and a long final approach to the answer.
    const eased=progress<.15?(progress/.15)*.025:1-.975*Math.pow(1-(progress-.15)/.85,2.1);
    const current=Math.round(r.answer*eased*factor)/factor;number.textContent=fmt(current);
    panel.style.setProperty('--reveal-progress',`${progress*100}%`);
    if(progress<1)requestAnimationFrame(frame);else finish();
  }
  requestAnimationFrame(frame);
}
function renderReveal(){if(state.result.type==='sort')return SortGame.renderReveal();if(state.result.type==='map')return renderMapReveal();const r=state.result,me=r.entries[state.me],other=r.entries[1-state.me],tie=me.won&&other.won,noPoints=!me.won&&!other.won;const title=tie?'Gleichauf!':noPoints?'Kein Punkt in dieser Runde.':me.won?(me.error===0?'Volltreffer!':'Du holst den Punkt!'):'Dein Gegner war näher!';app.innerHTML=`<section class="game">${gameHeader(true)}<div id="revealPanel" class="result-panel revealing ${other.won&&!me.won?'lost':''}"><div class="result-top">${photoBlock(r.photoId,true,r.imageTitle,r.category)}<div class="result-question">${esc(r.question)}</div></div><div class="reveal-answer-zone"><div class="eyebrow">Richtiger Wert</div><div class="answer" id="answerNumber">0</div><div class="answer-unit">${esc(r.unit)}</div><div class="reveal-progress"><i></i></div></div><div class="result-title ${me.won?'win':other.won?'loss':''}">${title}</div><div class="note">${esc(r.note)}</div><div class="result-grid">${resultGuess(me,state.me)}${resultGuess(other,1-state.me)}</div>${r.entries.some(e=>e.guess!==null)?numberline(r):''}</div><div class="continue-row"><div class="continue-count" id="continueCount"></div><button class="primary" id="next">${state.round===state.total?'Zum Ergebnis':'Nächste Runde'} →</button></div></section>`;$('next').onclick=()=>act('next',{round:state.round});showPhoto(r.photoId);animateReveal(r)}
function renderFinal(){const me=state.players[state.me],other=state.players[1-state.me],win=me.score>other.score,tie=me.score===other.score;const entries=state.history.map(r=>r.entries[state.me]);const average=Math.round(entries.reduce((sum,e)=>sum+e.accuracy,0)/entries.length),exact=entries.filter(e=>e.error===0).length;app.innerHTML=`<section class="final"><div class="backline"><span class="eyebrow">Duell abgeschlossen</span>${roommini()}</div><div class="final-hero ${!win&&!tie?'defeat':''}">${win?`<div class="confetti" aria-hidden="true">${Array.from({length:24},(_,i)=>`<i style="--x:${(i*53)%100}%;--c:${['#d6e0c3','#a9d8f8','#ffaf75','#fff'][i%4]};--r:${i*41}deg;--delay:${i%5*.08}s"></i>`).join('')}</div>`:''}<div class="trophy">${tie?'=':win?'1.':'2.'}</div><h1>${tie?'Ebenbürtig!':win?'Schätzkönig!':'Knapp daneben.'}</h1><p class="muted">${tie?'Das schreit nach einer Revanche.':win?'Das war mehr als nur Bauchgefühl.':`${esc(other.name)} hat sich den Sieg geholt.`}</p><div class="final-score"><div><div class="digit">${me.score}</div><div class="name">${esc(me.name)} (du)</div></div><div class="separator">:</div><div><div class="digit p2score">${other.score}</div><div class="name">${esc(other.name)}</div></div></div></div><div class="stat-grid"><div class="stat"><b>${average}%</b><span>Ø Nähe zum Wert</span></div><div class="stat"><b>${exact}</b><span>Volltreffer</span></div><div class="stat"><b>${me.bestStreak}</b><span>Beste Siegesserie</span></div></div><button class="primary wide" id="rematch">Revanche mit neuen Fragen →</button><div class="center player-sub" id="rematchStatus" style="margin-top:12px"></div><details class="history"><summary>Alle ${state.total} Runden ansehen</summary>${state.history.map((r,i)=>`<div class="hist-row"><span class="num">${String(i+1).padStart(2,'0')}</span><div><div>${esc(r.question)}</div><div class="hist-answer">${historyAnswer(r)}</div><div class="hist-guess">Du: ${historyGuess(r,r.entries[state.me])} · ${esc(other.name)}: ${historyGuess(r,r.entries[1-state.me])}</div></div><div class="hist-winner">${r.entries.every(e=>e.won)?'Gleichstand':r.entries.find(e=>e.won)?esc(r.entries.find(e=>e.won).name):'Kein Punkt'}</div></div>`).join('')}</details></section>`;$('rematch').onclick=()=>act('rematch')}
function render(){document.body?.setAttribute?.('data-studio',state.question?.type||state.result?.type||(state.phase==='guess'||state.phase==='reveal'?'estimate':'mix'));clearMap();SortGame.clear();revealAnimating=false;switch(state.phase){case'lobby':renderLobby();break;case'guess':renderGuess();break;case'reveal':renderReveal();break;case'finished':renderFinal();break;}app.querySelector?.(".lobby,.question-panel,.result-panel,.final-hero")?.insertAdjacentHTML?.("beforeend",'<i class="fluting" aria-hidden="true"></i>');globalThis.director?.cut(state);globalThis.scrollTo?.(0,0);}
function patch(){if(!state)return;state.players.forEach((p,i)=>{const el=$(`playerStatus${i}`);if(el){const card=el.closest?.('.score-card');card?.classList.toggle('locked-player',state.phase==='guess'&&p.locked);el.textContent=!p.online?'Offline · kann zurückkommen':state.phase==='guess'?(p.locked?'Tipp eingeloggt ✓':state.question?.type==='sort'?'Sortiert gerade…':state.question?.type==='map'?'Sucht gerade…':'Schätzt gerade…'):state.phase==='reveal'?(p.ready?'Bereit für weiter':'Runde beendet'):'';el.style.color=p.locked&&state.phase==='guess'?(i===state.me?'var(--lime)':'var(--violet)'):'';}const lobby=$(`lobbyStatus${i}`);if(lobby)lobby.textContent=p.online?(i===0?'Host · online':'Bereit · online'):'Verbindung unterbrochen';});if(state.phase==='reveal'&&$('next')){$('next').disabled=revealAnimating||state.players[state.me].ready;$('next').textContent=revealAnimating?'Auflösung läuft…':state.players[state.me].ready?'Warte auf Gegner…':state.round===state.total?'Zum Ergebnis →':'Nächste Runde →';}if(state.phase==='finished'&&$('rematch')){const ready=state.players[state.me].ready;$('rematch').disabled=ready;$('rematch').textContent=ready?'Warte auf Revanche…':'Revanche mit neuen Fragen →';$('rematchStatus').textContent=state.players[1-state.me].ready?'Dein Gegner ist bereit für eine Revanche!':ready?'Sobald dein Gegner zustimmt, geht es wieder los.':'Beide bestätigen – dann geht’s wieder los.';}timerTick();}
function timerTick(){if(!state)return;const ms=Math.max(0,state.deadline-(Date.now()+offset)),seconds=Math.ceil(Math.min(ms,state.phase==='guess'?state.roundMs:Infinity)/1000);if(state.phase==='guess'&&$('timer')){Show.observe(state,seconds);const tick=state.code+':'+state.round+':'+seconds;if(seconds>0&&seconds<=5&&state.myGuess===null&&lastTick!==tick){lastTick=tick;Show.cue('tick');}$('timer').style.setProperty('--pct',`${Math.max(0,Math.min(100,ms/(state.roundMs||60000)*100))}%`);$('timerText').textContent=seconds;$('timer').classList.toggle('danger',seconds<=10);if($('guessButton'))$('guessButton').disabled=ms<=0||(state.question.type==='map'&&!mapSelection);}if(state.phase==='reveal'&&$('continueCount'))$('continueCount').textContent=`Auto-Weiter in ${seconds} s`;}
async function poll(){if(!session||polling||pending)return;polling=true;try{commit(await api('state'));}catch(e){if(e.status===404||e.status===403){reset();toast(e.message,true)}else setConnection(false);}finally{polling=false;}}
leave.onclick=()=>{if(!state)return globalThis.director?.endDemo();if(state.phase==='lobby'||state.phase==='finished'||confirm('Duell wirklich verlassen? Der Raum wird beendet.'))act('leave')};
if(session){app.innerHTML='<div class="loading">Verbinde mit deinem Duell…</div>';poll();}else landing();
setInterval(poll,650);setInterval(timerTick,100);document.addEventListener('visibilitychange',()=>{if(!document.hidden)poll()});
