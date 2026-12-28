/* Search the playable bank and report duplicate content without dumping the bank. */
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {parseArgs} from 'node:util';
import deck from '../deck.js';

const {values} = parseArgs({options:{
  mode:{type:'string',multiple:true}, search:{type:'string'}, limit:{type:'string',default:'20'},
  near:{type:'boolean'}, cross:{type:'boolean'}, json:{type:'boolean'},
  snapshot:{type:'string'}, baseline:{type:'string'}, check:{type:'boolean'}, help:{type:'boolean'},
}});
if (values.help) {
  console.log('node tools/questions.mjs [--mode NAME] [--search TEXT] [--near] [--cross] [--limit N] [--json]\n' +
    '                    [--snapshot FILE] [--baseline FILE] [--check]\n' +
    'Compare against a snapshot to report only problems involving new or edited entries.');
  process.exit();
}
const limit = Number(values.limit);
if (!Number.isSafeInteger(limit) || limit < 1) throw Error('--limit erwartet eine positive ganze Zahl.');
const modes = values.mode || deck.GAMES;
for (const mode of modes) if (!deck.GAMES.includes(mode)) throw Error('Unbekannter Modus: '+mode);

const normalize = text => String(text ?? '').toLocaleLowerCase('de')
  .replaceAll('ß','ss').normalize('NFD').replace(/\p{M}/gu,'')
  .replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const searchTerms = normalize(values.search).split(' ').filter(Boolean);
const stable = q => {
  if (q.kind === 'count') return q.answer;
  if (q.type === 'eye') return [q.kind,q.size,q.slice,q.answer];
  if (q.type === 'props') return [q.layout.id,q.answer];
  if (q.type === 'checkout') return [q.budget,q.items.map(i=>[i.id,i.price]).sort()];
  if (q.type === 'curling') return q.rink;
  if (q.type === 'tug') return q.asks;
  if (q.type === 'customs') return q.goods;
  if (q.type === 'rhythm') return q.pattern;
  if (q.type === 'arcade') return q.seed;
  if (q.type === 'color') return [q.figure,q.answer];
  if (q.type === 'ears') return [q.keys,xtext(q)];
  if (q.type === 'plate' || q.type === 'flag') return q.svg();
  if (q.type === 'sort') return [q.group,q.items.map(i=>i.id).sort()];
  if (q.type === 'map') return [q.region,normalize(xtext(q)),normalize(q.place)];
  if (q.type === 'dictation') return normalize(q.answer);
  return normalize(xtext(q)) || normalize(q.answer);
};
function xtext(q){return q.claim || q.word || q.prompt || q.title || q.answer;}
const isText = q => ['allin','buzzer','estimate','map','time','liar','name','bid','lexikon','dictation'].includes(q.type);
const inventory = [], counts = {}, issues = [];
for (const mode of modes) {
  const pool = deck.catalogue(mode);
  const primary = pool.filter(q=>!q.choices);
  const ids = new Set();
  for (const q of pool) {
    if (ids.has(q.id)) issues.push({kind:'id',a:mode+'/'+q.id,b:mode+'/'+q.id,text:String(xtext(q))});
    ids.add(q.id);
  }
  counts[mode] = {playable:pool.length, distinctRows:primary.length};
  for (const q of primary) {
    const row = {...q,type:mode};
    const prompt = String(mode==='dictation' ? q.answer : xtext(q));
    const answer = String(q.place || q.meaning || (typeof q.answer!=='object' ? q.answer ?? '' : ''));
    const labels = ['name','bid'].includes(mode) ? q.entries.map(entry=>entry.label) : [];
    const exact = createHash('sha256').update(JSON.stringify([stable(row)])).digest('hex');
    inventory.push({id:mode+'/'+q.id,mode,prompt,answer,exact,text:isText(row),template:q.template,labels});
  }
}

