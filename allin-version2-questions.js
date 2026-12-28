'use strict';

/* Existing Sortierkarten supply the facts. Each topic specifies what the year
   means, so a theatrical release cannot be confused with a home release. */
const timelines = [
  ['wissen','history','Historische Meilensteine','In welches Jahr fällt dieses Ereignis?'],
  ['de','germany-history','Deutsche Geschichte','In welches Jahr fällt dieses Ereignis?'],
  ['de','german-heritage-years','Deutsches Welterbe','Seit welchem Jahr zählt diese Stätte erstmals zum UNESCO-Welterbe?'],
  ['pop','classic-fiction','Klassische Bücher','In welchem Jahr erschien das Buch in der angegebenen Ausgabe?'],
  ['pop','game-award-years','Brettspiel des Jahres','Wann gewann dieses Brettspiel den Hauptpreis Spiel des Jahres?'],
  ['pop','queen-release-years','Queen-Alben','In welchem Jahr erschien dieses Studioalbum von Queen?'],
  ['pop','album-premieres','Albumgeschichte','In welchem Jahr erschien dieses Studioalbum erstmals?'],
  ['filme','animation-premieres','Disney-Zeichentrick','Wann wurde dieser Zeichentrickfilm erstmals veröffentlicht?'],
  ['filme','pixar-premieres','Pixar-Premieren','Wann wurde dieser Film erstmals veröffentlicht?'],
  ['filme','jurassic-film-years','Jurassic-Kinofilme','In welchem Jahr wurde dieser Film erstmals veröffentlicht?'],
  ['filme','bond-debuts','Bond-Darsteller','Wann spielte dieser Schauspieler erstmals James Bond in einem Film der offiziellen Eon-Reihe?'],
  ['filme','film-years','Kinopremieren','Wann kam dieser Film erstmals ins Kino?'],
  ['serien','tv-british-premieres','Britische Fernsehgeschichte','Wann wurde diese britische Serie erstmals ausgestrahlt?'],
  ['serien','tv-comedy-premieres','US-Sitcoms','Wann wurde diese US-Sitcom erstmals ausgestrahlt?'],
  ['serien','scifi-series-start','Science-Fiction im Fernsehen','Wann war der US-Start dieser Science-Fiction-Serie?'],
  ['serien','german-crime-tv-start','Deutsche Fernsehkrimis','Wann startete diese Krimiserie im deutschen Fernsehen?'],
  ['stream','browser-stable-years','Browser-Versionen','Aus welchem Jahr stammt diese Browser-Version?'],
  ['stream','tech-milestones','Starts von Online-Diensten','In welchem Jahr startete dieser Online-Dienst öffentlich?'],
  ['gaming','arcade-release','Klassische Videospiele','Wann wurde dieses Spiel erstmals veröffentlicht?'],
  ['gaming','nintendo-handhelds','Nintendo-Handhelds','Wann erschien dieses Gerät zum ersten Mal weltweit?'],
  ['gaming','mario-main-series-years','Marios Veröffentlichungen','Wann erschien dieses Mario-Spiel weltweit zum ersten Mal?'],
  ['gaming','console-years','Konsolenstarts','In welchem Jahr kam diese Konsole erstmals auf den Markt?'],
  ['sport','germany-worldcups','Deutsche WM-Momente','Wann war dieser Moment der Männer-Fußball-WM?'],
  ['sport','summer-olympics','Olympische Sommer-Gastgeber','In welchem Jahr fanden diese Olympischen Sommerspiele statt?'],
  ['sport','winter-olympics','Olympische Winter-Gastgeber','In welchem Jahr fanden diese Olympischen Winterspiele statt?'],
  ['sport','constructors-first-title','Formel-Eins-Konstrukteure','Wann gewann dieses Team erstmals den Formel-Eins-Konstrukteurstitel?'],
];

const cardsByGroup = new Map(timelines.map(([,group])=>[group,new Map()]));
for (const q of require('./sort-questions').questions) {
  const cards = cardsByGroup.get(q.group);
  if (cards) for (const card of q.items) cards.set(card.label,card);
}

