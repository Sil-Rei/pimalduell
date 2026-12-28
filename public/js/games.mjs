/* Alle Spielrunden: Eingabe, Auflösung und die Pult-Spiele. */
import { $, esc, COLORS, pips, tape, photoFrame, fillPhoto, photoData } from './ui.mjs';
import { fmt, km, parseGuess, unitInfo, alsoAs, rateOf, inEuro } from './units.mjs';
import { mountMap } from './map.mjs';
import { mountTimeline } from './timeline.mjs';
import { createPuzzle } from './picture.mjs';
import {mountMixer,comparison} from './color.mjs';
import {mountCheckout,mountProps,checkoutResult,propsResult,scanBaskets,euros} from './prop-games.mjs';
import {mountRun,mountDictation} from './studio-games.mjs';
export const syncStudio=s=>live?.syncStudio?.(s);
import { mountEye, solved } from './eye.mjs';
import * as audio from './audio.mjs';
import { splatter } from './splat.mjs';
import { allinView, lexikonView, earsView, curlingView, rhythmGuess, rhythmReveal, patchDesk as patchParty, complain, unveil, curveOf, drawResult } from './party.mjs';
export { complain, unveil };
export function patchDesk(s) { if (s.desk.kind === 'liar') { const el = $('liarWait'); if (el) el.textContent = liarWait(s); } else patchParty(s); }
let live = null, timers = [], puzzle = null, puzzleLoop = 0;
export const sounding = handle => { live = handle; };
export const later = (fn, ms) => timers.push(setTimeout(fn, ms));
export function clear() { cancelAnimationFrame(puzzleLoop); live?.destroy?.(); live = null; timers.forEach(clearTimeout); timers = []; }
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const listHeading = d => '<h1>' + esc(d.prompt) + '</h1>';
export const card = (type, body, extra = '') => `<section class="card game-${type} ${extra}">${tape()}${body}</section>`;
const waiting = s => `<p class="waiting">Eingeloggt. ${esc(s.players[1 - s.me]?.name)} ist noch dran.</p>`;
const mineColor = s => COLORS[s.me];

