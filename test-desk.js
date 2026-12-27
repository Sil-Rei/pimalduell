'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');process.env.PMD_IMAGES='off';
const folder=process.env.PMD_PICTURES_DIR=fs.mkdtempSync(path.join(os.tmpdir(),'pmd-bilder-'));
const {post,match,toGuess,run,forward,dealt,current}=require('./test-helpers'),{buzzer,names,checkBuzzer,findEntry}=require('./desk-questions'),deskGames=require('./desk-games'),{T}=deskGames,liars=require('./liar-questions'),pictures=require('./picture-questions'),photos=require('./photos');
const state=async p=>(await post('state',p))[1],play=(p,round,data)=>post('play',{...p,round,...data});
run('Pult-Spiele',async()=>{
  for(const q of buzzer)assert.ok(checkBuzzer(q,q.answer),q.prompt);for(const l of names)l.entries.forEach((e,i)=>assert.equal(findEntry(l,e.label),i,l.title+': '+e.label));
  const canberra=buzzer.find(q=>q.answer==='Canberra');assert.ok(checkBuzzer(canberra,' canbera '));assert.ok(!checkBuzzer(canberra,'Sydney'));assert.ok(!checkBuzzer(canberra,''));const wall=buzzer.find(q=>q.answer==='1989');assert.ok(!checkBuzzer(wall,'1988'));
  const states=names.find(n=>n.title==='Bundesländer');assert.equal(findEntry(states,'thueringen'),findEntry(states,'Thüringen'));assert.equal(findEntry(states,'Atlantis'),-1);
  // Buzzer: Wer zuerst drückt, muss antworten; falsch gibt den Punkt ab
  let m=await match({games:['buzzer']}),s=await toGuess(m);assert.equal(s.desk.kind,'buzzer');assert.ok(!('answer'in s.desk));assert.equal((await play(m.a,1,{move:'answer',text:'x'}))[0],409);
  const step=s.desk.step;s=(await play(m.a,1,{move:'buzz',step}))[1];assert.equal(s.desk.by,0);assert.equal((await play(m.b,1,{move:'buzz',step}))[0],409);assert.equal((await play(m.b,1,{move:'answer',text:'x'}))[0],409);
  s=(await play(m.a,1,{move:'answer',text:'völliger Quatsch'}))[1];assert.equal(s.desk.stage,'show');assert.deepEqual(s.desk.wins,[0,1]);assert.equal(s.desk.last.answer,dealt(m)[0].items[0].answer);
  const show=async()=>{forward(T.show+10);s=await state(m.b);},hit=async(who,right=true)=>{await play(who,m.room.roundIndex+1,{move:'buzz',step:s.desk.step});await play(who,m.room.roundIndex+1,{move:'answer',text:right?current(m).items[s.desk.index].answer:'Quatsch'});await show();};
  await show();assert.equal(s.desk.index,1);await hit(m.b);assert.equal(s.phase,'guess');assert.deepEqual(s.wins,[0,2]);await hit(m.b);
  assert.equal(s.phase,'reveal');assert.equal(s.result.winner,1);assert.deepEqual(s.result.set.wins,[0,3]);assert.deepEqual(s.players.map(p=>p.score),[0,1]);
  // Keiner drückt: nach fünf Fragen Schluss, ohne Punkt
  s=await toGuess(m);assert.equal(s.game,2);for(let i=0;i<5;i++){forward(T.read+10);await state(m.a);await show();}assert.equal(s.phase,'reveal');assert.deepEqual(s.result.set.winners,[]);assert.deepEqual(s.players.map(p=>p.score),[0,1]);
  // 1:1 nach fünf Fragen: Entscheidungsfrage
  s=await toGuess(m);await hit(m.a);await hit(m.b);for(let i=0;i<3;i++){forward(T.read+10);await state(m.a);await show();}assert.equal(s.phase,'guess');assert.equal(s.desk.index,5);await hit(m.a);assert.equal(s.phase,'reveal');assert.deepEqual(s.players.map(p=>p.score),[1,1]);
  // Aufzählen: abwechselnd, keine Wiederholung, Zeitablauf verliert
  m=await match({games:['name']});s=await toGuess(m);const list=dealt(m)[0].items[0],who=[m.a,m.b],[x,y]=[list.entries[0].label,list.entries[1].label];assert.equal(s.desk.turn,0);assert.equal((await play(m.b,1,{move:'say',text:x}))[0],409);
  s=(await play(m.a,1,{move:'say',text:'Xyzzyqwert'}))[1];assert.equal(s.desk.reject.why,'unknown');assert.equal(s.desk.turn,0);s=(await play(m.a,1,{move:'say',text:x}))[1];assert.equal(s.desk.turn,1);s=(await play(m.b,1,{move:'say',text:x}))[1];assert.equal(s.desk.reject.why,'taken');s=(await play(m.b,1,{move:'say',text:y}))[1];assert.deepEqual(s.desk.said.map(e=>e.by),[0,1]);
  forward(T.name+10);s=await state(m.a);assert.equal(s.result.winner,1);assert.equal(s.result.missing.length+s.result.more,list.entries.length-2);assert.equal(s.result.set.over,false);assert.equal(s.need,2);s=await toGuess(m);assert.equal(s.desk.turn,1);assert.equal(s.part,2);forward(T.name+10);s=await state(m.a);assert.deepEqual(s.wins,[1,1]);s=await toGuess(m);assert.equal(s.desk.turn,0);forward(T.name+10);s=await state(m.a);assert.equal(s.result.set.over,true);assert.deepEqual(s.players.map(p=>p.score),[0,1]);void who;
  // Bilderrätsel: Wer falsch liegt, ist raus, der andere schaut weiter. Die Lösung bleibt geheim.
  for(const q of pictures.questions)assert.ok(pictures.check(q,q.answer),q.answer);const luther=pictures.questions.find(q=>q.answer==='Martin Luther');assert.ok(pictures.check(luther,'luter'));assert.ok(!pictures.check(luther,'Mozart'));
  m=await match({games:['picture']});s=await toGuess(m);await new Promise(r=>setTimeout(r,20));s=await state(m.a);const pq=dealt(m)[0];assert.equal(s.desk.stage,'read');assert.ok(!JSON.stringify(s.desk).includes(pq.items[0].answer));assert.equal(new Set(pq.effects).size,4);assert.ok(new Set(pq.items.slice(0,5).map(i=>i.kind)).size>=4);
  forward(T.lead+8000);s=(await play(m.a,1,{move:'buzz',step:s.desk.step}))[1];assert.equal(s.desk.stage,'answer');assert.ok(Math.abs(s.desk.shown-8000)<400);s=(await play(m.a,1,{move:'answer',text:'Quatschkram'}))[1];assert.equal(s.desk.stage,'read');assert.deepEqual(s.desk.out,[true,false]);assert.deepEqual(s.desk.wins,[0,0]);
  assert.equal((await play(m.a,1,{move:'buzz',step:s.desk.step}))[0],409);s=(await play(m.b,1,{move:'buzz',step:s.desk.step}))[1];s=(await play(m.b,1,{move:'answer',text:pq.items[0].answer}))[1];assert.equal(s.desk.stage,'show');assert.deepEqual(s.desk.wins,[0,1]);assert.equal(s.desk.last.answer,pq.items[0].answer);assert.equal(s.desk.number,1);
  forward(T.picture+10);await state(m.a);await new Promise(r=>setTimeout(r,20));s=await state(m.a);assert.equal(s.desk.number,2);assert.deepEqual(s.desk.out,[false,false]);assert.equal(s.desk.shown,0);
  for(let i=1;i<3;i++){await play(m.b,1,{move:'buzz',step:s.desk.step});await play(m.b,1,{move:'answer',text:pq.items[i].answer});forward(T.picture+10);await state(m.a);await new Promise(r=>setTimeout(r,20));s=await state(m.a);}assert.equal(s.phase,'reveal');assert.equal(s.result.winner,1);assert.deepEqual(s.players.map(p=>p.score),[0,1]);
  // Niemand buzzert: Nach fünf Bildern ist Schluss
  await toGuess(m);for(let i=0;i<5;i++){await new Promise(r=>setTimeout(r,20));await state(m.a);forward(T.lead+T.reveal+T.hold+10);await state(m.a);forward(T.picture+10);s=await state(m.a);}assert.equal(s.phase,'reveal');assert.equal(s.result.reason,'none');assert.deepEqual(s.players.map(p=>p.score),[0,1]);
  // Eigene Bilder: Dateiname ist die Lösung, Ordner der Hinweis
  fs.mkdirSync(path.join(folder,'Politiker'));const jpg=Buffer.from([0xff,0xd8,0xff,0xd9]);fs.writeFileSync(path.join(folder,'Politiker','Kanzlerin Test; Testkanzlerin.jpg'),jpg);fs.writeFileSync(path.join(folder,'Mein_Hund.png'),jpg);fs.writeFileSync(path.join(folder,'notiz.txt'),'x');
  const own=pictures.own().sort((a,b)=>a.answer<b.answer?-1:1);assert.deepEqual(own.map(o=>[o.answer,o.hint]),[['Kanzlerin Test','Politiker'],['Mein Hund','']]);assert.ok(pictures.check(own[0],'testkanzlerin'));assert.ok((await photos.get(own[0].photo)).src.startsWith('data:image/jpeg'));
  m=await match({games:['picture']});assert.equal(dealt(m)[0].items.slice(0,5).filter(i=>i.kind==='own').length,2);fs.rmSync(folder,{recursive:true});
  // Kein einziges Bild erreichbar: Runde ohne Wertung statt Hänger
  process.env.PMD_IMAGES='on';const load=photos.get;photos.get=async()=>null;m=await match({games:['picture']});s=await toGuess(m);for(let i=0;i<60&&s.phase!=='reveal';i++){await new Promise(r=>setTimeout(r,5));s=await state(m.a);}assert.equal(s.phase,'reveal');assert.equal(s.result.reason,'missing');assert.deepEqual(s.players.map(p=>p.score),[0,0]);photos.get=load;process.env.PMD_IMAGES='off';
  // Wer lügt? Gleiche Antwort heißt weiter, verschiedene Antwort entscheidet. Die Wahl des anderen bleibt verdeckt.
  assert.ok(liars.topics.length>=80);m=await match({games:['liar']});s=await toGuess(m);const lq=dealt(m)[0],cards=lq.cards,vote=(p,n,truth)=>play(p,m.room.roundIndex+1,{move:'vote',number:n,truth});
  assert.equal(cards.length,10);assert.equal(new Set(cards.map(c=>c.name)).size,10);assert.equal(s.desk.stage,'claim');assert.equal(s.desk.name,null);assert.equal((await vote(m.a,1,true))[0],409);forward(T.claim+10);s=await state(m.a);assert.equal(s.desk.name,cards[0].name);assert.ok(!('truth' in s.desk));
  assert.equal((await vote(m.a,1,'ja'))[0],400);await vote(m.a,1,cards[0].truth);assert.equal((await vote(m.a,1,true))[0],409);s=await state(m.b);assert.deepEqual(s.desk.answered,[true,false]);assert.equal(s.desk.pick,null);assert.equal(s.desk.trail.length,0);
  s=(await vote(m.b,1,cards[0].truth))[1];assert.equal(s.desk.stage,'show');assert.deepEqual(s.desk.trail[0].right,[true,true]);forward(T.truth+10);s=await state(m.a);assert.equal(s.desk.number,2);
  await vote(m.a,2,!cards[1].truth);s=(await vote(m.b,2,!cards[1].truth))[1];assert.deepEqual(s.desk.trail[1].right,[false,false]);forward(T.truth+10);await state(m.a);
  await vote(m.a,3,cards[2].truth);s=(await vote(m.b,3,!cards[2].truth))[1];assert.equal(s.phase,'guess');forward(T.split+10);s=await state(m.a);assert.equal(s.phase,'reveal');assert.equal(s.result.winner,0);assert.equal(s.result.reason,'split');assert.deepEqual(s.wins,[1,0]);
  // Wer nicht drückt, liegt falsch. Bis zum Ende einig: Das zählt für beide
  await toGuess(m);forward(T.claim+10);await state(m.a);await vote(m.b,1,dealt(m)[1].cards[0].truth);forward(T.vote+10);await state(m.a);forward(T.split+10);s=await state(m.a);assert.equal(s.result.winner,1);
  await toGuess(m);forward(T.claim+10);await state(m.a);for(let i=0;i<10;i++){const c=dealt(m)[2].cards[i];await vote(m.a,i+1,c.truth);await vote(m.b,i+1,c.truth);forward(T.truth+10);s=await state(m.a);}assert.equal(s.result.reason,'even');assert.deepEqual(s.wins,[2,2]);
  for(let i=0;i<300;i++){const x=deskGames.liarRound(liars.topics[i%liars.topics.length]),yes=x.cards.filter(c=>c.truth).length;assert.ok(yes>=4&&yes<=6);assert.ok(!x.cards.some((c,k)=>k>=3&&[1,2,3].every(j=>x.cards[k-j].truth===c.truth)));}
  return `${buzzer.length} Buzzer-Fragen, ${names.length} Themen, ${pictures.questions.length} Bilderrätsel, ${liars.topics.length} Lügenthemen`;
});
