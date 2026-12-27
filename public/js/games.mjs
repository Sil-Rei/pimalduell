/* Alle Spielrunden: Eingabe, Auflösung und die vier Pult-Spiele. */
import { $, esc, COLORS, pips, tape, photoFrame, fillPhoto, photoData } from './ui.mjs';
import { fmt, km, parseGuess, unitInfo, alsoAs } from './units.mjs';
import { mountMap } from './map.mjs';
import { mountTimeline } from './timeline.mjs';
import { createPuzzle } from './picture.mjs';
import * as audio from './audio.mjs';
let live = null, timers = [], puzzle = null, puzzleLoop = 0;
const later = (fn, ms) => timers.push(setTimeout(fn, ms));
export function clear() { cancelAnimationFrame(puzzleLoop); live?.destroy?.(); live = null; timers.forEach(clearTimeout); timers = []; }
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const card = (type, body, extra = '') => `<section class="card game-${type} ${extra}">${tape()}${body}</section>`;
const waiting = s => `<p class="waiting">Eingeloggt. ${esc(s.players[1 - s.me]?.name)} ist noch dran.</p>`;
const mineColor = s => COLORS[s.me];

// ---------- Schätzen und Preise ----------
const unitBlock = unit => { const u = unitInfo(unit); return `<div class="unit" id="unit"><strong>${esc(unit)}</strong><small>${esc(u.hint)}</small></div>`; };
function readback(text, unit) {
  const p = parseGuess(text, unit);
  if (p.empty) return { ok: false, html: `Deine Antwort zählt in <b>${esc(unit)}</b>.` };
  if (p.wrongUnit) return { ok: false, bad: true, html: `${esc(p.wrongUnit)} passt hier nicht. Gefragt sind <b>${esc(unit)}</b>.` };
  if (!Number.isFinite(p.value)) return { ok: false, bad: true, html: 'Das ist keine Zahl. So klappt es: 1.250 oder 12,5 oder 3 Mio.' };
  const other = alsoAs(p.value, unit), same = p.converted && other.endsWith(' ' + p.converted);
  return { ok: true, value: p.value, html: `${p.converted ? 'Umgerechnet' : 'Du sagst'}: <b>${fmt(p.value)} ${esc(unit)}</b>${other ? `<span>${same ? 'aus' : 'das sind'} ${esc(other)}</span>` : ''}` };
}
function numberGuess(s, act) {
  const q = s.question, locked = s.myGuess !== null, price = q.type === 'price';
  $('app').innerHTML = card(q.type, `<div class="ask ${q.photoId ? '' : 'solo'}">${q.photoId ? photoFrame(q.photoId) : ''}<div class="ask-text"><h1>${esc(q.prompt)}</h1>${price ? `<p class="desc">${esc(q.desc)}</p>` : ''}
    ${locked ? `<div class="answer-field locked"><output>${fmt(s.myGuess)}</output>${unitBlock(q.unit)}</div>${waiting(s)}` : `<form id="guess" autocomplete="off"><label class="answer-field"><span class="hidden">${price ? 'Dein Preis' : 'Deine Schätzung'} in ${esc(q.unit)}</span><input id="field" inputmode="decimal" maxlength="30" placeholder="${price ? 'Preis' : 'Zahl'}" aria-describedby="read">${unitBlock(q.unit)}</label><p id="read" class="readback" aria-live="polite">${readback('', q.unit).html}</p><button class="go" id="send" disabled>Einloggen</button></form>`}</div></div>`);
  fillPhoto($('app').querySelector('.photo'), { title: q.imageTitle, category: q.category, art: !price, alt: price ? q.prompt : 'Foto zur Frage' });
  if (locked) return; const field = $('field');
  field.oninput = () => { const r = readback(field.value, q.unit); $('read').innerHTML = r.html; $('read').classList.toggle('bad', Boolean(r.bad)); $('read').classList.toggle('ok', r.ok); $('send').disabled = !r.ok; audio.play('tock', { gain: .25, rate: 1.4 }); };
  $('guess').onsubmit = e => { e.preventDefault(); const r = readback(field.value, q.unit); if (r.ok) act('guess', { guess: r.value, round: s.round }); else { $('read').classList.add('bad'); audio.play('wrong', { gain: .3 }); } };
  if (matchMedia('(pointer:fine)').matches) field.focus({ preventScroll: true });
}
/* Ein Stück Maßband mit beiden Tipps und dem richtigen Wert. */
function scaleTape(r, s) {
  const list = r.entries.map((e, i) => ({ v: e.guess, i })).filter(x => x.v !== null); if (!list.length) return ''; const all = [r.answer, ...list.map(x => x.v)], hi = Math.max(...all), lo = Math.min(...all), wide = lo > 0 && hi / lo > 25, f = wide ? Math.log10 : x => x, a = f(Math.max(lo, 1e-12)), b = f(hi), span = b - a || Math.abs(b) * .2 || 1, pos = v => 9 + (f(Math.max(v, 1e-12)) - a) / span * 82, single = b === a;
  const mark = (v, cls, label, color) => `<span class="mark ${cls}" style="left:${single ? 50 : pos(v)}%;--c:${color}"><b>${esc(label)}</b></span>`;
  return `<div class="scale" aria-hidden="true">${list.map(x => mark(x.v, 'tip t' + x.i, s.players[x.i].name, COLORS[x.i])).join('')}${mark(r.answer, 'true', fmt(r.answer), '#1b0f3d')}</div>${wide ? '<p class="scale-note">Die Skala ist gestaucht, sonst passt ein Tipp nicht aufs Band.</p>' : ''}`;
}
const outcome = (s, e, i, main, sub) => `<div class="tip-card side${i} ${e.won ? 'won' : ''}"><span class="who">${esc(e.name)}${i === s.me ? ' (du)' : ''}</span><strong>${main}</strong><span class="off">${sub}</span>${e.won ? '<span class="plus" aria-label="Frage gewonnen">✓</span>' : ''}</div>`;
const tips = (s, main, sub) => `<div class="tips">${s.result.entries.map((e, i) => outcome(s, e, i, main(e, i), sub(e, i))).join('')}</div>`;
/* Zwischenstand des Spiels, nach der letzten Frage der Spielgewinn. */
export function standing(s) {
  const t = s.result.set, [a, b] = t.wins, name = i => esc(s.players[i].name), hi = Math.max(a, b), lo = Math.min(a, b), score = `${hi} zu ${lo}`, p = t.points === 1 ? 'einen Punkt' : t.points + ' Punkte';
  if (t.over) return !t.winners.length ? { text: 'Dieses Spiel bringt niemandem einen Punkt.' } : t.winners.length > 1 ? { text: `<b>Gleichstand, ${score}.</b> Beide bekommen ${p}.` } : { side: t.winners[0], text: `<b>${name(t.winners[0])} gewinnt das Spiel ${score}</b> und bekommt ${p}.` };
  const last = t.part >= t.max; if (a === b) return { text: a ? `Es steht ${a} zu ${b}. ${last ? 'Jetzt kommt die Entscheidungsfrage.' : t.part + 1 === t.max ? 'Alles hängt an der nächsten Frage.' : ''}` : 'Noch steht es null zu null.' };
  const w = a > b ? 0 : 1; return { side: w, text: `<b>${name(w)} führt ${score}.</b>${t.need - hi === 1 ? ' Noch eine gewonnene Frage bis zum Punkt.' : ''}` };
}
const nextRow = s => { const t = s.result.set, st = standing(s); return `<div class="set-line late ${t.over ? 'over' : ''} ${st.side === undefined ? '' : 'side' + st.side}"><div class="side0">${pips(t.wins[0], t.need)}</div><p>${st.text}</p><div class="side1">${pips(t.wins[1], t.need)}</div></div><div class="next-row"><span id="auto"></span><button class="go" id="next">${!t.over ? 'Nächste Frage' : s.game === s.total ? 'Zum Ergebnis' : 'Nächstes Spiel'}</button></div>`; };
function wireNext(s, act) { $('next').onclick = () => act('next', { round: s.round, phase: 'reveal' }); }
function numberReveal(s, act, done) {
  const r = s.result, sub = e => e.error === null ? 'Kein Tipp' : e.error === 0 ? 'Exakt getroffen!' : `${fmt(Number(e.error.toPrecision(6)))} ${esc(r.unit)} daneben`;
  $('app').innerHTML = card(r.type, `<div class="ask ${r.photoId ? '' : 'solo'}">${r.photoId ? photoFrame(r.photoId, 'small') : ''}<div class="ask-text"><p class="asked">${esc(r.question)}</p><p class="big-answer"><output id="roll">0</output> <span>${esc(r.unit)}</span></p><p class="note late">${esc(r.note)}</p></div></div><div class="late">${tips(s, e => e.guess === null ? '–' : fmt(e.guess) + ` <small>${esc(unitInfo(r.unit).short)}</small>`, sub)}${scaleTape(r, s)}</div>${nextRow(s)}`, 'rolling');
  fillPhoto($('app').querySelector('.photo'), { title: r.imageTitle, category: r.category, art: r.type !== 'price' }); wireNext(s, act);
  const out = $('roll'), digits = Math.min(5, (String(r.answer).split('.')[1] || '').length), f = 10 ** digits, start = performance.now(), ms = calm() ? 1 : 2700; let step = -1;
  const run = now => { if (!out.isConnected) return; const k = Math.min(1, (now - start) / ms), e = k < .15 ? k / .15 * .03 : 1 - .97 * (1 - (k - .15) / .85) ** 2.2; out.textContent = fmt(Math.round(r.answer * e * f) / f); const tick = Math.floor(Math.sqrt(k) * 26); if (tick !== step && k < 1) { step = tick; audio.play('count', { gain: .35, rate: .8 + k * .7 }); } if (k < 1) requestAnimationFrame(run); else { out.textContent = fmt(r.answer); if (r.type === 'price') audio.play('register', { gain: .7 }); out.closest('.card').classList.remove('rolling'); done(); } }; requestAnimationFrame(run);
}

