/* Tauziehen: Gezogen wird vorn auf der Bühne (studio/pit.mjs), hier unten stehen nur Frage und Knöpfe.
   Startet die 3D-Bühne nicht, gibt es das Seil als gezeichnetes Bild auf der Karte. */
import { $, esc } from './ui.mjs';
import { card, duelHead, later, calm, sounding } from './games.mjs';
import * as audio from './audio.mjs';

const body = `<svg viewBox="0 0 120 150" aria-hidden="true"><path d="M44 96 82 144M40 98 58 146" stroke="#3a4a6a" stroke-width="17" stroke-linecap="round"/><path d="M74 146h20M50 148h20" stroke="#7a4326" stroke-width="11" stroke-linecap="round"/><path d="M14 44C8 60 22 104 42 106c18 0 22-14 16-30L42 34C32 26 18 32 14 44z" fill="var(--c)"/><path d="M17 58c10 4 22 2 32-6M22 76c12 4 24 1 34-6M32 94c10 3 20 1 27-5" fill="none" stroke="#fff6e6" stroke-width="5" stroke-linecap="round" opacity=".85"/><path d="M30 48 98 62M40 58 80 60" stroke="var(--c2)" stroke-width="13" stroke-linecap="round"/><circle cx="100" cy="62" r="9" fill="#f4c49d"/><circle cx="82" cy="60" r="9" fill="#f4c49d"/></svg>`;
const duck = `<svg viewBox="0 0 60 44" aria-hidden="true"><ellipse cx="26" cy="30" rx="22" ry="13" fill="#ffcf2e"/><circle cx="42" cy="15" r="11" fill="#ffcf2e"/><path d="M51 14l9 3-9 5z" fill="#f0642a"/><circle cx="45" cy="12" r="2.200" fill="#33292b"/><path d="M14 26c5 7 13 7 18 1" fill="none" stroke="#e0a62e" stroke-width="3" stroke-linecap="round"/></svg>`;
const puller = i => `<div class="puller side${i}" id="puller${i}"><div class="lean">${body}<i class="face side${i}"></i></div><b class="tug-pop" id="tugPop${i}"></b></div>`;

