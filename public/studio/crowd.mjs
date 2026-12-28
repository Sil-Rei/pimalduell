/* Das Publikum: rund 170 Häkelfiguren. Der Prozessor rechnet pro Figur nur eine Haltung
   aus 16 Zahlen, die Grafikkarte beugt damit Arme, Kopf und Rumpf. 34 Zeichenaufrufe für alle zusammen. */
import { T, Kit, wool, light, dice, clamp, mix, smooth, sin, cos, PI, TAU, max, KNIT, FELT, CROCHET, YARN, KRAFT, CORR, PLAIN, PAPER, FOIL } from './wool.mjs';
import { hair, ears, PART } from './figures.mjs';
import { bulb } from './set.mjs';
import { BOXES, PIT, CENTER } from './arena.mjs';
export const MOODS = { idle: 0, clap: 1, cheer: 2, laugh: 3, gasp: 4, boo: 5, tense: 6, rage: 7 };
/* Jede Figur bekommt pro Bild 16 Zahlen: Rumpf (Höhe, Neigung, Seite, Strecken), Kopf (nicken, drehen, kippen) mit Mund,
   linker Arm (heben, spreizen, Ellbogen) mit Zornesröte, rechter Arm mit Augen. */
const GUEST = /* glsl */`
attribute vec4 g_seat,g_kind,g_dye; uniform float uBoo;
vec3 rx(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x,c*p.y-s*p.z,s*p.y+c*p.z);}
vec3 ry(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(c*p.x+s*p.z,p.y,c*p.z-s*p.x);}
vec3 rz(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(c*p.x-s*p.y,s*p.x+c*p.y,p.z);}
void guest(inout vec3 p,inout vec3 n){
 vec4 body=instanceMatrix[0],head=instanceMatrix[1],L=instanceMatrix[2],R=instanceMatrix[3]; float part=a_skin.x,slot=a_skin.w;
 if(slot>.5){ float c=slot<1.5?g_dye.x:slot<2.5?g_dye.y:slot<3.5?g_dye.z:g_dye.w; vec3 v=vec3(floor(c/65536.),mod(floor(c/256.),256.),mod(c,256.))/255.; if(slot>1.5&&slot<2.5)v=mix(v,vec3(.93,.16,.12),L.w*.75); vTone.rgb*=v; }
 vSlot=0.;
 if(part>1.5&&part<3.5){ float q=part<2.5?-1.:1.; vec4 a=part<2.5?L:R; vec3 o=vec3(.42*q,1.2,0.),e=vec3(.02*q,-.37,0.); p-=o; p=rx(rz(rx(p-e,a.z*a_w)+e,a.y*q),a.x)+o; n=rx(rz(rx(n,a.z*a_w),a.y*q),a.x); }
 // Unten im Gestühl wird es dunkel. Gezählt wird nach dem Heben der Arme, damit winkende Hände hell sind.
 vTone.rgb*=.3+.7*smoothstep(.25,1.35,p.y);
 if(part>5.5){ if(part<6.5){ vec3 o=vec3(0.,1.62,.55); p=o+(p-o)*vec3(.55+head.w*.45,max(.12,head.w),1.); } else p.y=1.89+(p.y-1.89)*R.w; }
 if(part==1.||part>5.5){ vec3 o=vec3(0.,1.34,0.); p=rx(ry(rz(p-o,head.z),head.y),head.x)+o; n=rx(ry(rz(n,head.z),head.y),head.x); }
 if(part>4.5&&part<5.5){ p=rz(p-vec3(0.,2.,0.),body.z*1.6)+vec3(0.,2.,0.); vUv=vec2((mod(g_kind.z,4.)+vUv.x)/4.,(3.-floor(g_kind.z/4.)+vUv.y)/8.+(uBoo>.5?0.:.5)); }
 vec3 o=vec3(0.,.4,0.); p-=o; p.y*=1.+body.w; p.xz*=1.-body.w*.5; p=rx(rz(p,body.z),body.y)+o; n=rx(rz(n,body.z),body.y); p.y+=body.x;
 p=ry(p*g_kind.x,g_seat.w)+g_seat.xyz; n=ry(n,g_seat.w);
}`;
/* Haltung einer Figur in einer Stimmung. o: 16 Zahlen in der Reihenfolge von oben. */
function pose(m, t, s, o) {
  const a = s * 6.283, q = t * (.85 + s * .35) + a, { sin, cos, abs } = Math, set = (b0, b1, b2, b3, h0, h1, h2, mouth, l0, l1, l2, red, r0, r1, r2, eyes) => { o[0] = b0; o[1] = b1; o[2] = b2; o[3] = b3; o[4] = h0; o[5] = h1; o[6] = h2; o[7] = mouth; o[8] = l0; o[9] = l1; o[10] = l2; o[11] = red; o[12] = r0; o[13] = r1; o[14] = r2; o[15] = eyes; };
  if (m === 1) { const r = 11 + s * 5, b = Math.pow(.5 + .5 * sin(t * r + a), 1.5); set(.05 * abs(sin(t * r * .25 + a)), .02, .07 * sin(t * 3 + a), .014 * sin(q * 2), -.06, .2 * sin(q * .5), .1 * sin(t * 3 + a), .6, -1.28, -.16 - .3 * b, -.75, 0, -1.28, -.16 - .3 * b, -.75, 1); }
  else if (m === 2) { const r = 5.4 + s * 2, j = abs(sin(t * r + a)); set(.42 * j, -.06, .09 * sin(t * r + a), .1 * (j - .5), -.2, .25 * sin(q), .14 * sin(t * r + a), 1.05, -2.75 + .28 * sin(t * 9 + a), .3 + .16 * sin(t * r), -.3, 0, -2.7 + .28 * cos(t * 10 + a), .32 + .16 * cos(t * r), -.35, 1); }
  else if (m === 3) { const r = 15 + s * 5, l = sin(t * 1.7 + a), p = s > .55; set(.05 * abs(sin(t * r * .5)), .14 + .2 * l, .07 * sin(t * 2.2 + a), .03 * sin(t * r), -.18 + .1 * sin(t * r) - .15 * l, .3 * sin(q * .4), .16 * sin(t * 2.6 + a), 1, -.85, -.5, -1.45, .12, p ? -1.45 : -.85, p ? .12 : -.5, p ? -.1 : -1.35, .08); }
  else if (m === 4) set(.1, -.16, .02 * sin(q), .05, -.14, .12 * sin(q * .5), .05 * sin(q), 1.15, -1.55, -.22, -2.02, 0, -1.55, -.22, -2.02, 1.25);
  else if (m === 5) { const r = 8 + s * 3, f = s > .4, g = s > .75; set(.05 * abs(sin(t * r * .5 + a)), .17, .06 * sin(t * 2.4 + a), 0, .06, .32 * sin(t * 3.4 + a), .06 * sin(t * 5), .85, g ? -2.3 + .3 * cos(t * r) : -1.5, g ? .1 : -.2, g ? -.6 : -1.9, .35, f ? -2.45 + .32 * sin(t * r + a) : -1.45, f ? .1 : .1 + .1 * sin(t * r), f ? -.55 : -.2, .8); }
  else if (m === 6) set(0, .2, .012 * sin(t * 14 + a), .01 * sin(t * 17 + a), .03 + .02 * sin(t * 3 + a), .07 * sin(q * .4), .03 * sin(q), .05, -1.35, -.38, -1.95, 0, -1.35, -.38, -1.95, 1.18);
  else if (m === 7) { const r = 8.6 + s * 3, j = abs(sin(t * r + a)); set(.26 * j, .1, .08 * sin(t * r), .06 * (j - .5), .1, .18 * sin(t * 7 + a), .1 * sin(t * 9 + a), 1.1, -2.5 + .5 * sin(t * r * 1.3 + a), .18, -.7, 1, -2.5 + .5 * cos(t * r * 1.2 + a), .18, -.7, .7); }
  else set(0, .02 + .02 * sin(q * .6), .05 * sin(q * .8), .014 * sin(q * 2), .03 * sin(q * .7), .42 * sin(q * .23 + a * 3), .08 * sin(q * .5), .12, -.62, -.04, -1.05, 0, -.62, -.04, -1.05, 1);
}
/* Tänze, die einzelne Gäste vormachen oder den Pulten nachmachen. Gleiche 16 Zahlen, dafür im gemeinsamen Takt. */
export const DANCES = ['dab', 'floss', 'chicken', 'violin', 'flex', 'cry'];
function dance(id, t, s, o) {
  const { sin, abs } = Math, set = (...v) => { for (let i = 0; i < 16; i++) o[i] = v[i]; }, side = s > .5 ? 1 : -1;
  if (id === 'dab') { const n = Math.floor(t * .95) % 2 ? 1 : -1, up = [-2.55, 1.0, -.05], over = [-2.1, -.5, -1.2], L = n > 0 ? over : up, R = n > 0 ? up : over, k = .03 * sin(t * 20); set(.4, .1, -n * .16, 0, .42 + k, -n * .5, n * .3, .1, ...L, 0, ...R, 1); }
  else if (id === 'floss') { const w = sin(t * 9.6), c = Math.max(-1, Math.min(1, w * 1.7)), z = Math.floor(t * 9.6 / Math.PI + .5) % 2 ? 1 : -1; set(.5 + .05 * abs(w), 0, c * .19, 0, -.04, .1 * sin(t), -c * .2, .35, .45 * z, -c * .75, -.1, 0, -.45 * z, c * .75, -.1, 1); }
  else if (id === 'chicken') { const f = abs(sin(t * 8.4 + s)), n = Math.pow(abs(sin(t * 4.2 + s)), 3); set(.32 + .16 * f, .1 + .14 * n, .07 * sin(t * 8.4), 0, .3 * n - .1, .5 * sin(t * 2.4 + s * 6), 0, .2 + .7 * n, -.35, .5 + .85 * f, -2.3, 0, -.35, .5 + .85 * f, -2.3, 1.05); }
  else if (id === 'violin') { const w = sin(t * 5 + s); set(.3, .03, .1 * sin(t * 2.5 + s), 0, .12, -.35, .3, .1, -1.75, .25, -.75, 0, -1.6, -.35 + .35 * w, -1.0, .08); }
  else if (id === 'flex') { const p = .5 + .5 * sin(t * 11 + s * 4); set(.36 + .05 * p, -.1, .06 * side * sin(t * 2), .05 + .05 * p, -.08, .5 * side * sin(t * 1.6), 0, .12, -1.75, .95, -1.3 - .25 * p, .25, -1.75, .95, -1.3 - .25 * p, 1); }
  else if (id === 'cry') { const w = sin(t * 13 + s * 6); set(.14 + .05 * abs(w), .05, .06 * sin(t * 3 + s * 6), .03 * w, -.22, 0, .13 * sin(t * 4 + s * 6), 1.15, -1.72 + .06 * w, -.2, -1.5, .15, -1.72 - .06 * w, -.2, -1.5, .08); }
  else if (id === 'six') { const w = sin(t * 7.4); set(.2 + .08 * abs(w), 0, .1 * w, 0, -.08, 0, -.18 * w, 1, -1.25 + .36 * w, .32, -.5, 0, -1.25 - .36 * w, .32, -.5, 1); }
  else if (id === 'beer') { const w = sin(t * 3 + s); set(.16, -.05, .12 * w, 0, -.2, .15 * w, .14 * w, 1, -.7, 0, -1, 0, -2.75 + .16 * w, .14, -.2, 1); }
  else if (id === 'sleep') { const b = sin(t * 2.4 + s * 6); set(0, .1, .1 * side, .02 * b, .42 + .05 * b, .15 * side, .34 * side, .2 + .3 * Math.max(0, b), -.62, -.15, -1.2, 0, -.62, -.15, -1.2, .08); }
  else pose(id === 'barf' ? 4 : id === 'inge' ? 3 : 1, t, s, o);
}
const TYPES = [
  { style: 'kurz', scarf: 1 }, { style: 'bob' }, { style: 'locken', glasses: 1 }, { style: 'dutt', scarf: 1 }, { style: 'zoepfe' }, { style: 'iro' }, { style: 'beanie', scarf: 1 }, { style: 'afro', glasses: 1 },
  { style: 'cap', finger: 1 }, { style: 'kurz', beard: 1, sign: 1 }, { style: 'bob', glasses: 1, sign: 1 }, { animal: 'baer' }, { animal: 'hase', scarf: 1 }, { animal: 'fuchs' }, { animal: 'frosch' }, { animal: 'schaf' }, { animal: 'katze', scarf: 1 },
];
/* Flacher, leicht gewölbter Punkt für Augen, Backen und Mund */
function dot(k, rx, ry, n, o) { const v = [0, 0, .02], m = [0, 0, 1], uv = [0, 0], f = []; for (let i = 0; i < n; i++) { const a = i / n * TAU; v.push(cos(a) * rx, sin(a) * ry, 0); m.push(cos(a) * .6, sin(a) * .6, .8); uv.push(cos(a) * .2, sin(a) * .2); f.push(0, i + 1, (i + 1) % n + 1); } k.mesh(v, m, uv, f, o); }
function body(type, far) {
  const k = new Kit(), at = (slot, bone, color = 0xffffff) => ({ slot, bone, color }), P = part => ({ hair: at(3, 1), accent: at(4, 1), accent2: at(0, 1, 0xfff1d6), skin: at(2, 1), top: at(0, 1) }[part]);
  k.hull([[.34, .3], [.46, .6], [.43, .86], [.35, 1.12], [.22, 1.34]], { ...at(1, 0), st: .56, seg: far ? 7 : 10, steps: far ? 4 : 5, squash: .86, mat: KNIT });
  if (!type.animal) k.ring(.42, .06, { ...at(4, 0), at: [0, .8, 0], scale: [1, 1.4, .87], steps: far ? 7 : 10, seg: 3, mat: KNIT });
  k.ball(.66, .58, .6, { ...at(2, 1), mat: CROCHET, st: .48, seg: far ? 10 : 14, at: [0, 1.86, 0] });
  for (const s of [-1, 1]) {
    const part = s < 0 ? 2 : 3; k.tube([[s * .4, 1.2, 0], [s * .44, .83, 0], [s * .44, .52, 0]], .14, { ...at(1), mat: KNIT, st: .4, steps: 4, seg: far ? 4 : 6, caps: false, skin: (x, y) => [part, part, smooth(.95, .72, y)] }); k.ball(.15, .16, .14, { ...at(2), mat: CROCHET, seg: far ? 4 : 6, at: [s * .44, .44, 0], skin: () => [part, part, 1] });
    dot(k, .088, .112, 9, { color: 0x1d1a24, bone: 7, at: [s * .235, 1.89, .578], rot: [0, s * .4, 0] }); dot(k, .033, .037, 5, { color: 0xffffff, glow: 1, bone: 7, at: [s * .235 - .03, 1.93, .606] }); dot(k, .11, .07, 7, { color: 0xf0846c, mat: FELT, bone: 1, at: [s * .42, 1.7, .478], rot: [.25, s * .76, 0] });
    if (type.glasses) k.ring(.16, .026, { color: 0x2b2430, bone: 1, at: [s * .235, 1.89, .62], rot: [PI / 2, 0, 0], steps: 10, seg: 3 });
  }
  dot(k, .13, .1, 9, { color: 0x4a1624, bone: 6, at: [0, 1.62, .59], rot: [.32, 0, 0] });
  if (type.animal) { ears(k, type.animal, P, far ? .3 : .5); if (type.animal !== 'frosch') k.ball(.2, .14, .12, { color: type.animal === 'schaf' ? 0xf3d9c3 : 0xfff3de, mat: FELT, seg: 9, bone: 1, at: [0, 1.76, .54] }); k.ball(.065, .05, .05, { color: 0x3a2430, seg: 7, bone: 1, at: [0, 1.82, .66] }); }
  else { hair(k, type.style, P, far ? .24 : .42); k.ball(.07, .06, .06, { ...at(2, 1, 0xe6d4c8), mat: CROCHET, seg: 6, at: [0, 1.76, .6] }); }
  if (type.beard) k.ball(.46, .3, .3, { ...at(3, 1), mat: YARN, seg: 12, at: [0, 1.48, .26] });
  if (type.scarf) { k.ring(.33, .1, { ...at(4, 0), mat: KNIT, st: .4, at: [0, 1.34, .02], steps: 14, seg: 6 }); k.box(.18, .46, .08, { ...at(4, 0), mat: KNIT, st: .4, at: [.2, 1.08, .4], rot: [-.16, 0, .12] }); }
  if (type.finger) k.group({ ...at(4), mat: FELT, st: .8, skin: () => [3, 3, 1] }, () => { k.box(.4, .46, .2, { at: [.44, .2, 0], bevel: .08 }); k.box(.15, .5, .19, { at: [.52, -.22, 0], bevel: .07 }); k.box(.15, .26, .19, { at: [.18, .24, 0], rot: [0, 0, -.7], bevel: .07 }); });
  if (type.sign) { k.box(1.25, .62, .05, { color: 0xc99a63, bone: 5, at: [0, 2.78, .3], mat: KRAFT }); k.mesh([-.6, -.29, 0, .6, -.29, 0, .6, .29, 0, -.6, .29, 0], [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], [0, 0, 1, 0, 1, 1, 0, 1], [0, 1, 2, 0, 2, 3], { mat: 15, bone: 5, at: [0, 2.78, .33] }); }
  return k.build();
}
const SIGNS = ['HESLIG', '6 7', 'TEAM ROT', 'TEAM BLAU', 'π = 3', 'MAMA, GUCK!', 'JJ, NIMM MICH!', 'KNAPP DOOF', 'ICH WILL HEIM', 'FALSCH!', 'WO KLO?', 'BIN VOLL', 'HEIRATE MICH', 'EHER NICHT', 'EX IN REIHE 3', 'HALB SO WILD',
  // Dieselben Schilder, wenn es schlecht läuft
  'HESLIG!!!', '0 PUNKTE', 'PEINLICH', 'SCHÄM DICH', 'DUMM = DU', 'BUUUUH', 'GELD ZURÜCK', 'SKILL ISSUE', 'GEH HEIM', 'LÖSCH DICH', 'HILFE', 'WAR DAS ERNST?', 'SCHEIDUNG!', 'NEIN.', 'ICH HAB ZEUGEN', 'SECHS, SETZEN'];
