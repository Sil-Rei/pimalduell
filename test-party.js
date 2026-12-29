'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');process.env.PMD_IMAGES='off';
const {post,get,match,toGuess,run,forward,current}=require('./test-helpers');
const {T,START,BLINDS,LOAN,ROUNDS}=require('./party-games'),voices=require('./voice/index.json');
const beat=require('./public/js/rhythm.mjs'),curl=require('./public/js/curling.mjs'),lexikon=require('./lexikon-questions');
const list=name=>require(`./${name}-questions`).questions;
const state=async p=>(await post('state',p))[1],play=(p,round,data)=>post('play',{...p,round,...data});

function catalogues(){
  for(const name of ['allin','lexikon','rhythm','ears','curling','tug','customs','rhyme','iq']){const all=list(name);assert.equal(new Set(all.map(q=>q.id)).size,all.length,name+': doppelte Kennung');}
  for(const q of list('allin')){assert.equal(new Set([q.answer,...q.wrong]).size,4,q.prompt);assert.ok([1,2,3].includes(q.level),q.prompt);}
  for(const q of list('lexikon')){
    assert.ok(lexikon.tooTrue(q.meaning,q),q.word+': Die echte Erklärung ginge als Lüge durch');
    assert.ok(q.fakes.length>=3,q.word);for(const f of q.fakes)assert.ok(!lexikon.tooTrue(f,q),q.word+': '+f);
  }
  for(const q of list('ears')){assert.ok([q.answer,...q.wrong].every(Boolean),q.id+' hat eine leere Antwort');assert.equal(new Set([q.answer,...q.wrong]).size,4,q.id);for(const k of q.keys)assert.ok(voices[k],q.id+': Aufnahme fehlt '+k);}
  for(const q of list('rhythm')){assert.match(q.pattern,/^x[x.]+$/,q.title);assert.equal(q.pattern.length%4,0,q.title);assert.equal(beat.rate(beat.hitsOf(q),q).error,0,q.title);}
  for(const q of list('customs')){assert.deepEqual(q.goods.map(g=>g.value),[0,1,2,3],q.title);assert.equal(new Set(q.goods.map(g=>g.name)).size,4,q.title);}
  for(const {ASK,SAY} of [require('./customs-questions')])for(const x of [...ASK,...SAY])assert.ok(x.length<=60,x);
  // Seile: Jede Kategorie hat genug, und jede Frage hat genau eine richtige Seite.
  const rope=require('./tug-questions');
  for(const theme of Object.keys(require('./themes').THEMES))assert.ok(list('tug').filter(q=>q.themes.includes(theme)).length>=4,theme);
  for(const q of list('tug')){
    assert.ok(q.asks.length>=10,q.title);for(const a of q.asks){assert.ok(a.no&&a.yes!==a.no,a.q);assert.ok(a.q.length<=70&&a.yes.length<=34&&a.no.length<=34,a.q);}
    const used=new Set(),seen=new Set();for(let n=0;n<150;n++){const x=rope.next(q,n,used);assert.equal(x.options.length,2);assert.notEqual(x.options[0],x.options[1],x.q);const key=x.q+[...x.options].sort();assert.ok(!seen.has(key),key);seen.add(key);}
  }
  // Auf jeder Bahn führt mindestens ein Wurf bis dicht an die Mitte.
  for(const q of list('curling')){
    let near=Infinity;
    for(let a=-.3;a<=.301&&near>.8;a+=.02)for(let p=.46;p<=.8&&near>.8;p+=.03)for(const spin of [0,-.5,.5,-1,1])near=Math.min(near,curl.best(curl.slide([],{angle:a,power:p,spin,by:0},q.rink).rolls,0));
    assert.ok(near<=.8,q.title+' ist nicht zu treffen: '+near);
  }
  // Jedes Geräusch der Studiowechsel ist eingespielt.
  const main=fs.readFileSync('./public/js/main.mjs','utf8'),sounds=main.slice(main.indexOf('const WORLD_SOUND'),main.indexOf("addEventListener('weltwechsel'"));
  const used=[...sounds.matchAll(/'([\w+-]+)', [\d.]+\]/g)].map(m=>m[1]);assert.ok(used.length>30);
  for(const s of used)if(s.startsWith('g-'))assert.ok(voices[s],s);else if(s[0]!=='+')assert.ok(fs.existsSync(`./public/audio/${s}.mp3`),s);
}