// ---------- Zeitstrahl ----------
function timeGuess(s, act) {
  const q = s.question, locked = s.myGuess !== null;
  $('app').innerHTML = card('time', `<div class="ask">${photoFrame(q.photoId, 'wide')}<div class="ask-text"><h1>${esc(q.prompt)}</h1><p class="year-read" id="year">${locked ? s.myGuess : 'Zieh den Zeiger auf das Maßband'}</p>${locked ? waiting(s) : `<div class="year-buttons"><button type="button" data-nudge="-10">10 zurück</button><button type="button" data-nudge="-1">1 zurück</button><button type="button" data-nudge="1">1 vor</button><button type="button" data-nudge="10">10 vor</button></div><button class="go" id="send" disabled>Jahr einloggen</button>`}</div></div>
    <canvas id="line" class="timeline" tabindex="${locked ? -1 : 0}" role="slider" aria-label="Zeitstrahl" aria-valuemin="${q.range[0]}" aria-valuemax="${q.range[1]}" aria-valuenow="${s.myGuess ?? 1920}"></canvas>`);
  fillPhoto($('app').querySelector('.photo'), { art: false, alt: 'Historisches Bild' });
  live = mountTimeline($('line'), { range: q.range, value: s.myGuess, locked, color: mineColor(s), onChange: y => { const el = $('year'); el.textContent = y; el.classList.add('set'); if ($('send')) $('send').disabled = false; }, onTick: (y, hover) => audio.detent(y % 10 === 0 ? 1.7 : y % 5 === 0 ? 1.35 : 1 + (y % 5) * .02, 'detent', hover ? .28 : .6) });
  if (locked) return; $('app').querySelectorAll('[data-nudge]').forEach(b => b.onclick = () => live.nudge(Number(b.dataset.nudge)));
  $('send').onclick = () => { if (live.value !== null) act('guess', { guess: live.value, round: s.round }); };
}
function timeReveal(s, act, done) {
  const r = s.result, years = n => n === 1 ? '1 Jahr' : n + ' Jahre';
  $('app').innerHTML = card('time', `<div class="ask">${photoFrame(r.photoId, 'wide')}<div class="ask-text"><p class="asked">${esc(r.question)}</p><p class="big-answer late"><output>${r.answer}</output></p><p class="note late">${esc(r.note)}</p></div></div><canvas id="line" class="timeline"></canvas><div class="late">${tips(s, e => e.guess ?? '–', e => e.error === null ? 'Kein Tipp' : e.error === 0 ? 'Genau das Jahr!' : years(e.error) + ' daneben')}</div>${nextRow(s)}`, 'rolling');
  fillPhoto($('app').querySelector('.photo'), { art: false, fresh: true, alt: 'Historisches Bild' }); wireNext(s, act); live = mountTimeline($('line'), { range: r.range, locked: true });
  const flags = r.entries.map((e, i) => ({ year: e.guess, color: COLORS[i] })), k = calm() ? 0 : 1; later(() => { live.setFlags([flags[0]]); audio.play('pin'); }, 400 * k); later(() => { live.setFlags(flags); audio.play('pin', { rate: 1.12 }); }, 1000 * k);
  later(() => { live.reveal(r.answer); $('app').querySelector('.card').classList.remove('rolling'); done(); }, 2500 * k);
}