const snapshot = Object.fromEntries(inventory.map(r=>[r.id,[r.exact,r.prompt,r.answer,r.labels]]));
const baseline = values.baseline && JSON.parse(fs.readFileSync(values.baseline,'utf8'));
const changedIds = new Set(inventory.filter(r=>{
  if(!baseline)return true;
  const before=baseline[r.id], now=snapshot[r.id];
  if(!before)return true;
  // Accept older snapshots that stored the full fingerprint rather than its hash.
  const key=/^[a-f0-9]{64}$/.test(before[0])?before[0]:createHash('sha256').update('['+before[0]+']').digest('hex');
  return key!==now[0]||before[1]!==now[1]||before[2]!==now[2]||(before[3] && JSON.stringify(before[3])!==JSON.stringify(now[3]));
}).map(r=>r.id));
const changed = r => changedIds.has(r.id);
const exact = new Map(), index = new Map();
const stop = new Set('wie was wo wann wem wer auf die der das dem den des ein eine einer einem einen in im am mit und von vom zu zum zur ist sind war hat haben heisst welche welcher welches wurde wurden dieser diese dieses jeweils genau man wird'.split(' '));
const words = text => new Set(normalize(text).split(' ').filter(w=>w.length>=2&&!stop.has(w)));
const report = (a,b,kind,score) => {
  if (changed(a)||changed(b)) issues.push({kind,a:a.id,b:b.id,text:a.prompt,other:b.prompt,score});
};
for (const r of inventory) {
  const family = values.cross && r.text && !['bid','name'].includes(r.mode) ? 'text' : r.mode;
  const key = family+'\0'+r.exact;
  const group = exact.get(key) || [];
  for (const a of group) report(a,r,'exact');
  group.push(r);
  exact.set(key,group);
  if (!values.near || !r.text) continue;
  r.tokens=words(r.prompt);
  if(r.tokens.size<2) continue;
  const candidates = new Set();
  const buckets = [...r.tokens].map(token=>family+'\0'+token);
  for (const bucket of buckets) {
    const rows = index.get(bucket) || [];
    if (rows.length<100) for (const old of rows) candidates.add(old);
  }
  for(const a of candidates) {
    if(a.template&&r.template)continue;
    if(a.exact===r.exact || !changed(a)&&!changed(r))continue;
    const shared = [...r.tokens].filter(word=>a.tokens.has(word)).length;
    const score = shared/(r.tokens.size+a.tokens.size-shared);
    const sameAnswer = r.answer && normalize(a.answer)===normalize(r.answer);
    if(shared>=(sameAnswer?2:3) && score>=.65) report(a,r,'near',Number(score.toFixed(2)));
  }
  for(const bucket of buckets) {
    const rows=index.get(bucket)||[];
    if(rows.length<100) rows.push(r);
    index.set(bucket,rows);
  }
}
if(values.near) {
  const lists=inventory.filter(r=>r.mode==='name'||!modes.includes('name')&&r.mode==='bid')
    .map(r=>({...r,terms:new Set(r.labels.map(normalize))}));
  for(const [i,r] of lists.entries()) for(const a of lists.slice(0,i)){
    if(a.exact===r.exact || !changed(a)&&!changed(r))continue;
    const shared=[...r.terms].filter(term=>a.terms.has(term)).length;
    const score=shared/Math.min(a.terms.size,r.terms.size);
    if(shared>=8&&score>=.7)report(a,r,'near-list',Number(score.toFixed(2)));
  }
}
if(values.snapshot) fs.writeFileSync(values.snapshot,JSON.stringify(snapshot));
const results = searchTerms.length ? inventory.filter(r=>{
  const hay = normalize(r.prompt+' '+r.answer+' '+r.id+' '+r.labels.join(' '));
  return searchTerms.every(term=>hay.includes(term));
}) : [];
const visible = issues.sort((a,b)=>Number(a.kind.startsWith('near'))-Number(b.kind.startsWith('near')) || (b.score||0)-(a.score||0));
if (values.json) console.log(JSON.stringify({counts,issueCount:issues.length,issues:visible.slice(0,limit),matchCount:results.length,matches:results.slice(0,limit).map(({id,prompt,answer})=>({id,prompt,answer}))},null,2));
else {
  for(const [mode,c] of Object.entries(counts)) console.log(mode.padEnd(10),c.playable, c.playable!==c.distinctRows?'('+c.distinctRows+' Einzelthemen)':'');
  if(searchTerms.length) {
    console.log('\nSuchtreffer: '+results.length);
    for(const r of results.slice(0,limit)) console.log(r.id+' · '+r.prompt+(r.answer?' → '+r.answer:''));
  }
  console.log('\nDuplikat-Hinweise: '+issues.length);
  for(const i of visible.slice(0,limit)) console.log(i.kind+' '+i.a+' ↔ '+i.b+' · '+i.text+(i.kind.startsWith('near')?' / '+i.other+' ('+Math.round(i.score*100)+' %)':''));
}
if(values.check && issues.some(i=>i.kind==='exact'||i.kind==='id')) process.exitCode=1;
