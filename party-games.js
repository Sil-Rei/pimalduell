'use strict';
/* Die vier Pult-Spiele mit eigenem Spielbrett: Alles oder nichts, Fake-Lexikon, Ohren auf und Klorollen-Curling.
   Jedes liefert begin, tick, play, view, result und redo. Entschieden wird nur hier auf dem Server. */
const {mixed,set,finish}=require('./desk-core');
const lexikon=require('./lexikon-questions');
const curl=require('./public/js/curling.mjs');
const T={stake:18_000,ask:20_000,pay:6_500,write:55_000,vote:32_000,truth:15_000,listen:26_000,guess:9_000,heard:5_500,aim:22_000};
const other=i=>1-i,ahead=([a,b])=>a===b?null:a>b?0:1;

/* ---------- Alles oder nichts ---------- */
// Sechs Fragen, 100 Wollknäuel Startkapital. Der Mindesteinsatz steigt, sonst sitzt einer sein Budget einfach aus.
const START=100,BLINDS=[5,10,15,20,30,40],LOAN=25,ROUNDS=BLINDS.length,EXTRA=2;
const blind=d=>BLINDS[Math.min(d.index,ROUNDS-1)],least=(d,i)=>Math.min(blind(d),d.chips[i]);
const factor=item=>item.level===3?2:1;
function askAll(d,q,now){
  d.stakes=d.stakes.map((s,i)=>s??least(d,i));d.options=mixed([q.items[d.index].answer,...q.items[d.index].wrong]);set(d,'ask',T.ask,now);
}
function pay(d,q,now){
  const item=q.items[d.index],before=[...d.chips],right=d.picks.map(p=>p!==null&&d.options[p]===item.answer);
  const change=right.map((r,i)=>r?d.stakes[i]*factor(item):-d.stakes[i]);d.chips=d.chips.map((c,i)=>c+change[i]);
  // Einmal hilft der Pfandleiher. Nach der letzten Frage nicht mehr, sonst lohnte sich das Verlieren.
  const more=d.index+1<ROUNDS,loan=d.chips.map((c,i)=>c===0&&more&&!d.loans[i]);loan.forEach((yes,i)=>{if(yes){d.chips[i]=LOAN;d.loans[i]=true;}});
  d.undo={before,loan};d.last={answer:item.answer,right,change,loan,picks:d.picks.map(p=>p===null?null:d.options[p])};d.trail.push([...d.chips]);set(d,'pay',T.pay,now);
}
const allin={
  begin:(q,turn,now)=>({kind:'allin',step:0,index:0,stage:'stake',since:now,deadline:now+T.stake+2500,chips:[START,START],stakes:[null,null],picks:[null,null],loans:[false,false],trail:[[START,START]],wins:[0,0],last:null}),
  tick(d,q,now){
    if(d.stage==='stake')return askAll(d,q,now);
    if(d.stage==='ask')return pay(d,q,now);
    const broke=d.chips.map(c=>c===0),lead=ahead(d.chips),end=(w,why)=>{if(w!==null)d.wins[w]=1;finish(d,w,why);};
    if(broke.some(Boolean))return end(lead,broke.every(Boolean)?'allbroke':'broke');
    if(d.index+1>=ROUNDS&&(lead!==null||d.index+1>=q.items.length))return end(lead,lead===null?'samechips':'chips');
    d.index++;d.stakes=[null,null];d.picks=[null,null];d.last=null;set(d,'stake',T.stake,now);
  },
  play(d,q,who,b,now,fail){
    if(b.step!==d.step)fail('Zu spät, es geht schon weiter.',409);
    if(b.move==='stake'&&d.stage==='stake'){
      if(d.stakes[who]!==null)fail('Dein Einsatz liegt schon.',409);
      if(!Number.isInteger(b.number)||b.number<least(d,who)||b.number>d.chips[who])fail(`Setze zwischen ${least(d,who)} und ${d.chips[who]}.`);
      d.stakes[who]=b.number;if(d.stakes.every(s=>s!==null))askAll(d,q,now);return;
    }
    if(b.move==='pick'&&d.stage==='ask'){
      if(d.picks[who]!==null)fail('Du hast schon geantwortet.',409);
      if(!Number.isInteger(b.number)||!d.options[b.number])fail('Wähle eine der Antworten.');
      d.picks[who]=b.number;if(d.picks.every(p=>p!==null))pay(d,q,now);return;
    }
    fail('Das geht gerade nicht.',409);
  },
  view(d,q,me){
    const item=q.items[d.index],open=d.stage!=='stake',mine=d.stage==='stake'?d.stakes[me]:d.picks[me];
    return {index:d.index,count:ROUNDS,chips:d.stage==='pay'?d.undo.before:d.chips,after:d.stage==='pay'?d.chips:null,topic:item.topic,level:item.level,factor:factor(item),blind:least(d,me),blindNow:blind(d),loans:d.loans,trail:d.trail,mine,
      done:(d.stage==='stake'?d.stakes:d.picks).map(x=>x!==null),stakes:open?d.stakes:null,prompt:open?item.prompt:null,voice:open?item.id:null,options:open?d.options:null,last:d.stage==='pay'?d.last:null};
  },
  result(d){return {title:'Alles oder nichts',question:'Alles oder nichts',detail:`Kontostand ${d.chips[0]} zu ${d.chips[1]}`,tallies:d.chips.map(c=>c?c+' Knäuel':'Pleite'),curve:d.trail};},
  redo(d,q,item,now){
    if(d.stage==='pay'){d.chips=d.undo.before;d.trail.pop();d.undo.loan.forEach((yes,i)=>{if(yes)d.loans[i]=false;});}
    q.items[d.index]=item;d.done=null;d.wins=[0,0];d.stakes=[null,null];d.picks=[null,null];d.last=null;set(d,'stake',T.stake,now);
  },
};

