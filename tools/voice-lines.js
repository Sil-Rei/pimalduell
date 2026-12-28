'use strict';
/* Schreibt alle Sprechtexte als JSON. Aufruf: node tools/voice-lines.js > lines.json */
const path=require('node:path'),root=path.join(__dirname,'..');
process.env.PMD_IMAGES='off';
const {bank}=require(root+'/server'),geo=require(root+'/geo-questions'),sort=require(root+'/sort-questions'),time=require(root+'/time-questions'),price=require(root+'/price-questions'),deskQ=require(root+'/desk-questions'),pictures=require(root+'/picture-questions'),liars=require(root+'/liar-questions');
const {plates,flags}=require(root+'/sign-questions'),eye=require(root+'/eye-questions');
const units={kg:'Kilogramm',cm:'Zentimeter',mm:'Millimeter',km:'Kilometer','km/h':'Kilometer pro Stunde','km/s':'Kilometer pro Sekunde','km²':'Quadratkilometer','m²':'Quadratmeter','m³':'Kubikmeter',ml:'Milliliter','%':'Prozent',KiB:'Kibibyte',GB:'Gigabyte',CHF:'Schweizer Franken',GBP:'Britische Pfund',CAD:'Kanadische Dollar','m/s²':'Meter pro Quadratsekunde','Millionen USD':'Millionen US-Dollar',DM:'D-Mark'};
const out=[],add=(key,text,voice='host')=>out.push({key,text,voice});
const value=q=>({n:q.answer,unit:q.unit==='Jahr'?'':units[q.unit]||q.unit,year:q.unit==='Jahr'});
import(root+'/public/js/lines.mjs').then(L=>{
  for(const q of bank){add('q-est-'+q.id,q.prompt);add('a-est-'+q.id,value(q));}
  for(const q of geo.questions)add('q-'+q.id,q.prompt);
  // Kennzeichen, Flaggen und Augenmaß teilen sich wenige Fragen, die Lösung bekommt jede für sich.
  const asked=new Set();for(const q of [...plates,...flags,...eye.questions]){const key='q-'+(q.voice||q.id);if(!asked.has(key)){asked.add(key);add(key,q.prompt);}}
  for(const q of [...plates,...flags,...geo.questions.filter(q=>q.id.startsWith('atlas-'))])add('a-'+q.id,'Gesucht war: '+q.place+'.');
  for(const q of eye.questions)if(q.kind==='share'||q.kind==='count')add('a-'+q.id,value(q));
  for(const g of sort.groups)add('q-sort-'+g[0],g[2]);
  for(const q of time.questions){add('q-'+q.id,q.prompt);add('a-'+q.id,value(q));}
  for(const q of price.questions){add('q-'+q.id,q.prompt+'. '+q.desc);add('a-'+q.id,value(q));}
  for(const q of deskQ.buzzer){add('q-'+q.id,q.prompt);add('a-'+q.id,'Richtig ist: '+q.answer+'.');}
  for(const q of pictures.questions)add('a-'+q.id,'Zu sehen war: '+q.answer+'.');
  const said=new Set();for(const t of liars.topics){add('q-'+t.id,t.claim);for(const e of t.entries)if(!said.has(e.voice)){said.add(e.voice);add(e.voice,e.name+'.');}}
  for(const q of deskQ.names)add('q-'+q.id,q.prompt);
  for(const [g,l] of Object.entries(L.HOST))l.forEach((x,i)=>add(L.hostKey(g,i),x));
  for(const [g,l] of Object.entries(L.CROWD))l.forEach((x,i)=>add(L.crowdKey(g,i),x[1],x[0]));
  // Die Leute aus der Vorlage für „Wer ist das?“. Neue am Ende anhängen, dann bleiben die alten Pakete unverändert.
  const people=require(root+'/people-questions');for(const name of people.template())add('a-who-'+people.slug(name),'Zu sehen war: '+name+'.');
  process.stdout.write(JSON.stringify(out,null,0),()=>process.exit());
});
