const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const allQuestions = require('./questions');
const geo = require('./geo-questions');
const sorting = require('./sort-questions');
const timeline = require('./time-questions');
const prices = require('./price-questions');
const desk = require('./desk-games');
const pictures = require('./picture-questions');
const photos = require('./photos');
const zlib = require('node:zlib');
// Only rounds with a hand-picked visual subject are dealt. Keep the older,
// abstract questions in the catalogue for possible future game modes.
// Rechen-, Umrechnungs- und Dichteaufgaben. Sie bleiben in der Liste, damit die Nummern stimmen, werden aber nie gespielt.
const derived = new Set([58,69,79,85,86,93,96,99,100,101,102,103,104,106,107,109,111,112,113,114,115,116,118,125,126,128,130,131,132,134,158,168,174,175,194,198,213,216,217,218,222,223,224,225,227,228,229,231,313,322,323,324,325,365,377,385,386,387,389,390,391,392,393,394,395,396,397,398,400,411,414,428,451,535,536,537,538,539,540,541,542,545,546,550,551,557]);
const eligible = q => Boolean(q.imageTitle) && !derived.has(q.id) && q.category!=='Kuriose Weltrekorde' && !/guinness|weltrekord|rekordversuch|rekordfahrt|hochsprung-rekord|robert wadlow|chir[oó]n-prototyp/i.test(q.prompt);
const bank = allQuestions.filter(eligible);
const bankById = new Map(allQuestions.map(q=>[q.id,q]));
const measurement = q => /^(?:Tonnen|kg|Gramm|Meter|cm|mm|km|km²|m²|m³|Liter|ml|Zoll|Yards|Millionen km|Erdmassen)$/i.test(q.unit);
const kind = q => q.unit==='km/h'||q.category==='Geschwindigkeit'?'speed':measurement(q)?'physical':'other';

