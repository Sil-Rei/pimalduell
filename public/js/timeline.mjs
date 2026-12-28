/* Der Zeitstrahl: ein Maßband, auf dem jeder Strich ein Jahr ist. Unter dem Zeiger wächst die Skala. */
export function mountTimeline(canvas, { range, value = null, locked = false, color = '#d95c3c', onChange = () => {}, onTick = () => {} } = {}) {
  const g = canvas.getContext('2d'), [a, b] = range; let w = 0, h = 0, dpr = 1, year = value, hover = null, lens = 0, alive = true, dirty = true, dragging = false, flags = [], answer = null, answerAt = 0, lastTick = null;
  const pad = 34, tapeY = () => h - 74, linear = y => pad + (y - a) / (b - a) * (w - pad * 2), yearAt = x => Math.round(Math.min(b, Math.max(a, a + (x - pad) / (w - pad * 2) * (b - a))));
  function size() { if (!canvas.clientWidth) return; dpr = Math.min(2, devicePixelRatio || 1); w = canvas.clientWidth; h = canvas.clientHeight; canvas.width = w * dpr; canvas.height = h * dpr; dirty = true; }
  const watch = new ResizeObserver(size); watch.observe(canvas);
  const focus = () => answer !== null ? null : hover ?? (year !== null ? linear(year) : null);
  // Lupe: rund um den Zeiger liegen die Jahre weiter auseinander.
  function place(y) { const x = linear(y), c = focus(); if (c === null || lens < .01) return x; const R = Math.min(170, w * .3), d = (x - c) / R; if (Math.abs(d) >= 1) return x; const k = 1.5 * lens, m = Math.abs(d); return c + Math.sign(d) * R * ((k + 1) * m / (k * m + 1)); }
  function flag(x, text, fill, ink, row = 0, k = 1) {
    const y = tapeY() - 12, top = y - 34 - row * 38, size = 25; g.font = `850 ${size}px Anybody, sans-serif`; const tw = g.measureText(text).width + 22, bx = Math.min(w - tw - 3, Math.max(3, x - tw / 2)), ty = top - (1 - k) * 40;
    g.globalAlpha = k; g.strokeStyle = '#33292b'; g.lineWidth = 6; g.beginPath(); g.moveTo(x, ty + 16); g.lineTo(x, h - 16); g.stroke(); g.strokeStyle = fill; g.lineWidth = 3; g.stroke();
    g.fillStyle = fill; g.beginPath(); g.roundRect(bx, ty - 2, tw, 34, 5); g.fill(); g.lineWidth = 2.5; g.strokeStyle = '#33292b'; g.stroke(); g.fillStyle = ink; g.textAlign = 'center'; g.fillText(text, bx + tw / 2, ty + 24); g.globalAlpha = 1;
  }
  function draw() {
    if (!alive) return; requestAnimationFrame(draw); if (!w) return size(); const want = focus() !== null && !locked ? 1 : 0; if (Math.abs(want - lens) > .01) { lens += (want - lens) * .2; dirty = true; } if (!dirty) return; dirty = false;
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h); const y = tapeY(), c = focus();
    g.fillStyle = 'rgba(20,30,58,.22)'; g.beginPath(); g.roundRect(6, y + 5, w - 12, 66, 7); g.fill(); const tape = g.createLinearGradient(0, y, 0, y + 62); tape.addColorStop(0, '#ffd966'); tape.addColorStop(.5, '#edae48'); tape.addColorStop(1, '#e5a01c'); g.fillStyle = tape; g.beginPath(); g.roundRect(6, y, w - 12, 62, 7); g.fill(); g.lineWidth = 2.5; g.strokeStyle = '#33292b'; g.stroke();
    g.fillStyle = '#b9ab97'; g.beginPath(); g.roundRect(2, y - 5, 13, 72, 3); g.fill(); g.stroke(); let edge = -99, lastX = -99;
    for (let n = a; n <= b; n++) {
      const x = place(n), near = c === null ? 0 : Math.exp(-(((x - c) / 62) ** 2)) * lens, ten = n % 10 === 0, five = n % 5 === 0, len = (ten ? 24 : five ? 16 : 9) + near * 15; if (!ten && !five && (near < .06 && w < 700 || x - lastX < 2.9)) continue; if (ten || five || near > .06 || w >= 700) lastX = x;
      g.fillStyle = near > .97 ? '#d3122f' : '#33292b'; const tw = ten ? 2.6 : near > .3 ? 2 : 1.2; g.fillRect(x - tw / 2, y + 1, tw, len);
      if (n % (w < 560 ? 40 : 20) === 0 || ten && near > .22 && w >= 560) { const fs = 13 + near * 7; g.font = `${ten && near > .2 ? 850 : 700} ${fs}px Anybody, sans-serif`; const half = g.measureText(n).width / 2; if (x - half < edge + 4) continue; edge = x + half; g.textAlign = 'center'; g.fillText(n, Math.max(half + 17, Math.min(w - half - 8, x)), y + 55); }
    }
    if (hover !== null && !locked && (year === null || !dragging)) flag(hover, String(yearAt(hover)), '#ffffff', '#33292b');
    if (year !== null && !flags.length && (hover === null || dragging || locked)) flag(place(year), String(year), color, '#ffffff'); else if (year !== null && !flags.length) { g.globalAlpha = .55; g.fillStyle = color; g.fillRect(place(year) - 2, y - 14, 4, 80); g.globalAlpha = 1; }
    if (answer !== null) {
      const since = (performance.now() - answerAt) / 1000, k = Math.min(1, since / .5), x = linear(answer); if (since < 1.6) dirty = true;
      flags.filter(f => f.year !== null).forEach(f => { const fx = linear(f.year), grow = Math.min(1, Math.max(0, (since - .4) / .7)); g.strokeStyle = f.color; g.lineWidth = 6; g.globalAlpha = .85; g.beginPath(); g.moveTo(fx, y - 7); g.lineTo(fx + (x - fx) * grow, y - 7); g.stroke(); g.globalAlpha = 1; });
      const list = flags.filter(f => f.year !== null).map(f => ({ x: linear(f.year), text: String(f.year), color: f.color })).sort((p, q) => p.x - q.x); const both = list.length === 2 && Math.abs(list[0].x - list[1].x) < 86; list.forEach((f, i) => { const close = Math.abs(f.x - x) < 92; flag(f.x, f.text, f.color, '#ffffff', close ? 1 + (both && i ? 1 : 0) : both && i ? 1 : 0); }); flag(x, String(answer), '#33292b', '#edae48', 0, k);
    } else flags.filter(f => f.year !== null).forEach((f, i) => flag(linear(f.year), String(f.year), f.color, '#ffffff', i));
  }
  function set(y, silent) { y = Math.min(b, Math.max(a, y)); if (y === year) return; year = y; dirty = true; canvas.setAttribute('aria-valuenow', y); onChange(y); if (!silent) onTick(y); }
  const at = e => { const r = canvas.getBoundingClientRect(); return Math.min(w - pad, Math.max(pad, (e.clientX - r.left) / r.width * w)); };
  if (!locked) {
    canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture?.(e.pointerId); dragging = true; hover = at(e); set(yearAt(hover)); dirty = true; });
    canvas.addEventListener('pointermove', e => { hover = at(e); const y = yearAt(hover); if (dragging) set(y); else if (y !== lastTick) onTick(y, true); lastTick = y; dirty = true; });
    const end = () => { dragging = false; hover = null; dirty = true; }; canvas.addEventListener('pointerup', e => { dragging = false; if (e.pointerType !== 'mouse') hover = null; dirty = true; }); canvas.addEventListener('pointercancel', end); canvas.addEventListener('pointerleave', () => { if (!dragging) end(); });
    canvas.addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -10, PageUp: 10 }[e.key]; if (!d) return; e.preventDefault(); hover = null; set((year ?? 1920) + d * (e.shiftKey ? 10 : 1)); });
  }
  size(); document.fonts?.ready.then(() => { dirty = true; }); draw();
  return { nudge(d) { hover = null; set((year ?? 1920) + d); }, get value() { return year; }, setFlags(list) { flags = list; dirty = true; }, reveal(y) { answer = y; answerAt = performance.now(); dirty = true; }, destroy() { alive = false; watch.disconnect(); } };
}
