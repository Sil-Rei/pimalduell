/* Tauziehen auf der echten Bühne: Vorn klappt der Boden auf, Matsch blubbert hoch, beide Figuren hechten über ihr Pult und ziehen am Seil.
   set(d) bekommt bei jeder Neuigkeit den Stand vom Server, alles andere ergibt sich daraus. Mit set(null) springen beide zurück und die Klappe geht zu. */
import { T, Kit, rig, wool, caster, light, dice, clamp, mix, smooth, spring, star, sin, cos, abs, max, min, PI, TAU, KNIT, FELT, KRAFT, CROCHET, YARN, PLAIN } from './wool.mjs';
import { PART as B } from './figures.mjs';
import { glyph } from './set.mjs';
const MUD = 0x68391a, DARK = 0x4e2f19, RED = 0xd8432f, BLUE = 0x2f7fc4, GOLD = 0xf2b632, CREAM = 0xfff1d6, INK = 0x1a1518, J = 9, Y = 1, RX = 3, RY = 4, RZ = 5;
/* Ort der Grube, halbe Breite am Anfang, Abstand zum Rand beim Verlieren, Weg pro Zug */
export const PZ = 4.5, W0 = 1.2, GAP = .5, STEP = .19;
const OPEN = 1.7, OUT = 1.85, HOP = .8, LAND = .92, SOUR = [0, 0, .7, -.05], GRIT = [0, 0, .42, -.07], SCARED = [0, 0, 1.15, .07], JOY = [0, 0, 1, .05], SULK = [0, 1, 0, -.05];
/* Der Rand ist nicht ganz rund. Dieselbe Formel steht als Loch im Boden-Shader (wool.mjs). */
const wob = a => 1 + .05 * sin(a * 3 + 1) + .035 * sin(a * 7), turnTo = (dx, dz) => Math.atan2(dx, dz), sides = [-1, 1];

