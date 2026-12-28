/* Die fünf Party-Spiele: Alles oder nichts, Fake-Lexikon, Ohren auf, Taktgefühl und Klorollen-Curling. */
import { $, esc, COLORS } from './ui.mjs';
import { card, duelHead, slots, tips, nextRow, wireNext, later, calm, sounding } from './games.mjs';
import * as audio from './audio.mjs';
import { planOf, hitsOf, stepOf } from './rhythm.mjs';
import { createRink } from './rink.mjs';

const nameOf = (s, i) => esc(s.players[i].name), rivalOf = s => nameOf(s, 1 - s.me);
const move = (s, act, name, data = {}) => act('play', { move: name, step: s.desk.step, round: s.round, ...data });
/* Vier Antworten. Mit den Tasten 1 bis 4 geht es schneller. */
const choices = (list, html, off = () => false) => `<div class="choices">${list.map((o, i) => `<button type="button" class="choice" data-pick="${i}" data-key="${i + 1}" ${off(o, i) ? 'disabled' : ''}><kbd>${i + 1}</kbd><span>${html(o, i)}</span></button>`).join('')}</div>`;
const wireChoices = send => $('app').querySelectorAll('[data-pick]').forEach(b => b.onclick = () => { $('app').querySelectorAll('[data-pick]').forEach(x => { x.disabled = true; }); b.classList.add('mine'); audio.play('lock', { gain: .5 }); send(Number(b.dataset.pick)); });
const badge = (s, i) => `<em class="picked side${i}">${nameOf(s, i)}</em>`;
/* Was das andere Pult gerade treibt. Ändert sich, ohne dass die Karte neu gebaut wird. */
function rivalText(s) {
  const d = s.desk, done = d.done?.[1 - s.me], n = s.players[1 - s.me].name;
  return { stake: [`${n} grübelt über dem Einsatz.`, `${n} hat schon gesetzt.`], ask: [`${n} überlegt noch.`, `${n} hat sich entschieden.`], write: [`${n} denkt sich noch was aus.`, `${n} ist mit dem Lügen fertig.`], vote: [`${n} rätselt noch.`, `${n} hat gewählt.`] }[d.stage]?.[done ? 1 : 0] || '';
}
export function patchDesk(s) { const el = $('rival'); if (el) el.textContent = rivalText(s); }
const rival = s => `<p class="waiting" id="rival">${esc(rivalText(s))}</p>`;

