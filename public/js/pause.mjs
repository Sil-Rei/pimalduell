/* Pinkelpause: Die Uhr steht, die Frage ist weg, und statt der Karte steht eine Klotür im Studio. Weiter geht es erst, wenn beide wieder da sind. */
import { $, esc } from './ui.mjs';
import * as audio from './audio.mjs';

let tool = null, open = 0, music = null, said = 0, note = -1, counted = 0;
/* Je länger es dauert, desto frecher wird das Schild. Zeit in Sekunden. */
const NOTES = [[0, 'Bitte im Sitzen.'], [25, 'Hände waschen nicht vergessen.'], [60, 'Das klingt nach mehr als nur klein.'], [120, 'Ist da drin noch Papier? Wir hätten welches.'], [200, 'Soll mal jemand klopfen?'], [320, 'Das Publikum musste jetzt auch.'], [480, 'Das Pult wird ab morgen neu vermietet.'], [900, 'Wir haben die Angehörigen verständigt.']];
const heading = p => ['Pinkelpause!', 'Schon wieder?', 'Hamsterblase!'][Math.min(p.count, 3) - 1], mmss = sec => Math.floor(sec / 60) + ':' + String(Math.floor(sec % 60)).padStart(2, '0');
const DOOR = `<div class="loo" aria-hidden="true"><b class="loo-sign"><i>Besetzt</i><i>Frei</i></b><div class="loo-room"><svg viewBox="0 0 160 250"><path d="M0 190h160v60H0z" fill="#8cc4c0"/><path d="M0 190h160M40 190l-14 60M80 190v60M120 190l14 60M0 218h160" stroke="#5f9c99" stroke-width="3"/><rect x="46" y="70" width="68" height="58" rx="10" fill="#fff6e6" stroke="#d8c6a6" stroke-width="4"/><circle cx="80" cy="84" r="6" fill="#edae48"/><path d="M36 138h88c0 34-16 50-26 54v24H62v-24c-10-4-26-20-26-54z" fill="#fff6e6" stroke="#d8c6a6" stroke-width="4"/><ellipse cx="80" cy="138" rx="48" ry="13" fill="#d95c3c"/><ellipse cx="80" cy="138" rx="31" ry="7" fill="#4287b9"/><circle cx="134" cy="112" r="14" fill="#fff"/><circle cx="134" cy="112" r="5" fill="#a8703f"/><path d="M121 112v34l7-4 6 4v-20" fill="#fff"/></svg></div><div class="loo-door"><svg viewBox="0 0 100 92"><path d="M50 86C-6 48 12 6 34 8c10 1 15 9 16 15 1-6 6-14 16-15 22-2 40 40-16 78z"/></svg><i class="loo-knob"></i></div></div>`;

