/* Regie der 3D-Bühne: Kamera, Licht, Figuren und Publikum. main.mjs spricht sie über globalThis.director an. */
import { T, wool, light, makeWool, rig, caster, clamp, mix, smooth, sin, cos, abs, max, min, PI } from './wool.mjs';
import { Actor, buildPerson, buildCat, lookFor, RUDI, CAT_JOINTS } from './figures.mjs';
import { createCrowd } from './crowd.mjs';
import { buildFloor, buildSky, createAir, createWall, createDesks, createDressing, bulbs, SET_OF, WALL, DESK_X, DESK_Z } from './set.mjs';
import { createConfetti, createBeams, createTomatoes, createTrophy, createPlane, createHalos, LAND } from './fx.mjs';
import { level } from '../js/audio.mjs';
const calm = matchMedia('(prefers-reduced-motion: reduce)'), PLAYER_Y = .44, body = document.body;
/* Einstellungen: Standort, Blickpunkt, Öffnungswinkel, benötigte halbe Breite, Anhebung bei wenig Platz, Fahrt */
const SHOTS = {
  door: [[-1.2, 4.3, 16.6], [1.5, 3.3, 0], 32, 5, 0, .5], lobby: [[0, 4.2, 16.4], [0, 3.35, 0], 31, 6, -.3, .35], wide: [[0, 4.4, 16.8], [0, 3.15, 0], 30, 6.1, -.2, .3], hostWide: [[1.5, 3.1, 11.8], [0, 3.3, -1], 33, 3.8, -.75, .5],
  duel: [[0, 3.2, 13.6], [0, 2.7, .3], 30, 5.7, -.05, .25], high: [[6.2, 9.2, 13.4], [.2, 2.2, -.8], 31, 6, .1, .7], over0: [[-8.6, 3.9, 8.6], [.9, 2.8, -.8], 34, 4.6, 0, .6], over1: [[8.6, 3.9, 8.6], [-.9, 2.8, -.8], 34, 4.6, 0, .6],
  p0: [[-2.7, 2.75, 8.1], [-4.2, 2.25, 1], 27, 1.6, .1, .35], p1: [[2.7, 2.75, 8.1], [4.2, 2.25, 1], 27, 1.6, .1, .35], crowdL: [[.4, 3.1, 3.6], [-7.6, 3.5, -4.8], 36, 3, .4, .8], crowdR: [[-.4, 3.1, 3.6], [7.6, 3.5, -4.8], 36, 3, .4, .8], finale: [[0, 2.9, 12.4], [0, 3.3, 0], 33, 5.7, .3, 1],
};
function build() {
  const canvas = document.createElement('canvas'); canvas.id = 'set'; canvas.setAttribute('aria-hidden', 'true');
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance', stencil: false }); renderer.setClearColor(0x14213a, 1); renderer.autoClear = true; renderer.info.autoReset = false; body.prepend(canvas);
  const scene = new T.Scene(), shadows = new T.Scene(), camera = new T.PerspectiveCamera(30, 1, .3, 90); scene.matrixWorldAutoUpdate = true;
  light.uWool.value = makeWool(min(2, renderer.capabilities.getMaxAnisotropy()));
  const depth = new T.DepthTexture(1024, 1024, 1014); depth.compareFunction = 515; depth.minFilter = depth.magFilter = 1006; const target = new T.WebGLRenderTarget(1024, 1024, { depthTexture: depth, minFilter: 1003, magFilter: 1003, generateMipmaps: false }); light.uShadow.value = depth;
  const sun = new T.OrthographicCamera(-9.6, 9.6, 7.4, -5.4, 2, 34); sun.position.copy(light.uKeyDir.value).multiplyScalar(17); sun.lookAt(0, 1.2, 0); sun.updateMatrixWorld(); sun.updateProjectionMatrix(); light.uShadowM.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(sun.projectionMatrix).multiply(sun.matrixWorldInverse);
  const still = (geometry, options) => { const m = new T.Mesh(geometry, wool(options)); m.frustumCulled = false; scene.add(m); return m; };
  still(buildFloor()); const sky = still(buildSky(), { shadow: false, side: 2 }); sky.renderOrder = 5;
  const air = createAir(), wall = createWall(), desks = createDesks(), dressing = createDressing(scene, shadows), confetti = createConfetti(), beams = createBeams(), trophy = createTrophy(), plane = createPlane(); let crowd;
  scene.add(air.mesh, wall.mesh, wall.screen, desks.mesh, desks.cards[0].plate, desks.cards[1].plate, confetti.mesh, beams, createHalos(bulbs), trophy.mesh, plane.mesh); shadows.add(desks.shade, trophy.shade, plane.shade); crowd = createCrowd(innerWidth < 700 ? .8 : 1); scene.add(crowd.group);
  // Von vorn nach hinten zeichnen, damit verdeckte Pixel gar nicht erst berechnet werden
  const order = (list, n) => list.forEach(m => { m.renderOrder = n; }); order([wall.mesh, wall.screen], 2); crowd.group.traverse(m => { m.renderOrder = 3; }); scene.children[0].renderOrder = 4; air.mesh.renderOrder = 4;
  // Die Karte verdeckt das Bild ohnehin. Ein unsichtbares Rechteck ganz vorn spart der Grafikkarte diese Pixel.
  const maskBox = { value: new T.Vector3(0, 0, 0) }, maskSize = { value: new T.Vector2() }, mask = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: { box: maskBox, size: maskSize }, colorWrite: false, depthTest: false, vertexShader: 'uniform vec3 box;uniform vec2 size;void main(){gl_Position=vec4(box.xy+position.xy*size,-1.,1.);}', fragmentShader: 'void main(){gl_FragColor=vec4(0.);}' })); mask.frustumCulled = false; mask.renderOrder = -99; mask.visible = false; scene.add(mask);
  // ---------- Besetzung ----------
  const names = [null, null], looks = [lookFor('Rot', 0), lookFor('Blau', 1)], players = looks.map((l, i) => { const a = new Actor(buildPerson(l)); a.desk = true; a.group.position.set(i ? DESK_X : -DESK_X, PLAYER_Y, DESK_Z); a.group.rotation.y = i ? -.2 : .2; return a; }), host = new Actor(buildPerson(RUDI)); host.group.position.set(0, .37, -.75);
  for (const a of [...players, host]) { scene.add(a.group); shadows.add(a.caster); }
  const catRig = rig(CAT_JOINTS), cat = new T.Mesh(buildCat(), wool({ rig: catRig.out, shadow: false })); cat.position.set(2.7, WALL.y + WALL.h / 2 + .64, WALL.z + .02); cat.scale.setScalar(.92); cat.frustumCulled = false; scene.add(cat); let catAt = -9, catBlink = 2;
  // Moment, in dem etwas trifft
  const tomatoes = createTomatoes((who, miss, side, t) => { if (!miss) { players[who].jolt = t; players[who].joltSide = side; shake = max(shake, .5); } else catAt = t; globalThis.Show?.fx('splat'); }); for (const s of tomatoes.sets) { scene.add(s.mesh); shadows.add(s.shade); }
  let t = 0, last = 0, shake = 0, shot = 'door', shotAt = 0, fromCam = null, glide = 0, tours = null, focus = null, moodUntil = 0, tense = false, won = null, intro = null, flash = [-9, -9], hue = [0, 0], view = { top: 0, bottom: 1, card: null, at: 0 }, narrow = 0, centre = 0, zoom = 1, ready = 0, roster = [];
  const eye = new T.Vector3(...SHOTS.door[0]), aim = new T.Vector3(...SHOTS.door[1]), wantEye = new T.Vector3(), wantAim = new T.Vector3(), roll = { v: 0 }; let fov = 32, half = 5;
  // ---------- Kamera ----------
  function go(name, seconds = 1.2) { if (!SHOTS[name] || intro && name !== 'intro') return; if (name === shot && !fromCam) return; const far = new T.Vector3(...SHOTS[name][0]).distanceTo(eye), jump = seconds < .75 || calm.matches || /^crowd/.test(name) || /^crowd/.test(shot) || far > 13; fromCam = jump ? null : { eye: eye.clone(), aim: aim.clone(), fov, half }; glide = seconds; shot = name; shotAt = t; }
  function frameCamera(dt) {
    const [p, a, f, w, lift, drift] = SHOTS[shot], age = t - shotAt, q = calm.matches ? 0 : drift, move = min(age, 14) / 14;
    wantEye.set(p[0] + sin(t * .21) * q * .8 - Math.sign(p[0]) * move * q * 1.6, p[1] + sin(t * .17 + 1) * q * .28, p[2] - move * q * 1.8); wantAim.set(a[0] + sin(t * .19 + 2) * q * .12, a[1], a[2]);
    if (won !== null && shot === 'finale') { wantAim.x += won === 0 ? -2.1 : won === 1 ? 2.1 : 0; wantEye.x += won === 0 ? -1.4 : won === 1 ? 1.4 : 0; }
    let goalFov = f, goalHalf = w; if (fromCam) { const u = clamp(age / glide), k = u * u * u * (u * (u * 6 - 15) + 10); wantEye.lerpVectors(fromCam.eye, wantEye, k); wantAim.lerpVectors(fromCam.aim, wantAim, k); goalFov = mix(fromCam.fov, f, k); goalHalf = mix(fromCam.half, w, k); if (u >= 1) fromCam = null; }
    fov = goalFov; half = goalHalf; eye.copy(wantEye); aim.copy(wantAim);
    // Freier Streifen zwischen Kopfzeile und Karte: Bild dorthin schieben und passend verkleinern
    const vh = innerHeight, room = clamp((view.bottom - view.top) / vh, .12, 1), tight = smooth(.74, .32, room), s = 1 - Math.exp(-dt * 5.2), first = ready < 3; narrow = first ? tight : mix(narrow, tight, s); centre = first ? 1 - (view.top + view.bottom) / vh : mix(centre, 1 - (view.top + view.bottom) / vh, s); const z = clamp(room / .8, .56, 1); zoom = first ? z : mix(zoom, z, s); aim.y += lift * narrow;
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
    const a = t - intro.from, sfx = (key, at) => { if (a >= at && !intro.done[key]) { intro.done[key] = true; if (a < at + .5) globalThis.Show?.fx(key); } }; plane.update(a); sfx('fly', .05); sfx('crash', plane.crash - .02); sfx('chute', 3.7); roll.v = 0; const V = (x, y, z, X, Y, Z, f, r = 0) => { eye.set(x, y, z); aim.set(X, Y, Z); fov = f; half = 1; roll.v = r; };
    if (a >= plane.crash && !intro.hit) { intro.hit = true; if (a < plane.crash + .5) { shake = 2.4; crowd.mood('gasp', 1.5, t); players.forEach(p => { p.jolt = t; }); catAt = t; } }
    if (a >= LAND && !intro.landed) { intro.landed = true; if (a < LAND + .6) { host.gesture('cheer', 2, t); crowd.mood('cheer', 5, t); confetti.fire(t, 8); shake = .8; } }
    const [x, y, z] = plane.place; host.group.visible = a > 3.5;
    if (a < 1.7) V(x * .72 - 3.4, 5.6 + a * .5, 9.5 - a * 1.2, x + 1.2, y - .3, z, 38, -.1 + a * .1); else if (a < plane.crash) { const u = (a - 1.7) / (plane.crash - 1.7); V(-7.4 + u * 1.4, 2.4, 10.4 - u * 1.2, mix(x, 0, u * u), mix(y, 3.2, u), mix(z, -1.4, u), 40, .07); } else if (a < 3.9) { const q = a - plane.crash; V(-5.6 + q * .9, 2.5, 9.6 + q * 1.2, .3, 3.4 + q * .5, -1.6, 42, .05); }
    else if (a < LAND + .7) { const h = plane.hostY(a), u = smooth(LAND - 1, LAND + .6, a); V(mix(2.7, 1.3, u), mix(max(1.2, h - .6), 2.2, u), mix(8, 7.4, u), plane.hostX(a) * .8, mix(h + 2.7, 2.3, u), -.75, 38, -.05 * (1 - u)); } else if (a < 9) { const u = (a - LAND - .7) / 1.9; V(-1.2 - u * 1.2, 3.3, 3.4, -8.2 + u * 2.6, 3.9, -5.2, 40); } else if (a < 11) { const u = (a - 9) / 2; V(-2.4 - u * .5, 2.55, 7.6 - u * .5, -4.2, 2.3, 1, 29); if (!intro.p0) { intro.p0 = true; players[0].play('win', t); } } else if (a < 13) { const u = (a - 11) / 2; V(2.4 + u * .5, 2.55, 7.6 - u * .5, 4.2, 2.3, 1, 29); if (!intro.p1) { intro.p1 = true; players[1].play('win', t); players[0].play('idle', t); } } else { const u = smooth(13, 15.6, a); V(mix(3.2, 0, u), mix(6.8, 4.3, u), mix(9, 16.6, u), 0, mix(4.6, 3.2, u), -1, 31); half = mix(1, 6, u); if (!intro.w) { intro.w = true; crowd.wave(t); players.forEach(p => p.play('idle', t)); } }
    card3(a > 9.15 && a < 10.9 ? `<small>Pult Rot</small><b>${safe(roster[0]?.name || 'Rot')}</b>` : a > 11.15 && a < 12.9 ? `<small>Pult Blau</small><b>${safe(roster[1]?.name || 'Blau')}</b>` : a > 7.2 && a < 8.8 ? '<small>Das beste Publikum der Welt</small><b>Leider nicht da. Dafür die hier!</b>' : '', a > 11 ? 'side1' : a > 9 ? 'side0' : 'crowd');
    if (intro.short && a > intro.short) endIntro(); else if (a > 17) endIntro();
  }
  function endIntro() { if (!intro) return; intro = null; plane.mesh.visible = plane.shade.visible = false; host.group.visible = true; roll.v = 0; card3(''); players.forEach(p => p.play('idle', t)); fromCam = null; shot = 'none'; go('wide', .1); shotAt = t; }
  // ---------- Kommandos ----------
  const cues = {
    raise(o) { if (!o || typeof o !== 'object') return; const c = o.card, old = view.card; if (!c || !old || abs(c.top - old.top) + abs(c.left - old.left) + abs(c.bottom - old.bottom) + abs(c.right - old.right) > 1) view.at = performance.now(); view = { ...o, at: view.at }; },
    setPlayers(list) { roster = list; [0, 1].forEach(i => { const p = list[i]; cast(i, p?.name ?? null); if (p && desks.cards[i].score !== undefined && desks.cards[i].score !== p.score) desks.pop(i, t); desks.cards[i].score = p?.score; desks.cards[i].draw(p); }); },
    lobby() { endIntro(); won = null; focus = null; tense = false; tours = null; trophy.hide(); confetti.stop(); tomatoes.clear(); players.forEach(p => p.play('idle', t)); dressing.show('mix', t, ready < 3); go('lobby', 1.6); body.classList.remove('prize'); }, wall(o) { wall.set(o, t); },
    cut(name, seconds) { tours = null; go(name, seconds); }, tour(list) { tours = { list, i: 0, next: t + 9 }; }, hostAct(kind, sec) { host.gesture(kind, sec, t); }, act(i, name) { if (name === 'locked' && t - players[i].press < .5) return void setTimeout(() => players[i].play('locked', t), 420); players[i].play(name, t); }, actAll(name) { players.forEach(p => p.play(name, t)); }, press(i) { players[i].press = t; desks.press(i, t); },
    flash(i, sec = 1.2) { flash[i] = t + sec; }, focus(i) { focus = i ?? null; crowd.look(i === null || i === undefined ? 0 : i ? .3 : -.3, i === null || i === undefined ? 0 : 1); }, mood(kind, sec) { crowd.mood(kind, sec, t); tense = kind === 'tense'; moodUntil = t + (sec || 0); if (kind === 'cheer' && sec > 5) crowd.wave(t + 1.2); },
    tomatoes(who, count, sec) { tomatoes.throw(who, count, sec, t, crowd.seats.filter(s => s.row < 4)); }, clean() { tomatoes.clear(); won = null; confetti.stop(); trophy.hide(); body.classList.remove('prize'); }, flyIn(elapsed = 0) { if (calm.matches || elapsed > 15) return; intro = { from: t - elapsed, done: {} }; },
    winner(i) { endIntro(); tours = null; focus = i ?? null; won = i ?? -1; dressing.show('mix', t); body.classList.add('prize'); shot = 'none'; go('finale', .1); confetti.fire(t, 14); if (i === 0 || i === 1) { trophy.show(i ? 2.3 : -2.3, t); players[i].play('win', t); players[1 - i].play('sad', t); } else players.forEach(p => p.play('win', t)); crowd.wave(t + .8); },
    pickSpeaker() { applyCamera(); const vh = innerHeight, s = crowd.pick(camera, { top: 1 - view.top / vh * 2, bottom: 1 - view.bottom / vh * 2 }), p = s && crowd.point(camera, innerWidth, innerHeight); return s ? { pan: p ? clamp((p.x / innerWidth - .5) * 1.5, -.85, .85) : s.side * .5 } : null; }, speakerPoint: () => crowd.point(camera, innerWidth, innerHeight),
  };
  // ---------- Gesichter für die Anzeigetafel ----------
  const booth = new T.Scene(), boothCam = new T.PerspectiveCamera(24, 1, .1, 30), shotRT = new T.WebGLRenderTarget(256, 256, { samples: 4 }), queue = []; boothCam.position.set(0, 2.05, 5.1); boothCam.lookAt(0, 1.82, 0); boothCam.updateMatrixWorld();
  function portrait(i) {
    const a = new Actor(players[i].group.geometry, { shadow: false }); for (let n = 0; n < 40; n++) a.update(1 + n * .01, .05, false); a.group.rotation.y = i ? -.22 : .22; booth.add(a.group); const color = renderer.getClearColor(new T.Color()); renderer.setClearColor(0, 0); renderer.setRenderTarget(shotRT); renderer.clear(); renderer.render(booth, boothCam); const px = new Uint8Array(256 * 256 * 4); renderer.readRenderTargetPixels(shotRT, 0, 0, 256, 256, px); renderer.setRenderTarget(null); renderer.setClearColor(color, 1); booth.remove(a.group);
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), img = g.createImageData(256, 256); for (let y = 0; y < 256; y++) img.data.set(px.subarray((255 - y) * 1024, (256 - y) * 1024), y * 1024); g.putImageData(img, 0, 0); c.toBlob(b => { if (!b) return; const old = faces[i]; faces[i] = URL.createObjectURL(b); document.documentElement.style.setProperty('--face' + i, `url(${faces[i]})`); if (old) setTimeout(() => URL.revokeObjectURL(old), 4000); });
  }
  const faces = []; queue.push(0, 1);
  /* Beide Pulte sollen auf einen Blick verschieden aussehen, egal wie die Namen fallen. */
  const twins = (a, b) => a.style === b.style || a.skin === b.skin && a.hair === b.hair;
  function cast(i, name) { if (names[i] === name) return; names[i] = name; let n = 0; do looks[i] = lookFor((name || (i ? 'Blau' : 'Rot')) + '~'.repeat(n), i); while (twins(looks[0], looks[1]) && ++n < 20); players[i].swap(buildPerson(looks[i])); queue.push(i); }
  // ---------- Bild für Bild ----------
  const quality = { dpr: 1, scale: 1, low: .55, slow: 0, good: 0, bad: 0 }; let width = 0, height = 0;
  function resize() { quality.dpr = min(devicePixelRatio || 1, 1.5); const s = max(.6, quality.dpr * quality.scale); if (width === innerWidth && height === innerHeight && quality.used === s) return; width = innerWidth; height = innerHeight; quality.used = s; renderer.setPixelRatio(s); renderer.setSize(width, height, false); } addEventListener('resize', resize); resize();
  /* Hält die Bildrate: Wird es zäh, sinkt zuerst die Auflösung der Bühne. Karten und Text bleiben immer scharf. */
  function govern(ms) { if (ms > 120 || document.hidden) return; quality.slow = mix(quality.slow || 16, ms, .05); if (ready < 90) return; if (quality.slow > 18.2) { quality.good = 0; if (++quality.bad > 40 && quality.scale > quality.low) { quality.bad = 0; quality.limit = quality.scale; quality.scale = max(quality.low, quality.scale * .86); resize(); } } else { quality.bad = 0; if (quality.slow < 17.4 && ++quality.good > 900 && quality.scale < 1 && quality.scale * 1.16 < (quality.limit ?? 2)) { quality.good = 0; quality.scale = min(1, quality.scale * 1.16); resize(); } } }
  let beat = 16, seenAt = 0, odd = false; const spot = light.uSpot.value, wantSpot = new T.Vector3();
  function frame(now) {
    requestAnimationFrame(frame);
    // Bei Bildschirmen über 180 Hz reicht jedes zweite Bild. Das spart Strom und Lüfter.
    beat = mix(beat, min(40, now - seenAt), .05); seenAt = now; if (beat < 5.5 && (odd = !odd)) return;
    const ms = now - last; last = now; const dt = min(.05, ms / 1000); if (!(ms > 0)) return; govern(ms); t += dt; light.uTime.value = t; const rest = calm.matches;
    if (tours && t > tours.next && !intro) { tours.i = (tours.i + 1) % tours.list.length; const n = tours.list[tours.i]; tours.next = t + 10; go(n, 3.6); }
    // Licht
    const dark = tense && t < moodUntil, base = won !== null ? .55 : .5; wantSpot.set(...[0, 'h', 1].map(k => focus === null ? dark ? k === 'h' ? .5 : .95 : base : k === focus ? 1.25 : k === 'h' ? .42 : .14)); if (intro) wantSpot.set(.7, .8, .7); spot.lerp(wantSpot, 1 - Math.exp(-dt * 6)); const house = dark ? .56 : focus !== null ? .8 : 1; light.uHouse.value += (house - light.uHouse.value) * (1 - Math.exp(-dt * 3)); light.uFlash.value.set(...[0, 1].map(i => { hue[i] += ((t < flash[i] ? .62 + .38 * sin(t * 13) : 0) - hue[i]) * (1 - Math.exp(-dt * 14)); return hue[i]; })); light.uChase.value = rest ? 0 : 1;
    // Schauspiel
    const speaking = body.dataset.speaking === 'host'; host.talk = mix(host.talk, speaking ? clamp(level() * 1.25) : 0, 1 - Math.exp(-dt * 26)); const demoTalk = body.classList.contains('demo') && globalThis.StageAudio?.speaking?.(); if (demoTalk) host.talk = .5 + .5 * sin(t * 17);
    const look = focus === 0 ? -1 : focus === 1 ? 1 : 0; host.gaze[0] = mix(host.gaze[0], look * .9, 1 - Math.exp(-dt * 5)); host.look[0] = look * .5; players.forEach((p, i) => { const other = focus !== null && focus !== i ? (i ? -1 : 1) : speaking && sin(t * .7 + i * 2) > .1 ? (i ? -.6 : .6) : 0; p.gaze[0] = mix(p.gaze[0], other * 1.25, 1 - Math.exp(-dt * 4)); p.look[0] = other * .8; });
    if (intro) { const a = t - intro.from; host.group.position.set(a > 3.5 && a < LAND ? plane.hostX(a) : 0, a > 3.5 && a < LAND ? plane.hostY(a) : .37, -.75); if (a > 3.5 && a < LAND) host.act = 'cheer'; else if (host.act === 'cheer') host.act = 'idle'; } else { if (host.act === 'cheer') host.act = 'idle'; host.group.position.set(0, .37, -.75); }
    for (const a of players) a.update(t, dt, rest); host.update(t, dt, rest); catUpdate(dt); desks.update(t); wall.update(t); if (wall.mode === 'picture' && (ready & 7) === 0) wall.refresh(); air.update(rest ? 0 : t); dressing.update(rest ? 60 : t, dt, light); crowd.update(t, dt, crowdTalks()); confetti.update(t); trophy.update(t); tomatoes.update(t, players);
    if (intro) playIntro(dt); frameWhenFree(dt); applyCamera();
    // Verdeckte Pixel
    const c = view.card; mask.visible = Boolean(c && !intro && now - view.at > 700); if (mask.visible) { const pad = 26, l = c.left + pad, r2 = c.right - pad, tp = c.top + pad, bt = min(innerHeight + 40, c.bottom - pad); maskBox.value.set((l + r2) / innerWidth - 1, 1 - (tp + bt) / innerHeight, 0); maskSize.value.set((r2 - l) / innerWidth, (bt - tp) / innerHeight); if (r2 < l || bt < tp) mask.visible = false; }
    renderer.info.reset(); if (quality.scale > .75 || ready & 1) { shadows.updateMatrixWorld(); scene.updateMatrixWorld(); renderer.setRenderTarget(target); renderer.render(shadows, sun); renderer.setRenderTarget(null); } renderer.render(scene, camera); if (queue.length && ready > 2) portrait(queue.shift()); if (++ready === 2) { body.classList.add('stage-ready'); dispatchEvent(new Event('stageready')); }
  }
  function frameWhenFree(dt) { if (!intro) return frameCamera(dt); if (shake > .01) { shake *= Math.exp(-dt * 5); aim.x += sin(t * 71) * shake * .1; aim.y += cos(t * 83) * shake * .12; } centre = mix(centre, 0, .3); zoom = mix(zoom, 1, .3); }
  const callBox = document.getElementById('call'), strip = document.getElementById('crowdStrip'), crowdTalks = () => callBox && !callBox.hidden || body.classList.contains('demo') && strip && !strip.hidden;
  function catUpdate(dt) { const p = catRig.pose, a = t - catAt, hop = a < .7 ? sin(a / .7 * PI) : 0; catBlink -= dt; if (catBlink < 0) catBlink = 2 + Math.random() * 4; p[10] = hop * .5; p[9 + 7] = 1 + sin(t * 1.7) * .012 + hop * .16; p[2 * 9 + 4] = sin(t * .31) * .45 + (focus === 0 ? -.35 : focus === 1 ? .35 : 0); p[2 * 9 + 5] = sin(t * .47) * .1; p[2 * 9 + 3] = .1 + sin(t * .4) * .06; p[3 * 9 + 7] = catBlink < .15 || sin(t * .13) > .86 ? .08 : 1; p[6 * 9 + 4] = sin(t * 1.3) * .32 + (a < 1.4 ? sin(a * 22) * .4 : 0); p[4 * 9 + 3] = sin(t * .23) > .8 ? sin(t * 6) * .35 - .3 : 0; catRig.solve(); }
  // ---------- Anschluss an den Spielablauf ----------
  function people(s) { if (s?.players && !names.some((n, i) => n === s.players[i]?.name) || s?.players) s.players.forEach((p, i) => { if (p?.name) cast(i, p.name); }); }
  const setFor = s => s.phase === 'lobby' || s.phase === 'finished' || s.entrance ? 'mix' : SET_OF[s.type || s.question?.type || s.announce?.type || s.desk?.kind || s.result?.type] || 'mix';
  function sync(s) { if (intro && !s.entrance && !body.classList.contains('demo')) endIntro(); people(s); dressing.show(setFor(s), t, ready < 3); }
  function cut(s) { sync(s); if (body.classList.contains('demo')) { if (s.phase === 'finished') { const [a, b] = s.players; cues.setPlayers(s.players.map(p => ({ ...p, need: 0, wins: 0 }))); cues.winner(a.score === b.score ? null : a.score > b.score ? 0 : 1); } else if (s.round === 1) { cues.setPlayers(s.players.map(p => ({ ...p, score: 0 }))); cues.flyIn(0); } else { endIntro(); go(s.round % 2 ? 'over1' : 'over0', .1); tours = { list: ['wide', 'high', 'hostWide', 'p1'], i: -1, next: t + 1.6 }; } } }
  function home() { endIntro(); won = null; view = { top: 0, bottom: innerHeight, card: null, at: 0 }; cues.setPlayers([]); cues.lobby(); wall.set({ mode: 'logo' }, t); shot = 'none'; go(innerWidth > 820 ? 'door' : 'wide', .1); }
  function react(result, s, bad) { if (bad >= 0) { cues.tomatoes([bad], 26, 3.6); players[bad].play('hit', t); cues.mood('rage', 6); tours = null; go('p' + bad, .4); } }
  requestAnimationFrame(frame); return { cues, cut, sync, home, react, info: () => ({ dpr: quality.used, scale: quality.scale, ms: quality.slow, calls: renderer.info.render.calls, tris: renderer.info.render.triangles, set: dressing.id, shot }), debug: { go, scene, shadows, quality, resize, light, dressing, crowd, players, host, get t() { return t; }, set view(v) { view = v; }, renderer } };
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
  later(13400, () => { StageAudio.setMode('guess'); Show.fx('sweep'); on.cues.wall({ mode: 'title', top: 'Spiel 2', title: 'Wo liegt das denn?' }); visit('map', 2); Show.say(voice[2]); }); later(17600, () => { Show.fx('sweep'); on.cues.wall({ mode: 'title', top: 'Spiel 3', title: 'Ordnung muss sein' }); visit('sort', 3); Show.say(voice[3]); });
  later(22000, () => { on.react({}, {}, 0); Show.react('boo', voice[5], StageAudio.pickTake('crowd', 'bad'), 'boo'); }); later(29000, () => { Show.reset(); StageAudio.setMode('finished'); Show.fx('victory'); body.dataset.phase = 'finished'; on.cues.wall({ mode: 'title', color: 0, top: 'Gewonnen hat', title: 'Silas' }); on.cut({ phase: 'finished', round: 5, code: 'VORSCHAU', players: [{ name: 'Silas', score: 4 }, { name: 'Alex', score: 2 }] }); Show.play('clap'); Show.say(StageAudio.pickTake('host', 'final')); }); later(35500, endDemo);
}
addEventListener('keydown', e => { if (e.key === 'Escape') endDemo(); });
globalThis.director = { ...on, preview, endDemo }; on.home();
