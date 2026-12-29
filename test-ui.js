'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');process.env.PMD_IMAGES='off';
(async()=>{
  const {parseGuess,alsoAs,unitInfo}=await import('./public/js/units.mjs'),L=await import('./public/js/lines.mjs'),val=(t,u='kg')=>parseGuess(t,u).value;
  for(const [t,n] of [['1.234',1234],['1.234,56',1234.56],['1,5 Mio',1500000],['20k',20000],['0',0],['9.58',9.58],['1 mrd.',1e9],['1 234',1234]])assert.equal(val(t),n,t);
  for(const t of ['','foo','-2','1e9','1,2,3','3.14.15'])assert.ok(Number.isNaN(val(t)),t);
  // Mitgetippte Einheiten: umrechnen, wenn es passt, sonst ablehnen
  assert.equal(val('500 kg','Tonnen'),.5);assert.equal(val('5 m','Meter'),5);assert.equal(val('80 cm','Meter'),.8);assert.equal(parseGuess('5 m','kg').wrongUnit,'Meter');assert.equal(val('135 Mio €','Millionen Euro'),135);assert.equal(val('1,5 Mio','Millionen Euro'),1.5);
  assert.equal(alsoAs(3,'Tonnen'),'3.000 kg');assert.equal(alsoAs(2.4,'Millionen Euro'),'2.400.000 Euro');
  // Euro darf man in ein Dollarfeld tippen, umgerechnet wird zum angezeigten Kurs
  const {inEuro,rateOf}=await import('./public/js/units.mjs');assert.equal(val('94 €','US-Dollar'),100);assert.equal(val('94 Mio €','Millionen US-Dollar'),100);assert.equal(parseGuess('5 kg','US-Dollar').wrongUnit,'kg');assert.equal(inEuro(100,'US-Dollar'),'94 Euro');assert.equal(inEuro(10,'Millionen US-Dollar'),'9,4 Millionen Euro');assert.equal(inEuro(5,'Euro'),'');assert.equal(inEuro(5,'kg'),'');
  for(const q of [...require('./deck').bank,...require('./price-questions').questions])if(!/Euro/.test(q.unit)&&/Dollar|USD|Pfund|GBP|Mark|DM|CHF|CAD|Yen|Franc/.test(q.unit)){const r=rateOf(q.unit);assert.ok(r&&L.HOST['rate-'+r.kind],q.unit);}
  const {bank}=require('./deck');
  const units=new Set([...require('./questions'),...bank,...require('./price-questions').questions].map(q=>q.unit));for(const u of units){const i=unitInfo(u);assert.ok(i.short&&i.hint);assert.equal(val('12',u),12,u);}
  const keys=[...Object.entries(L.HOST).flatMap(([g,l])=>l.map((_,i)=>L.hostKey(g,i))),...Object.entries(L.CROWD).flatMap(([g,l])=>l.map((_,i)=>L.crowdKey(g,i)))];assert.equal(new Set(keys).size,keys.length);
  let last='';for(let i=0;i<40;i++){const x=L.draw(L.CROWD,'thinking',L.crowdKey);assert.notEqual(x.key,last);last=x.key;}
  // Jeder Satz, den die Show braucht, liegt als Aufnahme vor und zeigt auf gültige Daten
  const file=__dirname+'/voice/index.json';let info='ohne Aufnahmen';
  if(fs.existsSync(file)){const index=JSON.parse(fs.readFileSync(file,'utf8')),size=n=>fs.statSync(`${__dirname}/voice/pack-${n}.bin`).size;for(const k of keys)assert.ok(index[k],'Aufnahme fehlt: '+k);{const T=await import('./tools/voices.mjs');for(const l of T.lines)assert.ok(T.matchesRecording(l,index[l.key]),'Aufnahme fehlt oder passt nicht mehr zum Text: '+l.key);}for(const q of [...bank.map(q=>'est-'+q.id),...require('./time-questions').questions.map(q=>q.id),...require('./price-questions').questions.map(q=>q.id)])assert.ok(index['q-'+q]&&index['a-'+q],q);for(const q of require('./picture-questions').questions)assert.ok(index['a-'+q.id],q.answer);for(const q of [...require('./geo-questions').questions,...require('./desk-questions').singleNames,...require('./desk-questions').buzzer])assert.ok(index['q-'+(q.voice||q.id)],q.prompt);for(const q of require('./desk-questions').buzzer)assert.ok(index['a-'+q.id],q.answer);{const {plates,flags}=require('./sign-questions'),eye=require('./eye-questions').questions;for(const q of [...plates,...flags,...eye])assert.ok(index['q-'+(q.voice||q.id)],q.prompt);for(const q of [...plates,...flags,...eye.filter(q=>['share','count'].includes(q.kind)),...require('./geo-questions').questions.filter(q=>q.id.startsWith('atlas-'))])assert.ok(index['a-'+q.id],q.id);}for(const g of require('./sort-questions').groups)assert.ok(index['q-sort-'+g[0]],g[0]);for(const t of require('./liar-questions').topics)for(const k of ['q-'+t.id,...t.entries.map(e=>e.voice)])assert.ok(index[k],k);for(const [p,o,n] of Object.values(index))assert.ok(n>500&&o+n<=size(p));info=Object.keys(index).length+' Aufnahmen';}
  const html=fs.readFileSync(__dirname+'/public/index.html','utf8');assert.ok(!/https?:\/\//.test(html),'Seite lädt nichts von fremden Servern');
  // Zwei Animationen mit demselben Namen: Die spätere gewinnt überall. So flackerten einmal die Emotes.
  const moves=fs.readdirSync(__dirname+'/public').filter(f=>f.endsWith('.css')).flatMap(f=>[...fs.readFileSync(__dirname+'/public/'+f,'utf8').matchAll(/@keyframes\s+([\w-]+)/g)].map(m=>m[1]));
  assert.deepEqual(moves.filter((m,i)=>moves.indexOf(m)!==i),[],'Animationsnamen gibt es nur einmal');
  console.log('PASS · Zahlen, Einheiten, Sprüche · '+info);process.exit(0);
})().catch(e=>{console.error(e);process.exit(1);});