/* ---------- Fake-Lexikon ---------- */
// Jeder erfindet eine Erklärung. Danach stehen die echte, die des anderen und zwei vom Haus zur Wahl.
const GOAL=3,SHORTEST=3;
/* Taugt der Text als Lüge? why steht beim Abgeben da, lost erst bei der Wahl. */
function judge(raw,d,q,who){
  const text=lexikon.tidy(raw);
  if(text.length<SHORTEST)return {why:'Ein bisschen mehr Mühe beim Lügen, bitte.',lost:'Da stand zu wenig.'};
  if(lexikon.tooTrue(text,q.items[d.index]))return {why:'Zu nah an der Wahrheit! Denk dir was Falsches aus.',lost:'Sie war zu nah an der Wahrheit.'};
  if(d.texts[other(who)]?.toLowerCase()===text.toLowerCase())return {why:'Genau das hat das andere Pult auch geschrieben. Denk dir was anderes aus.',lost:'Das andere Pult hatte genau dieselbe.'};
  return {text};
}
// Zeit um: Was im Feld steht, gilt als abgegeben.
function collect(d,q){d.texts.forEach((t,i)=>{if(t!==null||!d.drafts[i]?.text.trim())return;const r=judge(d.drafts[i].text,d,q,i);if(r.text)d.texts[i]=r.text;else d.lost[i]=r.lost;});}
const blank=d=>{d.texts=[null,null];d.picks=[null,null];d.drafts=[null,null];d.lost=[null,null];d.options=[];};
function openVote(d,q,now){
  const item=q.items[d.index],real={text:item.meaning,by:'truth'},own=d.texts.flatMap((text,by)=>text?[{text,by}]:[]),fakes=mixed(item.fakes).slice(0,4-own.length).map(text=>({text,by:'house'}));
  d.options=mixed([real,...own,...fakes]);set(d,'vote',T.vote,now);
}
function solve(d,now){
  const gain=[0,0],picked=d.picks.map(p=>p===null?null:d.options[p].by);
  picked.forEach((by,i)=>{if(by==='truth')gain[i]++;else if(by===other(i))gain[other(i)]++;});gain.forEach((g,i)=>{d.wins[i]+=g;});
  d.gain=gain;d.fooled=picked.map((by,i)=>by===other(i));d.found=picked.map(by=>by==='truth');set(d,'truth',T.truth,now);
}
const lexikonGame={
  begin:(q,turn,now)=>({kind:'lexikon',step:0,index:0,stage:'write',since:now,deadline:now+T.write+3000,texts:[null,null],picks:[null,null],drafts:[null,null],lost:[null,null],options:[],wins:[0,0]}),
  tick(d,q,now){
    if(d.stage==='write'){collect(d,q);return openVote(d,q,now);}
    if(d.stage==='vote')return solve(d,now);
    const lead=ahead(d.wins),top=Math.max(...d.wins);
    if(top>=GOAL&&lead!==null||d.index+1>=q.items.length)return finish(d,lead,lead===null?'samepoints':'points');
    d.index++;blank(d);set(d,'write',T.write,now);
  },
  // Mitschrift beim Tippen. Sieht nur, wer schreibt.
  draft(d,q,who,g,revision){
    if(d.stage!=='write'||d.texts[who]!==null||g?.word!==q.items[d.index].word||typeof g.text!=='string')return false;
    if(revision>(d.drafts[who]?.revision??0))d.drafts[who]={text:g.text.slice(0,120),revision};return true;
  },
  play(d,q,who,b,now,fail){
    if(b.step!==d.step)fail('Zu spät, es geht schon weiter.',409);
    if(b.move==='write'&&d.stage==='write'){
      if(d.texts[who]!==null)fail('Deine Erklärung liegt schon.',409);
      const {text,why}=judge(b.text,d,q,who);if(why)fail(why);
      d.texts[who]=text;if(d.texts.every(Boolean))openVote(d,q,now);return;
    }
    if(b.move==='pick'&&d.stage==='vote'){
      if(d.picks[who]!==null)fail('Du hast schon gewählt.',409);
      const o=Number.isInteger(b.number)?d.options[b.number]:null;if(!o)fail('Wähle eine der Erklärungen.');if(o.by===who)fail('Die ist von dir. So leicht geht’s nicht.');
      d.picks[who]=b.number;if(d.picks.every(p=>p!==null))solve(d,now);return;
    }
    fail('Das geht gerade nicht.',409);
  },
  view(d,q,me){
    const item=q.items[d.index],show=d.stage==='truth';
    return {index:d.index,count:q.items.length,need:GOAL,word:item.word,voice:item.id,wins:[...d.wins],mine:d.stage==='write'?d.texts[me]:d.picks[me],done:(d.stage==='write'?d.texts:d.picks).map(x=>x!==null),
      draft:d.stage==='write'?d.drafts[me]?.text||'':null,lost:d.stage==='vote'?d.lost[me]:null,
      options:d.stage==='write'?null:d.options.map(o=>show?{...o}:{text:o.text,own:o.by===me}),picks:show?d.picks:null,gain:show?d.gain:null,fooled:show?d.fooled:null,found:show?d.found:null,meaning:show?item.meaning:null,more:show?item.more||'':null};
  },
  result(d){return {title:'Fake-Lexikon',question:'Fake-Lexikon',detail:`Endstand ${d.wins[0]} zu ${d.wins[1]}`,tallies:d.wins.map(w=>w+(w===1?' Punkt':' Punkte'))};},
  redo(d,q,item,now){
    if(d.stage==='truth')d.gain.forEach((g,i)=>{d.wins[i]-=g;});
    q.items[d.index]=item;d.done=null;blank(d);set(d,'write',T.write,now);
  },
};

