'use strict';
/* Wer ist das? Die Leute dafür bringt ihr selbst mit, im Ordner eigene-bilder/Wer ist das/:
   personen.txt mit einem Link pro Zeile, oder Bilddateien mit dem Namen als Dateinamen.
   Der Server prüft jeden Link vorab. Gespielt wird nur, was wirklich ein Bild liefert. */
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {norm}=require('./desk-questions'),{THEMES}=require('./themes'),photos=require('./photos');
const NAME='Wer ist das',FOLDER=path.join(process.env.PMD_PICTURES_DIR||path.join(__dirname,'eigene-bilder'),NAME),LIST=path.join(FOLDER,'personen.txt'),TEMPLATE=path.join(__dirname,'eigene-bilder',NAME,'personen-vorlage.txt');
const TYPES=/\.(?:jpe?g|png|webp)$/i,MAX_BYTES=8_000_000,MIN=5,RETRY=10*60_000;
/* Überschriften mit passender Kategorie in der Lobby. Alles andere passt zu jeder Auswahl. */
const TOPICS={Streamer:['stream','gaming','pop'],'YouTube und Social Media':['stream','pop'],Comedy:['pop','serien'],Fernsehen:['pop','serien','de'],Politik:['wissen','de'],Sport:['sport'],Musik:['pop'],Film:['filme','pop'],Weltberühmt:['wissen']};
const slug=name=>name.toLowerCase().replace(/[äöüß]/g,c=>({ä:'ae',ö:'oe',ü:'ue',ß:'ss'}[c])).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
/* „Angela Merkel; Mutti“: Der erste Name wird gezeigt, alle zählen, der Nachname allein auch. */
function person(text,hint,photo,key){
  const names=text.split(';').map(s=>s.replace(/_/g,' ').replace(/\s*\(\d+\)$/,'').trim()).filter(Boolean);if(!names.length)return null;
  const last=names[0].split(/\s+/),accept=[...new Set([...names,...(last.length>1&&/^(?![IVX]+$)\p{L}{3}/u.test(last.at(-1).replace(/['’.-]/g,''))?[last.at(-1)]:[])].map(norm).filter(a=>a.length>1))];if(!accept.length)return null;
  return {id:'who-'+crypto.createHash('sha256').update(key).digest('hex').slice(0,16),kind:'who',hint,answer:names[0],accept,voice:'who-'+slug(names[0]),themes:TOPICS[hint]||Object.keys(THEMES),photo};
}
function parse(text){
  const out=[],notes=[];let hint='';
  text.replace(/^\uFEFF/,'').split(/\r?\n/).forEach((raw,i)=>{
    const line=raw.trim();if(!line||line.startsWith('#'))return;const head=line.match(/^\[(.+)\]$/);if(head){hint=head[1].trim();return;}
    const at=line.indexOf('='),names=(at<0?line:line.slice(0,at)).trim(),links=at<0?[]:line.slice(at+1).trim().split(/\s+/).filter(Boolean);
    if(!links.length){out.push({names,hint,link:null});return;}
    for(const link of links)if(/^https?:\/\/[^\s/]+/i.test(link))out.push({names,hint,link});else notes.push(`Zeile ${i+1}: „${link.slice(0,60)}“ ist kein Link. Er muss mit https:// anfangen.`);
  });
  return {out,notes};
}
// Der Windows-Editor speichert manchmal nicht als UTF-8. Dann stimmen sonst die Umlaute nicht.
const readText=file=>{const b=fs.readFileSync(file);try{return new TextDecoder('utf-8',{fatal:true}).decode(b);}catch{return new TextDecoder('windows-1252').decode(b);}};
function files(){
  const found=[],read=(dir,hint)=>{
    let list;try{list=fs.readdirSync(dir,{withFileTypes:true});}catch{return;}
    for(const e of list){
      const file=path.join(dir,e.name);if(e.name.startsWith('.'))continue;if(e.isDirectory()){if(!hint)read(file,e.name);continue;}
      if(!e.isFile()||!TYPES.test(e.name))continue;let size=0;try{size=fs.statSync(file).size;}catch{}if(!size||size>MAX_BYTES)continue;
      const p=person(e.name.replace(TYPES,''),hint,{local:file},file);if(p)found.push(p);
    }
  };read(FOLDER,'');return found;
}
const status=new Map();let seen='',linked=[],notes=[],looked=0,running=false,report=()=>{};
/* Lädt neue Links einmal in den Zwischenspeicher. Was klappt, ist ab dann im Spiel. */
async function verify(){
  if(running||!photos.enabled())return;running=true;
  const now=Date.now(),open=linked.filter(p=>{const s=status.get(p.photo.link);return !s||!s.ok&&now-s.at>RETRY;}),total=open.length;
  await Promise.all([0,1,2].map(async()=>{while(open.length){const p=open.shift(),link=p.photo.link;let ok=false;try{ok=Boolean(await photos.get(p.photo));photos.forget(p.photo);}catch{}status.set(link,{ok,at:Date.now(),why:ok?'':photos.reason(link)});}}));
  running=false;if(total)report();
}
function refresh(){
  const now=Date.now();if(now-looked<1500)return;looked=now;
  try{const s=fs.statSync(LIST),mark=s.mtimeMs+':'+s.size;if(mark!==seen){seen=mark;const r=parse(readText(LIST));notes=r.notes;linked=r.out.filter(x=>x.link).map(x=>person(x.names,x.hint,{link:x.link},x.link)).filter(Boolean);}}catch{seen='';linked=[];notes=[];}
  verify().catch(()=>{running=false;});
}
function ready(){refresh();return [...linked.filter(p=>status.get(p.photo.link)?.ok),...files()];}
const broken=()=>linked.filter(p=>status.get(p.photo.link)?.ok===false).map(p=>({name:p.answer,link:p.photo.link,why:status.get(p.photo.link).why}));
/* Beim Start: Liste anlegen, falls es noch keine gibt, Links prüfen und in der Konsole Bescheid sagen. */
function init(say=console.log){
  try{if(!fs.existsSync(LIST)&&fs.existsSync(FOLDER)&&fs.existsSync(TEMPLATE))fs.copyFileSync(TEMPLATE,LIST);}catch{}
  report=()=>{const n=ready().length,bad=broken();say(`Wer ist das?: ${n} ${n===1?'Foto':'Fotos'} bereit${n<MIN?`, ab ${MIN} ist das Spiel dabei`:''}`);for(const b of bad)say(`  geht nicht: ${b.name}, ${b.why}\n              ${b.link}`);for(const x of notes)say('  '+x);};
  looked=0;refresh();if(!linked.length)report();
  setInterval(refresh,4000).unref();        // Gespeicherte Änderungen fallen auch ohne laufendes Spiel auf
}
// ---------- Für die Seite /fotos ----------
const same=(a,b)=>a.toLowerCase().replace(/\s+/g,' ').trim()===b.toLowerCase().replace(/\s+/g,' ').trim();
const again=()=>{seen='';looked=0;refresh();};
/* Alle Leute der Liste in ihrer Reihenfolge, dazu alle Bilddateien, auch von Leuten, die nicht in der Liste stehen. */
function roster(){
  again();let list=[];try{list=parse(readText(LIST)).out;}catch{}
  const all=[],by=new Map(),entry=(names,hint)=>{const name=names.split(';')[0].trim(),key=slug(name)||name;let e=by.get(key);if(!e){e={names,name,hint,photos:[]};by.set(key,e);all.push(e);}return e;};
  for(const x of list){const p=person(x.names,x.hint,{},x.names);if(!p)continue;const e=entry(x.names,x.hint);if(x.link){const s=status.get(x.link);e.photos.push({id:person(x.names,x.hint,{},x.link).id,kind:'link',ok:s?.ok??null,why:s?.why||''});}}
  for(const f of files())entry(f.answer,f.hint).photos.push({id:f.id,kind:'file',ok:true,why:''});
  return all;
}
const photoOf=id=>linked.find(p=>p.id===id)||files().find(p=>p.id===id)||null;
/* Ändert genau eine Zeile von personen.txt, alles andere bleibt Zeichen für Zeichen stehen. */
function edit(change){
  let text;try{text=readText(LIST);}catch{text=readText(TEMPLATE);}
  const eol=text.includes('\r\n')?'\r\n':'\n',lines=text.split(/\r?\n/);let hint='';
  const rows=lines.map((raw,i)=>{const line=raw.trim(),head=line.match(/^\[(.+)\]$/);if(head)hint=head[1].trim();const at=line.indexOf('=');return {i,hint,head:Boolean(head),names:!line||line.startsWith('#')||head?null:(at<0?line:line.slice(0,at)).trim(),links:at<0||line.startsWith('#')?[]:line.slice(at+1).trim().split(/\s+/).filter(Boolean)};});
  change(lines,rows);fs.mkdirSync(FOLDER,{recursive:true});fs.writeFileSync(LIST,lines.join(eol));again();
}
const write=(names,links)=>names+' ='+(links.length?' '+links.join(' '):'');
function put(lines,rows,names,hint,links){
  const last=rows.filter(r=>r.hint===hint&&(r.names||r.head)).at(-1);
  if(last)lines.splice(last.i+1,0,write(names,links));else{while(lines.length&&!lines.at(-1).trim())lines.pop();lines.push('','['+hint+']',write(names,links),'');}
}
const clean=(s,max)=>String(s||'').replace(/[\u0000-\u001f=\[\]#]/g,' ').replace(/\s+/g,' ').trim().slice(0,max);
function add(names,hint){
  names=clean(names,120);hint=clean(hint,40)||'Leute';if(!person(names,hint,{},names))throw Object.assign(new Error('Schreib einen Namen rein.'),{status:400});
  const key=slug(names.split(';')[0]);if(roster().some(e=>slug(e.name)===key))throw Object.assign(new Error('Den Namen gibt es schon.'),{status:409});
  edit((lines,rows)=>put(lines,rows,names,hint,[]));
}
const known=name=>{const e=roster().find(x=>x.name===String(name||''));if(!e)throw Object.assign(new Error('Den Namen gibt es in der Liste nicht mehr. Lade die Seite neu.'),{status:404});return e;};
/* Ein Link kommt erst in die Liste, wenn er wirklich ein Bild geliefert hat. */
async function saveLink(name,link){
  const e=known(name);link=String(link||'').trim();
  if(!/^https?:\/\/[^\s/]+\S*$/i.test(link)||link.length>4000)throw Object.assign(new Error('Das ist kein Link. Er muss mit https:// anfangen.'),{status:400});
  if(!photos.enabled())throw Object.assign(new Error('Der Server lädt gerade keine Bilder aus dem Netz. Kopier das Bild selbst und füg es ein.'),{status:400});
  const spec={link},got=await photos.get(spec).catch(()=>null);photos.forget(spec);if(!got)throw Object.assign(new Error('Geht nicht: '+photos.reason(link)+'.'),{status:422});
  status.set(link,{ok:true,at:Date.now(),why:''});
  edit((lines,rows)=>{const r=rows.find(x=>x.names&&same(x.names.split(';')[0],e.name));if(!r)put(lines,rows,e.names,e.hint,[link]);else if(!r.links.includes(link))lines[r.i]=write(r.names,[...r.links,link]);});
}
const fileName=s=>s.replace(/[<>:"\/\\|?*\u0000-\u001f]/g,'').replace(/^[.\s]+|[.\s]+$/g,'').slice(0,120);
function saveImage(name,data){
  const e=known(name),buf=Buffer.from(String(data||'').replace(/^data:[^,]*,/,''),'base64'),mime=photos.sniff(buf),ext={'image/jpeg':'.jpg','image/png':'.png','image/webp':'.webp'}[mime];
  if(!ext)throw Object.assign(new Error('Das ist kein Bild, mit dem ich was anfangen kann. Nimm jpg, png oder webp.'),{status:400});if(buf.length>MAX_BYTES)throw Object.assign(new Error('Das Bild ist größer als 8 MB.'),{status:413});
  const dir=path.join(FOLDER,fileName(e.hint)||'Leute'),base=fileName(e.names);fs.mkdirSync(dir,{recursive:true});
  const taken=new Set(fs.readdirSync(dir).map(f=>f.replace(TYPES,'').toLowerCase()));let n=base;for(let i=2;taken.has(n.toLowerCase());i++)n=`${base} (${i})`;
  fs.writeFileSync(path.join(dir,n+ext),buf);
}
/* Dateien werden nicht gelöscht, sie wandern in den Unterordner .entfernt. */
function remove(id){
  const p=photoOf(String(id||''));if(!p)return;
  if(p.photo.local){const bin=path.join(FOLDER,'.entfernt');fs.mkdirSync(bin,{recursive:true});fs.renameSync(p.photo.local,path.join(bin,Date.now()+' '+path.basename(p.photo.local)));return;}
  edit((lines,rows)=>{for(const r of rows)if(r.names&&r.links.includes(p.photo.link)&&same(r.names.split(';')[0],p.answer))lines[r.i]=write(r.names,r.links.filter(l=>l!==p.photo.link));});
}
const template=()=>{try{return parse(readText(TEMPLATE)).out.map(x=>x.names.split(';')[0].trim());}catch{return [];}};
module.exports={ready,init,parse,person,broken,template,slug,verify,roster,photoOf,add,saveLink,saveImage,remove,NAME,MIN,get notes(){return notes;},reset(){seen='';looked=0;}};
