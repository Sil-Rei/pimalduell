/* Die Curling-Bahn von oben: ein Filzläufer im gekachelten Bad, am Ende die Schüssel auf vier Häkelteppichen. */
import { LANE, MAX_ANGLE, slide, distance } from './curling.mjs';
import { COLORS } from './ui.mjs';
const W = 1180, H = 372, M = 70, X = x => 64 + x * M, Y = y => H / 2 + y * M, TAU = Math.PI * 2, DARK = ['#94412b', '#315b7b'];
function dice(seed) { let s = seed || 1; return () => (s = Math.imul(s ^ s >>> 15, 0x2c1b3c6d) + 0x9e3779b9 | 0, ((s ^ s >>> 14) >>> 0) / 2 ** 32); }
const dot = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
const ring = (g, x, y, r, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); };
const oval = (g, x, y, a, b, c, rot = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, rot, 0, TAU); g.fill(); };
const shade = (g, on = true) => { g.shadowColor = on ? 'rgba(40,24,14,.42)' : 'transparent'; g.shadowBlur = on ? 9 : 0; g.shadowOffsetY = on ? 5 : 0; };
/* Häkelkreis: Reihe um Reihe kleine Maschen. */
function crochet(g, x, y, r, color, light) {
  shade(g); dot(g, x, y, r, color); shade(g, false); g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip();
  for (let q = r - 3; q > 2; q -= 7) { const n = Math.max(8, Math.round(q * TAU / 9)); for (let i = 0; i < n; i++) { const a = i / n * TAU + q; g.strokeStyle = i % 2 ? light : 'rgba(0,0,0,.13)'; g.lineWidth = 2.6; g.beginPath(); g.arc(x + Math.cos(a) * q, y + Math.sin(a) * q, 3.1, a - .4, a + 2.3); g.stroke(); } }
  g.restore();
}
const BLOCKS = {
  ente(g, r) { oval(g, 0, 3, r, r * .82, '#e9b52c'); oval(g, -r * .1, 0, r * .94, r * .74, '#f7cf4b'); oval(g, -r * .2, -r * .1, r * .4, r * .28, '#ffe07c'); g.fillStyle = '#e9b52c'; g.beginPath(); g.moveTo(-r * .85, -r * .25); g.lineTo(-r * 1.28, 0); g.lineTo(-r * .85, r * .25); g.fill(); dot(g, r * .5, 0, r * .5, '#f7cf4b'); g.fillStyle = '#ea7a2a'; g.beginPath(); g.moveTo(r * .88, -r * .2); g.lineTo(r * 1.3, 0); g.lineTo(r * .88, r * .2); g.fill(); dot(g, r * .62, -r * .26, 3.4, '#33292b'); dot(g, r * .62, r * .26, 3.4, '#33292b'); },
  kasten(g, r) { g.fillStyle = '#c99a63'; g.beginPath(); g.roundRect(-r, -r, r * 2, r * 2, 7); g.fill(); shade(g, false); g.fillStyle = '#e2bd8a'; g.beginPath(); g.roundRect(-r + 6, -r + 6, r * 2 - 12, r * 2 - 12, 5); g.fill(); g.fillStyle = '#d95c3c'; g.fillRect(-r + 6, -5, r * 2 - 12, 10); g.fillStyle = '#33292b'; g.font = `900 ${r * .5}px Anybody, sans-serif`; g.textAlign = 'center'; g.fillText('00', 0, -r * .3); },
  tasche(g, r) { ring(g, 0, -r * .5, r * .55, 6, '#6a3420'); g.fillStyle = '#a8492f'; g.beginPath(); g.roundRect(-r, -r * .72, r * 2, r * 1.6, 13); g.fill(); shade(g, false); g.setLineDash([6, 5]); g.strokeStyle = '#ffd9a8'; g.lineWidth = 2; g.beginPath(); g.roundRect(-r + 6, -r * .72 + 6, r * 2 - 12, r * 1.6 - 12, 9); g.stroke(); g.setLineDash([]); dot(g, 0, 2, 6, '#edae48'); },
  gebiss(g, r) { oval(g, 0, 0, r, r * .78, '#d9657a'); shade(g, false); oval(g, 0, 0, r * .74, r * .5, '#7c2c3c'); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.save(); g.translate(Math.cos(a) * r * .76, Math.sin(a) * r * .55); g.rotate(a); g.fillStyle = i % 6 === 2 ? '#edae48' : '#fffaf0'; g.beginPath(); g.roundRect(-5, -6, 10, 12, 4); g.fill(); g.restore(); } },
  poempel(g, r) { dot(g, 0, 0, r, '#b8402c'); shade(g, false); ring(g, 0, 0, r * .74, 4, '#e2745a'); ring(g, 0, 0, r * .46, 4, '#8f2d1e'); dot(g, 0, 0, r * .26, '#a8703f'); dot(g, -2, -2, r * .14, '#d8a56a'); },
};
function scenery(rink) {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), r = dice(11);
  for (let x = 0; x < W; x += 46) for (let y = 0; y < H; y += 46) { g.fillStyle = `hsl(168 24% ${72 + r() * 7}%)`; g.fillRect(x, y, 46, 46); g.fillStyle = 'rgba(255,255,255,.34)'; g.fillRect(x + 3, y + 3, 38, 3); g.strokeStyle = '#f4ede0'; g.lineWidth = 3; g.strokeRect(x, y, 46, 46); }
  // Der Läufer aus Filz mit Kettelnaht
  const top = Y(-LANE.half), high = LANE.half * 2 * M, left = X(-.4), wide = X(LANE.length) - left; shade(g); g.fillStyle = '#efdcb8'; g.beginPath(); g.roundRect(left, top, wide, high, 14); g.fill(); shade(g, false); g.save(); g.clip();
  for (let i = 0; i < 2600; i++) { g.strokeStyle = r() > .5 ? 'rgba(255,255,255,.3)' : 'rgba(150,110,60,.15)'; g.lineWidth = 1; const x = left + r() * wide, y = top + r() * high, a = r() * TAU; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 9, y + Math.sin(a) * 9); g.stroke(); }
  g.restore(); g.setLineDash([13, 9]); g.strokeStyle = '#d95c3c'; g.lineWidth = 4; g.beginPath(); g.roundRect(left + 8, top + 8, wide - 16, high - 16, 9); g.stroke(); g.setLineDash([]);
  g.strokeStyle = 'rgba(66,135,185,.7)'; g.lineWidth = 5; g.beginPath(); g.moveTo(X(1.5), top + 14); g.lineTo(X(1.5), top + high - 14); g.stroke();
  const tx = X(LANE.target), ty = Y(0); g.save(); g.beginPath(); g.rect(left, top + 3, wide, high - 6); g.clip();
  [['#4287b9', '#7db4d8'], ['#fff6e6', '#ffffff'], ['#d95c3c', '#f08a68'], ['#edae48', '#ffd88a']].forEach(([a, b], i) => crochet(g, tx, ty, LANE.rings[i] * M, a, b)); g.restore();
  // Die Schüssel selbst, von oben
  shade(g); oval(g, tx, ty, 17, 13, '#fffdf6'); shade(g, false); oval(g, tx + 1, ty, 10, 8, '#7fc4d8'); oval(g, tx + 3, ty - 2, 3, 2, '#e8fbff');
  for (const p of rink.patches || []) {
    const x = X(p.x), y = Y(p.y), a = p.r * M, b = a / 1.25; if (p.kind === 'glue') { shade(g); oval(g, x, y, a, b, '#f2efe2'); shade(g, false); oval(g, x - a * .08, y - b * .08, a * .84, b * .78, '#fffdf4'); g.fillStyle = '#a8703f'; g.font = `800 ${Math.min(22, a * .34)}px Anybody, sans-serif`; g.textAlign = 'center'; g.fillText('Kleister', x, y + 6); }
    else { oval(g, x, y, a, b, 'rgba(126,196,222,.55)'); const q = dice(Math.round(p.x * 91)); for (let i = 0; i < 34; i++) { const k = q() * TAU, d = Math.sqrt(q()), s = 3 + q() * 9; dot(g, x + Math.cos(k) * d * a, y + Math.sin(k) * d * b, s, 'rgba(255,255,255,.62)'); ring(g, x + Math.cos(k) * d * a, y + Math.sin(k) * d * b, s, 1.2, 'rgba(90,160,200,.6)'); } g.fillStyle = '#315b7b'; g.font = `800 ${Math.min(22, a * .34)}px Anybody, sans-serif`; g.textAlign = 'center'; g.fillText('Seife', x, y + 6); }
  }
  for (const o of rink.blocks || []) { g.save(); g.translate(X(o.x), Y(o.y)); shade(g); (BLOCKS[o.art] || BLOCKS.kasten)(g, o.r * M); g.restore(); shade(g, false); }
  return c;
}
/* Eine Rolle steht hochkant: oben Papierlagen, in der Mitte die Pappe, außen ein Bändchen in der Pultfarbe. */
function paper(g, x, y, by, turn = 0, glow = false) {
  const r = LANE.radius * M; if (glow) { ring(g, x, y, r + 7, 5, 'rgba(237,174,72,.95)'); } shade(g); dot(g, x, y, r, DARK[by]); shade(g, false); dot(g, x, y - 1, r - 1.5, COLORS[by]); dot(g, x, y, r - 5, '#fffdf8'); for (let q = r - 7; q > 9; q -= 2.6) ring(g, x, y, q, .9, '#dccfb8');
  g.save(); g.translate(x, y); g.rotate(turn); g.fillStyle = '#fffdf8'; g.beginPath(); g.moveTo(r - 7, -3); g.lineTo(r + 9, -9); g.lineTo(r + 12, 1); g.lineTo(r - 5, 6); g.fill(); g.strokeStyle = '#dccfb8'; g.lineWidth = 1; g.stroke(); g.restore(); dot(g, x, y, 8.4, '#b98650'); dot(g, x, y, 5.8, '#54361f');
}
export function createRink(canvas, rink, { sound = () => {}, calm = false } = {}) {
  canvas.width = W; canvas.height = H; const g = canvas.getContext('2d'), back = scenery(rink); let frame = 0, dead = false; const born = performance.now();
  const fan = t => { // Gebläse am Rand: Die Streifen zeigen, wohin es drückt
    if (!rink.wind) return; const down = rink.wind > 0, n = Math.min(3, Math.ceil(Math.abs(rink.wind) * 6)); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 3; g.lineCap = 'round';
    for (let i = 0; i < 5 + n * 3; i++) { const k = (t * (.35 + n * .16) + i * .37) % 1, x = X(1.8 + i * 1.31 % 9.6), y0 = Y(-LANE.half) + 20 + k * (LANE.half * 2 * M - 76), y = down ? y0 : H - y0; g.globalAlpha = Math.sin(k * Math.PI) * .9; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 7, y + (down ? 13 : -13), x, y + (down ? 28 : -28)); g.stroke(); } g.globalAlpha = 1;
    for (const x of [X(3), X(10.4)]) { const y = down ? 17 : H - 17; dot(g, x, y, 21, '#33292b'); g.save(); g.translate(x, y); g.rotate(t * 14); for (let b = 0; b < 4; b++) { g.rotate(TAU / 4); oval(g, 9, 0, 9, 5, '#cfd8dc', .5); } g.restore(); dot(g, x, y, 4, '#d95c3c'); }
  };
  function scene(rolls, extra) { g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(back, 0, 0); fan(calm ? .4 : (performance.now() - born) / 1000); extra?.(); let top = null; rolls.forEach(r => { if (!top || distance(r) < distance(top)) top = r; }); rolls.forEach((r, i) => { if (r.x > -.6) paper(g, X(r.x), Y(r.y), r.by, r.turn ?? i * 1.7 + r.x, r.mark && r === top); }); }
  const loop = f => { cancelAnimationFrame(frame); const go = () => { if (dead) return; f(); if (!calm || f.always) frame = requestAnimationFrame(go); }; go(); };
  return {
    limit: a => Math.max(-MAX_ANGLE, Math.min(MAX_ANGLE, a)),
    angleAt(e) { const b = canvas.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * W, y = (e.clientY - b.top) / b.height * H; return Math.atan2(y - Y(0), Math.max(90, x - X(LANE.start))); },
    /* Standbild: liegende Rollen, dazu die nächste Rolle am Abwurf und der Zielpfeil. */
    still(rolls, next, mark = false) {
      const list = rolls.map(r => ({ ...r, mark })), waiting = next ? [{ by: next.by, x: LANE.start, y: 0, turn: 2.4 }] : [];
      loop(() => scene([...list, ...waiting], () => { if (next?.angle === undefined) return; g.save(); g.translate(X(LANE.start), Y(0)); g.rotate(next.angle); g.strokeStyle = COLORS[next.by]; g.fillStyle = COLORS[next.by]; g.lineWidth = 7; g.lineCap = 'round'; g.setLineDash([2, 17]); g.lineDashOffset = calm ? 0 : -performance.now() / 32 % 19; g.beginPath(); g.moveTo(34, 0); g.quadraticCurveTo(200, 0, 330, (next.spin || 0) * 34); g.stroke(); g.setLineDash([]); g.translate(330, (next.spin || 0) * 34); g.rotate((next.spin || 0) * .3); g.beginPath(); g.moveTo(27, 0); g.lineTo(-3, -15); g.lineTo(-3, 15); g.fill(); g.restore(); }));
    },
    /* Spielt den Wurf nach. Beide Pulte rechnen dieselbe Physik, clock zählt ab dem Loslassen in Millisekunden. */
    replay(shot, clock) {
      const film = [], cues = []; let turn = 2.4; const run = slide(shot.before, shot, rink, (rolls, t, lost) => {
        const lead = rolls.find(r => r.thrown); if (lead) turn += (.5 + Math.abs(shot.spin) * 2.2) * Math.hypot(lead.vx, lead.vy) / 120 * (shot.spin < 0 ? -1 : 1);
        const hard = Math.max(0, ...rolls.map(r => r.hit || 0)); if (hard > .25 && !(cues.at(-1)?.t > t - .09)) cues.push({ t, n: 'lock', o: { gain: Math.min(1, .35 + hard * .2), rate: .7 + Math.random() * .2 } }); if (rolls.some(r => r.bump && !r.hit)) { if (!(cues.at(-1)?.t > t - .15)) cues.push({ t, n: 'tock', o: { gain: .8, rate: .8 } }); } rolls.forEach(r => { r.bump = false; });
        if (lost.length) cues.push({ t, n: 'splat', o: { gain: .5, rate: 1.2 } }); film.push(rolls.map(r => ({ by: r.by, x: r.x, y: r.y, v: Math.hypot(r.vx, r.vy), ...(r.thrown ? { turn, thrown: true } : {}) })));
      });
      let heard = clock() > 700 ? Infinity : 0; const paintIt = () => {
        const t = Math.max(0, clock() / 1000), f = film[Math.min(film.length - 1, Math.floor(t * 120))] || [], end = t >= run.seconds; while (heard < cues.length && cues[heard].t <= t) { const c = cues[heard++]; sound(c.n, c.o); }
        scene(f.map(r => ({ ...r, mark: end })), () => { for (const r of f) if (r.v > .6) { const k = Math.min(1, r.v / 6); g.strokeStyle = `rgba(255,255,255,${.5 * k})`; g.lineWidth = 26; g.lineCap = 'round'; g.beginPath(); g.moveTo(X(r.x) - 18, Y(r.y)); g.lineTo(X(r.x) - 18 - k * 90, Y(r.y)); g.stroke(); } });
        const mine = f.find(r => r.thrown); if (end && mine) { const d = distance(mine), text = Math.round(d * 100) + ' cm', x = Math.min(W - 60, X(mine.x)), y = Y(mine.y) + (mine.y > 0 ? -38 : 54); g.font = '900 25px Anybody, sans-serif'; g.textAlign = 'center'; const w = g.measureText(text).width + 24; shade(g); g.fillStyle = '#33292b'; g.beginPath(); g.roundRect(x - w / 2, y - 25, w, 35, 9); g.fill(); shade(g, false); g.fillStyle = '#eec273'; g.fillText(text, x, y + 1); }
      }; paintIt.always = true; loop(paintIt);
    },
    destroy() { dead = true; cancelAnimationFrame(frame); },
  };
}
