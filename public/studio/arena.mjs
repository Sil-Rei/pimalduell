/* Der Saal: Lackboden mit Spiegelung, gehäkeltes Opernhaus mit Logen, Traverse mit fahrenden Scheinwerfern, Discokugel und Laufbänder. */
import { T, Kit, rig, wool, light, dice, clamp, mix, smooth, tint, disc, star, slab, sin, cos, abs, max, min, floor, PI, TAU, KNIT, FELT, KRAFT, CROCHET, YARN, CORR, PLAIN, PAPER, FOIL } from './wool.mjs';
import { bulb, RED, BLUE, GOLD, CREAM, INK, SKY, PINK, WALL } from './set.mjs';
export const STAGE_R = 9.25, PIT = -.42, CENTER = -.6;
const VELVET = 0x8e1f2c, NIGHT = 0x1d2850;

// ---------- Boden ----------
/* Lackierte Pappe mit Intarsien. Darin spiegelt sich die ganze Bühne. */
export function buildGloss() {
  const k = new Kit(), ring = (r0, r1, color, o = {}) => k.patch(96, 1, (u, v) => { const a = u * TAU, r = mix(r1, r0, v); return [cos(a) * r, 0, sin(a) * r]; }, { color, mat: PAPER, closed: true, inside: true, tiles: [Math.round(TAU * r1 / 1.2), max(1, Math.round((r1 - r0) / 1.2))], ...o });
  // Eine Fläche: Das Muster kommt je Spielwelt aus worlds.mjs
  ring(.001, STAGE_R, 0xffffff, { slot: 251 });
  // Saalboden ringsum, dunkler
  k.patch(72, 8, (u, v) => { const a = u * TAU, r = mix(46, STAGE_R - .1, v * v * .3 + v * .7); return [cos(a) * r, PIT, sin(a) * r]; }, { color: 0x2a2036, mat: FELT, closed: true, inside: true, tiles: [90, 14] });
  return k.build();
}
/* Alles am Boden, das nicht glänzt: Häkelteppich, Bühnenkante mit Lampen, Podest */
export function buildFloor() {
  const k = new Kit(), rings = [CREAM, RED, CREAM, GOLD, 0x2c8f8a, CREAM]; let r0 = 0;
  rings.forEach((color, i) => { const w = i ? .46 : .62, r1 = r0 + w, n = i < 2 ? 36 : 72; k.patch(n, 6, (u, v) => { const a = u * TAU, r = mix(r1, max(.001, r0), v); return [cos(a) * r, .13 * Math.pow(sin(PI * clamp(v * .92 + .04)), .5), sin(a) * r - .75]; }, { color, mat: CROCHET, closed: true, inside: true, tiles: [Math.round(TAU * (r0 + r1) / 2 / .5), 1] }); r0 = r1; });
  for (let i = 0; i < 64; i++) { const a = i / 64 * TAU; k.ball(.15, .06, .15, { color: i % 2 ? CREAM : RED, mat: CROCHET, seg: 7, at: [cos(a) * (r0 + .06), .05, sin(a) * (r0 + .06) - .75] }); }
  // Bühnenkante: Pappe, Kordel, Glühbirnen
  k.lathe([[STAGE_R, PIT], [STAGE_R + .06, PIT + .04], [STAGE_R + .06, -.06], [STAGE_R + .02, 0], [STAGE_R - .02, .012]], { color: 0x3a1420, mat: FELT, seg: 110, st: 1.1 }); k.ring(STAGE_R + .02, .05, { color: GOLD, mat: YARN, steps: 130, seg: 7, at: [0, .01, 0] });
  for (let i = 0; i < 72; i++) { const a = i / 72 * TAU; if (cos(a) * STAGE_R > 7.2 && i % 2) continue; bulb(k, [sin(a) * (STAGE_R + .11), -.2, cos(a) * (STAGE_R + .11)], i, undefined, .075); }
  for (const [r, y, c] of [[1.15, .14, GOLD], [.98, .28, CREAM]]) { k.cyl(r, r, .14, { mat: PAPER, color: c, at: [0, y, -.75], seg: 40, bevel: .02 }); k.lathe([[r + .004, -.055], [r + .004, .055]], { color: 0xd9ad74, mat: CORR, seg: 40, st: .115, at: [0, y, -.75] }); }
  for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; bulb(k, [cos(a) * 1.18, .14, sin(a) * 1.18 - .75], i, undefined, .045); }
  return k.build();
}