// ---------- Alles oder nichts ----------
/* Ein Haufen Wollknäuel. Je zehn Punkte ein Knäuel, ab 21 wird nur noch gestaunt. */
function heap(n, side) {
  const balls = Math.min(21, Math.ceil(n / 10)); let base = 1; while (base * (base + 1) / 2 < balls) base++;
  const out = []; for (let row = 0, left = balls; left > 0; row++) { const wide = Math.min(left, base - row); for (let i = 0; i < wide; i++) out.push(`<i style="--x:${(i - (wide - 1) / 2).toFixed(1)};--y:${row};--r:${(i * 67 + row * 41) % 180}deg"></i>`); left -= wide; }
  return `<span class="heap side${side}" style="--base:${base}" aria-hidden="true">${out.join('')}</span>`;
}
const HEAT = ['', 'Leicht', 'Mittel', 'Fies'];
let bet = { id: '', value: 0 };
export function allinView(s, act) {
  const d = s.desk, extra = d.index >= d.count, chips = d.after || d.chips, l = d.last;
  const side = i => { const c = d.stage === 'pay' ? l.change[i] : null, all = d.stakes && d.stakes[i] === d.chips[i]; return `<div class="purse side${i}">${heap(chips[i], i)}<strong data-from="${d.chips[i]}" data-to="${chips[i]}">${d.chips[i]}</strong><small>Knäuel</small>${d.stakes ? `<span class="bet ${all ? 'all' : ''}">${c === null ? all ? 'setzt ALLES' : 'setzt ' + d.stakes[i] : c > 0 ? '+' + c : '−' + -c}</span>` : `<span class="bet hush">${d.done[i] ? 'Einsatz liegt' : 'überlegt'}</span>`}</div>`; };
  let low;
  if (d.stage === 'stake') {
    const max = d.chips[s.me], min = d.blind, id = s.round + ':' + d.step; if (bet.id !== id) bet = { id, value: Math.min(max, Math.max(min, Math.round(max / 20) * 5)) };
    low = d.mine !== null ? `<p class="laid">Dein Einsatz: <b>${d.mine}</b>${d.mine === max ? ' Das war alles. Respekt.' : ''}</p>${rival(s)}` : min === max ? `<div class="stake"><p class="laid">Der Mindesteinsatz liegt bei ${d.blindNow}. Du musst <b>alles</b> setzen.</p><button type="button" class="go wide all" id="lay">Alles setzen</button></div>${rival(s)}`
      : `<div class="stake"><p class="stake-now"><b id="bet">${bet.value}</b><span id="betNote"></span></p><input type="range" id="slide" min="${min}" max="${max}" value="${bet.value}" aria-label="Dein Einsatz"><div class="stake-row"><button type="button" data-bet="${min}">Mindestens ${min}</button><button type="button" data-bet="${Math.max(min, Math.round(max / 2))}">Hälfte</button><button type="button" class="all" data-bet="${max}">Alles!</button><button type="button" class="go" id="lay">Setzen</button></div></div>${rival(s)}`;
  } else {
    const show = d.stage === 'pay';
    low = `<h1 class="ask-big">${esc(d.prompt)}</h1>${show ? `<div class="choices">${d.options.map((o, i) => `<div class="choice ${o === l.answer ? 'right' : l.picks.includes(o) ? 'wrong' : 'pale'}"><kbd>${i + 1}</kbd><span>${esc(o)}</span>${[0, 1].filter(p => l.picks[p] === o).map(p => badge(s, p)).join('')}</div>`).join('')}</div>${l.loan.some(Boolean) ? `<p class="loan">${l.loan.every(Boolean) ? 'Beide pleite! Der Pfandleiher schiebt jedem 25 Knäuel rüber.' : nameOf(s, l.loan[0] ? 0 : 1) + ' ist pleite! Der Pfandleiher schiebt einmalig 25 Knäuel rüber.'}</p>` : ''}`
      : choices(d.options, esc, () => d.mine !== null) + rival(s)}`;
  }
  $('app').innerHTML = card('allin', `<div class="felt-table">${side(0)}<div class="deal-mid"><p>${extra ? 'Stechen' : `Frage ${d.index + 1} von ${d.count}`}</p><h2>${esc(d.topic)}</h2><span class="heat h${d.level}">${HEAT[d.level]}${d.factor > 1 ? ', Gewinn doppelt!' : ''}</span></div>${side(1)}</div>${low}`, 'at-' + d.stage);
  if (d.mine !== null && d.stage === 'ask') $('app').querySelector(`[data-pick="${d.mine}"]`)?.classList.add('mine');
  if (d.stage === 'pay') $('app').querySelectorAll('.purse strong').forEach(roll);
  if (d.stage === 'ask' && d.mine === null) wireChoices(n => move(s, act, 'pick', { number: n }));
  if (!$('lay')) return;
  const max = d.chips[s.me], set = v => { bet.value = v; $('bet').textContent = v; $('slide').value = v; $('slide').style.setProperty('--k', ((v - d.blind) / (max - d.blind)).toFixed(3)); const all = v === max; $('app').querySelector('.stake').classList.toggle('all-in', all); $('betNote').textContent = all ? 'Alles! Bist du irre?' : `Bei Glück ${max + v * d.factor}, bei Pech ${max - v}`; $('lay').textContent = all ? 'ALLES setzen' : 'Setzen'; };
  if ($('slide')) {
    set(bet.value); let was = bet.value;
    $('slide').oninput = e => { const raw = Number(e.target.value), v = raw >= max - 2 ? max : raw <= d.blind + 2 ? d.blind : Math.round(raw / 5) * 5; if (v !== was) { was = v; audio.detent(.8 + v / max * .9, 'detent', .5); } set(v); };
    $('app').querySelectorAll('[data-bet]').forEach(b => b.onclick = () => { set(Number(b.dataset.bet)); audio.play(b.classList.contains('all') ? 'hit' : 'click', { gain: .45 }); });
  } else bet.value = max;
  $('lay').onclick = () => { $('lay').disabled = true; move(s, act, 'stake', { number: bet.value }); };
}
function roll(el) {
  const from = Number(el.dataset.from), to = Number(el.dataset.to), start = performance.now() + 500, ms = calm() ? 1 : 1300; let last = from;
  const run = now => { if (!el.isConnected) return; const k = Math.max(0, Math.min(1, (now - start) / ms)), v = Math.round(from + (to - from) * (1 - (1 - k) ** 3)); if (v !== last) { last = v; el.textContent = v; audio.detent(to > from ? 1 + k * .7 : 1 - k * .4, 'count', .3); } if (k < 1) requestAnimationFrame(run); }; requestAnimationFrame(run);
}
/* Kontostand beider Pulte über das ganze Spiel. */
export function curveOf(s) {
  const c = s.result.curve, W = 640, H = 170, top = Math.max(...c.flat(), 1), x = i => 34 + i / Math.max(1, c.length - 1) * (W - 68), y = v => H - 26 - v / top * (H - 58), lines = [0, 1].map(p => c.map((v, i) => [x(i), y(v[p])]));
  return `<svg class="curve late" viewBox="0 0 ${W} ${H}" role="img" aria-label="Verlauf der Kontostände"><path class="base" d="M20 ${H - 26}H${W - 20}"/>${lines.map((l, p) => `<path class="thread" style="--c:${COLORS[p]}" d="M${l.map(q => q.map(n => n.toFixed(1)).join(' ')).join('L')}"/>${l.map((q, i) => `<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="${i === l.length - 1 ? 8 : 5}" fill="${COLORS[p]}"/>`).join('')}`).join('')}${c.map((_, i) => `<text x="${x(i).toFixed(1)}" y="${H - 6}">${i ? i : 'Start'}</text>`).join('')}</svg>`;
}

