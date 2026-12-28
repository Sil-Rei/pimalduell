/* Kleiderschrank: alles, was man seiner Figur in der Garderobe anziehen kann. Preis 0 ist von Anfang an da, der Rest kostet Pokale.
   Je Teil: Kennung, Name, Preis, bei Farben noch die Farbe. Wie die Teile aussehen, steht in figures.mjs und costume.mjs. */
export const SLOTS = {
  skin: [['s0', 'Pfirsich', 0, 0xf6c9a4], ['s1', 'Karamell', 0, 0xeab18a], ['s2', 'Haselnuss', 0, 0xc98a5f], ['s3', 'Kastanie', 0, 0x9a6242], ['s4', 'Vanille', 0, 0xf9d8bd], ['s5', 'Honig', 0, 0xd9a072], ['s6', 'Kakao', 0, 0x7d4c33], ['mars', 'Marsmensch', 1, 0x86bf5a], ['blaubeere', 'Blaubeere', 1, 0x6b8fd6], ['gold', 'Blattgold', 3, 0xf0b52e]],
  hair: [['h0', 'Braun', 0, 0x5b3524], ['h1', 'Schwarz', 0, 0x2f2430], ['h2', 'Kupfer', 0, 0xd98a3d], ['h3', 'Blond', 0, 0xf0c766], ['h4', 'Rotbraun', 0, 0x8a4a2b], ['h5', 'Feuerrot', 0, 0xc9543a], ['h6', 'Tintenblau', 0, 0x3c5a6e], ['h7', 'Silber', 0, 0xe7e0d2], ['pink', 'Kaugummi', 1, 0xf07bb0], ['gift', 'Giftgrün', 1, 0x8ed13f], ['regenbogen', 'Regenbogen', 2, 0xb45ac8]],
  style: [['kurz', 'Kurz', 0], ['bob', 'Bob', 0], ['locken', 'Locken', 0], ['dutt', 'Dutt', 0], ['zoepfe', 'Zöpfe', 0], ['iro', 'Iro', 0], ['afro', 'Afro', 0], ['glatze', 'Glatze', 0], ['beanie', 'Bommel\u00admütze', 0], ['cap', 'Käppi', 0], ['vokuhila', 'Vokuhila', 1], ['palme', 'Palme', 1]],
  eyes: [['nix', 'Nackte Augen', 0], ['brille', 'Brille', 0], ['sonne', 'Sonnen\u00adbrille', 1], ['klappe', 'Augen\u00adklappe', 1], ['monokel', 'Monokel', 1], ['herz', 'Herzbrille', 2]],
  mark: [['nix', 'Makellos', 0], ['sommer', 'Sommer\u00adsprossen', 0], ['pflaster', 'Pflaster', 0], ['zahn', 'Zahnlücke', 0], ['knutschfleck', 'Knutsch\u00adfleck', 0], ['veilchen', 'Veilchen', 0], ['schnauzer', 'Schnau\u00adzer', 1], ['clown', 'Clowns\u00adnase', 1], ['vollbart', 'Rausche\u00adbart', 1]],
  hat: [['nix', 'Kein Hut', 0], ['party', 'Partyhut', 1], ['klorolle', 'Klorolle', 1], ['ei', 'Spiegelei', 1], ['alu', 'Aluhut', 1], ['propeller', 'Propeller\u00adkappe', 1], ['koch', 'Kochmütze', 1], ['ente', 'Quietsche\u00adente', 2], ['wikinger', 'Wikinger\u00adhelm', 2], ['schein', 'Heiligen\u00adschein', 2], ['krone', 'Krone', 3]],
  gear: [['nix', 'Nichts', 0], ['schal', 'Schal', 0], ['hoerer', 'Kopfhörer', 0], ['fliege', 'Fliege', 0], ['kette', 'Goldkette', 0], ['hosentraeger', 'Hosen\u00adträger', 0], ['krawatte', 'Krawatte', 1], ['blumen', 'Blumen\u00adkette', 1], ['schwimmring', 'Schwimm\u00adring', 2], ['cape', 'Helden\u00adumhang', 2], ['fluegel', 'Engels\u00adflügel', 3]],
  shirt: [['uni', 'Schlicht', 0], ['streifen', 'Streifen', 0], ['punkte', 'Punkte', 1], ['karo', 'Karo', 1], ['kuh', 'Kuhfleck', 1], ['herz', 'Herzchen', 1], ['disco', 'Disco', 2]],
};
/* Register der Garderobe. Farben erscheinen als Kleckse, der Rest als Bildchen. */
export const TABS = [
  ['Kopf', [['skin', 'Haut'], ['hair', 'Haarfarbe'], ['style', 'Frisur']]], ['Gesicht', [['eyes', 'Auf der Nase'], ['mark', 'Besondere Merkmale']]], ['Hut', [['hat', 'Obendrauf']]], ['Outfit', [['gear', 'Umgehängt'], ['shirt', 'Pulli']]],
];
const index = Object.fromEntries(Object.entries(SLOTS).map(([slot, list]) => [slot, new Map(list.map(o => [o[0], o]))]));
export const item = (slot, id) => index[slot]?.get(id) || null;
export const price = (slot, id) => item(slot, id)?.[2] ?? Infinity;
/* Macht aus irgendwas eine vollständige Auswahl. Unbekanntes wird zum ersten Teil im Fach. */
export const complete = ids => Object.fromEntries(Object.keys(SLOTS).map(s => [s, item(s, ids?.[s]) ? ids[s] : SLOTS[s][0][0]]));