// ---------- Opernhaus ----------
const R = 19.6;
/* Eine Loge: Bogen, Säulen, Brüstung mit Girlande, Vorhang und warmes Licht dahinter */
function lodge(k, i, side, w, level) {
  const top = level ? 3.3 : 3.75, hw = w * .355, sp = top - .45 - hw, wall = { slot: 250, mat: FELT, st: 1.4 }, vel = side < 0 ? 0xa5242f : 0x23508f;
  const arch = u => { const a = clamp((u - .22) / .56) * PI; return u < .22 ? [-hw, mix(0, sp, u / .22)] : u > .78 ? [hw, mix(sp, 0, (u - .78) / .22)] : [-cos(a) * hw, sp + sin(a) * hw]; }, rect = u => u < .22 ? [-w / 2, mix(0, sp, u / .22)] : u > .78 ? [w / 2, mix(sp, 0, (u - .78) / .22)] : (() => { const q = (u - .22) / .56; return q < .25 ? [-w / 2, mix(sp, top, q * 4)] : q > .75 ? [w / 2, mix(top, sp, q * 4 - 3)] : [mix(-w / 2, w / 2, q * 2 - .5), top]; })();
  k.patch(28, 1, (u, v) => { const [a, b] = [arch(u), rect(u)]; return [mix(a[0], b[0], v), mix(a[1], b[1], v), 0]; }, { ...wall, color: level ? 0xb4b4b4 : 0xe0e0e0, inside: true, tiles: [6, 1] });
  k.patch(28, 1, (u, v) => { const a = arch(u); return [a[0], a[1], -v * .8]; }, { color: 0x6a4a30, mat: KRAFT, inside: false, tiles: [6, 1] });
  // Goldene Kordel um den Bogen, dazwischen Lampen
  k.tube(Array.from({ length: 15 }, (_, j) => [...arch(j / 14), .06]), .075, { color: GOLD, mat: YARN, steps: 26, seg: 6, st: .3 });
  if (!level || i % 2 === 0) for (let j = 0; j < 9; j++) { const a = j / 8 * PI; bulb(k, [-cos(a) * (hw + .24), sp + sin(a) * (hw + .24), .08], i * 9 + j, undefined, .07); }
  // Rückwand mit warmem Schein
  k.patch(1, 6, (u, v) => [mix(-w / 2, w / 2, u), mix(0, top, v), -1.5], { mat: FELT, glow: level ? .22 : .5, tiles: [3, 3], paint: (x, y) => tint(level ? 0x7a2c26 : 0xd9742e, -clamp(abs(y - 1.6) / 3.4)) });
  // Geraffter Samt links und rechts
  for (const s of [-1, 1]) k.patch(12, 9, (u, v) => { const y = mix(sp + hw * .92, 0, v), tie = 1 - .62 * Math.exp(-(((v - .62) / .2) ** 2)), x = hw * (1.02 - .66 * u * tie * (v < .62 ? 1 : .8 + (v - .62))); return [s * x, y, -.32 + sin(u * 19) * .09]; }, { color: vel, mat: KNIT, inside: s > 0, tiles: [2, 5], paint: (x, y) => y < .16 ? GOLD : vel });
  k.patch(18, 4, (u, v) => { const x = mix(-hw, hw, u), up = sp + sqrtArc(hw, x); return [x, up - v * (.34 + .26 * abs(sin(u * PI * 3))), -.2 + sin(u * 40) * .04]; }, { color: tint(vel, .08), mat: KNIT, inside: true, tiles: [6, 1] });
  // Brüstung
  k.patch(12, 6, (u, v) => { const x = mix(-w / 2, w / 2, u); return [x, mix(-1.0, .12, v), .16 + .2 * sin(v * PI) + .1 * sin(u * PI)]; }, { ...wall, color: level ? 0x9a9a9a : 0xffffff, mat: KNIT, inside: true, tiles: [8, 2] });
  k.tube([[-w / 2, .14, .2], [0, .14, .32], [w / 2, .14, .2]], .1, { color: GOLD, mat: YARN, steps: 8, seg: 8 });
  for (const s of [-1, 1]) k.tube([[s * w * .47, -.02, .32], [s * w * .24, -.42, .46], [s * .3, -.02, .42]], .05, { color: CREAM, mat: YARN, steps: 8, seg: 6 });
  if (!level) { k.cut(i % 3 === 0 ? star(.3, .5) : i % 3 === 1 ? disc(.26, 18) : slab(.46, .46, .1, 3), .06, { color: [GOLD, RED, SKY][i % 3], mat: FELT, at: [0, -.34, .5] }); bulb(k, [0, sp + hw - .75, -.7], i, 0xffd48a, .15); k.tube([[0, sp + hw, -.7], [0, sp + hw - .6, -.7]], .02, { color: GOLD, steps: 2, seg: 4 }); }
  // Säule am Übergang zur nächsten Loge
  for (const s of i === 0 ? [-1, 1] : [1]) { const x = s * w / 2 * (side < 0 ? -1 : 1) * (i === 0 ? side < 0 ? -1 : 1 : 1); k.cyl(.2, .2, top + .9, { color: CREAM, mat: YARN, st: .4, at: [x, top / 2 - .4, .12], seg: 12, paint: (a, y) => floor((y + 9) / .42) % 2 ? CREAM : side < 0 ? RED : BLUE }); k.ball(.3, .2, .3, { color: GOLD, mat: CROCHET, st: .3, seg: 12, at: [x, top + .02, .14] }); k.ball(.32, .16, .32, { color: GOLD, mat: CROCHET, st: .3, seg: 12, at: [x, -.92, .14] }); }
  // Gesims
  k.box(w + .1, .3, .5, { color: level ? 0xb88a2a : GOLD, mat: CORR, at: [0, top + .22, .06], st: .5 }); k.box(w + .16, .12, .66, { color: CREAM, mat: PAPER, at: [0, top + .42, .1] });
  for (let j = 0; j < 7; j++) k.ball(.13, .13, .08, { color: j % 2 ? RED : CREAM, mat: CROCHET, seg: 8, at: [(j - 3) * w / 7, top + .2, .34] });
}
const sqrtArc = (r, x) => Math.sqrt(max(0, r * r - x * x));
export const BOXES = [];   // Sitzplätze in den Logen
export function createHouse() {
  const k = new Kit(), first = .37, step = .232, bays = 7, w = 2 * R * Math.tan(step / 2) + .02;
  for (const side of [-1, 1]) for (let i = 0; i < bays; i++) for (const level of [0, 1]) { const a = (first + step * (i + .5)) * side, q = R + level * .9, y = 7.35 + level * 4.75, ww = w * (level ? 1.045 : 1); k.group({ at: [sin(a) * q, y, CENTER - cos(a) * q], rot: [0, -a, 0] }, () => lodge(k, i, side, ww, level)); if (!level) for (const s of [-1, 1]) BOXES.push({ side, ang: a, i, x: sin(a) * (R + .55) + cos(a) * s * .62, y: y - .35, z: CENTER - cos(a) * (R + .55) + sin(a) * s * .62 }); }
  // Wand unter den Logen
  k.patch(80, 1, (u, v) => { const a = mix(-2.05, 2.05, u), q = R + .1; return [sin(a) * q, mix(PIT, 6.5, v), CENTER - cos(a) * q]; }, { color: 0x5a2030, mat: KNIT, inside: true, tiles: [60, 6] });
  // Portal hinter der Tafel: gestaffelte Pappbögen mit Lampen
  const cols = [0x7a1f33, 0xd8493a, 0xf08a3c, 0xf7c24a, 0xffe6a8];
  cols.forEach((c, i) => { const hw = 7.0 - i * 1.0, top = 13.6 - i * .92, z = -18.9 - i * .75, base = 4, n = 40, inner = u => { const a = u * PI; return [-cos(a) * hw, base + 3 + Math.pow(sin(a), .8) * (top - base - 3)]; }, outer = u => { const a = u * PI; return [-cos(a) * (hw + 2.2), base + 3 + Math.pow(sin(a), .8) * (top - base - 1.0)]; };
    k.patch(n, 1, (u, v) => { const a = inner(u), b = outer(u); return [mix(a[0], b[0], v), mix(a[1], b[1], v), z]; }, { color: c, mat: PAPER, inside: true, tiles: [18, 2], glow: .16 + i * .1, shade: (x, y, zz, nn, lx) => 1 }); k.patch(n, 1, (u, v) => { const a = inner(u); return [a[0], a[1], z - v * .3]; }, { color: 0xd9ad74, mat: CORR, tiles: [40, 1], glow: .2 }); for (let j = 0; j <= 30; j++) { const p = inner(j / 30), l = Math.hypot(p[0], p[1] - 7) || 1; bulb(k, [p[0] + p[0] / l * .28, p[1] + (p[1] - 7) / l * .28, z + .08], j + i, i % 2 ? 0xffe9c0 : undefined, .1); } });
  // Kuppel aus Nachtfilz mit Sternen aus Garnknoten
  k.patch(56, 12, (u, v) => { const a = u * TAU, b = v * PI / 2; return [sin(a) * cos(b) * 26, 11 + sin(b) * 15, CENTER - cos(a) * cos(b) * 26]; }, { slot: 250, mat: FELT, closed: true, tiles: [44, 12], color: 0x707070 });
  const q = dice(9); for (let i = 0; i < 150; i++) { const a = (q() - .5) * 3.6, b = .08 + q() * .9, r = 25.4; k.ball(.06 + q() * .07, undefined, undefined, { color: q() < .3 ? 0xbfe0ff : 0xffe7b0, mat: PLAIN, glow: 1, slot: 201 + i % 5, seg: 5, at: [sin(a) * cos(b) * r, 11 + sin(b) * 15, CENTER - cos(a) * cos(b) * r] }); }
  const mesh = new T.Mesh(k.build(), wool({ shadow: false, side: 2 })); mesh.frustumCulled = false; return mesh;
}
/* Sonnenstrahlen im Portal, drehen sich langsam */
export function createSunburst() {
  const k = new Kit(), n = 28; for (let i = 0; i < n; i++) { const a0 = i / n * TAU, a1 = (i + 1) / n * TAU; k.mesh([0, 0, 0, cos(a0) * 12, sin(a0) * 12, 0, cos(a1) * 12, sin(a1) * 12, 0], [0, 0, 1, 0, 0, 1, 0, 0, 1], [0, 0, cos(a0) * 10, sin(a0) * 10, cos(a1) * 10, sin(a1) * 10], [0, 1, 2], { color: i % 2 ? 0xffd76a : 0xf0702e, mat: PAPER, glow: .75 }); }
  k.cut(disc(1.5, 40), .2, { color: 0xfff1c4, mat: FELT, glow: .8, at: [0, 0, .2] });
  const mesh = new T.Mesh(k.build(), wool({ shadow: false })); mesh.position.set(0, 9.6, -23.4); mesh.frustumCulled = false; return mesh;
}

