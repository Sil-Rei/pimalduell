/* Figuren: Moderator und Spieler als bewegliche Low-Poly-Puppen, das Publikum im selben Stil als Instanzen. */
import * as T from '../vendor/three.min.js';
import { makePerson, guest, dress, rng, CAST, PLAYERS, SLOTS } from './lowpoly.mjs';
const TAU = Math.PI * 2;
export const rand = rng;

/* ---------- Moderator und Spieler ---------- */
/* Grundhaltungen je Knochen als [x, y, z]. Die Handpositionen sind auf Tisch, Buzzer und Gesicht ausgerechnet. */
export const SIT = { y: -.16, hips: [.12, 0, 0], spine: [.1, 0, 0], chest: [.06, 0, 0], head: [-.14, 0, 0], hipL: [-1.08, 0, .16], hipR: [-1.08, 0, -.16], knL: [1.02, 0, 0], knR: [1.3, 0, 0], anL: [-.08, 0, 0], anR: [-.3, 0, 0], shL: [-.97, -.31, .12], elL: [-.75, .19, 0], shR: [-.97, .31, -.12], elR: [-.75, -.19, 0] };
export const STAND = { y: 0, shL: [-.3, -.53, .14], elL: [-.94, .25, 0], shR: [-.4, .37, -.15], elR: [-.71, -.27, 0], spine: [.05, 0, 0] };
export function makeFigure(spec, base) {
  const p = makePerson(spec), B = p.bones, names = Object.keys(B).filter(n => !['root', 'jaw', 'browL', 'browR', 'lidL', 'lidR'].includes(n)), now = Object.fromEntries(names.map(n => [n, [...(base[n] || [0, 0, 0])]]));
  const rest = { brow: B.browL.position.y, lid: B.lidL.position.y }; let y = base.y || 0, blink = 2, open = 0, mood = .3;
  const zero = [0, 0, 0], ARMS = ['shL', 'elL', 'shR', 'elR'], turn = Object.fromEntries(ARMS.map(n => [n, new T.Quaternion().setFromEuler(new T.Euler(...now[n]))])), goalQ = Object.fromEntries(ARMS.map(n => [n, new T.Quaternion()])), e = new T.Euler();
  const v = () => new T.Vector3(), [S, H, P, U, F, X, Y] = Array.from({ length: 7 }, v), M = new T.Matrix4(), UPPER = .224, LOWER = .305;
  /* Führt eine Hand zu einem Punkt. to: [Bezug, x, y, z, Ellbogenrichtung x, y, z]. Bezug ist 'head', 'chest' oder 'seat' (Boden unter dem Hocker, z zeigt zum Tisch). */
  function reach(side, to) {
    const sh = B['sh' + side], frame = to[0] === 'seat' ? p.root : B[to[0]]; H.set(to[1], to[2], to[3]); H.applyMatrix4(frame.matrixWorld);
    M.copy(B.chest.matrixWorld).invert(); H.applyMatrix4(M); S.copy(sh.position); H.sub(S); const d = Math.min(H.length(), UPPER + LOWER - .004); H.normalize();
    P.set(to[4], to[5], to[6]).transformDirection(p.root.matrixWorld).transformDirection(M); P.addScaledVector(H, -P.dot(H)).normalize();
    const c = (UPPER * UPPER + d * d - LOWER * LOWER) / (2 * UPPER * d), a = Math.acos(Math.max(-1, Math.min(1, c))); U.copy(H).multiplyScalar(Math.cos(a)).addScaledVector(P, Math.sin(a));
    F.copy(H).multiplyScalar(d).addScaledVector(U, -UPPER).normalize(); const bend = Math.acos(Math.max(-1, Math.min(1, F.dot(U)))); F.addScaledVector(U, -F.dot(U)).normalize(); Y.copy(U).negate(); X.crossVectors(Y, F);
    goalQ['sh' + side].setFromRotationMatrix(M.makeBasis(X, Y, F)); goalQ['el' + side].setFromEuler(e.set(-bend, 0, 0));
  }
  return {
    ...p,
    /* target: Gelenkwinkel, die von base abweichen. talk: 0 bis 1, joy: -1 traurig bis 1 fröhlich */
    update(dt, t, target, talk = 0, joy = .4, legs = base) {
      const k = 1 - Math.exp(-dt * (target.quick || 9));
      for (const n of names) { const goal = target[n] || legs[n] || (legs === base ? zero : base[n]) || zero, c = now[n]; for (let i = 0; i < 3; i++) c[i] += (goal[i] - c[i]) * k; if (!turn[n]) B[n].rotation.set(c[0], c[1], c[2]); else goalQ[n].setFromEuler(e.set(goal[0], goal[1], goal[2])); }
      B.chest.rotation.x += Math.sin(t * 1.7 + (spec.seed || 0)) * .012; y += ((legs.y || 0) - y) * k; B.root.position.y = y + (target.lift || 0); B.root.position.z += ((target.fwd || 0) - B.root.position.z) * k;
      for (const n of ['L', 'R']) { const f = target['fist' + n] || target.fist ? 1 : 0, c = B['wr' + n].scale; c.x += (1 + f * .12 - c.x) * k; c.y += (1 - f * .42 - c.y) * k; c.z += (1 + f * .3 - c.z) * k; }
      if (target.handL || target.handR) { p.root.updateMatrixWorld(true); if (target.handL) reach('L', target.handL); if (target.handR) reach('R', target.handR); }
      for (const n of ARMS) B[n].quaternion.copy(turn[n].slerp(goalQ[n], k));
      blink -= dt; if (blink < -.12) blink = 1.6 + ((t * 7.3) % 3); const shut = blink < 0 ? 1 : 0; for (const l of [B.lidL, B.lidR]) { l.position.y = rest.lid - shut * .012; l.scale.y = 1 + shut * 1.1; }
      open += (Math.max(0, talk) - open) * Math.min(1, dt * 26); mood += (joy - mood) * k; B.jaw.rotation.x = open * .34 + Math.max(0, mood - .6) * .3;
      const up = open * .004 + Math.max(0, mood) * .004; B.browL.position.y = B.browR.position.y = rest.brow + up; B.browL.rotation.z = Math.min(0, mood) * .32; B.browR.rotation.z = -Math.min(0, mood) * .32;
    },
  };
}
/* Jeder sucht sich in der Lobby eine Figur aus. Das Schweißband am Handgelenk zeigt, zu welchem Pult sie gehört. */
export const lookFor = (look, side) => ({ ...PLAYERS[look] || PLAYERS[side], seed: 2 + look * 3, band: side ? '#2e9bff' : '#ff3d57' });
export const HOST = CAST.host;

