/* Törken Tücke, zweiter Teil: Hinter Pult Rot wächst ein Minarett aus der Bühne. Oben steht ein Muezzin mit Megafon und kommentiert das Eis.
   Er ruft nie zum Gebet, der Witz geht immer auf den Eisverkäufer. */
import { T, Kit, rig, wool, caster, clamp, sin, cos, PI, TAU, KNIT, FELT, CROCHET, YARN, PLAIN, FOIL } from './wool.mjs';
import { Actor, buildPerson, JOACHIM } from './figures.mjs';
const AT = [-6.05, 0, -2.9], TURN = .36, DECK = 3.98, BIG = .8, TOP = DECK * BIG, SIZE = .56, LOOK = 1.05, STONE = 0xf0dcb4, TILE = 0x1f8a94, GOLD = 0xf2b632, DARK = 0x2b1c18, WHITE = 0xfff8ea;
const arch = (w, h) => [[-w, 0], [w, 0], [w, h], ...[1, 2, 3, 4, 5].map(i => [cos(i / 6 * PI) * w, h + sin(i / 6 * PI) * w * 1.35]), [-w, h]];
function tower() {
  const k = new Kit();
  k.lathe([[1.02, 0], [1.02, .34], [.74, .5], [.64, 3.1], [.72, 3.24], [1.0, 3.7], [1.06, 3.76]], { color: STONE, mat: CROCHET, st: .34, seg: 44 });
  for (const [r, y, c] of [[1.03, .34, TILE], [.72, .56, GOLD], [.69, 1.72, TILE], [.685, 1.9, GOLD], [.68, 2.08, TILE], [.67, 3.1, GOLD]]) k.ring(r, .055, { color: c, mat: YARN, at: [0, y, 0], steps: 40, seg: 8 });
  // Fliesenband und kleine Fenster
  for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; k.cut([[0, -.13], [.1, 0], [0, .13], [-.1, 0]], .04, { color: i % 2 ? 0xd8432f : TILE, mat: FELT, at: [sin(a) * .7, 2.72, cos(a) * .7], rot: [0, a, 0] }); k.cut(arch(.11, .14), .05, { color: i % 2 ? TILE : 0x2f63b8, mat: FELT, at: [sin(a) * .87, 3.36, cos(a) * .87], rot: [.5, a, 0] }); }
  for (const [a, y] of [[0, 1.05], [.05, 2.2]]) { k.cut(arch(.19, .26), .05, { color: GOLD, mat: FELT, at: [sin(a) * .7, y - .03, cos(a) * .7], rot: [0, a, 0] }); k.cut(arch(.14, .24), .05, { color: 0x3a2430, mat: FELT, at: [sin(a) * .735, y, cos(a) * .735], rot: [0, a, 0] }); }
  // Balkon mit Geländer
  k.cyl(1.08, 1.08, .14, { color: 0xd9ad74, mat: FELT, seg: 44, at: [0, DECK - .1, 0] }); for (const [y, r] of [[DECK + .04, .05], [DECK + .42, .05]]) k.ring(1.03, r, { color: GOLD, mat: YARN, at: [0, y, 0], steps: 44, seg: 8 });
  for (let i = 0; i < 22; i++) { const a = i / 22 * TAU; k.cyl(.028, .028, .4, { color: WHITE, mat: YARN, seg: 7, at: [sin(a) * 1.03, DECK + .23, cos(a) * 1.03] }); }
  // Oberer Schaft mit Tür, darüber das Spitzdach
  k.lathe([[.5, DECK], [.47, 5.95], [.6, 6.12], [.62, 6.2]], { color: STONE, mat: CROCHET, st: .3, seg: 32 }); k.ring(.61, .06, { color: TILE, mat: YARN, at: [0, 6.16, 0], steps: 32, seg: 8 });
  k.lathe([[.72, 6.18], [.66, 6.26], [.34, 7.05], [.08, 7.8], [0, 7.86]], { color: 0x2a6f9e, mat: KNIT, st: .4, seg: 32 }); k.ball(.1, .1, .1, { color: GOLD, mat: FOIL, seg: 14, at: [0, 7.92, 0] });
  k.tube(Array.from({ length: 15 }, (_, i) => { const a = .55 + i / 14 * (TAU - 1.1) + PI / 2; return [cos(a) * .19, 8.22 + sin(a) * .19, 0]; }), t => .012 + sin(t * PI) * .05, { color: GOLD, mat: FOIL, steps: 30, seg: 8 });
  // Lautsprecher links und rechts unterm Dach
  for (const s of [-1, 1]) k.group({ at: [s * .55, 5.82, .2], rot: [PI / 2, 0, -s * .75] }, () => { k.lathe([[.05, 0], [.08, .16], [.22, .42], [.24, .44]], { color: 0xd5dbe2, mat: PLAIN, seg: 20 }); k.cyl(.19, .19, .02, { color: DARK, seg: 18, at: [0, .4, 0] }); });
  return k.build();
}
const CALLER = { ...JOACHIM, style: 'flach', skin: 0xdfa67c, hair: 0x3a2a26, brow: 0x3a2a26, shirt: 0xfff4e0, cuff: TILE, pants: 0xfff4e0, shoe: 0x7a4a2a,
  extra(k, B) {
    // Langes Gewand, offener Mantel, Vollbart
    k.lathe([[.56, .1], [.55, .16], [.47, .6], [.44, .8]], { color: 0xfff4e0, mat: KNIT, st: .4, seg: 30, bone: B.body, scale: [1, 1, .9] }); k.ring(.55, .04, { color: GOLD, mat: YARN, bone: B.body, at: [0, .14, 0], scale: [1, 1, .9], steps: 30, seg: 6 });
    for (const s of [-1, 1]) { k.patch(10, 14, (u, v) => { const y = .2 + v * 1.1, a = s * (.42 + u * 1.75), r = (.53 - v * .14) * (1 - Math.max(0, v - .6) ** 2 * .8) + .03; return [sin(a) * r, y, cos(a) * r * .9]; }, { color: TILE, mat: FELT, st: .5, bone: B.body, inside: s < 0 }); k.ball(.17, .13, .1, { color: 0x3a2a26, mat: YARN, bone: B.head, seg: 12, at: [s * .17, 1.69, .6], rot: [0, 0, -s * .35] }); }
    for (let i = 0; i < 9; i++) { const a = (i / 8 - .5) * 2.5; k.ball(.17, .2, .14, { color: 0x3a2a26, mat: YARN, st: .3, bone: B.head, seg: 12, at: [sin(a) * .56, 1.42 + Math.abs(a) * .13, cos(a) * .46] }); } k.ball(.23, .27, .15, { color: 0x46332d, mat: YARN, st: .3, bone: B.head, seg: 14, at: [0, 1.3, .5] });
    // Dicker Turban mit Goldknopf und Pfauenfeder
    k.ball(.44, .33, .42, { color: TILE, mat: FELT, seg: 20, bone: B.top, at: [0, 2.5, -.03] }); for (const [y, r, w, x, z] of [[2.27, .6, .17, -.12, .12], [2.42, .56, .17, -.05, -.18], [2.56, .46, .15, -.1, .14]]) k.ring(r, w, { color: WHITE, mat: KNIT, st: .3, bone: B.top, at: [0, y, -.03], rot: [x, 0, z], scale: [1, 1, .95], steps: 34, seg: 10 });
    k.ball(.1, .12, .06, { color: GOLD, mat: FOIL, seg: 14, bone: B.top, at: [0, 2.44, .68] }); k.tube([[0, 2.5, .66], [.03, 2.8, .6], [.12, 3.02, .5]], t => .03 + sin(t * PI) * .06, { color: 0x2a6f9e, mat: YARN, bone: B.top, steps: 10, seg: 8 });
    // Megafon: Bei erhobener Hand zeigt es nach vorn
    k.group({ bone: B.prop, at: [.45, .4, .02], rot: [-PI / 2, 0, 0] }, () => { k.lathe([[.06, -.3], [.08, -.26], [.1, 0], [.17, .3], [.36, .66], [.38, .68]], { color: 0xd8432f, mat: FELT, seg: 26 }); k.cyl(.32, .32, .02, { color: DARK, seg: 22, at: [0, .62, 0] }); k.ring(.37, .035, { color: WHITE, mat: YARN, at: [0, .68, 0], steps: 26, seg: 7 }); });
  } };