// ---------- Traverse mit fahrenden Köpfen ----------
const HEADS = [[-7.6, 9.35, -4.5], [-4.6, 9.75, -4.6], [4.6, 9.75, -4.6], [7.6, 9.35, -4.5], [-1.6, 9.95, -4.6], [1.6, 9.95, -4.6]];
export function createTruss() {
  const k = new Kit(), joints = [[-1, 0, 0, 0]], foil = { color: 0xd8dde6, mat: FOIL, st: .5 };
  // Bogen aus Strohhalmen, in Alufolie gewickelt
  const path = u => [mix(-10.4, 10.4, u), 9.2 + 1.25 * sin(u * PI), -4.6], corners = [[-.26, -.24], [-.26, .24], [.26, -.24], [.26, .24]];
  for (const [dy, dz] of corners) k.tube(Array.from({ length: 9 }, (_, i) => { const p = path(i / 8); return [p[0], p[1] + dy + .3, p[2] + dz]; }), .055, { ...foil, steps: 30, seg: 6 });
  for (let i = 0; i < 34; i++) { const a = path(i / 34), b = path((i + 1) / 34), f = i % 2 ? 1 : -1; for (const z of [-.24, .24]) k.tube([[a[0], a[1] + .3 - .26 * f, a[2] + z], [b[0], b[1] + .3 + .26 * f, b[2] + z]], .03, { ...foil, steps: 1, seg: 4, caps: false }); if (i % 2) k.tube([[a[0], a[1] + .56, a[2] - .24], [b[0], b[1] + .56, b[2] + .24]], .028, { ...foil, steps: 1, seg: 4, caps: false }); }
  // Hängt an dicken Kordeln von der Decke
  for (const s of [-1, 1]) for (const x of [10.2, 5.2, 1.4]) { const y = path(.5 + s * x / 20.8)[1] + .55; k.tube([[s * x, y, -4.6], [s * x * 1.05, y + 11, -5.4]], .05, { color: GOLD, mat: YARN, steps: 2, seg: 6 }); k.ball(.13, undefined, undefined, { color: RED, mat: YARN, seg: 9, at: [s * x, y + .06, -4.6] }); }
  HEADS.forEach(([x, y, z], i) => {
    k.box(.46, .16, .4, { color: 0x23263a, mat: FELT, at: [x, y + .22, z], bevel: .05 }); for (const s of [-1, 1]) k.box(.08, .62, .16, { color: 0x31364f, mat: PAPER, at: [x + s * .34, y - .1, z], bevel: .03 });
    const bone = joints.length; joints.push([0, x, y - .2, z]); k.group({ at: [x, y - .2, z], bone }, () => { k.lathe([[0, .42], [.2, .4], [.27, .2], [.29, -.28], [.33, -.34]], { color: 0x2c3150, mat: FELT, seg: 18, st: .7 }); k.ring(.31, .035, { ...foil, at: [0, -.33, 0], steps: 20, seg: 6 }); k.lathe([[.3, -.3], [0, -.27]], { color: [0xffb37a, 0xffe2a8, 0xa8d8ff, 0x7ab8ff, 0xfff0d0, 0xfff0d0][i], mat: PLAIN, glow: 1, seg: 18 }); });
  });
  const bones = rig(joints), mesh = new T.Mesh(k.build(), wool({ rig: bones.out, shadow: false, side: 2 })); mesh.frustumCulled = false;
  // Lichtkegel und Linsenschein
  const p = [], aa = [], q = [], seg = 20, len = 19; HEADS.forEach((h, n) => { for (let i = 0; i <= seg; i++) { const w = i / seg * TAU, b = p.length / 3; for (const e of [0, 1]) { p.push(cos(w), e, sin(w)); aa.push(n, e); } if (i < seg) q.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(p), 3)); g.setAttribute('aa', new T.BufferAttribute(new Float32Array(aa), 2)); g.setIndex(new T.BufferAttribute(new Uint16Array(q), 1));
  const P = HEADS.map(h => new T.Vector3(h[0], h[1] - .2, h[2])), D = HEADS.map(() => new T.Vector3(0, -1, 0)), C = HEADS.map(() => new T.Vector3());
  const cones = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: 2, blending: T.AdditiveBlending, uniforms: { P: { value: P }, D: { value: D }, C: { value: C }, uFlip: light.uFlip, uTime: light.uTime }, vertexShader: `attribute vec2 aa;uniform vec3 P[6],D[6],C[6];uniform float uFlip;varying vec3 c;varying vec3 w;varying vec3 ax;varying float v;
   void main(){int i=int(aa.x+.5);vec3 d=D[i],s=normalize(cross(d,vec3(0.,0.,1.))),u=cross(s,d);float r=mix(.26,${(len * .105 + .12).toFixed(3)},aa.y);ax=s*position.x+u*position.z;w=P[i]+d*(.12+aa.y*${len}.)+ax*r;v=aa.y;c=C[i];vec4 q=vec4(w,1.);q.y*=uFlip;gl_Position=projectionMatrix*viewMatrix*q;}`, fragmentShader: `uniform float uTime;varying vec3 c;varying vec3 w;varying vec3 ax;varying float v;void main(){float f=pow(abs(dot(normalize(ax),normalize(cameraPosition-w))),2.4);float dust=.82+.18*sin(w.x*1.7+w.y*1.1-uTime*.7)*sin(w.z*1.3+w.y*.8+uTime*.5);gl_FragColor=vec4(sqrt(c)*f*pow(1.-v,1.7)*.2*dust,1.);}` }));
  cones.frustumCulled = false; cones.renderOrder = 9;
  const flare = lensFlares(P, D, C);
  const d = new T.Vector3(), aims = HEADS.map(() => new T.Vector3());
  return {
    mesh, cones, flare,
    /* mode: ruhig, tense (alle zum Pult), party */
    update(t, energy, warm, cold, focus) {
      HEADS.forEach((h, i) => {
        const s = h[0] < 0 ? -1 : 1, sp = .32 + energy * 1.15, a = t * sp + i * 1.9, front = i > 3;
        // Die äußeren Köpfe streichen übers Publikum, die mittleren über die Bühne
        const x = front ? s * 2.6 + sin(a) * 4.2 : s * (8.4 + 4.2 * sin(a)), z = front ? 3 + cos(a * .8) * 3.2 : -5.5 + 5.5 * cos(a * .83 + i), y = front ? 0 : 3 + 1.4 * sin(a * .6);
        d.set(x, y, z); if (focus !== null && front) d.set(focus ? 4.3 : -4.3, 1.4, .9); aims[i].lerp(d, .08); D[i].copy(aims[i]).sub(P[i]).normalize();
        const col = i % 2 ? cold : warm, bright = (front ? .55 : 1) * (.62 + energy * .8) * (energy > .7 ? .55 + .45 * Math.max(0, sin(t * 7 + i * 2.1)) : 1); C[i].copy(col).multiplyScalar(bright);
        // Kopf in Strahlrichtung drehen: die Linse zeigt nach unten
        const b = (i + 1) * 9; bones.pose[b + 5] = Math.asin(clamp(D[i].x, -1, 1)); bones.pose[b + 3] = Math.atan2(-D[i].z, -D[i].y);
        if (i < 4) { light.uBeamP.value[i].copy(P[i]); light.uBeamD.value[i].copy(D[i]); light.uBeamC.value[i].copy(C[i]).multiplyScalar(.95); }
      }); bones.solve(); bones.pose[0] = 0;
    },
  };
}
function lensFlares(P, D, C) {
  const p = [], q = [], f = []; P.forEach((_, i) => { for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { p.push(a, b, 0); q.push(i); } f.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(p), 3)); g.setAttribute('ii', new T.BufferAttribute(new Float32Array(q), 1)); g.setIndex(new T.BufferAttribute(new Uint16Array(f), 1));
  const m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { P: { value: P }, D: { value: D }, C: { value: C }, uFlip: light.uFlip }, vertexShader: 'attribute float ii;uniform vec3 P[6],D[6],C[6];uniform float uFlip;varying vec2 v;varying vec3 c;varying float k;void main(){int i=int(ii+.5);vec3 w=P[i]+D[i]*.4;float t=max(0.,dot(normalize(cameraPosition-w),D[i]));k=.25+1.6*pow(t,5.);c=C[i];v=position.xy;w.y*=uFlip;vec4 e=viewMatrix*vec4(w,1.);e.xy+=position.xy*vec2(3.4,1.5)*(.55+.5*t);e.z+=.6;gl_Position=projectionMatrix*e;}', fragmentShader: 'varying vec2 v;varying vec3 c;varying float k;void main(){float r=length(v*vec2(2.2,1.)),core=pow(max(0.,1.-r),3.),streak=pow(max(0.,1.-abs(v.x)),2.)*exp(-abs(v.y)*26.);gl_FragColor=vec4((sqrt(c)*(core*.9+streak*.55)+vec3(1.)*core*core*.4)*k*.7,1.);}' })); m.frustumCulled = false; m.renderOrder = 10; return m;
}
/* Discokugel aus Alufolien-Schnipseln */
export function createBall() {
  const k = new Kit(), r = .78, bands = 13; k.ball(r * .96, undefined, undefined, { color: 0x3a4058, mat: PLAIN, seg: 20 });
  const q = dice(3); for (let j = 1; j < bands; j++) { const b = j / bands * PI, n = Math.max(4, Math.round(sin(b) * 26)); for (let i = 0; i < n; i++) { const a = (i + (j & 1) * .5) / n * TAU; k.box(.155, .15, .03, { color: [0xffffff, 0xe8eefc, 0xfff3dc][i % 3], mat: PLAIN, bevel: .012, at: [sin(b) * cos(a) * r, cos(b) * r, sin(b) * sin(a) * r], rot: [0, 0, 0], ...facing(a, b, q) }); } }
  k.tube([[0, r, 0], [0, 5, 0]], .025, { color: GOLD, steps: 2, seg: 5 }); k.cyl(.16, .2, .16, { color: GOLD, mat: FOIL, at: [0, r + .02, 0], seg: 12 });
  const mesh = new T.Mesh(k.build(), wool({ shadow: false, flat: true })); mesh.position.copy(light.uBall.value); mesh.frustumCulled = false; return mesh;
}
const turner = new T.Object3D(), zv = new T.Vector3(0, 0, 1), dv = new T.Vector3();
function facing(a, b, q) { dv.set(sin(b) * cos(a) + (q() - .5) * .16, cos(b) + (q() - .5) * .16, sin(b) * sin(a) + (q() - .5) * .16).normalize(); turner.quaternion.setFromUnitVectors(zv, dv); return { rot: [turner.rotation.x, turner.rotation.y, turner.rotation.z] }; }

