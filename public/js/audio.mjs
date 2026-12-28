/* Ton der Show: Geräusche, Musik, Moderator und Publikum über Web Audio.
   Ohne Klick darf ein Browser nichts abspielen, deshalb startet alles erst mit unlock(). */
import { TRACKS, MOODS, WORLD_OF, lengthOf } from './tracks.mjs';
const VOICES = 3;   // hochzählen, wenn Aufnahmen neu eingesprochen wurden, sonst spielt der Browser einen Tag lang die alten
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };
// Lautstärken von 0 bis 1, pro Gerät gespeichert.
export const CHANNELS = { master: 'Gesamt', host: 'Moderator', crowd: 'Publikum', music: 'Musik', sfx: 'Effekte' };
const START = { master: .8, host: 1, crowd: .8, music: .6, sfx: .8 };
export const volume = Object.fromEntries(Object.keys(CHANNELS).map(k => { const raw = store.get('pmd-vol-' + k), v = Number(raw); return [k, raw !== null && v >= 0 && v <= 1 ? v : START[k]]; }));
const faders = {}, curve = v => v * v;   // quadratisch, damit der Regler gleichmäßig laut wirkt
const CROWD_SOUNDS = new Set(['applause', 'ovation', 'cheer', 'boo', 'gasp', 'aww', 'laugh']);
let ctx = null, bus = {}, meter = null, meterData = null, loop = null, wanted = null, ambience = null;
const buffers = new Map(), clips = new Map();
let onLine = () => {};
export const onSpeech = fn => { onLine = fn; };
const available = () => ctx && ctx.state !== 'closed';
async function decode(url) {
  const res = await fetch(url); if (!res.ok) throw Error(String(res.status));
  return ctx.decodeAudioData(await res.arrayBuffer());
}
const buffer = name => { if (!buffers.has(name)) buffers.set(name, decode('/audio/' + name + '.mp3').catch(() => { buffers.delete(name); return null; })); return buffers.get(name); };
function clip(key) {
  if (!clips.has(key)) { if (clips.size > 60) clips.delete(clips.keys().next().value); clips.set(key, decode('/voice/' + key + '.mp3?v=' + VOICES).catch(() => null)); }
  return clips.get(key);
}
export const prepare = (...keys) => { if (available()) keys.forEach(k => clip(k)); };
export function unlock() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume().catch(() => {}); return; }
  const AC = globalThis.AudioContext || globalThis.webkitAudioContext; if (!AC) return;
  ctx = new AC(); ctx.resume?.().catch(() => {});
  const limiter = ctx.createDynamicsCompressor(); limiter.threshold.value = -12; limiter.ratio.value = 4; limiter.release.value = .25;
  for (const k of Object.keys(CHANNELS)) { faders[k] = ctx.createGain(); faders[k].gain.value = curve(volume[k]); faders[k].connect(k === 'master' ? ctx.destination : limiter); } limiter.connect(faders.master);
  for (const [name, fader] of Object.entries({ sfx: 'sfx', music: 'music', theme: 'music', host: 'host', crowd: 'crowd', people: 'crowd', room: 'crowd' })) { bus[name] = ctx.createGain(); bus[name].connect(faders[fader]); }
  globalThis.Show?.connectMixer(ctx, {
    music: bus.theme, host: bus.host, crowd: bus.crowd, people: bus.people, sfx: bus.sfx,
    level: channel => curve(volume.master) * curve(volume[channel]),
  });
  bus.dictation = ctx.createDynamicsCompressor();
  bus.dictation.threshold.value = -18;
  bus.dictation.knee.value = 12;
  bus.dictation.ratio.value = 8;
  bus.dictation.attack.value = .003;
  bus.dictation.release.value = .14;
  const dictationGain = ctx.createGain();
  dictationGain.gain.value = 1.55;
  bus.dictation.connect(dictationGain).connect(bus.host);
  bus.music.gain.value = 0; bus.crowd.gain.value = .62; bus.room.gain.value = .12;
  meter = ctx.createAnalyser(); meter.fftSize = 512; meter.smoothingTimeConstant = .35; meterData = new Uint8Array(meter.fftSize); bus.host.connect(meter);
  ['lock', 'tick', 'tock', 'detent', 'click', 'applause', 'cheer', 'boo', 'gasp', 'aww', 'laugh', 'drumroll', 'point', 'count', 'pin', 'flip', 'right', 'wrong', 'buzz-red', 'buzz-blue', 'whoosh', 'hit', 'register', 'splat', 'gavel', 'fail', 'zoom', 'bark', 'theme'].forEach(buffer);
  buffer('murmur').then(b => { if (!b || ambience) return; ambience = source(b, bus.room, { loop: 12 }); });
  applyMusic();
}
function source(b, target, { gain = 1, rate = 1, pan = 0, loop: length = 0, at = 0, offset = 0 } = {}) {
  const src = ctx.createBufferSource(), g = ctx.createGain(); src.buffer = b; src.playbackRate.value = rate; g.gain.value = gain;
  if (length) { src.loop = true; src.loopStart = .2; src.loopEnd = .2 + length; }
  let tail = g; if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; g.connect(p); tail = p; }
  src.connect(g); tail.connect(target); src.start(ctx.currentTime + at, length ? .2 : offset); return { src, g };
}
// Boost dictation before compressing peaks, then route it through the moderator fader.
export function loadDictation(id) {
  return available() ? decode('/dictation/' + encodeURIComponent(id) + '.wav') : null;
}
export function playDictation(buffer) {
  if (ctx?.state !== 'running') return null;
  return source(buffer, bus.dictation, { gain: 2.5 }).src;
}
export async function play(name, options = {}) {
  if (!available()) return null;
  const b = await buffer(name); if (!b) return null;
  return source(b, CROWD_SOUNDS.has(name) ? bus.people : bus.sfx, { gain: .8, ...options });
}
// ---------- Ohren auf ----------
const backwards = new WeakMap();
function turned(b) {
  if (!backwards.has(b)) { const r = ctx.createBuffer(b.numberOfChannels, b.length, b.sampleRate); for (let c = 0; c < b.numberOfChannels; c++) r.copyToChannel(b.getChannelData(c).slice().reverse(), c); backwards.set(b, r); }
  return backwards.get(b);
}
/* Spielt eine Aufnahme oder mehrere zugleich, auf Wunsch rückwärts. null heißt: Der Browser lässt noch keinen Ton zu oder die Aufnahme fehlt. */
export async function playClips(keys, { reverse = false, bus: target = 'sfx', gain = 1.1 } = {}) {
  if (!available()) return null; const list = await Promise.all(keys.map(clip)); if (ctx.state !== 'running' || list.some(b => !b)) return null;
  const all = list.map((b, i) => source(reverse ? turned(b) : b, bus[target], { gain: gain / Math.sqrt(list.length), pan: list.length > 1 ? [-.8, .8, 0][i % 3] : 0, at: .03 }));
  return { ms: Math.max(...list.map(b => b.duration)) * 1000, stop: () => all.forEach(h => fadeOut(h, .06)) };
}
// ---------- Schlagwerk für Taktgefühl ----------
// Jeder Klang wird einmal ausgerechnet, dann sitzt er auf die Millisekunde.
const TWO_PI = Math.PI * 2, fade = (t, v) => Math.exp(-t * v), hiss = () => Math.random() * 2 - 1;
const KIT = {
  knock: [.16, t => Math.sin(TWO_PI * (190 * t + 5 * (1 - fade(t, 60)))) * fade(t, 34) + hiss() * fade(t, 260) * .5],
  wood: [.12, t => (Math.sin(TWO_PI * 930 * t) + .5 * Math.sin(TWO_PI * 1480 * t)) * fade(t, 62) * .8 + hiss() * fade(t, 500) * .3],
  clap: [.2, t => hiss() * (.8 * fade(t, 190) + .8 * (t > .011 ? fade(t - .011, 190) : 0) + (t > .024 ? fade(t - .024, 32) : 0)) * .62],
  stomp: [.32, t => Math.sin(TWO_PI * (52 * t + 1.6 * (1 - fade(t, 30)))) * fade(t, 13) * 1.15 + hiss() * fade(t, 90) * .28],
  drum: [.36, t => Math.sin(TWO_PI * (88 * t + 2.4 * (1 - fade(t, 26)))) * fade(t, 11) + hiss() * fade(t, 70) * .22],
  pan: [.5, t => [523, 811, 1337, 2093, 2711].reduce((a, f, i) => a + Math.sin(TWO_PI * f * t) * fade(t, 9 + i * 5) / (1 + i * .5), 0) * .42 + hiss() * fade(t, 400) * .3],
  tick: [.07, t => Math.sin(TWO_PI * 1250 * t) * fade(t, 70) * .6],
  tock: [.07, t => Math.sin(TWO_PI * 1750 * t) * fade(t, 60) * .75],
}, kit = new Map();
function drumOf(kind) {
  if (!kit.has(kind)) { const [seconds, f] = KIT[kind], b = ctx.createBuffer(1, Math.ceil(seconds * ctx.sampleRate), ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) { const t = i / ctx.sampleRate; d[i] = Math.max(-1, Math.min(1, f(t) * Math.min(1, t * 1500) * Math.min(1, (seconds - t) * 90))); } kit.set(kind, b); }
  return kit.get(kind);
}
export const canPlay = () => ctx?.state === 'running';
/* Ein Schlag in inMs Millisekunden. Gibt eine Funktion zum Absagen zurück. */
export function drum(kind, inMs = 0, { gain = .9, pan = 0 } = {}) {
  if (!canPlay() || inMs < -40) return () => {}; const h = source(drumOf(kind), bus.sfx, { gain, pan, at: Math.max(0, inMs / 1000) });
  return () => { try { h.src.stop(); } catch {} };
}
// Kurze Klicks beim Ziehen und Überfahren, gebremst auf ein erträgliches Tempo.
let lastDetent = 0;
export function detent(rate = 1, name = 'detent', gain = .5) { const now = performance.now(); if (now - lastDetent < 26) return; lastDetent = now; play(name, { rate, gain }); }
export function fadeOut(handle, seconds = .4) { if (!handle || !ctx) return; handle.g.gain.setTargetAtTime(0, ctx.currentTime, seconds / 3); try { handle.src.stop(ctx.currentTime + seconds * 2); } catch {} }
// ---------- Musik ----------
const songs = new Map(), places = new Map(), turn = { lobby: Math.floor(Math.random() * 3), tense: Math.floor(Math.random() * 3) };
let world = null, gameNo = null, fading = null, swap = 0;
/* Schneidet die Schleife heraus und blendet ihr Ende in den Takt davor über, so hört man keine Naht. */
function seamless(b, t) {
  const rate = b.sampleRate, from = Math.round(t.at * rate), n = Math.min(b.length - from, Math.round(lengthOf(t) * rate)), fadeN = Math.min(from, Math.round(.09 * rate)), out = ctx.createBuffer(b.numberOfChannels, n, rate);
  for (let c = 0; c < b.numberOfChannels; c++) {
    const a = b.getChannelData(c), d = out.getChannelData(c); d.set(a.subarray(from, from + n));
    for (let i = 0; i < fadeN; i++) { const w = (i + .5) / fadeN * Math.PI / 2; d[n - fadeN + i] = a[from + n - fadeN + i] * Math.cos(w) + a[from - fadeN + i] * Math.sin(w); }
  }
  return out;
}
// Ausgepackt braucht ein Stück gut 20 MB, darum bleiben nur die drei zuletzt gebrauchten im Speicher.
function song(name) {
  const known = songs.get(name) || decode('/audio/music-' + name + '.mp3').then(b => seamless(b, TRACKS[name])).catch(() => { songs.delete(name); return null; });
  songs.delete(name); songs.set(name, known); while (songs.size > 3) songs.delete(songs.keys().next().value);
  return known;
}
/* 'game' ist die Musik der aktuellen Studiowelt, alles andere eine Stimmung. */
const trackFor = mood => { const list = MOODS[mood]; return !mood ? null : list ? list[(turn[mood] || 0) % list.length] : world || 'think'; };
function leave(old) {
  if (!old?.handle) return; const t = TRACKS[old.name], bar = 240 / t.bpm;
  // Beim nächsten Mal geht es an dieser Stelle weiter statt immer wieder von vorn.
  places.set(old.name, Math.floor((old.from + ctx.currentTime - old.since) % lengthOf(t) / bar) * bar); fadeOut(old.handle, .7); old.handle = null;
}
async function applyMusic() {
  if (!available()) return;
  const name = trackFor(wanted);
  if (loop?.name === name) return;
  clearTimeout(swap); if (loop?.handle) { leave(fading); fading = loop; } loop = { name };
  if (!name) { leave(fading); fading = null; return; }
  const mine = loop; let b = await song(name); if (loop !== mine) return;
  if (!b && name !== 'think') { b = await song('think'); if (loop !== mine) return; mine.name = 'think'; }
  // Das alte Stück läuft weiter, bis das neue geladen ist.
  leave(fading); fading = null; if (!b) return;
  mine.from = wanted === 'tense' ? 0 : places.get(mine.name) || 0; mine.since = ctx.currentTime;
  mine.handle = songSource(b, TRACKS[mine.name].gain, mine.from, wanted === 'tense' ? .03 : .35); duck();
  if (wanted === 'lobby') swap = setTimeout(() => { turn.lobby++; applyMusic(); }, 110_000);
}
function songSource(b, gain, offset, rise) {
  const src = ctx.createBufferSource(), g = ctx.createGain(); src.buffer = b; src.loop = true; g.gain.value = 0; g.gain.setTargetAtTime(gain, ctx.currentTime, rise / 3);
  src.connect(g); g.connect(bus.music); src.start(ctx.currentTime, offset); return { src, g };
}
export const mood = () => wanted;
export function music(mood) { wanted = mood; applyMusic(); }
/* Sagt der Musik, welches Spiel läuft. Lädt dessen Stück und das Spannungsstück schon vor. */
export function setting(type, no = null) {
  const next = WORLD_OF[type] || null; if (next === world && no === gameNo) return;
  if (no !== gameNo) { if (no) turn.tense++; else turn.lobby++; } world = next; gameNo = no;
  if (world && available()) song(world).then(() => { if (world === next && gameNo === no) song(trackFor('tense')); });
}
let theme = null;
export async function playTheme(name, offset = 0) { if (theme) fadeOut(theme); theme = null; if (!available()) return; const b = await buffer(name); if (b && offset < b.duration) theme = source(b, bus.theme, { gain: name === 'theme' ? .85 : 1.1, offset }); }
export function stopTheme() { fadeOut(theme, .5); theme = null; }
function duck() {
  if (!available()) return; const talking = Boolean(speaking.host || speaking.crowd);
  bus.music.gain.setTargetAtTime(talking ? .42 : 1, ctx.currentTime, talking ? .08 : .4);
  if (theme) theme.g.gain.setTargetAtTime(talking ? .34 : .85, ctx.currentTime, .15);
}
// ---------- Sprache ----------
const speaking = { host: null, crowd: null }; let queue = [], crowdWait = null;
export const isTalking = () => Boolean(speaking.host), isBusy = () => Boolean(speaking.host || queue.length);
export function level() {
  if (!meter || !speaking.host) return speaking.host ? .5 + .5 * Math.sin(performance.now() / 60) : 0;
  meter.getByteTimeDomainData(meterData); let sum = 0; for (const v of meterData) sum += ((v - 128) / 128) ** 2;
  return Math.min(1, Math.sqrt(sum / meterData.length) * 7);
}
const readingTime = text => 900 + text.length * 58;
function speakLocal(text, who, done) {   // Notlösung für Texte ohne Aufnahme, etwa eigene Fragen
  const synth = globalThis.speechSynthesis; if (!synth || !volume.master || !volume[who]) return false;
  const v = synth.getVoices().find(v => /^de/i.test(v.lang)); if (!v) return false;
  const u = new SpeechSynthesisUtterance(text); u.voice = v; u.lang = v.lang; u.pitch = who === 'crowd' ? 1.2 : .95; u.volume = curve(volume.master) * curve(volume[who]); u.onend = u.onerror = done; synth.speak(u); return () => { u.onend = u.onerror = null; synth.cancel(); };
}
function begin(who, line, extra = {}) {
  const token = { line, stopped: false }; speaking[who] = token; duck();
  let ended = false;
  const done = () => { if (ended) return; ended = true; clearTimeout(token.timer); if (speaking[who] !== token) return; speaking[who] = null; duck(); onLine(who, null); line.then?.(); if (who === 'host') setTimeout(next, extra.gap ?? 160); };
  token.stop = () => { token.stopped = true; ended = true; clearTimeout(token.timer); try { token.handle?.src.stop(); } catch {} token.cancel?.(); if (speaking[who] === token) speaking[who] = null; };
  const silent = () => { onLine(who, line); token.timer = setTimeout(done, readingTime(line.text)); };
  if (!available()) { silent(); return; }
  clip(line.key).then(b => {
    if (token.stopped) return;
    if (!b) { token.cancel = speakLocal(line.text, who, done) || null; token.endLocal = () => { token.cancel(); done(); }; if (!token.cancel) return silent(); onLine(who, line); token.timer = setTimeout(done, readingTime(line.text) * 2); return; }
    onLine(who, { ...line, ms: b.duration * 1000 });
    token.handle = source(b, bus[who], { pan: extra.pan || 0, rate: extra.rate || 1, gain: who === 'crowd' ? 1.1 : 1.15 }); token.handle.src.onended = done; token.timer = setTimeout(done, b.duration * 1000 + 900);
  });
}
function next() { if (speaking.host || !queue.length) { if (!speaking.host && crowdWait) { const c = crowdWait; crowdWait = null; if (performance.now() < c.until) begin('crowd', c.line, c.extra); } return; } begin('host', queue.shift()); }
/* say() hängt an, cut: true bricht ab, was der Moderator gerade sagt. */
export function say(lines, { cut = false } = {}) {
  const list = [lines].flat().filter(Boolean); if (!list.length) return;
  if (cut) { queue = []; speaking.host?.stop(); onLine('host', null); }
  queue.push(...list); prepare(...list.map(l => l.key)); if (!speaking.host) next();
}
/* Zwischenrufe warten, bis der Moderator fertig ist, höchstens patience Millisekunden. */
export function heckle(line, { pan = 0, patience = 5000, over = false } = {}) {
  if (!line) return; prepare(line.key);
  if (speaking.crowd) return;
  if (!over && (speaking.host || queue.length)) { crowdWait = { line, extra: { pan }, until: performance.now() + patience }; return; }
  begin('crowd', line, { pan });
}
export function hush() { queue = []; crowdWait = null; for (const who of ['host', 'crowd']) { speaking[who]?.stop(); onLine(who, null); } duck(); }
export function setVolume(channel, value) {
  if (!Object.hasOwn(volume, channel) || !Number.isFinite(value)) return; volume[channel] = Math.min(1, Math.max(0, value)); store.set('pmd-vol-' + channel, String(volume[channel]));
  if (available()) faders[channel].gain.setTargetAtTime(curve(volume[channel]), ctx.currentTime, .025);
  globalThis.Show?.syncMixer();
  for (const role of ['host', 'crowd']) {
    const active = speaking[role];
    if (active?.cancel && (!volume.master || !volume[role])) active.endLocal();
  }
}
// Kurze Hörprobe beim Loslassen eines Reglers.
export function sample(channel) { if (channel === 'crowd') play('cheer', { gain: .5 }); else if (channel === 'sfx' || channel === 'master') play('right', { gain: .6 }); }