export function createTower(scene, shadows) {
  let mesh = null, shade, bones, man, on = false, from = -99, off = -99, thud = false;
  function make() {
    bones = rig([[-1, 0, 0, 0]]); const g = tower(); mesh = new T.Mesh(g, wool({ rig: bones.out })); shade = new T.Mesh(g, caster(bones.out)); mesh.frustumCulled = shade.frustumCulled = false; shade.matrixAutoUpdate = false; shade.matrixWorld = mesh.matrixWorld; mesh.position.set(...AT); mesh.rotation.y = TURN; mesh.scale.setScalar(BIG); bones.solve();
    man = new Actor(buildPerson(CALLER)); man.group.scale.setScalar(SIZE); man.group.rotation.y = LOOK; scene.add(mesh, man.group); shadows.add(shade, man.caster);
  }
  const spot = new T.Vector3();
  return {
    get on() { return on; },
    start(t) { if (on) return; if (!mesh) make(); on = true; from = t; thud = false; },
    stop(t) { if (!on) return; on = false; off = t; },
    /* Er setzt das Megafon an. */
    call(seconds, t) { if (on) man.gesture('ruf', seconds, t); },
    point(camera, w, h) { if (!on) return null; spot.set(AT[0] + .35, TOP + 1.75, AT[2]).project(camera); return { x: (spot.x * .5 + .5) * w, y: (.5 - spot.y * .5) * h }; },
    update(t, dt, calm, talk, rumble) {
      if (!mesh) return; const a = t - from, b = t - off, show = on || b < .9; mesh.visible = shade.visible = man.group.visible = man.caster.visible = show; if (!show) return;
      // Schießt aus dem Boden, wippt nach und versinkt am Ende wieder
      const u = clamp(a / .75), h = a - .75, up = on ? calm ? 1 : u >= 1 ? 1 + Math.exp(-h * 5) * sin(h * 17) * .035 : 1 - (1 - u) ** 3 : 1 - clamp(b / .8) ** 2, y = (up - 1) * 9;
      if (on && u >= 1 && !thud) { thud = true; rumble?.(); }
      const P = bones.pose; P[5] = on && !calm && u < 1 ? sin(t * 46) * .012 : 0; bones.solve(); mesh.position.y = y;
      man.group.position.set(AT[0] + sin(.6) * .56, y + TOP, AT[2] + cos(.6) * .56); man.talk += (talk - man.talk) * (1 - Math.exp(-dt * 22)); man.gaze = [-.35, .5]; man.update(t, dt, calm);
    },
  };
}
