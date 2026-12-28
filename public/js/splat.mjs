/* Tomatenflecken für die Oberfläche: gezeichnete Kleckse, die aufplatzen, herunterlaufen und verschwinden. */
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches, rnd = (a, b) => a + Math.random() * (b - a);
function blob(r, lobes) {
  const p = Array.from({ length: lobes * 2 }, (_, i) => { const a = i / lobes * Math.PI, d = r * (i % 2 ? rnd(.74, .86) : rnd(.98, 1.3)); return [50 + Math.cos(a) * d, 46 + Math.sin(a) * d]; });
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2].map(n => n.toFixed(1)).join(' '); let path = 'M' + mid(p.at(-1), p[0]);
  p.forEach((q, i) => { path += `Q${q.map(n => n.toFixed(1)).join(' ')} ${mid(q, p[(i + 1) % p.length])}`; }); return path + 'Z';
}
function splat(size, mud) {
  const [dark, bright, seed] = mud ? ['#5a371d', '#7d5230', '#a8764a'] : ['#d3200f', '#f0402a', '#ffc46b'];
  const drops = Array.from({ length: 5 }, () => { const a = rnd(0, 6.28), d = rnd(36, 47); return `<circle cx="${50 + Math.cos(a) * d}" cy="${46 + Math.sin(a) * d}" r="${rnd(1.2, 3.6)}"/>`; }).join(''), seeds = Array.from({ length: 7 }, () => { const a = rnd(0, 6.28), d = rnd(3, 17); return `<ellipse cx="${50 + Math.cos(a) * d}" cy="${46 + Math.sin(a) * d}" rx="1.9" ry="1.1" transform="rotate(${rnd(0, 180)} 50 46)"/>`; }).join('');
  const el = document.createElement('div'); el.className = 'splat'; el.setAttribute('aria-hidden', 'true'); el.style.width = size + 'px';
  el.innerHTML = `<svg viewBox="0 0 100 130"><g fill="${dark}"><path d="${blob(30, 9)}"/>${drops}<rect class="drip" x="${rnd(38, 46)}" y="50" width="5" height="50" rx="2.5"/><rect class="drip" x="${rnd(54, 62)}" y="50" width="4" height="38" rx="2"/></g><path d="${blob(20, 7)}" fill="${bright}"/><g fill="${seed}">${mud ? '' : seeds}</g></svg>`;
  return el;
}
/* Bewirft ein Element. Ohne Element trifft es den ganzen Bildschirm. */
export function splatter(target, count = 5, delay = 0, onHit = () => {}, mud = false) {
  if (calm()) return; const full = !target; if (full) { target = document.createElement('div'); target.className = 'splat-screen'; document.body.append(target); setTimeout(() => target.remove(), delay + count * 330 + 4200); }
  for (let i = 0; i < count; i++) setTimeout(() => {
    if (!target.isConnected) return; const box = target.getBoundingClientRect(), size = full ? rnd(.2, .36) * Math.max(420, Math.min(box.width, 1100)) : rnd(1.1, 1.7) * Math.min(box.height, 84), s = splat(size, mud);
    s.style.left = rnd(0, 88) + '%'; s.style.top = rnd(full ? 4 : 0, full ? 62 : 45) + '%'; target.append(s); onHit(); setTimeout(() => s.remove(), full ? 3600 : 9000);
  }, delay + i * rnd(170, 330));
}
