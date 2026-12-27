/* Fliegende Tomaten: vom Publikum im Bogen auf den Spieler, mit Klecks und Spritzern. */
import * as T from '../vendor/three.min.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), rnd = (a, b) => a + Math.random() * (b - a), G = 7.5, UP = V(0, 1, 0), FRONT = V(0, 0, 1);
/* Fügt Formen mit eigener Farbe zu einer zusammen. */
function merge(parts) {
  const pos = [], col = []; for (const [geo, color] of parts) { const g = geo.index ? geo.toNonIndexed() : geo, c = new T.Color(color); pos.push(...g.attributes.position.array); for (let i = 0; i < g.attributes.position.count; i++) col.push(c.r, c.g, c.b); }
  const out = new T.BufferGeometry(); out.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new T.Float32BufferAttribute(col, 3)); out.computeVertexNormals(); return out;
}
function tomato() {
  const body = new T.IcosahedronGeometry(.074, 1); body.scale(1, .84, 1); const parts = [[body, '#e32313']];
  for (let i = 0; i < 5; i++) { const leaf = new T.ConeGeometry(.013, .052, 3); leaf.rotateX(Math.PI / 2 + .25); leaf.translate(0, .062, .026); leaf.rotateY(i / 5 * Math.PI * 2); parts.push([leaf, '#2f9e44']); } const stem = new T.CylinderGeometry(.007, .009, .035, 4); stem.translate(0, .077, 0); parts.push([stem, '#2f9e44']); return merge(parts);
}
/* Klecks: flacher Stern mit dickerer Mitte, drei Formen reichen. */
function splat(lobes, drip) {
  const fan = (r0, r1, z, color, long = 0) => { const p = [], n = lobes * 2, at = i => { const a = i / n * Math.PI * 2, r = i % 2 ? r0 * (.85 + ((i * 7) % 5) * .06) : r1 * (.75 + ((i * 11) % 7) * .07), y = Math.sin(a) * r; return [Math.cos(a) * r, y < 0 ? y * (1 + long * (i % 3 === 0)) : y, 0]; }; for (let i = 0; i < n; i++) p.push(0, 0, z, ...at(i), ...at((i + 1) % n)); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); return [g, color]; };
  return merge([fan(.092, .125, .012, '#c51d0d', drip), fan(.05, .064, .024, '#f0402a')]);
}
export function createTomatoes(scene, { floor, deskTop, deskReach, bones, origins, onSplat = () => {} }) {
  const MAX = 48, mat = new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .35, side: T.DoubleSide, emissive: '#5a0a02', emissiveIntensity: .35 }), flying = [], waiting = [], stuck = [], bits = [];
  const mesh = new T.InstancedMesh(tomato(), mat, MAX), crumbs = new T.InstancedMesh(new T.TetrahedronGeometry(.022), new T.MeshLambertMaterial({ color: '#e8321e', emissive: '#5a0a02' }), 160); for (const m of [mesh, crumbs]) { m.frustumCulled = false; m.visible = false; m.castShadow = true; scene.add(m); }
  const shapes = [splat(7, .5), splat(9, .9), splat(6, 1.3)], flat = [splat(8, 0), splat(10, 0)], m4 = new T.Matrix4(), q = new T.Quaternion(), one = V(1, 1, 1), tmp = V(), off = new T.Matrix4().makeTranslation(0, -20, 0);
  function throwAt(who) {
    const from = origins(), b = bones(who); if (!from || !b) return; const roll = Math.random(), to = V(); let bone = null;
    if (roll < .74) { bone = b[roll < .34 ? 'head' : 'chest']; bone.getWorldPosition(to); if (bone === b.head) to.y += .1; to.add(V(rnd(-.09, .09), rnd(-.1, .13), rnd(-.09, .09))); }
    else if (roll < .88) to.set((who ? 1 : -1) * rnd(.25, deskReach), deskTop, rnd(-.35, .35)); else to.set((who ? 1 : -1) * rnd(1.3, 2.9), floor, rnd(-1, 1.7));
    const time = rnd(.72, 1.05), v = to.clone().sub(from).divideScalar(time); v.y += .5 * G * time; flying.push({ p: from.clone(), v, left: time, bone, to, spin: rnd(4, 12), axis: V(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize(), a: 0 });
  }
  function land(x) {
    const shape = x.bone ? shapes : flat, s = new T.Mesh(shape[Math.floor(Math.random() * shape.length)], mat), size = x.bone ? rnd(.62, 1.05) : rnd(.9, 1.7); s.scale.setScalar(size);
    if (x.bone) { const c = x.bone.getWorldPosition(V()), dir = x.v.clone().negate(); if (x.bone.name === 'head') c.y += .1; dir.y = Math.max(-.2, Math.min(.35, dir.y * .3)); dir.normalize(); const r = x.bone.name === 'head' ? .165 : .2; s.position.copy(c).addScaledVector(dir, r); s.position.y += (x.to.y - c.y) * .7; s.quaternion.setFromUnitVectors(FRONT, dir); scene.add(s); x.bone.attach(s); }
    else { s.position.copy(x.to).addScaledVector(UP, .008 + stuck.length * .0004); s.rotation.set(-Math.PI / 2, 0, rnd(0, 6)); scene.add(s); }
    stuck.push(s); if (stuck.length > 60) stuck.shift().removeFromParent();
    for (let i = 0; i < 6 && bits.length < 160; i++) bits.push({ p: x.p.clone(), v: V(rnd(-1.5, 1.5), rnd(.6, 2.6), rnd(-1.5, 1.5)), life: rnd(.5, 1), a: 0 }); onSplat(x.p);
  }
  return {
    get busy() { return flying.length + waiting.length > 0; }, get stuck() { return stuck.length; },
    /* Wirft count Tomaten über einige Sekunden verteilt auf die genannten Spieler. */
    barrage(targets, now, count = 26, seconds = 3.2) { for (let i = 0; i < count; i++) waiting.push({ at: now + (i / count) ** .8 * seconds + rnd(0, .15), who: targets[i % targets.length] }); },
    clear() { waiting.length = 0; stuck.splice(0).forEach(s => s.removeFromParent()); },
    update(t, dt) {
      for (let i = waiting.length; i--;) if (t >= waiting[i].at) { if (flying.length < MAX) throwAt(waiting[i].who); waiting.splice(i, 1); }
      mesh.visible = flying.length > 0; if (mesh.visible) { for (let i = flying.length; i--;) { const x = flying[i]; x.left -= dt; x.v.y -= G * dt; x.p.addScaledVector(x.v, dt); x.a += x.spin * dt; if (x.left <= 0) { x.p.copy(x.to); land(x); flying.splice(i, 1); } } for (let i = 0; i < MAX; i++) mesh.setMatrixAt(i, flying[i] ? m4.compose(flying[i].p, q.setFromAxisAngle(flying[i].axis, flying[i].a), one) : off); mesh.instanceMatrix.needsUpdate = true; }
      crumbs.visible = bits.length > 0; if (crumbs.visible) { for (let i = bits.length; i--;) { const x = bits[i]; x.life -= dt; x.v.y -= 9 * dt; x.p.addScaledVector(x.v, dt); if (x.p.y < floor + .02) { x.p.y = floor + .02; x.v.set(0, 0, 0); } if (x.life <= 0) bits.splice(i, 1); } for (let i = 0; i < 160; i++) crumbs.setMatrixAt(i, bits[i] ? m4.compose(bits[i].p, q.setFromAxisAngle(UP, bits[i].life * 9), tmp.setScalar(Math.min(1, bits[i].life * 3))) : off); crumbs.instanceMatrix.needsUpdate = true; }
    },
  };
}
