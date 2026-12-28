/* Aufnahmen für Joachim Jürgen und das Publikum verwalten.
   node tools/voices.mjs                 zeigt, welche Sprüche, Geräusche und Fragen fehlen oder veraltet sind
   node tools/voices.mjs pack <ordner>   nimmt <schlüssel>.mp3 aus dem Ordner in voice/ auf
   Aufgenommen wird mit ElevenLabs, Modell eleven_v4, der Text samt Regieanweisung in eckigen Klammern.
   Liegt im Ordner eine gain.json ({"h-intro-0": 2}), wird jede Aufnahme um so viele Stufen zu 1,5 dB angehoben, ohne neu zu kodieren. */
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { HOST, CROWD, hostKey, crowdKey } from '../public/js/lines.mjs';
import ears from '../ears-questions.js';
import deck from '../deck.js';
import { fmt } from '../public/js/units.mjs';
import { lexAsk, rhymeAsk } from '../public/js/lines.mjs';

export const VOICES = {
  host: ['Jay', 'obyuvMAc6jLqllEAMDlv'],
  kaan: ['Kiez', 'aTaj6nXgCGGQxP6HgAWP'], ultra: ['Fankurve', 'jAAA0nLBuXh6ITsREfNl'], berlin: ['Berliner Göre', 'zSZt1oqqaKBGI3MI8LHm'],
  klara: ['Beschwerde', 'vPFocGjG5CEBbSByU2UY'], inge: ['Tante', 'SAOUP5N5SWWofScPAMW1'], wien: ['Wiener Dandy', 'EHTxz8eIknhFQeMgNsM6'],
  rufus: ['Theke', '6H3bSMYtaOIq4PGDaXum'], grischa: ['trocken', 'LHRqPC87uHa77HDPRfkd'], fiona: ['frech', 'YSsw6Xh8H4vnTOiBI2n5'],
  opa: ['Opa', 'U2swAVvmpE98PJAkPUMP'], prof: ['zerstreut', 'BjsDKUXtLmAu98RSzqH0'], vincent: ['Charmeur', '1FLOQ8zPnEEsXsdrq4Hc'],
  muezzin: ['Seyfullah Kartal', 'mF7tIc9VLrznhGooGjaT'],
  // Geräusche für Ohren auf: 5 Sekunden, Prompt-Einfluss 0,5
  sound: ['Geräusch', 'eleven_text_to_sound_v3'],
};
const each = (table, keyOf, pick) => Object.entries(table).flatMap(([group, list]) => list.map((entry, i) => ({ key: keyOf(group, i), ...pick(entry) })));
/* Diese Spiele liest Joachim Jürgen selbst vor. Alle anderen Fragen sprechen noch die alten Stimmen, die im Index keinen Fingerabdruck haben.
   Vorgelesen wird, was auch auf der Karte steht, nur Kürzel und Zahlen sind so geschrieben, wie man sie spricht. */
const aloud = text => text.replace(/\b([SU])(\d)\b/g, '$1 $2').replace(/\b(\d{4})\/(\d\d)\b/g, '$1 auf $2').replace(/7TV/g, 'Seven TV').replace(/BTTV/g, 'B T T V').replace(/Smash Bros\./g, 'Smash Brothers').replace(/Formel-1/g, 'Formel Eins').replace(/km\/h/g, 'Kilometer pro Stunde').replace(/(\d)\.(\d{3})/g, '$1$2').replace(/\s+/g, ' ').trim();
const ask = { name: q => ['q-' + q.id, q.prompt], liar: q => ['q-' + q.id, q.claim], time: q => ['q-' + q.id, q.prompt], price: q => ['q-' + q.id, q.prompt + '. ' + q.desc], sort: q => ['q-sort-' + q.group, q.prompt], eye: q => ['q-' + (q.voice || q.id), q.prompt], plate: q => ['q-' + q.voice, q.prompt], flag: q => ['q-' + q.voice, q.prompt], lexikon: q => ['q-' + q.id, lexAsk(q.word)], rhyme: q => ['q-' + q.id, rhymeAsk(q.verse, q.word)] };
const answer = { time: q => 'Es war das Jahr ' + q.answer + '.', price: q => 'Richtig sind ' + fmt(q.answer) + ' ' + q.unit + '.', eye: q => ['share', 'count'].includes(q.kind) && 'Richtig sind ' + q.answer + ' ' + (q.unit === '%' ? 'Prozent' : q.unit) + '.', lexikon: q => q.word + ': ' + q.meaning + '.' };
const questions = [...new Map(Object.keys(ask).flatMap(game => deck.catalogue(game).filter(q => !q.choices).flatMap(q => { const said = answer[game]?.(q); return [ask[game](q), ...said ? [['a-' + q.id, said]] : []]; })).map(([key, text]) => [key, { key, who: 'host', text: aloud(text) }])).values()];
export const lines = [...questions, ...each(HOST, hostKey, text => ({ who: 'host', text })), ...each(CROWD, crowdKey, ([who, text]) => ({ who, text })),
  ...ears.noises.map(q => ({ key: q.keys[0], who: 'sound', text: q.sound })), ...ears.reversed.map(q => ({ key: q.keys[0], who: q.who, text: q.line }))];
