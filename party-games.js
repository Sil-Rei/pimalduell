'use strict';
/* Die Pult-Spiele mit eigenem Spielbrett: Alles oder nichts, Fake-Lexikon, Ohren auf, Klorollen-Curling, Tauziehen, Zoll!, Reim dich! und IQ-Test.
   Jedes liefert begin, tick, play, view, result und redo. Entschieden wird nur hier auf dem Server. */
const crypto=require('node:crypto');
const {mixed,set,finish,NEED,reached,ahead}=require('./desk-core');
const lexikon=require('./lexikon-questions');
const curl=require('./public/js/curling.mjs'),rope=require('./tug-questions'),{ASK,SAY}=require('./customs-questions'),rhymes=require('./rhyme-questions'),{NAMES:SORTS,key}=require('./iq-questions');
const T={stake:18_000,ask:20_000,pay:6_500,write:55_000,vote:32_000,truth:15_000,listen:26_000,guess:9_000,heard:5_500,aim:22_000,ready:3_600,pull:40_000,squeeze:7_000,slip:1_500,splash:3_200,pack:22_000,check:50_000,answer:16_000,open:10_500,judge:9_000,think:36_000,hard:46_000,last:13_000,solved:7_500};
const other=i=>1-i;

/* ---------- Alles oder nichts ---------- */
// Sechs Fragen, 100 Wollknäuel Startkapital. Der Mindesteinsatz steigt, sonst sitzt einer sein Budget einfach aus.
// Liegen danach beide gleichauf, geht es weiter, bis einer mehr hat.
const START=100,BLINDS=[5,10,15,20,30,40],LOAN=25,ROUNDS=BLINDS.length;
const blind=d=>BLINDS[Math.min(d.index,ROUNDS-1)],least=(d,i)=>Math.min(blind(d),d.chips[i]);
const factor=item=>item.level===3?2:1;
function askAll(d,q,now){
  d.stakes=d.stakes.map((s,i)=>s??least(d,i));d.options=mixed([q.items[d.index].answer,...q.items[d.index].wrong]);set(d,'ask',T.ask,now);
}
function pay(d,q,now){
  const item=q.items[d.index],before=[...d.chips],right=d.picks.map(p=>p!==null&&d.options[p]===item.answer);
  const change=right.map((r,i)=>r?d.stakes[i]*factor(item):-d.stakes[i]);d.chips=d.chips.map((c,i)=>c+change[i]);
  // Einmal hilft der Pfandleiher. Nach der letzten Frage nicht mehr, sonst lohnte sich das Verlieren.
  // Sind beide zugleich pleite, bekommen beide wieder etwas, denn einer muss am Ende gewinnen.
  const more=d.index+1<ROUNDS,both=d.chips.every(c=>c===0),loans=[...d.loans],loan=d.chips.map((c,i)=>c===0&&(both||more&&!d.loans[i]));loan.forEach((yes,i)=>{if(yes){d.chips[i]=LOAN;d.loans[i]=true;}});
  d.undo={before,loans};d.last={answer:item.answer,right,change,loan,picks:d.picks.map(p=>p===null?null:d.options[p])};d.trail.push([...d.chips]);set(d,'pay',T.pay,now);
}
const allin={
  begin:(q,turn,now)=>({kind:'allin',step:0,index:0,stage:'stake',since:now,deadline:now+T.stake+2500,chips:[START,START],stakes:[null,null],picks:[null,null],loans:[false,false],trail:[[START,START]],wins:[0,0],last:null}),
  tick(d,q,now){
    if(d.stage==='stake')return askAll(d,q,now);
    if(d.stage==='ask')return pay(d,q,now);
    const lead=ahead(d.chips),broke=d.chips.includes(0);
    if(lead!==null&&(broke||d.index+1>=ROUNDS)){d.wins[lead]=1;return finish(d,lead,broke?'broke':'chips');}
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
    if(d.stage==='pay'){d.chips=d.undo.before;d.trail.pop();d.loans=d.undo.loans;}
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
    if(top>=GOAL&&lead!==null)return finish(d,lead,'points');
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
    return {index:d.index,need:GOAL,word:item.word,voice:item.id,wins:[...d.wins],mine:d.stage==='write'?d.texts[me]:d.picks[me],done:(d.stage==='write'?d.texts:d.picks).map(x=>x!==null),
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
    if(reached(d.wins))return finish(d,ahead(d.wins),'score');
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
    return {index:d.index,need:NEED,sort:item.sort,prompt:item.prompt,clip:item.keys,ahead:next?.keys||null,by:d.by,wins:[...d.wins],options:d.options,wrong:d.wrong.map(w=>w.option),last:d.stage==='heard'?d.last:null};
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

/* ---------- Tauziehen ---------- */
// Beide beantworten dieselben Fragen, jeder in seinem Tempo. pos zeigt, wie weit das Seil gewandert ist: minus zu Rot, plus zu Blau.
// Nach einer Weile wächst die Matschgrube, bis am Ende ein einziger Zug reicht.
const REACH=8,HEAVE=3;
const askTug=(d,q,n)=>{while(d.asks.length<=n)d.asks.push(rope.next(q.items[0],d.asks.length,d.used));return d.asks[n];};
function drag(d,who,by,now){d.pos+=(who?1:-1)*by;if(Math.abs(d.pos)>=d.reach){d.won=d.pos>0?1:0;d.slip=[0,0];set(d,'splash',T.splash,now);}}
const tug={
  begin:(q,turn,now)=>({kind:'tug',step:0,stage:'ready',since:now,deadline:now+T.ready+1500,pos:0,reach:REACH,at:[0,0],right:[0,0],streak:[0,0],slip:[0,0],last:[null,null],asks:[],used:new Set(),won:null,pulls:0}),
  tick(d,q,now){
    if(d.stage==='ready')return set(d,'pull',T.pull,now);
    if(d.stage==='splash')return finish(d,d.won,'mud');
    // Die Grube wächst. Wer jetzt schon zu nah dran steht, liegt drin.
    d.reach=Math.max(1,d.reach-1);d.since=now;d.deadline=now+T.squeeze;d.step++;if(d.pos)drag(d,d.pos>0?1:0,0,now);
  },
  play(d,q,who,b,now,fail){
    if(b.move!=='pull'||d.stage!=='pull')fail('Gerade zieht niemand.',409);
    if(b.n!==d.at[who])fail('Die Frage ist schon durch.',409);
    if(now<d.slip[who]-120)fail('Du liegst noch im Matsch.',409);
    if(b.number!==0&&b.number!==1)fail('Links oder rechts?');
    const ask=askTug(d,q,d.at[who]),right=b.number===ask.right;d.at[who]++;d.pulls++;d.step++;
    if(!right){d.streak[who]=0;d.slip[who]=now+T.slip;d.last[who]={right,answer:ask.options[ask.right],by:1};return drag(d,other(who),1,now);}
    d.right[who]++;d.streak[who]++;const by=d.streak[who]%HEAVE===0?2:1;d.last[who]={right,by};drag(d,who,by,now);
  },
  view(d,q,me){
    const n=d.at[me],open=d.stage==='pull',ask=open?askTug(d,q,n):null;
    return {title:q.items[0].title,pos:d.pos,reach:d.reach,start:REACH,at:d.at,right:d.right,streak:d.streak,slip:d.slip,last:d.last,won:d.won,pulls:d.pulls,n,prompt:ask?.q??null,options:ask?.options??null};
  },
  result(d,q){return {title:'Tauziehen',question:q.items[0].title,detail:'Das Seil ist wieder trocken, das andere Pult nicht',tallies:d.right.map((n,i)=>`${n} von ${d.at[i]} richtig`)};},
};

/* ---------- Zoll! ---------- */
// Abwechselnd schmuggelt einer und der andere kontrolliert. Nur wer schmuggelt, weiß vorher, was im Koffer liegt.
const FEE=2,BORDER=5,QUESTIONS=3,BARK=[.3,.5,.7,.9];   // Dackel Uwe riecht dreiste Ware besser, bellt aber auch mal einfach so
const some=(list,n)=>mixed(list).slice(0,n);
const tidy=v=>typeof v==='string'?v.replace(/\s+/g,' ').trim().slice(0,90):'';
const suitcase=(d,q)=>{d.goods=mixed([0,1,2,3]);d.pick=null;d.asked=[];d.dog=null;d.ask=some(ASK,4);d.say=[];d.last=null;};
function inspect(d,q,opened,now,slept=false){
  const value=q.items[d.index].goods[d.pick].value,thief=d.turn,cop=other(thief),gain=[0,0];
  if(opened)gain[value?cop:thief]=value||FEE;else gain[value?thief:cop]=value||1;
  gain.forEach((g,i)=>{d.wins[i]+=g;});d.last={opened,slept,pick:d.pick,value,gain};set(d,'open',T.open,now);
}
const pack=(d,number,now)=>{d.pick=number;set(d,'check',T.check,now);};
const customs={
  begin(q,turn,now){const d={kind:'customs',step:0,index:0,stage:'pack',since:now,deadline:now+T.pack+4000,turn:turn%2,wins:[0,0]};suitcase(d,q);return d;},
  tick(d,q,now){
    // Wer beim Packen pennt, reist mit dem harmlosen Zeug.
    if(d.stage==='pack')return pack(d,0,now);
    if(d.stage==='check')return inspect(d,q,false,now,true);
    // Beide müssen gleich oft geschmuggelt haben.
    if(d.index%2===1&&Math.max(...d.wins)>=BORDER&&ahead(d.wins)!==null)return finish(d,ahead(d.wins),'border');
    d.index++;d.turn=other(d.turn);suitcase(d,q);set(d,'pack',T.pack,now);
  },
  play(d,q,who,b,now,fail){
    if(b.index!==d.index)fail('Der Koffer ist schon durch.',409);
    const thief=who===d.turn;
    if(d.stage==='pack'&&b.move==='pack'){if(!thief)fail('Nicht gucken!',409);if(![0,1,2,3].includes(b.number))fail('Pack etwas aus der Liste ein.');return pack(d,d.goods[b.number],now);}
    if(d.stage!=='check')fail('Das geht gerade nicht.',409);
    const open=d.asked.at(-1)?.a===null;
    if(b.move==='say'){
      if(!thief||!open)fail('Es hat niemand was gefragt.',409);
      const a=Number.isInteger(b.number)?d.say[b.number]:tidy(b.text);if(!a)fail('Sag irgendwas. Schweigen macht verdächtig.');
      d.asked.at(-1).a=a;d.step++;return;
    }
    if(thief)fail('Du bist hier nicht der Zoll.',409);
    if(b.move==='ask'){
      if(open)fail('Erst die Antwort abwarten.',409);if(d.asked.length>=QUESTIONS)fail('Mehr Fragen erlaubt die Dienstvorschrift nicht.',409);
      const text=Number.isInteger(b.number)?d.ask[b.number]:tidy(b.text);if(!text)fail('Frag etwas.');
      d.asked.push({q:text,a:null});d.ask=d.ask.filter(x=>x!==text);d.say=some(SAY,3);d.deadline=Math.max(d.deadline,now+T.answer);d.step++;return;
    }
    if(b.move==='dog'){if(d.dog!==null)fail('Uwe hat schon geschnüffelt.',409);d.dog=crypto.randomInt(100)<BARK[q.items[d.index].goods[d.pick].value]*100;d.step++;return;}
    if(b.move==='wave'||b.move==='open')return inspect(d,q,b.move==='open',now);
    fail('Das geht gerade nicht.',409);
  },
  view(d,q,me){
    const item=q.items[d.index],thief=me===d.turn,show=d.stage==='open',open=d.asked.at(-1)?.a===null;
    // Was drin liegt, erfährt der Zoll erst beim Auflösen. Vorher sieht er nur, was alles möglich ist.
    return {index:d.index,need:BORDER,turn:d.turn,trip:item.title,goods:d.goods.map(g=>item.goods[g]),pick:show||thief&&d.pick!==null?d.goods.indexOf(d.pick):null,asked:d.asked.map(x=>({...x})),limit:QUESTIONS,dog:d.dog,wins:[...d.wins],
      ask:!thief&&d.stage==='check'?d.ask:null,say:thief&&open?d.say:null,last:show?{...d.last,pick:d.goods.indexOf(d.last.pick)}:null,gain:show?d.last.gain:null};
  },
  result(d){return {title:'Zoll!',question:'Zoll!',detail:`Endstand ${d.wins[0]} zu ${d.wins[1]}`,tallies:d.wins.map(w=>w+(w===1?' Punkt':' Punkte'))};},
  redo(d,q,item,now){
    if(d.stage==='open')d.last.gain.forEach((g,i)=>{d.wins[i]-=g;});
    q.items[d.index]=item;d.done=null;suitcase(d,q);set(d,'pack',T.pack,now);
  },
};

/* ---------- Reim dich! ---------- */
// Abwechselnd reimen, die Uhr wird mit jedem Wort kürzer. Kennt das Spiel ein Wort nicht, entscheidet das andere Pult, ob es gilt.
const rhymeMs=n=>n>=70?3_000:n>=45?4_500:Math.max(6_500,16_000-n*600);
// Nach einem abgelehnten Wort gibt es etwas Zeit zurück, aber nur zweimal, sonst raten sich manche ewig durch.
const GRACE=6_000,RETRIES=2,poemMs=q=>3_400+q.items[0].prompt.length*72;
function rhymed(d,by,found,wild,now){found.uses.forEach(word=>d.used.add(word));d.said.push({by,text:found.text,wild});d.reject=d.claim=null;d.tries=0;d.turn=other(by);d.time=rhymeMs(d.said.length);set(d,'play',d.time,now);}
const rhyme={
  begin:(q,turn,now)=>({kind:'rhyme',step:0,stage:'poem',since:now,deadline:now+poemMs(q),turn:turn%2,said:[],used:new Set(),reject:null,claim:null,tries:0,fails:0,left:0,time:rhymeMs(0)}),
  tick(d,q,now){
    if(d.stage==='poem')return set(d,'play',d.time,now);
    // Wer zu einem fremden Wort schweigt, hat es durchgewinkt.
    if(d.stage==='judge')return rhymed(d,d.claim.by,d.claim,true,now);
    finish(d,other(d.turn),'timeout');
  },
  play(d,q,who,b,now,fail){
    if(b.move==='verdict'){
      if(d.stage!=='judge'||b.step!==d.step)fail('Das ist schon entschieden.',409);
      if(who===d.turn)fail('Das entscheidet das andere Pult.',409);
      if(typeof b.ok!=='boolean')fail('Gilt oder gilt nicht?');
      if(b.ok)return rhymed(d,d.turn,d.claim,true,now);
      d.reject={by:d.turn,text:d.claim.text,why:'veto'};d.claim=null;d.tries++;d.fails++;
      return set(d,'play',Math.max(d.left,d.tries<=RETRIES?GRACE:1_500),now);
    }
    if(b.move!=='say'||d.stage!=='play')fail('Das geht gerade nicht.',409);
    if(who!==d.turn)fail('Du bist gerade nicht dran.',409);
    const text=typeof b.text==='string'?b.text.trim().slice(0,40):'';if(!text)fail('Tipp einen Reim ein.');
    const found=rhymes.check(q.items[0],text,d.used);
    if(found.verdict==='ok')return rhymed(d,who,found,false,now);
    if(found.verdict==='maybe'){d.left=d.deadline-now;d.reject=null;d.claim={by:who,text:found.text,why:found.why,uses:found.uses};return set(d,'judge',T.judge,now);}
    d.reject={by:who,text,why:found.verdict,base:found.base||null};d.fails++;d.step++;
  },
  view(d,q){
    const item=q.items[0],{claim}=d;
    return {word:item.word,verse:item.verse,voice:item.id,turn:d.turn,said:d.said,reject:d.reject,fails:d.fails,claim:claim&&{by:claim.by,text:claim.text,why:claim.why},time:d.time};
  },
  result(d,q){
    const item=q.items[0],rest=mixed([...item.list].filter(([key,word])=>word!==item.word&&!d.used.has(key)).map(([,word])=>word)),n=d.said.length;
    return {title:'Reim dich!',question:item.word,detail:`${n} ${n===1?'Reim':'Reime'} auf „${item.word}“`,poem:d.said.map(s=>({by:s.by,text:s.text})),missing:rest.slice(0,14),more:Math.max(0,rest.length-14),tallies:[0,1].map(i=>{const own=d.said.filter(s=>s.by===i).length;return own+(own===1?' Reim':' Reime');})};
  },
};
/* ---------- IQ-Test ---------- */
// Beide knobeln gleichzeitig. Wer zuerst richtig liegt, kriegt den Punkt. Wer falsch liegt, ist bei dieser Aufgabe raus, das andere Pult hat den Rest für sich.
// Nebenbei läuft ein völlig unseriöser IQ mit: Schnelle Treffer treiben ihn hoch, Schnellschüsse runter.
const MIND=4,thinkMs=item=>item.kind==='logik'||item.level===3?T.hard:T.think,showMs=item=>item.text?2_200:1_100+item.cells.length*170;
const brainy=n=>Math.max(41,Math.min(159,n));
function puzzle(d,q,now,extra=0){d.out=[false,false];d.wrong=[];d.gone=[];d.options=null;d.last=null;set(d,'reveal',showMs(q.items[d.index])+extra,now);}
function solved(d,q,by,now){
  const item=q.items[d.index],speed=Math.max(0,Math.min(1,(d.deadline-now)/thinkMs(item)));
  d.undo={wins:[...d.wins],iq:[...d.start]};if(by!==null){d.wins[by]++;d.iq[by]=brainy(d.iq[by]+7+Math.round(speed*9));if(!d.out[other(by)])d.iq[other(by)]=brainy(d.iq[other(by)]-2);}
  d.last={by,wrong:d.wrong,right:item.kind==='fehler'?item.hole:d.options.findIndex(o=>key(o)===key(item.answer)),change:d.iq.map((n,i)=>n-d.start[i]),why:item.why};set(d,'solved',T.solved,now);
}
const iq={
  begin(q,turn,now){const d={kind:'iq',step:0,index:0,since:now,wins:[0,0],iq:[100,100]};d.start=[...d.iq];puzzle(d,q,now,2500);return d;},
  tick(d,q,now){
    const item=q.items[d.index];
    if(d.stage==='reveal'){d.options=item.kind==='fehler'?null:mixed([item.answer,...item.wrong]);return set(d,'think',thinkMs(item),now);}
    if(d.stage==='think')return solved(d,q,null,now);
    if(Math.max(...d.wins)>=MIND)return finish(d,ahead(d.wins),'iq');
    d.index++;d.start=[...d.iq];puzzle(d,q,now);
  },
  play(d,q,who,b,now,fail){
    // Geprüft wird die Nummer der Aufgabe, nicht der Schritt: Sonst ginge ein richtiger Tipp verloren, nur weil das andere Pult kurz vorher danebenlag.
    if(b.move!=='pick'||d.stage!=='think'||b.index!==d.index)fail('Zu spät, die Aufgabe ist durch.',409);
    if(d.out[who])fail('Du bist bei dieser Aufgabe raus.',409);
    const item=q.items[d.index],list=d.options||item.cells;if(!Number.isInteger(b.number)||!list[b.number]||d.gone.includes(b.number))fail('Wähle eine der Antworten.');
    const right=d.options?key(list[b.number])===key(item.answer):b.number===item.hole;if(right)return solved(d,q,who,now);
    d.out[who]=true;d.wrong.push({by:who,number:b.number});d.gone.push(b.number);d.iq[who]=brainy(d.iq[who]-9);
    if(d.out.every(Boolean))return solved(d,q,null,now);
    d.deadline=Math.max(d.deadline,now+T.last);d.step++;
  },
  view(d,q){
    const item=q.items[d.index],show=d.stage==='solved',odd=item.kind==='fehler';
    return {index:d.index,need:MIND,sort:item.kind,name:SORTS[item.kind],level:item.level,prompt:item.prompt,text:item.text||null,cells:item.cells.map((c,i)=>i===item.hole&&!odd&&!show?null:c),odd,options:d.options,
      out:d.out,gone:d.gone,wins:[...d.wins],iq:[...d.iq],hole:show?item.hole:null,fix:show?item.fix||null:null,steps:show?item.steps||null:null,last:show?d.last:null};
  },
  result(d){return {title:'IQ-Test',question:'IQ-Test',detail:`Endstand ${d.wins[0]} zu ${d.wins[1]}`,tallies:d.iq.map(n=>'IQ '+n),iq:[...d.iq]};},
  redo(d,q,item,now){
    if(d.stage==='solved')d.wins=d.undo.wins;d.iq=[...d.start];
    q.items[d.index]=item;d.done=null;puzzle(d,q,now);
  },
};
const GAMES={allin,lexikon:lexikonGame,ears,curling,tug,customs,rhyme,iq};
module.exports={GAMES,T,START,ROUNDS,BLINDS,LOAN,ROLLS,REACH,BORDER};
