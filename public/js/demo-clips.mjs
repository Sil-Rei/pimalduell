/* Vierzehn kurze Clips, einer pro Spiel, live auf eine Leinwand von 320 mal 180 gezeichnet. Rot sitzt links, Blau rechts.
   Jeder Clip bekommt die Sekunden seit Beginn und malt genau dieses eine Bild, es gibt also keinen versteckten Zustand. */
export const W = 320, H = 180;
const INK = '#1b0f3d', PAPER = '#f3f0fb', PAPER2 = '#e2dcf4', GOLD = '#ffc42e', MUTE = '#5d5280', GOOD = '#0c8a5c', BAD = '#c3142f', SIDE = ['#ff3d57', '#2e9bff'], DARK = ['#c3142f', '#0f62b8'], TAU = Math.PI * 2;
const clamp = x => Math.max(0, Math.min(1, x)), seg = (t, a, b) => clamp((t - a) / (b - a)), ease = x => x * x * (3 - 2 * x), mix = (a, b, k) => a + (b - a) * k, back = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2;
/* Umrisse aus Natural Earth, stark vereinfacht: Länge und Breite im Wechsel. */
const LAND = {
  de: [[13.82,48.77,13.72,48.52,13.45,48.57,13.41,48.38,12.74,48.11,12.99,47.85,12.89,47.72,13.07,47.66,13.0,47.47,12.76,47.67,12.24,47.73,12.17,47.61,11.62,47.59,11.24,47.39,10.43,47.58,10.43,47.4,10.16,47.27,10.21,47.37,9.95,47.54,8.56,47.8,8.39,47.67,8.57,47.59,7.59,47.58,7.58,48.11,7.81,48.62,8.2,48.96,7.41,49.17,6.73,49.16,6.35,49.46,6.5,49.8,6.1,50.05,6.37,50.32,6.34,50.48,6.17,50.52,6.25,50.61,6.01,50.71,6.06,50.91,5.86,51.02,6.15,51.15,6.06,51.21,6.21,51.39,5.93,51.82,6.74,51.91,6.81,51.98,6.68,52.06,7.03,52.23,6.97,52.45,6.67,52.54,7.02,52.63,7.19,53.25,7.37,53.3,7.02,53.38,7.23,53.67,8.03,53.71,8.21,53.41,8.27,53.61,8.55,53.54,8.5,53.36,8.59,53.87,9.21,53.87,9.83,53.54,8.83,54.04,9.0,54.03,8.81,54.18,8.96,54.32,8.6,54.34,9.01,54.51,8.66,54.9,9.95,54.78,10.03,54.56,9.84,54.48,10.2,54.46,10.14,54.32,10.32,54.44,10.73,54.31,11.14,54.39,11.07,54.18,10.75,54.05,10.9,53.96,11.46,53.91,11.69,54.16,12.12,54.1,12.53,54.49,12.92,54.43,12.44,54.39,12.41,54.25,13.01,54.44,13.48,54.09,13.81,54.1,13.91,53.94,13.82,53.85,14.26,53.75,14.44,53.25,14.12,52.85,14.64,52.58,14.55,52.38,14.76,52.08,14.59,51.8,14.71,51.53,14.96,51.44,14.96,51.06,14.76,50.81,14.29,51.04,14.35,50.88,13.56,50.71,12.95,50.4,12.51,50.39,12.3,50.16,12.08,50.32,12.52,49.9,12.38,49.74,12.64,49.43,13.82,48.77]],
  it: [[7.02,45.93,7.84,45.92,8.4,46.45,8.44,46.24,8.81,46.09,8.77,45.98,9.0,45.82,9.28,46.5,9.43,46.5,9.54,46.3,9.92,46.37,10.08,46.22,10.03,46.53,10.19,46.63,10.44,46.54,10.45,46.86,11.0,46.77,11.17,46.96,12.18,47.09,12.13,46.91,12.41,46.69,13.7,46.52,13.37,46.29,13.64,46.18,13.46,46.01,13.61,45.99,13.57,45.83,13.85,45.58,13.57,45.79,13.4,45.68,13.12,45.77,13.08,45.64,12.42,45.44,12.58,45.55,12.4,45.54,12.15,45.31,12.53,44.97,12.42,44.8,12.27,44.83,12.37,44.25,13.62,43.56,14.08,42.6,14.74,42.08,15.17,41.93,16.14,41.92,16.18,41.78,15.9,41.61,15.96,41.46,18.01,40.65,18.52,40.14,18.39,39.82,18.07,39.91,17.86,40.29,16.98,40.49,16.49,39.78,17.16,39.41,17.17,38.96,16.59,38.8,16.57,38.43,16.08,37.94,15.68,37.95,15.63,38.22,15.92,38.52,15.84,38.65,16.22,38.86,15.62,40.08,15.26,40.03,14.91,40.24,15.0,40.4,14.78,40.67,14.34,40.57,14.47,40.73,14.05,40.79,13.72,41.25,13.04,41.23,11.83,42.03,11.66,42.28,11.11,42.39,11.16,42.56,10.73,42.8,10.76,42.92,10.5,42.94,10.53,43.25,10.09,44.03,8.76,44.43,8.07,43.9,7.5,43.79,7.66,44.18,7.34,44.12,6.97,44.25,6.84,44.53,7.06,44.68,7.0,44.83,6.6,45.1,7.11,45.26,7.16,45.41,6.78,45.78,7.02,45.93],[15.53,38.3,15.65,38.28,15.09,37.48,15.33,37.01,15.16,36.92,15.09,36.65,14.49,36.79,14.28,37.04,13.17,37.49,12.66,37.57,12.43,37.8,12.49,38.02,12.73,38.19,12.9,38.03,13.32,38.22,13.79,37.97,15.53,38.3],[9.66,40.8,9.8,40.46,9.63,40.26,9.73,40.08,9.52,39.1,9.01,39.26,9.03,39.0,8.64,38.86,8.37,39.22,8.5,39.72,8.38,40.47,8.15,40.59,8.19,40.96,8.52,40.83,9.23,41.26,9.56,41.13,9.51,41.02,9.66,41.0,9.5,40.93,9.66,40.8]],
};
let g, looks = [0, 1], sheet = null, stage = null;
export function setSheet(img) { sheet = img; }
const font = (size, weight = 700, wide = false) => { g.font = `${weight} ${size}px ${wide ? 'Anybody,' : ''}Schibsted,sans-serif`; };
const box = (x, y, w, h, r, fill) => { g.fillStyle = fill; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
const disc = (x, y, r, fill) => { g.fillStyle = fill; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
const line = (pts, color, width, round = true) => { g.strokeStyle = color; g.lineWidth = width; g.lineCap = round ? 'round' : 'butt'; g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
const word = (str, x, y, size, color, { align = 'center', weight = 750, wide = false } = {}) => { font(size, weight, wide); g.textAlign = align; g.textBaseline = 'middle'; g.fillStyle = color; g.fillText(str, x, y); };
const at = (x, y, s, fn, turn = 0) => { if (s <= 0) return; g.save(); g.translate(x, y); g.rotate(turn); g.scale(s, s); fn(); g.restore(); };
const fade = (a, fn) => { if (a <= 0) return; g.save(); g.globalAlpha *= a; fn(); g.restore(); };
/* Schild mit Text, das aufploppt. Die Mitte liegt auf x, die Oberkante auf y. */
const sign = (str, x, y, fill, k = 1, { color = '#fff', size = 13, pad = 9, h = size + 11 } = {}) => at(x, y + h / 2, back(k), () => { font(size, 800); const w = g.measureText(str).width + pad * 2; box(-w / 2, -h / 2, w, h, 5, fill); word(str, 0, .5, size, color, { weight: 800 }); });
const X = [40, 280];
/* Was jemand sagt, steht über dem eigenen Kopf. */
const says = (i, str, k, fill = DARK[i]) => { if (k <= 0) return; font(13, 800); const w = g.measureText(str).width + 18, x = i ? Math.min(X[1], W - 6 - w / 2) : Math.max(X[0], 6 + w / 2); at(x, 91, back(k), () => { g.fillStyle = fill; g.beginPath(); g.moveTo(X[i] - x - 6, 10); g.lineTo(X[i] - x + 6, 10); g.lineTo(X[i] - x, 18); g.fill(); }); sign(str, x, 79, fill, k); };
const topic = (str, k = 1) => { fade(k, () => { font(13.5, 750); const w = Math.min(W - 12, g.measureText(str).width + 26); box((W - w) / 2, 8, w, 25, 5, INK); word(str, W / 2, 21, 13.5, '#fff'); }); };
const mark = (ok, x, y, k, r = 11) => at(x, y, back(k), () => { disc(0, 0, r, ok ? GOOD : BAD); const s = r / 11; line(ok ? [[-5 * s, 0], [-1.5 * s, 4 * s], [5 * s, -4 * s]] : [[-4 * s, -4 * s], [4 * s, 4 * s]], '#fff', 2.8 * s); if (!ok) line([[4 * s, -4 * s], [-4 * s, 4 * s]], '#fff', 2.8 * s); });
/* Pin wie auf der großen Karte, die Spitze steht auf dem Punkt. */
const pin = (x, y, color, k) => { if (k <= 0) return; const d = (1 - ease(k)) * -46; fade(clamp(k * 3), () => { g.fillStyle = 'rgba(15,8,44,.35)'; g.beginPath(); g.ellipse(x, y, 5, 2, 0, 0, TAU); g.fill(); g.save(); g.translate(x, y + d); g.fillStyle = color; g.strokeStyle = '#fff'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-3, -7, -8, -9, -8, -15); g.arc(0, -15, 8, Math.PI, 0); g.bezierCurveTo(8, -9, 3, -7, 0, 0); g.closePath(); g.fill(); g.stroke(); disc(0, -15, 2.8, '#fff'); g.restore(); }); };
const goal = (x, y, k) => at(x, y, back(k), () => { disc(0, 0, 8, INK); disc(0, 0, 5.6, GOLD); disc(0, 0, 2, INK); });
const dash = (a, b, color, k) => { if (k <= 0) return; g.save(); g.setLineDash([4, 4]); line([a, [mix(a[0], b[0], k), mix(a[1], b[1], k)]], color, 2.2, false); g.restore(); };
function land(name, x, y, w, h, fill = '#fff') {
  const rings = LAND[name], lat0 = name === 'de' ? 51.2 : 42, kx = Math.cos(lat0 * Math.PI / 180); let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
  for (const r of rings) for (let i = 0; i < r.length; i += 2) { a = Math.min(a, r[i] * kx); b = Math.max(b, r[i] * kx); c = Math.min(c, r[i + 1]); d = Math.max(d, r[i + 1]); }
  const s = Math.min(w / (b - a), h / (d - c)), ox = x + (w - (b - a) * s) / 2, oy = y + (h - (d - c) * s) / 2, to = (lon, lat) => [ox + (lon * kx - a) * s, oy + (d - lat) * s];
  g.fillStyle = fill; g.strokeStyle = INK; g.lineWidth = 1.4; g.lineJoin = 'round'; for (const r of rings) { g.beginPath(); for (let i = 0; i < r.length; i += 2) g[i ? 'lineTo' : 'moveTo'](...to(r[i], r[i + 1])); g.closePath(); g.fill(); g.stroke(); } return to;
}
/* Die beiden Köpfe. mood: 1 gewinnt und hüpft, -1 verliert und sackt ab, 0 wartet. */
function heads(t, mood = [0, 0], k = 1) {
  for (const i of [0, 1]) {
    const m = mood[i], y = H - 78 + (m > 0 ? -Math.abs(Math.sin(t * 7)) * 11 * k : m < 0 ? 9 * ease(k) : Math.sin(t * 2.2 + i * 2) * 1.2), x = X[i];
    g.save(); g.beginPath(); g.ellipse(x, H + 4, 41, 34, 0, 0, TAU); g.fillStyle = DARK[i]; g.fill(); g.translate(x, y + 78); g.rotate(m < 0 ? (i ? 1 : -1) * .1 * ease(k) : m > 0 ? Math.sin(t * 7) * .04 : 0); if (i) g.scale(-1, 1);
    if (sheet) g.drawImage(sheet, looks[i] % 6 * 200, Math.floor(looks[i] / 6) * 200, 200, 200, -41, -78, 82, 82); g.restore();
  }
}
const wins = (i, t, from) => { const k = seg(t, from, from + .35); if (k > 0) sign('Punkt!', X[i], 154, GOLD, k, { color: INK, size: 13 }); };
const moods = (i, t, from) => t < from ? [0, 0] : i ? [-1, 1] : [1, -1];
const TOPICS = {
  estimate: 'Wie viele Gummibärchen sind im Glas?', price: 'Was kostet diese Quietscheente?', time: 'Deutschland wird in Rom Weltmeister.', map: 'Wo liegt Wanne-Eickel?', plate: 'Woher kommt dieses Auto?', flag: 'Zu welchem Land gehört die Flagge?', sort: 'Vom kleinsten zum größten Tier', eye: 'Zapf genau bis zum Strich!',
  name: 'Nennt Nudelsorten.', bid: 'Wie viele Wurstsorten schaffst du?', buzzer: 'Wie viele Beine hat eine Ameise?', picture: 'Was seh ich da?', who: 'Wer ist das?', liar: 'Behauptung: „Ich kann fliegen.“',
};
const BEARS = Array.from({ length: 46 }, (_, i) => [Math.sin(i * 12.9) * 19, 27 - Math.floor(i / 6) * 7.4 + Math.sin(i * 7.7) * 2, i * 2.4, ['#e2433f', '#f4a52a', '#3f9e52', '#f6dc58', '#f3efe2'][i % 5]]);
const duck = () => { g.lineJoin = 'round'; g.fillStyle = GOLD; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(-30, 4); g.quadraticCurveTo(-33, -11, -21, -7); g.quadraticCurveTo(-8, -1, 0, -6); g.quadraticCurveTo(-7, -12, -5, -21); g.arc(9, -20, 14, Math.PI, .9); g.quadraticCurveTo(32, 0, 27, 12); g.quadraticCurveTo(20, 24, -4, 23); g.quadraticCurveTo(-27, 22, -30, 4); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ff7a2e'; g.beginPath(); g.moveTo(22, -23); g.quadraticCurveTo(37, -22, 35, -16); g.quadraticCurveTo(28, -12, 21, -15); g.closePath(); g.fill(); g.stroke(); disc(13, -25, 2.6, INK); g.beginPath(); g.moveTo(-13, 5); g.quadraticCurveTo(-2, 17, 11, 5); g.stroke(); };
const cactus = () => { box(-60, -45, 120, 90, 0, '#bfe3f2'); disc(38, -26, 11, '#ffd95c'); box(-60, 28, 120, 17, 0, '#e8c48a'); g.lineCap = 'round'; const c = '#2f8f55'; line([[0, 20], [0, -24]], c, 20); line([[-24, -8], [-24, 5], [0, 5]], c, 11); line([[24, -16], [24, -2], [0, -2]], c, 11); for (const [x, y] of [[-3, -22], [4, -10], [-4, 0], [4, 10], [-24, -5], [24, -12]]) line([[x, y], [x + 1, y - 3]], '#e9f7d8', 1.6); disc(0, -35, 5, '#ff5d8f'); g.fillStyle = '#c8602f'; g.beginPath(); g.moveTo(-19, 14); g.lineTo(19, 14); g.lineTo(14, 38); g.lineTo(-14, 38); g.fill(); box(-22, 10, 44, 8, 2, '#dd7a45'); };
let small = null;
const CLIPS = {
  // Zwei Zahlen auf dem Maßband, dann kommt die richtige dazu.
  estimate(t) {
    at(160, 74, 1, () => { box(-29, -37, 58, 74, 9, 'rgba(255,255,255,.2)'); for (const [x, y, r, c] of BEARS) { g.save(); g.translate(x, y); g.rotate(r); box(-3, -4, 6, 8, 3, c); disc(-2, -4.5, 1.6, c); disc(2, -4.5, 1.6, c); g.restore(); } g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.roundRect(-29, -37, 58, 74, 9); g.stroke(); box(-31, -42, 62, 9, 3, GOLD); });
    const to = n => 84 + n / 250 * 152, y = 136; box(80, y, 160, 15, 3, GOLD); for (let i = 0; i <= 20; i++) line([[84 + i * 7.6, y], [84 + i * 7.6, y + (i % 5 ? 4 : 8)]], INK, 1, false);
    says(0, '95', seg(t, 1, 1.3)); says(1, '210', seg(t, 1.7, 2)); const go = seg(t, 2.5, 2.9), r = seg(t, 3.3, 4.3); pin(to(95), y, SIDE[0], go); pin(to(210), y, SIDE[1], seg(t, 2.7, 3.1));
    if (r > 0) { const n = Math.round(ease(r) * 128); line([[to(n), y - 3], [to(n), y + 18]], INK, 4); line([[to(n), y - 3], [to(n), y + 18]], '#fff', 1.6); sign(String(n), to(n), 150, PAPER, 1, { color: INK, size: 14 }); }
    return [0, 4.4];
  },
  price(t) {
    box(98, 40, 124, 82, 6, PAPER); at(138, 86, .98, duck, Math.sin(t * 3) * .04);
    const r = seg(t, 3.1, 3.7), flip = Math.cos(ease(r) * Math.PI); g.save(); g.translate(211, 60); g.rotate(Math.sin(t * 2.4) * .08 + .12); g.scale(Math.max(.05, Math.abs(flip)), 1); line([[-2, -16], [-14, -26]], INK, 1.4); box(-23, -16, 46, 32, 5, flip < 0 ? GOLD : INK); word(flip < 0 ? '7 €' : '? €', 0, 1, 17, flip < 0 ? INK : '#fff', { weight: 900, wide: true }); g.restore();
    says(0, '35 €', seg(t, 1, 1.3)); says(1, '9 €', seg(t, 1.8, 2.1)); return [1, 4.1];
  },
  time(t) {
    at(160, 72, 1, () => { box(-42, -33, 84, 62, 3, '#fff'); g.save(); g.beginPath(); g.rect(-38, -29, 76, 50); g.clip(); box(-38, -29, 76, 50, 0, '#c9a877'); box(-38, 6, 76, 15, 0, '#a5814f'); for (let i = 0; i < 22; i++) disc(-37 + i * 3.6, -17 + i % 3 * 4, 2.6, i % 2 ? '#94724a' : '#7c5d3a'); g.fillStyle = '#5b4023'; g.beginPath(); g.moveTo(-11, -20); g.lineTo(11, -20); g.quadraticCurveTo(9, -1, 2, 2); g.lineTo(3, 10); g.lineTo(9, 14); g.lineTo(-9, 14); g.lineTo(-3, 10); g.lineTo(-2, 2); g.quadraticCurveTo(-9, -1, -11, -20); g.fill(); g.restore(); }, -.03);
    const to = n => 76 + (n - 1950) / 75 * 168, y = 136; box(76, y, 168, 15, 3, GOLD); for (let n = 1950; n <= 2025; n += 5) line([[to(n), y], [to(n), y + (n % 25 ? 4 : 8)]], INK, 1, false);
    const slide = (a, b, k) => to(mix(a, b, ease(k))); says(0, '1986', seg(t, 1.5, 1.8)); says(1, '2002', seg(t, 2.2, 2.5));
    if (t > .7) pin(slide(1955, 1986, seg(t, .8, 1.5)), y, SIDE[0], 1); if (t > 1.3) pin(slide(2022, 2002, seg(t, 1.5, 2.2)), y, SIDE[1], 1);
    const r = seg(t, 3, 3.4); if (r > 0) { line([[to(1990), y - 3], [to(1990), y + 18]], INK, 4); line([[to(1990), y - 3], [to(1990), y + 18]], '#fff', 1.6); sign('1990', to(1990), 150, PAPER, r, { color: INK, size: 14 }); } return [0, 3.9];
  },
  map(t) { return find(t, 'de', [7.17, 51.53], [[9.3, 50.3], [13.4, 51.3]], 'Wanne-Eickel'); },
  plate(t) {
    const go = 1 - (1 - seg(t, 0, .9)) ** 3, y = 62; at(mix(-70, 62, go), y, 1, () => { g.fillStyle = '#e8543f'; g.beginPath(); g.roundRect(-46, -8, 92, 25, 7); g.fill(); g.beginPath(); g.moveTo(-31, -7); g.lineTo(-19, -25); g.lineTo(18, -25); g.lineTo(31, -7); g.fill(); g.fillStyle = '#cfe6ff'; g.beginPath(); g.moveTo(-22, -8); g.lineTo(-15, -20); g.lineTo(14, -20); g.lineTo(22, -8); g.fill(); box(-41, -4, 13, 7, 3, '#fff2b8'); box(28, -4, 13, 7, 3, '#fff2b8'); box(-38, 15, 15, 9, 3, INK); box(23, 15, 15, 9, 3, INK); box(-28, 1, 56, 15, 2, '#fff'); box(-28, 1, 6, 15, 1, '#1f4fb8'); word('M PI 314', 3, 9, 10, INK, { weight: 800 }); });
    return find(t, 'de', [11.58, 48.14], [[10, 53.4], [11.2, 48.9]], 'München', 168);
  },
  flag(t) {
    at(62, 60, back(seg(t, .1, .5)), () => { line([[-33, -24], [-33, 38]], PAPER, 3); for (let i = 0; i < 20; i++) { const x = -32 + i * 3, w = Math.sin(i * .42 - t * 4) * 2.6 * i / 19; box(x, -24 + w, 3.4, 40, 0, i < 6.7 ? '#009246' : i < 13.3 ? '#ffffff' : '#ce2b37'); } });
    return find(t, 'it', null, [[12.5, 42.4], [16.9, 43.9]], 'Italien', 168);
  },
  // Fünf Karten rutschen an ihren Platz.
  sort(t) {
    const names = ['Schaf', 'Elefant', 'Maus', 'Pferd', 'Katze'], order = [[0, 1, 2, 3, 4], [2, 1, 0, 3, 4], [2, 4, 0, 3, 1]], when = [[1, 1.6], [2, 2.6]]; let done = seg(t, 3.2, 4);
    names.forEach((n, i) => { let slot = order[0].indexOf(i), lift = 0; when.forEach(([a, b], s) => { const k = seg(t, a, b), next = order[s + 1].indexOf(i); if (slot !== next) lift = Math.max(lift, Math.sin(k * Math.PI)); slot = mix(slot, next, ease(k)); }); const place = order[2].indexOf(i), ok = seg(done, place / 6, place / 6 + .16); at(160 + lift * (place < 2 ? -16 : 16), 48 + slot * 26, 1 + lift * .06, () => { box(-58, -11, 116, 23, 4, 'rgba(15,8,44,.35)'); box(-58, -12, 116, 22, 4, lift > .01 ? '#fff6d8' : PAPER); word(n, -48, 0, 13, INK, { align: 'left' }); mark(true, 45, -1, ok, 7); }); });
    says(0, 'Fertig!', seg(t, 2.8, 3.1)); says(1, 'Äh…', seg(t, 2.1, 2.4)); return [0, 4.2];
  },
  eye(t) {
    const mug = (x, v, color, name) => { g.save(); g.translate(x, 0); g.strokeStyle = '#fff'; g.lineWidth = 5; g.beginPath(); g.arc(24, 98, 13, -1.35, 1.35); g.stroke(); box(-24, 58, 48, 78, 5, 'rgba(255,255,255,.2)'); g.save(); g.beginPath(); g.roundRect(-24, 58, 48, 78, 5); g.clip(); const top = 136 - v * 78; box(-24, top, 48, 90, 0, '#f2a81d'); box(-24, top - 3, 48, 7, 3, '#fffaf0'); g.restore(); g.strokeStyle = '#fff'; g.lineWidth = 2.4; g.beginPath(); g.roundRect(-24, 58, 48, 78, 5); g.stroke(); const m = 136 - .7 * 78; line([[-30, m], [24, m]], INK, 4.5, false); line([[-30, m], [24, m]], GOLD, 2.4, false); if (name) sign(name, 0, 141, color, 1, { size: 12, h: 19 }); g.restore(); };
    const a = seg(t, .8, 2.9), b = seg(t, .8, 2.5), stop = t > 3.3; if (t > .8 && t < 2.9) line([[119, 40], [119, 136 - a * .93 * 78]], '#f2a81d', 5); if (t > .8 && t < 2.5) line([[199, 40], [199, 136 - b * .73 * 78]], '#f2a81d', 5);
    for (const x of [119, 199]) { box(x - 6, 36, 12, 8, 2, PAPER2); } mug(119, a * .93, DARK[0], stop && '0,93 l'); mug(199, b * .73, DARK[1], stop && '0,73 l'); says(0, 'Ups!', seg(t, 2.95, 3.2)); says(1, 'Stopp!', seg(t, 2.4, 2.7)); return [1, 3.8];
  },
  name(t) {
    const list = [[0, 'Penne'], [1, 'Fusilli'], [0, 'Farfalle'], [1, 'Makkaroni'], [0, 'Rigatoni']]; const n = Math.min(5, Math.floor(t / .75)); list.slice(0, n).forEach(([i, w], k) => { const p = seg(t, (k + 1) * .75, (k + 1) * .75 + .25); at(160 + (i ? 14 : -14), 50 + k * 22, back(p), () => { box(-42, -9, 84, 18, 4, DARK[i]); word(w, 0, .5, 12, '#fff'); }); });
    const left = 1 - seg(t, 3.9, 5.2); if (t > 3.9) { says(1, t > 5.2 ? 'Mist.' : 'Ähm…', seg(t, 3.9, 4.2)); disc(160, 164, 11, INK); g.fillStyle = GOLD; g.beginPath(); g.moveTo(160, 164); g.arc(160, 164, 8.5, -Math.PI / 2, -Math.PI / 2 + TAU * left); g.fill(); } return [0, 5.4];
  },
  bid(t) {
    const calls = [[0, '5!'], [1, '7!'], [0, '9!']]; if (t < 3.4) calls.forEach(([i, w], k) => { const a = .6 + k * .75; if (t >= a && !(calls[k + 2] && t >= a + 1.5)) says(i, w, seg(t, a, a + .25)); if (t >= a && t < a + .75) at(160, 92, back(seg(t, a, a + .25)), () => word(w.slice(0, 1), 0, 0, 62, '#fff', { weight: 900, wide: true })); });
    const call = seg(t, 2.85, 3.1); if (call > 0) says(1, 'Zeig’s mir!', call); if (t < 3.4) { if (t >= 2.85) at(160, 92, 1, () => word('9', 0, 0, 62, '#fff', { weight: 900, wide: true })); return [1, 6]; }
    ['Salami', 'Bockwurst', 'Mortadella', 'Leberwurst', 'Fleischwurst', 'Ähm…'].forEach((w, k) => { const a = 3.5 + k * .33; if (t > a && (k === 5 || t < a + .33)) says(0, w, seg(t, a, a + .14)); }); const done = Math.min(5, Math.floor((t - 3.5) / .33) + 1);
    for (let i = 0; i < 9; i++) { const x = 134 + i % 3 * 26, y = 62 + Math.floor(i / 3) * 26; box(x - 11, y - 11, 22, 22, 4, i < done ? GOOD : 'rgba(255,255,255,.16)'); if (i < done) line([[x - 5, y], [x - 1.5, y + 4], [x + 5, y - 4]], '#fff', 2.8); else if (t > 5.7) for (const d of [-4, 4]) line([[x - 4, y + d], [x + 4, y - d]], '#ff8a9a', 2.4); } sign(`${done} von 9`, 160, 134, t > 5.7 ? BAD : INK, 1, { size: 14 }); return [1, 6];
  },
  buzzer(t) {
    const press = seg(t, 1.2, 1.35) * (1 - seg(t, 1.45, 1.7)), hot = t > 1.25 && t < 3.1 ? 1 : t >= 3.1 && t < 4.5 ? 0 : -1;
    for (const i of [0, 1]) { const x = 122 + i * 76, on = hot === i, d = i ? press * 8 : 0; box(x - 31, 112, 62, 14, 5, INK); g.fillStyle = DARK[i]; g.beginPath(); g.ellipse(x, 111, 25, 7, 0, 0, TAU); g.fill(); g.fillStyle = on ? SIDE[i] : DARK[i]; g.beginPath(); g.ellipse(x, 109 + d, 25, 25 - d, 0, Math.PI, 0); g.ellipse(x, 109 + d, 25, 6, 0, 0, Math.PI); g.fill(); g.fillStyle = `rgba(255,255,255,${on ? .55 : .25})`; g.beginPath(); g.ellipse(x - 7, 94 + d, 8, 3.6, -.4, 0, TAU); g.fill(); if (on) for (let k = 0; k < 7; k++) { const a = Math.PI + (k + .5) * Math.PI / 7, r = 33 + Math.sin(t * 14) * 2; line([[x + Math.cos(a) * r, 106 + Math.sin(a) * r], [x + Math.cos(a) * (r + 8), 106 + Math.sin(a) * (r + 8)]], GOLD, 2.6); } }
    if (t < 3.3) says(1, 'Acht!', seg(t, 1.8, 2.1)); mark(false, 245, 78, seg(t, 2.5, 2.8) * (t < 3.3 ? 1 : 0)); if (t > 2.9 && t < 3.6) { const k = ease(seg(t, 2.9, 3.4)); at(mix(198, 122, k), 60 - Math.sin(k * Math.PI) * 10, 1, () => { box(-12, -9, 24, 18, 3, PAPER); word('?', 0, .5, 14, INK, { weight: 900 }); }); }
    says(0, 'Sechs!', seg(t, 3.6, 3.9)); mark(true, 82, 78, seg(t, 4.3, 4.6)); return [0, 4.7];
  },
  // Ein Foto von einer unserer eigenen Figuren stellt sich scharf.
  who(t) {
    const star = looks.includes(8) ? 4 : 8, k = seg(t, .3, 3.4), n = t > 3.6 ? 0 : Math.round(mix(5, 30, k * k)); at(160, 86, 1, () => { box(-51, -50, 102, 112, 3, '#fff'); box(-46, -45, 92, 92, 0, '#bfe3f2'); if (!sheet) return; const sx = star % 6 * 200 + 25, sy = Math.floor(star / 6) * 200 + 5; if (!n) return g.drawImage(sheet, sx, sy, 150, 150, -46, -45, 92, 92); small ||= document.createElement('canvas'); small.width = small.height = n; const m = small.getContext('2d'); m.fillStyle = '#bfe3f2'; m.fillRect(0, 0, n, n); m.drawImage(sheet, sx, sy, 150, 150, 0, 0, n, n); g.imageSmoothingEnabled = false; g.drawImage(small, -46, -45, 92, 92); g.imageSmoothingEnabled = true; }, -.02);
    says(0, 'Opa?', seg(t, 1.6, 1.9)); mark(false, 78, 78, seg(t, 2.1, 2.4)); says(1, star === 8 ? 'Bommel!' : 'Günni!', seg(t, 2.8, 3.1)); mark(true, 243, 78, seg(t, 3.6, 3.9)); return [1, 4];
  },
  picture(t) {
    const k = seg(t, .3, 3.4), n = t > 3.5 ? 0 : Math.round(mix(5, 26, k * k)); g.save(); g.translate(160, 84); box(-64, -49, 128, 98, 4, '#fff');
    if (!n) cactus(); else { small ||= document.createElement('canvas'); const w = n, h = Math.max(3, Math.round(n * .75)); small.width = w; small.height = h; const keep = g; g = small.getContext('2d'); g.scale(w / 120, h / 90); g.translate(60, 45); cactus(); g = keep; g.imageSmoothingEnabled = false; g.drawImage(small, -60, -45, 120, 90); g.imageSmoothingEnabled = true; }
    g.restore(); says(0, 'Gurke?', seg(t, 1.6, 1.9)); mark(false, 78, 78, seg(t, 2.1, 2.4)); says(1, 'Kaktus!', seg(t, 2.8, 3.1)); mark(true, 244, 78, seg(t, 3.5, 3.8)); return [1, 3.9];
  },
  liar(t) {
    const rounds = [['Adler', true, [true, true]], ['Pinguin', false, [false, true]]], r = t < 2.7 ? 0 : 1, u = t - r * 2.7, [who, truth, votes] = rounds[r];
    at(160, 73, back(seg(u, 0, .3)), () => { box(-56, -22, 112, 44, 6, INK); word(who, 0, 1, 21, '#fff', { weight: 900, wide: true }); }); const shown = seg(u, 1.5, 1.8);
    votes.forEach((v, i) => { const k = seg(u, .6 + i * .25, .85 + i * .25); if (!shown) says(i, '…', k); else says(i, v ? 'Stimmt' : 'Lügt', 1, v ? GOOD : BAD); if (shown) mark(v === truth, i ? 231 : 89, 118, seg(u, 1.8, 2.1), 9); });
    if (shown) sign(truth ? 'Stimmt!' : 'Gelogen!', 160, 100, truth ? GOOD : BAD, shown, { size: 14 }); return [0, 4.9];
  },
};
/* Gemeinsamer Ablauf für alles, was auf einer Karte gesucht wird. Ohne Punkt zählt das ganze Land. */
function find(t, name, spot, tips, label, cx = 160) {
  const r = seg(t, 2.9, 3.3), to = land(name, cx - 52, 38, 104, 134, spot || !r ? PAPER2 : GOLD), p = tips.map(q => to(...q)); if (spot) { const s = to(...spot); p.forEach((q, i) => dash(q, s, SIDE[i], seg(t, 3.2, 3.7))); goal(...s, r); }
  p.forEach((q, i) => pin(...q, SIDE[i], seg(t, 1.2 + i * .6, 1.6 + i * .6))); if (r > 0) { const s = spot ? to(...spot) : to(12.5, 45.6); sign(label, Math.max(cx, s[0]), spot ? s[1] > 130 ? 150 : s[1] - 38 : 146, INK, r, { size: 12, h: 19 }); }
  const best = spot ? (d => d[0] < d[1] ? 0 : 1)(p.map(q => Math.hypot(q[0] - to(...spot)[0], q[1] - to(...spot)[1]))) : 0; return [best, 4];
}
const END = { bid: 7.6, name: 7, buzzer: 6.4, liar: 6.6, estimate: 6.2 };
export const length = id => END[id] || 5.8;
/* Standbild für alle, die keine Bewegung möchten. */
export const STILL = { bid: 6.9, name: 6.2, buzzer: 5.6, liar: 5.9 };
export const EXAMPLES = TOPICS;
/* Zeichnet Clip id zum Zeitpunkt t (Sekunden). context muss auf 320 mal 180 skaliert sein. */
export function draw(context, id, t, pair) {
  g = context; looks = pair; const total = length(id); g.save(); g.clearRect(0, 0, W, H);
  stage ||= (() => { const c = g.createLinearGradient(0, 0, W, 0); c.addColorStop(0, '#5a1450'); c.addColorStop(.5, '#3a2391'); c.addColorStop(1, '#0f4a92'); return c; })(); g.fillStyle = stage; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(255,255,255,.06)'; for (const [a, b] of [[40, -1], [280, 1]]) { g.beginPath(); g.moveTo(a - 5, 0); g.lineTo(a + 5, 0); g.lineTo(160 + b * 20 + 60, H); g.lineTo(160 + b * 20 - 60, H); g.fill(); } g.fillStyle = 'rgba(15,8,44,.42)'; g.beginPath(); g.ellipse(160, 186, 190, 34, 0, 0, TAU); g.fill();
  const [winner, from] = CLIPS[id](t); topic(TOPICS[id], seg(t, 0, .25)); heads(t, moods(winner, t, from), seg(t, from, from + .4)); wins(winner, t, from);
  // Das Maßband unten zeigt, wie weit der Clip ist.
  box(0, H - 5, W, 5, 0, 'rgba(15,8,44,.6)'); box(0, H - 5, W * clamp(t / total), 5, 0, GOLD); for (let x = 8; x < W * t / total; x += 8) line([[x, H - 5], [x, H - (x % 40 ? 3 : 1)]], INK, 1, false); g.restore();
}