function timelineQuestions(theme,group,topic,ask) {
  const cards = [...cardsByGroup.get(group).values()].sort((a,b)=>a.value-b.value);
  const years = [...new Set(cards.map(card=>card.value))];
  if (years.length<4) throw Error('Zu wenige Jahre: '+group);
  return cards.flatMap(card=>{
    const alternatives = years.filter(year=>year!==card.value)
      .sort((a,b)=>Math.abs(a-card.value)-Math.abs(b-card.value)).slice(0,3);
    const previous = cards.filter(other=>other.value<card.value);
    const next = cards.filter(other=>other.value>card.value);
    const rows = [[2,card.label+' · '+ask,String(card.value),...alternatives.map(String)]];
    // Exactly one of the four dates can be before or after the named reference.
    if (previous.length>=1 && next.length>=3) {
      rows.push([3,'Welcher Eintrag aus „'+topic+'“ war früher als „'+card.label+'“?',
        previous.at(-1).label,...next.slice(0,3).map(other=>other.label)]);
    }
    if (previous.length>=3 && next.length>=1) {
      rows.push([2,'Welcher Eintrag aus „'+topic+'“ kam später als „'+card.label+'“?',
        next[0].label,...previous.slice(-3).map(other=>other.label)]);
    }
    return rows.map(([level,prompt,answer,...wrong],k)=>({
      id:'all-zeit-'+group+'-'+card.id+'-'+k,template:'timeline-'+k,level,prompt,answer,wrong,topic,themes:[theme],
    }));
  });
}

