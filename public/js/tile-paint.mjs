/* Malt eine Kartenkachel: Vektordaten rein, fertiges Bild raus. Läuft im Worker, notfalls auch direkt auf der Seite.
   Beschriftungen gibt es keine, der Server hat alle Namen schon entfernt. */
export const DEEPEST = 14, RELIEF = 12;
const LAND = '#f6ecd0', WATER = '#2b6bbd', INK = '#5c3478';
// ---------- Vektorkachel lesen ----------
function reader(b) { let i = 0; const r = { get i() { return i; }, set i(v) { i = v; }, end: b.length, varint() { let v = 0, m = 1, x; do { x = b[i++]; v += (x & 127) * m; m *= 128; } while (x > 127); return v; }, bytes() { const n = r.varint(), s = b.subarray(i, i + n); i += n; return s; }, skip(w) { if (w === 0) r.varint(); else if (w === 2) i += r.varint(); else if (w === 5) i += 4; else if (w === 1) i += 8; else throw Error('Kachel'); } }; return r; }
const text = new TextDecoder();
function value(b) { const r = reader(b); let v = null; while (r.i < r.end) { const t = r.varint(), f = t >> 3; if (f === 1) v = text.decode(r.bytes()); else if (f === 4 || f === 5 || f === 7) v = r.varint(); else if (f === 6) { const n = r.varint(); v = n % 2 ? -(n + 1) / 2 : n / 2; } else if (f === 3) { v = new DataView(b.buffer, b.byteOffset + r.i, 8).getFloat64(0, true); r.i += 8; } else if (f === 2) { v = new DataView(b.buffer, b.byteOffset + r.i, 4).getFloat32(0, true); r.i += 4; } else r.skip(t & 7); } return v; }
export function decodeTile(buffer) {
  const r = reader(new Uint8Array(buffer)), layers = {};
  while (r.i < r.end) {
    const t = r.varint(); if (t >> 3 !== 3) { r.skip(t & 7); continue; }
    const body = r.bytes(), l = reader(body), layer = { name: '', extent: 4096, features: [] }, keys = [], values = [], raw = [];
    while (l.i < l.end) { const q = l.varint(), f = q >> 3; if (f === 1) layer.name = text.decode(l.bytes()); else if (f === 2) raw.push(l.bytes()); else if (f === 3) keys.push(text.decode(l.bytes())); else if (f === 4) values.push(value(l.bytes())); else if (f === 5) layer.extent = l.varint(); else l.skip(q & 7); }
    for (const b of raw) { const f = reader(b), out = { type: 0, geom: null, p: {} }; while (f.i < f.end) { const q = f.varint(), n = q >> 3; if (n === 2) { const g = reader(f.bytes()); while (g.i < g.end) out.p[keys[g.varint()]] = values[g.varint()]; } else if (n === 3) out.type = f.varint(); else if (n === 4) out.geom = f.bytes(); else f.skip(q & 7); } if (out.geom) layer.features.push(out); }
    layers[layer.name] = layer;
  }
  return layers;
}
/* Hängt die Geometrie an einen Pfad. k rechnet Kachelmaß in Pixel um, ox und oy verschieben den Ausschnitt. */
function trace(path, geom, k, ox, oy) {
  let i = 0, x = 0, y = 0; const n = geom.length, next = () => { let v = 0, m = 1, c; do { c = geom[i++]; v += (c & 127) * m; m *= 128; } while (c > 127); return v; }, zig = () => { const v = next(); return v % 2 ? -(v + 1) / 2 : v / 2; };
  while (i < n) { const c = next(), id = c & 7; for (let j = c >> 3; j--;) { if (id === 7) path.closePath(); else { x += zig(); y += zig(); id === 1 ? path.moveTo(x * k - ox, y * k - oy) : path.lineTo(x * k - ox, y * k - oy); } } }
}
// ---------- Relief ----------
/* Höhen aus dem Terrarium-Format: Höhe = Rot · 256 + Grün + Blau / 256 − 32768. Licht kommt von links oben. */
export function shade(data, n, z, y) {
  const h = new Float32Array(n * n); for (let i = 0; i < h.length; i++) h[i] = Math.max(0, data[i * 4] * 256 + data[i * 4 + 1] + data[i * 4 + 2] / 256 - 32768);
  const lat = Math.atan(Math.sinh(Math.PI * (1 - 2 * (y + .5) / 2 ** z))), cell = 40075017 * Math.cos(lat) / 2 ** z / n, tall = Math.min(9, Math.max(1.5, 1.6 * 1.42 ** (10 - z))), out = new Uint8ClampedArray(n * n * 4);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const l = i ? i - 1 : 0, r = i < n - 1 ? i + 1 : i, u = j ? j - 1 : 0, d = j < n - 1 ? j + 1 : j;
    const dx = (h[j * n + r] - h[j * n + l]) / ((r - l) * cell) * tall, dy = (h[d * n + i] - h[u * n + i]) / ((d - u) * cell) * tall, len = Math.sqrt(dx * dx + dy * dy + 1), s = ((dx + dy) * .5 + .7071) / len - .7071, at = (j * n + i) * 4;
    if (s < 0) { out[at] = 66; out[at + 1] = 38; out[at + 2] = 82; out[at + 3] = Math.min(150, -s * 210); } else { out[at] = 255; out[at + 1] = 253; out[at + 2] = 236; out[at + 3] = Math.min(170, s * 420); }
  }
  return out;
}
// ---------- Farben und Breiten ----------
const COVER = { grass: '#dbe7ab', wood: '#aed09a', farmland: '#f1e5b0', wetland: '#c4ddc4', sand: '#f5e2ad', rock: '#ddd3cd', ice: '#f5fbff' };
const USE = { residential: '#efe2d8', suburb: '#efe2d8', quarter: '#efe2d8', neighbourhood: '#efe2d8', commercial: '#f0d3cc', retail: '#f3cdc6', industrial: '#ded2e2', garages: '#ded2e2', railway: '#ded2e2', quarry: '#d6cdc8', military: '#e3d0c0', hospital: '#f7cbcb', school: '#f3e3a4', university: '#f3e3a4', college: '#f3e3a4', kindergarten: '#f3e3a4', library: '#f3e3a4', cemetery: '#c3d8ab', stadium: '#b4dc9a', pitch: '#b4dc9a', track: '#e9b99b', playground: '#cfe4a2', zoo: '#cfe4a2', theme_park: '#f3d6ea', bus_station: '#ded2e2', dam: '#cbbfc9' };
const at = (z, stops) => { if (z <= stops[0][0]) return stops[0][1]; for (let i = 1; i < stops.length; i++) if (z <= stops[i][0]) { const [a, p] = stops[i - 1], [b, q] = stops[i]; return p * (q / p) ** ((z - a) / (b - a)); } return stops.at(-1)[1]; };
/* Von unwichtig nach wichtig, so liegt die Autobahn oben. [Klassen, Füllung, Rand, ab Zoom, Breiten] */
const ROADS = [
  [['path', 'pedestrian'], '#fffaf0', null, 14, [[14, .8], [17, 5]]], [['track'], '#fffaf0', null, 13, [[13, .7], [17, 6]]],
  [['service'], '#ffffff', '#d9cbd8', 14, [[14, 1.2], [17, 9]]], [['minor', 'busway', 'raceway', 'minor_construction'], '#ffffff', '#d3c3d2', 12, [[12, .8], [14, 2.6], [17, 17]]],
  [['tertiary'], '#ffffff', '#cbb8ca', 10, [[10, .8], [14, 4.6], [17, 21]]], [['secondary'], '#ffe9a0', '#d6a84a', 9, [[9, .7], [11, 1.6], [14, 6], [17, 25]]],
  [['primary'], '#ffd873', '#d3a040', 8, [[8, .8], [11, 2.4], [14, 7.4], [17, 28]]], [['trunk'], '#ffbf57', '#c67a1c', 6, [[6, .7], [8, 1.4], [11, 3.2], [14, 8.4], [17, 30]]],
  [['motorway'], '#ff9d45', '#b85a14', 5, [[5, .8], [7, 1.4], [9, 2.3], [12, 4.6], [14, 9], [17, 32]]],
];
/* z ist die Zoomstufe des Bilds. Unterhalb von Stufe 14 gibt es keine neuen Daten, dann wird derselbe Datensatz schärfer gezeichnet. */
export function paintTile(g, size, { z, x, y, layers, relief }) {
  const extra = Math.max(0, z - DEEPEST), grow = 2 ** extra, ox = x % grow * size, oy = y % grow * size, u = size / 512, box = pad => { g.beginPath(); g.rect(-pad, -pad, size + 2 * pad, size + 2 * pad); };
  const each = (name, pick) => { const l = layers[name], sets = new Map(); if (!l) return sets; const k = size * grow / l.extent; for (const f of l.features) { const key = pick(f); if (key === null || key === undefined) continue; let p = sets.get(key); if (!p) sets.set(key, p = new Path2D()); trace(p, f.geom, k, ox, oy); } return sets; };
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; box(0); g.clip(); g.fillStyle = LAND; g.fillRect(0, 0, size, size); g.lineJoin = 'round'; g.lineCap = 'round';
  for (const [c, p] of each('landcover', f => f.type === 3 ? COVER[f.p.class] : null)) { g.fillStyle = c; g.globalAlpha = z < 7 ? .75 : 1; g.fill(p); }
  g.globalAlpha = z < 9 ? .8 : 1; for (const [c, p] of each('landuse', f => f.type === 3 ? USE[f.p.class] : null)) { g.fillStyle = c; g.fill(p); }
  if (z >= 8) { g.globalAlpha = .2; for (const [, p] of each('park', f => f.type === 3 ? 1 : null)) { g.fillStyle = '#79b56a'; g.fill(p); } } g.globalAlpha = 1;
  if (relief) { const deep = Math.max(0, z - RELIEF), part = relief.width / 2 ** deep; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.globalAlpha = z > 13 ? .4 : z > 11 ? .65 : .9; g.drawImage(relief, x % 2 ** deep * part, y % 2 ** deep * part, part, part, 0, 0, size, size); g.globalAlpha = 1; }
  // Wasser
  g.strokeStyle = WATER; for (const [c, p] of each('waterway', f => f.type !== 2 || f.p.brunnel === 'tunnel' ? null : ['river', 'canal'].includes(f.p.class) ? 1   : z >= 12 ? 0 : null)) { g.lineWidth = u * (c ? at(z, [[3, .7], [8, 1.5], [12, 2.6], [17, 9]]) : at(z, [[12, .45], [14, 1.1], [17, 4.5]])); g.stroke(p); }
  for (const [c, p] of each('water', f => f.type === 3 ? f.p.intermittent ? 1 : 0 : null)) { g.globalAlpha = c ? .55 : 1; g.fillStyle = WATER; g.fill(p); if (z >= 9) { g.save(); g.clip(p); g.lineWidth = 5 * u; g.strokeStyle = 'rgba(160,212,250,.4)'; g.stroke(p); g.restore(); } } g.globalAlpha = 1;
  // Flughäfen
  for (const [c, p] of each('aeroway', f => f.type === 3 ? 'area' : f.type === 2 ? f.p.class : null)) { if (c === 'area') { g.fillStyle = '#dccfe0'; g.fill(p); } else { g.strokeStyle = '#b7a6c4'; g.lineWidth = u * (c === 'runway' ? at(z, [[10, 1.6], [14, 12], [17, 60]]) : at(z, [[11, .6], [14, 3], [17, 18]])); g.lineCap = 'butt'; g.stroke(p); g.lineCap = 'round'; } }
  // Häuser mit einem Hauch Schatten
  if (z >= 13) for (const [, p] of each('building', f => f.type === 3 ? 1 : null)) { if (z >= 15) { g.save(); g.translate(1.4 * u * (z - 14), 1.6 * u * (z - 14)); g.fillStyle = 'rgba(66,38,82,.2)'; g.fill(p); g.restore(); } g.fillStyle = z === 13 ? '#dac8cd' : '#e0c9c4'; g.fill(p); if (z >= 15) { g.lineWidth = u; g.strokeStyle = '#b79aa6'; g.stroke(p); } }
  // Straßen: erst alle Ränder, dann die Flächen
  const kind = new Map(ROADS.flatMap(([names], i) => names.map(n => [n, i]))), roads = each('transportation', f => { if (f.type !== 2) return null; const i = kind.get(f.p.class); if (i === undefined) return ['rail', 'transit'].includes(f.p.class) && z >= 8 && f.p.brunnel !== 'tunnel' ? f.p.service && z < 14 ? null : 'rail' : null; return z < ROADS[i][3] ? null : i * 4 + (f.p.ramp ? 2 : 0) + (f.p.brunnel === 'tunnel' ? 1 : 0); });
  const width = id => u * at(z, ROADS[id >> 2][4]) * (id & 2 ? .55 : 1), order = [...roads.keys()].filter(id => id !== 'rail').sort((a, b) => a - b);
  for (const id of order) { const edge = ROADS[id >> 2][2]; if (!edge || z < 8) continue; g.globalAlpha = id & 1 ? .35 : 1; g.strokeStyle = edge; g.lineWidth = width(id) + u * Math.min(2.6, .7 + z * .1); g.stroke(roads.get(id)); }
  for (const id of order) { const [, fill, edge] = ROADS[id >> 2]; g.globalAlpha = id & 1 ? .5 : 1; g.strokeStyle = z < 8 ? edge || fill : fill; if (z < 8) g.globalAlpha = .75; g.lineWidth = width(id); if (!edge && z >= 14 && z < 17) { g.lineCap = 'butt'; g.setLineDash([5 * u, 3.5 * u]); } g.stroke(roads.get(id)); g.setLineDash([]); g.lineCap = 'round'; } g.globalAlpha = 1;
  if (roads.has('rail')) { const p = roads.get('rail'), w = u * at(z, [[8, .6], [13, 1.4], [17, 4]]); g.lineCap = 'butt'; g.strokeStyle = '#8b7a99'; g.lineWidth = w; g.stroke(p); if (z >= 13) { g.strokeStyle = '#fbf6ff'; g.lineWidth = w * .55; g.setLineDash([6 * u, 6 * u]); g.stroke(p); g.setLineDash([]); } g.lineCap = 'round'; }
  // Grenzen
  for (const [c, p] of [...each('boundary', f => f.type !== 2 || f.p.maritime ? null : f.p.admin_level === 2 ? f.p.disputed ? 1 : 2 : f.p.admin_level === 4 ? 0 : null)].sort((a, b) => a[0] - b[0])) { g.strokeStyle = c ? INK : 'rgba(92,52,120,.6)'; g.lineWidth = u * (c ? at(z, [[3, 1.1], [8, 2.2], [14, 4]]) : at(z, [[4, .7], [8, 1.3], [14, 2.4]])); if (c < 2) g.setLineDash([6 * u, 4 * u]); g.stroke(p); g.setLineDash([]); }
}
