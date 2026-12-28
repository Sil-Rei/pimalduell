/* Das virtuelle Studio: Bühne, Tisch, Tribünen, LED-Wand, Licht und Kamerafahrten. */
import { MOVES, KNOCKS, flip } from './moves.mjs';
import * as T from '../vendor/three.min.js';
import { Crowd, makeFigure, lookFor, HOST, SIT, STAND, rand } from './people.mjs';
import { makeTable, makeStool, makeLogo, makeWall, makeHalo, canvasOf, textureOf, std, glow, type, RED, BLUE, GOLD, INK, TOP, TAU } from './set.mjs';
import { createPost, createMirror } from './post.mjs';
import { level, isTalking, play } from './audio.mjs';
import { createTomatoes } from './tomatoes.mjs';
const V = (x, y, z) => new T.Vector3(x, y, z), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = x => x * x * (3 - 2 * x), mixIn = (dt, speed) => 1 - Math.exp(-dt * speed);
export const reducedMotion = () => globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const FLOOR = .25, STAGE = 4.9, PLACE = [{ x: -1.56, ry: Math.PI / 2, color: RED }, { x: 1.56, ry: -Math.PI / 2, color: BLUE }];
/* b ist die halbe Bildbreite, die auch im Hochformat sichtbar bleibt. v ist die halbe Bildhöhe (als Tangens), die auf jeden Fall in den freien Bereich über der Karte passen muss. */
const SHOTS = {
  wide: { p: [0, 2.1, 6.1], t: [0, 2.12, -.6], f: 35, v: .242, b: .37 }, duel: { p: [0, 2.05, 5.2], t: [0, 2.16, -.3], f: 36, v: .262, b: .39 }, hostWide: { p: [-1.1, 2.0, 4.2], t: [.05, 2.18, -1.2], f: 38, v: .26, b: .42 }, host: { p: [.5, 1.95, 2.1], t: [0, 1.8, -.92], f: 32, v: .16 },
  p0: { p: [.55, 1.85, 2.15], t: [-1.42, 1.62, -.05], f: 33, v: .17 }, p1: { p: [-.55, 1.85, 2.15], t: [1.42, 1.62, -.05], f: 33, v: .17 }, over0: { p: [-2.75, 2.2, 1.05], t: [1.2, 1.62, -.35], f: 40, v: .22 }, over1: { p: [2.75, 2.2, 1.05], t: [-1.2, 1.62, -.35], f: 40, v: .22 },
  crowdL: { p: [-.6, 2.3, 1.6], t: [-7, 1.9, 1.2], f: 44, v: .2 }, crowdR: { p: [.6, 2.3, 1.6], t: [7, 1.9, 1.2], f: 44, v: .2 }, high: { p: [3.9, 4.3, 5.0], t: [0, 1.7, -.8], f: 42, v: .27 },
};
export function createStudio(canvas) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = T.SRGBColorSpace; renderer.toneMapping = T.NeutralToneMapping; renderer.toneMappingExposure = .98; renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene(); scene.background = new T.Color('#0b0522'); scene.fog = new T.Fog('#130936', 9, 27);
  const camera = new T.PerspectiveCamera(40, 1, .1, 60); camera.position.set(0, 6, 12); const post = createPost(renderer), mirror = createMirror(renderer, FLOOR + .002, STAGE - .06); scene.add(mirror.mesh);
  /* Ebene 1 taucht in der Bodenspiegelung auf. */
  const shine = o => { o.traverse(x => x.layers.enable(1)); return o; };
  { const env = new T.Scene(), box = (c, k, x, y, z, w, h, d) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k) })); m.position.set(x, y, z); env.add(m); };
    env.background = new T.Color('#1a0f42'); box('#ffffff', 7, 0, 6, 3, 5, .2, 2); box(RED, 5, -7, 2, 0, .3, 3, 5); box(BLUE, 5, 7, 2, 0, .3, 3, 5); box('#8d6bff', 4, 0, 3, -8, 9, 3, .3); const g = new T.PMREMGenerator(renderer); scene.environment = g.fromScene(env, .04).texture; scene.environmentIntensity = .38; g.dispose(); }
  // ---------- Licht ----------
  const hemi = new T.HemisphereLight('#b9adff', '#2a1050', .85); hemi.layers.enable(1); scene.add(hemi);
  const spot = (color, power, x, y, z, tx, ty, tz, angle = .5, shadow = false) => { const l = new T.SpotLight(color, power, 26, angle, .65, 1.6); l.position.set(x, y, z); l.target.position.set(tx, ty, tz); l.layers.enable(1); if (shadow) { l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.bias = -.0008; l.shadow.normalBias = .035; l.shadow.radius = 3; l.shadow.camera.near = 3; l.shadow.camera.far = 14; } l.userData.base = power; scene.add(l, l.target); return l; };
  const key = spot('#fff0dc', 46, 1.4, 6.6, 5.6, 0, 1, 0, .46, true), fill = spot('#e4d8ff', 15, -2.4, 4.6, 4.6, 0, 1.2, 0, .5), rims = [spot(RED, 30, -4.4, 4.6, -2.8, -1.5, 1.2, 0, .5), spot(BLUE, 30, 4.4, 4.6, -2.8, 1.5, 1.2, 0, .5)], hair = spot('#cdbcff', 15, 0, 4.6, -3.9, 0, 1.95, -.95, .17);
  const point = (color, power, x, y, z, reach = 12) => { const l = new T.PointLight(color, power, reach, 1.5); l.position.set(x, y, z); l.userData.base = power; scene.add(l); return l; }, wash = [point(RED, 17, -5, 4.4, 1.6), point(BLUE, 17, 5, 4.4, 1.6), point('#a584ff', 11, 0, 4.8, 5.8)], bounce = point('#8a63ff', 6, 0, 1.2, -5.2, 8), face = point('#fff1e0', 3.4, 0, 2.7, 1.1, 6); face.layers.enable(1);
  const mesh = (geo, mat, x = 0, y = 0, z = 0) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); scene.add(m); return m; };
  // ---------- Bühne: der Boden ist eine riesige Messskala ----------
  const floorC = canvasOf(2048, 2048);
  function paintFloor() {
    const g = floorC.getContext('2d'), c = 1024; g.setTransform(1, 0, 0, 1, 0, 0); const bg = g.createRadialGradient(c, c, 60, c, c, 1024); bg.addColorStop(0, '#33227c'); bg.addColorStop(.5, '#21144f'); bg.addColorStop(1, '#140a34'); g.fillStyle = bg; g.fillRect(0, 0, 2048, 2048);
    const s = g.createLinearGradient(0, 0, 2048, 0); s.addColorStop(0, 'rgba(255,61,87,.42)'); s.addColorStop(.44, 'rgba(255,61,87,0)'); s.addColorStop(.56, 'rgba(46,155,255,0)'); s.addColorStop(1, 'rgba(46,155,255,.42)'); g.fillStyle = s; g.fillRect(0, 0, 2048, 2048);
    g.translate(c, c); for (let i = 0; i < 360; i++) { const long = i % 10 === 0, mid = i % 5 === 0; g.save(); g.rotate(i * Math.PI / 180); g.fillStyle = long ? '#ffd35c' : 'rgba(255,255,255,.7)'; g.fillRect(-(long ? 4 : 1.7), -990, long ? 8 : 3.4, long ? 84 : mid ? 54 : 32); if (long) { type(g, 38, { weight: 800, wide: false }); g.fillStyle = 'rgba(255,255,255,.85)'; g.fillText(String(i / 10), 0, -866); } g.restore(); }
    for (const [r, w, a] of [[822, 5, .8], [610, 3, .4]]) { g.strokeStyle = `rgba(255,214,102,${a})`; g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); } g.setTransform(1, 0, 0, 1, 0, 0);
  }
  paintFloor(); const floorTex = textureOf(floorC);
  mesh(new T.CylinderGeometry(STAGE, STAGE + .14, .25, 96), std('#1b1142', .4, .3), 0, .12, 0); mesh(new T.CylinderGeometry(STAGE + .5, STAGE + .56, .12, 96), std('#170d3a', .5, .2), 0, .06, 0);
  const floor = mesh(new T.CircleGeometry(STAGE - .04, 96), std('#ffffff', .5, .05, { map: floorTex, emissiveMap: floorTex, emissive: '#ffffff', emissiveIntensity: .24 }), 0, FLOOR + .001, 0); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
  const hoop = (r, y, thick, color, k) => { const m = mesh(new T.TorusGeometry(r, thick, 8, 120), glow(color, k), 0, y, 0); m.rotation.x = Math.PI / 2; return m; }, rim = shine(hoop(STAGE + .02, FLOOR, .035, GOLD, 1.8)), step = hoop(STAGE + .53, .12, .02, '#7a55ff', 1.6), circle = hoop(2.5, FLOOR + .008, .018, '#8f6bff', 1.7);
  mesh(new T.CircleGeometry(24, 60), std('#0e0728', .6), 0, 0, 0).rotation.x = -Math.PI / 2;
  // ---------- Tribünen ----------  Die Schuhspitzen enden gut 10 cm vor der Leuchtkante, sonst stehen die Leute im Licht.
  const seats = [], r = rand(21), topMat = std('#170d3a', .9, 0, { side: T.DoubleSide }), GAP = 1.07, AISLE = .085, edge = [glow(RED, 1.5), glow(BLUE, 1.5)], chairs = []; edge.forEach(m => { m.side = T.DoubleSide; });
  for (let row = 0; row < 5; row++) {
    const rad = 6.7 + row * 1.0, y = .12 + row * .5;
    for (const side of [0, 1]) {
      const from = side ? AISLE : Math.PI + GAP, len = Math.PI - GAP - AISLE, front = rad - .5, high = row ? .5 : .3;
      const wall = mesh(new T.CylinderGeometry(front, front, high, 60, 1, true, from, len), std('#2a1a63', .7, 0, { side: T.DoubleSide }), 0, y - high / 2, 0); wall.material.color.lerp(new T.Color(side ? BLUE : RED), .14);
      const top = mesh(new T.RingGeometry(front, rad + .52, 60, 1, side ? -Math.PI / 2 + AISLE : Math.PI / 2 + GAP, len), topMat, 0, y, 0); top.rotation.x = -Math.PI / 2;
      mesh(new T.CylinderGeometry(front - .005, front - .005, .035, 60, 1, true, from, len), edge[side], 0, y - .004, 0);
      // Stirnseite zur Bühne hin, damit man nicht unter die Stufen schaut
      { const a = side ? Math.PI - GAP : Math.PI + GAP, cap = mesh(new T.PlaneGeometry(1.02, y), wall.material, Math.sin(a) * (rad + .01), y / 2, Math.cos(a) * (rad + .01)); cap.rotation.y = a + Math.PI / 2; }
      const count = Math.floor(len * rad / .72); for (let i = 0; i < count; i++) { const a = from + (i + .5 + (r() - .5) * .16) / count * len; chairs.push([Math.sin(a) * (rad + .41), y, Math.cos(a) * (rad + .41), a + Math.PI]); if (r() < .955) seats.push({ x: Math.sin(a) * (rad + .17), y, z: Math.cos(a) * (rad + .17), ry: a + Math.PI + (r() - .5) * .16, side, row }); }
    }
  }
  { const back = new T.InstancedMesh(new T.BoxGeometry(.5, .56, .07), new T.MeshLambertMaterial({ color: '#33207a' }), chairs.length), pan = new T.InstancedMesh(new T.BoxGeometry(.5, .08, .42), new T.MeshLambertMaterial({ color: '#281764' }), chairs.length), m = new T.Matrix4(), q = new T.Quaternion(); chairs.forEach(([x, y, z, ry], i) => { q.setFromAxisAngle(V(0, 1, 0), ry); back.setMatrixAt(i, m.compose(V(x, y + .68, z), q, V(1, 1, 1))); { const d = 1 - .2 / Math.hypot(x, z); pan.setMatrixAt(i, m.compose(V(x * d, y + .4, z * d), q, V(1, 1, 1))); } }); scene.add(back, pan); }
  const crowd = new Crowd(scene, seats);
  // ---------- LED-Wand, Logo, Lichtsäulen ----------
  const wall = makeWall(); shine(wall.root); scene.add(wall.root); const logo = makeLogo(), LOGO_AT = V(0, 3.56, -6.75); logo.root.scale.setScalar(1); logo.root.position.copy(LOGO_AT); shine(logo.root); scene.add(logo.root);
  const halo = makeHalo(3.2, .42); halo.root.position.y = 5.05; scene.add(halo.root);
  const PILLAR = 12, CELLS = 11, cells = shine(new T.InstancedMesh(new T.BoxGeometry(.17, .27, .1), new T.MeshBasicMaterial({ color: '#ffffff' }), PILLAR * CELLS)), cellAt = []; { const m = new T.Matrix4(), q = new T.Quaternion(), frame = new T.InstancedMesh(new T.BoxGeometry(.27, CELLS * .34 + .16, .1), std('#160d38', .5, .4), PILLAR); for (let i = 0; i < PILLAR; i++) { const s = i < PILLAR / 2 ? -1 : 1, n = i % (PILLAR / 2), a = Math.PI - s * (.72 + n * .055), rad = 7.5 - n * .16, tall = 1 - n * .045; q.setFromAxisAngle(V(0, 1, 0), a + Math.PI); frame.setMatrixAt(i, m.compose(V(Math.sin(a) * (rad + .07), .3 + CELLS * .17 * tall, Math.cos(a) * (rad + .07)), q, V(1, tall, 1))); for (let k = 0; k < CELLS; k++) { cells.setMatrixAt(cellAt.length, m.compose(V(Math.sin(a) * rad, .3 + (k + .5) * .34 * tall, Math.cos(a) * rad), q, V(1, tall, 1))); cells.setColorAt(cellAt.length, new T.Color(s < 0 ? RED : BLUE)); cellAt.push({ s, n, k, c: new T.Color(s < 0 ? RED : BLUE) }); } } cells.frustumCulled = frame.frustumCulled = false; scene.add(cells, frame); }
  // ---------- Traversen und Scheinwerfer ----------
  { const steel = std('#8a83b3', .4, .75), rings = [[4.7, 6.1], [7.4, 6.9]], bars = []; for (const [rad, y] of rings) { for (const [o, u] of [[0, 0], [.26, 0], [.13, .22]]) { const ring = mesh(new T.TorusGeometry(rad + o, .028, 5, 80), steel, 0, y + u, 0); ring.rotation.x = Math.PI / 2; } const n = Math.round(rad * 11); for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + .5) / n * TAU, on = (q, o, u) => V(Math.sin(q) * (rad + o), y + u, Math.cos(q) * (rad + o)); bars.push([on(a, 0, 0), on(b, .13, .22)], [on(b, .13, .22), on(a, .26, 0)], [on(a, 0, 0), on(b, .26, 0)]); } }
    const im = new T.InstancedMesh(new T.CylinderGeometry(.013, .013, 1, 4), steel, bars.length), m = new T.Matrix4(), q = new T.Quaternion(), d = V(0, 0, 0); bars.forEach(([a, b], i) => { d.subVectors(b, a); const len = d.length(); q.setFromUnitVectors(V(0, 1, 0), d.normalize()); im.setMatrixAt(i, m.compose(a.clone().lerp(b, .5), q, V(1, len, 1))); }); im.frustumCulled = false; scene.add(im); }
  const beamMat = color => new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: { c: { value: new T.Color(color) }, k: { value: .3 }, t: { value: 0 } }, vertexShader: 'varying float h;varying vec3 n,e,q;void main(){h=uv.y;q=(modelMatrix*vec4(position,1.)).xyz;vec4 p=modelViewMatrix*vec4(position,1.);e=normalize(-p.xyz);n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*p;}', fragmentShader: 'uniform vec3 c;uniform float k,t;varying float h;varying vec3 n,e,q;void main(){float f=pow(clamp(abs(dot(n,e)),0.,1.),1.7),s=.72+.28*sin(q.x*2.3+t*.5)*sin(q.y*2.9-t*.4+q.z*1.7);gl_FragColor=vec4(c*f*k*s*pow(max(h,0.),1.6),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
  const beams = [], cone = new T.CylinderGeometry(.075, .95, 8, 24, 1, true); cone.translate(0, -4, 0);
  { const can = std('#120a30', .4, .5); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU + .17, outer = i % 2, rad = outer ? 7.5 : 4.8, g = new T.Group(); g.position.set(Math.sin(a) * rad, outer ? 6.75 : 5.95, Math.cos(a) * rad); const base = Math.sin(a) < -.25 ? RED : Math.sin(a) > .25 ? BLUE : '#a88bff', m = new T.Mesh(cone, beamMat(base)), lamp = new T.Mesh(new T.CircleGeometry(.1, 14), glow(base, 3.4)); lamp.rotation.x = Math.PI / 2; lamp.position.y = -.17; const body = new T.Mesh(new T.CylinderGeometry(.09, .125, .32, 9), can); body.position.y = 0; g.add(m, lamp, body); scene.add(g); beams.push({ g, m, lamp, a, base, i }); } }
  /* Staub im Licht und ferne Lämpchen im Dunkeln. */
  const dust = (() => { const n = 420, pts = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 5.5; pts.set([Math.sin(a) * d, .4 + r() * 5, Math.cos(a) * d], i * 3); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pts, 3)); const p = new T.Points(g, new T.PointsMaterial({ color: '#cbb8ff', size: .011, transparent: true, opacity: .4, blending: T.AdditiveBlending, depthWrite: false })); scene.add(p); return p; })();
  { const n = 320, pts = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = r() * TAU, d = 12.6 + r() * 4; pts.set([Math.sin(a) * d, 3.6 + r() * 6, Math.cos(a) * d], i * 3); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pts, 3)); scene.add(new T.Points(g, new T.PointsMaterial({ color: '#a78cff', size: .06, transparent: true, opacity: .75, fog: false }))); }
  // ---------- Tisch, Hocker, Figuren ----------
  const table = makeTable(); table.root.position.y = FLOOR; shine(table.root); scene.add(table.root); const pults = table.sides, setGroup = [];
  PLACE.forEach(({ x, ry, color }) => { const s = makeStool(color); s.position.set(x, FLOOR, 0); s.rotation.y = ry; shine(s); scene.add(s); setGroup.push(s); });
  const host = makeFigure({ ...HOST, seed: 1 }, STAND); host.root.position.set(0, FLOOR, -.95); shine(host.root); scene.add(host.root);
  { const c = canvasOf(192, 256), g = c.getContext('2d'); g.fillStyle = GOLD; g.fillRect(0, 0, 192, 256); type(g, 190); g.fillStyle = INK; g.fillText('π', 96, 136); const card = new T.Mesh(new T.BoxGeometry(.12, .165, .008), [0, 0, 0, 0, 0, 1].map(k => k ? std('#ffffff', .7, 0, { map: textureOf(c) }) : std('#f5f1ff', .8))); card.position.set(-.045, -.1, .05); card.rotation.set(-.5, -1.2, 0); card.castShadow = true; host.bones.wrL.add(card); }
  const players = [null, null], shown = [null, null];
  function setPlayers(list) {
    [0, 1].forEach(i => {
      const d = list[i], had = players[i];
      if ((d?.name || null) !== (had?.name || null) || d && had && d.look !== had.look) { if (had) scene.remove(had.fig.root); players[i] = null; if (d) { const fig = makeFigure(lookFor(d.look ?? i, i), SIT); fig.root.position.set(PLACE[i].x, FLOOR, 0); fig.root.rotation.y = PLACE[i].ry; shine(fig.root); scene.add(fig.root); players[i] = { name: d.name, look: d.look, fig, act: 'idle', at: 0 }; } }
      const next = d ? { name: d.name, score: d.score, wins: d.wins || 0, need: d.need || 0, locked: !!d.locked } : null; if (JSON.stringify(next) === JSON.stringify(shown[i])) return; if (next && shown[i] && next.name === shown[i].name && next.score > shown[i].score) { flashAt[i] = now; } shown[i] = next; pults[i].data = next; table.paint(i); wall.setScore(shown);
    });
  }
  const flashAt = [-9, -9];
  // ---------- Konfetti ----------
  const N = 900, confetti = new T.InstancedMesh(new T.PlaneGeometry(.075, .045), new T.MeshLambertMaterial({ side: T.DoubleSide, emissive: '#ffffff', emissiveIntensity: .12 }), N), bits = []; confetti.visible = false; confetti.frustumCulled = false; scene.add(confetti);
  for (let i = 0; i < N; i++) { bits.push({ p: V(0, -5, 0), v: V(0, 0, 0), r: r() * TAU, w: 4 + r() * 9, a: V(r() - .5, r() - .5, r() - .5).normalize(), at: 0 }); confetti.setColorAt(i, new T.Color([RED, BLUE, GOLD, '#ffffff', '#9b7bff', '#29d3a2'][i % 6])); }
  let party = 0;
  function celebrate(who) {
    party = now + 13; confetti.visible = true; const cx = who === null ? 0 : PLACE[who].x * .9;
    bits.forEach((b, i) => { const s = i % 2 ? 1 : -1, wave = i % 3; if (i % 5 < 3) { b.p.set(cx + s * 1.9, .4, .9); b.v.set(-s * (.6 + r() * 2.2), 5.5 + r() * 4.2, (r() - .5) * 3.2 + .4); b.at = now + wave * .42; } else { b.p.set((r() - .5) * 9, 6 + r() * 3.5, (r() - .5) * 8); b.v.set(0, -.4, 0); b.at = now + 1 + r() * 5; } });
  }
  // ---------- Tomaten ----------
  let lastSplat = 0; const tomatoes = createTomatoes(scene, { floor: FLOOR + .006, deskTop: FLOOR + TOP + .012, deskReach: .85, bones: i => players[i]?.fig.bones, onSplat: p => { if (now - lastSplat < .07) return; lastSplat = now; play('splat', { gain: .5 + Math.random() * .4, rate: .82 + Math.random() * .4, pan: clamp(p.x / 3, -.7, .7) }); },
    origins: () => { const list = crowd.people; for (let k = 0; k < 12; k++) { const p = list[Math.floor(Math.random() * list.length)]; if (p.eager > .4) return V(p.x, p.y + 1.45, p.z); } return null; } });
  const trophy = new T.Group(); { const gold = new T.MeshStandardMaterial({ color: '#ffcb45', metalness: .95, roughness: .2, emissive: '#7a4a00', emissiveIntensity: .35 }), t = (geo, x, y, z, rz = 0) => { const m = new T.Mesh(geo, gold); m.position.set(x, y, z); m.rotation.z = rz; m.castShadow = true; trophy.add(m); }; t(new T.CylinderGeometry(.13, .16, .06, 30), 0, .03, 0); t(new T.CylinderGeometry(.03, .055, .1, 20), 0, .1, 0); t(new T.CapsuleGeometry(.026, .27, 6, 12), 0, .43, 0, Math.PI / 2); t(new T.CapsuleGeometry(.026, .24, 6, 12), -.065, .29, 0, -.12); t(new T.CapsuleGeometry(.026, .24, 6, 12), .07, .29, 0, .14); t(new T.TorusGeometry(.13, .014, 8, 30, Math.PI), 0, .15, 0, Math.PI); trophy.visible = false; shine(trophy); scene.add(trophy); }
  // ---------- Regie ----------
  let now = 0, shot = { ...SHOTS.high }, shotAt = 0, from = { p: camera.position.clone(), t: V(0, 1, 0), f: 40, v: .2 }, need = .2, wide = 0, look = V(0, 1, 0), fov = 40, travel = 2.2, ride = null, orbit = 'lobby', lift = 0, liftNow = 0, open = 1, openNow = 1, moodUntil = 0, energy = 0, tense = 0, logoY = 0, winner, hostAct = 'idle', hostActUntil = 0, focusSide = null, tour = null, w = 1, h = 1, quality = 1, slow = 0, fast = 0, still = reducedMotion();
  function cut(name, seconds = 1.6) { const s = SHOTS[name]; if (!s) return; ride = null; orbit = null; tour = null; go(s, seconds); }
  function go(s, seconds) { from = { p: camera.position.clone(), t: look.clone(), f: fov, v: need }; shot = s; shotAt = now; travel = still ? .01 : seconds; }
  /* Die Kamerafahrt der Eröffnung: vom Saal über das Publikum, an Rot vorbei, zu Rudi und Blau, zurück in die Totale. */
  const path = new T.CatmullRomCurve3([V(.6, 4.9, 11.6), V(.3, 4.5, 9.6), V(-1.6, 3.2, 6.6), V(-3.7, 2.1, 3.6), V(-3.3, 1.75, 1.3), V(-1.5, 1.8, 1.75), V(.1, 1.95, 1.95), V(1.7, 1.8, 1.8), V(3.3, 1.9, 2.0), V(2.6, 2.2, 4.4), V(...SHOTS.wide.p)], false, 'centripetal');
  const gaze = new T.CatmullRomCurve3([V(0, 3.2, -4.5), V(0, 3.1, -4.5), V(0, 2.4, -3), V(-1.2, 1.6, -.4), V(-1.4, 1.5, 0), V(-1.1, 1.55, -.3), V(0, 1.72, -.95), V(1.1, 1.55, -.3), V(1.4, 1.5, 0), V(.6, 1.7, -.5), V(...SHOTS.wide.t)], false, 'centripetal');
  function flyIn(elapsed = 0, seconds = 12.6) { if (still) return cut('wide', .01); ride = { start: now - elapsed, seconds }; orbit = null; tour = null; }
  function resize() { w = canvas.clientWidth || innerWidth; h = canvas.clientHeight || innerHeight; const ratio = Math.min(devicePixelRatio || 1, 1.5) * quality; renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); post.resize(Math.round(w * ratio), Math.round(h * ratio)); mirror.resize(w * ratio, h * ratio); camera.aspect = w / h; camera.updateProjectionMatrix(); }
  const repaint = () => { paintFloor(); floorTex.needsUpdate = true; wall.paint(); logo.paint(); halo.paint(); table.root.userData.band(); [0, 1].forEach(table.paint); };
  addEventListener('resize', resize); resize(); repaint(); document.fonts?.load('900 40px Anybody').then(repaint, () => {}); document.fonts?.ready.then(repaint);
  function hostPose(t) {
    const talking = isTalking(), a = now < hostActUntil ? hostAct : talking ? 'talk' : 'idle', b = { ...STAND, y: undefined, head: [.02, Math.sin(t * .4) * .3, 0], spine: [.05, 0, 0], chest: [0, 0, 0], shL: [-.24, -.3, -.2], elL: [-1.46, .45, 0], wrL: [0, 0, 0] };
    if (a === 'talk') { const g = Math.sin(t * 2.1), k = Math.sin(t * 1.3 + 1); b.shR = [-.45 + g * .16, .1, -.34 - k * .14]; b.elR = [-1.25 + k * .3, .1, 0]; b.head = [Math.sin(t * 3.4) * .04, Math.sin(t * .9) * .42, Math.sin(t * 1.7) * .03]; b.chest = [0, Math.sin(t * .9) * .1, Math.sin(t * 1.1) * .02]; }
    if (a === 'read') { b.shL = [-.5, -.3, -.12]; b.elL = [-1.75, .45, 0]; b.head = [.24, .16, 0]; }
    if (a === 'point0') { b.shR = [-.7, 0, -1.05]; b.elR = [-.12, 0, 0]; b.head = [.04, -.8, 0]; b.chest = [0, -.22, 0]; } if (a === 'point1') { b.shL = [-.7, 0, 1.05]; b.elL = [-.12, 0, 0]; b.head = [.04, .8, 0]; b.chest = [0, .22, 0]; }
    if (a === 'shrug') { b.shL = [-.35, 0, .55]; b.shR = [-.35, 0, -.55]; b.elL = [-1.5, -.5, 0]; b.elR = [-1.5, .5, 0]; b.head = [0, 0, .18]; b.lift = .01; }
    if (a === 'cheer') { const j = Math.sin(t * 8) * .12; b.shL = [-.15, 0, 2.3 + j]; b.shR = [-.15, 0, -2.3 - j]; b.elL = [0, 0, .35]; b.elR = [0, 0, -.35]; b.head = [-.1, 0, 0]; b.lift = Math.abs(Math.sin(t * 6)) * .05; }
    return b;
  }
  function playerPose(p, i, t) {
    if (MOVES[p.act]) { const pose = MOVES[p.act].pose(t - p.at); return i ? flip(pose) : pose; }
    const q = t + i * 2.3, side = i ? -1 : 1, since = t - p.at, sway = Math.sin(q * .5) * .1, b = { head: [-.12 + Math.sin(q * .8) * .03, sway + side * .16, 0], chest: [.06, sway * .3, 0] };
    if (p.act === 'think') { b.shR = [-1.17, .73, .08]; b.elR = [-2.28, .33, 0]; b.chest = [.14, 0, 0]; b.spine = [.13, 0, 0]; b.head = [.0 + Math.sin(q * .6) * .05, Math.sin(q * .35) * .22 + side * .2, .1]; }
    if (p.act === 'press') { const up = since < .13; b.shR = up ? [-1.25, .48, .1] : [-.77, .48, .22]; b.elR = up ? [-1.45, 0, 0] : [-1.51, .04, 0]; b.spine = [.2, 0, 0]; b.chest = [.12, 0, 0]; b.head = [-.22, 0, 0]; }
    if (p.act === 'locked') { b.shL = [-.39, -1.39, .47]; b.elL = [-1.52, .03, 0]; b.shR = [-.49, 1.39, -.43]; b.elR = [-1.69, -.04, 0]; b.spine = [-.03, 0, 0]; b.chest = [0, 0, 0]; b.head = [-.1, side * .34, .05]; }
    if (p.act === 'win') { const j = Math.sin(t * 9) * .12; b.shL = [-.2, 0, 2.3 + j]; b.shR = [-.2, 0, -2.3 - j]; b.elL = [0, 0, .4]; b.elR = [0, 0, -.4]; b.spine = [-.04, 0, 0]; b.chest = [0, side * .35, 0]; b.head = [-.2, side * .35, 0]; b.lift = Math.abs(Math.sin(t * 6.5)) * .06; }
    if (p.act === 'point') { const j = Math.sin(t * 9) * .14; b.shR = [-1.9 + j, 0, -.35]; b.elR = [-1.5, 0, 0]; b.head = [-.18, side * .3, 0]; b.chest = [0, side * .2, 0]; b.lift = Math.abs(Math.sin(t * 7)) * .03 * Math.max(0, 1 - since / 3); }
    if (p.act === 'sad') { b.spine = [.22, 0, 0]; b.chest = [.2, 0, 0]; b.shL = [-.9, -.3, .1]; b.shR = [-.9, .3, -.1]; b.head = [.36, Math.sin(t * 2.6) * .16, 0]; }
    if (p.act === 'hit') { const j = Math.sin(t * 17) * .05, k = Math.sin(t * 5) * .1; b.spine = [.26 + j, 0, k * .4]; b.chest = [.24, k, 0]; b.shR = [-2.05 + j, .45, .1]; b.elR = [-1.75, .3, 0]; b.shL = [-2.05 - j, -.45, -.1]; b.elL = [-1.75, -.3, 0]; b.head = [.3, k * 1.6, j * 2]; }
    if (p.act === 'facepalm') { b.spine = [.2, 0, 0]; b.chest = [.18, 0, 0]; b.shR = [-2.22, .5, .08]; b.elR = [-1.55, .27, 0]; b.head = [.24, Math.sin(t * 2.2) * .07, 0]; }
    return b;
  }
  /* Der Sieger steht auf, tanzt vor dem Tisch und stemmt die Trophäe. */
  function victoryPose(t) { const b = Math.sin(t * 6.4), j = Math.abs(b); return { y: undefined, spine: [-.04, b * .12, 0], chest: [-.04, b * .1, b * .05], head: [-.12, b * .14, 0], shR: [-.25, 0, -2.75 + b * .06], elR: [-.1, 0, -.18], shL: [-.5 - j * .5, 0, .5 + j * .9], elL: [-1.5, 0, 0], hipL: [-j * .1, 0, .1], hipR: [-j * .1, 0, -.1], lift: j * .1 }; }
  const UP = { y: 0, hipL: [0, 0, .1], hipR: [0, 0, -.1], knL: [0, 0, 0], knR: [0, 0, 0], anL: [0, 0, 0], anR: [0, 0, 0] };
  const tmpA = V(0, 0, 0), tmpB = V(0, 0, 0), tmpM = new T.Matrix4(), tmpQ = new T.Quaternion(), one = V(1, 1, 1), tint = new T.Color(), lampAll = [RED, BLUE, GOLD, '#ffffff'];
  let last = 0, skip = 0, speaker = null;
  function frame(ms, draw = true) {
    const t = ms / 1000, dt = Math.min(.05, Math.max(.001, t - last)); last = t; now = t;
    if (moodUntil && t > moodUntil) { moodUntil = 0; crowd.setMood('idle', t); }
    energy += ((crowd.mood === 'idle' || crowd.mood === 'tense' ? 0 : 1) - energy) * mixIn(dt, 3); tense += ((crowd.mood === 'tense' ? 1 : 0) - tense) * mixIn(dt, 2.2);
    if (quality > .6 || (skip ^= 1)) crowd.update(t);
    // Kamera
    if (tour && t > tour.at) { tour.i = (tour.i + 1) % tour.list.length; tour.at = t + tour.hold; go(SHOTS[tour.list[tour.i]], 3.4); }
    if (orbit || ride) need += ((orbit === 'winner' ? .3 : .22) - need) * mixIn(dt, 1.5);
    if (orbit === 'lobby') { const a = still ? .2 : Math.sin(t * .11) * .42; tmpA.set(Math.sin(a) * 5.9, 2.5 + Math.sin(t * .17) * .4, Math.cos(a) * 5.9); tmpB.set(0, 2.6, -1.6); const k = mixIn(dt, 1.4); camera.position.lerp(tmpA, k); look.lerp(tmpB, k); fov += (47 - fov) * k; }
    else if (orbit === 'winner') { const cx = winner === null || winner === undefined ? 0 : PLACE[winner].x * .82, cz = winner === null ? 0 : 1.15, a = still ? .1 : Math.sin(t * .35) * .5 - cx * .22; tmpA.set(cx + Math.sin(a) * 3.5, 1.75 + Math.sin(t * .4) * .2, cz + Math.cos(a) * 3.5); tmpB.set(cx * .92, 1.62, cz - .4); const k = mixIn(dt, 1.8); camera.position.lerp(tmpA, k); look.lerp(tmpB, k); fov += (42 - fov) * k; }
    else if (ride) { const k = clamp((t - ride.start) / ride.seconds), e = k < .5 ? smooth(k) * .98 + k * .02 : smooth(k); path.getPoint(e, camera.position); gaze.getPoint(e, look); fov = 52 - 15 * smooth(k); if (k >= 1) { ride = null; shot = SHOTS.wide; from = { p: camera.position.clone(), t: look.clone(), f: fov, v: need }; shotAt = t; travel = .01; } }
    else { const k = smooth(clamp((t - shotAt) / travel)), drift = still ? 0 : 1; tmpA.set(...shot.p); tmpB.set(...shot.t); tmpA.x += Math.sin(t * .21) * .12 * drift; tmpA.y += Math.sin(t * .27) * .05 * drift; camera.position.lerpVectors(from.p, tmpA, k); look.lerpVectors(from.t, tmpB, k); fov = from.f + (shot.f - from.f) * k; need = from.v + (shot.v - from.v) * k; }
    const narrow = camera.aspect < .9 ? 1.42 : camera.aspect < 1.25 ? 1.15 : 1; openNow += (open - openNow) * mixIn(dt, 4); wide += (((orbit || ride ? 0 : shot.b) || 0) - wide) * mixIn(dt, 4);
    camera.fov = Math.min(88, Math.max(fov * narrow, 2 * Math.atan(wide / camera.aspect) * 180 / Math.PI, 2 * Math.atan(need * (narrow > 1.3 ? 1.12 : 1) / Math.max(.1, openNow)) * 180 / Math.PI)); liftNow += (lift - liftNow) * mixIn(dt, 4); camera.setViewOffset(w, h, 0, Math.round(liftNow * h), w, h); camera.lookAt(look); camera.updateProjectionMatrix();
    // Figuren
    host.update(dt, t, hostPose(t), level(), hostAct === 'shrug' && t < hostActUntil ? -.2 : .5);
    players.forEach((p, i) => { if (!p) return; const joy = ['sad', 'facepalm', 'hit'].includes(p.act) ? -.8 : ['win', 'point'].includes(p.act) ? 1 : .2, up = orbit === 'winner' && (winner === i || winner === null); p.fig.root.position.set(up ? PLACE[i].x * .82 : PLACE[i].x, FLOOR, up ? 1.15 : 0); p.fig.root.rotation.y = up ? 0 : PLACE[i].ry; const move = !up && MOVES[p.act], pose = up ? victoryPose(t + i * .2) : playerPose(p, i, t); p.fig.update(dt, t, pose, move ? pose.talk : 0, move ? pose.joy : joy, up ? UP : pose.legs || SIT);
      if (move) { const since = t - p.at; if (p.act === 'kopf' && KNOCKS.kopf.some(k => since > k && since < k + .12)) { pults[i].pressed = 1; pults[i].lit = now + .35; } if (since > move.stay) { p.act = p.then || (['jubel', 'mitte'].includes(move.group) ? 'idle' : 'sad'); p.at = t; } } });
    const pop = i => Math.max(0, 1 - (t - flashAt[i]) / 1.8);
    pults.forEach((p, i) => { p.pressed = Math.max(0, p.pressed - dt * 1.1); const pulse = p.lit > t ? .5 + .5 * Math.sin(t * 16) : 0; p.domeMat.emissiveIntensity = .4 + p.pressed * 2.4 + pulse * 2; p.dome.scale.y = .72 - .35 * clamp(p.pressed * 4 - 3); p.edgeMat.color.set(PLACE[i].color).multiplyScalar(1.6 + pulse * 1.6 + (focusSide === i ? .6 : 0)); rims[i].intensity = 30 + pulse * 70 + (focusSide === i ? 26 : 0) + pop(i) * 50; });
    // Lichtstimmung: bei Spannung bleibt nur der Tisch hell, bei Jubel fährt alles hoch
    const dim = 1 - tense * .62, side = focusSide === 0 ? RED : focusSide === 1 ? BLUE : null; hemi.intensity = .85 * (1 - tense * .55) + energy * .18; key.intensity = 46 * (1 - tense * .22); fill.intensity = 15 * dim; hair.intensity = 15 * (1 + energy * .3); wash.forEach((l, i) => { l.intensity = l.userData.base * dim * (1 + energy * .8 + (focusSide === i ? .7 : 0)); }); face.intensity = 3.4 * (1 - tense * .2); bounce.intensity = 6 * dim * (1 + energy * .6); scene.environmentIntensity = .38 * (1 - tense * .35);
    beams.forEach((b, i) => { const s = still ? .12 : .3 + energy * 1.7, a = b.a, sweep = (.2 + energy * .3) * (1 - tense * .75), aim = .42 + tense * .2; b.g.rotation.set(Math.cos(a) * -aim + Math.sin(t * s + i * 1.7) * sweep, 0, Math.sin(a) * aim + Math.cos(t * s * .8 + i) * sweep); const u = b.m.material.uniforms; u.t.value = t; u.k.value = (.2 + energy * .22) * (1 - tense * .35); u.c.value.lerp(tint.set(side || (party > t ? lampAll[(i + Math.floor(t * 3)) % 4] : tense > .5 ? '#fff0d8' : b.base)), mixIn(dt, 5)); b.lamp.material.color.copy(u.c.value).multiplyScalar(3); });
    cellAt.forEach((c, i) => { const beat = energy > .3 ? .5 + .5 * Math.sin(t * 9 - c.k * .7 - c.n * .5) : .5 + .5 * Math.sin(t * 1.5 - c.k * .55 - c.n * .7), hot = pop(c.s < 0 ? 0 : 1), k = (.1 + beat * beat * (.75 + energy * .75)) * (1 - tense * .6) + hot * 1.4; tint.set(side && energy > .3 ? side : party > t ? lampAll[(c.k + c.n + Math.floor(t * 5)) % 4] : c.s < 0 ? RED : BLUE); cells.setColorAt(i, tint.multiplyScalar(k)); }); cells.instanceColor.needsUpdate = true;
    wall.animate(t); const u = wall.mat.uniforms; u.t.value = t; u.energy.value = energy; u.tense.value = tense; u.flash.value.set(pop(0), pop(1)); const c = wall.state.color ?? (side && energy > .2 ? focusSide : null); if (c !== null && c !== undefined) u.tint.value.set(c ? BLUE : RED); u.tintK.value += ((c === null || c === undefined ? 0 : wall.state.color === undefined ? .7 : .95) - u.tintK.value) * mixIn(dt, 4);
    rim.material.color.set(side || GOLD).multiplyScalar(1.6 + energy * .7 * (.5 + .5 * Math.sin(t * 9))); circle.material.color.set(side || '#8f6bff').multiplyScalar(1.5 + tense * .8 * (.5 + .5 * Math.sin(t * 5.2))); step.material.color.set('#7a55ff').multiplyScalar(1.4 + energy * .6);
    // Das Logo hängt an Seilen und fährt nach oben, sobald auf der Wand der Rundentitel steht
    logoY += ((wall.state.mode === 'logo' ? 0 : 4.2) - logoY) * mixIn(dt, 1.8); logo.root.visible = logoY < 4; logo.root.position.set(0, LOGO_AT.y + logoY + Math.sin(t * .8) * .025, LOGO_AT.z); logo.root.rotation.set(0, still ? 0 : Math.sin(t * .5) * .07, 0); logo.face.emissiveIntensity = .74 + energy * .13 * (1 + Math.sin(t * 9));
    halo.band.rotation.y = still ? 0 : t * (.05 + energy * .1); halo.rim.color.set(side || '#ffffff').multiplyScalar(1.3); dust.rotation.y = t * .012; dust.position.y = Math.sin(t * .13) * .15;
    if (trophy.visible) { const p = players[winner]; p.fig.bones.wrR.getWorldPosition(trophy.position); trophy.position.y += .1; trophy.rotation.y = t * 1.3; }
    if (confetti.visible) { let alive = 0; bits.forEach((b, i) => { if (t < b.at) { confetti.setMatrixAt(i, tmpM.makeTranslation(0, -9, 0)); alive++; return; } if (b.p.y > .27) { b.v.y -= 7.2 * dt; const drag = Math.exp(-dt * 1.7); b.v.multiplyScalar(drag); if (b.v.y < -1.15) b.v.y = -1.15; b.p.addScaledVector(b.v, dt); b.p.x += Math.sin(t * 2.4 + i) * .22 * dt; b.r += b.w * dt; alive++; } confetti.setMatrixAt(i, tmpM.compose(b.p, tmpQ.setFromAxisAngle(b.a, b.r), one)); }); confetti.instanceMatrix.needsUpdate = true; if (party && t > party) party = 0; }
    tomatoes.update(t, dt);
    if (!draw) return;
    if (quality > .55) mirror.render(scene, camera); if (quality > .7) post.render(scene, camera); else renderer.render(scene, camera);
    if (dt > .036) slow += dt; else fast += dt; if (slow + fast > 4) { if (slow > 2.4 && quality > .5) { quality -= .16; if (quality < .8) renderer.shadowMap.autoUpdate = false; mirror.mesh.visible = quality > .55; resize(); } slow = fast = 0; }
  }
  let running = true, manual = false; renderer.setAnimationLoop(ms => { if (running && !manual) frame(ms); });
  document.addEventListener('visibilitychange', () => { running = !document.hidden; last = performance.now() / 1000; });
  const api = {
    setPlayers, celebrate, flyIn, cut,
    lobby() { tomatoes.clear(); ride = null; orbit = 'lobby'; tour = null; focusSide = null; trophy.visible = false; confetti.visible = false; party = 0; winner = undefined; players.forEach(p => { if (p) p.act = 'idle'; }); },
    winner(i) { tomatoes.clear(); winner = i; ride = null; orbit = 'winner'; tour = null; focusSide = i; players.forEach((p, k) => { if (p) { p.act = i === null || k === i ? 'win' : 'facepalm'; p.at = now; } }); trophy.visible = i !== null && !!players[i]; celebrate(i); },
    /* Wechselt langsam zwischen mehreren Einstellungen, solange beide nachdenken. */
    tour(list, hold = 11) { if (still) return; tour = { list, hold, i: -1, at: now + 7 }; },
    wall(state) { wall.set(state); },
    mood(name, seconds = 4) { crowd.setMood(name, now); moodUntil = seconds ? now + seconds : 0; },
    /* then: was nach einem Gefühlsausbruch kommt, sonst beruhigt sich die Figur von selbst. */
    act(i, name, then = null) { const p = players[i]; if (p && (p.act !== name || MOVES[name])) { p.act = name; p.at = now; p.then = then; } }, doing(i) { return players[i]?.act; }, actAll(name) { players.forEach((_, i) => api.act(i, name)); },
    /* Das Publikum läuft rot an und wirft. targets: Liste der Spieler, die es abbekommen. */
    tomatoes(targets, count = 26, seconds = 3.2) { if (still) return; tomatoes.barrage(targets.filter(i => players[i]), now, count, seconds); }, clean() { tomatoes.clear(); }, get mess() { return tomatoes.stuck; },
    hostAct(name, seconds = 2.4) { hostAct = name; hostActUntil = now + seconds; },
    press(i) { api.act(i, 'press'); players[i] && (players[i].at = now); pults[i].pressed = 1; }, flash(i, seconds = 2.4) { pults[i].lit = now + seconds; }, focus(i) { focusSide = i; },
    /* Die Oberfläche deckt den unteren Teil des Bilds ab, das Motiv rückt entsprechend nach oben. */
    raise(amount, room = 1) { lift = amount; open = room; },
    /* Wählt einen sichtbaren Zuschauer für einen Zwischenruf, möglichst im freien oberen Bildteil. */
    pickSpeaker() {
      camera.updateMatrixWorld(); let best = null, top = -1;
      for (const p of crowd.people) { const v = tmpA.set(p.x, p.y + 1.25, p.z).project(camera); if (v.z > 1 || Math.abs(v.x) > .84 || v.y > .8 || v.y < -.1) continue; const score = Math.random() - Math.abs(v.y - .35) * .5 - p.row * .06; if (score > top) { top = score; best = p; } }
      if (!best) return null; crowd.focus = best.i; crowd.focusAt = now; speaker = best; return { pan: clamp(api.project(best)?.x / w * 2 - 1, -.8, .8) || 0 };
    },
    speakerPoint() { return speaker ? api.project(speaker) : null; },
    project(p) { const v = tmpA.set(p.x, p.y + 1.55, p.z).project(camera); return v.z < 1 && Math.abs(v.x) < 1 && Math.abs(v.y) < 1 ? { x: (v.x + 1) / 2 * w, y: (1 - v.y) / 2 * h } : null; },
    step(ms, draw) { manual = true; frame(ms, draw); }, get people() { return crowd.n; }, resize,
  };
  return api;
}
