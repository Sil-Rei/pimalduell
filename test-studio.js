const assert=require('node:assert/strict');
const {match,current,toGuess,post,run,forward,get,dealt}=require('./test-helpers');
const deck=require('./deck');
const {replay,course}=require('./public/js/run.mjs');
const {compareDictation,clean,dictation}=require('./studio-questions');
run('Diktat und Gametime',async()=>{
 for(const q of dictation){
  const res=await get('/dictation/'+q.id+'.wav');
  assert.equal(res.status,200);assert.ok((await res.arrayBuffer()).byteLength>16000);
 }
 assert.equal(compareDictation(clean('  Eins  zwei. '),'Eins zwei.').error,0);
 assert.equal(compareDictation('hoeren','Hören.').error,4);
 const typo=compareDictation('die Tür war verschlossen doch das Fenster stand offen.!','Die Tür war verschlossen, doch das Fenster stand offen.');
 assert.equal(typo.error,3);
 assert.deepEqual(typo.edits.filter(edit=>edit.kind!=='correct'),[
  {kind:'wrong',typed:'d',expected:'D'},
  {kind:'missing',typed:'',expected:','},
  {kind:'extra',typed:'!',expected:''}
 ]);
 assert.equal(typo.edits.map(edit=>edit.typed).join(''),'die Tür war verschlossen doch das Fenster stand offen.!');
 assert.equal(typo.edits.map(edit=>edit.expected).join(''),'Die Tür war verschlossen, doch das Fenster stand offen.');
 const d=await match({games:['dictation']});
 // Höchstens ein Einstieg am Anfang, danach zwei Fachwortsätze in den ersten fünf Runden.
 const batch=dealt(d);
 assert.equal(batch.slice(0,5).filter(q=>q.difficulty==='advanced').length,2);
 assert.ok(batch.slice(1).every(q=>q.difficulty!=='standard'));
 assert.ok(dictation.filter(q=>q.difficulty==='standard').length<=10);
 assert.ok(!dictation.some(q=>q.id==='satz-0'));
 assert.equal(deck.spare(d.room,'dictation').difficulty,'advanced');
 const s=await toGuess(d),answer=current(d).answer;
 assert.ok(!JSON.stringify(s).includes(answer));
 assert.ok(!('edits' in s.question));
 const send=(player,guess,round=1)=>post('guess',{...player,guess,round});
 assert.equal((await send(d.a,{}))[0],400);
 await send(d.a,answer);forward(500);
 const tied=(await send(d.b,answer))[1];
 assert.deepEqual(tied.wins,[0,0]);
 assert.ok(tied.result.entries.every(e=>e.error===0&&e.tie&&!e.won));
 await toGuess(d);
 const text=current(d).answer;
 await send(d.a,text.slice(0,-1),2);
 forward(500);
 const scored=(await send(d.b,text,2))[1];
 assert.equal(scored.result.entries[0].error,1);
 assert.deepEqual(scored.result.entries[0].edits.at(-1),{kind:'missing',typed:'',expected:text.at(-1)});
 assert.deepEqual(scored.result.entries[1].edits,[{kind:'correct',typed:text,expected:text}]);
 assert.deepEqual(scored.wins,[0,1]);
 const a=await match({games:['arcade']});
 const q=await toGuess(a),seed=q.question.seed;
 assert.equal((await send(a.a,[]))[0],400);
 forward(23000);
 assert.equal((await send(a.a,1200))[0],400);
 assert.equal((await send(a.a,[32,16]))[0],400);
 for(let i=1;i<=64;i++){
  const input=course(i).flatMap(o=>[(o.at-15)*16+(o.high?8:4),(o.at+8)*16]);
  assert.ok(replay(i,input)>=900);
 }
 await send(a.a,[]);const res=(await send(a.b,[8]))[1].result;
 assert.equal(res.entries[0].guess,replay(seed,[]));
 assert.equal(res.entries[1].guess,replay(seed,[8]));
});
