'use strict';
const assert=require('node:assert/strict');
const {post,match,next,toGuess,run,forward,current}=require('./test-helpers');
const state=async p=>(await post('state',p))[1],pause=(p,move)=>post('pause',{...p,move}),left=s=>s.deadline-s.now,near=(a,b,ms=400)=>assert.ok(Math.abs(a-b)<ms,`${a} statt ${b}`);
const resume=async m=>{await pause(m.a,'back');await pause(m.b,'back');forward(4100);return state(m.a);};
run('Pause',async()=>{
  // In Lobby und Intro gibt es nichts anzuhalten.
  const [,c]=await post('create',{name:'Ada'});assert.equal(c.state.mayPause,false);assert.equal((await pause({code:c.state.code,token:c.token},'ask'))[0],409);
  let m=await match({games:['estimate']}),s=await state(m.a);assert.equal(s.phase,'intro');assert.equal(s.mayPause,false);assert.equal((await pause(m.a,'ask'))[0],409);
  // Mitten in der Frage: Die Uhr steht, egal wie lange es dauert, und niemand kann etwas tun.
  s=await toGuess(m);assert.equal(s.mayPause,true);forward(20000);const before=left(await state(m.a));
  s=(await pause(m.b,'ask'))[1];assert.equal(s.pause.by,1);assert.equal(s.pause.count,1);assert.equal(s.frozen.since,s.pause.since);assert.equal(s.mayPause,false);assert.equal(s.mayVeto,false);
  assert.equal((await pause(m.a,'ask'))[0],409);assert.equal((await post('guess',{...m.a,round:1,guess:5}))[0],409);assert.equal((await post('draft',{...m.a,round:1,revision:1,guess:5}))[0],409);assert.notEqual((await post('veto',{...m.a,round:1,move:'ask'}))[0],200);
  assert.equal((await post('emote',{...m.a,id:'sleep'}))[0],200);
  forward(3600_000);s=await state(m.a);assert.equal(s.phase,'guess');assert.ok(s.pause);
  // Einer allein kann nicht weitermachen, und wer doch noch mal muss, stoppt den Countdown.
  s=(await pause(m.a,'back'))[1];assert.deepEqual(s.pause.back,[true,false]);assert.equal(s.pause.until,0);forward(60000);assert.ok((await state(m.a)).pause);
  s=(await pause(m.b,'back'))[1];assert.ok(s.pause.until>s.now);s=(await pause(m.b,'wait'))[1];assert.equal(s.pause.until,0);forward(9000);assert.ok((await state(m.a)).pause);
  await pause(m.b,'back');forward(3000);assert.ok((await state(m.a)).pause);forward(1100);s=await state(m.a);assert.equal(s.pause,null);assert.equal(s.frozen,null);near(left(s),before);assert.equal((await pause(m.a,'back'))[0],409);
  await post('guess',{...m.a,round:1,guess:5});s=(await post('guess',{...m.b,round:1,guess:current(m).answer}))[1];
  // In der Auflösung wird vorgemerkt. Will das andere Pult weiter, beginnt die Pause, danach kommt direkt die nächste Frage.
  assert.equal(s.phase,'reveal');s=(await pause(m.b,'ask'))[1];assert.equal(s.pause,null);assert.equal(s.wish,1);assert.equal((await pause(m.a,'ask'))[0],409);assert.equal((await pause(m.a,'cancel'))[0],409);
  s=(await pause(m.b,'cancel'))[1];assert.equal(s.wish,null);await pause(m.b,'ask');s=(await post('next',{...m.a,phase:'reveal',round:1}))[1];assert.equal(s.phase,'reveal');assert.equal(s.pause.by,1);assert.equal(s.pause.count,2);assert.equal(s.wish,null);
  s=await resume(m);assert.equal(s.phase,'guess');assert.equal(s.round,2);assert.equal(s.pause,null);near(left(s),60000);
  // Drückt niemand, beginnt sie, wenn die Auflösung vorbei ist.
  await post('guess',{...m.a,round:2,guess:5});await post('guess',{...m.b,round:2,guess:5});await pause(m.a,'ask');forward(40000);s=await state(m.b);assert.equal(s.pause.by,0);assert.equal(s.pause.count,1);s=await resume(m);assert.equal(s.round,3);
  // Einspruch und Pause vertragen sich: erst das eine, dann das andere.
  await post('veto',{...m.a,round:3,move:'ask'});assert.equal((await pause(m.b,'ask'))[0],409);await post('veto',{...m.b,round:3,move:'no'});
  await post('guess',{...m.a,round:3,guess:5});await post('guess',{...m.b,round:3,guess:7});await pause(m.a,'ask');await post('veto',{...m.b,round:3,move:'ask'});await post('veto',{...m.a,round:3,move:'yes'});s=await state(m.a);assert.equal(s.phase,'guess');assert.equal(s.pause.by,0);assert.equal(s.wish,null);
  // Nach der letzten Auflösung kommt nur noch der Pokal.
  s=await resume(m);await post('guess',{...m.a,round:s.round,guess:5});await post('guess',{...m.b,round:s.round,guess:5});m.room.over=true;m.room.after='end';assert.equal((await pause(m.a,'ask'))[0],409);
  // Ansage und Spielauswahl.
  m=await match({games:['map','time','eye'],pick:true});s=await next(m,'intro');assert.equal(s.phase,'pick');const who=s.offer.by?m.b:m.a;forward(6000);s=(await pause(m.a,'ask'))[1];assert.equal((await post('pick',{...who,round:s.round,type:s.offer.games[0]}))[0],409);
  forward(300000);s=await resume(m);assert.equal(s.phase,'pick');assert.equal(s.offer.chosen,null);near(left(s),10000);await post('pick',{...who,round:s.round,type:s.offer.games[0]});forward(1400);
  s=await state(m.a);assert.equal(s.phase,'announce');const rest=left(s);await pause(m.b,'ask');assert.equal((await post('next',{...m.a,phase:'announce',round:s.round}))[0],409);forward(99000);s=await resume(m);assert.equal(s.phase,'announce');near(left(s),rest);
  // Was man sich einprägen soll, bleibt danach genauso lange stehen.
  m=await match({games:['color']});s=await toGuess(m);const show=s.question.until-s.now;await pause(m.a,'ask');forward(50000);s=await resume(m);near(s.question.until-s.now,show);assert.ok(s.question.sample);
  // Spiele mit eigener Uhr: Buzzer, Tauziehen, Zoll, Lexikon.
  for(const type of ['buzzer','tug','customs','lexikon','bid','liar','curling','ears','allin','rhyme','iq']){m=await match({games:[type]});s=await toGuess(m);const {stage}=s.desk,was=left(s),old=s.now-s.desk.since;await pause(m.a,'ask');
    assert.equal((await post('play',{...m.b,round:1,step:s.desk.step,move:'buzz'}))[0],409,type);forward(120000);s=await resume(m);assert.equal(s.desk.stage,stage,type);near(left(s),was);near(s.now-s.desk.since,old);}
  return 'mit Countdown, Vormerken und neun Spieluhren';
});
