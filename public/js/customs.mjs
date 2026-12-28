/* Zoll!: Einer packt und lügt, der andere fragt, lässt Dackel Uwe schnüffeln und entscheidet. */
import { $, esc } from './ui.mjs';
import { card, duelHead, later, calm, sounding } from './games.mjs';
import { ware } from './customs-art.mjs';
import * as audio from './audio.mjs';

const LEVEL = ['Harmlos', 'Dreist', 'Dreister', 'Unverschämt'], points = n => n === 1 ? '1 Punkt' : n + ' Punkte';
/* Wann beim Auflösen was passiert, in Millisekunden. */
export const SEARCH = { open: 1500, sum: 2500 };
const uwe = `<svg viewBox="0 0 200 120" aria-hidden="true"><g class="uwe-tail"><path d="M24 58C10 50 6 36 12 24" fill="none" stroke="#7a4326" stroke-width="9" stroke-linecap="round"/></g><path d="M46 78v28M62 80v26M124 80v26M140 78v28" stroke="#7a4326" stroke-width="13" stroke-linecap="round"/><rect x="18" y="46" width="138" height="42" rx="21" fill="#8f5230"/><path d="M52 47v40M76 46v42M100 46v42" stroke="#d95c3c" stroke-width="7" opacity=".9"/><g class="uwe-head"><path d="M136 60c-6-26 8-40 24-38 12 1 16 9 18 17l18 6c5 2 5 12-1 14-14 4-30 8-59 1z" fill="#8f5230"/><circle cx="195" cy="47" r="6" fill="#33292b"/><circle cx="166" cy="36" r="3.600" fill="#33292b"/><path d="M148 24c-14 2-18 22-12 38 3 8 14 6 15-3 1-12 6-20 3-31z" fill="#63361d"/><path d="M176 58c5 2 10 1 15-3" fill="none" stroke="#33292b" stroke-width="3" stroke-linecap="round"/></g><path d="M132 62l14 14" stroke="#edae48" stroke-width="8" stroke-linecap="round"/></svg>`;
const suitcase = (art = '') => `<div class="case" id="case"><div class="case-lid"><i></i></div><div class="case-in" aria-hidden="true">${Array.from({ length: 9 }, (_, i) => `<i style="--x:${(i - 4) * 9}%;--r:${i * 47 % 90 - 45}deg;--h:${(i * 7 % 5) * 9 + 40}%;--c:${['#d95c3c', '#edae48', '#4287b9', '#7fb35a', '#ef9ab0'][i % 5]}"></i>`).join('')}<div class="case-ware">${art}</div></div><div class="case-front"><u></u><b>PI</b><em>ZIEMLICH<br>HARMLOS</em><s></s></div></div>`;
const belt = inner => `<div class="belt-box"><div class="lamp" aria-hidden="true"><i></i><i></i></div><p class="belt-sign">ZOLL</p>${inner}<div class="belt" aria-hidden="true"></div></div>`;
const goodsList = (d, pickable) => `<div class="goods ${pickable ? 'pickable' : ''}">${d.goods.map((g, i) => `<${pickable ? `button type="button" data-pack="${i}" data-key="${i + 1}"` : 'div'} class="good v${g.value}">${ware(g.art)}<span><b>${esc(g.name)}</b><small>${pickable && !g.value ? 'Harmlos: 2 Punkte, wenn er aufgerissen wird' : `${LEVEL[g.value]}${g.value ? ': ' + points(g.value) : ''}`}</small></span></${pickable ? 'button' : 'div'}>`).join('')}</div>`;
let typed = { id: '', text: '' };