// ---------- Karte ----------
const mapBox = () => '<div class="map"><canvas id="map" tabindex="0" role="application" aria-label="Landkarte. Klicken setzt den Pin, Ziehen verschiebt, Mausrad zoomt. Mit den Pfeiltasten wandert der Pin."></canvas><div class="map-tools"><button type="button" data-zoom="1.6" aria-label="Näher ran">+</button><button type="button" data-zoom="0.625" aria-label="Weiter weg">−</button><button type="button" data-zoom="0" aria-label="Ganze Karte zeigen">⤢</button></div></div>';
function wireMap() { $('app').querySelectorAll('[data-zoom]').forEach(b => b.onclick = () => Number(b.dataset.zoom) ? live.zoom(Number(b.dataset.zoom)) : live.home()); }
function mapGuess(s, act) {
  const q = s.question, locked = s.myGuess !== null;
  $('app').innerHTML = card('map', `<div class="map-head"><h1>${esc(q.prompt)}</h1>${locked ? waiting(s) : `<p id="read" class="readback">Klick auf die Karte, um deinen Pin zu setzen.</p><button class="go" id="send" disabled>Pin einloggen</button>`}</div>${mapBox()}`); let pin = s.myGuess;
  live = mountMap($('map'), { region: q.region, marker: pin, locked, color: mineColor(s), onSound: n => audio.play(n), onPick: p => { pin = p; $('send').disabled = false; $('read').textContent = 'Pin sitzt. Ein weiterer Klick versetzt ihn.'; } }); wireMap(); if (!locked) $('send').onclick = () => pin && act('guess', { guess: pin, round: s.round });
}
function mapReveal(s, act, done) {
  const r = s.result; $('app').innerHTML = card('map', `<div class="map-head"><p class="asked">${esc(r.question)}</p></div>${mapBox()}<div class="late">${tips(s, e => e.error === null ? '–' : km(e.error) + ' <small>km</small>', e => e.error === null ? 'Kein Pin' : e.error < 1 ? 'Praktisch draufgesetzt!' : 'vom Ziel entfernt')}</div>${nextRow(s)}`, 'rolling'); wireNext(s, act);
  live = mountMap($('map'), { region: r.region, locked: true }); wireMap(); const pins = r.entries.map((e, i) => ({ point: e.guess, color: COLORS[i], label: e.name })), k = calm() ? 0 : 1;
  later(() => { live.setEntries(pins.slice(0, 1)); audio.play('pin'); }, 500 * k); later(() => { live.setEntries(pins); audio.play('pin', { rate: 1.12 }); }, 1200 * k); later(() => { live.reveal(r.answer, r.place); audio.play('zoom'); }, 2100 * k); later(() => { $('app').querySelector('.card').classList.remove('rolling'); done(); }, 3500 * k);
}

