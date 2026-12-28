/* Emotes: Bewegungen auf Knopfdruck. Dieselbe Figur turnt am Pult, in der Blase unter der Kopfzeile und im Auswahlmenü. */
import { T, Kit, rig, wool, caster, clamp, mix, smooth, sin, cos, abs, max, min, PI, TAU, sqrt, KNIT, FELT, CROCHET, YARN, PLAIN, FOIL } from './wool.mjs';
import { Actor, PART as B } from './figures.mjs';
import { paperRoll } from './gags.mjs';
import { glyph, GOLD, CREAM, INK } from './set.mjs';
const J = 9, X = 0, Y = 1, Z = 2, RX = 3, RY = 4, RZ = 5, SX = 6, SY = 7, SZ = 8;

// ---------- Requisiten: ein Netz für alle, jedes Teil hat seinen Knochen ----------
const P = { six: 1, seven: 2, roll: [3, 4, 5], mug: 6, finger: [7, 8], violin: 9, bow: 10, bucket: 11, rain: [12, 13, 14], tear: [15, 16], z: [17, 18, 19] };
let propGeometry = null;
function buildProps() {
  const k = new Kit(), on = (bone, fn) => k.group({ bone }, () => fn(k));
  for (const [bone, d, c] of [[P.six, '6', GOLD], [P.seven, '7', 0x59c8f0]]) on(bone, () => { glyph(k, d, 1.5, INK, [0, 0, -.05]); glyph(k, d, 1.36, c, [0, .02, .06], { glow: .25 }); });
  P.roll.forEach(b => on(b, () => paperRoll(k, .2, .32)));
  on(P.mug, () => { k.cyl(.19, .17, .4, { color: 0xf2a92c, mat: PLAIN, seg: 18 }); for (const y of [-.17, .16]) k.ring(.185, .022, { color: 0xc77f16, at: [0, y, 0], steps: 20, seg: 6 }); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; k.ball(.1, .08, .1, { color: 0xfffaf0, mat: CROCHET, st: .2, seg: 9, at: [cos(a) * .12, .23, sin(a) * .12] }); } k.ball(.14, .11, .14, { color: 0xfffaf0, mat: CROCHET, st: .2, seg: 10, at: [0, .27, 0] }); k.ring(.12, .036, { color: 0xf2a92c, at: [.23, 0, 0], rot: [PI / 2, 0, 0], steps: 16, seg: 7 }); });
  // Schaumstoff-Mittelfinger von Oma Inge, mit Spitzenmanschette
  P.finger.forEach(b => on(b, () => { k.ball(.2, .19, .15, { color: 0xf9d8bd, mat: CROCHET, st: .26, seg: 14 }); for (const x of [-.13, .13]) k.ball(.075, .09, .1, { color: 0xf3c9a8, mat: CROCHET, st: .22, seg: 9, at: [x, .13, .07] }); k.tube([[0, .06, .02], [0, .32, .03], [0, .56, .01]], .082, { color: 0xf9d8bd, mat: CROCHET, st: .24, steps: 7, seg: 10 }); k.ball(.06, .07, .03, { color: 0xb06a9a, mat: FELT, seg: 9, at: [0, .57, .075] }); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; k.ball(.06, undefined, undefined, { color: 0xffffff, mat: CROCHET, st: .2, seg: 7, at: [cos(a) * .17, -.19, sin(a) * .13] }); } }));
  // Die kleinste Geige der Welt
  on(P.violin, () => { const wood = { color: 0xe8892f, mat: CROCHET, st: .16 }; k.ball(.15, .055, .16, { ...wood, seg: 14, at: [0, 0, 0] }); k.ball(.115, .05, .12, { ...wood, seg: 14, at: [0, 0, .2] }); k.tube([[0, .02, .28], [0, .03, .58]], .026, { color: 0x4a2b20, mat: PLAIN, steps: 3, seg: 7 }); k.ball(.045, undefined, undefined, { color: 0x4a2b20, seg: 8, at: [0, .02, .6] }); for (const x of [-.022, 0, .022]) k.tube([[x, .062, -.1], [x, .062, .56]], .005, { color: CREAM, mat: PLAIN, steps: 2, seg: 4 }); for (const s of [-1, 1]) k.tube([[s * .06, .056, .02], [s * .045, .06, .09], [s * .07, .056, .15]], .01, { color: 0x2b1a14, steps: 4, seg: 4 }); });
  on(P.bow, () => { k.tube([[-.42, 0, 0], [0, .03, 0], [.42, 0, 0]], .02, { color: 0x4a2b20, mat: PLAIN, steps: 8, seg: 6 }); k.tube([[-.4, -.045, 0], [.4, -.045, 0]], .009, { color: 0xfffaf0, mat: YARN, steps: 2, seg: 4 }); k.box(.06, .07, .035, { color: 0x2b1a14, at: [.34, -.02, 0] }); });
  on(P.bucket, () => { k.lathe([[.27, -.3], [.38, .22], [.41, .24], [.38, .2], [.26, -.25], [0, -.26]], { color: 0xd8dde6, mat: FOIL, seg: 24 }); k.ring(.4, .03, { color: 0xb9c2d2, mat: FOIL, at: [0, .23, 0], steps: 26, seg: 7 }); });
  P.rain.forEach((b, i) => on(b, () => { for (const q of [0, 1]) { const c = [0xdf4a35, 0xf2b632, 0x74a85a, 0x2f7fc4, 0xe889a0, 0x8a63b8][i * 2 + q]; k.tube([[q * .07 - .035, 0, 0], [q * .07 - .035 + sin(i + q) * .03, -.5, 0], [q * .07 - .035, -1, 0]], .046, { color: c, mat: YARN, steps: 7, seg: 7 }); } }));
  // Tränen spritzen im Bogen zur Seite
  P.tear.forEach((b, i) => on(b, () => { const s = i ? 1 : -1; for (const [w, h, c, r] of [[.95, .42, 0x59b7ef, .06], [.75, .24, 0xa8def8, .045], [1.12, .3, 0x3d95dc, .04]]) k.tube(Array.from({ length: 9 }, (_, n) => { const u = n / 8; return [s * u * w, h * 4 * u * (1 - u) * .8 - u * u * 1.0, u * .16]; }), t => r * (.55 + t * .8), { color: c, mat: YARN, st: .2, steps: 18, seg: 8 }); }));
  P.z.forEach(b => on(b, () => { glyph(k, 'Z', 1.0, INK, [0, 0, -.04]); glyph(k, 'Z', .92, CREAM, [0, .01, .04], { glow: .4 }); }));
  return k.build();
}
class Props {
  constructor() { const joints = [[-1, 0, 0, 0], ...Array.from({ length: 19 }, () => [0, 0, 0, 0])]; propGeometry ||= buildProps(); this.bones = rig(joints); this.mesh = new T.Mesh(propGeometry, wool({ rig: this.bones.out, shadow: false, side: 2 })); this.mesh.frustumCulled = false; this.clear(); }
  clear() { const p = this.bones.pose; for (let i = 1; i < 20; i++) p[i * J + SX] = p[i * J + SY] = p[i * J + SZ] = 0; this.used = 0; }
  put(id, x, y, z, rx = 0, ry = 0, rz = 0, s = 1, sy = s, sz = s) { if (s <= .001) return; const p = this.bones.pose, b = id * J; p[b] = x; p[b + 1] = y; p[b + 2] = z; p[b + 3] = rx; p[b + 4] = ry; p[b + 5] = rz; p[b + 6] = s; p[b + 7] = sy; p[b + 8] = sz; this.used++; }
  solve() { this.mesh.visible = this.used > 0; if (this.used) this.bones.solve(); }
}

