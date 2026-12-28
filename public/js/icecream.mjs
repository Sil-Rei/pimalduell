/* Törken Tücke auf dem Bildschirm des Opfers: Alle Texte sind kurz auf Türkisch, und das Eis am langen Spieß weicht dreimal aus, bevor man es bekommt. */
import { $ } from './ui.mjs';
import * as audio from './audio.mjs';
const rnd = (a, b) => a + Math.random() * (b - a), calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- Texte ----------
const WORDS = { frage: 'Soru', spiel: 'Oyun', einspruch: 'İtiraz', verlassen: 'Çıkış', einloggen: 'Gönder', bereit: 'Hazır', weiter: 'Devam', pause: 'Mola', emotes: 'Hareketler', einwickeln: 'Sar', eis: 'Külah', rot: 'Kırmızı', blau: 'Mavi', ja: 'Evet', nein: 'Hayır', fertig: 'Bitti', punkte: 'Puan', senden: 'Gönder', bieten: 'Artır', passen: 'Pas', stimmt: 'Doğru', gelogen: 'Yalan', wahr: 'Doğru', falsch: 'Yanlış' };
/* Echtes Türkisch, alles rund ums Eis. Genommen wird, was von der Länge her passt. */
const PHRASES = ['Al!', 'Yok!', 'Hop!', 'Buyur!', 'Vişne', 'Limon', 'Çilek', 'Külah', 'Haydi!', 'Fıstık', 'Kaymak', 'Tamam', 'Az kaldı!', 'Eriyor!', 'Bir top daha', 'Yakala bakalım!', 'Bir daha dene!', 'Al, al, alamadın!', 'Sakin ol şampiyon.', 'Dikkat et, eriyor!', 'Dondurma hazır, sen değilsin.', 'Şimdi oldu, şimdi olmadı.', 'Külahı tut, dondurmayı unut.', 'Elini uzat, al dondurmanı! Hop, yine olmadı!', 'Maraş dondurması sabırla yenir.', 'Bugün hava sıcak, dondurma soğuk, sen yavaşsın.', 'Bir top vişne, bir top fıstık. Peki parayı kim ödeyecek?', 'Soruyu anladın mı? Ben de anlamadım. Gel, dondurma ye.', 'Külah bende, dondurma sende. Yoksa tam tersi mi?', 'Acele etme kardeşim, dondurma kaçmaz. Kaçarsa da ben yakalarım.', 'Hoş geldin, sefa geldin! Önce dondurma, sonra soru. Belki önce bir külah daha, sonra yine dondurma.'].sort((a, b) => a.length - b.length);
/* Derselbe Text ergibt immer dieselbe Übersetzung, sonst würde es bei jeder Aktualisierung flackern. */
function turkish(text) {
  const core = text.trim(), word = WORDS[core.toLowerCase().replace(/[^a-zäöüß]/g, '')]; if (word) return text.replace(core, () => word);
  let h = 7; for (const c of core) h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0; const fits = PHRASES.filter(p => p.length <= Math.max(4, core.length * 1.12)), best = fits.slice(-Math.max(2, Math.ceil(fits.length * .22)));
  return text.replace(core, () => best[h % best.length]);
}
const mine = new Map(), PLACES = () => [$('app'), document.querySelector('.controls')]; let watcher = null;
function turn(node) { const now = node.nodeValue, old = mine.get(node); if (old?.shown === now || !/\p{L}{2}/u.test(now)) return; const shown = turkish(now); mine.set(node, { real: now, shown }); node.nodeValue = shown; }
function sweep(root) {
  if (root.nodeType === 3) return turn(root); if (root.nodeType !== 1) return;
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, n => n.parentElement.closest('script,style') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT); while (walk.nextNode()) turn(walk.currentNode);
  for (const x of [root, ...root.querySelectorAll('[placeholder]')]) if (x.placeholder && !mine.has(x)) { const real = x.placeholder, shown = turkish(real); mine.set(x, { real, shown }); x.placeholder = shown; }
}
function translate() {
  if (watcher) return; watcher = new MutationObserver(list => { for (const m of list) if (m.type === 'characterData') turn(m.target); else m.addedNodes.forEach(sweep); });
  for (const p of PLACES()) if (p) { p.lang = 'tr'; sweep(p); watcher.observe(p, { childList: true, characterData: true, subtree: true }); }
}
function restore() {
  if (!watcher) return; watcher.disconnect(); watcher = null; for (const p of PLACES()) p?.removeAttribute('lang');
  for (const [n, { real, shown }] of mine) if (n.nodeType === 3) { if (n.nodeValue === shown) n.nodeValue = real; } else if (n.placeholder === shown) n.placeholder = real; mine.clear();
}

