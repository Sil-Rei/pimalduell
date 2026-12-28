/* Holt und malt Kacheln neben der Seite her, damit das Studio dabei flüssig bleibt. */
import { makeTile } from './tile-load.mjs';
self.onmessage = async e => {
  const { id, z, x, y, size } = e.data;
  try { const c = await makeTile(z, x, y, size); if (!c) return self.postMessage({ id }); const bitmap = c.transferToImageBitmap(); self.postMessage({ id, bitmap }, [bitmap]); } catch (err) { self.postMessage({ id, failed: true, gone: Boolean(err.gone) }); }
};