// ---------- Arme, die ein Ziel greifen ----------
const L1 = .37, L2 = .38;
const angles = (x, y, z) => { let p = Math.atan2(-z, -y); if (p > 1.35) p -= TAU; return [p, Math.asin(clamp(x, -1, 1))]; };
/* Führt die Hand zu x, y, z (Maße der Figur). px, py, pz zeigt, wohin der Ellbogen ausweicht. */
function reach(set, side, x, y, z, px = side * .6, py = -.7, pz = -.2) {
  const sx = side * .42, sy = 1.2; let dx = x - sx, dy = y - sy, dz = z; const far = sqrt(dx * dx + dy * dy + dz * dz) || .01, D = clamp(far, .14, (L1 + L2) * .995); dx /= far; dy /= far; dz /= far;
  const a = (L1 * L1 - L2 * L2 + D * D) / (2 * D), h = sqrt(max(0, L1 * L1 - a * a)), d = px * dx + py * dy + pz * dz; let qx = px - d * dx, qy = py - d * dy, qz = pz - d * dz; const l = Math.hypot(qx, qy, qz) || 1; qx /= l; qy /= l; qz /= l;
  const ex = dx * a + qx * h, ey = dy * a + qy * h, ez = dz * a + qz * h, [p, r] = angles(ex / L1, ey / L1, ez / L1), fx = (dx * D - ex) / L2, fy = (dy * D - ey) / L2, fz = (dz * D - ez) / L2;
  const gy = cos(p) * fy + sin(p) * fz, gz = -sin(p) * fy + cos(p) * fz, [e, f] = angles(cos(r) * fx + sin(r) * gy, -sin(r) * fx + cos(r) * gy, gz), U = side < 0 ? B.armL : B.armR, F = side < 0 ? B.foreL : B.foreR;
  set(U, RX, p); set(U, RY, 0); set(U, RZ, r); set(F, RX, e); set(F, RY, 0); set(F, RZ, f);
}
const FACE = { open: [0, 0, .75, .03], joy: [0, 0, 1.1, .05], smug: [1, 0, 0, -.03], happy: [1, 0, .25, .02], sad: [0, 1, 0, -.04], wide: [0, 0, 1.5, .06], shut: [.55, 0, 0, 0], ooh: [0, 0, .42, .05] };
const beat = (q, v) => abs(sin(q * v)), hold = (q, a, b, c, d) => smooth(a, b, q) * (1 - smooth(c, d, q));

