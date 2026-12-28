'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');process.env.PMD_IMAGES='off';
const {post,match,run,rooms}=require('./test-helpers');
const state=async p=>(await post('state',p))[1],HAT={skin:'mars',hat:'krone',gear:'fluegel'};
async function server(){
  // Das Aussehen kommt schon beim Eröffnen und Beitreten mit, Quatsch fliegt raus.
  const [,c]=await post('create',{name:'Ada',look:{...HAT,hair:'<b>',fremd:'x',style:7}}),a={code:c.state.code,token:c.token};assert.deepEqual(c.state.players[0].look,HAT);
  const [,j]=await post('join',{code:a.code,name:'Bob'}),b={code:a.code,token:j.token};assert.equal(j.state.players[1].look,null);assert.equal(j.state.duel,0);
  const v=j.state.v,waiting=post('wait',{...a,v});assert.equal((await post('look',{...b,look:{hat:'ente'}}))[0],200);assert.deepEqual((await waiting)[1].players[1].look,{hat:'ente'});
  for(const look of [null,undefined,'krone',[],{},{hat:'Krone!'},{hat:'x'.repeat(15)},JSON.parse('{"__proto__":{"hat":"ente"}}')])assert.equal((await post('look',{...b,look}))[0],400,JSON.stringify(look));
  assert.equal((await post('look',{...b,token:'falsch',look:HAT}))[0],403);
  // Während der Show bleibt der Schrank zu, danach geht er wieder auf. Jedes Duell zählt einzeln.
  assert.equal((await post('start',a))[1].duel,1);assert.equal((await post('look',{...a,look:HAT}))[0],409);assert.deepEqual((await state(b)).players[1].look,{hat:'ente'});
  rooms.get(a.code).phase='finished';assert.equal((await post('look',{...a,look:{hat:'nix'}}))[0],200);
  await post('rematch',a);const [,again]=await post('rematch',b);assert.equal(again.duel,2);assert.deepEqual(again.players.map(p=>p.look),[{hat:'nix'},{hat:'ente'}]);
}
async function wardrobe(){
  const W=await import('./public/studio/wardrobe.mjs'),C=await import('./public/js/closet.mjs'),src=fs.readFileSync('server.js','utf8');
  assert.deepEqual([...src.match(/for \(const k of \[('skin'.*?)\]\)/)[1].matchAll(/'(\w+)'/g)].map(x=>x[1]),Object.keys(W.SLOTS));
  let locked=0;for(const [slot,list] of Object.entries(W.SLOTS)){assert.equal(new Set(list.map(o=>o[0])).size,list.length,slot);assert.equal(list[0][2],0,slot);assert.ok(list.filter(o=>!o[2]).length>=(slot==='hat'?1:2),slot);for(const [id,name,cost] of list){assert.match(id,/^[a-z0-9]{1,14}$/);assert.ok(name&&cost>=0&&cost<=3,id);if(cost)locked++;}}
  assert.deepEqual(W.TABS.flatMap(t=>t[1].map(x=>x[0])).sort(),Object.keys(W.SLOTS).sort());
  // Jedes Teil, das Pokale kostet, muss auch genäht sein
  const parts=fs.readFileSync('public/studio/costume.mjs','utf8')+fs.readFileSync('public/studio/figures.mjs','utf8');for(const slot of Object.keys(W.SLOTS))for(const [id,,cost,color] of W.SLOTS[slot])if(cost&&color===undefined)assert.ok(parts.includes(`=== '${id}'`),slot+' '+id);
  assert.deepEqual(W.complete({hat:'krone',skin:'gibtsnicht',hair:'__proto__'}),{...W.complete(null),hat:'krone'});
  // Pokale: einer je gewonnenem Duell, kaufen nur mit Deckung und nur einmal
  const box=C.tidy(null);assert.equal(C.buy(box,'hat','krone'),false);for(const k of ['A:1','A:1','A:2','B:1','B:1'])C.reward(box,k);assert.deepEqual([box.cups,box.total],[3,3]);
  assert.equal(C.has(box,'hat','krone'),false);assert.equal(C.buy(box,'hat','krone'),true);assert.equal(C.buy(box,'hat','krone'),false);assert.equal(C.buy(box,'hat','ei'),false);assert.equal(C.buy(box,'hat','gibtsnicht'),false);assert.deepEqual([box.cups,box.total,C.has(box,'hat','krone')],[0,3,true]);
  assert.deepEqual(C.tidy(JSON.parse(JSON.stringify(box))),box);
  for(const x of [7,'x',[],{cups:-3,owned:'x',look:4},{cups:1.5,owned:[1,'hat:nope','quatsch'],paid:{}}])assert.deepEqual(C.tidy(x),{look:null,cups:0,total:0,owned:[],paid:[]});
  return locked+' Teile zum Freischalten';
}
run('Garderobe und Pokale',async()=>{await server();return wardrobe();});
