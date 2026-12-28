/* Törken Tücke: Joachim Jürgen wird zum Eisverkäufer. Fes, Weste, langer Spieß mit klebriger Tüte, und vor ihm kracht der Eiswagen auf die Bühne. */
import { T, Kit, rig, wool, caster, clamp, sin, cos, abs, PI, TAU, KNIT, FELT, CROCHET, YARN, PLAIN, PAPER, KRAFT, FOIL, disc, star } from './wool.mjs';
import { Actor, buildPerson, JOACHIM } from './figures.mjs';
const WINE = 0x8e2036, GOLD = 0xf2b632, BRASS = 0xe0a83a, CREAM = 0xfff1d6, STEEL = 0xd5dbe2, CHERRY = 0xd23a5c, PISTACHE = 0x9ccb6a, MILK = 0xfff4e0, DARK = 0x2b1c18;
/* Eine Waffel mit drei Kugeln. Die Spitze liegt bei 0, das Eis zeigt nach oben. s = 1 ist rund 1,1 hoch. */
export function cone(k, s = 1, o = {}) {
  k.group({ scale: [s, s, s], ...o }, () => {
    k.lathe([[.012, 0], [.1, .2], [.2, .46], [.225, .54], [.205, .55]], { color: 0xe2a45a, mat: KRAFT, seg: 20, st: .3 });
    for (const q of [-1, 1]) for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; k.tube(Array.from({ length: 6 }, (_, n) => { const y = .06 + n * .092, r = y * .415 + .012, w = a + q * n * .22; return [cos(w) * r, y, sin(w) * r]; }), .011, { color: 0xb8763a, mat: YARN, steps: 8, seg: 4 }); }
    k.ring(.215, .03, { color: 0xf0bd72, mat: YARN, steps: 24, seg: 7, at: [0, .54, 0] });
    for (const [x, y, z, r, c] of [[-.12, .66, .03, .17, PISTACHE], [.13, .67, .02, .17, MILK], [0, .84, .03, .18, CHERRY]]) { k.ball(r, r * .94, r, { color: c, mat: CROCHET, st: .3, seg: 18, at: [x, y, z] }); }
    for (const [x, y, z, l] of [[-.17, .57, .16, .13], [.1, .58, .17, .16], [.02, .74, .2, .12]]) k.tube([[x, y + .04, z - .02], [x, y - l * .4, z + .025], [x, y - l, z + .015]], t => .03 + t * .012, { color: x < -.1 ? PISTACHE : x > .05 ? MILK : CHERRY, mat: CROCHET, steps: 5, seg: 7 });
    k.ball(.055, undefined, undefined, { color: 0xc01f2e, mat: PLAIN, seg: 10, at: [.02, 1.03, .03] }); k.tube([[.02, 1.07, .03], [.05, 1.15, .02], [.11, 1.18, .02]], .011, { color: 0x4f7a34, steps: 5, seg: 4 });
    for (let i = 0; i < 9; i++) k.box(.014, .05, .014, { color: [GOLD, 0x2f7fc4, 0xffffff][i % 3], at: [sin(i * 2.3) * .13, .86 + cos(i * 1.7) * .1, .16 + abs(cos(i * 2.3)) * .03], rot: [i, 0, i * 1.3] });
  });
}
/* Joachim Jürgen in Verkleidung */
const SELLER = { ...JOACHIM, style: 'flach', shirt: 0xfff4e0, cuff: WINE, pants: 0x1f3550, shoe: WINE,
  extra(k, B) {
    // Weste mit Goldstickerei, Schärpe um den Bauch
    for (const s of [-1, 1]) {
      k.patch(10, 14, (u, v) => { const y = .6 + v * .7, a = s * (.36 + u * 1.75), r = .5 * (1 - (v - .1) ** 2 * .42) + .012; return [sin(a) * r, y, cos(a) * r * .87]; }, { color: WINE, mat: FELT, st: .5, bone: B.body, inside: s < 0 });
      k.tube([[s * .15, 1.27, .28], [s * .17, 1.1, .4], [s * .18, .86, .445], [s * .19, .62, .45]], .026, { color: GOLD, mat: YARN, bone: B.body, steps: 14, seg: 6 });
      for (let i = 0; i < 3; i++) k.ring(.055, .014, { color: GOLD, mat: YARN, bone: B.body, at: [s * .29, .76 + i * .17, .415 - i * .02], rot: [PI / 2, 0, -s * .5], steps: 14, seg: 5 });
      // Riesiger Schnurrbart, an den Enden gezwirbelt
      k.tube([[0, 1.7, .645], [s * .15, 1.655, .65], [s * .3, 1.645, .6], [s * .43, 1.69, .52], [s * .49, 1.78, .46], [s * .44, 1.82, .5]], t => .08 - t * .058, { color: DARK, mat: YARN, st: .2, bone: B.head, steps: 20, seg: 9 });
    }
    k.ring(.455, .085, { color: 0xd8432f, mat: KNIT, st: .3, bone: B.body, at: [0, .6, 0], scale: [1, 1.15, .87], steps: 34, seg: 9 }); k.tube([[-.3, .6, .36], [-.36, .42, .42], [-.33, .24, .42]], t => .06 + t * .03, { color: 0xd8432f, mat: KNIT, bone: B.body, steps: 8, seg: 8 }); for (let i = 0; i < 4; i++) k.tube([[-.4 + i * .045, .26, .42], [-.41 + i * .05, .15, .43]], .014, { color: GOLD, mat: YARN, bone: B.body, steps: 3, seg: 4 });
    // Fes mit Quaste
    k.group({ at: [.02, 2.3, -.05], rot: [-.1, 0, -.1], bone: B.top }, () => { k.lathe([[.46, 0], [.475, .05], [.36, .56], [.34, .59], [0, .6]], { color: 0xc4202f, mat: FELT, seg: 32, st: .7 }); k.ring(.468, .03, { color: 0x8f1522, mat: KNIT, at: [0, .04, 0], steps: 30, seg: 6 }); k.ball(.04, undefined, undefined, { color: DARK, at: [0, .62, 0], seg: 8 }); k.tube([[0, .62, 0], [.2, .64, .16], [.36, .52, .26], [.41, .28, .3]], .018, { color: DARK, mat: YARN, steps: 12, seg: 5 }); k.ball(.05, .05, .05, { color: GOLD, mat: YARN, at: [.41, .27, .3], seg: 8 }); for (let i = 0; i < 6; i++) k.tube([[.41, .26, .3], [.41 + cos(i) * .045, .06, .3 + sin(i) * .045]], .017, { color: DARK, mat: YARN, steps: 3, seg: 4 }); });
    // Der Spieß verlängert den Arm. Die Tüte klebt am Ende, egal wie er sie schwenkt.
    k.group({ bone: B.prop, at: [.53, .47, .08], rot: [PI, 0, 0] }, () => { k.cyl(.035, .035, 1.95, { color: STEEL, mat: FOIL, seg: 10, at: [0, .75, 0] }); k.cyl(.055, .055, .5, { color: 0x7a4a2a, mat: KRAFT, seg: 12, at: [0, -.05, 0] }); for (const y of [.22, -.31]) k.ring(.055, .016, { color: BRASS, mat: PLAIN, at: [0, y, 0], steps: 14, seg: 5 }); k.box(.2, .3, .035, { color: STEEL, mat: FOIL, bevel: .02, at: [0, 1.78, 0] }); cone(k, .98, { at: [0, 1.7, .05] }); });
    // Glöckchen in der anderen Hand
    k.group({ bone: B.foreL, at: [-.53, .4, .1], rot: [.2, 0, 0] }, () => { k.cyl(.03, .03, .2, { color: 0x7a4a2a, mat: KRAFT, seg: 8 }); k.lathe([[.035, -.1], [.07, -.16], [.085, -.26], [.13, -.33]], { color: BRASS, mat: FOIL, seg: 18 }); k.ball(.035, undefined, undefined, { color: DARK, at: [0, -.33, 0], seg: 8 }); });
  } };
