/* Kulisse: der gemeinsame Tisch, die LED-Wand mit Punktestand, das 3D-Logo und der Maßband-Ring. */
import * as T from '../vendor/three.min.js';
import { LOGO } from './logo-shape.mjs';
export const RED = '#ff3d57', BLUE = '#2e9bff', GOLD = '#ffc42e', INK = '#1b0f3d', SLOGAN = 'Knapp daneben gewinnt.', TAU = Math.PI * 2;
export const canvasOf = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
export const textureOf = c => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
export const std = (color, roughness = .5, metalness = 0, more = {}) => new T.MeshStandardMaterial({ color, roughness, metalness, ...more });
export const glow = (color, k = 1.5) => new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(k) });
/* Schrift wie in der Oberfläche: Anybody, breit und eng gesetzt. */
export function type(g, size, { weight = 900, wide = true, spacing = wide ? -.035 : -.01 } = {}) { g.font = `${weight} ${size}px Anybody, sans-serif`; try { g.fontStretch = wide ? 'expanded' : 'semi-condensed'; g.letterSpacing = (size * spacing).toFixed(1) + 'px'; } catch {} g.textAlign = 'center'; g.textBaseline = 'middle'; }
/* Text mit hartem Schatten wie das Logo. Zu lange Zeilen werden kleiner gesetzt. */
export function lettering(g, text, x, y, size, color, max, options = {}) { type(g, size, options); const w = g.measureText(text).width; if (w > max) { size = Math.floor(size * max / w); type(g, size, options); } const d = options.shadow ?? size * .05; if (d) { g.fillStyle = 'rgba(15,8,44,.72)'; g.fillText(text, x, y + d); } g.fillStyle = color; g.fillText(text, x, y); return size; }
/* Maßband: Skala oben, Ziffern alle zehn Striche. */
export function tape(g, x, y, w, h, step = 12, start = 0) { const l = g.createLinearGradient(0, y, 0, y + h); l.addColorStop(0, '#ffd35c'); l.addColorStop(1, '#ffbe1c'); g.fillStyle = l; g.fillRect(x, y, w, h); g.fillStyle = INK; for (let i = 0; i * step < w; i++) g.fillRect(x + i * step, y, i % 5 ? step * .1 : step * .2, h * (i % 10 === 0 ? .4 : i % 5 === 0 ? .3 : .19)); type(g, h * .27, { weight: 800, wide: false }); for (let i = 10; i * step < w - step; i += 10) g.fillText(String(start + i / 10), x + i * step + h * .2, y + h * .33); }

const oval = (a, b, n = 72) => { const s = new T.Shape(); for (let i = 0; i <= n; i++) { const t = i / n * TAU, e = 2.35, c = Math.cos(t), d = Math.sin(t), k = Math.pow(Math.pow(Math.abs(c), e) + Math.pow(Math.abs(d), e), -1 / e); i ? s.lineTo(c * k * a, d * k * b) : s.moveTo(c * k * a, d * k * b); } return s; };
const slab = (shape, depth, bevel = .012) => { const g = new T.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2 }); g.rotateX(-Math.PI / 2); return g; };
const block = (w, h, d, b = .012) => { const s = new T.Shape(), x = w / 2 - b, y = h / 2 - b; s.moveTo(-x, -y); s.lineTo(x, -y); s.lineTo(x, y); s.lineTo(-x, y); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: d - 2 * b, bevelSize: b, bevelThickness: b, bevelSegments: 1 }); g.translate(0, 0, -d / 2 + b); return g; };
const adder = group => (geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, parent = group) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = m.receiveShadow = !m.material.isMeshBasicMaterial; parent.add(m); return m; };