// ---------- Fake-Lexikon ----------
let lie = { id: '', text: '' };
const LIES = ['Ein Beruf? Ein Werkzeug? Ein Schmerz?', 'Je trockener, desto glaubwürdiger.', 'Denk an ein Amt. Dann denk schlimmer.', 'Klingt es nach Oma? Dann schreib was mit Oma.'];
/* Fahrplan der Auflösung in Millisekunden: Wahl, Lügen vom Haus, Lügen der Pulte, Wahrheit, Abrechnung. */
export function unveil(d) {
  const at = d.options.map(() => 0); let t = 1900; const open = (who, gap) => { const hit = d.options.flatMap((o, i) => o.by === who ? [i] : []); hit.forEach(i => { at[i] = t; }); if (hit.length) t += gap; };
  open('house', 900); open(0, 1300); open(1, 1300); const truth = t; open('truth', 0); return { picks: [500, 1000], at, truth, sum: truth + 900 };
}
/* Meckert der Server über die Lüge, steht das direkt am Feld. */
export function complain(text) { const el = $('left'); if (!el || !$('lie')) return false; el.textContent = text; el.className = 'bad'; audio.play('wrong', { gain: .4 }); $('field').focus({ preventScroll: true }); return true; }
/* Eine Zeile je Pult: Was es geglaubt hat, wen es reingelegt hat und was das bringt. */
function verdictOf(s, i) {
  const d = s.desk, by = d.picks[i] === null ? null : d.options[d.picks[i]].by, rival = nameOf(s, 1 - i);
  const belief = by === 'truth' ? '<b class="yes">Wahrheit erkannt</b>' : by === null ? 'Nichts gewählt' : by === 'house' ? 'Glaubt dem Haus. Autsch.' : `Fällt auf ${rival} rein`;
  const trick = d.fooled[1 - i] ? `<b class="yes">${rival} reingelegt</b>` : d.options.some(o => o.by === i) ? 'Lüge nicht verkauft' : 'Keine Lüge abgegeben';
  return `<div class="lex-sum side${i} ${d.gain[i] ? 'up' : ''}"><i class="face"></i><p><strong>${nameOf(s, i)}</strong><span>${belief}</span><span>${trick}</span><small>${d.wins[i] > d.need ? d.wins[i] + ' Punkte' : `${d.wins[i]} von ${d.need} Punkten`}</small></p><em>${d.gain[i] ? '+' + d.gain[i] : '0'}</em></div>`;
}
function truthView(s) {
  const d = s.desk, stamp = o => o.by === 'truth' ? '<b class="lex-tag">Echt!</b>' : o.by === 'house' ? '<b class="lex-tag">Vom Haus gelogen</b>' : `<b class="lex-tag"><i class="face"></i>Gelogen von ${nameOf(s, o.by)}</b>`;
  return `<div class="lex-cards">${d.options.map((o, i) => { const fans = [0, 1].filter(p => d.picks[p] === i); return `<div class="lex-card ${o.by === 'truth' ? 'real' : o.by === 'house' ? 'filler' : 'side' + o.by + ' lied'}" data-card="${i}">${stamp(o)}<p>${esc(o.text)}</p>${fans.length ? `<div class="lex-fans">${fans.map(p => `<span class="lex-fan side${p}" data-fan="${p}"><i class="face"></i>${nameOf(s, p)} glaubt das</span>`).join('')}</div>` : ''}</div>`; }).join('')}</div>
    <div class="lex-sums" id="lexSums">${[0, 1].map(i => verdictOf(s, i)).join('')}</div>${d.more ? `<p class="note">${esc(d.more)}</p>` : ''}`;
}
function playTruth(s) {
  const d = s.desk, plan = unveil(d), gone = Math.max(0, s.now - d.since), app = $('app'), on = (el, ms) => { if (!el) return; if (calm() || ms <= gone) el.classList.add('on'); else later(() => el.classList.add('on'), ms - gone); };
  [0, 1].forEach(p => on(app.querySelector(`[data-fan="${p}"]`), plan.picks[p])); plan.at.forEach((ms, i) => on(app.querySelector(`[data-card="${i}"]`), ms)); on($('lexSums'), plan.sum);
  // Auf dem Handy liegt die Abrechnung unter dem Rand.
  later(() => { const el = $('lexSums'); if (el && el.getBoundingClientRect().bottom > innerHeight) el.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'end' }); }, Math.max(0, plan.sum - gone));
}
export function lexikonView(s, act, draft) {
  const d = s.desk, id = s.round + ':' + d.index + ':' + d.word, write = d.stage === 'write', truth = d.stage === 'truth'; let low;
  if (write) {
    if (lie.id !== id) lie = { id, text: d.draft || '' };
    low = d.mine !== null ? `<p class="told"><small>Deine Lüge liegt</small>„${esc(d.mine)}“</p>${rival(s)}` : `<form id="lie" autocomplete="off"><label class="lie-field"><span>Was könnte das sein? Erfinde eine Erklärung, die das andere Pult dir glaubt.</span><textarea id="field" maxlength="90" rows="2" placeholder="${LIES[d.index % LIES.length]}">${esc(lie.text)}</textarea><small id="left"></small></label><button class="go">Fertig gelogen</button></form>${rival(s)}`;
  } else if (truth) low = truthView(s);
  else {
    const mine = o => o.own ? `<em class="own-lie side${s.me}">Deine Lüge</em>` : '', chosen = i => d.mine === i ? `<em class="own-lie side${s.me}">Deine Wahl</em>` : '';
    low = `<p class="lex-ask">${d.mine === null ? 'Eine Erklärung ist echt. Welche?' : 'Deine Wahl steht.'}</p>${d.lost ? `<p class="lex-lost">Deine Lüge ist nicht dabei. ${esc(d.lost)}</p>` : ''}${choices(d.options, (o, i) => mine(o) + chosen(i) + esc(o.text), o => o.own || d.mine !== null)}${rival(s)}`;
  }
  $('app').innerHTML = card('lexikon', `${truth ? '' : duelHead(s, `<b class="tally">${d.wins[0]}</b>`, `<b class="tally">${d.wins[1]}</b>`)}<div class="entry"><p>Stichwort ${d.index + 1}</p><h1 ${d.word.length > 17 ? 'data-long' : ''}>${esc(d.word)}</h1></div>${low}`, 'at-' + d.stage);
  if (truth) return playTruth(s);
  if (!write) { if (d.mine !== null) $('app').querySelector(`[data-pick="${d.mine}"]`)?.classList.add('mine'); else wireChoices(n => move(s, act, 'pick', { number: n })); }
  if (!$('lie')) return;
  // Was im Feld steht, schreibt der Server mit. Ist die Zeit um, gilt es als abgegeben.
  const f = $('field'), count = () => { $('left').className = ''; $('left').textContent = `Was hier steht, zählt, auch wenn die Zeit abläuft. Noch ${90 - f.value.length} Zeichen.`; };
  f.oninput = () => { lie.text = f.value = f.value.replace(/\n/g, ' '); count(); draft?.(lie.text, d.word); audio.detent(.9 + Math.random() * .4, 'tock', .16); }; count();
  if (lie.text !== (d.draft || '')) draft?.(lie.text, d.word);
  f.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); $('lie').requestSubmit(); } };
  $('lie').onsubmit = e => { e.preventDefault(); if (f.value.trim()) move(s, act, 'write', { text: f.value }); };
  if (matchMedia('(pointer:fine)').matches) { f.focus({ preventScroll: true }); f.setSelectionRange(f.value.length, f.value.length); }
}