export function customsView(s, act) {
  const d = s.desk, me = s.me, thief = d.turn === me, rival = esc(s.players[1 - me].name), app = $('app'); let now = s, sig = '', heard = 0, sniffed = d.dog;
  const send = (move, data = {}) => act('play', { move, index: d.index, round: now.round, ...data });
  const head = `${duelHead(s, `<b class="tally">${d.wins[0] - (d.gain?.[0] || 0)}</b>`, `<b class="tally">${d.wins[1] - (d.gain?.[1] || 0)}</b>`)}<div class="trip"><p>${thief ? 'Du schmuggelst' : 'Du bist der Zoll'}</p><h1>${esc(d.trip)}</h1></div>`;
  if (d.stage === 'pack') {
    app.innerHTML = card('customs', head + (thief ? `<p class="customs-lead">Pack genau eine Sache ein. ${rival} sieht nicht, was du nimmst. Je dreister die Ware, desto eher bellt Dackel Uwe.</p>${goodsList(d, true)}` : `${belt(suitcase())}<p class="customs-lead center">${rival} packt gerade. Eins davon landet im Koffer:</p>${goodsList(d, false)}`), 'at-pack');
    app.querySelectorAll('[data-pack]').forEach(b => b.onclick = () => { app.querySelectorAll('[data-pack]').forEach(x => { x.disabled = true; }); b.classList.add('mine'); audio.playClips(['g-reissverschluss'], { gain: .7 }).then(h => h && setTimeout(h.stop, 1500)); send('pack', { number: Number(b.dataset.pack) }); later(() => app.querySelectorAll('[data-pack]').forEach(x => { x.disabled = false; }), 2500); });
    sounding({ syncStudio() {}, destroy() {} }); return;
  }
  if (d.stage === 'open') return openView(s, head);
  app.innerHTML = card('customs', `${head}<div class="customs-grid"><div>${belt(`${suitcase()}<div class="uwe" id="uwe">${uwe}<b id="uweSays"></b></div>`)}${thief ? `<div class="secret">${ware(d.goods[d.pick].art)}<p>Im Koffer: <b>${esc(d.goods[d.pick].name)}</b></p></div>` : `<details class="wanted"><summary>Das kann drin sein</summary>${goodsList(d, false)}</details>`}</div><div class="talk-side"><ol class="talk" id="talk" aria-live="polite"></ol><div id="ctrl"></div></div></div>`, 'at-check');
  if (!thief && innerWidth > 820) app.querySelector('.wanted').open = true;
  const field = (id, label, button) => `<form class="say-form" id="${id}" autocomplete="off"><input id="field" maxlength="90" aria-label="${label}" placeholder="${label}" value="${esc(typed.text)}"><button class="go plain">${button}</button></form>`;
  const wireForm = (id, move) => { const f = $(id); if (!f) return; $('field').oninput = e => { typed.text = e.target.value; audio.detent(.9 + Math.random() * .4, 'tock', .14); }; f.onsubmit = e => { e.preventDefault(); if ($('field').value.trim()) { send(move, { text: $('field').value }); } }; if (matchMedia('(pointer:fine)').matches && thief) $('field').focus({ preventScroll: true }); };
  function paint(n) {
    if (n.desk?.kind !== 'customs' || n.desk.stage !== 'check' || n.desk.index !== d.index) return; now = n; const q = n.desk, open = q.asked.at(-1)?.a === null, spoken = q.asked.length * 2 - (open ? 1 : 0), next = [spoken, q.dog, Boolean(n.frozen)].join(); if (next === sig) return; sig = next;
    const box = $('uwe'); if (q.dog !== null) { box.className = 'uwe there ' + (q.dog ? 'bark' : 'calm'); $('uweSays').textContent = q.dog ? 'WAU!' : 'Gähn.'; if (sniffed === null) { sniffed = q.dog; } }
    $('talk').innerHTML = q.asked.length ? q.asked.map(x => `<li class="cop side${1 - q.turn}">${esc(x.q)}</li><li class="thief side${q.turn} ${x.a === null ? 'dots' : ''}">${x.a === null ? '<i></i><i></i><i></i>' : esc(x.a)}</li>`).join('') : `<li class="hush">${thief ? `${rival} mustert deinen Koffer. Ruhig bleiben.` : `${rival} schaut unschuldig. Zu unschuldig?`}</li>`;
    if (spoken > heard && heard) audio.play('flip', { gain: .45 }); heard = spoken || 1; const id = d.index + ':' + spoken; if (typed.id !== id) typed = { id, text: '' };
    if (thief) $('ctrl').innerHTML = q.say ? `<p class="customs-lead">Rede dich raus:</p><div class="lines">${q.say.map((x, i) => `<button type="button" data-line="${i}" data-key="${i + 1}">${esc(x)}</button>`).join('')}</div>${field('sayForm', 'Oder erfinde was Eigenes', 'Sagen')}` : `<p class="waiting">${q.asked.length ? `Glaubt ${rival} dir das?` : 'Gleich kommen die Fragen. Oder die Schere.'}</p>`;
    else {
      const left = q.limit - q.asked.length;
      $('ctrl').innerHTML = `${open ? '<p class="waiting">Warte auf die Ausrede. Entscheiden darfst du trotzdem jederzeit.</p>' : left ? `<p class="customs-lead">Noch ${left === 1 ? 'eine Frage' : left + ' Fragen'} frei:</p><div class="lines">${q.ask.map((x, i) => `<button type="button" data-line="${i}">${esc(x)}</button>`).join('')}</div>${field('askForm', 'Oder frag selbst was', 'Fragen')}` : '<p class="waiting">Genug gefragt. Was sagt der Bauch?</p>'}<button type="button" class="dog-btn" id="dog" ${q.dog === null ? '' : 'disabled'}><b>${q.dog === null ? 'Dackel Uwe holen' : q.dog ? 'Uwe bellt!' : 'Uwe gähnt.'}</b><small>${q.dog === null ? 'Riecht viel, aber nicht alles' : q.dog ? 'Verdächtig. Oder er hat Hunger.' : 'Nichts gerochen. Oder Schnupfen.'}</small></button><div class="judge"><button type="button" class="go wave" id="wave">Durchwinken</button><button type="button" class="go tear" id="tear">Aufreißen!</button></div>`;
      $('dog').onclick = () => { $('dog').disabled = true; send('dog'); }; for (const [id, move] of [['wave', 'wave'], ['tear', 'open']]) $(id).onclick = () => { $('wave').disabled = $('tear').disabled = true; send(move); later(() => { if ($('wave')) $('wave').disabled = $('tear').disabled = false; }, 2000); };
    }
    app.querySelectorAll('[data-line]').forEach(b => b.onclick = () => { app.querySelectorAll('[data-line]').forEach(x => { x.disabled = true; }); send(thief ? 'say' : 'ask', { number: Number(b.dataset.line) }); later(() => app.querySelectorAll('[data-line]').forEach(x => { x.disabled = false; }), 2000); });
    wireForm('sayForm', 'say'); wireForm('askForm', 'ask'); if (n.frozen) $('ctrl').querySelectorAll('button,input').forEach(x => { x.disabled = true; });
  }
  paint(s); sounding({ syncStudio: paint, destroy() {} });
}
/* Auflösung: Der Koffer springt auf oder rollt davon, dann sehen beide, was drin war. */
function openView(s, head) {
  const d = s.desk, l = d.last, g = d.goods[l.pick], thief = esc(s.players[d.turn].name), cop = esc(s.players[1 - d.turn].name), app = $('app'), winner = d.gain[0] ? 0 : 1;
  const [title, text] = l.opened ? l.value ? ['Erwischt!', `${cop} hat den richtigen Riecher.`] : ['Alles harmlos!', `${thief} bekommt Schmerzensgeld für den Koffer.`] : l.value ? [l.slept ? 'Zoll eingeschlafen!' : 'Durchgeschmuggelt!', `${thief} spaziert damit einfach raus.`] : ['Alles sauber.', `${cop} hatte ein gutes Gefühl.`];
  app.innerHTML = card('customs', `${head}${belt(suitcase(ware(g.art)))}<div class="search-sum side${winner}" id="searchSum"><div><h2>${title}</h2><p>Im Koffer: <b>${esc(g.name)}</b></p><p>${text}</p></div><strong>+${d.gain[winner]}<small>${esc(s.players[winner].name)}</small></strong></div>`, 'at-open ' + (l.opened ? 'torn' : 'waved'));
  const gone = Math.max(0, s.now - d.since), at = (ms, fn) => calm() || ms <= gone ? fn() : later(fn, ms - gone);
  at(SEARCH.open, () => $('case')?.classList.add('burst')); at(SEARCH.sum, () => { $('searchSum')?.classList.add('on'); app.querySelectorAll('.tally').forEach((t, i) => { t.textContent = d.wins[i]; }); const el = $('searchSum'); if (el && el.getBoundingClientRect().bottom > innerHeight) el.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'end' }); });
  sounding({ syncStudio() {}, destroy() {} });
}
