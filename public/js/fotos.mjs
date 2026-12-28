/* Fotos einsammeln: Name ansehen, Suche öffnen, Bild oder Link einfügen, nächster Name. */
const $ = id => document.getElementById(id), make = (tag, text = '', cls = '') => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
const JOB = { Streamer: 'Streamer', 'YouTube und Social Media': 'YouTube', Comedy: 'Comedian', Fernsehen: 'Moderator', Politik: 'Politik', Sport: 'Sport', Musik: 'Musik', Film: 'Schauspieler' };
let people = [], min = 5, now = null, busy = false;
const fresh = p => p && people.find(x => x.name === p.name), has = p => p.photos.some(f => f.ok !== false);
async function call(path, data) {
  let res; try { res = await fetch('/fotos/' + path, data ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) } : {}); } catch { throw new Error('Der Server antwortet nicht. Läuft er noch?'); }
  const out = await res.json().catch(() => ({ error: 'Der Server hat sich verschluckt.' })); if (!res.ok) throw new Error(out.error || 'Das hat nicht geklappt.'); people = out.people; min = out.min; return out;
}
const say = text => { $('msg').textContent = text; };
function next() { const i = people.findIndex(p => p.name === now?.name), order = [...people.slice(i + 1), ...people.slice(0, i + 1)]; now = order.find(p => !has(p)) || order[0] || null; }
function draw() {
  now = fresh(now) || people.find(p => !has(p)) || people[0] || null; const ready = people.filter(has).length, end = Math.max(30, ready);
  $('count').textContent = ready < min ? `${ready} von ${min} Leuten, dann ist das Spiel dabei` : `${ready} Leute mit Foto, das Spiel ist dabei`; $('tape').setAttribute('aria-label', $('count').textContent); $('tape').firstChild.style.width = ready / end * 100 + '%'; $('tape').lastChild.style.left = `calc(${min / end * 100}% - 1px)`;
  $('search').disabled = $('skip').disabled = !now; if (!now) { $('name').textContent = 'Die Liste ist leer'; $('hint').textContent = $('alias').textContent = ''; }
  else { $('name').textContent = now.name; $('hint').textContent = now.hint; const more = now.names.split(';').slice(1).map(s => s.trim()).filter(Boolean); $('alias').textContent = more.length ? 'Zählt auch: ' + more.join(', ') : ''; }
  const frame = $('frame'); if (now?.photos.length) { const ul = make('ul'); for (const f of now.photos) { const li = make('li'); if (f.ok === false) li.append(make('span', f.why || 'Der Link geht nicht.')); else { const img = make('img'); img.alt = 'Foto von ' + now.name; img.src = '/fotos/bild/' + f.id; li.append(img); } const b = make('button', 'Entfernen'); b.type = 'button'; b.onclick = () => drop(f.id); li.append(b); ul.append(li); } frame.replaceChildren(ul); }
  else { const p = make('p'); p.append(make('b', 'Strg+V'), 'Bild oder Bildadresse einfügen, oder eine Datei hier reinziehen'); frame.replaceChildren(p); }
  const groups = new Map(); for (const p of people) { const k = p.hint || 'Ohne Bereich'; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(p); }
  $('groups').replaceChildren(...[...groups].flatMap(([hint, list]) => { const h = make('h3', hint + ' '); h.append(make('small', `${list.filter(has).length} von ${list.length}`)); const box = make('div', '', 'f-names'); for (const p of list) { const b = make('button', p.name, has(p) ? 'has' : p.photos.length ? 'bad' : ''); b.type = 'button'; if (p === now) b.setAttribute('aria-current', 'true'); b.onclick = () => { now = p; say(''); draw(); scrollTo({ top: 0, behavior: 'smooth' }); }; box.append(b); } return [h, box]; }));
  const select = $('newHint'), keep = select.value, hints = [...groups.keys()]; if (select.options.length !== hints.length) { select.replaceChildren(...hints.map(h => new Option(h, h))); if (hints.includes(keep)) select.value = keep; }
}
async function drop(id) { try { await call('weg', { id }); if (!$('last').hidden && $('last').dataset.id === id) $('last').hidden = true; say(''); } catch (e) { say(e.message); } draw(); }
/* Speichern und weiter. Das eben gespeicherte Foto bleibt unten stehen, falls es doch der Falsche war. */
async function save(path, data) {
  if (busy || !now) return; busy = true; $('drop').classList.add('busy'); say(''); const who = now.name, before = new Set(now.photos.map(f => f.id));
  try {
    await call(path, { name: who, ...data }); const p = people.find(x => x.name === who), f = p?.photos.find(x => !before.has(x.id));
    if (f) { const last = $('last'), img = make('img'), undo = make('button', 'Entfernen'); img.src = '/fotos/bild/' + f.id; img.alt = ''; undo.type = 'button'; undo.onclick = () => { now = p; drop(f.id); }; last.dataset.id = f.id; const text = make('span'); text.append(make('b', who), ' ist gespeichert.'); last.replaceChildren(img, text, undo); last.hidden = false; }
    next();
  } catch (e) { say(e.message + (path === 'link' ? ' Nimm im Rechtsklick-Menü stattdessen „Bild kopieren“.' : '')); }
  busy = false; $('drop').classList.remove('busy'); draw();
}
/* Große Bilder vorher kleiner rechnen, das Spiel zeigt sie eh nicht größer. */
async function image(blob) {
  let bmp; try { bmp = await createImageBitmap(blob); } catch { return say('Das ist kein Bild, mit dem ich was anfangen kann.'); }
  const k = Math.min(1, 1400 / Math.max(bmp.width, bmp.height)), c = make('canvas'); c.width = Math.max(1, Math.round(bmp.width * k)); c.height = Math.max(1, Math.round(bmp.height * k)); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingQuality = 'high'; g.drawImage(bmp, 0, 0, c.width, c.height); await save('datei', { data: c.toDataURL('image/jpeg', .9) });
}
async function take(data) {
  const file = [...data.files].find(f => f.type.startsWith('image/')); if (file) return image(file);
  const text = (data.getData('text/uri-list') || data.getData('text/plain')).split(/\r?\n/).map(s => s.trim()).find(s => s && !s.startsWith('#')) || ''; if (/^data:image\//i.test(text)) return image(await (await fetch(text)).blob());
  if (/^https?:\/\//i.test(text)) return save('link', { link: text }); say('In der Zwischenablage ist weder ein Bild noch ein Link.');
}
document.addEventListener('paste', e => { if (e.target.closest?.('input,select')) return; e.preventDefault(); take(e.clipboardData); });
document.addEventListener('dragover', e => { e.preventDefault(); $('drop').classList.add('over'); }); document.addEventListener('dragleave', e => { if (!e.relatedTarget) $('drop').classList.remove('over'); });
document.addEventListener('drop', e => { e.preventDefault(); $('drop').classList.remove('over'); take(e.dataTransfer); });
$('file').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) image(f); };
$('search').onclick = () => { if (now) open('https://www.google.com/search?udm=2&q=' + encodeURIComponent([now.name, JOB[now.hint] || ''].join(' ').trim()), '_blank', 'noopener'); };
$('skip').onclick = () => { say(''); next(); draw(); };
$('add').onsubmit = async e => { e.preventDefault(); const names = $('newName').value.trim(); if (!names) return $('newName').focus(); try { await call('neu', { names, hint: $('newHint').value }); $('newName').value = ''; now = people.find(p => p.name === names.split(';')[0].trim()) || now; say(''); scrollTo({ top: 0, behavior: 'smooth' }); document.activeElement.blur(); } catch (err) { say(err.message); scrollTo({ top: 0 }); } draw(); };
call('liste').then(draw).catch(e => { $('name').textContent = 'Das ging schief'; say(e.message); });
