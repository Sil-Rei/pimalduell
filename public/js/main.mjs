/* Ablauf im Browser: Verbindung zum Server, Lobby, Regie und Finale. */
import { $, tape, esc, COLORS, SIDES, GAMES, THEMES, pips, inWords } from './ui.mjs';
import * as games from './games.mjs';
import * as audio from './audio.mjs';
import { HOST, CROWD, hostKey, crowdKey, lexAsk, rhymeAsk, draw } from './lines.mjs';
import { fmt, rateOf } from './units.mjs';
import { splatter } from './splat.mjs';
import { preload } from './map.mjs';
import { icon } from './icons.mjs';
import * as jokers from './jokers.mjs';
import { iceScreen, endIce } from './icecream.mjs';
import { showWheel, hideWheel } from './wheel.mjs';
import * as pick from './pick.mjs';
import * as pause from './pause.mjs';
import * as emotes from './emotes.mjs';
import * as closet from './closet.mjs';
const app = $('app'), store = { get(a, k) { try { return a.getItem(k); } catch { return null; } }, set(a, k, v) { try { v === null ? a.removeItem(k) : a.setItem(k, v); } catch {} } };
let state = null, session = null, view = '', offset = 0, pending = false, seen = {}, studio = null, tension = false, toastTimer, chatterAt = 0, pollId = 0;
const host = g => draw(HOST, g, hostKey), crowdLine = g => draw(CROWD, g, crowdKey), chance = p => Math.random() < p;
// ---------- Studio ----------
const nothing = new Proxy({}, { get: (_, k) => k === 'pickSpeaker' || k === 'speakerPoint' ? () => null : () => {} });
studio = Object.assign(Object.create(nothing),globalThis.director?.cues);
const show = () => studio;
document.body.classList.add('has-studio');
function stageState(s) {
  const type = s.type;
  const studio = PINS.includes(type) ? 'map' : ['sort','time','liar','name','bid','props'].includes(type) ? 'sort' : type ? 'estimate' : 'mix';
  const opening = s.phase === 'intro';
  // Both viewers see the host at the left podium.
  return {...s, me:0, studio, label: GAMES[type]?.short.toUpperCase(), phase: opening ? 'guess' : s.phase,
    round: opening ? 1 : s.round, code: opening ? s.code+'-intro' : s.code,
    entrance: opening, roundMs: opening ? Math.max(0,s.phaseMs-4600) : s.phaseMs};
}
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
addEventListener('demoend',()=>audio.music('lobby'));
/* Rückt das Bild nach oben, je nachdem wie viel die Karte verdeckt. */
function raise() {
  // Beim Studiowechsel ist die Karte unten aus dem Bild geparkt. Gemessen wird immer der Platz, an dem sie landet.
  const idle = !$('pause').hidden, c = (idle ? $('pause') : app).querySelector('.card'), away = idle ? 0 : new DOMMatrix(getComputedStyle(app).transform).m42, box = c?.getBoundingClientRect(), rest = c && new DOMRect(box.x, box.y - away, box.width, box.height);
  const vh = innerHeight, top = c && (innerWidth <= 820 || !c.classList.contains('door')) ? rest.top - 13 : vh, sub = $('sub'), head = $('top').getBoundingClientRect().bottom;
  const wish = Math.min(vh - 90, top - sub.offsetHeight - 16); sub.style.top = Math.max(head + 6, 8, wish) + 'px'; sub.classList.toggle('cramped', wish < head - 6);
  // Bleibt kaum Platz über der Karte, ist die Bühne Kulisse links und rechts davon.
  const strip = c && (state || innerWidth <= 820) && (innerWidth <= 820 || !c.classList.contains('door')) && !c.classList.contains('lobby') && top - head > 110;
  // Am Handy füllt die Karte die Breite: Dann zählt alles über ihr, auch hinter der Kopfzeile.
  const slim = c && innerWidth <= 820 && !strip && top > 70;
  studio.raise({ top: strip ? head : 0, bottom: strip || slim ? top : vh, card: c && !c.classList.contains('duck') && !document.body.classList.contains('wheeling') ? rest : null });
}
new ResizeObserver(raise).observe(app); for (const el of [app, $('pause')]) el.addEventListener('animationend', raise); addEventListener('resize', raise); addEventListener('scroll', raise, { passive: true });
// ---------- Untertitel und Zwischenrufe ----------
audio.onSpeech((who, line) => {
  if(who==='host')document.body.dataset.speaking=line?'host':'';
  if (who === 'host') { const el = $('sub'), onCard = /^([qa]|h-(rules|best))-/.test(line?.key || ''); el.hidden = !line || onCard; if (line && !onCard) { el.textContent = line.text; raise(); } return; }
  line?.begin?.();
  const el = $('call'); el.hidden = !line; if (line) { el.textContent = line.text; el.className = 'call' + (line.text.length > 34 ? ' long' : ''); placeCall(); }
});
function placeCall() {
  const el = $('call'); if (el.hidden) return; const p = show().speakerPoint() || { x: innerWidth * .28, y: innerHeight * .24 }, low = $('top').getBoundingClientRect().bottom + 8, half = el.offsetWidth / 2 + 10, high = el.offsetHeight; let x = Math.min(innerWidth - half, Math.max(half, p.x)), y = Math.max(low + high, p.y);
  // Dem Untertitel ausweichen: erst nach oben, sonst zur Seite
  if (!$('sub').hidden) { const r = $('sub').getBoundingClientRect(); if (y + 18 > r.top && y - high < r.bottom) { y = Math.max(low + high, r.top - 20); if (y + 14 > r.top && x + half > r.left && x - half < r.right) x = x < innerWidth / 2 ? Math.max(half, r.left - half) : Math.min(innerWidth - half, r.right + half); } }
  el.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`; requestAnimationFrame(placeCall);
}
function heckle(group, options = {}) { const spot = show().pickSpeaker(); audio.heckle(crowdLine(group), { pan: spot?.pan || (Math.random() - .5), ...options }); chatterAt = performance.now(); }
// ---------- Netz ----------
async function api(action, data = {}, auth = true, ms = 8000) {
  const res = await fetch('/api/' + action, { method: 'POST', headers: { 'Content-Type': 'application/json' }, cache: 'no-store', body: JSON.stringify(auth ? { ...session, ...data } : data), signal: AbortSignal.timeout(ms) });
  let body; try { body = await res.json(); } catch { throw Error('Der Server antwortet gerade nicht.'); }
  if (!res.ok) throw Object.assign(Error(body.error || 'Das hat nicht geklappt.'), { status: res.status }); return body;
}
function toast(text) { const el = $('toast'); el.textContent = text; el.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => { el.hidden = true; }, 3600); }
let draftJob=null,draftTimer=0,draftRevision=0,lastDraftSend=-Infinity;
function discardDraft(){
  clearTimeout(draftTimer);
  draftTimer=0;
  draftJob=null;
}
function draftInPlay(job){
  return job && job.session===session && state?.phase==='guess' && state.round===job.round && state.myGuess===null
    && (job.word===undefined || state.desk?.stage==='write' && state.desk.word===job.word && state.desk.mine===null);
}
function scheduleDraft(retry=0){
  clearTimeout(draftTimer);
  if(!draftInPlay(draftJob)||state.frozen)return;
  const left=state.deadline-(Date.now()+offset);
  if(left<=0)return;
  const throttle=left<850?0:Math.max(0,100-(performance.now()-lastDraftSend));
  draftTimer=setTimeout(sendDraft,Math.max(retry,throttle));
}
async function sendDraft(){
  const job=draftJob;
  if(!draftInPlay(job)||state.frozen||Date.now()+offset>=state.deadline)return;
  lastDraftSend=performance.now();
  try{
    await api('draft',{round:job.round,revision:job.revision,guess:job.guess},true,2500);
    if(draftJob!==job)return;
    draftJob=null;
  }catch(error){
    if(draftJob!==job||!draftInPlay(job))return;
    if(error.status===409){
      api('state').then(commit).then(()=>scheduleDraft(180)).catch(()=>scheduleDraft(300));
      return;
    }
    if(!error.status||error.status>=500)scheduleDraft(300);
  }
}
// word: Im Fake-Lexikon gehört die Mitschrift zu genau einem Stichwort.
function saveDraft(guess,word){
  if(!session||state?.phase!=='guess'||state.myGuess!==null||state.frozen)return;
  draftRevision=Math.max(Date.now(),draftRevision+1,(state.myDraft?.revision??0)+1);
  draftJob={session,round:state.round,revision:draftRevision,word,guess:word===undefined?guess:{word,text:guess}};
  scheduleDraft();
}
let queued = null, flying = '';
async function act(action, data = {}) {
  const sent = JSON.stringify(data), asked = view;
  // Ist noch etwas unterwegs, wartet ein anderer Zug kurz, statt verloren zu gehen. Ein Doppelklick zählt einmal.
  if (pending) { if (action === 'play' && sent !== flying) queued = data; return; }
  pending = true; flying = sent; if (action !== 'settings') audio.play('click', { gain: .5 });
  try { const s = await api(action, data); if (action === 'leave') return reset(); commit(s); } catch (e) {
    if (e.status === 409) { api('state').then(commit).catch(() => {}).then(() => loosen(asked)); return; }
    if (!(action === 'play' && e.status === 400 && games.complain(e.message))) toast(e.message);
    if (e.status === 404 || e.status === 403) reset(); else loosen(asked);
  } finally { pending = false; const next = queued; queued = null; if (next && session) act('play', next); }
}
/* Der Zug kam nicht an und die Karte ist noch dieselbe: Knöpfe wieder freigeben, sonst sitzt man fest. */
function loosen(asked) { if (view === asked && state?.phase === 'guess' && !state.frozen && state.desk && state.desk.stage !== 'write' && ['liar', 'lexikon', 'allin', 'ears'].includes(state.desk.kind)) games.renderDesk(state, act, false, saveDraft); }
async function enter(action, data) {
  if (pending) return; pending = true; audio.unlock();
  try { const r = await api(action, { ...data, look: closet.worn() || undefined }, false); session = { code: r.state.code, token: r.token }; store.set(sessionStorage, 'pmd-session', JSON.stringify(session)); store.set(localStorage, 'pmd-name', data.name); history.replaceState(null, '', location.pathname + '?room=' + session.code); state = null; view = ''; commit(r.state); listen(); } catch (e) { toast(e.message); } finally { pending = false; }
}
// Der Server hält die Anfrage offen, bis sich etwas ändert. So buzzern beide praktisch gleichzeitig.
async function listen() {
  const id = ++pollId;
  while (session && id === pollId) {
    try { const s = await api('wait', { v: state?.v ?? -1 }, true, 15000); if (id !== pollId) return; document.body.classList.remove('offline'); try { commit(s); } catch (e) { console.error(e); } await new Promise(r => setTimeout(r, 30)); }
    catch (e) { if (id !== pollId) return; if (e.status === 404 || e.status === 403) { reset(); toast(e.message); return; } document.body.classList.add('offline'); await new Promise(r => setTimeout(r, 1200)); }
  }
}
function reset() { discardDraft(); pollId++; vetoSeen = ''; $('veto').hidden = true; $('vetoOpen').hidden = true; $('paper').hidden = true; $('ice').hidden = true; emotes.clear(); closet.clear(); pause.clear(); jokers.unwrapScreen(); endIce(); wrapped.fill(false); iced.fill(false); show().jokersOff(); session = null; state = null; view = ''; seen = {}; store.set(sessionStorage, 'pmd-session', null); games.clear(); hideWheel(); audio.hush(); audio.stopTheme(); audio.setting(null); audio.music('lobby'); $('bug').hidden = true; $('leave').hidden = true; document.body.dataset.phase = 'landing'; history.replaceState(null, '', location.pathname); show().setPlayers([]); show().lobby(); show().wall({ mode: 'logo' }); landing(); raise(); }
const PINS = ['map', 'plate', 'flag'];
const VISUAL_GAMES = ['rhythm','props','color','dictation'];
const keyOf = s => s.phase === 'lobby' ? ['lobby', s.players.length, s.total, s.scoring, s.pick, s.jokers.join(), s.games.join(), s.themes.join()].join(':') : s.phase === 'guess' ? s.desk ? ['desk', s.round, s.desk.stage === 'choose' ? 'choose:' + s.desk.step + ':' + Boolean(s.frozen) : s.desk.kind === 'name' ? 'n' : s.desk.kind === 'tug' ? 't' : s.desk.kind === 'rhyme' ? 'r' + (s.desk.stage === 'poem') : ['customs', 'iq'].includes(s.desk.kind) ? s.desk.index + s.desk.stage : s.desk.step + (s.desk.kind === 'liar' && s.desk.pick !== null ? 'p' : '') + (s.desk.mine != null ? 'm' : '') + (s.frozen && s.desk.stage === 'read' ? 'v' : '')].join(':') : ['guess', s.round, s.myGuess !== null].join(':') : [s.phase, s.round].join(':');
function commit(s) {
  if (!s || !session || s.code !== session.code || state && s.v < state.v) return; const before = state; offset = s.now - Date.now(); s.offset = offset; state = s; $('leave').hidden = false;
  if(draftJob&&!draftInPlay(draftJob))discardDraft();
  if(draftJob&&before?.frozen&&!s.frozen)scheduleDraft();
  if (!s.pause) pause.lift(s, before);
  tugStage(s); const key = keyOf(s), fresh = key !== view; if (fresh) { view = key; document.body.dataset.phase = s.phase; document.body.dataset.side = s.me; bug(s); render(s, before); } else if (s.desk?.kind === 'name' && s.desk.stage === 'play') games.renderDesk(s, act, false);
  else if (s.desk && !fresh) {
    // Drückt das andere Pult, bleibt die Karte stehen. Ein Neubau würde den eigenen Klick verschlucken.
    games.patchDesk(s); if (['liar', 'tug', 'customs', 'rhyme', 'iq'].includes(s.desk.kind) && before?.desk && before.desk.step !== s.desk.step) directDesk(s, before);
  }
  if (s.phase === 'pick' && !fresh && pick.patch(s)) picked(s);
  games.syncStudio(s);
  const frame = stageState(s);
  if (fresh && (before?.phase !== s.phase || before.round !== s.round || s.phase === 'lobby' || before.myGuess !== s.myGuess)) globalThis.director?.cut(frame);
  else globalThis.director?.sync(frame);
  vetoSheet(s, before); jokerNews(s, before); emotes.react(s, before); notice(s, before); if (fresh) direct(s, false, before); pause.sheet(s, before); closet.react(s); bugPatch(s); seat(s); tick(); raise();
}
/* Tauziehen läuft vorn auf der Bühne. In der Auflösung bleibt alles stehen, danach geht die Grube zu. */
function tugStage(s) { if (s.desk?.kind === 'tug') show().tug(s.desk, s.desk.slip.map(x => x - (Date.now() + offset))); else if (s.phase !== 'reveal' || s.result.type !== 'tug') show().tug(null); }
/* Pulte besetzen: Namen, Punkte und was die Figuren anhaben */
function seat(s) {
  show().setPlayers(s.players.map((p, i) => ({ ...p, look: i === s.me ? closet.current(p.look) : p.look, locked: s.phase === 'guess' && p.locked, score: holdScore(s, i), wins: holdWins(s, i), need: s.need })));
}
/* Einspruch: Einer fechtet an, die Uhr steht, der andere entscheidet. */
let vetoSeen = '';
function vetoSheet(s, before) {
  const el = $('veto'), v = s.veto, open = $('vetoOpen'), id = v ? s.round + ':' + v.since : ''; open.hidden = !['guess', 'reveal'].includes(s.phase); open.disabled = !s.mayVeto;
  document.querySelectorAll('.object').forEach(b => { b.disabled = !s.mayVeto; });
  if (before?.veto && !v && before.round === s.round) { if (s.vetoEnd !== 'withdrawn') { audio.play('wrong', { gain: .6 }); audio.say(host('veto-no'), { cut: true }); } toast({ no: 'Einspruch abgelehnt. Es bleibt dabei.', timeout: 'Keine Antwort. Es bleibt dabei.', withdrawn: 'Einspruch zurückgezogen.' }[s.vetoEnd] || 'Weiter geht’s.'); const f = $('field'); if (f && !f.disabled && matchMedia('(pointer:fine)').matches) f.focus({ preventScroll: true }); }
  if (before?.veto && s.redo && before.round !== s.round) stampDown();
  if (id === vetoSeen) return; vetoSeen = id; el.hidden = !v; if (!v) return;
  const mine = v.by === s.me, name = esc(s.players[v.by].name), other = esc(s.players[1 - v.by].name);
  el.innerHTML = `<div class="veto-paper side${v.by}"><div class="tape" aria-hidden="true"><i id="vetoFill"></i><b id="vetoNo"></b></div><h2 id="vetoHead">Einspruch!</h2>${mine ? `<p>${other} muss zustimmen. Dann wird die ${s.desk && s.need === 3 ? 'Frage' : 'Runde'} annulliert und es kommt eine neue.</p><button type="button" class="go plain" data-veto="withdraw">Zurückziehen</button>` : `<p><b>${name}</b> meint, hier stimmt was nicht. Annullieren und neu spielen?</p><div class="veto-buttons"><button type="button" class="go" data-veto="yes">Ja, annullieren</button><button type="button" class="go plain" data-veto="no">Nein, zählt</button></div>`}</div>`;
  audio.play('gavel'); audio.say(host('veto-ask-' + v.by), { cut: true }); show().focus(v.by); show().flash(v.by, 2); show().mood('gasp', 2.5); audio.play('gasp', { gain: .5 }); if (!mine) el.querySelector('button').focus({ preventScroll: true });
}
function stampDown(text = 'Annulliert!', cls = '') { const el = document.createElement('div'); el.className = 'annulled ' + cls; el.setAttribute('role', 'status'); el.textContent = text; document.body.append(el); audio.play('gavel'); setTimeout(() => el.remove(), 2200); }
addEventListener('click', e => { const b = e.target.closest?.('[data-veto]'); if (!b || b.disabled || !state) return; act('veto', { move: b.dataset.veto, round: state.round }); });
/* Joker: Großmaul bei der Ansage, Klopapier mitten im Spiel. */
const LOUD = ['rhythm', 'dictation', 'ears'];   // Hier zählt das Gehör, also redet Joachim nicht dazwischen
const wrapped = [false, false]; let wiped = false;
const iced = [false, false]; let caught = 0;
function jokerNews(s, before) {
  const st = show(), j = s.joker; jokers.patchAnnounce(s, act); st.mouths(['announce', 'guess', 'reveal'].includes(s.phase) ? j.doubled : [false, false]); papers(s, before); cones(s);
  if (s.phase !== 'announce' || before?.phase !== 'announce' || before.round !== s.round) return;
  j.doubled.forEach((on, i) => { if (!on || before.joker.doubled[i]) return; const all = j.doubled.every(Boolean);
    stampDown(all ? 'Zwei Großmäuler!' : 'Großmaul!', 'loud side' + i); audio.play('cannon', { gain: .5 }); audio.play('gasp', { gain: .8 }); audio.say(host(all ? 'joker-both' : 'joker-double-' + i), { cut: true });
    st.focus(i); st.flash(i, 3); st.act(i, 'win'); st.act(1 - i, 'facepalm'); st.cut('loud' + i, .5); st.mood('gasp', 2.5); setTimeout(() => audio.play('cheer', { gain: .7 }), 900);
    setTimeout(() => { if (state?.phase === 'announce' && state.round === s.round) { st.focus(null); st.actAll('idle'); st.cut('hostWide', 1.2); } }, 3000); });
}
/* Das Papier bleibt, bis genug weggewischt ist oder die Frage vorbei ist. Läuft auch mit der Uhr, weil der Knopf davon abhängt. */
function papers(s, before) {
  const st = show(), now = s.frozen ? s.frozen.since : Date.now() + offset, loud = LOUD.includes(s.type), late = !before; jokers.patchButton(s, now);
  s.joker.paper.forEach((p, i) => {
    const on = Boolean(p), mine = i === s.me; if (!on && mine) wiped = false; if (on === wrapped[i]) return; wrapped[i] = on; st.wrap(i, on); bugPatch(s);
    if (on) {
      if (mine && !wiped) jokers.wrapScreen(() => { wiped = true; const tell = () => api('joker', { move: 'wipe', round: s.round }).then(commit).catch(e => { if (!e.status && state?.round === s.round) setTimeout(tell, 1000); }); tell(); });
      audio.play('whoosh', { gain: .8 }); audio.playClips(['g-klorolle'], { gain: .9 }).then(h => h && setTimeout(h.stop, 1900)); audio.play('laugh', { gain: .6 }); st.act(i, 'hit'); st.act(1 - i, 'win'); st.flash(1 - i, 2); st.cut('p' + i, .5); st.mood('cheer', 2.5); if (!loud) audio.say(host('joker-paper-' + (1 - i)), { cut: true });
      setTimeout(() => { if (state?.phase === 'guess' && state.round === s.round) { st.cut('duel', 1.2); st.actAll('think'); } }, 2600);
    } else { if (mine) jokers.unwrapScreen(); if (s.phase === 'guess') { st.act(i, 'think'); if (!loud && !audio.isTalking() && chance(.7)) audio.say(host('joker-free-' + (1 - i))); } }
  });
}
/* Törken Tücke: läuft ein paar Sekunden oder bis das Eis gefangen ist. Auch das Schmelzen erkennt die Uhr. */
function cones(s) {
  const st = show(), now = s.frozen ? s.frozen.since : Date.now() + offset, loud = LOUD.includes(s.type);
  s.joker.ice.forEach((until, i) => {
    const mine = i === s.me, on = until > now && !(mine && caught === until); if (on === iced[i]) return; iced[i] = on; st.ice(iced.some(Boolean)); bugPatch(s);
    if (on) {
      if (mine) iceScreen({ quiet: loud, say: g => audio.say(host(g), { cut: true }), free() { caught = until; const tell = () => api('joker', { move: 'grab', round: s.round }).then(commit).catch(e => { if (!e.status && state?.round === s.round) setTimeout(tell, 1000); }); tell(); } });
      else setTimeout(() => { if (iced[i] && state?.round === s.round && !loud) audio.say(host('ice-pull')); }, 9000);
      audio.play('laugh', { gain: .5 }); st.act(i, 'facepalm'); st.act(1 - i, 'win'); st.flash(1 - i, 2); st.focus('h'); st.cut('ice', .5); st.mood('cheer', 3); if (!loud) { audio.play('dondurma', { gain: .62 }); audio.say(host('joker-ice-' + (1 - i)), { cut: true }); }
      // Sobald Joachim Jürgen Luft holt, ruft der Muezzin vom Turm
      const live = () => state?.phase === 'guess' && state.round === s.round, call = () => { st.muezzin(4.6); if (iced.some(Boolean)) st.cut('tower', .9); };
      setTimeout(() => { if (!live() || !iced[i]) return; if (loud) call(); else audio.heckle({ ...crowdLine('muezzin'), begin: call }, { pan: -.45, patience: 4500 }); }, 3300);
      setTimeout(() => { if (live()) { st.focus(null); st.cut('duel', 1.2); st.actAll('think'); } }, 8300);
    } else { if (mine) endIce(); if (s.phase === 'guess') { st.act(i, 'think'); if (!mine && !loud && !audio.isTalking() && chance(.6)) audio.say(host('ice-done')); } }
  });
}
$('ice').onclick = () => { if (state && !$('ice').disabled) act('joker', { move: 'ice', round: state.round }); };
$('paper').onclick = () => { if (state && !$('paper').disabled) act('joker', { move: 'paper', round: state.round }); };
/* Während der Auflösung zeigt die Tafel noch den alten Stand. */
const holdScore = (s, i) => s.players[i].score - (s.phase === 'reveal' && !seen['done' + s.round] && s.result.set.winners.includes(i) ? s.result.set.points : 0);
const holdWins = (s, i) => s.wins[i] - (s.phase === 'reveal' && !seen['done' + s.round] && !s.result.set.single && s.result.entries[i].won ? 1 : 0) - (['truth', 'open'].includes(s.desk?.stage) && !seen['lex' + s.round + ':' + s.desk.step] ? s.desk.gain[i] : 0);
// Nummer der laufenden Frage. Buzzer und Bilderrätsel zählen selbst.
const partOf = s => s.desk?.index !== undefined ? s.desk.index + 1 : s.desk?.kind === 'picture' ? s.desk.number : s.result?.set.single ? null : s.part;
// ---------- Anzeige oben ----------
function bug(s) {
  const el = $('bug'), on = !['lobby', 'finished'].includes(s.phase); el.hidden = !on; if (!on) return; const n = ['guess', 'reveal'].includes(s.phase) ? partOf(s) : null;
  el.innerHTML = [0, 1].map(i => `<div class="side${i} ${i === s.me ? 'me' : ''}" id="bug${i}"><i class="face"></i><span class="bug-id"><span class="bug-name">${esc(s.players[i].name)}</span><span id="wins${i}"></span></span><b id="score${i}"></b><small id="state${i}"></small></div>`).join(`<div class="bug-mid"><small>${s.playoff ? 'Letzte Rettung' : `Spiel ${s.game}, Best of ${s.total}`}</small>${s.playoff ? '<b>Stechen</b>' : n ? `<b>${n > (s.desk?.count || Infinity) ? 'Stechen' : (s.type==='dictation'?'Satz ':s.type==='rhythm'?'Rhythmus ':s.type==='curling'?'Bahn ':s.type==='lexikon'?'Wort ':s.type==='ears'?'Runde ':s.type==='tug'?'Seil ':s.type==='customs'?'Koffer ':s.type==='rhyme'?'Runde ':s.type==='iq'?'Aufgabe ':'Frage ') + n}</b>` : ''}</div>`);
}
function bugPatch(s) { s.players.forEach((p, i) => { const b = $('score' + i); if (!b) return; const v = String(holdScore(s, i)); if (b.textContent !== v) { if (b.textContent) { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); } b.textContent = v; } const w = $('wins' + i), marks = ['intro', 'pick'].includes(s.phase) ? '' : pips(holdWins(s, i), s.need); if (w.innerHTML !== marks) w.innerHTML = marks; $('state' + i).textContent = s.pause ? s.pause.back[i] ? 'Startklar' : s.pause.by === i ? 'Auf dem Klo' : '' : !p.online ? 'Verbindung weg' : wrapped[i] ? 'Eingewickelt' : iced[i] ? 'Will ein Eis' : s.phase === 'guess' && !s.desk && p.locked ? 'Eingeloggt' : s.phase === 'pick' && s.offer.by === i && !s.offer.chosen ? 'Wählt aus' : ['intro', 'announce', 'reveal'].includes(s.phase) && p.ready ? 'Bereit' : ''; $('bug' + i).classList.toggle('locked', s.phase === 'guess' && p.locked); }); const n = $('next'); if (n) { const ready = s.players[s.me].ready; n.disabled = ready || s.phase === 'reveal' && !seen['done' + s.round]; if (ready) n.textContent = 'Warte auf ' + s.players[1 - s.me].name; else if (s.phase === 'announce') n.textContent = 'Bereit'; }
  const ball = $('ball'), words = s.phase === 'announce' && ball ? ballText(s) : ''; if (ball && s.phase === 'announce' && ball.textContent !== words) { ball.textContent = words; ball.hidden = !words; ball.className = 'matchball' + (s.matchballs.length === 1 ? ' side' + s.matchballs[0] : ''); } }
const ballText = s => s.playoff ? '' : s.matchballs.length > 1 ? 'Wer dieses Spiel gewinnt, gewinnt die Show' : s.matchballs.length ? 'Matchball für ' + s.players[s.matchballs[0]].name : '';
// ---------- Ansichten ----------
/* Nur beim Wechsel auf eine neue Ansicht einschweben, nicht bei jeder Kleinigkeit. */
const sceneOf = s => s.phase === 'guess' || s.phase === 'reveal' ? s.phase + s.round + (s.desk?.stage === 'choose') : s.phase + (s.phase === 'lobby' ? '' : s.round);
function render(s, before) {
  const next = !before || sceneOf(before) !== sceneOf(s); app.classList.toggle('deal', next); if (next) scrollTo(0, 0);
  if (!s.desk) games.clear();
  if (next) hideWheel();
  if (s.phase === 'lobby') return lobby(s);
  if (s.phase === 'intro') { app.innerHTML = `<div class="skip-row"><button class="go plain" id="next">Intro überspringen</button></div>`; $('next').onclick = () => act('next', { phase: 'intro', round: s.round }); return; }
  if (s.phase === 'pick') return pick.render(s, act, ballText(s));
  if (s.phase === 'announce') { const g = GAMES[s.announce.type], ball = ballText(s); app.innerHTML = `<section class="card announce">${tape()}${icon(s.playoff ? 'estimate' : s.announce.type)}<p class="round-no">${s.playoff ? 'Es steht unentschieden' : `Spiel ${s.game}, Best of ${s.total}${s.announce.by === null ? '' : ', ausgesucht von ' + (s.announce.by === s.me ? 'dir' : esc(s.players[s.announce.by].name))}`}</p><h1>${s.playoff ? 'Stechen!' : esc(g.name)}</h1><p id="ball" class="matchball${s.matchballs.length === 1 ? ' side' + s.matchballs[0] : ''}" ${ball ? '' : 'hidden'}>${esc(ball)}</p><p class="rule">${s.playoff ? 'Eine Schätzfrage. Wer näher dran ist, gewinnt das ganze Duell.' : esc(g.rule)}</p><p class="best" ${s.playoff ? 'hidden' : ''}>${s.type === 'allin' ? 'Der größere Haufen gewinnt und' : `Wer zuerst <b>${inWords(s.need)} ${{ iq:'Aufgaben', props:'Aufbauten', color:'Farben', rhythm:'Rhythmen', curling:'Bahnen', tug:'Seile', customs:'Zollpunkte', rhyme:'Runden', ears:'Klänge', lexikon:'Lügenpunkte', dictation:'Sätze', picture: 'Bilder', name: 'Themen', bid: 'Themen', liar: 'Runden', eye: 'Proben' }[s.type] || 'Fragen'}</b> gewinnt,`} bekommt <b id="worth">${jokers.pointWords(s.points)}</b>.</p><div class="jokers" id="jokers"></div><button class="go" id="next">Bereit</button></section>`; $('next').onclick = () => act('next', { phase: 'announce', round: s.round }); if (PINS.includes(s.announce.type)) ['europe', 'world'].forEach(r => preload(r).catch(() => {})); return; }
  if (s.phase === 'guess') return s.desk ? games.renderDesk(s, act, !before?.desk || before.round !== s.round || before.desk.stage === 'choose', saveDraft) : games.renderGuess(s, act, saveDraft);
  if (s.phase === 'reveal') return games.renderReveal(s, act, () => { if (state?.phase === 'reveal' && state.round === s.round && !seen['done' + s.round]) { seen['done' + s.round] = true; finish(state); show().setPlayers(state.players.map((p, i) => ({ ...p, locked: false, wins: state.wins[i], need: state.need }))); bugPatch(state); } });
  finale(s);
}
// ---------- Regie: Kamera, Musik, Moderation ----------
const wallFor = s => { const g = GAMES[(s.announce || s.question || s.desk && { type: s.desk.kind } || s.result).type]; return { mode: 'title', top: s.phase === 'guess' && !s.desk ? s.playoff ? 'Stechen' : `Spiel ${s.game}, Frage ${s.part}` : s.playoff ? 'Unentschieden' : 'Spiel ' + s.game, title: s.playoff && s.phase !== 'guess' ? 'Stechen!' : g.name, size: g.name.length > 14 ? 230 : 280 }; };
function direct(s, late, before) {
  const st = show(), elapsed = s.phaseMs ? (s.phaseMs - (s.deadline - (Date.now() + offset))) / 1000 : 0; tension = false;
  if (s.phase !== 'pick') audio.setting(...['lobby', 'intro', 'finished'].includes(s.phase) ? [null] : [(s.announce || s).type, s.game]);
  if (s.phase === 'lobby') { st.lobby(); st.wall({ mode: 'logo' }); audio.music('lobby'); if (!late && (!before || before.players.length !== s.players.length)) { audio.say(host(s.players.length === 2 ? 'ready' : 'lobby'), { cut: true }); if (s.players.length === 2) { st.mood('clap', 3); audio.play('applause', { gain: .5 }); } } return; }
  if (s.phase === 'intro') { seen = {}; audio.hush(); audio.music(null); audio.playTheme('theme', Math.max(0, elapsed)); st.lobby(); st.wall({ mode: 'logo' }); st.actAll('idle'); st.flyIn(Math.max(0, elapsed)); st.mood('cheer', 7); audio.play('ovation', { gain: .55 }); setTimeout(() => { if (state?.phase === 'intro') { audio.say(host('intro'), { cut: true }); st.hostAct('cheer', 1.6); } }, late ? 0 : 2600); return; }
  if (s.phase === 'pick') {
    const { by } = s.offer; audio.stopTheme(); audio.music('game'); st.clean(); st.wall({ mode: 'title', top: 'Spiel ' + s.game, title: s.players[by].name, size: 180, sub: 'hat die Wahl!', color: by }); st.actAll('idle'); st.focus(by); st.act(by, 'think'); st.act(1 - by, 'idle'); st.flash(by, 1.6); st.cut('hostWide', 1.2); st.hostAct('point' + by, 3); st.mood('clap', 2);
    if (late) return; [0, 1, 2].forEach(i => i < s.offer.games.length && setTimeout(() => { if (state?.phase === 'pick') audio.play('flip', { rate: .9 + i * .1 }); }, 260 + i * 170)); audio.say([s.matchballs.length === 1 ? host('matchball-' + s.matchballs[0]) : s.game === s.total ? host('final_round') : null, host('pick-' + by)], { cut: true }); return;
  }
  if (s.phase === 'announce') { audio.stopTheme(); audio.music('game'); st.wall(wallFor(s)); st.focus(null); st.actAll('idle'); st.cut('hostWide', 1.3); audio.play('hit', { gain: .5 }); audio.play('whoosh', { gain: .4 }); const t = s.announce.type; st.hostAct('read', 1.2); st.clean(); if (s.playoff) { audio.say(host('playoff'), { cut: true }); st.mood('gasp', 2.5); audio.play('gasp', { gain: .7 }); return; } audio.say([before?.phase === 'pick' ? null : s.matchballs.length === 1 ? host('matchball-' + s.matchballs[0]) : s.game === s.total && s.total > 1 ? host('final_round') : null, (s.announce.first ? host('rules-' + t) : null) || host('title-' + t), !['dictation','iq','props','allin','lexikon','ears','rhythm','curling','tug','customs','rhyme'].includes(t) && (s.game === 1 || s.announce.first && s.need !== 3) ? host('best-' + s.need) : null], { cut: true }); return; }
  if (s.phase === 'guess' && s.desk) return directDesk(s, before);
  if (s.phase === 'guess') { if (before?.phase === 'guess' && before.round === s.round) return; if(VISUAL_GAMES.includes(s.type)){st.wall(wallFor(s));audio.hush();audio.music(['dictation','rhythm'].includes(s.type)?null:'game');if(s.type==='rhythm'){st.focus(null);st.actAll('think');st.cut('duel',1.2);if(!late&&chance(.8))audio.say(host(s.question.level>2?'takt-hard':'takt-listen'),{cut:true})}return} st.clean(); st.wall(wallFor(s)); const rate = rateOf(s.question.unit), tell = rate && !seen['rate' + s.game + rate.kind]; if (tell) seen['rate' + s.game + rate.kind] = true; st.cut('wide', 1.4); st.tour(['over' + s.me, 'wide', 'over' + (1 - s.me), 'high', 'wide']); st.actAll('think'); st.focus(null); st.mood('idle', 0); audio.music('game'); st.hostAct('read', 5); if (!late) audio.say([...pressure(s), { key: 'q-' + s.question.voice, text: s.question.prompt + (s.question.desc ? '. ' + s.question.desc : '') }, tell ? host('rate-' + rate.kind) : null], { cut: true }); chatterAt = performance.now(); return; }
  if (s.phase === 'reveal') { audio.music(null); st.focus(null); st.mood('tense', 6); if (GAMES[s.result.type] && !s.result.tallies) { st.cut('duel', 1.2); audio.say(host('suspense'), { cut: true }); audio.play('drumroll', { gain: .5 }); } return; }
  if (s.phase === 'finished') { const [a, b] = s.players, w = a.score === b.score ? null : a.score > b.score ? 0 : 1; audio.hush(); audio.music(null); st.wall(w === null ? { mode: 'title', title: 'Gleichstand', sub: 'Das schreit nach Revanche' } : { mode: 'title', color: w, titleColor: '#ffffff', top: 'Gewonnen hat', title: s.players[w].name, size: 330 }); st.winner(w); st.mood('cheer', 12); if (late) return; audio.playTheme('fanfare'); audio.play('cannon'); setTimeout(() => audio.play('cannon', { rate: 1.1, gain: .6 }), 450); audio.play('ovation', { gain: .9 }); st.hostAct('cheer', 5); setTimeout(() => { if (state?.phase === 'finished') audio.say(host(w === null ? 'final-tie' : 'final-' + w)); }, 1500); setTimeout(() => { if (state?.phase === 'finished') heckle('final', { patience: 9000 }); }, 2500); setTimeout(() => { if (state?.phase === 'finished') audio.music('party'); }, 11500); }
}
// Kurz vor Schluss sagt Joachim, worum es gerade geht.
const pressure = s => s.redo ? [host('veto-yes')] : s.playoff ? s.part > 1 ? [host('decider')] : [] : s.need > 1 && s.wins.every(w => w === s.need - 1) ? [host('last-question')] : [];
function directDesk(s, before) {
  const st = show(), d = s.desk, prior = before?.desk && before.round === s.round ? before.desk : null;
  if (!prior) { st.wall(wallFor(s)); audio.music('game'); st.cut('duel', 1.2); st.actAll('idle'); }
  if (d.stage === 'choose') {
    if (!prior) { st.wall({ mode: 'title', top: GAMES[d.kind].name, title: 'Themenwahl' }); st.focus(d.turn); st.act(d.turn, 'think'); }
    return;
  }
  const picked = prior?.stage === 'choose', b = picked ? null : prior;
  if (picked) {
    st.wall({ mode: 'title', top: GAMES[d.kind].name, title: d.title, size: d.title.length > 18 ? 200 : 270 });
    audio.play('flip', { gain: .7 });
    st.flash(d.turn, 1);
  }
  if (d.kind === 'buzzer') {
    if (d.stage === 'read' && (!b || b.stage !== 'read')) { st.focus(null); st.actAll('think'); if (b) st.cut('duel', .9); audio.say([!b && s.redo ? host('veto-yes') : null, { key: 'q-' + d.voice, text: d.prompt }], { cut: true }); }
    if (d.stage === 'answer' && b?.stage !== 'answer') { audio.play(d.by ? 'buzz-blue' : 'buzz-red', { gain: .8 }); st.press(d.by); st.flash(d.by); st.focus(d.by); st.cut('p' + d.by, .35); audio.say(host('buzz-' + d.by), { cut: true }); }
    if (d.stage === 'show' && b?.stage !== 'show') { const l = d.last; st.focus(l.point); audio.play(l.by === null ? 'aww' : l.right ? 'right' : 'wrong', { gain: .8 }); audio.say([host(l.by === null ? 'nobody' : l.right ? 'right' : 'wrong'), l.right ? null : { key: 'a-' + d.voice, text: 'Richtig ist: ' + l.answer + '.' }], { cut: true }); if (l.by !== null) { st.act(l.by, l.right ? 'point' : 'facepalm'); st.mood(l.right ? 'clap' : 'laugh', 2.6); audio.play(l.right ? 'applause' : 'laugh', { gain: .6 }); if (!l.right && chance(.45)) heckle('disaster', { patience: 3000 }); } }
  } else if (d.kind === 'picture') {
    if (!b || b.number !== d.number || b.photoId !== d.photoId) { st.focus(null); st.actAll('think'); if (b) st.cut('wide', 1.2); audio.music('game'); audio.say([!b && s.redo ? host('veto-yes') : null, host('pic-' + d.topic)], { cut: Boolean(b) || s.redo }); }
    if (d.stage !== 'load') st.wall({ mode: 'picture', canvas: games.puzzleCanvas(), hint: d.stage === 'show' ? d.last.answer : d.hint ? 'Gesucht: ' + d.hint : 'Wer oder was ist das?' });
    if (d.stage === 'read' && b?.stage === 'answer') { const w = d.wrong.by; audio.play('wrong', { gain: .8 }); audio.say(host('out-' + w), { cut: true }); st.focus(null); st.act(w, 'facepalm'); st.act(1 - w, 'think'); st.mood('laugh', 2.6); audio.play('laugh', { gain: .5 }); audio.music('game'); st.cut('wide', 1); if (chance(.5)) heckle('disaster', { patience: 4000 }); }
    if (d.stage === 'answer' && b?.stage !== 'answer') { audio.music('tense'); audio.play(d.by ? 'buzz-blue' : 'buzz-red', { gain: .8 }); st.press(d.by); st.flash(d.by); st.focus(d.by); st.cut('p' + d.by, .35); audio.say(host('buzz-' + d.by), { cut: true }); }
    if (d.stage === 'show' && b?.stage !== 'show') { const l = d.last; audio.music(null); st.focus(l.point); st.cut('wide', .8); audio.play(l.right ? 'right' : l.text ? 'wrong' : 'aww', { gain: .8 }); audio.play('zoom', { gain: .5 }); audio.say([host(l.right ? 'right' : l.text ? 'wrong-both' : 'nobody'), { key: 'a-' + d.photoId, text: 'Zu sehen war: ' + l.answer + '.' }], { cut: true }); if (l.right) { st.act(l.by, 'point'); st.mood('clap', 2.8); audio.play('applause', { gain: .6 }); } else { st.actAll('facepalm'); st.mood('laugh', 2.4); } }
  } else if (d.kind === 'liar') {
    if (d.stage === 'claim' && !b) {  st.wall({ mode: 'title', top: 'Wer lügt?', title: d.claim, titleColor: '#ffffff' }); st.cut('hostWide', 1); st.hostAct('read', 4); audio.say([...pressure(s), { key: 'q-' + d.voice, text: d.claim }], { cut: true }); }
    if (d.stage === 'vote' && (b?.stage !== 'vote' || b.number !== d.number)) { st.wall({ mode: 'title', top: d.claim, title: d.name }); st.focus(null); st.actAll('think'); st.cut(d.number % 3 === 0 ? 'duel' : 'wide', 1); audio.music(d.number > 5 ? 'tense' : 'game'); if (d.number > 5) st.mood('tense', 9); audio.play('flip', { gain: .7 }); audio.say({ key: d.nameVoice, text: d.name }, { cut: true }); }
    if (d.stage === 'vote' && b?.stage === 'vote' && b.number === d.number) d.answered.forEach((x, i) => { if (x && !b.answered[i]) { audio.play('lock', { gain: .7, rate: i ? 1.06 : 1 }); st.press(i); st.flash(i, 1); st.act(i, 'locked'); } });
    if (d.stage === 'show' && b?.stage !== 'show') {
      const l = d.trail.at(-1), [x, y] = l.right, w = x === y ? null : x ? 0 : 1; st.wall({ mode: 'title', top: l.truth ? 'Das stimmt!' : 'Gelogen!', title: l.name, titleColor: l.truth ? '#4be0a0' : '#ff6b80' });
      audio.play(l.truth ? 'right' : 'wrong', { gain: .8 }); audio.say([host(l.truth ? 'liar-true' : 'liar-false'), w === null ? x ? null : chance(.6) ? host('liar-fooled') : null : host('liar-only-' + w)], { cut: true });
      if (w !== null) { st.focus(w); st.flash(w, 1.5); st.act(w, 'point'); st.act(1 - w, 'facepalm'); st.mood(chance(.5) ? 'clap' : 'laugh', 2.2); audio.play('point', { gain: .5 }); if (d.number > 7) st.cut('p' + (1 - w), .5); }
      else if (x) { st.actAll('point'); st.mood('clap', 2); audio.play('applause', { gain: .45 }); }
      else { st.actAll('facepalm'); st.mood('laugh', 2.8); audio.play('laugh', { gain: .7 }); if (chance(.5)) heckle('disaster', { patience: 2500 }); }
    }
  } else if (d.kind === 'bid') {
    if (!b) { audio.say([...pressure(s), { key: 'q-' + d.voice, text: d.prompt }, host('bid-open')], { cut: true }); st.focus(d.turn); st.actAll('think'); return; }
    if (d.bids.length > b.bids.length) { const l = d.bids.at(-1); audio.play('lock', { gain: .8, rate: 1 + Math.min(.5, d.high * .02) }); st.press(l.by); st.flash(l.by, 1); st.act(l.by, 'point'); st.wall({ mode: 'title', top: d.title, title: String(d.high), color: l.by, titleColor: '#ffffff', size: 420 }); st.focus(1 - l.by); if (d.bids.length > 2) audio.music('tense'); if (d.stage === 'bid' && d.bids.length % 2 === 0) audio.say(host('bid-more'), { cut: true }); }
    if (d.stage === 'proof' && b.stage !== 'proof') { st.focus(d.holder); st.cut('p' + d.holder, .7); st.mood('tense', 9); audio.music('tense'); audio.play('gavel', { gain: .7 }); if (d.called !== null) st.act(d.called, 'point'); audio.say(host(d.called === null ? 'bid-time' : 'bid-call-' + d.called), { cut: true }); }
    if (d.said.length > b.said.length) { audio.play('right', { gain: .4, rate: .9 + d.said.length / d.high * .4 }); st.act(d.holder, 'point'); st.wall({ mode: 'title', top: d.title, title: d.said.length + ' von ' + d.high, titleColor: '#ffffff', size: 330 }); if (d.high - d.said.length === 1) audio.say(host('bid-last'), { cut: true }); }
    else if (d.reject && d.step !== b.step && !before.frozen) { audio.play('wrong', { gain: .5 }); st.hostAct('shrug', 1.4); audio.say(host('reject-' + d.reject.why), { cut: true }); }
  } else if (PARTY[d.kind]) PARTY[d.kind](s, d, b, st);
  else if (d.kind === 'name') { if (!b) { audio.say([...pressure(s), { key: 'q-' + d.voice, text: d.prompt }], { cut: true }); st.focus(d.turn); } }
}
/* Der Ton zu den Verwandlungen: Sekunde, was zu hören ist, Lautstärke. g- sind echte Aufnahmen, + ist Schlagwerk. */
const WORLD_SOUND = {
  casino: [[.05, 'whoosh', .7], [.34, '+stomp', 1], [.5, '+wood', .9], [.72, '+stomp', 1], [.8, 'g-spielautomat', .9], [.88, '+wood', .9], [1.12, '+stomp', 1], [1.3, 'g-klimpern', .9], [1.5, '+stomp', .9], [2.3, 'register', .8]],
  library: [[.1, 'whoosh', .8], [.78, 'hit', 1], [.8, '+stomp', 1], [.95, 'flip', 1], [1.19, 'flip', 1], [1.43, 'flip', 1], [2.0, 'whoosh', .7], [2.3, 'g-eule', .8]],
  ears: [[.1, 'whoosh', .8], [.7, 'g-luftballon', .8], [1.1, 'g-blubber', .9], [1.75, 'zoom', .7], [1.93, 'g-sektkorken', 1], [2.0, 'splat', .7]],
  music: [[.2, 'whoosh', .6], [.45, '+drum', 1], [.46, '+stomp', 1], [.85, '+drum', 1], [.86, '+stomp', 1], [1.35, '+stomp', 1], [1.36, '+drum', 1], [1.37, '+pan', .8], [1.4, 'cheer', .5]],
  mud: [[.05, 'whoosh', .7], [.16, 'g-donner', .8], [.34, '+stomp', 1], [.7, '+stomp', 1], [1.06, '+stomp', 1], [1.07, '+drum', 1], [1.36, 'g-peitsche', 1.1], [1.5, 'whoosh', .8], [1.82, 'splat', 1], [1.83, 'cannon', .7], [1.95, 'splat', .8], [2.0, 'g-schwein', 1], [2.2, 'splat', .6], [2.5, 'g-blubber', .8]],
  customs: [[.05, 'g-rollkoffer', 1], [.2, 'whoosh', .7], [.72, '+stomp', 1], [.73, 'hit', .8], [.86, 'g-reissverschluss', 1.2], [1.45, '+wood', 1], [1.6, '+stomp', .7], [1.75, '+wood', 1], [1.9, '+stomp', .7], [2.15, 'g-sektkorken', 1], [2.17, 'cheer', .5], [2.4, 'whoosh', .7], [3.02, '+stomp', 1], [3.03, 'gavel', 1], [3.4, 'bark', .8]],
  lab: [[.08, 'whoosh', .9], [.6, '+stomp', 1.2], [.62, 'splat', .7], [.95, 'g-donner', .7], [1.0, 'g-blubber', .9], [1.28, 'hit', .7], [1.55, 'hit', .8], [1.78, 'hit', .9], [2.12, 'right', 1.1], [2.13, 'cannon', .7], [2.15, '+pan', 1], [2.4, '+wood', .8], [2.6, 'cheer', .5], [2.7, '+wood', .7], [3.0, 'whoosh', .6]],
  rhyme: [[.1, 'whoosh', .9], [.6, '+stomp', 1], [.62, 'hit', .9], [.82, 'scratch', 1.2], [1.4, 'scratch', 1], [2.1, '+stomp', 1.2], [2.12, 'cannon', .6], [2.13, 'cheer', .5], [2.52, '+stomp', 1], [2.66, '+clap', 1], [2.8, '+stomp', 1], [3.05, '+clap', 1], [3.3, 'g-sektkorken', .6]],
  bath: [[.1, 'g-klorolle', 1], [.3, '+stomp', .5], [.75, '+stomp', .7], [1.2, '+stomp', .9], [1.75, 'whoosh', .9], [1.95, 'g-klospuelung', 1.1], [2.6, 'g-quietscheente', .7], [3.7, 'g-poempel', .7]],
};
addEventListener('weltwechsel', ({ detail }) => (WORLD_SOUND[detail] || []).forEach(([at, what, gain]) => what[0] === '+' ? audio.drum(what.slice(1), at * 1000, { gain }) : setTimeout(() => what.startsWith('g-') ? audio.playClips([what], { gain }).then(h => h && setTimeout(h.stop, 3200)) : audio.play(what, { gain }), at * 1000)));
const reading = s => s.redo ? host('veto-yes') : null, shout = (s, ms, f) => setTimeout(() => { if (state?.round === s.round && state.desk?.step === s.desk.step) f(); }, ms);
/* Die Party-Spiele: Was Joachim sagt, wohin die Kamera schaut und wie die Leute reagieren. */
const PARTY = {
  iq(s, d, b, st) {
    const first = !b || b.index !== d.index;
    if (d.stage === 'reveal' && (first || b.stage !== 'reveal')) { st.focus(null); st.actAll('think'); st.cut(b ? d.index % 3 === 2 ? 'duel' : 'wide' : 'hostWide', 1); st.hostAct('read', 1.6); st.wall(games.wallOf(d)); audio.music(Math.max(...d.wins) === d.need - 1 ? 'tense' : 'game'); audio.play('flip', { gain: .6 }); audio.say([!b && reading(s), !b ? pressure(s)[0] : null, host('iq-' + d.sort)], { cut: Boolean(b) || s.redo }); return; }
    if (d.stage === 'think' && b?.stage !== 'think') { st.wall(games.wallOf(d)); st.actAll('think'); st.cut('duel', 1.4); st.mood('tense', 6); return; }
    if (d.stage === 'think' && b) [0, 1].forEach(i => { if (!d.out[i] || b.out[i]) return; audio.play('wrong', { gain: .8 }); st.press(i); st.focus(1 - i); st.act(i, 'facepalm'); st.act(1 - i, 'think'); st.cut('p' + i, .4); st.mood('laugh', 2.2); audio.play('laugh', { gain: .5 }); audio.say(host('iq-wrong-' + i), { cut: true }); if (chance(.4)) heckle('disaster', { patience: 3500 }); });
    if (d.stage === 'solved' && b?.stage !== 'solved') {
      const l = d.last; audio.music('game'); st.wall(games.wallOf(d)); st.focus(l.by); audio.play(l.by !== null ? 'right' : l.wrong.length ? 'wrong' : 'aww', { gain: .8 });
      if (l.by !== null) { st.press(l.by); st.flash(l.by, 2.2); st.act(l.by, 'win'); st.act(1 - l.by, 'facepalm'); st.cut('p' + l.by, .5); st.mood('clap', 2.6); audio.play('applause', { gain: .5 }); shout(s, 850, () => audio.play('register', { gain: .4 })); audio.say(host(l.change[l.by] >= 14 ? 'iq-fast' : 'iq-right'), { cut: true }); }
      else { st.actAll('facepalm'); st.cut('wide', .7); st.mood('laugh', 2.8); audio.play('laugh', { gain: .6 }); audio.say(host(l.wrong.length > 1 ? 'iq-both' : 'iq-nobody'), { cut: true }); }
    }
  },
  allin(s, d, b, st) {
    if (d.stage === 'stake') { const hard = d.level === 3; st.focus(null); st.actAll('think'); st.cut(b ? 'wide' : 'duel', 1); st.wall({ mode: 'title', top: hard ? 'Gewinn doppelt!' : 'Thema', title: d.topic, titleColor: hard ? '#ffb27a' : '#ffffff' }); audio.music('game'); audio.play('flip', { gain: .7 }); audio.say([!b && reading(s), host(hard ? 'allin-hard' : 'allin-stake')], { cut: Boolean(b) || s.redo }); return; }
    if (d.stage === 'ask' && b?.stage !== 'ask') { const all = d.stakes.map((x, i) => x === d.chips[i] && x >= 25); audio.music('tense'); st.mood('tense', 9); audio.play('register', { gain: .6 }); if (all.some(Boolean)) { st.mood('gasp', 3); audio.play('gasp', { gain: .7 }); all.forEach((x, i) => { if (x) { st.flash(i, 2); st.act(i, 'point'); } }); if (!all.every(Boolean)) { st.focus(all[0] ? 0 : 1); st.cut('p' + (all[0] ? 0 : 1), .5); } } audio.say([all.every(Boolean) ? host('allin-all-both') : all.some(Boolean) ? host('allin-all-' + (all[0] ? 0 : 1)) : null, { key: 'q-' + d.voice, text: d.prompt }], { cut: true }); return; }
    if (d.stage === 'pay' && b?.stage !== 'pay') { const l = d.last, [x, y] = l.right, w = x === y ? null : x ? 0 : 1, broke = d.after.indexOf(0); audio.music(null); st.cut('duel', .7); st.focus(w); audio.play(x || y ? 'right' : 'wrong', { gain: .8 }); l.right.forEach((ok, i) => st.act(i, ok ? 'win' : 'facepalm')); st.mood(x || y ? 'clap' : 'laugh', 3); audio.play(x || y ? 'applause' : 'laugh', { gain: .6 }); if (broke >= 0) { audio.play('fail', { gain: .6 }); if (chance(.7)) heckle('disaster', { patience: 4000 }); }
      audio.say([broke >= 0 && d.after[1 - broke] > 0 ? host('allin-broke-' + broke) : host(w !== null ? 'allin-win-' + w : x ? 'allin-both' : 'allin-lost'), l.loan.every(Boolean) ? null : l.loan[0] ? host('allin-loan-0') : l.loan[1] ? host('allin-loan-1') : null], { cut: true }); }
  },
  lexikon(s, d, b, st) {
    if (d.stage === 'write' && (!b || b.stage !== 'write')) { st.focus(null); st.actAll('think'); st.cut('hostWide', 1); st.hostAct('read', 3); st.wall({ mode: 'title', top: 'Was ist das?', title: d.word }); audio.music('game'); audio.play('flip', { gain: .7 }); audio.say([!b && reading(s), { key: 'q-' + d.voice, text: lexAsk(d.word) }, host('lex-write')], { cut: true }); return; }
    if (d.stage === 'vote' && b?.stage !== 'vote') { st.cut('wide', 1); audio.music('tense'); audio.play('hit', { gain: .4 }); audio.say(host('lex-vote'), { cut: true }); return; }
    if (d.stage === 'truth' && b?.stage !== 'truth') {
      // Erst die Wahl, dann fliegt eine Lüge nach der anderen auf, zuletzt die Wahrheit. Den Takt gibt die Karte vor.
      const plan = games.unveil(d), [f, g] = d.fooled, [x, y] = d.found, name = i => s.players[i].name, by = p => p === null ? null : d.options[p].by;
      audio.music(null); audio.play('drumroll', { gain: .4 }); st.focus(null); st.cut('duel', .8); st.mood('tense', plan.truth / 1000); st.wall({ mode: 'title', top: d.word, title: 'Wer hat gelogen?', titleColor: '#ffffff' });
      plan.picks.forEach((ms, i) => { if (d.picks[i] !== null) shout(s, ms, () => { audio.play('lock', { gain: .7, rate: i ? 1.06 : 1 }); st.press(i); st.flash(i, 1); }); });
      d.options.forEach((o, i) => {
        if (o.by === 'truth') return;
        if (o.by === 'house') { if (d.options.findIndex(q => q.by === 'house') === i) shout(s, plan.at[i], () => { audio.play('flip', { gain: .7 }); d.picks.forEach((p, w) => { if (by(p) === 'house') st.act(w, 'facepalm'); }); }); return; }
        const liar = o.by, hit = d.fooled[1 - liar];
        shout(s, plan.at[i], () => { st.wall({ mode: 'title', top: 'Gelogen von', title: name(liar), color: liar, titleColor: '#ffffff', size: 300 }); st.flash(liar, 2); st.act(liar, hit ? 'win' : 'sad'); audio.play(hit ? 'point' : 'wrong', { gain: .6 }); if (hit) { st.focus(1 - liar); st.cut('p' + (1 - liar), .5); st.act(1 - liar, 'facepalm'); st.mood('laugh', 2.6); audio.play('laugh', { gain: .7 }); } });
      });
      shout(s, plan.truth, () => {
        audio.play(x || y ? 'right' : 'aww', { gain: .8 }); st.cut('duel', .7); st.wall({ mode: 'title', top: d.word, title: d.meaning, size: 120 }); d.found.forEach((ok, i) => { if (ok) st.act(i, 'win'); });
        const trick = f && !g ? 1 : g && !f ? 0 : null; if (trick !== null) { st.focus(trick); st.flash(trick, 2); } st.mood(f || g ? 'laugh' : 'clap', 3); audio.play(f || g ? 'laugh' : 'applause', { gain: .6 });
        audio.say([host(f && g ? 'lex-fooled-both' : trick !== null ? 'lex-fooled-' + trick : x && y ? 'lex-found' : 'lex-house'), { key: 'a-' + d.voice, text: d.word + ': ' + d.meaning + '.' }], { cut: true }); if (f || g) heckle('disaster', { patience: 7000 });
      });
      shout(s, plan.sum, () => { seen['lex' + s.round + ':' + d.step] = true; bugPatch(state); if (d.gain.some(Boolean)) audio.play('register', { gain: .5 }); });
    }
  },
  ears(s, d, b, st) {
    if (d.stage === 'listen' && b?.stage !== 'listen') { st.focus(null); st.actAll('think'); st.cut('wide', 1); st.wall({ mode: 'title', top: 'Ohren auf!', title: { noise: 'Was ist das?', reverse: 'Rückwärts', crowd: 'Wer sagt was?' }[d.sort] }); audio.music(null); audio.say([!b && reading(s), host('ears-' + d.sort)], { cut: true }); return; }
    if (d.stage === 'guess' && (b?.stage !== 'guess' || b.by !== d.by)) { const second = b?.stage === 'guess'; if (second) { audio.play('wrong', { gain: .8 }); st.act(1 - d.by, 'facepalm'); st.mood('laugh', 2); audio.play('laugh', { gain: .5 }); } else audio.play(d.by ? 'buzz-blue' : 'buzz-red', { gain: .8 }); st.press(d.by); st.flash(d.by); st.focus(d.by); st.cut('p' + d.by, .4); audio.say(host('buzz-' + d.by), { cut: true }); return; }
    if (d.stage === 'heard' && b?.stage !== 'heard') { const l = d.last; st.cut('wide', .8); st.focus(l.by); audio.play(l.by === null ? 'aww' : 'right', { gain: .8 }); audio.say(host(l.by !== null ? 'right' : l.wrong.length ? 'wrong-both' : 'nobody'), { cut: true }); if (l.by !== null) { st.act(l.by, 'win'); st.mood('clap', 2.6); audio.play('applause', { gain: .5 }); } else { st.actAll('facepalm'); st.mood('laugh', 2.4); } }
  },
  tug(s, d, b, st) {
    const loose = 1 - (d.pos > 0 ? 1 : 0);
    if (d.stage === 'ready') { if (b) return; st.focus(null); st.actAll('think'); st.cut('duel', 1); st.wall({ mode: 'title', top: 'Tauziehen', title: d.title }); audio.music('game'); audio.say([...pressure(s), reading(s), host('tug-ready')], { cut: true }); return; }
    if (d.stage === 'pull' && b?.stage !== 'pull') { audio.play('hit', { gain: .8 }); audio.play('cheer', { gain: .5 }); st.mood('cheer', 3); st.cut('duel', .8); audio.say(host('tug-go'), { cut: true }); }
    if (d.stage === 'splash' && b?.stage !== 'splash') { const l = 1 - d.won; audio.music(null); st.focus(l); st.cut('p' + l, .4); st.act(d.won, 'win'); st.act(l, 'hit'); st.flash(d.won, 3); st.wall({ mode: 'title', top: 'Im Matsch', title: s.players[l].name, color: l, titleColor: '#ffffff', size: 300 }); audio.play('whoosh', { gain: .6 }); shout(s, 900, () => { audio.play('pit-dunk', { gain: 1 }); audio.play('splat', { gain: .8, rate: .7 }); if (l === s.me) splatter(null, 3, 900, () => {}, true); audio.playClips(['g-blubber'], { gain: .9 }).then(h => h && setTimeout(h.stop, 1800)); audio.play('laugh', { gain: .8 }); st.mood('laugh', 3); }); audio.say(host('tug-mud-' + l), { cut: true }); if (chance(.7)) heckle('mud', { patience: 5000 }); return; }
    if (d.stage !== 'pull' || !b || b.stage !== 'pull') return;
    [0, 1].forEach(i => { if (d.at[i] === b.at[i]) return; const l = d.last[i]; if (l.right) { if (l.by > 1) { st.flash(i, 1.5); st.act(i, 'point'); if (!audio.isTalking() && chance(.6)) audio.say(host('tug-heave-' + i)); } } else { st.act(i, 'facepalm'); if (chance(.35)) { st.mood('laugh', 2); audio.play('laugh', { gain: .35 }); } } });
    // Wird es eng, zieht die Musik an. Wächst die Grube, sagt Joachim Bescheid.
    const tight = d.pos && d.reach - Math.abs(d.pos) <= 2; if (d.reach < b.reach) { audio.play('hit', { gain: .5 }); st.mood('gasp', 1.5); if (d.reach === d.start - 1 || d.reach === 1) audio.say(host(d.reach === 1 ? 'tug-last' : 'tug-grow')); }
    if (tight && seen.tight !== s.round + ':' + loose) { seen.tight = s.round + ':' + loose; audio.music('tense'); st.mood('tense', 6); st.focus(loose); st.cut('duel', .8); if (!audio.isTalking()) audio.say(host('tug-close-' + loose)); }
  },
  rhyme(s, d, b, st) {
    const other = 1 - d.turn, name = i => s.players[i].name;
    if (d.stage === 'poem') {
      if (b) return; st.focus('h'); st.actAll('think'); st.cut('hostWide', 1); st.hostAct('read', (d.deadline - d.since) / 1000 - 1.5); st.wall({ mode: 'title', top: 'Reim dich auf', title: '...', size: 300 }); audio.music('game'); audio.say([{ key: 'q-' + d.voice, text: rhymeAsk(d.verse, d.word) }], { cut: true });
      shout(s, (d.deadline - d.since) * .64, () => { st.wall({ mode: 'title', top: 'Reim dich auf', title: d.word, titleColor: '#ffd34e', size: d.word.length > 9 ? 230 : 330 }); audio.drum('stomp', 0, { gain: .9 }); audio.play('hit', { gain: .5 }); st.mood('gasp', 1.2); }); return;
    }
    if (d.stage === 'play' && b?.stage === 'poem' || !b) { st.wall({ mode: 'title', top: 'Reim dich auf', title: d.word, titleColor: '#ffd34e', size: d.word.length > 9 ? 230 : 330 }); st.focus(d.turn); st.cut('p' + d.turn, .8); st.act(d.turn, 'think'); audio.say(host('rhyme-go-' + d.turn), { cut: true }); return; }
    if (d.said.length > b.said.length) {
      const l = d.said.at(-1), n = d.said.length; st.act(l.by, 'point'); st.press(l.by); st.flash(l.by, .8); st.act(d.turn, 'think'); st.focus(d.turn); st.cut(n % 5 === 0 ? 'duel' : 'p' + d.turn, .6);
      // Bass und Klatschen, dazu kippt die Tonhöhe mit jedem Reim höher
      audio.drum('stomp', 0, { gain: .9, pan: l.by ? .4 : -.4 }); audio.drum('clap', .16, { gain: .7, pan: l.by ? .4 : -.4 }); audio.play('right', { gain: .28, rate: .9 + Math.min(12, n) * .04 });
      if (l.wild) { st.mood('laugh', 2.2); audio.play('laugh', { gain: .45 }); audio.say(host('rhyme-pass')); }
      else if (n % 6 === 0) { st.mood('cheer', 2.6); audio.play('cheer', { gain: .45 }); audio.say(host('rhyme-flow')); if (chance(.5)) heckle('rap', { patience: 3000 }); }
      if (n === 9) { audio.music('tense'); st.mood('tense', 7); audio.say(host('rhyme-fast')); }
      return;
    }
    if (d.stage === 'judge' && b.stage !== 'judge') { st.focus(other); st.cut('p' + other, .5); st.act(d.turn, 'win'); st.act(other, 'think'); st.mood('gasp', 1.6); audio.play('gasp', { gain: .5 }); audio.play('zoom', { gain: .4 }); st.wall({ mode: 'title', top: 'Gilt das?', title: d.claim.text, color: d.turn, titleColor: '#ffffff', size: d.claim.text.length > 9 ? 200 : 300 }); audio.say(host('rhyme-judge-' + other), { cut: true }); return; }
    if (d.reject && d.fails !== b.fails) {
      const j = d.reject; st.act(j.by, 'facepalm'); audio.play('wrong', { gain: .5 });
      if (j.why === 'veto') { st.wall({ mode: 'title', top: 'Reim dich auf', title: d.word, titleColor: '#ffd34e', size: d.word.length > 9 ? 230 : 330 }); audio.play('gavel', { gain: .7 }); st.act(1 - j.by, 'point'); st.focus(j.by); st.cut('p' + j.by, .5); st.mood('boo', 2); audio.play('boo', { gain: .4 }); audio.say(host('rhyme-veto-' + (1 - j.by)), { cut: true }); if (chance(.5)) heckle('rap', { patience: 2500 }); }
      else { st.hostAct('shrug', 1.4); if (!audio.isTalking() || j.why === 'no') audio.say(host('rhyme-' + j.why), { cut: true }); if (chance(.3)) { st.mood('laugh', 1.8); audio.play('laugh', { gain: .35 }); } }
    }
  },
  customs(s, d, b, st) {
    const thief = d.turn, cop = 1 - thief;
    if (d.stage === 'pack' && b?.stage !== 'pack') { st.focus(thief); st.act(thief, 'think'); st.act(cop, 'idle'); st.cut(b ? 'p' + thief : 'duel', 1); st.wall({ mode: 'title', top: 'Zoll!', title: d.trip, size: 170 }); audio.music('game'); audio.say([!b && reading(s), host('customs-pack-' + thief)], { cut: Boolean(b) || s.redo }); return; }
    if (d.stage === 'check' && b?.stage !== 'check') { st.focus(cop); st.act(cop, 'point'); st.act(thief, 'think'); st.cut('p' + cop, .8); st.mood('tense', 9); audio.music('tense'); audio.playClips(['g-rollkoffer'], { gain: .8 }).then(h => h && setTimeout(h.stop, 1600)); audio.say(host('customs-check-' + cop), { cut: true }); return; }
    if (d.stage === 'check' && b) {
      const asked = d.asked.length > b.asked.length, said = !asked && d.asked.at(-1)?.a && !b.asked.at(-1)?.a; if (asked) { audio.play('gavel', { gain: .45 }); st.act(cop, 'point'); st.focus(thief); st.cut('p' + thief, .6); } if (said) { st.act(thief, 'point'); st.focus(cop); st.cut('p' + cop, .8); if (chance(.5)) { st.mood('laugh', 2); audio.play('laugh', { gain: .45 }); } }
      if (d.dog !== null && b.dog === null) { if (d.dog) audio.play('bark', { gain: .9 }); else audio.playClips(['g-schnarchen'], { gain: 1 }).then(h => h && setTimeout(h.stop, 1900)); st.mood(d.dog ? 'gasp' : 'laugh', 2.4); st.act(thief, d.dog ? 'facepalm' : 'win'); shout(s, 1500, () => audio.say(host(d.dog ? 'customs-bark' : 'customs-yawn'))); }
      return;
    }
    if (d.stage === 'open' && b?.stage !== 'open') {
      const l = d.last, w = d.gain[0] ? 0 : 1, big = l.value === 3; audio.music(null); st.focus(null); st.cut('duel', .7); st.mood('tense', 1.4); st.wall({ mode: 'title', top: l.opened ? 'Aufreißen!' : l.slept ? 'Zoll pennt' : 'Durchgewinkt', title: 'Und drin war …', titleColor: '#ffffff' });
      if (l.opened) { audio.play('drumroll', { gain: .4 }); audio.playClips(['g-reissverschluss'], { gain: 1 }).then(h => h && setTimeout(h.stop, 1400)); } else audio.playClips(['g-rollkoffer'], { gain: .9 }).then(h => h && setTimeout(h.stop, 1500)); if (l.slept) audio.playClips(['g-schnarchen'], { gain: .8 }).then(h => h && setTimeout(h.stop, 1500));
      shout(s, games.SEARCH.open, () => { st.wall({ mode: 'title', top: 'Und drin war', title: d.goods[l.pick].name, size: 140, titleColor: l.value ? '#ffb27a' : '#8adf9a' }); audio.play(l.value ? 'cannon' : 'splat', { gain: .7 }); audio.play(big ? 'gasp' : 'laugh', { gain: .7 }); st.focus(w); st.cut('p' + w, .6); st.act(w, 'win'); st.act(1 - w, 'facepalm'); st.flash(w, 2.5); st.mood(big ? 'cheer' : 'laugh', 3); audio.say(host(l.slept ? 'customs-slept' : l.opened ? l.value ? 'customs-caught-' + cop : 'customs-innocent-' + thief : l.value ? 'customs-through-' + thief : 'customs-clean'), { cut: true }); if (l.value > 1 && chance(.7)) heckle('border', { patience: 5000 }); });
      shout(s, games.SEARCH.sum, () => { seen['lex' + s.round + ':' + d.step] = true; bugPatch(state); audio.play('register', { gain: .5 }); });
    }
  },
  curling(s, d, b, st) {
    if (d.stage === 'aim') { const last = d.left[0] + d.left[1] === 1; st.focus(d.turn); st.cut(b ? 'p' + d.turn : 'wide', .9); st.act(d.turn, 'think'); st.wall({ mode: 'title', top: 'Klorollen-Curling', title: d.name }); audio.music(last ? 'tense' : 'game'); if (!b) audio.say([...pressure(s), host('curl-turn-' + d.turn)], { cut: true }); else if (last) { st.mood('tense', 9); audio.say(host('curl-last')); } else if (chance(.4)) audio.say(host('curl-turn-' + d.turn)); return; }
    const l = d.last; if (l.skipped) { audio.play('aww', { gain: .6 }); st.act(l.by, 'facepalm'); return; }
    st.act(l.by, 'point'); st.cut('high', .8); const ms = Math.max(300, d.deadline - d.since - 1000);
    shout(s, ms, () => { const mine = l.out.includes(l.by), hit = l.out.includes(1 - l.by) || l.before.some(r => !d.rolls.some(x => x.by === r.by && x.x === r.x && x.y === r.y)), near = d.standing.by === l.by && Math.min(...d.rolls.filter(r => r.by === l.by).map(r => Math.hypot(r.x - 12, r.y))) < .6; if (hit) { st.mood('cheer', 2.6); audio.play('cheer', { gain: .5 }); st.act(1 - l.by, 'facepalm'); audio.say(host('curl-hit')); } else if (mine) { st.mood('laugh', 2.4); audio.play('laugh', { gain: .6 }); st.act(l.by, 'facepalm'); audio.say(host('curl-out')); } else if (near) { st.mood('clap', 2.4); audio.play('applause', { gain: .55 }); st.act(l.by, 'win'); audio.say(host('curl-near')); } });
  },
};
/* Kleine Ereignisse innerhalb einer Runde: Einloggen, abgelehnte Antwort, neuer Begriff. */
function notice(s, before) {
  if (!before || before.round !== s.round || before.phase !== s.phase || before.frozen) return; const st = show();
  if (s.phase === 'guess' && !s.desk && !VISUAL_GAMES.includes(s.type)) s.players.forEach((p, i) => { if (p.locked && !before.players[i].locked) { audio.play('lock', { gain: .8, rate: i ? 1.06 : 1 }); st.press(i); st.flash(i, 1); setTimeout(() => st.act(i, 'locked'), 420); audio.say(host('lock-' + i)); if (chance(.35)) heckle('locked', { patience: 3500 }); } });
  if (s.desk?.kind === 'name' && s.desk.stage === 'play' && before.desk?.stage === 'play') { const a = before.desk, d = s.desk; if (d.said.length > a.said.length) { const l = d.said.at(-1); audio.play('right', { gain: .4, rate: .95 + (d.said.length % 6) * .05 }); st.act(l.by, 'point'); st.focus(d.turn); if (d.said.length % 7 === 0) { st.mood('clap', 2.5); audio.play('applause', { gain: .5 }); } } else if (d.reject && d.step !== a.step) { audio.play('wrong', { gain: .5 }); st.hostAct('shrug', 1.6); audio.say(host('reject-' + d.reject.why), { cut: true }); } }
}
const badness = { map: { germany: 220, europe: 1100, world: 4500, america: 1600 } };
export function judge(r) {
  const [a, b] = r.entries, tie = Boolean(a.tie), none = !tie && !a.won && !b.won, w = tie || none ? null : a.won ? 0 : 1, l = w === null ? null : 1 - w; if (tie || none) return { kind: tie ? 'tie' : 'none', w, l };
  if (VISUAL_GAMES.includes(r.type)) return {kind:'desk',w,l};
  if (r.tallies) return { kind: 'desk', w, l }; if (r.entries[l].guess === null) return { kind: 'missed', w, l };
  const map = PINS.includes(r.type), eye = r.type === 'eye', limit = map ? badness.map[r.region] : eye ? r.span * .32 : r.type === 'time' ? 45 : r.type === 'sort' ? 7 : r.answer * .85, near = map ? limit * .12 : eye ? r.span * .04 : r.type === 'time' ? 3 : r.type === 'sort' ? 1 : r.answer * .07, best = r.entries[w].error, worst = r.entries[l].error;
  return { kind: best <= (map ? 2 : eye ? r.span * .008 : 0) ? 'exact' : best <= near ? 'close' : 'normal', w, l, disaster: worst >= limit };
}
// Die Karte taucht ab, damit man den Schlamassel sieht.
const duck = on => { app.querySelector('.card')?.classList.toggle('duck', on); [60, 200, 340, 480].forEach(ms => setTimeout(raise, ms)); };
/* Völlig absurde Antwort: Das Publikum läuft rot an, dann fliegen Tomaten. Wer selbst schuld ist, bekommt auch welche auf den Bildschirm. */
function riot(s, wild, w) {
  const st = show(), live = () => state?.phase === 'reveal' && state.round === s.round, at = (ms, fn) => setTimeout(() => { if (live()) fn(); }, ms), calm = matchMedia('(prefers-reduced-motion: reduce)').matches || !studio;
  st.mood('rage', 7.4); audio.play('boo', { gain: 1 }); audio.play('gasp', { gain: .6 }); wild.forEach(i => { st.act(i, 'hit'); st.flash(i, 5); }); heckle('tomato', { patience: 9000 }); if (calm) return;
  at(900, () => { duck(true); st.cut(wild[0] ? 'crowdR' : 'crowdL', .6); st.tomatoes(wild, 26 + wild.length * 8, 4); });
  at(2300, () => { st.cut(wild.length > 1 ? 'duel' : 'p' + wild[0], .5); st.focus(wild.length > 1 ? null : wild[0]); audio.play('whoosh', { gain: .5, rate: 1.3 }); });
  at(3600, () => audio.play('laugh', { gain: .7 }));
  if (wild.includes(s.me)) at(4300, () => splatter(null, 4, 0, () => audio.play('splat', { gain: .8, rate: .7 })));
  at(5600, () => { duck(false); st.cut('duel', 1.4); wild.forEach(i => { if (i !== w) st.act(i, 'sad'); }); heckle('tomato', { patience: 5000 }); });
}
/* Der ganz seltene Skandal: Aufstand mit Panzer oder ein Zuschauer flieht mit der Rakete. Was auf der Bühne passiert, steht in studio/scandal.mjs,
   hier kommen Stimmen, Tafel und Karte dazu. rest sind die Sätze, die Joachim Jürgen erst hinterher loswird. */
const SCANDAL = { revolt: 21_600, rocket: 21_000 }, LEAD = 3600;
function uproar(s, rest) {
  const { kind, by } = s.result.scandal, st = show(), live = () => state?.phase === 'reveal' && state.round === s.round, at = (sec, fn) => setTimeout(() => { if (live()) fn(); }, LEAD + sec * 1000), calm = matchMedia('(prefers-reduced-motion: reduce)').matches || !studio, tell = (g, more = []) => audio.say([host(g), ...more], { cut: true }), shout = g => audio.heckle(crowdLine(g), { patience: 1500, over: true, pan: by ? .5 : -.5 }), wall = (top, title, size = 230) => st.wall({ mode: 'title', top, title, size });
  st.mood('gasp', 3.4); audio.play('gasp', { gain: .7 }); audio.play('murmur', { gain: .6 }); st.act(by, 'facepalm'); st.flash(by, 3.4);
  at(-.5, () => { if (!calm) duck(true); }); at(0, () => { audio.music(null); st.scandal(kind, by); wall('Eilmeldung', kind === 'revolt' ? 'Aufstand!' : 'Einer geht', kind === 'revolt' ? 230 : 200); tell(kind + '-start'); });
  if (calm) at(9, () => tell(kind + '-end-' + by, rest));
  else if (kind === 'revolt') { at(7.3, () => shout('revolt')); at(8.6, () => tell('revolt-tank')); at(9.2, () => wall('Achtung', 'Panzer!', 260)); at(12.8, () => wall('Alle wieder', 'Hinsetzen!', 200)); at(15.7, () => tell('revolt-end-' + by, rest)); }
  else { at(2.9, () => shout('rocket')); at(4.8, () => wall('Nächster Halt', 'Weltall')); at(6.9, () => tell('rocket-shape')); [3, 2, 1].forEach((n, i) => at(10.4 + i * .27, () => { wall('Start in', String(n), 420); audio.play('count', { gain: .6 }); })); at(11.2, () => wall('Und', 'Tschüss!', 260)); at(14, () => { wall('Publikum', 'Minus 1', 230); tell('rocket-end-' + by, rest); }); }
  setTimeout(() => { if (!live()) return; duck(false); st.focus(null); st.wall(wallFor(s)); st.cut('duel', 1.4); st.act(by, 'sad'); audio.music('game'); }, SCANDAL[kind] - 300);
}
function finish(s) {
  globalThis.director?.react(s.result,stageState(s),-1);
  const st = show(), r = s.result, wild = r.entries.flatMap((e, i) => e.wild ? [i] : []), j = judge(r), says = [], numeric = ['estimate', 'price', 'time'].includes(r.type); if (numeric) says.push({ key: 'a-' + r.voice, text: r.type === 'time' || r.unit === 'Jahr' ? 'Es war das Jahr ' + r.answer + '.' : 'Richtig sind ' + fmt(r.answer) + ' ' + r.unit + '.' });
  if (r.place && !/^geo-/.test(r.id)) says.push({ key: 'a-' + r.id, text: 'Gesucht war: ' + r.place + '.' });
  if (r.setup && ['share', 'count'].includes(r.setup.kind)) says.push({ key: 'a-' + r.id, text: 'Richtig sind ' + r.answer + ' ' + r.unit + '.' });
  const known = says.length;
  if (j.w !== null) { st.act(j.w, 'win'); st.act(j.l, j.disaster || j.kind === 'missed' ? 'facepalm' : 'sad'); st.focus(j.w); st.flash(j.w, 2.5); st.cut('p' + j.w, 1.1); audio.play('point', { gain: .8 }); }
  if (wild.length) { j.kind = j.kind === 'tie' || j.kind === 'none' ? j.kind : 'normal'; j.disaster = false; }
  const cheer = () => { st.mood(j.kind === 'exact' ? 'cheer' : 'clap', j.kind === 'exact' ? 5 : 3.6); audio.play(j.kind === 'exact' ? 'cheer' : 'applause', { gain: j.kind === 'normal' ? .6 : .85 }); };
  if (j.kind === 'tie') { says.push(host(r.reason === 'complete' ? 'complete' : r.reason === 'even' ? 'liar-even' : r.reason === 'silent' ? 'bid-silent' : 'tie')); st.actAll('point'); st.mood('gasp', 3); audio.play('gasp'); heckle('tie', { patience: 7000 }); }
  else if (r.reason === 'missing') { st.actAll('idle'); st.hostAct('shrug', 3); }
  else if (j.kind === 'none') { says.push(host('none')); st.actAll('sad'); st.hostAct('shrug', 3); st.mood('boo', 4); audio.play('boo'); heckle('missed', { patience: 7000 }); }
  else if (j.kind === 'desk') { says.push(host(r.reason === 'proved' || r.reason === 'bluff' ? 'bid-' + r.reason : (r.set.single ? 'desk-' : 'won-') + j.w)); cheer(); if (r.reason === 'bluff') { audio.play('laugh', { gain: .6 }); st.act(j.l, 'facepalm'); } if (chance(.6)) heckle('normal', { patience: 7000 }); }
  else if (j.kind === 'missed') { says.push(host('missed-' + j.l)); st.mood('boo', 4); audio.play('boo', { gain: .85 }); heckle('missed', { patience: 9000 }); }
  else if (j.disaster) { says.push(host('bad-' + j.l), j.kind === 'exact' ? host('exact-' + j.w) : null); st.hostAct('point' + j.l, 4); cheer(); setTimeout(() => { if (state?.phase !== 'reveal') return; st.cut('p' + j.l, .9); st.focus(j.l); st.mood('boo', 4.5); audio.play('boo', { gain: .95 }); setTimeout(() => audio.play('laugh', { gain: .55 }), 1500); }, 1900); heckle('disaster', { patience: 12000 }); }
  else { says.push(host(j.kind + '-' + j.w)); cheer(); st.hostAct('point' + j.w, 3); heckle(j.kind, { patience: 9000 }); }
  if (wild.length) { says.length = known; if (!r.scandal) { says.push(host(wild.length > 1 ? 'tomato-both' : 'tomato-' + wild[0])); riot(s, wild, j.w); } }
  const top = r.set.winners[0], big = top === undefined || !r.set.doubled.some(Boolean) ? null : r.set.doubled[top] ? 'bigmouth-win-' + top : 'bigmouth-lose-' + (1 - top);
  if (r.set.early) says.push(host('early-' + r.set.winners[0]));
  else if (r.set.single && big) says.push(host(big));
  else if (r.set.over && !r.set.single && !r.set.playoff && r.set.winners.length) { says.push(host(big || 'set-' + r.set.winners[0])); if (!wild.length) setTimeout(() => { if (state?.phase !== 'reveal' || state.round !== s.round) return; r.set.winners.forEach(i => { st.flash(i, 3); st.act(i, 'win'); }); st.mood('cheer', 4); audio.play('cheer', { gain: .8 }); }, 1400); }
  // Das Rad wartet kurz, bis Joachim Jürgen das Ergebnis verkündet hat. Die Einzelheiten der letzten Frage spart er sich dann.
  if (r.set.wheel) { if (!wild.length) says.splice(known, 99, says.slice(known).findLast(Boolean)); const due = Date.now() + (r.scandal ? SCANDAL[r.scandal.kind] + 300 : wild.length ? 7600 : 2300), wait = () => audio.isBusy() && Date.now() < due + 2000 ? setTimeout(wait, 120) : wheel(s); setTimeout(wait, due - Date.now()); }
  if (r.scandal) uproar(s, r.set.wheel ? [] : says.splice(known));
  audio.say(says, { cut: true }); if (!r.scandal) setTimeout(() => { if (state?.phase === 'reveal' && state.round === s.round) audio.music('game'); }, 4500);
}
/* Nach einem gewonnenen Spiel dreht Joachim Jürgen auf der Bühne das Glücksrad. Wer erst später dazukommt, sieht nur noch die Auflösung. */
function wheel(s) {
  if (state?.phase !== 'reveal' || state.round !== s.round || state.deadline - (Date.now() + offset) < 3000) return;
  const st = show(), { by } = s.result.set.wheel, name = s.players[by].name, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  st.focus('h'); st.cut('wheel', .7); st.act(by, 'think'); st.mood('tense', 4.4); st.wall({ mode: 'title', top: 'Glücksrad', title: name, size: 180, sub: 'JJ dreht!', color: by }); audio.play('whoosh', { gain: .6 }); audio.say(host('wheel-spin'));
  showWheel(s, { calm, stage: st, move: raise,
    thud() { audio.play('hit', { gain: .55, rate: .8 }); }, pull() { audio.play('whoosh', { gain: .6, rate: 1.25 }); audio.play('drumroll', { gain: .3 }); },
    done({ hit, prize }, word, sub) {
      st.wall({ mode: 'title', top: hit ? name : 'Glücksrad', title: word + '!', size: word.length < 7 ? 170 : word.length < 11 ? 120 : 100, sub, color: hit ? by : undefined }); st.act(by, hit ? 'win' : 'facepalm'); st.act(1 - by, hit ? 'facepalm' : 'win'); st.hostAct(hit ? 'cheer' : 'shrug', 2); st.mood(hit ? 'cheer' : 'laugh', 2.6);
      audio.play(hit ? 'right' : 'fail', { gain: hit ? .7 : .45 }); audio.play(hit ? 'cheer' : 'laugh', { gain: .6 }); if (!hit && !calm) st.blank(prize, by); if (prize === 'ice') audio.play('dondurma', { gain: .5 }); if (prize === 'paper') audio.playClips(['g-klorolle'], { gain: .8 }).then(h => h && setTimeout(h.stop, 1500)); audio.say(host(prize === 'ice' ? 'wheel-ice-' + by : hit ? 'wheel-hit-' + by : chance(.25) ? 'wheel-miss' : 'wheel-' + prize), { cut: true });
    }, look({ hit, prize }) { const far = ['haufen', 'furz'].includes(prize); st.focus(far ? null : by); st.cut(far && !calm ? 'duel' : (hit ? 'roll' : 'blank') + by, hit ? .75 : .6); }, end() { st.focus(null); st.cut('duel', 1.2); } });
}
/* Das Spiel ist gewählt. Kurz darauf verwandelt sich das Studio. */
function picked(s) {
  const st = show(), { by, late } = s.offer; audio.play('register', { gain: .5 }); audio.play('whoosh', { gain: .5 }); st.press(by); st.flash(by, 1.4); st.act(by, late ? 'facepalm' : 'point'); st.act(1 - by, 'facepalm'); st.mood(late ? 'laugh' : 'cheer', 2); audio.play(late ? 'laugh' : 'applause', { gain: .45 }); if (late) audio.say(host('pick-late'), { cut: true });
}
// ---------- Uhr ----------
function tick() {
  if (!state) return; const s = state, now = s.frozen ? s.frozen.since : Date.now() + offset, left = Math.max(0, s.deadline - now), total = s.desk ? s.desk.deadline - s.desk.since : s.phaseMs, sec = Math.ceil(left / 1000), fill = $('tapeFill');
  if (fill && total) { fill.parentElement.style.setProperty('--left', Math.max(0, Math.min(1, left / total)).toFixed(4)); $('tapeNo').textContent = sec; fill.parentElement.classList.toggle('low', s.phase === 'guess' && sec <= 10); }
  papers(s, s); cones(s); if (s.phase === 'announce') jokers.patchAnnounce(s, act);
  if (s.pause) return pause.tick(s, Date.now() + offset);
  if (s.veto && $('vetoFill')) { const rest = Math.max(0, s.veto.until - (Date.now() + offset)); $('vetoFill').parentElement.style.setProperty('--left', (rest / (s.veto.until - s.veto.since)).toFixed(4)); $('vetoNo').textContent = Math.ceil(rest / 1000); return; }
  const auto = $('auto'); if (auto) auto.textContent = sec > 0 ? `Weiter in ${sec} s` : '';
  if (s.phase === 'pick' && s.offer.by === s.me && !s.offer.chosen && sec <= 5 && sec > 0 && seen.sec !== 'pick' + s.round + sec) { seen.sec = 'pick' + s.round + sec; audio.play(sec % 2 ? 'tick' : 'tock', { gain: .7 }); }
  if (s.phase !== 'guess'||VISUAL_GAMES.includes(s.type)) return; const mine = s.desk ? s.desk.kind === 'liar' ? s.desk.stage === 'vote' && s.desk.pick === null : PARTY[s.desk.kind] ? ({ stake: 1, ask: 1, write: 1, vote: 1 }[s.desk.stage] ? s.desk.mine === null : s.desk.stage === 'listen' || s.desk.stage === 'guess' && s.desk.by === s.me || ['aim', 'pack', 'play'].includes(s.desk.stage) && s.desk.turn === s.me || s.desk.stage === 'judge' && s.desk.turn !== s.me || s.desk.stage === 'check' && s.desk.turn !== s.me) : !['name', 'bid'].includes(s.desk.kind) ? s.desk.stage === 'answer' && s.desk.by === s.me : s.desk.turn === s.me : s.myGuess === null;
  if (sec <= 10 && sec > 0 && seen.sec !== s.round + ':' + (s.desk?.step ?? '') + ':' + sec) { seen.sec = s.round + ':' + (s.desk?.step ?? '') + ':' + sec; if (!s.desk && sec === 10) { if (!tension) { tension = true; audio.music('tense'); show().mood('tense', 10); audio.say(host('hurry')); } } if (sec <= 5 && mine) audio.play(sec % 2 ? 'tick' : 'tock', { gain: .7 }); }
  if (!s.desk && sec > 13 && !audio.isTalking() && performance.now() - chatterAt > 13000) { chatterAt = performance.now(); if (chance(.75)) heckle('thinking', { patience: 1500 }); }
}
setInterval(tick, 100);
// ---------- Start, Lobby, Finale ----------
const invite = (new URL(location.href).searchParams.get('room') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
function landing() {
  globalThis.director?.home();
  const name = store.get(localStorage, 'pmd-name') || '';
  app.innerHTML = `<section class="landing"><div class="brand"><h1 class="logo">Pi mal<br>Duell!</h1><p class="slogan">Knapp daneben gewinnt.</p></div><div class="card door"><p class="pitch">Zwei Großmäuler, ein Moderator und ein Publikum, das Klorollen jongliert und blankzieht.</p><label class="line">Dein Name<input id="name" maxlength="20" autocomplete="nickname" value="${esc(name)}" placeholder="So steht er am Pult"></label>
    <form id="join" class="join"><label class="line">Raumcode<input id="code" maxlength="5" autocapitalize="characters" autocomplete="off" spellcheck="false" value="${esc(invite)}" placeholder="z. B. AB2CD"></label><button class="go ${invite ? '' : 'plain'}">Beitreten</button></form><div class="or">oder</div><button class="go wide ${invite ? 'plain' : ''}" id="create">Neuen Raum aufmachen</button></div></section>`;
  $('create').insertAdjacentHTML('afterend','<button id="preview" type="button">▷ Studio ansehen</button>');
  $('preview').onclick=()=>{audio.music(null);globalThis.director?.preview()};
  const who = () => { const n = $('name').value.trim(); if (!n) { $('name').focus(); toast('Name fehlt. Irgendwen müssen wir ja ausbuhen.'); } return n; };
  $('create').onclick = () => { const n = who(); if (n) enter('create', { name: n, total: 5 }); }; $('join').onsubmit = e => { e.preventDefault(); const n = who(); if (!n) return; if ($('code').value.length !== 5) { $('code').focus(); return toast('Der Raumcode hat fünf Zeichen. Bis fünf schaffst du das.'); } enter('join', { name: n, code: $('code').value }); }; $('code').oninput = e => { e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5); };
}
/* Gefragt wird aus einem großen Topf. Wer etwas nicht leiden kann, klappt auf und wirft es raus. */
let topfOpen = false;
function topfRow(s, off) {
  const out = Object.keys(THEMES).filter(t => !s.themes.includes(t)).map(t => THEMES[t]), few = out.length > 3 ? out.length + ' Themen' : out.join(', ').replace(/, ([^,]*)$/, ' und $1');
  return `<details class="topf" ${topfOpen ? 'open' : ''}><summary><b>${out.length ? 'Alles außer ' + esc(few) : 'Alle Themen in einem Topf'}</b><i>${s.host ? 'Was rauswerfen?' : 'Was ist drin?'}</i></summary><fieldset ${off}><legend>${s.host ? 'Antippen und raus damit' : 'Das sortiert der Host aus'}</legend><div class="chips">${Object.entries(THEMES).map(([id, name]) => `<label class="chip toss"><input type="checkbox" value="${id}" aria-label="${esc(name)} rauswerfen" ${s.themes.includes(id) ? '' : 'checked'}><span>${esc(name)}</span></label>`).join('')}</div>${s.host && out.length ? '<button type="button" class="back-in" id="topfAll">Alles wieder rein</button>' : ''}</fieldset></details>`;
}
function lobby(s) {
  const off = s.host ? '' : 'disabled', two = s.players.length === 2, some = s.games.some(g => s.open[g]);
  app.innerHTML = `<section class="card lobby"><div class="lobby-left"><p class="label">Raumcode</p><p class="code" id="code" aria-label="${esc(s.code)}">${[...s.code].map((c, i) => `<i style="--i:${i}">${esc(c)}</i>`).join('')}</p><button class="go plain" id="copy">Einladungslink kopieren</button><ul class="who">${[0, 1].map(i => `<li class="side${i} ${s.players[i] ? '' : 'free'}"><i class="face"></i><b>Pult ${SIDES[i]}</b><span>${s.players[i] ? esc(s.players[i].name) + (i === s.me ? ' (du)' : '') : 'noch frei'}</span></li>`).join('')}</ul>${closet.button()}<div class="house"><b>Hausordnung</b><ol><li>Wer googelt, stinkt.</li><li>Geheult wird in der Werbepause.</li><li>Einspruch ist kein Charakterzug.</li><li>Blankziehen darf nur Reihe drei.</li></ol></div></div>
    <div class="lobby-right"><fieldset ${off}><legend>Welche Spiele?</legend><div class="games">${Object.entries(GAMES).map(([id, g]) => `<label class="game ${s.open[id] ? '' : 'shut'}"><input type="checkbox" value="${id}" ${s.games.includes(id) ? 'checked' : ''} ${s.open[id] ? '' : 'disabled'}><span>${icon(id)}<b>${esc(g.name)}</b><small>${s.open[id] ? esc(g.short) : 'Zu wenig Fragen dafür'}</small></span></label>`).join('')}</div></fieldset>
    ${topfRow(s, off)}
    <div class="lobby-row"><fieldset ${off}><legend>Best of</legend><div class="seg">${[3, 5, 7, 9].map(n => `<label><input type="radio" name="total" value="${n}" ${s.total === n ? 'checked' : ''}><span>${n}</span></label>`).join('')}</div></fieldset><fieldset ${off}><legend>Wertung</legend><div class="seg"><label title="Jedes gewonnene Spiel zählt einen Punkt"><input type="radio" name="scoring" value="flat" ${s.scoring === 'flat' ? 'checked' : ''}><span>Immer 1 Punkt</span></label><label title="Das erste Spiel zählt einen Punkt, das zweite zwei und so weiter"><input type="radio" name="scoring" value="rising" ${s.scoring === 'rising' ? 'checked' : ''}><span>Spiel 3 = 3 Punkte</span></label></div></fieldset>${pick.lobbyField(s, off)}</div>
    ${jokers.lobbyRow(s, off)}
    ${s.host ? `<button class="go wide" id="start" ${two && some ? '' : 'disabled'}>${!some ? 'So viel rausgeworfen, da bleibt kein Spiel übrig' : two ? 'Show starten' : 'Pult Blau traut sich noch nicht'}</button>` : `<p class="waiting">${esc(s.players[0].name)} startet die Show.</p>`}</div></section>`;
  app.querySelector('.topf').ontoggle = e => { topfOpen = e.target.open; };
  closet.wire(app); $('copy').onclick = () => copy(`${location.origin}${location.pathname}?room=${s.code}`); if (!s.host) return;
  app.querySelectorAll('.game input').forEach(x => x.onchange = () => { const list = [...app.querySelectorAll('.game input:checked')].map(i => i.value); audio.play('click', { gain: .5 }); if (!list.length) { x.checked = true; return toast('Mindestens ein Spiel muss dabei sein.'); }
    // Gesperrte Spiele behalten ihr Häkchen für später.
    act('settings', { games: list }); });
  app.querySelectorAll('.toss input').forEach(x => x.onchange = () => { const list = [...app.querySelectorAll('.toss input:not(:checked)')].map(i => i.value); audio.play(x.checked ? 'whoosh' : 'click', { gain: .5 }); if (!list.length) { x.checked = false; return toast('Irgendwas müsst ihr schon wissen wollen. Ein Thema bleibt drin.'); } act('settings', { themes: list }); });
  if ($('topfAll')) $('topfAll').onclick = () => { audio.play('click', { gain: .5 }); act('settings', { themes: Object.keys(THEMES) }); };
  app.querySelectorAll('[name=total]').forEach(x => x.onchange = () => act('settings', { total: Number(x.value) })); app.querySelectorAll('[name=scoring]').forEach(x => x.onchange = () => act('settings', { scoring: x.value })); jokers.wireLobby(app, act); pick.wireLobby(app, act); $('start').onclick = () => act('start');
}
async function copy(text) { try { if (navigator.clipboard && isSecureContext) await navigator.clipboard.writeText(text); else { const t = document.createElement('textarea'); t.value = text; t.style.cssText = 'position:fixed;opacity:0'; document.body.append(t); t.select(); const ok = document.execCommand('copy'); t.remove(); if (!ok) throw 0; } toast('Link kopiert. Ab damit an dein Gegenüber.'); } catch { toast('Kopieren ging nicht. Gib einfach den Raumcode weiter.'); } }
/* Ein Spruch für den Weg nach Hause, für beide Seiten verschieden */
const BURNS = { win: ['Angeber.', 'Gewonnen gegen genau eine Person. Weltklasse.', 'Bild dir nichts ein, die Latte lag am Boden.', 'Auch eine kaputte Uhr geht zweimal am Tag richtig.', 'Der Pokal ist aus Pappe. Passt zur Leistung.'], lose: ['Dein Toaster hätte mehr Punkte geholt.', 'Das Publikum klatscht. Aus Mitleid.', 'Dabei sein ist alles. Sagen Verlierer.', 'Tante Inge hat da einen Finger für dich.', 'Immerhin warst du anwesend.'], draw: ['Zwei Kandidaten, eine Gehirnzelle.', 'Gleich schlecht ist auch gerecht.', 'Niemand gewinnt, alle schämen sich.'] };
const burn = (s, w) => { const l = BURNS[w === null ? 'draw' : w === s.me ? 'win' : 'lose'], n = s.history.reduce((v, h) => v * 31 + h.question.length | 0, s.code.charCodeAt(0)); return l[Math.abs(n) % l.length]; };
function finale(s) {
  const [a, b] = s.players, w = a.score === b.score ? null : a.score > b.score ? 0 : 1, me = s.history.map(h => h.entries[s.me]), counted = me.filter(e => e.accuracy !== null), avg = counted.length ? Math.round(counted.reduce((n, e) => n + e.accuracy, 0) / counted.length) : null, exact = me.filter(e => e.error === 0).length, wins = me.filter(e => e.won).length;
  app.innerHTML = `<section class="card final"><div class="final-top"><div class="final-side side0 ${w === 0 ? 'won' : ''}"><i class="face"></i><span>${esc(a.name)}</span><b>${a.score}</b></div><h1>${w === null ? 'Unentschieden!' : w === s.me ? 'Du hast gewonnen!' : esc(s.players[w].name) + ' hat gewonnen!'}</h1><div class="final-side side1 ${w === 1 ? 'won' : ''}"><i class="face"></i><span>${esc(b.name)}</span><b>${b.score}</b></div></div>
    <p class="burn">${esc(burn(s, w))}</p><p class="facts">Du hast ${wins} von ${s.history.length} ${s.history.length === 1 ? 'Runde' : 'Runden'} gewonnen${exact ? `, ${exact} Volltreffer gelandet` : ''}${avg === null ? '' : `, und lagst beim Schätzen im Schnitt zu ${avg} % richtig`}. Längste Serie: ${s.players[s.me].bestStreak}.${s.early ? ` Best of ${s.total}, entschieden nach ${s.game} Spielen.` : ''}</p>${closet.prize(s, w)}<div class="final-buttons"><button class="go" id="again">Revanche</button>${closet.button()}<span id="againNote"></span></div>
    <details><summary>Alle Spiele ansehen</summary><ol class="history">${s.history.map((h, at) => { const g = h.set, first = !at || s.history[at - 1].set.game !== g.game, end = s.history.filter(x => x.set.game === g.game).at(-1).set, head = first ? `<li class="hist-game"><b>${g.playoff ? 'Stechen' : esc(GAMES[g.type].name)}</b><span>${end.wins.join(' zu ')}, ${end.winners.length ? (end.points === 1 ? 'Punkt' : end.points + ' Punkte') + ' für ' + esc(s.players[end.winners[0]].name) : 'kein Punkt'}</span></li>` : ''; const l = games.historyLine(h), win = h.entries.every(e => e.tie) ? 'unentschieden' : h.entries.find(e => e.won)?.name || 'niemand'; return head + `<li><div><b>${esc(h.question)}</b><span>Richtig: ${esc(l.answer)}</span></div><div class="hist-tips">${h.entries.map((e, i) => `<span class="side${i}">${esc(e.name)}: ${esc(l.tip(e))}</span>`).join('')}<small>Gewonnen: ${esc(win)}</small></div></li>`; }).join('')}</ol></details></section>`; closet.wire(app); $('again').onclick = () => act('rematch');
  const upd = () => { if (state?.phase !== 'finished' || !$('again')) return; const r = state.players[state.me].ready, o = state.players[1 - state.me]; $('again').disabled = r; $('againNote').textContent = r ? `Warte auf ${o.name}` : o.ready ? `${o.name} hat noch nicht genug!` : ''; setTimeout(upd, 300); }; upd();
}
// ---------- Bedienung ----------
{
  const box = $('mixer'), open = $('mixerOpen'), pct = v => Math.round(v * 100);
  box.innerHTML = Object.entries(audio.CHANNELS).map(([id, name]) => `<label class="fader ${id}"><span>${name}</span><input type="range" min="0" max="100" step="1" value="${pct(audio.volume[id])}" data-channel="${id}"><output>${pct(audio.volume[id])}</output></label>`).join('') + '<button type="button" id="mute"></button>';
  const mute = $('mute'); let before = audio.volume.master || .8;
  const paint = () => { box.querySelectorAll('input').forEach(i => { const v = pct(audio.volume[i.dataset.channel]); i.value = v; i.style.setProperty('--v', v + '%'); i.nextElementSibling.textContent = v || 'aus'; }); mute.textContent = audio.volume.master ? 'Alles stumm' : 'Ton wieder an'; open.classList.toggle('off', !audio.volume.master); };
  box.oninput = e => {
    const {channel} = e.target.dataset;
    if (!channel) return;
    audio.unlock();
    audio.setVolume(channel, e.target.valueAsNumber / 100);
    paint();
  };
  box.onchange = e => audio.sample(e.target.dataset.channel);
  mute.onclick = () => { audio.unlock(); if (audio.volume.master) { before = audio.volume.master; audio.setVolume('master', 0); } else audio.setVolume('master', before); paint(); };
  const show = on => { box.hidden = !on; open.setAttribute('aria-expanded', on); if (on) box.querySelector('input').focus({ preventScroll: true }); };
  open.onclick = () => show(box.hidden); addEventListener('pointerdown', e => { if (!box.hidden && !box.contains(e.target) && e.target !== open) show(false); }); addEventListener('keydown', e => { if (e.key === 'Escape' && !box.hidden) { show(false); open.focus(); } }); paint();
}
$('leave').onclick = () => { if (!state) return globalThis.director?.endDemo(); if (['lobby', 'finished'].includes(state.phase) || confirm('Duell wirklich verlassen? Der Raum wird für beide geschlossen.')) act('leave'); };
pause.setup({ state: () => session && state, show, act, toast, host });
closet.setup({ state: () => session && state, show, toast, refresh: () => { if (session && state) seat(state); }, send: async look => commit(await api('look', { look })) });
emotes.setup({ state: () => session && state, show, toast, alive: () => Boolean(session), send: async id => commit(await api('emote', { id })) });
const wake = () => { audio.unlock(); if (!session && !document.body.classList.contains('demo')) audio.music('lobby'); }; addEventListener('pointerdown', wake, { capture: true }); addEventListener('keydown', wake, { capture: true });
addEventListener('keydown', e => { if (state?.frozen) return; if (/^[1-8]$/.test(e.key) && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName)) { const b = app.querySelector(`button[data-key="${e.key}"]:not(:disabled)`); if (b) { e.preventDefault(); b.click(); return; } } if (state?.desk?.kind === 'liar' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName)) { const v = { s: 'true', arrowleft: 'true', l: 'false', arrowright: 'false' }[e.key.toLowerCase()], b = v && app.querySelector(`[data-vote="${v}"]:not(:disabled)`); if (b) { e.preventDefault(); b.click(); } return; } if (e.code === 'Space' && ['read', 'listen'].includes(state?.desk?.stage) && $('buzz') && !e.repeat && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName)) { e.preventDefault(); $('buzz')?.click(); } });
document.addEventListener('pointerover', e => { if (e.pointerType === 'mouse' && e.target.closest('button:not(:disabled), .game, .seg label') && !e.target.closest('button, .game, .seg label').contains(e.relatedTarget)) audio.detent(1, 'hover', .5); });
$('zoom').onclick = e => { if (e.target.id === 'zoom' || e.target.tagName === 'IMG') $('zoom').close(); };
try { session = JSON.parse(store.get(sessionStorage, 'pmd-session') || 'null'); } catch {} if (invite && session?.code !== invite) session = null;
audio.music('lobby'); if (session) { app.innerHTML = '<p class="boot">Zurück an dein Pult</p>'; listen(); } else landing();