// ---------- Schätzen und Preise ----------
// Jahreszahlen bekommen weder Tausenderpunkt noch Einheit.
const num = (n, unit) => unit === 'Jahr' ? String(n) : fmt(n), unitOf = unit => unit === 'Jahr' ? '' : unit;
const unitBlock = unit => { const u = unitInfo(unit); return `<div class="unit" id="unit"><strong>${esc(unit)}</strong><small>${esc(u.hint)}</small></div>`; };
function readback(text, unit) {
  const p = parseGuess(text, unit);
  if (p.empty) return { ok: false, html: `Deine Antwort zählt in <b>${esc(unit)}</b>.` };
  if (p.wrongUnit) return { ok: false, bad: true, html: `${esc(p.wrongUnit)} passt hier nicht. Gefragt sind <b>${esc(unit)}</b>.` };
  if (!Number.isFinite(p.value)) return { ok: false, bad: true, html: 'Das ist keine Zahl. So klappt es: 1.250 oder 12,5 oder 3 Mio.' };
  const other = alsoAs(p.value, unit), same = p.converted && other.endsWith(' ' + p.converted), euro = p.converted === 'Euro' ? '' : inEuro(p.value, unit);
  return { ok: true, value: p.value, html: `${p.converted ? 'Umgerechnet' : 'Du sagst'}: <b>${num(p.value, unit)} ${esc(unitOf(unit))}</b>${other ? `<span>${same ? 'aus' : 'das sind'} ${esc(other)}</span>` : ''}${euro ? `<span>rund ${esc(euro)}</span>` : ''}` };
}
const rateTag = unit => { const r = rateOf(unit); return r ? `<p class="rate"><b>${esc(r.text)}</b> <span>${esc(r.when)}</span></p>` : ''; };
function numberGuess(s, act, draft) {
  const q = s.question, locked = s.myGuess !== null, price = q.type === 'price';
  $('app').innerHTML = card(q.type, `<div class="ask ${q.photoId ? '' : 'solo'}">${q.photoId ? photoFrame(q.photoId) : ''}<div class="ask-text"><h1>${esc(q.prompt)}</h1>${price ? `<p class="desc">${esc(q.desc)}</p>` : ''}${rateTag(q.unit)}
    ${locked ? `<div class="answer-field locked"><output>${num(s.myGuess, q.unit)}</output>${unitBlock(q.unit)}</div>${waiting(s)}` : `<form id="guess" autocomplete="off"><label class="answer-field"><span class="hidden">${price ? 'Dein Preis' : 'Deine Schätzung'} in ${esc(q.unit)}</span><input id="field" inputmode="decimal" maxlength="30" placeholder="${price ? 'Preis' : 'Zahl'}" aria-describedby="read">${unitBlock(q.unit)}</label><p id="read" class="readback" aria-live="polite">${readback('', q.unit).html}</p><button class="go" id="send" disabled>Einloggen</button></form>`}</div></div>`);
  fillPhoto($('app').querySelector('.photo'), { title: q.imageTitle, category: q.category, art: !price, alt: price ? q.prompt : 'Foto zur Frage' });
  if (locked) return; const field = $('field');
  function update(){
    const r=readback(field.value,q.unit);
    $('read').innerHTML=r.html;
    $('read').classList.toggle('bad',Boolean(r.bad));
    $('read').classList.toggle('ok',r.ok);
    $('send').disabled=!r.ok;
    return r;
  }
  if(s.myDraft?.guess!=null){
    field.value=s.myDraft.guess.toLocaleString('de-DE',{useGrouping:false,maximumSignificantDigits:21});
    update();
  }
  field.oninput=()=>{
    const r=update();
    draft(r.ok?r.value:null);
    audio.play('tock',{gain:.25,rate:1.4});
  };
  $('guess').onsubmit = e => { e.preventDefault(); const r = readback(field.value, q.unit); if (r.ok) act('guess', { guess: r.value, round: s.round }); else { $('read').classList.add('bad'); audio.play('wrong', { gain: .3 }); } };
  if (matchMedia('(pointer:fine)').matches) field.focus({ preventScroll: true });
}
/* Ein Stück Maßband mit beiden Tipps und dem richtigen Wert. */
function scaleTape(r, s) {
  const list = r.entries.map((e, i) => ({ v: e.guess, i })).filter(x => x.v !== null); if (!list.length) return ''; const all = [r.answer, ...list.map(x => x.v)], hi = Math.max(...all), lo = Math.min(...all), wide = lo > 0 && hi / lo > 25, f = wide ? Math.log10 : x => x, a = f(Math.max(lo, 1e-12)), b = f(hi), span = b - a || Math.abs(b) * .2 || 1, pos = v => 9 + (f(Math.max(v, 1e-12)) - a) / span * 82, single = b === a;
  const mark = (v, cls, label, color) => `<span class="mark ${cls}" style="left:${single ? 50 : pos(v)}%;--c:${color}"><b>${esc(label)}</b></span>`;
  return `<div class="scale" aria-hidden="true">${list.map(x => mark(x.v, 'tip t' + x.i, s.players[x.i].name, COLORS[x.i])).join('')}${mark(r.answer, 'true', num(r.answer, r.unit), '#33292b')}</div>${wide ? '<p class="scale-note">Die Skala ist gestaucht, sonst passt ein Tipp nicht aufs Band.</p>' : ''}`;
}
const outcome = (s, e, i, main, sub) => `<div class="tip-card side${i} ${e.won ? 'won' : ''} ${e.wild ? 'wild' : ''}"><span class="who">${esc(e.name)}${i === s.me ? ' (du)' : ''}</span><strong>${main}</strong><span class="off">${sub}</span>${e.won ? '<span class="plus" aria-label="Frage gewonnen">✓</span>' : e.tie ? '<span class="plus tie" aria-label="Gleichstand">=</span>' : ''}</div>`;
export const tips = (s, main, sub) => `<div class="tips">${s.result.entries.map((e, i) => outcome(s, e, i, main(e, i), sub(e, i))).join('')}</div>`;
/* Zwischenstand des Spiels, nach der letzten Frage der Spielgewinn. */
export function standing(s) {
  const r = s.result, t = r.set, [a, b] = t.wins, name = i => esc(s.players[i].name), hi = Math.max(a, b), lo = Math.min(a, b), score = `${hi} zu ${lo}`, p = t.points === 1 ? 'einen Punkt' : t.points + ' Punkte', even = r.entries.every(e => e.tie);
  if (t.over && t.winners.length) { const w = t.winners[0]; return { side: w, text: t.playoff ? `<b>${name(w)} gewinnt das Stechen</b> und damit das ganze Duell.` : `<b>${name(w)} gewinnt das Spiel ${score}</b> und bekommt ${p}.${t.doubled?.[1 - w] && !t.doubled[w] ? ` Den Extrapunkt hat ${name(1 - w)} spendiert.` : ''}${t.early ? ' Das ist nicht mehr einzuholen!' : t.next === 'playoff' ? ' Damit steht es insgesamt gleich, also gibt es ein Stechen.' : ''}` }; }
  if (t.over) return { text: a ? `<b>Auch nach dem Stechen ${a} zu ${b}.</b> Keiner bekommt den Punkt.` : 'Dieses Spiel bringt niemandem einen Punkt.' };
  if (t.playoff) return { text: '<b>Wieder gleich.</b> Das Stechen geht weiter.' };
  const no = even ? '<b>Gleichstand, das zählt für niemanden.</b> ' : '', last = t.part >= t.max;
  if (a === b) return { text: no + (last ? `Es steht ${a} zu ${b}. Jetzt kommt das Stechen.` : a ? `Es steht ${a} zu ${b}.${t.part + 1 === t.max ? ' Alles hängt an der nächsten Frage.' : ''}` : even ? '' : 'Noch steht es null zu null.') };
  const w = a > b ? 0 : 1, left = t.max - t.part, close = t.need - hi === 1 || hi - lo + 1 > left - 1; return { side: w, text: no + `<b>${name(w)} führt ${score}.</b>${close ? ' Noch eine gewonnene Frage bis zum Punkt.' : ''}` };
}
export const nextRow = s => { const t = s.result.set, st = standing(s); return `<div class="set-line late ${t.over ? 'over' : ''} ${st.side === undefined ? '' : 'side' + st.side}"><div class="side0">${pips(t.wins[0], t.need)}</div><p>${st.text}</p><div class="side1">${pips(t.wins[1], t.need)}</div></div><div class="next-row"><button type="button" class="object" data-veto="ask">Stimmt was nicht? Einspruch</button><span id="auto"></span><button class="go" id="next">${{ question: 'Nächste Frage', game: 'Nächstes Spiel', playoff: 'Zum Stechen', end: 'Zum Ergebnis' }[t.next]}</button></div>`; };
export function wireNext(s, act) { $('next').onclick = () => act('next', { round: s.round, phase: 'reveal' }); }
function numberReveal(s, act, done) {
  const r = s.result, sub = e => e.error === null ? 'Kein Tipp' : e.error === 0 ? 'Exakt getroffen!' : `${fmt(Number(e.error.toPrecision(6)))} ${r.unit === 'Jahr' ? e.error === 1 ? 'Jahr' : 'Jahre' : esc(r.unit)} daneben`;
  $('app').innerHTML = card(r.type, `<div class="ask ${r.photoId ? '' : 'solo'}">${r.photoId ? photoFrame(r.photoId, 'small') : ''}<div class="ask-text"><p class="asked">${esc(r.question)}</p><p class="big-answer"><output id="roll">0</output> <span>${esc(unitOf(r.unit))}</span></p>${inEuro(r.answer, r.unit) ? `<p class="in-euro late">Nach heutigem Kurs rund <b>${esc(inEuro(r.answer, r.unit))}</b></p>` : ''}<p class="note late">${esc(r.note)}</p></div></div><div class="late">${tips(s, e => e.guess === null ? '–' : num(e.guess, r.unit) + (unitOf(r.unit) ? ` <small>${esc(unitInfo(r.unit).short)}</small>` : ''), sub)}${scaleTape(r, s)}</div>${nextRow(s)}`, 'rolling');
  fillPhoto($('app').querySelector('.photo'), { title: r.imageTitle, category: r.category, art: r.type !== 'price' }); wireNext(s, act);
  const out = $('roll'), digits = Math.min(5, (String(r.answer).split('.')[1] || '').length), f = 10 ** digits, start = performance.now(), ms = calm() ? 1 : 2700; let step = -1;
  const run = now => { if (!out.isConnected) return; const k = Math.min(1, (now - start) / ms), e = k < .15 ? k / .15 * .03 : 1 - .97 * (1 - (k - .15) / .85) ** 2.2; out.textContent = num(Math.round(r.answer * e * f) / f, r.unit); const tick = Math.floor(Math.sqrt(k) * 26); if (tick !== step && k < 1) { step = tick; audio.play('count', { gain: .35, rate: .8 + k * .7 }); } if (k < 1) requestAnimationFrame(run); else { out.textContent = num(r.answer, r.unit); if (r.type === 'price') audio.play('register', { gain: .7 }); out.closest('.card').classList.remove('rolling'); done(); } }; requestAnimationFrame(run);
}

