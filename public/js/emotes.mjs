/* Emotes: Auswahlmenü, Blase unter der Kopfzeile und der passende Krach. Wie die Figur turnt, steht in studio/emotes.mjs. */
import { $, esc } from './ui.mjs';
import * as audio from './audio.mjs';
const noise = (name, at = 0, gain = .6, rate = 1) => [at, () => { audio.play(name, { gain, rate }); }], tape = (key, at = 0, gain = .7) => [at, async until => { const h = await audio.playClips([key], { gain }); if (h) setTimeout(h.stop, Math.max(0, until - performance.now())); }], hit = (kind, at, gain = .8) => [at, () => audio.drum(kind, 0, { gain })];
/* id, Name, Länge in Sekunden, Geräusche mit Startzeit */
export const EMOTES = [
  ['six', 'Six Seven', 3.8, [noise('cheer', .1, .4)]],
  ['roll', 'Klorollen-Zirkus', 4.4, [tape('g-klorolle', .1), noise('applause', 2.6, .4)]],
  ['beer', 'Prost!', 4.4, [tape('g-bierdose', 0), tape('g-ruelpser', 3, .9)]],
  ['sleep', 'Gähn', 4.8, [tape('g-schnarchen', .5), noise('gasp', 3.75, .6)]],
  ['barf', 'Mir wird schlecht', 4.4, [tape('g-gurgeln', .9), noise('splat', 1.25, .5), noise('aww', 2.9, .4)]],
  ['inge', 'Gruß von Oma Inge', 3.8, [hit('knock', .32), hit('knock', 1.27), noise('gasp', .5, .55), noise('laugh', 1.6, .5)]],
  ['dab', 'Dab', 3.4, [noise('whoosh', .05, .5), hit('stomp', .2), noise('whoosh', 1.35, .5, 1.1), hit('stomp', 1.52), noise('whoosh', 2.35, .5, 1.2), hit('stomp', 2.52)]],
  ['floss', 'Floss', 4.6, Array.from({ length: 15 }, (_, i) => hit(i % 4 === 2 ? 'clap' : i % 2 ? 'wood' : 'stomp', i * .302, i % 2 ? .45 : .7))],
  ['chicken', 'Feiges Huhn', 4.2, [tape('g-truthahn', .1), noise('laugh', 2, .4)]],
  ['violin', 'Kleinste Geige der Welt', 4.6, [tape('g-geige', .1), noise('aww', 2.4, .4)]],
  ['flex', 'Muckis', 4.2, [tape('g-loewe', .1, .6), noise('cheer', 1.8, .35)]],
  ['cry', 'Heul doch!', 4.2, [noise('aww', .3, .6), noise('fail', 1.6, .35)]],
];
const byId = new Map(EMOTES.map(e => [e[0], e])), REST = 2600, bubbles = [null, null];
let menu = null, tool = null, freeAt = 0, came = null;

/* Meldet neue Emotes aus dem Spielstand. Beim Wiederkommen ins laufende Spiel bleibt Altes liegen. */
export function react(s, before) {
  if (!tool) return; $('emoteOpen').hidden = false; if (menu && s.me !== menu.me) close();
  if (before) s.players.forEach((p, i) => { if (p.emote && p.emote.n !== (before.players[i]?.emote?.n ?? 0) && byId.has(p.emote.id)) perform(s, i, p.emote.id); });
}
function perform(s, i, id) {
  const [, name, len, sounds] = byId.get(id), until = performance.now() + len * 1000; tool.show().emote(i, id);
  // Wo es aufs Hören ankommt, turnt die Figur stumm
  if (!(s.phase === 'guess' && ['ears', 'dictation', 'rhythm'].includes(s.type))) for (const [at, play] of sounds) setTimeout(() => { if (tool.alive()) play(until); }, at * 1000);
  drop(i); const el = document.createElement('div'); el.className = 'emote-pop side' + i; el.setAttribute('aria-hidden', 'true'); el.innerHTML = `<canvas width="352" height="352"></canvas><b>${esc(name)}</b>`; document.body.append(el); place(el, i);
  tool.show().film(el.firstChild, { i, id }); bubbles[i] = { el, timer: setTimeout(() => { el.classList.add('off'); bubbles[i].timer = setTimeout(() => drop(i), 320); }, len * 1000 - 120) };
}
/* Neben das Namensschild, damit die Figur am Pult frei bleibt. Wo keins hängt oder kein Platz ist, an den Rand */
function place(el, i) { const tag = document.querySelector('#bug:not([hidden]) .side' + i)?.getBoundingClientRect(), w = el.offsetWidth, x = tag ? (i ? tag.right - w * .1 : tag.left - w * .9) : i ? innerWidth - w - 18 : 18, y = tag ? tag.bottom + 14 : $('top').getBoundingClientRect().bottom + 14; el.style.left = Math.min(innerWidth - w - 6, Math.max(6, x)) + 'px'; el.style.top = y + 'px'; }
function drop(i) { const b = bubbles[i]; if (!b) return; clearTimeout(b.timer); tool.show().unfilm(b.el.firstChild); b.el.remove(); bubbles[i] = null; }
export function clear() { close(); drop(0); drop(1); $('emoteOpen').hidden = true; }