/* len: Sekunden. pose schreibt die Haltung und gibt das Gesicht zurück, props setzt danach die Requisiten. */
export const EMOTES = {
  // ----- vom Publikum geklaut -----
  six: { len: 3.8, pose(q, { set, add }) { const w = sin(q * 7.4); for (const s of [-1, 1]) reach(set, s, s * .56, 1.22 + .26 * s * w, .5); add(B.root, Y, .16 + abs(w) * .08); add(B.body, RZ, w * .12); add(B.head, RZ, -w * .2); return FACE.joy; },
    props(q, a, put, hand, k) { for (const [id, s] of [[P.six, -1], [P.seven, 1]]) { const h = hand(s); put(id, h[0] + s * .16, h[1] + .58, h[2] + .06, 0, 0, sin(q * 7.4) * .14, k * .92); } } },
  roll: { len: 4.4, pose(q, { set, add }) { const w = q / .42 * PI; for (const s of [-1, 1]) reach(set, s, s * .5, 1.12 + .1 * sin(w + (s > 0 ? PI : 0)), .5); add(B.root, Y, .12 + beat(q, 7) * .04); add(B.head, RX, -.3); add(B.head, RY, sin(q * 7) * .16); add(B.body, RZ, sin(q * 7) * .05); return q > 3.7 ? FACE.joy : FACE.ooh; },
    props(q, a, put, hand, k) { const beats = q / .42, H = [hand(-1), hand(1)]; P.roll.forEach((id, i) => { const ph = beats - i + 3, cyc = Math.floor(ph / 3), turn = ph - cyc * 3, side = ((cyc * 3 + i) % 2 + 2) % 2, from = H[side], to = H[1 - side], u = clamp(turn / 2.4), y = turn < 2.4 ? 5.4 * u * (1 - u) : 0; put(id, mix(from[0], to[0], u), mix(from[1], to[1], u) + y + .14, mix(from[2], to[2], u) + .08 + sin(u * PI) * .25, q * 9 + i, 0, sin(q * 3 + i) * .4, k); }); } },
  beer: { len: 4.4, pose(q, { set, add }) { const up = hold(q, .05, .3, .8, 1.1), d = hold(q, 1, 1.35, 2.55, 2.85), burp = hold(q, 3, 3.1, 3.7, 3.95); reach(set, 1, mix(mix(.55, .62, up), .3, d), mix(mix(1.08, 1.78, up), 1.42, d), mix(.52, .56, d), .8, -.5, 0); reach(set, -1, -.5, mix(.92, 1.05, burp), .5); add(B.root, Y, .12); add(B.body, RZ, sin(q * 2.4) * .1); add(B.head, RZ, sin(q * 2.4 + .8) * .16); add(B.head, RX, -.34 * d - .16 * burp + sin(q * 38) * .03 * burp); add(B.body, RX, -.08 * d + .1 * burp); return burp > .4 ? FACE.wide : d > .4 ? FACE.ooh : up > .4 ? FACE.joy : FACE.happy; },
    props(q, a, put, hand, k) { const h = hand(1), d = hold(q, 1, 1.35, 2.55, 2.85); put(P.mug, h[0] - .04, h[1] + .12, h[2] + .15, -1.15 * d, 0, .1 * sin(q * 5) * (1 - d), k * 1.12); } },
  sleep: { len: 4.8, pose(q, { set, add }) { const wake = q > 3.75, s = smooth(.1, .8, q); if (wake) { const e = Math.exp(-(q - 3.75) * 3); for (const i of [-1, 1]) reach(set, i, i * .62, 1.6, .35); add(B.root, Y, .5 * e); add(B.head, RY, sin(q * 17) * .4 * e); add(B.body, RX, -.12); return FACE.wide; } for (const i of [-1, 1]) reach(set, i, i * -.06, .98, .5, i, -.1, .2); const b = sin(q * 2.6); add(B.head, RX, .34 * s + b * .05); add(B.head, RZ, .36 * s); add(B.body, RX, .12 * s); add(B.body, SY, b * .025); set(B.eyes, SY, .05); return b > 0 ? FACE.open : FACE.shut; },
    props(q, a, put, hand, k) { const p = a.rig.point(B.head, .3, 2.35, .3), on = smooth(.5, 1, q) * (1 - smooth(3.7, 3.8, q)); P.z.forEach((id, i) => { const u = (q * .42 + i / 3) % 1; put(id, p[0] + .12 + sin(u * 6 + i) * .16 + u * .3, p[1] + u * 1.0, p[2] + .2, 0, 0, sin(u * 5) * .3, on * (.3 + u * .62) * (1 - smooth(.8, 1, u))); }); } },
  barf: { len: 4.4, pose(q, { set, add }) { const g = hold(q, 1, 1.25, 3, 3.35), pre = hold(q, .1, .5, .9, 1.1), after = smooth(3.5, 3.8, q); for (const s of [-1, 1]) reach(set, s, s * .4, mix(1.04, .9, after), .56, s, -.4, 0); if (after > .3) reach(set, 1, .6, 1.62, .4, 1, -.4, 0); add(B.root, Y, .12); add(B.body, RX, .04 + .2 * g - .1 * pre); add(B.head, RX, -.22 * pre + .3 * g + sin(q * 34) * .03 * g); add(B.head, RZ, sin(q * 13) * .07 * pre); return after > .3 ? FACE.joy : g > .3 ? FACE.wide : FACE.sad; },
    props(q, a, put, hand, k) { const g = hold(q, 1.08, 1.3, 2.95, 3.25), l = hand(-1), b = [0, l[1] + .02, .78]; put(P.bucket, b[0], b[1] - .12, b[2], .06, 0, sin(q * 21) * .03 * g, k); if (g > .02) { const m = a.rig.point(B.head, 0, 1.6, .6), len = m[1] - b[1] + .1; P.rain.forEach((id, i) => put(id, m[0] + (i - 1) * .1, m[1], m[2] + .02, -Math.atan2(b[2] - m[2], len) + sin(q * 24 + i) * .04, 0, (i - 1) * .05 + sin(q * 19 + i * 2) * .03, 1, len * g, 1)); } } },
  inge: { len: 3.8, pose(q, { set, add }) { const a = smooth(.15, .4, q), b = smooth(1.1, 1.35, q), w = q > 1.9 ? sin(q * 11) : 0; reach(set, 1, mix(.45, .62, a), mix(.9, 1.52 + w * .1, a), .48, 1, -.6, 0); reach(set, -1, mix(-.45, -.62, b), mix(.9, 1.52 - w * .1, b), .48, -1, -.6, 0); add(B.root, Y, .14); add(B.head, RZ, sin(q * 3.2) * .14); add(B.head, RX, -.1); add(B.head, RY, sin(q * 2) * .14); return q > 1.9 ? FACE.happy : FACE.smug; },
    props(q, a, put, hand, k) { const pop = (from, s) => { const u = clamp((q - from) / .3), h = hand(s); put(s > 0 ? P.finger[0] : P.finger[1], h[0], h[1] + .04, h[2] + .04, .08, 0, -s * .06, k * smooth(0, .2, u) * (1 + sin(u * PI) * .3) * 1.12); }; if (q > .3) pop(.3, 1); if (q > 1.25) pop(1.25, -1); } },
  // ----- neu, macht das Publikum jetzt nach -----
  dab: { len: 3.4, pose(q, { set, add }) { const n = q < 1.35 ? 1 : q < 2.35 ? -1 : 1, from = q < 1.35 ? 0 : q < 2.35 ? 1.35 : 2.35, k = smooth(.1, .24, q - from), pulse = .03 * sin((q - from) * 20) * Math.exp(-(q - from - .24) * 4); reach(set, n, mix(n * .5, n * 1.02, k), mix(1.0, 1.62 + pulse, k), mix(.5, .12, k), n, -.3, 0); reach(set, -n, mix(-n * .5, -n * .02, k), mix(1.0, 1.52 + pulse, k), mix(.5, .56, k), -n, .15, .5); add(B.head, RX, .34 * k); add(B.head, RY, -n * .5 * k); add(B.head, RZ, n * .3 * k); add(B.body, RZ, n * .16 * k); add(B.root, Y, .1 + (1 - k) * .1); return FACE.smug; } },
  floss: { len: 4.6, pose(q, { set, add }) { const v = q * 10.4, w = sin(v), c = clamp(w * 1.7, -1, 1), back = Math.floor(v / PI + .5) % 2 ? 1 : -1; for (const s of [-1, 1]) reach(set, s, s * .38 + c * .5, .74, back * s * .42, c, -.2, back * s * .3); add(B.root, X, -c * .13); add(B.root, Y, .2 + abs(w) * .05); add(B.body, RZ, c * .17); add(B.head, RZ, -c * .19); add(B.head, RX, -.05); add(B.head, RY, sin(q * 1.3) * .2); return FACE.smug; } },
  chicken: { len: 4.2, pose(q, { set, add }) { const f = beat(q, 9), peck = hold(q % 2.1, 1.3, 1.45, 1.75, 1.9), n = Math.pow(beat(q, 4.5), 3); for (const s of [-1, 1]) reach(set, s, s * .44, 1.14, .16, s, -.75 + f * 1.45, -.1); add(B.root, Y, .16 + f * .06); add(B.body, RX, .1 + .26 * peck); add(B.head, Z, .2 * n); add(B.head, RX, .38 * peck - .08 * n); add(B.head, RY, (Math.floor(q * 1.43) % 2 ? 1 : -1) * .5 * (1 - peck)); add(B.body, RZ, sin(q * 9) * .07); return n > .35 ? FACE.open : FACE.ooh; } },
  violin: { len: 4.6, pose(q, { set, add }) { const w = sin(q * 5.2 + sin(q * 2.1) * .9); reach(set, -1, -.5, 1.46, .5, -.5, -.9, 0); reach(set, 1, .12 + w * .16, 1.38 - w * .05, .55, 1, -.5, 0); add(B.root, Y, .12); add(B.head, RZ, .24 + w * .04); add(B.head, RY, -.26); add(B.head, RX, .1); add(B.body, RZ, sin(q * 2.6) * .09); set(B.eyes, SY, q % 2.3 < 1.6 ? .05 : 1); return FACE.sad; },
    props(q, a, put, hand, k) { const l = hand(-1), r = hand(1); put(P.violin, l[0] + .14, l[1] + .03, l[2] + .16, -.62, -.95, .35, k * 1.25); put(P.bow, r[0] - .22, r[1] + .13, r[2] + .1, 0, .1, .2, k * 1.05); } },
  flex: { len: 4.2, pose(q, { set, add }) { const two = smooth(1.7, 1.95, q) * (1 - smooth(3.9, 4.1, q)), pump = .5 + .5 * sin(q * 12), kiss = hold(q, 2.7, 2.85, 3.3, 3.5); for (const s of [-1, 1]) { const f = s > 0 ? 1 : 1 - two; reach(set, s, mix(s * .3, s * .86, f), mix(1.0, 1.6 + pump * .05, f), mix(.52, .12, f), s, mix(-.5, -.12, f), 0); const U = s > 0 ? B.armR : B.armL, big = 1.16 + pump * .22 * f; set(U, SX, big); set(U, SZ, big); } add(B.root, Y, .14); add(B.body, SX, .07 + pump * .03); add(B.body, RX, -.07); add(B.body, RZ, -.08 * two); add(B.head, RY, .75 * two); add(B.head, RZ, -.2 * kiss); add(B.head, Z, .06 * kiss); set(B.browL, Y, .04 * pump); set(B.browR, Y, .04 * (1 - pump)); return kiss > .4 ? FACE.ooh : FACE.smug; } },
  cry: { len: 4.2, pose(q, { set, add }) { const w = sin(q * 13); for (const s of [-1, 1]) reach(set, s, s * (.5 + .03 * w), 1.46 + .05 * sin(q * 13 + s), .5, s, -.5, 0); add(B.root, Y, .1 + beat(q, 6.5) * .05); add(B.head, RX, -.24 + sin(q * 13) * .03); add(B.head, RZ, sin(q * 4) * .13); add(B.body, SY, w * .025); set(B.eyes, SY, .05); return [0, 0, 1.25 + .2 * w, -.03]; },
    props(q, a, put, hand, k) { const on = k * smooth(.2, .5, q); P.tear.forEach((id, i) => { const s = i ? 1 : -1, p = a.rig.point(B.head, s * .34, 1.9, .54), u = .92 + .1 * sin(q * 17 + i * 2); put(id, p[0], p[1], p[2], 0, 0, s * .06 * sin(q * 9), on * u, on * (.92 + .12 * sin(q * 14 + i)), on); }); } },
};
/* Startet die Bewegung auf einer Figur. Der Actor ruft pose auf, bis die Zeit um ist. */
export const start = (actor, id, t) => { const e = EMOTES[id]; if (e) actor.emote = { id, pose: e.pose, from: t, until: t + e.len }; };
function dress(props, actor, t) {
  props.clear(); const e = actor.emote; if (e && t < e.until && EMOTES[e.id].props) { const q = t - e.from, k = smooth(.05, .3, q) * (1 - smooth(EMOTES[e.id].len - .28, EMOTES[e.id].len - .04, q)), hand = s => actor.rig.point(s < 0 ? B.foreL : B.foreR, s * .53, .45, .06); EMOTES[e.id].props(q, actor, (...a) => props.put(...a), hand, k); } props.solve();
}