/* Eiswagen: rot-weiße Schürze, drei Messingkübel, Glockenreihe und ein Nazar-Auge */
function cart() {
  const k = new Kit(), W = 1.28;
  k.box(W * 2, .74, .92, { color: WINE, mat: FELT, st: .7, bevel: .05, at: [0, .78, 0] }); k.box(W * 2 + .16, .09, 1.06, { color: 0xd9ad74, mat: KRAFT, bevel: .03, at: [0, 1.18, 0] });
  for (let i = 0; i < 10; i++) { const x = -W + (i + .5) * W / 5; k.cut([[-W / 10, 0], [W / 10, 0], [W / 10, -.26], [W / 20, -.35], [0, -.38], [-W / 20, -.35], [-W / 10, -.26]], .03, { color: i % 2 ? CREAM : 0xd8432f, mat: FELT, at: [x, 1.13, .52] }); }
  for (const s of [-1, 1]) { k.group({ at: [s * .84, .36, .5], rot: [PI / 2, 0, 0] }, () => { k.ring(.33, .05, { color: BRASS, mat: YARN, steps: 30, seg: 8 }); for (let i = 0; i < 4; i++) k.tube([[cos(i * PI / 4) * .32, 0, sin(i * PI / 4) * .32], [-cos(i * PI / 4) * .32, 0, -sin(i * PI / 4) * .32]], .02, { color: BRASS, mat: YARN, steps: 2, seg: 6 }); k.ball(.07, .06, .07, { color: CREAM, mat: CROCHET, seg: 10 }); }); k.cyl(.05, .06, .42, { color: 0x7a4a2a, mat: KRAFT, seg: 8, at: [s * 1.12, .2, -.3] }); }
  k.group({ at: [0, .7, .49] }, () => { for (const [r, c, z] of [[.23, 0x1d4fa8, 0], [.16, 0xffffff, .025], [.1, 0x62b8ea, .05], [.05, 0x14141c, .075]]) k.cut(disc(r), .03, { color: c, mat: FELT, at: [0, 0, z] }); });
  for (const [x, c] of [[-.78, PISTACHE], [0, MILK], [.78, CHERRY]]) {
    k.lathe([[.24, 0], [.31, .06], [.33, .24], [.35, .26], [.3, .27]], { color: BRASS, mat: FOIL, seg: 28, at: [x, 1.22, .04] }); k.ring(.34, .025, { color: 0xffd77a, mat: PLAIN, at: [x, 1.48, .04], steps: 28, seg: 6 });
    k.ball(.29, .22, .29, { color: c, mat: CROCHET, st: .4, seg: 20, at: [x, 1.5, .04] }); k.ball(.15, .14, .15, { color: c, mat: CROCHET, st: .3, seg: 14, at: [x + .06, 1.68, .02] }); k.cyl(.018, .018, .5, { color: STEEL, mat: FOIL, seg: 7, at: [x - .14, 1.72, 0], rot: [0, 0, .35] });
  }
  for (const s of [-1, 1]) k.cyl(.03, .03, .95, { color: BRASS, mat: YARN, seg: 8, at: [s * 1.24, 1.68, -.3] }); 
  return k;
}
export function createIce(scene, shadows, host) {
  let dressed = null, mesh = null, shade, bones, on = false, from = -99, off = -99, thud = false;
  function make() {
    // Die Glocken hängen am Bügel und schwingen einzeln
    const k = cart(); k.tube([[-1.24, 2.14, -.3], [0, 2.2, -.3], [1.24, 2.14, -.3]], .03, { color: BRASS, mat: YARN, steps: 10, seg: 7 }); const joints = [[-1, 0, 0, 0]]; [-1.02, -.76, .76, 1.02].forEach((x, i) => { joints.push([0, x, 2.14, -.3]); k.group({ at: [x, 2.14, -.3], bone: i + 1 }, () => { k.tube([[0, 0, 0], [0, -.08, 0]], .012, { color: DARK, steps: 2, seg: 4 }); k.lathe([[.03, -.07], [.075, -.12], [.09, -.23], [.135, -.3]], { color: BRASS, mat: FOIL, seg: 18 }); k.ball(.035, undefined, undefined, { color: DARK, seg: 7, at: [0, -.31, 0] }); }); });
    bones = rig(joints); const g = k.build(); mesh = new T.Mesh(g, wool({ rig: bones.out })); shade = new T.Mesh(g, caster(bones.out)); mesh.frustumCulled = shade.frustumCulled = false; shade.matrixAutoUpdate = false; shade.matrixWorld = mesh.matrixWorld; mesh.position.set(0, 0, .5); mesh.scale.setScalar(.78); mesh.layers.enable(1); scene.add(mesh); shadows.add(shade);
  }
  const wearIt = g => { host.group.geometry = host.caster.geometry = g; };
  return {
    get on() { return on; },
    start(t) { if (on) return; if (!mesh) make(); host.plain ||= host.group.geometry; dressed ||= buildPerson(SELLER); wearIt(dressed); on = host.iced = true; from = t; thud = false; },
    stop(t) { if (!on) return; on = host.iced = false; off = t; wearIt(host.wear || host.plain); if (host.busy?.kind === 'dondurma') host.busy = null; },
    update(t, calm, bang) {
      if (!mesh) return; const a = t - from, b = t - off; mesh.visible = shade.visible = on || b < .7; if (!mesh.visible) return;
      if (on && !(host.busy && t < host.busy.until)) host.gesture('dondurma', 60, t);
      const fall = calm ? 1 : clamp(a / .42), h = a - .42, e = h > 0 && !calm ? Math.exp(-h * 6) * cos(h * 22) : 0, P = bones.pose; if (on && fall >= 1 && !thud) { thud = true; bang?.(); }
      P[1] = on ? (1 - fall * fall) * 7 : clamp(b / .6) ** 2 * 8; P[7] = 1 - e * .13; P[6] = P[8] = 1 + e * .07; for (let i = 1; i < 5; i++) P[i * 9 + 5] = sin(t * 11 + i * 1.3) * (.16 + .5 * Math.exp(-max0(h) * 1.4)); bones.solve();
    },
  };
}
const max0 = v => v > 0 ? v : 0;
