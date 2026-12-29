'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');process.env.PMD_IMAGES='off';
const folder=process.env.PMD_PICTURES_DIR=fs.mkdtempSync(path.join(os.tmpdir(),'pmd-bilder-'));
const {post,match,toGuess,run,forward,dealt,current}=require('./test-helpers'),{buzzer,names,singleNames,checkBuzzer,findEntry}=require('./desk-questions'),deskGames=require('./desk-games'),{T}=deskGames,liars=require('./liar-questions'),pictures=require('./picture-questions'),photos=require('./photos');
const state=async p=>(await post('state',p))[1],play=(p,round,data)=>post('play',{...p,round,...data});
function setSingleTopics(match,wrap){
  const list=singleNames.find(n=>n.title==='Bundesländer'),questions=dealt(match);
  questions.forEach((_,i)=>{questions[i]=wrap(list);});
}
// Bilder kommen asynchron. Warten, bis das Laden wirklich durch ist, statt auf eine feste Zeit zu hoffen.
async function loaded(m){for(let i=0;i<500&&m.room.desk?.stage==='load';i++)await new Promise(r=>setTimeout(r,10));}
run('Pult-Spiele',async()=>{
  for(const q of buzzer)assert.ok(checkBuzzer(q,q.answer),q.prompt);for(const l of singleNames)l.entries.forEach((e,i)=>assert.equal(findEntry(l,e.label),i,l.title+': '+e.label));
  const canberra=buzzer.find(q=>q.answer==='Canberra');assert.ok(checkBuzzer(canberra,' canbera '));assert.ok(!checkBuzzer(canberra,'Sydney'));assert.ok(!checkBuzzer(canberra,''));const wall=buzzer.find(q=>q.answer==='1989');assert.ok(!checkBuzzer(wall,'1988'));
  const states=names.find(n=>n.title==='Bundesländer');assert.equal(findEntry(states,'thueringen'),findEntry(states,'Thüringen'));assert.equal(findEntry(states,'Atlantis'),-1);
  // Buzzer: Wer zuerst drückt, muss antworten; falsch gibt den Punkt ab
  let m=await match({games:['buzzer']}),s=await toGuess(m);assert.equal(s.desk.kind,'buzzer');assert.ok(!('answer'in s.desk));assert.equal((await play(m.a,1,{move:'answer',text:'x'}))[0],409);
  const step=s.desk.step;s=(await play(m.a,1,{move:'buzz',step}))[1];assert.equal(s.desk.by,0);assert.equal((await play(m.b,1,{move:'buzz',step}))[0],409);assert.equal((await play(m.b,1,{move:'answer',text:'x'}))[0],409);
  s=(await play(m.a,1,{move:'answer',text:'völliger Quatsch'}))[1];assert.equal(s.desk.stage,'show');assert.deepEqual(s.desk.wins,[0,1]);assert.equal(s.desk.last.answer,dealt(m)[0].items[0].answer);
  const show=async()=>{forward(T.show+10);s=await state(m.b);},hit=async(who,right=true)=>{await play(who,m.room.roundIndex+1,{move:'buzz',step:s.desk.step});await play(who,m.room.roundIndex+1,{move:'answer',text:right?current(m).items[s.desk.index].answer:'Quatsch'});await show();};
  await show();assert.equal(s.desk.index,1);await hit(m.b);assert.equal(s.phase,'guess');assert.deepEqual(s.wins,[0,2]);await hit(m.b);
  assert.equal(s.phase,'reveal');assert.equal(s.result.winner,1);assert.deepEqual(s.result.set.wins,[0,3]);assert.deepEqual(s.players.map(p=>p.score),[0,1]);
  // Keiner drückt: Es kommen immer neue Fragen, bis jemand drei hat
  s=await toGuess(m);assert.equal(s.game,2);await hit(m.a);await hit(m.b);for(let i=0;i<10;i++){forward(T.read+10);await state(m.a);await show();}assert.equal(s.phase,'guess');assert.equal(s.desk.index,12);{const ids=current(m).items.map(q=>q.id);assert.equal(new Set(ids).size,ids.length);}await hit(m.a);assert.equal(s.phase,'guess');await hit(m.a);assert.equal(s.phase,'reveal');assert.deepEqual(s.players.map(p=>p.score),[1,1]);
  // Einspruch beim Buzzern nimmt nur die eine Frage zurück
  m=await match({games:['buzzer']});s=await toGuess(m);await hit(m.a);await hit(m.a);{const was=current(m).items[1].id;await play(m.a,1,{move:'buzz',step:s.desk.step});s=(await play(m.a,1,{move:'answer',text:'Quatsch'}))[1];assert.deepEqual(s.desk.wins,[2,1]);const q3=current(m).items[2].id;await post('veto',{...m.a,move:'ask',round:1});forward(9000);s=await state(m.a);assert.equal(s.desk.stage,'show');s=(await post('veto',{...m.b,move:'yes',round:1}))[1];assert.equal(s.phase,'guess');assert.equal(s.round,2);assert.deepEqual(s.desk.wins,[2,0]);assert.equal(s.desk.index,2);assert.equal(s.desk.stage,'read');assert.notEqual(current(m).items[2].id,q3);assert.equal(current(m).items[1].id,was);
    // Auch noch nach dem Schlusspunkt
    await hit(m.a);assert.equal(s.phase,'reveal');assert.deepEqual(s.players.map(p=>p.score),[1,0]);await post('veto',{...m.b,move:'ask',round:2});s=(await post('veto',{...m.a,move:'yes',round:2}))[1];assert.equal(s.phase,'guess');assert.deepEqual(s.players.map(p=>p.score),[0,0]);assert.deepEqual(s.desk.wins,[2,0]);assert.equal(m.room.history.length,0);await hit(m.a);assert.deepEqual(s.players.map(p=>p.score),[1,0]);}
  // Markennamen dürfen dabeistehen: „Nintendo Wii“ ist eine Wii
  const consoles=names.find(n=>/onsole/.test(n.title)),label=t=>consoles.entries[findEntry(consoles,t)]?.label;assert.equal(label('Nintendo Wii'),'Wii');assert.equal(label('Sony Playstation 2'),'PlayStation 2');assert.equal(label('die Switch'),'Nintendo Switch');assert.equal(label('Sega'),undefined);assert.equal(label('Nintendo Quatschding'),undefined);
  // Große Klappe: überbieten, zeigen lassen, liefern
  m=await match({games:['bid']});setSingleTopics(m,deskGames.bidRound);s=await toGuess(m);{const list=dealt(m)[0].items[0],raise=(p,number)=>play(p,m.room.roundIndex+1,{move:'raise',number}),r=()=>m.room.roundIndex+1;assert.equal(s.desk.kind,'bid');assert.equal(s.need,2);assert.equal((await play(m.a,1,{move:'call'}))[0],400);assert.equal((await raise(m.b,3))[0],409);assert.equal((await raise(m.a,999))[0],400);
    await raise(m.a,2);assert.equal((await raise(m.b,2))[0],400);s=(await raise(m.b,3))[1];assert.equal(s.desk.high,3);assert.equal(s.desk.turn,0);s=(await play(m.a,1,{move:'call'}))[1];assert.equal(s.desk.stage,'proof');assert.equal(s.desk.turn,1);assert.equal((await play(m.a,1,{move:'say',text:'x'}))[0],409);
    s=(await play(m.b,1,{move:'say',text:'Xyzzyqwert'}))[1];assert.equal(s.desk.reject.why,'unknown');for(let i=0;i<3;i++)s=(await play(m.b,1,{move:'say',text:list.entries[i].label}))[1];assert.equal(s.phase,'reveal');assert.equal(s.result.winner,1);assert.equal(s.result.reason,'proved');
    s=await toGuess(m);assert.equal(s.desk.turn,1);await raise(m.b,5);forward(T.bid+10);s=await state(m.a);assert.equal(s.desk.stage,'proof');assert.equal(s.desk.called,null);forward(T.proof(5)+10);s=await state(m.a);assert.equal(s.result.winner,0);assert.equal(s.result.reason,'bluff');
    // Niemand traut sich: unentschieden
    await toGuess(m);forward(T.open+10);await state(m.a);forward(T.open+10);s=await state(m.a);assert.equal(s.result.reason,'silent');assert.ok(s.result.entries.every(e=>!e.won));void r;}
  // Bei zwei Themen wählt der Startspieler verbindlich für beide.
  const paired=names.find(n=>n.choices?.some(c=>c.title==='Internationales Buchstabieralphabet')&&n.choices.some(c=>c.title==='Griechisches Alphabet'));
  assert.ok(paired);
  const greek=paired.choices.findIndex(c=>c.title==='Griechisches Alphabet'),chosen=paired.choices[greek];
  for(const mode of ['name','bid']){
    const combined=await match({games:[mode]});
    const wrap=mode==='name'?deskGames.nameRound:deskGames.bidRound;
    dealt(combined)[0]=wrap(paired);dealt(combined)[1]=wrap(paired);
    const opened=await toGuess(combined),step=opened.desk.step;
    const pick=(player,choice,round=1,snapshot=step)=>play(player,round,{move:'choose',choice,step:snapshot});
    assert.equal(opened.desk.stage,'choose');assert.equal(opened.desk.turn,0);
    assert.deepEqual(opened.desk.choices,paired.choices.map(({title,prompt})=>({title,prompt})));
    assert.deepEqual((await state(combined.b)).desk.choices,opened.desk.choices);
    assert.equal((await pick(combined.b,greek))[0],409);
    assert.equal((await pick(combined.a,greek,1,step-1))[0],409);
    assert.equal((await pick(combined.a,9))[0],400);
    assert.equal((await play(combined.a,1,{move:mode==='name'?'say':'raise',text:'Alpha',number:2}))[0],409);
    const [status,started]=await pick(combined.a,greek);
    assert.equal(status,200);assert.equal(started.desk.turn,0);assert.equal(started.desk.prompt,chosen.prompt);
    assert.equal(started.desk.voice,chosen.id);assert.equal(started.desk.total,chosen.entries.length);
    assert.ok(!('choices' in started.desk));assert.equal((await state(combined.b)).desk.prompt,chosen.prompt);
    assert.equal((await pick(combined.a,1-greek))[0],409);
    const say=(player,text)=>play(player,1,{move:'say',text});
    if(mode==='name'){
      assert.equal(started.desk.stage,'play');
      assert.equal((await say(combined.a,'Alpha'))[1].desk.turn,1);
      const rejected=(await say(combined.b,'Zulu'))[1];assert.equal(rejected.desk.reject.why,'unknown');
      const accepted=(await say(combined.b,'Omega'))[1];assert.equal(accepted.desk.said.length,2);
      forward(T.name+10);
      assert.equal((await state(combined.a)).result.question,chosen.prompt);
    }else{
      assert.equal(started.desk.stage,'bid');
      assert.equal((await play(combined.a,1,{move:'raise',number:25}))[0],400);
      await play(combined.a,1,{move:'raise',number:2});
      await play(combined.b,1,{move:'call'});
      assert.equal((await say(combined.a,'Zulu'))[1].desk.reject.why,'unknown');
      await say(combined.a,'Alpha');
      const finished=(await say(combined.a,'Omega'))[1];
      assert.equal(finished.result.reason,'proved');assert.equal(finished.result.question,chosen.prompt);
    }
    const next=await toGuess(combined);assert.equal(next.desk.stage,'choose');assert.equal(next.desk.turn,1);
    const paused=(await post('veto',{...combined.a,round:2,move:'ask'}))[1];
    assert.ok(paused.veto);assert.equal((await pick(combined.b,greek,2,next.desk.step))[0],409);
    await post('veto',{...combined.a,round:2,move:'withdraw'});
    forward(T.choose+10);
    const fallback=(await state(combined.b)).desk;
    assert.equal(fallback.turn,1);
    assert.equal(fallback.stage,mode==='name'?'play':'bid');
    assert.equal(fallback.deadline-fallback.since,mode==='name'?T.name:T.open);
    assert.ok(paired.choices.some(topic=>topic.prompt===fallback.prompt));
  }
  // Jede Runde liegen zwei Themen aus, gewählt wird immer abwechselnd, und kein Thema kommt im selben Duell zweimal.
  for(const mode of ['name','bid'])for(const themes of [undefined,['zehner'],['zeitgeschehen','natur']]){
    const m=await match({games:[mode],total:9,...(themes?{themes}:{})}),shown=[];
    for(let g=1;g<=6;g++){
      const s=await toGuess(m);assert.equal(s.desk.stage,'choose',mode+' ohne Auswahl');assert.equal(s.desk.choices.length,2);assert.equal(s.desk.turn,(s.game-1+s.part-1)%2);shown.push(...s.desk.choices.map(c=>c.title));
      await play([m.a,m.b][s.desk.turn],s.round,{move:'choose',choice:0,step:s.desk.step});let after=await state(m.a);for(let i=0;i<4&&after.phase==='guess';i++){forward(T.proof(40));after=await state(m.a);}
    }
    if(!themes)assert.equal(new Set(shown).size,shown.length,mode+' wiederholt ein Thema');
  }
  const reusable=liars.topics.find(topic=>topic.claim==='Ich bin ein Pokémon der zweiten Generation.');
  assert.ok(reusable.entries.some(e=>e.name==='Endivie'&&e.truth));
  assert.ok(reusable.entries.some(e=>e.name==='Bisasam'&&!e.truth));
  // Aufzählen: abwechselnd, keine Wiederholung, Zeitablauf verliert
  m=await match({games:['name']});setSingleTopics(m,deskGames.nameRound);s=await toGuess(m);const list=dealt(m)[0].items[0],who=[m.a,m.b],[x,y]=[list.entries[0].label,list.entries[1].label];assert.equal(s.desk.turn,0);assert.equal((await play(m.b,1,{move:'say',text:x}))[0],409);
  s=(await play(m.a,1,{move:'say',text:'Xyzzyqwert'}))[1];assert.equal(s.desk.reject.why,'unknown');assert.equal(s.desk.turn,0);s=(await play(m.a,1,{move:'say',text:x}))[1];assert.equal(s.desk.turn,1);s=(await play(m.b,1,{move:'say',text:x}))[1];assert.equal(s.desk.reject.why,'taken');s=(await play(m.b,1,{move:'say',text:y}))[1];assert.deepEqual(s.desk.said.map(e=>e.by),[0,1]);
  forward(T.name+10);s=await state(m.a);assert.equal(s.result.winner,1);assert.equal(s.result.missing.length+s.result.more,list.entries.length-2);assert.equal(s.result.set.over,false);assert.equal(s.need,2);s=await toGuess(m);assert.equal(s.desk.turn,1);assert.equal(s.part,2);forward(T.name+10);s=await state(m.a);assert.deepEqual(s.wins,[1,1]);s=await toGuess(m);assert.equal(s.desk.turn,0);forward(T.name+10);s=await state(m.a);assert.equal(s.result.set.over,true);assert.deepEqual(s.players.map(p=>p.score),[0,1]);void who;
  // Bilderrätsel: Wer falsch liegt, ist raus, der andere schaut weiter. Die Lösung bleibt geheim.
  for(const q of pictures.questions)assert.ok(pictures.check(q,q.answer),q.answer);const luther=pictures.questions.find(q=>q.answer==='Martin Luther');assert.ok(pictures.check(luther,'luter'));assert.ok(!pictures.check(luther,'Mozart'));
  m=await match({games:['picture']});s=await toGuess(m);await loaded(m);s=await state(m.a);const pq=dealt(m)[0];assert.equal(s.desk.stage,'read');assert.ok(!JSON.stringify(s.desk).includes(pq.items[0].answer));assert.equal(new Set(pq.effects).size,4);assert.ok(new Set(pq.items.slice(0,5).map(i=>i.kind)).size>=4);
  forward(T.lead+8000);s=(await play(m.a,1,{move:'buzz',step:s.desk.step}))[1];assert.equal(s.desk.stage,'answer');assert.ok(Math.abs(s.desk.shown-8000)<400);s=(await play(m.a,1,{move:'answer',text:'Quatschkram'}))[1];assert.equal(s.desk.stage,'read');assert.deepEqual(s.desk.out,[true,false]);assert.deepEqual(s.desk.wins,[0,0]);
  assert.equal((await play(m.a,1,{move:'buzz',step:s.desk.step}))[0],409);s=(await play(m.b,1,{move:'buzz',step:s.desk.step}))[1];s=(await play(m.b,1,{move:'answer',text:pq.items[0].answer}))[1];assert.equal(s.desk.stage,'show');assert.deepEqual(s.desk.wins,[0,1]);assert.equal(s.desk.last.answer,pq.items[0].answer);assert.equal(s.desk.number,1);
  forward(T.picture+10);await state(m.a);await loaded(m);s=await state(m.a);assert.equal(s.desk.number,2);assert.deepEqual(s.desk.out,[false,false]);assert.equal(s.desk.shown,0);
  for(let i=1;i<3;i++){await play(m.b,1,{move:'buzz',step:s.desk.step});await play(m.b,1,{move:'answer',text:pq.items[i].answer});forward(T.picture+10);await state(m.a);await loaded(m);s=await state(m.a);}assert.equal(s.phase,'reveal');assert.equal(s.result.winner,1);assert.deepEqual(s.players.map(p=>p.score),[0,1]);
  // Niemand buzzert: Es kommen so lange neue Bilder, bis jemand drei hat
  await toGuess(m);for(let i=0;i<12;i++){await loaded(m);await state(m.a);forward(T.lead+T.reveal+T.hold+10);await state(m.a);forward(T.picture+10);s=await state(m.a);assert.equal(s.phase,'guess');}{const seen=dealt(m,1)[0].items;assert.equal(s.desk.number,13);assert.equal(new Set(seen.map(q=>q.id)).size,seen.length);const n=m.room.roundIndex+1;for(let i=0;i<3;i++){await loaded(m);s=await state(m.a);await play(m.a,n,{move:'buzz',step:s.desk.step});await play(m.a,n,{move:'answer',text:seen[m.room.desk.index].answer});forward(T.picture+10);s=await state(m.a);}}assert.equal(s.phase,'reveal');assert.equal(s.result.winner,0);assert.deepEqual(s.players.map(p=>p.score),[1,1]);
  // Eigene Bilder: Dateiname ist die Lösung, Ordner der Hinweis
  fs.mkdirSync(path.join(folder,'Politiker'));const jpg=Buffer.from([0xff,0xd8,0xff,0xd9]);fs.writeFileSync(path.join(folder,'Politiker','Kanzlerin Test; Testkanzlerin.jpg'),jpg);fs.writeFileSync(path.join(folder,'Mein_Hund.png'),jpg);fs.writeFileSync(path.join(folder,'notiz.txt'),'x');
  const own=pictures.own().sort((a,b)=>a.answer<b.answer?-1:1);assert.deepEqual(own.map(o=>[o.answer,o.hint]),[['Kanzlerin Test','Politiker'],['Mein Hund','']]);assert.ok(pictures.check(own[0],'testkanzlerin'));assert.ok((await photos.get(own[0].photo)).src.startsWith('data:image/jpeg'));
  m=await match({games:['picture']});assert.equal(dealt(m)[0].items.slice(0,5).filter(i=>i.kind==='own').length,2);fs.rmSync(folder,{recursive:true});
  // Kein einziges Bild erreichbar: Runde ohne Wertung statt Hänger
  process.env.PMD_IMAGES='on';const load=photos.get;photos.get=async()=>null;m=await match({games:['picture']});s=await toGuess(m);for(let i=0;i<60&&s.phase!=='reveal';i++){await new Promise(r=>setTimeout(r,5));s=await state(m.a);}assert.equal(s.phase,'reveal');assert.equal(s.result.reason,'missing');assert.deepEqual(s.players.map(p=>p.score),[0,0]);photos.get=load;process.env.PMD_IMAGES='off';
  // Wer lügt? Immer alle zehn Namen, dann wird gezählt. Die Wahl des anderen bleibt verdeckt.
  assert.ok(liars.topics.length>=80);m=await match({games:['liar']});s=await toGuess(m);const lq=dealt(m)[0],cards=lq.cards,vote=(p,n,truth)=>play(p,m.room.roundIndex+1,{move:'vote',number:n,truth});
  assert.equal(cards.length,10);assert.equal(new Set(cards.map(c=>c.name)).size,10);assert.equal(s.desk.stage,'claim');assert.equal(s.desk.name,null);assert.equal((await vote(m.a,1,true))[0],409);forward(T.claim+10);s=await state(m.a);assert.equal(s.desk.name,cards[0].name);assert.ok(!('truth' in s.desk));
  assert.equal((await vote(m.a,1,'ja'))[0],400);await vote(m.a,1,cards[0].truth);assert.equal((await vote(m.a,1,true))[0],409);s=await state(m.b);assert.deepEqual(s.desk.answered,[true,false]);assert.equal(s.desk.pick,null);assert.equal(s.desk.trail.length,0);
  s=(await vote(m.b,1,cards[0].truth))[1];assert.equal(s.desk.stage,'show');assert.deepEqual(s.desk.trail[0].right,[true,true]);forward(T.truth+10);s=await state(m.a);assert.equal(s.desk.number,2);
  await vote(m.a,2,!cards[1].truth);s=(await vote(m.b,2,!cards[1].truth))[1];assert.deepEqual(s.desk.trail[1].right,[false,false]);forward(T.truth+10);await state(m.a);
  await vote(m.a,3,cards[2].truth);s=(await vote(m.b,3,!cards[2].truth))[1];assert.deepEqual(s.desk.hits,[2,1]);forward(T.truth+10);s=await state(m.a);assert.equal(s.phase,'guess');assert.equal(s.desk.number,4);
  for(let i=3;i<10;i++){await vote(m.a,i+1,!cards[i].truth);await vote(m.b,i+1,i===3||i===4?cards[i].truth:!cards[i].truth);forward(T.truth+10);s=await state(m.a);}assert.equal(s.phase,'reveal');assert.equal(s.result.winner,1);assert.equal(s.result.reason,'count');assert.equal(s.result.trail.length,10);assert.deepEqual(s.wins,[0,1]);assert.equal(s.need,2);
  // Wer nicht drückt, liegt falsch. Gleich viele richtig: Das zählt für niemanden
  await toGuess(m);forward(T.claim+10);await state(m.a);for(let i=0;i<10;i++){const c=dealt(m)[1].cards[i];if(i===4){await vote(m.b,5,!c.truth);forward(T.rush+T.vote);s=await state(m.a);assert.deepEqual(s.desk.trail[4].right,[false,false]);}else{await vote(m.a,i+1,c.truth);await vote(m.b,i+1,c.truth);}forward(T.truth+10);s=await state(m.a);}assert.equal(s.result.reason,'even');assert.ok(s.result.entries.every(e=>e.tie&&!e.won));assert.deepEqual(s.wins,[0,1]);
  for(let i=0;i<300;i++){const x=deskGames.liarRound(liars.topics[i%liars.topics.length]),yes=x.cards.filter(c=>c.truth).length;assert.ok(yes>=4&&yes<=6);assert.ok(!x.cards.some((c,k)=>k>=3&&[1,2,3].every(j=>x.cards[k-j].truth===c.truth)));}
  return `${buzzer.length} Buzzer-Fragen, ${names.length} Themen, ${pictures.questions.length} Bilderrätsel, ${liars.topics.length} Lügenthemen`;
});
