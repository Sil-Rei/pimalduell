/* Garderobe: Figur umziehen, Teile anprobieren und für Pokale freischalten. Pokale und Kleiderschrank liegen im Browser, was man trägt, kennt auch der Server. */
import { $, esc } from './ui.mjs';
import * as audio from './audio.mjs';
import { SLOTS, TABS, item, price, complete } from '../studio/wardrobe.mjs';
const KEY = 'pmd-closet', CUP = '<svg class="cup" viewBox="0 0 48 48" aria-hidden="true"><path d="M13 9H5c0 10 4 15 11 16M35 9h8c0 10-4 15-11 16" fill="none" stroke="#c98423" stroke-width="4" stroke-linecap="round"/><path d="M12 5h24c0 14-3 23-12 25C15 28 12 19 12 5z" fill="#ffc93c" stroke="#c98423" stroke-width="2.500" stroke-linejoin="round"/><path d="M22 29h4v7h-4z" fill="#c98423"/><path d="M14 43c0-5 4-8 10-8s10 3 10 8z" fill="#ffc93c" stroke="#c98423" stroke-width="2.500" stroke-linejoin="round"/><path d="M17 9c.500 7 2 11 4 14" fill="none" stroke="#fff3b8" stroke-width="3" stroke-linecap="round"/></svg>';
const cups = n => n === 1 ? '1 Pokal' : n + ' Pokale';
const VIEW = { style: 'head', hat: 'head', eyes: 'face', mark: 'face', shirt: 'body', gear: 'body' }, WIDE = new Set(['cape', 'fluegel']);
/* Kaputtes oder Fremdes im Speicher darf nie die Garderobe lahmlegen. */
export function tidy(raw) {
  const v = raw && typeof raw === 'object' ? raw : {}, texts = l => Array.isArray(l) ? l.filter(x => typeof x === 'string') : [];
  return { look: v.look && typeof v.look === 'object' ? complete(v.look) : null, cups: Number.isSafeInteger(v.cups) && v.cups > 0 ? v.cups : 0, total: Number.isSafeInteger(v.total) && v.total > 0 ? v.total : 0, owned: [...new Set(texts(v.owned))].filter(k => item(...k.split(':'))), paid: texts(v.paid).slice(-40) };
}
/* Ein Pokal je gewonnenem Duell, auch wenn die Seite im Finale neu lädt. */
export function reward(box, key) { if (box.paid.includes(key)) return false; box.paid = [...box.paid, key].slice(-40); box.cups++; box.total++; return true; }
export const has = (box, slot, id) => price(slot, id) === 0 || box.owned.includes(slot + ':' + id);
export function buy(box, slot, id) { const cost = price(slot, id); if (has(box, slot, id) || !(cost <= box.cups)) return false; box.cups -= cost; box.owned.push(slot + ':' + id); return true; }

let memory = null, tool = null, menu = null, sending = 0, timer = 0, came = null;
// Vor jeder Änderung frisch lesen, falls die Show in zwei Fenstern läuft
function load() { try { const t = localStorage.getItem(KEY); if (t) return memory = tidy(JSON.parse(t)); } catch {} return memory ||= tidy(null); }
function save(box) { memory = box; try { localStorage.setItem(KEY, JSON.stringify(box)); } catch {} }
export const worn = () => load().look;
const shown = () => menu.trial ? { ...menu.base, [menu.trial[0]]: menu.trial[1] } : menu.base;
/* Solange man sich umzieht oder die Meldung an den Server unterwegs ist, gilt das eigene Spiegelbild. */
export const current = look => menu && menu.touched ? shown() : sending ? memory?.look || look : look;
export const button = () => { const n = load().cups; return `<button type="button" class="go plain closet-open" data-closet>Figur umstylen<span class="cups" aria-label="${cups(n)}">${CUP}${n}</span></button>`; };
export function wire(root) { root.querySelectorAll('[data-closet]').forEach(b => b.onclick = open); }
/* Im Finale: wer gewinnt, bekommt seinen Pokal gutgeschrieben. */
export function prize(s, winner) {
  if (winner !== s.me) return ''; const box = load(); if (reward(box, `${s.code}:${s.duel}`)) save(box);
  return `<p class="cup-prize">${CUP}<span><b>Pokal Nummer ${box.total}!</b> Aus Pappe, aber in der Garderobe was wert.</span></p>`;
}
export function react(s) { if (menu && (s.phase !== 'lobby' && s.phase !== 'finished' || s.me !== menu.me)) close(); }
export function clear() { close(); clearTimeout(timer); timer = 0; sending = 0; }