async function allin(){
  const m=await match({games:['allin']}),items=()=>current(m).items;let s=await toGuess(m);
  assert.deepEqual(s.desk.chips,[START,START]);
  // Vor dem Einsatz sieht man nur das Thema.
  assert.equal(s.desk.prompt,null);assert.equal(s.desk.options,null);assert.ok(!JSON.stringify(s).includes(items()[0].prompt));
  const stake=(p,number)=>play(p,m.room.roundIndex+1,{move:'stake',number,step:m.room.desk.step}),pick=(who,right)=>{const d=m.room.desk,answer=items()[d.index].answer;return play(who?m.b:m.a,m.room.roundIndex+1,{move:'pick',step:d.step,number:d.options.findIndex(o=>right===(o===answer))});};
  assert.equal((await stake(m.a,BLINDS[0]-1))[0],400);assert.equal((await stake(m.a,START+1))[0],400);assert.equal((await stake(m.a,7.5))[0],400);
  assert.equal((await play(m.a,1,{move:'pick',number:0,step:m.room.desk.step}))[0],409);
  // Der Einsatz bleibt geheim, bis beide gesetzt haben.
  await stake(m.a,START);s=await state(m.b);assert.deepEqual(s.desk.done,[true,false]);assert.equal(s.desk.stakes,null);assert.equal(s.desk.mine,null);assert.equal((await stake(m.a,20))[0],409);
  s=(await stake(m.b,40))[1];assert.equal(s.desk.stage,'ask');assert.deepEqual(s.desk.stakes,[START,40]);assert.equal(s.desk.options.length,4);assert.ok(!('answer' in s.desk));
  // Pleite: einmal hilft der Pfandleiher. Fiese Fragen zahlen doppelt.
  const twice=items()[0].level===3?2:1;await pick(0,false);s=(await pick(1,true))[1];
  assert.equal(s.desk.stage,'pay');assert.deepEqual(s.desk.last.change,[-START,40*twice]);assert.deepEqual(s.desk.after,[LOAN,START+40*twice]);assert.deepEqual(s.desk.loans,[true,false]);
  // Ein Einspruch gibt Geld und Kredit zurück.
  await post('veto',{...m.a,move:'ask',round:1});s=(await post('veto',{...m.b,move:'yes',round:1}))[1];
  assert.equal(s.desk.stage,'stake');assert.deepEqual(s.desk.chips,[START,START]);assert.deepEqual(s.desk.loans,[false,false]);
  // Wer nicht setzt, zahlt den Mindesteinsatz. Zweimal alles weg heißt Schluss.
  await stake(m.a,START);forward(T.stake+10);s=await state(m.a);assert.deepEqual(s.desk.stakes,[START,BLINDS[0]]);await pick(0,false);forward(T.ask+10);s=await state(m.a);
  assert.deepEqual(s.desk.after,[LOAN,START-BLINDS[0]]);forward(T.pay+10);s=await state(m.a);assert.equal(s.desk.index,1);assert.equal(s.desk.blindNow,BLINDS[1]);
  await stake(m.a,LOAN);await stake(m.b,BLINDS[1]);await pick(0,false);await pick(1,false);forward(T.pay+10);s=await state(m.a);
  assert.equal(s.phase,'reveal');assert.equal(s.result.reason,'broke');assert.equal(s.result.winner,1);assert.deepEqual(s.players.map(p=>p.score),[0,1]);
  // Nach sechs Fragen gleichauf oder beide pleite: Es geht weiter, bis einer mehr hat.
  const even=await match({games:['allin']});s=await toGuess(even);let asked=0;
  while(++asked<=ROUNDS*2){for(const ms of [T.stake+2510,T.ask+10,T.pay+10]){forward(ms);s=await state(even.a);}assert.equal(s.phase,'guess');assert.ok(s.desk.chips.every(c=>c>0));}
  forward(T.stake+10);s=await state(even.a);{const d=even.room.desk,answer=current(even).items[d.index].answer;for(const [i,p] of [even.a,even.b].entries())await play(p,1,{move:'pick',step:d.step,number:d.options.findIndex(o=>(o===answer)===!i)});}
  forward(T.pay+10);s=await state(even.a);assert.equal(s.phase,'reveal');assert.equal(s.result.winner,0);assert.deepEqual(s.players.map(p=>p.score),[1,0]);
}

