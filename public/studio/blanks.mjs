/* Die Nieten am Glücksrad. Jede hat einen eigenen Auftritt: Kackeregen, Kakteen, Fischklatsche und das Furzkissen im Tiefflug.
   Hier stehen auch die kleinen Bilder, die auf dem Rad kleben. */
import { T, Kit, rig, wool, caster, clamp, mix, smooth, spring, sin, cos, abs, PI, TAU, KNIT, FELT, CROCHET, YARN, PLAIN } from './wool.mjs';
const BROWN = 0x7a4a2a, CREAM = 0xfff1d6, RED = 0xd8432f, GOLD = 0xf2b632, GREEN = 0x4f8f45, INK = 0x1a1518, PINK = 0xe87a98, SEA = 0x4f9ab8;
const eyes = (k, x, y, z, r = .05) => { for (const s of [-1, 1]) { k.ball(r, r * 1.15, r * .7, { color: 0xffffff, mat: FELT, seg: 10, at: [s * x, y, z] }); k.ball(r * .45, r * .55, r * .4, { color: INK, mat: FELT, seg: 8, at: [s * x * .92, y - r * .1, z + r * .5] }); } };
export const JUNK = {
  haufen: k => { for (const [y, r] of [[-.13, .19], [-.02, .145], [.075, .095]]) k.ball(r, .075, .1, { color: BROWN, mat: CROCHET, st: .16, seg: 14, at: [0, y, .03] }); k.ball(.045, .07, .05, { color: BROWN, mat: CROCHET, st: .16, seg: 9, at: [.015, .155, .03], rot: [0, 0, -.4] }); eyes(k, .055, -.005, .125, .045); k.tube([[-.06, -.09, .135], [0, -.125, .14], [.06, -.09, .135]], .012, { color: 0x2b1810, steps: 6, seg: 5 }); },
  kaktus: k => { k.lathe([[0, 0], [.09, 0], [.12, .12], [.13, .12], [.13, .16], [0, .16]], { color: 0xc8643a, mat: FELT, seg: 14, at: [0, -.26, .03] }); k.ball(.09, .19, .08, { color: GREEN, mat: KNIT, st: .18, seg: 12, at: [0, .06, .03] }); for (const s of [-1, 1]) k.tube([[s * .06, .02 + s * .04, .03], [s * .16, .03 + s * .04, .03], [s * .165, .14 + s * .04, .03]], .04, { color: GREEN, mat: KNIT, st: .18, steps: 7, seg: 8 }); for (let i = 0; i < 9; i++) k.ball(.013, undefined, undefined, { color: CREAM, seg: 5, at: [sin(i * 2.3) * .065, -.05 + i * .028, .105] }); k.ball(.04, .03, .04, { color: 0xef7fa0, mat: FELT, seg: 8, at: [0, .25, .04] }); },
  fisch: k => k.group({ scale: .3, rot: [0, 0, .3], at: [0, 0, .05] }, () => fish(k)),
  furz: k => k.group({ scale: .34, at: [0, .03, .03], rot: [PI / 2 - .25, 0, 0] }, () => cushion(k)),
};
/* Fisch, 1,5 lang, Maul bei +x, Schwanz bei −x */
function fish(k) {
  k.hull([[0, -.62], [.12, -.52], [.27, -.12], [.3, .16], [.2, .44], [.06, .56], [0, .57]], { color: SEA, mat: CROCHET, st: .24, seg: 20, steps: 20, squash: .55, rot: [0, 0, -PI / 2], paint: (x, y, z) => x < -.08 ? 0xf4e6cc : y > .22 ? 0x3d7f9c : SEA });
  k.cut([[0, 0], [-.34, .3], [-.24, 0], [-.34, -.3]], .06, { color: 0xf0913a, mat: FELT, edge: 0xc86a1e, at: [-.52, 0, 0], mid: [-.15, 0] }); k.cut([[-.2, 0], [.02, .22], [.2, 0]], .05, { color: 0xf0913a, mat: FELT, edge: 0xc86a1e, at: [-.02, .25, 0] });
  for (const s of [-1, 1]) { k.ball(.085, .095, .05, { color: 0xffffff, mat: FELT, seg: 12, at: [.34, .08, s * .115] }); k.ball(.036, .042, .03, { color: INK, seg: 8, at: [.36, .07, s * .16] }); k.cut([[0, .07], [-.2, .02], [-.16, -.1], [0, -.06]], .03, { color: 0xf0913a, mat: FELT, edge: 0xc86a1e, at: [.06, -.04, s * .17], rot: [0, s * .3, 0] }); for (let i = 0; i < 3; i++) k.tube([[-.08 - i * .13, .1, s * (.15 - i * .015)], [-.13 - i * .13, 0, s * (.165 - i * .018)], [-.08 - i * .13, -.1, s * (.15 - i * .015)]], .012, { color: 0x3d7f9c, mat: YARN, steps: 6, seg: 4 }); }
  k.ring(.075, .03, { color: 0xe2705f, mat: YARN, steps: 16, seg: 7, at: [.57, 0, 0], rot: [0, 0, PI / 2] });
}
/* Furzkissen, liegt flach, das Mundstück zeigt nach +z */
function cushion(k) {
  k.ball(.62, .24, .62, { color: PINK, mat: CROCHET, st: .26, seg: 26 }); k.ring(.6, .045, { color: 0xc4557a, mat: YARN, steps: 36, seg: 7 });
  k.patch(6, 4, (u, v) => [(u - .5) * mix(.2, .36, v), .03 * sin(u * PI), .56 + v * .36], { color: 0xc4557a, mat: FELT }); k.patch(6, 4, (u, v) => [(u - .5) * mix(.2, .36, v), -.03 * sin(u * PI), .56 + v * .36], { color: 0xc4557a, mat: FELT, inside: true });
  k.group({ at: [0, .22, .02], rot: [-PI / 2, 0, 0] }, () => { eyes(k, .17, .1, .02, .085); k.tube([[-.17, -.1, .02], [0, -.2, .03], [.17, -.1, .02]], .025, { color: 0x7a2444, steps: 8, seg: 6 }); });
}
const cactus = (k, h, arms) => { k.ball(.3, h * .55, .3, { color: GREEN, mat: KNIT, st: .24, seg: 18, power: .6, at: [0, h * .5, 0] }); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; k.tube(Array.from({ length: 6 }, (_, n) => { const y = n / 5, r = Math.sqrt(Math.max(0, 1 - (y * 1.8 - .9) ** 2)) ** .6 * .305; return [cos(a) * r, h * (.02 + y * .96), sin(a) * r]; }), .02, { color: 0x3b7434, mat: YARN, steps: 10, seg: 5 }); }
  if (arms) for (const s of [-1, 1]) k.tube([[s * .24, h * (.42 + s * .07), 0], [s * .52, h * (.42 + s * .07), 0], [s * .56, h * (.72 + s * .07), 0]], .12, { color: GREEN, mat: KNIT, st: .2, steps: 12, seg: 10 });
  for (let i = 0; i < 26; i++) { const a = i * 2.4, y = .1 + (i / 26) * .82, r = Math.sqrt(Math.max(0, 1 - (y * 1.8 - .9) ** 2)) ** .6 * .3; k.tube([[cos(a) * r, y * h, sin(a) * r], [cos(a) * (r + .1), y * h + .02, sin(a) * (r + .1)]], t => .012 - t * .009, { color: CREAM, mat: PLAIN, steps: 2, seg: 4 }); }
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; k.ball(.085, .05, .085, { color: 0xef7fa0, mat: FELT, seg: 8, at: [cos(a) * .09, h * 1.04, sin(a) * .09] }); } k.ball(.055, undefined, undefined, { color: GOLD, mat: YARN, seg: 8, at: [0, h * 1.07, 0] }); };
const cloud = (k, c = 0x9ac24a, d = 0xb8d85e) => { k.ball(.24, .19, .2, { color: c, mat: YARN, st: .3, seg: 11 }); k.ball(.17, undefined, undefined, { color: d, mat: YARN, st: .3, seg: 9, at: [-.18, .07, .02] }); k.ball(.15, undefined, undefined, { color: d, mat: YARN, st: .3, seg: 9, at: [.17, .05, -.02] }); };
/* Was gebaut wird: eine Liste aus höchstens 19 Teilen, jedes hängt an einem eigenen Knochen. */
const BUILD = {
  haufen: () => Array.from({ length: 19 }, (_, i) => i < 11 ? k => k.group({ scale: i ? 2.1 : 3.1, at: [0, i ? .42 : .6, 0] }, () => JUNK.haufen(k)) : k => { for (let n = 0; n < 5; n++) { const a = n * 2.1 + i; k.ball(.07 + n % 3 * .035, .06 + n % 2 * .03, undefined, { color: n % 2 ? BROWN : 0x5f3820, mat: CROCHET, st: .16, seg: 8, at: [cos(a) * (.3 + n * .14), n * .5, sin(a) * .4] }); } }),
  kaktus: () => [k => k.group({ scale: 1.15 }, () => { k.lathe([[0, 0], [.24, 0], [.33, .3], [.38, .3], [.38, .42], [0, .42]], { color: 0xc8643a, mat: FELT, seg: 20 }); k.group({ at: [0, .36, 0] }, () => cactus(k, .95, true)); }), ...[1.9, 1.3, 1.6, 1.1, 1.75, 1.2, 1.5].map((h, i) => k => cactus(k, h, i % 2 === 0)), k => { for (let i = 0; i < 9; i++) k.ring(.42 - (i % 3) * .05, .022, { color: i % 2 ? 0xc99a55 : 0xa87838, mat: YARN, steps: 20, seg: 5, rot: [i * .7, i * 1.3, i * .4] }); }],
  fisch: () => [k => k.group({ scale: 1.7, at: [.9, 0, 0] }, () => fish(k)), ...Array.from({ length: 9 }, (_, i) => k => k.group({ scale: .62 + i % 3 * .12 }, () => fish(k))), ...Array.from({ length: 6 }, () => k => k.ball(.06, .1, .06, { color: 0xbfe6f2, mat: PLAIN, seg: 8 }))],
  furz: () => [k => k.group({ scale: 1.25 }, () => cushion(k)), ...Array.from({ length: 17 }, () => k => cloud(k))],
};
const J = 9, bounce = q => { const s = abs(cos(q * 5.2)) * Math.exp(-q * 2.6); return q <= 0 ? 0 : s; }, hash = n => { const v = sin(n * 127.1 + 3.7) * 43758.5; return v - Math.floor(v); };
export const LENGTH = 5.4;
/* players: die beiden Figuren. hooks: shake(kraft), play(klang, { gain, rate }). Läuft wie das Rad nach der echten Uhr. */
export function createBlanks(scene, shadows, players, host, hooks) {
  const sets = {}, clock = () => performance.now() / 1000, v = new T.Vector3(); let now = null;
  function make(kind) {
    const parts = BUILD[kind](), k = new Kit(), joints = [[-1, 0, 0, 0]]; Kit.detail = .8; try { parts.forEach((fn, i) => { joints.push([0, 0, 0, 0]); k.group({ bone: i + 1 }, () => fn(k)); }); } finally { Kit.detail = 1; }
    const bones = rig(joints), g = k.build(), mesh = new T.Mesh(g, wool({ rig: bones.out })), shade = new T.Mesh(g, caster(bones.out)); mesh.frustumCulled = shade.frustumCulled = false; mesh.layers.enable(1); scene.add(mesh); shadows.add(shade); return sets[kind] = { bones, mesh, shade, n: parts.length };
  }
  /* Punkt am Kopf einer Figur in Bühnenmaßen */
  const head = (a, x, y, z) => { a.group.updateMatrixWorld(); return v.set(...a.rig.point(2, x, y, z)).applyMatrix4(a.group.matrixWorld); };
  const hide = s => { s.mesh.visible = s.shade.visible = false; };
  const PLAY = {
    haufen(a, t, put, by) {
      const h = head(players[by], 0, 2.42, 0), at = .45, d = a - at; if (d < 0) put(0, h.x, h.y + d * d * 30, h.z, 0, 0, d * 3, 1); else { const q = Math.exp(-d * 5) * cos(d * 17); put(0, h.x, h.y - .12, h.z, .08, players[by].group.rotation.y, players[by].rig.pose[2 * J + 5], 1 + q * .3, 1 - q * .45); }
      now.hit(0, at, () => { players[by].jolt = t; hooks.shake(.7); hooks.play('blank-haufen', { gain: 1 }); });
      for (let i = 1; i < 19; i++) {
        const small = i > 10, s0 = small ? hash(i) * 3 : .15 + (i - 1) * .24, x = small ? (hash(i + 9) - .5) * 12 : ((i * 3.7) % 10) - 5 + hash(i) * .8, z = small ? hash(i + 4) * 2.4 : i === 4 ? 2.9 : 1.9 + hash(i + 2) * 1.5, y0 = 9.5, fall = .82, u = (a - s0) / fall, big = small ? 1 : .75 + hash(i + 6) * .5;
        if (u < 0) continue; if (small) { const w = (a - s0) % .95 / .95; put(i, x + Math.floor((a - s0) / .95) * 1.7 % 5 - 2, y0 - w * w * 11, z, 0, i, 0, a - s0 < 3 || w < .99 && a < 4.2 ? 1 : 0); continue; }
        if (u < 1) put(i, x, y0 * (1 - u * u) + .02, z, 0, 0, (1 - u) * 5 * (i % 2 ? 1 : -1), big * .85, big * 1.2); else { const e = a - s0 - fall, q = Math.exp(-e * 5) * cos(e * 18); put(i, x, .02, z, 0, sin(i) * .5, sin(t * 2 + i) * .03, big * (1 + q * .38), big * (1 - q * .55)); if (i % 3 === 0) now.hit(i, s0 + fall, () => hooks.shake(.25)); }
      }
    },
    kaktus(a, t, put, by) {
      const h = head(players[by], 0, 2.4, 0), d = a - .4; if (d < 0) put(0, h.x, h.y + d * d * 34, h.z, 0, 0, 0, 1); else { const q = Math.exp(-d * 5) * cos(d * 19); put(0, h.x, h.y, h.z, 0, d * .4, players[by].rig.pose[2 * J + 5] + sin(d * 4) * .06, 1 + q * .15, 1 - q * .25); }
      now.hit(0, .4, () => { players[by].jolt = t; hooks.shake(.6); }); now.hit(1, 1.35, () => { players[by].play('hit', t); players[by].jolt = t; }); for (let i = 0; i < 7; i++) now.hit(i + 2, .55 + i * .17, () => hooks.play('blank-kaktus', { gain: 3, rate: .8 + (i * 5 % 7) * .09 }));
      const side = by ? 1 : -1; [[-1.75, 1.5], [1.65, 1.7], [-1.1, 2.55], [.55, 2.75], [-2.7, .4], [2.6, 2.3], [1.35, -.6]].forEach(([x, z], i) => { const g = spring(clamp((a - .55 - i * .17) / .9)), wob = Math.exp(-Math.max(0, a - .55 - i * .17) * 2) * sin(a * 16 + i) * .2; put(i + 1, side * 4.1 + x, 0, z, 0, i, wob + sin(t * 1.6 + i) * .02, Math.max(.001, g)); });
      const r = a - 1; if (r > 0) { const x = side * -8 + side * r * 4.6; put(8, x, .5 + abs(sin(r * 4.4)) * .7, 3.2, 0, 0, -side * r * 8, 1.15); }
    },
    fisch(a, t, put, by) {
      const p = players[by], h = head(p, 0, 1.86, .3), side = by ? -1 : 1, hits = [.5, .95, 1.4]; let swing = 0; for (const m of hits) swing = Math.max(swing, 1 - clamp(abs(a - m) / .2) ** 1.5); const inn = smooth(0, .3, a), away = a - 1.75;
      // Der Schwanz ist der Drehpunkt: ausholen, klatschen, ausholen, klatschen
      if (away < 0) put(0, h.x + side * (1.95 + (1 - inn) * 5), h.y + .1 + (1 - inn) * 2, h.z + .55, 0, side > 0 ? PI + (1 - swing) * .95 : -(1 - swing) * .95, side * (1 - swing) * -.35, 1); else { const u = clamp(away / .6), e = away - .6, flop = e > 0 ? bounce(e) : 0; put(0, h.x + side * mix(1.95, 2.5, u), mix(h.y + .1, .35, u * u) + sin(u * PI) * 1.2 + flop * .9, 2.3, e > 0 ? sin(a * 13) * .25 * Math.exp(-e * .5) : u * 3, side > 0 ? PI : 0, sin(a * 15) * .22 * Math.exp(-Math.max(0, e) * .6), 1); }
      hits.forEach((m, i) => now.hit(i, m, () => { p.jolt = t; p.joltSide = -side * (i % 2 ? .6 : 1); hooks.shake(.55); hooks.play('blank-fisch', { gain: 1.3, rate: 1 - i * .08 }); }));
      for (let i = 0; i < 9; i++) { const e = a - 1.1 - i * .16, u = e / .75; if (u < 0) continue; const x = (i * 2.9) % 9.4 - 4.7, z = 2 + hash(i) * 1.5; if (u < 1) put(i + 1, x, 9 * (1 - u * u) + .2, z, u * 4, i, u * 6, 1); else { const f = e - .75, j = abs(sin(f * (7 + i % 3))) * Math.exp(-f * .45); put(i + 1, x, .16 + j * .6, z, PI / 2 * (i % 2 ? 1 : -1) + sin(f * 9) * .3, i, sin(f * 14 + i) * .35 * Math.exp(-f * .4), 1); } }
      for (let i = 0; i < 6; i++) { const n = Math.floor(i / 2), e = a - hits[n]; if (e < 0 || e > .7) continue; const w = i * 2.1; put(i + 10, h.x + cos(w) * e * 2.6, h.y + e * 2.4 - e * e * 7 + .2, h.z + .5 + sin(w) * e * 1.5, 0, 0, w, 1.2 * (1 - e / .7)); }
    },
    furz(a, t, put, by) {
      const p = players[by], side = by ? 1 : -1, path = q => { const e = Math.max(0, q), k = 1 - Math.exp(-e * 3); return [side * 4.1 * (1 - k) + sin(e * 2.9 * side + (side > 0 ? 0 : PI)) * 4.9 * k * (1 - e * .1) , 2.9 + sin(e * 4.7) * 1.25 * k + e * .15, 2 + cos(e * 3.7) * .9 * k]; }, go = .95, end = 4.1, h = head(p, 0, 2.42, 0);
      if (a < go) { const fall = clamp(a / .35), sq = a > .35 ? smooth(.35, .55, a) : 0, sh = sq * sin(a * 70) * .07; put(0, h.x, h.y + .12 + (1 - fall * fall) * 6, h.z, 0, side > 0 ? -.5 : .5, sh, 1 + sh + sq * .12, 1 - sq * .35); now.hit(0, .35, () => { p.jolt = t; hooks.shake(.4); hooks.play('blank-furz', { gain: 1.5 }); }); return; }
      const e = a - go; if (a < end) { const [x, y, z] = path(e), [x2, y2] = path(e + .05), s = 1 - e / (end - go) * .55; put(0, x, y, z, sin(e * 23) * .5 + .5, Math.atan2(x - x2, .2), Math.atan2(y2 - y, x2 - x) * .4 + sin(e * 31) * .2, s * (1 + sin(e * 40) * .1), s); }
      else { const [x, y, z] = path(end - go), f = clamp((a - end) / .5); put(0, mix(x, 0, f), mix(y, 2.95, f) + sin(f * PI) * .7, mix(z, -.6, f), .15, f * 5, sin(t * 3) * .06, .5, f < 1 ? .4 : .16); now.hit(1, end + .5, () => { host.jolt = t; }); }
      now.hit(2, go, () => { hooks.shake(.9); p.play('hit', t); });
      for (let i = 0; i < 17; i++) { const born = i * .185, q = e - born; if (q < 0 || born > end - go) continue; const [x, y, z] = path(born), g = clamp(q / 1.7); put(i + 1, x, y + q * .3, z - .1, 0, 0, i + q, sin(Math.min(1, g * 1.0) * PI) * (1.35 - born * .15)); }
    },
  };
  return {
    get on() { return Boolean(now); },
    play(kind, by, { calm = false } = {}) { this.clear(); if (calm || !PLAY[kind]) return; const s = sets[kind] || make(kind), done = {}; now = { kind, by, s, from: clock(), hit(id, at, fn) { if (this.a >= at && !done[id]) { done[id] = true; if (this.a < at + .4) fn(); } } }; },
    clear() { if (now) hide(now.s); now = null; },
    update(t) {
      if (!now) return; const { s, kind, by } = now, a = now.a = clock() - now.from; if (a > LENGTH) return this.clear(); s.mesh.visible = s.shade.visible = true; const P = s.bones.pose, fade = 1 - smooth(LENGTH - .7, LENGTH - .05, a);
      for (let i = 1; i <= s.n; i++) P[i * J + 6] = P[i * J + 7] = P[i * J + 8] = 0;
      PLAY[kind](a, t, (i, x, y, z, rx, ry, rz, k, ky = k) => { const b = (i + 1) * J, f = Math.max(0, fade); P[b] = x; P[b + 1] = y; P[b + 2] = z; P[b + 3] = rx; P[b + 4] = ry; P[b + 5] = rz; P[b + 6] = P[b + 8] = k * f; P[b + 7] = ky * f; }, by); s.bones.solve();
    },
  };
}
