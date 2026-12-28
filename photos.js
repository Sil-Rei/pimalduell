'use strict';
/* Echte Fotos von Wikimedia Commons. Der Server holt sie, die Browser der Spieler
   sprechen nie direkt mit Wikimedia. Nur frei lizenzierte Bilder mit Urheberangabe. */
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const cacheDir=process.env.PMD_PHOTO_CACHE_DIR||path.join(__dirname,'cache');
const agent=process.env.WIKIMEDIA_USER_AGENT||'PiMalDuell/2.0 (https://github.com/Sil-Rei/pimalduell; self-hosted quiz game)';
const WIDTH='960',MAX_BYTES=5_000_000;
// Wikimedia liefert Vorschaubilder inzwischen über thumb.wikimedia.org aus.
const HOSTS=new Set(['upload.wikimedia.org','thumb.wikimedia.org']);
const FREE=/^(?:CC|Creative Commons|Public domain|PD|GFDL|GPL|LGPL|FAL|OGL|Attribution|No restrictions|Copyrighted free use)/i;
// Artikel, deren Titelbild ein Logo, eine Flagge, eine Karte oder schlicht das Falsche ist.
const better={
  'Saarland':{file:'Saarschleife.jpg'},'Germany':{title:'Brandenburg Gate'},'Russia':{title:"Saint Basil's Cathedral"},'Vatican City':{title:"St. Peter's Basilica"},'Australia':{title:'Uluru'},
  'Panama Canal':{search:'Panama Canal locks ship'},'Lake Constance':{search:'Bodensee Lindau Hafen'},'Goal (sports)':{file:'Football goal 20050521.jpg'},
  'Cube':{title:'Dice'},'Compact disc':{file:'Compact Disc.jpg'},'Water':{file:'Glass of water.jpg'},'Flour':{search:'wheat flour bowl'},'American football field':{search:'American football stadium field aerial'},
  'iPhone (1st generation)':{file:'Original iPhone docked.jpg'},'Nintendo Switch':{file:'Nintendo-Switch-wJoyCons-BlRd-Standing-FL.jpg'},'Ultra-high-definition television':{title:'OLED'},'Television set':{title:'OLED'},
  'Lego':{file:'Lego Color Bricks.jpg'},'Lego brick':{file:'Lego Color Bricks.jpg'},'Lego minifigure':{search:'Lego minifigures'},'Pokémon':{search:'Pokémon trading cards'},'PlayStation (console)':{file:'PSX-Console-wController.jpg'},
  'Star Wars':{search:'Stormtrooper cosplay Star Wars'},'The Simpsons':{search:'Simpsons Springfield Universal Studios'},'Tetris':{search:'Tetris Game Boy'},'Harry Potter':{file:'Hogwarts Express.jpg'},'Wikipedia':{search:'Wikipedia Monument Słubice'},
  'Breaking Bad':{search:'Breaking Bad RV'},'League of Legends':{search:'League of Legends World Championship stage'},'Friends':{search:'Central Perk Friends set'},'The Lord of the Rings':{title:'Hobbiton Movie Set'},
  'The Office (American TV series)':{search:'Dunder Mifflin'},'Jurassic Park':{title:'Tyrannosaurus'},'Minecraft':{search:'Minecraft Creeper cosplay'},'Avatar (franchise)':{search:'Pandora World of Avatar'},
  'Icosahedron':{file:'Dice (typical role playing game dice).jpg'},'Counter-Strike 2':{search:'Counter-Strike tournament arena'},'1896 Summer Olympics':{search:'1896 Olympic marathon Spiridon Louis'},'Constantinople':{title:'Hagia Sophia'},
  '1 euro cent coin':{search:'Euro cent coins'},'Electric kettle':{search:'electric kettle'},'Channel Tunnel':{search:'Eurotunnel Shuttle train'},'Wheat flour':{search:'wheat flour bowl'},
};
const diagramFine=new Set(['Chromosome','Small intestine','Rib cage','Human tooth','Paper size']);
const plain=value=>String(value||'').replace(/<[^>]*>/g,' ').replace(/&(?:nbsp|amp|quot|apos|lt|gt|#0?39);/g,x=>({'&nbsp;':' ','&amp;':'&','&quot;':'"','&apos;':"'",'&#39;':"'",'&#039;':"'",'&lt;':'<','&gt;':'>'}[x])).replace(/\s+/g,' ').trim().slice(0,120);
async function request(url,ms){
  for(let attempt=0;;attempt++){
    const res=await fetch(url,{headers:{'User-Agent':agent},signal:AbortSignal.timeout(ms)});
    if((res.status===429||res.status>=500)&&attempt<2){await new Promise(r=>setTimeout(r,Math.min(6000,(Number(res.headers.get('retry-after'))||1.5*(attempt+1))*1000)));continue;}
    return res;
  }
}
async function api(params,domain){
  const u=new URL(`https://${domain}/w/api.php`);
  for(const [k,v] of Object.entries({action:'query',format:'json',formatversion:'2',redirects:'1',...params}))u.searchParams.set(k,v);
  const res=await request(u,8000);if(!res.ok)throw Error('Wikimedia '+res.status);return res.json();
}
const COMMONS='commons.wikimedia.org',WIKI='en.wikipedia.org';
const info={prop:'imageinfo',iiprop:'url|mime|extmetadata',iiurlwidth:WIDTH};
async function download(meta){
  if(!meta)return null;
  const md=meta.extmetadata||{},license=plain(md.LicenseShortName?.value),fileUrl=meta.descriptionurl||'';
  if(!FREE.test(license)||!/^https:\/\/(?:commons\.wikimedia\.org|en\.wikipedia\.org)\//i.test(fileUrl))return null;
  const source=new URL(meta.thumburl||meta.url);
  if(source.protocol!=='https:'||!HOSTS.has(source.hostname))return null;
  const res=await request(source,12000),mime=(res.headers.get('content-type')||'').split(';')[0];
  if(!res.ok||!/^image\/(?:jpeg|png|webp|gif)$/.test(mime))return null;
  const data=Buffer.from(await res.arrayBuffer());if(!data.length||data.length>MAX_BYTES)return null;
  return {src:`data:${mime};base64,${data.toString('base64')}`,author:plain(md.Artist?.value)||plain(md.Credit?.value)||'Wikimedia Commons',license,fileUrl};
}
async function fromFile(name){
  for(const domain of [COMMONS,WIKI]){
    const meta=(await api({titles:'File:'+name,...info},domain)).query?.pages?.[0]?.imageinfo?.[0];
    if(meta?.url){const photo=await download(meta);if(photo)return photo;}
  }
  return null;
}
async function fromSearch(text){
  const pages=(await api({generator:'search',gsrsearch:'filetype:bitmap '+text,gsrnamespace:'6',gsrlimit:'6',...info},COMMONS)).query?.pages||[];
  for(const page of pages.sort((a,b)=>(a.index||0)-(b.index||0))){const photo=await download(page.imageinfo?.[0]).catch(()=>null);if(photo)return photo;}
  return null;
}
async function fromArticle(title,allowDiagram){
  const name=(await api({prop:'pageimages',titles:title,piprop:'name',pilicense:'free'},WIKI)).query?.pages?.[0]?.pageimage;
  if(!name||!allowDiagram&&/\.(?:svg|gif|ogv|webm|tiff?)$/i.test(name))return null;
  return fromFile(name);
}
/* Bilder unter Links, die ihr selbst in personen.txt eingetragen habt. Führt der Link auf eine Seite statt auf ein Bild, zählt deren Vorschaubild. */
const why=new Map(),reason=link=>why.get(link)||'der Link liefert kein Bild',LINK_MAX=8_000_000;
const HOME=/^(?:localhost|.*\.local|0\.0\.0\.0|127\.|10\.|192\.168\.|169\.254\.|172\.(?:1[6-9]|2\d|3[01])\.|\[)/i;
const sniff=b=>b[0]===0xff&&b[1]===0xd8?'image/jpeg':b.subarray(1,4).toString('latin1')==='PNG'?'image/png':b.subarray(0,3).toString('latin1')==='GIF'?'image/gif':b.subarray(0,4).toString('latin1')==='RIFF'&&b.subarray(8,12).toString('latin1')==='WEBP'?'image/webp':null;
const unescapeHtml=s=>s.replace(/&amp;/g,'&').replace(/&#x2F;/gi,'/').replace(/&quot;/g,'"');
async function limited(res,max){const parts=[];let size=0;for await(const c of res.body){size+=c.length;if(size>max){why.set(res.asked,'das Bild ist größer als 8 MB');return null;}parts.push(c);}return Buffer.concat(parts);}
async function fromLink(link,depth=0,first=link){
  const fail=text=>{why.set(first,text);return null;};let url;try{url=new URL(link);}catch{return fail('der Link ist kaputt');}
  if(!/^https?:$/.test(url.protocol)||HOME.test(url.hostname))return fail('der Link zeigt nicht ins Internet');
  if(/(?:^|\.)google\.[a-z.]+$/i.test(url.hostname)&&url.searchParams.get('imgurl'))return depth<2?fromLink(url.searchParams.get('imgurl'),depth+1,first):null;
  let res;try{res=await fetch(url,{headers:{'User-Agent':/(?:^|\.)wiki[mp]edia\.org$/.test(url.hostname)?agent:'Mozilla/5.0 (compatible; '+agent+')',Accept:'image/webp,image/jpeg,image/png,text/html;q=.8,*/*;q=.5'},signal:AbortSignal.timeout(15000)});}catch(e){return fail(e.name==='TimeoutError'?'die Seite antwortet nicht':'die Seite ist nicht erreichbar');}
  if(!res.ok)return fail(res.status===404?'die Seite gibt es nicht (404)':res.status===403||res.status===401?'die Seite lässt keine Server an das Bild':'die Seite meldet Fehler '+res.status);
  res.asked=first;const data=await limited(res,LINK_MAX);if(!data)return null;const mime=sniff(data);
  if(mime)return {src:`data:${mime};base64,${data.toString('base64')}`,author:new URL(first).hostname.replace(/^www\./,''),license:'',fileUrl:first};
  if(depth||!/html/i.test(res.headers.get('content-type')||''))return fail('unter dem Link liegt kein jpg, png, webp oder gif');
  const html=data.toString('utf8').slice(0,600_000),tags=html.match(/<meta\b[^>]*>/gi)||[],tag=tags.find(m=>/["'](?:og:image(?::secure_url|:url)?|twitter:image(?::src)?)["']/i.test(m)&&/content\s*=\s*["'][^"']+["']/i.test(m)),found=tag?.match(/content\s*=\s*["']([^"']+)["']/i)?.[1];
  if(!found)return fail('das ist eine Seite ohne Vorschaubild, nimm den direkten Bildlink');
  return fromLink(new URL(unescapeHtml(found),res.url||url).href,depth+1,first);
}
const MIME={jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp'};
async function local(file){try{const data=await fs.promises.readFile(file);return {src:`data:${MIME[path.extname(file).slice(1).toLowerCase()]};base64,${data.toString('base64')}`,author:'Eigenes Bild',license:'',fileUrl:''};}catch{return null;}}
async function load(spec){
  if(process.env.PMD_IMAGES==='off')return null;
  if(spec.link)return fromLink(spec.link);
  if(spec.file){const p=await fromFile(spec.file).catch(()=>null);return p||(spec.title?fromArticle(spec.title,false):null);}
  const alt=better[spec.title];
  if(alt?.file){const p=await fromFile(alt.file).catch(()=>null);if(p)return p;}
  if(alt?.search){const p=await fromSearch(alt.search).catch(()=>null);if(p)return p;}
  return await fromArticle(alt?.title||spec.title,diagramFine.has(spec.title)).catch(()=>null)||await fromSearch(spec.title);
}
const memory=new Map();
const keyOf=spec=>'v2:'+(spec.link?'link:'+spec.link:spec.file?'file:'+spec.file:'title:'+spec.title);
function get(spec){
  if(!spec)return Promise.resolve(null);
  // Kennzeichen und Flaggen zeichnet der Server selbst.
  if(spec.svg)return Promise.resolve({src:'data:image/svg+xml;base64,'+Buffer.from(spec.svg()).toString('base64'),author:spec.credit,license:'',fileUrl:''});
  if(spec.local)return local(spec.local);
  const key=keyOf(spec),now=Date.now(),hit=memory.get(key);
  if(hit&&hit.expires>now)return hit.promise;
  const entry={expires:now+7*24*3600_000,promise:null};
  entry.promise=(async()=>{
    const file=path.join(cacheDir,crypto.createHash('sha256').update(key).digest('hex')+'.json');
    try{const stored=JSON.parse(await fs.promises.readFile(file,'utf8'));if(stored.expires>now&&stored.photo?.src)return stored.photo;}catch{}
    const photo=await load(spec).catch(()=>null);
    if(photo){try{await fs.promises.mkdir(cacheDir,{recursive:true});await fs.promises.writeFile(file,JSON.stringify({expires:now+60*24*3600_000,photo}));}catch{}}
    else entry.expires=Date.now()+60_000;
    return photo;
  })();
  if(memory.size>=120)memory.delete(memory.keys().next().value);
  memory.set(key,entry);return entry.promise;
}
// Lädt alle Bilder eines Duells im Hintergrund vor, in Spielreihenfolge, höchstens drei gleichzeitig.
function warm(specs){
  if(process.env.PMD_IMAGES==='off')return;
  const queue=[...specs];
  for(let i=0;i<3;i++)(async()=>{while(queue.length)await get(queue.shift()).catch(()=>null);})();
}
// Nach dem Prüfen liegt das Bild auf der Platte, im Arbeitsspeicher muss es nicht bleiben.
const forget=spec=>memory.delete(keyOf(spec));
module.exports={get,warm,reason,forget,sniff,enabled:()=>process.env.PMD_IMAGES!=='off'};
