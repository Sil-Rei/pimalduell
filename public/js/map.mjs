/* Die Landkarte: Übersicht aus Natural-Earth-Daten, selbst gezeichnet. Beim Reinzoomen blenden Kacheln mit Straßen, Wald und Häusern ein. */
import { km } from './units.mjs';
import { createLayer, scaleAt, zoomAt, available, DEEP } from './tiles.mjs';
const W = 1000, rad = Math.PI / 180;
export const project = (lon, lat) => [(lon + 180) / 360 * W, (.5 - Math.log(Math.tan(Math.PI / 4 + Math.max(-85, Math.min(85, lat)) * rad / 2)) / (2 * Math.PI)) * W];
export const unproject = (x, y) => ({ lon: x / W * 360 - 180, lat: (2 * Math.atan(Math.exp((.5 - y / W) * 2 * Math.PI)) - Math.PI / 2) / rad });
export function distance(a, b) { const h = Math.sin((b.lat - a.lat) * rad / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin((b.lon - a.lon) * rad / 2) ** 2; return 12742.0176 * Math.asin(Math.sqrt(Math.min(1, h))); }
const REGIONS = { germany: { box: [5.3, 15.6, 47.1, 55.2], limit: [4, 17, 46, 57], file: 'europe', states: true }, europe: { box: [-25, 42, 34.5, 70.5], limit: [-33, 43, 32, 73], file: 'europe' }, world: { box: [-172, 180, -56, 77], limit: [-180, 180, -85, 85], file: 'world' }, america: { box: [-128, -64, 22, 52], limit: [-179, -50, 14, 75], file: 'world', lines: '/media/map-states.json' } };
// TopoJSON zu gezeichneten Pfaden in Weltkoordinaten 0 bis 1000.
export function decode(topology) {
  const { scale: [kx, ky], translate: [tx, ty] } = topology.transform;
  const arcs = topology.arcs.map(arc => { let x = 0, y = 0; return arc.map(([dx, dy]) => { x += dx; y += dy; return project(x * kx + tx, y * ky + ty); }); });
  const line = ids => { const out = []; ids.forEach((id, n) => { const a = id < 0 ? [...arcs[~id]].reverse() : arcs[id]; out.push(...(n ? a.slice(1) : a)); }); return out; };
  const layers = {};
  for (const [name, object] of Object.entries(topology.objects)) layers[name] = (object.geometries || [object]).filter(g => g.type).map(g => {
    const rings = g.type === 'Polygon' ? g.arcs.map(line) : g.type === 'MultiPolygon' ? g.arcs.flat().map(line) : g.type === 'LineString' ? [line(g.arcs)] : g.type === 'MultiLineString' ? g.arcs.map(line) : [];
    let box = [1e9, 1e9, -1e9, -1e9]; for (const r of rings) for (const [x, y] of r) box = [Math.min(box[0], x), Math.min(box[1], y), Math.max(box[2], x), Math.max(box[3], y)];
    return { rings, box, closed: g.type.includes('Polygon'), p: g.properties || {} };
  });
  return layers;
}
const toPath = f => { const p = new Path2D(); for (const r of f.rings) { r.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y)); if (f.closed) p.closePath(); } return p; };
const loaded = new Map(), grids = new Map(); let relief = null;
// Grenzen der US-Bundesstaaten und der kanadischen Provinzen, nur für die Amerikakarte.
function loadGrid(url) {
  if (!grids.has(url)) grids.set(url, fetch(url).then(r => r.json()).then(rings => { const p = new Path2D(); for (const r of rings) { r.forEach(([x, y], i) => i ? p.lineTo(...project(x, y)) : p.moveTo(...project(x, y))); p.closePath(); } return p; }).catch(() => { grids.delete(url); return null; }));
  return grids.get(url);
}
/* Fläche, Fluss oder Gebirgskamm aus der Auflösung, als Pfad in Weltkoordinaten. Die Box umfasst nur die großen Teile. */
function shapeOf(s) {
  const path = new Path2D(), parts = s.parts.map(r => r.map(([lon, lat]) => project(lon, lat))), boxes = parts.map(r => [Math.min(...r.map(p => p[0])), Math.min(...r.map(p => p[1])), Math.max(...r.map(p => p[0])), Math.max(...r.map(p => p[1]))]), size = b => Math.max(b[2] - b[0], b[3] - b[1]), top = Math.max(...boxes.map(size));
  parts.forEach(r => { r.forEach(([x, y], i) => i ? path.lineTo(x, y) : path.moveTo(x, y)); if (s.closed) path.closePath(); else if (r.length === 1) path.lineTo(r[0][0] + 1e-6, r[0][1]); });
  const big = boxes.filter(b => size(b) >= top * .3), lat = s.parts[0][0][1]; return { ...s, path, box: [Math.min(...big.map(b => b[0])), Math.min(...big.map(b => b[1])), Math.max(...big.map(b => b[2])), Math.max(...big.map(b => b[3]))], band: s.ridge ? s.wide * 2 / 40075 * W / Math.cos(lat * rad) : 0 };
}
export const preload = region => load(REGIONS[region]?.file || 'world');
function load(name) {
  if (!loaded.has(name)) loaded.set(name, fetch('/media/map-' + name + '.json').then(r => { if (!r.ok) throw Error('Karte'); return r.json(); }).then(d => { const l = {}; for (const part of d.parts) for (const [k, list] of Object.entries(decode(part))) l[k] = list.map(f => ({ ...f, path: toPath(f) })); return l; }).catch(e => { loaded.delete(name); throw e; }));
  return loaded.get(name);
}
/* relief.webp: Rot = Schattierung (128 ist flach), Grün = Höhe. Wird einmal nach Mercator umgerechnet. */
function loadRelief() {
  relief ||= new Promise(resolve => { const img = new Image(); img.onload = () => {
    const w = 2048, h = 2048, a = document.createElement('canvas'); a.width = img.width; a.height = img.height; const g = a.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0); const src = g.getImageData(0, 0, img.width, img.height).data;
    const o = document.createElement('canvas'); o.width = w; o.height = h; const og = o.getContext('2d'), out = og.createImageData(w, h);
    for (let y = 0; y < h; y++) { const lat = unproject(0, (y + .5) / h * W).lat, sy = Math.min(img.height - 1, Math.floor((90 - lat) / 180 * img.height)) * img.width; for (let x = 0; x < w; x++) { const i = (sy + Math.floor(x / w * img.width)) * 4, j = (y * w + x) * 4, s = src[i] - 128, e = src[i + 1]; if (s < 0) { out.data[j] = 60; out.data[j + 1] = 40; out.data[j + 2] = 70; out.data[j + 3] = Math.min(165, -s * 2.1); } else { out.data[j] = out.data[j + 1] = 255; out.data[j + 2] = 235; out.data[j + 3] = Math.min(140, s * 1.5 + Math.max(0, e - 40) * .35); } } }
    og.putImageData(out, 0, 0); resolve(o); }; img.onerror = () => resolve(null); img.src = '/media/relief.webp'; });
  return relief;
}
const LAND = ['#f6d58b', '#f2b9a0', '#cfe0a0', '#e9c1d6', '#b8dcc4', '#f3e3b4', '#cdbfe6', '#f0c98f'];
export function mountMap(canvas, { region = 'world', marker = null, locked = false, color = '#ff3d57', onPick = () => {}, onSound = () => {} } = {}) {
  const spec = REGIONS[region] || REGIONS.world, g = canvas.getContext('2d'); let layers = null, under = null, edge = null, shade = null, grid = null, w = 0, h = 0, dpr = 1, view = { x: 500, y: 400, s: 1 }, home = null, pin = marker, dropAt = 0, entries = [], target = null, targetAt = 0, alive = true, dirty = true, fly = null, hover = null;
  const [x0, y0] = project(spec.box[0], spec.box[3]), [x1, y1] = project(spec.box[1], spec.box[2]), [lx0, ly0] = project(spec.limit[0], spec.limit[3]), [lx1, ly1] = project(spec.limit[1], spec.limit[2]);
  const fit = (a, b, c, d, pad = 1.04) => ({ x: (a + c) / 2, y: (b + d) / 2, s: Math.min(w / ((c - a) * pad), h / ((d - b) * pad)) });
  const screen = p => { const [x, y] = project(p.lon, p.lat); return [(x - view.x) * view.s + w / 2, (y - view.y) * view.s + h / 2]; };
  const minScale = () => Math.max(home.s * .92, Math.min(w / (lx1 - lx0), h / (ly1 - ly0)));
  const tiles = createLayer(() => { dirty = true; }), maxScale = () => available() ? scaleAt(DEEP + .4) : home.s * 16; let goal = null, slide = null, last = 0;
  function clampView() { view.s = Math.min(maxScale(), Math.max(minScale(), view.s)); const hw = w / 2 / view.s, hh = h / 2 / view.s, c = (v, a, b, half) => b - a <= half * 2 ? (a + b) / 2 : Math.min(b - half, Math.max(a + half, v)); view.x = c(view.x, lx0, lx1, hw); view.y = c(view.y, ly0, ly1, hh); }
  function size() { const r = canvas.getBoundingClientRect(); if (!r.width) return; dpr = Math.min(2, devicePixelRatio || 1); w = r.width; h = r.height; canvas.width = w * dpr; canvas.height = h * dpr; const was = home; home = fit(x0, y0, x1, y1); if (!was) view = { ...home }; clampView(); dirty = true; }
  const watch = new ResizeObserver(size); watch.observe(canvas);
  const visible = f => { const hw = w / 2 / view.s, hh = h / 2 / view.s; return f.box[2] > view.x - hw && f.box[0] < view.x + hw && f.box[3] > view.y - hh && f.box[1] < view.y + hh; };
  function drawPin(p, fill, { label = '', at = 0, big = false, star = false } = {}) {
    const [x, y] = screen(p), since = at ? (performance.now() - at) / 1000 : 9, fall = since < .42 ? (1 - since / .42) ** 2 * 60 : since < .62 ? -Math.sin((since - .42) / .2 * Math.PI) * -5 : 0, s = big ? 1.25 : 1; if (since < .7) dirty = true;
    g.save(); g.fillStyle = 'rgba(20,8,50,.34)'; g.beginPath(); g.ellipse(x + 3, y + 1, 8 * s, 3.4 * s, 0, 0, 7); g.fill(); g.translate(x, y - fall); g.scale(s, s);
    g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-3, -9, -12.5, -13, -12.5, -24); g.arc(0, -24, 12.5, Math.PI, 0); g.bezierCurveTo(12.5, -13, 3, -9, 0, 0); g.closePath(); g.fillStyle = fill; g.fill(); g.lineWidth = 2.6; g.strokeStyle = '#1b0f3d'; g.stroke();
    g.fillStyle = star ? '#1b0f3d' : '#fff'; if (star) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? 3.2 : 7.4; g.lineTo(Math.cos(a) * q, -24 + Math.sin(a) * q); } g.fill(); } else { g.beginPath(); g.arc(0, -24, 4.8, 0, 7); g.fill(); } g.restore();
    if (label && since > .3) { g.font = '750 15px Anybody, sans-serif'; const tw = g.measureText(label).width, bx = Math.min(w - tw - 22, Math.max(6, x - tw / 2 - 8)), by = y - 44 * s - 27 < 4 ? y + 10 : y - 44 * s - 27; g.fillStyle = star ? '#ffc42e' : fill; g.beginPath(); g.roundRect(bx, by, tw + 16, 25, 5); g.fill(); g.lineWidth = 2; g.strokeStyle = '#1b0f3d'; g.stroke(); g.fillStyle = star ? '#1b0f3d' : '#fff'; g.fillText(label, bx + 8, by + 17.5); }
  }
  /* Das Ziel leuchtet golden auf: Flächen blenden ein, Flüsse laufen von einem Ende zum anderen. */
  function drawShape(s, px) {
    const k = Math.min(1, (performance.now() - targetAt) / 900); if (k < 1) dirty = true; g.save(); g.lineCap = g.lineJoin = 'round'; g.globalAlpha = k;
    if (s.closed) { g.fillStyle = 'rgba(255,196,46,.62)'; g.fill(s.path); g.lineWidth = 6 * px; g.strokeStyle = '#1b0f3d'; g.stroke(s.path); g.lineWidth = 3 * px; g.strokeStyle = '#ffc42e'; g.stroke(s.path); }
    else { if (s.band) { g.lineWidth = s.band; g.strokeStyle = 'rgba(255,196,46,.55)'; g.stroke(s.path); } g.lineWidth = 9 * px; g.strokeStyle = '#1b0f3d'; g.stroke(s.path); g.lineWidth = 5 * px; g.strokeStyle = '#ffc42e'; g.stroke(s.path); }
    g.restore();
  }
  // Name des Ziels ohne Nadel, wenn die Form selbst schon groß genug zu sehen ist
  function tag({ point, label }) { const [x, y] = screen(point); g.save(); g.globalAlpha = Math.min(1, Math.max(0, (performance.now() - targetAt) / 500 - .6)); if (g.globalAlpha < 1) dirty = true; g.font = '800 17px Anybody, sans-serif'; const tw = g.measureText(label).width, bx = Math.min(w - tw - 24, Math.max(6, x - tw / 2 - 9)), by = Math.min(h - 32, Math.max(6, y - 14)); g.fillStyle = '#ffc42e'; g.beginPath(); g.roundRect(bx, by, tw + 18, 28, 5); g.fill(); g.lineWidth = 2; g.strokeStyle = '#1b0f3d'; g.stroke(); g.fillStyle = '#1b0f3d'; g.fillText(label, bx + 9, by + 19.5); g.restore(); }
  /* Maßstab als Stück Maßband unten links, passt sich dem Zoom an. */
  function drawScale() {
    const lat = unproject(view.x, view.y).lat, perPx = 40075 * Math.cos(lat * rad) / W / view.s, want = perPx * Math.min(170, w * .3), p = 10 ** Math.floor(Math.log10(want)), n = [5, 2, 1].find(f => f * p <= want) * p, len = n / perPx, x = 12, y = h - 34; g.save(); g.fillStyle = '#ffc42e'; g.beginPath(); g.roundRect(x, y, len, 22, 3); g.fill(); g.fillStyle = '#1b0f3d';
    for (let i = 0; i <= 10; i++) g.fillRect(x + len * i / 10 - (i === 10 ? 1.5 : 0), y, i % 5 ? 1 : 1.6, i % 5 ? 5 : 9); g.font = '800 12px Anybody, sans-serif'; g.textAlign = 'center'; g.fillText((n < 1 ? Math.round(n * 1000) + ' m' : km(n) + ' km'), x + len / 2, y + 19); g.restore();
  }
  function draw() {
    if (!alive) return; requestAnimationFrame(draw); if (!w || !home) { size(); return; }
    if (fly) { const k = Math.min(1, (performance.now() - fly.at) / fly.ms), e = k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2; view.s = fly.from.s * (fly.to.s / fly.from.s) ** e; view.x = fly.from.x + (fly.to.x - fly.from.x) * e; view.y = fly.from.y + (fly.to.y - fly.from.y) * e; clampView(); dirty = true; if (k >= 1) fly = null; }
    // Weicher Zoom und Nachlaufen beim Ziehen
    const now = performance.now(), dt = Math.min(60, now - last); last = now;
    if (goal) { const step = (goal.s / view.s) ** (1 - Math.exp(-dt * .016)); if (Math.abs(Math.log(goal.s / view.s)) < .003) { zoomNow(goal.s / view.s, goal.x, goal.y); goal = null; } else zoomNow(step, goal.x, goal.y); }
    if (slide) { view.x -= slide.x * dt / view.s; view.y -= slide.y * dt / view.s; const fade = Math.exp(-dt * .006); slide.x *= fade; slide.y *= fade; if (Math.hypot(slide.x, slide.y) < .02) slide = null; clampView(); dirty = true; }
    if (!dirty) return; dirty = false; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const sea = g.createLinearGradient(0, 0, 0, h); sea.addColorStop(0, '#2a6fc4'); sea.addColorStop(1, '#1e53a8'); g.fillStyle = sea; g.fillRect(0, 0, w, h); if (!layers) return;
    const zf = zoomAt(view.s), start = Math.max(3.6, zoomAt(home.s) + .35), blend = available() ? Math.min(1, Math.max(0, (zf - start) / .7)) : 0;
    const world = () => { g.save(); g.translate(w / 2, h / 2); g.scale(view.s, view.s); g.translate(-view.x, -view.y); g.lineJoin = 'round'; };
    const px = 1 / view.s, land = layers.land.filter(visible), deep = view.s / (900 / W);
    // Decken die Kacheln schon alles ab, kann die grobe Karte darunter wegbleiben.
    if (!(blend === 1 && covered)) { world(); overview(px, land, deep); g.restore(); }
    const was = covered; covered = blend > 0 ? tiles.draw(g, view, w, h, dpr, blend) : false; if (was && !covered) dirty = true; if (canvas.dataset.tiles !== String(blend > 0)) canvas.dataset.tiles = blend > 0;
    world();
    // Auf der Deutschlandkarte bleiben die Nachbarn blass, bis man nah dran ist.
    if (spec.states && blend) { g.globalAlpha = blend * Math.min(1, Math.max(0, 7.6 - zf)) * .5; if (g.globalAlpha > .01) { g.fillStyle = '#c3b6df'; for (const f of land) if (f.p.i !== 'DE') g.fill(f.path); } g.globalAlpha = 1; }
    if (target?.shape) drawShape(target.shape, px); g.restore(); if (!target) drawScale(); marks(land);
  }
  let covered = false;
  function overview(px, land, deep) {
    // Rund um den Kartenausschnitt geht das Land blass weiter, statt an der Datengrenze abzubrechen.
    if (under) { const frame = () => g.rect(edge[0], edge[1], edge[2] - edge[0], edge[3] - edge[1]), rest = under.filter(visible); g.save(); g.beginPath(); g.rect(-W, -W, W * 3, W * 3); frame(); g.clip('evenodd'); g.fillStyle = '#8fa3cf'; for (const f of rest) g.fill(f.path); g.lineWidth = px; g.strokeStyle = 'rgba(27,15,61,.16)'; for (const f of rest) g.stroke(f.path); g.restore(); g.save(); g.beginPath(); frame(); g.clip(); }
    // Wasserlinien wie auf gestochenen Karten
    for (const [width, col] of [[22, 'rgba(110,180,240,.22)'], [13, 'rgba(140,205,250,.3)'], [6, 'rgba(190,230,255,.45)']]) { g.lineWidth = width * px; g.strokeStyle = col; for (const f of land) g.stroke(f.path); }
    for (const f of land) { const focus = !spec.states || f.p.i === 'DE'; g.fillStyle = focus ? (spec.states ? '#fbe3a1' : LAND[(f.p.c || 0) % 8]) : '#c9bfe0'; g.fill(f.path); }
    if (shade) { g.save(); const clip = new Path2D(); for (const f of land) clip.addPath(f.path); g.clip(clip); g.globalAlpha = spec.states ? .5 : .85; g.imageSmoothingQuality = 'high'; g.drawImage(shade, 0, 0, W, W); g.restore(); }
    if (layers.rivers) { g.strokeStyle = '#3d86d6'; for (const f of layers.rivers) { const rank = f.p.scalerank ?? 5; if (rank > 2 + Math.log2(Math.max(1, deep)) * 1.35 || !visible(f)) continue; g.lineWidth = Math.max(.7, 2.3 - rank * .22) * px; g.stroke(f.path); } }
    if (layers.lakes) { g.fillStyle = '#3d86d6'; for (const f of layers.lakes) if ((f.p.scalerank ?? 5) <= 2 + Math.log2(Math.max(1, deep)) * 1.5 && visible(f)) g.fill(f.path); }
    if (spec.states && layers.states) { g.setLineDash([5 * px, 3 * px]); g.lineWidth = 1.2 * px; g.strokeStyle = 'rgba(92,52,120,.75)'; for (const f of layers.states) if (visible(f)) g.stroke(f.path); g.setLineDash([]); }
    if (grid) { g.lineWidth = 1 * px; g.strokeStyle = 'rgba(92,52,120,.55)'; g.stroke(grid); }
    g.lineWidth = 1.4 * px; g.strokeStyle = '#5c3478'; for (const f of land) g.stroke(f.path); if (under) g.restore();
  }
  function marks(land) {
    // Auflösung: Linie wächst vom Tipp zum Ziel, dazu läuft die Entfernung mit
    if (target) {
      const since = (performance.now() - targetAt) / 1000; g.font = '700 13px Anybody, sans-serif'; g.fillStyle = 'rgba(40,16,70,.78)'; g.textAlign = 'center';
      const taken = []; if (since > .5) for (const f of [...land].sort((p, q) => (q.box[2] - q.box[0]) * (q.box[3] - q.box[1]) - (p.box[2] - p.box[0]) * (p.box[3] - p.box[1]))) { if (!f.p.n || f.p.x === undefined) continue; const width = (f.box[2] - f.box[0]) * view.s; if (width < 62 || width < f.p.n.length * 7.4) continue; const [x, y] = screen({ lon: f.p.x, lat: f.p.y }), half = g.measureText(f.p.n).width / 2 + 4; if (x - half < 0 || x + half > w || taken.some(t => Math.abs(t[0] - x) < t[2] + half && Math.abs(t[1] - y) < 17)) continue; taken.push([x, y, half]); g.fillText(f.p.n, x, y); } g.textAlign = 'left';
      for (const e of entries) { if (!e.point) continue; const k = Math.min(1, Math.max(0, (since - .5) / 1.1)); if (k < 1) dirty = true; const goal = e.goal || target.point, [ax, ay] = screen(e.point), [bx, by] = screen(goal); if (Math.hypot(bx - ax, by - ay) < 2) continue; const ex = ax + (bx - ax) * k, ey = ay + (by - ay) * k; g.lineWidth = 6; g.strokeStyle = '#1b0f3d'; g.beginPath(); g.moveTo(ax, ay); g.lineTo(ex, ey); g.stroke(); g.lineWidth = 3; g.strokeStyle = e.color; g.stroke();
        if (Math.hypot(bx - ax, by - ay) > 70) { const t = km((e.error ?? distance(e.point, goal)) * k) + ' km', part = entries.indexOf(e) ? .68 : .36, mx = ax + (bx - ax) * part * k, my = ay + (by - ay) * part * k; g.font = '750 14px Anybody, sans-serif'; const tw = g.measureText(t).width; g.fillStyle = '#1b0f3d'; g.beginPath(); g.roundRect(mx - tw / 2 - 7, my - 12, tw + 14, 23, 4); g.fill(); g.fillStyle = '#fff'; g.fillText(t, mx - tw / 2, my + 5); } }
    }
    for (const e of entries) if (e.point) drawPin(e.point, e.color, { label: e.label, at: e.at }); if (target) { const b = target.shape?.box, size = b ? Math.max(b[2] - b[0], b[3] - b[1]) * view.s : 0; if (size > 26) tag(target); else drawPin(target.point, '#ffc42e', { label: target.label, at: targetAt, big: true, star: true }); }
    if (pin && !entries.length) drawPin(pin, color, { at: dropAt });
    if (hover && !locked && !pin) { g.strokeStyle = 'rgba(27,15,61,.55)'; g.lineWidth = 1.5; g.beginPath(); g.arc(hover[0], hover[1], 11, 0, 7); g.moveTo(hover[0] - 17, hover[1]); g.lineTo(hover[0] + 17, hover[1]); g.moveTo(hover[0], hover[1] - 17); g.lineTo(hover[0], hover[1] + 17); g.stroke(); }
  }
  const place = (x, y) => { const p = unproject((x - w / 2) / view.s + view.x, (y - h / 2) / view.s + view.y), [a, b, c, d] = spec.limit; if (p.lon < a || p.lon > b || p.lat < c || p.lat > d) return; pin = { lat: Number(p.lat.toFixed(5)), lon: Number(p.lon.toFixed(5)) }; dropAt = performance.now(); dirty = true; onPick(pin); };
  function zoom(f, x = w / 2, y = h / 2) { fly = slide = null; const from = goal?.s || view.s; goal = { s: Math.min(maxScale(), Math.max(minScale(), from * f)), x, y }; dirty = true; }
  function zoomNow(f, x, y) { const bx = (x - w / 2) / view.s + view.x, by = (y - h / 2) / view.s + view.y; view.s *= f; view.s = Math.min(maxScale(), Math.max(minScale(), view.s)); view.x = bx - (x - w / 2) / view.s; view.y = by - (y - h / 2) / view.s; clampView(); dirty = true; }
  const points = new Map(); let moved = 0, pinch = 0, trail = []; const at = e => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const on = (name, fn, o) => canvas.addEventListener(name, fn, o);
  on('pointerdown', e => { canvas.setPointerCapture?.(e.pointerId); points.set(e.pointerId, at(e)); moved = points.size > 1 ? 99 : 0; pinch = 0; slide = goal = null; trail = []; });
  on('pointermove', e => { const p = at(e), was = points.get(e.pointerId); hover = e.pointerType === 'mouse' ? p : null; if (!was) { dirty = true; return; } const dx = p[0] - was[0], dy = p[1] - was[1]; points.set(e.pointerId, p); if (points.size === 2) { const [a, b] = [...points.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) { fly = null; zoomNow(d / pinch, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } pinch = d; return; } moved += Math.abs(dx) + Math.abs(dy); trail.push([performance.now(), dx, dy]); if (trail.length > 6) trail.shift(); if (moved > 6) { fly = null; view.x -= dx / view.s; view.y -= dy / view.s; clampView(); dirty = true; canvas.classList.add('dragging'); } });
  const up = e => { const p = points.get(e.pointerId); points.delete(e.pointerId); const t = performance.now(), quick = trail.filter(q => t - q[0] < 90); if (p && moved > 6 && moved < 1e9 && !points.size && !pinch && quick.length > 1) { const ms = Math.max(16, t - quick[0][0]); slide = { x: quick.reduce((n, q) => n + q[1], 0) / ms, y: quick.reduce((n, q) => n + q[2], 0) / ms }; } canvas.classList.remove('dragging'); if (p && e.type === 'pointerup' && moved <= 6 && !locked) { place(...p); onSound('pin'); } };
  on('pointerup', up); on('pointercancel', up); on('pointerleave', () => { hover = null; dirty = true; }); on('wheel', e => { e.preventDefault(); const d = e.deltaY * (e.deltaMode ? 33 : 1); zoom(Math.exp(-Math.max(-160, Math.min(160, d)) * (e.ctrlKey ? .012 : .0045)), ...at(e)); }, { passive: false });
  on('keydown', e => { const m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (m && !locked) { e.preventDefault(); const [x, y] = pin ? screen(pin) : [w / 2, h / 2], k = e.shiftKey ? 30 : 7; place(x + m[0] * k, y + m[1] * k); dropAt = 0; } else if (e.key === '+') zoom(2); else if (e.key === '-') zoom(.5); });
  // Der Rand der Europadaten liegt bei allen Ländern auf derselben Linie, knapp innerhalb wird abgeschnitten.
  if (region === 'europe') Promise.all([load('europe'), load('world')]).then(([a, b]) => { const e = 1 / 90, B = a.land.map(f => f.box); edge = [Math.min(...B.map(x => x[0])) + e, Math.min(...B.map(x => x[1])) + e, Math.max(...B.map(x => x[2])) - e, Math.max(...B.map(x => x[3])) - e]; under = b.land; dirty = true; }).catch(() => {});
  load(spec.file).then(l => { layers = l; dirty = true; canvas.dataset.ready = '1'; }).catch(() => { canvas.dataset.ready = 'error'; }); if (spec.lines) loadGrid(spec.lines).then(p => { grid = p; dirty = true; }); loadRelief().then(s => { shade = s; dirty = true; }); size(); draw();
  return {
    zoom, home() { goal = slide = null; fly = { from: { ...view }, to: { ...home }, at: performance.now(), ms: 500 }; dirty = true; },
    setEntries(list) { entries = list.map((e, i) => ({ ...e, at: entries[i]?.at || performance.now() })); dirty = true; },
    reveal(point, label, shape = null) { target = { point, label, shape: shape && shapeOf(shape) }; targetAt = performance.now(); const b = target.shape?.box, all = [...(b ? [[b[0], b[1]], [b[2], b[3]]] : [project(point.lon, point.lat)]), ...entries.map(e => e.point).filter(Boolean).map(p => project(p.lon, p.lat))], xs = all.map(p => p[0]), ys = all.map(p => p[1]); const to = fit(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), 1.55); const near = Math.max(home.s * 5, available() ? scaleAt(9.5) : 0); to.s = Math.min(to.s, near); if (!Number.isFinite(to.s)) to.s = near; goal = slide = null; to.y -= 18 / to.s; fly = { from: { ...view }, to, at: performance.now(), ms: matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 1300 }; dirty = true; },
    destroy() { alive = false; watch.disconnect(); tiles.destroy(); },
  };
}