/* ---------- Tisch: Rot sitzt links, Blau rechts, Rudi steht dahinter ---------- */
export const SIDE = [{ s: -1, color: RED, deep: '#8f1131' }, { s: 1, color: BLUE, deep: '#0d458f' }], TOP = .96;
export function makeTable() {
  const root = new T.Group(), add = adder(root), steel = std('#cfcbe0', .22, .9), white = std('#a096bf', .55, 0, { envMapIntensity: .5 }), dark = std('#1d1346', .35, .35);
  add(slab(oval(1.02, .56), .045), white, 0, TOP, 0); add(slab(oval(.8, .36), .012, 0), std('#2b1874', .4, .1), 0, TOP + .052, 0);
  { const p = oval(1.036, .576, 144).getPoints(), pos = [], uv = [], ix = [], len = [0]; for (let i = 1; i < p.length; i++) len.push(len[i - 1] + p[i].distanceTo(p[i - 1])); p.forEach((q, i) => { for (const y of [0, .06]) { pos.push(q.x, y, -q.y); uv.push(len[i] / len.at(-1), y ? 1 : 0); } if (i) { const a = i * 2 - 2; ix.push(a, a + 2, a + 3, a, a + 3, a + 1); } });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); const c = canvasOf(4096, 64); root.userData.band = () => { tape(c.getContext('2d'), 0, 0, 4096, 64, 16); tex.needsUpdate = true; }; const tex = textureOf(c); root.userData.band(); add(g, std('#ffffff', .5, 0, { map: tex, emissiveMap: tex, emissive: '#ffffff', emissiveIntensity: .35, side: T.DoubleSide }), 0, TOP - .008, 0); }
  const under = glow('#8f6bff', 1.3); add(new T.TorusGeometry(.5, .01, 8, 80), under, 0, TOP - .05, 0, Math.PI / 2).scale.set(1.75, .95, 1); add(new T.TorusGeometry(.115, .008, 8, 40), under, 0, .72, 0, Math.PI / 2);
  const sides = SIDE.map(({ s, color }) => {
    const K = new T.Group(); K.position.set(s * .63, TOP + .055, 0); K.rotation.y = s * Math.PI / 2; root.add(K);
    const w = new T.Shape(); w.moveTo(-.12, 0); w.lineTo(.13, 0); w.lineTo(-.075, .15); w.lineTo(-.12, .15); w.closePath(); const g = new T.ExtrudeGeometry(w, { depth: .4, bevelSize: .008, bevelThickness: .008, bevelSegments: 2 }); g.translate(0, 0, -.2); g.rotateY(-Math.PI / 2); add(g, dark, 0, 0, 0, 0, 0, 0, K);
    const desk = canvasOf(512, 300), deskTex = textureOf(desk); add(new T.PlaneGeometry(.34, .2), new T.MeshBasicMaterial({ map: deskTex }), 0, .083, .036, -.94, 0, 0, K);
    add(new T.BoxGeometry(.36, .008, .01), glow(color, 1.8), 0, .155, -.1, 0, 0, 0, K);
    add(block(.24, .03, .22, .008), steel, s * 1.09, TOP - .02, 0); add(new T.CylinderGeometry(.088, .096, .04, 20), dark, s * 1.12, TOP + .015, 0); const edgeMat = glow(color, 1.8); add(new T.CylinderGeometry(.092, .092, .012, 20), edgeMat, s * 1.12, TOP + .038, 0);
    const domeMat = std(color, .25, 0, { flatShading: true, emissive: color, emissiveIntensity: .4 }), dome = add(new T.SphereGeometry(.07, 16, 8, 0, TAU, 0, Math.PI / 2), domeMat, s * 1.12, TOP + .043, 0); dome.scale.y = .72;
    const front = canvasOf(640, 488), frontTex = textureOf(front); add(block(.46, .36, .05), dark, s * .235, .74, .44, -.08); add(new T.PlaneGeometry(.42, .32), new T.MeshBasicMaterial({ map: frontTex }), s * .235, .74, .468, -.08);
    return { desk, deskTex, front, frontTex, dome, domeMat, edgeMat, lit: 0, pressed: 0, data: null };
  });
  add(block(.52, .07, .2), dark, 0, TOP + .09, -.36, .16); add(new T.BoxGeometry(.48, .012, .16), white, 0, TOP + .13, -.355, .16);
  add(new T.LatheGeometry([[.05, .94], [.17, .9], [.12, .74], [.085, .55], [.1, .36], [.16, .24], [.17, .2], [0, .2]].map(p => new T.Vector2(...p)), 10), std('#efeaf9', .35, 0, { flatShading: true }));
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + .3, c = new T.CatmullRomCurve3([[.08, .3], [.24, .27], [.42, .14], [.56, .02]].map(([r, y]) => new T.Vector3(Math.sin(a) * r, y, Math.cos(a) * r))); add(new T.TubeGeometry(c, 14, .027, 8), steel); add(new T.CylinderGeometry(.045, .055, .025, 12), dark, Math.sin(a) * .57, .012, Math.cos(a) * .57); }
  const paint = i => {
    const p = sides[i], d = p.data, { color, deep } = SIDE[i]; let g = p.front.getContext('2d'), W = 640, H = 488, l = g.createLinearGradient(0, 0, 0, H); l.addColorStop(0, color); l.addColorStop(1, deep); g.fillStyle = l; g.fillRect(0, 0, W, H);
    lettering(g, d?.name || 'Frei', W / 2, 84, 96, '#ffffff', 590, { weight: 800, shadow: 0 }); if (d) lettering(g, String(d.score ?? 0), W / 2, 316, 310, '#ffffff', 590, { shadow: 12 }); p.frontTex.needsUpdate = true;
    g = p.desk.getContext('2d'); W = 512; H = 300; g.fillStyle = d?.locked ? GOLD : l; g.fillRect(0, 0, W, H); const ink = d?.locked ? INK : '#ffffff'; lettering(g, d ? d.name : 'Frei', W / 2, d ? 104 : 150, 110, ink, 470, { shadow: 0 }); if (d) lettering(g, d.locked ? 'Eingeloggt' : d.score + (d.score === 1 ? ' Punkt' : ' Punkte'), W / 2, 218, 66, ink, 470, { weight: 700, wide: false, shadow: 0 }); p.deskTex.needsUpdate = true;
  };
  return { root, sides, paint };
}
/* Hocker: SEAT_TOP ist die Höhe, auf der eine Figur in der Haltung SIT aufsitzt. Das Polster ist vorn abgerundet, dort liegen die Oberschenkel auf. */
export const SEAT_TOP = .645;
export function makeStool(color) {
  const root = new T.Group(), add = adder(root), steel = std('#cfcbe0', .24, .9), y = SEAT_TOP;
  add(new T.LatheGeometry([[0, 0], [.1, -.002], [.145, -.014], [.17, -.036], [.176, -.06], [.165, -.076], [0, -.076]].map(p => new T.Vector2(...p)).reverse(), 14), std('#a99fcb', .8, 0, { flatShading: true }), 0, y, -.045).scale.set(1, 1, 1.02); add(new T.TorusGeometry(.168, .012, 8, 28), glow(color, 1.7), 0, y - .084, -.045, Math.PI / 2); add(new T.CylinderGeometry(.13, .06, .06, 14), std('#1d1346', .4, .3), 0, y - .122, -.045);
  add(new T.CylinderGeometry(.027, .027, y - .16, 12), steel, 0, (y - .16) / 2 + .03, -.045); add(new T.CylinderGeometry(.045, .2, .035, 24), std('#1d1346', .35, .4), 0, .032, -.045); add(new T.TorusGeometry(.198, .01, 7, 30), steel, 0, .018, -.045, Math.PI / 2);
  add(new T.TorusGeometry(.15, .011, 7, 26), steel, 0, .24, -.045, Math.PI / 2); for (const a of [0, 1, 2]) { const m = add(new T.CylinderGeometry(.008, .008, .15, 6), steel, Math.sin(a * TAU / 3) * .075, .24, Math.cos(a * TAU / 3) * .075 - .045, Math.PI / 2); m.rotation.set(Math.PI / 2, 0, -a * TAU / 3); } return root;
}