function open() {
  const s = tool.state(); if (!s || menu) return; const box = $('emotes'); came = document.activeElement;
  box.innerHTML = `<h2>Zeig’s dem anderen Pult</h2><div class="emote-grid side${s.me}">${EMOTES.map(([id, name]) => `<button type="button" data-emote="${id}"><canvas width="208" height="208" aria-hidden="true"></canvas><span>${esc(name)}</span></button>`).join('')}</div>`;
  box.hidden = false; $('emoteOpen').setAttribute('aria-expanded', 'true'); menu = { me: s.me, films: [...box.querySelectorAll('canvas')] };
  EMOTES.forEach(([id], n) => tool.show().film(menu.films[n], { i: s.me, id, loop: true })); cool(); if (matchMedia('(pointer:fine)').matches) box.querySelector('button').focus({ preventScroll: true });
}
function close(back = false) { if (!menu) return; menu.films.forEach(c => tool.show().unfilm(c)); menu = null; const box = $('emotes'); box.hidden = true; box.innerHTML = ''; $('emoteOpen').setAttribute('aria-expanded', 'false'); if (back && came?.isConnected && came !== document.body && !came.disabled && matchMedia('(pointer:fine)').matches) came.focus({ preventScroll: true }); came = null; }
function cool() { const left = freeAt - Date.now(), b = $('emoteOpen'), box = $('emotes'); for (const el of [b, box]) { el.classList.toggle('cooling', left > 0); if (left > 0) el.style.setProperty('--rest', left + 'ms'); } if (left > 0) setTimeout(cool, left + 20); }
async function send(id) {
  if (Date.now() < freeAt) return; freeAt = Date.now() + REST; cool(); close(true); audio.play('click', { gain: .5 });
  try { await tool.send(id); } catch (e) { if (e.status !== 429) tool.toast(e.message); }
}
/* tools: state(), show(), send(id), toast(text), alive() */
export function setup(tools) {
  tool = tools; const button = $('emoteOpen'), box = $('emotes'), toggle = () => menu ? close(true) : open();
  button.onclick = toggle; box.onclick = e => { const b = e.target.closest('[data-emote]'); if (b) send(b.dataset.emote); };
  $('bug').addEventListener('click', e => { if (e.target.closest('.me')) toggle(); });
  addEventListener('pointerdown', e => { if (menu && !box.contains(e.target) && !button.contains(e.target) && !e.target.closest('#bug .me')) close(); });
  addEventListener('keydown', e => {
    if (menu && e.key === 'Escape') { close(true); return; }
    if (menu && /^Arrow/.test(e.key) && box.contains(document.activeElement)) { const all = [...box.querySelectorAll('button')], row = getComputedStyle(all[0].parentElement).gridTemplateColumns.split(' ').length, d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -row, ArrowDown: row }[e.key]; e.preventDefault(); e.stopPropagation(); all[all.indexOf(document.activeElement) + d]?.focus(); return; }
    if (e.key.toLowerCase() === 'e' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName) && tool.state()) { e.preventDefault(); toggle(); }
  }, true);
}