async function fakeLexikon(){
  const m=await match({games:['lexikon']}),item=()=>current(m).items[m.room.desk.index];let s=await toGuess(m);
  const write=(p,text)=>play(p,m.room.roundIndex+1,{move:'write',text,step:m.room.desk.step}),pick=(p,by)=>play(p,m.room.roundIndex+1,{move:'pick',step:m.room.desk.step,number:m.room.desk.options.findIndex(o=>o.by===by)});
  assert.equal(s.desk.word,item().word);assert.ok(!JSON.stringify(s).includes(item().meaning));
  assert.equal((await write(m.a,'ab'))[0],400);assert.equal((await write(m.a,item().meaning))[0],400);
  await write(m.a,'Zange für besonders störrische Knöpfe');s=await state(m.b);assert.deepEqual(s.desk.done,[true,false]);assert.ok(!JSON.stringify(s).includes('störrische'));
  assert.equal((await write(m.b,'zange für besonders störrische Knöpfe'))[0],400);
  s=(await write(m.b,'Quietscheente aus dem Oberallgäu von 1911'))[1];assert.equal(s.desk.stage,'vote');assert.equal(s.desk.options.length,5);
  // Wer was geschrieben hat, bleibt bis zur Auflösung geheim. Nur die eigene Lüge ist markiert und gesperrt.
  assert.ok(s.desk.options.every(o=>!('by' in o)));assert.equal(s.desk.options.filter(o=>o.own).length,1);assert.equal((await pick(m.a,0))[0],400);
  await pick(m.a,'truth');s=(await pick(m.b,0))[1];assert.equal(s.desk.stage,'truth');assert.deepEqual(s.desk.gain,[2,0]);assert.deepEqual(s.desk.fooled,[false,true]);assert.equal(s.desk.meaning,item().meaning);
  // Zeit um, nichts abgegeben: Was im Feld steht, zählt trotzdem. Alte Pakete und fremde Wörter nicht, und drüben sieht es niemand.
  forward(T.truth+10);s=await state(m.a);const jot=(p,revision,text,word=item().word)=>post('draft',{...p,round:m.room.roundIndex+1,revision,guess:{word,text}});
  assert.equal(s.desk.draft,'');assert.equal((await jot(m.a,2,'Deckel für nervöse Suppen'))[0],200);assert.equal((await jot(m.a,1,'Hut'))[0],200);assert.equal((await jot(m.a,3,'Quatsch','Falsches Wort'))[0],409);
  await jot(m.b,1,item().meaning);assert.equal((await state(m.a)).desk.draft,'Deckel für nervöse Suppen');assert.ok(!JSON.stringify(await state(m.b)).includes('nervöse'));
  // Eine neue Frage nach dem Einspruch fängt mit leerem Blatt an, die alte Mitschrift kommt nicht mehr durch.
  const old=item().word;await post('veto',{...m.a,move:'ask',round:m.room.roundIndex+1});assert.equal((await jot(m.a,4,'Zu spät'))[0],409);await post('veto',{...m.b,move:'yes',round:m.room.roundIndex+1});
  s=await state(m.a);assert.equal(s.desk.stage,'write');assert.notEqual(item().word,old);assert.equal(s.desk.draft,'');assert.equal((await jot(m.a,9,'Alte Lüge',old))[0],409);
  await jot(m.a,10,'Deckel für nervöse Suppen');await jot(m.b,2,item().meaning);forward(T.write+10);s=await state(m.a);
  assert.equal(s.desk.stage,'vote');assert.equal(s.desk.options.find(o=>o.own).text,'Deckel für nervöse Suppen');assert.equal(s.desk.lost,null);
  s=await state(m.b);assert.ok(!s.desk.options.some(o=>o.own));assert.match(s.desk.lost,/Wahrheit/);assert.equal((await jot(m.b,11,'Nachgereicht'))[0],409);
  // Niemand wählt: kein Punkt, und das nächste Wort kommt trotzdem.
  forward(T.vote+10);s=await state(m.a);assert.deepEqual(s.desk.gain,[0,0]);assert.deepEqual(s.desk.wins,[2,0]);
  // Ohne eigene Lügen füllt das Haus auf.
  forward(T.truth+10);await state(m.a);forward(T.write+10);s=await state(m.a);assert.equal(s.desk.stage,'vote');assert.equal(s.desk.options.length,4);
  await pick(m.a,'truth');await pick(m.b,'house');forward(T.truth+10);s=await state(m.a);assert.equal(s.phase,'reveal');assert.equal(s.result.winner,0);assert.deepEqual(s.players.map(p=>p.score),[1,0]);
}

