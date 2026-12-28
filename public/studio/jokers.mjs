/* Joker im Studio: Über dem Pult hängt ein plapperndes Großmaul, und wer eingewickelt wird, sieht aus wie eine Mumie. */
import { T, Kit, wool, caster, clamp, mix, smooth, spring, sin, cos, abs, max, floor, PI, TAU, KNIT, FELT, CROCHET, YARN, PAPER } from './wool.mjs';
import { paperRoll } from './gags.mjs';
const LIP = 0xd8382c, TOOTH = 0xfff6e0, TONGUE = 0xf08aa0, CREAM = 0xfff1d6;
/* Eine Mundhälfte: Lippe, Zahnfleisch und Zähne. up sagt, ob oben oder unten. */
function jaw(up) {
  const k = new Kit(), s = up ? 1 : -1, W = 1.02;
  const lip = up ? [[-W, 0, 0], [-.72, .3, .16], [-.26, .46, .26], [0, .36, .3], [.26, .46, .26], [.72, .3, .16], [W, 0, 0]] : [[-W, 0, 0], [-.7, -.36, .18], [0, -.56, .32], [.7, -.36, .18], [W, 0, 0]];
  k.tube(lip, up ? .19 : .23, { color: LIP, mat: KNIT, st: .3, steps: 34, seg: 14 });
  k.tube([[-.86, s * .06, -.02], [-.5, s * .22, .1], [0, s * .28, .16], [.5, s * .22, .1], [.86, s * .06, -.02]], .13, { color: 0xb02a38, mat: YARN, steps: 22, seg: 9 });
  for (let i = 0; i < 6; i++) { const x = (i - 2.5) * .25, gold = up && i === 4; k.box(.225, .3 - abs(i - 2.5) * .03, .13, { color: gold ? 0xf2b52e : TOOTH, mat: FELT, bevel: .05, at: [x, s * (.1 - abs(x) * .1), .2 - abs(x) * .16] }); }
  k.patch(14, 6, (u, v) => { const a = u * PI, r = v; return [-cos(a) * .92 * r, s * sin(a) * .42 * r, -.34 + (1 - r) * -.12]; }, { color: 0x3a1018, mat: FELT, inside: up });
  if (!up) { k.ball(.46, .15, .4, { color: TONGUE, mat: CROCHET, st: .24, seg: 20, at: [0, -.14, .06], rot: [.25, 0, 0] }); k.tube([[0, -.02, -.2], [0, .02, .1], [0, -.06, .36]], .022, { color: 0xc75f7d, steps: 8, seg: 5 }); }
  else for (const x of [-.62, .62]) k.tube([[x, .34, .1], [x * .96, 5.5, .02]], .035, { color: CREAM, mat: YARN, steps: 4, seg: 6 });
  return k.build();
}
export function createJokers(scene, shadows, players, deskX, deskZ) {
  const both = fn => [0, 1].map(fn); let geo = null, tape = null, rollGeo = null;
  const mouths = both(i => ({ on: false, from: -99, group: null })), wraps = both(() => ({ on: false, from: -99, mesh: null }));
  const TURNS = 7.5, LONG = 380, ACROSS = 7;
  /* Punkt auf der Wickelspirale um eine Figur: unten Bauch, oben Kopf, dazwischen eng am Hals */
  const coil = q => { const y = mix(.42, 2.62, q), r = y < 1.32 ? mix(.6, .5, smooth(.5, 1.32, y)) : mix(.56, .86, sin(clamp((y - 1.32) / 1.5) * PI * .82)); return [q * TURNS * TAU, y, r]; };
  function buildMouth(m, i) {
    geo ||= [jaw(true), jaw(false)]; m.group = new T.Group(); m.parts = geo.map(g => { const x = new T.Mesh(g, wool()); m.group.add(x); return x; }); m.shades = m.parts.map(p => { const x = new T.Mesh(p.geometry, caster()); x.matrixAutoUpdate = false; x.matrixWorld = p.matrixWorld; shadows.add(x); return x; });
    m.group.position.x = i ? deskX : -deskX; m.group.rotation.y = i ? -.22 : .22; scene.add(m.group);
  }
  function buildWrap(w, i) {
    if (!tape) {
      // Unten steht jede Bahn etwas ab, Ränder und Perforation sind dunkler. Vorn bleibt ein Sehschlitz.
      const k = new Kit(), us = []; k.patch(ACROSS, LONG, (u, v) => { us.push([u, v]); const [a, y, r] = coil(v), h = y + (u - .5) * .44 + sin(a * 1.7) * .035, slit = abs(h - 1.98) < .13 && cos(a) > .42, out = slit ? .32 : r + .025 + (1 - u) ** 2 * .085 + sin(v * 190) * .008; return [sin(a) * out, h, cos(a) * out]; },
        { color: 0xe8dcc4, mat: PAPER, tiles: [1, 40], paint: () => { const [u, v] = us.shift(); return u < .12 ? 0xb59f7c : u > .9 ? 0xcdbd9e : v * TURNS * 3 % 1 < .045 ? 0xb8a587 : 0xeee3cd; } });
      tape = k.build(); const q = new Kit(); paperRoll(q, .32, .5); rollGeo = q.build(); }
    w.mesh = new T.Mesh(tape.clone(), wool({ side: 2 })); w.roll = new T.Mesh(rollGeo, wool()); for (const m of [w.mesh, w.roll]) { m.frustumCulled = false; m.visible = false; players[i].group.add(m); }
  }
  return {
    mouths(list, t) { mouths.forEach((m, i) => { const on = Boolean(list[i]); if (on === m.on) return; m.on = on; m.from = t; if (on && !m.group) buildMouth(m, i); }); },
    wrap(i, on, t) { const w = wraps[i]; if (w.on === on) return; w.on = on; w.from = t; if (on && !w.mesh) buildWrap(w, i); },
    update(t) {
      mouths.forEach((m, i) => {
        if (!m.group) return; const a = t - m.from, live = m.on || a < 1; m.group.visible = live; m.shades.forEach(s => { s.visible = live; }); if (!live) return;
        const drop = m.on ? (1 - spring(clamp(a / 1.15))) * 5 : smooth(0, 1, a) * 6, talk = sin(t * .9 + i * 2) > -.35 ? abs(sin(t * 8.5 + i)) * (.6 + .4 * sin(t * 3.1)) : .06, open = max(.05, (m.on && a < 2.6 ? .55 + .45 * abs(sin(t * 13)) : talk)) * .42;
        m.group.position.y = 4.35 + drop; m.group.position.z = deskZ - .5; m.group.rotation.z = sin(t * 1.3 + i) * .05; m.parts[0].position.y = open * .35; m.parts[1].position.y = -open; m.parts[1].rotation.x = open * .5;
      });
      wraps.forEach((w, i) => {
        if (!w.mesh) return; const a = t - w.from; if (!w.on && a > 1) { w.mesh.visible = w.roll.visible = false; return; }
        const k = w.on ? clamp(a / 1.25) : 1; w.mesh.visible = k > 0; w.mesh.geometry.setDrawRange(0, floor(LONG * k) * ACROSS * 6); w.roll.visible = w.on && k < 1;
        if (w.on) { w.mesh.position.set(0, 0, 0); w.mesh.scale.set(1, 1, 1); w.mesh.rotation.set(0, sin(t * 7) * .05, sin(t * 9 + i) * .025); const [q, y, r] = coil(k); w.roll.position.set(sin(q) * (r + .55), y, cos(q) * (r + .55)); w.roll.rotation.set(t * 18, q, 0); }
        else { const f = smooth(0, .9, a), out = 1 + f * .9; w.mesh.scale.set(out, 1 - f * .85, out); w.mesh.position.y = -f * .5; w.mesh.rotation.y = f * 3; }
      });
    },
    clear(t) { this.mouths([false, false], t); [0, 1].forEach(i => this.wrap(i, false, t)); },
  };
}