// ---------- Ohren auf ----------
const SORT = { noise: 'Geräusch', reverse: 'Rückwärts', crowd: 'Stimmengewirr' };
const horn = `<svg viewBox="0 0 240 150" aria-hidden="true"><g class="cone"><path d="M66 58h24l48-34c6-4 12-1 12 6v90c0 7-6 10-12 6l-48-34H66c-8 0-13-5-13-12V70c0-7 5-12 13-12z" fill="#d95c3c"/><path d="M72 66h20l44-31v80l-44-31H72z" fill="#e9805c"/><rect x="26" y="62" width="30" height="26" rx="8" fill="#a8703f"/><ellipse cx="146" cy="75" rx="11" ry="50" fill="#fff6e6"/><ellipse cx="146" cy="75" rx="6" ry="36" fill="#33292b"/><path d="M84 100l8 34h20l-10-34z" fill="#a8703f"/></g><g class="waves" fill="none" stroke="#edae48" stroke-width="8" stroke-linecap="round"><path d="M172 52c8 14 8 32 0 46"/><path d="M190 38c14 22 14 52 0 74"/><path d="M208 24c20 32 20 70 0 102"/></g></svg>`;
export function earsView(s, act) {
  const d = s.desk, mine = d.by === s.me, l = d.last; let low;
  if (d.stage === 'listen') low = `<button class="buzzer side${s.me}" id="buzz"><b>Weiß ich!</b><small>oder Leertaste</small></button>`;
  else if (d.stage === 'guess') low = mine ? choices(d.options, esc, o => d.wrong.includes(o)) : `<p class="other-turn side${d.by}">${d.wrong.length ? 'Daneben! Jetzt darf ' + rivalOf(s) + ' wählen.' : rivalOf(s) + ' hat gebuzzert und muss sich festlegen.'}</p>`;
  else low = `<div class="verdict ${l.by === null ? '' : 'good'}"><p>${l.by === null ? l.wrong.length ? 'Beide daneben. Ohren waschen!' : 'Niemand hat sich getraut.' : `<b>${nameOf(s, l.by)}</b> hat es erkannt`}</p><strong>${d.sort === 'noise' ? '' : '„'}${esc(l.answer)}${d.sort === 'noise' ? '' : '“'}</strong>${l.note ? `<p>${esc(l.note)}</p>` : ''}</div>`;
  $('app').innerHTML = card('ears', `${duelHead(s, slots(d.wins[0], d.need, 0), slots(d.wins[1], d.need, 1))}<div class="listen ${d.sort}"><p class="topic">Runde ${d.index + 1}: ${SORT[d.sort]}</p><h1>${esc(d.prompt)}</h1><button type="button" class="horn" id="horn" aria-label="Noch mal hören">${horn}<span id="hornNote">Noch mal hören</span></button></div>${low}`, 'at-' + d.stage);
  if ($('buzz')) $('buzz').onclick = () => { $('buzz').disabled = true; move(s, act, 'buzz'); };
  if (d.stage === 'guess' && mine) wireChoices(n => move(s, act, 'pick', { number: n }));
  audio.prepare(...d.clip, ...(d.ahead || []));
  let sound = null, over = 0, closed = false, paused = Boolean(s.frozen), turn = 0; const forward = d.stage === 'heard';
  const stop = () => { turn++; clearTimeout(over); sound?.stop(); sound = null; $('horn')?.classList.remove('on'); };
  async function play() {
    if (closed || paused) return; stop(); const id = turn; audio.unlock(); const got = await audio.playClips(d.clip, { reverse: d.sort === 'reverse' && !forward, bus: d.sort === 'noise' ? 'sfx' : 'host' });
    if (closed || paused || id !== turn) return got?.stop(); $('hornNote').textContent = got ? 'Noch mal hören' : 'Ton anmachen'; if (!got) return;
    sound = got; $('horn').classList.add('on'); over = setTimeout(() => $('horn')?.classList.remove('on'), got.ms);
  }
  // Joachim darf ausreden, dann kommt das Geräusch.
  const wait = (since = performance.now()) => { if (closed) return; if (audio.isTalking() && performance.now() - since < 3200) return later(() => wait(since), 90); play(); };
  if (d.stage === 'listen' || forward && d.sort === 'reverse') later(wait, forward ? 700 : 250);
  $('horn').onclick = play;
  sounding({ syncStudio(next) { const now = Boolean(next.frozen); if (now && !paused) stop(); paused = now; }, destroy() { closed = true; stop(); } });
}