async function earsOpen(){
  const m=await match({games:['ears']}),item=()=>current(m).items[m.room.desk.index];let s=await toGuess(m);
  const move=(who,data)=>play(who?m.b:m.a,m.room.roundIndex+1,{step:m.room.desk.step,...data}),pick=(who,right)=>{const d=m.room.desk;return move(who,{move:'pick',number:d.options.findIndex(o=>(o===item().answer)===right&&!d.wrong.some(w=>w.option===o))});};
  // Der Deckname der Aufnahme verrät nichts, liefert aber den Ton.
  const text=JSON.stringify(s);for(const k of item().keys)assert.ok(!text.includes(`"${k}"`));assert.ok(!('answer' in s.desk));assert.equal(s.desk.options,null);
  for(const clip of s.desk.clip){assert.match(clip,/^x-/);const r=await get('/voice/'+clip+'.mp3');assert.equal(r.status,200);assert.ok((await r.arrayBuffer()).byteLength>2000);}
  assert.equal((await move(0,{move:'pick',number:0}))[0],409);
  s=(await move(0,{move:'buzz'}))[1];assert.equal(s.desk.by,0);assert.equal(s.desk.options.length,4);assert.equal((await pick(1,true))[0],409);
  // Falsch: Das andere Pult wählt aus dem Rest.
  s=(await pick(0,false))[1];assert.equal(s.desk.by,1);assert.equal(s.desk.wrong.length,1);assert.equal((await move(1,{move:'pick',number:s.desk.options.indexOf(s.desk.wrong[0])}))[0],400);
  s=(await pick(1,true))[1];assert.equal(s.desk.stage,'heard');assert.deepEqual(s.desk.wins,[0,1]);assert.equal(s.desk.last.answer,item().answer);
  // Einspruch nimmt genau diesen Klang zurück.
  await post('veto',{...m.a,move:'ask',round:1});s=(await post('veto',{...m.b,move:'yes',round:1}))[1];assert.deepEqual(s.desk.wins,[0,0]);assert.equal(s.desk.stage,'listen');
  for(let i=0;i<3;i++){await move(1,{move:'buzz'});await pick(1,true);forward(T.heard+10);s=await state(m.a);}
  assert.equal(s.phase,'reveal');assert.equal(s.result.winner,1);assert.deepEqual(s.players.map(p=>p.score),[0,1]);
}

// Niemand rührt sich: Es kommt immer der nächste Klang und das nächste Wort, nie dasselbe noch mal.
async function endless(){
  for(const type of ['ears','lexikon']){const m=await match({games:[type]});let s=await toGuess(m);for(let i=0;i<60&&s.desk.index<12;i++){forward(s.desk.deadline-s.now+10);s=await state(m.a);assert.equal(s.phase,'guess',type);}assert.equal(s.desk.index,12);const ids=current(m).items.map(q=>q.id);assert.equal(new Set(ids).size,ids.length);}
}

async function rhythm(){
  const m=await match({games:['rhythm']});await toGuess(m);const q=current(m),plan=beat.planOf(q),hits=beat.hitsOf(q),send=(p,guess)=>post('guess',{...p,guess,round:1});
  // Erst zuhören. Danach zählt der Abstand, ein gleichmäßiger Versatz der Boxen nicht.
  assert.equal((await send(m.a,hits))[0],400);forward(plan.tap);assert.equal((await send(m.a,[]))[0],400);assert.equal((await send(m.a,[5,1]))[0],400);
  assert.equal((await send(m.a,hits.map(t=>t+90)))[0],200);forward(500);
  const s=(await send(m.b,hits.map((t,i)=>t+(i%2)*70)))[1];assert.equal(s.phase,'reveal');const [a,b]=s.result.entries;assert.equal(a.error,0);assert.ok(b.error>10);assert.ok(a.won&&!b.won);
  assert.equal(beat.rate(hits.slice(1),q).missed,1);assert.equal(beat.rate([...hits,hits.at(-1)+400],q).extra,1);
}