export function tugView(s, act) {
  const me = s.me, app = $('app'); let asked = '', at = [...s.desk.at], stage = '', wake = 0, slipping = false, reach = s.desk.reach, now = s;
  app.innerHTML = card('tug', `${duelHead(s, '<b class="tally" id="tug0"></b>', '<b class="tally" id="tug1"></b>')}
    <div class="pull" id="pull"><div class="pull-hills" aria-hidden="true"></div><div class="mud" aria-hidden="true"><i></i><i></i><i></i><span>${duck}</span></div><div class="rope" id="rope"><u></u><em aria-hidden="true"></em>${puller(0)}${puller(1)}</div><div class="mud front" aria-hidden="true"></div><p class="pull-sign">${esc(s.desk.title)}</p><div class="splash" id="splash" aria-hidden="true">${Array.from({ length: 16 }, (_, i) => `<i style="--a:${(i / 15 * 160 - 80).toFixed(0)}deg;--d:${(9 + i * 7 % 11)}cqw;--s:${(2 + i * 5 % 4)}cqw"></i>`).join('')}</div></div>
    <div class="tug-low" id="tugLow" aria-live="polite"></div>`);
  const clock = () => Date.now() + now.offset;
  function pop(i, text, bad, big) { if (!document.body.classList.contains('no-stage')) { const p = globalThis.director?.cues.tugPoint?.(i); if (!p) return; const b = document.createElement('b'); b.className = `tug-shout side${i}${bad ? ' bad' : ''}${big ? ' big' : ''}`; b.textContent = text; b.style.left = Math.max(70, Math.min(innerWidth - 70, p.x)) + 'px'; b.style.top = Math.max(130, p.y) + 'px'; document.body.append(b); setTimeout(() => b.remove(), 1100); return; } const el = $('tugPop' + i); el.textContent = text; el.className = 'tug-pop' + (bad ? ' bad' : ''); void el.offsetWidth; el.classList.add('go'); const p = $('puller' + i); p.classList.remove('heave', 'oops'); void p.offsetWidth; p.classList.add(bad ? 'oops' : 'heave'); }
  function answer(k) {
    const b = app.querySelectorAll('.tug-btn'); if (!b.length || b[0].disabled || now.frozen) return; const n = now.desk.n; b.forEach(x => { x.disabled = true; }); b[k].classList.add('mine');
    act('play', { move: 'pull', n, number: k, round: now.round });
    // Kam der Zug nicht an, sind die Knöpfe gleich wieder da.
    later(() => { if (now.desk?.n === n && !slipping) b.forEach(x => { x.disabled = false; x.classList.remove('mine'); }); }, 1500);
  }
  function low(d) {
    const el = $('tugLow');
    if (d.stage === 'ready') { el.innerHTML = `<div class="tug-ready"><h1>Hände ans Seil!</h1><p>Richtige Antwort: Zug für dich. Drei in Folge: Hauruck, doppelt! Falsch: Du rutschst aus.</p></div>`; return; }
    if (d.stage === 'splash') { el.innerHTML = `<div class="tug-ready over"><h1 class="side${d.won}">${esc(now.players[1 - d.won].name)} badet!</h1><p>${esc(now.players[d.won].name)} hat das Seil und trockene Socken.</p></div>`; return; }
    el.innerHTML = `<h1 class="tug-ask">${esc(d.prompt)}</h1><div class="tug-row">${d.options.map((o, i) => `<button type="button" class="tug-btn" data-key="${i + 1}"><kbd>${i ? '→' : '←'}</kbd><span>${esc(o)}</span></button>`).join('')}</div><p class="tug-note" id="tugNote"></p>`;
    el.querySelectorAll('.tug-btn').forEach((b, i) => { b.onpointerdown = e => { if (e.button) return; e.preventDefault(); answer(i); }; b.onclick = () => answer(i); });
  }
  function slip(d) {
    const left = d.slip[me] - clock(), el = $('tugLow'); clearTimeout(wake); slipping = d.stage === 'pull' && left > 40 && !d.last[me]?.right; el.classList.toggle('muddy', slipping); if (!slipping) return;
    el.style.setProperty('--slip', left + 'ms'); el.dataset.oops = `Ausgerutscht! Richtig: ${d.last[me].answer}`; el.querySelectorAll('.tug-btn').forEach(b => { b.disabled = true; });
    wake = setTimeout(() => { slipping = false; if (!el.isConnected) return; el.classList.remove('muddy'); el.querySelectorAll('.tug-btn').forEach(b => { b.disabled = false; }); }, left);
  }
  function paint(n) {
    if (n.desk?.kind !== 'tug') return; now = n; const d = n.desk, box = $('pull'), id = d.stage + ':' + d.n + (d.stage === 'pull' ? '' : 'x');
    box.style.setProperty('--pos', d.pos); box.style.setProperty('--grow', d.start - d.reach); box.classList.toggle('near', d.stage === 'pull' && Math.abs(d.pos) >= d.reach - 2);
    if (stage !== d.stage) { stage = d.stage; box.dataset.stage = stage; if (stage === 'splash') { $('puller' + (1 - d.won)).classList.add('down'); $('puller' + d.won).classList.add('yay'); later(() => $('splash').classList.add('go'), calm() ? 0 : 420); } }
    if (d.reach < reach) { reach = d.reach; box.classList.remove('quake'); void box.offsetWidth; box.classList.add('quake'); }
    [0, 1].forEach(i => {
      $('tug' + i).innerHTML = `${d.right[i]}${d.streak[i] >= 2 ? `<small>${d.streak[i]} am Stück</small>` : ''}`; if (d.at[i] === at[i]) return; at[i] = d.at[i]; const l = d.last[i], mine = i === me; if (!l) return;
      pop(i, l.right ? l.by > 1 ? 'Hauruck!' : '+1' : 'Platsch!', !l.right, l.right && l.by > 1);
      if (l.right) { if (mine) audio.play('right', { gain: .34, rate: 1 + Math.min(6, d.streak[i]) * .05 }); else audio.detent(.8, 'tock', .35); if (l.by > 1) audio.drum('stomp', 0, { gain: .8, pan: i ? .4 : -.4 }); } else if (document.body.classList.contains('no-stage')) audio.play('splat', { gain: mine ? .7 : .3, rate: mine ? .9 : 1.2 });
    });
    if (id !== asked) { asked = id; low(d); }
    slip(d); if ($('tugNote')) $('tugNote').textContent = d.reach === 1 ? 'Ein einziger Zug entscheidet!' : d.reach < d.start ? 'Die Grube wächst!' : d.streak[me] % 3 === 2 ? 'Noch eine richtige, dann gibt es ein Hauruck!' : '';
    if (n.frozen) $('tugLow').querySelectorAll('.tug-btn').forEach(b => { b.disabled = true; }); else if (!slipping && !$('tugLow').querySelector('.mine')) $('tugLow').querySelectorAll('.tug-btn').forEach(b => { b.disabled = false; });
  }
  const key = e => { if (e.ctrlKey || e.altKey || e.metaKey || e.repeat) return; const k = { ArrowLeft: 0, KeyA: 0, ArrowRight: 1, KeyD: 1 }[e.code]; if (k === undefined || now.desk?.stage !== 'pull') return; e.preventDefault(); answer(k); };
  addEventListener('keydown', key); paint(s);
  sounding({ syncStudio: paint, destroy() { clearTimeout(wake); removeEventListener('keydown', key); } });
}