function build(s) {
  const p = s.pause, el = $('pause'), mine = p.by === s.me, name = esc(s.players[p.by].name);
  el.innerHTML = `<div class="card pause-card side${p.by}">${DOOR}<div class="pause-text"><h1 id="pauseHead">${heading(p)}</h1><p class="pause-who">${mine ? 'Lauf! Die Uhr steht, die Frage ist abgedeckt.' : `<b>${name}</b> muss mal. Die Uhr steht, die Frage ist abgedeckt.`}</p><div class="pause-clock"><b id="pauseTime" role="timer">0:00</b><span id="pauseNote"></span></div><ul class="pause-list">${s.players.map((x, i) => `<li class="side${i}"><i class="face"></i><span>${esc(x.name)}</span><b id="back${i}"></b></li>`).join('')}</ul><button type="button" class="go wide" id="pauseBack"></button></div></div>`;
  $('pauseBack').onclick = () => { const now = tool.state()?.pause; if (now) tool.act('pause', { move: now.back[tool.state().me] ? 'wait' : 'back' }); };
}
function paint(s) {
  const p = s.pause, me = s.me, b = $('pauseBack'); $('pause').firstChild.classList.toggle('free', p.back[p.by]); $('pause').firstChild.classList.toggle('soon', Boolean(p.until));
  p.back.forEach((on, i) => { const t = $('back' + i); t.textContent = on ? 'Startklar' : i === p.by ? 'Auf dem Klo' : 'Wartet'; t.parentElement.classList.toggle('ready', on); });
  b.textContent = p.back[me] ? 'Moment, doch noch nicht' : p.by === me ? 'Bin wieder da!' : 'Von mir aus weiter'; b.classList.toggle('plain', p.back[me]);
}
/* Knopf oben, Pausenbild und Regie. Läuft nach jedem neuen Spielstand. */
export function sheet(s, before) {
  const b = $('pauseOpen'), p = s.pause, booked = s.wish === s.me; b.hidden = ['lobby', 'intro', 'finished'].includes(s.phase); b.disabled = !s.mayPause && !booked; b.classList.toggle('booked', s.wish !== null);
  b.title = booked ? 'Pause ist gebucht. Noch mal drücken zum Abbestellen' : s.wish !== null ? 'Die Pause ist schon gebucht' : 'Pause: Uhr anhalten, bis beide wieder da sind'; b.setAttribute('aria-label', b.title);
  if (before && before.wish === null && s.wish !== null && !p) tool.toast(booked ? 'Pause ist gebucht. Nach der Auflösung geht es los.' : `${s.players[s.wish].name} muss mal. Pause nach der Auflösung.`);
  if (!p) return;
  if (open !== p.since) {
    const st = tool.show(), first = !open, late = !before; open = p.since; said = late ? 9 : 0; note = -1; counted = 0; build(s); if (first) music = audio.mood();
    $('pause').hidden = false; document.body.classList.add('pausing'); $('app').inert = true; $('zoom').open && $('zoom').close(); audio.hush(); audio.stopTheme(); audio.music('lobby');
    st.hold({ mode: 'title', top: 'Pause', title: s.players[p.by].name, size: 200, sub: 'muss mal!', color: p.by }); st.focus(p.by); st.cut('hostWide', 1.2); st.actAll('idle'); st.hostAct('point' + p.by, 3); st.mood('laugh', 3);
    if (!late) { st.emote(p.by, 'roll'); audio.play('hit', { gain: .6 }); audio.play('laugh', { gain: .6 }); audio.playClips(['g-klorolle'], { gain: .8 }).then(h => h && setTimeout(h.stop, 1900)); audio.say(tool.host('pause-' + p.by), { cut: true }); }
    if (matchMedia('(pointer:fine)').matches) $('pauseBack').focus({ preventScroll: true });
  } else if (before?.pause) {
    const st = tool.show(); p.back.forEach((on, i) => { if (!on || before.pause.back[i]) return; st.press(i); st.act(i, 'win'); if (i === p.by) audio.playClips(['g-klospuelung'], { gain: .8 }).then(h => h && setTimeout(h.stop, 2600)); else audio.play('lock', { gain: .8 }); });
    if (p.until && !before.pause.until) { audio.say(tool.host('pause-end'), { cut: true }); st.mood('cheer', 3); st.hostAct('cheer', 2); audio.play('applause', { gain: .5 }); }
    if (!p.until) counted = 0;
  }
  paint(s);
}
/* Vor dem nächsten Bild aufräumen: Musik, Tafel und Kamera stehen wieder so wie vorher. */
export function lift(s, before) {
  if (!open) return; const same = s && before?.round === s.round && before.phase === s.phase; open = 0; $('pause').hidden = true; $('pause').innerHTML = ''; document.body.classList.remove('pausing'); $('app').inert = false;
  tool.show().release(same); audio.hush(); if (!s) return; audio.play('whoosh', { gain: .5 }); if (!same) return; audio.music(music);
  if (s.phase === 'guess') tool.show().actAll('think'); const f = $('field'); if (f && !f.disabled && matchMedia('(pointer:fine)').matches) f.focus({ preventScroll: true });
}
export function tick(s, now) {
  const p = s.pause, sec = Math.max(0, (now - p.since) / 1000), time = $('pauseTime'); if (!time) return;
  if (p.until) { const n = Math.max(1, Math.min(3, Math.ceil((p.until - now) / 1000))); time.textContent = n; $('pauseNote').textContent = 'Gleich geht’s weiter'; if (counted !== n) { counted = n; time.classList.remove('pop'); void time.offsetWidth; time.classList.add('pop'); audio.play('count', { gain: .6 }); } note = -1; return; }
  time.textContent = mmss(sec); const n = NOTES.findLastIndex(([at]) => sec >= at); if (n !== note) { note = n; $('pauseNote').textContent = NOTES[n][1]; }
  if (!p.back[p.by] && (said === 0 && sec > 60 || said === 1 && sec > 200)) { said++; audio.say(tool.host('pause-long')); tool.show().hostAct('shrug', 2.5); }
}
export function clear() { lift(null, null); $('pauseOpen').hidden = true; }
/* tools: state(), show(), act(action, data), toast(text), host(gruppe) */
export function setup(tools) { tool = tools; $('pauseOpen').onclick = () => { const s = tool.state(); if (s) tool.act('pause', { move: s.wish === s.me ? 'cancel' : 'ask' }); }; }