async function curling(){
  const m=await match({games:['curling']});let s=await toGuess(m);assert.equal(s.desk.turn,0);assert.deepEqual(s.desk.left,[3,3]);
  const who=i=>i?m.b:m.a,round=()=>m.room.roundIndex+1,roll=(i,shot)=>play(who(i),round(),{move:'throw',step:m.room.desk.step,angle:0,power:.5,spin:0,...shot});
  assert.equal((await roll(1))[0],409);assert.equal((await roll(0,{power:2}))[0],400);assert.equal((await roll(0,{angle:1}))[0],400);assert.equal((await roll(0,{spin:'x'}))[0],400);
  // Der Server rechnet dieselbe Bahn aus wie der Browser.
  const shot={angle:.02,power:.62,spin:.3},run=curl.slide([],{...shot,by:0},current(m).items[0].rink);s=(await roll(0,shot))[1];
  assert.equal(s.desk.stage,'slide');assert.deepEqual(s.desk.rolls,run.rolls);assert.equal((await roll(0))[0],409);
  // Nur Pult Blau wirft aus, Pult Rot verpennt den Rest: Rote Rollen von der Bahn, Blau gewinnt.
  m.room.desk.rolls=[];for(let n=0;n<5;n++){forward(20_000);s=await state(m.a);assert.equal(s.desk.stage,'aim');const i=s.desk.turn;if(i){m.room.desk.rolls=[{by:1,x:12,y:.4}];}forward(T.aim+10);s=await state(m.a);assert.equal(s.desk.last.skipped,true);}
  forward(2000);s=await state(m.a);assert.equal(s.phase,'reveal');assert.equal(s.result.winner,1);assert.deepEqual(s.result.tallies,['Keine Rolle','40 cm']);
  s=await toGuess(m);assert.equal(s.desk.turn,1);
}

async function tug(){
  const m=await match({games:['tug']});let s=await toGuess(m);assert.equal(s.desk.stage,'ready');assert.equal(s.desk.prompt,null);
  const who=i=>i?m.b:m.a,d=()=>m.room.desk,pull=(i,ok=true,more={})=>{const n=d().at[i],right=d().asks[n]?.right??0;return play(who(i),m.room.roundIndex+1,{move:'pull',n,number:ok?right:1-right,...more});};
  assert.equal((await pull(0))[0],409);forward(T.ready+1600);s=await state(m.a);const t=await state(m.b);assert.equal(s.desk.stage,'pull');
  // Beide bekommen dieselben Fragen, aber keiner die Lösung.
  assert.equal(s.desk.prompt,t.desk.prompt);assert.deepEqual(s.desk.options,t.desk.options);assert.ok(!JSON.stringify(s.desk).includes('"used"'));
  assert.equal((await pull(0,true,{number:2}))[0],400);assert.equal((await pull(0,true,{n:4}))[0],409);
  s=(await pull(0))[1];assert.equal(s.desk.pos,-1);assert.deepEqual(s.desk.at,[1,0]);assert.equal(s.desk.last[0].right,true);
  // Beide gleichzeitig: Beides zählt.
  const both=await Promise.all([pull(0),pull(1)]);assert.deepEqual(both.map(r=>r[0]),[200,200]);assert.equal(d().pos,-1);
  // Dreimal in Folge zieht doppelt.
  await pull(0);assert.equal(d().pos,-3);
  // Daneben: Das Seil rutscht zurück, und man liegt kurz im Matsch.
  s=(await pull(0,false))[1];assert.equal(d().pos,-2);assert.equal(s.desk.last[0].right,false);assert.equal(typeof s.desk.last[0].answer,'string');await state(m.a);assert.equal((await pull(0))[0],409);
  // Ein Einspruch hält auch die Rutschpartie an.
  const slip=d().slip[0];await post('veto',{...m.b,move:'ask',round:1});forward(900);await post('veto',{...m.a,move:'no',round:1});assert.ok(d().slip[0]-slip>=890);
  forward(T.slip+100);assert.equal((await pull(0))[0],200);
  // Die Grube wächst, bis ein Zug reicht. Steht das Seil in der Mitte, geht es trotzdem weiter.
  d().pos=0;for(let i=0;i<12;i++){forward(T.pull);await state(m.a);}assert.equal(d().reach,1);assert.equal(d().stage,'pull');
  s=(await pull(1))[1];assert.equal(s.desk.stage,'splash');assert.equal(s.desk.won,1);assert.equal((await pull(0))[0],409);
  forward(T.splash+50);s=await state(m.a);assert.equal(s.phase,'reveal');assert.equal(s.result.winner,1);assert.equal(s.result.set.over,false);
}