/* ---------- 3D-Logo ---------- */
export function makeLogo() {
  const root = new T.Group(), add = adder(root), face = std('#c98a12', .4, .1, { emissive: GOLD, emissiveIntensity: .74 }), flank = std('#c47d05', .45, .3, { emissive: '#7a3a00', emissiveIntensity: .35 }), back = std('#1b0f3d', .5, .2), LEAD = .82, first = LOGO[0].w;
  const center = first / 2; LOGO.forEach((line, i) => line.glyphs.forEach(cmds => {
    const path = new T.ShapePath(); for (const [op, ...a] of cmds) op === 'M' ? path.moveTo(...a) : op === 'L' ? path.lineTo(...a) : op === 'Q' ? path.quadraticCurveTo(...a) : path.bezierCurveTo(...a);
    const shapes = path.toShapes(false).concat(), solid = shapes.length ? shapes : path.toShapes(true), x = -center, y = .08 - i * LEAD;
    const front = add(new T.ExtrudeGeometry(solid, { depth: .2, bevelSize: .012, bevelThickness: .02, bevelSegments: 2, curveSegments: 6 }), [face, flank], x, y, 0); front.castShadow = false;
    const plate = add(new T.ExtrudeGeometry(solid, { depth: .05, bevelSize: .045, bevelThickness: .01, bevelSegments: 1, curveSegments: 4 }), back, x, y, -.08); plate.castShadow = false;
  }));
  /* Der Slogan steht auf einem ausgezogenen Maßband, das aus seiner Hülse kommt. */
  const c = canvasOf(2048, 220), tex = textureOf(c), paint = () => { const g = c.getContext('2d'); tape(g, 0, 0, 2048, 220, 20.48); g.fillStyle = '#ffc42e'; g.fillRect(170, 78, 1700, 142); lettering(g, SLOGAN, 1024, 142, 142, INK, 1700, { shadow: 0, weight: 850 }); tex.needsUpdate = true; }; paint();
  const W = first * 1.02, H = W * 220 / 2048, strip = new T.PlaneGeometry(W, H, 40, 1), p = strip.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin((p.getX(i) / W + .5) * Math.PI) * .1); strip.computeVertexNormals();
  const y = -1.24, ribbon = add(strip, std('#ffffff', .5, 0, { map: tex, emissiveMap: tex, emissive: '#ffffff', emissiveIntensity: .5, side: T.DoubleSide }), 0, y, .12); ribbon.castShadow = false;
  const box = add(new T.CylinderGeometry(.27, .27, .3, 10), std(RED, .4, .1, { flatShading: true, emissive: RED, emissiveIntensity: .25 }), -W / 2 - .12, y + .1, .1, Math.PI / 2); add(new T.CylinderGeometry(.12, .12, .32, 10), std('#f3f0fb', .4), -W / 2 - .12, y + .1, .1, Math.PI / 2); add(new T.BoxGeometry(.05, H * 1.25, .06), std('#cfcbe0', .3, .8), W / 2, y - .02, .12); void box;
  for (const x of [-1.35, 1.35]) add(new T.CylinderGeometry(.012, .012, 5, 6), std('#8e88b4', .4, .8), x, 3.3, -.05);
  return { root, face, ribbon, paint };
}

