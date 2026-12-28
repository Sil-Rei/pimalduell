'use strict';
process.env.PMD_PICTURES_DIR=require('node:path').join(require('node:os').tmpdir(),'pmd-ohne-bilder');        // Eure eigenen Bilder bleiben aus den Tests raus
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
  for(const p of ['/','/style.css','/js/main.mjs','/js/studio.mjs','/js/set.mjs','/js/people.mjs','/js/lowpoly.mjs','/js/post.mjs','/js/picture.mjs','/js/tomatoes.mjs','/media/figuren.webp','/js/demo.mjs','/fotos.html','/fotos.css','/js/fotos.mjs','/js/moves.mjs','/js/demo-clips.mjs','/js/splat.mjs','/audio/splat.mp3','/audio/gavel.mp3','/js/eye.mjs','/js/tiles.mjs','/js/tile-load.mjs','/js/tile-paint.mjs','/js/tile-worker.mjs','/media/map-states.json','/js/logo-shape.mjs','/vendor/three.min.js','/fonts/anybody.woff2','/audio/theme.mp3','/media/map-world.json','/media/atlas-a.png']){const r=await get(p);assert.equal(r.status,200,p);await r.arrayBuffer();}
  for(const p of ['/server.js','/time-questions.js','/sign-art.json','/geo-shapes.json','/../server.js','/%2e%2e/server.js','/js/../../server.js','/voice/index.json'])assert.equal((await get(p)).status,404,p);
  // Raum und Rechte
  const [cs,c]=await post('create',{name:'Ada',total:5,games:['estimate','quatsch'],themes:['wissen']});assert.equal(cs,200);assert.deepEqual(c.state.games,['estimate']);
  const a={code:c.state.code,token:c.token};assert.equal((await post('start',a))[0],400);
  const [,j]=await post('join',{code:a.code,name:'Bob'}),b={code:a.code,token:j.token};
  // Zwölf Figuren, jede nur einmal im Raum, gewählt wird in der Lobby
  {const [,h]=await post('create',{name:'Ada',look:7}),x={code:h.state.code,token:h.token},[,k]=await post('join',{code:x.code,name:'Bob',look:7}),y={code:x.code,token:k.token},looks=async()=>(await post('state',x))[1].players.map(p=>p.look);
    assert.deepEqual(await looks(),[7,8],'Wunsch vergeben: nächste freie Figur');assert.equal((await post('look',{...y,look:7}))[0],400);for(const bad of [12,-1,1.5,'3',null])assert.equal((await post('look',{...y,look:bad}))[0],400,String(bad));
    assert.equal((await post('look',{...y,look:2}))[0],200);assert.deepEqual(await looks(),[7,2]);await post('start',x);assert.equal((await post('look',{...y,look:4}))[0],400,'nur in der Lobby');
    const [,d]=await post('create',{name:'Eva',look:'quatsch'});assert.equal(d.state.players[0].look,0);
    const {FIGURES}=await import('./public/js/ui.mjs'),{PLAYERS}=await import('./public/js/lowpoly.mjs');assert.equal(FIGURES.length,12);assert.equal(PLAYERS.length,12);
    // Gefühlsausbrüche: jede Auswahl gibt es wirklich, jede Haltung besteht aus gültigen Zahlen, zweimal spiegeln ändert nichts
    const {MOVES,MOODS,KNOCKS,flip}=await import('./public/js/moves.mjs');for(const id of [...Object.values(MOODS).flat(),...Object.keys(KNOCKS),'auslachen','schwitzen','warten'])assert.ok(MOVES[id],id);
    for(const [id,m] of Object.entries(MOVES)){assert.ok(m.name&&m.stay>2&&m.stay<8,id);for(let q=0;q<m.stay;q+=.1){const p=m.pose(q);for(const v of [...Object.values(p),...Object.values(p.legs||{})])for(const n of Array.isArray(v)?v:[v])assert.ok(typeof n==='object'||typeof n==='boolean'||['head','chest','seat'].includes(n)||Number.isFinite(n),id+' '+n);assert.equal(JSON.stringify(flip(flip(p))).replace(/-0(?=[,\]])/g,'0'),JSON.stringify(p).replace(/-0(?=[,\]])/g,'0'),id);}}
    // Zu jedem Spiel gibt es in der Lobby einen Clip, und keine Beispielfrage nimmt eine echte vorweg
    const {GAMES}=await import('./public/js/ui.mjs'),{EXAMPLES,length}=await import('./public/js/demo-clips.mjs'),pool=fs.readdirSync(__dirname).filter(f=>/questions\.js$/.test(f)).map(f=>fs.readFileSync(path.join(__dirname,f),'utf8')).join('\n');assert.deepEqual(Object.keys(EXAMPLES).sort(),Object.keys(GAMES).sort());for(const [k,q] of Object.entries(EXAMPLES)){assert.ok(length(k)>3&&length(k)<9,k);if(!['picture','who','liar','plate','flag'].includes(k))assert.ok(!pool.includes(q),q);}for(const w of ['Wanne-Eickel','Wurstsorten','Nudelsorten','Gummibärchen sind'])assert.ok(!pool.includes(w),w);}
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
  // Immer gleichauf: Gleichstand zählt nicht, nach zwei Fragen im Stechen bleibt es ohne Punkt
  for(let i=0;i<7;i++){await toGuess(m);const round=room.roundIndex+1,{answer}=current(m);await post('guess',{...a,round,guess:answer});x=(await post('guess',{...b,round,guess:answer}))[1];assert.ok(x.result.entries.every(e=>e.tie&&!e.won));assert.equal(x.result.set.over,i===6);}assert.deepEqual(x.wins,[0,0]);assert.deepEqual(x.result.set.winners,[]);assert.deepEqual(x.players.map(p=>p.score),[1,2]);assert.equal(x.result.set.next,'game');
  // 2:2 nach vier Fragen, die fünfte bringt keine Entscheidung, das Stechen schon
  await win(a,b);await win(b,a);await win(a,b);await win(b,a);await toGuess(m);forward(61000);x=(await post('state',a))[1];assert.equal(x.result.set.over,false);x=await win(b,a);assert.equal(x.part,6);assert.deepEqual(x.wins,[2,3]);assert.equal(x.result.set.over,true);assert.deepEqual(x.players.map(p=>p.score),[1,7]);assert.equal(x.result.set.next,'end');
  forward(24000);const [,end]=await post('state',a);assert.equal(end.phase,'finished');assert.equal(end.early,false);assert.equal(end.history.length,4+3+5+7+6);
  const ids=()=>room.sets.flatMap(g=>g.questions.map(y=>y.id)),used=new Set(end.history.map(h=>h.voice.slice(4)));assert.equal(new Set(ids()).size,ids().length);await post('rematch',a);await post('rematch',b);assert.equal(room.phase,'intro');assert.ok(ids().every(y=>!used.has(String(y))));assert.equal(room.players[1].score,0);
  // Zeitstrahl: Der Bildnachweis verrät das Jahr und kommt deshalb erst zur Auflösung
  const t=await match({games:['time']}),tg=await toGuess(t);assert.equal(tg.question.type,'time');assert.deepEqual(tg.question.range,time.RANGE);
  const during=await (await get('/api/photo/'+tg.question.photoId)).json();assert.deepEqual(Object.keys(during.photo),['src']);
  for(const bad of [1700,1950.5,'1950'])assert.equal((await post('guess',{...t.a,round:1,guess:bad}))[0],400);
  await post('guess',{...t.a,round:1,guess:dealt(t)[0].answer});const [,tr]=await post('guess',{...t.b,round:1,guess:1820});assert.equal(tr.result.entries[0].won,true);
  assert.ok((await (await get('/api/photo/'+tg.question.photoId)).json()).photo.fileUrl);
  const p=await match({games:['price']}),pg=await toGuess(p);assert.equal(pg.question.type,'price');assert.ok(pg.question.desc&&pg.question.unit);
  // Uneinholbar: Best of 5 endet nach drei Siegen, und auch innerhalb eines Spiels wird nichts Entschiedenes zu Ende gespielt
  const duel=async(o)=>{const d=await match({games:['estimate'],...o});return {d,async play(w){let y=await toGuess(d);const round=d.room.roundIndex+1,{answer}=current(d),g=[0,1].map(i=>w===null?null:w==='='||w===i?answer:answer*3);for(const i of [0,1])if(g[i]!==null)y=(await post('guess',{...[d.a,d.b][i],round,guess:g[i]}))[1];if(w===null){forward(61000);y=(await post('state',d.a))[1];}return y;}};};
  let k=await duel({total:5}),y;for(let i=0;i<6;i++)y=await k.play(0);assert.equal(y.result.set.next,'game');assert.equal(y.result.set.early,false);y=await next(k.d,'reveal');assert.equal(y.phase,'announce');assert.deepEqual(y.matchballs,[0]);for(let i=0;i<3;i++)y=await k.play(0);assert.deepEqual(y.players.map(p=>p.score),[3,0]);assert.equal(y.result.set.next,'end');assert.equal(y.result.set.early,true);y=await next(k.d,'reveal');assert.equal(y.phase,'finished');assert.equal(y.early,true);assert.equal(y.game,3);
  k=await duel({total:3});await k.play(0);await k.play(0);await k.play('=');y=await k.play('=');assert.deepEqual(y.wins,[2,0]);assert.equal(y.result.set.part,4);assert.deepEqual(y.result.set.winners,[0]);
  // Steigende Wertung über drei Spiele: 1 und 2 Punkte gegen 3, nach zwei Spielen ist noch alles offen, am Ende steht es 3:3 und es gibt ein Stechen
  k=await duel({total:3,scoring:'rising'});for(let i=0;i<6;i++)y=await k.play(0);assert.deepEqual(y.players.map(p=>p.score),[3,0]);assert.equal(y.result.set.next,'game');for(let i=0;i<3;i++)y=await k.play(1);assert.deepEqual(y.players.map(p=>p.score),[3,3]);assert.equal(y.result.set.next,'playoff');y=await next(k.d,'reveal');assert.equal(y.phase,'announce');assert.equal(y.playoff,true);assert.equal(y.points,1);y=await k.play('=');assert.equal(y.result.set.over,false);y=await k.play(1);assert.equal(y.result.set.over,true);assert.deepEqual(y.players.map(p=>p.score),[3,4]);assert.equal(y.result.set.next,'end');assert.equal(y.result.set.early,false);
  // Spielt niemand mit, endet das Duell ohne Stechen
  k=await duel({total:3});for(let i=0;i<15;i++)y=await k.play(null);assert.equal(y.result.set.next,'end');assert.deepEqual(y.players.map(p=>p.score),[0,0]);
  // Tomaten gibt es nur für völlig absurde Antworten
  k=await duel({total:3,themes:['wissen']});await toGuess(k.d);{const q=current(k.d),far=q.unit==='Jahr'?q.answer+500:q.answer*50;await post('guess',{...k.d.a,round:1,guess:far});y=(await post('guess',{...k.d.b,round:1,guess:q.unit==='Jahr'?q.answer+20:q.answer*3}))[1];assert.deepEqual(y.result.entries.map(e=>e.wild),[true,false]);}
  // Mix: alle Spiele gleich oft, nie zweimal hintereinander
  const mix=await match({total:9}),order=mix.room.sets.map(g=>g.type);assert.equal(new Set(order).size,Math.min(9,GAMES.length));assert.ok(order.every((x,i)=>!i||x!==order[i-1]));
  // Kategorien: Es kommen nur gewählte dran, Spiele ohne genug Fragen fallen weg
  for(const theme of Object.keys(THEMES)){const open=deck.available([theme]);assert.ok(Object.values(open).filter(Boolean).length>=5,theme);const k=await match({total:9,themes:[theme]});assert.deepEqual(k.s.themes,[theme]);for(const g of k.room.sets){assert.ok(open[g.type],theme+' '+g.type);for(const q of g.questions)for(const x of g.type==='buzzer'||g.type==='picture'||g.type==='who'||g.type==='name'||g.type==='bid'?q.items:[q.topic?.claim?q.topic:q])assert.ok(x.themes.includes(theme),theme+': '+(x.prompt||x.claim));}}
  const [,l]=await post('create',{name:'Eva',themes:['quatsch'],total:20}),host={code:l.state.code,token:l.token};assert.equal(l.state.themes.length,8);assert.equal(l.state.total,5);assert.equal((await post('settings',{...host,themes:['stream'],games:['time','price']}))[1].open.time,0);await post('join',{code:host.code,name:'Kim'});assert.equal((await post('start',host))[0],400);await post('settings',{...host,games:['time','map']});assert.equal((await post('start',host))[0],200);assert.ok(rooms.get(host.code).sets.every(g=>g.type==='map'));
  // Einspruch: Die Uhr steht, der andere entscheidet. Bei Ja wird alles zurückgenommen und dieselbe Stelle neu gespielt.
  k=await duel({total:3});await k.play(0);y=await k.play(0);{
    const {d}=k,{a,b,room}=d,veto=(who,move)=>post('veto',{...who,move,round:room.roundIndex+1}),old=current(d).id,left=y.deadline-y.now;assert.deepEqual(y.wins,[2,0]);assert.equal(y.mayVeto,true);
    assert.equal((await veto(b,'yes'))[0],409);y=(await veto(b,'ask'))[1];assert.equal(y.veto.by,1);assert.equal(y.mayVeto,false);assert.equal((await veto(b,'yes'))[0],400);assert.equal((await post('next',{...a,phase:'reveal',round:room.roundIndex+1}))[0],409);
    forward(5000);y=(await veto(a,'no'))[1];assert.equal(y.veto,null);assert.equal(y.vetoEnd,'no');assert.equal(y.phase,'reveal');assert.ok(Math.abs(y.deadline-y.now-left)<300);assert.equal((await veto(b,'ask'))[0],400);assert.deepEqual(y.wins,[2,0]);
    y=(await veto(a,'ask'))[1];const n=room.history.length;y=(await veto(b,'yes'))[1];assert.equal(y.phase,'guess');assert.equal(y.redo,true);assert.deepEqual(y.wins,[1,0]);assert.equal(y.part,2);assert.notEqual(current(d).id,old);assert.equal(room.history.length,n-1);assert.equal(y.players[0].streak,1);
    // Auch der Spielgewinn samt Punkt lässt sich zurücknehmen, danach zählt die neue Frage ganz normal
    await k.play(0);y=await k.play(0);assert.deepEqual(y.players.map(p=>p.score),[1,0]);await veto(b,'ask');y=(await veto(a,'yes'))[1];assert.deepEqual(y.players.map(p=>p.score),[0,0]);assert.deepEqual(y.wins,[2,0]);
    // Mitten in der Frage: Ohne Antwort verfällt der Einspruch, solange nimmt der Server keine Tipps an
    await veto(a,'ask');assert.equal((await post('guess',{...a,round:room.roundIndex+1,guess:1}))[0],409);forward(21000);y=(await post('state',a))[1];assert.equal(y.vetoEnd,'timeout');assert.equal(y.phase,'guess');assert.ok(y.deadline-y.now>55000);
    y=(await veto(b,'ask'))[1];y=(await veto(b,'withdraw'))[1];assert.equal(y.vetoEnd,'withdrawn');assert.equal((await veto(b,'ask'))[0],200);await veto(a,'no');y=await k.play(0);assert.deepEqual(y.players.map(p=>p.score),[1,0]);
  }
  // Augenmaß: freie Zahl auf der Skala, Lösungen zum Schätzen bleiben geheim
  k=await match({games:['eye'],total:9});const kinds=new Set();for(const g of k.room.sets)for(const q of g.questions)kinds.add(q.kind);assert.equal(kinds.size,7);y=await toGuess(k);{const q=current(k);assert.ok(!('answer'in y.question));assert.equal((await post('guess',{...k.a,round:1,guess:q.max+1}))[0],400);assert.equal((await post('guess',{...k.a,round:1,guess:'5'}))[0],400);await post('guess',{...k.a,round:1,guess:q.answer});y=(await post('guess',{...k.b,round:1,guess:q.answer*.8}))[1];assert.equal(y.result.entries[0].won,true);assert.ok(y.result.setup.kind);}
  assert.equal((await post('leave',mix.b))[0],200);assert.equal((await post('state',mix.a))[0],404);
  assert.ok(asked.length>0&&asked.every(u=>!/(?<![A-Za-z])(?:Ada|Bob)(?![a-z])/.test(decodeURIComponent(u))));
  return Object.entries(deck.counts()).map(([k,n])=>k+' '+n).join(', ');
});