const PORT = Number(process.env.PORT || 8080);
const ROUND_MS = 60_000, SORT_MS = 35_000, REVEAL_MS = 18_000, DESK_REVEAL_MS = 12_000;
const INTRO_MS = 16_500, ANNOUNCE_LONG_MS = 11_000, ANNOUNCE_SHORT_MS = 4_500;
const GAMES = ['estimate','price','time','map','sort','name','buzzer','picture','liar'];
const DESK = new Set(['name','buzzer','picture','liar']);
const rooms = new Map();
const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const token = () => crypto.randomBytes(24).toString('base64url');
const cleanName = v => typeof v === 'string' ? v.trim().replace(/\s+/g, ' ').slice(0, 20) : '';
const validRounds = n => [5, 10, 15, 20].includes(Number(n)) ? Number(n) : 10;
const validGames = list => { const set = Array.isArray(list) ? GAMES.filter(g => list.includes(g)) : []; return set.length ? set : [...GAMES]; };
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
function pickEstimates(room, count) {
  if (!count) return [];
  let fresh = bank.filter(q => !room.used.has(q.id));
  if (fresh.length < count) { bank.forEach(q=>room.used.delete(q.id)); fresh = bank; }
  const picked = [], categories = new Map(), subjects = new Set();
  // About 70% dimensions/weights, 20% speed, 10% other estimates.
  const physicalCount=Math.ceil(count*.7),speedCount=Math.round(count*.2);
  const slots = shuffled(Array.from({length:count},(_,i)=>i<physicalCount?'physical':i<physicalCount+speedCount?'speed':'other'));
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
  return picked;
}
// Draws without repeats and spreads the draw evenly over groups (regions, topics).
function pickEven(room, pool, count, groupOf) {
  let fresh = pool.filter(q => !room.used.has(q.id));
  if (fresh.length < count) { pool.forEach(q=>room.used.delete(q.id)); fresh = [...pool]; }
  const counts = {}, picked = [];
  for (let i=0;i<count;i++) {
    const fewest = Math.min(...fresh.map(q=>counts[groupOf(q)]||0));
    const candidates = fresh.filter(q=>(counts[groupOf(q)]||0)===fewest);
    const q = candidates[crypto.randomInt(candidates.length)];
    picked.push(q); counts[groupOf(q)]=(counts[groupOf(q)]||0)+1; fresh = fresh.filter(x=>x.id!==q.id);
  }
  return picked;
}
function questionsFor(room) {
  // Every chosen game comes up equally often and never twice in a row.
  const order = [];
  while (order.length < room.total) {
    const cycle = shuffled(room.games);
    if (cycle.length > 1 && cycle[0] === order.at(-1)) cycle.push(cycle.shift());
    order.push(...cycle);
  }
  order.length = room.total;
  const count = type => order.filter(t=>t===type).length;
  const pools = {
    estimate: pickEstimates(room,count('estimate')),
    price: pickEven(room,prices.questions,count('price'),q=>q.unit),
    time: pickEven(room,timeline.questions,count('time'),q=>Math.floor((q.answer-1820)/35)),
    map: pickEven(room,geo.questions,count('map'),q=>q.region),
    sort: pickEven(room,sorting.questions,count('sort'),q=>q.group),
    name: desk.pickQuestions('name',count('name'),room.used),
    buzzer: desk.pickQuestions('buzzer',count('buzzer'),room.used),
    picture: desk.pickPictures(count('picture'),room.used),
    liar: desk.pickLiars(count('liar'),room.used),
  };
  return order.map(type=>pools[type].pop());
}
const typeOf = q => q.type || 'estimate';
// Waiting browsers are answered the moment something changes.
function bump(room) { room.v = (room.v || 0) + 1; const waiting = room.waiting || []; room.waiting = []; waiting.forEach(done => done()); }
function setPhase(room, phase, ms) { room.phase = phase; room.phaseMs = ms; room.deadline = ms ? Date.now() + ms : 0; room.ready = new Set(); bump(room); }
function start(room) {
  room.questions = questionsFor(room); room.history = []; room.roundIndex = -1; room.seen = new Set(); room.desk = null; room.result = null;
  room.players.forEach(p => { p.score = 0; p.streak = 0; p.bestStreak = 0; });
  photos.warm(room.questions.flatMap(q => typeOf(q)==='sort' ? q.items.map(i=>bankById.get(i.photoId)) : typeOf(q)==='picture' ? q.items.slice(0,5) : [q]).map(specOf).filter(Boolean));
  setPhase(room, 'intro', INTRO_MS);
}
function nextRound(room) {
  room.desk = null; room.result = null; room.guesses = new Map(); room.sortItems = null;
  if (room.roundIndex + 1 >= room.total) return setPhase(room, 'finished', 0);
  room.roundIndex++;
  const type = typeOf(room.questions[room.roundIndex]);
  room.firstTime = !room.seen.has(type); room.seen.add(type);
  setPhase(room, 'announce', room.firstTime ? ANNOUNCE_LONG_MS : ANNOUNCE_SHORT_MS);
}
function openRound(room) {
  const current = room.questions[room.roundIndex];
  room.used.add(current.id);
  if (current.type === 'sort') {
    // Everyone gets the same scrambled selection, never an almost-solved order.
    let order, error;
    do { order = shuffled(current.items); error = sorting.inversions(order.map(x=>x.id),current.answer); } while (error<3||error>7);
    room.sortItems = order;
  }
  setPhase(room, 'guess', current.type === 'sort' ? SORT_MS : ROUND_MS);
  if (DESK.has(current.type)) { room.desk = desk.begin(current, room.roundIndex, Date.now()); room.deadline = room.desk.deadline; }
}
function award(room, entries) {
  room.points = room.scoring === 'rising' ? room.roundIndex + 1 : 1;
  entries.forEach((e, i) => {
    const p = room.players[i];
    if (e.won) { p.score += room.points; p.streak++; p.bestStreak = Math.max(p.bestStreak, p.streak); } else p.streak = 0;
  });
}
function revealDesk(room) {
  const q = room.questions[room.roundIndex], r = desk.result(room.desk, q);
  const entries = room.players.map((p,i)=>({name:p.name,won:!['missing','none'].includes(r.reason)&&(r.winner===null||r.winner===i),tally:r.tallies[i],guess:null,error:null,accuracy:null}));
  award(room, entries);
  room.result = {type:q.type,category:q.category,points:room.points,...r,entries};
  room.history.push(room.result); setPhase(room,'reveal',DESK_REVEAL_MS);
}
function reveal(room) {
  if (room.phase !== 'guess') return;
  const q = room.questions[room.roundIndex], type = typeOf(q);
  const isMap = type==='map', isSort = type==='sort', isTime = type==='time';
  const entries = room.players.map(p => {
    const guess = room.guesses.get(p.id) ?? null;
    const error=guess===null?null:isMap?geo.distance(guess,q.answer):isSort?sorting.inversions(guess,q.answer):Math.abs(guess-q.answer);
    const full = isMap?geo.scale[q.region]:isSort?sorting.PAIRS:isTime?60:q.answer;
    return { name:p.name, guess, error, won:false, accuracy:error===null?0:Math.max(0,100*(1-error/full)) };
  });
  const errors = entries.map(e => e.error === null ? Infinity : e.error);
  const best = Math.min(...errors);
  entries.forEach((e, i) => { e.won = Number.isFinite(best) && Math.abs(errors[i] - best) <= (isMap?0.001:Math.max(1e-10, Math.abs(best) * 1e-12)); });
  award(room, entries);
  room.result = { type, points:room.points, question:q.prompt, answer:q.answer, unit:q.unit, note:q.note, category:q.category, voice:voiceOf(q),
    ...(isMap?{region:q.region,place:q.place}:isSort?{items:q.items,low:q.low,high:q.high,pairs:sorting.PAIRS}:{photoId:String(q.id),imageTitle:q.imageTitle,desc:q.desc,...(isTime?{range:timeline.RANGE}:{})}), entries };
  room.history.push(room.result); setPhase(room, 'reveal', REVEAL_MS);
}
// Ein Bilderrätsel läuft erst los, wenn der Server das Bild wirklich hat. Fehlt es, kommt das nächste.
function loadPicture(room, q) {
  const d = room.desk, index = d.index; if (d.loading === index) return; d.loading = index;
  photos.get(specOf(q.items[index])).then(photo => {
    if (room.desk !== d || d.done || d.index !== index || d.stage !== 'load') return;
    if (photo || !photos.enabled()) desk.ready(d, Date.now()); else desk.nextPicture(d, q, Date.now());
    room.deadline = d.deadline; bump(room); advance(room);
  }).catch(e => console.error(e));
}
function advance(room) {
  const now = Date.now(), over = room.deadline && now >= room.deadline, both = room.ready?.size === 2;
  if (room.phase === 'intro' && (over || both)) nextRound(room);
  else if (room.phase === 'announce' && (over || both)) openRound(room);
  else if (room.phase === 'guess' && room.desk) {
    const q = room.questions[room.roundIndex];
    if (desk.tick(room.desk, q, now)) { room.deadline = room.desk.deadline; bump(room); }
    if (room.desk.done) revealDesk(room);
    else if (room.desk.stage === 'load') loadPicture(room, q);
  }
  else if (room.phase === 'guess' && (over || room.guesses.size === 2)) reveal(room);
  else if (room.phase === 'reveal' && (over || both)) nextRound(room);
}
const voiceOf = q => q.type==='sort' ? 'sort-'+q.group : q.type==='map' || q.type==='time' || q.type==='price' ? q.id : 'est-'+q.id;
const specOf = q => q.photo ? {id:String(q.id),...q.photo} : q.imageTitle ? {id:String(q.id),title:q.imageTitle} : null;
function publicQuestion(room, q) {
  const type = typeOf(q), base = {type, prompt:q.prompt, unit:q.unit, category:q.category, voice:voiceOf(q)};
  if (type==='map') return {...base,region:q.region};
  if (type==='sort') return {...base,items:room.sortItems.map(sorting.publicItem),low:q.low,high:q.high};
  if (type==='time') return {...base,photoId:q.id,range:timeline.RANGE};
  if (type==='price') return {...base,photoId:q.id,desc:q.desc};
  return {...base,photoId:String(q.id),imageTitle:q.imageTitle};
}
function snapshot(room, p) {
  advance(room);
  const idx = room.players.indexOf(p), q = room.questions?.[room.roundIndex], playing = room.phase === 'guess';
  return { v: room.v || 0, code: room.code, me: idx, host: idx === 0, phase: room.phase, round: room.roundIndex + 1, total: room.total, now: Date.now(), deadline: room.deadline || 0, phaseMs: room.phaseMs || 0,
    players: room.players.map(other => ({name: other.name, score: other.score, streak: other.streak, bestStreak: other.bestStreak, online: Date.now() - other.lastSeen < 12_000, locked: room.guesses?.has(other.id) || false, ready: room.ready?.has(other.id) || false})),
    games: room.games, scoring: room.scoring, points: room.scoring === 'rising' ? room.roundIndex + 1 : 1,
    announce: room.phase === 'announce' && q ? {type: typeOf(q), first: room.firstTime} : null,
    question: playing && q && !room.desk ? publicQuestion(room, q) : null,
    desk: playing && room.desk ? desk.view(room.desk, q, idx) : null,
    myGuess: playing ? (room.guesses.get(p.id) ?? null) : null,
    result: room.phase === 'reveal' ? room.result : null,
    history: room.phase === 'finished' ? room.history : undefined,
    pools: {estimate:bank.length,price:prices.questions.length,time:timeline.questions.length,map:geo.questions.length,sort:sorting.questions.length},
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
const routes = new Set(['create','join','state','wait','settings','start','guess','play','next','rematch','leave']);
const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.mp3':'audio/mpeg','.wav':'audio/wav','.woff2':'font/woff2','.json':'application/json; charset=utf-8','.txt':'text/plain; charset=utf-8'};
const zipped = new Map();
function serveStatic(req, res, pathname) {
  let file; try { file = path.join(publicDir, path.normalize(decodeURIComponent(pathname === '/' ? '/index.html' : pathname))); } catch { return false; }
  const type = types[path.extname(file)];
  if (!type || !file.startsWith(publicDir + path.sep)) return false;
  let info; try { info = fs.statSync(file); } catch { return false; }
  if (!info.isFile()) return false;
  const tag = '"'+info.size.toString(36)+'-'+Math.round(info.mtimeMs).toString(36)+'"';
  const headers = {'Content-Type':type,'ETag':tag,'Cache-Control':/^\/(?:media|vendor|fonts|audio)\//.test(pathname)?'public, max-age=86400':'no-cache','X-Content-Type-Options':'nosniff'};
  if (req.headers['if-none-match'] === tag) { res.writeHead(304,headers); res.end(); return true; }
  if (info.size > 2000 && /^(?:text|application|image\/svg)/.test(type) && /\bgzip\b/.test(req.headers['accept-encoding']||'')) {
    let hit = zipped.get(file);
    if (hit?.tag !== tag) { hit = {tag,data:zlib.gzipSync(fs.readFileSync(file))}; zipped.set(file,hit); }
    res.writeHead(200,{...headers,'Content-Encoding':'gzip','Vary':'Accept-Encoding','Content-Length':hit.data.length}); res.end(hit.data); return true;
  }
  res.writeHead(200,{...headers,'Content-Length':info.size}); fs.createReadStream(file).pipe(res); return true;
}
// All spoken lines live in a few pack files; the index maps a key to [pack, offset, length].
const voiceDir = path.join(__dirname,'voice');
let voiceIndex = {}; try { voiceIndex = JSON.parse(fs.readFileSync(path.join(voiceDir,'index.json'),'utf8')); } catch {}
function serveVoice(res, key) {
  const hit = Object.hasOwn(voiceIndex,key) ? voiceIndex[key] : null;
  if (!hit) return reply(res,404,{error:'Aufnahme nicht vorhanden.'});
  res.writeHead(200,{'Content-Type':'audio/mpeg','Content-Length':hit[2],'Cache-Control':'public, max-age=86400','X-Content-Type-Options':'nosniff'});
  fs.createReadStream(path.join(voiceDir,'pack-'+hit[0]+'.bin'),{start:hit[1],end:hit[1]+hit[2]-1}).on('error',()=>res.destroy()).pipe(res);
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
    if (req.method === 'GET' && u.pathname === '/health') return reply(res,200,{ok:true,rooms:rooms.size,questions:bank.length,geoQuestions:geo.questions.length,sortQuestions:sorting.questions.length,timeQuestions:timeline.questions.length,priceQuestions:prices.questions.length,pictureQuestions:pictures.questions.length,voiceLines:Object.keys(voiceIndex).length});
    if (req.method === 'GET' && /^\/voice\/[\w-]+\.mp3$/.test(u.pathname)) return serveVoice(res,u.pathname.slice(7,-4));
    if (req.method === 'GET' && /^\/api\/photo\/[\w-]+$/.test(u.pathname)) {
      const id=u.pathname.split('/').at(-1);
      let found=null, hide=false;
      for (const room of rooms.values()) {
        const q=room.questions?.[room.roundIndex]; if(!q||room.phase!=='guess'&&room.phase!=='reveal')continue;
        if(String(q.id)===id){found=q;hide=q.type==='time'&&room.phase==='guess';if(!hide)break;}
        else if(q.type==='picture'&&room.desk&&q.items[room.desk.index].id===id){found=q.items[room.desk.index];hide=room.phase==='guess'&&room.desk.stage!=='show';if(!hide)break;}
        else if(q.type==='sort'&&q.items.some(i=>String(i.photoId)===id))found=bankById.get(Number(id));
      }
      if(!found)return reply(res,404,{error:'Kein aktuelles Rundenbild.'});
      const photo=await photos.get(specOf(found));
      // File names and credits often contain the year, so they stay hidden until the reveal.
      return reply(res,200,{photo:photo&&hide?{src:photo.src}:photo});
    }
    if (req.method === 'GET' && !u.pathname.startsWith('/api/')) { if (serveStatic(req,res,u.pathname)) return; return reply(res,404,{error:'Nicht gefunden.'}); }
    const action = u.pathname.startsWith('/api/') ? u.pathname.slice(5) : '';
    if (!routes.has(action) || req.method !== 'POST') return reply(res,404,{error:'Nicht gefunden.'});
    const b = await body(req);
    if (action === 'create') {
      const name = cleanName(b.name); if (!name) fail('Gib dir einen Namen.'); limitCreation(req);
      const code = roomCode(), p = player(name);
      const room = {code,players:[p],phase:'lobby',roundIndex:-1,total:validRounds(b.total),games:validGames(b.games),scoring:b.scoring==='rising'?'rising':'flat',v:1,deadline:0,used:new Set(),touched:Date.now(),ready:new Set()};
      rooms.set(code,room); return reply(res,200,{token:p.id,state:snapshot(room,p)});
    }
    if (action === 'join') {
      const code = String(b.code || '').trim().toUpperCase(), name = cleanName(b.name), room = rooms.get(code);
      if (!room) fail('Raum nicht gefunden. Prüfe den Code.',404);
      if (!name) fail('Gib dir einen Namen.');
      if (room.players.length >= 2 || room.phase !== 'lobby') fail('Der Raum ist schon voll.',409);
      if (room.players.some(p => p.name.toLocaleLowerCase('de') === name.toLocaleLowerCase('de'))) fail('Ihr braucht unterschiedliche Namen.');
      const p = player(name); room.players.push(p); room.touched = Date.now(); bump(room); return reply(res,200,{token:p.id,state:snapshot(room,p)});
    }
    const [room,p] = auth(b.code,b.token);
    if (action === 'wait' && b.v === room.v) {
      await new Promise(resolve => { const timer = setTimeout(resolve, 6000); (room.waiting ||= []).push(() => { clearTimeout(timer); resolve(); }); res.once('close', () => { clearTimeout(timer); resolve(); }); });
      if (res.destroyed || !rooms.has(room.code)) { if (!res.destroyed) fail('Diesen Raum gibt es nicht mehr.',404); return; }
      p.lastSeen = Date.now();
    }
    if (action === 'settings') {
      if (room.players[0] !== p || room.phase !== 'lobby') fail('Nur der Host kann das einstellen.');
      if(b.total!==undefined)room.total=validRounds(b.total);
      if(b.games!==undefined)room.games=validGames(b.games);
      if(b.scoring!==undefined)room.scoring=b.scoring==='rising'?'rising':'flat';
      bump(room);
    }
    if (action === 'start') {
      if (room.phase !== 'lobby' || room.players[0] !== p || room.players.length !== 2) fail('Wartet, bis ihr zu zweit seid.');
      start(room);
    }
    if (action === 'guess') {
      if (room.phase !== 'guess' || b.round !== room.roundIndex + 1) fail('Diese Runde ist vorbei.',409);
      if (room.guesses.has(p.id)) fail('Dein Tipp ist bereits eingeloggt.',409);
      const q=room.questions[room.roundIndex];
      if(room.desk)fail('In diesem Spiel gibt es keinen Tipp.');
      if(q.type==='map'){
        if(!geo.validGuess(b.guess,q.region))fail('Setze einen gültigen Pin innerhalb der Karte.');
        room.guesses.set(p.id,{lat:b.guess.lat,lon:b.guess.lon});
      }else if(q.type==='sort'){
        if(!sorting.validGuess(b.guess,q))fail('Ordne alle fünf Karten genau einmal an.');
        room.guesses.set(p.id,[...b.guess]);
      }else if(q.type==='time'){
        if(!timeline.validGuess(b.guess))fail('Wähle ein Jahr auf dem Zeitstrahl.');
        room.guesses.set(p.id,b.guess);
      }else{
        if (typeof b.guess !== 'number' || !Number.isFinite(b.guess) || b.guess < 0 || b.guess > 1e18) fail('Gib eine gültige positive Zahl ein.');
        room.guesses.set(p.id,b.guess);
      }
      bump(room); advance(room);
    }
    if (action === 'play') {
      if (room.phase !== 'guess' || !room.desk || b.round !== room.roundIndex + 1) fail('Diese Runde ist vorbei.',409);
      desk.play(room.desk, room.questions[room.roundIndex], room.players.indexOf(p), b, Date.now(), fail);
      room.deadline = room.desk.deadline; bump(room); advance(room);
    }
    if (action === 'next') {
      if (['intro','announce','reveal'].includes(room.phase) && b.phase === room.phase && b.round === room.roundIndex + 1) { room.ready.add(p.id); bump(room); advance(room); }
    }
    if (action === 'rematch') {
      if (room.phase !== 'finished') fail('Das Duell läuft noch.');
      room.ready.add(p.id); bump(room); if (room.ready.size === 2) start(room);
    }
    if (action === 'leave') {
      if (room.phase !== 'lobby' || room.players[0] === p) { rooms.delete(room.code); bump(room); }
      else { room.players = room.players.filter(x => x !== p); bump(room); }
      return reply(res,200,{ok:true});
    }
    return reply(res,200,snapshot(room,p));
  } catch(e) { if (!e.status) console.error(e); if (!res.headersSent) reply(res,e.status || 500,{error:e.status ? e.message : 'Serverfehler. Versuch es erneut.'}); }
});
setInterval(() => { const now = Date.now(); for (const [code,r] of rooms) { if (now-r.touched > 6*3600_000) rooms.delete(code); else advance(r); } for (const [k,v] of createRate) if (now-v.at(-1)>60_000) createRate.delete(k); },150).unref();
if (require.main === module) server.listen(PORT,'0.0.0.0',()=>console.log(`Pi mal Duell: Port ${PORT} · ${bank.length} Fragen`));
module.exports = {server,rooms,bank,eligible,kind,GAMES};