export function createEmotes(shadows, players, renderer, light) {
  const own = players.map(p => { const x = new Props(); p.group.add(x.mesh); x.shade = new T.Mesh(propGeometry, caster(x.bones.out)); x.shade.frustumCulled = false; x.shade.matrixAutoUpdate = false; x.shade.matrixWorld = x.mesh.matrixWorld; shadows.add(x.shade); return x; });
  // ---------- Kleine Extrabühne für Blase und Menü ----------
  const booth = new T.Scene(), camera = new T.PerspectiveCamera(21, 1, .1, 30), views = new Map(), back = new T.Color(), old = new T.Color(); let turn = 0; camera.position.set(0, 2.15, 7.3); camera.lookAt(0, 1.92, 0); camera.updateMatrixWorld();
  // Für die Garderobe: ganze Figur, dreht sich gemächlich und hüpft bei jedem neuen Teil (data-hop zählt hoch, data-yaw dreht).
  const mirror = new T.PerspectiveCamera(21, 1, .1, 30); mirror.position.set(0, 2.15, 10.6); mirror.lookAt(0, 1.72, 0); mirror.updateMatrixWorld();
  function open(canvas, { i, id = null, loop = false }, t) {
    const a = new Actor(players[i].group.geometry, { shadow: false }), props = new Props(); a.group.add(props.mesh); a.group.rotation.y = i ? -.14 : .14; a.group.visible = false; booth.add(a.group); start(a, id, t); a.seed = 1; views.set(canvas, { a, props, i, id, loop, seen: t, first: true, g: canvas.getContext('2d'), back: id ? i ? 0xc9e6f2 : 0xffe3b0 : i ? 0xa9d3e8 : 0xf6bd8f });
  }
  function close(canvas) { const v = views.get(canvas); if (!v) return; views.delete(canvas); booth.remove(v.a.group); v.a.group.material.dispose(); v.a.caster.material.dispose(); v.props.mesh.material.dispose(); }
  function film(canvas, v, t, width, height) {
    const a = v.a, dt = min(.12, t - v.seen); v.seen = t; if (v.loop && (!a.emote || t > a.emote.until + .35)) start(a, v.id, t); if (!v.id) { if (v.hop !== canvas.dataset.hop) { if (v.hop !== undefined) a.gesture('cheer', 1.05, t); v.hop = canvas.dataset.hop; } a.group.rotation.y = Number(canvas.dataset.yaw || 0) + sin(t * .55) * .4; } a.group.geometry = a.caster.geometry = players[v.i].group.geometry;
    if (v.first) { v.first = false; for (let n = 0; n < 8; n++) a.update(t, .05, false); } a.update(t, dt, false); dress(v.props, a, t);
    const dpr = renderer.getPixelRatio(), size = Math.floor(min(canvas.width * 1.6 / dpr, width, height)), px = Math.floor(size * dpr); a.group.visible = true; renderer.setViewport(0, 0, size, size); renderer.setScissor(0, 0, size, size); renderer.setClearColor(back.setHex(v.back), 1); renderer.render(booth, v.id ? camera : mirror); a.group.visible = false;
    v.g.imageSmoothingQuality = 'high'; v.g.drawImage(renderer.domElement, 0, renderer.domElement.height - px, px, px, 0, 0, canvas.width, canvas.height);
  }
  return {
    play(i, id, t) { start(players[i], id, t); }, stop(i) { players[i].emote = null; }, open, close, get busy() { return views.size > 0; },
    update(t) { own.forEach((x, i) => { dress(x, players[i], t); x.shade.visible = x.mesh.visible; }); },
    /* Vor dem großen Bild: Jede Blase und jedes Menüfeld wird kurz gefilmt und auf seine Leinwand kopiert. */
    film(t, width, height) {
      if (!views.size) return; const list = [...views], n = min(list.length, 4), alpha = renderer.getClearAlpha(), keep = [light.uHouse.value, light.uSpot.value.clone(), light.uFlash.value.clone()]; renderer.getClearColor(old); light.uHouse.value = 1.05; light.uSpot.value.set(.75, .75, .75); light.uFlash.value.set(0, 0, 0); renderer.setRenderTarget(null); renderer.setScissorTest(true);
      const live = list.filter(([, v]) => !v.loop), rest = list.filter(([, v]) => v.loop); for (const [c, v] of live) film(c, v, t, width, height); for (let q = 0; q < min(n, rest.length); q++) { const [c, v] = rest[turn++ % rest.length]; film(c, v, t, width, height); }
      renderer.setScissorTest(false); renderer.setViewport(0, 0, width, height); renderer.setScissor(0, 0, width, height); renderer.setClearColor(old, alpha); [light.uHouse.value] = keep; light.uSpot.value.copy(keep[1]); light.uFlash.value.copy(keep[2]);
    },
  };
}
