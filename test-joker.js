'use strict';
const assert=require('node:assert/strict');process.env.PMD_IMAGES='off';
const {post,match,next,toGuess,run,forward,current}=require('./test-helpers');
const state=async p=>(await post('state',p))[1],joker=(m,i,move)=>post('joker',{...(i?m.b:m.a),move,round:m.room.roundIndex+1});
const both={jokers:['double','paper']};
// Eine Schätzfrage, die Pult w gewinnt. Der andere liegt weit daneben.
async function win(m,w){await toGuess(m);const round=m.room.roundIndex+1,{answer}=current(m);await post('guess',{...(w?m.b:m.a),round,guess:answer});return (await post('guess',{...(w?m.a:m.b),round,guess:answer*3}))[1];}
const game=async(m,w)=>{let s;do s=await win(m,w);while(!s.result.set.over);return s;};

async function lobby(){
  const [,c]=await post('create',{name:'Ada'}),a={code:c.state.code,token:c.token},[,j]=await post('join',{code:a.code,name:'Bob'}),b={code:a.code,token:j.token};
  assert.deepEqual(c.state.jokers,['double','paper']);
  assert.deepEqual((await post('settings',{...a,jokers:['paper','quatsch']}))[1].jokers,['paper']);
  assert.notEqual((await post('settings',{...b,jokers:['double']}))[0],200);
  // Andere Einstellungen lassen die Joker in Ruhe.
  assert.deepEqual((await post('settings',{...a,total:3}))[1].jokers,['paper']);assert.deepEqual((await post('settings',{...a,jokers:[]}))[1].jokers,[]);
  const m=await match({games:['estimate']});await next(m,'intro');const s=await state(m.a);assert.equal(s.joker.mayDouble,false);assert.deepEqual(s.joker.left[0],{double:false,paper:false});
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
  await next(n,'reveal');await post('rematch',n.a);await post('rematch',n.b);s=await state(n.b);assert.deepEqual(s.joker.left,[{double:true,paper:true},{double:true,paper:true}]);
}

async function paper(){
  const m=await match({games:['estimate'],...both});await next(m,'intro');assert.equal((await joker(m,0,'paper'))[0],409);
  let s=await toGuess(m);assert.equal(s.joker.mayPaper,true);s=(await joker(m,0,'paper'))[1];assert.equal(s.joker.paper[0],null);assert.equal(s.joker.paper[1].until-s.joker.paper[1].since,9000);
  assert.equal((await joker(m,0,'paper'))[0],409);
  // Wischen darf nur, wer eingewickelt ist.
  s=(await joker(m,0,'wipe'))[1];assert.ok(s.joker.paper[1]);
  // Beim Einspruch steht auch das Klopapier still.
  await post('veto',{...m.a,move:'ask',round:1});forward(15_000);assert.equal((await joker(m,1,'wipe'))[0],409);await post('veto',{...m.a,move:'withdraw',round:1});s=await state(m.b);assert.ok(s.joker.paper[1]&&s.joker.paper[1].until>s.now);
  s=(await joker(m,1,'wipe'))[1];assert.equal(s.joker.paper[1],null);
  // Von allein fällt es nach neun Sekunden, und wer schon eingeloggt hat, ist sicher.
  s=(await joker(m,1,'paper'))[1];assert.ok(s.joker.paper[0]);forward(9100);assert.equal((await state(m.a)).joker.paper[0],null);
  const n=await match({games:['estimate'],...both});await toGuess(n);await post('guess',{...n.b,round:1,guess:5});assert.equal((await state(n.a)).joker.mayPaper,false);assert.equal((await joker(n,0,'paper'))[0],409);assert.equal((await joker(n,1,'paper'))[0],200);
  // Die nächste Frage beginnt immer ohne Papier.
  s=(await post('guess',{...n.a,round:1,guess:6}))[1];assert.equal(s.phase,'reveal');assert.deepEqual(s.joker.paper,[null,null]);s=await toGuess(n);assert.deepEqual(s.joker.paper,[null,null]);
  // Annullierte Frage: Papier ab, und die Rolle kommt zurück.
  const v=await match({games:['estimate'],...both});await toGuess(v);await joker(v,0,'paper');await post('veto',{...v.b,move:'ask',round:1});await post('veto',{...v.a,move:'yes',round:1});s=await state(v.a);assert.deepEqual(s.joker.paper,[null,null]);assert.equal(s.joker.left[0].paper,true);
  // Beim Einprägen bleibt die Rolle zu.
  for(const type of ['color','props']){const p=await match({games:[type],...both});s=await toGuess(p);assert.ok(s.joker.from>s.now,type);assert.equal((await joker(p,0,'paper'))[0],409);forward(s.joker.from-s.now+10);assert.equal((await joker(p,0,'paper'))[0],200,type);}
}

run('Joker',async()=>{await lobby();await double();await reach();await paper();});
