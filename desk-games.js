'use strict';
/* Zustand und Regeln der Pult-Spiele. Die mit eigenem Spielbrett stehen in party-games.js. Der Server entscheidet alles,
   die Browser zeigen nur an. Zeiten in Millisekunden. */
const crypto=require('node:crypto');
const {mixed,set,finish,NEED,reached,ahead}=require('./desk-core'),{GAMES:PARTY}=require('./party-games');
const {checkBuzzer,findEntry}=require('./desk-questions');
const pictures=require('./picture-questions');
const T={read:20_000,answer:10_000,show:4_500,name:16_000,choose:12_000,load:15_000,lead:1_800,reveal:26_000,hold:7_000,picture:5_500,claim:4_500,vote:9_000,rush:6_500,truth:3_600,open:20_000,bid:14_000,proof:n=>Math.min(90_000,8_000+4_500*n)};
// So viele Bilder dürfen hintereinander nicht laden, bevor das Bilderrätsel aufgibt.
const MISSES=6,MAX_NAMES=40,MAX_CARDS=10,EFFECTS=['blur','tiles','zoom','pixel'];
/* Baut aus gezogenen Fragen die fertigen Spielrunden. */
const buzzerDuel=items=>({id:'buzzer-'+items[0].id,type:'buzzer',category:'Buzzer-Duell',items});
const nameRound=item=>({id:item.id,type:'name',category:'Nenn mir was',items:[item]});
const pictureDuel=items=>({id:'picture-'+items[0].id,type:'picture',category:'Was seh ich da?',items,effects:mixed(EFFECTS)});
const bidRound=item=>({id:'bid-'+item.id,type:'bid',category:'Große Klappe',items:[item]});
// Mehrere Fragen am Stück: Alles oder nichts, Fake-Lexikon, Ohren auf, Zoll! und IQ-Test.
const partyDuel=(type,items)=>({id:type+'-'+items[0].id,type,category:items[0].category,items});
const curlingRound=item=>({id:item.id,type:'curling',category:'Klorollen-Curling',items:[item]});
const tugRound=item=>({id:item.id,type:'tug',category:'Tauziehen',items:[item]});
const rhymeRound=item=>({id:item.id,type:'rhyme',category:'Reim dich!',items:[item]});
const liarRound=topic=>({id:topic.id,type:'liar',category:'Wer lügt?',topic,cards:dealCards(topic)});
/* Zehn Namen, etwa halb wahr, halb gelogen. Leichte kommen zuerst, und nie mehr als dreimal dasselbe hintereinander. */
function dealCards(topic){
  const yes=4+crypto.randomInt(3),take=(truth,n)=>mixed(topic.entries.filter(e=>e.truth===truth)).slice(0,n);
  let cards=[...take(true,yes),...take(false,MAX_CARDS-yes)].map(e=>({e,at:e.level+crypto.randomInt(1000)/2500})).sort((a,b)=>a.at-b.at).map(x=>x.e);
  const streak=()=>cards.some((c,i)=>i>=3&&[1,2,3].every(k=>cards[i-k].truth===c.truth));
  for(let i=0;i<5000&&streak();i++){const k=crypto.randomInt(cards.length-1);[cards[k],cards[k+1]]=[cards[k+1],cards[k]];}
  return cards;
}
function begin(q,turn,now){
  if(PARTY[q.type])return PARTY[q.type].begin(q,turn,now);
  const first=turn%2;
  if(q.type==='picture')return {kind:'picture',step:0,index:0,round:0,stage:'load',since:now,deadline:now+T.load,by:null,wins:[0,0],out:[false,false],shown:0,wrong:null,last:null};
  if(q.type==='liar')return {kind:'liar',step:0,index:0,stage:'claim',since:now,deadline:now+T.claim,picks:[null,null],hits:[0,0],trail:[]};
  if(q.type==='buzzer')return {kind:'buzzer',step:0,index:0,stage:'read',since:now,deadline:now+T.read,by:null,wins:[0,0],last:null};
  const bidding=q.type==='bid',choose=Boolean(q.items[0].choices);
  const stage=choose?'choose':bidding?'bid':'play',duration=choose?T.choose:bidding?T.open:T.name;
  const listRound={kind:q.type,step:0,turn:first,choice:null,said:[],taken:new Set(),stage,since:now,deadline:now+duration,reject:null};
  return bidding?{...listRound,high:0,holder:null,passed:0,bids:[]}:listRound;
}
const listFor=(d,q)=>q.items[0].choices?.[d.choice]??q.items[0];
function chooseTopic(d,choice,now){
  d.choice=choice;
  if(d.kind==='bid')set(d,'bid',T.open,now);
  else set(d,'play',T.name,now);
}
function settleBuzzer(d,q,right,text,now){
  const by=d.by,item=q.items[d.index];
  const point=by===null?null:right?by:1-by;
  if(point!==null)d.wins[point]++;
  d.last={by,right,text,answer:item.answer,point};
  set(d,'show',T.show,now);
}
/* ---------- Was seh ich da? ---------- */
// shown zählt, wie viele Millisekunden des Bilds schon aufgedeckt sind. Während einer Antwort steht die Zeit.
function look(d,now,lead){d.by=null;d.stage='read';d.since=now+lead;d.deadline=d.since+Math.max(T.reveal-d.shown,0)+T.hold;d.step++;}
function ready(d,now){d.missed=0;if(d.stage==='load')look(d,now,T.lead);}
function nextPicture(d,q,now){
  const lead=ahead(d.wins);
  if(d.stage==='load'){d.missed=(d.missed||0)+1;if(d.missed>=MISSES)return finish(d,lead,lead===null?'missing':'score');}
  else if(reached(d.wins))return finish(d,lead,'score');
  d.index++;d.shown=0;d.out=[false,false];d.wrong=d.last=null;d.by=null;set(d,'load',T.load,now);
}
function settlePicture(d,q,by,text,now){d.last={by,right:by!==null,text,answer:q.items[d.index].answer,point:by};if(by!==null)d.wins[by]++;d.round++;set(d,'show',T.picture,now);}
function answerPicture(d,q,text,now){
  const by=d.by;if(pictures.check(q.items[d.index],text))return settlePicture(d,q,by,text,now);
  d.out[by]=true;d.wrong={by,text};if(d.out.every(Boolean))return settlePicture(d,q,null,text,now);
  look(d,now,1200);
}
function tickPicture(d,q,now){
  if(d.stage==='load')return nextPicture(d,q,now);          // Bild kam nicht: Ersatz nehmen
  if(d.stage==='read')return settlePicture(d,q,null,'',now);
  if(d.stage==='answer')return answerPicture(d,q,'',now);
  nextPicture(d,q,now);
}
/* ---------- Wer lügt? ---------- */
// Beide stimmen bei jedem Namen verdeckt ab. Am Ende gewinnt, wer öfter richtig lag. Wer nicht drückt, liegt falsch.
function settleLiar(d,q,now){
  const {name,truth}=q.cards[d.index],right=d.picks.map(p=>p===truth);right.forEach((r,i)=>{if(r)d.hits[i]++;});
  d.trail.push({name,truth,picks:[...d.picks],right});set(d,'show',T.truth,now);
}
function tickLiar(d,q,now){
  if(d.stage==='vote')return settleLiar(d,q,now);
  if(d.stage==='show'){
    const [a,b]=d.hits;if(d.index+1>=q.cards.length)return finish(d,a===b?null:a>b?0:1,a===b?'even':'count');d.index++;
  }
  d.picks=[null,null];set(d,'vote',d.index<5?T.vote:T.rush,now);
}
/* ---------- Große Klappe ---------- */
// Abwechselnd überbieten, bis einer „Zeig's mir!" sagt. Dann muss der Höchstbietende liefern.
function showMe(d,by,now){d.called=by;d.turn=d.holder;d.reject=null;set(d,'proof',T.proof(d.high),now);}
function tickBid(d,now){
  if(d.stage==='proof')return finish(d,1-d.holder,'bluff');
  if(d.holder!==null)return showMe(d,null,now);         // Zeit um: Das letzte Gebot steht
  if(++d.passed>1)return finish(d,null,'silent');
  d.turn=1-d.turn;set(d,'bid',T.open,now);
}
function playBid(d,q,who,b,text,now,fail){
  const list=listFor(d,q);if(d.turn!==who)fail('Du bist gerade nicht dran.',409);
  if(d.stage==='bid'){
    if(b.move==='call'){if(d.holder===null)fail('Noch hat niemand geboten.');return showMe(d,who,now);}
    if(b.move!=='raise')fail('Das geht gerade nicht.');
    if(!Number.isInteger(b.number)||b.number<=d.high||b.number>list.entries.length)fail(b.number>list.entries.length?`Mehr als ${list.entries.length} stehen gar nicht auf der Liste.`:'Du musst höher bieten.');
    d.high=b.number;d.holder=who;d.bids.push({by:who,number:b.number});
    if(d.high===list.entries.length)return showMe(d,null,now);
    d.turn=1-who;return set(d,'bid',T.bid,now);
  }
  if(b.move!=='say')fail('Das geht gerade nicht.');if(!text)fail('Tipp eine Antwort ein.');
  const i=findEntry(list,text);if(i<0||d.taken.has(i)){d.reject={by:who,text,why:i<0?'unknown':'taken'};d.step++;return;}
  d.taken.add(i);d.said.push({by:who,text:list.entries[i].label});d.reject=null;d.step++;
  if(d.said.length>=d.high)finish(d,who,'proved');
}
/* Nach einem erfolgreichen Einspruch: letzte Frage zurücknehmen und an derselben Stelle eine neue stellen. */
function redo(d,q,item,now){
  if(PARTY[d.kind])return PARTY[d.kind].redo(d,q,item,now);
  if(d.stage==='show'){const {point}=d.last;if(point!==null)d.wins[point]--;if(d.kind==='picture')d.round--;}
  q.items[d.index]=item;d.done=null;d.by=null;d.last=d.wrong=null;
  if(d.kind==='picture'){d.shown=0;d.out=[false,false];d.loading=null;return set(d,'load',T.load,now);}
  set(d,'read',T.read,now);
}
/* Kann dieses Pult gerade etwas tun? Nur dann lohnt sich der Klopapier-Joker. */
const BUSY={think:(d,i)=>!d.out[i],pull:()=>true,judge:(d,i)=>d.turn!==i,pack:(d,i)=>d.turn===i,check:(d,i)=>d.turn!==i||d.asked.at(-1)?.a===null,read:(d,i)=>!d.out?.[i],answer:(d,i)=>d.by===i,listen:()=>true,guess:(d,i)=>d.by===i,stake:(d,i)=>d.stakes[i]===null,ask:(d,i)=>d.picks[i]===null,write:(d,i)=>d.texts[i]===null,vote:(d,i)=>d.picks[i]===null,aim:(d,i)=>d.turn===i,choose:(d,i)=>d.turn===i,play:(d,i)=>d.turn===i,bid:(d,i)=>d.turn===i,proof:(d,i)=>d.turn===i};
const busy=(d,i)=>!d.done&&Boolean(BUSY[d.stage]?.(d,i));
/* Während eines Einspruchs steht die Uhr. */
function pause(d,ms){d.since+=ms;d.deadline+=ms;d.step++;if(d.slip)d.slip=d.slip.map(t=>t&&t+ms);}
function tick(d,q,now){
  if(d.done||now<d.deadline)return false;
  if(PARTY[d.kind]){PARTY[d.kind].tick(d,q,now);return true;}
  if(d.stage==='choose'){chooseTopic(d,crypto.randomInt(q.items[0].choices.length),now);return true;}
  if(d.kind==='liar'){tickLiar(d,q,now);return true;}
  if(d.kind==='bid'){tickBid(d,now);return true;}
  if(d.kind==='picture'){tickPicture(d,q,now);return true;}
  if(d.kind==='buzzer'){
    if(d.stage==='read'||d.stage==='answer')settleBuzzer(d,q,false,'',now);
    else{
      if(reached(d.wins))finish(d,ahead(d.wins),'score');
      else{d.index++;d.by=null;d.last=null;set(d,'read',T.read,now);}
    }
  }else finish(d,1-d.turn,'timeout');
  return true;
}
function play(d,q,who,b,now,fail){
  if(d.done)fail('Diese Runde ist vorbei.',409);
  if(PARTY[d.kind])return PARTY[d.kind].play(d,q,who,b,now,fail);
  if(d.stage==='choose'){
    if(b.move!=='choose')fail('Zuerst muss ein Thema gewählt werden.',409);
    if(who!==d.turn)fail('Du bist gerade nicht dran.',409);
    if(b.step!==d.step)fail('Zu spät für die Themenwahl.',409);
    if(!Number.isInteger(b.choice)||!q.items[0].choices[b.choice])fail('Wähle eines der angezeigten Themen.');
    return chooseTopic(d,b.choice,now);
  }
  if(b.move==='choose')fail('Das Thema steht schon fest.',409);
  const text=typeof b.text==='string'?b.text.trim().slice(0,60):'';
  if(d.kind==='buzzer'){
    if(b.move==='buzz'){
      if(d.stage!=='read'||b.step!==d.step)fail('Zu spät gebuzzert.',409);
      d.by=who;set(d,'answer',T.answer,now);return;
    }
    if(b.move==='answer'){
      if(d.stage!=='answer'||d.by!==who)fail('Du bist gerade nicht dran.',409);
      settleBuzzer(d,q,checkBuzzer(q.items[d.index],text),text,now);return;
    }
  }
  if(d.kind==='liar'&&b.move==='vote'){
    if(d.stage!=='vote'||b.number!==d.index+1)fail('Zu spät, die Karte ist durch.',409);
    if(typeof b.truth!=='boolean')fail('Sag Stimmt oder Lügt.');
    if(d.picks[who]!==null)fail('Du hast schon entschieden.',409);
    d.picks[who]=b.truth;if(d.picks.every(p=>p!==null))settleLiar(d,q,now);return;
  }
  if(d.kind==='picture'){
    if(b.move==='buzz'){
      if(d.stage!=='read'||b.step!==d.step)fail('Zu spät gebuzzert.',409);
      if(d.out[who])fail('Bei diesem Bild bist du raus.',409);
      d.shown=Math.min(T.reveal,d.shown+Math.max(0,now-d.since));d.by=who;set(d,'answer',T.answer,now);return;
    }
    if(b.move==='answer'){if(d.stage!=='answer'||d.by!==who)fail('Du bist gerade nicht dran.',409);answerPicture(d,q,text,now);return;}
  }
  if(d.kind==='bid')return playBid(d,q,who,b,text,now,fail);
  if(d.kind==='name'&&b.move==='say'){
    if(d.turn!==who)fail('Du bist gerade nicht dran.',409);
    if(!text)fail('Tipp eine Antwort ein.');
    const list=listFor(d,q),i=findEntry(list,text);
    if(i<0||d.taken.has(i)){d.reject={by:who,text,why:i<0?'unknown':'taken'};d.step++;return;}
    d.taken.add(i);d.said.push({by:who,text:list.entries[i].label});d.reject=null;
    if(d.taken.size>=list.entries.length||d.said.length>=MAX_NAMES)return finish(d,null,'complete');
    d.turn=1-who;set(d,'play',T.name,now);return;
  }
  fail('Das geht gerade nicht.');
}
/* Zwischenstand beim Tippen. Nur das Fake-Lexikon sammelt welche. */
const draft=(d,q,who,g,revision)=>!d.done&&Boolean(PARTY[d.kind]?.draft?.(d,q,who,g,revision));
function view(d,q,me){
  const base={kind:d.kind,step:d.step,stage:d.stage,since:d.since,deadline:d.deadline};
  if(PARTY[d.kind])return {...base,...PARTY[d.kind].view(d,q,me)};
  if(d.kind==='buzzer'){const item=q.items[d.index];return {...base,prompt:item.prompt,voice:item.id,index:d.index,by:d.by,wins:[...d.wins],need:NEED,last:d.stage==='show'?d.last:null};}
  if(d.kind==='liar'){const c=q.cards[d.index],on=d.stage!=='claim';return {...base,hits:[...d.hits],claim:q.topic.claim,voice:q.topic.id,number:d.index+1,count:q.cards.length,name:on?c.name:null,nameVoice:on?c.voice:null,answered:d.picks.map(p=>p!==null),pick:d.picks[me]??null,trail:d.trail};}
  if(d.kind==='picture'){const p=q.items[d.index],nth=d.stage==='show'?d.round-1:d.round;return {...base,photoId:p.id,hint:p.hint,topic:p.kind,effect:q.effects[nth%q.effects.length],seed:parseInt(crypto.createHash('sha256').update(p.id+nth).digest('hex').slice(0,7),16),number:nth+1,shown:d.shown,reveal:T.reveal,by:d.by,out:[...d.out],wins:[...d.wins],need:NEED,wrong:d.wrong,last:d.stage==='show'?d.last:null};}
  if(d.stage==='choose')return {...base,turn:d.turn,choices:q.items[0].choices.map(({title,prompt})=>({title,prompt}))};
  const l=listFor(d,q);
  const round={...base,title:l.title,prompt:l.prompt,voice:l.voice||l.id,turn:d.turn,said:d.said,total:l.entries.length,reject:d.reject};
  return d.kind==='bid'?{...round,high:d.high,holder:d.holder,called:d.called??null,bids:d.bids}:round;
}
function result(d,q){
  const {winner,reason}=d.done;
  if(PARTY[d.kind])return {...PARTY[d.kind].result(d,q),reason,winner};
  if(d.kind==='buzzer')return {title:'Buzzer-Duell',question:'Buzzer-Duell',detail:'Endstand '+d.wins[0]+' zu '+d.wins[1],tallies:d.wins.map(w=>w+(w===1?' Frage':' Fragen')),reason,winner};
  if(d.kind==='liar')return {title:'Wer lügt?',question:q.topic.claim,detail:'Endstand '+d.hits[0]+' zu '+d.hits[1],trail:d.trail,tallies:d.hits.map(h=>h+' von '+d.trail.length+' richtig'),reason,winner};
  if(d.kind==='picture')return {title:'Was seh ich da?',question:'Was seh ich da?',detail:'Endstand '+d.wins[0]+' zu '+d.wins[1],tallies:d.wins.map(w=>w+(w===1?' Bild':' Bilder')+' erkannt'),reason,winner};
  const list=listFor(d,q);
  if(d.kind==='bid'){const left=list.entries.filter((_,i)=>!d.taken.has(i)).map(e=>e.label);return {title:'Große Klappe',question:list.prompt,detail:d.holder===null?'Niemand hat geboten':`${d.said.length} von ${d.high} geliefert`,bidder:d.holder,high:d.high,missing:left.slice(0,14),more:Math.max(0,left.length-14),tallies:[0,1].map(i=>{const top=d.bids.filter(b=>b.by===i).at(-1);return top?'Gebot '+top.number:'Kein Gebot';}),reason,winner};}
  const rest=list.entries.filter((_,i)=>!d.taken.has(i)).map(e=>e.label);
  return {title:list.title,question:list.prompt,detail:d.said.length+' von '+list.entries.length+' genannt',missing:rest.slice(0,14),more:Math.max(0,rest.length-14),tallies:[0,1].map(i=>d.said.filter(s=>s.by===i).length+' genannt'),reason,winner};
}
module.exports={busy,partyDuel,curlingRound,tugRound,rhymeRound,bidRound,redo,pause,buzzerDuel,nameRound,pictureDuel,liarRound,ready,nextPicture,begin,tick,play,draft,view,result,T};
