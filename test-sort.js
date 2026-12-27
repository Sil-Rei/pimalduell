'use strict';
const assert=require('node:assert/strict');process.env.PMD_IMAGES='off';
const {post,match,toGuess,run,forward}=require('./test-helpers'),sorting=require('./sort-questions');
run('Sortieren',async()=>{
  for(const q of sorting.questions){assert.equal(q.items.length,5);assert.equal(sorting.inversions(q.answer,q.answer),0);assert.equal(sorting.inversions([...q.answer].reverse(),q.answer),10);const v=q.answer.map(id=>q.items.find(i=>i.id===id).value);assert.ok(v.every((x,i)=>!i||x>v[i-1]));}
  const m=await match({games:['sort']}),s=await toGuess(m),q=m.room.questions[0];assert.equal(s.phaseMs,35000);assert.ok(s.question.items.every(i=>!('value'in i)&&!('sourceValue'in i)));
  assert.deepEqual((await post('state',m.b))[1].question.items,s.question.items);const start=sorting.inversions(s.question.items.map(i=>i.id),q.answer);assert.ok(start>=3&&start<=7);
  for(const bad of [12,[],[q.answer[0],q.answer[0],...q.answer.slice(2)],['x',...q.answer.slice(1)]])assert.equal((await post('guess',{...m.a,round:1,guess:bad}))[0],400);
  await post('guess',{...m.a,round:1,guess:q.answer});const [,r]=await post('guess',{...m.b,round:1,guess:[...q.answer].reverse()});assert.equal(r.result.entries[0].error,0);assert.equal(r.result.entries[1].error,10);assert.deepEqual(r.players.map(p=>p.score),[1,0]);
  await toGuess(m);const same=m.room.questions[1].answer;await post('guess',{...m.a,round:2,guess:same});assert.deepEqual((await post('guess',{...m.b,round:2,guess:same}))[1].players.map(p=>p.score),[2,1]);
  await toGuess(m);forward(36000);assert.ok((await post('state',m.a))[1].result.entries.every(e=>!e.won));return sorting.questions.length+' Aufgaben';
});
