/* Das Fenster über den Spielkacheln in der Lobby: kurzer Clip, Name, Erklärung und ob das Spiel dabei ist.
   Mit der Maus reicht Drüberfahren. Auf dem Handy erscheint es beim An- und Ausschalten am freien Bildschirmrand. */
import { $, esc, GAMES } from './ui.mjs';
import { W, H, STILL, draw, length, setSheet } from './demo-clips.mjs';
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export function createDemo(pair) {
  const root = $('demo'); root.innerHTML = '<div class="demo-clip"><canvas></canvas><b class="demo-stamp" hidden></b></div><div class="demo-text"><h2></h2><p></p><small></small></div>';
  const canvas = root.querySelector('canvas'), g = canvas.getContext('2d'), stamp = root.querySelector('.demo-stamp'), title = root.querySelector('h2'), rule = root.querySelector('p'), status = root.querySelector('small');
  let id = null, start = 0, frame = 0, timer = 0, bye = 0, sheet = null;
  const tile = () => id && document.querySelector(`.lobby .game input[value="${id}"]`)?.closest('.game');
  const paint = now => {
    frame = 0; if (!id) return; if (!tile()) return hide();
    const total = length(id), t = calm() ? STILL[id] || 4.9 : Math.max(0, (now - start) / 1000) % (total + .3); draw(g, id, Math.min(t, total), pair());
    if (!calm()) frame = requestAnimationFrame(paint);
  };
  const play = () => { start = performance.now(); if (!frame) frame = requestAnimationFrame(paint); };
  /* Mit Maus: über allen Kacheln, damit es keine verdeckt. Fehlt dort der Platz, links daneben über Raumcode und Figuren. Schmal: oben oder unten am Rand, je nachdem, wo die Kachel nicht ist. */
  const place = () => {
    const t = tile(); if (!t) return; const a = t.getBoundingClientRect(), all = t.parentElement.getBoundingClientRect(), dock = root.classList.contains('dock'), w = root.offsetWidth, h = root.offsetHeight, inX = x => Math.max(10, Math.min(innerWidth - w - 10, x)); let x, y, side = '';
    if (dock) { x = (innerWidth - w) / 2; y = a.top + a.height / 2 > innerHeight / 2 ? 10 : innerHeight - h - 10; }
    else if (all.top - h - 14 >= 8) { x = inX(a.left + a.width / 2 - w / 2); y = all.top - h - 14; side = 'up'; root.style.setProperty('--tip', a.left + a.width / 2 - x + 'px'); }
    else if (all.left - w - 14 >= 8) { x = all.left - w - 14; y = Math.max(8, Math.min(innerHeight - h - 8, a.top + a.height / 2 - h / 2)); side = 'left'; root.style.setProperty('--tip', a.top + a.height / 2 - y + 'px'); }
    else { const left = a.left + a.width / 2 > innerWidth / 2; x = inX(left ? a.left - w - 14 : a.right + 14); y = Math.max(8, Math.min(innerHeight - h - 8, a.top + a.height / 2 - h / 2)); side = left ? 'left' : 'right'; root.style.setProperty('--tip', a.top + a.height / 2 - y + 'px'); }
    root.dataset.side = side; root.style.left = Math.round(x) + 'px'; root.style.top = Math.round(y) + 'px';
  };
  const describe = () => { const t = tile(); if (!t) return; const shut = t.classList.contains('shut'), on = t.querySelector('input').checked; title.textContent = GAMES[id].name; rule.textContent = GAMES[id].rule; status.textContent = shut && id === 'who' ? 'Es fehlen noch Fotos. Die sammelst du auf dem PC mit dem Server unter /fotos ein.' : shut ? 'Zu wenig Fragen. Nimm mehr Kategorien dazu.' : on ? 'Ist dabei' : 'Ist nicht dabei'; root.classList.toggle('off', shut || !on); };
  function show(next, touch = false) {
    clearTimeout(timer); clearTimeout(bye); if (!GAMES[next]) return;
    if (!sheet) { sheet = new Image(); sheet.onload = () => setSheet(sheet); sheet.src = '/media/figuren.webp'; }
    const same = id === next && !root.hidden; id = next; root.hidden = false; root.classList.toggle('dock', touch || innerWidth <= 820); describe();
    const px = Math.min(3, Math.max(1, devicePixelRatio || 1)) * root.clientWidth / W, w = Math.round(W * px); if (canvas.width !== w) { canvas.width = w; canvas.height = Math.round(H * px); } g.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
    place(); if (!same) { stamp.hidden = true; play(); } if (touch) bye = setTimeout(hide, length(id) * 1000 + 700);
  }
  function hide() { clearTimeout(timer); clearTimeout(bye); id = null; root.hidden = true; stamp.hidden = true; if (frame) cancelAnimationFrame(frame); frame = 0; }
  const of = e => e.target.closest?.('.lobby .game')?.querySelector('input').value; let touched = false;
  document.addEventListener('pointerdown', e => { touched = e.pointerType !== 'mouse'; if (touched && id && !of(e) && !root.contains(e.target)) hide(); }, true); root.onclick = hide;
  // Nur echte Mausbewegung zählt. Nach jedem Neuzeichnen meldet der Browser sonst von selbst, was gerade unter dem Zeiger liegt.
  let mx = -1, my = -1, over; document.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || e.clientX === mx && e.clientY === my) return; mx = e.clientX; my = e.clientY; touched = false; const next = of(e); if (next === over) return; over = next; clearTimeout(timer); if (next && next !== id) timer = setTimeout(() => show(next), id ? 60 : 160); else if (!next && id) timer = setTimeout(hide, 140); });
  document.documentElement.addEventListener('pointerleave', () => { clearTimeout(timer); over = undefined; if (id && !touched) hide(); });
  // Gäste können nichts umschalten, bekommen die Erklärung beim Antippen aber trotzdem.
  document.addEventListener('click', e => { const next = of(e); if (next && touched && e.target.tagName !== 'INPUT') show(next, true); });
  document.addEventListener('focusin', e => { if (e.target.matches?.('.lobby .game input:focus-visible')) show(e.target.value); });
  document.addEventListener('focusout', e => { if (id && !touched && e.relatedTarget && e.target.matches?.('.lobby .game input') && !tile()?.matches(':hover')) timer = setTimeout(hide, 140); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && id) hide(); }); addEventListener('resize', () => { if (id) place(); });
  addEventListener('scroll', () => { if (id && !root.classList.contains('dock')) hide(); }, { passive: true });
  return {
    hide,
    /* Nach dem Umschalten: Stempel drauf und den Clip von vorn. */
    toggled(input) { show(input.value, touched); stamp.textContent = input.checked ? 'Dabei!' : 'Raus!'; stamp.hidden = true; void stamp.offsetWidth; stamp.hidden = false; play(); },
    refresh() { if (id) tile() ? describe() : hide(); },
  };
}