// ---------- Taktgefühl ----------
const knot = (q, ms, cls = '', color = '') => `<i class="knot ${cls}" style="left:${(ms / (q.pattern.length * stepOf(q)) * 100).toFixed(2)}%${color ? ';--c:' + color : ''}"></i>`;
const grid = q => Array.from({ length: q.pattern.length / 4 }, (_, i) => `<u style="left:${i / (q.pattern.length / 4) * 100}%"></u>`).join('');
const LEVEL = ['', 'Zum Warmwerden', 'Schon tückisch', 'Richtig fies', 'Nur für Verrückte'];
export function rhythmGuess(s, act) {
  const q = s.question, p = planOf(q), hits = hitsOf(q), locked = s.myGuess !== null;
  $('app').innerHTML = card('rhythm', `<div class="beat-top"><div><p class="topic">${LEVEL[q.level]}</p><h1>${esc(q.prompt)}</h1></div><p class="beat-phase" id="phase">Gleich geht’s los</p></div><div class="thread-box"><div class="yarn" id="yarn">${grid(q)}<b class="needle" id="needle"></b></div></div>
    ${locked ? `<p class="waiting">Dein Rhythmus ist im Kasten. ${rivalOf(s)} klopft noch.</p>` : `<button type="button" class="drumhead side${s.me}" id="pad"><b id="count">♪</b><small>Leertaste oder tippen</small></button>`}<p class="readback" id="hint"></p>`);
  if (locked) return;
  const beat = stepOf(q) * 4, pad = $('pad'), yarn = $('yarn');
  const plan = [...[0, 1, 2, 3].flatMap(i => [{ at: p.listen - (4 - i) * beat, kind: i ? 'tick' : 'tock', count: i + 1 }, { at: p.count + i * beat, kind: i ? 'tick' : 'tock', count: i + 1 }]), ...hits.map(h => ({ at: p.listen + h, kind: q.sound, hit: h })), ...Array.from({ length: q.pattern.length / 4 }, (_, i) => ({ at: p.tap + i * beat, kind: 'tick', soft: true }))].sort((a, b) => a.at - b.at);
  let taps = [], base = 0, cut = [], next = 0, frame = 0, sent = 0, paused = Boolean(s.frozen), phase = '';
  const align = now => { base = performance.now() + (now.question.opened - now.offset - Date.now()); }, clock = () => performance.now() - base;
  const silence = () => { cut.forEach(f => f()); cut = []; };
  const pulse = cls => { pad.classList.remove('beat', 'hit'); void pad.offsetWidth; pad.classList.add(cls); };
  const NOTE = { wait: ['Gleich geht’s los', ''], listen: ['Zuhören!', 'Nur hören, noch nicht klopfen.'], count: ['Gleich du!', 'Joachim zählt ein, dann bist du dran.'], tap: ['Du bist dran!', 'Klopf den Rhythmus nach.'], done: ['Fertig!', 'Hände weg von der Trommel.'] };
  function show(name) { if (phase === name) return; phase = name; $('phase').textContent = NOTE[name][0]; $('phase').dataset.phase = name; $('hint').textContent = NOTE[name][1]; pad.classList.toggle('ready', name === 'tap'); if (name === 'count') yarn.querySelectorAll('.knot').forEach(k => k.classList.add('gone')); if (name === 'tap') yarn.querySelectorAll('.knot').forEach(k => k.remove()); if (name === 'done') $('count').textContent = '✓'; }
  function run() {
    frame = requestAnimationFrame(run); if (paused) return; const t = clock();
    // Töne kurz im Voraus auf die Uhr der Soundkarte legen, dann wackelt nichts.
    while (next < plan.length && plan[next].at < t + 180) { const e = plan[next++], gap = e.at - t; if (gap > -60) { cut.push(audio.drum(e.kind, gap, { gain: e.soft ? .16 : e.count ? .55 : 1 })); later(() => { if (paused || !pad.isConnected) return; if (e.count) { $('count').textContent = e.count; pulse('beat'); } if (e.hit !== undefined) { yarn.insertAdjacentHTML('beforeend', knot(q, e.hit)); pulse('hit'); $('count').textContent = '♪'; } }, Math.max(0, gap)); } else if (e.hit !== undefined) yarn.insertAdjacentHTML('beforeend', knot(q, e.hit)); }
    show(t < p.listen - 4 * beat ? 'wait' : t < p.count ? 'listen' : t < p.tap - 220 ? 'count' : t < p.tap + p.bars + 500 ? 'tap' : 'done');
    if (phase === 'tap' && t > p.tap - 60 && !taps.length) $('count').textContent = 'Los!';
    const from = t < p.count ? p.listen : p.tap, k = (t - from) / p.bars; $('needle').style.left = Math.max(0, Math.min(1, k)) * 100 + '%'; $('needle').style.opacity = k > -.02 && k < 1.02 ? 1 : 0;
    if (t > p.tap + p.bars + 500 && performance.now() > sent) { sent = performance.now() + 1500; act('guess', { guess: taps, round: s.round }); }
  }
  // Beim Nachklopfen bleibt es still: Der Ton käme aus der Box immer einen Hauch zu spät und brächte einen nur raus.
  function tap() {
    const t = Math.round(clock() - p.tap); if (paused || t < -600 || t > p.bars + 500 || taps.length >= 60) return;
    taps.push(Math.max(t, taps.at(-1) ?? t)); yarn.insertAdjacentHTML('beforeend', knot(q, Math.max(0, Math.min(p.bars, t)), 'own', COLORS[s.me])); $('count').textContent = taps.length; pulse('hit');
  }
  const key = e => { if (e.code !== 'Space' || e.ctrlKey || e.altKey || e.metaKey || /INPUT|TEXTAREA/.test(document.activeElement?.tagName)) return; e.preventDefault(); if (!e.repeat) tap(); }, up = e => { if (e.code === 'Space') e.preventDefault(); };
  pad.onpointerdown = e => { e.preventDefault(); audio.unlock(); tap(); }; pad.oncontextmenu = e => e.preventDefault(); addEventListener('keydown', key); addEventListener('keyup', up);
  align(s); run();
  sounding({ syncStudio(n) { const now = Boolean(n.frozen); if (now && !paused) silence(); if (!now && paused) { align(n); next = plan.findIndex(e => e.at > clock()); if (next < 0) next = plan.length; taps = taps.filter(t => t < clock() - p.tap); } paused = now; }, destroy() { cancelAnimationFrame(frame); silence(); removeEventListener('keydown', key); removeEventListener('keyup', up); } });
}
export function rhythmReveal(s, act, done) {
  const r = s.result, q = r, p = planOf(q), hits = hitsOf(q), rows = [{ name: 'Vorlage', at: hits, color: '#33292b' }, ...r.entries.map((e, i) => ({ name: e.name, at: e.taps || [], color: COLORS[i] }))];
  const plural = (n, one, many) => n ? `${n} ${n === 1 ? one : many}` : '', off = e => e.error === null ? 'Kein einziger Schlag' : [plural(e.missed, 'Schlag vergessen', 'Schläge vergessen'), plural(e.extra, 'Schlag zu viel', 'Schläge zu viel')].filter(Boolean).join(', ') || 'Alle Schläge da';
  $('app').innerHTML = card('rhythm', `<p class="asked">${esc(r.question)}</p><div class="rows">${rows.map((x, i) => `<div class="row"><button type="button" data-play="${i}" aria-label="${esc(x.name)} anhören">▶ <span>${esc(x.name)}</span></button><div class="yarn" style="--c:${x.color}">${grid(q)}${x.at.filter(t => t > -140 && t < p.bars + 200).map(t => knot(q, Math.max(0, Math.min(p.bars, t)), 'own', x.color)).join('')}<b class="needle"></b></div></div>`).join('')}</div>${tips(s, e => e.error === null ? '–' : e.error + ' <small>ms daneben</small>', off)}${nextRow(s)}`); wireNext(s, act);
  let cut = [], anims = []; const stop = () => { cut.forEach(f => f()); cut = []; anims.forEach(a => a.cancel()); anims = []; };
  function play(i) { stop(); audio.unlock(); for (const t of rows[i].at) cut.push(audio.drum(q.sound, Math.max(0, t) + 60)); const n = $('app').querySelectorAll('.row .needle')[i]; anims.push(n.animate([{ left: 0, opacity: 1 }, { left: '100%', opacity: 1 }], { duration: p.bars, delay: 60 })); }
  $('app').querySelectorAll('[data-play]').forEach(b => b.onclick = () => play(Number(b.dataset.play)));
  sounding({ destroy: stop, syncStudio() {} }); later(done, 500);
}

