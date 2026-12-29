/* Kleine Bausteine, die mehrere Spiele brauchen. */
import { fallbackArt } from './fallback-art.mjs';
export const $ = id => document.getElementById(id);
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const COLORS = ['#d95c3c', '#4287b9'], SIDES = ['Rot', 'Blau'];
export const THEMES = { wissen: 'Allgemeinwissen', de: 'Deutschland', pop: 'Pop-Kultur', stream: 'Streaming', serien: 'Serien', filme: 'Filme', gaming: 'Gaming', sport: 'Sport', natur: 'Naturwissenschaften', zeitgeschehen: 'Zeitgeschehen', zehner: '2010er' };
const WORDS = ['null', 'eine', 'zwei', 'drei', 'vier', 'fünf'];
export const inWords = n => WORDS[n] || String(n);
/* Teilstriche wie auf dem Maßband: So viele Fragen hat jemand in diesem Spiel schon gewonnen. */
export const pips = (n, need) => `<span class="pips" role="img" aria-label="${n} von ${need} Fragen">${Array.from({ length: Math.max(need, n) }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
export const GAMES = {
  props:{name:'Requisiten-Memory',short:'Requisiten',rule:'Präge dir die Bühne fünf Sekunden lang ein. Setze danach die Requisiten auf ihre ursprünglichen Plätze. Jeder richtige Platz zählt.'},
  color:{name:'Farbgefühl',short:'Farbgefühl',rule:'Präge dir die bunte Wolle ein. Nach viereinhalb Sekunden verschwindet die Farbe. Mische sie mit den drei Reglern nach. Der kleinere Farbabstand gewinnt.'},
  dictation:{name:'Diktat',short:'Diktat',rule:'Schreib den Satz samt Satzzeichen auf. Jeder falsche, fehlende oder zusätzliche Buchstabe zählt. Bei gleich vielen Fehlern ist die Runde unentschieden.'},
  estimate: { name: 'Pi mal Daumen', short: 'Schätzen', rule: 'Schätze die Zahl. Wer näher dran ist, gewinnt die Frage.' },
  price: { name: 'Was kostet der Spaß?', short: 'Preis raten', rule: 'Foto und Beschreibung ansehen, Preis nennen. Der nähere Tipp gewinnt.' },
  time: { name: 'Zeitreise', short: 'Zeitstrahl', rule: 'Ordne das historische Bild auf dem Zeitstrahl ein. Jedes Jahr zählt.' },
  map: { name: 'Wo liegt das denn?', short: 'Landkarte', rule: 'Setz deinen Pin auf die Karte. Bei Flüssen und Gebirgen zählt die nächste Stelle. Der kürzere Abstand gewinnt.' },
  plate: { name: 'Falsch geparkt', short: 'Kennzeichen', rule: 'Woher kommt das Auto? Setz deinen Pin dorthin, wo das Kennzeichen zu Hause ist.' },
  flag: { name: 'Flagge zeigen', short: 'Flaggen', rule: 'Setz deinen Pin in das Land zur Flagge. Wenn beide treffen, ist die Runde unentschieden.' },
  sort: { name: 'Ordnung muss sein', short: 'Sortieren', rule: 'Bring fünf Karten in die richtige Reihenfolge. Du hast 35 Sekunden.' },
  eye: { name: 'Augenmaß', short: 'Gefühl statt Wissen', rule: 'Kein Wissen, nur Gefühl: stoppen, zapfen, Winkel schätzen. Wer näher am Sollwert landet, gewinnt.' },
  name: { name: 'Nenn mir was', short: 'Aufzählen', rule: 'Bei zwei Themen wählt, wer dran ist. Nennt dann abwechselnd Begriffe dazu. Wem nichts mehr einfällt, der verliert.' },
  bid: { name: 'Große Klappe', short: 'Überbieten', rule: 'Bei zwei Themen wählt, wer das Bieten eröffnet. Überbietet euch, bis einer „Zeig’s mir!“ sagt. Dann muss der andere liefern.' },
  buzzer: { name: 'Buzzer-Duell', short: 'Buzzern', rule: 'Buzzern und antworten. Falsche Antwort: Die Frage geht an das andere Pult.' },
  picture: { name: 'Was seh ich da?', short: 'Bild erraten', rule: 'Das Bild wird langsam sichtbar. Erkannt? Buzzern! Wer falsch liegt, ist bei diesem Bild raus.' },
  allin: { name: 'Alles oder nichts', short: 'Zocken', rule: 'Jeder startet mit 100 Wollknäueln. Ihr seht nur das Thema, dann wird gesetzt. Richtig heißt Einsatz dazu, falsch heißt Einsatz weg. Nach sechs Fragen gewinnt der größere Haufen.' },
  lexikon: { name: 'Fake-Lexikon', short: 'Lügen und erkennen', rule: 'Ein absurdes, aber echtes Wort. Jeder erfindet eine Erklärung dazu. Einen Punkt gibt es für die echte Erklärung und einen, wenn das andere Pult auf deine reinfällt. Drei Punkte gewinnen.' },
  ears: { name: 'Ohren auf!', short: 'Hören und erkennen', rule: 'Geräusche, rückwärts gesprochene Sätze und Atzen, die durcheinander reden. Erkannt? Buzzern und eine von vier Antworten wählen. Falsch heißt: Das andere Pult darf.' },
  rhythm: { name: 'Taktgefühl', short: 'Nachklopfen', rule: 'Hör dir den Rhythmus an und klopf ihn nach dem Einzählen nach. Leertaste oder tippen. Wer sauberer klopft, gewinnt. Es wird immer fieser.' },
  curling: { name: 'Klorollen-Curling', short: 'Schieben', rule: 'Jeder schiebt abwechselnd drei Klorollen Richtung Schüssel. Gegnerische Rollen wegkicken ist ausdrücklich erwünscht. Wer am Ende am nächsten liegt, gewinnt.' },
  tug: { name: 'Tauziehen', short: 'Schnelle Fragen', rule: 'Schnelle Fragen, zwei Antworten, jeder in seinem Tempo. Richtig zieht das Seil zu dir, falsch lässt dich ausrutschen. Drei richtige am Stück ziehen doppelt. Wer in die Matschgrube fällt, verliert.' },
  customs: { name: 'Zoll!', short: 'Schmuggeln und bluffen', rule: 'Einer packt heimlich einen Koffer, der andere kontrolliert. Durchgewinkte Schmuggelware bringt ein bis drei Punkte, erwischte bekommt der Zoll. Reißt er einen harmlosen Koffer auf, gibt es zwei Punkte Schmerzensgeld.' },
  iq: { name: 'IQ-Test', short: 'IQ-Test', rule: 'Zahlenreihen, Matrizen, gedrehte Figuren und fiese Logik. Beide knobeln gleichzeitig, wer zuerst richtig liegt, kriegt den Punkt. Wer danebenliegt, ist bei dieser Aufgabe raus. Euer IQ läuft live mit, völlig unwissenschaftlich.' },
  rhyme: { name: 'Reim dich!', short: 'Reim-Battle', rule: 'Ein Wort, und ihr reimt abwechselnd darauf. Mit jedem Reim wird die Zeit knapper. Kennt keiner das Wort, entscheidet das andere Pult, ob es gilt. Wem nichts mehr einfällt, der verliert.' },
  liar: { name: 'Wer lügt?', short: 'Wahrheit oder Lüge', rule: 'Eine Behauptung, viele Namen. Zehn Mal stimmt oder gelogen. Wer öfter richtig liegt, gewinnt.' },
};
export const tape = () => '<div class="tape" id="tape" aria-hidden="true"><i id="tapeFill"></i><b id="tapeNo"></b></div>';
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
  if (photo && /^data:image\/(?:png|jpeg|gif|webp|svg\+xml);base64,/.test(photo.src)) {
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
