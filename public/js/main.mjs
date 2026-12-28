/* Ablauf im Browser: Verbindung zum Server, Lobby, Regie und Finale. */
import { $, esc, COLORS, SIDES, GAMES, THEMES, FIGURES, portrait, pips, inWords, clock } from './ui.mjs';
import { createDemo } from './demo.mjs';
import { MOODS, KNOCKS } from './moves.mjs';
import * as games from './games.mjs';
import * as audio from './audio.mjs';
import { HOST, CROWD, hostKey, crowdKey, draw } from './lines.mjs';
import { fmt, rateOf } from './units.mjs';
import { splatter } from './splat.mjs';
import { preload } from './map.mjs';
const app = $('app'), store = { get(a, k) { try { return a.getItem(k); } catch { return null; } }, set(a, k, v) { try { v === null ? a.removeItem(k) : a.setItem(k, v); } catch {} } };
let state = null, session = null, view = '', offset = 0, pending = false, seen = {}, studio = null, tension = false, toastTimer, chatterAt = 0, pollId = 0;
const host = g => draw(HOST, g, hostKey), crowdLine = g => draw(CROWD, g, crowdKey), chance = p => Math.random() < p;
// ---------- Studio ----------
const nothing = new Proxy({}, { get: (_, k) => k === 'pickSpeaker' || k === 'speakerPoint' ? () => null : () => {} });
const show = () => studio || nothing, doorWall = { mode: 'title', top: 'Heute im Duell', title: 'Rot gegen Blau', titleColor: '#ffffff' };
import('./studio.mjs').then(m => { studio = m.createStudio($('studio')); document.body.classList.add('has-studio'); globalThis.__studio = studio; if (state) { studio.setPlayers(state.players.map(p => ({ ...p, locked: state.phase === 'guess' && p.locked }))); direct(state, true); } else { studio.lobby(); studio.wall(innerWidth > 820 ? doorWall : { mode: 'title' }); } raise(); }).catch(e => { console.warn('3D-Studio nicht verfügbar:', e); document.body.classList.add('no-studio'); });
/* Rückt das Bild nach oben, je nachdem wie viel die Karte verdeckt. */
function raise() {
  const c = app.querySelector('.card'), vh = innerHeight, top = c && !c.classList.contains('door') ? c.getBoundingClientRect().top - 13 : vh, sub = $('sub'), head = $('top').getBoundingClientRect().bottom;
  const wish = Math.min(vh - 90, top - sub.offsetHeight - 10); sub.style.top = Math.max(head + 6, wish) + 'px'; sub.classList.toggle('cramped', wish < head - 6);
  if (studio) { const room = Math.max(.1, (top - 60) / vh); studio.raise(c && state ? Math.min(.44, Math.max(0, .5 - (60 + top) / 2 / vh)) : 0, room); }
}
new ResizeObserver(raise).observe(app); addEventListener('resize', raise);
// ---------- Untertitel und Zwischenrufe ----------
audio.onSpeech((who, line) => {
  if (who === 'host') { const el = $('sub'), onCard = /^[qa]-/.test(line?.key || ''); el.hidden = !line || onCard; if (line && !onCard) { el.textContent = line.text; raise(); } return; }
  const el = $('call'); el.hidden = !line; if (line) { el.textContent = line.text; el.className = 'call' + (line.text.length > 34 ? ' long' : ''); placeCall(); }
});
function placeCall() {
  const el = $('call'); if (el.hidden) return; const p = show().speakerPoint() || { x: innerWidth * .28, y: innerHeight * .24 }, low = $('top').getBoundingClientRect().bottom + 8, half = el.offsetWidth / 2 + 10;
  el.style.transform = `translate(${Math.min(innerWidth - half, Math.max(half, p.x))}px,${Math.max(low + el.offsetHeight, p.y)}px) translate(-50%,-100%)`; requestAnimationFrame(placeCall);
}
function heckle(group, options = {}) { const spot = show().pickSpeaker(); audio.heckle(crowdLine(group), { pan: spot?.pan || (Math.random() - .5), ...options }); chatterAt = performance.now(); }
// ---------- Netz ----------
async function api(action, data = {}, auth = true, ms = 8000) {
  const res = await fetch('/api/' + action, { method: 'POST', headers: { 'Content-Type': 'application/json' }, cache: 'no-store', body: JSON.stringify(auth ? { ...session, ...data } : data), signal: AbortSignal.timeout(ms) });
  let body; try { body = await res.json(); } catch { throw Error('Der Server antwortet gerade nicht.'); }
  if (!res.ok) throw Object.assign(Error(body.error || 'Das hat nicht geklappt.'), { status: res.status }); return body;
}
function toast(text) { const el = $('toast'); el.textContent = text; el.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => { el.hidden = true; }, 3600); }
async function act(action, data = {}) {
  if (pending) return; pending = true; if (action !== 'settings' && action !== 'look') audio.play('click', { gain: .5 });
  try { const s = await api(action, data); if (action === 'leave') return reset(); commit(s); } catch (e) { if (e.status === 409) { api('state').then(commit).catch(() => {}); return; } toast(e.message); if (e.status === 404 || e.status === 403) reset(); } finally { pending = false; }
}
async function enter(action, data) {
  if (pending) return; pending = true; audio.unlock();
  try { const look = store.get(localStorage, 'pmd-look'), r = await api(action, look === null ? data : { ...data, look: Number(look) }, false); session = { code: r.state.code, token: r.token }; store.set(sessionStorage, 'pmd-session', JSON.stringify(session)); store.set(localStorage, 'pmd-name', data.name); history.replaceState(null, '', location.pathname + '?room=' + session.code); state = null; view = ''; commit(r.state); listen(); } catch (e) { toast(e.message); } finally { pending = false; }
}
// Der Server hält die Anfrage offen, bis sich etwas ändert. So buzzern beide praktisch gleichzeitig.
async function listen() {
  const id = ++pollId;
  while (session && id === pollId) {
    try { const s = await api('wait', { v: state?.v ?? -1 }, true, 15000); if (id !== pollId) return; document.body.classList.remove('offline'); try { commit(s); } catch (e) { console.error(e); } await new Promise(r => setTimeout(r, 30)); }
    catch (e) { if (id !== pollId) return; if (e.status === 404 || e.status === 403) { reset(); toast(e.message); return; } document.body.classList.add('offline'); await new Promise(r => setTimeout(r, 1200)); }
  }
}
/* Im Clip sitzen die beiden Figuren, die gerade gewählt sind. Fehlt noch jemand, springt eine andere ein. */
const demo = createDemo(() => { const p = state?.players || [], a = p[0]?.look ?? 0; return [a, p[1]?.look ?? (a === 7 ? 1 : 7)]; });
function reset() { pollId++; demo.hide(); vetoSeen = ''; $('veto').hidden = true; $('vetoOpen').hidden = true; session = null; state = null; view = ''; seen = {}; store.set(sessionStorage, 'pmd-session', null); games.clear(); audio.hush(); audio.stopTheme(); audio.music('lobby'); $('bug').hidden = true; $('stand').hidden = true; document.body.classList.remove('with-stand'); $('leave').hidden = true; document.body.dataset.phase = 'landing'; history.replaceState(null, '', location.pathname); show().setPlayers([]); show().lobby(); show().wall(innerWidth > 820 ? doorWall : { mode: 'title' }); landing(); raise(); }
const PINS = ['map', 'plate', 'flag'];
const keyOf = s => s.phase === 'lobby' ? ['lobby', s.players.length, s.total, s.scoring, s.games.join(), s.themes.join(), s.players.map(p => p.look).join(), Object.keys(s.open).filter(g => s.open[g]).join()].join(':') : s.phase === 'guess' ? s.desk ? ['desk', s.round, s.desk.kind === 'name' ? 'n' : s.desk.step + (s.desk.answered || []).join() + (s.veto && s.desk.stage === 'read' ? 'v' : '')].join(':') : ['guess', s.round, s.myGuess !== null].join(':') : [s.phase, s.round].join(':');
function commit(s) {
  if (!s || !session || s.code !== session.code || state && s.v < state.v) return; const before = state; offset = s.now - Date.now(); s.offset = offset; state = s; $('leave').hidden = false;
  const key = keyOf(s), fresh = key !== view; if (fresh) { view = key; if (s.phase !== 'lobby') demo.hide(); document.body.dataset.phase = s.phase; document.body.dataset.side = s.me; bug(s); render(s, before); } else if (s.desk?.kind === 'name') games.renderDesk(s, act, false);
  vetoSheet(s, before); notice(s, before); if (fresh) direct(s, false, before); bugPatch(s); show().setPlayers(s.players.map((p, i) => ({ ...p, locked: s.phase === 'guess' && p.locked, score: holdScore(s, i), wins: holdWins(s, i), need: s.need }))); tick(); raise();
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
  el.innerHTML = `<div class="veto-paper side${v.by}"><div class="tape" aria-hidden="true"><i id="vetoFill"><b id="vetoNo"></b></i></div><h2 id="vetoHead">Einspruch!</h2>${mine ? `<p>${other} muss zustimmen. Dann wird die ${s.desk && s.max === 5 ? 'Frage' : 'Runde'} annulliert und es kommt eine neue.</p><button type="button" class="go plain" data-veto="withdraw">Zurückziehen</button>` : `<p><b>${name}</b> meint, hier stimmt was nicht. Annullieren und neu spielen?</p><div class="veto-buttons"><button type="button" class="go" data-veto="yes">Ja, annullieren</button><button type="button" class="go plain" data-veto="no">Nein, zählt</button></div>`}</div>`;
  audio.play('gavel'); audio.say(host('veto-ask-' + v.by), { cut: true }); show().focus(v.by); show().flash(v.by, 2); show().mood('gasp', 2.5); audio.play('gasp', { gain: .5 }); if (!mine) el.querySelector('button').focus({ preventScroll: true });
}
function stampDown() { const el = document.createElement('div'); el.className = 'annulled'; el.setAttribute('role', 'status'); el.textContent = 'Annulliert!'; document.body.append(el); audio.play('gavel'); setTimeout(() => el.remove(), 2200); }
addEventListener('click', e => { const b = e.target.closest?.('[data-veto]'); if (!b || b.disabled || !state) return; act('veto', { move: b.dataset.veto, round: state.round }); });
/* Während der Auflösung zeigt die Tafel noch den alten Stand. */
const holdScore = (s, i) => s.players[i].score - (s.phase === 'reveal' && !seen['done' + s.round] && s.result.set.winners.includes(i) ? s.result.set.points : 0);
const holdWins = (s, i) => s.wins[i] - (s.phase === 'reveal' && !seen['done' + s.round] && !s.result.set.single && s.result.entries[i].won ? 1 : 0);
// Nummer der laufenden Frage. Buzzer und Bilderrätsel zählen selbst.
const partOf = s => s.desk?.kind === 'buzzer' ? s.desk.index + 1 : s.desk?.kind === 'picture' ? s.desk.number : s.result?.set.single ? null : s.part;
// ---------- Anzeige oben ----------
function bug(s) {
  const el = $('bug'), on = !['lobby', 'finished'].includes(s.phase); el.hidden = !on; if (!on) return; const n = ['guess', 'reveal'].includes(s.phase) ? partOf(s) : null;
  el.innerHTML = [0, 1].map(i => `<div class="side${i} ${i === s.me ? 'me' : ''}" id="bug${i}"><span class="bug-name">${esc(s.players[i].name)}</span><b id="score${i}"></b><small id="state${i}"></small></div>`).join(`<div class="bug-mid"><small>${s.playoff ? 'Alles oder nichts' : `Spiel ${s.game}, Best of ${s.total}`}</small>${s.playoff ? '<b>Stechen</b>' : n ? `<b>${n > s.max ? 'Stechen' : 'Frage ' + n}</b>` : ''}</div>`);
}
/* Einblendung unten rechts wie im Fernsehen: der Stand im laufenden Spiel, eine Zeile je Pult. */
function standBox(s) {
  const el = $('stand'), type = s.result?.set.type || s.type, on = ['guess', 'reveal'].includes(s.phase) && GAMES[type]; el.hidden = !on; document.body.classList.toggle('with-stand', Boolean(on)); if (!on) return;
  const id = [s.game, s.players.map(p => p.name).join()].join('|'); if (el.dataset.id !== id) { el.dataset.id = id; el.setAttribute('aria-label', 'Stand in diesem Spiel'); el.innerHTML = `<p>${s.playoff ? 'Stechen' : esc(GAMES[type].name)}</p>` + [0, 1].map(i => `<div class="side${i}"><span class="stand-name">${esc(s.players[i].name)}</span><span id="wins${i}"></span><b id="games${i}"></b></div>`).join(''); }
  [0, 1].forEach(i => { const n = holdWins(s, i), b = $('games' + i), marks = pips(n, s.need); if (b.textContent === String(n)) return; if (b.textContent) { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); } b.textContent = n; $('wins' + i).innerHTML = marks; });
}
function bugPatch(s) { standBox(s); s.players.forEach((p, i) => { const b = $('score' + i); if (!b) return; const v = String(holdScore(s, i)); if (b.textContent !== v) { if (b.textContent) { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); } b.textContent = v; } $('state' + i).textContent = !p.online ? 'Verbindung weg' : s.phase === 'guess' && !s.desk && p.locked ? 'Eingeloggt' : ['intro', 'announce', 'reveal'].includes(s.phase) && p.ready ? 'Bereit' : ''; $('bug' + i).classList.toggle('locked', s.phase === 'guess' && p.locked); }); const n = $('next'); if (n) { const ready = s.players[s.me].ready; n.disabled = ready || s.phase === 'reveal' && !seen['done' + s.round]; if (ready) n.textContent = 'Warte auf ' + s.players[1 - s.me].name; } }
// ---------- Ansichten ----------
function render(s, before) {
  if (!s.desk) games.clear();
  if (s.phase === 'lobby') return lobby(s);
  if (s.phase === 'intro') { app.innerHTML = `<div class="skip-row"><button class="go plain" id="next">Intro überspringen</button></div>`; $('next').onclick = () => act('next', { phase: 'intro', round: s.round }); return; }
  if (s.phase === 'announce') { const g = GAMES[s.announce.type], ball = s.playoff ? '' : s.matchballs.length > 1 ? 'Wer dieses Spiel gewinnt, gewinnt die Show' : s.matchballs.length ? 'Matchball für ' + s.players[s.matchballs[0]].name : ''; app.innerHTML = `<section class="card announce"><div class="tape" aria-hidden="true"><i id="tapeFill"><b id="tapeNo"></b></i></div><p class="round-no">${s.playoff ? 'Es steht unentschieden' : `Spiel ${s.game}, Best of ${s.total}`}</p><h1>${s.playoff ? 'Stechen!' : esc(g.name)}</h1>${ball ? `<p class="matchball ${s.matchballs.length > 1 ? '' : 'side' + s.matchballs[0]}">${esc(ball)}</p>` : ''}<p class="rule">${s.playoff ? 'Eine Schätzfrage. Wer näher dran ist, gewinnt das ganze Duell.' : esc(g.rule)}</p><p class="best" ${s.playoff ? 'hidden' : ''}>Wer zuerst <b>${inWords(s.need)} ${{ picture: 'Bilder', who: 'Fotos', name: 'Themen', bid: 'Themen', liar: 'Runden', eye: 'Proben' }[s.type] || 'Fragen'}</b> gewinnt, bekommt <b>${s.points === 1 ? 'einen Punkt' : s.points + ' Punkte'}</b>.</p><button class="go" id="next">Bereit</button></section>`; $('next').onclick = () => act('next', { phase: 'announce', round: s.round }); if (PINS.includes(s.announce.type)) ['europe', 'world'].forEach(r => preload(r).catch(() => {})); return; }
  if (s.phase === 'guess') return s.desk ? games.renderDesk(s, act, !before?.desk || before.round !== s.round) : games.renderGuess(s, act);
  if (s.phase === 'reveal') return games.renderReveal(s, act, () => { if (state?.phase === 'reveal' && state.round === s.round && !seen['done' + s.round]) { seen['done' + s.round] = true; finish(state); show().setPlayers(state.players.map((p, i) => ({ ...p, locked: false, wins: state.wins[i], need: state.need }))); bugPatch(state); } });
  finale(s);
}
// ---------- Regie: Kamera, Musik, Moderation ----------
/* Sucht einen Gefühlsausbruch aus. Beide Bildschirme würfeln mit denselben Zahlen, damit beide dasselbe sehen, und niemand macht zweimal hintereinander das Gleiche. */
const lastMove = [null, null], dice = (...parts) => { let h = 2166136261; for (const c of parts.join('|')) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); return (h ^ h >>> 13) >>> 0; };
function emote(i, mood, then = null) {
  const s = state; if (!s || !s.players[i]) return; const list = MOODS[mood] || [mood], step = s.desk ? s.desk.step + '.' + (s.desk.number ?? '') : ''; let n = dice(s.code, s.game, s.round, step, i, mood) % list.length; if (list.length > 1 && list[n] === lastMove[i]) n = (n + 1) % list.length;
  const id = lastMove[i] = list[n], st = show(); st.act(i, id, then); for (const at of KNOCKS[id] || []) setTimeout(() => { if (st.doing(i) === id) audio.play('gavel', { gain: id === 'kopf' ? .55 : .4, rate: id === 'kopf' ? .8 : .95 }); }, at * 1000);
}
const wallFor = s => { const g = GAMES[(s.announce || s.question || s.desk && { type: s.desk.game || s.desk.kind } || s.result).type]; return { mode: 'title', top: s.phase === 'guess' && !s.desk ? s.playoff || s.part > s.max ? 'Stechen' : `Spiel ${s.game}, Frage ${s.part}` : s.playoff ? 'Unentschieden' : 'Spiel ' + s.game, title: s.playoff && s.phase !== 'guess' ? 'Stechen!' : g.name, size: g.name.length > 14 ? 230 : 280 }; };
function direct(s, late, before) {
  const st = show(), elapsed = s.phaseMs ? (s.phaseMs - (s.deadline - (Date.now() + offset))) / 1000 : 0; tension = false;
  if (s.phase === 'lobby') { st.lobby(); st.wall({ mode: 'logo' }); audio.music('lobby'); if (!late && (!before || before.players.length !== s.players.length)) { audio.say(host(s.players.length === 2 ? 'ready' : 'lobby'), { cut: true }); if (s.players.length === 2) { st.mood('clap', 3); audio.play('applause', { gain: .5 }); } } return; }
  if (s.phase === 'intro') { seen = {}; audio.hush(); audio.music(null); audio.playTheme('theme', Math.max(0, elapsed)); st.lobby(); st.wall({ mode: 'logo' }); st.actAll('idle'); st.flyIn(Math.max(0, elapsed)); st.mood('cheer', 7); audio.play('ovation', { gain: .55 }); setTimeout(() => { if (state?.phase === 'intro') { audio.say(host('intro'), { cut: true }); st.hostAct('cheer', 1.6); } }, late ? 0 : 2600); return; }
  if (s.phase === 'announce') { audio.stopTheme(); audio.music('lobby'); st.wall(wallFor(s)); st.focus(null); st.actAll('idle'); st.cut('hostWide', 1.3); audio.play('hit', { gain: .5 }); audio.play('whoosh', { gain: .4 }); const t = s.announce.type; st.hostAct('read', 1.2); st.clean(); if (s.playoff) { audio.say(host('playoff'), { cut: true }); st.mood('gasp', 2.5); audio.play('gasp', { gain: .7 }); return; } audio.say([s.matchballs.length === 1 ? host('matchball-' + s.matchballs[0]) : s.game === s.total && s.total > 1 ? host('final_round') : null, host((s.announce.first ? 'rules-' : 'title-') + t), s.game === 1 || s.announce.first && s.need !== 3 ? host('best-' + s.need) : null], { cut: true }); return; }
  if (s.phase === 'guess' && s.desk) return directDesk(s, before);
  if (s.phase === 'guess') { if (before?.phase === 'guess' && before.round === s.round) return; st.clean(); st.wall(wallFor(s)); const rate = rateOf(s.question.unit), tell = rate && !seen['rate' + s.game + rate.kind]; if (tell) seen['rate' + s.game + rate.kind] = true; st.cut('wide', 1.4); st.tour(['over' + s.me, 'wide', 'over' + (1 - s.me), 'high', 'wide']); st.actAll('think'); st.focus(null); st.mood('idle', 0); audio.music('think'); st.hostAct('read', 5); if (!late) audio.say([...pressure(s), { key: 'q-' + s.question.voice, text: s.question.prompt + (s.question.desc ? '. ' + s.question.desc : '') }, tell ? host('rate-' + rate.kind) : null], { cut: true }); chatterAt = performance.now(); return; }
  if (s.phase === 'reveal') { audio.music(null); st.focus(null); st.mood('tense', 6); if (GAMES[s.result.type] && !s.result.tallies) { st.cut('duel', 1.2); audio.say(host('suspense'), { cut: true }); audio.play('drumroll', { gain: .5 }); } return; }
  if (s.phase === 'finished') { const [a, b] = s.players, w = a.score === b.score ? null : a.score > b.score ? 0 : 1; audio.hush(); audio.music(null); st.wall(w === null ? { mode: 'title', title: 'Gleichstand', sub: 'Das schreit nach Revanche' } : { mode: 'title', color: w, titleColor: '#ffffff', top: 'Gewonnen hat', title: s.players[w].name, size: 330 }); st.winner(w); if (w !== null) emote(1 - w, 'peinlich'); st.mood('cheer', 12); if (late) return; audio.playTheme('fanfare'); audio.play('cannon'); setTimeout(() => audio.play('cannon', { rate: 1.1, gain: .6 }), 450); audio.play('ovation', { gain: .9 }); st.hostAct('cheer', 5); setTimeout(() => { if (state?.phase === 'finished') audio.say(host(w === null ? 'final-tie' : 'final-' + w)); }, 1500); setTimeout(() => { if (state?.phase === 'finished') heckle('final', { patience: 9000 }); }, 2500); setTimeout(() => { if (state?.phase === 'finished') audio.music('lobby'); }, 11500); }
}
// Kurz vor Schluss sagt Rudi, worum es gerade geht.
const pressure = s => s.redo ? [host('veto-yes')] : s.playoff ? [] : s.part > s.max ? [host('decider')] : s.part > 1 && s.wins[0] === s.wins[1] && s.part === s.max ? [host('last-question')] : [];
function directDesk(s, before) {
  const st = show(), d = s.desk, b = before?.desk && before.round === s.round ? before.desk : null; if (!b) { st.wall(wallFor(s)); audio.music('desk'); st.cut('duel', 1.2); st.actAll('idle'); }
  if (d.kind === 'buzzer') {
    if (d.stage === 'read' && (!b || b.stage !== 'read')) { st.focus(null); st.actAll('think'); if (b) st.cut('duel', .9); audio.say([!b && s.redo ? host('veto-yes') : null, { key: 'q-' + d.voice, text: d.prompt }], { cut: true }); }
    if (d.stage === 'answer' && b?.stage !== 'answer') { audio.play(d.by ? 'buzz-blue' : 'buzz-red', { gain: .8 }); st.press(d.by); st.flash(d.by); st.focus(d.by); st.cut('p' + d.by, .35); audio.say(host('buzz-' + d.by), { cut: true }); }
    if (d.stage === 'show' && b?.stage !== 'show') { const l = d.last; st.focus(l.point); audio.play(l.by === null ? 'aww' : l.right ? 'right' : 'wrong', { gain: .8 }); audio.say([host(l.by === null ? 'nobody' : l.right ? 'right' : 'wrong'), l.right ? null : { key: 'a-' + d.voice, text: 'Richtig ist: ' + l.answer + '.' }], { cut: true }); if (l.by !== null) { emote(l.by, l.right ? 'punkt' : 'patzer'); if (!l.right) emote(1 - l.by, 'auslachen', 'think'); st.mood(l.right ? 'clap' : 'laugh', 2.6); audio.play(l.right ? 'applause' : 'laugh', { gain: .6 }); if (!l.right && chance(.45)) heckle('disaster', { patience: 3000 }); } }
  } else if (d.kind === 'picture') {
    if (!b || b.number !== d.number || b.photoId !== d.photoId) { st.focus(null); st.actAll('think'); if (b) st.cut('wide', 1.2); audio.music('think'); audio.say([!b && s.redo ? host('veto-yes') : null, host('pic-' + d.topic)], { cut: Boolean(b) || s.redo }); }
    if (d.stage !== 'load') st.wall({ mode: 'picture', canvas: games.puzzleCanvas(), hint: d.stage === 'show' ? d.last.answer : d.hint ? (d.game === 'who' ? 'Bereich: ' : 'Gesucht: ') + d.hint : d.game === 'who' ? 'Wer ist das?' : 'Wer oder was ist das?' });
    if (d.stage === 'read' && b?.stage === 'answer') { const w = d.wrong.by; audio.play('wrong', { gain: .8 }); audio.say(host('out-' + w), { cut: true }); st.focus(null); emote(w, 'patzer'); emote(1 - w, 'auslachen', 'think'); st.mood('laugh', 2.6); audio.play('laugh', { gain: .5 }); audio.music('think'); st.cut('wide', 1); if (chance(.5)) heckle('disaster', { patience: 4000 }); }
    if (d.stage === 'answer' && b?.stage !== 'answer') { audio.music('tense'); audio.play(d.by ? 'buzz-blue' : 'buzz-red', { gain: .8 }); st.press(d.by); st.flash(d.by); st.focus(d.by); st.cut('p' + d.by, .35); audio.say(host('buzz-' + d.by), { cut: true }); }
    if (d.stage === 'show' && b?.stage !== 'show') { const l = d.last; audio.music(null); st.focus(l.point); st.cut('wide', .8); audio.play(l.right ? 'right' : l.text ? 'wrong' : 'aww', { gain: .8 }); audio.play('zoom', { gain: .5 }); audio.say([host(l.right ? 'right' : l.text ? 'wrong-both' : 'nobody'), { key: 'a-' + (l.voice || d.photoId), text: 'Zu sehen war: ' + l.answer + '.' }], { cut: true }); if (l.right) { emote(l.by, 'punkt'); st.mood('clap', 2.8); audio.play('applause', { gain: .6 }); } else { [0, 1].forEach(i => emote(i, 'patzer')); st.mood('laugh', 2.4); } }
  } else if (d.kind === 'liar') {
    if (d.stage === 'claim' && !b) {  st.wall({ mode: 'title', top: 'Wer lügt?', title: d.claim, titleColor: '#ffffff' }); st.cut('hostWide', 1); st.hostAct('read', 4); audio.say([...pressure(s), { key: 'q-' + d.voice, text: d.claim }], { cut: true }); }
    if (d.stage === 'vote' && (b?.stage !== 'vote' || b.number !== d.number)) { st.wall({ mode: 'title', top: d.claim, title: d.name }); st.focus(null); st.actAll('think'); st.cut(d.number % 3 === 0 ? 'duel' : 'wide', 1); audio.music(d.number > 5 ? 'tense' : 'think'); if (d.number > 5) st.mood('tense', 9); audio.play('flip', { gain: .7 }); audio.say({ key: d.nameVoice, text: d.name }, { cut: true }); }
    if (d.stage === 'vote' && b?.stage === 'vote' && b.number === d.number) d.answered.forEach((x, i) => { if (x && !b.answered[i]) { audio.play('lock', { gain: .7, rate: i ? 1.06 : 1 }); st.press(i); st.flash(i, 1); st.act(i, 'locked'); } });
    if (d.stage === 'show' && b?.stage !== 'show') {
      const l = d.trail.at(-1), [x, y] = l.right, w = x === y ? null : x ? 0 : 1; st.wall({ mode: 'title', top: l.truth ? 'Das stimmt!' : 'Gelogen!', title: l.name, titleColor: l.truth ? '#4be0a0' : '#ff6b80' });
      audio.play(l.truth ? 'right' : 'wrong', { gain: .8 }); audio.say([host(l.truth ? 'liar-true' : 'liar-false'), w === null ? x ? null : chance(.6) ? host('liar-fooled') : null : host('liar-only-' + w)], { cut: true });
      if (w !== null) { st.focus(w); st.flash(w, 1.5); emote(w, 'punkt'); emote(1 - w, 'patzer'); st.mood(chance(.5) ? 'clap' : 'laugh', 2.2); audio.play('point', { gain: .5 }); if (d.number > 7) st.cut('p' + (1 - w), .5); }
      else if (x) { st.actAll('point'); st.mood('clap', 2); audio.play('applause', { gain: .45 }); }
      else { [0, 1].forEach(i => emote(i, 'patzer')); st.mood('laugh', 2.8); audio.play('laugh', { gain: .7 }); if (chance(.5)) heckle('disaster', { patience: 2500 }); }
    }
  } else if (d.kind === 'bid') {
    if (!b) { audio.say([...pressure(s), { key: 'q-' + d.voice, text: d.prompt }, host('bid-open')], { cut: true }); st.focus(d.turn); st.actAll('think'); return; }
    if (d.bids.length > b.bids.length) { const l = d.bids.at(-1); audio.play('lock', { gain: .8, rate: 1 + Math.min(.5, d.high * .02) }); st.press(l.by); st.flash(l.by, 1); st.act(l.by, 'point'); st.wall({ mode: 'title', top: d.title, title: String(d.high), color: l.by, titleColor: '#ffffff', size: 420 }); st.focus(1 - l.by); if (d.bids.length > 2) audio.music('tense'); if (d.stage === 'bid' && d.bids.length % 2 === 0) audio.say(host('bid-more'), { cut: true }); }
    if (d.stage === 'proof' && b.stage !== 'proof') { st.focus(d.holder); st.cut('p' + d.holder, .7); st.mood('tense', 9); audio.music('tense'); audio.play('gavel', { gain: .7 }); if (d.called !== null) st.act(d.called, 'point'); audio.say(host(d.called === null ? 'bid-time' : 'bid-call-' + d.called), { cut: true }); }
    if (d.said.length > b.said.length) { audio.play('right', { gain: .4, rate: .9 + d.said.length / d.high * .4 }); st.act(d.holder, 'point'); st.wall({ mode: 'title', top: d.title, title: d.said.length + ' von ' + d.high, titleColor: '#ffffff', size: 330 }); if (d.high - d.said.length === 1) audio.say(host('bid-last'), { cut: true }); }
    else if (d.reject && d.step !== b.step && !before.veto) { audio.play('wrong', { gain: .5 }); st.hostAct('shrug', 1.4); audio.say(host('reject-' + d.reject.why), { cut: true }); }
  } else if (d.kind === 'name') { if (!b) { audio.say([...pressure(s), { key: 'q-' + d.voice, text: d.prompt }], { cut: true }); st.focus(d.turn); } }
}
/* Kleine Ereignisse innerhalb einer Runde: Einloggen, abgelehnte Antwort, neuer Begriff. */
function notice(s, before) {
  if (!before || before.round !== s.round || before.phase !== s.phase || before.veto) return; const st = show();
  if (s.phase === 'guess' && !s.desk) s.players.forEach((p, i) => { if (p.locked && !before.players[i].locked) { audio.play('lock', { gain: .8, rate: i ? 1.06 : 1 }); st.press(i); st.flash(i, 1); setTimeout(() => st.act(i, 'locked'), 420); for (const ms of [8000, 21000]) setTimeout(() => { if (state?.phase === 'guess' && state.round === s.round && !state.desk && !state.veto && !state.players[1 - i].locked) st.act(i, 'warten', 'locked'); }, ms); audio.say(host('lock-' + i)); if (chance(.35)) heckle('locked', { patience: 3500 }); } });
  if (s.desk?.kind === 'name' && before.desk) { const a = before.desk, d = s.desk; if (d.said.length > a.said.length) { const l = d.said.at(-1); audio.play('right', { gain: .4, rate: .95 + (d.said.length % 6) * .05 }); st.act(l.by, 'point'); st.focus(d.turn); if (d.said.length % 7 === 0) { st.mood('clap', 2.5); audio.play('applause', { gain: .5 }); } } else if (d.reject && d.step !== a.step) { audio.play('wrong', { gain: .5 }); st.hostAct('shrug', 1.6); audio.say(host('reject-' + d.reject.why), { cut: true }); } }
}
const badness = { map: { germany: 220, europe: 1100, world: 4500, america: 1600 } };
export function judge(r) {
  const [a, b] = r.entries, tie = Boolean(a.tie), none = !tie && !a.won && !b.won, w = tie || none ? null : a.won ? 0 : 1, l = w === null ? null : 1 - w; if (tie || none) return { kind: tie ? 'tie' : 'none', w, l };
  if (r.tallies) return { kind: 'desk', w, l }; if (r.entries[l].guess === null) return { kind: 'missed', w, l };
  const map = PINS.includes(r.type), eye = r.type === 'eye', limit = map ? badness.map[r.region] : eye ? r.span * .32 : r.type === 'time' ? 45 : r.type === 'sort' ? 7 : r.answer * .85, near = map ? limit * .12 : eye ? r.span * .04 : r.type === 'time' ? 3 : r.type === 'sort' ? 1 : r.answer * .07, best = r.entries[w].error, worst = r.entries[l].error;
  return { kind: best <= (map ? 2 : eye ? r.span * .008 : 0) ? 'exact' : best <= near ? 'close' : 'normal', w, l, disaster: worst >= limit, near: worst <= near * 3 };
}
/* Völlig absurde Antwort: Das Publikum läuft rot an, dann fliegen Tomaten. Wer selbst schuld ist, bekommt auch welche auf den Bildschirm. */
function riot(s, wild, w) {
  const st = show(), live = () => state?.phase === 'reveal' && state.round === s.round, at = (ms, fn) => setTimeout(() => { if (live()) fn(); }, ms), calm = matchMedia('(prefers-reduced-motion: reduce)').matches || !studio;
  st.mood('rage', 7.4); audio.play('boo', { gain: 1 }); audio.play('gasp', { gain: .6 }); wild.forEach(i => { st.act(i, 'hit'); st.flash(i, 5); }); heckle('tomato', { patience: 9000 }); if (calm) return;
  // Die Karte taucht ab, damit man den Schlamassel sieht.
  const duck = on => { app.querySelector('.card')?.classList.toggle('duck', on); [60, 200, 340, 480].forEach(ms => setTimeout(raise, ms)); };
  at(900, () => { duck(true); st.cut(wild[0] ? 'crowdR' : 'crowdL', .6); st.tomatoes(wild, 26 + wild.length * 8, 4); });
  at(2300, () => { st.cut(wild.length > 1 ? 'duel' : 'p' + wild[0], .5); st.focus(wild.length > 1 ? null : wild[0]); audio.play('whoosh', { gain: .5, rate: 1.3 }); });
  at(3600, () => audio.play('laugh', { gain: .7 }));
  if (wild.includes(s.me)) at(4300, () => splatter(null, 4, 0, () => audio.play('splat', { gain: .8, rate: .7 })));
  at(5600, () => { duck(false); st.cut('duel', 1.4); wild.forEach(i => { if (i !== w) st.act(i, 'sad'); }); heckle('tomato', { patience: 5000 }); });
}
function finish(s) {
  const st = show(), r = s.result, wild = r.entries.flatMap((e, i) => e.wild ? [i] : []), j = judge(r), says = [], numeric = ['estimate', 'price', 'time'].includes(r.type); if (numeric) says.push({ key: 'a-' + r.voice, text: r.type === 'time' || r.unit === 'Jahr' ? 'Es war das Jahr ' + r.answer + '.' : 'Richtig sind ' + fmt(r.answer) + ' ' + r.unit + '.' });
  if (r.place && !/^geo-/.test(r.id)) says.push({ key: 'a-' + r.id, text: 'Gesucht war: ' + r.place + '.' });
  if (r.setup && ['share', 'count'].includes(r.setup.kind)) says.push({ key: 'a-' + r.id, text: 'Richtig sind ' + r.answer + ' ' + r.unit + '.' });
  const known = says.length;
  if (j.w !== null) { emote(j.w, 'punkt'); st.act(j.l, 'sad'); st.focus(j.w); st.flash(j.w, 2.5); st.cut('p' + j.w, 1.1); audio.play('point', { gain: .8 }); }
  if (wild.length) { j.kind = j.kind === 'tie' || j.kind === 'none' ? j.kind : 'normal'; j.disaster = false; }
  const cheer = () => { st.mood(j.kind === 'exact' ? 'cheer' : 'clap', j.kind === 'exact' ? 5 : 3.6); audio.play(j.kind === 'exact' ? 'cheer' : 'applause', { gain: j.kind === 'normal' ? .6 : .85 }); };
  if (j.kind === 'tie') { says.push(host(r.reason === 'complete' ? 'complete' : r.reason === 'even' ? 'liar-even' : r.reason === 'silent' ? 'bid-silent' : 'tie')); st.actAll('point'); st.mood('gasp', 3); audio.play('gasp'); heckle('tie', { patience: 7000 }); }
  else if (r.reason === 'missing') { st.actAll('idle'); st.hostAct('shrug', 3); }
  else if (j.kind === 'none') { says.push(host('none')); st.actAll('sad'); st.hostAct('shrug', 3); st.mood('boo', 4); audio.play('boo'); heckle('missed', { patience: 7000 }); }
  else if (j.kind === 'desk') { says.push(host(r.reason === 'proved' || r.reason === 'bluff' ? 'bid-' + r.reason : (r.set.single ? 'desk-' : 'won-') + j.w)); cheer(); if (r.reason === 'bluff') audio.play('laugh', { gain: .6 }); if (chance(.6)) heckle('normal', { patience: 7000 }); }
  else if (j.kind === 'missed') { says.push(host('missed-' + j.l)); st.mood('boo', 4); audio.play('boo', { gain: .85 }); heckle('missed', { patience: 9000 }); }
  else if (j.disaster) { says.push(host('bad-' + j.l), j.kind === 'exact' ? host('exact-' + j.w) : null); st.hostAct('point' + j.l, 4); cheer(); setTimeout(() => { if (state?.phase !== 'reveal' || state.round !== s.round) return; st.cut('p' + j.l, .9); st.focus(j.l); emote(j.l, 'peinlich'); emote(j.w, 'auslachen'); st.mood('boo', 4.5); audio.play('boo', { gain: .95 }); setTimeout(() => audio.play('laugh', { gain: .55 }), 1500); }, r.set.over && r.set.winners.length ? 5000 : 1900); heckle('disaster', { patience: 12000 }); }
  else if (r.entries[j.w].quick) { says.push(host('fast-' + j.w)); cheer(); heckle('close', { patience: 9000 }); }
  else { says.push(host(j.kind + '-' + j.w)); cheer(); st.hostAct('point' + j.w, 3); heckle(j.kind, { patience: 9000 }); }
  if (wild.length) { says.length = known; says.push(host(wild.length > 1 ? 'tomato-both' : 'tomato-' + wild[0])); riot(s, wild, j.w); }
  if (r.set.over && !r.set.winners.length && r.set.wins[0]) says.push(host('set-tie'));
  if (r.set.early) says.push(host('early-' + r.set.winners[0]));
  else if (r.set.over && !r.set.single && !r.set.playoff && r.set.winners.length) { says.push(host('set-' + r.set.winners[0])); if (!wild.length) setTimeout(() => { if (state?.phase !== 'reveal' || state.round !== s.round) return; r.set.winners.forEach(i => { st.flash(i, 3); emote(i, 'spiel'); }); st.cut('duel', .8); st.mood('cheer', 4); audio.play('cheer', { gain: .8 }); }, 1400); }
  // Erst jubelt der Sieger, dann schwenkt die Kamera zum anderen. Bei Totalausfällen und Tomaten ist sie schon dort.
  if (j.w !== null && !j.disaster && !wild.length) { const still = () => state?.phase === 'reveal' && state.round === s.round, over = r.set.over && r.set.winners.length; setTimeout(() => { if (!still()) return; st.cut('p' + j.l, .9); st.focus(j.l); emote(j.l, j.kind === 'missed' || r.reason === 'bluff' ? 'peinlich' : j.near ? 'knapp' : 'daneben'); }, over ? 5200 : 3000); setTimeout(() => { if (still()) { st.cut('duel', 1.4); st.focus(j.w); } }, over ? 9200 : 7000); }
  audio.say(says, { cut: true }); setTimeout(() => { if (state?.phase === 'reveal' && state.round === s.round) audio.music('lobby'); }, 4500);
}
// ---------- Uhr ----------
function tick() {
  if (!state) return; const s = state, now = s.veto ? s.veto.since : Date.now() + offset, left = Math.max(0, s.deadline - now), total = s.desk ? s.desk.deadline - s.desk.since : s.phaseMs, sec = Math.ceil(left / 1000), fill = $('tapeFill');
  if (fill && total) { fill.style.width = Math.max(0, Math.min(100, left / total * 100)) + '%'; $('tapeNo').textContent = total > 60_000 ? clock(sec) : sec; fill.parentElement.classList.toggle('low', s.phase === 'guess' && sec <= 10); }
  if (s.veto && $('vetoFill')) { const rest = Math.max(0, s.veto.until - (Date.now() + offset)); $('vetoFill').style.width = rest / (s.veto.until - s.veto.since) * 100 + '%'; $('vetoNo').textContent = Math.ceil(rest / 1000); return; }
  const auto = $('auto'); if (auto) auto.textContent = sec > 0 ? `Weiter in ${sec} s` : '';
  if (s.phase !== 'guess') return; const mine = s.desk ? s.desk.kind === 'liar' ? s.desk.stage === 'vote' && s.desk.pick === null : !['name', 'bid'].includes(s.desk.kind) ? s.desk.stage === 'answer' && s.desk.by === s.me : s.desk.turn === s.me : s.myGuess === null;
  if (sec <= 10 && sec > 0 && seen.sec !== s.round + ':' + (s.desk?.step ?? '') + ':' + sec) { seen.sec = s.round + ':' + (s.desk?.step ?? '') + ':' + sec; const st = show(); if (!s.desk && sec === 10) { if (!tension) { tension = true; audio.music('tense'); show().mood('tense', 10); audio.say(host('hurry')); } } if (sec <= 5 && mine) audio.play(sec % 2 ? 'tick' : 'tock', { gain: .7 });
    // Wer noch überlegt, kommt ins Schwitzen.
    if (!s.desk && sec === 10) s.players.forEach((p, i) => { if (!p.locked) st.act(i, 'schwitzen', 'think'); }); if (s.desk && sec === 6 && (s.desk.kind === 'name' || s.desk.stage === 'proof')) st.act(s.desk.turn, 'schwitzen', 'think'); }
  if (!s.desk && sec > 13 && !audio.isTalking() && performance.now() - chatterAt > 13000) { chatterAt = performance.now(); if (chance(.75)) heckle('thinking', { patience: 1500 }); }
}
setInterval(tick, 100);
// ---------- Start, Lobby, Finale ----------
const invite = (new URL(location.href).searchParams.get('room') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
function landing() {
  const name = store.get(localStorage, 'pmd-name') || '';
  app.innerHTML = `<section class="landing"><div class="brand"><h1 class="logo">Pi mal<br>Duell!</h1><p class="slogan">Knapp daneben gewinnt.</p></div><div class="card door"><p class="pitch">Zwei Plätze, ein Moderator und ein Publikum ohne Manieren.</p><label class="line">Dein Name<input id="name" maxlength="20" autocomplete="nickname" value="${esc(name)}" placeholder="So steht er am Pult"></label>
    <form id="join" class="join"><label class="line">Raumcode<input id="code" maxlength="5" autocapitalize="characters" autocomplete="off" spellcheck="false" value="${esc(invite)}" placeholder="z. B. AB2CD"></label><button class="go ${invite ? '' : 'plain'}">Beitreten</button></form><div class="or">oder</div><button class="go wide ${invite ? 'plain' : ''}" id="create">Neuen Raum aufmachen</button></div></section>`;
  const who = () => { const n = $('name').value.trim(); if (!n) { $('name').focus(); toast('Erst brauchst du einen Namen fürs Pult.'); } return n; };
  $('create').onclick = () => { const n = who(); if (n) enter('create', { name: n, total: 10 }); }; $('join').onsubmit = e => { e.preventDefault(); const n = who(); if (!n) return; if ($('code').value.length !== 5) { $('code').focus(); return toast('Der Raumcode hat fünf Zeichen.'); } enter('join', { name: n, code: $('code').value }); }; $('code').oninput = e => { e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5); };
}
function lobby(s) {
  // Wer mit der Tastatur wählt, bleibt nach dem Neuzeichnen auf seinem Feld.
  const on = document.activeElement, held = on?.matches('.lobby input:focus-visible') ? `input${on.name ? `[name="${on.name}"]` : ''}[value="${on.value}"]` : '';
  const off = s.host ? '' : 'disabled', two = s.players.length === 2, some = s.games.some(g => s.open[g]);
  app.innerHTML = `<section class="card lobby"><div class="lobby-left"><p class="label">Raumcode</p><p class="code" id="code">${esc(s.code)}</p><button class="go plain" id="copy">Einladungslink kopieren</button><ul class="who">${[0, 1].map(i => `<li class="side${i} ${s.players[i] ? '' : 'free'}">${s.players[i] ? portrait(s.players[i].look) : ''}<b>Pult ${SIDES[i]}</b><span>${s.players[i] ? esc(s.players[i].name) + (i === s.me ? ' (du)' : '') : 'noch frei'}</span></li>`).join('')}</ul>
      <fieldset class="figures"><legend>Deine Figur: <b id="figName">${esc(FIGURES[s.players[s.me].look])}</b></legend><div class="fig-grid side${s.me}">${FIGURES.map((name, i) => { const other = s.players[1 - s.me]?.look === i; return `<label title="${esc(name)}${other ? ', schon vergeben' : ''}" class="${other ? 'taken' : ''}"><input type="radio" name="look" value="${i}" aria-label="${esc(name)}" ${s.players[s.me].look === i ? 'checked' : ''} ${other ? 'disabled' : ''}>${portrait(i)}</label>`; }).join('')}</div></fieldset></div>
    <div class="lobby-right"><fieldset ${off}><legend>Welche Kategorien?</legend><div class="chips">${Object.entries(THEMES).map(([id, name]) => `<label class="chip"><input type="checkbox" value="${id}" ${s.themes.includes(id) ? 'checked' : ''}><span>${esc(name)}</span></label>`).join('')}</div></fieldset><fieldset ${off}><legend>Welche Spiele?</legend><div class="games">${Object.entries(GAMES).map(([id, g]) => `<label class="game ${s.open[id] ? '' : 'shut'}"><input type="checkbox" value="${id}" aria-description="${esc(g.rule)}" ${s.games.includes(id) ? 'checked' : ''} ${s.open[id] ? '' : 'disabled'}><span><b>${esc(g.name)}</b><small>${s.open[id] ? esc(g.short) : id === 'who' ? 'Fotos fehlen noch' : 'Zu wenig Fragen dafür'}</small></span></label>`).join('')}</div></fieldset>
    <div class="lobby-row"><fieldset ${off}><legend>Best of</legend><div class="seg">${[3, 5, 7, 9].map(n => `<label><input type="radio" name="total" value="${n}" ${s.total === n ? 'checked' : ''}><span>${n}</span></label>`).join('')}</div></fieldset><fieldset ${off}><legend>Wertung</legend><div class="seg"><label title="Jedes gewonnene Spiel zählt einen Punkt"><input type="radio" name="scoring" value="flat" ${s.scoring === 'flat' ? 'checked' : ''}><span>Immer 1 Punkt</span></label><label title="Das erste Spiel zählt einen Punkt, das zweite zwei und so weiter"><input type="radio" name="scoring" value="rising" ${s.scoring === 'rising' ? 'checked' : ''}><span>Spiel 3 = 3 Punkte</span></label></div></fieldset></div>
    ${s.host ? `<button class="go wide" id="start" ${two && some ? '' : 'disabled'}>${!some ? 'Kein Spiel passt zu diesen Kategorien' : two ? 'Show starten' : 'Warten auf Pult Blau'}</button>` : `<p class="waiting">${esc(s.players[0].name)} startet die Show.</p>`}</div></section>`;
  $('copy').onclick = () => copy(`${location.origin}${location.pathname}?room=${s.code}`);
  if (held) app.querySelector(held)?.focus({ preventScroll: true }); demo.refresh();
  app.querySelectorAll('[name=look]').forEach(x => { x.onchange = () => { audio.play('flip', { gain: .7 }); store.set(localStorage, 'pmd-look', x.value); act('look', { look: Number(x.value) }); }; const l = x.parentElement; l.onpointerenter = () => { $('figName').textContent = FIGURES[x.value]; }; l.onpointerleave = () => { $('figName').textContent = FIGURES[s.players[s.me].look]; }; }); if (!s.host) return;
  app.querySelectorAll('.game input').forEach(x => x.onchange = () => { const list = [...app.querySelectorAll('.game input:checked')].map(i => i.value); audio.play('click', { gain: .5 }); if (!list.length) { x.checked = true; return toast('Mindestens ein Spiel muss dabei sein.'); }
    demo.toggled(x);
    // Gesperrte Spiele behalten ihr Häkchen für später.
    act('settings', { games: list }); });
  app.querySelectorAll('.chip input').forEach(x => x.onchange = () => { const list = [...app.querySelectorAll('.chip input:checked')].map(i => i.value); audio.play('click', { gain: .5 }); if (!list.length) { x.checked = true; return toast('Mindestens eine Kategorie muss dabei sein.'); } act('settings', { themes: list }); });
  app.querySelectorAll('[name=total]').forEach(x => x.onchange = () => act('settings', { total: Number(x.value) })); app.querySelectorAll('[name=scoring]').forEach(x => x.onchange = () => act('settings', { scoring: x.value })); $('start').onclick = () => act('start');
}
async function copy(text) { try { if (navigator.clipboard && isSecureContext) await navigator.clipboard.writeText(text); else { const t = document.createElement('textarea'); t.value = text; t.style.cssText = 'position:fixed;opacity:0'; document.body.append(t); t.select(); const ok = document.execCommand('copy'); t.remove(); if (!ok) throw 0; } toast('Link kopiert. Ab damit an dein Gegenüber.'); } catch { toast('Kopieren ging nicht. Gib einfach den Raumcode weiter.'); } }
function finale(s) {
  const [a, b] = s.players, w = a.score === b.score ? null : a.score > b.score ? 0 : 1, me = s.history.map(h => h.entries[s.me]), counted = me.filter(e => e.accuracy !== null), avg = counted.length ? Math.round(counted.reduce((n, e) => n + e.accuracy, 0) / counted.length) : null, exact = me.filter(e => e.error === 0).length, wins = me.filter(e => e.won).length;
  app.innerHTML = `<section class="card final"><div class="final-top"><div class="final-side side0 ${w === 0 ? 'won' : ''}"><span>${esc(a.name)}</span><b>${a.score}</b></div><h1>${w === null ? 'Unentschieden!' : w === s.me ? 'Du hast gewonnen!' : esc(s.players[w].name) + ' hat gewonnen!'}</h1><div class="final-side side1 ${w === 1 ? 'won' : ''}"><span>${esc(b.name)}</span><b>${b.score}</b></div></div>
    <p class="facts">Du hast ${wins} von ${s.history.length} ${s.history.length === 1 ? 'Runde' : 'Runden'} gewonnen${exact ? `, ${exact} Volltreffer gelandet` : ''}${avg === null ? '' : `, und lagst beim Schätzen im Schnitt zu ${avg} % richtig`}. Längste Serie: ${s.players[s.me].bestStreak}.${s.early ? ` Best of ${s.total}, entschieden nach ${s.game} Spielen.` : ''}</p><div class="final-buttons"><button class="go" id="again">Revanche</button><span id="againNote"></span></div>
    <details><summary>Alle Spiele ansehen</summary><ol class="history">${s.history.map((h, at) => { const g = h.set, first = !at || s.history[at - 1].set.game !== g.game, end = s.history.filter(x => x.set.game === g.game).at(-1).set, head = first ? `<li class="hist-game"><b>${g.playoff ? 'Stechen' : esc(GAMES[g.type].name)}</b><span>${end.wins.join(' zu ')}, ${end.winners.length ? (end.points === 1 ? 'Punkt' : end.points + ' Punkte') + ' für ' + esc(s.players[end.winners[0]].name) : 'kein Punkt'}</span></li>` : ''; const l = games.historyLine(h), win = h.entries.every(e => e.tie) ? 'unentschieden' : h.entries.find(e => e.won)?.name || 'niemand'; return head + `<li><div><b>${esc(h.question)}</b><span>Richtig: ${esc(l.answer)}</span></div><div class="hist-tips">${h.entries.map((e, i) => `<span class="side${i}">${esc(e.name)}: ${esc(l.tip(e))}</span>`).join('')}<small>Gewonnen: ${esc(win)}</small></div></li>`; }).join('')}</ol></details></section>`; $('again').onclick = () => act('rematch');
  const upd = () => { if (state?.phase !== 'finished' || !$('again')) return; const r = state.players[state.me].ready, o = state.players[1 - state.me]; $('again').disabled = r; $('againNote').textContent = r ? `Warte auf ${o.name}` : o.ready ? `${o.name} will eine Revanche!` : ''; setTimeout(upd, 300); }; upd();
}
// ---------- Bedienung ----------
{
  const box = $('mixer'), open = $('mixerOpen'), pct = v => Math.round(v * 100);
  box.innerHTML = Object.entries(audio.CHANNELS).map(([id, name]) => `<label class="fader ${id}"><span>${name}</span><input type="range" min="0" max="100" step="1" value="${pct(audio.volume[id])}" data-channel="${id}"><output>${pct(audio.volume[id])}</output></label>`).join('') + '<button type="button" id="mute"></button>';
  const mute = $('mute'); let before = audio.volume.master || .8;
  const paint = () => { box.querySelectorAll('input').forEach(i => { const v = pct(audio.volume[i.dataset.channel]); i.value = v; i.style.setProperty('--v', v + '%'); i.nextElementSibling.textContent = v || 'aus'; }); mute.textContent = audio.volume.master ? 'Alles stumm' : 'Ton wieder an'; open.classList.toggle('off', !audio.volume.master); };
  box.oninput = e => { audio.unlock(); audio.setVolume(e.target.dataset.channel, e.target.value / 100); paint(); }; box.onchange = e => audio.sample(e.target.dataset.channel);
  mute.onclick = () => { audio.unlock(); if (audio.volume.master) { before = audio.volume.master; audio.setVolume('master', 0); } else audio.setVolume('master', before); paint(); };
  const show = on => { box.hidden = !on; open.setAttribute('aria-expanded', on); if (on) box.querySelector('input').focus({ preventScroll: true }); };
  open.onclick = () => show(box.hidden); addEventListener('pointerdown', e => { if (!box.hidden && !box.contains(e.target) && e.target !== open) show(false); }); addEventListener('keydown', e => { if (e.key === 'Escape' && !box.hidden) { show(false); open.focus(); } }); paint();
}
$('leave').onclick = () => { if (!state) return; if (['lobby', 'finished'].includes(state.phase) || confirm('Duell wirklich verlassen? Der Raum wird für beide geschlossen.')) act('leave'); };
const wake = () => { audio.unlock(); if (!session) audio.music('lobby'); }; addEventListener('pointerdown', wake, { capture: true }); addEventListener('keydown', wake, { capture: true });
addEventListener('keydown', e => { if (state?.veto) return; if (state?.desk?.kind === 'liar' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName)) { const v = { s: 'true', arrowleft: 'true', l: 'false', arrowright: 'false' }[e.key.toLowerCase()], b = v && app.querySelector(`[data-vote="${v}"]:not(:disabled)`); if (b) { e.preventDefault(); b.click(); } return; } if (e.code === 'Space' && state?.desk?.stage === 'read' && $('buzz') && !e.repeat && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName)) { e.preventDefault(); $('buzz')?.click(); } });
document.addEventListener('pointerover', e => { if (e.pointerType === 'mouse' && e.target.closest('button:not(:disabled), .game, .seg label') && !e.target.closest('button, .game, .seg label').contains(e.relatedTarget)) audio.detent(1, 'hover', .5); });
$('zoom').onclick = e => { if (e.target.id === 'zoom' || e.target.tagName === 'IMG') $('zoom').close(); };
try { session = JSON.parse(store.get(sessionStorage, 'pmd-session') || 'null'); } catch {} if (invite && session?.code !== invite) session = null;
audio.music('lobby'); if (session) { app.innerHTML = '<p class="boot">Zurück an dein Pult</p>'; listen(); } else landing();
