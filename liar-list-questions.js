'use strict';

// Each pair has a defined distinction. Never infer a lie just because an answer
// happens to be missing from an unrelated list.
const contrasts = [
  ['wissen','Internationales Buchstabieralphabet','Griechisches Alphabet',
    'Ich bin ein Codewort im internationalen Buchstabieralphabet der ICAO.',
    'Ich bin ein Buchstabe des griechischen Alphabets.'],
  ['wissen','Kantone der Schweiz','Bundesländer',
    'Ich bin ein Schweizer Kanton.',
    'Ich bin ein deutsches Bundesland.'],
  ['pop','Studioalben von ABBA','Studioalben von David Bowie bis 1987',
    'Ich bin ein Studioalbum von ABBA.',
    'Ich bin ein Studioalbum, das David Bowie bis Ende 1987 veröffentlicht hat.'],
  ['stream','OBS-Filter','Begriffe aus OBS Studio',
    'Ich bin ein Filter in OBS Studio.'],
  ['serien','Figuren aus Avatar – Der Herr der Elemente','Figuren aus Futurama',
    'Ich bin eine Figur aus der animierten Serie Avatar – Der Herr der Elemente.',
    'Ich bin eine Figur aus Futurama.'],
  ['serien','Figuren aus Brooklyn Nine-Nine','Figuren aus The Big Bang Theory',
    'Ich bin eine Figur aus Brooklyn Nine-Nine.',
    'Ich bin eine Figur aus The Big Bang Theory.'],
  ['filme','Kinolangfilme von Studio Ghibli','DreamWorks-Animationsfilme bis 2019',
    'Ich bin ein von Studio Ghibli produzierter Kinolangfilm.',
    'Ich bin ein DreamWorks-Animationsfilm, der bis 2019 im Kino erschien.'],
  ['filme','Kinofilme von Christopher Nolan bis 2023','Kinofilme von Wes Anderson bis 2023',
    'Christopher Nolan hat bei mir Regie geführt.',
    'Wes Anderson hat bei mir Regie geführt.'],
  ['gaming','Pokémon der ersten Generation','Pokémon der zweiten Generation',
    'Ich bin ein Pokémon der ersten Generation.',
    'Ich bin ein Pokémon der zweiten Generation.'],
  ['sport','Gastgeber der Olympischen Sommerspiele bis 2024','Gastgeber der Olympischen Winterspiele bis 2022',
    'Bei mir wurden bis 2024 Olympische Sommerspiele eröffnet.',
    'Bei mir fanden bis 2022 Olympische Winterspiele statt.'],
  ['sport','NHL-Teams der Saison 2023/24','Profiteams der MLB-Saison 2024',
    'Ich war in der Saison 2023/24 ein NHL-Team.',
    'Ich war in der Saison 2024 ein MLB-Team.'],
];

// Use eight entries spread over each source list. This leaves enough variety
// for the game to deal any split between four and six correct answers.
function sample(entries) {
  return Array.from({length:8},(_,i)=>entries[Math.round(i * (entries.length - 1) / 7)].label);
}

module.exports = function reuseLists(singleNames) {
  const byTitle = new Map(singleNames.map(topic => [topic.title,topic]));
  const topics = [];
  for (const [theme,leftTitle,rightTitle,leftClaim,rightClaim] of contrasts) {
    const left = byTitle.get(leftTitle);
    const right = byTitle.get(rightTitle);
    if (!left || !right) throw Error('Aufzählliste für Wer lügt fehlt: '+leftTitle+' / '+rightTitle);
    const uniqueTo = (a,b) => {
      const other = new Set(b.entries.flatMap(entry => entry.accept));
      return a.entries.filter(entry => !entry.accept.some(alias => other.has(alias)));
    };
    const leftOnly = uniqueTo(left,right);
    const rightOnly = uniqueTo(right,left);
    if (leftOnly.length < 8 || rightOnly.length < 8) throw Error('Zu wenige eindeutige Einträge: '+leftTitle+' / '+rightTitle);
    const a=sample(leftOnly).join(';'),b=sample(rightOnly).join(';');
    topics.push({themes:[theme],line:[leftClaim,a,b].join('|')});
    if (rightClaim) topics.push({themes:[theme],line:[rightClaim,b,a].join('|')});
  }
  return topics;
};
