/* Die drei Joker: Großmaul (Spiel zählt einen Punkt mehr), Klopapier (Bildschirm des anderen Pults einwickeln) und Törken Tücke (icecream.mjs). */
import { $, esc, inWords } from './ui.mjs';
import { icon } from './icons.mjs';
import * as audio from './audio.mjs';
export const JOKERS = {
  double: { name: 'Großmaul', short: 'Ein Spiel zählt einen Punkt mehr, egal wer gewinnt' },
  paper: { name: 'Klopapier', short: 'Bildschirm vom anderen Pult einwickeln. Nachschub gibt es am Rad' },
  ice: { name: 'Törken Tücke', short: 'Das andere Pult liest kurz nur Türkisch und muss sein Eis fangen. Nachschub gibt es am Rad' },
};
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches, rnd = (a, b) => a + Math.random() * (b - a), TAU = Math.PI * 2;

// ---------- Lobby ----------
export const lobbyRow = (s, off) => `<fieldset ${off} class="joker-row"><legend>Joker, für jeden einmal pro Duell</legend><div class="joker-picks">${Object.entries(JOKERS).map(([id, j]) => `<label class="joker-pick"><input type="checkbox" value="${id}" ${s.jokers.includes(id) ? 'checked' : ''}><span>${icon('joker-' + id)}<b>${j.name}</b><small>${j.short}</small></span></label>`).join('')}</div></fieldset>`;
export function wireLobby(root, act) { root.querySelectorAll('.joker-pick input').forEach(x => x.onchange = () => { audio.play('click', { gain: .5 }); act('settings', { jokers: [...root.querySelectorAll('.joker-pick input:checked')].map(i => i.value) }); }); }

// ---------- Ansage ----------
export const pointWords = n => n === 1 ? 'einen Punkt' : inWords(n) + ' Punkte';
let armed = 0;
/* Die Karte bleibt stehen, nur die Joker-Zeile und der Punktestand darauf ändern sich. */
export function patchAnnounce(s, act) {
  const box = $('jokers'); if (s.phase !== 'announce' || !box) return;
  const j = s.joker, me = s.me, sure = armed > Date.now(), name = esc(s.players[1 - me].name);
  const html = [
    j.doubled[1 - me] ? `<p class="joker-set side${1 - me}">${icon('joker-double')}<span><b>${name} reißt die Klappe auf!</b><small>${j.mayDouble ? 'Kontern? Dann kommt noch ein Punkt drauf.' : 'Ein Punkt mehr für den, der gewinnt.'}</small></span></p>` : '',
    j.doubled[me] ? `<p class="joker-set side${me}">${icon('joker-double')}<span><b>Du hast die Klappe aufgerissen!</b><small>Jetzt bitte auch gewinnen.</small></span></p>` : '',
    j.mayDouble ? `<button type="button" class="joker-play ${sure ? 'sure' : ''}" id="double">${icon('joker-double')}<span><b>${sure ? 'Sicher? Noch mal drücken!' : 'Großmaul-Joker setzen'}</b><small>${sure ? 'Verlierst du, freut sich ' + name + '.' : 'Dieses Spiel zählt einen Punkt mehr, egal wer gewinnt.'}</small></span></button>` : '',
  ].join('');
  if (box.dataset.now !== html) {
    const held = document.activeElement?.id === 'double'; box.dataset.now = html; box.innerHTML = html; const b = $('double');
    if (b) { b.onclick = () => { if (armed > Date.now()) { armed = 0; act('joker', { move: 'double', round: s.round }); } else { armed = Date.now() + 3500; audio.play('tick', { gain: .8 }); patchAnnounce(s, act); } }; if (held) b.focus({ preventScroll: true }); }
  }
  const p = $('worth'), worth = pointWords(s.points); if (p && p.textContent !== worth) { p.textContent = worth; p.classList.remove('pop'); void p.offsetWidth; p.classList.add('pop'); }
}

// ---------- Knopf in der Kopfzeile ----------
export function patchButton(s, now) {
  // Hat jemand gerade Papier oder Eis vor der Nase, ist der andere Joker so lange gesperrt. Das Eis kann zwischen zwei Meldungen vom Server schmelzen.
  const melted = s.joker.ice[1 - s.me] && now >= s.joker.ice[1 - s.me];
  for (const [id, may, stock] of [['paper', s.joker.mayPaper, s.joker.rolls[s.me]], ['ice', s.joker.mayIce, s.joker.cones[s.me]]]) { const b = $(id), show = s.phase === 'guess' && s.joker.left[s.me][id]; b.hidden = !show; if (show) b.disabled = !(may || melted) || now < s.joker.from; b.dataset.stock = stock > 1 ? stock : ''; }
}

