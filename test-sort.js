'use strict';
const assert=require('node:assert/strict');
process.env.PMD_IMAGES='off';
const {server,rooms}=require('./server');
const sorting=require('./sort-questions');
assert.ok(sorting.questions.length>=400);
assert.equal(sorting.questions.length,new Set(sorting.questions.map(q=>q.id)).size);
for(const q of sorting.questions){
  assert.equal(q.items.length,5);assert.equal(new Set(q.items.map(i=>i.id)).size,5);
  assert.ok(sorting.validGuess(q.answer,q));
  assert.equal(sorting.inversions(q.answer,q.answer),0);
  assert.equal(sorting.inversions([...q.answer].reverse(),q.answer),10);
  const [a,b,c,d,e]=q.answer;assert.equal(sorting.inversions([b,a,c,d,e],q.answer),1);
  const values=q.answer.map(id=>q.items.find(i=>i.id===id).value);
  assert.ok(values.every((v,i)=>!i||v>values[i-1]));
  assert.ok(q.items.every(i=>i.imageTitle&&Number.isInteger(i.photoId)));
}
let base,clock=0;const actualNow=Date.now;Date.now=()=>actualNow()+clock;
async function post(action,data){const res=await fetch(base+'/api/'+action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});return [res.status,await res.json()];}
async function match(mode,total=5){
  const [,c]=await post('create',{name:'Silas',total,mode});const a={code:c.state.code,token:c.token};const [,j]=await post('join',{code:a.code,name:'Test'});const b={code:a.code,token:j.token};
  await post('settings',{...a,mode});const [,s]=await post('start',a);return {a,b,s,r:rooms.get(a.code)};
}
async function run(){
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));base='http://127.0.0.1:'+server.address().port;
  for(const p of ['/sort-game.js','/sort.css'])assert.equal((await fetch(base+p)).status,200);
  assert.equal((await fetch(base+'/sort-questions.js')).status,404);
  const {a,b,s,r}=await match('sort');
  assert.equal(s.mode,'sort');assert.equal(s.roundMs,35000);assert.ok(s.deadline-s.now<=35000&&s.deadline-s.now>34000);
  assert.equal(s.question.type,'sort');assert.ok(s.sortPool>=400);assert.equal(s.question.items.length,5);assert.ok(!('answer'in s.question));
  assert.ok(s.question.items.every(i=>!('value'in i)&&!('sourceValue'in i)&&!('sourceUnit'in i)));
  const q=r.questions[0],initial=s.question.items.map(i=>i.id);assert.ok(sorting.inversions(initial,q.answer)>=3&&sorting.inversions(initial,q.answer)<=7);
  const [,opponent]=await post('state',b);assert.deepEqual(opponent.question.items,s.question.items);
  assert.equal((await fetch(base+'/api/photo/'+q.items[0].photoId)).status,200);
  for(const guess of [12,[],[q.answer[0],q.answer[0],...q.answer.slice(2)],['bad',...q.answer.slice(1)]])assert.equal((await post('guess',{...a,round:1,guess}))[0],400);
  const [,locked]=await post('guess',{...a,round:1,guess:q.answer});assert.deepEqual(locked.myGuess,q.answer);assert.equal(locked.phase,'guess');
  const [,hidden]=await post('state',b);assert.equal(hidden.myGuess,null);assert.equal(hidden.players[0].locked,true);assert.ok(!hidden.result);
  const [,reveal]=await post('guess',{...b,round:1,guess:[...q.answer].reverse()});
  assert.equal(reveal.phase,'reveal');assert.equal(reveal.result.type,'sort');assert.equal(reveal.result.entries[0].error,0);assert.equal(reveal.result.entries[1].error,10);assert.equal(reveal.result.entries[0].accuracy,100);assert.equal(reveal.players[0].score,1);
  assert.equal(reveal.result.items.length,5);assert.ok(reveal.result.items.every(i=>typeof i.value==='number'));
  await post('next',{...a,round:1});await post('next',{...b,round:1});
  const next=r.questions[1].answer;
  await post('guess',{...a,round:2,guess:next});await post('guess',{...b,round:2,guess:next});
  assert.equal(r.players[0].score,2);assert.equal(r.players[1].score,1);
  await post('next',{...a,round:2});await post('next',{...b,round:2});
  clock+=36000;const [,timed]=await post('state',a);assert.equal(timed.phase,'reveal');assert.equal(timed.result.entries[0].guess,null);assert.equal(timed.result.entries[0].won,false);assert.equal(timed.result.entries[1].won,false);
  const used=r.questions.map(q=>q.id);
  for(let i=3;i<5;i++){clock+=19000;await post('state',a);clock+=36000;await post('state',a);}
  clock+=19000;assert.equal((await post('state',a))[1].phase,'finished');
  await post('rematch',a);await post('rematch',b);
  assert.ok(r.questions.every(q=>!used.includes(q.id)));
  assert.equal(r.players[0].score,0);
  const mixed=await match('mix',20);assert.equal(mixed.r.questions.filter(q=>q.type==='sort').length,5);assert.equal(mixed.r.questions.filter(q=>q.type==='map').length,5);assert.equal(mixed.r.questions.filter(q=>!q.type).length,10);
  console.log('PASS · '+sorting.questions.length+' sort combinations · no value leaks · shared scramble · permutation validation · Kendall pair scoring · 35 s timeout · reveal · remix · rematch');
}
run().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