/* ---------- LED-Wand: bewegter Hintergrund im Shader, Schrift und Punkte als Textur ---------- */
export function makeWall({ radius = 7.7, half = .66, bottom = .95, height = 4.3 } = {}) {
  const W = 2560, H = 1080, c = canvasOf(W, H), tex = textureOf(c); tex.wrapS = T.RepeatWrapping;
  const mat = new T.ShaderMaterial({ side: T.BackSide, uniforms: { map: { value: tex }, t: { value: 0 }, energy: { value: 0 }, tense: { value: 0 }, tint: { value: new T.Color(RED) }, tintK: { value: 0 }, flash: { value: new T.Vector2() }, red: { value: new T.Color(RED) }, blue: { value: new T.Color(BLUE) }, violet: { value: new T.Color('#3d1fa0') }, night: { value: new T.Color('#0f082c') }, gold: { value: new T.Color(GOLD) } },
    vertexShader: 'varying vec2 u;void main(){u=vec2(1.-uv.x,uv.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform sampler2D map;uniform float t,energy,tense,tintK;uniform vec2 flash;uniform vec3 tint,red,blue,violet,night,gold;varying vec2 u;
float bar(float x,float w){float f=abs(fract(x)-.5);return smoothstep(w,w*.45,.5-f);}
void main(){vec2 p=vec2((u.x-.5)*2.37,u.y+.42);float r=length(p),a=atan(p.x,p.y);
 vec3 c=mix(violet*.62,red*.5,smoothstep(.02,.52,.5-u.x));c=mix(c,blue*.5,smoothstep(.02,.52,u.x-.5));c=mix(c,tint*.62,tintK);c*=mix(.5,1.,smoothstep(0.,.75,u.y));
 float spin=t*(.012+energy*.05),k=a*28./6.2832*5.+spin*5.,mj=bar(k/5.,.018),mn=bar(k,.05);
 float ring=smoothstep(.74,.78,r)*(1.-smoothstep(1.02,1.06,r)),out2=smoothstep(1.1,1.12,r)*(1.-smoothstep(1.2,1.24,r));
 c+=vec3(.55,.45,1.)*(mj*ring*.32+mn*out2*.24);
 float wave=fract(r*.9-t*(.1+energy*.55));c+=mix(vec3(.5,.35,1.),gold,energy*.55)*pow(wave,9.)*smoothstep(1.,.93,wave)*(.1+energy*.45)*smoothstep(.5,.9,r);
 float beat=.5+.5*sin(t*5.2);c=mix(c,c*(.42+.3*beat),tense);
 c+=red*flash.x*smoothstep(.36,.0,u.x)*.9+blue*flash.y*smoothstep(.64,1.,u.x)*.9;
 vec4 m=texture2D(map,u);c=mix(c,m.rgb*(1.05+.35*(flash.x*step(u.x,.24)+flash.y*step(.76,u.x))),m.a);
 vec2 g=abs(fract(u*vec2(560.,236.))-.5);float fw=fwidth(u.x*560.),px=1.-.5*smoothstep(.22,.5,max(g.x,g.y))*clamp(1.2-fw*1.9,0.,1.);
 vec2 seam=abs(fract(u*vec2(16.,7.)+.5)-.5);c*=px*(1.-.16*(1.-smoothstep(0.,.012,min(seam.x*2.,seam.y))));
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}` });
  const root = new T.Group(), arc = (r, y, h, m) => { const q = new T.Mesh(new T.CylinderGeometry(r, r, h, 72, 1, true, Math.PI - half, half * 2), m); q.position.y = y; root.add(q); return q; };
  const screen = arc(radius, bottom + height / 2, height, mat); const trim = glow(GOLD, 1.35); trim.side = T.DoubleSide; arc(radius - .04, bottom - .03, .06, trim); arc(radius - .04, bottom + height + .03, .06, trim);
  let state = { mode: 'logo' }, score = [null, null];
  function paint() {
    const g = c.getContext('2d'), s = state; g.clearRect(0, 0, W, H);
    score.forEach((d, i) => {
      if (!d) return; const x = i ? W - 610 : 40, w = 570, y = 70, h = 700, l = g.createLinearGradient(0, y, 0, y + h); l.addColorStop(0, i ? 'rgba(46,155,255,.96)' : 'rgba(255,61,87,.96)'); l.addColorStop(1, i ? 'rgba(9,52,120,.96)' : 'rgba(128,12,42,.96)'); g.fillStyle = l;
      const cut = 70; g.beginPath(); if (i) { g.moveTo(x + cut, y); g.lineTo(x + w, y); g.lineTo(x + w, y + h); g.lineTo(x, y + h); } else { g.moveTo(x, y); g.lineTo(x + w - cut, y); g.lineTo(x + w, y + h); g.lineTo(x, y + h); } g.fill();
      const mid = x + w / 2 + (i ? 18 : -18); lettering(g, d.name, mid, y + 112, 116, '#ffffff', 460, { weight: 850 }); lettering(g, String(d.score ?? 0), mid, y + (d.need ? 388 : 410), d.need ? 430 : 470, '#ffffff', 520); if (d.need && !d.locked) { const n = Math.max(d.need, d.wins), gap = 74, from = mid - (n - 1) * gap / 2; for (let k = 0; k < n; k++) { g.fillStyle = k < d.wins ? GOLD : 'rgba(255,255,255,.28)'; g.fillRect(from + k * gap - 13, y + h - 84, 26, 56); } } if (d.locked) { g.fillStyle = GOLD; g.fillRect(x, y + h - 92, w, 92); lettering(g, 'Eingeloggt', x + w / 2, y + h - 42, 62, INK, 520, { weight: 800, shadow: 0 }); }
    });
    const x = W / 2, max = 1130;
    if (s.mode === 'picture') { picture(g); if (s.hint) lettering(g, s.hint, x, 700, 74, '#ffffff', max, { weight: 750, wide: false }); }
    if (s.mode === 'title') { if (s.top) lettering(g, s.top, x, 150, 88, '#ffffff', max, { weight: 750, wide: false }); if (s.title) lines(g, s.title, x, s.sub ? 380 : s.top ? 440 : 390, s.titleColor || GOLD, max, s.top ? 460 : 560); if (s.sub) lettering(g, s.sub, x, 650, 84, '#ffffff', max, { weight: 700, wide: false }); }
    tex.needsUpdate = true;
  }
  /* Bilderrätsel: dieselbe Zeichenfläche wie auf der Karte, gerahmt vom Maßband. */
  function picture(g) { const src = state.canvas, w0 = src?.width || 960, h0 = src?.height || 600, k = Math.min(1090 / w0, 570 / h0), w = w0 * k, h = h0 * k, x = W / 2 - w / 2, y = 60 + (570 - h) / 2; g.fillStyle = GOLD; g.fillRect(x - 12, y - 12, w + 24, h + 24); if (src) g.drawImage(src, x, y, w, h); }
  let drawn = 0;
  function animate(t) { if (state.mode !== 'picture' || !state.canvas || t - drawn < .14 && t >= drawn) return; drawn = t; picture(c.getContext('2d')); tex.needsUpdate = true; }
  /* Titel in ein oder zwei Zeilen, je nachdem was größer wird. */
  function lines(g, text, x, y, color, max, room) {
    const words = text.split(' '), fit = (list, size) => { type(g, size); const w = Math.max(...list.map(q => g.measureText(q).width)); return Math.min(size, size * max / w, room / list.length / .92); }; let best = { list: [text], size: fit([text], 400) };
    for (let i = 1; i < words.length; i++) { const list = [words.slice(0, i).join(' '), words.slice(i).join(' ')], size = fit(list, 400); if (size > best.size * 1.12) best = { list, size }; }
    best.list.forEach((q, i) => lettering(g, q, x, y + (i - (best.list.length - 1) / 2) * best.size * .9, best.size, color, max));
  }
  return { root, screen, mat, paint, animate, set(s) { state = s; paint(); }, setScore(list) { score = list; paint(); }, get state() { return state; } };
}

/* ---------- Maßband-Ring unter der Decke ---------- */
export function makeHalo(radius = 3.1, height = .5) {
  const c = canvasOf(4096, 104), tex = textureOf(c), root = new T.Group(); tex.wrapS = T.RepeatWrapping;
  const paint = () => { const g = c.getContext('2d'); tape(g, 0, 0, 4096, 104, 13.65); for (let i = 0; i < 3; i++) { const x = (i + .5) * 4096 / 3; g.fillStyle = '#ffc42e'; g.fillRect(x - 440, 36, 880, 68); lettering(g, i % 2 ? 'Pi mal Duell!' : SLOGAN, x, 68, 66, INK, 860, { shadow: 0, weight: 880 }); } tex.needsUpdate = true; }; paint();
  const geo = side => { const g = new T.CylinderGeometry(radius, radius, height, 96, 1, true); if (side) { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i)); } return g; };
  const band = new T.Group(); band.add(new T.Mesh(geo(0), new T.MeshBasicMaterial({ map: tex, side: T.FrontSide })), new T.Mesh(geo(1), new T.MeshBasicMaterial({ map: tex, side: T.BackSide }))); root.add(band);
  const rim = glow('#ffffff', 1.5); for (const y of [-1, 1]) { const r = new T.Mesh(new T.TorusGeometry(radius, .025, 6, 96), rim); r.rotation.x = Math.PI / 2; r.position.y = y * height / 2; root.add(r); }
  return { root, band, rim, paint };
}
