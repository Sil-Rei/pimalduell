'use strict';
const assert=require('node:assert/strict'),{questions,key,NAMES,SHAPES}=require('./iq-questions'),deck=require('./deck'),{GAMES:{iq},T}=require('./party-games');
/* ---------- Der Aufgabentopf ---------- */
assert.equal(new Set(questions.map(q=>q.id)).size,questions.length);
const count={};
for(const q of questions){
  count[q.kind]=(count[q.kind]||0)+1;assert.ok(NAMES[q.kind],q.id);assert.ok([1,2,3].includes(q.level),q.id);assert.ok(q.prompt&&q.why,q.id);assert.ok(q.themes.length>5);
  if(q.kind==='logik'){assert.ok(q.text);assert.equal(q.cells.length,0);}else assert.ok(q.cells.length>=2&&q.cells.length<=10,q.id);
  if(q.cells.length)assert.deepEqual(q.cells[q.hole],q.answer,q.id);
  if(q.kind==='fehler'){assert.ok(!q.wrong);assert.ok(q.cells.length<=8);assert.ok(q.odd||q.fix&&key(q.fix)!==key(q.answer),q.id);if(q.odd)assert.equal(new Set(q.cells.map(key)).size,q.cells.length,q.id);}
  else{assert.equal(q.wrong.length,3,q.id);assert.equal(new Set([q.answer,...q.wrong].map(key)).size,4,q.id);}
  for(const c of [...q.cells,q.answer,...(q.wrong||[])])assert.ok(c.t||c.f||c.g>0&&c.g<512||SHAPES.includes(c.s)&&c.c>=0&&c.c<4&&c.n>=1&&c.n<=6,q.id+' '+key(c));
}
for(const kind of Object.keys(NAMES))assert.ok(count[kind]>=30,kind+': '+count[kind]);
// Zahlenreihen: Keine falsche Antwort darf mit einer anderen einfachen Regel richtig sein.
const RULES=[s=>s.at(-1)+(s.at(-1)-s.at(-2)),s=>s.at(-1)*(s.at(-1)/s.at(-2)),s=>s.at(-1)+s.at(-2),s=>s.at(-1)+2*(s.at(-1)-s.at(-2))-(s.at(-2)-s.at(-3))];
for(const q of questions.filter(q=>q.kind==='zahl'&&q.hole===q.cells.length-1&&/^\d+$/.test(q.cells[0].t))){
  const s=q.cells.map(c=>Number(c.t)),known=s.slice(0,-1);
  for(const rule of RULES){if([3,4,5].some(n=>n<known.length&&Math.abs(rule(known.slice(0,n))-known[n])>1e-9))continue;assert.ok(Math.abs(rule(known)-s.at(-1))<1e-9,q.id+' hat zwei Lösungen');}
}
// Gedrehte Figuren: Die richtige lässt sich durch Drehen erreichen, die falschen nicht.
const spin=f=>{const r=f.split('/');return [...r[0]].map((_,x)=>r.map(l=>l[x]).reverse().join('')).join('/');},spins=f=>{const out=[f];while(out.length<4)out.push(spin(out.at(-1)));return out;};
for(const q of questions.filter(q=>q.kind==='dreh')){const all=spins(q.cells[0].f);assert.ok(all.includes(q.answer.f)&&q.answer.f!==q.cells[0].f,q.id);for(const w of q.wrong)assert.ok(!all.includes(w.f),q.id);}
for(const q of questions.filter(q=>q.kind==='fehler'&&q.cells[0].f)){const fits=q.cells.map(c=>q.cells.filter(x=>spins(c.f).includes(x.f)).length);assert.equal(fits.indexOf(1),q.hole,q.id);assert.equal(fits.filter(n=>n===4).length,4,q.id);}