// Der Fingerabdruck steht im Index. Ändert jemand Text oder Stimme, fällt die alte Aufnahme auf.
export const print = line => createHash('sha1').update(VOICES[line.who][1] + '|' + line.text).digest('hex').slice(0, 8);

// Lokal gerenderte Fragen sind als Katja-Aufnahmen ausgewiesen. Joachim bleibt als Nachaufnahme im Status sichtbar.
export const localText = line => line.text.replace(/\[[^\]]*\]\s*/g,'').trim();
export const localPrint = line => 'katja:' + createHash('sha256').update(localText(line)).digest('hex').slice(0,16);
export const matchesRecording = (line, entry) => entry?.[3] === print(line) ||
  (line.who === 'host' && entry?.[3] === localPrint(line));

const dir = path.join(import.meta.dirname, '..', 'voice'), indexFile = path.join(dir, 'index.json'), packFile = n => path.join(dir, `pack-${n}.bin`);
const RATES = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320];
// Nur die Tonframes (MPEG-1 Layer III): Bilder, Texte und Prüfdaten vorn im ID3-Block braucht das Spiel nicht.
export function audioOnly(file, steps = 0) {
  let at = file.toString('latin1', 0, 3) === 'ID3' ? 10 + (file[6] << 21 | file[7] << 14 | file[8] << 7 | file[9]) : 0;
  const start = at, out = Buffer.from(file);
  const nudge = bit => { let v = 0; for (let i = 0; i < 8; i++) v = v << 1 | out[bit + i >> 3] >> 7 - (bit + i & 7) & 1; v = Math.max(0, Math.min(255, v + steps)); for (let i = 0; i < 8; i++) { const p = bit + i >> 3, m = 1 << 7 - (bit + i & 7); out[p] = v >> 7 - i & 1 ? out[p] | m : out[p] & ~m; } };
  while (at + 4 <= file.length && file[at] === 0xff && (file[at + 1] & 0xfe) === 0xfa) {
    const size = Math.floor(144000 * RATES[file[at + 2] >> 4] / [44100, 48000, 32000][file[at + 2] >> 2 & 3]) + (file[at + 2] >> 1 & 1);
    if (!(size > 4)) break;
    const mono = file[at + 3] >> 6 === 3, side = at + 4 + (file[at + 1] & 1 ? 0 : 2);
    const info = ['Xing', 'Info'].includes(file.toString('latin1', side + (mono ? 17 : 32), side + (mono ? 21 : 36)));
    if (steps && !info) {
      if (!(file[at + 1] & 1)) throw Error('Frames mit Prüfsumme lassen sich nicht anheben.');
      for (let g = 0; g < (mono ? 2 : 4); g++) nudge(side * 8 + (mono ? 18 : 20) + g * 59 + 21);
    }
    at += size;
  }
  const end = Math.min(at, file.length);
  if (end - start < 500) throw Error('Kein lesbares MP3.');
  return out.subarray(start, end);
}

function status(index) {
  const missing = lines.filter(l => !index[l.key]), stale = lines.filter(l => index[l.key] && !matchesRecording(l,index[l.key]));
  const local = lines.filter(l => l.who==='host'&&index[l.key]?.[3]===localPrint(l));
  for (const [title, list] of [['fehlt', missing], ['veraltet', stale], ['lokal eingesprochen', local]]) for (const l of list) console.log(`${title}\t${l.key}\t${VOICES[l.who][1]}\t${l.text}`);
  console.log(`${lines.length} Zeilen, ${missing.length} fehlen, ${stale.length} veraltet, ${local.length} lokal eingesprochen`);
}
function pack(index, from) {
  const gains = path.join(from, 'gain.json'), gain = fs.existsSync(gains) ? JSON.parse(fs.readFileSync(gains, 'utf8')) : {};
  const wanted = new Map(lines.map(l => [l.key, l])), fresh = lines.filter(l => fs.existsSync(path.join(from, l.key + '.mp3')));
  for (const key of Object.keys(index)) if (/^[hcgr]-/.test(key) && !wanted.has(key)) delete index[key];
  let n = 1 + Math.max(-1, ...fs.readdirSync(dir).map(f => Number(/^pack-(\d+)\.bin$/.exec(f)?.[1] ?? -1))), parts = [], size = 0;
  const flush = () => { if (size) fs.writeFileSync(packFile(n++), Buffer.concat(parts)); parts = []; size = 0; };
  for (const l of fresh) {
    const clip = audioOnly(fs.readFileSync(path.join(from, l.key + '.mp3')), gain[l.key] || 0);
    if (size + clip.length > 16_000_000) flush();
    index[l.key] = [n, size, clip.length, print(l)]; parts.push(clip); size += clip.length;
  }
  flush();
  const used = new Set(Object.values(index).map(e => e[0]));
  for (const f of fs.readdirSync(dir)) { const m = /^pack-(\d+)\.bin$/.exec(f); if (m && !used.has(Number(m[1]))) { fs.rmSync(path.join(dir, f)); console.log(f + ' wird nicht mehr gebraucht und ist gelöscht'); } }
  fs.writeFileSync(indexFile, JSON.stringify(index));
  console.log(fresh.length + ' Aufnahmen gepackt');
}
if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) {
  const index = JSON.parse(fs.readFileSync(indexFile, 'utf8')), [, , job, from] = process.argv;
  if (job === 'pack' && from) pack(index, from);
  status(index);
}