/* ---------- Publikum ---------- */
const SEAT = { y: -.36, hipL: [-1.45, 0, .1], hipR: [-1.45, 0, -.1], knL: [1.66, 0, 0], knR: [1.66, 0, 0], anL: [-.21, 0, 0], anR: [-.21, 0, 0], elL: [-1.35, 0, 0], elR: [-1.35, 0, 0] };
const PART = { neck: 'head', head: 'head', jaw: 'head', browL: 'head', browR: 'head', lidL: 'head', lidR: 'head', shL: 'armL', elL: 'armL', wrL: 'armL', shR: 'armR', elR: 'armR', wrR: 'armR', hipL: 'legs', knL: 'legs', anL: 'legs', hipR: 'legs', knR: 'legs', anR: 'legs' };
/* Signalfarben erkennt man an den Kanälen, die null sind. Heraus kommt [Platz ab 1, Helligkeit]. */
const FULL = new T.Color(SLOTS.top).r, slotOf = (r, g, b) => { const e = 1e-5; if (r > e && g < e && b < e) return [1, r / FULL]; if (g > e && r < e && b < e) return [2, g / FULL]; if (b > e && r < e && g < e) return [3, b / FULL]; if (r > e && b > e && g < e) return [4, r / FULL]; if (r > e && g > e && b < e) return [5, r / FULL]; return [0, 1]; };
/* Jede Person färbt ihre Signalfarben selbst ein, ohne dass die Grafikkarte dafür mehr Arbeit hätte. */
function ownColors(mat) {
  mat.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 slot;attribute vec3 cTop,cSecond,cPants,cHair,cSkin;').replace('#include <color_vertex>', `#include <color_vertex>
if(slot.x>.5){vec3 own=slot.x<1.5?cTop:slot.x<2.5?cSecond:slot.x<3.5?cPants:slot.x<4.5?cHair:cSkin;vColor.rgb=own*slot.y;
#ifdef USE_INSTANCING_COLOR
vColor.rgb*=instanceColor.rgb;
#endif
}`); }; return mat;
}
/* Backt eine sitzende Figur in fünf starre Teile, die sich dann tausendfach günstig bewegen lassen. */
function bake(spec, jaw) {
  const p = makePerson(spec).pose({ ...SEAT, jaw: [jaw, 0, 0] }), { mesh, bones } = p, g = mesh.geometry, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, col = g.attributes.color, order = mesh.skeleton.bones.map(b => PART[b.name] || 'torso'), v = new T.Vector3();
  p.root.updateMatrixWorld(true); mesh.skeleton.update();
  const at = n => new T.Vector3().setFromMatrixPosition(bones[n].matrixWorld), pivot = { torso: at('hips'), legs: new T.Vector3(), head: at('neck'), armL: at('shL'), armR: at('shR') }, out = Object.fromEntries(Object.keys(pivot).map(k => [k, { p: [], c: [], s: [] }]));
  for (let i = 0; i < g.attributes.position.count; i += 3) {
    const sum = {}; for (let k = 0; k < 3; k++) for (let j = 0; j < 4; j++) { const w = sw.getComponent(i + k, j); if (w) { const part = order[si.getComponent(i + k, j)]; sum[part] = (sum[part] || 0) + w; } }
    const part = Object.entries(sum).sort((a, b) => b[1] - a[1])[0][0], o = out[part];
    for (let k = 0; k < 3; k++) { mesh.getVertexPosition(i + k, v).sub(pivot[part]); o.p.push(v.x, v.y, v.z); const rgb = [col.getX(i + k), col.getY(i + k), col.getZ(i + k)]; o.c.push(...rgb); o.s.push(...slotOf(...rgb)); }
  }
  const geo = {}; for (const [k, o] of Object.entries(out)) { const x = geo[k] = new T.BufferGeometry(); x.setAttribute('position', new T.Float32BufferAttribute(o.p, 3)); x.setAttribute('color', new T.Float32BufferAttribute(o.c, 3)); x.setAttribute('slot', new T.Float32BufferAttribute(o.s, 2)); x.computeVertexNormals(); }
  g.dispose(); for (const k of ['head', 'armL', 'armR']) pivot[k].sub(pivot.torso); return { geo, pivot };
}
const WHITE = new T.Color(1, 1, 1), FURY = new T.Color(2.7, .2, .16), shade = new T.Color();
export class Crowd {
  constructor(scene, seats, seed = 5, kinds = 32) {
    const r = rand(seed), mat = ownColors(new T.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: T.DoubleSide })); this.n = seats.length; this.heat = 0; this.last = 0; this.cool = true; this.mood = 'idle'; this.moodAt = 0; this.focus = -1; this.focusAt = -99; this.meshes = [];
    const specs = Array.from({ length: kinds }, (_, i) => guest(r, i)), types = specs.map((s, i) => bake(s, i % 3 === 0 ? .2 : i % 3 === 1 ? .06 : 0)), lists = types.map(() => []), deck = [];
    // Erst wenn alle Schnitte einmal dran waren, kommt einer wieder. So sitzen keine Zwillinge nebeneinander.
    const deal = () => { if (!deck.length) { for (let i = 0; i < kinds; i++) deck.push(i); for (let i = kinds - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; } } return deck.pop(); };
    this.people = seats.map((seat, i) => { const kind = deal(), p = { ...seat, i, kind, wear: dress(r, specs[kind], seat.side), phase: r() * TAU, tempo: .85 + r() * .4, size: .95 + r() * .12, eager: r(), look: r() * TAU, m: { legs: new T.Matrix4(), torso: new T.Matrix4(), head: new T.Matrix4(), armL: new T.Matrix4(), armR: new T.Matrix4() } }; p.pivot = types[p.kind].pivot; lists[p.kind].push(p); return p; });
    types.forEach((type, k) => { const own = Object.fromEntries(['Top', 'Second', 'Pants', 'Hair', 'Skin'].map(n => [n, new T.InstancedBufferAttribute(new Float32Array(lists[k].flatMap(p => new T.Color(p.wear[n.toLowerCase()]).toArray())), 3)])); if (lists[k].length) for (const [part, geo] of Object.entries(type.geo)) { for (const [n, a] of Object.entries(own)) geo.setAttribute('c' + n, a); const mesh = new T.InstancedMesh(geo, mat, lists[k].length); mesh.frustumCulled = false; mesh.instanceMatrix.setUsage(T.DynamicDrawUsage); if (part === 'head') for (let i = 0; i < lists[k].length; i++) mesh.setColorAt(i, WHITE); scene.add(mesh); this.meshes.push({ part, mesh, list: lists[k] }); } });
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
