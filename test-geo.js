'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');process.env.PMD_IMAGES='off';
const {post,match,toGuess,run,dealt}=require('./test-helpers'),{questions,distance,bounds,validGuess}=require('./geo-questions');
run('Kartenspiel',async()=>{
  const map=await import('./public/js/map.mjs');let shapes=0;
  for(const name of ['world','europe']){const layers=Object.assign({},...JSON.parse(fs.readFileSync(__dirname+`/public/media/map-${name}.json`,'utf8')).parts.map(map.decode));assert.ok(layers.land.length>40&&layers.rivers.length>50&&layers.lakes.length>20);assert.ok(layers.land.every(f=>f.rings.every(r=>r.every(p=>p.every(Number.isFinite)))));shapes+=layers.land.length;if(name==='europe')assert.ok(layers.states.length>10&&layers.land.some(f=>f.p.i==='DE'));}
  const back=map.unproject(...map.project(13.4,52.5));assert.ok(Math.abs(back.lon-13.4)<1e-9&&Math.abs(back.lat-52.5)<1e-9);
  assert.ok(questions.length>=400);for(const q of questions){assert.ok(validGuess(q.answer,q.region),q.place);assert.ok(q.themes.length);}assert.equal(new Set(questions.map(q=>q.id)).size,questions.length);
  assert.ok(Math.abs(distance({lat:0,lon:0},{lat:0,lon:1})-111.195)<.01);assert.ok(Math.abs(map.distance({lat:52,lon:13},{lat:48,lon:2})-distance({lat:52,lon:13},{lat:48,lon:2}))<.01);
  const m=await match({games:['map']}),s=await toGuess(m);assert.equal(s.question.type,'map');assert.ok(!('answer'in s.question)&&!('place'in s.question));assert.equal(new Set(dealt(m).map(q=>q.region)).size,3);
  const q=dealt(m)[0],far={lat:bounds[q.region][2],lon:bounds[q.region][0]};assert.equal((await post('guess',{...m.a,round:1,guess:42}))[0],400);assert.equal((await post('guess',{...m.a,round:1,guess:{lat:91,lon:0}}))[0],400);
  await post('guess',{...m.a,round:1,guess:q.answer});const [,r]=await post('guess',{...m.b,round:1,guess:far});assert.equal(r.result.place,q.place);assert.deepEqual(r.wins,[1,0]);assert.deepEqual(r.players.map(p=>p.score),[0,0]);
  return `${questions.length} Orte, ${shapes} Länderflächen`;
});