// ---------- Zeitstrahl ----------
function timeGuess(s, act, draft) {
  const q = s.question, locked = s.myGuess !== null, year=s.myGuess??s.myDraft?.guess??null;
  $('app').innerHTML = card('time', `<div class="ask">${photoFrame(q.photoId, 'wide')}<div class="ask-text"><h1>${esc(q.prompt)}</h1><p class="year-read" id="year">${year??'Zieh den Zeiger auf das Maßband'}</p>${locked ? waiting(s) : `<div class="year-buttons"><button type="button" data-nudge="-10">10 zurück</button><button type="button" data-nudge="-1">1 zurück</button><button type="button" data-nudge="1">1 vor</button><button type="button" data-nudge="10">10 vor</button></div><button class="go" id="send" ${year===null?'disabled':''}>Jahr einloggen</button>`}</div></div>
    <canvas id="line" class="timeline" tabindex="${locked ? -1 : 0}" role="slider" aria-label="Zeitstrahl" aria-valuemin="${q.range[0]}" aria-valuemax="${q.range[1]}" aria-valuenow="${year??1920}"></canvas>`);
  fillPhoto($('app').querySelector('.photo'), { art: false, alt: 'Historisches Bild' });
  live = mountTimeline($('line'), { range: q.range, value: year, locked, color: mineColor(s), onChange: y => { const el = $('year'); el.textContent = y; el.classList.add('set'); if ($('send')) $('send').disabled = false; draft(y); }, onTick: (y, hover) => audio.detent(y % 10 === 0 ? 1.7 : y % 5 === 0 ? 1.35 : 1 + (y % 5) * .02, 'detent', hover ? .28 : .6) });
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
/* Links die Legende mit Frage und Bild, rechts die Karte bis an den Rand. */
const atlas = (type, ask, foot, extra = '') => card(type, `<div class="atlas on-${type}"><div class="legend">${ask}</div>${mapBox()}<div class="atlas-foot">${foot}</div></div>`, 'has-map ' + extra);
const sign = (x, name = '') => x.photoId ? `<figure class="sign ${x.type}"><img alt="${name || (x.type === 'flag' ? 'Gesuchte Flagge' : 'Gesuchtes Kennzeichen')}" data-sign="${esc(x.photoId)}"></figure>` : '';
const fillSign = () => $('app').querySelectorAll('[data-sign]').forEach(img => photoData(img.dataset.sign).then(p => { if (p && /^data:image\/svg\+xml;base64,/.test(p.src)) img.src = p.src; }));
function mapGuess(s, act, draft) {
  const q = s.question, locked = s.myGuess !== null; let pin = s.myGuess??s.myDraft?.guess??null;
  $('app').innerHTML = atlas(q.type, `<p class="topic">${esc(q.topic)}</p><h1>${esc(q.prompt)}</h1>${sign(q)}`, locked ? waiting(s) : `<p id="read" class="readback">Klick auf die Karte, um deinen Pin zu setzen.</p><button class="go" id="send" disabled>Pin einloggen</button>`); fillSign();
  if(pin&&!locked){$('send').disabled=false;$('read').textContent='Pin sitzt. Ein weiterer Klick versetzt ihn.';}
  live = mountMap($('map'), { region: q.region, marker: pin, locked, color: mineColor(s), onSound: n => audio.play(n), onPick: p => { pin = p; draft(p); $('send').disabled = false; $('read').textContent = 'Pin sitzt. Ein weiterer Klick versetzt ihn.'; } }); wireMap(); if (!locked) $('send').onclick = () => pin && act('guess', { guess: pin, round: s.round });
}
function mapReveal(s, act, done) {
  const r = s.result, hit = e => e.error === 0 && r.shape;
  $('app').innerHTML = atlas(r.type, `<p class="topic">${esc(r.topic)}</p><p class="asked">${esc(r.question)}</p>${sign(r)}<h1 class="late">${esc(r.place)}</h1>${r.note ? `<p class="note late">${esc(r.note)}</p>` : ''}<div class="late">${tips(s, e => e.error === null ? '–' : hit(e) ? 'Treffer' : km(e.error) + ' <small>km</small>', e => e.error === null ? 'Kein Pin' : hit(e) ? 'genau drauf' : e.error < 1 ? 'Praktisch draufgesetzt!' : 'vom Ziel entfernt')}</div>`, nextRow(s), 'rolling revealed'); fillSign(); wireNext(s, act);
  live = mountMap($('map'), { region: r.region, locked: true }); wireMap(); const pins = r.entries.map((e, i) => ({ point: e.guess, goal: e.at, error: e.error, color: COLORS[i], label: e.name })), k = calm() ? 0 : 1;
  later(() => { live.setEntries(pins.slice(0, 1)); audio.play('pin'); }, 500 * k); later(() => { live.setEntries(pins); audio.play('pin', { rate: 1.12 }); }, 1200 * k); later(() => { live.reveal(r.answer, r.place, r.shape); audio.play('zoom'); }, 2100 * k); later(() => { $('app').querySelector('.card').classList.remove('rolling'); done(); }, 3500 * k);
}

// ---------- Augenmaß ----------
const EYE = { clock: 'Zeitgefühl', tape: 'Maßband', angle: 'Winkel', pour: 'Zapfen', circle: 'Zwei Kreise', share: 'Kuchenstück', count: 'Schnell zählen' };
function eyeGuess(s, act, draft) {
  const q = s.question, locked = s.myGuess !== null;
  $('app').innerHTML = card('eye', `<p class="topic">${EYE[q.kind]}</p><h1>${esc(q.prompt)}</h1><div class="eye-box" id="eye">${locked ? `<p class="eye-locked"><b>${fmt(s.myGuess)}</b> ${esc(q.unit)}</p>${waiting(s)}` : ''}</div>`);
  if (!locked) live = mountEye($('eye'), q, { color: mineColor(s), initial:s.myDraft?.guess??null, onDraft:draft, onCommit: v => act('guess', { guess: v, round: s.round }) });
}
function eyeReveal(s, act, done) {
  const r = s.result, kind = r.setup.kind, free = ['share', 'count'].includes(kind), off = e => e.error === null ? 'Kein Versuch' : e.error < 1e-9 ? 'Auf den Punkt!' : `${fmt(Number(e.error.toPrecision(3)))} ${kind === 'count' ? e.error === 1 ? 'Tomate' : 'Tomaten' : kind === 'share' || kind === 'circle' ? 'Prozentpunkte' : r.unit} ${kind === 'circle' ? e.guess > 100 ? 'zu groß' : 'zu klein' : 'daneben'}`;
  $('app').innerHTML = card('eye', `<div class="eye-solved"><div class="late">${solved(r, COLORS, r.entries.map(e => esc(e.name)))}</div><div><p class="topic">${EYE[kind]}</p><p class="asked">${esc(r.question)}</p><p class="big-answer late">${free ? '' : '<span>Gesucht: </span>'}<output>${fmt(r.answer)}</output> <span>${esc(r.unit)}</span></p><p class="note late">${esc(r.note)}</p><div class="late">${tips(s, e => e.guess === null ? '–' : fmt(e.guess) + ` <small>${esc(r.unit)}</small>`, off)}</div></div></div>${nextRow(s)}`, 'rolling'); wireNext(s, act);
  later(() => { audio.play('zoom'); $('app').querySelector('.card').classList.remove('rolling'); done(); }, calm() ? 0 : 1600);
}

// ---------- Sortieren ----------
const sortCard = (item, i, opts = {}) => `<li class="sort-card ${item.photoId ? '' : 'plain'} ${opts.cls || ''}" data-id="${esc(item.id)}" ${opts.drag ? 'tabindex="0" role="listitem" aria-roledescription="Sortierkarte"' : ''}><span class="rank">${i + 1}</span>${item.photoId ? photoFrame(item.photoId, 'mini') : ''}<span class="sort-label" ${Math.max(...item.label.split(/[\s-]+/).map(w => w.length)) > 10 ? 'data-long' : ''}>${esc(item.label)}</span>${opts.value ? `<b class="sort-value">${opts.value}</b>` : ''}</li>`;
function sortGuess(s, act, draft) {
  const q = s.question, locked = s.myGuess !== null, ids=s.myGuess??s.myDraft?.guess, order=ids?ids.map(id=>q.items.find(x=>x.id===id)):[...q.items];
  $('app').innerHTML = card('sort', `<div class="sort-head"><h1>${esc(q.prompt)}</h1>${locked ? waiting(s) : '<button class="go" id="send">Reihenfolge einloggen</button>'}</div><div class="sort-wrap"><span class="pole">${esc(q.low)}</span><ol class="sort-list ${locked ? 'locked' : ''}" id="sort">${order.map((x, i) => sortCard(x, i, { drag: !locked })).join('')}</ol><span class="pole end">${esc(q.high)}</span></div>${locked ? '' : '<p class="readback">Karten an die richtige Stelle ziehen. Mit der Tastatur: Karte wählen, dann Pfeiltasten.</p>'}`);
  $('app').querySelectorAll('.photo').forEach((f, i) => fillPhoto(f, { title: order[i].imageTitle, category: order[i].category, art: true, alt: order[i].label })); if (locked) return;
  live = sortable($('sort'),draft); $('send').onclick = () => act('guess', { guess: live.order(), round: s.round });
}
export function sortable(list, onChange=()=>{}) {
  const cards = () => [...list.children], renumber = () => cards().forEach((c, i) => { c.querySelector('.rank').textContent = i + 1; }); let drag = null;
  // Karten gleiten an ihren neuen Platz, statt zu springen.
  function shift(change) { const before = new Map(cards().map(c => [c, c.getBoundingClientRect()])); change(); renumber(); if (calm()) return; for (const c of cards()) { if (c === drag?.el) continue; const a = before.get(c), b = c.getBoundingClientRect(), dx = a.left - b.left, dy = a.top - b.top; if (dx || dy) c.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: 170, easing: 'cubic-bezier(.2,.8,.3,1)' }); } }
  const move = (el, to) => { const all = cards(), from = all.indexOf(el); to = Math.max(0, Math.min(all.length - 1, to)); if (to === from) return false; shift(() => list.insertBefore(el, to > from ? all[to].nextSibling : all[to])); onChange(cards().map(c=>c.dataset.id)); audio.play('flip', { gain: .6, rate: .9 + to * .06 }); return true; };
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
export const slots = (n, need, side) => `<span class="slots side${side}" aria-label="${n} von ${need}">${Array.from({ length: need }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
export const duelHead = (s, a, b) => `<div class="duel-head"><div class="side0"><i class="face"></i><span>${esc(s.players[0].name)}</span>${a}</div><div class="side1">${b}<span>${esc(s.players[1].name)}</span><i class="face"></i></div></div>`;
function buzzerView(s, act) {
  const d = s.desk, mine = d.by === s.me, other = s.players[1 - s.me].name;
  let low = ''; if (d.stage === 'read') low = `<button class="buzzer side${s.me}" id="buzz"><b>Buzzern</b><small>oder Leertaste</small></button>`;
  else if (d.stage === 'answer') low = mine ? `<form id="reply" autocomplete="off" class="reply side${s.me}"><input id="field" maxlength="60" placeholder="Deine Antwort" aria-label="Deine Antwort"><button class="go">Antworten</button></form>` : `<p class="other-turn side${1 - s.me}">${esc(other)} hat gebuzzert und muss jetzt liefern.</p>`;
  else { const l = d.last, name = l.by === null ? '' : s.players[l.by].name; low = `<div class="verdict ${l.by === null ? '' : l.right ? 'good' : 'bad'}">${l.by === null ? '<p>Niemand hat gebuzzert.</p>' : `<p><b>${esc(name)}</b> sagt: ${l.text ? `„${esc(l.text)}“` : 'nichts'}</p>`}<strong>${esc(l.answer)}</strong><p>${l.point === null ? 'Geht an niemanden.' : `Geht an ${esc(s.players[l.point].name)}`}</p></div>`; }
  $('app').innerHTML = card('buzzer', `${duelHead(s, slots(d.wins[0], d.need, 0), slots(d.wins[1], d.need, 1))}<h1 class="buzz-q" id="buzzQ">${esc(d.prompt)}</h1>${low}`);
  if (d.stage === 'read') { const words = d.prompt.split(' '), q = $('buzzQ'); q.innerHTML = words.map(w => `<span>${esc(w)}</span>`).join(' '); const all = [...q.children], begin = d.since - s.offset; const tick = () => { if (!q.isConnected) return; const n = calm() ? 99 : ((s.veto ? s.veto.since - s.offset : Date.now()) - begin) / 190; all.forEach((x, i) => x.classList.toggle('in', i < n)); if (n < all.length) requestAnimationFrame(tick); }; tick(); $('buzz').onclick = () => act('play', { move: 'buzz', step: d.step, round: s.round }); }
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
  $('app').innerHTML = card('picture', `${duelHead(s, slots(d.wins[0], d.need, 0), slots(d.wins[1], d.need, 1))}<div class="puzzle"><figure><div class="puzzle-img" id="puzzle"></div><figcaption id="credit"></figcaption></figure><div class="puzzle-side"><p class="asked">${d.number > d.count ? 'Stechen' : `Bild ${d.number} von höchstens ${d.count}`}</p><h1>${ask}</h1>${d.hint ? `<p class="hint">Gesucht: <b>${esc(d.hint)}</b></p>` : ''}${wrong}${low}</div></div>`);
  $('puzzle').append(puzzle.canvas); $('puzzle').setAttribute('role', 'img'); $('puzzle').setAttribute('aria-label', d.stage === 'show' ? d.last.answer : 'Das Bild ist noch nicht ganz zu erkennen');
  const p = puzzle; if (d.stage !== 'load' && !p.asked) { p.asked = true; photoData(d.photoId).then(photo => photo?.src ? p.load(photo.src) : Promise.reject()).catch(() => { if (puzzle === p) p.failed = true; }); }
  p.running = d.stage === 'read' && !s.veto; const began = d.since - s.offset, from = p.progress, shown = d.shown / d.reveal, start = performance.now();
  const goal = () => d.stage === 'load' ? 0 : d.stage === 'read' ? (d.shown + Math.max(0, (s.veto ? s.veto.since - s.offset : Date.now()) - began)) / d.reveal : d.stage === 'answer' ? shown : from + (1 - from) * Math.min(1, (performance.now() - start) / (calm() ? 1 : 650));
  const run = () => { if (puzzle !== p || !p.canvas.isConnected) return; const k = goal(); p.draw(k); if (p.failed) $('credit').textContent = 'Das Foto lädt bei dir gerade nicht.'; if (d.stage === 'read' || d.stage === 'load' || !p.ready || k < 1 && d.stage === 'show') puzzleLoop = requestAnimationFrame(run); }; run();
  if (d.stage === 'show') photoData(d.photoId, true).then(f => { const el = $('credit'); if (!el || puzzle !== p || !f) return; if (!f.fileUrl) { el.textContent = f.author; return; } const a = document.createElement('a'); a.href = f.fileUrl; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = `${f.author}, ${f.license}`; el.replaceChildren('Foto: ', a); });
  if ($('buzz')) $('buzz').onclick = () => act('play', { move: 'buzz', step: d.step, round: s.round });
  if (d.stage === 'answer' && mine) { $('field').focus(); $('reply').onsubmit = e => { e.preventDefault(); act('play', { move: 'answer', text: $('field').value, round: s.round }); }; }
}
const VOTES = [[true, 'Stimmt', 'S'], [false, 'Lügt', 'L']];
const trailRow = (trail, count, now) => `<ol class="trail" aria-label="Bisherige Namen">${Array.from({ length: count }, (_, i) => { const t = trail[i]; return `<li class="${t ? t.truth ? 'yes' : 'no' : i === now ? 'now' : ''}" ${t ? `title="${esc(t.name)}: ${t.truth ? 'stimmt' : 'gelogen'}"` : ''}>${t ? t.truth ? '✓' : '✗' : i + 1}</li>`; }).join('')}</ol>`;
let dealt = '';
const sayVote = p => p === null ? 'nichts gedrückt' : p ? 'Stimmt' : 'Lügt';
const liarWait = ({ desk: d, me, players }) => { const other = players[1 - me].name; return d.pick === null ? d.answered[1 - me] ? `${other} hat sich schon entschieden.` : 'Entscheidet euch, bevor das Band abgelaufen ist.' : `Du sagst: ${sayVote(d.pick)}. ${other} überlegt noch.`; };
function liarView(s, act) {
  const d = s.desk, show = d.stage === 'show', last = show ? d.trail.at(-1) : null, id = [s.round, d.number, d.stage].join(':'), fresh = dealt !== id; dealt = id;
  const word = sayVote, open = d.stage === 'vote' && d.pick === null; let low;
  if (d.stage === 'claim') low = '<p class="waiting">Gleich kommt der erste Name.</p>';
  else if (show) low = `<div class="votes">${last.picks.map((p, i) => `<p class="side${i} ${last.right[i] ? 'hit' : ''}"><span>${esc(s.players[i].name)}</span><b>${word(p)}</b><small>${last.right[i] ? 'richtig' : 'falsch'}</small></p>`).join('')}</div>`;
  else low = `<div class="lie-buttons">${VOTES.map(([v, label, key]) => `<button type="button" class="vote ${v ? 'yes' : 'no'} ${d.pick === v ? 'mine' : ''}" data-vote="${v}" ${open ? '' : 'disabled'}><b>${label}</b><small>Taste ${key}</small></button>`).join('')}</div>
    <p class="waiting" id="liarWait">${esc(liarWait(s))}</p>`;
  $('app').innerHTML = card('liar', `${duelHead(s, `<b class="tally">${d.hits[0]}</b>`, `<b class="tally">${d.hits[1]}</b>`)}${trailRow(d.trail, d.count, d.stage === 'claim' ? -1 : d.number - 1)}<blockquote class="claim">${esc(d.claim)}</blockquote>
    <div class="suspect ${show ? last.truth ? 'yes' : 'no' : ''} ${fresh ? 'fresh' : ''}"><span>${d.name ? esc(d.name) : '?'}</span>${show ? `<em>${last.truth ? 'Stimmt!' : 'Gelogen!'}</em>` : ''}</div>${low}`);
  $('app').querySelectorAll('[data-vote]').forEach(b => b.onclick = () => { $('app').querySelectorAll('[data-vote]').forEach(x => { x.disabled = true; }); b.classList.add('mine'); act('play', { move: 'vote', truth: b.dataset.vote === 'true', number: d.number, round: s.round }); });
}
/* Notizzettel: Nur für dich, jede Runde ein frisches Blatt. Schreiben geht auch, während der andere dran ist. */
let notes = { round: 0, list: [] };
const plainText = x => x.toLowerCase().replace(/[^a-z0-9äöüß]/g, '');
function drawNotes(s, act) {
  const box = $('notes'), d = s.desk, mine = d.turn === s.me, said = new Set(d.said.map(x => plainText(x.text))); if (!box) return;
  if (d.reject?.by === s.me) notes.list.forEach(n => { if (plainText(n.text) === plainText(d.reject.text)) n.state = 'bad'; });
  // Abgehakt wird, was schon gefallen ist, auch wenn es auf dem Zettel etwas anders heißt.
  if (notes.sent && d.said.at(-1)?.by === s.me && d.said.length > notes.sent.at) { const x = plainText(notes.sent.text); notes.list.forEach(n => { if (plainText(n.text) === x) n.state = 'done'; }); notes.sent = null; }
  notes.list.forEach(n => { if (!n.state && said.has(plainText(n.text))) n.state = 'done'; });
  box.innerHTML = notes.list.map((n, i) => `<li class="${n.state || ''}"><button type="button" data-say="${i}" ${mine && !n.state ? '' : 'disabled'} title="${mine ? 'Sagen' : 'Geht, sobald du dran bist'}">${esc(n.text)}</button><button type="button" class="drop" data-drop="${i}" aria-label="${esc(n.text)} streichen">×</button></li>`).join('');
  $('noteHint').textContent = !notes.list.length ? 'Enter schreibt es auf. Den Zettel siehst nur du.' : mine ? 'Antippen, um es zu sagen.' : '';
  box.onclick = e => { const say = e.target.closest('[data-say]'), drop = e.target.closest('[data-drop]'); if (drop) { notes.list.splice(Number(drop.dataset.drop), 1); drawNotes(s, act); } else if (say) sayIt(s, act, notes.list[Number(say.dataset.say)].text); };
}
function sayIt(s, act, text) { notes.sent = { text, at: s.desk.said.length }; act('play', { move: 'say', text, round: s.round }); }
function topicChoiceView(s, act) {
  clear();
  const d = s.desk, mine = d.turn === s.me, canChoose = mine && !s.veto;
  const chooser = esc(s.players[d.turn].name);
  $('app').innerHTML = card(d.kind, `<div class="name-head"><h1>Themenwahl</h1><p class="turn side${d.turn}">${mine ? 'Du wählst' : chooser + ' wählt'}</p></div>
    <ul class="name-topics" aria-label="Themen für diese Runde">${d.choices.map((topic, choice) => `<li><button type="button" class="topic-choice" data-topic="${choice}" ${canChoose ? '' : 'disabled'}><strong>${esc(topic.title)}</strong><span>${esc(topic.prompt)}</span></button></li>`).join('')}</ul>
    <p class="topic-note">${mine ? 'Deine Wahl gilt für beide.' : 'Das gewählte Thema gilt für beide.'} Bei Zeitablauf entscheidet das Los.</p>`);
  if (!canChoose) return;
  const buttons = $('app').querySelectorAll('[data-topic]');
  buttons.forEach(button => button.onclick = () => act('play', { move: 'choose', choice: Number(button.dataset.topic), step: d.step, round: s.round }));
  if (matchMedia('(pointer:fine)').matches) buttons[0].focus({ preventScroll: true });
}
function nameView(s, act, fresh) {
  const d = s.desk, mine = d.turn === s.me;
  if (fresh) {
    if (notes.round !== s.round) notes = { round: s.round, list: [] };
    $('app').innerHTML = card('name', `<div class="name-head">${listHeading(d)}<p id="turn" class="turn"></p></div><div class="name-grid"><div><ul class="said" id="said"></ul><form id="reply" autocomplete="off" class="reply side${s.me}"><input id="field" maxlength="60" placeholder="Nenn etwas" aria-label="Deine Antwort"><button class="go" id="send">Sagen</button></form><p id="read" class="readback" aria-live="polite"></p></div>
      <aside class="slip" aria-label="Dein Notizzettel"><form id="noteForm" autocomplete="off"><input id="note" maxlength="60" placeholder="Für später notieren" aria-label="Notiz hinzufügen"></form><ul id="notes"></ul><p id="noteHint"></p></aside></div>`);
    $('reply').onsubmit = e => { e.preventDefault(); const f = $('field'); if (!f.value.trim()) return; sayIt(games.state, act, f.value); f.select(); };
    $('noteForm').onsubmit = e => { e.preventDefault(); const f = $('note'); for (const text of f.value.split(/[,;]/).map(x => x.trim()).filter(Boolean)) if (notes.list.length < 30 && !notes.list.some(n => plainText(n.text) === plainText(text))) notes.list.unshift({ text }); f.value = ''; audio.play('tock', { gain: .3, rate: 1.3 }); drawNotes(games.state, act); };
  }
  games.state = s;
  const list = $('said'); while (list.children.length < d.said.length) { const x = d.said[list.children.length], li = document.createElement('li'); li.className = 'side' + x.by; li.textContent = x.text; list.append(li); list.scrollTop = list.scrollHeight; if (x.by === s.me && $('field')) $('field').value = ''; }
  const field = $('field'), note = $('note'), had = document.activeElement;
  $('turn').className = 'turn side' + d.turn; $('turn').textContent = mine ? 'Du bist dran' : s.players[d.turn].name + ' ist dran'; field.disabled = $('send').disabled = !mine;
  // Wer beim Wechsel gerade notiert, nimmt den angefangenen Text mit ins Antwortfeld. Danach springt der Cursor zurück auf den Zettel.
  if (mine && had !== field && (fresh || games.turn !== d.turn)) { if (had === note && note.value.trim()) { field.value = note.value; note.value = ''; } field.focus({ preventScroll: true }); field.setSelectionRange(field.value.length, field.value.length); }
  else if (!mine && (had === field || fresh && matchMedia('(pointer:fine)').matches)) note.focus({ preventScroll: true });
  games.turn = d.turn; drawNotes(s, act);
  const j = d.reject; $('read').classList.toggle('bad', Boolean(j)); $('read').innerHTML = j ? `„${esc(j.text)}“ ${j.why === 'taken' ? 'wurde schon genannt.' : 'steht nicht auf der Liste.'} ${j.by === s.me ? 'Schnell was anderes!' : ''}` : `${d.said.length} von ${d.total} gefunden. Kleine Tippfehler sind egal.`;
}
const games = { state: null, turn: null };
/* Große Klappe: erst bieten, dann beweisen. */
function bidView(s, act) {
  const d = s.desk, mine = d.turn === s.me, other = s.players[1 - s.me].name, id = s.round + d.stage + d.turn, same = bidSeen === id && $('bidLive'), step = d.high ? [1, 2, 5] : [3, 5, 8]; bidSeen = id;
  const j = d.reject, list = d.said.map(x => `<li class="side${x.by}">${esc(x.text)}</li>`).join(''), why = j ? `„${esc(j.text)}“ ${j.why === 'taken' ? 'hattest du schon.' : 'steht nicht auf der Liste.'}` : `Noch ${d.high - d.said.length}. Kleine Tippfehler sind egal.`;
  // Während jemand liefert, bleibt das Eingabefeld stehen und nur die Liste wächst.
  if (same && d.stage === 'proof') { const n = d.said.length > games.count; games.count = d.said.length; $('said').innerHTML = list; $('said').scrollTop = 1e5; $('proof').textContent = d.said.length; $('read').innerHTML = why; $('read').classList.toggle('bad', Boolean(j)); if (mine && $('field')) { if (n) $('field').value = ''; else $('field').select(); $('field').focus({ preventScroll: true }); } return; }
  clear(); games.count = d.said.length; let low;
  if (d.stage === 'proof') low = `<div class="proof side${d.holder}"><p><b id="proof">${d.said.length}</b> von ${d.high}</p><span>${mine ? 'Jetzt musst du liefern!' : esc(other) + ' muss liefern.'}</span></div><ul class="said" id="said">${list}</ul>${mine ? `<form id="reply" autocomplete="off" class="reply side${s.me}"><input id="field" maxlength="60" placeholder="Nenn etwas" aria-label="Deine Antwort"><button class="go">Sagen</button></form>` : ''}<p id="read" class="readback ${j ? 'bad' : ''}" aria-live="polite">${why}</p>`;
  else {
    const top = d.holder === null ? '<p class="bid-none">Noch kein Gebot</p>' : `<p class="bid-high side${d.holder}"><span>${esc(s.players[d.holder].name)} schafft</span><b>${d.high}</b></p>`;
    low = `${top}${mine ? `<div class="bid-buttons">${step.map(n => d.high + n <= d.total ? `<button type="button" class="go plain" data-bid="${d.high + n}">${d.high + n}</button>` : '').join('')}<form id="bidForm" autocomplete="off"><input id="field" inputmode="numeric" maxlength="3" placeholder="mehr" aria-label="Eigenes Gebot"><button class="go">Bieten</button></form></div>${d.holder === null ? '<p class="waiting">Wie viele schaffst du? Du eröffnest.</p>' : `<button type="button" class="call-bluff" id="callBluff">Zeig’s mir!</button>`}` : `<p class="other-turn side${1 - s.me}">${esc(other)} ${d.holder === null ? 'eröffnet das Bieten.' : 'überlegt: überbieten oder „Zeig’s mir!“?'}</p>`}`;
  }
  $('app').innerHTML = card('bid', `<div class="name-head" id="bidLive">${listHeading(d)}<p class="turn side${d.turn}">${mine ? 'Du bist dran' : esc(other) + ' ist dran'}</p></div>${d.bids.length ? `<ol class="bids">${d.bids.map(b => `<li class="side${b.by}">${b.number}</li>`).join('')}</ol>` : ''}${low}`);
  const bid = n => act('play', { move: 'raise', number: n, round: s.round }); $('app').querySelectorAll('[data-bid]').forEach(b => b.onclick = () => bid(Number(b.dataset.bid)));
  if ($('bidForm')) $('bidForm').onsubmit = e => { e.preventDefault(); const n = Number($('field').value.replace(/\D/g, '')); if (n) bid(n); };
  if ($('callBluff')) $('callBluff').onclick = () => act('play', { move: 'call', round: s.round });
  if ($('reply')) { $('field').focus({ preventScroll: true }); $('reply').onsubmit = e => { e.preventDefault(); if ($('field').value.trim()) act('play', { move: 'say', text: $('field').value, round: s.round }); }; }
}
let bidSeen = '';
export function renderDesk(s, act, fresh, draft) { if (s.desk.stage === 'choose') return topicChoiceView(s, act); if (s.desk.kind === 'name') return nameView(s, act, fresh); if (s.desk.kind === 'bid') return bidView(s, act); clear(); return ({ picture: pictureView, liar: liarView, allin: allinView, lexikon: lexikonView, ears: earsView, curling: curlingView }[s.desk.kind] || buzzerView)(s, act, draft); }
function deskReveal(s, act, done) {
  const r = s.result, why = { timeout: r.winner === null ? '' : `${esc(s.players[1 - r.winner].name)} ist nichts mehr eingefallen.`, complete: 'Ihr habt alles gefunden.', score: '', missing: 'Die Bilder waren gerade nicht erreichbar.', none: 'Kein einziges Bild erkannt.', count: '', even: 'Alle zehn Namen durch, und ihr habt gleich oft recht gehabt.', proved: r.bidder == null ? '' : `${esc(s.players[r.bidder].name)} hat wirklich geliefert.`, bluff: r.bidder == null ? '' : `${esc(s.players[r.bidder].name)} hat den Mund zu voll genommen.`, silent: 'Keiner hat sich getraut.',
    broke: r.winner === null ? '' : `${esc(s.players[1 - r.winner].name)} hat alles verzockt.`, allbroke: 'Beide pleite. Die Bank bedankt sich.', chips: 'Die Wolle wird gezählt.', samechips: 'Auf den Knäuel genau gleich viel.', points: '', samepoints: 'Ihr lügt gleich gut.', near: '', empty: 'Alles im Graben gelandet.' }[r.reason] || '', one = !r.set.single, win = r.reason === 'missing' ? 'Dieses Spiel fällt aus' : r.reason === 'none' ? 'Kein Bild für niemanden' : r.winner === null ? 'Unentschieden, zählt für niemanden' : esc(s.players[r.winner].name) + (one ? ' gewinnt die Runde' : ' gewinnt das Spiel');
  $('app').innerHTML = card(r.type, `<p class="asked">${esc(r.title)}${r.trail || r.type === 'bid' ? ` <span class="claim-note">${esc(r.question)}</span>` : ''}</p><h1 class="desk-win ${r.winner === null ? '' : 'side' + r.winner}">${win}</h1><p class="note">${why} ${esc(r.detail)}.</p>${tips(s, e => esc(e.tally), e => r.reason === 'missing' ? 'Nicht gewertet' : e.tie ? 'Unentschieden' : e.won ? one ? 'Runde gewonnen' : 'Spiel gewonnen' : one ? 'Runde verloren' : 'Spiel verloren')}${r.curve ? curveOf(s) : ''}${r.rolls ? '<canvas id="rink" class="late" aria-label="Endstand auf der Bahn"></canvas>' : ''}${r.missing?.length ? `<p class="missing"><b>Gefehlt haben zum Beispiel:</b> ${r.missing.map(esc).join(', ')}${r.more ? ` und ${r.more} weitere` : ''}</p>` : ''}${r.trail ? `<ul class="trail-list">${r.trail.map(t => `<li class="${t.truth ? 'yes' : 'no'}">${t.truth ? '✓' : '✗'} ${esc(t.name)}</li>`).join('')}</ul>` : ''}${nextRow(s)}`); wireNext(s, act); if (r.rolls) drawResult(s); later(done, 60);
}
function colorGuess(s,act,draft){
 $('app').innerHTML=card('color','<div id="palette"></div>');
 live=mountMixer($('palette'),s,guess=>act('guess',{round:s.round,guess}),draft);
}
function colorReveal(s,act,done){
 $('app').innerHTML=card('color',comparison(s)+nextRow(s));
 wireNext(s,act);later(done,750);
}
function propGameGuess(s,act,draft){
 const mount=s.type==='checkout'?mountCheckout:mountProps;
 $('app').innerHTML=card(s.type,'<div id="propGame"></div>');
 live=mount($('propGame'),s,guess=>act('guess',{round:s.round,guess}),draft);
}
function propGameReveal(s,act,done){
 const checkout=s.result.type==='checkout';
 $('app').innerHTML=card(s.result.type,(checkout?checkoutResult(s):propsResult(s))+nextRow(s));
 wireNext(s,act);
 if(checkout)scanBaskets($('app'),s,later,done);
 else later(done,650);
}
function studioGuess(s,act,draft){
 const race=s.type==='arcade';
 $('app').innerHTML=card(s.type,'<div id="playset"></div>');
 const el=$('playset');
 if(s.myGuess!==null){el.textContent=(race?s.myGuess+' Punkte':s.myGuess)+' · Eingeloggt';return}
 live=(race?mountRun:mountDictation)(el,s,guess=>act('guess',{round:s.round,guess}),draft);
}
function dictationMarks(entry){
 const visible=text=>esc(text.replaceAll(' ','·'));
 if(!entry.edits)return esc(entry.guess??'–');
 return entry.edits.map(edit=>{
  switch(edit.kind){
   case 'wrong':
    return '<mark class="dictation-wrong" title="Richtig wäre '+visible(edit.expected)+'">'+visible(edit.typed)+'</mark>';
   case 'missing':
    return '<ins class="dictation-missing" title="Fehlt im Tipp">'+visible(edit.expected)+'</ins>';
   case 'extra':
    return '<del class="dictation-extra" title="Zu viel getippt">'+visible(edit.typed)+'</del>';
   default:
    return esc(edit.typed);
  }
 }).join('');
}
function dictationReveal(s,act,done){
 const {result:r}=s;
 const legend=r.entries.some(e=>e.error>0)
  ? '<p class="dictation-legend"><mark class="dictation-wrong">Falsch</mark> <ins class="dictation-missing">Fehlt</ins> <del class="dictation-extra">Zu viel</del></p>'
  : '';
 $('app').innerHTML=card('dictation-result','<p class="topic">So wird’s geschrieben</p><h1>'+esc(r.answer)+'</h1>'+legend+
  tips(s,dictationMarks,e=>e.error===null?'Keine Eingabe':e.error===0?'Fehlerfrei':e.error+' Fehler')+nextRow(s));
 wireNext(s,act);later(done,600);
}
function studioReveal(s,act,done){
 const r=s.result;
 $('app').innerHTML=card('studio','<p class="topic">Gametime</p><h1>'+esc(r.question)+'</h1>'+
  tips(s,e=>e.guess===null?'–':esc(e.guess)+' Pkt.',e=>e.error===null?'Kein Lauf':'von 1.200 Punkten')+nextRow(s));
 wireNext(s,act);later(done,600);
}
export function renderGuess(s,act,draft){
 clear();
 const render={rhythm:rhythmGuess,checkout:propGameGuess,props:propGameGuess,color:colorGuess,arcade:studioGuess,dictation:studioGuess,estimate:numberGuess,price:numberGuess,time:timeGuess,map:mapGuess,plate:mapGuess,flag:mapGuess,eye:eyeGuess,sort:sortGuess}[s.question.type];
 render(s,act,draft);
}
export function renderReveal(s, act, finish) { clear(); const done = () => { finish(); $('app').querySelectorAll('.tip-card.wild').forEach(c => splatter(c, 3, 5700)); }; (({ rhythm:rhythmReveal,checkout:propGameReveal,props:propGameReveal,color:colorReveal,arcade:studioReveal,dictation:dictationReveal,estimate: numberReveal, price: numberReveal, time: timeReveal, map: mapReveal, plate: mapReveal, flag: mapReveal, eye: eyeReveal, sort: sortReveal })[s.result.type] || deskReveal)(s, act, done); }
// Eine Zeile je Runde für die Rückschau am Ende.
export function historyLine(r) {
  if(r.type==='checkout')return {answer:'Budget '+euros(r.budget),tip:e=>e.total===null?'kein Korb':euros(e.total)+(e.total>r.budget?' · über Budget':'')};
  if(r.type==='props')return {answer:'6 Requisiten',tip:e=>e.hits===null?'kein Aufbau':e.hits+' von 6 richtig'};
  if(r.type==='rhythm')return {answer:r.answer+' Schläge',tip:e=>e.error===null?'nicht geklopft':e.error+' ms daneben'};
  if(r.type==='color'||r.type==='dictation'||r.type==='arcade')return {answer:r.answer,tip:e=>e.guess??'–'};
  if (r.place) return { answer: r.place, tip: e => e.error === null ? 'kein Pin' : e.error === 0 && r.shape ? 'Treffer' : km(e.error) + ' km' };
  if (r.type === 'sort') return { answer: r.items.length + ' Karten', tip: e => e.error === null ? 'nichts' : `${r.pairs - e.error} von ${r.pairs} Paaren` };
  if (r.type === 'time') return { answer: String(r.answer), tip: e => e.guess ?? 'kein Tipp' };
  if (r.tallies) return { answer: r.detail, tip: e => e.tally };
  return { answer: (num(r.answer, r.unit) + ' ' + unitOf(r.unit)).trim(), tip: e => e.guess === null ? 'kein Tipp' : num(e.guess, r.unit) };
}
