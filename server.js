const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const geo = require('./geo-questions');
const sorting = require('./sort-questions');
const timeline = require('./time-questions');
const desk = require('./desk-games');
const {compareDictation,clean}=require('./studio-questions');
const colors=require('./color-questions');
const propGames=require('./prop-questions');
const PROP_ROUND_MS={checkout:35000,props:propGames.previewMs+25000};
const eye = require('./eye-questions');
const photos = require('./photos');
const zlib = require('node:zlib');
const deck = require('./deck');
const { valid: validThemes } = require('./themes');
const beat = require('./public/js/rhythm.mjs');
const { bank, eligible, kind, GAMES, shuffled } = deck;
const bankById = new Map(deck.allQuestions.map(q=>[q.id,q]));

const PORT = Number(process.env.PORT || 8080);
const ROUND_MS = 60_000, SORT_MS = 35_000, REVEAL_MS = 15_000, DESK_REVEAL_MS = 12_000;
const INTRO_MS = 16_500, ANNOUNCE_LONG_MS = 14_500, ANNOUNCE_SHORT_MS = 6_500;
const VETO_MS = 20_000, RESUME_MS = 4_000;
// Vor jedem Spiel wählt abwechselnd ein Pult aus drei Vorschlägen. Danach bleibt die gewählte Karte kurz stehen, damit beide sie sehen.
const PICK_MS = 16_000, PICKED_MS = 1_300, OFFERS = 3;
// Wer gegen einen Joker kontern will, braucht einen Moment.
const COUNTER_MS = 7_000, AWAY_MS = 60_000, JOKERS = ['double','paper','ice'];
// Das Klorollen-Rad nach jedem gewonnenen Spiel: drei von zehn Feldern bringen eine Rolle. Solange es dreht, geht es nicht weiter.
// Was auf dem Rad klebt: zweimal Klopapier, zweimal Törken Tücke und vier Nieten, jede mit eigenem Auftritt.
const WHEEL = ['haufen','paper','kaktus','ice','fisch','paper','furz','ice'], WHEEL_MS = 12_500, ICE_MS = 12_000;
const DESK = new Set(['name','bid','buzzer','picture','liar','allin','lexikon','ears','curling','tug','customs','rhyme']), PINS = new Set(['map','plate','flag']);
const rooms = new Map();
const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const token = () => crypto.randomBytes(24).toString('base64url');
// Was jemand in der Garderobe anhat: je Fach eine Kennung. Den Kleiderschrank kennt nur der Browser, Unbekanntes zieht er nicht an.
const cleanLook = v => { if (!v || typeof v !== 'object') return null; const out = {}; for (const k of ['skin','hair','style','eyes','mark','hat','gear','shirt']) if (Object.hasOwn(v, k) && typeof v[k] === 'string' && /^[a-z0-9]{1,14}$/.test(v[k])) out[k] = v[k]; return Object.keys(out).length ? out : null; };
const cleanName = v => typeof v === 'string' ? v.trim().replace(/\s+/g, ' ').slice(0, 20) : '';
// Ein Duell besteht aus mehreren Spielen, jedes läuft, bis jemand genug Fragen gewonnen hat.
const validTotal = n => [3, 5, 7, 9].includes(Number(n)) ? Number(n) : 5;
const validGames = list => { const set = Array.isArray(list) ? GAMES.filter(g => list.includes(g)) : []; return set.length ? set : [...GAMES]; };
// Beide Joker sind an, solange der Host nichts anderes sagt. Eine leere Liste heißt: ohne Joker.
const validJokers = list => Array.isArray(list) ? JOKERS.filter(j => list.includes(j)) : [...JOKERS];
const publicDir = path.join(__dirname, 'public');

