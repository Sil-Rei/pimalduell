/* Das Glücksrad: kracht von der Decke neben Joachim Jürgen, er reißt es an. Zweimal Klopapier, zweimal Törken Tücke, vier Nieten (blanks.mjs). */
import { T, Kit, rig, wool, caster, clamp, mix, smooth, sin, cos, abs, floor, PI, TAU, KNIT, FELT, CROCHET, YARN, PAPER, CORR, KRAFT, disc, star } from './wool.mjs';
import { bulb } from './set.mjs';
import { paperRoll } from './gags.mjs';
import { JUNK } from './blanks.mjs';
import { cone } from './ice.mjs';
const R = 1.3, CY = 1.98, X = 1.98, Z = -.62, CREAM = 0xfff1d6, RED = 0xd8432f, GOLD = 0xf2b632, NAVY = 0x31405f, PRIZE = { paper: GOLD, ice: 0xf7c6cf };
const FELTS = [0xd8432f, 0x2c8f8a, 0x2f7fc4, 0x7fa650, 0x9a6bb5, 0xe58a9e];
function build(fields) {
  const slots = fields.length, k = new Kit(), step = TAU / slots;
  // Bock aus Pappe
  for (const s of [-1, 1]) { k.tube([[s * .92, .06, .12], [0, CY + .06, -.16]], .085, { color: 0xc99a63, mat: KRAFT, steps: 4, seg: 10 }); k.tube([[s * .92, .06, -.5], [0, CY + .06, -.2]], .07, { color: 0xb78650, mat: KRAFT, steps: 4, seg: 10 }); k.box(.34, .1, 1, { color: NAVY, mat: FELT, at: [s * .92, .05, -.18] }); for (let i = 0; i < 4; i++) k.ring(.1, .022, { color: i % 2 ? CREAM : RED, mat: YARN, steps: 14, seg: 5, at: [s * mix(.82, .3, i / 3), mix(.3, 1.35, i / 3), mix(.08, -.07, i / 3)], rot: [0, 0, s * .44] }); }
  k.box(1.6, .13, .1, { color: 0xd9ad74, mat: CORR, at: [0, .42, .06] }); k.cyl(.12, .12, .5, { color: NAVY, mat: FELT, at: [0, CY, -.08], rot: [PI / 2, 0, 0], seg: 16 });
  // Scheibe
  k.group({ at: [0, CY, .1], bone: 1 }, () => {
    k.cyl(R, R, .12, { color: 0xd9ad74, mat: CORR, st: .12, seg: 60, rot: [PI / 2, 0, 0] }); let blank = 0;
    for (let i = 0; i < slots; i++) {
      const a = PI / 2 + i * step, kind = fields[i], hit = PRIZE[kind], shape = [[0, 0], ...Array.from({ length: 9 }, (_, n) => { const b = a + (n / 8 - .5) * step; return [cos(b) * R * .97, sin(b) * R * .97]; })], edge = a + step / 2;
      k.cut(shape, .05, { color: hit || FELTS[blank++ % FELTS.length], mat: FELT, st: .7, mid: [cos(a) * .7, sin(a) * .7], at: [0, 0, .08] });
      k.tube([[cos(edge) * .2, sin(edge) * .2, .11], [cos(edge) * R * .96, sin(edge) * R * .96, .11]], .024, { color: CREAM, mat: YARN, st: .16, steps: 6, seg: 6 });
      k.ball(.055, undefined, undefined, { color: CREAM, mat: FELT, seg: 9, at: [cos(edge) * (R + .01), sin(edge) * (R + .01), .17] });
      k.group({ at: [cos(a) * .9, sin(a) * .9, .11], rot: [0, 0, a - PI / 2] }, () => { if (!hit) return JUNK[kind](k); k.cut(star(.31, .72, 12), .02, { color: kind === 'ice' ? 0xffffff : 0xffe9b0, mat: FELT, at: [0, 0, .01] }); k.group({ at: [0, .03, .15], rot: [.25, -.5, 0] }, () => kind === 'ice' ? cone(k, .5, { at: [0, -.27, 0] }) : paperRoll(k, .155, .25)); });
      bulb(k, [cos(a) * (R + .02), sin(a) * (R + .02), .13], i, hit ? undefined : 0xffe3b0, .05, false);
    }
    k.ring(R, .085, { color: RED, mat: YARN, st: .24, steps: 72, seg: 9, rot: [PI / 2, 0, 0], at: [0, 0, .06] });
    k.ball(.23, .23, .12, { color: RED, mat: CROCHET, st: .2, seg: 20, at: [0, 0, .13] }); k.cut(star(.15), .04, { color: GOLD, mat: FELT, at: [0, 0, .25] });
  });
  // Zeiger, der über die Knöpfe rattert
  k.group({ at: [0, CY + R + .28, .3], bone: 2 }, () => { k.cut([[-.17, .1], [.17, .1], [0, -.36]], .07, { color: NAVY, mat: FELT, mid: [0, 0] }); k.ball(.1, undefined, undefined, { color: GOLD, mat: CROCHET, st: .16, seg: 12, at: [0, .06, .05] }); });
  k.tube([[0, CY, -.22], [0, CY + R + .2, -.22], [0, CY + R + .36, -.05], [0, CY + R + .33, .28]], .05, { color: 0xc99a63, mat: KRAFT, steps: 14, seg: 8 });
  return k.build();
}
/* Läuft nach der echten Uhr, damit Ton, Rad und Ergebnis auch auf langsamen Rechnern zusammenpassen. */
export function createWheel(scene, shadows, players) {
  const clock = () => performance.now() / 1000; let o = null, from = 0, out = 0, mesh, shade, bones, built = '', prizes = {}, roll, rollShade, n = 0, flick = -9; const spot = new T.Vector3(), start = new T.Vector3();
  function make() {
    bones = rig([[-1, 0, 0, 0], [0, 0, CY, 0], [0, 0, CY + R + .34, .3]]); const g = build(o.fields); mesh = new T.Mesh(g, wool({ rig: bones.out })); shade = new T.Mesh(g, caster(bones.out)); mesh.position.set(X, 0, Z); mesh.rotation.y = -.1;
    const flying = fn => { const k = new Kit(); fn(k); const q = k.build(); return [new T.Mesh(q, wool()), new T.Mesh(q, caster())]; }, fresh = !prizes.paper; if (fresh) prizes = { paper: flying(k => paperRoll(k, .3, .52)), ice: flying(k => cone(k, 1.15, { at: [0, -.35, 0] })) };
    for (const [m, s] of [[mesh, shade], ...fresh ? Object.values(prizes) : []]) { m.frustumCulled = s.frustumCulled = false; s.matrixAutoUpdate = false; s.matrixWorld = m.matrixWorld; m.layers.enable(1); scene.add(m); shadows.add(s); if (m !== mesh) see(m, s, false); }
  }
  const see = (m, s, v) => { m.visible = s.visible = v; };
  return {
    get on() { return Boolean(o); },
    start(options) { o = options; const key = o.fields.join(); if (built !== key) { if (mesh) { scene.remove(mesh); shadows.remove(shade); mesh.geometry.dispose(); } built = key; make(); } [roll, rollShade] = prizes[o.prize] || prizes.paper; Object.values(prizes).forEach(p => see(...p, false)); from = clock(); out = 0; n = 0; flick = -9; see(mesh, shade, true); see(roll, rollShade, false); },
    stop() { if (o && !out) out = clock(); },
    update(t) {
      if (!o) return; const now = clock(), a = now - from; if (!out && a > o.end) out = now; const gone = out ? o.calm ? 1 : clamp((now - out) / .55) : 0; if (gone >= 1) { see(mesh, shade, false); see(roll, rollShade, false); o = null; return; }
      const P = bones.pose, fall = o.calm ? 1 : clamp(a / o.drop), h = a - o.drop, thud = h > 0 && !o.calm ? Math.exp(-h * 6) * cos(h * 21) : 0, k = clamp((a - o.pull) / o.spin), back = o.calm ? 0 : smooth(o.pull - .45, o.pull - .08, a) * (1 - clamp((a - o.pull) / .12)) * .16;
      P[1] = (1 - fall * fall) * 7 + gone * gone * 7.5; P[7] = 1 - thud * .1; P[6] = P[8] = 1 + thud * .06; P[5] = h > 0 && !o.calm ? sin(h * 13) * .035 * Math.exp(-h * 3) : 0;
      const turn = o.goal * (1 - (1 - k) ** 3.2), step = TAU / o.fields.length, m = floor(turn / step + .5); P[9 + 5] = turn - back; if (m !== n) { n = m; flick = now; o.tick?.(k); }
      const done = a - o.pull - o.spin, f = now - flick; P[18 + 5] = -.55 * Math.exp(-f * 13) * (f < 9 ? 1 : 0) + (k >= 1 && !o.hit ? sin(done * 5) * .12 * Math.exp(-done * 1.4) : 0); P[9 + 6] = P[9 + 7] = k >= 1 && o.hit ? 1 + abs(sin(done * 9)) * .06 * Math.exp(-done * 1.5) : 1; bones.solve();
      // Die gewonnene Rolle fliegt in hohem Bogen auf den Kopf der Siegerin oder des Siegers
      const u = o.hit ? clamp((done - .5) / .85) : 0; if (u > 0) {
        see(roll, rollShade, true); const p = players[o.by], q = p.rig.point(2, 0, 2.86, .24); p.group.updateMatrixWorld(); if (o.prize === 'ice') q[1] += .1; spot.set(...q).applyMatrix4(p.group.matrixWorld); start.set(X, CY + .92, Z + .4); const e = u * u * (3 - 2 * u), land = done - 1.35, bounce = land > 0 ? abs(sin(land * 8)) * .3 * Math.exp(-land * 3.4) : 0;
        roll.position.lerpVectors(start, spot, e); roll.position.y += sin(u * PI) * 1.7 + bounce + gone * gone * 6; roll.rotation.set(o.prize === 'ice' && u >= 1 ? PI : (1 - u) * -11 + (o.prize === 'ice' ? PI : 0), p.group.rotation.y + (o.by ? -.8 : .8) * u, sin(t * 3) * .07 * u); const s = mix(.55, 1.25, u); roll.scale.setScalar(s);
      }
    },
  };
}
