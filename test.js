'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
process.env.PMD_PHOTO_CACHE_DIR=fs.mkdtempSync(path.join(os.tmpdir(),'pmd-'));
const {post,get,match,next,toGuess,run,rooms,forward,dealt,current}=require('./test-helpers');
const {bank,GAMES}=require('./server'),deck=require('./deck'),{THEMES}=require('./themes'),time=require('./time-questions'),price=require('./price-questions');
const asked=[],jpeg=Buffer.from([0xff,0xd8,0xff,0xd9]);
// Nachgestelltes Wikimedia: Titelbild suchen, Dateiangaben lesen, Vorschaubild laden.
globalThis.fetch=async url=>{
  const u=new URL(url);asked.push(u.href);
  if(u.hostname==='thumb.wikimedia.org')return new Response(jpeg,{headers:{'content-type':'image/jpeg'}});
  if(u.searchParams.get('prop')==='pageimages')return Response.json({query:{pages:[{pageimage:'Test.jpg'}]}});
  return Response.json({query:{pages:[{imageinfo:[{url:'https://upload.wikimedia.org/x/Test.jpg',thumburl:'https://thumb.wikimedia.org/x/960px-Test.jpg',descriptionurl:'https://commons.wikimedia.org/wiki/File:Test_1912.jpg',extmetadata:{LicenseShortName:{value:'CC BY-SA 4.0'},Artist:{value:'<b>Test Author</b>'}}}]}]}});
};
run('Ablauf, Wertung, Fotos, Raumrechte',async()=>{
  assert.ok(bank.length>400);assert.ok(time.questions.length>=70);assert.ok(price.questions.length>=60);
  for(const q of [...time.questions,...price.questions]){assert.ok(q.photo.file||q.photo.title);assert.ok(q.note.length>10);}
  for(const q of time.questions)assert.ok(!q.prompt.includes(String(q.answer)),'Jahr steht in der Frage: '+q.prompt);
  const health=await (await get('/health')).json();assert.equal(health.questions.estimate,bank.length);
  for(const p of ['/','/style.css','/js/main.mjs','/js/studio.mjs','/js/set.mjs','/js/people.mjs','/js/lowpoly.mjs','/js/post.mjs','/js/picture.mjs','/js/logo-shape.mjs','/vendor/three.min.js','/fonts/anybody.woff2','/audio/theme.mp3','/media/map-world.json','/media/atlas-a.png']){const r=await get(p);assert.equal(r.status,200,p);await r.arrayBuffer();}
  for(const p of ['/server.js','/time-questions.js','/../server.js','/%2e%2e/server.js','/js/../../server.js','/voice/index.json'])assert.equal((await get(p)).status,404,p);
  // Raum und Rechte
  const [cs,c]=await post('create',{name:'Ada',total:5,games:['estimate','quatsch'],themes:['wissen']});assert.equal(cs,200);assert.deepEqual(c.state.games,['estimate']);
  const a={code:c.state.code,token:c.token};assert.equal((await post('start',a))[0],400);
  const [,j]=await post('join',{code:a.code,name:'Bob'}),b={code:a.code,token:j.token};
  assert.equal((await post('join',{code:a.code,name:'Cem'}))[0],409);assert.equal((await post('state',{code:a.code,token:'x'}))[0],403);assert.equal((await post('settings',{...b,total:9}))[0],400);
  // wait antwortet sofort bei alter Version und sonst erst bei einer Änderung
  const v=(await post('state',a))[1].v,waiting=post('wait',{...a,v});await new Promise(r=>setTimeout(r,60));await post('settings',{...a,scoring:'rising'});const [,woken]=await waiting;assert.equal(woken.scoring,'rising');assert.ok(woken.v>v);
  const [,s]=await post('start',a),room=rooms.get(a.code),m={a,b,room};assert.equal(s.phase,'intro');assert.ok(!s.question);
  assert.equal((await next(m,'intro')).phase,'announce');assert.equal(room.firstTime,true);
  const g=await toGuess(m);assert.equal(g.phase,'guess');assert.ok(!('answer'in g.question)&&!('note'in g.question));assert.ok(g.deadline-g.now<=60000);
  const photo=await (await get('/api/photo/'+g.question.photoId)).json();assert.ok(photo.photo.src.startsWith('data:image/jpeg'));assert.equal(photo.photo.author,'Test Author');
  assert.equal((await get('/api/photo/time-0')).status,404);
  const q=dealt(m)[0];for(const bad of ['1',null,-1,Infinity])assert.equal((await post('guess',{...a,round:1,guess:bad}))[0],400);
  await post('guess',{...a,round:1,guess:q.answer});assert.equal((await post('guess',{...a,round:1,guess:1}))[0],409);
  const [,hidden]=await post('state',b);assert.equal(hidden.myGuess,null);assert.equal(hidden.players[0].locked,true);assert.equal(hidden.result,null);
  const [,r]=await post('guess',{...b,round:1,guess:q.answer*3});assert.equal(r.phase,'reveal');assert.equal(r.result.answer,q.answer);assert.equal(r.result.entries[0].error,0);assert.deepEqual(r.wins,[1,0]);assert.equal(r.result.set.over,false);assert.deepEqual(r.players.map(p=>p.score),[0,0]);
  // Nach der Auflösung kommt ohne neue Ansage die nächste Frage desselben Spiels. Zeitablauf wertet den einzigen Tipp.
  let x=await next(m,'reveal');assert.equal(x.phase,'guess');assert.deepEqual([x.round,x.game,x.part],[2,1,2]);await post('guess',{...b,round:2,guess:5});forward(61000);x=(await post('state',a))[1];assert.equal(x.phase,'reveal');assert.equal(x.result.entries[0].guess,null);assert.deepEqual(x.wins,[1,1]);
  const win=async(who,other)=>{await toGuess(m);const round=room.roundIndex+1,{answer}=current(m);await post('guess',{...who,round,guess:answer});return (await post('guess',{...other,round,guess:answer*3}))[1];};
  // Wer zuerst drei Fragen hat, gewinnt das Spiel und bekommt genau dafür den Punkt
  await win(a,b);x=await win(a,b);assert.deepEqual(x.wins,[3,1]);assert.equal(x.result.set.over,true);assert.deepEqual(x.result.set.winners,[0]);assert.deepEqual(x.players.map(p=>p.score),[1,0]);
  // Steigende Wertung: Das zweite Spiel zählt zwei Punkte
  x=await next(m,'reveal');assert.equal(x.phase,'announce');assert.deepEqual([x.game,x.points,...x.wins],[2,2,0,0]);for(let i=0;i<3;i++)x=await win(b,a);assert.equal(x.result.set.part,3);assert.deepEqual(x.players.map(p=>p.score),[1,2]);
  // Fünf Fragen ohne einen einzigen Tipp: Das Spiel endet ohne Punkt
  for(let i=0;i<5;i++){await toGuess(m);forward(61000);x=(await post('state',a))[1];assert.equal(x.result.set.over,i===4);}assert.deepEqual(x.result.set.winners,[]);assert.deepEqual(x.players.map(p=>p.score),[1,2]);
  // Immer gleichauf: Nach zwei Entscheidungsfragen bekommen beide den Punkt
  for(let i=0;i<7;i++){await toGuess(m);const round=room.roundIndex+1,{answer}=current(m);await post('guess',{...a,round,guess:answer});x=(await post('guess',{...b,round,guess:answer}))[1];assert.equal(x.result.set.over,i===6);}assert.deepEqual(x.result.set.winners,[0,1]);assert.deepEqual(x.players.map(p=>p.score),[5,6]);
  // 2:2 nach vier Fragen, die fünfte bringt keine Entscheidung, die sechste schon
  await win(a,b);await win(b,a);await win(a,b);await win(b,a);await toGuess(m);forward(61000);x=(await post('state',a))[1];assert.equal(x.result.set.over,false);x=await win(b,a);assert.equal(x.part,6);assert.deepEqual(x.wins,[2,3]);assert.equal(x.result.set.over,true);assert.deepEqual(x.players.map(p=>p.score),[5,11]);
  forward(16000);const [,end]=await post('state',a);assert.equal(end.phase,'finished');assert.equal(end.history.length,4+3+5+7+6);
  const ids=()=>room.sets.flatMap(g=>g.questions.map(y=>y.id)),used=new Set(end.history.map(h=>h.voice.slice(4)));assert.equal(new Set(ids()).size,ids().length);await post('rematch',a);await post('rematch',b);assert.equal(room.phase,'intro');assert.ok(ids().every(y=>!used.has(String(y))));assert.equal(room.players[1].score,0);
  // Zeitstrahl: Der Bildnachweis verrät das Jahr und kommt deshalb erst zur Auflösung
  const t=await match({games:['time']}),tg=await toGuess(t);assert.equal(tg.question.type,'time');assert.deepEqual(tg.question.range,time.RANGE);
  const during=await (await get('/api/photo/'+tg.question.photoId)).json();assert.deepEqual(Object.keys(during.photo),['src']);
  for(const bad of [1700,1950.5,'1950'])assert.equal((await post('guess',{...t.a,round:1,guess:bad}))[0],400);
  await post('guess',{...t.a,round:1,guess:dealt(t)[0].answer});const [,tr]=await post('guess',{...t.b,round:1,guess:1820});assert.equal(tr.result.entries[0].won,true);
  assert.ok((await (await get('/api/photo/'+tg.question.photoId)).json()).photo.fileUrl);
  const p=await match({games:['price']}),pg=await toGuess(p);assert.equal(pg.question.type,'price');assert.ok(pg.question.desc&&pg.question.unit);
  // Mix: alle Spiele gleich oft, nie zweimal hintereinander
  const mix=await match({total:9}),order=mix.room.sets.map(g=>g.type);assert.equal(new Set(order).size,GAMES.length);assert.ok(order.every((x,i)=>!i||x!==order[i-1]));
  // Kategorien: Es kommen nur gewählte dran, Spiele ohne genug Fragen fallen weg
  for(const theme of Object.keys(THEMES)){const open=deck.available([theme]);assert.ok(Object.values(open).filter(Boolean).length>=5,theme);const k=await match({total:9,themes:[theme]});assert.deepEqual(k.s.themes,[theme]);for(const g of k.room.sets){assert.ok(open[g.type],theme+' '+g.type);for(const q of g.questions)for(const x of g.type==='buzzer'||g.type==='picture'||g.type==='name'?q.items:[q.topic||q])assert.ok(x.themes.includes(theme),theme+': '+(x.prompt||x.claim));}}
  const [,l]=await post('create',{name:'Eva',themes:['quatsch'],total:20}),host={code:l.state.code,token:l.token};assert.equal(l.state.themes.length,8);assert.equal(l.state.total,5);assert.equal((await post('settings',{...host,themes:['stream'],games:['time','price']}))[1].open.time,0);await post('join',{code:host.code,name:'Kim'});assert.equal((await post('start',host))[0],400);await post('settings',{...host,games:['time','map']});assert.equal((await post('start',host))[0],200);assert.ok(rooms.get(host.code).sets.every(g=>g.type==='map'));
  assert.equal((await post('leave',mix.b))[0],200);assert.equal((await post('state',mix.a))[0],404);
  assert.ok(asked.length>0&&asked.every(u=>!/Ada|Bob/.test(u)));
  return Object.entries(deck.counts()).map(([k,n])=>k+' '+n).join(', ');
});