// ---------- Klorollen-Curling ----------
let aim = { round: 0, angle: 0, spin: 0 };
export function curlingView(s, act) {
  const d = s.desk, mine = d.stage === 'aim' && d.turn === s.me, last = d.last, extra = d.stage === 'aim' ? d.turn : last.by; if (aim.round !== s.round) aim = { round: s.round, angle: 0, spin: 0 };
  const rolls = i => `<span class="rolls" aria-label="noch ${d.left[i]} Rollen">${Array.from({ length: 3 }, (_, n) => `<i class="${n < d.left[i] ? 'on' : ''}"></i>`).join('')}</span>`, lead = d.standing.by;
  const note = d.stage === 'slide' ? last.skipped ? `${nameOf(s, last.by)} hat gepennt. Rolle futsch.` : `${nameOf(s, last.by)} schiebt!` : mine ? 'Zielen, dann halten und im richtigen Moment loslassen.' : `${rivalOf(s)} zielt.`;
  $('app').innerHTML = card('curling', `${duelHead(s, rolls(0), rolls(1))}<div class="rink-box"><canvas id="rink" ${mine ? 'tabindex="0"' : ''} aria-label="Bahn ${esc(d.name)}. Ziehen oder Pfeiltasten hoch und runter zum Zielen."></canvas><p class="rink-name">${esc(d.name)}</p></div>
    ${mine ? `<div class="throw"><label class="spin"><span>Drall</span><input type="range" id="spin" min="-1" max="1" step="0.1" value="${aim.spin}"><small id="spinNote"></small></label><div class="gauge" id="gauge" aria-hidden="true"><u></u><i></i></div><button type="button" class="go big" id="throw">Halten zum Schieben</button></div>` : ''}<p class="readback curl-note">${note}${d.stage === 'aim' && lead !== null ? ` <b class="side${lead}">${nameOf(s, lead)} liegt vorn.</b>` : ''}</p>`, 'at-' + d.stage);
  const rink = createRink($('rink'), d.rink, { sound: (n, o) => audio.play(n, o), calm: calm() });
  if (d.stage === 'slide' && !last.skipped) rink.replay(last, () => Date.now() + s.offset - d.since);
  else rink.still(d.rolls, mine ? { by: s.me, ...aim } : { by: extra });
  if (!mine) { sounding({ destroy: rink.destroy, syncStudio() {} }); return; }
  let held = 0, frame = 0, power = 0, gone = false; const paint = () => { rink.still(d.rolls, { by: s.me, ...aim }); $('spinNote').textContent = Math.abs(aim.spin) < .05 ? 'gerade' : aim.spin < 0 ? 'zieht nach oben' : 'zieht nach unten'; };
  const steer = a => { const v = rink.limit(a); if (Math.abs(v - aim.angle) > .012) audio.detent(1 + v, 'detent', .25); aim.angle = v; paint(); };
  // Die Kraft pendelt: Wer zu lange hält, fängt wieder unten an.
  const swing = () => { const t = (performance.now() - held) / 1650 % 2; return t < 1 ? t : 2 - t; };
  function run() { if (!held) return; power = swing(); $('gauge').style.setProperty('--p', power.toFixed(3)); if (Date.now() + s.offset > s.deadline - 260) return release(); frame = requestAnimationFrame(run); }
  function press() { if (held || gone || paused) return; audio.unlock(); held = performance.now(); $('throw').textContent = 'Loslassen!'; $('throw').classList.add('held'); run(); }
  function release() { if (!held || gone) return; power = swing(); held = 0; gone = true; cancelAnimationFrame(frame); $('throw').disabled = true; $('throw').textContent = 'Und ab!'; audio.play('whoosh', { gain: .5 }); move(s, act, 'throw', { angle: aim.angle, power, spin: aim.spin }); }
  let paused = Boolean(s.frozen); const drop = () => { held = 0; cancelAnimationFrame(frame); if ($('throw') && !gone) { $('throw').textContent = 'Halten zum Schieben'; $('throw').classList.remove('held'); $('gauge').style.setProperty('--p', 0); } };
  const c = $('rink'); let drag = false; c.onpointerdown = e => { drag = true; c.setPointerCapture(e.pointerId); steer(rink.angleAt(e)); }; c.onpointermove = e => { if (drag) steer(rink.angleAt(e)); }; c.onpointerup = c.onpointercancel = () => { drag = false; };
  $('spin').oninput = e => { aim.spin = Number(e.target.value); audio.detent(1.2, 'detent', .3); paint(); };
  $('throw').onpointerdown = e => { e.preventDefault(); $('throw').setPointerCapture(e.pointerId); press(); }; $('throw').onpointerup = release; $('throw').onpointercancel = drop; $('throw').oncontextmenu = e => e.preventDefault();
  const key = e => { if (e.ctrlKey || e.altKey || e.metaKey) return; const k = e.code; if (k === 'Space') { e.preventDefault(); if (e.type === 'keyup') release(); else if (!e.repeat) press(); return; } if (e.type === 'keyup' || document.activeElement === $('spin')) return; if (k === 'ArrowUp' || k === 'KeyW') steer(aim.angle - .01); else if (k === 'ArrowDown' || k === 'KeyS') steer(aim.angle + .01); else if (k === 'ArrowLeft' || k === 'ArrowRight') { aim.spin = Math.max(-1, Math.min(1, Math.round((aim.spin + (k === 'ArrowLeft' ? -.1 : .1)) * 10) / 10)); $('spin').value = aim.spin; paint(); } else return; e.preventDefault(); };
  addEventListener('keydown', key); addEventListener('keyup', key); addEventListener('blur', drop); paint();
  sounding({ syncStudio(n) { paused = Boolean(n.frozen); s = { ...s, deadline: n.deadline, offset: n.offset }; if (paused) drop(); }, destroy() { cancelAnimationFrame(frame); rink.destroy(); removeEventListener('keydown', key); removeEventListener('keyup', key); removeEventListener('blur', drop); } });
}
export function drawResult(s) { const c = $('rink'); if (!c) return; const rink = createRink(c, s.result.rink, { calm: true }); rink.still(s.result.rolls, null, true); sounding({ destroy: rink.destroy, syncStudio() {} }); }
