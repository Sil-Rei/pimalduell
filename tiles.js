'use strict';
/* Kartenkacheln für den tiefen Zoom: Straßen, Häuser, Wald und Wasser aus OpenStreetMap (über OpenFreeMap), Höhen von Mapzen.
   Der Server holt sie, die Browser der Spieler sprechen nie direkt mit fremden Diensten. Bevor eine Kachel rausgeht,
   fliegen alle Ebenen und Felder mit Namen raus. So steht die Lösung auch nicht in den Rohdaten. */
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib');
const dir=path.join(process.env.PMD_PHOTO_CACHE_DIR||path.join(__dirname,'cache'),'karten');
const INDEX=process.env.PMD_TILE_INDEX||'https://tiles.openfreemap.org/planet';
const RELIEF=process.env.PMD_RELIEF_SOURCE||'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png';
const agent='PiMalDuell/2.0 (https://github.com/Sil-Rei/pimalduell; self-hosted quiz game)';
const MAX={map:14,relief:12},DAY=24*3600_000,MAX_BYTES=6_000_000,DISK=600_000_000;
const enabled=()=>process.env.PMD_MAPS!=='off';
/* ---------- Namen entfernen ---------- */
// Nur diese Ebenen und Felder dürfen durch. Orte, Straßennamen, Läden, Gipfel und Hausnummern stehen nicht auf der Liste.
const KEEP={water:['class','intermittent'],waterway:['class','intermittent','brunnel'],landcover:['class'],landuse:['class'],park:['class'],aeroway:['class'],building:[],transportation:['class','brunnel','ramp','service'],boundary:['admin_level','maritime','disputed']};
function varint(b,p){let v=0,m=1,x;do{x=b[p.i++];v+=(x&127)*m;m*=128;}while(x>127);return v;}
function* fields(b){const p={i:0};while(p.i<b.length){const start=p.i,tag=varint(b,p),wire=tag&7,no=tag>>>3;let from=p.i;if(wire===0)varint(b,p);else if(wire===2){const n=varint(b,p);from=p.i;p.i+=n;}else if(wire===5)p.i+=4;else if(wire===1)p.i+=8;else throw Error('Kachel unlesbar');if(p.i>b.length)throw Error('Kachel abgeschnitten');yield {no,wire,body:b.subarray(from,p.i),raw:b.subarray(start,p.i)};}}
const num=n=>{const out=[];while(n>127){out.push(n%128|128);n=Math.floor(n/128);}out.push(n);return out;};
const block=(no,body)=>Buffer.concat([Buffer.from([...num(no<<3|2),...num(body.length)]),body]);
function scrub(tile){
  const out=[];
  for(const layer of fields(tile)){
    if(layer.no!==3)continue;const all=[...fields(layer.body)],name=all.find(f=>f.no===1)?.body.toString(),keep=Object.hasOwn(KEEP,name)?KEEP[name]:null;if(!keep)continue;
    const keys=all.filter(f=>f.no===3).map(f=>f.body.toString()),values=all.filter(f=>f.no===4),newKeys=[],newValues=[],keyAt=new Map(),valueAt=new Map(),parts=[block(1,Buffer.from(name))];
    for(const f of all){
      if(f.no!==2)continue;const bits=[];
      for(const g of fields(f.body)){
        if(g.no===3||g.no===4)bits.push(g.raw);if(g.no!==2)continue;
        const p={i:0},tags=[];while(p.i<g.body.length){const k=varint(g.body,p),v=varint(g.body,p);if(!keep.includes(keys[k])||!values[v])continue;if(!keyAt.has(k)){keyAt.set(k,newKeys.length);newKeys.push(keys[k]);}if(!valueAt.has(v)){valueAt.set(v,newValues.length);newValues.push(values[v]);}tags.push(...num(keyAt.get(k)),...num(valueAt.get(v)));}
        if(tags.length)bits.push(block(2,Buffer.from(tags)));
      }
      parts.push(block(2,Buffer.concat(bits)));
    }
    newKeys.forEach(k=>parts.push(block(3,Buffer.from(k))));newValues.forEach(v=>parts.push(v.raw));
    all.filter(f=>f.no===5||f.no===15).forEach(f=>parts.push(f.raw));out.push(block(3,Buffer.concat(parts)));
  }
  return Buffer.concat(out);
}
/* ---------- Holen und merken ---------- */
let source=null,running=0,restUntil=0,writes=0;const queue=[],pending=new Map(),memory=new Map();
const slot=()=>new Promise(go=>{const run=()=>{running++;go();};running<8?run():queue.push(run);});
const free=()=>{running--;queue.shift()?.();};
async function template(){
  if(source&&source.until>Date.now())return source.url;
  if(/\{z\}/.test(INDEX))return INDEX;
  try{const res=await fetch(INDEX,{headers:{'User-Agent':agent},signal:AbortSignal.timeout(8000)});if(!res.ok)throw Error('Kartenverzeichnis '+res.status);const url=(await res.json()).tiles?.[0];if(!/^https:\/\/.*\{z\}/.test(url||''))throw Error('Kartenverzeichnis leer');source={url,until:Date.now()+DAY};}
  catch(e){if(!source)throw e;source.until=Date.now()+600_000;}   // Lieber der alte Pfad als gar keiner
  return source.url;
}
async function download(kind,z,x,y){
  await slot();
  try{
    const url=(kind==='map'?await template():RELIEF).replace('{z}',z).replace('{x}',x).replace('{y}',y),res=await fetch(url,{headers:{'User-Agent':agent},signal:AbortSignal.timeout(12000)});
    // Leere Kacheln gibt es mitten im Meer. Fehlt plötzlich alles, ist der Pfad veraltet, also lieber bald neu nachsehen.
    if(res.status===404||res.status===204){if(source&&source.until-Date.now()<23*3600_000)source=null;return Buffer.alloc(0);}
    if(!res.ok){if(kind==='map'&&res.status!==429)source=null;throw Error('Kachel '+res.status);}
    let data=Buffer.from(await res.arrayBuffer());if(data.length>MAX_BYTES)throw Error('Kachel zu groß');
    if(kind==='relief'){if(data.length&&data.readUInt32BE(0)!==0x89504e47)throw Error('Kein PNG');return data;}
    if(data[0]===0x1f&&data[1]===0x8b)data=zlib.gunzipSync(data,{maxOutputLength:MAX_BYTES*4});
    return zlib.gzipSync(scrub(data));
  }finally{free();}
}
// Hält den Zwischenspeicher auf der Platte unter 600 MB, die ältesten Kacheln gehen zuerst.
async function tidy(){
  try{const list=[];for(const n of await fs.promises.readdir(dir)){const s=await fs.promises.stat(path.join(dir,n));list.push([path.join(dir,n),s.mtimeMs,s.size]);}let sum=list.reduce((a,f)=>a+f[2],0);if(sum<DISK)return;list.sort((a,b)=>a[1]-b[1]);for(const [f,,size] of list){if(sum<DISK*.7)break;await fs.promises.unlink(f).catch(()=>{});sum-=size;}}catch{}
}
const valid=(kind,z,x,y)=>Object.hasOwn(MAX,kind)&&[z,x,y].every(Number.isInteger)&&z>=0&&z<=MAX[kind]&&x>=0&&y>=0&&x<2**z&&y<2**z;
/* Liefert den Inhalt, oder null, wenn die Karte gerade nicht erreichbar ist. Dann zeigt der Browser seine eingebaute Karte. */
function get(kind,z,x,y){
  const key=[kind,z,x,y].join('-'),hit=memory.get(key);if(hit){memory.delete(key);memory.set(key,hit);return Promise.resolve(hit);}
  if(pending.has(key))return pending.get(key);
  const job=(async()=>{
    const file=path.join(dir,key);let data=null;
    try{const s=await fs.promises.stat(file);if(Date.now()-s.mtimeMs<90*DAY)data=await fs.promises.readFile(file);}catch{}
    if(!data){
      if(Date.now()<restUntil)return null;
      try{data=await download(kind,z,x,y);}catch{restUntil=Date.now()+15_000;return null;}
      if(data.length)try{await fs.promises.mkdir(dir,{recursive:true});const part=file+'.'+process.pid+'.tmp';await fs.promises.writeFile(part,data);await fs.promises.rename(part,file);if(++writes%400===1)tidy();}catch{}
    }
    if(memory.size>=300)memory.delete(memory.keys().next().value);memory.set(key,data);return data;
  })().finally(()=>pending.delete(key));
  pending.set(key,job);return job;
}
async function serve(res,kind,z,x,y){
  const base={'X-Content-Type-Options':'nosniff'};
  if(!enabled()||!valid(kind,z,x,y)){res.writeHead(404,base);return res.end();}
  const data=await get(kind,z,x,y);if(!data){res.writeHead(503,{...base,'Cache-Control':'no-store'});return res.end();}
  if(!data.length){res.writeHead(204,{...base,'Cache-Control':'public, max-age=604800'});return res.end();}
  res.writeHead(200,{...base,'Content-Type':kind==='map'?'application/x-protobuf':'image/png',...(kind==='map'?{'Content-Encoding':'gzip'}:{}),'Content-Length':data.length,'Cache-Control':'public, max-age=604800'});res.end(data);
}
module.exports={serve,scrub,fields,enabled,valid};
