'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),os=require('node:os'),path=require('node:path'),zlib=require('node:zlib');process.env.PMD_IMAGES='off';
// Nachgestellte Kartenquelle auf diesem Rechner
const source={port:18000+process.pid%20000,asked:[],tile:null,down:false};process.env.PMD_PHOTO_CACHE_DIR=fs.mkdtempSync(path.join(os.tmpdir(),'pmd-karten-'));process.env.PMD_TILE_INDEX=`http://127.0.0.1:${source.port}/map/{z}/{x}/{y}.pbf`;process.env.PMD_RELIEF_SOURCE=`http://127.0.0.1:${source.port}/relief/{z}/{x}/{y}.png`;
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
  // Kartenkacheln: Umrisse kommen durch, Namen nie, weder als Ebene noch als Feld
  {
    const v=n=>{const o=[];while(n>127){o.push(n%128|128);n=Math.floor(n/128);}o.push(n);return o;},b=(no,x)=>{const d=Buffer.from(x);return Buffer.concat([Buffer.from([...v(no<<3|2),...v(d.length)]),d]);},geom=[9,2,2,18,10,0,0,10,15];
    const layer=(name,keys,values,tags)=>b(3,Buffer.concat([b(1,name),b(2,Buffer.concat([Buffer.from([8,7]),b(2,tags),Buffer.from([24,3]),b(4,geom)])),...keys.map(k=>b(3,k)),...values.map(x=>b(4,b(1,x))),Buffer.from([40,...v(4096)])]));
    source.tile=zlib.gzipSync(Buffer.concat([layer('water',['class','name'],['lake','Geheimsee'],[1,1,0,0]),layer('place',['name'],['Geheimstadt'],[0,0]),layer('building',['name'],['Geheimhaus'],[0,0])]));
    const web=http.createServer((q,r)=>{source.asked.push(q.url);if(source.down){r.writeHead(500);return r.end();}if(q.url.startsWith('/map/9/')){r.writeHead(404);return r.end();}r.end(source.tile);});await new Promise(r=>web.listen(source.port,'127.0.0.1',r));
    try{
      const raw=await (await get('/tiles/map/3/4/2')).arrayBuffer();assert.ok(!/Geheim|name|place/.test(Buffer.from(raw).toString('latin1')));const {decodeTile,shade}=await import('./public/js/tile-paint.mjs'),l=decodeTile(raw);assert.deepEqual(Object.keys(l),['water','building']);assert.deepEqual(l.water.features[0].p,{class:'lake'});assert.deepEqual([...l.water.features[0].geom],geom);assert.equal(l.water.extent,4096);assert.deepEqual(l.building.features[0].p,{});
      const n=source.asked.length;await (await get('/tiles/map/3/4/2')).arrayBuffer();assert.equal(source.asked.length,n,'kommt beim zweiten Mal aus dem Speicher');assert.equal((await get('/tiles/map/9/1/1')).status,204);
      for(const bad of ['map/15/0/0','map/2/4/0','relief/13/0/0','quatsch/1/0/0'])assert.equal((await get('/tiles/'+bad)).status,404,bad);
      assert.equal((await get('/tiles/relief/3/4/2')).status,503,'nur echte PNGs');source.down=true;assert.equal((await get('/tiles/map/4/1/1')).status,503);assert.equal((await get('/tiles/map/3/4/2')).status,200);
      const flat=new Uint8ClampedArray(64);for(let i=0;i<16;i++){flat[i*4]=128;flat[i*4+1]=100;}assert.ok(shade(flat,4,8,89).every((x,i)=>i%4!==3||x===0),'Ebenen werfen keine Schatten');
    }finally{web.close();web.closeAllConnections?.();}
  }
  // Kennzeichen und Flaggen: Das Bild ist die Frage, der Ländername bleibt geheim. Zwei Treffer entscheidet das Tempo.
  for(const type of ['plate','flag']){const k=await match({games:[type]}),s=await toGuess(k),q=dealt(k)[0];assert.ok(!JSON.stringify(s.question).includes(q.place));const {photo}=await (await get('/api/photo/'+s.question.photoId)).json();assert.ok(photo.src.startsWith('data:image/svg+xml;base64,'));}
  const f=await match({games:['flag']});await toGuess(f);const land=dealt(f)[0];await post('guess',{...f.b,round:1,guess:land.answer});forward(900);const [,w]=await post('guess',{...f.a,round:1,guess:land.answer});assert.deepEqual(w.wins,[0,1]);assert.equal(w.result.entries[1].quick,true);assert.ok(!w.result.entries.some(e=>e.tie));assert.ok(w.result.shape.parts.length);assert.deepEqual(Object.keys(deck.available(['de'])).filter(x=>deck.available(['de'])[x]).includes('plate'),true);
  return `${questions.length} Orte, ${plates.length} Kennzeichen, ${flags.length} Flaggen, ${shapes} Länderflächen`;
});
