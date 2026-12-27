/* Figuren: Moderator und Spieler als bewegliche Low-Poly-Puppen, das Publikum im selben Stil als Instanzen. */
import * as T from '../vendor/three.min.js';
import { makePerson, guest, rng, CAST } from './lowpoly.mjs';
const TAU = Math.PI * 2;
export const rand = rng;

/* ---------- Moderator und Spieler ---------- */
/* Grundhaltungen je Knochen als [x, y, z]. Die Handpositionen sind auf Tisch, Buzzer und Gesicht ausgerechnet. */
export const SIT = { y: -.16, hips: [.12, 0, 0], spine: [.1, 0, 0], chest: [.06, 0, 0], head: [-.14, 0, 0], hipL: [-1.08, 0, .16], hipR: [-1.08, 0, -.16], knL: [1.02, 0, 0], knR: [1.3, 0, 0], anL: [-.08, 0, 0], anR: [-.3, 0, 0], shL: [-.97, -.31, .12], elL: [-.75, .19, 0], shR: [-.97, .31, -.12], elR: [-.75, -.19, 0] };
export const STAND = { y: 0, shL: [-.3, -.53, .14], elL: [-.94, .25, 0], shR: [-.4, .37, -.15], elR: [-.71, -.27, 0], spine: [.05, 0, 0] };
export function makeFigure(spec, base) {
  const p = makePerson(spec), B = p.bones, names = Object.keys(B).filter(n => !['root', 'jaw', 'browL', 'browR', 'lidL', 'lidR'].includes(n)), now = Object.fromEntries(names.map(n => [n, [...(base[n] || [0, 0, 0])]]));
  const rest = { brow: B.browL.position.y, lid: B.lidL.position.y }; let y = base.y || 0, blink = 2, open = 0, mood = .3;
  const zero = [0, 0, 0];
  return {
    ...p,
    /* target: Gelenkwinkel, die von base abweichen. talk: 0 bis 1, joy: -1 traurig bis 1 fröhlich */
    update(dt, t, target, talk = 0, joy = .4, legs = base) {
      const k = 1 - Math.exp(-dt * 9);
      for (const n of names) { const goal = target[n] || legs[n] || (legs === base ? zero : base[n]) || zero, c = now[n]; for (let i = 0; i < 3; i++) c[i] += (goal[i] - c[i]) * k; B[n].rotation.set(c[0], c[1], c[2]); }
      B.chest.rotation.x += Math.sin(t * 1.7 + (spec.seed || 0)) * .012; y += ((legs.y || 0) - y) * k; B.root.position.y = y + (target.lift || 0);
      blink -= dt; if (blink < -.12) blink = 1.6 + ((t * 7.3) % 3); const shut = blink < 0 ? 1 : 0; for (const l of [B.lidL, B.lidR]) { l.position.y = rest.lid - shut * .012; l.scale.y = 1 + shut * 1.1; }
      open += (Math.max(0, talk) - open) * Math.min(1, dt * 26); mood += (joy - mood) * k; B.jaw.rotation.x = open * .34 + Math.max(0, mood - .6) * .3;
      const up = open * .004 + Math.max(0, mood) * .004; B.browL.position.y = B.browR.position.y = rest.brow + up; B.browL.rotation.z = Math.min(0, mood) * .32; B.browR.rotation.z = -Math.min(0, mood) * .32;
    },
  };
}
/* Rot und Blau haben feste Figuren, damit beide am eigenen Rechner dasselbe sehen. */
export const lookFor = side => ({ ...(side ? CAST.blue : CAST.red), seed: side ? 5 : 2 });
export const HOST = CAST.host;

