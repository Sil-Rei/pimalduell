/* IQ-Test: Matrizen, Reihen, gedrehte Figuren, Analogien, Logik und Ausreißer. Die Zeichnungen gibt es einmal als SVG für die Karte und einmal für die Studiotafel. */
import { $, esc } from './ui.mjs';
import { card, duelHead, slots, sounding, later, calm } from './games.mjs';
import * as audio from './audio.mjs';

// Rot, Blau, Gelb, Lila: hell und dunkel weit genug auseinander, damit man sie auch bei Farbenblindheit trennen kann.
const TONES = [['#d8462f', '#8e2417'], ['#58a9e4', '#24628f'], ['#f5bf3a', '#a86f12'], ['#5b3a86', '#33204f']], CREAM = '#fff6e6', DARK = '#33292b';
/* Jedes Motiv ist ein Stapel aus Flächen und Strichen im Feld 100 mal 100: [Pfad, Farbe, Strichbreite]. c ist die Garnfarbe, d ihr Schatten. */
const circle = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0z`;
const star = Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 19 : 43; return (i ? 'L' : 'M') + (50 + Math.cos(a) * r).toFixed(1) + ' ' + (53 + Math.sin(a) * r).toFixed(1); }).join('') + 'z';
const ART = {
  socke: [['M30 8h30v40c0 6 3 9 9 11l12 5c14 6 12 26-4 27H44c-10 0-15-6-15-16z', 'c'], ['M27 6h36v16H27z', CREAM], ['M62 91h15c16-1 18-21 4-27-8 5-17 14-19 27z', 'd'], ['M30 34h30M30 45h31', CREAM, 5], ['M33 11v7M41 11v7M49 11v7M57 11v7', 'c', 3]],
  ente: [['M14 56c10 5 24 4 32-4-8-8-9-27 6-33 15-5 28 6 26 20-1 7-5 11-5 16 14 12 6 36-17 37H36C18 92 8 74 14 56z', 'c'], ['M76 34l19 5c1 7-8 12-20 9z', '#ef7d2b'], ['M30 66c9 10 25 10 31-2-1 15-22 22-31 2z', 'd'], [circle(64, 34, 4.6), DARK]],
  pfeil: [['M50 6l34 36H64v50H36V42H16z', 'c'], ['M50 17l21 22H58v46H42V39H29z', CREAM, 3]],
  handschuh: [['M28 62V30c0-13 9-22 21-22s21 9 21 22v12c5-8 18-9 20 0 1 5-3 9-8 13L70 66v6H28z', 'c'], ['M24 70h50v22H24z', CREAM], ['M31 74v14M39 74v14M47 74v14M55 74v14M63 74v14', 'd', 3], ['M36 34h26M36 46h26', CREAM, 5]],
  knopf: [[circle(50, 50, 41), 'c'], [circle(50, 50, 32), 'd', 4], [circle(39, 39, 6), DARK], [circle(61, 39, 6), DARK], [circle(39, 61, 6), DARK], [circle(61, 61, 6), DARK], ['M39 39l22 22M61 39L39 61', CREAM, 4]],
  stern: [[star, 'c'], ['M50 27l7 17 18 2-14 11 5 17-16-10-16 10 5-17-14-11 18-2z', CREAM, 3]],
  herz: [['M50 88C20 66 8 48 10 32c3-20 29-24 40-4 11-20 37-16 40 4 2 16-10 34-40 56z', 'c'], ['M22 36c1-9 9-13 16-9', CREAM, 5]],
  knaeuel: [[circle(48, 47, 38), 'c'], ['M16 34c18-12 42-12 62 2M12 50c22-12 50-10 72 6M20 70c16-10 36-10 54-2M34 14c-10 20-10 46 2 66M58 12c10 22 10 46-2 68', 'd', 4], ['M70 78c8 10 18 10 24 4', 'c', 6]],
  pilz: [['M38 54h24l5 32c0 8-34 8-34 0z', CREAM], ['M8 54C8 26 28 10 50 10s42 16 42 44c0 6-84 6-84 0z', 'c'], [circle(33, 34, 7), CREAM], [circle(58, 26, 6), CREAM], [circle(70, 43, 6), CREAM]],
};
// Wo die einzelnen Stücke liegen, wenn mehrere in ein Feld müssen.
const SEATS = { 1: [[0, 0]], 2: [[-1, 0], [1, 0]], 3: [[-1, .9], [1, .9], [0, -.9]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1.15, -1.15], [1.15, -1.15], [0, 0], [-1.15, 1.15], [1.15, 1.15]], 6: [[-1.2, -.75], [0, -.75], [1.2, -.75], [-1.2, .75], [0, .75], [1.2, .75]] };
const SIZE = { 1: .86, 2: .46, 3: .45, 4: .44, 5: .36, 6: .36 };
/* Zerlegt ein Feld in Einzelteile: Pfad, Farbe, Strich, Mittelpunkt, Größe, Drehung. */
function parts(cell) {
  if (cell.g) return Array.from({ length: 9 }, (_, i) => { const on = cell.g >> i & 1; return { x: 20 + i % 3 * 30, y: 20 + Math.floor(i / 3) * 30, k: on ? .27 : .09, r: 0, art: on ? ART.knopf : [[circle(50, 50, 50), '#c9a878']], tone: TONES[0] }; });
  if (cell.f) { const rows = cell.f.split('/'), n = Math.max(3.4, rows.length, rows[0].length), u = 92 / n, w = rows[0].length, h = rows.length, tone = TONES[cell.c], block = [['M4 12q0-8 8-8h76q8 0 8 8v76q0 8-8 8H12q-8 0-8-8z', 'c'], ['M4 78h92v10q0 8-8 8H12q-8 0-8-8z', 'd'], ['M17 15h66v53H17z', '#ffffff66', 4]]; return rows.flatMap((row, y) => [...row].flatMap((on, x) => on === '1' ? [{ x: 50 + (x - (w - 1) / 2) * u, y: 50 + (y - (h - 1) / 2) * u, k: u / 100, r: 0, art: block, tone }] : [])); }
  const n = cell.n || 1, k = SIZE[n] * (cell.z ? .55 : 1), gap = n === 1 ? 0 : SIZE[n] * 52; return SEATS[n].map(([x, y]) => ({ x: 50 + x * gap, y: 50 + y * gap, k, r: cell.r || 0, art: ART[cell.s], tone: TONES[cell.c] }));
}
const paint = (c, tone) => c === 'c' ? tone[0] : c === 'd' ? tone[1] : c;
const SPOKEN = { socke: 'Socke', ente: 'Ente', pfeil: 'Pfeil', handschuh: 'Handschuh', knopf: 'Knopf', stern: 'Stern', herz: 'Herz', knaeuel: 'Wollknäuel', pilz: 'Pilz' }, HUES = ['rot', 'blau', 'gelb', 'lila'];
const spoken = c => c.t || (c.g ? 'Punktefeld ' + Array.from({ length: 9 }, (_, i) => c.g >> i & 1 ? i + 1 : 0).filter(Boolean).join(', ') : c.f ? 'Figur aus Klötzen' : `${c.n > 1 ? c.n + ' mal ' : ''}${SPOKEN[c.s]}, ${HUES[c.c]}${c.r ? `, ${c.r} Grad gedreht` : ''}${c.z ? ', klein' : ''}`);
const draw = cell => `<svg viewBox="0 0 100 100" role="img" aria-label="${esc(spoken(cell))}">${parts(cell).map(p => `<g transform="translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${p.r}) scale(${p.k.toFixed(3)}) translate(-50 -50)">${p.art.map(([d, c, w]) => w ? `<path d="${d}" fill="none" stroke="${paint(c, p.tone)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>` : `<path d="${d}" fill="${paint(c, p.tone)}"/>`).join('')}</g>`).join('')}</svg>`;
const inside = cell => cell.t ? `<b>${esc(cell.t)}</b>` : draw(cell);
/* Dasselbe für die Tafel im Studio. */
function drawOn(g, cell, x, y, size) {
  if (cell.t) { g.fillStyle = DARK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${size * (cell.t.length > 3 ? .34 : .5)}px Anybody, sans-serif`; g.fillText(cell.t, x + size / 2, y + size / 2); return; }
  for (const p of parts(cell)) { g.save(); g.translate(x, y); g.scale(size / 100, size / 100); g.translate(p.x, p.y); g.rotate(p.r * Math.PI / 180); g.scale(p.k, p.k); g.translate(-50, -50); for (const [d, c, w] of p.art) { const path = new Path2D(d); if (w) { g.strokeStyle = paint(c, p.tone); g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(path); } else { g.fillStyle = paint(c, p.tone); g.fill(path); } } g.restore(); }
}
let board = null;
/* Was auf der Studiotafel steht: Bilder als Bild, alles andere als Schrift. */
export function wallOf(d) {
  const seen = d.cells.map(c => c || { t: '?' }), show = d.stage === 'solved';
  if (d.sort === 'logik') return { mode: 'title', top: 'IQ-Test', title: show ? d.options[d.last.right].t : 'Logik', titleColor: show ? '#4be0a0' : '#ffffff' };
  if (seen.every(c => c.t) && d.sort !== 'feld') return { mode: 'title', top: d.name, title: d.sort === 'analog' ? `${seen[0].t} : ${seen[1].t} = ${seen[2].t} : ${seen[3].t}` : seen.map(c => c.t).join('  '), size: 170, titleColor: '#ffffff' };
  board ||= Object.assign(document.createElement('canvas'), { width: 950, height: 524 }); const g = board.getContext('2d'); g.fillStyle = '#fff3dc'; g.fillRect(0, 0, 950, 524); g.strokeStyle = '#e4d2ac'; g.lineWidth = 2; for (let i = 25; i < 950; i += 25) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 524); g.moveTo(0, i); g.lineTo(950, i); g.stroke(); }
  const cols = d.sort === 'feld' ? 3 : seen.length > 5 ? Math.ceil(seen.length / 2) : seen.length, rows = Math.ceil(seen.length / cols), size = Math.min(900 / cols, 500 / rows, 300), x0 = (950 - cols * size) / 2, y0 = (524 - rows * size) / 2;
  seen.forEach((c, i) => { const x = x0 + i % cols * size + 5, y = y0 + Math.floor(i / cols) * size + 5, s = size - 10, hot = show && i === d.hole; g.fillStyle = hot ? '#bfe3b4' : '#fffdf7'; g.strokeStyle = hot ? '#2f8a4e' : '#b98d5e'; g.lineWidth = hot ? 9 : 4; g.beginPath(); g.roundRect(x, y, s, s, 18); g.fill(); g.setLineDash(d.cells[i] ? [] : [16, 12]); g.stroke(); g.setLineDash([]); drawOn(g, c, x + s * .07, y + s * .07, s * .86); });
  return { mode: 'picture', canvas: board, hint: show ? 'Aufgelöst' : d.name };
}

const signed = n => n > 0 ? '+' + n : n < 0 ? '−' + -n : '±0';
export function iqView(s, act) {
  const d = s.desk, me = s.me, l = d.last, show = d.stage === 'solved', look = d.stage === 'think', name = i => esc(s.players[i].name), app = $('app'), words = d.cells.every(c => !c || c.t) && ['alltag', 'analog', 'fehler'].includes(d.sort) && (d.sort === 'analog' || d.cells.some(c => c && !/^[\d:]+$/.test(c.t) && c.t.length > 2));
  const meter = i => `<b class="iq" id="iq${i}"><small>IQ</small><span>${show ? d.iq[i] - l.change[i] : d.iq[i]}</span></b>`, badge = n => show ? l.wrong.filter(w => w.number === n).map(w => `<span class="picked side${w.by}">${name(w.by)}</span>`).join('') + (l.right === n && l.by !== null ? `<span class="picked side${l.by}">${name(l.by)}</span>` : '') : '';
  const state = n => show ? n === l.right ? 'right' : l.wrong.some(w => w.number === n) ? 'wrong' : 'pale' : '';
  const patch = (c, i) => {
    const pop = d.stage === 'reveal' && !calm() ? `style="animation-delay:${Math.round(i * 170 - (s.now - d.since) + 250)}ms"` : '', step = d.steps && i ? `<i class="step" style="animation-delay:${i * 90}ms">${esc(d.steps[i - 1])}</i>` : '', body = c ? inside(c) : '<b class="hole">?</b>';
    const cls = `cell ${c ? '' : 'open'} ${c?.t ? c.t.length > 5 ? 'long' : c.t.length > 3 ? 'mid' : '' : ''}`;
    if (d.odd) return `<li><button type="button" class="${cls} ${state(i)}" data-pick="${i}" data-key="${i + 1}" ${pop} ${look ? '' : 'disabled'}>${body}${badge(i)}</button>${show && i === d.hole && d.fix ? `<span class="fix">${inside(d.fix)}</span>` : ''}</li>`;
    return `<li>${step}<div class="${cls} ${show && i === d.hole ? 'right' : ''}" ${pop}>${body}</div></li>`;
  };
  const pictures = d.options?.every(o => !o.t), plain = d.options?.every(o => o.t && o.t.length <= 6);
  const answers = d.odd ? '' : d.options ? `<div class="answers ${pictures ? 'pics' : plain ? 'short' : 'texts'}${!pictures && d.options.every(o => String(o.t ?? o).length <= 11) && d.options.some(o => String(o.t ?? o).length > 4) ? ' duo' : ''}">${d.options.map((o, i) => `<button type="button" class="choice ${state(i)}" data-pick="${i}" data-key="${i + 1}" ${look ? '' : 'disabled'}><kbd>${i + 1}</kbd><span>${inside(o)}</span>${badge(i)}</button>`).join('')}</div>` : `<div class="answers waitbox ${['bild', 'dreh'].includes(d.sort) || d.sort === 'feld' && !d.cells[0].t ? 'pics' : ['zahl', 'buch', 'feld'].includes(d.sort) ? 'short' : 'texts'}">${'<div class="choice"></div>'.repeat(4)}</div>`;
  const task = d.text ? `<blockquote class="riddle">${esc(d.text).split(/(?<=[.!]) /).map((t, i) => `<span style="${d.stage === 'reveal' && !calm() ? `animation-delay:${Math.round(i * 380 - (s.now - d.since) + 150)}ms` : 'animation:none'}">${t}</span>`).join(' ')}</blockquote>` : `<ol class="cells ${d.sort} ${words ? 'words' : ''} ${d.stage === 'reveal' ? 'popping' : ''}" style="--n:${d.cells.length};--m:${[0, 1, 2, 3, 4, 5, 3, 4, 4][d.cells.length] || 3}">${d.cells.map(patch).join('')}</ol>`;
  app.innerHTML = card('iq', `${duelHead(s, slots(d.wins[0], d.need, 0) + meter(0), meter(1) + slots(d.wins[1], d.need, 1))}<div class="iq-top"><p class="topic">Aufgabe ${d.index + 1}: ${esc(d.name)}</p><span class="stars" aria-label="Schwierigkeit ${d.level} von 3">${'<i class="on"></i>'.repeat(d.level)}${'<i></i>'.repeat(3 - d.level)}</span></div><h1>${esc(d.prompt)}</h1>
    <div class="iq-body ${d.sort}">${task}${answers}</div><p class="iq-read" id="iqRead" aria-live="polite"></p>`, 'at-' + d.stage);
  let now = s, sig = '', sent = false; const buttons = [...app.querySelectorAll('[data-pick]')], read = $('iqRead');
  buttons.forEach(b => b.onclick = () => { if (sent) return; sent = true; b.classList.add('mine'); buttons.forEach(x => { x.disabled = true; }); act('play', { move: 'pick', number: Number(b.dataset.pick), index: d.index, round: now.round }); later(() => { sent = false; sig = ''; sync(now); }, 1800); });
  function sync(n) {
    const c = n.desk; if (c?.kind !== 'iq' || c.index !== d.index || c.stage !== d.stage) return; now = n; const next = [c.step, Boolean(n.frozen), sent].join(); if (next === sig) return; sig = next;
    if (!look) return; const out = c.out[me], rival = c.out[1 - me]; if (out) sent = false;
    buttons.forEach(b => { const i = Number(b.dataset.pick), gone = c.gone.includes(i); b.disabled = out || gone || sent || Boolean(n.frozen); b.classList.toggle('gone', gone); if (gone) b.classList.remove('mine'); });
    [0, 1].forEach(i => { $('iq' + i).lastElementChild.textContent = c.iq[i]; $('iq' + i).classList.toggle('down', c.out[i]); });
    read.className = 'iq-read' + (out ? ' missed' : rival ? ' free' : ''); read.innerHTML = out ? `Daneben! Jetzt hat ${name(1 - me)} freie Bahn.` : rival ? `${name(1 - me)} lag daneben. Lass dir Zeit, aber nicht zu viel!` : 'Wer zuerst richtig liegt, kriegt den Punkt. Ein Versuch pro Nase.';
  }
  if (show) {
    read.className = 'iq-read done'; read.innerHTML = `<b>${l.by === null ? l.wrong.length > 1 ? 'Beide daneben!' : 'Keiner hat es gelöst.' : `${name(l.by)} hat’s gelöst!`}</b> ${esc(l.why)}`;
    later(() => [0, 1].forEach(i => { const el = $('iq' + i); if (!el) return; el.lastElementChild.textContent = d.iq[i]; if (l.change[i]) { el.classList.add(l.change[i] > 0 ? 'up' : 'down'); el.insertAdjacentHTML('beforeend', `<em>${signed(l.change[i])}</em>`); } }), calm() ? 0 : 900);
  } else if (!look) { read.innerHTML = 'Erst gucken …'; if (!calm()) d.cells.forEach((_, i) => { const wait = i * 170 - (s.now - d.since) + 250; if (wait > 0) later(() => audio.play('tock', { gain: .3, rate: .9 + i * .07 }), wait); }); }
  sync(s); sounding({ syncStudio: sync, destroy() {} });
}
/* Die völlig wertlose Urkunde am Ende */
const RANKS = [[140, 'Einstein mit WLAN'], [125, 'Superhirn'], [112, 'Klugscheißer'], [100, 'Solider Durchschnitt'], [90, 'War stets bemüht'], [75, 'Toastbrot, ungetoastet'], [0, 'Zimmerpflanze']];
export const rankOf = n => RANKS.find(([least]) => n >= least)[1];
export const diplomas = s => `<div class="diplomas">${s.result.iq.map((n, i) => `<div class="diploma side${i}"><small>Urkunde für ${esc(s.players[i].name)}</small><b>IQ ${n}</b><span>${rankOf(n)}</span><i aria-hidden="true">Geprüft von<br>Prof. Dr. Jürgen</i></div>`).join('')}</div>`;
