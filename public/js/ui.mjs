/* Kleine Bausteine, die mehrere Spiele brauchen. */
import { fallbackArt } from './fallback-art.mjs';
export const $ = id => document.getElementById(id);
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const COLORS = ['#ff3d57', '#2e9bff'], SIDES = ['Rot', 'Blau'];
export const THEMES = { wissen: 'Allgemeinwissen', de: 'Deutschland', pop: 'Pop-Kultur', stream: 'Streaming', serien: 'Serien', filme: 'Filme', gaming: 'Gaming', sport: 'Sport' };
const WORDS = ['null', 'eine', 'zwei', 'drei', 'vier', 'fünf'];
export const inWords = n => WORDS[n] || String(n);
/* Teilstriche wie auf dem Maßband: So viele Fragen hat jemand in diesem Spiel schon gewonnen. */
export const pips = (n, need) => `<span class="pips" role="img" aria-label="${n} von ${need} Fragen">${Array.from({ length: Math.max(need, n) }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
export const GAMES = {
  estimate: { name: 'Pi mal Daumen', short: 'Schätzen', rule: 'Schätze die Zahl. Wer näher dran ist, gewinnt die Frage.' },
  price: { name: 'Was kostet der Spaß?', short: 'Preis raten', rule: 'Foto und Beschreibung ansehen, Preis nennen. Der nähere Tipp gewinnt.' },
  time: { name: 'Zeitreise', short: 'Zeitstrahl', rule: 'Ordne das historische Bild auf dem Zeitstrahl ein. Jedes Jahr zählt.' },
  map: { name: 'Wo liegt das denn?', short: 'Landkarte', rule: 'Setz deinen Pin auf die Karte. Der kürzere Abstand gewinnt.' },
  sort: { name: 'Ordnung muss sein', short: 'Sortieren', rule: 'Bring fünf Karten in die richtige Reihenfolge. Du hast 35 Sekunden.' },
  name: { name: 'Nenn mir was', short: 'Aufzählen', rule: 'Nennt abwechselnd Begriffe zum Thema. Wem nichts mehr einfällt, der verliert.' },
  buzzer: { name: 'Buzzer-Duell', short: 'Buzzern', rule: 'Buzzern und antworten. Falsche Antwort: Die Frage geht an das andere Pult.' },
  picture: { name: 'Was seh ich da?', short: 'Bild erraten', rule: 'Das Bild wird langsam sichtbar. Erkannt? Buzzern! Wer falsch liegt, ist bei diesem Bild raus.' },
  liar: { name: 'Wer lügt?', short: 'Wahrheit oder Lüge', rule: 'Eine Behauptung, viele Namen. Stimmt oder gelogen? Seid ihr euch uneinig, gewinnt, wer recht hat.' },
};
export const tape = () => '<div class="tape" id="tape" aria-hidden="true"><i id="tapeFill"><b id="tapeNo"></b></i></div>';
const cache = new Map();
export function photoData(id, fresh = false) {
  if (fresh) cache.delete(id);
  if (!cache.has(id)) { if (cache.size > 24) cache.delete(cache.keys().next().value); cache.set(id, fetch('/api/photo/' + encodeURIComponent(id), { cache: 'no-store', signal: AbortSignal.timeout(40000) }).then(r => r.ok ? r.json() : null).then(r => r?.photo || null).catch(() => null)); }
  return cache.get(id);
}
export const photoFrame = (id, extra = '') => `<figure class="photo ${extra}" data-photo="${esc(id)}"><div class="photo-img loading"><span>Foto wird geholt</span></div><figcaption></figcaption></figure>`;
/* Setzt das echte Foto ein. Ohne Verbindung kommt ein gekennzeichnetes Ersatzbild, oder ein klarer Hinweis. */
export async function fillPhoto(frame, { title, category, fresh = false, art = true, alt = 'Foto zur Frage' } = {}) {
  if (!frame) return; const id = frame.dataset.photo; if (fresh) cache.delete(id); const photo = await photoData(id); if (!frame.isConnected || frame.dataset.photo !== id) return;
  const box = frame.querySelector('.photo-img'), cap = frame.querySelector('figcaption'); box.classList.remove('loading');
  if (photo && /^data:image\/(?:png|jpeg|gif|webp);base64,/.test(photo.src)) {
    const img = document.createElement('img'); img.src = photo.src; img.alt = alt; img.decoding = 'async'; box.replaceChildren(img); box.style.setProperty('--blur', `url(${photo.src})`);
    if (cap) { cap.replaceChildren(); if (photo.fileUrl) { const a = document.createElement('a'); a.href = photo.fileUrl; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = `${photo.author}, ${photo.license}`; cap.append('Foto: ', a); } else cap.textContent = 'Bildnachweis nach der Auflösung'; }
    if (!frame.classList.contains('mini')) { box.classList.add('zoomable'); box.onclick = () => { const d = $('zoom'); d.querySelector('img').src = photo.src; d.querySelector('img').alt = alt; d.showModal(); }; }
    return;
  }
  cache.delete(id); const tile = art ? fallbackArt(title, category) : null;
  if (tile?.exact) { box.innerHTML = `<div class="art" role="img" aria-label="Symbolbild" style="${tile.style}"></div>`; if (cap) cap.textContent = 'KI-Symbolbild, Foto gerade nicht erreichbar'; }
  else { box.innerHTML = '<span>Foto gerade nicht erreichbar</span>'; box.classList.add('missing'); }
}
export const announceUnit = (value, unit) => unit === 'Jahr' ? String(value) : value + ' ' + unit;