/* ---------- Die Regeln ---------- */
const fail=(message,status=400)=>{throw Object.assign(Error(message),{status});},refuse=(fn,status)=>assert.throws(fn,e=>e.status===status);
const plain=questions.find(q=>q.id==='iq-zahl-0'),odd=questions.find(q=>q.kind==='fehler'),logic=questions.find(q=>q.kind==='logik');
const game=(...items)=>{while(items.length<9)items.push(plain);return {q:{items},d:iq.begin({items},0,0)};};
const at=(d,q,right)=>d.stage==='reveal'?0:q.items[d.index].kind==='fehler'?(right?q.items[d.index].hole:(q.items[d.index].hole+1)%5):d.options.findIndex((o,i)=>(key(o)===key(q.items[d.index].answer))===right&&!d.gone.includes(i));
const pick=(d,q,who,right,now)=>iq.play(d,q,who,{move:'pick',index:d.index,number:at(d,q,right)},now,fail);
{ // Erst zeigen, dann rätseln. Die Lösung steckt vorher nicht in der Ansicht.
  const {q,d}=game();assert.equal(d.stage,'reveal');refuse(()=>pick(d,q,0,true,10),409);iq.tick(d,q,d.deadline);assert.equal(d.stage,'think');
  const v=iq.view(d,q,0);assert.equal(v.cells[plain.hole],null);assert.equal(v.options.length,4);assert.ok(!JSON.stringify(v).includes(plain.why));assert.equal(v.last,null);
  refuse(()=>iq.play(d,q,0,{move:'pick',index:0,number:9},0,fail),400);refuse(()=>iq.play(d,q,0,{move:'pick',index:1,number:1},0,fail),409);
  // Falsch: Das Pult ist raus, das andere hat noch drei Antworten.
  const now=d.since+5000;pick(d,q,1,false,now);assert.equal(d.stage,'think');assert.deepEqual(d.out,[false,true]);refuse(()=>pick(d,q,1,true,now),409);assert.equal(iq.view(d,q,0).gone.length,1);assert.ok(d.iq[1]<100);
  pick(d,q,0,true,now+1000);assert.equal(d.stage,'solved');assert.deepEqual(d.wins,[1,0]);assert.ok(d.iq[0]>100);const s=iq.view(d,q,1);assert.equal(s.last.by,0);assert.equal(s.last.why,plain.why);assert.deepEqual(s.cells[plain.hole],plain.answer);
}
{ // Kurz vor Schluss danebengelegen: Das andere Pult bekommt trotzdem noch genug Zeit.
  const {q,d}=game();iq.tick(d,q,d.deadline);const now=d.deadline-500;pick(d,q,0,false,now);assert.ok(d.deadline-now>=10_000);pick(d,q,1,false,now+10);assert.equal(d.stage,'solved');assert.deepEqual(d.wins,[0,0]);assert.equal(d.last.by,null);
}
{ // Ausreißer: Getippt wird direkt in die Reihe. Logik hat nur Text.
  const {q,d}=game(odd,logic);iq.tick(d,q,d.deadline);let v=iq.view(d,q,0);assert.equal(v.options,null);assert.ok(v.cells.every(Boolean));assert.ok(!('hole' in v)||v.hole===null);pick(d,q,1,true,d.since+900);assert.deepEqual(d.wins,[0,1]);
  iq.tick(d,q,d.deadline);iq.tick(d,q,d.deadline);v=iq.view(d,q,0);assert.equal(v.text,logic.text);assert.equal(v.options.length,4);
}
{ // Ohne Antworten geht es ewig weiter, erst vier Punkte beenden das Spiel. Einspruch nimmt den letzten Punkt zurück.
  const {q,d}=game();for(let i=0;i<4;i++){iq.tick(d,q,d.deadline);iq.tick(d,q,d.deadline);assert.equal(d.stage,'solved');iq.tick(d,q,d.deadline);assert.ok(!d.done);}
  for(let i=0;i<4;i++){iq.tick(d,q,d.deadline);pick(d,q,1,true,d.since+2000);if(i===2){iq.redo(d,q,plain,d.deadline);assert.deepEqual(d.wins,[0,2]);assert.equal(d.stage,'reveal');iq.tick(d,q,d.deadline);pick(d,q,1,true,d.since+2000);}iq.tick(d,q,d.deadline);}
  assert.deepEqual(d.wins,[0,4]);assert.equal(d.done.winner,1);const r=iq.result(d,q);assert.equal(r.tallies.length,2);assert.ok(r.iq[1]>r.iq[0]);
}
// Aufgaben werden im Lauf des Spiels schwerer, und die Sorten wechseln sich ab.
const room={themes:Object.keys(deck.THEMES),used:new Set(),dealt:new Set(),games:['iq'],total:1,sets:[]};
for(let i=0;i<20;i++){const [set]=deck.dealMatch(room),items=set.questions[0].items;assert.equal(new Set(items.slice(0,9).map(q=>q.kind)).size,Math.min(9,items.length));}
assert.ok(T.think);console.log(`PASS · IQ-Test · ${questions.length} Aufgaben · `+Object.entries(count).map(([k,n])=>`${n} ${NAMES[k]}`).join(', '));
