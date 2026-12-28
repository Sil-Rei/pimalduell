/* Lädt die Rohdaten einer Kachel und macht ein Bild daraus. */
import { decodeTile, paintTile, shade, DEEPEST, RELIEF } from './tile-paint.mjs';
const canvas = size => { if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(size, size); const c = document.createElement('canvas'); c.width = c.height = size; return c; };
const kept = new Map();
function once(key, make, most = 40) { let p = kept.get(key); if (p) { kept.delete(key); kept.set(key, p); return p; } p = make(); p.catch(() => kept.delete(key)); kept.set(key, p); if (kept.size > most) kept.delete(kept.keys().next().value); return p; }
async function fetchTile(kind, z, x, y) { const r = await fetch(`/tiles/${kind}/${z}/${x}/${y}`); if (r.status === 204) return null; if (!r.ok) throw Object.assign(Error('Kachel ' + r.status), { gone: r.status === 404 }); return r; }
const vector = (z, x, y) => once(`m${z}/${x}/${y}`, async () => { const r = await fetchTile('map', z, x, y); return r ? decodeTile(await r.arrayBuffer()) : null; });
const heights = (z, x, y) => once(`r${z}/${x}/${y}`, async () => {
  const r = await fetchTile('relief', z, x, y); if (!r) return null; const img = await createImageBitmap(await r.blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }), c = canvas(img.width), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0); img.close?.();
  const d = g.getImageData(0, 0, c.width, c.height); d.data.set(shade(d.data, c.width, z, y)); g.putImageData(d, 0, 0); return c;
});
export async function makeTile(z, x, y, size) {
  const a = Math.max(0, z - DEEPEST), b = Math.max(0, z - RELIEF);
  // Fehlt nur das Relief, gibt es die Karte eben flach.
  const [layers, relief] = await Promise.all([vector(z - a, x >> a, y >> a), z > 15 ? null : heights(z - b, x >> b, y >> b).catch(() => null)]); if (!layers) return null;
  const c = canvas(size); paintTile(c.getContext('2d'), size, { z, x, y, layers, relief }); return c;
}
