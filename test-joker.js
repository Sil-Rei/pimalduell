'use strict';
const assert=require('node:assert/strict');process.env.PMD_IMAGES='off';
const {post,match,next,toGuess,run,forward,current}=require('./test-helpers');
const state=async p=>(await post('state',p))[1],joker=(m,i,move)=>post('joker',{...(i?m.b:m.a),move,round:m.room.roundIndex+1});
const both={jokers:['double','paper']},ice={jokers:['double','paper','ice']};
// Eine Schätzfrage, die Pult w gewinnt. Der andere liegt weit daneben.
async function win(m,w){await toGuess(m);const round=m.room.roundIndex+1,{answer}=current(m);await post('guess',{...(w?m.b:m.a),round,guess:answer});return (await post('guess',{...(w?m.a:m.b),round,guess:answer*3}))[1];}
const game=async(m,w)=>{let s;do s=await win(m,w);while(!s.result.set.over);return s;};

async function lobby(){
  const [,c]=await post('create',{name:'Ada'}),a={code:c.state.code,token:c.token},[,j]=await post('join',{code:a.code,name:'Bob'}),b={code:a.code,token:j.token};
  assert.deepEqual(c.state.jokers,['double','paper','ice']);
  assert.deepEqual((await post('settings',{...a,jokers:['paper','quatsch']}))[1].jokers,['paper']);
  assert.notEqual((await post('settings',{...b,jokers:['double']}))[0],200);
  // Andere Einstellungen lassen die Joker in Ruhe.
  assert.deepEqual((await post('settings',{...a,total:3}))[1].jokers,['paper']);assert.deepEqual((await post('settings',{...a,jokers:[]}))[1].jokers,[]);
  const m=await match({games:['estimate']});await next(m,'intro');const s=await state(m.a);assert.equal(s.joker.mayDouble,false);assert.deepEqual(s.joker.left[0],{double:false,paper:false,ice:false});assert.deepEqual(s.joker.cones,[0,0]);
  assert.equal((await joker(m,0,'double'))[0],409);await toGuess(m);assert.equal((await joker(m,0,'paper'))[0],409);
}

async function double(){
  const m=await match({games:['estimate'],...both});await next(m,'intro');let s=await state(m.a);
  assert.equal(s.phase,'announce');assert.equal(s.points,1);assert.equal(s.joker.mayDouble,true);
  // Wer schon „Bereit“ gedrückt hat, darf noch mal überlegen und hat Zeit zum Kontern.
  await post('next',{...m.b,phase:'announce',round:1});forward(s.deadline-s.now-1000);s=(await joker(m,0,'double'))[1];
  assert.equal(s.phase,'announce');assert.equal(s.points,2);assert.deepEqual(s.joker.doubled,[true,false]);assert.equal(m.room.ready.size,0);assert.ok(s.deadline-s.now>=6900);
  assert.equal((await joker(m,0,'double'))[0],409);assert.equal((await joker(m,1,'quatsch'))[0],400);
  s=(await joker(m,1,'double'))[1];assert.equal(s.points,3);
  s=await game(m,1);assert.deepEqual(s.players.map(p=>p.score),[0,3]);assert.deepEqual(s.result.set.doubled,[true,true]);
  // Im nächsten Spiel ist wieder alles normal, und beide Joker sind weg.
  s=await next(m,'reveal');assert.equal(s.points,1);assert.deepEqual(s.joker.doubled,[false,false]);assert.equal(s.joker.mayDouble,false);assert.equal((await joker(m,0,'double'))[0],409);
  // Während der Frage und mit falscher Runde geht nichts.
  const n=await match({games:['estimate'],...both});await toGuess(n);assert.equal((await joker(n,0,'double'))[0],409);assert.equal((await post('joker',{...n.a,move:'paper',round:7}))[0],409);
  // Steigende Wertung: nur ein Punkt obendrauf.
  const r=await match({games:['estimate'],scoring:'rising',...both});await game(r,0);s=await next(r,'reveal');assert.equal(s.points,2);s=(await joker(r,1,'double'))[1];assert.equal(s.points,3);
}