function roomCode() {
  let code;
  do { code = Array.from({length: 5}, () => alphabet[crypto.randomInt(alphabet.length)]).join(''); } while (rooms.has(code));
  return code;
}
function player(name, look) { return { id: token(), name, look: cleanLook(look), score: 0, streak: 0, bestStreak: 0, lastSeen: Date.now() }; }
const game = room => room.sets?.[room.gameIndex] || null;
const question = room => game(room)?.questions[room.part] || null;
const typeOf = q => q.type || 'estimate';
// Waiting browsers are answered the moment something changes.
function bump(room) { room.v = (room.v || 0) + 1; const waiting = room.waiting || []; room.waiting = []; waiting.forEach(done => done()); }
function setPhase(room, phase, ms) { room.phase = phase; room.phaseMs = ms; room.deadline = ms ? Date.now() + ms : 0; room.ready = new Set(); bump(room); }
function start(room) {
  const sets = deck.dealMatch(room); if (!sets) fail('Ihr habt so viele Themen rausgeworfen, dass für die gewählten Spiele zu wenig Fragen übrig sind.');
  room.duel = (room.duel || 0) + 1; room.starter = room.starter === undefined ? crypto.randomInt(2) : 1 - room.starter; room.offer = null; room.refused = [];
  room.sets = sets; room.gameIndex = -1; room.part = 0; room.wins = [0,0]; room.over = true; room.after = 'game';
  room.history = []; room.roundIndex = -1; room.veto = null; room.seen = new Set(); room.desk = null; room.result = null; room.spent = [{},{}]; room.rolls = [1,1]; room.cones = [1,1]; room.hold = 0; room.scandal = false; room.doubled = [false,false]; room.paper = [null,null]; room.ice = [null,null]; room.pause = null; room.wish = null; room.breaks = [0,0];
  room.players.forEach(p => { p.score = 0; p.streak = 0; p.bestStreak = 0; });
  // Nur die Fotos vorladen, die ziemlich sicher drankommen. Der Rest folgt, wenn es knapp wird.
  room.sets.forEach(g => warm(g.questions.slice(0, g.need)));
  setPhase(room, 'intro', INTRO_MS);
}
function warm(questions) {
  photos.warm(questions.flatMap(q => typeOf(q)==='sort' ? q.items.map(i=>bankById.get(i.photoId)).filter(Boolean) : typeOf(q)==='picture' ? q.items.slice(0,5) : [q]).map(specOf).filter(Boolean));
}
/* Kein Spiel endet, weil die Fragen ausgehen: Es liegt immer schon die nächste bereit. */
function stock(room) {
  const set = game(room);
  if (!set.single) { while (set.questions.length < room.part + 2) set.questions.push(deck.spare(room, set.type)); return; }
  const { items } = question(room);
  while (items.length < room.desk.index + 3) { const item = deck.spare(room, set.type); items.push(item); if (set.type === 'picture') photos.warm([specOf(item)].filter(Boolean)); }
}
/* Weiter geht es mit der nächsten Frage desselben Spiels, oder mit dem nächsten Spiel. */
function nextRound(room) {
  room.desk = null; room.result = null; room.guesses = new Map(); room.sortItems = null; room.redo = false;
  if (!room.over) { room.part++; room.roundIndex++; stock(room); warm(game(room).questions.slice(room.part + 1, room.part + 2)); return openRound(room); }
  if (room.after === 'end') return setPhase(room, 'finished', 0);
  if (room.after === 'playoff') room.sets.push(deck.dealPlayoff(room));
  room.gameIndex++; room.roundIndex++; room.part = 0; room.wins = [0,0]; room.over = false; room.doubled = [false,false]; room.paper = [null,null]; room.ice = [null,null];
  return game(room) ? announce(room) : openPick(room);
}
/* ---------- Spielauswahl ---------- */
function openPick(room) {
  const options = deck.offer(room, OFFERS, room.refused); options.forEach(o => warm(o.set.questions.slice(0, 1)));
  room.offer = { by: (room.starter + room.gameIndex) % 2, options, chosen: null, late: false };
  setPhase(room, 'pick', PICK_MS);
}
function choose(room, type, late = false) {
  const o = room.offer, one = o.options.find(x => x.type === type); if (!one) fail('Dieses Spiel steht nicht zur Wahl.');
  const rest = o.options.filter(x => x !== one); deck.release(room, rest); room.refused = rest.map(x => x.type);
  room.sets.push({ ...one.set, by: late ? null : o.by }); o.chosen = type; o.late = late; warm(one.set.questions.slice(0, one.set.need)); room.deadline = Date.now() + PICKED_MS; bump(room);
}
function announce(room) {
  const { type, playoff } = game(room); room.offer = null;
  room.firstTime = !room.seen.has(type) && !playoff; room.seen.add(type);
  setPhase(room, 'announce', playoff ? 7_000 : (room.firstTime ? ANNOUNCE_LONG_MS : ANNOUNCE_SHORT_MS + ([0,1].some(i => holds(room, i, 'double')) ? 3_500 : 0)) + (room.gameIndex ? 0 : 3_000));
}
function openRound(room) {
  const current = question(room);
  room.drafts = new Map(); room.paper = [null,null]; room.ice = [null,null];
  room.vetoed = new Set(); room.vetoEnd = null; room.undo = { players: room.players.map(({ score, streak, bestStreak }) => ({ score, streak, bestStreak })), wins: [...room.wins] };
  room.used.add(current.id);
  if (current.type === 'sort') {
    // Everyone gets the same scrambled selection, never an almost-solved order.
    let order, error;
    do { order = shuffled(current.items); error = sorting.inversions(order.map(x=>x.id),current.answer); } while (error<3||error>7);
    room.sortItems = order;
  }
  setPhase(room, 'guess', PROP_ROUND_MS[current.type] ?? (current.type==='rhythm' ? beat.planOf(current).total : null) ?? (current.type==='color'?colors.previewMs+25000:current.type==='dictation'?45000:current.type === 'sort' ? SORT_MS : ROUND_MS)); room.opened = Date.now();
  if (DESK.has(current.type)) { room.desk = desk.begin(current, room.gameIndex + room.part, Date.now()); room.deadline = room.desk.deadline; }
}
/* ---------- Einspruch ---------- */
// Einer fechtet an, die Uhr steht, der andere entscheidet. Bei Ja zählt die Runde nicht und es kommt eine neue Frage.
const frozen = room => room.veto || room.pause || null;
const mayVeto = (room, i) => ['guess','reveal'].includes(room.phase) && !frozen(room) && !room.vetoed?.has(i) && room.result?.reason !== 'missing';
function endVeto(room, how) {
  const now = Date.now(), { by, since } = room.veto, paused = now - since; room.veto = null; room.vetoEnd = how;
  if (how === 'yes') return annul(room);
  if (how !== 'withdrawn') room.vetoed.add(by);
  shift(room, paused); bump(room);
}
/* Die Uhr stand so lange still: Alles, was an ihr hängt, rückt nach hinten. */
function shift(room, ms) {
  for (const p of room.ice || []) if (p) p.until += ms;
  if (room.deadline) room.deadline += ms; room.opened += ms; if (room.hold) room.hold += ms;
  if (room.desk && room.phase === 'guess') { desk.pause(room.desk, ms); room.deadline = room.desk.deadline; }
}
/* ---------- Pause ---------- */
// Jeder darf jederzeit. Die Uhr steht, bis beide wieder da sind, danach zählt ein kurzer Countdown herunter.
// In der Auflösung wird die Pause nur vorgemerkt und beginnt danach, damit niemand Rad oder Tomaten verpasst.
const mayPause = room => ['pick','announce','guess','reveal'].includes(room.phase) && !frozen(room) && room.wish === null && !(room.phase === 'reveal' && room.after === 'end');
function beginPause(room, by) { room.wish = null; room.breaks[by]++; room.pause = { by, since: Date.now(), back: [false,false], until: 0 }; bump(room); }
function endPause(room) {
  shift(room, Date.now() - room.pause.since); room.pause = null;
  if (room.phase === 'reveal') nextRound(room); else bump(room);
}
function playPause(room, i, move) {
  const p = room.pause;
  if (move === 'ask') { if (!mayPause(room)) fail(room.pause ? 'Es ist schon Pause.' : room.wish !== null ? 'Eine Pause ist schon gebucht.' : 'Pause geht gerade nicht.', 409); if (room.phase === 'reveal') { room.wish = i; bump(room); } else beginPause(room, i); return; }
  if (move === 'cancel') { if (room.wish !== i) fail('Da ist nichts gebucht.', 409); room.wish = null; return bump(room); }
  if (!['back','wait'].includes(move)) fail('Das geht in der Pause nicht.');
  if (!p) fail('Die Pause ist schon vorbei.', 409);
  p.back[i] = move === 'back'; p.until = p.back.every(Boolean) ? p.until || Date.now() + RESUME_MS : 0; bump(room);
}
function annul(room) {
  const set = game(room), old = room.desk, single = Boolean(set.single && old), item = deck.spare(room, set.type);
  if (room.phase === 'reveal') { room.history.pop(); const wheel = room.result?.set.wheel; if (wheel?.hit) stockOf(room, wheel.prize)[wheel.by]--; room.hold = 0; }
  // Zählt die Frage nicht, waren auch Klopapier und Eis umsonst: Beides kommt zurück.
  room.paper.forEach((p, i) => { if (p && !single) room.rolls[1 - i]++; }); room.paper = [null,null];
  room.ice.forEach((p, i) => { if (p && !single) room.cones[1 - i]++; }); room.ice = [null,null];
  room.undo.players.forEach((p, i) => Object.assign(room.players[i], p)); room.wins = [...room.undo.wins];
  room.over = false; room.after = null; room.result = null; room.guesses = new Map(); room.sortItems = null; room.roundIndex++; room.redo = true;
  if (!single) { set.questions = [...set.questions]; set.questions[room.part] = item; warm([item]); return openRound(room); }
  room.used.add(item.id); desk.redo(old, question(room), item, Date.now()); room.vetoed = new Set(); room.vetoEnd = null; setPhase(room, 'guess', ROUND_MS); room.deadline = old.deadline;
}
const pointsAt = (room, index) => room.scoring === 'rising' && index < room.total ? index + 1 : 1;
/* ---------- Joker ---------- */
// Jeder hat jeden Joker einmal pro Duell. Der Großmaul-Joker macht das Spiel für beide einen Punkt wertvoller,
// das Klopapier nimmt dem anderen Pult die Sicht, bis es genug weggewischt hat oder die Frage vorbei ist.
// Bei der Törken Tücke steht dort kurz alles auf Türkisch, und Joachim Jürgen zieht das Eis weg. Klopapier und Eis kann man am Rad nachgewinnen.
const stockOf = (room, kind) => kind === 'ice' ? room.cones : room.rolls;
const holds = (room, i, kind) => room.jokers.includes(kind) && (kind !== 'double' ? (stockOf(room, kind)?.[i] ?? 1) > 0 : !room.spent?.[i][kind]);
const mayDouble = (room, i) => room.phase === 'announce' && !game(room).playoff && holds(room, i, 'double');
// Gestört wird nur, wer gerade etwas tun kann, und nie doppelt. Sonst wäre der Joker verschenkt.
const mayAnnoy = (room, i, kind) => room.phase === 'guess' && !frozen(room) && holds(room, i, kind) && !wrapped(room, 1 - i) && !iced(room, 1 - i) && (room.desk ? desk.busy(room.desk, 1 - i) : !room.guesses.has(room.players[1 - i].id));
const wrapped = (room, i) => { const p = room.paper?.[i]; return room.phase === 'guess' && Boolean(p) && !p.done; };
// Das Eis ist nach ein paar Sekunden von selbst geschmolzen. Steht die Uhr, schmilzt nichts.
const iced = (room, i) => { const p = room.ice?.[i]; return room.phase === 'guess' && Boolean(p) && !p.done && (frozen(room) ? frozen(room).since : Date.now()) < p.until; };
// Beim Einprägen sind Klopapier und Eis tabu, sonst wäre die Frage schon verloren.
const paperFrom = (room, q) => q?.type === 'color' ? room.opened + colors.previewMs : q?.type === 'props' ? room.opened + propGames.previewMs : 0;
function playJoker(room, i, move) {
  const now = Date.now();
  if (move === 'double') {
    if (!mayDouble(room, i)) fail(holds(room, i, 'double') ? 'Den Großmaul-Joker setzt man bei der Ansage.' : 'Den Großmaul-Joker hast du nicht mehr.', 409);
    room.spent[i].double = room.gameIndex + 1; room.doubled[i] = true; room.ready = new Set(); room.deadline = Math.max(room.deadline, now + COUNTER_MS);
  } else if (move === 'paper') {
    if (!mayAnnoy(room, i, 'paper')) fail(holds(room, i, 'paper') ? 'Das andere Pult hat gerade nichts zu tun. Warte auf den richtigen Moment.' : 'Deine Klorolle ist leer.', 409);
    if (now < paperFrom(room, question(room))) fail('Beim Einprägen wird nicht gewickelt. Gleich!', 409);
    room.rolls[i]--; room.paper[1 - i] = { done: false };
  } else if (move === 'ice') {
    if (!mayAnnoy(room, i, 'ice')) fail(holds(room, i, 'ice') ? 'Das andere Pult hat gerade nichts zu tun. Warte auf den richtigen Moment.' : 'Dein Eis ist alle.', 409);
    if (now < paperFrom(room, question(room))) fail('Beim Einprägen gibt es kein Eis. Gleich!', 409);
    room.cones[i]--; room.ice[1 - i] = { done: false, until: now + ICE_MS };
  } else if (move === 'wipe') { if (wrapped(room, i)) room.paper[i].done = true; }
  else if (move === 'grab') { if (iced(room, i)) room.ice[i].done = true; }
  else fail('Diesen Joker gibt es nicht.');
  bump(room);
}
const pointsOf = room => pointsAt(room, Math.max(0, room.gameIndex)) + (room.doubled || []).filter(Boolean).length;
/* Wie viele Punkte nach dem laufenden Spiel noch zu holen sind. */
const pointsLeft = room => { let sum = 0; for (let i = room.gameIndex + 1; i < room.total; i++) sum += pointsAt(room, i); return sum; };
/* Wer zurückliegt und seinen Großmaul-Joker noch hat, kann in einem späteren Spiel einen Punkt mehr holen. */
const reach = (room, i) => pointsLeft(room) + (room.gameIndex + 1 < room.total && holds(room, i, 'double') ? 1 : 0);
/* Wer würde mit diesem Spiel uneinholbar davonziehen? */
const matchballs = room => { const [a, b] = room.players.map(p => p.score), p = pointsOf(room); return [a + p - b > reach(room, 1), b + p - a > reach(room, 0)].flatMap((yes, i) => yes ? [i] : []); };
/* Was kommt nach diesem Spiel? Ist die Führung nicht mehr einzuholen, ist Schluss. Steht es am Ende gleich, gibt es ein Stechen. */
function whatNext(room) {
  const [a, b] = room.players.map(p => p.score);
  if (Math.abs(a - b) > reach(room, a < b ? 0 : 1)) return 'end';
  if (room.gameIndex + 1 < room.total) return 'game';
  return 'playoff';
}
/* Wer ein Spiel gewinnt, dreht am Glücksrad. Nach dem letzten Spiel und ohne Klopapier und Eis bleibt es im Keller.
   Ist nur einer der beiden Joker im Spiel, klebt er auf allen vier Gewinnfeldern. */
