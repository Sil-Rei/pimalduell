const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const allQuestions = require('./questions');
const geo = require('./geo-questions');
const sorting = require('./sort-questions');
// Only rounds with a hand-picked visual subject are dealt. Keep the older,
// abstract questions in the catalogue for possible future game modes.
const eligible = q => Boolean(q.imageTitle) && q.category!=='Kuriose Weltrekorde' && !/guinness|weltrekord|rekordversuch|rekordfahrt|hochsprung-rekord|robert wadlow|chir[oó]n-prototyp/i.test(q.prompt);
const bank = allQuestions.filter(eligible);
const bankById = new Map(bank.map(q=>[q.id,q]));
const measurement = q => /^(?:Tonnen|kg|Gramm|Meter|cm|mm|km|km²|m²|m³|Liter|ml|Zoll|Yards|Millionen km|Erdmassen)$/i.test(q.unit);
const kind = q => q.unit==='km/h'||q.category==='Geschwindigkeit'?'speed':measurement(q)?'physical':'other';

const PORT = Number(process.env.PORT || 8080);
const ROUND_MS = 60_000;
const SORT_MS = 35_000;
const REVEAL_MS = 18_000;
const rooms = new Map();
const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const token = () => crypto.randomBytes(24).toString('base64url');
const cleanName = v => typeof v === 'string' ? v.trim().replace(/\s+/g, ' ').slice(0, 20) : '';
const validRounds = n => [5, 10, 15, 20].includes(Number(n)) ? Number(n) : 10;
const validMode = m => ['mix','estimate','map','sort'].includes(m) ? m : 'mix';
const publicDir = path.join(__dirname, 'public');

