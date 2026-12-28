/* Das Klorollen-Rad: Wer ein Spiel gewinnt, bekommt eine Drehung. Drei von zehn Feldern bringen eine Rolle Klopapier extra. Entschieden hat das längst der Server.
   Gedreht wird auf der Bühne (studio/wheel.mjs), hier steht nur der Ablauf. Der Text ist für Vorlesegeräte und für Browser ohne 3D-Bühne. */
import * as audio from './audio.mjs';

const BLANKS = ['Niete', 'Zonk', 'Nix', 'Denkste', 'Pech', 'Luft', 'Leider nö'], TURN = Math.PI * 2;
const blankOf = w => (w.slot - w.hits.filter(h => h < w.slot).length) % BLANKS.length;
let el = null, timers = [], after = null;
export function hideWheel() { if (!el) return; timers.forEach(clearTimeout); timers = []; el.remove(); el = null; document.body.classList.remove('wheeling'); after?.(); after = null; }
export function showWheel(s, { calm, stage, move, thud, pull, done, look, end }) {
  hideWheel(); const w = s.result.set.wheel, name = s.players[w.by].name, mine = w.by === s.me, step = TURN / w.slots, at = (sec, fn) => timers.push(setTimeout(fn, sec * 1000)), slide = () => [0, 60, 200, 340, 480].forEach(ms => setTimeout(move, ms));
  el = document.createElement('p'); el.id = 'wheel'; el.setAttribute('role', 'status'); el.textContent = `Klorollen-Rad: Joachim Jürgen dreht für ${mine ? 'dich' : name}.`; document.body.append(el); document.body.classList.add('wheeling'); slide();
  // Sekunden: Aufprall, Anreißen, Drehdauer, Abgang
  const drop = calm ? 0 : .42, start = calm ? .1 : 1.06, spin = calm ? .01 : 2.6, stop = start + spin, over = stop + 2.7, goal = TURN * 3 - w.slot * step + (((w.slot * 7 + s.round * 3) % 9) / 9 - .44) * step * .7;
  stage.wheel?.({ ...w, calm, drop, pull: start, spin, end: over, goal, tick: k => audio.detent(1.25 - k * .45, 'tick', .55) }); after = () => { stage.unwheel?.(); slide(); };
  if (!calm) { at(drop, thud); at(start, pull); }
  at(stop, () => { el.textContent = w.hit ? `Eine Rolle extra! ${mine ? 'Du hast' : name + ' hat'} jetzt ${w.rolls === 1 ? 'eine' : w.rolls}.` : `${BLANKS[blankOf(w)]}! Kein Klopapier für ${mine ? 'dich' : name}.`; done(w.hit, BLANKS[blankOf(w)], w.hit ? `Jetzt ${w.rolls === 1 ? 'eine Rolle' : w.rolls + ' Rollen'}!` : 'Kein Klopapier'); });
  at(stop + (w.hit ? .6 : .9), () => look(w.hit)); at(over, () => { hideWheel(); end(); });
}