function spin(room, winners) {
  const prizes = room.jokers.filter(j => j !== 'double'); room.hold = 0; if (!winners.length || room.after === 'end' || !prizes.length) return null;
  const fields = WHEEL.map(f => JOKERS.includes(f) && !prizes.includes(f) ? prizes[0] : f), by = winners[0], slot = crypto.randomInt(fields.length), prize = fields[slot], hit = prizes.includes(prize); if (hit) stockOf(room, prize)[by]++; room.hold = Date.now() + WHEEL_MS;
  return { by, slot, fields, prize, hit, stock: hit ? stockOf(room, prize)[by] : 0 };
}
const wheelMs = room => room.hold ? 8_500 : 0;
/* Verbucht eine Frage. Gleichstand zählt für niemanden. Erst wer genug Fragen gewonnen hat,
   gewinnt das Spiel und bekommt dafür den Punkt. Bis dahin geht es immer weiter. */
function settle(room, entries, tally) {
  const { type, need, single, playoff } = game(room), played = room.part + 1, wins = room.wins;
  entries.forEach((e, i) => {
    const p = room.players[i]; if (tally) wins[i] = tally[i]; else if (e.won) wins[i]++;
    if (e.won) { p.streak++; p.bestStreak = Math.max(p.bestStreak, p.streak); } else p.streak = 0;
  });
  const [a, b] = wins;
  room.over = Boolean(single) || Math.max(a, b) >= need;
  const winners = room.over && a !== b ? [a > b ? 0 : 1] : [], points = pointsOf(room);
  winners.forEach(i => { room.players[i].score += points; });
  room.after = room.over ? whatNext(room) : null;
  const wheel = spin(room, winners);
  return { type, wheel, game: room.gameIndex + 1, part: played, wins: [...wins], need, single: Boolean(single), playoff: Boolean(playoff), over: room.over, winners, points, doubled: [...room.doubled], next: room.after || 'question', early: room.after === 'end' && room.gameIndex + 1 < room.total };
}
function revealDesk(room) {
  const q = question(room), r = desk.result(room.desk, q);
  (q.items || []).slice(0, (room.desk.index || 0) + 1).forEach(i => room.used.add(i.id));
  const entries = room.players.map((p,i)=>({name:p.name,won:r.winner===i,tie:r.winner===null&&r.reason!=='missing',tally:r.tallies[i],guess:null,error:null,accuracy:null}));
  const set = settle(room, entries, game(room).single ? room.desk.wins : null);
  room.result = {type:q.type,category:q.category,...r,entries,set};
  room.history.push(room.result); setPhase(room,'reveal',DESK_REVEAL_MS+wheelMs(room));
}
/* Utopisch daneben: Zahlen um mehr als das Zehnfache, Jahre um ein Jahrhundert, Orte am anderen Ende der Karte. Dann fliegen Tomaten. */
const WILD_KM = { germany: 480, europe: 2200, world: 9000, america: 3000 };
function isWild(type, q, { guess, error }) {
  if (type==='checkout'||type==='props'||type==='color'||type==='dictation') return false;
  if (type==='rhythm') return error !== null && error >= 170;
  if (guess === null || !error) return false;
  if (PINS.has(type)) return error >= WILD_KM[q.region];
  if (type === 'eye') return error >= q.span * .55;
  if (type === 'sort') return error >= 9;
  if (type === 'time') return error >= 100;
  if (q.unit === 'Jahr') return error >= 100;
  return guess > q.answer * 10 || guess < q.answer / 10;
}
/* Ganz selten platzt dem Publikum bei so einer Antwort der Kragen: ein Aufstand, oder einer flieht mit der Rakete.
   Höchstens einmal pro Duell und nur bei jeder vierten hohlen Antwort. Beim nächsten Mal ist die andere Nummer dran. */