/* ---------- Ohren auf ---------- */
// Wer etwas erkennt, buzzert und bekommt vier Antworten. Liegt er falsch, darf das andere Pult aus dem Rest wählen.
const NEED=3,MAX=5,SPARE_EARS=2;
const heardOut=(wins,played)=>{const lead=Math.abs(wins[0]-wins[1]);return lead>0&&(Math.max(...wins)>=NEED||lead>MAX-played)||played>=MAX&&!wins[0]&&!wins[1]||played>=MAX+SPARE_EARS;};
function hear(d,q,by,now){const item=q.items[d.index];if(by!==null)d.wins[by]++;d.last={by,answer:item.answer,wrong:[...d.wrong],note:item.note||''};d.by=null;set(d,'heard',T.heard,now);}
function miss(d,q,option,now){
  d.wrong.push({by:d.by,option});if(d.wrong.length>1)return hear(d,q,null,now);
  d.by=other(d.by);set(d,'guess',T.guess,now);
}
const ears={
  begin:(q,turn,now)=>({kind:'ears',step:0,index:0,stage:'listen',since:now,deadline:now+T.listen,by:null,wrong:[],options:null,wins:[0,0],last:null}),
  tick(d,q,now){
    if(d.stage==='listen')return hear(d,q,null,now);
    if(d.stage==='guess')return miss(d,q,null,now);
    if(heardOut(d.wins,d.index+1)||d.index+1>=q.items.length){const w=ahead(d.wins);return finish(d,w,'score');}
    d.index++;d.by=null;d.wrong=[];d.options=null;d.last=null;set(d,'listen',T.listen,now);
  },
  play(d,q,who,b,now,fail){
    if(b.step!==d.step)fail('Zu spät gebuzzert.',409);
    if(b.move==='buzz'&&d.stage==='listen'){const item=q.items[d.index];d.by=who;d.options=mixed([item.answer,...item.wrong]);return set(d,'guess',T.guess,now);}
    if(b.move==='pick'&&d.stage==='guess'){
      if(d.by!==who)fail('Du bist gerade nicht dran.',409);
      const option=Number.isInteger(b.number)?d.options[b.number]:null;if(!option||d.wrong.some(w=>w.option===option))fail('Wähle eine der Antworten.');
      return option===q.items[d.index].answer?hear(d,q,who,now):miss(d,q,option,now);
    }
    fail('Das geht gerade nicht.',409);
  },
  view(d,q){
    const item=q.items[d.index],next=q.items[d.index+1];
    return {index:d.index,count:MAX,need:NEED,sort:item.sort,prompt:item.prompt,clip:item.keys,ahead:next?.keys||null,by:d.by,wins:[...d.wins],options:d.options,wrong:d.wrong.map(w=>w.option),last:d.stage==='heard'?d.last:null};
  },
  result(d){return {title:'Ohren auf!',question:'Ohren auf!',detail:`Endstand ${d.wins[0]} zu ${d.wins[1]}`,tallies:d.wins.map(w=>w+' erkannt')};},
  redo(d,q,item,now){
    if(d.stage==='heard'&&d.last.by!==null)d.wins[d.last.by]--;
    q.items[d.index]=item;d.done=null;d.by=null;d.wrong=[];d.options=null;d.last=null;set(d,'listen',T.listen,now);
  },
};