/* ---------- Publikum ---------- */
const SEAT = { y: -.42, hipL: [-1.45, 0, .1], hipR: [-1.45, 0, -.1], knL: [1.45, 0, 0], knR: [1.45, 0, 0], elL: [-1.35, 0, 0], elR: [-1.35, 0, 0] };
const PART = { neck: 'head', head: 'head', jaw: 'head', browL: 'head', browR: 'head', lidL: 'head', lidR: 'head', shL: 'armL', elL: 'armL', wrL: 'armL', shR: 'armR', elR: 'armR', wrR: 'armR', hipL: 'legs', knL: 'legs', anL: 'legs', hipR: 'legs', knR: 'legs', anR: 'legs' };
/* Backt eine sitzende Figur in fünf starre Teile, die sich dann tausendfach günstig bewegen lassen. */
function bake(spec, jaw) {
  const p = makePerson(spec).pose({ ...SEAT, jaw: [jaw, 0, 0] }), { mesh, bones } = p, g = mesh.geometry, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, col = g.attributes.color, order = mesh.skeleton.bones.map(b => PART[b.name] || 'torso'), v = new T.Vector3();
  p.root.updateMatrixWorld(true); mesh.skeleton.update();
  const at = n => new T.Vector3().setFromMatrixPosition(bones[n].matrixWorld), pivot = { torso: at('hips'), legs: new T.Vector3(), head: at('neck'), armL: at('shL'), armR: at('shR') }, out = Object.fromEntries(Object.keys(pivot).map(k => [k, { p: [], c: [] }]));
  for (let i = 0; i < g.attributes.position.count; i += 3) {
    const sum = {}; for (let k = 0; k < 3; k++) for (let j = 0; j < 4; j++) { const w = sw.getComponent(i + k, j); if (w) { const part = order[si.getComponent(i + k, j)]; sum[part] = (sum[part] || 0) + w; } }
    const part = Object.entries(sum).sort((a, b) => b[1] - a[1])[0][0], o = out[part];
    for (let k = 0; k < 3; k++) { mesh.getVertexPosition(i + k, v).sub(pivot[part]); o.p.push(v.x, v.y, v.z); o.c.push(col.getX(i + k), col.getY(i + k), col.getZ(i + k)); }
  }
  const geo = {}; for (const [k, o] of Object.entries(out)) { const x = geo[k] = new T.BufferGeometry(); x.setAttribute('position', new T.Float32BufferAttribute(o.p, 3)); x.setAttribute('color', new T.Float32BufferAttribute(o.c, 3)); x.computeVertexNormals(); }
  g.dispose(); for (const k of ['head', 'armL', 'armR']) pivot[k].sub(pivot.torso); return { geo, pivot };
}
const WHITE = new T.Color(1, 1, 1), FURY = new T.Color(2.7, .2, .16), shade = new T.Color();
export class Crowd {
  constructor(scene, seats, seed = 5, kinds = 26) {
    const r = rand(seed), mat = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: T.DoubleSide }); this.n = seats.length; this.heat = 0; this.last = 0; this.cool = true; this.mood = 'idle'; this.moodAt = 0; this.focus = -1; this.focusAt = -99; this.meshes = [];
    const types = Array.from({ length: kinds }, (_, i) => bake(guest(r), i % 3 === 0 ? .2 : i % 3 === 1 ? .06 : 0)), lists = types.map(() => []);
    this.people = seats.map((seat, i) => { const p = { ...seat, i, kind: (i * 7 + Math.floor(r() * 5)) % kinds, phase: r() * TAU, tempo: .85 + r() * .4, size: .95 + r() * .12, eager: r(), look: r() * TAU, m: { legs: new T.Matrix4(), torso: new T.Matrix4(), head: new T.Matrix4(), armL: new T.Matrix4(), armR: new T.Matrix4() } }; p.pivot = types[p.kind].pivot; lists[p.kind].push(p); return p; });
    types.forEach((type, k) => { if (lists[k].length) for (const [part, geo] of Object.entries(type.geo)) { const mesh = new T.InstancedMesh(geo, mat, lists[k].length); mesh.frustumCulled = false; mesh.instanceMatrix.setUsage(T.DynamicDrawUsage); if (part === 'head') for (let i = 0; i < lists[k].length; i++) mesh.setColorAt(i, WHITE); scene.add(mesh); this.meshes.push({ part, mesh, list: lists[k] }); } });
    this.q = new T.Quaternion(); this.e = new T.Euler(); this.v = new T.Vector3(); this.s = new T.Vector3(); this.a = new T.Matrix4(); this.b = new T.Matrix4();
  }
  setMood(mood, time) { this.mood = mood; this.moodAt = time; }
  local(out, parent, at, rx, ry, rz) { this.a.compose(at, this.q.setFromEuler(this.e.set(rx, ry, rz)), this.s.set(1, 1, 1)); out.multiplyMatrices(parent, this.a); }
  update(t) {
    // Vor Wut steigt allen das Blut in den Kopf, beim Abkühlen verschwindet es langsam wieder.
    this.heat += ((this.mood === 'rage' ? 1 : 0) - this.heat) * (1 - Math.exp(-Math.min(.1, Math.max(0, t - this.last)) * (this.mood === 'rage' ? 2.6 : 1.1))); this.last = t;
    const since = t - this.moodAt;
    for (const p of this.people) {
      const delay = p.phase * .09, on = since > delay && p.eager > .12 ? Math.min(1, (since - delay) * 3) : 0, beat = t * p.tempo, mood = on ? this.mood : 'idle';
      let lift = 0, lean = Math.sin(beat * .7 + p.phase) * .025, sway = Math.sin(beat * .5 + p.phase * 2) * .035, turn = Math.sin(beat * .23 + p.look) * .28, nod = Math.sin(beat * .4 + p.look) * .06, al = .05, ar = .05, zl = .08, zr = -.08;
      if (mood === 'clap') { const c = Math.sin(t * 15 * p.tempo + p.phase * 3); al = ar = -.5; zl = -.36 + c * .13; zr = .36 - c * .13; nod += .05; turn *= .4; lift = p.eager > .75 ? .1 : 0; }
      else if (mood === 'cheer') { const j = Math.abs(Math.sin(t * 6.4 * p.tempo + p.phase)); lift = .05 + j * .13; al = -1.75 + Math.sin(t * 9 + p.phase) * .3; ar = p.eager > .45 ? -1.75 + Math.cos(t * 8.4 + p.phase) * .3 : -.5; zl = .25; zr = -.25; turn *= .3; nod = -.12; }
      else if (mood === 'boo') { al = -.7 + Math.sin(t * 7 + p.phase) * .25; ar = p.eager > .5 ? -.75 + Math.cos(t * 6.5 + p.phase) * .25 : .1; lean = .16; turn = Math.sin(t * 5 + p.phase) * .32; }
      else if (mood === 'gasp') { al = ar = -1.05; zl = -.42; zr = .42; lean = -.1; nod = -.1; turn *= .2; }
      else if (mood === 'laugh') { lean = .1 + Math.sin(t * 11 * p.tempo + p.phase) * .09; nod = Math.sin(t * 11 + p.phase) * .1; al = -.2; ar = p.eager > .6 ? -.8 + Math.sin(t * 12) * .2 : .1; }
      else if (mood === 'rage') { const c = (t * 1.15 * p.tempo + p.phase) % 1, up = c < .55 ? c / .55 : 1 - (c - .55) / .13, thrower = p.eager > .4; lift = .1 + Math.abs(Math.sin(t * 7 * p.tempo + p.phase)) * .07; lean = .14 + (c > .55 && c < .8 ? .14 : 0); turn = Math.sin(t * 6 + p.phase) * .14; nod = .1 + Math.sin(t * 13 + p.phase) * .09; ar = thrower ? -.7 - Math.max(0, up) * 2.2 : -1.9 + Math.sin(t * 14 + p.phase) * .35; al = p.eager > .7 ? -1.9 + Math.sin(t * 15 + p.phase) * .35 : -.4; zr = -.12; }
      else if (mood === 'tense') { lean = .13; turn *= .25; al = ar = -.3; zl = -.3; zr = .3; }
      if (p.i === this.focus && t - this.focusAt < 4.5) { const f = Math.min(1, (t - this.focusAt) * 4, (4.5 - (t - this.focusAt)) * 3); lift = Math.max(lift, .16 * f); ar = -1.7 + Math.sin(t * 10) * .35; zr = -.2; lean = .08; nod = Math.sin(t * 13) * .07; }
      if (mood !== 'idle') lift *= on;
      this.b.compose(this.v.set(p.x, p.y + lift, p.z), this.q.setFromEuler(this.e.set(0, p.ry, 0)), this.s.set(p.size, p.size, p.size)); p.m.legs.copy(this.b);
      this.local(p.m.torso, this.b, p.pivot.torso, lean, turn * .25, sway); this.local(p.m.head, p.m.torso, p.pivot.head, nod, turn, -sway * 1.5); this.local(p.m.armL, p.m.torso, p.pivot.armL, al, 0, zl); this.local(p.m.armR, p.m.torso, p.pivot.armR, ar, 0, zr);
    }
    for (const { part, mesh, list } of this.meshes) { const arr = mesh.instanceMatrix.array; for (let i = 0; i < list.length; i++) arr.set(list[i].m[part].elements, i * 16); mesh.instanceMatrix.needsUpdate = true; }
    const hot = this.heat > .01; if (hot || !this.cool) { this.cool = !hot; for (const { part, mesh, list } of this.meshes) if (part === 'head') { list.forEach((p, i) => mesh.setColorAt(i, shade.copy(WHITE).lerp(FURY, hot ? Math.min(1, this.heat * (.7 + p.eager * .5)) * (.88 + .12 * Math.sin(t * 9 + p.phase)) : 0))); mesh.instanceColor.needsUpdate = true; } }
  }
}
