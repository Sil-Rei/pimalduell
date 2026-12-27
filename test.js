'use strict';
const assert = require('node:assert/strict');
const {server,rooms,bank,eligible,kind} = require('./server');
// Test the whole photo proxy with deterministic Wikimedia responses, without
// requiring outside-network access or hitting Wikimedia from the test suite.
const realFetch=global.fetch;
const externalRequests=[];
global.fetch=async (input,opts)=>{
  const u=new URL(String(input));
  if(u.hostname==='en.wikipedia.org'||u.hostname==='commons.wikimedia.org'){
    externalRequests.push(u.href);
    if(u.searchParams.get('prop')==='pageimages')return Response.json({query:{pages:[{pageimage:'Example.jpg',thumbnail:{source:'https://upload.wikimedia.org/example.jpg'}}]}});
    return Response.json({query:{pages:[{imageinfo:[{descriptionurl:'https://commons.wikimedia.org/wiki/File:Example.jpg',extmetadata:{LicenseShortName:{value:'CC BY-SA 4.0'},Artist:{value:'Test <a>Author</a>'}}}]}]}});
  }
  if(u.hostname==='upload.wikimedia.org'){externalRequests.push(u.href);return new Response(Buffer.from('test-image'),{headers:{'content-type':'image/jpeg'}});}
  return realFetch(input,opts);
};
let base, clock=0;
const realNow=Date.now;
Date.now=()=>realNow()+clock;
async function post(action,data){const res=await fetch(`${base}/api/${action}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});return [res.status,await res.json()];}
async function run(){
  assert.equal(bank.length,new Set(bank.map(q=>q.id)).size);assert.ok(bank.length>=200);
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));base=`http://127.0.0.1:${server.address().port}`;
  const health=await (await fetch(base+'/health')).json();assert.equal(health.questions,bank.length);
  for(const file of [...['theme','pulse','fly','crash','chute','lock','splat','sweep','point','victory'].map(n=>'/media/'+n+'.mp3'),'/','/app.js','/cast.js','/stage.js','/three.js','/controls.js','/tv.css','/broadcast.css','/media/countries-50m.json','/media/rivers-50m.json','/media/relief-50m.webp','/media/anton.woff2','/media/montserrat.woff2','/media/stimmen/take-0.mp3','/media/stimmen/take-8.mp3','/media/applause.wav','/media/boo.wav','/media/gasp.wav','/media/drumroll.wav','/show.js','/stage-audio.js','/crowd.js','/style.css','/studio.css','/icon.svg','/media/studio.png','/media/atlas-a.png','/media/atlas-b.png','/media/atlas-c.png','/media/atlas-d.png']){const res=await fetch(base+file);assert.equal(res.status,200);await res.arrayBuffer();}
  assert.ok(bank.length>450);assert.ok(bank.every(eligible));assert.ok(!bank.some(q=>q.category==='Kuriose Weltrekorde'));assert.ok(bank.filter(q=>kind(q)==='speed').length>=30);
  assert.equal((await fetch(base+'/questions.js')).status,404);
  const [cs,c]=await post('create',{name:'Silas',total:5,mode:'estimate'});assert.equal(cs,200);assert.equal(c.state.players.length,1);
  const a={code:c.state.code,token:c.token};const [js,j]=await post('join',{code:a.code,name:'Gegner'});assert.equal(js,200);const b={code:a.code,token:j.token};
  assert.equal((await post('join',{code:a.code,name:'Dritter'}))[0],409);
  assert.equal((await post('state',{code:a.code,token:'invalid'}))[0],403);
  const [ss,s]=await post('start',a);assert.equal(ss,200);assert.equal(s.round,1);assert.equal(s.phase,'guess');assert.ok(s.deadline-s.now<=60000&&s.deadline-s.now>59000);assert.ok(!('answer'in s.question));
  assert.ok(Number.isInteger(s.question.photoId));
  assert.equal(typeof s.question.imageTitle,'string');
  const image=await (await fetch(`${base}/api/photo/${s.question.photoId}`)).json();assert.ok(image.photo.src.startsWith('data:image/jpeg;base64,'));assert.equal(image.photo.author,'Test Author');assert.equal(image.photo.license,'CC BY-SA 4.0');
  const fetchCount=externalRequests.length;const secondImage=await (await fetch(`${base}/api/photo/${s.question.photoId}`)).json();assert.deepEqual(secondImage,image);assert.equal(externalRequests.length,fetchCount);
  const r=rooms.get(a.code);const used=r.questions.map(q=>q.id);const target=r.questions[0].answer;
  assert.ok(r.questions.every(q=>q.imageTitle));
  assert.equal(r.questions.filter(q=>kind(q)==='speed').length,1);
  assert.ok(r.questions.filter(q=>/^(?:Tonnen|kg|Gramm|Meter|cm|mm|km|km²|m²|m³|Liter|ml|Zoll|Yards|Millionen km|Erdmassen)$/i.test(q.unit)).length>=4);
  assert.equal((await post('guess',{...a,round:0,guess:target}))[0],409);
  const [,locked]=await post('guess',{...a,round:1,guess:target});assert.equal(locked.myGuess,target);assert.equal(locked.phase,'guess');
  const [,hidden]=await post('state',b);assert.equal(hidden.myGuess,null);assert.equal(hidden.players[0].locked,true);assert.ok(!('answer'in hidden.question));
  assert.equal((await post('guess',{...a,round:1,guess:target*2}))[0],409);
  const [,reveal]=await post('guess',{...b,round:1,guess:target*2});assert.equal(reveal.phase,'reveal');assert.equal(reveal.result.answer,target);assert.equal(reveal.players[0].score,1);assert.equal(reveal.players[1].score,0);
  await post('next',{...a,round:1});const [,round2]=await post('next',{...b,round:1});assert.equal(round2.round,2);assert.equal(round2.phase,'guess');
  const answer2=r.questions[1].answer;await post('guess',{...a,round:2,guess:answer2});await post('guess',{...b,round:2,guess:answer2});assert.equal(r.players[0].score,2);assert.equal(r.players[1].score,1);
  clock+=19000;const [,round3]=await post('state',a);assert.equal(round3.round,3);
  await post('guess',{...b,round:3,guess:0});clock+=61000;const [,timed]=await post('state',a);assert.equal(timed.phase,'reveal');assert.equal(timed.result.entries[0].guess,null);assert.equal(timed.result.entries[1].won,true);assert.equal((await post('guess',{...a,round:3,guess:1}))[0],409);
  for(let i=4;i<=5;i++){clock+=19000;const [,x]=await post('state',a);assert.equal(x.round,i);clock+=61000;const [,y]=await post('state',a);assert.equal(y.phase,'reveal');assert.equal(y.result.entries.every(e=>!e.won),true);}
  clock+=19000;const [,end]=await post('state',a);assert.equal(end.phase,'finished');assert.equal(end.history.length,5);
  const [,wait]=await post('rematch',a);assert.equal(wait.phase,'finished');const [,rematch]=await post('rematch',b);assert.equal(rematch.phase,'guess');assert.equal(rematch.players[0].score,0);assert.ok(r.questions.every(q=>!used.includes(q.id)));
  await post('leave',a);assert.equal((await post('state',b))[0],404);
  console.log(`PASS · ${bank.length} unique visual questions · HTTP/assets/auth · photo proxy/credit/cache · round timer · measurement mix · guesses private · score/ties/timeouts · rematch/no repeats · leave`);
}
run().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>{Date.now=realNow;global.fetch=realFetch;server.close();});
