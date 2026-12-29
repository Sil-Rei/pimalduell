/* Welche Musik wo läuft. Jedes Stück ist public/audio/music-<name>.mp3.
   at: Sekunde, an der die Schleife beginnt. beats und bpm ergeben ihre Länge. gain gleicht die Lautheit an. */
export const TRACKS = {
  lobby: { at: 0.2, beats: 32, bpm: 104, gain: 0.34 },
  think: { at: 0.2, beats: 32, bpm: 92, gain: 0.3 },
  tense: { at: 0.2, beats: 16, bpm: 126, gain: 0.4 },
  'lobby-2': { at: 10.3488, beats: 80, bpm: 114, gain: 0.19 },
  'lobby-3': { at: 1.8542, beats: 64, bpm: 96, gain: 0.17 },
  'tense-2': { at: 2.3641, beats: 64, bpm: 120, gain: 0.34 },
  'tense-3': { at: 2.2749, beats: 56, bpm: 132, gain: 0.35 },
  party: { at: 1.7212, beats: 120, bpm: 138, gain: 0.26 },
  map: { at: 1.5665, beats: 96, bpm: 112, gain: 0.19 },
  time: { at: 19.4273, beats: 64, bpm: 108, gain: 0.16 },
  price: { at: 3.5977, beats: 112, bpm: 124, gain: 0.18 },
  measure: { at: 3.2567, beats: 96, bpm: 110, gain: 0.17 },
  sort: { at: 3.0635, beats: 100, bpm: 116, gain: 0.33 },
  photo: { at: 3.3496, beats: 80, bpm: 98, gain: 0.19 },
  words: { at: 4.8795, beats: 80, bpm: 92, gain: 0.18 },
  liar: { at: 18.7675, beats: 64, bpm: 118, gain: 0.18 },
  buzz: { at: 2.9648, beats: 112, bpm: 126, gain: 0.16 },
  color: { at: 2.8532, beats: 88, bpm: 104, gain: 0.21 },
  arcade: { at: 7.918, beats: 96, bpm: 140, gain: 0.18 },
  casino: { at: 16.6516, beats: 80, bpm: 120, gain: 0.17 },
  library: { at: 11.3596, beats: 72, bpm: 100, gain: 0.19 },
  ears: { at: 6.5061, beats: 64, bpm: 110, gain: 0.31 },
  music: { at: 20.6833, beats: 56, bpm: 100, gain: 0.18 },
  bath: { at: 1.6471, beats: 88, bpm: 106, gain: 0.2 },
  rhyme: { at: 3.2411, beats: 80, bpm: 92, gain: 0.17 },
  lab: { at: 9.36, beats: 80, bpm: 112, gain: 0.25 },
  mud: { at: 16.3534, beats: 80, bpm: 132, gain: 0.19 },
  customs: { at: 3.8742, beats: 96, bpm: 108, gain: 0.24 },
};
export const lengthOf = t => t.beats * 60 / t.bpm;
// Diese Stimmungen wechseln durch, damit nicht jeder Abend gleich klingt.
export const MOODS = { lobby: ['lobby', 'lobby-2', 'lobby-3'], tense: ['tense', 'tense-2', 'tense-3'], party: ['party'] };
// Jede Studiowelt hat ihr eigenes Stück. Die Zuordnung entspricht SET_OF in public/studio/set.mjs.
const HOMES = { map: ['map', 'plate', 'flag'], time: ['time'], price: ['price'], measure: ['estimate'], sort: ['sort'], photo: ['picture'], words: ['name', 'bid', 'dictation'], liar: ['liar'], buzz: ['buzzer'], color: ['color', 'props'], arcade: ['eye'], casino: ['allin'], library: ['lexikon'], ears: ['ears'], music: ['rhythm'], bath: ['curling'], mud: ['tug'], customs: ['customs'], rhyme: ['rhyme'], lab: ['iq'] };
export const WORLD_OF = Object.fromEntries(Object.entries(HOMES).flatMap(([world, types]) => types.map(type => [type, world])));