function roomCode() {
  let code;
  do { code = Array.from({length: 5}, () => alphabet[crypto.randomInt(alphabet.length)]).join(''); } while (rooms.has(code));
  return code;
}
function player(name) { return { id: token(), name, score: 0, streak: 0, bestStreak: 0, lastSeen: Date.now() }; }
function shuffled(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = crypto.randomInt(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
function questionsFor(room) {
  const mapCount=room.mode==='map'?room.total:room.mode==='mix'?Math.max(1,Math.round(room.total*.25)):0;
  const sortCount=room.mode==='sort'?room.total:room.mode==='mix'?Math.max(1,Math.round(room.total*.25)):0;
  const numericCount=room.total-mapCount-sortCount;
  let fresh = bank.filter(q => !room.used.has(q.id));
  if (fresh.length < numericCount) { bank.forEach(q=>room.used.delete(q.id)); fresh = bank; }
  const picked = [], categories = new Map(), subjects = new Set();
  // About 70% dimensions/weights, 20% speed, 10% other estimates.
  // Short matches still get at least four physical questions and one speed question.
  const physicalCount=Math.round(numericCount*.7),speedCount=Math.max(1,Math.round(numericCount*.2));
  const slots = shuffled(Array.from({length:numericCount},(_,i)=>i<physicalCount?'physical':i<physicalCount+speedCount?'speed':'other'));
  for (const slot of slots) {
    let candidates = fresh.filter(q=>kind(q)===slot);
    if (!candidates.length) candidates = fresh;
    const newSubjects = candidates.filter(q=>!subjects.has(q.imageTitle));
    if (newSubjects.length) candidates = newSubjects;
    const smallest = Math.min(...candidates.map(q=>categories.get(q.category)||0));
    candidates = candidates.filter(q=>(categories.get(q.category)||0)===smallest);
    const q = candidates[crypto.randomInt(candidates.length)];
    picked.push(q); subjects.add(q.imageTitle); categories.set(q.category,(categories.get(q.category)||0)+1);
    fresh = fresh.filter(other=>other.id!==q.id);
  }
  let geoFresh=geo.questions.filter(q=>!room.used.has(q.id));
  if(geoFresh.length<mapCount){geo.questions.forEach(q=>room.used.delete(q.id));geoFresh=[...geo.questions];}
  const regionCounts={};
  for(let i=0;i<mapCount;i++){
    const fewest=Math.min(...geoFresh.map(q=>regionCounts[q.region]||0));
    const candidates=geoFresh.filter(q=>(regionCounts[q.region]||0)===fewest);
    const q=candidates[crypto.randomInt(candidates.length)];picked.push(q);regionCounts[q.region]=(regionCounts[q.region]||0)+1;
    geoFresh=geoFresh.filter(g=>g.id!==q.id);
  }
  let sortFresh=sorting.questions.filter(q=>!room.used.has(q.id));
  if(sortFresh.length<sortCount){sorting.questions.forEach(q=>room.used.delete(q.id));sortFresh=[...sorting.questions];}
  const groupCounts={};
  for(let i=0;i<sortCount;i++){
    const fewest=Math.min(...sortFresh.map(q=>groupCounts[q.group]||0));
    const candidates=sortFresh.filter(q=>(groupCounts[q.group]||0)===fewest);
    const q=candidates[crypto.randomInt(candidates.length)];picked.push(q);groupCounts[q.group]=(groupCounts[q.group]||0)+1;
    sortFresh=sortFresh.filter(g=>g.id!==q.id);
  }
  return shuffled(picked);
}
function start(room) {
  room.questions = questionsFor(room); room.history = []; room.roundIndex = -1;
  room.players.forEach(p => { p.score = 0; p.streak = 0; p.bestStreak = 0; });
  nextRound(room);
}
function nextRound(room) {
  if (room.roundIndex + 1 >= room.total) { room.phase = 'finished'; room.deadline = 0; room.ready = new Set(); return; }
  room.roundIndex++; room.phase = 'guess';
  const current=room.questions[room.roundIndex];
  room.roundMs=current.type==='sort'?SORT_MS:ROUND_MS;
  room.deadline = Date.now() + room.roundMs + (room.televised ? (room.roundIndex===0?4600:1050) : 0);
  room.sortItems=null;
  if(current.type==='sort'){
    // Everyone gets the same scrambled selection, never an almost-solved order.
    let order,error;
    do {order=shuffled(current.items);error=sorting.inversions(order.map(x=>x.id),current.answer);} while(error<3||error>7);
    room.sortItems=order;
  }
  room.guesses = new Map(); room.ready = new Set(); room.result = null;
  room.used.add(room.questions[room.roundIndex].id);
  // Warm the next picture while players are estimating; the countdown and
  // gameplay remain independent of the image service.
  if(process.env.PMD_IMAGES!=='off'){
    for (const q of room.questions.slice(room.roundIndex,room.roundIndex+2)) if(q.imageTitle)getPhoto(q.imageTitle);
  }
}
function reveal(room) {
  if (room.phase !== 'guess') return;
  const q = room.questions[room.roundIndex];
  const isMap=q.type==='map',isSort=q.type==='sort';
  const entries = room.players.map(p => {
    const guess = room.guesses.get(p.id) ?? null;
    const error=guess===null?null:isMap?geo.distance(guess,q.answer):isSort?sorting.inversions(guess,q.answer):Math.abs(guess-q.answer);
    return { name:p.name, guess, error, won:false, accuracy:error===null?0:Math.max(0,100*(1-error/(isMap?geo.scale[q.region]:isSort?sorting.PAIRS:q.answer))) };
  });
  const errors = entries.map(e => e.error === null ? Infinity : e.error);
  const best = Math.min(...errors);
  entries.forEach((e, i) => {
    e.won = Number.isFinite(best) && Math.abs(errors[i] - best) <= (isMap?0.001:Math.max(1e-10, Math.abs(best) * 1e-12));
    const p = room.players[i];
    if (e.won) { p.score++; p.streak++; p.bestStreak = Math.max(p.bestStreak, p.streak); } else p.streak = 0;
  });
  room.result = { type:q.type||'estimate', question:q.prompt, answer:q.answer, unit:q.unit, note:q.note, category:q.category, ...(isMap?{region:q.region,place:q.place}:isSort?{items:q.items,low:q.low,high:q.high,pairs:sorting.PAIRS}:{photoId:q.id,imageTitle:q.imageTitle}), entries };
  room.history.push(room.result); room.phase = 'reveal'; room.deadline = Date.now() + REVEAL_MS; room.ready = new Set();
}
function advance(room) {
  if (room.phase === 'guess' && (Date.now() >= room.deadline || room.guesses.size === 2)) reveal(room);
  if (room.phase === 'reveal' && (Date.now() >= room.deadline || room.ready.size === 2)) nextRound(room);
}
function snapshot(room, p) {
  advance(room);
  const idx = room.players.indexOf(p);
  const q = room.questions?.[room.roundIndex];
  return { code: room.code, me: idx, host: idx === 0, phase: room.phase, round: room.roundIndex + 1, total: room.total, now: Date.now(), deadline: room.deadline || 0,
    players: room.players.map(other => ({name: other.name, score: other.score, streak: other.streak, bestStreak: other.bestStreak, online: Date.now() - other.lastSeen < 5000, locked: room.guesses?.has(other.id) || false, ready: room.ready?.has(other.id) || false})),
    mode: room.mode, roundMs:room.roundMs||ROUND_MS,
    question: room.phase === 'guess' && q ? {prompt:q.prompt,unit:q.unit,category:q.category,type:q.type||'estimate',...(q.type==='map'?{region:q.region}:q.type==='sort'?{items:room.sortItems.map(sorting.publicItem),low:q.low,high:q.high}:{photoId:q.id,imageTitle:q.imageTitle})} : null,
    myGuess: room.phase === 'guess' ? (room.guesses.get(p.id) ?? null) : null,
    result: room.phase === 'reveal' ? room.result : null,
    history: room.phase === 'finished' ? room.history : undefined,
    pool: bank.length,
    geoPool: geo.questions.length,
    sortPool: sorting.questions.length,
  };
}
function reply(res, status, data) { res.writeHead(status, {'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}); res.end(JSON.stringify(data)); }
async function body(req) {
  let str = '';
  for await (const chunk of req) { str += chunk; if (str.length > 8192) throw Object.assign(new Error('Anfrage zu groß.'), {status:413}); }
  try { return JSON.parse(str || '{}'); } catch { throw Object.assign(new Error('Ungültige Anfrage.'), {status:400}); }
}
function fail(message, status = 400) { throw Object.assign(new Error(message), {status}); }
function auth(code, id) {
  const room = rooms.get(String(code || '').toUpperCase());
  if (!room) fail('Diesen Raum gibt es nicht mehr.', 404);
  const p = room.players.find(p => p.id === id);
  if (!p) fail('Dein Platz in diesem Raum ist nicht verfügbar.', 403);
  p.lastSeen = Date.now(); room.touched = Date.now(); advance(room);
  return [room,p];
}
const routes = new Set(['create','join','state','settings','start','guess','next','rematch','leave']);
const assets = {'/':'index.html','/index.html':'index.html','/app.js':'app.js','/show.js':'show.js','/stage-audio.js':'stage-audio.js','/crowd.js':'crowd.js','/style.css':'style.css','/studio.css':'studio.css','/icon.svg':'icon.svg'};
assets['/geo-map.js']='geo-map.js';assets['/arena.css']='arena.css';
assets['/sort-game.js']='sort-game.js';assets['/sort.css']='sort.css';
for(const name of ['countries-50m.json','rivers-50m.json','relief-50m.webp','world-110m.json','arena.png','crowd.png'])assets['/media/'+name]='media/'+name;
for(const name of ['studio.png','atlas-a.png','atlas-b.png','atlas-c.png','atlas-d.png','applause.wav','boo.wav','gasp.wav','drumroll.wav','fanfare.wav'])assets['/media/'+name]='media/'+name;
for(const name of ['cast.js','three.js','tv.css','stage.js','controls.js','broadcast.css','media/anton.woff2','media/montserrat.woff2'])assets['/'+name]=name;
for(const name of ['theme','pulse','fly','crash','chute','lock','splat','sweep','point','victory']){
  assets['/media/'+name+'.mp3']='media/'+name+'.mp3';
}
for(const name of fs.readdirSync(path.join(publicDir,'media','stimmen'))){
  if(/^take-\d+\.mp3$/.test(name))assets['/media/stimmen/'+name]='media/stimmen/'+name;
}
const types = {'.webp':'image/webp','.woff2':'font/woff2','.mp3':'audio/mpeg','.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.wav':'audio/wav','.json':'application/json; charset=utf-8'};
// Images are fetched by the NAS, not by players' browsers. Only the curated
// article title leaves the NAS. Never forward cookies, user names or room IDs.
const photoCache = new Map();
const cacheDir = process.env.PMD_PHOTO_CACHE_DIR||null;
const imageFetchOptions = {headers:{'User-Agent':process.env.WIKIMEDIA_USER_AGENT||'PiMalDuell/1.1 (local self-hosted educational estimation game)'},signal:null};
async function wikiJson(params,domain='en.wikipedia.org') {
  const u = new URL(`https://${domain}/w/api.php`);
  for (const [k,v] of Object.entries({action:'query',format:'json',formatversion:'2',...params})) u.searchParams.set(k,v);
  const res=await fetch(u,{...imageFetchOptions,signal:AbortSignal.timeout(5500)});
  if(!res.ok) throw new Error(`Wikimedia ${res.status}`);
  return res.json();
}
const fallbackArticles={ 'Lego brick':'Lego','Lego minifigure':'Lego','Table tennis ball':'Table tennis','Ice cream scoop':'Ice cream','Giant pumpkin':'Pumpkin','Saint Peter\'s Bell':'Cologne Cathedral','Ostrich egg':'Ostrich','Football (ball)':'Football (association football)','1 euro coin':'Euro coins','2 euro coin':'Euro coins','1 euro cent coin':'Euro coins','Ice pop':'Ice cream','Counter-Strike 2':'Counter-Strike','Dice':'Dice','Ice cream cone':'Ice cream','Paper':'Paper size','Titanic':'RMS Titanic' };
const plain = value => String(value||'').replace(/<[^>]*>/g,' ').replace(/&(?:nbsp|amp|quot|apos|lt|gt);/g,x=>({'&nbsp;':' ','&amp;':'&','&quot;':'"','&apos;':"'",'&lt;':'<','&gt;':'>'}[x])).replace(/\s+/g,' ').trim().slice(0,200);
async function photoFrom(sourceUrl,meta) {
  if(!sourceUrl||!meta)return null;
  const source=new URL(sourceUrl);
  if(source.protocol!=='https:'||source.hostname!=='upload.wikimedia.org') return null;
  const md=meta.extmetadata||{}, license=plain(md.LicenseShortName?.value), author=plain(md.Artist?.value)||plain(md.Credit?.value);
  if(!license||!/^(?:CC BY|CC0|Public domain|PD|GFDL|Creative Commons)/i.test(license))return null;
  const credit=author||'Wikimedia Commons';
  const description=meta.descriptionurl||'';const fileUrl=/^https:\/\/(?:commons\.wikimedia\.org|en\.wikipedia\.org)\//i.test(description)?description:null;
  if(!fileUrl)return null;
  const res=await fetch(source,{...imageFetchOptions,signal:AbortSignal.timeout(6500)});
  const mime=(res.headers.get('content-type')||'').split(';')[0];
  if(!res.ok||!/^image\/(?:jpeg|png|webp|gif)$/.test(mime)||Number(res.headers.get('content-length'))>1_500_000)return null;
  const buffer=Buffer.from(await res.arrayBuffer());if(buffer.length>1_500_000)return null;
  return {src:`data:${mime};base64,${buffer.toString('base64')}`,author:credit,license,fileUrl};
}
async function loadPhoto(subject) {
  if(process.env.PMD_IMAGES==='off') return null;
  const getPage=async title=>(await wikiJson({prop:'pageimages',titles:title,redirects:'1',piprop:'thumbnail|name',pilicense:'free',pithumbsize:'720'})).query?.pages?.[0];
  let page=await getPage(subject);
  if(!page?.pageimage||!page?.thumbnail?.source) { const alt=fallbackArticles[subject]; if(alt&&alt!==subject)page=await getPage(alt); }
  if(page?.pageimage&&page?.thumbnail?.source){
    // The free-only flag excludes fair-use images. Confirm usable licensing and
    // retrieve photographer/creator attribution from the original file page.
    const fileParams={titles:`File:${page.pageimage}`,prop:'imageinfo',iiprop:'url|extmetadata',redirects:'1'};
    let meta=(await wikiJson(fileParams)).query?.pages?.[0]?.imageinfo?.[0];
    if(!meta?.extmetadata?.LicenseShortName)meta=(await wikiJson(fileParams,'commons.wikimedia.org')).query?.pages?.[0]?.imageinfo?.[0];
    const image=await photoFrom(page.thumbnail.source,meta).catch(()=>null);if(image)return image;
  }
  // Some pages have no free lead thumbnail. Try a tightly bounded image-file
  // search for the curated subject on Commons instead of displaying no photo.
  const matches=(await wikiJson({generator:'search',gsrsearch:subject,gsrnamespace:'6',gsrlimit:'4',prop:'imageinfo',iiprop:'url|extmetadata',iiurlwidth:'720'},'commons.wikimedia.org')).query?.pages||[];
  for(const match of matches.sort((a,b)=>(a.index||0)-(b.index||0))){
    const meta=match.imageinfo?.[0];const image=await photoFrom(meta?.thumburl||meta?.url,meta).catch(()=>null);if(image)return image;
  }
  return null;
}
function getPhoto(subject) {
  const now=Date.now(), cached=photoCache.get(subject);
  if(cached&&cached.expires>now)return cached.promise;
  const entry={expires:now+7*24*3600_000,promise:null};
  entry.promise=(async()=>{
    const file=cacheDir?path.join(cacheDir,crypto.createHash('sha256').update(subject).digest('hex')+'.json'):null;
    if(file){try{const stored=JSON.parse(await fs.promises.readFile(file,'utf8'));if(stored.expires>now&&stored.photo?.src&&stored.photo.license&&stored.photo.fileUrl)return stored.photo;}catch{}}
    const photo=await loadPhoto(subject).catch(()=>null);
    if(photo&&file){try{await fs.promises.mkdir(cacheDir,{recursive:true});await fs.promises.writeFile(file,JSON.stringify({expires:now+30*24*3600_000,photo}));}catch{}}
    if(!photo)entry.expires=Date.now()+5*60_000;
    return photo;
  })();
  if(photoCache.size>=140)photoCache.delete(photoCache.keys().next().value);
  photoCache.set(subject,entry);return entry.promise;
}
const createRate = new Map();
function limitCreation(req) {
  const key = req.socket.remoteAddress, now = Date.now();
  const list = (createRate.get(key) || []).filter(t => now - t < 60_000);
  if (list.length >= 30 || rooms.size >= 1000) fail('Gerade sind zu viele Räume offen. Versuch es gleich nochmal.',429);
  createRate.set(key, [...list, now]);
}
const server = http.createServer(async (req,res) => {
  try {
    const u = new URL(req.url,'http://localhost');
    if (req.method === 'GET' && u.pathname === '/health') return reply(res,200,{ok:true,questions:bank.length,geoQuestions:geo.questions.length,sortQuestions:sorting.questions.length,rooms:rooms.size,speedQuestions:bank.filter(q=>kind(q)==='speed').length,sounds:['applause','boo','gasp','drumroll','fanfare'].filter(name=>fs.existsSync(path.join(publicDir,'media',name+'.wav')))});
    if (req.method==='GET' && /^\/api\/photo\/\d+$/.test(u.pathname)) {
      const q=bankById.get(Number(u.pathname.split('/').at(-1)));
      if(!q)return reply(res,404,{error:'Bild nicht gefunden.'});
      if(![...rooms.values()].some(room=>{const current=room.questions?.[room.roundIndex];return (room.phase==='guess'||room.phase==='reveal')&&(current?.id===q.id||current?.type==='sort'&&current.items.some(item=>item.photoId===q.id))}))return reply(res,404,{error:'Kein aktuelles Rundenbild.'});
      return reply(res,200,{photo:await getPhoto(q.imageTitle)});
    }
    if (req.method === 'GET' && assets[u.pathname]) {
      const file = path.join(publicDir, assets[u.pathname]);
      if(!fs.existsSync(file))return reply(res,404,{error:'Datei nicht verfügbar'});
      res.writeHead(200,{'Content-Type':types[path.extname(file)],'Content-Length':fs.statSync(file).size,'Cache-Control':u.pathname.startsWith('/media/')?'public, max-age=86400':'no-cache','X-Content-Type-Options':'nosniff'});
      return fs.createReadStream(file).pipe(res);
    }
    const action = u.pathname.startsWith('/api/') ? u.pathname.slice(5) : '';
    if (!routes.has(action) || req.method !== 'POST') return reply(res,404,{error:'Nicht gefunden.'});
    const b = await body(req);
    if (action === 'create') {
      const name = cleanName(b.name); if (!name) fail('Gib dir einen Namen.'); limitCreation(req);
      const code = roomCode(), p = player(name);
      const room = {code,players:[p],phase:'lobby',roundIndex:-1,total:validRounds(b.total),mode:validMode(b.mode),deadline:0,used:new Set(),touched:Date.now(),ready:new Set()};
      rooms.set(code,room); return reply(res,200,{token:p.id,state:snapshot(room,p)});
    }
    if (action === 'join') {
      const code = String(b.code || '').trim().toUpperCase(), name = cleanName(b.name), room = rooms.get(code);
      if (!room) fail('Raum nicht gefunden. Prüfe den Code.',404);
      if (!name) fail('Gib dir einen Namen.');
      if (room.players.length >= 2 || room.phase !== 'lobby') fail('Der Raum ist schon voll.',409);
      if (room.players.some(p => p.name.toLocaleLowerCase('de') === name.toLocaleLowerCase('de'))) fail('Ihr braucht unterschiedliche Namen.');
      const p = player(name); room.players.push(p); room.touched = Date.now(); return reply(res,200,{token:p.id,state:snapshot(room,p)});
    }
    const [room,p] = auth(b.code,b.token);
    if (action === 'settings') {
      if (room.players[0] !== p || room.phase !== 'lobby') fail('Nur der Host kann das einstellen.');
      if(b.total!==undefined)room.total=validRounds(b.total);
      if(b.mode!==undefined)room.mode=validMode(b.mode);
    }
    if (action === 'start') {
      if (room.phase !== 'lobby' || room.players[0] !== p || room.players.length !== 2) fail('Wartet, bis ihr zu zweit seid.');
      room.televised=b.televised===true;
      start(room);
    }
    if (action === 'guess') {
      if (room.phase !== 'guess' || b.round !== room.roundIndex + 1) fail('Diese Runde ist vorbei.',409);
      if (room.guesses.has(p.id)) fail('Dein Tipp ist bereits eingeloggt.',409);
      const q=room.questions[room.roundIndex];
      if(q.type==='map'){
        if(!geo.validGuess(b.guess,q.region))fail('Setze einen gültigen Pin innerhalb der Karte.');
        room.guesses.set(p.id,{lat:b.guess.lat,lon:b.guess.lon});
      }else if(q.type==='sort'){
        if(!sorting.validGuess(b.guess,q))fail('Ordne alle fünf Karten genau einmal an.');
        room.guesses.set(p.id,[...b.guess]);
      }else{
        if (typeof b.guess !== 'number' || !Number.isFinite(b.guess) || b.guess < 0 || b.guess > 1e18) fail('Gib eine gültige positive Zahl ein.');
        room.guesses.set(p.id,b.guess);
      }
      advance(room);
    }
    if (action === 'next') {
      if (room.phase === 'reveal' && b.round === room.roundIndex + 1) { room.ready.add(p.id); advance(room); }
    }
    if (action === 'rematch') {
      if (room.phase !== 'finished') fail('Das Duell läuft noch.');
      room.ready.add(p.id); if (room.ready.size === 2) start(room);
    }
    if (action === 'leave') {
      if (room.phase !== 'lobby' || room.players[0] === p) rooms.delete(room.code);
      else room.players = room.players.filter(x => x !== p);
      return reply(res,200,{ok:true});
    }
    return reply(res,200,snapshot(room,p));
  } catch(e) { if (!e.status) console.error(e); if (!res.headersSent) reply(res,e.status || 500,{error:e.status ? e.message : 'Serverfehler. Versuch es erneut.'}); }
});
setInterval(() => { const now = Date.now(); for (const [code,r] of rooms) { if (now-r.touched > 6*3600_000) rooms.delete(code); else advance(r); } for (const [k,v] of createRate) if (now-v.at(-1)>60_000) createRate.delete(k); },1000).unref();

if (require.main === module) server.listen(PORT,'0.0.0.0',()=>console.log(`Pi mal Duell: Port ${PORT} · ${bank.length} Fragen`));
module.exports = {server,rooms,bank,eligible,kind};
