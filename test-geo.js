'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');process.env.PMD_IMAGES='off';
const {post,get,match,toGuess,run,forward,dealt}=require('./test-helpers'),{questions,distance,measure,bounds,validGuess}=require('./geo-questions'),{plates,flags}=require('./sign-questions'),deck=require('./deck');
run('Kartenspiel',async()=>{
  const map=await import('./public/js/map.mjs');let shapes=0;
  for(const name of ['world','europe']){const layers=Object.assign({},...JSON.parse(fs.readFileSync(__dirname+`/public/media/map-${name}.json`,'utf8')).parts.map(map.decode));assert.ok(layers.land.length>40&&layers.rivers.length>50&&layers.lakes.length>20);assert.ok(layers.land.every(f=>f.rings.every(r=>r.every(p=>p.every(Number.isFinite)))));shapes+=layers.land.length;if(name==='europe')assert.ok(layers.states.length>10&&layers.land.some(f=>f.p.i==='DE'));}
  const back=map.unproject(...map.project(13.4,52.5));assert.ok(Math.abs(back.lon-13.4)<1e-9&&Math.abs(back.lat-52.5)<1e-9);
  const all=[...questions,...plates,...flags];assert.ok(questions.length>=690);assert.ok(plates.length>=250&&flags.length>=190);
  for(const q of all){assert.ok(validGuess(q.answer,q.region),q.place);assert.ok(q.themes.length&&q.topic,q.id);if(q.shape){assert.ok(q.shape.parts?.length,q.id);assert.equal(measure(q.answer,q).km,0,q.id);}assert.match(q.id,/^[\w-]+$/);}assert.equal(new Set(all.map(q=>q.id)).size,all.length);
  for(const q of [...plates,...flags]){const v=q.svg();assert.ok(v.startsWith('<svg')&&!/undefined|NaN|<script|\son\w+=/.test(v),q.place);}
  // Flüsse und Flächen: Irgendwo treffen reicht, sonst zählt die nächste Stelle
  const by=id=>questions.find(q=>q.id==='atlas-'+id),rhine=by('germany-fluss-de-rhein');assert.equal(measure({lat:50.94,lon:6.96},rhine).km,0);const far0=measure({lat:52.52,lon:13.4},rhine);assert.ok(far0.km>400&&far0.km<470);assert.ok(Math.abs(distance({lat:52.52,lon:13.4},far0.at)-far0.km)<1);assert.equal(measure({lat:23,lon:5},by('world-land-sahara')).km,0);assert.ok(measure({lat:52.37,lon:9.73},by('germany-kamm-harz')).km>30);
  assert.ok(Math.abs(distance({lat:0,lon:0},{lat:0,lon:1})-111.195)<.01);assert.ok(Math.abs(map.distance({lat:52,lon:13},{lat:48,lon:2})-distance({lat:52,lon:13},{lat:48,lon:2}))<.01);
  const m=await match({games:['map']}),s=await toGuess(m);assert.equal(s.question.type,'map');assert.ok(!('answer'in s.question)&&!('place'in s.question));assert.equal(new Set(dealt(m).map(q=>q.region)).size,3);assert.ok(new Set(dealt(m).map(q=>q.topic)).size>=3);
  const q=dealt(m)[0],far={lat:bounds[q.region][2],lon:bounds[q.region][0]};assert.equal((await post('guess',{...m.a,round:1,guess:42}))[0],400);assert.equal((await post('guess',{...m.a,round:1,guess:{lat:91,lon:0}}))[0],400);
  await post('guess',{...m.a,round:1,guess:q.answer});const [,r]=await post('guess',{...m.b,round:1,guess:far});assert.equal(r.result.place,q.place);assert.deepEqual(r.wins,[1,0]);assert.deepEqual(r.players.map(p=>p.score),[0,0]);
  // Kennzeichen und Flaggen zeigen die Grafik, während der Ländername geheim bleibt.
  for(const type of ['plate','flag']){const k=await match({games:[type]}),s=await toGuess(k),q=dealt(k)[0];assert.ok(!JSON.stringify(s.question).includes(q.place));const {photo}=await (await get('/api/photo/'+s.question.photoId)).json();assert.ok(photo.src.startsWith('data:image/svg+xml;base64,'));}
  // Zwei Treffer bleiben auch bei unterschiedlichen Einloggzeiten punktlos.
  for(const type of ['map','plate','flag']){
    const duel=await match({games:[type]});
    const areaQuestion = type==='map' ? rhine : (type==='plate' ? plates : flags).find(q=>q.shape);
    assert.ok(areaQuestion?.shape);
    dealt(duel)[0]=areaQuestion;
    await toGuess(duel);
    const target=dealt(duel)[0];
    const first=type==='map'?{lat:50.94,lon:6.96}:target.answer;
    await post('guess',{...duel.b,round:1,guess:first});
    forward(900);
    const [status,tied]=await post('guess',{...duel.a,round:1,guess:target.answer});
    assert.equal(status,200);
    assert.deepEqual(tied.wins,[0,0]);
    assert.deepEqual(tied.players.map(p=>p.score),[0,0]);
    assert.ok(tied.result.entries.every(e=>e.error===0&&e.tie&&!e.won),type);
    assert.ok(tied.result.shape.parts.length);
  }
  assert.ok(deck.available(['de']).plate);
  return `${questions.length} Orte, ${plates.length} Kennzeichen, ${flags.length} Flaggen, ${shapes} Länderflächen`;
});
