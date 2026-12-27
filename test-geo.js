'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
process.env.PMD_IMAGES='off';
const {server,rooms}=require('./server');
const {questions,distance,bounds,validGuess}=require('./geo-questions');
const ctx=vm.createContext({});
vm.runInContext(fs.readFileSync(__dirname+'/public/geo-map.js','utf8'),ctx);
const decode=vm.runInContext('GeoMap.decode',ctx);
const topology=JSON.parse(fs.readFileSync(__dirname+'/public/media/world-110m.json','utf8'));
assert.equal(topology.objects.countries.geometries.length,177);
const polygons=decode(topology);assert.ok(polygons.length>=250);
assert.ok(polygons.every(p=>p.every(r=>r.length>=3&&r.every(x=>Number.isFinite(x[0])&&Number.isFinite(x[1])))));
const detail=decode(JSON.parse(fs.readFileSync(__dirname+'/public/media/countries-50m.json','utf8')));
assert.ok(detail.length>polygons.length);
assert.ok(detail.some(p=>p.country==='Germany'&&p[0].length>100));
const rivers=JSON.parse(fs.readFileSync(__dirname+'/public/media/rivers-50m.json','utf8'));
assert.ok(rivers.length>200&&rivers.every(line=>line.length>=2));
assert.ok(questions.length>=200);assert.equal(new Set(questions.map(q=>q.id)).size,questions.length);
for(const q of questions)assert.ok(validGuess(q.answer,q.region),q.place+' outside map region');
assert.equal(distance({lat:0,lon:0},{lat:0,lon:0}),0);
assert.ok(Math.abs(distance({lat:0,lon:0},{lat:0,lon:1})-111.195)<.01);
assert.ok(distance({lat:0,lon:179},{lat:0,lon:-179})<223);
let base;
async function post(action,data){const res=await fetch(base+'/api/'+action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});return [res.status,await res.json()];}
async function match(mode){
  const [,c]=await post('create',{name:'Silas',total:5,mode});
  const a={code:c.state.code,token:c.token};const [,j]=await post('join',{code:a.code,name:'Test'});const b={code:a.code,token:j.token};
  await post('settings',{...a,mode});const [,s]=await post('start',a);return {a,b,s,r:rooms.get(a.code)};
}
async function run(){
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));base='http://127.0.0.1:'+server.address().port;
  for(const p of ['/geo-map.js','/arena.css','/media/world-110m.json','/media/arena.png','/media/crowd.png']){const res=await fetch(base+p);assert.equal(res.status,200);assert.ok((await res.arrayBuffer()).byteLength>1000);}
  assert.equal((await fetch(base+'/geo-questions.js')).status,404);
  const {a,b,s,r}=await match('map');assert.equal(s.mode,'map');assert.equal(s.total,5);assert.equal(s.question.type,'map');assert.ok(!('answer'in s.question));assert.ok(!('place'in s.question));assert.equal(s.myGuess,null);
  assert.equal(r.questions.filter(q=>q.type==='map').length,5);assert.equal(new Set(r.questions.map(q=>q.region)).size,3);
  const q=r.questions[0],target=q.answer;const far={lat:bounds[q.region][2],lon:bounds[q.region][0]};
  assert.equal((await post('guess',{...a,round:1,guess:42}))[0],400);
  assert.equal((await post('guess',{...a,round:1,guess:{lat:91,lon:0}}))[0],400);
  const [,locked]=await post('guess',{...a,round:1,guess:target});assert.deepEqual(locked.myGuess,target);assert.equal(locked.phase,'guess');
  const [,hidden]=await post('state',b);assert.equal(hidden.myGuess,null);assert.equal(hidden.players[0].locked,true);
  const [,result]=await post('guess',{...b,round:1,guess:far});assert.equal(result.phase,'reveal');assert.equal(result.result.type,'map');assert.equal(result.result.entries[0].error,0);assert.ok(result.result.entries[1].error>0);assert.equal(result.players[0].score,1);
  const mixed=await match('mix');assert.equal(mixed.r.questions.filter(q=>q.type==='map').length,1);assert.equal(mixed.r.questions.filter(q=>q.type==='sort').length,1);assert.equal(mixed.r.questions.filter(q=>!q.type).length,3);
  console.log('PASS · '+questions.length+' map questions · 177 countries · coordinates and great-circle distances · private pins · scoring · mixed mode · local assets');
}
run().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