// ---------- Klopapier auf dem Bildschirm ----------
/* Eine Bahn mit Prägung, Perforation und weichem Schatten, gezeichnet auf ein eigenes Blatt. */
function sheet(length, width) {
  const c = document.createElement('canvas'), pad = 14; c.width = length; c.height = width + pad * 2; const g = c.getContext('2d'); g.translate(0, pad);
  g.shadowColor = 'rgba(60,40,24,.42)'; g.shadowBlur = 11; g.shadowOffsetY = 5; g.fillStyle = '#fffaf0'; g.beginPath(); g.moveTo(0, 0); for (let x = 0; x <= length; x += 26) g.lineTo(x, Math.sin(x * .021) * 1.6 + rnd(-.8, .8)); for (let x = length; x >= 0; x -= 26) g.lineTo(x, width + Math.sin(x * .017) * 1.6 + rnd(-.8, .8)); g.fill(); g.shadowColor = 'transparent';
  const fold = g.createLinearGradient(0, 0, 0, width); fold.addColorStop(0, 'rgba(150,120,84,.26)'); fold.addColorStop(.12, 'rgba(255,255,255,0)'); fold.addColorStop(.55, 'rgba(160,130,95,.09)'); fold.addColorStop(.88, 'rgba(255,255,255,0)'); fold.addColorStop(1, 'rgba(140,110,74,.3)'); g.fillStyle = fold; g.fillRect(0, 0, length, width);
  const step = width / 4.4; for (let y = step * .7, r = 0; y < width - step * .3; y += step, r++) for (let x = r % 2 ? step / 2 : 0; x < length; x += step) { g.strokeStyle = 'rgba(168,136,98,.32)'; g.lineWidth = 1.6; g.beginPath(); const q = step * .19; g.moveTo(x, y + q); g.bezierCurveTo(x - q * 2, y - q * .3, x - q, y - q * 1.6, x, y - q * .5); g.bezierCurveTo(x + q, y - q * 1.6, x + q * 2, y - q * .3, x, y + q); g.stroke(); }
  g.setLineDash([7, 6]); g.strokeStyle = 'rgba(120,92,60,.5)'; g.lineWidth = 2.4; for (let x = width * .6; x < length; x += width * 1.15) { g.beginPath(); g.moveTo(x, 3); g.lineTo(x, width - 3); g.stroke(); }
  return c;
}
let wrap = null;
export const isWrapped = () => Boolean(wrap && !wrap.gone);
export function wrapScreen(free) {
  if (wrap) return; const el = document.createElement('div'), quiet = calm(), W = Math.max(320, innerWidth), H = Math.max(320, innerHeight), COLS = 22, ROWS = Math.max(8, Math.round(COLS * H / W)), brush = Math.max(44, Math.min(W, H) * .085);
  el.id = 'wrap'; el.innerHTML = `<canvas width="${W}" height="${H}"></canvas><i class="wrap-roll" aria-hidden="true">${icon('curling')}</i><p role="alert"><b>Eingewickelt!</b><span>${matchMedia('(pointer:fine)').matches ? 'Wisch dich frei oder hau in die Tasten' : 'Wisch dich frei'}</span></p>`; document.body.append(el);
  const canvas = el.querySelector('canvas'), g = canvas.getContext('2d'), roll = el.querySelector('.wrap-roll'), cells = new Uint8Array(COLS * ROWS), focused = document.activeElement; let left = cells.length, lastRip = 0, last = null, frame = 0; focused?.blur?.();
  const me = wrap = { gone: false };
  // Zwei Lagen, gegeneinander gekippt, damit keine Lücke bleibt
  const n = 8, bw = H / 6.1, len = Math.ceil(Math.hypot(W, H) * 1.12), paper = [sheet(len, bw), sheet(len, bw)], bands = Array.from({ length: n * 2 }, (_, i) => ({ y: (i % n + .1) / (n - 1.1) * H + rnd(-8, 8), tilt: (i < n ? .1 : -.13) + rnd(-.025, .025), back: i % 2, from: i * 46, done: 0 }));
  const lay = (b, to) => { g.save(); g.translate(W / 2, b.y); g.rotate(b.tilt); if (b.back) g.scale(-1, 1); const a = b.done * len, z = to * len; g.beginPath(); g.rect(-len / 2 + a - 1, -bw, z - a + 2, bw * 2); g.clip(); g.drawImage(paper[b.back], -len / 2, -bw / 2 - 14); g.restore(); b.done = to; };
  const began = performance.now(), unroll = now => {
    if (me.gone) return; let busy = false, head = null;
    for (const b of bands) { const to = quiet ? 1 : Math.max(0, Math.min(1, (now - began - b.from) / 300)); if (to > b.done) lay(b, to); if (b.done < 1) { busy = true; if (b.done > 0 && !head) head = b; } }
    if (head) { const d = (head.done - .5) * len * (head.back ? -1 : 1); roll.style.transform = `translate(${W / 2 + Math.cos(head.tilt) * d - bw / 2}px,${head.y + Math.sin(head.tilt) * d - bw / 2}px) rotate(${now}deg)`; roll.style.width = roll.style.height = bw + 'px'; }
    roll.style.opacity = head ? 1 : 0; if (busy) frame = requestAnimationFrame(unroll);
  }; unroll(began);
  /* Reißt ein ausgefranstes Loch. Der Rand bekommt vorher einen Schatten, damit es nach Papier aussieht. */
  const hole = (x, y, r) => { g.beginPath(); for (let i = 0; i <= 16; i++) { const a = i / 16 * TAU, d = r * rnd(.82, 1.12); g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } g.closePath(); };
  const scrap = (x, y) => { if (quiet) return; const s = document.createElement('i'); s.className = 'scrap'; s.style.cssText = `left:${x}px;top:${y}px;--x:${rnd(-120, 120)}px;--r:${rnd(-400, 400)}deg;width:${rnd(18, 46)}px;height:${rnd(14, 34)}px`; el.append(s); setTimeout(() => s.remove(), 1100); };
  function rip(x, y, r = brush) {
    if (me.gone) return; g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(120,92,62,.3)'; hole(x, y + 2, r * 1.1); g.fill(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; hole(x, y, r); g.fill(); g.restore();
    const cw = W / COLS, ch = H / ROWS; for (let q = Math.max(0, Math.floor((y - r) / ch)); q <= Math.min(ROWS - 1, Math.floor((y + r) / ch)); q++) for (let p = Math.max(0, Math.floor((x - r) / cw)); p <= Math.min(COLS - 1, Math.floor((x + r) / cw)); p++) if (!cells[q * COLS + p] && Math.hypot((p + .5) * cw - x, (q + .5) * ch - y) < r) { cells[q * COLS + p] = 1; left--; }
    const now = performance.now(); if (now - lastRip > 85) { lastRip = now; audio.play('flip', { gain: .5, rate: rnd(.8, 1.5) }); scrap(x, y); }
    if (left < cells.length * .4) { free(); drop(); }
  }
  const at = e => [e.clientX * W / innerWidth, e.clientY * H / innerHeight];
  el.onpointerdown = e => { last = at(e); rip(...last); }; el.onpointerup = el.onpointercancel = e => { if (e.pointerType !== 'mouse') last = null; };
  el.onpointermove = e => { for (const p of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) { const [x, y] = at(p); if (!last) { last = [x, y]; continue; } const d = Math.hypot(x - last[0], y - last[1]); if (d < brush * .3) continue; const k = Math.min(24, Math.ceil(d / (brush * .7))), [a, b] = last; for (let i = 1; i <= k; i++) rip(a + (x - a) * i / k, b + (y - b) * i / k); last = [x, y]; } };
  // Tasten gehen nicht ans Spiel, sondern reißen das Papier weg.
  const key = e => { if (!$('veto').hidden || !$('pause').hidden || e.ctrlKey || e.metaKey || e.altKey || /^(F\d+|Tab|Escape)$/.test(e.key)) return; e.preventDefault(); e.stopImmediatePropagation(); if (e.repeat) return; const open = [...cells.keys()].filter(i => !cells[i]), i = open[Math.floor(Math.random() * open.length)]; if (i !== undefined) rip((i % COLS + .5) * W / COLS, (Math.floor(i / COLS) + .5) * H / ROWS, Math.min(W, H) * .2); };
  addEventListener('keydown', key, true);
  function drop() {
    if (me.gone) return; me.gone = true; cancelAnimationFrame(frame); removeEventListener('keydown', key, true); el.classList.add('off'); if (focused?.isConnected && !focused.disabled && matchMedia('(pointer:fine)').matches) focused.focus?.({ preventScroll: true });
    audio.play('whoosh', { gain: .6, rate: .8 }); audio.playClips(['g-klospuelung'], { gain: .55 }).then(h => h && setTimeout(h.stop, 2000)); setTimeout(() => { el.remove(); if (wrap === me) wrap = null; }, quiet ? 0 : 750);
  }
  me.drop = drop;
}
export const unwrapScreen = () => wrap?.drop();