function signSheet() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const g = c.getContext('2d'), paper = ['#fff4de', '#ffd257', '#f7dcd2', '#d6ecf5'], ink = ['#d8432f', '#25405e', '#c3341f', '#1f5d95', '#2b2430'], t = new T.CanvasTexture(c); t.anisotropy = 8;
  const draw = () => { SIGNS.forEach((text, i) => { const x = i % 4 * 256, y = (i >> 2) * 128, bad = i > 15; g.fillStyle = bad ? i % 2 ? '#d8362a' : '#fff4de' : paper[text.includes('ROT') ? 2 : text.includes('BLAU') ? 3 : i % 2]; g.fillRect(x, y, 256, 128); g.save(); g.translate(x + 128, y + 66); g.rotate(sin(i * 5) * .05); g.fillStyle = bad ? i % 2 ? '#fff4de' : '#c22318' : ink[text.includes('ROT') ? 2 : text.includes('BLAU') ? 3 : i % 5]; g.textAlign = 'center'; g.textBaseline = 'middle'; let size = 78; do g.font = `900 ${size -= 3}px Anybody, sans-serif`; while (g.measureText(text).width > 226); g.fillText(text, 0, 4); g.restore(); }); t.needsUpdate = true; };
  draw(); document.fonts?.load('900 60px Anybody').then(draw).catch(() => {}); return t;
}
const PAL = { red: [0xdf4a35, 0xf0785a, 0xf2b632, 0xc0392b, 0xffe3c0, 0xe98a4b], blue: [0x2f7fc4, 0x5fb0dc, 0x7cc4b0, 0x25558a, 0xe4f1f5, 0x4d8f7d], any: [0xf2b632, 0x74a85a, 0xe889a0, 0xfff1d6, 0x8bc3c9, 0xd86a8a], skin: [0xf6c9a4, 0xeab18a, 0xc98a5f, 0x9a6242, 0xf9d8bd, 0xd9a072, 0x7d4c33], hair: [0x5b3524, 0x2f2430, 0xd98a3d, 0xf0c766, 0x8a4a2b, 0xc9543a, 0xe7e0d2, 0xd86a8a], fur: { baer: [0xb87a4a, 0x8f5a38, 0xf2e2c8], hase: [0xf6ead6, 0xcbb7a4, 0xf3c6cf], fuchs: [0xe5772e], frosch: [0x79b352, 0x5d9e6b], schaf: [0x4b3a3a, 0xf0d8bf], katze: [0x6a6470, 0xe59a48, 0xf6ead6] } };
/* Ränge: links Rot, rechts Blau, im Halbkreis um die Bühne. */
export const ROWS = 6, STEP = 1.34, AISLE = .98, rowRadius = r => 10.75 + r * STEP, rowHeight = r => .62 + r * 1.0, seatAt = (ang, row) => { const R = rowRadius(row); return [sin(ang) * R, rowHeight(row) - .05, CENTER - cos(ang) * R]; };
export function createCrowd(density = 1, stars = []) {
  const r = dice(77), pick = a => a[r() * a.length | 0], seats = [];
  for (let row = 0; row < ROWS; row++) for (const side of [-1, 1]) { const R = rowRadius(row), from = .36 + (row ? 0 : .02), to = 1.68, n = Math.floor((to - from) * R / (.98 / density)); for (let i = 0; i < n; i++) { const a = from + (i + .5 + (r() - .5) * .22) / n * (to - from), ang = a * side; if (Math.abs(a - AISLE) * R < .82 || stars.some(q => q.row === row && Math.abs(q.ang - ang) * R < (q.wide || .92))) continue; seats.push({ row, side, ang, x: sin(ang) * R, z: CENTER - cos(ang) * R, y: rowHeight(row) - .3 }); } }
  // In den Logen sitzt die feine Gesellschaft
  for (const b of BOXES) if (!stars.some(q => q.box && q.side === b.side && q.box === b.i)) seats.push({ row: 6, side: b.side, ang: b.ang, x: b.x, y: b.y - .3, z: b.z, big: 1.12 });
  const groups = Array.from({ length: TYPES.length * 2 }, () => []); let last = -1, signs = 0; seats.forEach((s, id) => { let t; do t = r() * TYPES.length | 0; while (t === last || TYPES[t].sign && r() < .55); last = t; s.id = id; s.type = t; groups[t + (s.row > 2 ? TYPES.length : 0)].push(s); });
  const boo = { value: 0 }, mood = { a: 0, b: 0, t: -9, speaker: -1, x: 0, k: 0 }, material = wool({ crowd: GUEST, shadow: false, extra: { uSigns: { value: signSheet() }, uBoo: boo } }), group = new T.Group();
  const meshes = groups.map((_, t) => {
    const type = TYPES[t % TYPES.length], list = groups[t], n = Math.max(1, list.length), g = body(type, t >= TYPES.length), m = new T.InstancedMesh(g, material, n), seat = new Float32Array(n * 4), kind = new Float32Array(n * 4), dye = new Float32Array(n * 4); m.count = list.length; m.instanceMatrix.setUsage(35048); g.setAttribute('g_seat', new T.InstancedBufferAttribute(seat, 4)); g.setAttribute('g_kind', new T.InstancedBufferAttribute(kind, 4)); g.setAttribute('g_dye', new T.InstancedBufferAttribute(dye, 4)); m.frustumCulled = false;
    list.forEach((s, i) => {
      const team = s.side < 0 ? PAL.red : PAL.blue, shirt = r() < .72 ? pick(team) : pick(PAL.any), skin = type.animal ? pick(PAL.fur[type.animal]) : pick(PAL.skin), accent = type.animal === 'schaf' ? 0xfff6e6 : type.animal && !type.scarf ? 0xf4b8a4 : r() < .7 ? (s.side < 0 ? pick([0xf2b632, 0xa62c20, 0xfff1d6]) : pick([0xf2b632, 0x1f5488, 0xfff1d6])) : pick(PAL.any); let sign = -1;
      if (type.sign) { const own = [0, 1, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, s.side < 0 ? 2 : 3, s.side < 0 ? 2 : 3]; sign = own[signs++ * 7 % own.length]; }
      s.size = (.69 + r() * .08) * (s.big || 1); s.seed = r(); s.sign = sign >= 0; s.finger = Boolean(type.finger); s.out = m.instanceMatrix.array.subarray(i * 16, i * 16 + 16); seat.set([s.x, s.y, s.z, Math.atan2(-s.x, 1.5 - s.z) + (r() - .5) * .16], i * 4); kind.set([s.size, s.seed, sign, s.side], i * 4); dye.set([shirt, skin, pick(PAL.hair), accent], i * 4);
    });
    group.add(m); return m;
  });
  const k = new Kit(); tribune(k, seats, stars);
  const tiers = new T.Mesh(k.build(), wool({ shadow: false, side: 2 })); group.add(tiers);
  // ---------- Regie ----------
  let base = 0, until = 0, speaker = null, speak = 0, away = new Set(), wave = -9, dances = [], nextDance = 12; const view = new T.Vector3();
  const change = (kind, t) => { if (mood.b === kind) return; mood.a = mood.b; mood.b = kind; mood.t = t; }, A = new Float32Array(16);
  return {
    group, seats, meshes, tiers, boo, mood(kind, seconds, t) { const id = MOODS[kind] ?? 0; change(id, t); until = id && seconds ? t + seconds : 0; if (!id) base = 0; }, wave(t) { wave = t; },
    /* Wer mitmacht: vor allem die eigene Kurve, dazu ein paar Verstreute. */
    join(id, i, t, seconds) { const own = i ? 1 : -1; dances = dances.filter(d => d.i !== i); dances.push({ id, i, from: t, until: t + seconds, who: g => g.seed * 7.3 % 1 < (g.side === own ? .72 : .16) }); },
    look(x, k) { mood.x = x; mood.k = k; },
    /* Dieser Gast ist gerade unterwegs, sein Stuhl bleibt leer. Ohne Angabe sitzen alle wieder. */
    leave(id, gone = true) { if (id === undefined) away.clear(); else gone ? away.add(id) : away.delete(id); },
    kind: () => mood.b,
    /* Wer ruft dazwischen? Am besten jemand, den man gerade sieht. */
    pick(camera, frame) { const seen = seats.filter(s => { if (away.has(s.id)) return false; view.set(s.x, s.y + s.size * 2.2, s.z).project(camera); return view.z < 1 && Math.abs(view.x) < .82 && view.y < frame.top - .1 && view.y > frame.bottom + .06; }), front = seen.filter(s => s.row < 3); speaker = (front.length ? front : seen.length ? seen : seats)[Math.random() * (front.length || seen.length || seats.length) | 0]; mood.speaker = speaker.id; return speaker; },
    point(camera, width, height) { if (!speaker) return null; view.set(speaker.x, speaker.y + speaker.size * 2.75 + .3, speaker.z).project(camera); return view.z > 1 ? null : { x: (view.x + 1) / 2 * width, y: (1 - view.y) / 2 * height }; },
    update(t, dt, talking) {
      if (until && t > until) { until = 0; change(base, t); } speak += ((talking ? 1 : 0) - speak) * (1 - Math.exp(-dt * 9)); const w = (t - wave) / 2.6, on = w >= 0 && w < 1, at = mix(-2.1, 2.1, clamp(w)), turn = mood.x * mood.k;
      dances = dances.filter(d => t < d.until);
      // Wenn gerade nichts los ist, fängt irgendwo ein Grüppchen von allein an
      if (t > nextDance) { nextDance = t + 9 + Math.random() * 11; if (mood.b < 2 && !dances.length) { const c = seats[Math.random() * seats.length | 0], wide = 1.3 + Math.random() * 1.6; dances.push({ id: DANCES[Math.random() * DANCES.length | 0], i: -1, from: t, until: t + 4.5 + Math.random() * 2, who: g => Math.hypot(g.x - c.x, (g.row - c.row) * 1.2, g.z - c.z) < wide }); } }
      for (const g of seats) {
        const o = g.out, s = g.seed; let k = smooth(0, .4, t - mood.t - s * .6); pose(mood.b, t, s, o); if (k < 1) { pose(mood.a, t, s, A); for (let i = 0; i < 16; i++) o[i] = A[i] + (o[i] - A[i]) * k; }
        for (const d of dances) if (d.who(g)) { const late = d.from + s * .5, q = smooth(late, late + .3, t) * (1 - smooth(d.until - .4, d.until, t)); if (q > .001) { dance(d.id, t, s, A); for (let i = 0; i < 16; i++) o[i] += (A[i] - o[i]) * q; } }
        if (on) { const q = Math.exp(-(((g.ang - at) * 4.2) ** 2)); if (q > .01) { o[0] += q * .5; o[7] = mix(o[7], 1, q); for (const b of [8, 12]) { o[b] = mix(o[b], -2.95, q); o[b + 1] = mix(o[b + 1], .22, q); o[b + 2] = mix(o[b + 2], -.1, q); } } }
        if (g.sign) { const q = .12 * sin(t * 2.2 + s * 20) * (1 + o[0] * 2); o[8] = o[12] = -2.62 + q; o[9] = o[13] = .06; o[10] = o[14] = -.32; } else if (g.finger) { o[12] = mix(o[12], -2.7 + .22 * sin(t * 4 + s * 9), .8); o[13] = mix(o[13], .2, .8); o[14] = mix(o[14], -.12, .8); }
        if (g.id === mood.speaker && speak > .01) { const u = speak; o[0] += .42 * u; o[1] += .1 * u; for (const b of [8, 12]) { o[b] = mix(o[b], -1.75, u); o[b + 1] = mix(o[b + 1], -.12, u); o[b + 2] = mix(o[b + 2], -1.75, u); } o[7] = mix(o[7], .45 + .55 * Math.abs(sin(t * 11) * sin(t * 6.7)), u); o[4] = mix(o[4], -.1 + .06 * sin(t * 9), u); o[15] = mix(o[15], 1, u); }
        o[5] += turn; if ((t * .23 + s * 7) % 1 > .965) o[15] = .08; if (away.has(g.id)) o[0] = -9;
      }
      boo.value = mood.b === 5 || mood.b === 7 ? 1 : 0; for (const m of meshes) m.instanceMatrix.needsUpdate = true;
    },
    triangles: () => meshes.reduce((n, m) => n + m.count * m.geometry.index.count / 3, 0),
  };
}

