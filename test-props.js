'use strict';
const assert=require('node:assert/strict');
const {match,current,toGuess,post,run,forward,next}=require('./test-helpers');
const {checkout,props,checkoutScore,previewMs}=require('./prop-questions');

const state=async player=>(await post('state',player))[1];
const guess=(player,round,input)=>post('guess',{...player,round,guess:input});

run('Kassensturz und Requisiten-Memory',async()=>{
 for(const q of checkout){
  assert.equal(new Set(q.items.map(i=>i.id)).size,6);
  assert.ok(q.items.every(i=>Number.isSafeInteger(i.price)&&i.price>0));
  assert.ok(q.budget>=1800&&q.budget<=2300);
  assert.ok(q.items.reduce((sum,i)=>sum+i.price,0)>q.budget,'Das Budget kann überschritten werden.');
 }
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
 const shop=await match({games:['checkout']});
 const opened=await toGuess(shop);
 const q=current(shop);
 const goods=q.items.map(i=>i.id);
 const options=Array.from({length:63},(_,i)=>goods.filter((_,k)=>(i+1)&(1<<k)));
 const feasible=options.filter(selection=>checkoutScore(selection,q).error!==null)
  .sort((a,b)=>checkoutScore(a,q).error-checkoutScore(b,q).error);
 assert.deepEqual(opened.question,(await state(shop.b)).question);
 assert.equal(opened.phaseMs,35000);
 for(const wrong of [[],[goods[0],goods[0]],['kaboom'],[null],{price:0}])assert.equal((await guess(shop.a,1,wrong))[0],400);
 await guess(shop.a,1,goods);
 assert.equal((await state(shop.b)).myGuess,null);
 const [,sold]=await guess(shop.b,1,feasible[0]);
 assert.ok(sold.result.entries[0].total>q.budget);
 assert.equal(sold.result.entries[0].error,null);
 assert.equal(sold.result.entries[1].won,true);
 assert.deepEqual(sold.wins,[0,1]);
 await toGuess(shop);
 const same=[current(shop).items[0].id];
 await guess(shop.a,2,same);forward(800);
 const [,sameTotal]=await guess(shop.b,2,same);
 assert.ok(sameTotal.result.entries.every(e=>e.tie&&!e.won));
 await toGuess(shop);
 const tooMany=current(shop).items.map(i=>i.id);
 await guess(shop.a,3,tooMany);
 const [,bothOver]=await guess(shop.b,3,tooMany);
 assert.ok(bothOver.result.entries.every(e=>!e.won&&e.total>current(shop).budget));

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