function open() {
  const s = tool.state(); if (!s || menu) return; const box = load(), el = $('closet'); came = document.activeElement;
  menu = { me: s.me, tab: 0, base: complete(box.look || s.players[s.me].look || tool.show().look(s.me)), trial: null, touched: false, yaw: 0, hop: 0 };
  el.innerHTML = `<div class="closet-card side${s.me}"><header><h2 id="closetHead">Garderobe</h2><span class="cups" id="cupCount"></span><button type="button" class="closet-x" id="closetX" aria-label="Garderobe schließen">×</button></header>
    <div class="closet-mirror"><canvas id="mirror" width="640" height="640" role="img" aria-label="Deine Figur"></canvas><button type="button" class="go plain" id="dice">Überrasch mich</button></div>
    <div class="closet-side"><div class="closet-tabs" role="tablist">${TABS.map(([name], n) => `<button type="button" role="tab" id="ctab${n}" aria-controls="closetBody" data-tab="${n}">${name}</button>`).join('')}</div><div class="closet-body" id="closetBody" role="tabpanel"></div></div>
    <footer id="closetFoot" aria-live="polite"></footer></div>`;
  el.hidden = false; $('app').inert = true; const mirror = $('mirror'); tool.show().film(mirror, { i: s.me }); mirror.dataset.hop = 0;
  let from = null; mirror.onpointerdown = e => { from = e.clientX - menu.yaw * 110; mirror.setPointerCapture(e.pointerId); }; mirror.onpointermove = e => { if (from !== null) mirror.dataset.yaw = menu.yaw = (e.clientX - from) / 110; }; mirror.onpointerup = mirror.onpointercancel = () => { from = null; };
  $('closetX').onclick = () => close(true); $('dice').onclick = roll; el.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { menu.tab = Number(b.dataset.tab); menu.trial = null; if (menu.touched) tool.refresh(); audio.play('click', { gain: .4 }); shelf(); });
  shelf(); if (matchMedia('(pointer:fine)').matches) $('ctab0').focus({ preventScroll: true });
}
function close(back = false) {
  if (!menu) return; const touched = menu.touched; tool.show().thumbsOff(); tool.show().unfilm($('mirror')); menu = null; $('closet').hidden = true; $('closet').innerHTML = ''; $('app').inert = false; if (touched) tool.refresh();
  document.querySelectorAll('[data-closet]').forEach(b => { b.querySelector('.cups').innerHTML = CUP + load().cups; b.querySelector('.cups').setAttribute('aria-label', cups(load().cups)); });
  if (back) (came?.isConnected ? came : document.querySelector('[data-closet]'))?.focus({ preventScroll: true }); came = null;
}
/* Baut das Fach neu auf. Beim Anklicken bleibt es stehen, damit nichts springt. */
function shelf() {
  const body = $('closetBody'), sections = TABS[menu.tab][1]; document.querySelectorAll('.closet-tabs button').forEach((b, n) => b.setAttribute('aria-selected', n === menu.tab)); body.setAttribute('aria-labelledby', 'ctab' + menu.tab);
  body.innerHTML = sections.map(([slot, title]) => `<h3>${title}</h3><div class="closet-grid ${slot === 'skin' || slot === 'hair' ? 'colors' : ''}">${SLOTS[slot].map(([id, name, , color]) => `<button type="button" data-slot="${slot}" data-id="${id}" ${color === undefined ? '' : `style="--dye:${id === 'regenbogen' ? 'conic-gradient(#e5484d,#f28c38,#f6cf45,#5cb85c,#3f8fd6,#9b5bc4,#e5484d)' : '#' + color.toString(16).padStart(6, '0')}" title="${esc(name)}"`}>${color === undefined ? `<canvas width="176" height="176" aria-hidden="true"></canvas><span>${esc(name)}</span>` : `<i></i><span class="sr">${esc(name)}</span>`}<em></em></button>`).join('')}</div>`).join('');
  body.scrollTop = 0; body.querySelectorAll('[data-slot]').forEach(b => b.onclick = () => choose(b.dataset.slot, b.dataset.id)); shoot(); paint();
}
function shoot() {
  tool.show().thumbsOff(); $('closetBody').querySelectorAll('canvas').forEach(c => { const { slot, id } = c.parentElement.dataset, ids = { ...menu.base, [slot]: id }; if (slot === 'style') ids.hat = 'nix'; if (slot === 'shirt') ids.gear = 'nix'; tool.show().thumb(c, ids, menu.me, WIDE.has(id) ? 'back' : VIEW[slot]); });
}
function paint() {
  const box = load(), on = shown(), foot = $('closetFoot'), t = menu.trial; $('cupCount').innerHTML = CUP + box.cups; $('cupCount').setAttribute('aria-label', cups(box.cups));
  $('closetBody').querySelectorAll('[data-slot]').forEach(b => { const { slot, id } = b.dataset, mine = has(box, slot, id), cost = price(slot, id); b.setAttribute('aria-pressed', on[slot] === id); b.classList.toggle('locked', !mine); const tag = b.querySelector('em'); tag.innerHTML = mine ? '' : CUP + cost; mine ? tag.removeAttribute('aria-label') : tag.setAttribute('aria-label', 'kostet ' + cups(cost)); });
  if (t) { const [slot, id] = t, cost = price(slot, id), lack = cost - box.cups; foot.innerHTML = `<p><b>${esc(item(slot, id)[1])}:</b> ${lack > 0 ? `Nur zur Anprobe. Dir ${lack === 1 ? 'fehlt' : 'fehlen'} noch ${cups(lack)}.` : 'Steht dir. Leider.'}</p><button type="button" class="go plain" id="closetOff">Ausziehen</button><button type="button" class="go" id="closetBuy" ${lack > 0 ? 'disabled' : ''}>Für ${cups(cost)} freischalten</button>`; $('closetBuy').onclick = unlock; $('closetOff').onclick = () => { menu.trial = null; audio.play('click', { gain: .4 }); hop(); $('closetDone').focus({ preventScroll: true }); }; }
  else { foot.innerHTML = `<p>${box.cups ? `Du hast ${cups(box.cups)} zum Ausgeben.` : 'Jedes gewonnene Duell bringt einen Pokal.'}</p><button type="button" class="go" id="closetDone">Fertig</button>`; $('closetDone').onclick = () => close(true); }
}
function hop() { menu.touched = true; $('mirror').dataset.hop = ++menu.hop; tool.refresh(); paint(); }
function choose(slot, id) {
  audio.play('click', { gain: .5 }); if (!has(load(), slot, id)) { menu.trial = [slot, id]; return hop(); }
  menu.trial = null; menu.base = { ...menu.base, [slot]: id }; hop(); keep(); if (slot === 'skin' || slot === 'hair') shoot();
}
function unlock() {
  if (!menu?.trial) return; const box = load(), [slot, id] = menu.trial; if (!buy(box, slot, id)) return paint(); save(box); menu.trial = null; menu.base = { ...menu.base, [slot]: id };
  audio.play('cheer', { gain: .6 }); hop(); keep(); const b = document.querySelector(`#closetBody [data-slot="${slot}"][data-id="${id}"]`); b?.classList.add('fresh'); b?.focus({ preventScroll: true });
}
function roll() { const box = load(); audio.play('whoosh', { gain: .5 }); menu.trial = null; menu.base = Object.fromEntries(Object.entries(SLOTS).map(([slot, list]) => { const mine = list.filter(o => has(box, slot, o[0])); return [slot, mine[Math.random() * mine.length | 0][0]]; })); hop(); keep(); shoot(); }
/* Merken und dem anderen Pult zeigen. Schnelles Durchklicken schickt nur den letzten Stand. */
function keep() {
  const box = load(); box.look = { ...menu.base }; save(box); clearTimeout(timer);
  timer = setTimeout(async () => { timer = 0; const look = load().look; sending++; try { await tool.send(look); } catch (e) { tool.toast(e.message); } finally { sending = Math.max(0, sending - 1); if (!sending) tool.refresh(); } }, 220);
}
/* tools: state(), show(), send(look), refresh(), toast(text) */
export function setup(tools) {
  tool = tools; $('closet').addEventListener('pointerdown', e => { if (e.target === $('closet')) close(true); });
  addEventListener('keydown', e => {
    if (!menu) return; if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); return close(true); }
    const tab = document.activeElement?.closest('.closet-tabs'); if (tab && /^Arrow(Left|Right)$/.test(e.key)) { e.preventDefault(); const n = (menu.tab + (e.key === 'ArrowRight' ? 1 : TABS.length - 1)) % TABS.length; $('ctab' + n).click(); $('ctab' + n).focus(); return; }
    // Der Fokus bleibt in der Garderobe
    if (e.key === 'Tab') { const all = [...$('closet').querySelectorAll('button:not(:disabled)')], at = all.indexOf(document.activeElement); if (at < 0 || e.shiftKey && at === 0 || !e.shiftKey && at === all.length - 1) { e.preventDefault(); all.at(e.shiftKey ? -1 : 0).focus(); } }
  }, true);
}
