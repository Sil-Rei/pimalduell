/* Effekte: Konfetti, Tomaten, Lichtkegel, Pokal und der Papierflieger aus dem Vorspann. */
import { T, Kit, rig, wool, caster, dice, spring, clamp, mix, smooth, light, star, disc, slab, sin, cos, abs, max, min, PI, TAU, KNIT, FELT, KRAFT, CROCHET, YARN, CORR, PLAIN, PAPER, FOIL } from './wool.mjs';
import { CREAM, RED, BLUE, GOLD, INK, SKY, GREEN, PINK } from './set.mjs';
export function createConfetti() {
  const N = 620, g = new T.BufferGeometry(), r = dice(5), pos = new Float32Array(N * 12), seed = new Float32Array(N * 16), tone = new Float32Array(N * 12), index = [], colors = [[.87, .29, .21], [.95, .71, .2], [.18, .5, .77], [1, .94, .84], [.45, .66, .35], [.91, .53, .63]];
  for (let i = 0; i < N; i++) { const a = r(), b = r(), c = r(), d = r(), col = colors[i % 6]; for (let k = 0; k < 4; k++) { pos.set([(k === 1 || k === 2 ? 1 : -1) * .085, (k > 1 ? 1 : -1) * (.05 + .06 * (i % 3)), 0], (i * 4 + k) * 3); seed.set([a, b, c, d], (i * 4 + k) * 4); tone.set(col, (i * 4 + k) * 3); } index.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); }
  g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('seed', new T.BufferAttribute(seed, 4)); g.setAttribute('tone', new T.BufferAttribute(tone, 3)); g.setIndex(new T.BufferAttribute(new Uint16Array(index), 1));
  const age = { value: 0 }, from = { value: 0 }, m = new T.ShaderMaterial({ side: 2, uniforms: { age, from }, vertexShader: `attribute vec4 seed;attribute vec3 tone;uniform float age,from;varying vec3 c;
   void main(){float d=seed.w*1.6,t=max(0.,age-d);float side=seed.x<.5?-1.:1.;vec3 o=mix(vec3(side*7.2,1.,1.5),vec3((seed.x-.5)*17.,11.,(seed.y-.5)*9.-1.),step(.5,seed.w));vec3 v=mix(vec3(-side*(2.5+6.*seed.y),11.+5.*seed.z,-1.+3.*seed.x),vec3(0.,0.,0.),step(.5,seed.w));
   float drag=(1.-exp(-t*1.5))/1.5;vec3 p=o+v*drag;p.y-=2.1*t*(1.-exp(-t*1.2))-0.;p.y=max(p.y,.03+seed.z*.03);float air=step(.07,p.y);p.x+=sin(t*(1.6+seed.y*2.)+seed.z*6.)*.35*air;p.z+=cos(t*(1.3+seed.x*2.)+seed.y*6.)*.3*air;
   float a=t*(3.+seed.x*6.)*air+seed.y*6.,b=t*(2.+seed.z*5.)*air+seed.x*6.;vec3 q=position*step(d,age);q=vec3(q.x*cos(b),q.y,q.x*sin(b));q=vec3(q.x,q.y*cos(a)-q.z*sin(a),q.y*sin(a)+q.z*cos(a));if(air<.5)q=vec3(q.x,.0,q.y+q.z);
   c=tone*(.72+.38*abs(cos(a)));gl_Position=projectionMatrix*viewMatrix*vec4(p+q,1.);}`, fragmentShader: 'varying vec3 c;void main(){gl_FragColor=vec4(c,1.);}' });
  const mesh = new T.Mesh(g, m); mesh.frustumCulled = false; mesh.visible = false; let start = -99, length = 0;
  return { mesh, fire(t, seconds = 9) { start = t; length = seconds; mesh.visible = true; }, stop() { mesh.visible = false; }, update(t) { if (!mesh.visible) return; age.value = t - start; if (age.value > length) mesh.visible = false; } };
}
/* Weiche Lichtkegel von der Traverse auf die drei Plätze */
export function createBeams() {
  const g = new T.BufferGeometry(), p = [], a = [], q = []; [[-4.3, .9, -2.2], [0, -.75, 0], [4.3, .9, 2.2]].forEach(([x, z, top], n) => { const seg = 22; for (let i = 0; i <= seg; i++) { const w = i / seg * TAU, b = p.length / 3; p.push(top + cos(w) * .22, 12.2, 1.6 + sin(w) * .22, x + cos(w) * 1.75, 0, z + sin(w) * 1.5); a.push(n, 0, n, 1); if (i < seg) q.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } });
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(p), 3)); g.setAttribute('aa', new T.BufferAttribute(new Float32Array(a), 2)); g.setIndex(new T.BufferAttribute(new Uint16Array(q), 1));
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: 2, blending: T.AdditiveBlending, uniforms: { uSpot: light.uSpot }, vertexShader: 'attribute vec2 aa;varying vec2 v;varying vec3 w;void main(){v=aa;w=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 uSpot;varying vec2 v;varying vec3 w;void main(){float s=v.x<.5?uSpot.x:v.x<1.5?uSpot.y:uSpot.z;vec3 n=normalize(cross(dFdx(w),dFdy(w)));float f=pow(abs(dot(n,normalize(cameraPosition-w))),1.6);float k=max(0.,s-.45)*f*pow(1.-v.y,.8)*.2;gl_FragColor=vec4(vec3(1.,.93,.7)*k,1.);}' });
  const mesh = new T.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 9; return mesh;
}
/* Lichthof um jede Glühbirne, alles in einem Zug */
export function createHalos(list) {
  const p = [], q = [], f = []; list.forEach(([x, y, z, phase, r], i) => { for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { p.push(x, y, z); q.push(a, b, phase, r * 5.2); } f.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(p), 3)); g.setAttribute('q', new T.BufferAttribute(new Float32Array(q), 4)); g.setIndex(new T.BufferAttribute(new Uint16Array(f), 1));
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uTime: light.uTime, uChase: light.uChase, uFlip: light.uFlip }, vertexShader: 'attribute vec4 q;uniform float uTime,uChase,uFlip;varying vec3 v;void main(){vec4 e=viewMatrix*vec4(position.x,position.y*uFlip,position.z,1.);e.xy+=q.xy*q.w;e.z+=.5;float k=.5+.5*sin(uTime*5.-(201.+q.z)*1.257);v=vec3(q.xy,mix(.8,.25+.75*k*k,uChase));gl_Position=projectionMatrix*e;}', fragmentShader: 'varying vec3 v;void main(){float d=max(0.,1.-length(v.xy));gl_FragColor=vec4(vec3(1.,.6,.22)*d*d*v.z*.6,1.);}' });
  const mesh = new T.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 8; return mesh;
}
// ---------- Tomaten ----------
export function createTomatoes(onHit) {
  const N = 19, sets = [0, 1].map(() => {
    const k = new Kit(), joints = [[-1, 0, 0, 0]]; for (let i = 1; i <= N; i++) { joints.push([0, 0, 0, 0]); k.ball(.25, .22, .25, { color: 0xe23a24, mat: CROCHET, st: .34, seg: 14, bone: i }); k.cut(star(.17, .42, 5), .03, { color: 0x4d9a4a, mat: FELT, edge: 0x4d9a4a, at: [0, .215, 0], rot: [-PI / 2, 0, 0], bone: i }); }
    const bones = rig(joints), g = k.build(), mesh = new T.Mesh(g, wool({ rig: bones.out })), shade = new T.Mesh(g, caster(bones.out)); mesh.frustumCulled = shade.frustumCulled = false; mesh.visible = shade.visible = false; return { bones, mesh, shade, from: null };
  }), flying = [];
  let live = false; const hide = () => { sets.forEach(s => { s.mesh.visible = s.shade.visible = false; }); flying.length = 0; live = false; };
  return {
    sets, throw(targets, count, seconds, t, seats) { flying.length = 0; const n = min(count, N * 2); for (let i = 0; i < n; i++) { const who = targets[i % targets.length], from = seats[Math.random() * seats.length | 0]; flying.push({ who, at: t + .15 + i / n * seconds * .82 + Math.random() * .12, go: .62 + Math.random() * .3, from: [from.x, from.y + 1.6, from.z], aim: [(Math.random() - .5) * .9, .75 + Math.random() * 1.45, .55 + Math.random() * .2], spin: 4 + Math.random() * 9, hit: false, miss: Math.random() < .18 }); } live = true; sets.forEach(s => { s.mesh.visible = s.shade.visible = true; }); },
    clear: hide,
    update(t, actors) {
      if (!live) return; let busy = false; sets.forEach((s, n) => {
        const p = s.bones.pose; for (let i = 0; i < N; i++) {
          const f = flying[n * N + i], b = (i + 1) * 9; p[b + 6] = p[b + 7] = p[b + 8] = 0; if (!f) continue; const u = (t - f.at) / f.go; if (u < 0) { busy = true; continue; } const a = actors[f.who], base = a.group.position, goal = f.miss ? [base.x + f.aim[0] * 4.4, .16, base.z + 1.9 + abs(f.aim[0]) * 1.6] : [base.x + f.aim[0], base.y + f.aim[1], base.z + f.aim[2]];
          if (u < 1) { busy = true; const arc = 4 * u * (1 - u) * 1.9; for (let q = 0; q < 3; q++) p[b + q] = mix(f.from[q], goal[q], u) + (q === 1 ? arc : 0); p[b + 3] = t * f.spin; p[b + 5] = t * f.spin * .7; p[b + 6] = p[b + 7] = p[b + 8] = 1; continue; }
          if (!f.hit) { f.hit = true; onHit(f.who, f.miss, f.aim[0] < 0 ? 1 : -1, t); } const age = t - f.at - f.go, fade = 1 - smooth(4.6, 5.6, age); if (fade > 0) busy = true; const s2 = (.7 + .5 * Math.min(1, age * 14)) * fade;
          p[b] = goal[0]; p[b + 1] = f.miss ? .14 : goal[1] - min(.9, age * .16); p[b + 2] = goal[2] + .05; p[b + 3] = f.miss ? 0 : PI / 2; p[b + 4] = 0; p[b + 5] = f.spin; p[b + 6] = p[b + 8] = s2 * 1.35; p[b + 7] = .3 * s2;
        } s.bones.solve();
      }); if (!busy) hide();
    },
  };
}
export function createTrophy() {
  const k = new Kit(); k.cyl(.5, .42, .22, { color: 0x5a3324, mat: KRAFT, at: [0, .11, 0], seg: 26 }); k.hull([[.3, .22], [.12, .36], [.1, .56], [.34, .78], [.5, 1.1], [.54, 1.42]], { color: GOLD, mat: KNIT, st: .4, seg: 32, steps: 18 }); k.ring(.54, .06, { color: 0xffd257, at: [0, 1.42, 0], steps: 34 }); k.lathe([[.5, 0], [0, .001]], { color: 0xb97a14, mat: FELT, at: [0, 1.36, 0], seg: 28 }); for (const s of [-1, 1]) k.tube([[s * .5, 1.32, 0], [s * .86, 1.24, 0], [s * .8, .9, 0], [s * .4, .82, 0]], .065, { color: 0xffd257, steps: 18 }); k.cut(star(.24, .5), .06, { color: CREAM, mat: FELT, at: [0, 1.1, .5], rot: [-.2, 0, 0] });
  const g = k.build(), mesh = new T.Mesh(g, wool()), shade = new T.Mesh(g, caster()); mesh.visible = shade.visible = false; shade.matrixAutoUpdate = false; shade.matrixWorld = mesh.matrixWorld; let from = 0;
  return { mesh, shade, show(x, t) { from = t; mesh.visible = shade.visible = true; mesh.position.set(x, 0, 2.6); }, hide() { mesh.visible = shade.visible = false; }, update(t) { if (!mesh.visible) return; const a = t - from, s = spring((a - .4) / 1.1); mesh.scale.setScalar(max(.001, s)); mesh.position.y = .1 + (1 - clamp(a / .55)) * 5; mesh.rotation.y = sin(t * .9) * .5; } };
}
// ---------- Vorspann: Der Flieger kracht in die beiden Türme, der Moderator kommt am Schirm ----------
export const LAND = 6.9;
const FLOORS = 7, TOWER = [-1.12, 1.12], LEVEL = .98;
export function createPlane() {
  const k = new Kit(), joints = [[-1, 0, 0, 0], [0, 0, 0, 0], [1, 0, 0, 1.72], [0, 0, 0, 0]];
  k.group({ bone: 1 }, () => {
    k.hull([[0, -1.9], [.16, -1.7], [.34, -.7], [.42, .4], [.4, 1.2], [.2, 1.66], [0, 1.72]], { color: 0xf3efe6, mat: KNIT, st: .4, seg: 28, steps: 22, rot: [PI / 2, 0, 0], paint: (x, y) => abs(x) > .3 && false ? RED : y > 1.25 ? RED : 0xf3efe6 });
    for (const s of [-1, 1]) { k.tube([[s * .41, .03, 1.1], [s * .44, .03, .3], [s * .36, .03, -.9]], .035, { color: RED, mat: YARN, steps: 8, seg: 6 }); for (let i = 0; i < 6; i++) k.ball(.02, .065, .055, { color: 0x24324f, mat: PLAIN, seg: 8, at: [s * (.4 - abs(i - 2) * .012), .14, .95 - i * .3] }); }
    k.cut([[-2.9, -.28], [-.3, -.62], [.3, -.62], [2.9, -.28], [2.9, .12], [.3, .5], [-.3, .5], [-2.9, .12]], .1, { color: RED, mat: FELT, at: [0, -.04, .25], rot: [-PI / 2, 0, 0], mid: [0, 0] }); k.cut([[-1.0, -.2], [1.0, -.2], [.7, .26], [-.7, .26]], .08, { color: RED, mat: FELT, at: [0, .1, -1.55], rot: [PI / 2, 0, 0] }); k.cut([[-.42, 0], [.42, 0], [-.1, .95], [-.42, .95]], .08, { color: RED, mat: FELT, at: [0, .16, -1.45], rot: [0, PI / 2, 0] }); k.cut(star(.17, .5), .1, { color: CREAM, mat: FELT, at: [0, .62, -1.66], rot: [0, PI / 2, 0] });
    k.ball(.27, .2, .34, { color: 0x24324f, mat: PLAIN, at: [0, .28, .95], seg: 18 }); k.ball(.13, .13, .16, { color: GOLD, mat: FOIL, at: [0, 0, 1.76], seg: 14 }); k.ball(.07, undefined, undefined, { color: 0xff3a20, glow: 1, at: [-2.9, 0, .25], seg: 8 }); k.ball(.07, undefined, undefined, { color: 0x5aff9a, glow: 1, at: [2.9, 0, .25], seg: 8 });
  });
  k.cut([[-.1, .85], [.1, .85], [.13, 0], [.1, -.85], [-.1, -.85], [-.13, 0]], .05, { color: 0x3a2c2a, mat: KRAFT, at: [0, 0, 1.8], bone: 2 });
  k.group({ bone: 3 }, () => { k.patch(32, 7, (u, v) => { const a = u * TAU, b = v * PI / 2, s = cos(b) * (1 + .05 * abs(sin(a * 4))); return [sin(a) * s * 2.1, 4.35 + sin(b) * 1.35, cos(a) * s * 2.1]; }, { closed: true, mat: KNIT, tiles: [22, 6], paint: (x, y, z) => ((Math.atan2(x, z) / TAU * 8 + 8.01) | 0) % 2 ? RED : CREAM }); k.patch(32, 5, (u, v) => { const a = u * TAU, b = v * PI / 2, s = cos(b) * (1 + .05 * abs(sin(a * 4))); return [sin(a) * s * 2.06, 4.34 + sin(b) * 1.3, cos(a) * s * 2.06]; }, { closed: true, inside: true, mat: FELT, color: 0xb93a28, tiles: [12, 4] }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; k.tube([[sin(a) * 2.08, 4.36, cos(a) * 2.08], [sin(a) * .32, 1.35, cos(a) * .2]], .022, { color: CREAM, steps: 2, seg: 4, caps: false }); } });
  // Zwei gestrickte Türme mit leuchtenden Fensterreihen, Stockwerk für Stockwerk beweglich
  const parts = []; TOWER.forEach((x, n) => { for (let i = 0; i < FLOORS; i++) { const b = joints.length; joints.push([0, 0, 0, 0]); parts.push([x, .45 + i * LEVEL, -1.75, n, i]); k.group({ bone: b }, () => { k.box(1.5, LEVEL, 1.5, { color: i % 2 ? 0x2b3a63 : 0x32446f, mat: KNIT, st: .5, bevel: .03 }); for (const [r, dx, dz] of [[0, 0, .755], [PI / 2, .755, 0], [-PI / 2, -.755, 0]]) for (let q = 0; q < 5; q++) k.box(.13, LEVEL * .82, .03, { color: (q * 3 + i * 5 + n) % 7 < 2 ? 0x9cc6e8 : i % 2 ? 0xfff0c4 : 0xffd98a, mat: FELT, glow: (q * 3 + i * 5 + n) % 7 < 2 ? .1 : .55, at: [dx || (q - 2) * .27, 0, dz || (q - 2) * .27], rot: [0, r, 0], bevel: .01 }); if (i === FLOORS - 1) { k.box(1.62, .14, 1.62, { color: 0xc9d2e0, mat: CORR, at: [0, LEVEL / 2 + .05, 0] }); if (n) k.cyl(.03, .05, 1.5, { color: 0xd8dde6, mat: FOIL, at: [0, LEVEL / 2 + .8, 0], seg: 8 }); k.ball(.08, undefined, undefined, { color: 0xff3a20, glow: 1, at: [0, LEVEL / 2 + (n ? 1.6 : .2), 0], seg: 8 }); } }); } });
  const bones = rig(joints), g = k.build(), mesh = new T.Mesh(g, wool({ rig: bones.out })), shade = new T.Mesh(g, caster(bones.out)); mesh.frustumCulled = shade.frustumCulled = false; mesh.visible = shade.visible = false; const P = bones.pose, set = (b, ...v) => v.forEach((x, i) => { P[b * 9 + i] = x; }), CRASH = 3.15;
  // Feuerball aus Wollknäueln und dunkle Filzwolken
  const fk = new Kit(), N = 110, q0 = dice(12); for (let i = 0; i < 7; i++) { const a = i * 2.4, r = i ? .42 : 0, y = i ? (i - 3.5) * .17 : 0; fk.ball(i ? .34 : .5, i ? .31 : .47, i ? .34 : .5, { color: 0xffffff, mat: YARN, st: .32, seg: 10, glow: .62, at: [cos(a) * r, y, sin(a) * r], rot: [q0() * 3, q0() * 3, 0] }); }
  const boom = new T.InstancedMesh(fk.build(), wool({ shadow: false, extra: { uEarth: { value: .15 } } }), N), M = new T.Object3D(), hue = new T.Color(), ramp = [0xffe070, 0xffa21a, 0xff5410, 0xc81e10, 0x5c2430, 0x3a3440].map(c => new T.Color().setRGB((c >> 16 & 255) / 255, (c >> 8 & 255) / 255, (c & 255) / 255, '')); for (let i = 0; i < N; i++) boom.setColorAt(i, ramp[0]); boom.frustumCulled = false; boom.visible = false; const rnd = Array.from({ length: N * 4 }, q0);
  return {
    mesh, shade, boom, crash: CRASH, place: [0, 0, 0],
    update(a) {
      const on = a >= 0 && a < 10; mesh.visible = shade.visible = on; if (!on) { boom.visible = false; return; } bones.rest(); const pos = this.place;
      // Anflug von links, quer durch beide Türme
      if (a < CRASH) { const u = a / CRASH, w = u * (.5 + .5 * u); pos[0] = mix(-12.6, -2.1, w); pos[1] = mix(9.6, 5.5, smooth(0, 1, w)) + sin(a * 3.1) * .22 * (1 - u); pos[2] = mix(5.2, -1.75, 1 - (1 - w) ** 1.6); set(1, ...pos, .22 * sin(u * PI), PI / 2 + .62 * (1 - w), -.35 * (1 - u) + sin(a * 4) * .1 * (1 - u)); } else { const q = a - CRASH; pos[0] = -2.1 + q * 7.4; pos[1] = 5.5 + q * 1.2 - q * q * 3.4; pos[2] = -1.75 + q * 1.4; set(1, ...pos, .3 * q, PI / 2 - q * .4, q * 7); const s = max(.0001, 1 - smooth(1.2, 1.6, q)); P[9 + 6] = P[9 + 7] = P[9 + 8] = s; }
      P[2 * 9 + 5] = a * 40;
      parts.forEach(([x, y, z, n, i], id) => {
        const b = id + 4, rise = spring(clamp((a - .15 - i * .07 - n * .12) / .8)), q = a - CRASH - .02 - n * .3; if (q < 0) { set(b, x, y * rise, z, 0, 0, q > -.3 && n ? sin(a * 60) * .01 : 0, 1, max(.001, rise), 1); return; }
        // Oben fliegt es sofort auseinander, unten sackt es Stockwerk für Stockwerk zusammen
        const high = i >= 4, d = high ? 0 : .55 + (3 - i) * .16, w = max(0, q - d), vx = high ? 2.6 + sin(id * 9) * 1.8 : sin(id * 5) * 2.4, vy = high ? 3.6 + (id % 3) * 1.5 : 1.6 + (id % 2), vz = 1.2 + sin(id * 7) * 3.2, T0 = min(w, 1.9), floorY = .5, yy = max(floorY, y - (high ? 0 : min(d, q) * .18) + vy * w - 6.4 * w * w), land = yy <= floorY, s = max(.0001, 1 - smooth(2.7, 3.3, q));
        set(b, x + vx * T0, yy, z + vz * T0, land ? 0 : w * (2 + id % 3), T0 * 1.7, land ? 0 : -w * (high ? 3.4 : 2.2), s, s, s);
      });
      // Feuerball: erst grell, dann orange, dann verraucht. Der zweite Turm knallt einen Moment später.
      const e = a - CRASH; boom.visible = e > 0 && e < 2.6; if (boom.visible) { for (let i = 0; i < N; i++) { const [r1, r2, r3, r4] = rnd.slice(i * 4, i * 4 + 4), n = i % 2, u = e - n * .3 - r4 * .22, life = .75 + r3 * 1.25, k = clamp(u / life), v = 1 - Math.exp(-max(0, u) * 4), th = r1 * TAU, el = r2 * 2 - 1, far = (1.1 + r3 * 1.9) * v, flat = Math.sqrt(1 - el * el); M.position.set(TOWER[n] + cos(th) * flat * far * 1.25, 5.5 + el * far * .85 + u * u * .55, -1.75 + sin(th) * flat * far * .9 - u * .5); M.rotation.set(i + u * 2, i * 2, u * 1.4); M.scale.setScalar(u <= 0 ? .0001 : max(.0001, (.55 + r2 * .85) * spring(min(1, u * 2.2)) * (1 - smooth(.55, 1, k)))); M.updateMatrix(); boom.setMatrixAt(i, M.matrix); const c = min(4.999, k * 5.6 + r1 * .8), j = c | 0; hue.copy(ramp[j]).lerp(ramp[j + 1], c - j); boom.setColorAt(i, hue); } boom.instanceMatrix.needsUpdate = true; boom.instanceColor.needsUpdate = true; }
      // Moderator am Schirm
      const f = clamp((a - 3.9) / (LAND - 3.9)), gone = smooth(LAND, LAND + .7, a), vis = a > 3.9 ? 1 - gone : 0; set(3, this.hostX(a), this.hostY(a) + gone * -1.4, -.75 + gone * -2.4, gone * -1.2, 0, sin(a * 2.1) * .13 * (1 - f), vis, max(.0001, vis * (1 - gone * .5)), vis); bones.solve();
    },
    hostX: a => sin(a * 1.7) * 1.3 * (1 - clamp((a - 3.9) / (LAND - 3.9))), hostY: a => .37 + 9.5 * Math.pow(1 - clamp((a - 3.9) / (LAND - 3.9)), 1.25),
  };
}
const tintUp = c => { const v = [c >> 16 & 255, c >> 8 & 255, c & 255].map(x => Math.min(255, x + (255 - x) * .3) | 0); return v[0] << 16 | v[1] << 8 | v[2]; };
/* Nach dem Tomatenregen rollt eine Klorolle übers Pult und wickelt sich ab. */
export function createRescue(roll) {
  const k = new Kit(), S = 10, joints = [[-1, 0, 0, 0], [0, 0, 0, 0]]; k.group({ bone: 1 }, () => roll(k, .36, .6)); for (let i = 0; i < S; i++) { joints.push([0, 0, 0, 0]); k.group({ bone: i + 2 }, () => { k.box(.58, .012, .24, { color: 0xfffdf6, mat: PAPER, bevel: .004, at: [0, 0, .11] }); k.box(.58, .014, .012, { color: 0xd9d2c4, mat: PAPER, bevel: .002, at: [0, 0, .225] }); }); }
  const bones = rig(joints), g = k.build(), mesh = new T.Mesh(g, wool({ rig: bones.out })), shade = new T.Mesh(g, caster(bones.out)); mesh.frustumCulled = shade.frustumCulled = false; mesh.visible = shade.visible = false; let from = -99, side = 1; const P = bones.pose, set = (b, ...v) => v.forEach((x, i) => { P[b * 9 + i] = x; });
  return { mesh, shade, drop(who, t) { from = t; side = who ? 1 : -1; mesh.visible = shade.visible = true; }, hide() { mesh.visible = shade.visible = false; }, update(t) {
    if (!mesh.visible) return; const a = t - from; if (a < 0) { for (let b = 1; b < S + 2; b++) set(b, 0, -9, 0, 0, 0, 0, 0, 0, 0); bones.solve(); return; } if (a > 6) return this.hide(); const x = side * 4.3 - side * .62, top = 1.2, fall = clamp(a / .4), bounce = a > .4 ? abs(sin((a - .4) * 9)) * .3 * Math.exp(-(a - .4) * 4) : 0, r = clamp((a - .7) / 1.5), out = 1 - smooth(5.3, 6, a), size = 1 - r * .35, z0 = 1.75, over = max(0, r * 1.9 - .75), y = top + .36 * size + (1 - fall * fall) * 5 + bounce - over * .9, z = z0 + min(r * 1.9, .8) + over * .12;
    set(1, x, y, z, a * 2 + r * 9, -side * .2, 0, size * out, size * out, size * out); for (let i = 0; i < S; i++) { const s = i * .22, live = s < r * 1.9 ? out : 0, hang = max(0, s - .72); set(i + 2, x, top + .02 - hang, z0 + min(s, .72) + (hang ? .03 + sin(t * 3 + i) * .012 : 0), hang ? PI / 2 : 0, -side * .2, 0, live, live, live); } bones.solve();
  } };
}
