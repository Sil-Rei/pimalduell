'use strict';
const assert=require('node:assert/strict'),{post,match,toGuess,run,rooms,forward}=require('./test-helpers'),{questions,check}=require('./rhyme-questions');
const pick=word=>questions.find(q=>q.word===word),state=async m=>(await post('state',m.a))[1];
/* Reimprüfung ohne Server */
function words(){
  assert.ok(questions.length>=60);const used=new Set(),q=pick('Haus');
  const say=text=>{const r=check(q,text,used);if(r.verdict==='ok')r.uses.forEach(w=>used.add(w));return r;};
  assert.equal(say('haus').verdict,'same');assert.equal(say('Krankenhaus').verdict,'same');
  assert.equal(say('  FLEDERMAUS ').verdict,'ok');const again=say('Maus');assert.equal(again.verdict,'taken');
  assert.equal(say('Tisch').verdict,'no');assert.equal(say('Blaus').verdict,'maybe');assert.equal(say('').verdict,'no');
  for(const item of questions){assert.ok(item.list.size>=12,item.word+' hat zu wenig Reime');for(const text of item.list.values()){const {verdict}=check(item,text,new Set());assert.equal(verdict,text.toLowerCase()===item.word.toLowerCase()?'same':'ok',item.word+': '+text);}
    // Der Zweizeiler endet auf das Wort, um das es geht.
    assert.ok(item.verse[1].replace(/[^\p{L}]+$/u,'').toLowerCase().endsWith(item.word.toLowerCase()),item.word);}
}
async function battle(){
  const m=await match({games:['rhyme']});let s=await toGuess(m);const d=()=>m.room.desk,who=i=>i?m.b:m.a,item=m.room.sets[0].questions[0].items[0],free=[...item.list.values()];
  const play=(i,more)=>post('play',{...who(i),round:m.room.roundIndex+1,...more}),say=(i,text)=>play(i,{move:'say',text}),good=async()=>{const i=d().turn,r=await say(i,free.find(w=>check(item,w,d().used).verdict==='ok'));assert.equal(r[0],200);return r[1];};
  assert.equal(s.desk.stage,'poem');assert.equal(s.desk.verse.length,2);for(const key of ['list','near','clean','used'])assert.ok(!(key in s.desk),'Reimliste darf nicht raus');assert.ok(free.filter(w=>w!==item.word&&JSON.stringify(s.desk).includes('"'+w+'"')).length===0);
  assert.equal((await say(d().turn,free[0]))[0],409);forward(s.desk.deadline-s.now+50);s=await state(m);assert.equal(s.desk.stage,'play');
  const first=d().turn;assert.equal((await say(1-first,free[0]))[0],409);assert.equal((await say(first,'  '))[0],400);
  s=await good();assert.equal(s.desk.turn,1-first);assert.equal(s.desk.said.length,1);assert.ok(s.desk.time<16000);
  // Daneben, doppelt oder das Startwort: Die Uhr läuft einfach weiter.
  const until=d().deadline;s=(await say(d().turn,'Blumps'))[1];assert.equal(s.desk.reject.why,'no');s=(await say(d().turn,s.desk.said[0].text))[1];assert.equal(s.desk.reject.why,'taken');s=(await say(d().turn,item.word))[1];assert.equal(s.desk.reject.why,'same');assert.equal(d().deadline,until);assert.equal(d().fails,3);
  // Unbekanntes Wort: Das andere Pult entscheidet, der Sprecher nicht.
  const fake='Xxzkx'+item.clean[0];s=(await say(d().turn,fake))[1];assert.equal(s.desk.stage,'judge');assert.equal(s.desk.claim.text,fake);const t=d().turn,rule=(i,ok,step=d().step)=>play(i,{move:'verdict',ok,step});
  assert.equal((await rule(t,true))[0],409);assert.equal((await rule(1-t,'ja'))[0],400);assert.equal((await rule(1-t,true,99))[0],409);
  forward(3000);s=(await rule(1-t,false))[1];assert.equal(s.desk.stage,'play');assert.equal(s.desk.turn,t);assert.equal(s.desk.reject.why,'veto');assert.equal(s.desk.said.length,1);assert.ok(s.desk.deadline-s.now>=5900);
  // Durchgewinkt zählt es, und Schweigen gilt als Ja.
  s=(await say(t,fake))[1];s=(await rule(1-t,true))[1];assert.equal(s.desk.said.at(-1).wild,true);assert.equal(s.desk.turn,1-t);
  s=(await say(1-t,'Zzzkx'+item.clean[0]))[1];assert.equal(s.desk.stage,'judge');forward(9100);s=await state(m);assert.equal(s.desk.said.length,3);assert.equal(s.desk.turn,t);
  // Wer ständig abgelehnt wird, bekommt irgendwann keine Zeit mehr zurück.
  for(let i=0;i<3;i++){forward(Math.max(0,d().deadline-Date.now()-800));s=(await say(t,['Brzkx','Grzkx','Drzkx'][i]+item.clean[0]))[1];assert.equal(s.desk.stage,'judge',i);s=(await rule(1-t,false))[1];assert.ok(i<2?s.desk.deadline-s.now>=5900:s.desk.deadline-s.now<=1600,'Versuch '+i);}
  const before=d().time;s=await good();assert.ok(s.desk.time<before);
  // Einspruch und Uhr: Wer nicht liefert, verliert.
  forward(s.desk.deadline-s.now+50);s=await state(m);assert.equal(s.phase,'reveal');assert.equal(s.result.winner,t);assert.equal(s.result.poem.length,4);assert.ok(s.result.missing.length>5&&!s.result.missing.includes(item.word));assert.match(s.result.tallies[t],/Reim/);
  return rooms.size;
}
async function long(){
  // Auch ein endloses Duell wird immer schneller, die Uhr fällt aber nie auf null.
  const m=await match({games:['rhyme']});let s=await toGuess(m);forward(s.desk.deadline-s.now+50);await state(m);const d=()=>m.room.desk,item=m.room.sets[0].questions[0].items[0];let n=0;
  for(const w of item.list.values()){if(check(item,w,d().used).verdict!=='ok')continue;const [code]=await post('play',{...(d().turn?m.b:m.a),round:1,move:'say',text:w});assert.equal(code,200,w);n++;}
  assert.ok(n>=12);assert.ok(d().time>=3000);
}
run('Reim dich!',async()=>{words();await battle();await long();return questions.length+' Startwörter';});
