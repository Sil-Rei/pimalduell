'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');process.env.PMD_IMAGES='off';
const {post,match,toGuess,run,forward}=require('./test-helpers');
const state=async p=>(await post('state',p))[1],emote=(p,id)=>post('emote',{...p,id}),REST=2500;

async function lobby(){
  const [,c]=await post('create',{name:'Ada'}),a={code:c.state.code,token:c.token};assert.equal(c.state.players[0].emote,null);
  // Schon allein im Raum darf man rumhampeln.
  let [code,s]=await emote(a,'dab');assert.equal(code,200);assert.deepEqual(s.players[0].emote,{id:'dab',n:1});
  assert.equal((await emote(a,'floss'))[0],429);forward(REST);
  for(const id of ['quatsch',undefined,'__proto__',{},7])assert.equal((await emote(a,id))[0],400);
  assert.deepEqual((await emote(a,'floss'))[1].players[0].emote,{id:'floss',n:2});
  assert.equal((await emote({...a,token:'falsch'},'dab'))[0],403);
}
async function midgame(){
  const m=await match({games:['estimate']});let s=await toGuess(m);const {round,deadline,phase}=s,wins=[...s.wins];
  await post('guess',{...m.a,round,guess:5});const v=(await state(m.b)).v,waiting=post('wait',{...m.b,v});
  // Das andere Pult bekommt es sofort, die Runde bleibt, wie sie ist.
  assert.equal((await emote(m.a,'violin'))[0],200);s=(await waiting)[1];assert.deepEqual(s.players[0].emote,{id:'violin',n:1});assert.equal(s.players[1].emote,null);
  assert.deepEqual([s.phase,s.round,s.deadline,s.wins,s.players.map(p=>p.locked),s.myGuess],[phase,round,deadline,wins,[true,false],null]);
  // Jeder hat seine eigene Pause, und selbst beim Einspruch wird geturnt.
  assert.equal((await emote(m.b,'cry'))[0],200);await post('veto',{...m.b,round,move:'ask'});forward(REST);assert.equal((await emote(m.b,'chicken'))[0],200);
  assert.ok((await state(m.b)).veto);
}
/* Server, Menü und Bühne müssen dieselben Emotes kennen, sonst passiert auf Knopfdruck nichts. */
async function same(){
  const server=[...fs.readFileSync('server.js','utf8').match(/const EMOTES = new Set\(\[(.*?)\]/)[1].matchAll(/'(\w+)'/g)].map(x=>x[1]);
  const menu=[...fs.readFileSync('public/js/emotes.mjs','utf8').matchAll(/^ {2}\['(\w+)', '[^']+', ([\d.]+),/gm)].map(x=>[x[1],+x[2]]);
  const stage=[...fs.readFileSync('public/studio/emotes.mjs','utf8').matchAll(/^ {2}(\w+): \{ len: ([\d.]+), pose/gm)].map(x=>[x[1],+x[2]]);
  assert.equal(server.length,12);assert.deepEqual(menu.map(x=>x[0]),server);assert.deepEqual(stage,menu);
}
run('Emotes',async()=>{await lobby();await midgame();await same();});