/* o: players, x, y und z der Plätze am Pult, shake(kraft), play(klang, { gain, rate }) */
export function createPit(scene, shadows, o) {
  const { players } = o, v = new T.Vector3(); let t = 0, d = null, on = false, openAt = -99, leaveAt = 0, leaving = false, rx = W0, rz = 1.02, pos = 0, ropeAt = 99, slack = 0, loose = 0, ended = null, built = null, quiet = false, done = {}, ripples = [];
  const P = sides.map((side, i) => ({ side, i, mode: 'desk', at: 0, x: 0, v: 0, heave: -9, by: 1, slip: -9, until: 0, from: [0, 0, 0], mud: 0 }));
  const hit = (id, at, fn) => { if (t >= at && !done[id]) { done[id] = true; if (t < at + .5) fn(); } }, spotX = i => sides[i] * (W0 + GAP + (d?.start ?? 8) * STEP) + pos * STEP;

  // ---------- Bauteile ----------
  function build() {
    const add = (k, bones, o2 = {}, mirrored = true) => { const g = k.build(), mesh = new T.Mesh(g, wool({ rig: bones?.out, side: 2, ...o2 })), shade = new T.Mesh(g, caster(bones?.out)); mesh.frustumCulled = shade.frustumCulled = false; if (mirrored) mesh.layers.enable(1); shade.matrixAutoUpdate = false; shade.matrixWorld = mesh.matrixWorld; scene.add(mesh); return { g, mesh, shade }; };
    // Alles rund um das Loch entsteht am Einheitskreis und wird beim Wachsen neu gelegt: Winkel, Abstand zum Rand, Höhe
    const r = dice(41), k = new Kit(); k.patch(96, 10, (u, w) => { const a = u * TAU, b = w * TAU, th = .15 + .045 * sin(a * 11) + .03 * sin(a * 23 + 2); return [cos(a) * (1.06 + cos(b) * th), .02 + max(-.04, sin(b) * th * .8), sin(a) * (1.06 + cos(b) * th)]; }, { color: DARK, mat: CROCHET, closed: true, inside: true, tiles: [26, 3] });
    k.patch(96, 6, (u, w) => { const a = u * TAU; return [cos(a), mix(.06, -1.9, w), sin(a)]; }, { mat: YARN, closed: true, tiles: [22, 5], paint: (x, y) => y > -.12 ? 0x6fa04a : sin(y * 21) > .2 ? 0x5a371d : DARK });
    for (let i = 0; i < 70; i++) { const a = r() * TAU, q = 1.16 + r() * .34; if (i % 3) k.lathe([[.045, 0], [.03, .12], [0, .2 + r() * .16]], { color: [0x7fb35a, 0x5f9040, 0x93c26c][i % 3], mat: FELT, seg: 5, at: [cos(a) * q, 0, sin(a) * q], rot: [(r() - .5) * .8, 0, (r() - .5) * .8] }); else k.ball(.09 + r() * .11, .035, .08 + r() * .09, { color: i % 2 ? MUD : DARK, mat: PLAIN, seg: 9, at: [cos(a) * (q + .12), .012, sin(a) * (q + .12)] }); }
    const rim = add(k, null, {}, true), src = rim.g.getAttribute('position').array.slice();
    const bed = (() => { const n = 64, m = 16, q = new Kit(), swirl = (x, z) => sin(x * 5 + sin(z * 4) * 1.6) * sin(z * 6 - x * 2); q.patch(n, m, (u, w) => { const a = u * TAU, s = w; return [cos(a) * s, 0, sin(a) * s]; }, { color: MUD, mat: PLAIN, closed: true, inside: false, paint: (x, y, z) => swirl(x, z) > .35 ? 0x7d4a22 : swirl(x, z) < -.4 ? 0x4f2a12 : MUD }); const a = add(q, null, { shadow: true }, false); a.flat = a.g.getAttribute('position').array.slice(); return a; })();
    // Klappe, Ente, Gummistiefel, Blasen und die Fahne am Seil
    const joints = [[-1, 0, 0, 0]], bit = (fn, x = 0) => { joints.push([0, x, 0, 0]); k2.group({ bone: joints.length - 1 }, fn); }, k2 = new Kit();
    for (const s of sides) bit(() => { k2.patch(56, 40, (u, w) => { const x = mix(1, .004, u), a = Math.acos(clamp(x)), h = sin(a); return [s * x * W0 * wob(s > 0 ? a : PI - a), .035, mix(h, -h, w) * 1.02]; }, { mat: KRAFT, inside: s < 0, tiles: [3, 5], paint: (x, y, z) => ((x + z) * 2.3 % 1 + 1) % 1 > .5 ? GOLD : INK }); k2.patch(56, 1, (u, w) => { const x = mix(1, .004, u), a = Math.acos(clamp(x)); return [s * x * W0 * wob(s > 0 ? a : PI - a), mix(.035, -.05, w), sin(a) * 1.02]; }, { color: 0xc99a63, mat: KRAFT }); glyph(k2, '!', .95, RED, [0, 0, 0], { at: [s * .52, .08, 0], rot: [-PI / 2, 0, 0] }); }, s * W0);
    bit(() => { k2.ball(.27, .19, .33, { color: 0xffcf2e, mat: CROCHET, st: .22, seg: 16, at: [0, .13, 0] }); k2.ball(.18, undefined, undefined, { color: 0xffcf2e, mat: CROCHET, st: .22, seg: 14, at: [0, .4, .16] }); k2.ball(.09, .04, .1, { color: 0xf0642a, mat: FELT, seg: 9, at: [0, .37, .35] }); k2.lathe([[.1, 0], [0, .24]], { color: 0xffcf2e, mat: CROCHET, seg: 8, at: [0, .18, -.27], rot: [-.9, 0, 0] }); for (const q of sides) k2.ball(.026, .034, .016, { color: INK, seg: 7, at: [q * .085, .45, .315] }); });
    bit(() => { k2.group({ rot: [PI + .3, 1.25, .15] }, () => { k2.cyl(.17, .19, .62, { color: RED, mat: PLAIN, seg: 16, at: [0, 0, 0] }); k2.ball(.19, .15, .34, { color: RED, mat: PLAIN, seg: 14, at: [0, -.34, .14] }); k2.box(.36, .07, .64, { color: 0x3a2a24, mat: PLAIN, bevel: .03, at: [0, -.47, .12] }); k2.ring(.18, .035, { color: CREAM, at: [0, .28, 0], steps: 16, seg: 6 }); }); });
    for (let i = 0; i < 6; i++) bit(() => { k2.ball(.17, .13, .17, { color: 0x7d4a22, mat: PLAIN, seg: 14, from: .42 }); k2.ball(.03, undefined, undefined, { color: CREAM, glow: .8, seg: 6, at: [-.06, .1, .07] }); });
    bit(() => { k2.cut([[-.23, 0], [.23, 0], [.23, -.62], [0, -.46], [-.23, -.62]], .05, { color: GOLD, mat: FELT }); for (const s of sides) k2.cut(star(.13, .5), .03, { color: RED, mat: FELT, at: [0, -.22, s * .035], rot: [0, s < 0 ? PI : 0, 0] }); k2.ring(.115, .045, { color: RED, mat: YARN, rot: [0, 0, PI / 2], steps: 16, seg: 7, at: [0, 0, 0] }); });
    const bones = rig(joints), bits = add(k2, bones, {}, false);
    // Das Seil: ein gerades Stück Garn, das jedes Bild neu durch alle Hände gelegt wird
    const k3 = new Kit(); k3.tube([[-1, 0, 0], [0, 0, 0], [1, 0, 0]], .092, { color: 0xdcb277, mat: YARN, st: .26, steps: 150, seg: 9, tiles: [2, 40], paint: x => abs(x) > .965 ? (x < 0 ? RED : BLUE) : abs(abs(x) - .1) < .012 ? CREAM : 0xdcb277 }); const rope = add(k3, null), line = rope.g.getAttribute('position').array.slice(), hair = rope.g.getAttribute('normal').array.slice();
    // Matschspritzer
    const N = 150, k4 = new Kit(); k4.ball(.1, undefined, undefined, { color: 0xffffff, mat: PLAIN, seg: 9 }); const drops = new T.InstancedMesh(k4.build(), wool({ shadow: false }), N), hue = new T.Color(); for (let i = 0; i < N; i++) drops.setColorAt(i, hue.setRGB(...[[.15, .065, .024], [.21, .095, .036], [.1, .042, .016]][i % 3], '')); drops.frustumCulled = false; scene.add(drops);
    for (const x of [rim, bits, rope]) shadows.add(x.shade);
    return { rim, src, bed, bones, bits, rope, line, hair, drops, N, list: Array.from({ length: N }, () => ({ life: 0 })), next: 0, m: new T.Object3D(), size: 0 };
  }
  const visible = yes => { if (!built) return; for (const x of [built.rim, built.bits, built.rope]) x.mesh.visible = x.shade.visible = yes; built.bed.mesh.visible = yes; built.drops.visible = yes; };
  const put = (i, x, y, z, a = 0, b = 0, c = 0, s = 1, sy = s, sz = s) => built.bones.pose.set([x, y, z, a, b, c, s, sy, sz], (i + 1) * J);
  function burst(x, y, z, n, power, spread = 1) { if (quiet) return; for (let i = 0; i < n; i++) { const q = built.list[built.next = (built.next + 1) % built.N], a = Math.random() * TAU, s = (.3 + Math.random()) * power * spread * .5; Object.assign(q, { x: x + cos(a) * .15, y, z: z + sin(a) * .15, vx: cos(a) * s, vy: (.5 + Math.random() * .8) * power, vz: sin(a) * s * .8, r: .5 + Math.random() * 1.1, life: 3.2, flat: false }); } }
  const ripple = (x, z, amp) => { ripples = [...ripples.slice(-3), { x, z, amp, at: t }]; };
  const inside = (x, z, k = 1) => Math.hypot(x / (rx * k), (z - PZ) / (rz * k)) < 1;

  // ---------- Matsch und Rand ----------
  const wave = (x, z, level) => { let y = level + .02 * sin(x * 3.1 + t * 1.1) + .018 * sin(z * 4.3 - t * 1.4 + x); for (const r of ripples) { const a = t - r.at, q = Math.hypot(x - r.x, z - r.z); y += r.amp * Math.exp(-a * 1.9 - q * .55) * sin(q * 6.5 - a * 11) * smooth(0, .12, a); } return y; };
  function mud(level) {
    const { bed, rim, src } = built, p = bed.g.getAttribute('position'), n = bed.g.getAttribute('normal'), e = .06; ripples = ripples.filter(r => t - r.at < 3.4);
    for (let i = 0; i < p.count; i++) { const ux = bed.flat[i * 3], uz = bed.flat[i * 3 + 2], w = wob(Math.atan2(uz, ux)) * 1.03, x = ux * rx * w, z = uz * rz * w, y = wave(x, z, level), nx = (y - wave(x + e, z, level)) / e, nz = (y - wave(x, z + e, level)) / e, l = Math.hypot(nx, 1, nz); p.array[i * 3] = x; p.array[i * 3 + 1] = y; p.array[i * 3 + 2] = z + PZ; n.array[i * 4] = nx / l * 127; n.array[i * 4 + 1] = 127 / l; n.array[i * 4 + 2] = nz / l * 127; } p.needsUpdate = n.needsUpdate = true;
    if (abs(built.size - rx) > .002) { built.size = rx; const q = rim.g.getAttribute('position'); for (let i = 0; i < q.count; i++) { const x = src[i * 3], z = src[i * 3 + 2], a = Math.atan2(z, x), out = Math.hypot(x, z) - 1, w = wob(a); q.array[i * 3] = cos(a) * (rx * w + out); q.array[i * 3 + 1] = src[i * 3 + 1]; q.array[i * 3 + 2] = sin(a) * (rz * w + out) + PZ; } q.needsUpdate = true; }
  }
  // ---------- Seil ----------
  const S = 24, spots = [], len = [], out = [0, 0, 0], tan = [0, 0, 0];
  function lay(points, mid) {
    // Glatte Kurve durch alle Punkte, dann beide Hälften gleichmäßig verteilen
    spots.length = len.length = 0; const n = points.length - 1; for (let i = 0; i < n; i++) for (let q = 0; q < S; q++) { const [a, b, c, e] = [points[max(0, i - 1)], points[i], points[i + 1], points[min(n, i + 2)]], u = q / S; spots.push([0, 1, 2].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - e[j]) * u * u + (3 * b[j] - a[j] - 3 * c[j] + e[j]) * u ** 3))); } spots.push(points[n]);
    len.push(0); for (let i = 1; i < spots.length; i++) len.push(len[i - 1] + Math.hypot(...[0, 1, 2].map(j => spots[i][j] - spots[i - 1][j]))); const M = len[mid * S], L = len.at(-1);
    const at = s => { let lo = 0, hi = len.length - 1; while (hi - lo > 1) { const m = lo + hi >> 1; len[m] > s ? hi = m : lo = m; } const f = (s - len[lo]) / (len[hi] - len[lo] || 1), a = spots[max(0, lo - 1)], b = spots[min(spots.length - 1, hi + 1)]; for (let j = 0; j < 3; j++) { out[j] = mix(spots[lo][j], spots[hi][j], f); tan[j] = b[j] - a[j]; } const l = Math.hypot(...tan) || 1; for (let j = 0; j < 3; j++) tan[j] /= l; };
    const p = built.rope.g.getAttribute('position'), nn = built.rope.g.getAttribute('normal'), { line, hair } = built; let last = 9, ux, uy, uz, wx, wy, wz;
    for (let i = 0; i < p.count; i++) { const x = line[i * 3], y = line[i * 3 + 1], z = line[i * 3 + 2], c = clamp(x, -1, 1); if (abs(c - last) > 1e-5) { last = c; at(c < 0 ? M * (1 + c) : M + (L - M) * c); const k = tan[1], h = Math.sqrt(max(.0001, 1 - k * k)); ux = -tan[0] * k / h; uy = (1 - k * k) / h; uz = -tan[2] * k / h; wx = tan[1] * uz - tan[2] * uy; wy = tan[2] * ux - tan[0] * uz; wz = tan[0] * uy - tan[1] * ux; }
      const e = x - c; p.array[i * 3] = out[0] + tan[0] * e + ux * y + wx * z; p.array[i * 3 + 1] = out[1] + tan[1] * e + uy * y + wy * z; p.array[i * 3 + 2] = out[2] + tan[2] * e + uz * y + wz * z; const a = hair[i * 4], b = hair[i * 4 + 1], g = hair[i * 4 + 2]; nn.array[i * 4] = tan[0] * a + ux * b + wx * g; nn.array[i * 4 + 1] = tan[1] * a + uy * b + wy * g; nn.array[i * 4 + 2] = tan[2] * a + uz * b + wz * g; }
    p.needsUpdate = nn.needsUpdate = true; at(M); return { at: [...out], tan: [...tan] };
  }
  const world = (a, x, y, z) => { v.set(x, y, z).applyMatrix4(a.group.matrixWorld); return [v.x, v.y, v.z]; }, palm = (a, s) => world(a, ...a.rig.point(s < 0 ? B.foreL : B.foreR, s * .5, .42, .08));

  // ---------- Schauspiel ----------
  const pose = (p, set, add, arm) => {
    const a = players[p.i], near = p.side, h = t - p.heave, tug = h < .62 ? sin(clamp(h / .62) ** .55 * PI) * (p.by > 1 ? 1.35 : 1) : 0, w = sin(p.x * 9);
    const grip = (k = 1) => { arm(near, -1.02 - .1 * tug + sin(t * 9 + p.i) * .03, -.34 * k, -.72 - .35 * tug, -.1); arm(-near, -1.42 + .1 * tug + sin(t * 8 + p.i) * .03, -.42 * k, -.2 - .3 * tug, -.25); };
    if (p.mode === 'desk') return;
    if (p.mode === 'wait') { add(B.body, RX, .1); add(B.root, Y, abs(sin(t * 9 + p.i)) * .05); a.mood = SCARED; return; }
    if (p.air) { for (const s of sides) arm(s, -2.5 + sin(t * 17 + s) * .3, .5, -.3); set(B.legL, RX, -.9 + p.air * 1.4); set(B.legR, RX, .5 - p.air * 1.2); a.mood = p.mode === 'dunk' ? SCARED : JOY; return; }
    if (p.mode === 'stand') { arm(1, -1.2, -.2, -.9); arm(-1, -1.2, -.2, -.9); add(B.root, Y, abs(sin(t * 6 + p.i)) * .06); a.mood = GRIT; if (ropeAt < t) grip(); return; }
    if (p.mode === 'pull') {
      const danger = (d?.reach ?? 9) - abs(pos) <= 2 && pos * p.side < 0, walk = clamp(abs(p.v) * 1.4); grip(); set(B.legL, RX, -.45 + w * .5 * walk); set(B.legR, RX, .12 - w * .5 * walk); if (danger) { set(B.legL, RX, sin(t * 21) * .5); set(B.legR, RX, -sin(t * 21) * .5); }
      add(B.body, RX, -.06 - .16 * tug); add(B.head, RX, .16 - .3 * tug); add(B.head, RZ, sin(t * 11 + p.i * 2) * .035); add(B.head, RY, near * .5); a.mood = tug > .2 ? SOUR : danger ? SCARED : GRIT; return;
    }
    if (p.mode === 'slip') { const e = clamp((t - p.slip) / .3); set(B.legL, RX, -1.5 * e + sin(t * 13) * .12); set(B.legR, RX, -1.35 * e - sin(t * 13) * .12); add(B.root, Y, -.4 * smooth(.6, 1, e) + sin(e * PI) * .5); arm(near, -1.3, -.3, -.6); arm(-near, -2.3 + sin(t * 15) * .3, .5, -.5); add(B.head, RX, -.2); add(B.head, RZ, sin(t * 10) * .16); a.mood = SOUR; return; }
    if (p.mode === 'dunk') { const q = t - p.at, up = smooth(1.75, 2.2, q); if (q < .3) { for (const s of sides) arm(s, -2.2 + sin(t * 24 + s) * .9, .7, -.2); add(B.body, RX, .35); a.mood = SCARED; return; } arm(1, mix(-2.7, -1.15 + sin(t * 3) * .1, up), mix(.4, .75, up), -.35); arm(-1, mix(-2.7, -1.15 - sin(t * 3) * .1, up), mix(.4, .75, up), -.35); add(B.head, RY, sin(t * 19) * .55 * (1 - smooth(2.2, 3, q))); add(B.head, RX, q > 3 ? -.2 + sin(t * 1.6) * .05 : -.16); a.mood = q > 3 ? SULK : SOUR; set(B.eyes, 7, q < 2.2 ? .05 : 1); return; }
    if (p.mode === 'win') { const q = t - p.at; if (q < 0) { grip(); a.mood = SOUR; return; } if (q < 1.25) { set(B.legL, RX, -1.5); set(B.legR, RX, -1.4); add(B.root, Y, -.4 + sin(clamp(q / .35) * PI) * .5); for (const s of sides) arm(s, -1.6, .5, -.5); a.mood = q < .6 ? SCARED : JOY; return; } const j = abs(sin(q * 5.6)); add(B.root, Y, j * .4); for (const s of sides) arm(s, -2.75 + sin(q * 9 + s) * .26, .34, -.34); add(B.head, RX, -.18); add(B.head, RZ, sin(q * 5.6) * .12); set(B.legL, RX, -j * .5); set(B.legR, RX, j * .4); a.mood = JOY; }
  };
  /* Stellt eine Figur hin. lean kippt sie um die Füße, flip dreht sie um die Hüfte. */
  function place(p, x, y, z, yaw, lean = 0, flip = 0) { const g = players[p.i].group; g.rotation.set(lean + flip, yaw, 0, 'YXZ'); g.position.set(x - sin(yaw) * sin(flip), y + (flip ? 1 - cos(flip) : 0), z - cos(yaw) * sin(flip)); p.here = [x, y, z]; }
  const arc = (a, b, u, h) => [mix(a[0], b[0], u), mix(a[1], b[1], u) + 4 * h * u * (1 - u), mix(a[2], b[2], u)], desk = p => [p.side * o.x, o.y, o.z];
  function borrow(p) { const a = players[p.i]; a.desk = false; a.act = 'idle'; a.emote = null; a.idle = (time, set, add, arm) => pose(p, set, add, arm); }
  function give(p) { const a = players[p.i], g = a.group; p.mode = 'desk'; p.air = 0; a.desk = true; a.idle = null; a.mood = null; g.rotation.set(0, -p.side * .2, 0, 'XYZ'); g.position.set(...desk(p)); g.layers.enable(1); }
  const go = (p, mode, at = t) => { p.mode = mode; p.at = at; p.from = p.here ? [...p.here] : desk(p); };
  function start() { built ||= build(); visible(true); on = true; leaving = false; openAt = t; ropeAt = t + OUT + HOP + .35; ended = null; done = {}; ripples = []; rx = W0; built.size = 0; slack = 1; loose = 0; pos = 0; P.forEach(p => { borrow(p); p.here = null; p.x = spotX(p.i); p.heave = p.slip = -9; p.lean = 0; go(p, 'wait'); }); }
  function again() { ended = null; slack = 1; loose = 0; ropeAt = t + 1.15; pos = 0; P.forEach(p => { p.x = spotX(p.i); p.heave = p.slip = -9; go(p, 'back', t + p.i * .12); }); }
  function end(won) { ended = { won, at: t }; done.dunk = done.spit = done.thump = done.big = done.up = false; P[won].heave = t; P[won].by = 2; go(P[1 - won], 'dunk'); go(P[won], 'win', t + .22); }
  function home() { P.forEach(p => { if (!['desk', 'home'].includes(p.mode)) go(p, 'home', t + p.i * .1); }); ropeAt = 1e9; }

  function steer(time, dt, calm) {
    t = time; quiet = calm; for (const p of P) { const a = players[p.i]; a.mud.value += (p.mud - a.mud.value) * (1 - Math.exp(-dt * 6)); if (!on || leaving) p.mud = max(0, p.mud - dt / 26); } if (!on) return;
    pos += ((d?.pos ?? 0) - pos) * (1 - Math.exp(-dt * 9)); const goal = W0 + ((d?.start ?? 8) - (d?.reach ?? 8)) * STEP; rx += (goal - rx) * (1 - Math.exp(-dt * 5)); rz = 1.02 + (rx - W0) * .24;
    P.forEach(p => {
      if (p.mode === 'desk') return; const a = players[p.i], yaw = -p.side * 1.18, x = spotX(p.i), other = P[1 - p.i], spot = [x, 0, PZ]; a.act = 'idle'; p.air = 0; a.desk = false; const old = p.x;
      if (p.mode === 'wait') { place(p, ...desk(p), -p.side * .2); if (t > openAt + OUT + p.i * .16) { go(p, 'out'); o.play('whoosh', { gain: .35, rate: 1 + p.i * .15 }); } p.x = x; return; }
      if (p.mode === 'out' || p.mode === 'back' || p.mode === 'home') {
        const to = p.mode === 'home' ? desk(p) : spot, u = clamp((t - p.at) / (calm ? .05 : HOP)), q = arc(p.from, to, u, p.mode === 'back' ? 1.1 : 1.9), away = p.mode === 'back' && p.from[1] > -.2; if (u > 0) p.air = max(.01, u); a.group.layers.enable(1);
        place(p, ...(away ? arc(p.from, to, u, .5) : q), p.mode === 'home' ? mix(turnTo(to[0] - p.from[0] || .01, -1), -p.side * .2, smooth(.6, 1, u)) : mix(turnTo(to[0] - p.from[0] || .01, 1), yaw, smooth(.4, 1, u)), 0, away || u <= 0 || u >= 1 ? 0 : smooth(0, 1, u) * TAU); p.x = x;
        if (u >= 1) { o.shake(.25); if (p.mode === 'home') give(p); else { go(p, 'stand'); burst(x, .1, PZ, 5, 1.6); } } return;
      }
      if (p.mode === 'dunk') {
        const q = t - p.at, edge = [p.side * (rx + .35), 0, PZ], end2 = [-p.side * .12, -2.3, PZ + .1], u = clamp((q - .3) / (LAND - .3)); if (q < .3) { place(p, mix(p.from[0], edge[0], smooth(0, .3, q)), 0, PZ, yaw, .25 * smooth(0, .3, q)); return; }
        if (u < 1) { p.air = max(.01, u); place(p, ...arc(edge, [end2[0], -.6, end2[2]], u, 1.7), mix(yaw, 0, u), 0, u * TAU * .92); return; }
        hit('dunk', p.at + LAND, () => { o.shake(1.7); }); if (!done.big) { done.big = true; burst(end2[0], .1, PZ, 74, 6.2); ripple(end2[0], 0, .34); p.mud = 1; } hit('spit', p.at + 2.5, () => { for (let i = 0; i < 9; i++) burst(p.here[0], 1.05, PZ + .7, 1, 2.6, .5); });
        const rise = spring(clamp((q - 1.55) / 1.1)), y = mix(-2.6, -1, rise) + sin(t * 1.9) * .035; if (q > 1.5 && !done.up) { done.up = true; ripple(end2[0], 0, .16); burst(end2[0], 0, PZ, 16, 2.6); } players[p.i].group.layers.disable(1); place(p, end2[0], y, end2[2], sin(t * .8) * .16); return;
      }
     
      if (p.mode === 'win') { const q = t - p.at; if (q < 0) { place(p, mix(p.from[0], x, .5), 0, PZ, yaw, -.55); return; } if (q > .33 && !done.thump) { done.thump = true; o.shake(.35); burst(p.here[0], .1, PZ, 7, 1.8); } const s = p.side * (abs(x) + .35), u = smooth(1.15, 1.5, q); place(p, mix(p.here[0], s, 1 - Math.exp(-dt * 6)), 0, PZ, mix(yaw, -p.side * .35, u), q < 1.2 ? -.18 : 0); return; }
      p.x += (x - p.x) * (1 - Math.exp(-dt * 9)); p.v = (p.x - old) / max(dt, .001);
      if (p.mode === 'stand') { place(p, p.x, 0, PZ, yaw, ropeAt < t ? -.14 : 0); if (d?.stage === 'pull' && t > ropeAt) go(p, 'pull'); return; }
      if (p.mode === 'slip') { const e = t - p.slip; if (e > .3 && !p.thud) { p.thud = true; o.shake(.3); burst(p.x - p.side * -.2, .1, PZ + .2, 14, 2.6); p.mud = max(p.mud, min(.42, p.mud + .13)); } if (performance.now() > p.until) { go(p, 'pull'); return; } place(p, p.x, 0, PZ, yaw + p.side * .35, -.3 * clamp(e / .3)); return; }
      const h = t - p.heave, j = t - other.heave, f = q => q < .62 ? sin(clamp(q / .62) ** .55 * PI) : 0, danger = (d?.reach ?? 9) - abs(pos) <= 2 && pos * p.side < 0, want = -.3 - .34 * f(h) * (p.by > 1 ? 1.3 : 1) + .3 * f(j) + (danger ? .16 + sin(t * 13) * .05 : 0); p.lean = mix(p.lean || 0, want, 1 - Math.exp(-dt * 22)); if (abs(p.v) > .5 && Math.random() < dt * 14) burst(p.x, .06, PZ, 1, 1.5); place(p, p.x, 0, PZ, yaw, p.lean + sin(t * 26 + p.i) * .008);
    });
  }

  function update(time, dt) {
    if (!on) return; t = time; const a = t - openAt, c = leaving ? t - leaveAt : 0; if (leaving && c > 2.5 && P.every(p => p.mode === 'desk')) return stop();
    const pop = spring(clamp(a / .55)) * (1 - smooth(2.1, 2.4, c)), swing = smooth(OPEN, OPEN + .42, a) * (1 - smooth(1.55, 1.95, c)), level = mix(-1.75, -.25, smooth(OPEN + .25, OPEN + 1.15, a)) + sin(clamp((a - OPEN - .9) / .9) * PI) * .1 - 1.6 * smooth(.9, 1.5, c), open = swing > .001;
    hit('pop', openAt, () => o.play('pit-open', { gain: 1 })); hit('swing', openAt + OPEN, () => { o.shake(.9); }); hit('gurgle', openAt + OPEN + .8, () => { ripple(0, 0, .12); burst(0, .1, PZ, 18, 2.6); }); if (leaving) hit('shut', leaveAt + 1.95, () => { o.play('hit', { gain: .5, rate: .7 }); o.shake(.5); });
    light.uPit.value = open ? [0, PZ, rx, rz] : [0, 0, 0, 0]; built.rim.mesh.visible = built.rim.shade.visible = built.bed.mesh.visible = open; if (open) mud(level);
    // Klappe: springt auf, rappelt, fällt nach unten weg
    const rattle = smooth(.5, .6, a) * (1 - smooth(OPEN, OPEN + .05, a)) * sin(t * 70) * .035, big = rx / W0, tall = rz / 1.02; sides.forEach((s, i) => put(i, s * W0 * (big * pop - 1), swing > .98 ? -3 : abs(rattle), PZ, 0, 0, s * (swing * 1.72 + rattle), pop * big * (swing > .98 ? .001 : 1), 1, pop * tall));
    // Ente und Stiefel dümpeln, bis der Verlierer kommt
    const live = open && level > -1, loser = ended && P[1 - ended.won], hat = loser && loser.mode === 'dunk' && t - loser.at > 1.6; if (hat) { const p = players[loser.i], q = t - loser.at - 1.6; put(2, ...world(p, ...p.rig.point(2, 0, 2.36 + (p.hat || 0), -.02)), 0, .5 + sin(t * 2) * .2, sin(t * 3) * .06, spring(clamp(q / .5)) * 1.15); } else { const x = -.42 * rx + sin(t * .5) * .1, z = -.42 * rz, u = loser && loser.mode === 'dunk' ? 1 - smooth(.8, .95, t - loser.at) : 1; put(2, x, wave(x, z, level) + .02, PZ + z, sin(t * 1.7) * .1, .6 + sin(t * .4) * .7, sin(t * 1.3) * .1, live ? 1.1 * u : 0); }
    { const x = .55 * rx, z = -.3 * rz; put(3, x, wave(x, z, level) + .12, PZ + z, sin(t * 1.2) * .07, 0, sin(t * .9) * .09, live ? 1 : 0); }
    for (let i = 0; i < 6; i++) { const T0 = 1.7 + i * .37, n = Math.floor(t / T0 + i * .3), u = t / T0 + i * .3 - n, q = n * 2.4 + i * 1.9, x = cos(q) * rx * (.25 + .5 * abs(sin(n * 3.7 + i))), z = sin(q) * rz * .6, s = u < .8 ? smooth(0, .8, u) : u < .88 ? 1.25 : 0; put(4 + i, x, wave(x, z, level) - .02, PZ + z, 0, 0, 0, live ? s * (.7 + i % 3 * .3) : 0); }
    // Seil: Schwanz, Hüfte, hintere Hand, vordere Hand, Mitte und gespiegelt zurück
    const fall = t - ropeAt, here = fall > -.45, drop = here ? 7 * (1 - spring(clamp((fall + .45) / .8))) : 0; built.rope.mesh.visible = built.rope.shade.visible = here && !(leaving && c > .5);
    slack += ((P.some(p => p.mode === 'slip') ? .75 : d?.stage === 'pull' ? 0 : .7) - slack) * (1 - Math.exp(-dt * 9)); loose += ((ended ? 1 : 0) - loose) * (1 - Math.exp(-dt * (ended ? 5 : 30)));
    if (here) {
      const side = p => {
        const a = players[p.i]; a.group.updateMatrixWorld(); const s = p.side, x = p.here[0], hold = ['pull', 'stand', 'slip'].includes(p.mode) && t > ropeAt && !a.emote ? 1 : 0; p.hold = mix(p.hold ?? 0, hold, 1 - Math.exp(-dt * 16)); const b = palm(a, s), f = palm(a, -s), h = world(a, s * .62, .82, -.1), gx = ended ? spotX(p.i) : x;
        const rest = [[gx + s * 1.9, .1, PZ + .55], [gx + s * 1.05, .1, PZ + .2], [gx + s * .3, .1, PZ + .1], [gx - s * .15, .1, PZ + .12], [gx - s * .6, .1, PZ + .06]], tight = [[x + s * 2.15, .1, PZ + .62], [x + s * 1.45, .14, PZ + .4], h, b, f], L = p.hold, air = ended ? 0 : 1.05; return rest.map((r, i) => r.map((q, j) => mix(j === 1 && i > 1 ? q + air : q, tight[i][j], L)));
      }, A = side(P[0]), Z = side(P[1]), f = A[4], g = Z[4], m = [mix(f[0], g[0], .5), mix(mix(f[1], g[1], .5) - .1 - slack * .4 + sin(t * 31) * .012 * (1 - slack), wave(0, 0, level) + .07, loose), PZ + .02], soft = u => [mix(f[0], g[0], u), mix(mix(f[1], g[1], u) - (.1 + slack * .4) * sin(u * PI) * .85, inside(mix(f[0], g[0], u), PZ) ? level + .1 : .1, loose), PZ + .03], pts = [...A, soft(.26), m, soft(.74), ...Z.reverse()]; for (const q of pts) q[1] += drop;
      const { at, tan } = lay(pts, 6); put(10, at[0], at[1] + .02, at[2], sin(t * 5) * .12 - loose * 1.35, 0, Math.asin(clamp(tan[1], -1, 1)) + sin(t * 6) * .05, 1.15);
    } else put(10, 0, -5, 0, 0, 0, 0, 0);
    built.bones.solve();
    // Spritzer fliegen, platschen auf und trocknen weg
    const { drops, list, m } = built; list.forEach((q, i) => { if (q.life > 0) { q.life -= dt; if (!q.flat) { q.vy -= 13 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.y < .03 && q.vy < 0) { if (open && inside(q.x, q.z, .95)) { if (q.y < level) q.life = 0; } else { q.flat = true; q.y = .025; } } } } const s = q.life > 0 ? q.r * min(1, q.life * 1.6) : 0, k = q.flat ? 1 : clamp(abs(q.vy || 0) * .1); m.position.set(q.x || 0, q.y || 0, q.z || 0); m.rotation.set(0, i, 0); m.scale.set(s * (q.flat ? 1.7 : 1 - .3 * k), s * (q.flat ? .2 : 1 + .6 * k), s * (q.flat ? 1.5 : 1 - .3 * k)); m.updateMatrix(); drops.setMatrixAt(i, m.matrix); }); drops.instanceMatrix.needsUpdate = true;
  }
  function stop() { on = leaving = false; d = null; ended = null; light.uPit.value = [0, 0, 0, 0]; P.forEach(p => { if (p.mode !== 'desk') give(p); p.here = null; }); visible(false); if (built) for (const q of built.list) q.life = 0; }
  return {
    get on() { return on; }, get away() { return on && P.some(p => p.mode !== 'desk' && p.mode !== 'home'); }, steer, update, stop, home() { if (on) home(); },
    set(n, slip = [0, 0]) {
      if (!n) { if (on && !leaving) { leaving = true; leaveAt = t; done.shut = false; home(); } return; }
      const old = on && !leaving ? d : null; d = n; if (!old) { if (on) stop(); d = n; start(); if (n.stage === 'splash') { P.forEach(p => { p.here = [spotX(p.i), 0, PZ]; }); end(n.won); } return; }
      if (n.stage === 'ready' && old.stage !== 'ready') return again(); if (P.some(p => p.mode === 'desk')) P.forEach(p => { if (p.mode === 'desk') { borrow(p); go(p, 'back'); } });
      [0, 1].forEach(i => { if (n.at[i] === old.at[i]) return; const l = n.last[i], p = P[i]; if (!l) return; if (l.right) { p.heave = t; p.by = l.by; if (l.by > 1) o.play('pit-heave', { gain: .8, rate: i ? 1.12 : 1 }); } else if (n.stage === 'pull') { p.slip = t; p.thud = false; p.until = performance.now() + max(500, slip[i]); go(p, 'slip'); o.play('pit-slip', { gain: .8, rate: i ? 1.1 : 1 }); } });
      if (n.stage === 'splash' && old.stage !== 'splash') end(n.won);
    },
    /* Wo die Kamera hinschauen muss: Mitte, linke und rechte Figur */
    over(i) { return ended && P[i].here ? P[i].here[0] : null; },
    x(i) { return i === undefined ? pos * STEP * .8 : P[i].here?.[0] ?? P[i].side * o.x; },
    /* Punkt über dem Kopf auf dem Bildschirm, für die Zurufe */
    point(i, camera, w, h) { if (!on || !P[i].here) return null; v.set(P[i].here[0] + P[i].side * .35, P[i].here[1] + 2.75, PZ).project(camera); return v.z > 1 ? null : { x: (v.x * .5 + .5) * w, y: (.5 - v.y * .5) * h }; },
  };
}
