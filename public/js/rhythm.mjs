/* Taktgefühl: Zeitplan und Wertung. Server und Browser nutzen dieselben Funktionen.
   Ein Muster ist eine Zeile aus Sechzehnteln: x ist ein Schlag, ein Punkt ist Pause. */
export const LEAD = 1800, TAIL = 900, GRACE = 3500, SKIP = 220;
export const stepOf = q => 15000 / q.bpm;
export const hitsOf = q => [...q.pattern].flatMap((c, i) => c === 'x' ? [Math.round(i * stepOf(q))] : []);
/* Erst zählt Joachim ein und das Muster läuft, dann zählt er noch einmal ein und ihr seid dran. */
export function planOf(q) {
  const beat = stepOf(q) * 4, bars = q.pattern.length * stepOf(q), listen = LEAD + beat * 4, count = listen + bars, tap = count + beat * 4;
  return { beat, bars, listen, count, tap, end: tap + bars + TAIL, total: Math.round(tap + bars + TAIL + GRACE) };
}
export const validTaps = (taps, q) => Array.isArray(taps) && taps.length <= 60 && taps.every((t, i) => Number.isInteger(t) && t >= -600 && t <= planOf(q).bars + TAIL + 400 && (!i || t >= taps[i - 1]));
/* Passende Paare von Schlag und Klopfer mit den geringsten Kosten. Vergessene und zusätzliche Schläge kosten je SKIP. */
function align(taps, hits) {
  const n = taps.length, m = hits.length, cost = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => (i + j) * SKIP));
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) cost[i][j] = Math.min(cost[i - 1][j - 1] + Math.min(Math.abs(taps[i - 1] - hits[j - 1]), SKIP * 2), cost[i - 1][j] + SKIP, cost[i][j - 1] + SKIP);
  const pairs = []; let i = n, j = m, extra = 0, missed = 0;
  while (i || j) { if (i && j && cost[i][j] === cost[i - 1][j - 1] + Math.min(Math.abs(taps[i - 1] - hits[j - 1]), SKIP * 2)) { pairs.push([--i, --j]); } else if (i && cost[i][j] === cost[i - 1][j] + SKIP) { i--; extra++; } else { j--; missed++; } }
  return { cost: cost[n][m], pairs, extra, missed };
}
/* Boxen und Funkkopfhörer verzögern den Ton. Ein gleichmäßiger Versatz bis 160 ms wird deshalb herausgerechnet. */
export function rate(taps, q) {
  const hits = hitsOf(q); if (!taps?.length) return { error: null, taps: [], extra: 0, missed: hits.length };
  let bestShift = 0, best = null;
  for (let shift = -160; shift <= 160; shift += 5) { const a = align(taps.map(t => t - shift), hits); if (!best || a.cost < best.cost || a.cost === best.cost && Math.abs(shift) < Math.abs(bestShift)) { best = a; bestShift = shift; } }
  return { error: Math.round(best.cost / hits.length), taps: taps.map(t => t - bestShift), extra: best.extra, missed: best.missed };
}
