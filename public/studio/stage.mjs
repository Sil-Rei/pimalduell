/* Regie der 3D-Bühne: Kamera, Licht, Figuren und Publikum. main.mjs spricht sie über globalThis.director an. */
import { T, Kit, wool, light, makeWool, rig, caster, clamp, mix, smooth, sin, cos, abs, max, min, PI } from './wool.mjs';
import { Actor, buildPerson, buildCat, lookFor, wear, JOACHIM, CAT_JOINTS } from './figures.mjs';
import { createCrowd } from './crowd.mjs';
import { createAir, createWall, createDesks, createDressing, bulbs, SET_OF, WALL, DESK_X, DESK_Z } from './set.mjs';
import { createConfetti, createBeams, createTomatoes, createTrophy, createPlane, createHalos, createRescue, LAND } from './fx.mjs';
import { buildFloor, buildGloss, createHouse, createSunburst, createTruss, createBall, createTicker, createDust } from './arena.mjs';
import { createGags, STARS, paperRoll } from './gags.mjs';
import { createPost } from './post.mjs';
import { EXTRA, RIMS, DRAPE, MORPH, floorMap, createMorph } from './worlds.mjs';
import { CURTAIN } from './partyworlds.mjs';
import { createJokers } from './jokers.mjs';
import { createWheel } from './wheel.mjs';
import { createIce } from './ice.mjs';
import { createRapper } from './rapper.mjs';
import { createTower } from './tower.mjs';
import { createBlanks } from './blanks.mjs';
import { createScandal } from './scandal.mjs';
import { createPit, PZ } from './pit.mjs';
import { createEmotes, EMOTES } from './emotes.mjs';
import { level, play as sound } from '../js/audio.mjs';
const calm = matchMedia('(prefers-reduced-motion: reduce)'), PLAYER_Y = .44, body = document.body;
/* Einstellungen: Standort, Blickpunkt, Öffnungswinkel, benötigte halbe Breite, Anhebung bei wenig Platz, Fahrt */
const SHOTS = {
  door: [[-1.2, 4.3, 16.6], [1.5, 3.3, 0], 32, 5, 0, .5], lobby: [[0, 4.2, 16.4], [0, 3.35, 0], 31, 6, -.3, .35], wide: [[0, 4.4, 16.8], [0, 3.15, 0], 30, 6.1, -.2, .3], hostWide: [[1.5, 3.1, 11.8], [0, 3.3, -1], 33, 3.8, -.75, .5],
  duel: [[0, 3.2, 13.6], [0, 2.7, .3], 30, 5.7, -.05, .25], high: [[6.2, 9.2, 13.4], [.2, 2.2, -.8], 31, 6, .1, .7], over0: [[-8.6, 3.9, 8.6], [.9, 2.8, -.8], 34, 4.6, 0, .6], over1: [[8.6, 3.9, 8.6], [-.9, 2.8, -.8], 34, 4.6, 0, .6],
  loud0: [[-2.5, 3.3, 9.6], [-4.1, 3.2, .6], 33, 1.9, .1, .3], loud1: [[2.5, 3.3, 9.6], [4.1, 3.2, .6], 33, 1.9, .1, .3],
  ice: [[.3, 2.9, 10.4], [-1.15, 3.1, -.6], 32, 3.6, -.95, .5], tower: [[-1.3, 3.9, 4.6], [-5.6, 4.1, -2.9], 33, 1.9, .4, .3], blank0: [[-2.5, 2.9, 10.6], [-4, 2.6, 1], 31, 2.7, .1, .35], blank1: [[2.5, 2.9, 10.6], [4, 2.6, 1], 31, 2.7, .1, .35],
  riot0: [[-1.2, 4.1, 12.6], [-4.4, 2.1, .4], 33, 4.4, .1, .3], riot1: [[1.2, 4.1, 12.6], [4.4, 2.1, .4], 33, 4.4, .1, .3], tank0: [[-.6, 2.2, 10.6], [2, 2.05, 3.6], 34, 2.7, .1, .3], tank1: [[.6, 2.2, 10.6], [-2, 2.05, 3.6], 34, 2.7, .1, .3],
  rocket0: [[-1, 2.7, 13], [-1.9, 2.75, 0], 33, 3.5, .1, .3], rocket1: [[1, 2.7, 13], [1.9, 2.75, 0], 33, 3.5, .1, .3], rocketUp0: [[-1.4, 1.3, 11], [-.5, 12.6, -5], 50, 3, 0, .2], rocketUp1: [[1.4, 1.3, 11], [.5, 12.6, -5], 50, 3, 0, .2],
  roll0: [[-2.6, 3.2, 8.9], [-4, 2.75, 1], 30, 1.75, .1, .35], roll1: [[2.6, 3.2, 8.9], [4, 2.75, 1], 30, 1.75, .1, .35], wheel: [[.5, 2.75, 8.6], [1.02, 2.2, -.6], 29, 2.35, .05, .5], p0: [[-2.7, 2.75, 8.1], [-4.2, 2.25, 1], 27, 1.6, .1, .35], p1: [[2.7, 2.75, 8.1], [4.2, 2.25, 1], 27, 1.6, .1, .35], crowdL: [[.4, 3.1, 3.6], [-7.6, 3.5, -4.8], 36, 3, .4, .8], crowdR: [[-.4, 3.1, 3.6], [7.6, 3.5, -4.8], 36, 3, .4, .8], finale: [[0, 2.9, 12.4], [0, 3.3, 0], 33, 5.7, .3, 1], gag: [[0, 4, 0], [0, 4, -9], 30, 1.5, .1, .3],
};
function build() {
  const canvas = document.createElement('canvas'); canvas.id = 'set'; canvas.setAttribute('aria-hidden', 'true');
  const renderer = new T.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance', stencil: false }); renderer.setClearColor(0x1f1a20, 1); renderer.autoClear = true; renderer.info.autoReset = false; body.prepend(canvas); const post = createPost(renderer);
  const scene = new T.Scene(), shadows = new T.Scene(), camera = new T.PerspectiveCamera(30, 1, .3, 90); scene.matrixWorldAutoUpdate = true;
  light.uWool.value = makeWool(min(4, renderer.capabilities.getMaxAnisotropy()));
  const depth = new T.DepthTexture(2048, 2048, 1014); depth.compareFunction = 515; depth.minFilter = depth.magFilter = 1006; const target = new T.WebGLRenderTarget(2048, 2048, { depthTexture: depth, minFilter: 1003, magFilter: 1003, generateMipmaps: false }); light.uShadow.value = depth;
  const sun = new T.OrthographicCamera(-9.6, 9.6, 7.4, -5.4, 2, 34); sun.position.copy(light.uKeyDir.value).multiplyScalar(17); sun.lookAt(0, 1.2, 0); sun.updateMatrixWorld(); sun.updateProjectionMatrix(); light.uShadowM.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(sun.projectionMatrix).multiply(sun.matrixWorldInverse);
  const still = (geometry, options) => { const m = new T.Mesh(geometry, wool(options)); m.frustumCulled = false; scene.add(m); return m; };
  const floor = still(buildFloor()), gloss = still(buildGloss(), { gloss: true }); gloss.renderOrder = 1; const house = createHouse(), sunburst = createSunburst(), truss = createTruss(), ball = createBall(), ticker = createTicker(), dust = createDust(); scene.add(house, sunburst, truss.mesh, truss.cones, truss.flare, ball, ticker.mesh, dust);
  const air = createAir(), wall = createWall(), desks = createDesks(), dressing = createDressing(scene, shadows, EXTRA), confetti = createConfetti(), beams = createBeams(), trophy = createTrophy(), plane = createPlane(), rescue = createRescue(paperRoll); let crowd;
  scene.add(air.mesh, wall.mesh, wall.screen, desks.mesh, desks.cards[0].plate, desks.cards[1].plate, confetti.mesh, beams, trophy.mesh, plane.mesh, plane.boom, rescue.mesh); shadows.add(desks.shade, trophy.shade, plane.shade, rescue.shade); crowd = createCrowd(innerWidth < 700 ? .85 : 1, STARS); scene.add(crowd.group); const halos = createHalos(bulbs); scene.add(halos); const gags = createGags(scene); shadows.add(gags.flitzer.caster, gags.guard.caster); const morph = createMorph(scene, post), rimA = new T.Vector3(), rimB = new T.Vector3(), drape = new T.Vector3(); let lastWorld = 'mix', curtain = 0; light.uFloorA.value = light.uFloorB.value = floorMap('mix');
  // Von vorn nach hinten zeichnen, damit verdeckte Pixel gar nicht erst berechnet werden
  const order = (list, n) => list.forEach(m => { m.renderOrder = n; }); order([wall.mesh, wall.screen], 2); crowd.group.traverse(m => { m.renderOrder = 3; }); floor.renderOrder = 0; order([house, air.mesh, ticker.mesh], 4); order([sunburst], 5);
  // Die Karte verdeckt das Bild ohnehin. Ein unsichtbares Rechteck ganz vorn spart der Grafikkarte diese Pixel.
  const maskBox = { value: new T.Vector3(0, 0, 0) }, maskSize = { value: new T.Vector2() }, mask = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: { box: maskBox, size: maskSize }, colorWrite: false, depthTest: false, vertexShader: 'uniform vec3 box;uniform vec2 size;void main(){gl_Position=vec4(box.xy+position.xy*size,-1.,1.);}', fragmentShader: 'void main(){gl_FragColor=vec4(0.);}' })); mask.frustumCulled = false; mask.renderOrder = -99; mask.visible = false; scene.add(mask);
  // ---------- Besetzung ----------
  const names = [null, null], looks = [lookFor('Rot', 0), lookFor('Blau', 1)], players = looks.map((l, i) => { const a = new Actor(buildPerson(l)); a.desk = true; a.group.position.set(i ? DESK_X : -DESK_X, PLAYER_Y, DESK_Z); a.group.rotation.y = i ? -.2 : .2; return a; }), host = new Actor(buildPerson(JOACHIM)); host.group.position.set(0, .37, -.75);
  for (const a of [...players, host]) { scene.add(a.group); shadows.add(a.caster); }
  const catRig = rig(CAT_JOINTS), cat = new T.Mesh(buildCat(), wool({ rig: catRig.out, shadow: false })); cat.position.set(2.7, WALL.y + WALL.h / 2 + .64, WALL.z + .02); cat.scale.setScalar(.92); cat.frustumCulled = false; scene.add(cat); let catAt = -9, catBlink = 2;
  // Moment, in dem etwas trifft
  const tomatoes = createTomatoes((who, miss, side, t) => { if (!miss) { players[who].jolt = t; players[who].joltSide = side; shake = max(shake, .5); } else catAt = t; globalThis.Show?.fx('splat'); }); for (const s of tomatoes.sets) { scene.add(s.mesh); shadows.add(s.shade); }
  let t = 0, last = 0, shake = 0, shot = 'door', shotAt = 0, fromCam = null, glide = 0, tours = null, focus = null, moodUntil = 0, tense = false, won = null, intro = null, flash = [-9, -9], hue = [0, 0], view = { top: 0, bottom: 1, card: null, at: 0 }, narrow = 0, centre = 0, zoom = 1, ready = 0, roster = [];
  const eye = new T.Vector3(...SHOTS.door[0]), aim = new T.Vector3(...SHOTS.door[1]), wantEye = new T.Vector3(), wantAim = new T.Vector3(), roll = { v: 0 }; let fov = 32, half = 5;
  // Alles auf Ebene 1 spiegelt sich im Lackboden
  const reflect = (...list) => list.forEach(m => m.layers.enable(1)); reflect(wall.mesh, wall.screen, desks.mesh, desks.cards[0].plate, desks.cards[1].plate, house, truss.mesh, truss.cones, truss.flare, ball, ticker.mesh, halos, crowd.tiers, plane.mesh, plane.boom, trophy.mesh, rescue.mesh, host.group, ...players.map(p => p.group), gags.flitzer.group, gags.guard.group, floor, morph.sea);
  const mirror = new T.WebGLRenderTarget(4, 4, { minFilter: 1006, magFilter: 1006, generateMipmaps: false }), gl = renderer.getContext(), face0 = gl.frontFace.bind(gl); let inside = false, winding = gl.CCW; gl.frontFace = m => { winding = m; face0(inside ? m === gl.CW ? gl.CCW : gl.CW : m); }; light.uMirror.value = mirror.texture;
  /* Zweites Bild auf dem Kopf: Die Grafikkarte klappt nur die Höhe um, Licht und Farben bleiben richtig. */
  function drawMirror() { inside = true; gl.frontFace(winding); light.uFlip.value = -1; camera.layers.set(1); renderer.setRenderTarget(mirror); renderer.render(scene, camera); camera.layers.set(0); light.uFlip.value = 1; inside = false; gl.frontFace(winding); }
  // ---------- Kamera ----------
  function go(name, seconds = 1.2) { if (!SHOTS[name] || intro && name !== 'intro') return; if (name === shot && !fromCam && name !== 'gag') return; if (name === 'gag') aimGag(); const far = new T.Vector3(...SHOTS[name][0]).distanceTo(eye), jump = seconds < .75 || calm.matches || /^(crowd|gag)/.test(name) || /^(crowd|gag)/.test(shot) || far > 13; fromCam = jump ? null : { eye: eye.clone(), aim: aim.clone(), fov, half }; glide = seconds; shot = name; shotAt = t; }
  /* Nimmt sich einen Stammgast vor und stellt die Kamera davor. */
  let after = null, gagStar = null, gagName = null; function aimGag() { const a = gags.next(t, gagName); gagStar?.fluffy(false); gagStar = a; const h = a.home, up = a.def.box ? 1.5 : 1.75, x = h.x, z = h.z, l = Math.hypot(x, 2.5 - z), dx = -x / l, dz = (2.5 - z) / l, far = a.id === 'roll' || a.id === 'flip' ? 8.6 : a.id === 'throw' ? 9 : 6.6, two = a.id === 'throw' ? .5 : 0, o = gags.at.catch.home; const X = mix(x, o.x, two), Y = mix(h.y, o.y, two), Z = mix(z, o.z, two); gagName = null; SHOTS.gag = [[X + dx * far + dz * .9, Y + up + .75, Z + dz * far - dx * .9], [X, Y + up + (a.id === 'roll' || a.id === 'flip' ? .7 : 0), Z], 30, a.id === 'throw' ? 2.7 : 1.45, .05, .35]; }
  function frameCamera(dt) {
    const [p, a, f, w, lift, drift] = SHOTS[shot], age = t - shotAt, q = calm.matches ? 0 : drift, move = min(age, 14) / 14;
    wantEye.set(p[0] + sin(t * .21) * q * .8 - Math.sign(p[0]) * move * q * 1.6, p[1] + sin(t * .17 + 1) * q * .28, p[2] - move * q * 1.8); wantAim.set(a[0] + sin(t * .19 + 2) * q * .12, a[1], a[2]);
    if (won !== null && shot === 'finale') { wantAim.x += won === 0 ? -2.1 : won === 1 ? 2.1 : 0; wantEye.x += won === 0 ? -1.4 : won === 1 ? 1.4 : 0; }
    let goalFov = f, goalHalf = w; if (fromCam) { const u = clamp(age / glide), k = u * u * u * (u * (u * 6 - 15) + 10); wantEye.lerpVectors(fromCam.eye, wantEye, k); wantAim.lerpVectors(fromCam.aim, wantAim, k); goalFov = mix(fromCam.fov, f, k); goalHalf = mix(fromCam.half, w, k); if (u >= 1) fromCam = null; }
    fov = goalFov; half = goalHalf; eye.copy(wantEye); aim.copy(wantAim);
    // Freier Streifen zwischen Kopfzeile und Karte: Bild dorthin schieben und passend verkleinern
    const vh = innerHeight, room = morph.active && body.classList.contains('morphing') ? 1 : clamp((view.bottom - view.top) / vh, .12, 1), tight = smooth(.74, .32, room), s = 1 - Math.exp(-dt * 5.2), first = ready < 3; narrow = first ? tight : mix(narrow, tight, s); const mid = body.classList.contains('morphing') ? 0 : 1 - (view.top + view.bottom) / vh; centre = first ? mid : mix(centre, mid, s); const z = clamp(room / .8, .56, 1); zoom = first ? z : mix(zoom, z, s); aim.y += lift * narrow;
    if (shake > .01) { shake *= Math.exp(-dt * 6); aim.x += sin(t * 71) * shake * .1; aim.y += cos(t * 83) * shake * .1; }
  }
  function applyCamera() {
    camera.position.copy(eye); camera.up.set(sin(roll.v), cos(roll.v), 0); camera.lookAt(aim); camera.updateMatrixWorld(); const aspect = innerWidth / innerHeight, dist = eye.distanceTo(aim), tan = Math.tan(fov * PI / 360) / zoom, k = max(tan, half / (aspect * dist)), n = camera.near, e = camera.projectionMatrix;
    e.makePerspective(-n * k * aspect, n * k * aspect, n * k * (1 - centre), -n * k * (1 + centre), n, camera.far, camera.coordinateSystem); camera.projectionMatrixInverse.copy(e).invert();
  }
  // ---------- Vorspann ----------
  const slate = Object.assign(document.createElement('div'), { id: 'slate', hidden: true }); body.append(slate); let slateText = '';
  const card3 = (html, side = '') => { if (html === slateText) return; slateText = html; slate.hidden = !html; slate.className = side; slate.innerHTML = html; }, safe = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function playIntro(dt) {
    const a = t - intro.from, sfx = (key, at) => { if (a >= at && !intro.done[key]) { intro.done[key] = true; if (a < at + .5) globalThis.Show?.fx(key); } }; plane.update(a); sfx('fly', .05); sfx('crash', plane.crash - .1); sfx('chute', 4.75); roll.v = 0; const V = (x, y, z, X, Y, Z, f, r = 0) => { eye.set(x, y, z); aim.set(X, Y, Z); fov = f; half = 1; roll.v = r; };
    if (a >= 2.9 && !intro.calm) { intro.calm = true; } if (a >= plane.crash && !intro.hit) { intro.hit = true; if (a < plane.crash + .5) { shake = 5; crowd.mood('gasp', 2.6, t); players.forEach(p => { p.jolt = t; }); catAt = t; } }
    if (a >= LAND && !intro.landed) { intro.landed = true; if (a < LAND + .6) { host.gesture('cheer', 2, t); crowd.mood('cheer', 5, t); confetti.fire(t, 8); shake = .8; } }
    const [x, y, z] = plane.place; host.group.visible = a > 3.9;
    if (a > plane.crash - .04 && a < plane.crash + 1.0) intro.from += dt * .5;
    post.flash.value = a > plane.crash - .02 ? max(0, .85 - (a - plane.crash) * 3.2) : 0;
    if (a < 1.75) { const c = a / 1.75; V(x - 3.0 + c * .5, y + 1.25 - c * .2, z + 2.5 - c * .4, x + 3.4, y - 1.2 - c * .5, z - 2.5, 46, -.1 + c * .14); } else if (a < 4.7) { const u = a - 1.75, q = max(0, a - plane.crash); V(4.9 - u * .5, 1.15 + u * .1, 9.4 - u * .35, mix(-2.4, -.2, smooth(1.65, 2.9, a)), 4.5 - q * .5, -1.7, 45, .09 - u * .02); }
    else if (a < LAND + .7) { const h = plane.hostY(a), u = smooth(LAND - 1, LAND + .6, a); V(mix(2.7, 1.3, u), mix(max(1.2, h - .6), 2.2, u), mix(8, 7.4, u), plane.hostX(a) * .8, mix(h + 2.7, 2.3, u), -.75, 38, -.05 * (1 - u)); } else if (a < 9) { if (!intro.gag) { intro.gag = true; gagName = 'moon'; aimGag(); gags.at.moon.from = t - .55; } const [p, q] = SHOTS.gag, u = (a - LAND - .7) / 1.4; V(mix(p[0], q[0], u * .14), p[1], mix(p[2], q[2], u * .14), ...q, 31); } else if (a < 11) { const u = (a - 9) / 2; V(-2.4 - u * .5, 2.55, 7.6 - u * .5, -4.2, 2.3, 1, 29); if (!intro.p0) { intro.p0 = true; players[0].play('win', t); } } else if (a < 13) { const u = (a - 11) / 2; V(2.4 + u * .5, 2.55, 7.6 - u * .5, 4.2, 2.3, 1, 29); if (!intro.p1) { intro.p1 = true; players[1].play('six', t); gags.six(players[1]); players[0].play('idle', t); } } else { const u = smooth(13, 15.6, a); V(mix(3.2, 0, u), mix(6.8, 4.3, u), mix(9, 16.6, u), 0, mix(4.6, 3.2, u), -1, 31); half = mix(1, 6, u); if (!intro.w) { intro.w = true; gags.six(null); crowd.wave(t); players.forEach(p => p.play('idle', t)); } }
    card3(a > 9.15 && a < 10.9 ? `<small>Pult Rot</small><b>${safe(roster[0]?.name || 'Rot')}</b>` : a > 11.15 && a < 12.9 ? `<small>Pult Blau</small><b>${safe(roster[1]?.name || 'Blau')}</b>` : a > 7.75 && a < 8.9 ? '<small>Publikum mit Niveau</small><b>war leider ausverkauft</b>' : '', a > 11 ? 'side1' : a > 9 ? 'side0' : 'crowd');
    if (intro.short && a > intro.short) endIntro(); else if (a > 17) endIntro();
  }
  /* Wechselt die Spielwelt. Mit wild kommt die passende Verwandlung: Tsunami, Zeitstrudel, Riesendaumen und so weiter. */
  function world(id, wild = true) {
    if (dressing.id === id) return; const show = wild && !calm.matches && ready > 8 && !document.hidden, first = !dressing.id || ready < 3; if (morph.active) { dressing.settle(t); light.uFloorA.value = light.uFloorB.value; morph.stop(); }
    dressing.show(id, t, first, show ? MORPH[id][1] : 0); light.uFloorA.value = floorMap(lastWorld); light.uFloorB.value = floorMap(id); lastWorld = id; const [a, b, c, d, e, f] = RIMS[id]; rimA.set(a, b, c); rimB.set(d, e, f); drape.set(...[16, 8, 0].map(q => ((DRAPE[id] >> q & 255) / 255) ** 2)); if (first) { light.uDrape.value.copy(drape); light.uRimA.value.copy(rimA); light.uRimB.value.copy(rimB); }
    if (!show) { light.uFloorA.value = floorMap(id); light.uWipe.value.set(99, 99, 0); return; } light.uWipe.value.set(-99, -1, 1); morph.start(id, t); dispatchEvent(new CustomEvent('weltwechsel', { detail: id })); tours = null; if (body.dataset.phase === 'announce') { body.classList.add('morphing'); clearTimeout(curtain); curtain = setTimeout(() => body.classList.remove('morphing'), (CURTAIN[id] || MORPH[id][1] + .75) * 1000); } go('wide', .6); crowd.mood(id === 'map' || id === 'buzz' ? 'gasp' : 'cheer', 3, t); [['map', 'surf', .25], ['buzz', 'crash', .1], ['measure', 'splat', .85], ['photo', 'lock', .3]].forEach(([w, key, at]) => { if (w === id) setTimeout(() => globalThis.Show?.fx(key), at * 1000); }); if (!['map', 'buzz', 'casino', 'library', 'ears', 'music', 'bath'].includes(id)) globalThis.Show?.fx('sweep');
  }
  function morphStep(dt) {
    const k = 1 - Math.exp(-dt * 3); light.uRimA.value.lerp(rimA, k); light.uRimB.value.lerp(rimB, k); if (!morph.active || morph.age > MORPH[dressing.id][1] - .4) light.uDrape.value.lerp(drape, k); if (!morph.active) return; const out = morph.update(t); dressing.reach(t, out); light.uWipe.value.set(out.front === null ? -99 : out.front, out.radius === null ? out.front === null && t > 0 && morph.age > MORPH[dressing.id][1] ? 99 : -9 : out.radius, 1);
    eye.y += out.lift; roll.v = out.roll; if (out.shake) { aim.x += sin(t * 67) * out.shake * .07; aim.y += cos(t * 79) * out.shake * .07; } for (const a of [...players, host]) a.panic = out.panic;
    if (!morph.active) { dressing.settle(t); light.uFloorA.value = light.uFloorB.value; light.uWipe.value.set(99, 99, 0); roll.v = 0; post.flash.value = 0; for (const a of [...players, host]) a.panic = 0; }
  }
  function endIntro() { if (!intro) return; intro = null; post.flash.value = 0; plane.boom.visible = false; gags.six(null); confetti.stop(); plane.mesh.visible = plane.shade.visible = false; host.group.visible = true; roll.v = 0; card3(''); players.forEach(p => p.play('idle', t)); fromCam = null; shot = 'none'; go('wide', .1); shotAt = t; }
  const jokers = createJokers(scene, shadows, players, DESK_X, DESK_Z), emotes = createEmotes(shadows, players, renderer, light), spinner = createWheel(scene, shadows, players), stand = createIce(scene, shadows, host), rapper = createRapper(host), tower = createTower(scene, shadows), blanks = createBlanks(scene, shadows, players, host, { shake(v) { shake = max(shake, v); }, play: sound });
  const scandal = createScandal(scene, shadows, { players, host, crowd, x: DESK_X, z: DESK_Z, shake(v) { shake = max(shake, v); }, play: sound, cut(...a) { cues.cut(...a); }, aim(eye, aim, fov, half) { SHOTS.seat = [eye, aim, fov, half, .1, .35]; cues.cut('seat', .1); }, focus(i) { cues.focus(i); }, mood(...a) { cues.mood(...a); }, confetti(sec) { confetti.fire(t, sec); } });
  const pit = createPit(scene, shadows, { players, x: DESK_X, y: PLAYER_Y, z: DESK_Z, shake(v) { if (!calm.matches) shake = max(shake, v); }, play: sound });
  /* Beim Tauziehen stehen beide vorn an der Grube. Alle Einstellungen, die sonst das Pult zeigen, folgen ihnen dorthin. */
  const AT_PIT = { duel: 'pit', wide: 'pitWide', high: 'pitWide', over0: 'pit', over1: 'pit', p0: 'pit0', p1: 'pit1', loud0: 'pit0', loud1: 'pit1', roll0: 'pit0', roll1: 'pit1', hostWide: 'pitHost', ice: 'pitHost' };
  function pitShots() { const c = pit.x(), side = i => { const x = pit.x(i); return [[x * .7, 2.7, 12.4], [x, 1.2, PZ], 30, 2, .1, .3]; }; SHOTS.pit = [[c, 4.5, 14.6], [c, 1.02, PZ - .7], 30, 5, 0, .2]; SHOTS.pitWide = [[c * .5, 4.9, 17.4], [c * .5, 1.7, 2.4], 30, 5.2, -.1, .35];
    // Ist einer gebadet, zählen beide: der nasse Kopf in der Grube und der Jubel daneben
    const w = pit.over(0) === null ? null : (pit.over(0) + pit.over(1)) / 2, end = w === null ? null : [[w * .8, 4.2, 13.4], [w, .95, PZ], 30, 3.7, 0, .25]; SHOTS.pitHost = [[c * .3, 7, 15.8], [c * .3 - .3, 2.4, .4], 30, 4.6, -.1, .3]; SHOTS.pit0 = end || side(0); SHOTS.pit1 = end || side(1); } pitShots();
  // ---------- Kommandos ----------
  let held = null, lastWall = null;
  const cues = {
    /* Tauziehen: Stand vom Server, dazu wie lange beide noch im Dreck liegen. Ohne Stand geht die Klappe zu. */
    tug(d, slip) { pit.set(d, slip); if (d) pitShots(); }, tugPoint(i) { return pit.point(i, camera, innerWidth, innerHeight); },
    raise(o) { if (!o || typeof o !== 'object') return; const c = o.card, old = view.card; if (!c || !old || abs(c.top - old.top) + abs(c.left - old.left) + abs(c.bottom - old.bottom) + abs(c.right - old.right) > 1) view.at = performance.now(); view = { ...o, at: view.at }; },
    setPlayers(list) { roster = list; [0, 1].forEach(i => { const p = list[i]; cast(i, p?.name ?? null, p?.look); if (p && desks.cards[i].score !== undefined && desks.cards[i].score !== p.score) desks.pop(i, t); desks.cards[i].score = p?.score; desks.cards[i].draw(p); }); },
    mouths(list) { jokers.mouths(list, t); }, wrap(i, on) { jokers.wrap(i, on, t); }, jokersOff() { jokers.clear(t); stand.stop(t); tower.stop(t); },
    /* Törken Tücke: Joachim Jürgen verkauft Eis. Und die Nieten vom Glücksrad (blanks.mjs). */
    ice(on) { for (const x of [stand, tower]) on ? x.start(t) : x.stop(t); }, muezzin(seconds = 4) { tower.call(seconds, t); }, blank(kind, by) { blanks.play(kind, by, { calm: calm.matches }); },
    /* Ganz selten: Aufstand oder Flucht mit der Rakete (scandal.mjs). */
    scandal(kind, by) { scandal.play(kind, by, { calm: calm.matches }); },
    /* Eine Figur legt los, das Publikum macht mit. film und unfilm hängen eine Leinwand an die kleine Extrabühne. */
    emote(i, id) { if (!EMOTES[id] || intro) return; emotes.play(i, id, t); crowd.join(id, i, t + .35, EMOTES[id].len + .6); gags.join(id, t + .5); }, film(canvas, o) { emotes.open(canvas, o, t); }, unfilm(canvas) { emotes.close(canvas); },
    /* Garderobe: was die Figur gerade trägt, und Bildchen einzelner Teile. Die entstehen nacheinander, eins pro Bild. */
    look(i) { return { ...looks[i].ids }; }, thumb(canvas, ids, i, view) { thumbs.push({ canvas, ids, i, view }); }, thumbsOff() { thumbs.length = 0; },
    /* Das Glücksrad fällt neben Joachim Jürgen auf die Bühne, er dreht. */
    wheel(o) { pit.home(); spinner.start(o); if (!o.calm) host.gesture('spin', o.pull + o.spin - .3, t + .3); }, unwheel() { spinner.stop(); },
    lobby() { endIntro(); pit.stop(); scandal.clear(true); won = null; focus = null; tense = false; tours = null; trophy.hide(); confetti.stop(); tomatoes.clear(); rescue.hide(); players.forEach(p => p.play('idle', t)); world('mix', false); go('lobby', 1.6); body.classList.remove('prize'); }, wall(o) { if (held) held.wall = o; else wall.set(lastWall = o, t); },
    /* Pause: Die Tafel zeigt etwas anderes, bis es weitergeht. Was solange kommt, wird gemerkt. */
    hold(o) { held ||= { wall: lastWall, focus, tours, shot }; wall.set(o, t); }, release(back) { if (!held) return; const h = held; held = null; if (!back) return; if (h.wall) wall.set(lastWall = h.wall, t); cues.focus(h.focus); cues.cut(h.shot in SHOTS ? h.shot : 'duel', 1.2); tours = h.tours && { ...h.tours, next: t + 7 }; },
    cut(name, seconds) { tours = null; if (pit.away) name = AT_PIT[name] || name; if (morph.active && morph.age < morph.length - .5) { after = [name, seconds]; return; } go(name, seconds); }, world(id) { world(id); }, tour(list) { tours = { list, i: 0, next: t + 7, gag: true }; }, gag(name, sec = .1) { gagName = name || null; go('gag', sec); }, streak() { gags.streak(t); }, hostAct(kind, sec) { host.gesture(kind, sec, t); }, act(i, name) { if (pit.away) return; if (name === 'locked' && t - players[i].press < .5) return void setTimeout(() => players[i].play('locked', t), 420); players[i].play(name, t); }, actAll(name) { if (pit.away) return; players.forEach(p => p.play(name, t)); }, press(i) { if (pit.away) return; players[i].emote = null; players[i].press = t; desks.press(i, t); },
    flash(i, sec = 1.2) { flash[i] = t + sec; }, focus(i) { focus = i ?? null; crowd.look(typeof i !== 'number' ? 0 : i ? .3 : -.3, i === null || i === undefined ? 0 : 1); }, mood(kind, sec) { crowd.mood(kind, sec, t); tense = kind === 'tense'; if (kind === 'boo') gags.provoke(t); moodUntil = t + (sec || 0); if (kind === 'cheer' && sec > 5) crowd.wave(t + 1.2); },
    tomatoes(who, count, sec) { tomatoes.throw(who, count, sec, t, crowd.seats.filter(s => s.row < 4)); rescue.drop(who.at(-1), t + sec + 1.1); gags.provoke(t); }, clean() { blanks.clear(); scandal.clear(); tomatoes.clear(); rescue.hide(); won = null; confetti.stop(); trophy.hide(); body.classList.remove('prize'); }, flyIn(elapsed = 0) { if (calm.matches || elapsed > 15) return; intro = { from: t - elapsed, done: {} }; },
    winner(i) { endIntro(); pit.stop(); scandal.clear(); tours = null; focus = i ?? null; won = i ?? -1; world('mix', false); body.classList.add('prize'); shot = 'none'; go('finale', .1); confetti.fire(t, 14); if (i === 0 || i === 1) { trophy.show(i ? 2.3 : -2.3, t); players[i].play('win', t); players[1 - i].play('sad', t); } else players.forEach(p => p.play('win', t)); crowd.wave(t + .8); },
    pickSpeaker() { applyCamera(); const vh = innerHeight, s = crowd.pick(camera, { top: 1 - view.top / vh * 2, bottom: 1 - view.bottom / vh * 2 }), p = s && crowd.point(camera, innerWidth, innerHeight); return s ? { pan: p ? clamp((p.x / innerWidth - .5) * 1.5, -.85, .85) : s.side * .5 } : null; }, speakerPoint: () => scandal.point(camera, innerWidth, innerHeight) || tower.point(camera, innerWidth, innerHeight) || crowd.point(camera, innerWidth, innerHeight),
  };
  // ---------- Gesichter für die Anzeigetafel ----------
  const booth = new T.Scene(), boothCam = new T.PerspectiveCamera(24, 1, .1, 30), shotRT = new T.WebGLRenderTarget(256, 256, { samples: 4 }), queue = []; boothCam.position.set(0, 2.05, 5.1); boothCam.lookAt(0, 1.82, 0); boothCam.updateMatrixWorld();
  /* Fotografiert eine Figur und gibt das Bild als Leinwand zurück. */
  function snap(a, yaw, cam) {
    for (let n = 0; n < 40; n++) a.update(1 + n * .01, .05, false); a.group.rotation.y = yaw; booth.add(a.group); const color = renderer.getClearColor(new T.Color()); renderer.setClearColor(0, 0); renderer.setRenderTarget(shotRT); renderer.clear(); renderer.render(booth, cam); const px = new Uint8Array(256 * 256 * 4); renderer.readRenderTargetPixels(shotRT, 0, 0, 256, 256, px); renderer.setRenderTarget(null); renderer.setClearColor(color, 1); booth.remove(a.group);
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), img = g.createImageData(256, 256); for (let y = 0; y < 256; y++) img.data.set(px.subarray((255 - y) * 1024, (256 - y) * 1024), y * 1024); g.putImageData(img, 0, 0); return c;
  }
  function portrait(i) {
    const tall = looks[i].hat && looks[i].hat !== 'nix'; boothCam.position.z = tall ? 6.4 : 5.1; boothCam.position.y = tall ? 2.32 : 2.05; boothCam.updateMatrixWorld();
    snap(new Actor(players[i].group.geometry, { shadow: false }), i ? -.22 : .22, boothCam).toBlob(b => { if (!b) return; const old = faces[i]; faces[i] = URL.createObjectURL(b); document.documentElement.style.setProperty('--face' + i, `url(${faces[i]})`); if (old) setTimeout(() => URL.revokeObjectURL(old), 4000); });
  }
  const faces = []; queue.push(0, 1);
  const thumbs = [], VIEWS = { head: [2.3, 6.9, 2.2], face: [1.86, 4.1, 1.8], body: [1.5, 6.2, 1.22], back: [1.7, 7.4, 1.3] }, thumbCam = new T.PerspectiveCamera(24, 1, .1, 30); let model = null;
  function thumb({ canvas, ids, i, view }) {
    if (!canvas.isConnected) return; const [y, z, aim] = VIEWS[view] || VIEWS.head; thumbCam.position.set(0, y, z); thumbCam.lookAt(0, aim, 0); thumbCam.updateMatrixWorld(); Kit.detail = .7; let g; try { g = buildPerson(wear(ids, i)); } finally { Kit.detail = 1; }
    if (model) model.swap(g); else model = new Actor(g, { shadow: false }); const c = canvas.getContext('2d'); c.imageSmoothingQuality = 'high'; c.clearRect(0, 0, canvas.width, canvas.height); c.drawImage(snap(model, i ? -.3 : .3, thumbCam), 0, 0, canvas.width, canvas.height); canvas.classList.add('ready');
  }
  /* Beide Pulte sollen auf einen Blick verschieden aussehen, egal wie die Namen fallen. */
  const twins = (a, b) => a.style === b.style || a.skin === b.skin && a.hair === b.hair;
  function cast(i, name, ids) {
    const key = JSON.stringify([name, ids || 0]); if (names[i] === key) return; names[i] = key; let n = 0;
    if (ids) looks[i] = wear(ids, i); else do looks[i] = lookFor((name || (i ? 'Blau' : 'Rot')) + '~'.repeat(n), i); while (twins(looks[0], looks[1]) && ++n < 20); players[i].swap(buildPerson(looks[i])); if (!queue.includes(i)) queue.push(i);
  }
  // ---------- Bild für Bild ----------
  const look = { ao: true, dof: true, samples: 4, mirror: 1, shadow: 1, fuzz: true, beams: true };
  const quality = { look, dpr: 1, scale: 1, low: .55, level: 0, wait: 0, slow: 0, good: 0, bad: 0 }; let width = 0, height = 0;
  function resize() { quality.dpr = min(devicePixelRatio || 1, 1.5); const s = max(.6, quality.dpr * quality.scale); if (width === innerWidth && height === innerHeight && quality.used === s) return; width = innerWidth; height = innerHeight; quality.used = s; renderer.setPixelRatio(s); renderer.setSize(width, height, false); const w = canvas.width, h = canvas.height; post.size(w, h); mirror.setSize(max(2, w >> 1), max(2, h >> 1)); light.uView.value.set(w, h); } addEventListener('resize', resize); resize();
  /* Hält die Bildrate: Wird es zäh, sinkt zuerst die Auflösung der Bühne. Karten und Text bleiben immer scharf. */
  /* Stufen: erst fällt weg, was man kaum sieht (Flaum, Unschärfe, Schattenwinkel), danach sinkt die Auflösung */
  const LEVELS = [[1, 1, 1, 4, 1, 1], [0, 1, 1, 4, 2, 2], [0, 0, 1, 2, 2, 2], [0, 0, 0, 2, 2, 2], [0, 0, 0, 0, 2, 3]], SCALES = [.86, .74, .64, .55];
  const gpu = (() => { try { const g = renderer.getContext(); return String(g.getParameter(g.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL ?? g.RENDERER)); } catch { return ''; } })();
  function tier(n) {
    n = clamp(n, 0, LEVELS.length + SCALES.length - 1); quality.level = n; const [fuzz, dof, ao, samples, mir, shadow] = LEVELS[min(n, LEVELS.length - 1)];
    Object.assign(look, { fuzz: !!fuzz, dof: !!dof, ao: !!ao, samples, mirror: mir, shadow }); post.samples(samples); quality.scale = n < LEVELS.length ? 1 : max(quality.low, SCALES[n - LEVELS.length]); resize(); quality.bad = quality.good = quality.wait = 0; quality.slow = 0;
    try { localStorage.setItem('pmd-stage', JSON.stringify([gpu, n])); } catch {}
  }
  function govern(ms) {
    if (ms > 250 || document.hidden || quality.fixed || emotes.busy) return; quality.slow = quality.slow ? mix(quality.slow, ms, .08) : ms; if (ready < 60 || ++quality.wait < 25 || morph.active && quality.slow < 30) return;
    if (quality.slow > 18.4) { quality.good = 0; quality.bad += ms; if (quality.bad > 600 && quality.level < LEVELS.length + SCALES.length - 1) { quality.limit = quality.level; tier(quality.level + (quality.slow > 34 ? 3 : quality.slow > 25 ? 2 : 1)); } }
    else { quality.bad = 0; if (quality.slow < 17.4 && (quality.good += ms) > 4500 && quality.level > 0 && quality.level - 1 > (quality.limit ?? -1)) tier(quality.level - 1); }
  }
  try { const [who, n] = JSON.parse(localStorage.getItem('pmd-stage')) || []; if (who === gpu && n > 0) tier(n); } catch {}
  let beat = 16, seenAt = 0, odd = false; let energy = .2; const warm = new T.Vector3(), cold = new T.Vector3(), spot = light.uSpot.value, wantSpot = new T.Vector3();
  function frame(now) {
    requestAnimationFrame(frame);
    // Bei Bildschirmen über 180 Hz reicht jedes zweite Bild. Das spart Strom und Lüfter.
    beat = mix(beat, min(40, now - seenAt), .05); seenAt = now; if (beat < 5.5 && (odd = !odd)) return;
    const ms = now - last; last = now; const dt = min(.05, ms / 1000); if (!(ms > 0)) return; govern(ms); t += dt; light.uTime.value = t; const rest = calm.matches;
    if (tours && t > tours.next && !intro) { if (tours.gag && shot !== 'gag') { tours.next = t + 5.4; go('gag', .1); if (Math.random() < .3) gags.streak(t + 5.6); } else { tours.i = (tours.i + 1) % tours.list.length; const n = tours.list[tours.i]; tours.next = t + 8; go(n, shot === 'gag' ? .1 : 3.6); } }
    // Licht
    const dark = tense && t < moodUntil, base = won !== null ? .55 : .5; wantSpot.set(...[0, 'h', 1].map(k => focus === null ? dark ? k === 'h' ? .5 : .95 : base : k === focus ? 1.25 : k === 'h' ? .42 : .14)); if (intro) wantSpot.set(.7, .8, .7); spot.lerp(wantSpot, 1 - Math.exp(-dt * 6)); const near = shot === 'gag' || /^crowd|^seat/.test(shot); dressing.hide(near); const gloom = scandal.dark; light.uGloom.value.set(gloom, max(0, sin(t * 9)) * scandal.siren, max(0, -sin(t * 9)) * scandal.siren); light.uLamp.value = scandal.lamp; const house = near ? 1.45 : dark ? .56 : focus !== null ? .8 : 1; light.uHouse.value += (house - light.uHouse.value) * (1 - Math.exp(-dt * 3)); light.uFlash.value.set(...[0, 1].map(i => { hue[i] += ((t < flash[i] ? .62 + .38 * sin(t * 13) : 0) - hue[i]) * (1 - Math.exp(-dt * 14)); return hue[i]; })); light.uChase.value = rest ? 0 : 1;
    const goalEnergy = intro || won !== null ? 1 : crowd.kind() === 2 || crowd.kind() === 7 ? .85 : crowd.kind() === 1 ? .45 : dark ? .05 : .16; energy = mix(energy, goalEnergy, 1 - Math.exp(-dt * 2.2)); truss.update(rest ? 0 : t, rest ? .1 : energy, warm.copy(light.uRimA.value).multiplyScalar(.9), cold.copy(light.uRimB.value).multiplyScalar(.9), focus === 'h' ? null : focus); light.uDisco.value = mix(light.uDisco.value, intro ? .5 : won !== null ? 1.5 : body.dataset.phase === 'landing' || body.dataset.phase === 'lobby' ? .9 : .3 + energy * .7, 1 - Math.exp(-dt * 2)); ball.rotation.y = -t * .22; sunburst.rotation.z = t * .05; ticker.bad.value = crowd.boo.value;
    // Schauspiel
    const speaking = body.dataset.speaking === 'host'; host.talk = mix(host.talk, speaking ? clamp(level() * 1.25) : 0, 1 - Math.exp(-dt * 26)); const demoTalk = body.classList.contains('demo') && globalThis.StageAudio?.speaking?.(); if (demoTalk) host.talk = .5 + .5 * sin(t * 17);
    const lean = focus === 0 ? -1 : focus === 1 ? 1 : 0; host.gaze[0] = mix(host.gaze[0], lean * .9, 1 - Math.exp(-dt * 5)); host.look[0] = lean * .5; players.forEach((p, i) => { const other = focus !== null && focus !== i ? (i ? -1 : 1) : speaking && sin(t * .7 + i * 2) > .1 ? (i ? -.6 : .6) : 0; p.gaze[0] = mix(p.gaze[0], other * 1.25, 1 - Math.exp(-dt * 4)); p.look[0] = other * .8; });
    if (intro) { const a = t - intro.from; host.group.position.set(a > 3.9 && a < LAND ? plane.hostX(a) : 0, a > 3.9 && a < LAND ? plane.hostY(a) : .37, -.75); if (a > 3.9 && a < LAND) host.act = 'cheer'; else if (host.act === 'cheer') host.act = 'idle'; } else { if (host.act === 'cheer') host.act = 'idle'; host.group.position.set(0, .37, -.75); scandal.steer(); }
    pit.steer(t, dt, rest);
    for (const a of players) a.update(t, dt, rest); host.update(t, dt, rest); catUpdate(dt); desks.update(t); wall.update(t); if (wall.mode === 'picture' && (ready & 7) === 0) wall.refresh(); air.update(rest ? 0 : t); dressing.update(rest ? 60 : t, dt, light); if (!morph.active || morph.age > MORPH[dressing.id][1]) rapper.update(dressing.id === 'rhyme'); crowd.update(t, dt, tower.on ? 0 : crowdTalks()); confetti.update(t); trophy.update(t); tomatoes.update(t, players); rescue.update(t); jokers.update(t); emotes.update(t); spinner.update(t); stand.update(t, rest, () => { shake = max(shake, .8); sound('hit', { gain: .5, rate: .8 }); }); blanks.update(t); pit.update(t, dt); if (pit.away) pitShots(); scandal.update(t, dt); tower.update(t, dt, rest, tower.on && crowdTalks() ? .45 + .4 * abs(sin(t * 13) * sin(t * 5.3)) : 0, () => { shake = max(shake, .5); });
    if (intro) playIntro(dt); frameWhenFree(dt); morphStep(dt); if (after && !morph.active) { go(...after); after = null; } applyCamera(); post.focus.set(eye.distanceTo(aim), shot === 'gag' || /^(p\d|pit\d|roll|crowd|seat)/.test(shot) ? 3.2 : /^rocketUp/.test(shot) ? 40 : 7.5, morph.active ? .3 : 1); gags.update(t, dt, rest, camera, energy);
    // Flaum, solange die Grafikkarte Luft hat
    { const v = look.fuzz && !near; for (const a of [...players, host]) a.fluffy(v); gagStar?.fluffy(look.fuzz && shot === 'gag'); }
    // Verdeckte Pixel
    const c = view.card; mask.visible = Boolean(c && !intro && !body.classList.contains('morphing') && now - view.at > 700); if (mask.visible) { const pad = 26, l = c.left + pad, r2 = c.right - pad, tp = c.top + pad, bt = min(innerHeight + 40, c.bottom - pad); maskBox.value.set((l + r2) / innerWidth - 1, 1 - (tp + bt) / innerHeight, 0); maskSize.value.set((r2 - l) / innerWidth, (bt - tp) / innerHeight); if (r2 < l || bt < tp) mask.visible = false; }
    renderer.info.reset(); if (look.shadow === 1 || ready % look.shadow === 0) { shadows.updateMatrixWorld(); scene.updateMatrixWorld(); renderer.setRenderTarget(target); renderer.render(shadows, sun); } emotes.film(t, width, height); if (look.mirror && ready % look.mirror === 0) drawMirror(); renderer.setRenderTarget(post.main); renderer.render(scene, camera); post.finish(camera, t, look); renderer.setRenderTarget(null); if (queue.length && ready > 2) portrait(queue.shift()); else if (thumbs.length && ready > 2) thumb(thumbs.shift()); if (++ready === 2) { body.classList.add('stage-ready'); dispatchEvent(new Event('stageready')); }
  }
  function frameWhenFree(dt) { if (!intro) return frameCamera(dt); if (shake > .01) { shake *= Math.exp(-dt * 5); aim.x += sin(t * 71) * shake * .1; aim.y += cos(t * 83) * shake * .12; } centre = mix(centre, 0, .3); zoom = mix(zoom, 1, .3); }
  const callBox = document.getElementById('call'), strip = document.getElementById('crowdStrip'), crowdTalks = () => callBox && !callBox.hidden || body.classList.contains('demo') && strip && !strip.hidden;
  function catUpdate(dt) { const p = catRig.pose, a = t - catAt, hop = a < .7 ? sin(a / .7 * PI) : 0; catBlink -= dt; if (catBlink < 0) catBlink = 2 + Math.random() * 4; p[10] = hop * .5; p[9 + 7] = 1 + sin(t * 1.7) * .012 + hop * .16; p[2 * 9 + 4] = sin(t * .31) * .45 + (focus === 0 ? -.35 : focus === 1 ? .35 : 0); p[2 * 9 + 5] = sin(t * .47) * .1; p[2 * 9 + 3] = .1 + sin(t * .4) * .06; p[3 * 9 + 7] = catBlink < .15 || sin(t * .13) > .86 ? .08 : 1; p[6 * 9 + 4] = sin(t * 1.3) * .32 + (a < 1.4 ? sin(a * 22) * .4 : 0); p[4 * 9 + 3] = sin(t * .23) > .8 ? sin(t * 6) * .35 - .3 : 0; catRig.solve(); }
  // ---------- Anschluss an den Spielablauf ----------
  function people(s) { if (s?.players && !names.some((n, i) => n === s.players[i]?.name) || s?.players) s.players.forEach((p, i) => { if (p?.name) cast(i, p.name); }); }
  const setFor = s => s.phase === 'lobby' || s.phase === 'finished' || s.entrance ? 'mix' : SET_OF[s.type || s.question?.type || s.announce?.type || s.desk?.kind || s.result?.type] || 'mix';
  function sync(s) { if (intro && !s.entrance && !body.classList.contains('demo')) endIntro(); people(s); if (s.phase !== 'pick') world(setFor(s), s.phase === 'announce' || s.phase === 'guess' || body.classList.contains('demo')); }
  function cut(s) { sync(s); if (body.classList.contains('demo')) { if (s.phase === 'finished') { const [a, b] = s.players; cues.setPlayers(s.players.map(p => ({ ...p, need: 0, wins: 0 }))); cues.winner(a.score === b.score ? null : a.score > b.score ? 0 : 1); } else if (s.round === 1) { cues.setPlayers(s.players.map(p => ({ ...p, score: 0 }))); cues.flyIn(0); } else { endIntro(); go(s.round % 2 ? 'over1' : 'over0', .1); tours = { list: ['wide', 'high', 'hostWide', 'p1'], i: -1, next: t + 1.6 }; } } }
  function home() { endIntro(); morph.stop(); after = null; won = null; spinner.stop(); blanks.clear(); pit.stop(); scandal.clear(true); stand.stop(t); tower.stop(t); view = { top: 0, bottom: innerHeight, card: null, at: 0 }; jokers.clear(t); cues.setPlayers([]); cues.lobby(); wall.set({ mode: 'logo' }, t); shot = 'none'; go(innerWidth > 820 ? 'door' : 'wide', .1); }
  function react(result, s, bad) { if (bad >= 0) { cues.tomatoes([bad], 26, 3.6); players[bad].play('hit', t); cues.mood('rage', 6); tours = null; go('p' + bad, .4); } }
  requestAnimationFrame(frame); return { cues, cut, sync, home, react, info: () => ({ dpr: quality.used, scale: quality.scale, level: quality.level, ms: quality.slow, calls: renderer.info.render.calls, tris: renderer.info.render.triangles, set: dressing.id, shot }), debug: { go, scene, shadows, quality, resize, light, dressing, crowd, players, host, gags, post, truss, morph, world, get t() { return t; }, set view(v) { view = v; }, renderer } };
}
// ---------- Schnittstelle ----------
let stage = null; try { stage = build(); } catch (e) { console.warn('Die 3D-Bühne startet hier nicht:', e); body.classList.add('no-stage'); }
const none = () => {}, idle = { cues: {}, cut: none, sync: none, home: none, react: none, info: () => null }, on = stage || idle; let timers = [];
function endDemo() { if (!body.classList.contains('demo')) return; timers.forEach(clearTimeout); timers = []; body.classList.remove('demo'); document.getElementById('leave').hidden = true; Show.reset(); StageAudio.setMode('lobby'); body.dataset.phase = 'landing'; on.home(); dispatchEvent(new Event('demoend')); }
/* Kurze Vorführung für die Startseite, ganz ohne Server */
function preview() {
  if (!stage || body.classList.contains('demo')) return; body.classList.add('demo'); document.getElementById('leave').hidden = false; const later = (ms, fn) => timers.push(setTimeout(fn, ms)), players = [{ name: 'Silas' }, { name: 'Alex' }];
  const visit = (type, round) => { body.dataset.phase = 'guess'; on.cut({ phase: 'guess', code: 'VORSCHAU', round, question: { type }, players }); }, voice = StageAudio.recordings.host;
  Show.reset(); StageAudio.setMode('intro'); visit('estimate', 1); Show.say(voice[0]); later(4550, () => { Show.say(voice[1]); Show.play('clap'); }); later(7600, () => Show.shout(StageAudio.pickTake('crowd', 'lock'), 'talk'));
  later(13400, () => { StageAudio.setMode('guess'); Show.fx('sweep'); on.cues.streak?.(); on.cues.wall({ mode: 'title', top: 'Spiel 2', title: 'Wo liegt das denn?' }); visit('map', 2); Show.say(voice[2]); }); later(17600, () => { Show.fx('sweep'); on.cues.wall({ mode: 'title', top: 'Spiel 3', title: 'Ordnung muss sein' }); visit('sort', 3); Show.say(voice[3]); });
  later(22000, () => { on.react({}, {}, 0); Show.react('boo', voice[5], StageAudio.pickTake('crowd', 'bad'), 'boo'); }); later(29000, () => { Show.reset(); StageAudio.setMode('finished'); Show.fx('victory'); body.dataset.phase = 'finished'; on.cues.wall({ mode: 'title', color: 0, top: 'Gewonnen hat', title: 'Silas' }); on.cut({ phase: 'finished', round: 5, code: 'VORSCHAU', players: [{ name: 'Silas', score: 4 }, { name: 'Alex', score: 2 }] }); Show.play('clap'); Show.say(StageAudio.pickTake('host', 'final')); }); later(35500, endDemo);
}
addEventListener('keydown', e => { if (e.key === 'Escape') endDemo(); });
globalThis.director = { ...on, preview, endDemo }; on.home();
