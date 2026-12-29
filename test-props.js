'use strict';
const assert=require('node:assert/strict');
const {match,current,toGuess,post,run,forward,next}=require('./test-helpers');
const {props,previewMs}=require('./prop-questions');

const state=async player=>(await post('state',player))[1];
const guess=(player,round,input)=>post('guess',{...player,round,guess:input});

run('Requisiten-Memory',async()=>{
 const layouts=new Set();
 for(const q of props){
  assert.equal(new Set(q.answer).size,6);
  assert.deepEqual([...q.answer].sort(),q.items.map(i=>i.id).sort());
  layouts.add(q.layout.id);
  assert.equal(q.layout.spots.length,6);
  for(const [i,spot] of q.layout.spots.entries()){
   assert.ok(spot.x>=10&&spot.x<=90&&spot.y>=13&&spot.y<=87);
   for(const other of q.layout.spots.slice(i+1)){
    assert.ok(Math.abs(spot.x-other.x)>=20 || Math.abs(spot.y-other.y)>=26,
     q.layout.id+' contains overlapping places');
   }
  }
 }
 assert.equal(layouts.size,8);
 const memory=await match({games:['props']});
 assert.equal(new Set(memory.room.sets[0].questions.map(q=>q.layout.id)).size,7);
 const shown=await toGuess(memory);
 const layout=current(memory).answer;
 assert.equal(shown.phaseMs,30000);
 assert.deepEqual(shown.question.sample,layout);
 assert.deepEqual(shown.question.layout,current(memory).layout);
 assert.deepEqual(shown.question,(await state(memory.b)).question);
 assert.equal((await guess(memory.a,1,layout))[0],400);
 forward(2200);
 await post('veto',{...memory.a,round:1,move:'ask'});
 forward(4000);
 assert.deepEqual((await state(memory.b)).question.sample,layout);
 await post('veto',{...memory.b,round:1,move:'no'});
 assert.equal((await guess(memory.a,1,layout))[0],400);
 forward(previewMs);
 const editing=await state(memory.a);
 assert.equal(editing.question.sample,null);
 assert.deepEqual(editing.question.layout,shown.question.layout);
 assert.ok(!('answer' in editing.question));
 for(const wrong of [layout.slice(1),[...layout.slice(0,-1),layout[0]],Array(6).fill(null),['x',...layout.slice(1)]])
  assert.equal((await guess(memory.a,1,wrong))[0],400);
 await guess(memory.a,1,layout);
 assert.equal((await state(memory.b)).myGuess,null);
 const partial=[layout[0],null,null,null,null,null];
 const [,reveal]=await guess(memory.b,1,partial);
 assert.deepEqual(reveal.result.answer,layout);
 assert.deepEqual(reveal.result.layout,shown.question.layout);
 assert.deepEqual(reveal.result.entries.map(e=>e.hits),[6,1]);
 assert.deepEqual(reveal.wins,[1,0]);
 await next(memory,'reveal');
 forward(31000);
 const expired=await state(memory.a);
 assert.equal(expired.phase,'reveal');
 assert.ok(expired.result.entries.every(e=>e.hits===null&&!e.won));
});
