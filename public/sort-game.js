'use strict';
// Sort round UI. Only the server knows correct values until reveal.
const SortGame=(()=>{
  let revealTimer=null;
  const byId=(items,id)=>items.find(item=>item.id===id);
  const valueLabel=item=>item.sourceUnit==='Jahr'?String(item.sourceValue):fmt(item.sourceValue)+' '+item.sourceUnit;
  const photoKey=item=>String(item.photoId);
  function thumb(item){
    const picture=Show.photo(item.imageTitle,item.category);
    return '<div class="sort-thumb" data-sort-photo="'+photoKey(item)+'">'+picture.html+'</div>';
  }
  function card(item,i,locked=false){
    return `<li class="sort-card" data-sort-id="${esc(item.id)}"><span class="sort-rank">${i+1}</span>${thumb(item)}<div class="sort-description"><strong>${esc(item.label)}</strong><span class="sort-credit" data-sort-credit="${photoKey(item)}">${Show.photo(item.imageTitle,item.category).credit}</span></div>${locked?'':`<div class="sort-arrows"><button type="button" class="sort-arrow" data-step="-1" aria-label="${esc(item.label)} nach oben" ${i===0?'disabled':''}>↑</button><button type="button" class="sort-arrow" data-step="1" aria-label="${esc(item.label)} nach unten" ${i===4?'disabled':''}>↓</button></div><button type="button" class="sort-grip" data-sort-grip aria-label="${esc(item.label)} ziehen oder per Pfeiltasten verschieben"><span aria-hidden="true">⠿</span></button>`}</li>`;
  }
  const photoPromises=new Map();
  function loadPictures(root,items){
    if(!root?.querySelectorAll||typeof fetch!=='function')return;
    for(const item of items){
      const key=photoKey(item);
      if(!photoPromises.has(key)){
        if(photoPromises.size>=80)photoPromises.delete(photoPromises.keys().next().value);
        photoPromises.set(key,fetch('/api/photo/'+key,{cache:'no-store',signal:AbortSignal.timeout(15000)}).then(r=>r.ok?r.json():null).then(r=>r?.photo||null).catch(()=>null));
      }
      photoPromises.get(key).then(p=>{
        if(!p||!/^data:image\/(?:png|jpeg|gif|webp);base64,/.test(p.src)){photoPromises.delete(key);return;}
        if(root.isConnected===false)return;
        root.querySelectorAll('[data-sort-photo="'+key+'"]').forEach(el=>{
          const img=document.createElement('img');img.src=p.src;img.alt='Beispielbild: '+item.label;img.decoding='async';el.replaceChildren(img);
        });
        root.querySelectorAll('[data-sort-credit="'+key+'"]').forEach(el=>{
          const link=document.createElement('a');link.textContent='Bildquelle';link.title=p.author+' · '+p.license;link.href=p.fileUrl;link.rel='noopener noreferrer';link.target='_blank';el.replaceChildren(link);
        });
      });
    }
  }
  function mount(list,order,onChange){
    if(!list?.querySelectorAll||!list.addEventListener)return;
    const nodes=new Map(Array.from(list.querySelectorAll('[data-sort-id]'),node=>[node.dataset.sortId,node]));
    let active=null;
    const allowed=()=>state?.phase==='guess'&&state.question?.type==='sort'&&state.myGuess===null&&!pending&&state.deadline>Date.now()+offset;
    function update(){
      order.forEach((id,i)=>{const node=nodes.get(id);node.querySelector('.sort-rank').textContent=i+1;node.querySelector('[data-step="-1"]').disabled=i===0;node.querySelector('[data-step="1"]').disabled=i===order.length-1;});
      onChange(order);
    }
    function move(id,to){
      const from=order.indexOf(id);to=Math.max(0,Math.min(order.length-1,to));if(!allowed()||from<0||from===to)return;
      const node=nodes.get(id);
      order.splice(from,1);order.splice(to,0,id);
      const next=order[to+1];list.insertBefore(node,next?nodes.get(next):null);
      update();Show.cue('counter');
    }
    list.addEventListener('click',e=>{const btn=e.target.closest?.('[data-step]');if(!btn)return;const id=btn.closest('[data-sort-id]').dataset.sortId;move(id,order.indexOf(id)+Number(btn.dataset.step));});
    list.addEventListener('keydown',e=>{if(!e.target.closest?.('[data-sort-grip]')||!['ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();const id=e.target.closest('[data-sort-id]').dataset.sortId;move(id,order.indexOf(id)+(e.key==='ArrowUp'?-1:1));nodes.get(id).querySelector('[data-sort-grip]').focus({preventScroll:true});});
    list.addEventListener('pointerdown',e=>{
      if(!allowed()||(e.button!==undefined&&e.button!==0)||active)return;
      const row=e.target.closest?.('[data-sort-id]');if(!row||e.target.closest('button:not([data-sort-grip]),a'))return;
      // On touch, the handle grabs and the remaining row can scroll naturally.
      if(e.pointerType==='touch'&&!e.target.closest('[data-sort-grip]'))return;
      active={id:row.dataset.sortId,pointerId:e.pointerId,x:e.clientX,y:e.clientY,moved:false};list.setPointerCapture?.(e.pointerId);
      e.preventDefault();if(e.pointerType!=='touch')row.querySelector('[data-sort-grip]').focus({preventScroll:true});
    });
    list.addEventListener('pointermove',e=>{
      if(!active||active.pointerId!==e.pointerId)return;
      if(!active.moved&&Math.hypot(e.clientX-active.x,e.clientY-active.y)<5)return;
      active.moved=true;const row=nodes.get(active.id);row.classList.add('sort-dragging');list.classList.add('drag-active');
      const from=order.indexOf(active.id);let to=from;
      // Cross neighbouring row midpoints rather than swapping continuously
      // as the dragged card changes position. Works for mouse, touch and pen.
      for(let i=0;i<order.length;i++){
        if(i===from)continue;
        const rect=nodes.get(order[i]).getBoundingClientRect(),middle=rect.top+rect.height/2;
        if(i<from&&e.clientY<middle){to=i;break;}
        if(i>from&&e.clientY>middle)to=i;
      }
      move(active.id,to);
    });
    function finish(e){if(!active||active.pointerId!==e.pointerId)return;nodes.get(active.id)?.classList.remove('sort-dragging');list.classList.remove('drag-active');active=null;}
    list.addEventListener('pointerup',finish);list.addEventListener('pointercancel',finish);list.addEventListener('lostpointercapture',finish);
  }
  function renderGuess(){
    const q=state.question,locked=state.myGuess!==null,key='pmd-sort:'+state.code+':'+state.deadline;
    let order=locked?[...state.myGuess]:q.items.map(i=>i.id);
    if(!locked)try{
      const saved=JSON.parse(load(sessionStorage,key)||'null');
      if(Array.isArray(saved)&&saved.length===order.length&&new Set(saved).size===order.length&&saved.every(id=>order.includes(id)))order=saved;
    }catch{}
    app.innerHTML=`<section class="game sort-game">${gameHeader()}<div class="question-panel sort-panel" id="sortPanel"><div class="question-top"><span class="category">${esc(q.category)}</span><div class="timer" id="timer" aria-label="Verbleibende Zeit"><span id="timerText">${Math.ceil((state.roundMs||35000)/1000)}</span></div></div><h1>${esc(q.prompt)}</h1><div class="sort-direction"><span>${esc(q.low)}</span><span class="direction-line">↓</span><span>${esc(q.high)}</span></div><ol class="sort-list" id="sortList" aria-label="Sortierreihenfolge">${order.map((id,i)=>card(byId(q.items,id),i,locked)).join('')}</ol><div class="sort-actions">${locked?'<div class="helper">Deine Reihenfolge ist geheim. Dein Gegner sortiert noch.</div><span class="locked-badge">Eingeloggt ✓</span>':'<div class="helper">Zieh die Karten an die richtige Position oder nutze die Pfeile.</div><button class="primary" id="guessButton" type="button">Reihenfolge einloggen →</button>'}</div></div></section>`;
    const panel=$('sortPanel');loadPictures(panel,q.items);
    if(!locked){
      mount($('sortList'),order,items=>save(sessionStorage,key,JSON.stringify(items)));
      $('guessButton').onclick=()=>act('guess',{guess:[...order],round:state.round});
    }
  }
  function comparison(r,entry,index){
    const count=entry.error===null?null:r.pairs-entry.error;
    return `<div class="sort-comparison ${index!==state.me?'other':''} ${entry.won?'win':''}"><div class="sort-comparison-head"><strong>${esc(entry.name)}${index===state.me?' (du)':''}</strong><span class="sort-pair-score" data-after>${count===null?'Kein Tipp':count+' / '+r.pairs}${entry.won?' · +1 Punkt':''}</span></div>${entry.guess===null?'<p class="helper">Zeit abgelaufen.</p>':`<ol>${entry.guess.map((id,i)=>`<li data-sort-place="${i}" class="${id===r.answer[i]?'right':'wrong'}"><span>${i+1}</span><b>${esc(byId(r.items,id).label)}</b><i data-after>${id===r.answer[i]?'✓':'↕'+(r.answer.indexOf(id)+1)}</i></li>`).join('')}</ol>`}</div>`;
  }
  function renderReveal(){
    const r=state.result,me=r.entries[state.me],other=r.entries[1-state.me],round=state.round;
    const title=me.won&&other.won?'Gleichauf!':me.won?(me.error===0?'Alles richtig!':'Du holst den Punkt!'):other.won?'Dein Gegner hat besser sortiert!':'Kein Punkt in dieser Runde.';
    app.innerHTML=`<section class="game sort-game">${gameHeader(true)}<div class="result-panel sort-panel sort-result revealing ${other.won&&!me.won?'lost':''}" id="revealPanel"><div class="question-top"><span class="category">${esc(r.category)}</span></div><div class="result-question">${esc(r.question)}</div><div class="sort-reveal-title" id="sortRevealTitle">Die richtige Reihenfolge …</div><div class="sort-solution" id="sortSolution">${r.answer.map((id,i)=>{const item=byId(r.items,id);return `<div class="solution-card" data-solution="${i}"><span class="solution-rank">${i+1}</span><div class="solution-inner">${thumb(item)}<strong>${esc(item.label)}</strong><div class="solution-value">${esc(valueLabel(item))}</div><span class="sort-credit" data-sort-credit="${photoKey(item)}">${Show.photo(item.imageTitle,item.category).credit}</span></div></div>`}).join('')}</div><div class="sort-comparisons">${comparison(r,me,state.me)}${comparison(r,other,1-state.me)}</div><div class="sort-verdict" id="sortVerdict" data-after><div class="result-title ${me.won?'win':other.won?'loss':''}">${title}</div><div class="note">Paarvergleiche: Je zwei Elemente ergeben eine Vergleichsfrage. 10 richtige Paare = perfekte Reihenfolge. Die Pfeile zeigen die richtige Position.</div></div></div><div class="continue-row"><div class="continue-count" id="continueCount"></div><button class="primary" id="next">Nächste Runde →</button></div></section>`;
    const panel=$('revealPanel');loadPictures(panel,r.items);
    $('next').onclick=()=>act('next',{round});revealAnimating=true;
    const valid=()=>state?.phase==='reveal'&&state.round===round&&$('revealPanel')===panel;
    const open=(i)=>{panel.querySelector?.('[data-solution="'+i+'"]')?.classList.add('open');};
    const finish=()=>{
      if(!valid())return;clearTimeout(revealTimer);
      r.answer.forEach((_,i)=>open(i));
      $('sortRevealTitle').textContent=r.low+' → '+r.high;
      panel.classList.remove('revealing');panel.classList.add('reveal-done');revealAnimating=false;
      state.players.forEach((p,i)=>{const el=$('score'+i);if(el){el.textContent=p.score;if(r.entries[i].won)el.classList.add('score-pop');}});
      const verdict=Show.verdict(r,state);Show.cue('point');Show.react(verdict.kind,verdict.line,verdict.crowd,verdict.crowdType,me.error!==null?'Du hast '+(r.pairs-me.error)+' von '+r.pairs+' Paaren richtig sortiert.':'Du hast keinen Tipp abgegeben.');patch();
    };
    if(matchMedia('(prefers-reduced-motion: reduce)').matches||!panel.querySelector){finish();return;}
    let i=0;
    function revealNext(){if(!valid())return;if(i>=r.answer.length){finish();return;}open(i++);Show.cue('counter');revealTimer=setTimeout(revealNext,420);}
    revealTimer=setTimeout(revealNext,500);
  }
  return {renderGuess,renderReveal,mount,clear(){clearTimeout(revealTimer);},historyAnswer:r=>r.answer.map(id=>esc(byId(r.items,id).label)).join(' → '),historyGuess:(r,e)=>e.error===null?'Kein Tipp':(r.pairs-e.error)+'/'+r.pairs+' Paare richtig'};
})();