const SCANDALS = { revolt: 21_500, rocket: 21_000 }, SCANDAL_ODDS = 4;
function scandal(room, wild) {
  if (room.scandal || !wild.length || crypto.randomInt(SCANDAL_ODDS)) return null;
  const kinds = Object.keys(SCANDALS).filter(k => k !== room.lastScandal), kind = kinds[crypto.randomInt(kinds.length)];
  room.scandal = true; room.lastScandal = kind; return { kind, by: wild[crypto.randomInt(wild.length)] };
}
function reveal(room) {
  if (room.phase !== 'guess') return;
  const q = question(room), type = typeOf(q);
  const isMap = PINS.has(type), isSort = type==='sort', isTime = type==='time';
  const entries = room.players.map(p => {
    const guess = room.guesses.get(p.id) ?? room.drafts.get(p.id)?.guess ?? null;
    if(type==='dictation'){
      if(guess===null)return {name:p.name,guess,error:null,won:false,accuracy:0};
      const {error,edits}=compareDictation(guess,q.answer);
      return {name:p.name,guess,error,edits,won:false,accuracy:Math.max(0,100*(1-error/[...q.answer].length))};
    }
    if(type==='checkout'||type==='props'){
      const score=type==='checkout'?propGames.checkoutScore:propGames.propScore;
      return {name:p.name,guess,won:false,...score(guess,q)};
    }
    if(type==='rhythm'){
      const {error,taps,extra,missed}=beat.rate(guess,q);
      return {name:p.name,guess:error===null?null:guess,error,taps,extra,missed,won:false,accuracy:error===null?0:Math.max(0,100-error*.6)};
    }
    const hit=isMap&&guess?geo.measure(guess,q):null;
    const error=guess===null?null:type==='color'?colors.difference(guess,q.answer):isMap?hit.km:isSort?sorting.inversions(guess,q.answer):Math.abs(guess-q.answer);
    const full = type==='color'?100:isMap?geo.scale[q.region]:isSort?sorting.PAIRS:isTime?60:type==='eye'?q.span:q.answer;
    return { name:p.name, guess, error, at:hit?.at, won:false, accuracy:error===null?0:Math.max(0,100*(1-error/full)) };
  });
  const errors = entries.map(e => e.error === null ? Infinity : e.error);
  const best = Math.min(...errors);
  const near = entries.map((e, i) => Number.isFinite(best) && Math.abs(errors[i] - best) <= (isMap?0.001:Math.max(1e-10, Math.abs(best) * 1e-12))), tie = near.every(Boolean);
  entries.forEach((entry, i) => {
    entry.tie = tie;
    entry.won = near[i] && !tie;
    entry.wild = isWild(type, q, entry);
  });
  const set = settle(room, entries);
  room.result = { type, id:String(q.id), set, question:q.prompt, answer:q.answer, unit:q.unit, note:q.note, category:q.category, voice:voiceOf(q),
    ...(type==='checkout'?{items:q.items,budget:q.budget}:type==='props'?{items:q.items,layout:q.layout}:type==='color'?{figure:q.figure}:type==='rhythm'?{pattern:q.pattern,bpm:q.bpm,sound:q.sound}:isMap?{region:q.region,place:q.place,topic:q.topic,shape:q.shape,...(q.svg?{photoId:String(q.id)}:{})}:type==='eye'?{setup:eye.setup(q),span:q.span}:isSort?{items:q.items,low:q.low,high:q.high,pairs:sorting.PAIRS}:{photoId:photoOf(q),imageTitle:q.imageTitle,desc:q.desc,...(isTime?{range:timeline.RANGE}:{})}), entries };
  // Erst fliegen die Tomaten oder es gibt einen Skandal, dann dreht sich das Rad.
  const fools = entries.flatMap((e, i) => e.wild ? [i] : []), uproar = scandal(room, fools); if (uproar) room.result.scandal = uproar;
  const wild = uproar ? SCANDALS[uproar.kind] : fools.length ? 7_000 : 0; if (room.hold) room.hold += wild + 2_500;
  room.history.push(room.result); setPhase(room, 'reveal', REVEAL_MS + wild + wheelMs(room));
}
// Ein Bilderrätsel läuft erst los, wenn der Server das Bild wirklich hat. Fehlt es, kommt das nächste.
function loadPicture(room, q) {
  const d = room.desk, index = d.index; if (d.loading === index) return; d.loading = index;
  photos.get(specOf(q.items[index])).then(photo => {
    if (room.desk !== d || d.done || d.index !== index || d.stage !== 'load') return;
    if (frozen(room)) { d.loading = null; return; }
    if (photo || !photos.enabled()) desk.ready(d, Date.now()); else desk.nextPicture(d, q, Date.now());
    room.deadline = d.deadline; bump(room); advance(room);
  }).catch(e => console.error(e));
}
function advance(room) {
  if (room.pause) { if (room.pause.until && Date.now() >= room.pause.until) endPause(room); return; }
  if (room.veto) { if (Date.now() >= room.veto.until) endVeto(room, 'timeout'); return; }
  // Vorgemerkt, aber die Auflösung ist schon weg, etwa nach einem Einspruch: dann eben jetzt.
  if (Number.isInteger(room.wish) && room.phase !== 'reveal') return room.phase === 'finished' ? void (room.wish = null) : beginPause(room, room.wish);
  const now = Date.now(), over = room.deadline && now >= room.deadline, both = room.ready?.size === 2;
  if (room.phase === 'intro' && (over || both)) nextRound(room);
  else if (room.phase === 'pick' && over) { if (room.offer.chosen) announce(room); else choose(room, room.offer.options[crypto.randomInt(room.offer.options.length)].type, true); }
  else if (room.phase === 'announce' && (over || both)) openRound(room);
  else if (room.phase === 'guess' && room.desk) {
    const q = question(room);
    if (game(room).single) stock(room);
    if (desk.tick(room.desk, q, now)) { room.deadline = room.desk.deadline; bump(room); }
    if (room.desk.done) revealDesk(room);
    else if (room.desk.stage === 'load') loadPicture(room, q);
  }
  else if (room.phase === 'guess' && (over || room.guesses.size === 2)) reveal(room);
  else if (room.phase === 'reveal') {
    const other = Number.isInteger(room.wish) ? room.players[1 - room.wish] : null;
    if (over || (both || other && room.ready.has(other.id)) && now >= (room.hold || 0)) { if (other) beginPause(room, room.wish); else nextRound(room); }
  }
}
const voiceOf = q => q.voice ? q.voice : q.type==='eye' ? q.id : q.type==='sort' ? 'sort-'+q.group : q.type==='map' || q.type==='time' || q.type==='price' ? q.id : q.type==='rhythm' ? null : 'est-'+q.id;
const photoOf = q => q.photo || q.imageTitle || q.svg ? String(q.id) : null;
const specOf = q => q.svg ? {svg:q.svg,credit:q.credit} : q.photo ? {id:String(q.id),...q.photo} : q.imageTitle ? {id:String(q.id),title:q.imageTitle} : null;
function publicQuestion(room, q) {
  const type = typeOf(q), base = {type, prompt:q.prompt, unit:q.unit, category:q.category, voice:voiceOf(q)};
  if (PINS.has(type)) return {...base,region:q.region,topic:q.topic,photoId:photoOf(q)};
  if(type==='color'){
    const until=room.opened+colors.previewMs;
    return {type,prompt:q.prompt,figure:q.figure,until,sample:(frozen(room)?.since??Date.now())<until?q.answer:null};
  }
  if(type==='checkout')return {...base,items:q.items,budget:q.budget};
  if(type==='props'){
    const until=room.opened+propGames.previewMs;
    const sample=(frozen(room)?.since??Date.now())<until?q.answer:null;
    return {...base,items:q.items,layout:q.layout,until,sample};
  }
  if(type==='rhythm')return {...base,bpm:q.bpm,sound:q.sound,pattern:q.pattern,level:q.level,opened:room.opened};
  if(type==='dictation')return {...base,clip:q.id};
  if (type==='eye') return {...base,...eye.setup(q),kind:q.kind};
  if (type==='sort') return {...base,items:room.sortItems.map(sorting.publicItem),low:q.low,high:q.high};
  if (type==='time') return {...base,photoId:q.id,range:timeline.RANGE};
  if (type==='price') return {...base,photoId:q.id,desc:q.desc};
  return {...base,photoId:photoOf(q),imageTitle:q.imageTitle};
}
function validateGuess(room, q, guess) {
  if(PINS.has(q.type)){
    if(!geo.validGuess(guess,q.region))fail('Setze einen gültigen Pin innerhalb der Karte.');
    return {lat:guess.lat,lon:guess.lon};
  }else if(q.type==='sort'){
    if(!sorting.validGuess(guess,q))fail('Ordne alle fünf Karten genau einmal an.');
    return [...guess];
  }else if(q.type==='checkout'||q.type==='props'){
    const placement=q.type==='props';
    if(placement&&Date.now()<room.opened+propGames.previewMs)fail('Präge dir erst die Bühne ein.');
    if(!propGames.validSelection(guess,q,placement))fail(placement?'Setze mindestens eine Requisite und verwende jede nur einmal.':'Wähle mindestens einen Artikel und lege jeden nur einmal in den Korb.');
    return [...guess];
  }else if(q.type==='color'){
    if(Date.now()<room.opened+colors.previewMs)fail('Präge dir zuerst die Farbe ein.');
    if(typeof guess!=='string'||!/^#[0-9a-f]{6}$/i.test(guess))fail('Ungültige Farbe.');
    return guess.toLowerCase();
  }else if(q.type==='dictation'){
    if(typeof guess!=='string'||guess.length>160||!clean(guess))fail('Bitte trage einen Satz ein.');
    return clean(guess);
  }else if(q.type==='rhythm'){
    if(!beat.validTaps(guess,q)||!guess.length)fail('Klopf mindestens einmal.');
    if(Date.now()-room.opened<beat.planOf(q).tap-700)fail('Erst zuhören, dann klopfen.');
    return [...guess];
  }else if(q.type==='eye'){
    if(!eye.validGuess(guess,q))fail('Das liegt außerhalb der Skala.');
    return guess;
  }else if(q.type==='time'){
    if(!timeline.validGuess(guess))fail('Wähle ein Jahr auf dem Zeitstrahl.');
    return guess;
  }else{
    if (typeof guess !== 'number' || !Number.isFinite(guess) || guess < 0 || guess > 1e18) fail('Gib eine gültige positive Zahl ein.');
    return guess;
  }
}
const disguise = d => d.kind === 'ears' ? { ...d, clip: d.clip.map(cover), ahead: d.ahead?.map(cover) || null } : d;
function snapshot(room, p) {
  advance(room);
  const idx = room.players.indexOf(p), q = room.phase === 'pick' ? null : question(room), set = room.phase === 'pick' ? null : game(room), playing = room.phase === 'guess';
  return { v: room.v || 0, code: room.code, me: idx, host: idx === 0, phase: room.phase, round: room.roundIndex + 1, total: room.total, game: Math.max(0, room.gameIndex) + 1, part: (room.part || 0) + 1, wins: room.phase === 'guess' && set?.single && room.desk ? [...room.desk.wins] : [...(room.wins || [0,0])], need: set?.need || 0, type: set?.type || null, now: Date.now(), deadline: room.deadline || 0, phaseMs: room.phaseMs || 0,
    players: room.players.map(other => ({name: other.name, score: other.score, streak: other.streak, bestStreak: other.bestStreak, online: Date.now() - other.lastSeen < 12_000, locked: room.guesses?.has(other.id) || false, ready: room.ready?.has(other.id) || false, emote: other.emote || null, look: other.look})), duel: room.duel || 0,
    jokers: room.jokers, joker: { left: room.players.map((_, i) => ({ double: holds(room, i, 'double'), paper: holds(room, i, 'paper'), ice: holds(room, i, 'ice') })), cones: room.players.map((_, i) => room.jokers.includes('ice') ? room.cones?.[i] ?? 1 : 0), rolls: room.players.map((_, i) => room.jokers.includes('paper') ? room.rolls?.[i] ?? 1 : 0), doubled: [...(room.doubled || [false,false])], mayDouble: mayDouble(room, idx), mayPaper: mayAnnoy(room, idx, 'paper'), mayIce: mayAnnoy(room, idx, 'ice'), ice: room.players.map((_, i) => iced(room, i) ? room.ice[i].until : 0), from: playing ? paperFrom(room, q) : 0, paper: room.players.map((_, i) => wrapped(room, i)) },
    games: room.games, scoring: room.scoring, points: pointsOf(room), playoff: Boolean(set?.playoff), matchballs: room.phase === 'announce' ? matchballs(room) : [], early: room.phase === 'finished' && room.gameIndex + 1 < room.total, themes: room.themes, open: room.phase === 'lobby' ? deck.available(room.themes) : undefined,
    announce: room.phase === 'announce' && q ? {type: typeOf(q), first: room.firstTime, by: set.by ?? null} : null,
    pick: room.pick, offer: room.phase === 'pick' ? {by: room.offer.by, games: room.offer.options.map(o => o.type), chosen: room.offer.chosen, late: room.offer.late} : null,
    question: playing && q && !room.desk ? publicQuestion(room, q) : null,
    desk: playing && room.desk ? disguise(desk.view(room.desk, q, idx)) : null,
    frozen: frozen(room) ? {since: frozen(room).since} : null, pause: room.pause ? {...room.pause, back: [...room.pause.back], count: room.breaks[room.pause.by]} : null, wish: room.wish ?? null, mayPause: Boolean(room.sets) && mayPause(room),
    veto: room.veto ? {by: room.veto.by, since: room.veto.since, until: room.veto.until} : null, vetoEnd: room.vetoEnd || null, mayVeto: mayVeto(room, idx), redo: Boolean(room.redo),
    myGuess: playing ? (room.guesses.get(p.id) ?? null) : null,
    myDraft: playing && !room.desk ? (room.drafts.get(p.id) ?? null) : null,
    result: room.phase === 'reveal' ? room.result : null,
    history: room.phase === 'finished' ? room.history : undefined,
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
const routes = new Set(['create','join','state','wait','settings','start','draft','guess','play','veto','pause','joker','pick','emote','look','next','rematch','leave']);
/* Emotes sind reiner Quatsch: Sie ändern nichts am Spiel, deshalb gehen sie immer. Die Bewegungen dazu stehen in public/studio/emotes.mjs. */
const EMOTES = new Set(['six','roll','beer','sleep','barf','inge','dab','floss','chicken','violin','flex','cry']), EMOTE_REST = 2500;
function playEmote(room, p, id) {
  if (!EMOTES.has(id)) fail('Diese Bewegung gibt es nicht.');
  const now = Date.now(); if (now - (p.emoteAt || 0) < EMOTE_REST) fail('Kurz verschnaufen, dann geht die nächste.', 429);
  p.emoteAt = now; p.emote = { id, n: (p.emote?.n || 0) + 1 }; bump(room);
}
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
/* Bei Ohren auf würde der Schlüssel die Antwort verraten. Deshalb bekommt jede Aufnahme einen Decknamen, der nur bis zum Neustart gilt. */
const secret = crypto.randomBytes(16), covers = new Map();
const cover = key => { const name = 'x-' + crypto.createHmac('sha256', secret).update(key).digest('base64url').slice(0, 20); covers.set(name, key); return name; };
function serveVoice(res, key) {
  key = covers.get(key) || key;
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
    if (req.method === 'GET' && u.pathname === '/health') return reply(res,200,{ok:true,rooms:rooms.size,questions:deck.counts(),voiceLines:Object.keys(voiceIndex).length});
    if (req.method === 'GET' && /^\/voice\/[\w-]+\.mp3$/.test(u.pathname)) return serveVoice(res,u.pathname.slice(7,-4));
    if (req.method === 'GET' && /^\/api\/photo\/[\w-]+$/.test(u.pathname)) {
      const id=u.pathname.split('/').at(-1);
      let found=null, hide=false;
      for (const room of rooms.values()) {
        const q=question(room); if(!q||room.phase!=='guess'&&room.phase!=='reveal')continue;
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
      const code = roomCode(), p = player(name, b.look);
      const room = {code,players:[p],phase:'lobby',roundIndex:-1,gameIndex:-1,themes:validThemes(b.themes),total:validTotal(b.total),games:validGames(b.games),scoring:b.scoring==='rising'?'rising':'flat',jokers:validJokers(b.jokers),pick:b.pick!==false,v:1,deadline:0,used:new Set(),touched:Date.now(),ready:new Set()};
      rooms.set(code,room); return reply(res,200,{token:p.id,state:snapshot(room,p)});
    }
    if (action === 'join') {
      const code = String(b.code || '').trim().toUpperCase(), name = cleanName(b.name), room = rooms.get(code);
      if (!room) fail('Raum nicht gefunden. Prüfe den Code.',404);
      if (!name) fail('Gib dir einen Namen.');
      if (room.players.length >= 2 || room.phase !== 'lobby') fail('Der Raum ist schon voll.',409);
      if (room.players.some(p => p.name.toLocaleLowerCase('de') === name.toLocaleLowerCase('de'))) fail('Ihr braucht unterschiedliche Namen.');
      const p = player(name, b.look); room.players.push(p); room.touched = Date.now(); bump(room); return reply(res,200,{token:p.id,state:snapshot(room,p)});
    }
    const [room,p] = auth(b.code,b.token);
    if (action === 'wait' && b.v === room.v) {
      await new Promise(resolve => { const timer = setTimeout(resolve, 6000); (room.waiting ||= []).push(() => { clearTimeout(timer); resolve(); }); res.once('close', () => { clearTimeout(timer); resolve(); }); });
      if (res.destroyed || !rooms.has(room.code)) { if (!res.destroyed) fail('Diesen Raum gibt es nicht mehr.',404); return; }
      p.lastSeen = Date.now();
    }
    if (action === 'settings') {
      if (room.players[0] !== p || room.phase !== 'lobby') fail('Nur der Host kann das einstellen.');
      if(b.total!==undefined)room.total=validTotal(b.total);
      if(b.games!==undefined)room.games=validGames(b.games);
      if(b.themes!==undefined)room.themes=validThemes(b.themes);
      if(b.scoring!==undefined)room.scoring=b.scoring==='rising'?'rising':'flat';
      if(b.jokers!==undefined)room.jokers=validJokers(b.jokers);
      if(b.pick!==undefined)room.pick=b.pick!==false;
      bump(room);
    }
    if (action === 'start') {
      if (room.phase !== 'lobby' || room.players[0] !== p || room.players.length !== 2) fail('Wartet, bis ihr zu zweit seid.');
      start(room);
    }
    if (action === 'veto') {
      const i = room.players.indexOf(p), mine = room.veto?.by === i;
      if (b.round !== room.roundIndex + 1) fail('Diese Runde ist vorbei.',409);
      if (b.move === 'ask') { if (!mayVeto(room, i)) fail(room.vetoed?.has(i) ? 'Dein Einspruch wurde in dieser Runde schon abgelehnt.' : 'Einspruch geht gerade nicht.'); const now = Date.now(); room.veto = {by:i,since:now,until:now+VETO_MS}; room.vetoEnd = null; bump(room); }
      else if (!room.veto) fail('Der Einspruch ist schon erledigt.',409);
      else if (b.move === 'withdraw' && mine) endVeto(room, 'withdrawn');
      else if ((b.move === 'yes' || b.move === 'no') && !mine) endVeto(room, b.move);
      else fail('Darüber entscheidet das andere Pult.');
    }
    if (action === 'pause') playPause(room, room.players.indexOf(p), b.move);
    // Wer sich gerade freigewischt hat, bleibt frei, auch wenn im selben Moment ein Einspruch kommt.
    if (frozen(room) && !(action === 'joker' && ['wipe','grab'].includes(b.move)) && ['draft','guess','play','joker','pick','next'].includes(action)) fail(room.pause ? 'Gerade ist Pause.' : 'Erst muss der Einspruch geklärt werden.',409);
    if (action === 'joker') {
      if (b.round !== room.roundIndex + 1) fail('Diese Runde ist vorbei.',409);
      playJoker(room, room.players.indexOf(p), b.move);
    }
    if (action === 'pick') {
      if (room.phase !== 'pick' || b.round !== room.roundIndex + 1 || room.offer.chosen) fail('Die Wahl ist schon gelaufen.',409);
      if (room.players.indexOf(p) !== room.offer.by) fail('Diesmal wählt das andere Pult.');
      choose(room, b.type);
    }
    if (action === 'emote') playEmote(room, p, b.id);
    if (action === 'look') {
      if (room.phase !== 'lobby' && room.phase !== 'finished') fail('Umziehen geht nur vor und nach der Show.',409);
      const look = cleanLook(b.look); if (!look) fail('Nackt geht hier niemand raus.');
      p.look = look; bump(room);
    }
    if (action === 'draft') {
      if (room.phase !== 'guess' || b.round !== room.roundIndex + 1 || room.guesses.has(p.id)) fail('Diese Runde nimmt keine Tipps mehr an.',409);
      const q=question(room);
      if(q.type==='eye' && q.kind==='clock') fail('In diesem Modus gibt es keinen Zwischenstand.');
      if(!Number.isSafeInteger(b.revision) || b.revision<1)fail('Ungültiger Zwischenstand.');
      if(room.desk){
        if(!desk.draft(room.desk,q,room.players.indexOf(p),b.guess,b.revision))fail('Hier wird gerade nichts mitgeschrieben.',409);
        return reply(res,200,{ok:true});
      }
      if(b.revision>(room.drafts.get(p.id)?.revision ?? 0)){
        const guess=b.guess===null?null:validateGuess(room,q,b.guess);
        room.drafts.set(p.id,{guess,revision:b.revision});
      }
      return reply(res,200,{ok:true});
    }
    if (action === 'guess') {
      if (room.phase !== 'guess' || b.round !== room.roundIndex + 1) fail('Diese Runde ist vorbei.',409);
      if (room.guesses.has(p.id)) fail('Dein Tipp ist bereits eingeloggt.',409);
      const q=question(room);
      if(room.desk)fail('In diesem Spiel gibt es keinen Tipp.');
      room.guesses.set(p.id,validateGuess(room, q, b.guess));
      bump(room); advance(room);
    }
    if (action === 'play') {
      if (room.phase !== 'guess' || !room.desk || b.round !== room.roundIndex + 1) fail('Diese Runde ist vorbei.',409);
      desk.play(room.desk, question(room), room.players.indexOf(p), b, Date.now(), fail);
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
// Sind beide weg, bleibt das Spiel stehen, bis wieder jemand da ist. Sonst liefe es ohne Sieger endlos weiter.
setInterval(() => { const now = Date.now(); for (const [code,r] of rooms) { if (now-r.touched > 6*3600_000) rooms.delete(code); else if (r.players.some(p => now-p.lastSeen < AWAY_MS)) advance(r); } for (const [k,v] of createRate) if (now-v.at(-1)>60_000) createRate.delete(k); },150).unref();
if (require.main === module) server.listen(PORT,'0.0.0.0',()=>console.log(`Pi mal Duell: Port ${PORT} · ${Object.values(deck.counts()).reduce((a,b)=>a+b)} Fragen`));
module.exports = {server,rooms,bank,eligible,kind,GAMES};
