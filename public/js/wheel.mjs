/* Das Glücksrad: Wer ein Spiel gewinnt, bekommt eine Drehung. Vier von acht Feldern bringen Klopapier oder eine Törken Tücke extra. Entschieden hat das längst der Server.
   Gedreht wird auf der Bühne (studio/wheel.mjs), hier steht nur der Ablauf. Der Text ist für Vorlesegeräte und für Browser ohne 3D-Bühne. */
import * as audio from './audio.mjs';

const TURN = Math.PI * 2, WORDS = { haufen: ['Kacke', 'Regenschirm wäre jetzt gut'], kaktus: ['Kaktus', 'Autsch'], fisch: ['Backfisch', 'Klatsch, klatsch, klatsch'], furz: ['Furzkissen', 'Und tschüss'] };
const stockText = w => w.prize === 'ice' ? w.stock === 1 ? 'eine Törken Tücke' : w.stock + ' Törken Tücken' : w.stock === 1 ? 'eine Rolle' : w.stock + ' Rollen';
let el = null, timers = [], after = null;
export function hideWheel() { if (!el) return; timers.forEach(clearTimeout); timers = []; el.remove(); el = null; document.body.classList.remove('wheeling'); after?.(); after = null; }
export function showWheel(s, { calm, stage, move, thud, pull, done, look, end }) {
  hideWheel(); const w = s.result.set.wheel, name = s.players[w.by].name, mine = w.by === s.me, step = TURN / w.fields.length, at = (sec, fn) => timers.push(setTimeout(fn, sec * 1000)), slide = () => [0, 60, 200, 340, 480].forEach(ms => setTimeout(move, ms));
  el = document.createElement('p'); el.id = 'wheel'; el.setAttribute('role', 'status'); el.textContent = `Glücksrad: Joachim Jürgen dreht für ${mine ? 'dich' : name}.`; document.body.append(el); document.body.classList.add('wheeling'); slide();
  // Sekunden: Aufprall, Anreißen, Drehdauer, Abgang
  const drop = calm ? 0 : .42, start = calm ? .1 : 1.06, spin = calm ? .01 : 2.6, stop = start + spin, over = stop + (w.hit || calm ? 2.7 : 4.4), goal = TURN * 3 - w.slot * step + (((w.slot * 7 + s.round * 3) % 9) / 9 - .44) * step * .7;
  stage.wheel?.({ ...w, calm, drop, pull: start, spin, end: over, goal, tick: k => audio.detent(1.25 - k * .45, 'tick', .55) }); after = () => { stage.unwheel?.(); slide(); };
  if (!calm) { at(drop, thud); at(start, pull); }
  at(stop, () => { el.textContent = w.hit ? `Gewonnen! ${mine ? 'Du hast' : name + ' hat'} jetzt ${stockText(w)}.` : `${WORDS[w.prize][0]}! Nichts für ${mine ? 'dich' : name}.`; done(w, w.hit ? w.prize === 'ice' ? 'Törken Tücke' : 'Rolle' : WORDS[w.prize][0], w.hit ? `Jetzt ${stockText(w)}!` : WORDS[w.prize][1]); });
  at(stop + (w.hit ? .6 : .3), () => look(w)); at(over, () => { hideWheel(); end(); });
}
