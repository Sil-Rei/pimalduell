'use strict';
const assert=require('node:assert/strict');
const {match,current,toGuess,post,run,forward,next}=require('./test-helpers');

const draft=(player,round,revision,guess)=>post('draft',{...player,round,revision,guess});
const state=async player=>(await post('state',player))[1];

run('Private Zwischenstände und automatische Wertung',async()=>{
 const sort=await match({games:['sort']});
 await toGuess(sort);
 const answer=current(sort).answer;
 const reversed=[...answer].reverse();
 assert.equal((await draft(sort.a,1,1,reversed))[0],200);
 assert.equal((await draft(sort.a,1,3,answer))[0],200);
 assert.equal((await draft(sort.a,1,2,reversed))[0],200);
 const own=await state(sort.a), opponent=await state(sort.b);
 assert.deepEqual(own.myDraft,{guess:answer,revision:3});
 assert.equal(own.myGuess,null);
 assert.equal(opponent.myDraft,null);
 assert.ok(opponent.players.every(p=>!p.locked));
 assert.equal((await draft(sort.a,1,4,answer.slice(1)))[0],400);
 await draft(sort.b,1,1,reversed);
 assert.equal((await state(sort.a)).phase,'guess');
 forward(35001);
 const sorted=await state(sort.b);
 assert.deepEqual(sorted.result.entries.map(e=>e.guess),[answer,reversed]);
 assert.deepEqual(sorted.wins,[1,0]);
 assert.equal((await draft(sort.a,1,5,reversed))[0],409);
 await next(sort,'reveal');
 assert.equal((await state(sort.a)).myDraft,null);

 const color=await match({games:['color']});
 const c=await toGuess(color);
 assert.equal((await draft(color.a,c.round,1,'#306080'))[0],400);
 forward(5000);
 await draft(color.a,c.round,2,'#306080');
 await draft(color.b,c.round,3,'#ea7210');
 // Clearing is versioned as well. A delayed packet must not bring a cleared tip back.
 await draft(color.b,c.round,5,null);
 await draft(color.b,c.round,4,'#aa8844');
 assert.deepEqual((await state(color.b)).myDraft,{guess:null,revision:5});
 await post('guess',{...color.a,round:c.round,guess:'#123abc'});
 assert.equal((await draft(color.a,c.round,6,'#ac1621'))[0],409);
 forward(30001);
 const mixed=await state(color.b);
 assert.deepEqual(mixed.result.entries.map(e=>e.guess),['#123abc',null]);

 const memory=await match({games:['props']});
 await toGuess(memory);
 const layout=current(memory).answer;
 assert.equal((await draft(memory.a,1,1,layout))[0],400);
 forward(5000);
 await draft(memory.a,1,2,layout);
 await post('veto',{...memory.b,round:1,move:'ask'});
 assert.equal((await draft(memory.a,1,3,layout))[0],409);
 await post('veto',{...memory.a,round:1,move:'yes'});
 const redo=await state(memory.a);
 assert.equal(redo.round,2);
 assert.equal(redo.myDraft,null);
 assert.equal((await draft(memory.a,1,5,layout))[0],409);
});
