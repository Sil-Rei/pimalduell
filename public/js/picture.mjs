/* Was seh ich da? Zeichnet ein Bild, das nach und nach erkennbar wird: scharf gestellt, aufgedeckt, herausgezoomt oder verpixelt. */
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), INK = '#1b2540', GOLD = '#edae48';
const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const COLS = 8, ROWS = 5;
export function createPuzzle({ effect = 'blur', seed = 1, onStep = () => {} } = {}) {
  const canvas = document.createElement('canvas'), g = canvas.getContext('2d'), small = document.createElement('canvas'), sg = small.getContext('2d'), r = rng(seed); canvas.width = 960; canvas.height = 600;
  const order = Array.from({ length: COLS * ROWS }, (_, i) => i); for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  const rank = []; order.forEach((tile, i) => { rank[tile] = i; }); const focus = [.34 + r() * .32, .32 + r() * .3]; let img = null, crop = null, step = -1, p = 0;
  function cover() { const W = canvas.width, H = canvas.height; g.fillStyle = INK; g.fillRect(0, 0, W, H); }
  function tile(x, y, w, h, k) {   // ein Feld klappt weg wie eine Anzeigetafel
    if (k >= 1) return; const hh = h * (1 - k), top = y + (h - hh) / 2; g.fillStyle = (Math.round(x / w) + Math.round(y / h)) % 2 ? '#33292b' : '#2e3c5f'; g.fillRect(x, top, w + .5, hh + .5);
    g.fillStyle = GOLD; const n = 8; for (let i = 0; i < n; i++) g.fillRect(x + i * w / n, top, i ? 1.5 : 3, hh * (i ? .1 : .2));
  }
  function shrink(w, h) { w = Math.max(1, Math.round(w)); h = Math.max(1, Math.round(h)); if (small.width !== w || small.height !== h) { small.width = w; small.height = h; } sg.imageSmoothingEnabled = true; sg.imageSmoothingQuality = 'high'; }
  function draw(progress) {
    p = clamp(progress); const W = canvas.width, H = canvas.height; if (!img) return cover(); const [sx, sy, sw, sh] = crop; let now = -1; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    if (p >= 1) { g.drawImage(img, sx, sy, sw, sh, 0, 0, W, H); return; }
    if (effect === 'tiles') { g.drawImage(img, sx, sy, sw, sh, 0, 0, W, H); const w = W / COLS, h = H / ROWS, at = p * (order.length + 1); now = Math.floor(at); for (let i = 0; i < order.length; i++) tile(i % COLS * w, Math.floor(i / COLS) * h, w, h, clamp((at - rank[i]) * 1.8)); }
    else if (effect === 'zoom') { const k = 11 * (1 / 11) ** (p ** .85), w = sw / k, h = sh / k, e = 1 - (k - 1) / 10, cx = sx + sw * (focus[0] + (.5 - focus[0]) * e), cy = sy + sh * (focus[1] + (.5 - focus[1]) * e), x = clamp(cx - w / 2, sx, sx + sw - w), y = clamp(cy - h / 2, sy, sy + sh - h); g.drawImage(img, x, y, w, h, 0, 0, W, H); now = Math.floor(p * 26); }
    else if (effect === 'pixel') { const steps = 16; now = Math.floor(p * steps); const cols = Math.round(7 * 28 ** (now / steps)); shrink(cols, cols * H / W); sg.drawImage(img, sx, sy, sw, sh, 0, 0, small.width, small.height); g.imageSmoothingEnabled = false; g.drawImage(small, 0, 0, W, H); }
    else { // Unschärfe: erst verkleinern, dann weichzeichnen. So bleibt es auch auf dem Handy flüssig.
      const radius = 78 * (1 - p) ** 1.9, scale = 1 / (1 + radius / 5), pad = 1 + 2 * radius / W; shrink(W * scale, H * scale); if ('filter' in sg) sg.filter = `blur(${(radius * scale).toFixed(2)}px)`;
      sg.drawImage(img, sx, sy, sw, sh, small.width * (1 - pad) / 2, small.height * (1 - pad) / 2, small.width * pad, small.height * pad); if ('filter' in sg) sg.filter = 'none'; g.drawImage(small, 0, 0, W, H); now = Math.floor(p * 26); }
    if (now !== step) { if (step >= 0) onStep(effect, p); step = now; }
  }
  cover();
  return {
    canvas, draw, get ready() { return Boolean(img); }, get progress() { return p; },
    async load(src) {
      const i = new Image(); i.src = src; await i.decode(); const ratio = clamp(i.naturalWidth / i.naturalHeight, .78, 1.75), w = Math.min(i.naturalWidth, i.naturalHeight * ratio), h = Math.min(i.naturalHeight, i.naturalWidth / ratio);
      canvas.width = ratio >= 1 ? 960 : Math.round(960 * ratio); canvas.height = Math.round(canvas.width / ratio);
      crop = [(i.naturalWidth - w) / 2, (i.naturalHeight - h) * (ratio === .78 ? .2 : .5), w, h]; img = i; draw(p);
    },
  };
}