// ---------- Laufbänder ----------
export const TICKER = ['APPLAUS BITTE ERST, WENN ES WAS ZU KLATSCHEN GIBT', 'KLOPAPIER HEUTE IM ANGEBOT', 'WER HIER SITZT, HAT ZU HAUSE KEINER', 'BITTE NICHT DEN MODERATOR FÜTTERN', 'TOMATEN AM KIOSK: 3 FÜR 2', 'DIE SCHLAUEN PLÄTZE WAREN SCHON WEG', 'NOTAR ANWESEND, ABER BETRUNKEN', 'IQ IM SAAL: PI MAL DAUMEN 12', 'WER GOOGELT, STINKT', '6 7 6 7 6 7', 'ZWEI KANDIDATEN, EINE GEHIRNZELLE', 'DER MIT DEM MITTELFINGER IST TANTE INGE', 'HINWEIS: DUMME ANTWORTEN WERDEN BEWORFEN', 'WIR ENTSCHULDIGEN UNS BEI DER WOLLE'];
export const TICKER_BAD = ['BUUUUUH', 'AUA AUA AUA', 'GEH NACH HAUSE', 'DAS WAR NIX', 'SETZEN, SECHS', 'EIN TOASTBROT HÄTTE GEWONNEN', 'SCHÄM DICH LEISE'];
/* Schrift als Kreuzstich: Jeder Bildpunkt ist eine leuchtende Masche. */
export function createTicker() {
  const H = 14, W = 4096, c = document.createElement('canvas'); c.width = W; c.height = H * 2; const g = c.getContext('2d', { willReadFrequently: true }), map = new T.CanvasTexture(c); map.minFilter = map.magFilter = 1003; map.generateMipmaps = false; map.wrapS = 1000;
  function draw() { g.fillStyle = '#000'; g.fillRect(0, 0, W, H * 2); g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.font = '900 12px Anybody, Arial, sans-serif'; [TICKER, TICKER_BAD].forEach((list, row) => { let x = 6, i = 0; const turn = list.slice(floor(Math.random() * list.length)).concat(list); while (x < W - 60) { const s = turn[i++ % turn.length] + '   ★   ', w = g.measureText(s).width; if (x + w > W) break; g.fillText(s, x, row * H + H / 2 + 1); x += w; } }); map.needsUpdate = true; }
  draw(); document.fonts?.load('900 12px Anybody').then(draw).catch(() => {});
  const p = [], uv = [], f = [], strip = (q, y0, y1, a0, a1, n, dir, shift) => { const b = p.length / 3; for (let i = 0; i <= n; i++) { const a = mix(a0, a1, i / n); for (const e of [0, 1]) { p.push(sin(a) * q, mix(y0, y1, e), CENTER - cos(a) * q); uv.push(shift + i / n * (a1 - a0) * q / (y1 - y0) * H, e * H); } if (i < n) { const o = b + i * 2; f.push(o, o + 2, o + 1, o + 1, o + 2, o + 3); } } };
  strip(R - .55, 6.32, 6.98, -1.99, 1.99, 90, 1, 0); for (const s of [-1, 1]) strip(9.93, -.12, .42, s < 0 ? -1.72 : .32, s < 0 ? -.32 : 1.72, 30, 1, s * 900 + 1000);
  const G = new T.BufferGeometry(); G.setAttribute('position', new T.BufferAttribute(new Float32Array(p), 3)); G.setAttribute('uv', new T.BufferAttribute(new Float32Array(uv), 2)); G.setIndex(new T.BufferAttribute(new Uint16Array(f), 1)); const bad = { value: 0 };
  const mesh = new T.Mesh(G, new T.ShaderMaterial({ side: 2, uniforms: { uMap: { value: map }, uTime: light.uTime, uFlip: light.uFlip, bad }, vertexShader: 'uniform float uFlip;varying vec2 v;varying float d;void main(){v=uv;vec4 w=vec4(position,1.);w.y*=uFlip;gl_Position=projectionMatrix*viewMatrix*w;d=gl_Position.w;}', fragmentShader: `uniform sampler2D uMap;uniform float uTime,bad;varying vec2 v;varying float d;void main(){
   vec2 q=vec2(v.x+floor(uTime*mix(9.,20.,bad)),v.y);vec2 cell=floor(q),f=fract(q)-.5;float row=step(.5,bad);float on=texture2D(uMap,vec2((cell.x+.5)/${W}.,1.-((${H}.-cell.y-.5)+row*${H}.)/${H * 2}.)).r;on=smoothstep(.32,.6,on);
   float x=smoothstep(.2,.1,min(abs(f.x-f.y),abs(f.x+f.y)))*smoothstep(.52,.4,max(abs(f.x),abs(f.y)));float fine=smoothstep(.9,.25,fwidth(q.y));x=mix(.62,x,fine);
   vec3 ink=mix(vec3(1.,.72,.2),vec3(1.,.16,.12),row);vec3 col=vec3(.045,.03,.06)*(.5+x)+ink*on*(x*1.1+.12);gl_FragColor=vec4(sqrt(col),1.);}` })); mesh.frustumCulled = false; return { mesh, bad };
}
/* Staub im Scheinwerferlicht */
export function createDust() {
  const N = 260, r = dice(44), p = [], s = [], f = []; for (let i = 0; i < N; i++) { const a = [(r() - .5) * 20, r() * 9, (r() - .5) * 14], q = r(); for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { p.push(...a); s.push(x, y, q); } f.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(p), 3)); g.setAttribute('s', new T.BufferAttribute(new Float32Array(s), 3)); g.setIndex(new T.BufferAttribute(new Uint16Array(f), 1));
  const m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uTime: light.uTime }, vertexShader: 'attribute vec3 s;uniform float uTime;varying float k;varying vec2 v;void main(){v=s.xy;vec3 p=position;p.y=mod(p.y+uTime*(.05+s.z*.12),9.);p.x+=sin(uTime*.3+s.z*40.)*.5;p.z+=cos(uTime*.23+s.z*60.)*.5;vec4 e=viewMatrix*vec4(p,1.);k=(.35+.65*sin(uTime*(.6+s.z)+s.z*30.))*smoothstep(2.,6.,-e.z);e.xy+=s.xy*(.018+s.z*.03);gl_Position=projectionMatrix*e;}', fragmentShader: 'varying float k;varying vec2 v;void main(){float d=max(0.,1.-length(v));gl_FragColor=vec4(vec3(1.,.86,.6)*d*max(0.,k)*.6,1.);}' })); m.frustumCulled = false; m.renderOrder = 11; return m;
}
