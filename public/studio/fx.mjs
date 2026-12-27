/* Effekte: Konfetti, Tomaten, Lichtkegel, Pokal und der Papierflieger aus dem Vorspann. */
import { T, Kit, rig, wool, caster, dice, spring, clamp, mix, smooth, light, star, disc, slab, sin, cos, abs, max, min, PI, TAU, KNIT, FELT, KRAFT, CROCHET, YARN, CORR, PLAIN, PAPER } from './wool.mjs';
import { CREAM, RED, BLUE, GOLD, INK, SKY, GREEN, PINK } from './set.mjs';
export function createConfetti() {
  const N = 620, g = new T.BufferGeometry(), r = dice(5), pos = new Float32Array(N * 12), seed = new Float32Array(N * 16), tone = new Float32Array(N * 12), index = [], colors = [[.87, .29, .21], [.95, .71, .2], [.18, .5, .77], [1, .94, .84], [.45, .66, .35], [.91, .53, .63]];
  for (let i = 0; i < N; i++) { const a = r(), b = r(), c = r(), d = r(), col = colors[i % 6]; for (let k = 0; k < 4; k++) { pos.set([(k === 1 || k === 2 ? 1 : -1) * .085, (k > 1 ? 1 : -1) * (.05 + .06 * (i % 3)), 0], (i * 4 + k) * 3); seed.set([a, b, c, d], (i * 4 + k) * 4); tone.set(col, (i * 4 + k) * 3); } index.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); }
  g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('seed', new T.BufferAttribute(seed, 4)); g.setAttribute('tone', new T.BufferAttribute(tone, 3)); g.setIndex(new T.BufferAttribute(new Uint16Array(index), 1));
  const age = { value: 0 }, from = { value: 0 }, m = new T.ShaderMaterial({ side: 2, uniforms: { age, from }, vertexShader: `attribute vec4 seed;attribute vec3 tone;uniform float age,from;varying vec3 c;
   void main(){float d=seed.w*1.6,t=max(0.,age-d);float side=seed.x<.5?-1.:1.;vec3 o=mix(vec3(side*7.2,1.,1.5),vec3((seed.x-.5)*17.,11.,(seed.y-.5)*9.-1.),step(.5,seed.w));vec3 v=mix(vec3(-side*(2.5+6.*seed.y),11.+5.*seed.z,-1.+3.*seed.x),vec3(0.,0.,0.),step(.5,seed.w));
   float drag=(1.-exp(-t*1.5))/1.5;vec3 p=o+v*drag;p.y-=2.1*t*(1.-exp(-t*1.2))-0.;p.y=max(p.y,.13+seed.z*.03);float air=step(.17,p.y);p.x+=sin(t*(1.6+seed.y*2.)+seed.z*6.)*.35*air;p.z+=cos(t*(1.3+seed.x*2.)+seed.y*6.)*.3*air;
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
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uTime: light.uTime, uChase: light.uChase }, vertexShader: 'attribute vec4 q;uniform float uTime,uChase;varying vec3 v;void main(){vec4 e=viewMatrix*vec4(position,1.);e.xy+=q.xy*q.w;e.z+=.5;float k=.5+.5*sin(uTime*5.-(201.+q.z)*1.257);v=vec3(q.xy,mix(.8,.25+.75*k*k,uChase));gl_Position=projectionMatrix*e;}', fragmentShader: 'varying vec3 v;void main(){float d=max(0.,1.-length(v.xy));gl_FragColor=vec4(vec3(1.,.66,.24)*d*d*v.z*.5,1.);}' });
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
// ---------- Vorspann: Pappflieger kracht durch den Kartonstapel, der Moderator kommt am Schirm ----------
export const LAND = 6.4;
export function createPlane() {
  const k = new Kit(), joints = [[-1, 0, 0, 0], [0, 0, 0, 0], [1, 0, 0, 1.72], [0, 0, 0, 0]], crates = 15, r = dice(12);
  k.group({ bone: 1 }, () => {
    k.hull([[0, -1.7], [.18, -1.55], [.36, -.6], [.5, .5], [.46, 1.2], [.2, 1.62], [0, 1.66]], { color: RED, mat: KNIT, st: .46, seg: 26, steps: 20, rot: [PI / 2, 0, 0], paint: (x, y) => abs(y - .9) < .1 || abs(y + .5) < .08 ? CREAM : RED });
    k.cut(slab(4.8, .92, .4, 6), .1, { color: CREAM, mat: PAPER, at: [0, .34, .45], rot: [PI / 2, 0, 0] }); for (const s of [-1, 1]) { k.cut(disc(.34, 22), .02, { color: s < 0 ? RED : BLUE, mat: FELT, at: [s * 1.75, .28, .45], rot: [PI / 2, 0, 0] }); k.cut(disc(.34, 22), .02, { color: s < 0 ? RED : BLUE, mat: FELT, at: [s * 1.75, .41, .45], rot: [PI / 2, 0, 0] }); } k.cut(slab(1.7, .5, .2, 5), .08, { color: GOLD, mat: PAPER, at: [0, .12, -1.45], rot: [PI / 2, 0, 0] }); k.cut([[-.4, 0], [.36, 0], [.12, .75], [-.32, .75]], .08, { color: GOLD, mat: PAPER, at: [0, .15, -1.42], rot: [0, PI / 2, 0] }); k.ball(.3, .28, .34, { color: 0xcfe8ef, mat: PLAIN, at: [0, .5, .1], seg: 18 }); k.ball(.14, .14, .16, { color: GOLD, mat: YARN, at: [0, 0, 1.72], seg: 14 });
  });
  k.cut([[-.1, .85], [.1, .85], [.13, 0], [.1, -.85], [-.1, -.85], [-.13, 0]], .05, { color: 0xa8603a, mat: KRAFT, at: [0, 0, 1.78], bone: 2 });
  // Fallschirm aus Stoffbahnen
  k.group({ bone: 3 }, () => { k.patch(32, 7, (u, v) => { const a = u * TAU, b = v * PI / 2, s = cos(b) * (1 + .05 * abs(sin(a * 4))); return [sin(a) * s * 2.1, 4.35 + sin(b) * 1.35, cos(a) * s * 2.1]; }, { closed: true, mat: KNIT, tiles: [22, 6], paint: (x, y, z) => ((Math.atan2(x, z) / TAU * 8 + 8.01) | 0) % 2 ? RED : CREAM }); k.patch(32, 5, (u, v) => { const a = u * TAU, b = v * PI / 2, s = cos(b) * (1 + .05 * abs(sin(a * 4))); return [sin(a) * s * 2.06, 4.34 + sin(b) * 1.3, cos(a) * s * 2.06]; }, { closed: true, inside: true, mat: FELT, color: 0xb93a28, tiles: [12, 4] }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; k.tube([[sin(a) * 2.08, 4.36, cos(a) * 2.08], [sin(a) * .32, 1.35, cos(a) * .2]], .022, { color: CREAM, steps: 2, seg: 4, caps: false }); } });
  const spots = []; for (let i = 0; i < crates; i++) { const row = i < 5 ? 0 : i < 9 ? 1 : i < 12 ? 2 : 3, inRow = [5, 4, 3, 3][row], at = i - [0, 5, 9, 12][row], b = joints.length, w = 1.12 + r() * .2; spots.push([(at - (inRow - 1) / 2) * 1.5, .75 + row * 1.42, -1.7 + r() * .3]); joints.push([0, 0, 0, 0]); k.group({ bone: b }, () => { k.box(w, 1.3, 1.2, { color: [0xc99a63, 0xb98650, 0xd9ad74][i % 3], mat: KRAFT, bevel: .04 }); k.box(.22, 1.31, 1.21, { color: 0xe8d3a8, mat: PAPER, bevel: .02 }); if (i % 2) k.cut(i % 4 === 1 ? star(.3, .5) : disc(.27, 18), .02, { color: [RED, BLUE, GREEN][i % 3], mat: FELT, at: [.3, -.28, .61] }); }); }
  const bones = rig(joints), g = k.build(), mesh = new T.Mesh(g, wool({ rig: bones.out })), shade = new T.Mesh(g, caster(bones.out)); mesh.frustumCulled = shade.frustumCulled = false; mesh.visible = shade.visible = false; const P = bones.pose, set = (b, ...v) => v.forEach((x, i) => { P[b * 9 + i] = x; }), CRASH = 3.15;
  return {
    mesh, shade, crash: CRASH, place: [0, 0, 0],
    update(a) {
      const on = a >= 0 && a < 9.5; mesh.visible = shade.visible = on; if (!on) return; bones.rest(); const pos = this.place;
      if (a < 1.7) { const u = a / 1.7; pos[0] = mix(-13, 11, u); pos[1] = 7 + sin(u * 5) * .7; pos[2] = mix(4, -3, u * u); set(1, ...pos, sin(u * 6) * .12, PI / 2 + .3 + u * .4, -.35 + sin(u * 5) * .5); }
      else { const u = clamp((a - 1.7) / (CRASH - 1.7)); if (a < CRASH) { const w = mix(.25, 1, u) * PI; pos[0] = sin(w) * 12; pos[1] = mix(9, 3.4, u); pos[2] = -cos(w) * -13 - 2; const inward = mix(0, 1, smooth(.2, 1, u)); pos[0] = mix(11, 0, smooth(0, .75, u)); pos[2] = mix(13, .2, u); set(1, ...pos, mix(-.1, .22, u), PI + (1 - u) * .7 * inward, sin(u * 7) * .35); } else { const q = a - CRASH; pos[0] = q * 2.4; pos[1] = 3.4 + q * 5.2 - q * q * 1.4; pos[2] = .2 - q * 9; set(1, ...pos, -.5, PI - q * .5, q * 9); if (q > 1.6) { P[9 + 6] = P[9 + 7] = P[9 + 8] = .0001; } } }
      P[2 * 9 + 5] = a * 34;
      spots.forEach((s, i) => { const b = i + 4, q = a - CRASH, appear = clamp((a - .1) * 3); if (q < 0) set(b, s[0], s[1], s[2], 0, sin(i * 7) * .1, 0, appear, appear, appear); else { const v = [(s[0] || .4) * 1.5 + sin(i * 9) * 2.6, 3.4 + (i % 4) * 1.7, -2.4 + sin(i * 5) * 5.4], hit = .9 + (i % 3) * .1, y = s[1] + v[1] * q - 6.2 * q * q, low = .66; const land = y < low; const shrink = 1 - smooth(2.6, 3.2, q); set(b, s[0] + v[0] * min(q, 1.7), max(low, y), s[2] + v[2] * min(q, 1.7), min(q, 1.7) * (3 + i % 4), min(q, 1.7) * 2.2 * hit, land ? 0 : q * (i % 2 ? 4 : -4), shrink, shrink, shrink); } });
      // Moderator am Schirm
      const f = clamp((a - 3.5) / (LAND - 3.5)), gone = smooth(LAND, LAND + .7, a); const vis = a > 3.5 ? 1 - gone : 0; set(3, this.hostX(a), this.hostY(a) + gone * -1.4, -.75 + gone * -2.4, gone * -1.2, 0, sin(a * 2.1) * .13 * (1 - f), vis, max(.0001, vis * (1 - gone * .5)), vis); bones.solve();
    },
    hostX: a => sin(a * 1.7) * 1.3 * (1 - clamp((a - 3.5) / (LAND - 3.5))), hostY: a => .37 + 9.5 * Math.pow(1 - clamp((a - 3.5) / (LAND - 3.5)), 1.25),
  };
}