// ---------- Sortieren ----------
const sortCard = (item, i, opts = {}) => `<li class="sort-card ${item.photoId ? '' : 'plain'} ${opts.cls || ''}" data-id="${esc(item.id)}" ${opts.drag ? 'tabindex="0" role="listitem" aria-roledescription="Sortierkarte"' : ''}><span class="rank">${i + 1}</span>${item.photoId ? photoFrame(item.photoId, 'mini') : ''}<span class="sort-label">${esc(item.label)}</span>${opts.value ? `<b class="sort-value">${opts.value}</b>` : ''}</li>`;
function sortGuess(s, act) {
  const q = s.question, locked = s.myGuess !== null, order = locked ? s.myGuess.map(id => q.items.find(x => x.id === id)) : [...q.items];
  $('app').innerHTML = card('sort', `<div class="sort-head"><h1>${esc(q.prompt)}</h1>${locked ? waiting(s) : '<button class="go" id="send">Reihenfolge einloggen</button>'}</div><div class="sort-wrap"><span class="pole">${esc(q.low)}</span><ol class="sort-list ${locked ? 'locked' : ''}" id="sort">${order.map((x, i) => sortCard(x, i, { drag: !locked })).join('')}</ol><span class="pole end">${esc(q.high)}</span></div>${locked ? '' : '<p class="readback">Karten an die richtige Stelle ziehen. Mit der Tastatur: Karte wählen, dann Pfeiltasten.</p>'}`);
  $('app').querySelectorAll('.photo').forEach((f, i) => fillPhoto(f, { title: order[i].imageTitle, category: order[i].category, art: true, alt: order[i].label })); if (locked) return;
  live = sortable($('sort')); $('send').onclick = () => act('guess', { guess: live.order(), round: s.round });
}
export function sortable(list) {
  const cards = () => [...list.children], renumber = () => cards().forEach((c, i) => { c.querySelector('.rank').textContent = i + 1; }); let drag = null;
  // Karten gleiten an ihren neuen Platz, statt zu springen.
  function shift(change) { const before = new Map(cards().map(c => [c, c.getBoundingClientRect()])); change(); renumber(); if (calm()) return; for (const c of cards()) { if (c === drag?.el) continue; const a = before.get(c), b = c.getBoundingClientRect(), dx = a.left - b.left, dy = a.top - b.top; if (dx || dy) c.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: 170, easing: 'cubic-bezier(.2,.8,.3,1)' }); } }
  const move = (el, to) => { const all = cards(), from = all.indexOf(el); to = Math.max(0, Math.min(all.length - 1, to)); if (to === from) return false; shift(() => list.insertBefore(el, to > from ? all[to].nextSibling : all[to])); audio.play('flip', { gain: .6, rate: .9 + to * .06 }); return true; };
  // offsetLeft/Top ignorieren Transformationen, so bleibt der Platz einer Karte auch beim Ziehen bekannt.
  const slot = c => { const r = list.getBoundingClientRect(); return { x: r.left + c.offsetLeft - list.scrollLeft, y: r.top + c.offsetTop }; };
  const follow = e => { const p = slot(drag.el); drag.el.style.transform = `translate(${e.clientX - drag.dx - p.x}px,${e.clientY - drag.dy - p.y}px) rotate(2deg)`; };
  const down = e => { const el = e.target.closest('.sort-card'); if (!el || e.button) return; const r = el.getBoundingClientRect(); drag = { el, id: e.pointerId, dx: e.clientX - r.left, dy: e.clientY - r.top }; list.setPointerCapture?.(e.pointerId); el.classList.add('held'); audio.play('click', { gain: .4 }); };
  const go = e => {
    if (!drag || e.pointerId !== drag.id) return; follow(e); const all = cards(), at = all.indexOf(drag.el), x = e.clientX - drag.dx, y = e.clientY - drag.dy; let best = at, min = Infinity;
    all.forEach((c, i) => { const p = slot(c), d = Math.hypot(p.x - x, p.y - y); if (d < min) { min = d; best = i; } });
    if (best !== at && move(drag.el, best)) follow(e);
  };
  const up = e => { if (!drag || e.pointerId !== drag.id) return; drag.el.classList.remove('held'); drag.el.style.transform = ''; audio.play('tock', { gain: .5 }); drag = null; };
  list.addEventListener('pointerdown', down); list.addEventListener('pointermove', go); list.addEventListener('pointerup', up); list.addEventListener('pointercancel', up);
  list.addEventListener('keydown', e => { const el = e.target.closest('.sort-card'), d = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key]; if (!el || !d) return; e.preventDefault(); if (move(el, cards().indexOf(el) + d)) el.focus(); });
  return { order: () => cards().map(c => c.dataset.id), move };
}
function sortReveal(s, act, done) {
  const r = s.result, order = r.answer.map(id => r.items.find(x => x.id === id)), val = x => x.sourceUnit === 'Jahr' ? String(x.sourceValue) : (fmt(x.sourceValue) + ' ' + x.sourceUnit).trim(), short = g => g ? g.map(id => r.answer.indexOf(id) + 1) : null;
  $('app').innerHTML = card('sort', `<p class="asked">${esc(r.question)}</p><div class="sort-wrap"><span class="pole">${esc(r.low)}</span><ol class="sort-list result">${order.map((x, i) => sortCard(x, i, { cls: 'covered', value: esc(val(x)) })).join('')}</ol><span class="pole end">${esc(r.high)}</span></div><div class="late">${tips(s, e => e.error === null ? '–' : `${r.pairs - e.error} <small>von ${r.pairs} Paaren richtig</small>`, e => e.guess ? 'Getippt: ' + short(e.guess).join(', ') : 'Nichts eingeloggt')}</div>${nextRow(s)}`, 'rolling'); wireNext(s, act);
  const all = [...$('app').querySelectorAll('.sort-card')], k = calm() ? 0 : 1; $('app').querySelectorAll('.photo').forEach((f, i) => fillPhoto(f, { title: order[i].imageTitle, category: order[i].category, art: true, alt: order[i].label }));
  all.forEach((c, i) => later(() => { c.classList.remove('covered'); audio.play('flip', { rate: .9 + i * .08 }); }, (500 + i * 520) * k)); later(() => { $('app').querySelector('.card').classList.remove('rolling'); done(); }, 3300 * k);
}

