'use strict';
/* Zustand und Regeln der vier Pult-Spiele. Der Server entscheidet alles,
   die Browser zeigen nur an. Zeiten in Millisekunden. */
const crypto=require('node:crypto');
const {checkBuzzer,findEntry}=require('./desk-questions');
const pictures=require('./picture-questions');
const T={read:20_000,answer:10_000,show:4_500,name:16_000,load:15_000,lead:1_800,reveal:26_000,hold:7_000,picture:5_500,claim:4_500,vote:9_000,rush:6_500,truth:3_400,split:5_000};
// Wer zuerst drei Fragen hat, gewinnt. Steht es nach fünf gleich, gibt es noch zwei Entscheidungsfragen.
const NEED=3,MAX=5,EXTRA=2,MAX_NAMES=40,SPARE=3,MAX_CARDS=10,EFFECTS=['blur','tiles','zoom','pixel'];
const mixed=list=>{const a=[...list];for(let i=a.length-1;i>0;i--){const j=crypto.randomInt(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;};
/* Baut aus gezogenen Fragen die fertigen Spielrunden. */
const buzzerDuel=items=>({id:'buzzer-'+items[0].id,type:'buzzer',category:'Buzzer-Duell',items});
const nameRound=item=>({id:item.id,type:'name',category:'Nenn mir was',items:[item]});
const pictureDuel=items=>({id:'picture-'+items[0].id,type:'picture',category:'Was seh ich da?',items,effects:mixed(EFFECTS)});
const liarRound=topic=>({id:topic.id,type:'liar',category:'Wer lügt?',topic,cards:dealCards(topic)});
/* Zehn Namen, etwa halb wahr, halb gelogen. Leichte kommen zuerst, und nie mehr als dreimal dasselbe hintereinander. */
function dealCards(topic){
  const yes=4+crypto.randomInt(3),take=(truth,n)=>mixed(topic.entries.filter(e=>e.truth===truth)).slice(0,n);
  let cards=[...take(true,yes),...take(false,MAX_CARDS-yes)].map(e=>({e,at:e.level+crypto.randomInt(1000)/2500})).sort((a,b)=>a.at-b.at).map(x=>x.e);
  const streak=()=>cards.some((c,i)=>i>=3&&[1,2,3].every(k=>cards[i-k].truth===c.truth));
  for(let i=0;i<200&&streak();i++){const k=crypto.randomInt(cards.length-1);[cards[k],cards[k+1]]=[cards[k+1],cards[k]];}
  return cards;
}
function begin(q,roundIndex,now){
  const first=roundIndex%2;
  if(q.type==='picture')return {kind:'picture',step:0,index:0,round:0,stage:'load',since:now,deadline:now+T.load,by:null,wins:[0,0],out:[false,false],shown:0,wrong:null,last:null};
  if(q.type==='liar')return {kind:'liar',step:0,index:0,stage:'claim',since:now,deadline:now+T.claim,picks:[null,null],hits:[0,0],trail:[]};
  if(q.type==='buzzer')return {kind:'buzzer',step:0,index:0,stage:'read',since:now,deadline:now+T.read,by:null,wins:[0,0],last:null};
  return {kind:'name',step:0,turn:first,said:[],taken:new Set(),stage:'play',since:now,deadline:now+T.name,reject:null};
}
// Jede Änderung zählt step hoch, damit verspätete Klicks ins Leere laufen.
function set(d,stage,ms,now){d.stage=stage;d.since=now;d.deadline=now+ms;d.step++;}
const decided=(wins,played)=>wins.some(w=>w>=NEED)||played>=MAX&&(wins[0]!==wins[1]||!wins[0])||played>=MAX+EXTRA;
function finish(d,winner,reason){d.done={winner,reason};d.step++;}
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
function ready(d,now){if(d.stage==='load')look(d,now,T.lead);}
function nextPicture(d,q,now){
  const over=decided(d.wins,d.round)||d.index+1>=q.items.length,[a,b]=d.wins;
  if(over)return finish(d,a===b?null:a>b?0:1,!d.round?'missing':a+b?'score':'none');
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
// Beide stimmen verdeckt ab. Liegt genau einer richtig, ist das Spiel entschieden. Wer nicht drückt, liegt falsch.
function settleLiar(d,q,now){
  const {name,truth}=q.cards[d.index],right=d.picks.map(p=>p===truth);right.forEach((r,i)=>{if(r)d.hits[i]++;});
  d.trail.push({name,truth,picks:[...d.picks],right});set(d,'show',right[0]===right[1]?T.truth:T.split,now);
}
function tickLiar(d,q,now){
  if(d.stage==='vote')return settleLiar(d,q,now);
  if(d.stage==='show'){
    const {right}=d.trail.at(-1);if(right[0]!==right[1])return finish(d,right[0]?0:1,'split');
    if(d.index+1>=q.cards.length)return finish(d,null,'even');d.index++;
  }
  d.picks=[null,null];set(d,'vote',d.index<5?T.vote:T.rush,now);
}
function tick(d,q,now){
  if(d.done||now<d.deadline)return false;
  if(d.kind==='liar'){tickLiar(d,q,now);return true;}
  if(d.kind==='picture'){tickPicture(d,q,now);return true;}
  if(d.kind==='buzzer'){
    if(d.stage==='read'||d.stage==='answer')settleBuzzer(d,q,false,'',now);
    else{
      const over=decided(d.wins,d.index+1)||d.index+1>=q.items.length;
      if(over)finish(d,d.wins[0]===d.wins[1]?null:d.wins[0]>d.wins[1]?0:1,'score');
      else{d.index++;d.by=null;d.last=null;set(d,'read',T.read,now);}
    }
  }else finish(d,1-d.turn,'timeout');
  return true;
}
function play(d,q,who,b,now,fail){
  if(d.done)fail('Diese Runde ist vorbei.',409);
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
  if(d.kind==='name'&&b.move==='say'){
    if(d.turn!==who)fail('Du bist gerade nicht dran.',409);
    if(!text)fail('Tipp eine Antwort ein.');
    const list=q.items[0],i=findEntry(list,text);
    if(i<0||d.taken.has(i)){d.reject={by:who,text,why:i<0?'unknown':'taken'};d.step++;return;}
    d.taken.add(i);d.said.push({by:who,text:list.entries[i].label});d.reject=null;
    if(d.taken.size>=list.entries.length||d.said.length>=MAX_NAMES)return finish(d,null,'complete');
    d.turn=1-who;set(d,'play',T.name,now);return;
  }
  fail('Das geht gerade nicht.');
}
function view(d,q,me){
  const base={kind:d.kind,step:d.step,stage:d.stage,since:d.since,deadline:d.deadline};
  if(d.kind==='buzzer'){const item=q.items[d.index];return {...base,prompt:item.prompt,voice:item.id,index:d.index,count:MAX,by:d.by,wins:[...d.wins],need:NEED,last:d.stage==='show'?d.last:null};}
  if(d.kind==='liar'){const c=q.cards[d.index],on=d.stage!=='claim';return {...base,claim:q.topic.claim,voice:q.topic.id,number:d.index+1,count:q.cards.length,name:on?c.name:null,nameVoice:on?c.voice:null,answered:d.picks.map(p=>p!==null),pick:d.picks[me]??null,trail:d.trail};}
  if(d.kind==='picture'){const p=q.items[d.index],nth=d.stage==='show'?d.round-1:Math.min(d.round,MAX+EXTRA-1);return {...base,photoId:p.id,hint:p.hint,topic:p.kind,effect:q.effects[nth%q.effects.length],seed:parseInt(crypto.createHash('sha256').update(p.id+nth).digest('hex').slice(0,7),16),number:nth+1,count:MAX,shown:d.shown,reveal:T.reveal,by:d.by,out:[...d.out],wins:[...d.wins],need:NEED,wrong:d.wrong,last:d.stage==='show'?d.last:null};}
  return {...base,title:q.items[0].title,prompt:q.items[0].prompt,voice:q.items[0].id,turn:d.turn,said:d.said,total:q.items[0].entries.length,reject:d.reject};
}
function result(d,q){
  const {winner,reason}=d.done;
  if(d.kind==='buzzer')return {title:'Buzzer-Duell',question:'Buzzer-Duell',detail:'Endstand '+d.wins[0]+' zu '+d.wins[1],tallies:d.wins.map(w=>w+(w===1?' Frage':' Fragen')),reason,winner};
  if(d.kind==='liar')return {title:'Wer lügt?',question:q.topic.claim,detail:d.trail.length+(d.trail.length===1?' Name':' Namen')+' gespielt',trail:d.trail,tallies:d.hits.map(h=>h+' von '+d.trail.length+' richtig'),reason,winner};
  if(d.kind==='picture')return {title:'Was seh ich da?',question:'Was seh ich da?',detail:'Endstand '+d.wins[0]+' zu '+d.wins[1],tallies:d.wins.map(w=>w+(w===1?' Bild':' Bilder')+' erkannt'),reason,winner};
  const list=q.items[0],rest=list.entries.filter((_,i)=>!d.taken.has(i)).map(e=>e.label);
  return {title:list.title,question:list.prompt,detail:d.said.length+' von '+list.entries.length+' genannt',missing:rest.slice(0,14),more:Math.max(0,rest.length-14),tallies:[0,1].map(i=>d.said.filter(s=>s.by===i).length+' genannt'),reason,winner};
}
module.exports={buzzerDuel,nameRound,pictureDuel,liarRound,SPARE,ready,nextPicture,begin,tick,play,view,result,T};