async function reach(){
  // Best of 3, 2:0 für Rot: Ohne Joker wäre Schluss. Mit Großmaul kann Blau noch ausgleichen.
  const m=await match({games:['estimate'],total:3,...both});let s=await game(m,0);s=await next(m,'reveal');assert.deepEqual(s.matchballs,[]);s=await game(m,0);
  assert.equal(s.result.set.next,'game');s=await next(m,'reveal');assert.deepEqual(s.matchballs,[0]);s=(await joker(m,1,'double'))[1];assert.equal(s.points,2);s=await game(m,1);
  assert.deepEqual(s.players.map(p=>p.score),[2,2]);assert.equal(s.result.set.next,'playoff');
  // Im Stechen gibt es kein Großmaul, auch wenn Rot seins noch hat.
  s=await next(m,'reveal');assert.equal(s.playoff,true);assert.equal(s.joker.left[0].double,true);assert.equal(s.joker.mayDouble,false);assert.equal((await joker(m,0,'double'))[0],409);
  s=await win(m,0);assert.deepEqual(s.players.map(p=>p.score),[3,2]);
  // Verbrauchter Joker: Bei 2:0 ist wieder Schluss.
  const n=await match({games:['estimate'],total:3,...both});await next(n,'intro');await joker(n,1,'double');s=await game(n,0);assert.deepEqual(s.players.map(p=>p.score),[2,0]);assert.equal(s.result.set.next,'game');
  s=await game(n,0);assert.equal(s.result.set.next,'end');
  // Revanche: Beide bekommen ihre Joker zurück.
  await next(n,'reveal');await post('rematch',n.a);await post('rematch',n.b);s=await state(n.b);assert.deepEqual(s.joker.left,[{double:true,paper:true,ice:false},{double:true,paper:true,ice:false}]);
}

async function paper(){
  const m=await match({games:['estimate'],...both});await next(m,'intro');assert.equal((await joker(m,0,'paper'))[0],409);
  let s=await toGuess(m);assert.equal(s.joker.mayPaper,true);s=(await joker(m,0,'paper'))[1];assert.equal(s.joker.paper[0],false);assert.equal(s.joker.paper[1],true);
  assert.equal((await joker(m,0,'paper'))[0],409);
  // Wischen darf nur, wer eingewickelt ist.
  s=(await joker(m,0,'wipe'))[1];assert.ok(s.joker.paper[1]);
  // Von allein fällt es nie ab. Freiwischen geht auch, wenn gerade ein Einspruch läuft.
  forward(30_000);assert.equal((await state(m.b)).joker.paper[1],true);
  await post('veto',{...m.a,move:'ask',round:1});assert.equal((await state(m.b)).joker.paper[1],true);assert.equal((await joker(m,0,'paper'))[0],409);s=(await joker(m,1,'wipe'))[1];assert.equal(s.joker.paper[1],false);await post('veto',{...m.a,move:'withdraw',round:1});
  // Wer schon eingeloggt hat, ist sicher.
  const n=await match({games:['estimate'],...both});await toGuess(n);await post('guess',{...n.b,round:1,guess:5});assert.equal((await state(n.a)).joker.mayPaper,false);assert.equal((await joker(n,0,'paper'))[0],409);assert.equal((await joker(n,1,'paper'))[0],200);
  // Die nächste Frage beginnt immer ohne Papier.
  s=(await post('guess',{...n.a,round:1,guess:6}))[1];assert.equal(s.phase,'reveal');assert.deepEqual(s.joker.paper,[false,false]);s=await toGuess(n);assert.deepEqual(s.joker.paper,[false,false]);
  // Annullierte Frage: Papier ab, und die Rolle kommt zurück.
  const v=await match({games:['estimate'],...both});await toGuess(v);await joker(v,0,'paper');await post('veto',{...v.b,move:'ask',round:1});await post('veto',{...v.a,move:'yes',round:1});s=await state(v.a);assert.deepEqual(s.joker.paper,[false,false]);assert.equal(s.joker.left[0].paper,true);
  // Beim Einprägen bleibt die Rolle zu.
  for(const type of ['color','props']){const p=await match({games:[type],...both});s=await toGuess(p);assert.ok(s.joker.from>s.now,type);assert.equal((await joker(p,0,'paper'))[0],409);forward(s.joker.from-s.now+10);assert.equal((await joker(p,0,'paper'))[0],200,type);}
}