// ---------- Tüte am Spieß ----------
const dots = (x, y, r, c) => Array.from({ length: 9 }, (_, i) => `<circle cx="${(x + Math.cos(i * 2.4) * r * Math.sqrt(i / 9) * .86).toFixed(1)}" cy="${(y + Math.sin(i * 2.4) * r * Math.sqrt(i / 9) * .86).toFixed(1)}" r="${(r * .13).toFixed(1)}" fill="${c}" opacity=".32"/>`).join('');
const WAFER = `<path d="M34 92h72L74 196q-4 9-8 0z" fill="#e2a45a"/><path d="m44 92 34 78M62 92l24 54M80 92l14 28M96 92l-34 78M78 92l-24 54M60 92l-14 28" stroke="#b8763a" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M34 92h72l-4 14H38z" fill="#c98744" opacity=".45"/><rect x="27" y="80" width="86" height="17" rx="8.500" fill="#f0bd72"/><path d="M33 85h74" stroke="#fff" stroke-opacity=".5" stroke-width="3" stroke-linecap="round" stroke-dasharray="8 7"/>`;
const SCOOPS = `<g class="scoops"><circle cx="49" cy="62" r="27" fill="#9ccb6a"/>${dots(49, 62, 27, '#4f7a34')}<circle cx="91" cy="62" r="27" fill="#fff4e0"/>${dots(91, 62, 27, '#c9a878')}<path d="M36 78q-3 24 6 26t7-20M84 80q0 18 8 18t7-20" fill="#9ccb6a"/><path d="M82 78q0 20 9 20t8-22" fill="#fff4e0"/><circle cx="70" cy="33" r="29" fill="#d23a5c"/>${dots(70, 33, 29, '#7e1830')}<path d="M58 54q1 18 9 18t7-18" fill="#d23a5c"/><ellipse cx="59" cy="21" rx="9" ry="6" fill="#fff" opacity=".45" transform="rotate(-32 59 21)"/><path d="M74 3q4-11 15-12" stroke="#4f7a34" stroke-width="3.500" fill="none" stroke-linecap="round"/><circle cx="73" cy="6" r="9" fill="#c01f2e"/><circle cx="70" cy="3" r="2.500" fill="#fff" opacity=".7"/></g>`;
const SHOUTS = ['Hop!', 'Boş külah!', 'Yok, yok!'];
let live = null;
export const iceOn = () => Boolean(live && !live.gone);
/* quiet: keine Stimmen, weil gerade das Gehör zählt. say(gruppe) lässt Joachim Jürgen reden, free() meldet das gefangene Eis. */
export function iceScreen({ quiet, say, free }) {
  if (live) return; const el = document.createElement('div'), still = calm(), me = live = { gone: false }, focused = document.activeElement; focused?.blur?.(); el.id = 'iceScreen';
  el.innerHTML = `<div class="ice-rod" aria-hidden="true"></div><div class="ice-cone" aria-hidden="true"><svg viewBox="0 -14 140 220">${WAFER}${SCOOPS}</svg></div><p role="alert"><b>Törken Tücke!</b><span>Schnapp dir dein Eis</span></p>`; document.body.append(el); translate();
  const rod = el.querySelector('.ice-rod'), cone = el.querySelector('.ice-cone'), size = Math.max(96, Math.min(innerWidth, innerHeight) * .21), box = () => ({ w: innerWidth, h: innerHeight }); cone.style.width = size + 'px';
  let x = innerWidth / 2, y = -size, vx = 0, vy = 0, goal = [innerWidth / 2, innerHeight * .46], tilt = 0, flip = 0, spin = 0, grabs = 0, ready = performance.now() + 380, last = performance.now(), frame = 0;
  const draw = now => {
    const dt = Math.min(.033, (now - last) / 1000), { w } = box(); last = now; for (let n = 0; n < 2; n++) { const h = dt / 2; vx += ((goal[0] - x) * 190 - vx * 17) * h; vy += ((goal[1] - y) * 190 - vy * 17) * h; x += vx * h; y += vy * h; }
    if (still) [x, y] = goal; spin += (flip - spin) * (1 - Math.exp(-dt * 13)); tilt += (Math.max(-38, Math.min(38, vx * .03)) - tilt) * (1 - Math.exp(-dt * 11)); const sway = still ? 0 : Math.sin(now / 260) * 5, px = w * .5 + (x - w * .5) * .25, py = -30, dx = x - px, dy = y - size * .5 - py;
    cone.style.transform = `translate(${x - size / 2}px,${y - size * .78}px) rotate(${tilt + sway + spin}deg)`; rod.style.transform = `translate(${px - 7}px,${py}px) rotate(${-Math.atan2(dx, dy) * 180 / Math.PI}deg)`; rod.style.height = Math.max(0, Math.hypot(dx, dy) + size * .3) + 'px'; if (!me.done) frame = requestAnimationFrame(draw);
  }; draw(last);
  const shout = text => { const b = document.createElement('b'); b.className = 'ice-shout'; b.lang = 'tr'; b.textContent = text; b.style.left = Math.max(90, Math.min(innerWidth - 90, x)) + 'px'; b.style.top = Math.max(70, y - size * .5) + 'px'; b.style.setProperty('--r', rnd(-11, 11) + 'deg'); el.append(b); setTimeout(() => b.remove(), 1000); };
  /* Weit weg vom alten Platz, aber immer ganz im Bild */
  const away = () => { const { w, h } = box(), m = size * .75; let best = goal, far = 0; for (let i = 0; i < 8; i++) { const p = [rnd(m, w - m), rnd(h * .26, h - m)], d = Math.hypot(p[0] - x, (p[1] - y) * 1.3); if (d > far) { far = d; best = p; } } goal = best; };
  function grab() {
    const now = performance.now(); if (me.gone || now < ready) return; grabs++; ready = now + 520;
    if (grabs > 3) { shout('Afiyet olsun!'); if (!quiet) say('ice-done'); audio.play('right', { gain: .6 }); free(); return drop(true); }
    // Erst weg, dann nur die leere Waffel in der Hand, dann einmal kopfüber
    audio.play('whoosh', { gain: .7, rate: 1 + grabs * .15 }); shout(SHOUTS[grabs - 1]); cone.classList.toggle('empty', grabs === 2); if (grabs === 2) { ready = now + 760; setTimeout(() => { cone.classList.remove('empty'); if (!me.gone) { flip += 360; away(); } }, 420); } else { flip += grabs === 3 ? 540 : 360; away(); }
    if (!quiet && grabs !== 2) say('ice-pull'); if (grabs === 2) audio.play('laugh', { gain: .55 });
  }
  el.onpointerdown = e => { e.preventDefault(); if (Math.hypot(e.clientX - x, e.clientY - (y - size * .1)) < size * .85) grab(); };
  // Mit Tasten geht es auch: Jeder Anschlag ist ein Griff nach dem Eis.
  const key = e => { if (!$('veto').hidden || !$('pause').hidden || e.ctrlKey || e.metaKey || e.altKey || /^(F\d+|Tab|Escape)$/.test(e.key)) return; e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) grab(); };
  addEventListener('keydown', key, true);
  function drop(caught) {
    if (me.gone) return; me.gone = true; removeEventListener('keydown', key, true); restore(); el.classList.add(caught ? 'caught' : 'melted'); if (caught) { flip += 180; goal = [innerWidth / 2, innerHeight * .5]; rod.remove(); } else goal = [x, innerHeight + size * 2];
    if (focused?.isConnected && !focused.disabled && matchMedia('(pointer:fine)').matches) focused.focus?.({ preventScroll: true }); setTimeout(() => { me.done = true; cancelAnimationFrame(frame); el.remove(); if (live === me) live = null; }, still ? 0 : 760);
  }
  me.drop = drop;
}
export const endIce = () => live?.drop(false);