/* Die Tribüne steht auf dem Boden: Stufen, Seitenwände, Treppen mit Lichtleisten, Geländer und für jeden Gast ein Polsterstuhl. */
function tribune(k, seats, stars) {
  const a0 = .285, a1 = 1.76, gap = r => .62 / rowRadius(r), wood = 0x7b5232;
  for (const side of [-1, 1]) {
    const velvet = side < 0 ? 0x9c2430 : 0x1f4f8c, face = side < 0 ? [0xb23a2c, 0xd5563a] : [0x24598f, 0x357fb4], glow = side < 0 ? 0xffa25a : 0x7fd0ff;
    for (let row = 0; row < ROWS; row++) {
      const R = rowRadius(row) - .72, y = rowHeight(row), low = row ? rowHeight(row - 1) - .05 : PIT, w = gap(row);
      const arc = (from, to, r0, y0, r1, y1, o) => { const seg = max(3, Math.round((to - from) * 13)); k.patch(seg, 1, (u, v) => { const a = mix(from, to, u) * side, q = mix(r0, r1, v); return [sin(a) * q, mix(y0, y1, v), CENTER - cos(a) * q]; }, { tiles: [Math.round((to - from) * R / .8), max(1, Math.round((Math.abs(y1 - y0) + Math.abs(r1 - r0)) / .8))], inside: side < 0, ...o }); };
      arc(a0, a1, R + .1, y - .05, R + STEP + .12, y - .05, { color: wood, mat: KRAFT });
      for (const [from, to] of [[a0, AISLE - w], [AISLE + w, a1]]) { arc(from, to, R, low, R, y + .34, { color: face[row & 1], mat: KNIT }); arc(from, to, R, y + .34, R + .13, y + .34, { color: 0xd9ad74, mat: CORR }); arc(from, to, R + .13, y + .34, R + .13, y - .05, { color: wood, mat: KRAFT }); arc(from, to, R - .02, y + .17, R - .02, y + .235, { color: glow, mat: PLAIN, glow: 1 }); arc(from, to, R - .03, low + .02, R - .03, low + .14, { color: 0x2a1c22, mat: FELT }); }
      // Treppe im Gang
      arc(AISLE - w, AISLE + w, R, low, R, y - .05, { color: 0xe9c48a, mat: CORR });
      const a = AISLE * side, box = (q, top, d) => k.box(1.1, top - low, d, { color: 0xc99a63, mat: KRAFT, at: [sin(a) * q, (top + low) / 2, CENTER - cos(a) * q], rot: [0, -a, 0] }); box(R - .22, low + (y - low) * .5, .44); k.box(1.0, .035, .05, { color: 0xffe2a0, mat: PLAIN, glow: 1, at: [sin(a) * (R - .45), low + (y - low) * .5 - .04, CENTER - cos(a) * (R - .45)], rot: [0, -a, 0] }); k.box(1.0, .035, .05, { color: 0xffe2a0, mat: PLAIN, glow: 1, at: [sin(a) * (R - .01), y - .1, CENTER - cos(a) * (R - .01)], rot: [0, -a, 0] });
      // Seitenwände bis zum Boden
      for (const e of [a0, a1]) { const b = e * side, q = R + STEP / 2; k.box(.12, y + .34 - PIT, STEP + .02, { color: face[row & 1], mat: KNIT, st: .8, at: [sin(b) * q, (y + .34 + PIT) / 2, CENTER - cos(b) * q], rot: [0, -b, 0] }); k.box(.2, .1, STEP + .06, { color: 0xd9ad74, mat: CORR, st: .5, at: [sin(b) * q, y + .36, CENTER - cos(b) * q], rot: [0, -b, 0] }); if (e === a0) bulb(k, [sin(b) * (R + .05), y + .5, CENTER - cos(b) * (R + .05)], row, undefined, .1); }
      // Schmuck an der Blende: abwechselnd Wimpel und Glühbirnen
      const n = Math.floor((a1 - a0) * R / .62); for (let i = 0; i < n; i++) { const e = mix(a0, a1, (i + .5) / n); if (Math.abs(e - AISLE) < w * 1.15) continue; const b = e * side, q = R - .045; if (row % 2 === 0) { if (row) k.cut([[-.2, 0], [0, -.3], [.2, 0]], .03, { color: [0xffd257, 0xfff1d6, side < 0 ? 0xf6a07c : 0x9fd3ea][i % 3], mat: FELT, at: [sin(b) * q, y + .13, CENTER - cos(b) * q], rot: [0, -b, 0] }); } else if (i % 2) bulb(k, [sin(b) * q, y - .02, CENTER - cos(b) * q], i, undefined, .06); }
    }
    // Geländer am Gang
    for (const e of [-1, 1]) { const at = (row, up) => { const R = rowRadius(row) - .72, b = (AISLE + e * gap(row) * 1.02) * side; return [sin(b) * R, rowHeight(row) + up, CENTER - cos(b) * R]; }; k.tube(Array.from({ length: ROWS }, (_, r) => at(r, .95)), .05, { color: 0xf2b632, mat: YARN, steps: 14, seg: 6 }); for (let r = 0; r < ROWS; r++) k.tube([at(r, .3), at(r, .95)], .035, { color: 0xd8dde6, mat: FOIL, steps: 2, seg: 5 }); }
    // Stühle
    const chair = (x, y, z, ang, c) => k.group({ at: [x, y, z], rot: [0, Math.atan2(-x, 1.5 - z), 0] }, () => { k.box(.78, .9, .14, { color: c, mat: KNIT, st: .5, bevel: .07, at: [0, .72, -.42] }); k.box(.84, .1, .1, { color: 0xf2b632, mat: YARN, bevel: .04, at: [0, 1.18, -.43] }); for (const q of [-1, 1]) k.box(.08, .5, .46, { color: 0x4a2f22, mat: KRAFT, at: [q * .44, .3, -.2] }); });
    for (const g of seats) if (g.side === side && g.row < ROWS) chair(g.x, rowHeight(g.row) - .05, g.z, g.ang, velvet);
  }
  void stars;
}