async function customs(){
  const m=await match({games:['customs']});let s=await toGuess(m);const d=()=>m.room.desk,who=i=>i?m.b:m.a,go=(i,move,more={})=>play(who(i),m.room.roundIndex+1,{move,index:d().index,...more});
  const pack=value=>go(d().turn,'pack',{number:d().goods.indexOf(value)});
  assert.equal(s.desk.stage,'pack');assert.equal(s.desk.turn,0);assert.equal((await go(1,'pack',{number:0}))[0],409);assert.equal((await go(0,'pack',{number:7}))[0],400);assert.equal((await go(1,'open'))[0],409);
  s=(await pack(3))[1];assert.equal(s.desk.goods[s.desk.pick].value,3);
  // Der Zoll sieht nicht, was drin ist.
  let c=await state(m.b);assert.equal(c.desk.stage,'check');assert.equal(c.desk.pick,null);assert.equal(c.desk.ask.length,4);assert.equal(s.desk.ask,null);
  assert.equal((await go(0,'ask',{number:0}))[0],409);assert.equal((await go(0,'say',{number:0}))[0],409);
  assert.equal((await go(1,'ask',{number:0}))[0],200);assert.equal((await go(1,'ask',{number:0}))[0],409);s=await state(m.a);assert.equal(s.desk.say.length,3);
  assert.equal((await go(0,'say',{text:'   '}))[0],400);s=(await go(0,'say',{text:' Nur   Wäsche. '}))[1];assert.equal(s.desk.asked[0].a,'Nur Wäsche.');
  await go(1,'ask',{text:'Ehrlich?'});c=(await go(1,'dog'))[1];assert.equal(typeof c.desk.dog,'boolean');assert.equal((await go(1,'dog'))[0],409);
  // Entscheiden darf der Zoll jederzeit, auch wenn noch eine Antwort fehlt.
  c=(await go(1,'open'))[1];assert.equal(c.desk.stage,'open');assert.deepEqual(c.desk.wins,[0,3]);assert.equal(c.desk.goods[c.desk.pick].value,3);assert.equal((await go(1,'wave'))[0],409);
  forward(T.open+50);s=await state(m.a);assert.equal(s.desk.turn,1);assert.equal(s.desk.index,1);
  // Harmlosen Koffer aufgerissen: Schmerzensgeld.
  await pack(0);s=(await go(0,'open'))[1];assert.deepEqual(s.desk.wins,[0,5]);forward(T.open+50);s=await state(m.a);assert.equal(s.phase,'reveal');assert.equal(s.result.winner,1);assert.deepEqual(s.result.tallies,['0 Punkte','5 Punkte']);
  // Gleichstand über der Grenze und halbe Runden beenden nichts, der Schlaf an der Grenze lässt alles durch.
  const n=await match({games:['customs']});await toGuess(n);const e=()=>n.room.desk,act=(i,move,more={})=>play(i?n.b:n.a,n.room.roundIndex+1,{move,index:e().index,...more});
  e().wins=[4,4];await act(0,'pack',{number:e().goods.indexOf(2)});forward(T.check+50);s=await state(n.a);assert.equal(s.desk.last.slept,true);assert.deepEqual(s.desk.wins,[6,4]);forward(T.open+50);s=await state(n.a);assert.equal(s.phase,'guess');
  // Wer beim Packen pennt, reist harmlos. Durchgewinkt bringt das dem Zoll einen Punkt.
  forward(T.pack+50);await state(n.a);assert.equal(e().pick,0);s=(await act(0,'wave'))[1];assert.deepEqual(s.desk.wins,[7,4]);
  // Einspruch beim Auflösen nimmt die Punkte zurück und packt neu.
  await post('veto',{...n.b,move:'ask',round:1});await post('veto',{...n.a,move:'yes',round:1});assert.deepEqual(e().wins,[6,4]);assert.equal(e().stage,'pack');assert.equal(e().turn,1);
}

run('Party-Spiele',async()=>{catalogues();await allin();await fakeLexikon();await earsOpen();await endless();await rhythm();await curling();await tug();await customs();});