const handWritten = `#wissen|Werkstatt und Garten
1|Womit prüft man auf einer Baustelle, ob etwas waagerecht liegt?|Wasserwaage|Schieblehre|Messschieber|Kompass
2|Welche Aufgabe hat ein Dübel im Mauerwerk?|Er gibt einer Schraube Halt|Er isoliert die Schraube elektrisch|Er zeigt die Bohrtiefe an|Er senkt den Schraubenkopf ab
2|Welcher Bodenbestandteil speichert bei gleichem Volumen besonders viel Wasser: grober Kies, Sand, Ton oder Schotter?|Ton|Sand|Kies|Schotter
3|Wie nennt man das sanfte Gewöhnen von Setzlingen an Bedingungen im Freien?|Abhärten|Pfropfen|Mulchen|Pinzieren
3|Was ist ein Falz bei einem Fensterrahmen?|Eine abgesetzte Kante|Eine diagonale Strebe|Ein gebogener Draht|Eine bewegliche Rollenachse
#wissen|Körper und Sinne
1|Wo sitzt der Gleichgewichtssinn hauptsächlich?|Innenohr|Kleinhirnrinde|Nasenmuschel|Kehlkopf
2|Welche Struktur trennt Brust- und Bauchraum?|Zwerchfell|Brustbein|Bauchfell|Speiseröhre
2|Welche Zellen transportieren den größten Teil des Sauerstoffs im Blut?|Rote Blutkörperchen|Blutplättchen|Weiße Blutkörperchen|Fettzellen
3|Welcher Teil des Auges verändert beim Scharfstellen seine Krümmung?|Linse|Netzhaut|Sehnerv|Iris
3|Wie heißt der Bereich der Netzhaut ohne lichtempfindliche Zellen am Austritt des Sehnervs?|Blinder Fleck|Gelber Fleck|Ziliarkörper|Glaskörper
#de|Bauwerke und Brücken
1|Welcher Fluss verläuft unmittelbar neben der Hamburger Elbphilharmonie?|Elbe|Weser|Ems|Rhein
2|In welcher Gemeinde steht die Marienbrücke über der Pöllatschlucht beim Schloss Neuschwanstein?|Schwangau|Oberstdorf|Mittenwald|Füssen
2|Welche Brücke führt in Dresden direkt vom Theaterplatz in Richtung Neustadt?|Augustusbrücke|Loschwitzer Brücke|Waldschlößchenbrücke|Carolabrücke
3|Welches Baumaterial prägt die historischen Gebäude der Hamburger Speicherstadt?|Backstein|Travertin|Sandstein|Sichtbeton
3|Welches Bauwerk trägt am Berliner Gendarmenmarkt seinen berühmten Portikus vor einer Freitreppe?|Konzerthaus|Zeughaus|Humboldt Forum|Bode-Museum
#pop|Bücher und Autorinnen
1|Wer schrieb Pippi Langstrumpf?|Astrid Lindgren|Tove Jansson|Cornelia Funke|Kirsten Boie
2|Welcher dieser Romane stammt von Jane Austen?|Emma|Jane Eyre|Middlemarch|North and South
2|Wer verfasste Frankenstein?|Mary Shelley|Bram Stoker|Robert Louis Stevenson|H. G. Wells
3|Welcher Roman von Ursula K. Le Guin spielt zu großen Teilen auf dem Eisplaneten Gethen?|Die linke Hand der Dunkelheit|Planet der Habenichtse|Das Wort für Welt ist Wald|Die Geißel des Himmels
3|Wer schrieb den Roman Orlando mit der gleichnamigen langlebigen Hauptfigur?|Virginia Woolf|George Eliot|Emily Brontë|Sylvia Plath
#pop|Brettspielregeln
1|Bei welchem Brettspiel zieht eine Figur namens Dame beliebig weit gerade und diagonal?|Schach|Dame|Mühle|Halma
2|In welchem Spiel schicken Mitspielende Züge über eine Karte, um Städte zu verbinden?|Zug um Zug|Carcassonne|Pandemic|Scotland Yard
2|Womit handeln Spieler in Bohnanza?|Bohnenkarten|Goldmünzen|Grundstückskarten|Pflanzentöpfen
3|Wie heißt die Dominion-Erweiterung Seaside auf Deutsch?|Seefahrt|Blütezeit|Intrige|Hinterland
3|Welche Karten sieht man bei Hanabi beim normalen Halten der eigenen Hand?|Nur die Rückseiten der eigenen Karten|Nur die Vorderseiten der eigenen Karten|Nur die eigenen Karten mit der Eins|Nur eine zufällige eigene Karte
#stream|Bild und Ton in der Regie
1|Wozu dient ein Popfilter vor einem Mikrofon?|Er dämpft Luftstöße bei Plosivlauten|Er verdoppelt die Lautstärke|Er entfernt Hintergrundbilder|Er erzeugt künstlichen Hall
2|Welcher Begriff bezeichnet die Zahl der Einzelbilder pro Sekunde?|Bildrate|Bitrate|Farbtiefe|Brennweite
2|Welche Änderung wirkt am direktesten gegen ein übersteuertes Mikrofonsignal bei der Aufnahme?|Eingangsverstärkung senken|Nachträglich hochskalieren|Die Bildrate erhöhen|Das Panorama umstellen
3|Wofür steht die Abkürzung LUT bei der Farbkorrektur?|Lookup Table|Light Unit Timer|Luma Upscaling Tool|Lens Utility Track
3|Welche Videobearbeitung ersetzt einen farblich definierten Hintergrund?|Chroma Key|Crossfade|Motion Tracking|Time Stretch
#serien|Schauplätze im Fernsehen
1|Wie heißt das Diner der Kleinstadt Twin Peaks?|Double R Diner|Luke’s Diner|Monk’s Café|Central Perk
2|In welcher fiktiven Kleinstadt betreibt Luke sein Diner in Gilmore Girls?|Stars Hollow|Twin Peaks|Hawkins|Riverdale
2|In welchem US-Bundesstaat liegt das fiktive Pawnee aus Parks and Recreation?|Indiana|Ohio|Iowa|Illinois
3|Welches Unternehmen steht im Zentrum der Serie Succession?|Waystar Royco|Lumon Industries|Dunder Mifflin|Sterling Cooper
3|Wie heißt die Firma, für die die Figuren in Severance arbeiten?|Lumon Industries|E Corp|Massive Dynamic|Buy More
#filme|Filmberufe
1|Wer spricht normalerweise eine deutsche Stimme für eine fremdsprachige Filmfigur ein?|Synchronsprecher|Übersetzer|Kameramann|Regieassistent
2|Welcher Beruf kümmert sich in der Nachvertonung typischerweise um maßgeschneiderte Schritte und Stoffgeräusche?|Geräuschemacher|Bildmischer|Maskenbildner|Aufnahmeleiter
2|Welches Gewerk legt beim Spielfilm fest, wie Kulissen und Räume aussehen?|Szenenbild|Tongestaltung|Kostümprobe|Farbkorrektur
3|Wer überwacht während des Drehs Anschlüsse, etwa ob ein Glas im Gegenschuss gleich voll ist?|Script Supervisor|Best Boy|Farbkorrektor|Tontechniker
3|Wie heißt das bewegliche Fahrgestell für eine Kamera?|Dolly|Gobo|Galgenmikrofon|Mattebox
#gaming|Spielmechaniken und Welten
1|Welches Spiel lässt dich Tetriminos zu vollständigen Reihen stapeln?|Tetris|Puyo Puyo|Dr. Mario|Columns
2|Welches Material braucht man in Minecraft für den Rahmen eines gewöhnlichen Netherportals?|Obsidian|Tiefenschiefer|Endstein|Schwarzstein
2|In welchem Spiel versucht man, per Spirit Box eine gesprochene Antwort von einem Geist zu erhalten?|Phasmophobia|Outlast|Dead by Daylight|Amnesia: The Dark Descent
3|Welche Figur aus Portal ermuntert die Spielfigur dazu, einen Companion Cube zu vernichten?|GLaDOS|Wheatley|Cave Johnson|Atlas
3|Wie heißt die Währung aus dem ursprünglichen Hollow Knight?|Geo|Poms|Kronen|Goldringe
#sport|Tisch, Bahn und Bande
1|Wie heißt es beim Bowling, wenn alle zehn Pins mit dem ersten Wurf fallen?|Strike|Spare|Split|Gutterball
2|Welche Farbe hat die Acht beim klassischen Eight-Ball-Pool?|Schwarz|Weiß|Rot|Blau
2|Welche Farbe hat beim Snooker die Spielkugel, die direkt mit dem Queue gestoßen wird?|Weiß|Braun|Pink|Schwarz
3|Wie viele Punkte zählt die braune Kugel beim Snooker?|Vier|Drei|Fünf|Sechs
3|Welcher dieser Schläge ist beim Tischtennis ein Aufschlagtyp mit seitlicher Schlägerbewegung?|Pendulum Serve|Drop Volley|Forehand Drive|Float Serve`;
const authored = [];
let themes, topic;
for (const line of handWritten.split('\n')) {
  if(line.startsWith('#')) {
    const [theme,label]=line.slice(1).split('|');
    themes=[theme];topic=label;
  } else {
    const [level,prompt,answer,...wrong]=line.split('|');
    authored.push({id:'all-v2-'+authored.length,level:Number(level),prompt,answer,wrong,topic,themes});
  }
}