/* ---------- Klorollen-Curling ---------- */
// Abwechselnd je drei Rollen. Am Ende zählt, wessen Rolle am nächsten an der Schüssel liegt.
const ROLLS=3;
const curling={
  begin:(q,turn,now)=>({kind:'curling',step:0,stage:'aim',since:now,deadline:now+T.aim+3500,turn:turn%2,rolls:[],thrown:[0,0],last:null}),
  tick(d,q,now){
    if(d.stage==='aim'){d.thrown[d.turn]++;d.last={by:d.turn,skipped:true,before:d.rolls};return set(d,'slide',1800,now);}
    if(d.thrown.every(n=>n>=ROLLS)){const s=curl.score(d.rolls);return finish(d,s.by,s.by===null?'empty':'near');}
    d.turn=other(d.turn);set(d,'aim',T.aim,now);
  },
  play(d,q,who,b,now,fail){
    if(b.move!=='throw'||d.stage!=='aim'||b.step!==d.step)fail('Zu spät, die Rolle ist weg.',409);
    if(d.turn!==who)fail('Du bist gerade nicht dran.',409);
    const shot=curl.validShot(b);if(!shot)fail('So kann man nicht werfen.');
    const before=d.rolls,run=curl.slide(before,{...shot,by:who},q.items[0].rink);
    d.rolls=run.rolls;d.thrown[who]++;d.last={by:who,...shot,before,out:run.out};set(d,'slide',Math.round(run.seconds*1000)+1100,now);
  },
  view(d,q){return {rink:q.items[0].rink,name:q.items[0].title,voice:q.items[0].id,turn:d.turn,rolls:d.rolls,left:d.thrown.map(n=>ROLLS-n),last:d.stage==='slide'?d.last:null,standing:curl.score(d.rolls)};},
  result(d,q){
    const s=curl.score(d.rolls),near=[0,1].map(i=>curl.best(d.rolls,i));
    return {title:'Klorollen-Curling',question:q.items[0].title,detail:s.by===null?'Keine Rolle blieb auf der Bahn':`Beste Rolle: ${Math.round(Math.min(...near)*100)} cm neben der Mitte`,tallies:near.map(n=>n===Infinity?'Keine Rolle':Math.round(n*100)+' cm'),rink:q.items[0].rink,rolls:d.rolls};
  },
};
const GAMES={allin,lexikon:lexikonGame,ears,curling};
module.exports={GAMES,T,START,ROUNDS,EXTRA,BLINDS,LOAN,ROLLS,EARS_ITEMS:MAX+SPARE_EARS,WORDS:5,ALLIN_ITEMS:ROUNDS+EXTRA};
