/* Klorollen-Curling: die Physik. Server und Browser rechnen mit derselben Funktion, der Server hat recht.
   Bahn in Metern: x läuft von der Abwurflinie zum Ziel, y quer dazu, 0 ist die Mitte. */
export const LANE = { length: 15, half: 2.1, target: 12, radius: .3, rings: [1.65, 1.1, .55, .2], start: .6 };
export const MAX_ANGLE = .32, MIN_SPEED = 2.2, MAX_SPEED = 8.4;
const STEP = 1 / 120, DRAG = 1.55, BOUNCE = .86, LIMIT = 14;
export function validShot({ angle, power, spin }) {
  if (![angle, power, spin].every(Number.isFinite) || Math.abs(angle) > MAX_ANGLE + 1e-6 || power < 0 || power > 1 || Math.abs(spin) > 1) return null;
  return { angle, power, spin };
}
/* Ein Schritt. Kleister bremst, Seife rutscht, das Gebläse drückt zur Seite, der Drall zieht zum Ende hin stärker. */
function step(rolls, rink) {
  for (const r of rolls) {
    const v = Math.hypot(r.vx, r.vy); if (v < .02) { r.vx = r.vy = 0; continue; }
    let drag = DRAG; for (const p of rink.patches || []) if (Math.hypot(r.x - p.x, (r.y - p.y) * 1.25) < p.r) drag = p.kind === 'glue' ? 4.6 : .35;
    const slow = Math.max(0, v - drag * STEP) / v; r.vx *= slow; r.vy *= slow;
    if (r.spin) { const pull = r.spin * .62 * Math.min(1, 2.4 / v) * STEP * Math.min(1, v); r.vy += pull; }
    if (rink.wind) r.vy += rink.wind * STEP * Math.min(1, v);
    r.x += r.vx * STEP; r.y += r.vy * STEP;
  }
  for (const r of rolls) for (const o of rink.blocks || []) {
    const dx = r.x - o.x, dy = r.y - o.y, d = Math.hypot(dx, dy) || 1e-9, gap = o.r + LANE.radius - d; if (gap <= 0) continue;
    const nx = dx / d, ny = dy / d, into = r.vx * nx + r.vy * ny; r.x += nx * gap; r.y += ny * gap; if (into < 0) { r.vx -= 1.7 * into * nx; r.vy -= 1.7 * into * ny; r.bump = true; }
  }
  for (let i = 0; i < rolls.length; i++) for (let j = i + 1; j < rolls.length; j++) {
    const a = rolls[i], b = rolls[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1e-9, gap = 2 * LANE.radius - d; if (gap <= 0) continue;
    const nx = dx / d, ny = dy / d, rel = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny; a.x -= nx * gap / 2; a.y -= ny * gap / 2; b.x += nx * gap / 2; b.y += ny * gap / 2;
    if (rel > 0) { const k = rel * (1 + BOUNCE) / 2; a.vx -= k * nx; a.vy -= k * ny; b.vx += k * nx; b.vy += k * ny; a.bump = b.bump = true; a.hit = b.hit = Math.max(rel, .2); }
  }
}
const gone = r => r.x > LANE.length || r.x < -.4 || Math.abs(r.y) > LANE.half;
/* Rechnet einen Wurf bis zum Stillstand. watch wird nach jedem Schritt gerufen, damit der Browser mitzeichnen kann. */
export function slide(before, shot, rink, watch) {
  const speed = MIN_SPEED + shot.power * (MAX_SPEED - MIN_SPEED);
  let rolls = before.map(r => ({ ...r, vx: 0, vy: 0, spin: 0 })); rolls.push({ by: shot.by, x: LANE.start, y: 0, vx: Math.cos(shot.angle) * speed, vy: Math.sin(shot.angle) * speed, spin: shot.spin, thrown: true });
  const out = []; let t = 0;
  while (t < LIMIT && rolls.some(r => r.vx || r.vy)) {
    rolls.forEach(r => { r.hit = 0; }); step(rolls, rink); t += STEP;
    const lost = rolls.filter(gone); if (lost.length) { out.push(...lost.map(r => r.by)); rolls = rolls.filter(r => !gone(r)); }
    watch?.(rolls, t, lost);
  }
  return { rolls: rolls.map(r => ({ by: r.by, x: Math.round(r.x * 1000) / 1000, y: Math.round(r.y * 1000) / 1000 })), out, seconds: t };
}
export const distance = r => Math.hypot(r.x - LANE.target, r.y);
export const best = (rolls, by) => Math.min(Infinity, ...rolls.filter(r => r.by === by).map(distance));
/* Wer am nächsten liegt, gewinnt den Durchgang. count sagt, wie viele Rollen besser liegen als die beste gegnerische. */
export function score(rolls) {
  const a = best(rolls, 0), b = best(rolls, 1); if (a === b) return { by: null, count: 0 };
  const by = a < b ? 0 : 1, rival = Math.max(a, b); return { by, count: rolls.filter(r => r.by === by && distance(r) < rival).length };
}