// Atomic numbers are positions in the IUPAC table, starting at hydrogen.
const elements = 'H Wasserstoff|He Helium|Li Lithium|Be Beryllium|B Bor|C Kohlenstoff|N Stickstoff|O Sauerstoff|F Fluor|Ne Neon|Na Natrium|Mg Magnesium|Al Aluminium|Si Silicium|P Phosphor|S Schwefel|Cl Chlor|Ar Argon|K Kalium|Ca Calcium|Sc Scandium|Ti Titan|V Vanadium|Cr Chrom|Mn Mangan|Fe Eisen|Co Cobalt|Ni Nickel|Cu Kupfer|Zn Zink|Ga Gallium|Ge Germanium|As Arsen|Se Selen|Br Brom|Kr Krypton|Rb Rubidium|Sr Strontium|Y Yttrium|Zr Zirconium|Nb Niob|Mo Molybdän|Tc Technetium|Ru Ruthenium|Rh Rhodium|Pd Palladium|Ag Silber|Cd Cadmium|In Indium|Sn Zinn|Sb Antimon|Te Tellur|I Iod|Xe Xenon|Cs Caesium|Ba Barium|La Lanthan|Ce Cer|Pr Praseodym|Nd Neodym|Pm Promethium|Sm Samarium|Eu Europium|Gd Gadolinium|Tb Terbium|Dy Dysprosium|Ho Holmium|Er Erbium|Tm Thulium|Yb Ytterbium|Lu Lutetium|Hf Hafnium|Ta Tantal|W Wolfram|Re Rhenium|Os Osmium|Ir Iridium|Pt Platin|Au Gold|Hg Quecksilber|Tl Thallium|Pb Blei|Bi Bismut|Po Polonium|At Astat|Rn Radon|Fr Francium|Ra Radium|Ac Actinium|Th Thorium|Pa Protactinium|U Uran|Np Neptunium|Pu Plutonium|Am Americium|Cm Curium|Bk Berkelium|Cf Californium|Es Einsteinium|Fm Fermium|Md Mendelevium|No Nobelium|Lr Lawrencium|Rf Rutherfordium|Db Dubnium|Sg Seaborgium|Bh Bohrium|Hs Hassium|Mt Meitnerium|Ds Darmstadtium|Rg Röntgenium|Cn Copernicium|Nh Nihonium|Fl Flerovium|Mc Moscovium|Lv Livermorium|Ts Tenness|Og Oganesson'.split('|').map(s=>s.split(' '));
const elementQuestions = elements.flatMap(([symbol,name],i)=>{
  const neighbors=[...elements.keys()].filter(j=>j!==i).sort((a,b)=>Math.abs(a-i)-Math.abs(b-i)).slice(0,3);
  const base={themes:['wissen'],level:i<30?2:3};
  return [
    {...base,id:'all-symbol-'+symbol,topic:'Chemische Symbole',prompt:'Welches Symbol steht im Periodensystem für '+name+'?',answer:symbol,wrong:neighbors.map(j=>elements[j][0]),template:'symbol'},
    {...base,id:'all-atom-'+symbol,topic:'Ordnungszahlen',prompt:'Welche Ordnungszahl hat '+name+'?',answer:String(i+1),wrong:neighbors.map(j=>String(j+1)),template:'atom'},
  ];
});
module.exports = [...authored,...elementQuestions,...timelines.flatMap(args=>timelineQuestions(...args))];
