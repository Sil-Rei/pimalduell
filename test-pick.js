'use strict';
const assert=require('node:assert/strict');
const {post,match,next,toGuess,run,rooms,forward,dealt}=require('./test-helpers');
const deck=require('./deck');
const state=async p=>(await post('state',p))[1],pick=(p,type,round)=>post('pick',{...p,type,round});
run('Spielauswahl',async()=>{
  // An ist Standard, der Host kann auf Zufall stellen.
  const [,c]=await post('create',{name:'Ada'}),host={code:c.state.code,token:c.token};assert.equal(c.state.pick,true);
  assert.equal((await post('settings',{...host,pick:false}))[1].pick,false);assert.equal((await post('settings',{...host,pick:true}))[1].pick,true);
  // Drei Karten, abwechselnd gewählt, nie zweimal dasselbe hintereinander.
  const m=await match({pick:true,total:9}),{room}=m,by=[],types=[];assert.equal(room.sets.length,0);let s=await next(m,'intro');
  for(let g=0;g<4;g++){
    assert.equal(s.phase,'pick');assert.equal(s.game,g+1);assert.equal(s.offer.games.length,3);assert.equal(new Set(s.offer.games).size,3);assert.equal(s.offer.chosen,null);assert.ok(!s.offer.games.includes(types.at(-1)));assert.equal(s.type,null);
    if(g)assert.ok(!s.offer.games.some(t=>types.includes(t)),'erst kommt, was noch nicht dran war');
    const i=s.offer.by,who=i?m.b:m.a,other=i?m.a:m.b,type=s.offer.games[g%3],loose=room.offer.options.filter(o=>o.type!==type).flatMap(o=>o.ids);by.push(i);
    assert.equal((await pick(other,type,s.round))[0],400);assert.equal((await pick(who,'quatsch',s.round))[0],400);assert.equal((await pick(who,type,s.round+1))[0],409);
    // Weiterdrücken überspringt die Wahl nicht.
    assert.equal((await next(m,'pick')).phase,'pick');
    let [code,x]=await pick(who,type,s.round);assert.equal(code,200);assert.equal(x.phase,'pick');assert.equal(x.offer.chosen,type);assert.equal(x.offer.late,false);assert.equal((await pick(who,type,s.round))[0],409);
    assert.ok(loose.length&&loose.every(id=>!room.dealt.has(id)),'liegen gebliebene Fragen gehen zurück');assert.equal(room.sets.length,g+1);assert.equal(dealt(m,g).length>0,true);
    forward(1400);x=await state(m.a);assert.equal(x.phase,'announce');assert.equal(x.type,type);assert.equal(x.announce.by,i);assert.equal(x.offer,null);types.push(type);
    // Das Spiel gilt als gewonnen, weiter zum nächsten.
    room.over=true;room.after='game';room.result=null;room.phase='reveal';room.hold=0;room.deadline=Date.now()-1;s=await state(m.a);
  }
  assert.deepEqual(by.map(i=>i===by[0]),[true,false,true,false]);
  // Wer trödelt, bekommt ein Spiel zugewiesen.
  const lazy=s.offer;forward(16100);s=await state(m.b);assert.equal(s.phase,'pick');assert.ok(lazy.games.includes(s.offer.chosen));assert.equal(s.offer.late,true);forward(1400);s=await state(m.b);assert.equal(s.phase,'announce');assert.equal(s.announce.by,null);
  // Und dann läuft es ganz normal. Bei der Revanche fängt das andere Pult an.
  assert.equal((await toGuess(m)).phase,'guess');
  room.phase='finished';room.ready=new Set();await post('rematch',m.a);await post('rematch',m.b);s=await next(m,'intro');assert.equal(s.phase,'pick');assert.equal(s.offer.by,1-by[0]);
  // Zwei Spiele: beide stehen zur Wahl. Eins: keine Wahl. Zufall: alles wie früher.
  const two=await match({pick:true,games:['map','time']});assert.deepEqual([...(await next(two,'intro')).offer.games].sort(),['map','time']);
  const one=await match({pick:true,games:['map']});assert.equal((await next(one,'intro')).phase,'announce');
  const luck=await match({});assert.equal(luck.room.sets.length,5);s=await next(luck,'intro');assert.equal(s.phase,'announce');assert.equal(s.announce.by,null);
  // Jedes Spiel lässt sich wählen und startet.
  for(const type of deck.GAMES){const k=await match({pick:true,games:[type,type==='map'?'time':'map']});s=await next(k,'intro');await pick(s.offer.by?k.b:k.a,type,s.round);forward(1400);await state(k.a);s=await toGuess(k);assert.equal(s.phase,'guess',type);assert.equal(s.type,type);}
  return deck.GAMES.length+' Spiele wählbar';
});
