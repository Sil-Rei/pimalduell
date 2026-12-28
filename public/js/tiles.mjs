/* Kachelebene der Landkarte: weiß, welche Kacheln man gerade sieht, bestellt sie und zeichnet sie in die Karte. */
import { DEEPEST } from './tile-paint.mjs';
const W = 1000, SIDE = 512; export const DEEP = DEEPEST + 3;
export const scaleAt = z => SIDE * 2 ** z / W, zoomAt = s => Math.log2(s * W / SIDE);
let worker = null, jobs = new Map(), count = 0, restUntil = 0, broken = 0;
const images = new Map(), loading = new Set(), listeners = new Set();
export const available = () => Date.now() >= restUntil;
function order(z, x, y, size) {
  const id = ++count;
  if (worker === null) { try { if (typeof OffscreenCanvas === 'undefined' || !new OffscreenCanvas(1, 1).getContext('2d')) throw 0; worker = new Worker(new URL('./tile-worker.mjs', import.meta.url), { type: 'module' }); worker.onmessage = e => { const j = jobs.get(e.data.id); jobs.delete(e.data.id); j?.(e.data); }; worker.onerror = () => { worker = false; for (const [k, j] of [...jobs]) { jobs.delete(k); j({ failed: true }); } }; } catch { worker = false; } }
  if (worker) return new Promise(done => { jobs.set(id, done); worker.postMessage({ id, z, x, y, size }); });
  return import('./tile-load.mjs').then(m => m.makeTile(z, x, y, size)).then(c => ({ bitmap: c })).catch(e => ({ failed: true, gone: e.gone }));
}
function trim(keep) { const most = devicePixelRatio > 1.4 ? 40 : 72; for (const [k, v] of images) { if (images.size <= most) break; if (keep.has(k)) continue; images.delete(k); v.bitmap?.close?.(); } }
/* Je Karte eine Ebene. Die Bilder teilen sich alle Karten. */
export function createLayer(onChange) {
  let wanted = [], alive = true; listeners.add(onChange); const tell = () => listeners.forEach(f => f());
  function pump() {
    if (!alive || !available()) return;
    for (const t of wanted) { if (loading.size >= 6) return; if (images.has(t.key) || loading.has(t.key)) continue; loading.add(t.key);
      order(t.z, t.x, t.y, t.size).then(r => { loading.delete(t.key); if (r.failed) { if (r.gone) restUntil = Infinity; else if (++broken >= 3) { broken = 0; restUntil = Date.now() + 30_000; setTimeout(tell, 30_100); } } else { broken = 0; images.set(t.key, { bitmap: r.bitmap || null }); } tell(); pump(); }); }
  }
  return {
    /* Zeichnet alles Sichtbare. Rückgabe true heißt: Die Kacheln decken das ganze Bild ab. */
    draw(g, view, w, h, dpr, alpha) {
      const z = Math.max(0, Math.min(DEEP, Math.round(zoomAt(view.s) + .2))), n = 2 ** z, step = W / n, size = Math.round(SIDE * (dpr > 1.4 ? dpr : 1.25)), px = v => Math.round(v * dpr) / dpr;
      const x0 = Math.floor((view.x - w / 2 / view.s) / step), x1 = Math.floor((view.x + w / 2 / view.s) / step), y0 = Math.floor((view.y - h / 2 / view.s) / step), y1 = Math.floor((view.y + h / 2 / view.s) / step), list = [], used = new Set(); let whole = true;
      g.save(); g.globalAlpha = alpha; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
      for (let y = Math.max(0, y0); y <= Math.min(n - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(n - 1, x1); x++) {
        const key = z + '/' + x + '/' + y + '@' + size, a = px((x * step - view.x) * view.s + w / 2), b = px((y * step - view.y) * view.s + h / 2), c = px(((x + 1) * step - view.x) * view.s + w / 2), d = px(((y + 1) * step - view.y) * view.s + h / 2);
        list.push({ key, z, x, y, size, far: Math.hypot((a + c - w) / 2, (b + d - h) / 2) }); const hit = images.get(key);
        if (hit) { used.add(key); images.delete(key); images.set(key, hit); if (hit.bitmap) g.drawImage(hit.bitmap, a, b, c - a, d - b); else whole = false; continue; }
        // Noch nicht da: So lange den passenden Ausschnitt einer gröberen Kachel zeigen, darüber schon vorhandene feinere.
        let stand = false; for (let up = 1; up <= 6 && up <= z && !stand; up++) { const k = (z - up) + '/' + (x >> up) + '/' + (y >> up) + '@' + size, p = images.get(k); if (!p?.bitmap) continue; used.add(k); const part = size / 2 ** up; g.drawImage(p.bitmap, x % 2 ** up * part, y % 2 ** up * part, part, part, a, b, c - a, d - b); stand = true; }
        let below = 0; for (let i = 0; i < 4 && z < DEEP; i++) { const cx = i & 1, cy = i >> 1, k = (z + 1) + '/' + (x * 2 + cx) + '/' + (y * 2 + cy) + '@' + size, p = images.get(k); if (!p?.bitmap) continue; used.add(k); below++; const mx = px((a + c) / 2), my = px((b + d) / 2); g.drawImage(p.bitmap, cx ? mx : a, cy ? my : b, cx ? c - mx : mx - a, cy ? d - my : my - b); }
        if (!stand && below < 4) whole = false;
      }
      g.restore(); wanted = list.sort((p, q) => p.far - q.far); if (y0 < 0 || y1 >= n || x0 < 0 || x1 >= n) whole = false; trim(used); pump(); return whole;
    },
    destroy() { alive = false; listeners.delete(onChange); },
  };
}
