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
  ['wissen','Elemente eins bis dreißig','Elemente einunddreißig bis sechzig',
    'Mein Element hat eine Ordnungszahl von höchstens dreißig.',
    'Mein Element hat eine Ordnungszahl zwischen einunddreißig und sechzig.'],
  ['de','Berliner U-Bahnlinie U7','Berliner U-Bahnlinie U8',
    'Die Berliner U-Bahnlinie U7 hält bei mir.',
    'Die Berliner U-Bahnlinie U8 hält bei mir.'],
  ['de','Kreisfreie Städte in Nordrhein-Westfalen','Kreisfreie Städte in Bayern',
    'Ich bin eine kreisfreie Stadt in Nordrhein-Westfalen.',
    'Ich bin eine kreisfreie Stadt in Bayern.'],
  ['pop','Spiel des Jahres von 1979 bis 2000','Spiel des Jahres von 2001 bis 2024',
    'Ich wurde bis einschließlich zweitausend Hauptpreisträger beim Spiel des Jahres.',
    'Ich wurde zwischen zweitausendeins und zweitausendvierundzwanzig Hauptpreisträger beim Spiel des Jahres.'],
  ['pop','Studioalben von Queen','Studioalben von Madonna',
    'Ich bin ein Studioalbum von Queen.',
    'Ich bin ein Studioalbum von Madonna.'],
  ['stream','Dateiformate für Bilder','Dateiformate für Audio',
    'Ich bin ein Dateiformat für Bilder.',
    'Ich bin ein Dateiformat, das für Audioaufnahmen verwendet wird.'],
  ['serien','Figuren aus Community','Figuren aus Scrubs',
    'Ich bin eine Figur aus der Sitcom Community.',
    'Ich bin eine Figur aus der Serie Scrubs.'],
  ['serien','Figuren aus Lost','Figuren aus den Sopranos',
    'Ich bin eine Figur aus der Serie Lost.',
    'Ich bin eine Figur aus der Serie Die Sopranos.'],
  ['filme','Scorseses Kino-Spielfilme bis 2023','Ridley Scotts Kino-Spielfilme bis 2015',
    'Martin Scorsese hat bei mir allein Regie geführt.',
    'Ridley Scott hat bei mir allein Regie geführt.'],
  ['serien','Figuren aus Malcolm mittendrin','Figuren aus Gilmore Girls',
    'Ich bin eine Figur aus Malcolm mittendrin.',
    'Ich bin eine Figur aus Gilmore Girls.'],
  ['serien','Figuren aus Bob’s Burgers','Figuren aus How I Met Your Mother',
    'Ich bin eine Figur aus Bob’s Burgers.',
    'Ich bin eine Figur aus How I Met Your Mother.'],
  ['gaming','Sinnoh-Pokémon im Nationaldex 387 bis 416','Hoenn-Pokémon im Nationaldex 252 bis 281',
    'Meine Nummer im Nationalen Pokédex liegt zwischen dreihundertsiebenundachtzig und vierhundertsechzehn.',
    'Meine Nummer im Nationalen Pokédex liegt zwischen zweihundertzweiundfünfzig und zweihunderteinundachtzig.'],
  ['pop','Studioalben von Metallica bis 2024','Studioalben von U2',
    'Ich bin ein Studioalbum von Metallica.',
    'Ich bin ein reguläres Studioalbum von U zwei.'],
  ['wissen','Monde des Saturn mit Eigennamen','Monde des Jupiter mit Eigennamen',
    'Ich bin ein Mond des Saturn.',
    'Ich bin ein Mond des Jupiter.'],
  ['de','Berliner U-Bahnlinie U5','Berliner U-Bahnlinie U9',
    'Die Berliner U-Bahnlinie U fünf hält bei mir.',
    'Die Berliner U-Bahnlinie U neun hält bei mir.'],
  ['de','Landkreise in Brandenburg','Landkreise in Thüringen',
    'Ich bin ein Landkreis in Brandenburg.',
    'Ich bin ein Landkreis in Thüringen.'],
  ['pop','Studioalben von Depeche Mode','Studioalben von Bon Jovi bis 2024',
    'Ich bin ein Studioalbum von Depeche Mode.',
    'Ich bin ein Studioalbum von Bon Jovi.'],
  ['serien','Figuren aus The Good Place','Figuren aus Schitt’s Creek',
    'Ich bin eine Figur aus der Serie The Good Place.',
    'Ich bin eine Figur aus der Serie Schitt’s Creek.'],
  ['sport','Vereine der Männer-Bundesliga 2024/25','Vereine der zweiten Männer-Bundesliga 2024/25',
    'Ich spielte in der Saison zweitausendvierundzwanzig bis fünfundzwanzig in der ersten Männer-Bundesliga.',
    'Ich spielte in der Saison zweitausendvierundzwanzig bis fünfundzwanzig in der zweiten Männer-Bundesliga.'],
  ['de','Landkreise in Schleswig-Holstein','Landkreise in Thüringen',
    'Ich bin ein Landkreis in Schleswig-Holstein.'],
  ['pop','Studioalben von Radiohead','Studioalben von The Cure',
    'Ich bin ein Studioalbum von Radiohead.',
    'Ich bin ein Studioalbum von The Cure.'],
  ['serien','Figuren aus The Expanse','Figuren aus The West Wing',
    'Ich bin eine Figur aus der Fernsehserie The Expanse.',
    'Ich bin eine Figur aus der Fernsehserie The West Wing.'],
  ['serien','Figuren aus Die Legende von Korra','Figuren aus Modern Family',
    'Ich komme in der Serie Die Legende von Korra vor.'],
  ['gaming','Städte und Orte in Hoenn in Rubin und Saphir','Klassische Gebiete in Pokémon Rot und Blau',
    'Ich bin eine Stadt oder ein Dorf in Pokémon Rubin oder Saphir.'],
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