// ---------- Pult-Spiele ----------
const slots = (n, need, side) => `<span class="slots side${side}" aria-label="${n} von ${need}">${Array.from({ length: need }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
const duelHead = (s, a, b) => `<div class="duel-head"><div class="side0"><span>${esc(s.players[0].name)}</span>${a}</div><div class="side1">${b}<span>${esc(s.players[1].name)}</span></div></div>`;
function buzzerView(s, act) {
  const d = s.desk, mine = d.by === s.me, other = s.players[1 - s.me].name;
  let low = ''; if (d.stage === 'read') low = `<button class="buzzer side${s.me}" id="buzz"><b>Buzzern</b><small>oder Leertaste</small></button>`;
  else if (d.stage === 'answer') low = mine ? `<form id="reply" autocomplete="off" class="reply side${s.me}"><input id="field" maxlength="60" placeholder="Deine Antwort" aria-label="Deine Antwort"><button class="go">Antworten</button></form>` : `<p class="other-turn side${1 - s.me}">${esc(other)} hat gebuzzert und muss jetzt liefern.</p>`;
  else { const l = d.last, name = l.by === null ? '' : s.players[l.by].name; low = `<div class="verdict ${l.by === null ? '' : l.right ? 'good' : 'bad'}">${l.by === null ? '<p>Niemand hat gebuzzert.</p>' : `<p><b>${esc(name)}</b> sagt: ${l.text ? `„${esc(l.text)}“` : 'nichts'}</p>`}<strong>${esc(l.answer)}</strong><p>${l.point === null ? 'Geht an niemanden.' : `Geht an ${esc(s.players[l.point].name)}`}</p></div>`; }
  $('app').innerHTML = card('buzzer', `${duelHead(s, slots(d.wins[0], d.need, 0), slots(d.wins[1], d.need, 1))}<h1 class="buzz-q" id="buzzQ">${esc(d.prompt)}</h1>${low}`);
  if (d.stage === 'read') { const words = d.prompt.split(' '), q = $('buzzQ'); q.innerHTML = words.map(w => `<span>${esc(w)}</span>`).join(' '); const all = [...q.children], begin = d.since - s.offset; const tick = () => { if (!q.isConnected) return; const n = calm() ? 99 : (Date.now() - begin) / 190; all.forEach((x, i) => x.classList.toggle('in', i < n)); if (n < all.length) requestAnimationFrame(tick); }; tick(); $('buzz').onclick = () => act('play', { move: 'buzz', step: d.step, round: s.round }); }
  if (d.stage === 'answer' && mine) { $('field').focus(); $('reply').onsubmit = e => { e.preventDefault(); act('play', { move: 'answer', text: $('field').value, round: s.round }); }; }
}
/* Die Leinwand im Studio zeigt dasselbe Rätsel wie die Karte. */
export const puzzleCanvas = () => puzzle?.canvas || null;
function pictureView(s, act) {
  const d = s.desk, mine = d.by === s.me, other = s.players[1 - s.me].name, id = s.round + ':' + d.number + ':' + d.photoId, out = d.out[s.me];
  if (puzzle?.id !== id) { const p = puzzle = Object.assign(createPuzzle({ effect: d.effect, seed: d.seed, onStep: (effect, k) => { if (puzzle === p && p.running) audio.play(effect === 'tiles' ? 'flip' : effect === 'pixel' ? 'tock' : 'count', { gain: effect === 'tiles' ? .3 : .16, rate: .8 + k * .6 }); } }), { id }); }
  const ask = d.topic === 'person' ? 'Wer ist das?' : d.topic === 'own' ? 'Wer oder was ist das?' : 'Was ist das?'; let low = '';
  if (d.stage === 'load') low = '<p class="waiting">Das nächste Bild kommt gleich.</p>';
  else if (d.stage === 'read') low = out ? `<p class="other-turn side${1 - s.me}">Du bist bei diesem Bild raus. ${esc(other)} darf in Ruhe weiter schauen.</p>` : `<button class="buzzer side${s.me}" id="buzz"><b>Buzzern</b><small>oder Leertaste</small></button>`;
  else if (d.stage === 'answer') low = mine ? `<form id="reply" autocomplete="off" class="reply side${s.me}"><input id="field" maxlength="60" placeholder="Was siehst du?" aria-label="Deine Antwort"><button class="go">Antworten</button></form>` : `<p class="other-turn side${1 - s.me}">${esc(other)} hat gebuzzert. Das Bild steht still.</p>`;
  else { const l = d.last; low = `<div class="verdict ${l.right ? 'good' : l.text ? 'bad' : ''}"><p>${l.right ? `<b>${esc(s.players[l.by].name)}</b> hat es erkannt` : l.text ? 'Beide daneben' : 'Niemand hat es erkannt'}</p><strong>${esc(l.answer)}</strong><p>${l.point === null ? 'Geht an niemanden.' : `Geht an ${esc(s.players[l.point].name)}`}</p></div>`; }
  const wrong = d.wrong && d.stage !== 'show' ? `<p class="readback bad">${esc(s.players[d.wrong.by].name)} ${d.wrong.text ? `sagt „${esc(d.wrong.text)}“. Leider nein.` : 'hat nichts gesagt.'}</p>` : '';
  $('app').innerHTML = card('picture', `${duelHead(s, slots(d.wins[0], d.need, 0), slots(d.wins[1], d.need, 1))}<div class="puzzle"><figure><div class="puzzle-img" id="puzzle"></div><figcaption id="credit"></figcaption></figure><div class="puzzle-side"><p class="asked">${d.number > d.count ? 'Entscheidungsbild' : `Bild ${d.number} von höchstens ${d.count}`}</p><h1>${ask}</h1>${d.hint ? `<p class="hint">Gesucht: <b>${esc(d.hint)}</b></p>` : ''}${wrong}${low}</div></div>`);
  $('puzzle').append(puzzle.canvas); $('puzzle').setAttribute('role', 'img'); $('puzzle').setAttribute('aria-label', d.stage === 'show' ? d.last.answer : 'Das Bild ist noch nicht ganz zu erkennen');
  const p = puzzle; if (d.stage !== 'load' && !p.asked) { p.asked = true; photoData(d.photoId).then(photo => photo?.src ? p.load(photo.src) : Promise.reject()).catch(() => { if (puzzle === p) p.failed = true; }); }
  p.running = d.stage === 'read'; const began = d.since - s.offset, from = p.progress, shown = d.shown / d.reveal, start = performance.now();
  const goal = () => d.stage === 'load' ? 0 : d.stage === 'read' ? (d.shown + Math.max(0, Date.now() - began)) / d.reveal : d.stage === 'answer' ? shown : from + (1 - from) * Math.min(1, (performance.now() - start) / (calm() ? 1 : 650));
  const run = () => { if (puzzle !== p || !p.canvas.isConnected) return; const k = goal(); p.draw(k); if (p.failed) $('credit').textContent = 'Das Foto lädt bei dir gerade nicht.'; if (d.stage === 'read' || d.stage === 'load' || !p.ready || k < 1 && d.stage === 'show') puzzleLoop = requestAnimationFrame(run); }; run();
  if (d.stage === 'show') photoData(d.photoId, true).then(f => { const el = $('credit'); if (!el || puzzle !== p || !f) return; if (!f.fileUrl) { el.textContent = f.author; return; } const a = document.createElement('a'); a.href = f.fileUrl; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = `${f.author}, ${f.license}`; el.replaceChildren('Foto: ', a); });
  if ($('buzz')) $('buzz').onclick = () => act('play', { move: 'buzz', step: d.step, round: s.round });
  if (d.stage === 'answer' && mine) { $('field').focus(); $('reply').onsubmit = e => { e.preventDefault(); act('play', { move: 'answer', text: $('field').value, round: s.round }); }; }
}
const VOTES = [[true, 'Stimmt', 'S'], [false, 'Lügt', 'L']];
const trailRow = (trail, count, now) => `<ol class="trail" aria-label="Bisherige Namen">${Array.from({ length: count }, (_, i) => { const t = trail[i]; return `<li class="${t ? t.truth ? 'yes' : 'no' : i === now ? 'now' : ''}" ${t ? `title="${esc(t.name)}: ${t.truth ? 'stimmt' : 'gelogen'}"` : ''}>${t ? t.truth ? '✓' : '✗' : i + 1}</li>`; }).join('')}</ol>`;
let dealt = '';
function liarView(s, act) {
  const d = s.desk, show = d.stage === 'show', last = show ? d.trail.at(-1) : null, other = s.players[1 - s.me].name, id = [s.round, d.number, d.stage].join(':'), fresh = dealt !== id; dealt = id;
  const word = p => p === null ? 'nichts gedrückt' : p ? 'Stimmt' : 'Lügt', open = d.stage === 'vote' && d.pick === null; let low;
  if (d.stage === 'claim') low = '<p class="waiting">Gleich kommt der erste Name.</p>';
  else if (show) low = `<div class="votes">${last.picks.map((p, i) => `<p class="side${i} ${last.right[i] ? 'hit' : ''}"><span>${esc(s.players[i].name)}</span><b>${word(p)}</b><small>${last.right[i] ? 'richtig' : 'falsch'}</small></p>`).join('')}</div>`;
  else low = `<div class="lie-buttons">${VOTES.map(([v, label, key]) => `<button type="button" class="vote ${v ? 'yes' : 'no'} ${d.pick === v ? 'mine' : ''}" data-vote="${v}" ${open ? '' : 'disabled'}><b>${label}</b><small>Taste ${key}</small></button>`).join('')}</div>
    <p class="waiting">${d.pick === null ? d.answered[1 - s.me] ? `${esc(other)} hat sich schon entschieden.` : 'Entscheidet euch, bevor das Band abgelaufen ist.' : `Du sagst: ${word(d.pick)}. ${esc(other)} überlegt noch.`}</p>`;
  $('app').innerHTML = card('liar', `${trailRow(d.trail, d.count, d.stage === 'claim' ? -1 : d.number - 1)}<blockquote class="claim">${esc(d.claim)}</blockquote>
    <div class="suspect ${show ? last.truth ? 'yes' : 'no' : ''} ${fresh ? 'fresh' : ''}"><span>${d.name ? esc(d.name) : '?'}</span>${show ? `<em>${last.truth ? 'Stimmt!' : 'Gelogen!'}</em>` : ''}</div>${low}`);
  $('app').querySelectorAll('[data-vote]').forEach(b => b.onclick = () => { $('app').querySelectorAll('[data-vote]').forEach(x => { x.disabled = true; }); b.classList.add('mine'); act('play', { move: 'vote', truth: b.dataset.vote === 'true', number: d.number, round: s.round }); });
}
function nameView(s, act, fresh) {
  const d = s.desk, mine = d.turn === s.me;
  if (fresh) { $('app').innerHTML = card('name', `<div class="name-head"><h1>${esc(d.prompt)}</h1><p id="turn" class="turn"></p></div><ul class="said" id="said"></ul><form id="reply" autocomplete="off" class="reply side${s.me}"><input id="field" maxlength="60" placeholder="Nenn etwas" aria-label="Deine Antwort"><button class="go" id="send">Sagen</button></form><p id="read" class="readback" aria-live="polite"></p>`); $('reply').onsubmit = e => { e.preventDefault(); const f = $('field'); if (!f.value.trim()) return; act('play', { move: 'say', text: f.value, round: s.round }); f.select(); }; }
  const list = $('said'); while (list.children.length < d.said.length) { const x = d.said[list.children.length], li = document.createElement('li'); li.className = 'side' + x.by; li.textContent = x.text; list.append(li); list.scrollTop = list.scrollHeight; if (x.by === s.me && $('field')) $('field').value = ''; }
  $('turn').className = 'turn side' + d.turn; $('turn').textContent = mine ? 'Du bist dran' : s.players[d.turn].name + ' ist dran'; $('field').disabled = $('send').disabled = !mine; if (mine && document.activeElement !== $('field')) $('field').focus({ preventScroll: true });
  const j = d.reject; $('read').classList.toggle('bad', Boolean(j)); $('read').innerHTML = j ? `„${esc(j.text)}“ ${j.why === 'taken' ? 'wurde schon genannt.' : 'steht nicht auf der Liste.'} ${j.by === s.me ? 'Schnell was anderes!' : ''}` : `${d.said.length} von ${d.total} gefunden. Kleine Tippfehler sind egal.`;
}
export function renderDesk(s, act, fresh) { if (s.desk.kind === 'name') return nameView(s, act, fresh); clear(); return ({ picture: pictureView, liar: liarView }[s.desk.kind] || buzzerView)(s, act); }
function deskReveal(s, act, done) {
  const r = s.result, why = { timeout: r.winner === null ? '' : `${esc(s.players[1 - r.winner].name)} ist nichts mehr eingefallen.`, complete: 'Ihr habt alles gefunden.', score: '', missing: 'Die Bilder waren gerade nicht erreichbar.', none: 'Kein einziges Bild erkannt.', split: r.trail ? `Entscheidend war <b>${esc(r.trail.at(-1).name)}</b>: ${r.trail.at(-1).truth ? 'stimmt' : 'gelogen'}.` : '', even: 'Alle Namen durch, und ihr wart euch immer einig.' }[r.reason] || '', one = !r.set.single, win = r.reason === 'missing' ? 'Dieses Spiel fällt aus' : r.reason === 'none' ? 'Kein Bild für niemanden' : r.winner === null ? 'Das geht an beide' : esc(s.players[r.winner].name) + (one ? ' gewinnt die Runde' : ' gewinnt das Spiel');
  $('app').innerHTML = card(r.type, `<p class="asked">${esc(r.title)}${r.trail ? ` <span class="claim-note">${esc(r.question)}</span>` : ''}</p><h1 class="desk-win ${r.winner === null ? '' : 'side' + r.winner}">${win}</h1><p class="note">${why} ${esc(r.detail)}.</p>${tips(s, e => esc(e.tally), e => r.reason === 'missing' ? 'Nicht gewertet' : e.won ? one ? 'Runde gewonnen' : 'Spiel gewonnen' : one ? 'Runde verloren' : 'Spiel verloren')}${r.missing?.length ? `<p class="missing"><b>Gefehlt haben zum Beispiel:</b> ${r.missing.map(esc).join(', ')}${r.more ? ` und ${r.more} weitere` : ''}</p>` : ''}${r.trail ? `<ul class="trail-list">${r.trail.map(t => `<li class="${t.truth ? 'yes' : 'no'}">${t.truth ? '✓' : '✗'} ${esc(t.name)}</li>`).join('')}</ul>` : ''}${nextRow(s)}`); wireNext(s, act); later(done, 60);
}
export function renderGuess(s, act) { clear(); ({ estimate: numberGuess, price: numberGuess, time: timeGuess, map: mapGuess, sort: sortGuess })[s.question.type](s, act); }
export function renderReveal(s, act, done) { clear(); (({ estimate: numberReveal, price: numberReveal, time: timeReveal, map: mapReveal, sort: sortReveal })[s.result.type] || deskReveal)(s, act, done); }
// Eine Zeile je Runde für die Rückschau am Ende.
export function historyLine(r) {
  if (r.type === 'map') return { answer: r.place, tip: e => e.error === null ? 'kein Pin' : km(e.error) + ' km' };
  if (r.type === 'sort') return { answer: r.items.length + ' Karten', tip: e => e.error === null ? 'nichts' : `${r.pairs - e.error} von ${r.pairs} Paaren` };
  if (r.type === 'time') return { answer: String(r.answer), tip: e => e.guess ?? 'kein Tipp' };
  if (r.tallies) return { answer: r.detail, tip: e => e.tally };
  return { answer: fmt(r.answer) + ' ' + r.unit, tip: e => e.guess === null ? 'kein Tipp' : fmt(e.guess) };
}