async function cones(){
  const m=await match({games:['estimate'],...ice});let s=await toGuess(m);assert.equal(s.joker.mayIce,true);assert.deepEqual(s.joker.ice,[0,0]);
  s=(await joker(m,0,'ice'))[1];assert.equal(s.joker.ice[0],0);assert.ok(s.joker.ice[1]-s.now>11_000);assert.deepEqual(s.joker.cones,[0,1]);assert.equal(s.joker.left[0].ice,false);
  // Nie doppelt stören: kein Papier auf das Eis, und das eigene Eis ist alle.
  assert.equal((await joker(m,0,'paper'))[0],409);assert.equal((await joker(m,0,'ice'))[0],409);
  // Zugreifen darf nur, wer das Eis vor der Nase hat.
  s=(await joker(m,0,'grab'))[1];assert.ok(s.joker.ice[1]);
  // Steht die Uhr, schmilzt nichts. Danach läuft die restliche Zeit weiter.
  forward(5000);await post('pause',{...m.a,move:'ask'});forward(60_000);assert.ok((await state(m.b)).joker.ice[1]);s=(await joker(m,1,'grab'))[1];assert.equal(s.joker.ice[1],0);
  // Ohne Zugreifen ist es nach zwölf Sekunden weg, und dann geht auch wieder Papier.
  const n=await match({games:['estimate'],...ice});await toGuess(n);await joker(n,1,'ice');assert.ok((await state(n.a)).joker.ice[0]);forward(12_100);s=await state(n.b);assert.equal(s.joker.ice[0],0);assert.equal((await joker(n,1,'paper'))[0],200);assert.equal((await joker(n,0,'paper'))[0],200);
  // Annullierte Frage: Das Eis kommt zurück in die Truhe.
  const v=await match({games:['estimate'],...ice});await toGuess(v);await joker(v,0,'ice');await post('veto',{...v.b,move:'ask',round:1});await post('veto',{...v.a,move:'yes',round:1});s=await state(v.a);assert.deepEqual(s.joker.ice,[0,0]);assert.deepEqual(s.joker.cones,[1,1]);
  for(const type of ['color','props']){const p=await match({games:[type],...ice});s=await toGuess(p);assert.equal((await joker(p,0,'ice'))[0],409);forward(s.joker.from-s.now+10);assert.equal((await joker(p,0,'ice'))[0],200,type);}
}

async function wheel(){
  const joker2=(m,i)=>joker(m,i,'paper');let hits=0,spins=0;
  // Nach jedem gewonnenen Spiel dreht, wer es gewonnen hat. Eine Rolle kommt dazu, und erst nach dem Rad geht es weiter.
  for(let i=0;i<12;i++){
    const m=await match({games:['estimate'],total:9,...both});const s=await game(m,1),w=s.result.set.wheel;spins++;hits+=w.hit;
    assert.equal(w.by,1);assert.equal(w.prize,w.fields[w.slot]);assert.equal(w.fields.length,8);assert.equal(w.fields.filter(f=>f==='paper').length,4);assert.ok(!w.fields.includes('ice'));assert.equal(w.hit,w.prize==='paper');assert.deepEqual(s.joker.rolls,[1,w.hit?2:1]);assert.equal(w.stock,w.hit?2:0);
    if(i)continue;
    const round=m.room.roundIndex+1;for(const p of [m.a,m.b])await post('next',{...p,phase:'reveal',round});assert.equal((await state(m.a)).phase,'reveal');forward(m.room.hold-Date.now()+50);assert.equal((await state(m.a)).phase,'announce');
  }
  // Mit allen Jokern: zweimal Klopapier, zweimal Eis, vier verschiedene Nieten. Der Gewinn landet im richtigen Vorrat.
  for(let i=0;i<8;i++){const m=await match({games:['estimate'],total:9,...ice}),s=await game(m,0),w=s.result.set.wheel;assert.deepEqual([...w.fields].sort(),['fisch','furz','haufen','ice','ice','kaktus','paper','paper']);assert.deepEqual([s.joker.rolls[0],s.joker.cones[0]],[w.prize==='paper'?2:1,w.prize==='ice'?2:1]);}
  // Zwei Rollen heißt zweimal wickeln, aber nie zwei zugleich.
  const m=await match({games:['estimate'],...both});await toGuess(m);m.room.rolls=[2,1];await joker2(m,0);assert.equal((await joker2(m,0))[0],409);await joker(m,1,'wipe');let s=(await joker2(m,0))[1];assert.deepEqual(s.joker.rolls,[0,1]);assert.equal(s.joker.left[0].paper,false);
  // Einspruch gegen das entscheidende Spiel: Die gewonnene Rolle ist wieder weg.
  let v,r;
  do {
    // Wiederholte Probepartien sollen das Raumlimit pro Minute nicht ausreizen.
    forward(60_000);
    v=await match({games:['estimate'],...both});
    r=await game(v,0);
  } while(!r.result.set.wheel.hit);
  const round=v.room.roundIndex+1;await post('veto',{...v.b,move:'ask',round});await post('veto',{...v.a,move:'yes',round});assert.deepEqual((await state(v.a)).joker.rolls,[1,1]);
  // Ohne Klopapier-Joker, mitten im Spiel und nach dem letzten Spiel dreht sich nichts.
  const n=await match({games:['estimate'],total:3,jokers:['double']});assert.equal((await game(n,0)).result.set.wheel,null);
  const e=await match({games:['estimate'],total:3,jokers:['paper']});assert.equal((await win(e,0)).result.set.wheel,null);await game(e,0);s=await game(e,0);assert.equal(s.result.set.next,'end');assert.equal(s.result.set.wheel,null);
  return hits+' von '+spins+' Drehs mit Gewinn';
}

run('Joker',async()=>{await lobby();await double();await reach();await paper();await cones();return wheel();});
