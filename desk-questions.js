'use strict';
/* Pult-Spiele: Buzzer-Fragen und Nenn-Listen samt Antwortprüfung. */
// Frage | Antwort, die gezeigt wird | weitere akzeptierte Schreibweisen (mit ; getrennt)
const buzzerRaw = `Wie heißt die Hauptstadt von Australien?|Canberra
Welcher Planet ist der Sonne am nächsten?|Merkur
Wie viele Saiten hat eine normale Gitarre?|6|sechs
Welches Tier ist das größte der Welt?|Blauwal|wal;der blauwal
Wie heißt der längste Knochen im menschlichen Körper?|Oberschenkelknochen|femur;oberschenkel
Welche Farbe entsteht aus Blau und Gelb?|Grün
Wie heißt die Hauptstadt von Kanada?|Ottawa
Welches chemische Element hat das Symbol Fe?|Eisen
Welches chemische Element hat das Symbol Au?|Gold
Wie viele Zähne hat ein vollständiges Erwachsenengebiss?|32|zweiunddreißig
Wer malte die Mona Lisa?|Leonardo da Vinci|da vinci;leonardo
Wie viele Herzen hat ein Oktopus?|3|drei
In welchem Land liegt Machu Picchu?|Peru
Wie heißt der höchste Berg Deutschlands?|Zugspitze
Welche Sprache spricht man in Brasilien?|Portugiesisch
Wie viele Spieler einer Fußballmannschaft stehen auf dem Feld?|11|elf
Welches Metall ist bei Zimmertemperatur flüssig?|Quecksilber
Wer schrieb Faust?|Goethe|johann wolfgang von goethe;johann wolfgang goethe
Wie heißt die Hauptstadt der Türkei?|Ankara
Wie nennt man ein Babykänguru?|Joey
Wie viele Bundesländer hat Österreich?|9|neun
Welcher Ozean ist der größte?|Pazifik|pazifischer ozean;stiller ozean;pazifische ozean
Wie heißt der kleinste Staat der Welt?|Vatikanstadt|vatikan;der vatikan
Wie heißt der Hund von Tim aus Tim und Struppi?|Struppi|milou
Welche Blutgruppe gilt als Universalspender?|0 negativ|0;null negativ;null;0-;o negativ;o
Wie heißt der Freund von SpongeBob, der ein Seestern ist?|Patrick|patrick star
Welches Land hat die meisten Einwohner?|Indien
Aus welchem Land kommt Ikea?|Schweden
Wie heißt der Zauberstab-Schwebezauber bei Harry Potter?|Wingardium Leviosa
Wer war der erste Mensch im Weltall?|Juri Gagarin|gagarin;yuri gagarin
Wer betrat als erster Mensch den Mond?|Neil Armstrong|armstrong
Wie heißt der dritte Fall im Deutschen?|Dativ
Welche Farbe hat ein Smaragd?|Grün
Wie viele Ecken hat ein Stoppschild?|8|acht
Welcher Fluss fließt durch Paris?|Seine|die seine
Welcher Fluss fließt durch London?|Themse|die themse
Wie heißt der König im Dschungelbuch, der ein Affe ist?|King Louie|louie;king louis;louis
In welcher Stadt steht das Brandenburger Tor?|Berlin
Wie heißt der größte Muskel des Menschen?|Gesäßmuskel|po;gluteus maximus;arsch;hintern;großer gesäßmuskel;pomuskel
Wie viele Karten hat ein Skatblatt?|32|zweiunddreißig
Welches Gas atmen Pflanzen bei der Fotosynthese ein?|Kohlendioxid|co2;kohlenstoffdioxid
Was ist die Hauptstadt von Spanien?|Madrid
Welches Tier ist auf dem Logo von Ferrari?|Pferd|hengst;ein pferd
Welches Tier ist auf dem Logo von Lamborghini?|Stier|bulle
Wie heißt der Erfinder des Buchdrucks mit beweglichen Lettern?|Gutenberg|johannes gutenberg
In welchem Jahr fiel die Berliner Mauer?|1989
In welchem Jahr endete der Zweite Weltkrieg?|1945
Wie heißt die Währung in Japan?|Yen
Wie heißt die Währung in der Schweiz?|Franken|schweizer franken
Welche Stadt hat die Vorwahl 089?|München
Welcher Verein spielt im Signal Iduna Park?|Borussia Dortmund|bvb;dortmund
Wer wurde mit der Rolle des Terminators berühmt?|Arnold Schwarzenegger|schwarzenegger;arnie
Wie heißt der gelbe Pokémon-Star mit Blitzschweif?|Pikachu
Wie heißt der Klempner mit der roten Mütze?|Mario|super mario
Welches Spiel hat Creeper, Enderman und Diamantschwert?|Minecraft
Wie viele Punkte ist die Dame beim Schach ungefähr wert?|9|neun
Welche Schachfigur springt als einzige über andere?|Springer|pferd;das pferd
Wie heißt der Sänger von Queen?|Freddie Mercury|mercury;freddy mercury
Aus welchem Land kommt die Band ABBA?|Schweden
Wie heißt die Schwester von Bart und Maggie Simpson?|Lisa|lisa simpson
Gryffindors Hausfarben sind Gold und was?|Rot
Wie nennt man die Angst vor Spinnen?|Arachnophobie
Wie nennt man die Angst vor engen Räumen?|Klaustrophobie|platzangst
Welches Vitamin steckt vor allem in Zitronen?|Vitamin C|c
Woraus wird Hummus gemacht?|Kichererbsen|kichererbse
Woraus wird Marzipan gemacht?|Mandeln|mandel
Welche Nuss steckt in Nutella?|Haselnuss|haselnüsse
Wie heißt der größte Binnensee Deutschlands?|Bodensee
An welchem Meer liegt Sylt?|Nordsee
Wie viele Beine hat eine Spinne?|8|acht
Wie viele Beine hat eine Biene?|6|sechs
Wie heißt das männliche Schwein?|Eber
Wie heißt die Hauptstadt von Portugal?|Lissabon
Wie heißt die Hauptstadt von Norwegen?|Oslo
Wie heißt die Hauptstadt von Neuseeland?|Wellington
Welches Land hat die Form eines Stiefels?|Italien
Welcher Kontinent hat keine dauerhaften Einwohner?|Antarktis|antarktika
Welches Organ filtert das Blut und produziert Urin?|Niere|nieren
Wie viele Ringe hat das olympische Logo?|5|fünf
In welcher Sportart gibt es einen Schmetterschlag, ein Netz und sechs Spieler pro Team?|Volleyball
Wie lange dauert ein Fußballspiel ohne Nachspielzeit in Minuten?|90|neunzig
Wie viele Löcher hat ein normaler Golfplatz?|18|achtzehn
Welche Farbe hat Paulchen Panther?|Rosa|pink;rosarot
Wie heißt das Raumschiff von Han Solo?|Millennium Falke|millennium falcon;rasender falke;millenium falke;millenium falcon
Wie heißt der Drache aus Drachenzähmen leicht gemacht?|Ohnezahn|toothless
Wie heißt der Schneemann aus Die Eiskönigin?|Olaf
Welcher Superheld ist im echten Leben Bruce Wayne?|Batman
Welcher Superheld ist im echten Leben Peter Parker?|Spider-Man|spiderman;spider man
In welcher Stadt lebt Batman?|Gotham City|gotham
Was bedeutet die Abkürzung WLAN auf Deutsch, ganz grob: kabelloses lokales was?|Netzwerk|netz
Welche Firma stellt das Galaxy-Smartphone her?|Samsung
Wie viele Bits sind ein Byte?|8|acht
Wie heißt der Gründer von Microsoft, der nicht Paul Allen heißt?|Bill Gates|gates
Welche Zahl steht im römischen System für L?|50|fünfzig
Welche Zahl steht im römischen System für C?|100|hundert;einhundert
Wie heißt die kleinste Primzahl?|2|zwei
Wie viele Grad hat ein rechter Winkel?|90|neunzig
Wie viele Tage hat ein Schaltjahr?|366
Wie viele Nullen hat eine Million?|6|sechs
Welche Jahreszeit beginnt am 21. Dezember?|Winter
Wie heißt der hellste Stern am Nachthimmel?|Sirius
Welcher Planet ist für seine Ringe berühmt?|Saturn
Wie heißt unsere Galaxie?|Milchstraße
Wer komponierte die 9. Sinfonie mit der Ode an die Freude?|Beethoven|ludwig van beethoven
Wer schnitt sich ein Stück vom Ohr ab und malte Sonnenblumen?|Vincent van Gogh|van gogh
Wie heißt der Bär aus dem Dschungelbuch?|Balu|baloo
Welches Getränk wird aus Hopfen, Malz, Hefe und Wasser gemacht?|Bier
Welches Gewürz ist das teuerste der Welt?|Safran
Wie heißt das italienische Wort für Eis?|Gelato
Welches Land erfand die Pizza?|Italien
Wie heißt die rote Suppe aus Roter Bete?|Borschtsch|borscht;borsch;borschtch`;
const plainUmlaut={'ä':'ae','ö':'oe','ü':'ue','ß':'ss'};
const norm = s => String(s??'').toLowerCase().replace(/[äöüß]/g,c=>plainUmlaut[c]).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/^(?:der|die|das|den|ein|eine|the|la|le)\s+(?=\S)/,'').replace(/[^a-z0-9]/g,'');
function lev(a,b,max){
  if(Math.abs(a.length-b.length)>max)return max+1;
  let prev=Array.from({length:b.length+1},(_,i)=>i),before=null;
  for(let i=1;i<=a.length;i++){
    const row=[i];let low=i;
    for(let j=1;j<=b.length;j++){
      let v=Math.min(prev[j]+1,row[j-1]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));
      if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])v=Math.min(v,before[j-2]+1);
      row.push(v);low=Math.min(low,v);
    }
    if(low>max)return max+1;before=prev;prev=row;
  }
  return prev[b.length];
}
const tolerance = s => /^\d+$/.test(s)?0:s.length>=9?2:s.length>=5?1:0;
const matches = (text,accepted) => {const t=norm(text);return Boolean(t)&&accepted.some(a=>t===a||tolerance(a)>0&&lev(t,a,tolerance(a))<=tolerance(a));};
const {forBuzzer,nameThemes}=require('./themes');
const readBuzzer=(line,id,themes)=>{
  const [prompt,answer,more='']=line.split('|');
  if(!prompt||!answer)throw Error('Ungültige Buzzer-Frage: '+line);
  return {id,prompt,answer,themes:themes||forBuzzer({prompt}),accept:[answer,...more.split(';')].map(norm).filter(Boolean)};
};
const buzzer = [...buzzerRaw.split('\n').map((line,i)=>readBuzzer(line,'buzz-'+i)),
  ...Object.entries(require('./buzzer-extra-questions')).flatMap(([theme,text])=>text.split('\n').map((line,i)=>readBuzzer(line,'buzz-'+theme+'-'+i,[theme]))),
  ...Object.entries(require('./buzzer-studio-questions')).flatMap(([theme,text])=>text.split('\n').map((line,i)=>readBuzzer(line,'buzz-studio-'+theme+'-'+i,[theme]))),
  ...Object.entries(require('./buzzer-finale-questions')).flatMap(([theme,text])=>text.split('\n').map((line,i)=>readBuzzer(line,'buzz-finale-'+theme+'-'+i,[theme]))),
  ...Object.entries(require('./buzzer-version2-questions')).flatMap(([theme,text])=>text.split('\n').map((line,i)=>readBuzzer(line,'buzz-v2-'+theme+'-'+i,[theme]))),
  ...Object.entries(require('./buzzer-round3-questions')).flatMap(([theme,text])=>text.split('\n').map((line,i)=>readBuzzer(line,'buzz-r3-'+theme+'-'+i,[theme]))),
  ...Object.entries(require('./buzzer-theme-questions')).flatMap(([theme,text])=>text.split('\n').map((line,i)=>readBuzzer(line,'buzz-themes-'+theme+'-'+i,[theme]))),
  ...Object.entries(require('./buzzer-fill-questions')).flatMap(([theme,text])=>text.split('\n').map((line,i)=>readBuzzer(line,'buzz-fill-'+theme+'-'+i,[theme]))),
  ...require('./buzzer-knowledge-questions').split('\n').map((line,i)=>readBuzzer(line,'buzz-knowledge-'+i,['wissen'])),
  ...require('./buzzer-knowledge-round2-questions').split('\n').map((line,i)=>readBuzzer(line,'buzz-knowledge-r2-'+i,['wissen']))];
const checkBuzzer=(q,text)=>matches(text,q.accept);

// Titel | Auftrag; danach die Einträge, Varianten mit / getrennt.
const lists = [
  ['Bundesländer','Nennt deutsche Bundesländer.','Baden-Württemberg/BW/Baden Württemberg;Bayern;Berlin;Brandenburg;Bremen;Hamburg;Hessen;Mecklenburg-Vorpommern/MeckPomm/Mecklenburg;Niedersachsen;Nordrhein-Westfalen/NRW;Rheinland-Pfalz/RLP;Saarland;Sachsen;Sachsen-Anhalt;Schleswig-Holstein;Thüringen'],
  ['EU-Länder','Nennt Mitgliedsstaaten der Europäischen Union.','Belgien;Bulgarien;Dänemark;Deutschland;Estland;Finnland;Frankreich;Griechenland;Irland;Italien;Kroatien;Lettland;Litauen;Luxemburg;Malta;Niederlande/Holland;Österreich;Polen;Portugal;Rumänien;Schweden;Slowakei;Slowenien;Spanien;Tschechien/Tschechische Republik;Ungarn;Zypern'],
  ['Automarken','Nennt Automarken.','Audi;BMW;Mercedes/Mercedes-Benz/Benz;Volkswagen/VW;Porsche;Opel;Ford;Toyota;Honda;Nissan;Mazda;Mitsubishi;Subaru;Suzuki;Lexus;Hyundai;Kia;Genesis;Renault;Peugeot;Citroën;DS;Dacia;Fiat;Ferrari;Lamborghini/Lambo;Maserati;Alfa Romeo/Alfa;Lancia;Abarth;Seat;Cupra;Skoda;Volvo;Polestar;Saab;Koenigsegg;Tesla;Chevrolet/Chevy;Dodge;Chrysler;Jeep;Cadillac;Buick;GMC;Lincoln;RAM;Pontiac;Hummer;Bugatti;Pagani;McLaren;Aston Martin;Bentley;Rolls-Royce/Rolls Royce;Jaguar;Land Rover/Range Rover;Lotus;Mini;MG;Smart;Trabant/Trabi;Wartburg;Maybach;BYD;Nio;Xpeng;Geely;Great Wall/GWM/Ora;Lada;Daihatsu;Isuzu;Infiniti;Acura;SsangYong/KGM;Daewoo;Rivian;Lucid;Alpina;Alpine;Borgward;Rover;Cobra;Tata;Morgan;Lynk & Co/Lynk;Leapmotor;Zeekr;Fisker;Xiaomi;Caterham;Triumph;Austin;Datsun;Oldsmobile;Plymouth;NSU;DKW;Horch;Rimac;Ineos;Aiways;Chery;Omoda;Jaecoo;Hongqi'],
  ['Weltmeister im Fußball','Nennt Länder, die bei den Männern Fußball-Weltmeister geworden sind.','Brasilien;Deutschland;Italien;Argentinien;Frankreich;Uruguay;England;Spanien'],
  ['Planeten','Nennt Planeten unseres Sonnensystems.','Merkur;Venus;Erde;Mars;Jupiter;Saturn;Uranus;Neptun'],
  ['Obst','Nennt Obstsorten. Beeren und Südfrüchte zählen auch.','Apfel/Äpfel;Birne/Birnen;Banane/Bananen;Orange/Orangen/Apfelsine;Mandarine/Mandarinen;Clementine;Satsuma;Zitrone;Limette;Grapefruit;Pampelmuse;Pomelo;Kumquat;Kirsche/Kirschen/Süßkirsche/Sauerkirsche;Pflaume;Zwetschge;Mirabelle;Reneklode;Aprikose/Marille;Pfirsich;Nektarine;Mango;Papaya;Ananas;Kiwi;Maracuja/Passionsfrucht;Granatapfel;Guave;Litschi;Rambutan;Longan;Drachenfrucht/Pitaya;Sternfrucht/Karambole;Kaki/Sharon;Feige;Dattel;Traube/Trauben/Weintraube/Weintrauben;Erdbeere/Erdbeeren;Himbeere/Himbeeren;Brombeere/Brombeeren;Heidelbeere/Blaubeere/Blaubeeren;Johannisbeere/Ribisel;Stachelbeere;Preiselbeere;Cranberry;Holunder/Holunderbeere;Boysenbeere;Maulbeere;Sanddorn;Quitte;Wassermelone;Melone/Honigmelone/Zuckermelone;Cantaloupe;Galiamelone;Physalis;Kokosnuss;Jackfruit;Durian;Avocado;Mangostan;Kaktusfeige;Kochbanane;Acai/Açaí;Goji/Gojibeere;Hagebutte;Schlehe;Rhabarber;Tamarinde;Cherimoya;Olive;Aronia;Mispel;Yuzu;Bergamotte;Walderdbeere'],
  ['Gemüse','Nennt Gemüsesorten.','Karotte/Möhre/Karotten/Möhren/Mohrrübe/Rüebli;Tomate/Tomaten/Paradeiser;Gurke/Salatgurke/Gurken;Paprika;Zucchini;Aubergine;Brokkoli/Broccoli;Blumenkohl/Karfiol;Rosenkohl;Weißkohl/Weisskraut/Weißkraut;Rotkohl/Blaukraut/Rotkraut;Grünkohl;Wirsing;Kohlrabi;Chinakohl;Pak Choi;Spitzkohl;Kohl/Kraut;Spinat;Mangold;Lauch/Porree;Zwiebel/Zwiebeln;Knoblauch;Schalotte;Frühlingszwiebel;Kartoffel/Kartoffeln;Süßkartoffel;Kürbis/Hokkaido;Mais;Erbse/Erbsen;Bohne/Bohnen;Linse/Linsen;Kichererbse/Kichererbsen;Zuckerschote;Sellerie;Staudensellerie;Fenchel;Rote Bete/Rote Beete/Rote Rübe;Radieschen;Rettich;Pastinake;Petersilienwurzel;Schwarzwurzel;Steckrübe;Topinambur;Artischocke;Spargel;Salat/Kopfsalat;Eisbergsalat;Feldsalat;Rucola;Endivie;Chicorée;Radicchio;Okra;Chili/Peperoni;Romanesco;Batate;Ingwer;Pilz/Champignon/Pilze;Edamame/Sojabohne;Romana/Römersalat;Meerrettich;Mairübe;Butternut'],
  ['Pokémon der ersten Generation','Nennt Pokémon aus den ersten 151.','Bisasam;Bisaknosp;Bisaflor;Glumanda;Glutexo;Glurak;Schiggy;Schillok;Turtok;Raupy;Safcon;Smettbo;Hornliu;Kokuna;Bibor;Taubsi;Tauboga;Tauboss;Rattfratz;Rattikarl;Habitak;Ibitak;Rettan;Arbok;Pikachu;Raichu;Sandan;Sandamer;Nidoran;Nidorina;Nidoqueen;Nidorino;Nidoking;Piepi;Pixi;Vulpix;Vulnona;Pummeluff;Knuddeluff;Zubat;Golbat;Myrapla;Duflor;Giflor;Paras;Parasek;Bluzuk;Omot;Digda;Digdri;Mauzi;Snobilikat;Enton;Entoron;Menki;Rasaff;Fukano;Arkani;Quapsel;Quaputzi;Quappo;Abra;Kadabra;Simsala;Machollo;Maschock;Machomei;Knofensa;Ultrigaria;Sarzenia;Tentacha;Tentoxa;Kleinstein;Georok;Geowaz;Ponita;Gallopa;Flegmon;Lahmus;Magnetilo;Magneton;Porenta;Dodu;Dodri;Jurob;Jugong;Sleima;Sleimok;Muschas;Austos;Nebulak;Alpollo;Gengar;Onix;Traumato;Hypno;Krabby;Kingler;Voltobal;Lektrobal;Owei;Kokowei;Tragosso;Knogga;Kicklee;Nockchan;Schlurp;Smogon;Smogmog;Rihorn;Rizeros;Chaneira;Tangela;Kangama;Seeper;Seemon;Goldini;Golking;Sterndu;Starmie;Pantimos;Sichlor;Rossana;Elektek;Magmar;Pinsir;Tauros;Karpador;Garados;Lapras;Ditto;Evoli;Aquana;Blitza;Flamara;Porygon;Amonitas;Amoroso;Kabuto;Kabutops;Aerodactyl;Relaxo;Arktos;Zapdos;Lavados;Dratini;Dragonir;Dragoran;Mewtu/Mewtwo;Mew'],
  ['US-Bundesstaaten','Nennt Bundesstaaten der USA.','Alabama;Alaska;Arizona;Arkansas;Kalifornien/California;Colorado;Connecticut;Delaware;Florida;Georgia;Hawaii;Idaho;Illinois;Indiana;Iowa;Kansas;Kentucky;Louisiana;Maine;Maryland;Massachusetts;Michigan;Minnesota;Mississippi;Missouri;Montana;Nebraska;Nevada;New Hampshire;New Jersey;New Mexico;New York;North Carolina;North Dakota;Ohio;Oklahoma;Oregon;Pennsylvania;Rhode Island;South Carolina;South Dakota;Tennessee;Texas;Utah;Vermont;Virginia;Washington;West Virginia;Wisconsin;Wyoming'],
  ['Brettspiele','Nennt Brett- und Gesellschaftsspiele.','Monopoly;Mensch ärgere Dich nicht/Mensch ärger dich nicht;Schach;Dame;Mühle;Risiko;Catan/Siedler von Catan/Siedler/Die Siedler von Catan;Carcassonne;Scrabble;Cluedo;Spiel des Lebens;Scotland Yard;Halma;Backgammon;Go;Trivial Pursuit;Tabu;Activity;Zug um Zug;Azul;Wingspan/Flügelschlag;Gloomhaven;Pandemic/Pandemie;Dixit;Codenames;Memory;Uno;Kniffel;Phase 10;Skip-Bo/Skipbo;Wizard;Jenga;Vier gewinnt/4 gewinnt;Schiffe versenken;Twister;Looping Louie;Das verrückte Labyrinth/Labyrinth;Sagaland;Malefiz;Obstgarten;Heimlich & Co;Therapy;Pictionary;Exploding Kittens;Werwolf/Werwölfe von Düsterwald;Munchkin;Agricola;Terraforming Mars;Qwirkle;Just One;Die Crew;Dorfromantik;Rummikub;Stratego;Hotel;Spiel des Wissens;Tikal;Camel Up;Cards Against Humanity/Kampf gegen das Bürgertum;Stadt Land Vollpfosten;Ligretto;6 nimmt/Sechs nimmt;Dobble;Hitster;Skull King;Ubongo;Blokus;Kakerlakenpoker;Bohnanza;Elfer raus;Mastermind;Hase und Igel;Puerto Rico;Dominion;7 Wonders;Everdell;Exit;Unlock;Noch mal;Ganz schön clever;Heckmeck;Hero Quest/HeroQuest;Mikado;Domino;Betrayal;Privacy;Black Stories;Concept;Tiptoi;Arschloch;Bang;Splendor;King of Tokyo;Arler Erde;Scythe;Brass Birmingham/Brass;Ark Nova;Cascadia;MicroMacro'],
  ['Bundeskanzler','Nennt Bundeskanzler und Kanzlerinnen der Bundesrepublik. Der Nachname reicht.','Adenauer/Konrad Adenauer;Erhard/Ludwig Erhard;Kiesinger/Kurt Georg Kiesinger;Brandt/Willy Brandt;Schmidt/Helmut Schmidt;Kohl/Helmut Kohl;Schröder/Gerhard Schröder;Merkel/Angela Merkel;Scholz/Olaf Scholz;Merz/Friedrich Merz'],
  ['Marvel-Helden','Nennt Marvel-Superhelden. Schurken zählen nicht.','Iron Man/Ironman;Captain America;Thor;Hulk;Black Widow;Hawkeye;Spider-Man/Spiderman;Doctor Strange/Dr Strange;Black Panther;Ant-Man/Antman;Wasp;Captain Marvel;Scarlet Witch/Wanda;Vision;Falcon;Winter Soldier/Bucky;War Machine;Star-Lord/Starlord;Gamora;Drax;Rocket/Rocket Raccoon;Groot;Mantis;Nebula;Wolverine;Deadpool;Professor X;Cyclops;Storm;Jean Grey/Phoenix;Beast;Rogue;Gambit;Nightcrawler;Iceman;Colossus;Quicksilver;Mister Fantastic/Mr Fantastic;Invisible Woman;Human Torch;The Thing/Ding;Silver Surfer;Daredevil;Punisher;Jessica Jones;Luke Cage;Iron Fist;Elektra;Moon Knight;Ms Marvel;She-Hulk/Shehulk;Shang-Chi;Blade;Ghost Rider;Nick Fury;Okoye;Shuri;Valkyrie;Wong;Kate Bishop;Miles Morales;Spider-Gwen/Gwen Stacy;Cable;Domino;Psylocke;Yondu;Sentry;Yelena/Yelena Belova;Red Guardian;Angel;Havok;Jubilee;Dazzler;Venom;Nova;Quake;Wiccan;Hercules;Sersi;Ikaris;Kingo;Druig;Makkari;Phastos;Thena;Gilgamesh;Ajak;Sprite;Eternals;Ironheart;America Chavez'],
  ['Sportarten bei Olympischen Sommerspielen','Nennt Sportarten der Olympischen Sommerspiele.','Leichtathletik;Schwimmen;Turnen;Fußball;Handball;Basketball;Volleyball;Beachvolleyball;Tennis;Tischtennis;Badminton;Hockey;Rudern;Kanu/Kajak;Segeln;Reiten/Springreiten/Dressur;Fechten;Boxen;Judo;Ringen;Taekwondo;Karate;Gewichtheben;Bogenschießen;Schießen;Radfahren/Radsport/Bahnrad;BMX;Mountainbike;Triathlon;Moderner Fünfkampf/Fünfkampf;Golf;Rugby;Wasserball;Wasserspringen/Turmspringen;Synchronschwimmen;Surfen;Skateboard/Skateboarding/Skaten;Klettern/Sportklettern;Breakdance/Breaking;Trampolin/Trampolinturnen;Rhythmische Sportgymnastik;Baseball;Softball;Marathon;Zehnkampf;Siebenkampf;Weitsprung;Hochsprung;Stabhochsprung;Dreisprung;Kugelstoßen;Speerwurf/Speerwerfen;Diskuswurf/Diskus;Hammerwurf;Sprint/100 Meter Lauf;Hürdenlauf;Staffellauf;Gehen;Windsurfen;Kitesurfen'],
  ['Pizza-Beläge','Nennt Pizza-Beläge. Ja, Ananas zählt.','Salami;Schinken/Kochschinken;Champignons/Pilze/Champignon;Ananas;Thunfisch;Zwiebeln/Zwiebel/Rote Zwiebeln;Paprika;Peperoni/Pepperoni;Oliven/Olive;Mozzarella/Büffelmozzarella;Käse/Gouda;Tomaten/Tomate/Kirschtomaten/Cherrytomaten;Tomatensauce/Tomatensoße;Basilikum;Rucola;Parmaschinken/Prosciutto;Parmesan/Grana Padano;Spinat;Mais;Brokkoli;Artischocken/Artischocke;Sardellen/Sardelle/Anchovis;Kapern;Knoblauch;Speck/Bacon;Hackfleisch;Hähnchen/Huhn/Chicken/Hühnchen;Dönerfleisch/Döner;Sucuk;Garnelen/Shrimps/Gambas;Meeresfrüchte;Muscheln;Lachs;Ei/Spiegelei;Gorgonzola;Feta/Schafskäse/Hirtenkäse;Ricotta;Burrata;Aubergine;Zucchini;Jalapeños/Jalapenos;Chorizo;Nduja;Spargel;Kartoffeln/Kartoffel;Trüffel;Oregano;Salsiccia;Mortadella;Hollandaise/Sauce Hollandaise;BBQ-Sauce/Barbecue Sauce;Nutella;Pommes;Birne;Walnüsse;Honig;Crème fraîche/Creme fraiche;Kürbis;Getrocknete Tomaten;Pesto;Tintenfisch;Ziegenkäse;Gyros;Würstchen;Chili;Mascarpone;Steinpilze;Bresaola;Scamorza;Provolone;Spianata;Feigen;Lauch;Bohnen;Avocado'],
  ['Städte mit mehr als 400.000 Einwohnern','Nennt deutsche Städte mit mehr als 400.000 Einwohnern.','Berlin;Hamburg;München;Köln/Cologne;Frankfurt/Frankfurt am Main;Düsseldorf;Stuttgart;Leipzig;Dortmund;Bremen;Essen;Dresden;Nürnberg;Hannover;Duisburg'],
  ['Harry-Potter-Figuren','Nennt Figuren aus Harry Potter. Vor- oder Nachname reicht, aber jede Figur zählt nur einmal.','Harry Potter/Harry/Potter;Ron Weasley/Ron;Hermine Granger/Hermine/Granger;Albus Dumbledore/Dumbledore;Voldemort/Lord Voldemort/Tom Riddle/Tom Vorlost Riddle/Du weißt schon wer;Severus Snape/Snape;Rubeus Hagrid/Hagrid;Draco Malfoy/Draco/Malfoy;Lucius Malfoy/Lucius;Narzissa Malfoy/Narzissa;Minerva McGonagall/McGonagall;Sirius Black/Sirius;Remus Lupin/Lupin;Nymphadora Tonks/Tonks;Neville Longbottom/Neville;Luna Lovegood/Luna;Ginny Weasley/Ginny;Fred Weasley/Fred;George Weasley/George;Percy Weasley/Percy;Bill Weasley/Bill;Charlie Weasley/Charlie;Molly Weasley/Molly;Arthur Weasley/Arthur;Dobby;Kreacher;Bellatrix Lestrange/Bellatrix/Lestrange;Dolores Umbridge/Umbridge;Gilderoy Lockhart/Lockhart;Quirinus Quirrell/Quirrell;Alastor Moody/Mad-Eye Moody/Moody;Cedric Diggory/Cedric;Cho Chang/Cho;Fleur Delacour/Fleur;Viktor Krum/Krum;Peter Pettigrew/Wurmschwanz/Krätze/Pettigrew;Lily Potter/Lily;James Potter/James;Dudley Dursley/Dudley;Vernon Dursley/Vernon;Petunia Dursley/Petunia;Argus Filch/Filch;Mrs Norris;Hedwig;Fawkes;Nagini;Seidenschnabel;Fluffy;Aragog;Vincent Crabbe/Crabbe;Gregory Goyle/Goyle;Seamus Finnigan/Seamus;Dean Thomas/Dean;Parvati Patil/Parvati;Padma Patil/Padma;Lavender Brown/Lavender;Filius Flitwick/Flitwick;Pomona Sprout/Sprout;Sybill Trelawney/Trelawney;Horace Slughorn/Slughorn;Cornelius Fudge/Fudge;Rita Kimmkorn/Kimmkorn;Bartemius Crouch/Barty Crouch/Crouch;Maulende Myrte/Myrte;Der Fast Kopflose Nick/Nick/Fast kopfloser Nick;Peeves;Ollivander/Garrick Ollivander;Rowena Ravenclaw/Ravenclaw;Godric Gryffindor/Gryffindor;Salazar Slytherin/Slytherin;Helga Hufflepuff/Hufflepuff;Gellert Grindelwald/Grindelwald;Nicolas Flamel/Flamel;Pansy Parkinson/Pansy;Oliver Wood/Wood;Kingsley Shacklebolt/Kingsley;Mundungus Fletcher/Mundungus;Firenze;Winky;Madam Hooch/Hooch;Madam Pomfrey/Pomfrey;Colin Creevey/Colin;Lee Jordan;Aberforth Dumbledore/Aberforth;Regulus Black/Regulus;Fenrir Greyback/Greyback;Igor Karkaroff/Karkaroff;Olympe Maxime/Madame Maxime/Maxime;Tante Magda/Magda;Der Blutige Baron/Blutiger Baron;Krummbein;Trevor'],
];
// Jede Schreibweise gehört nur zu einem Eintrag, doppelte Einträge fallen weg.
function readList({themes,title,prompt,raw},i){
  const taken=new Set(),entries=[];
  for(const e of raw.split(';')){
    const v=e.split('/'),accept=v.map(norm).filter(a=>a&&!taken.has(a));if(!accept.length)continue;
    accept.forEach(a=>taken.add(a));entries.push({label:v[0].trim(),accept});
  }
  return {id:'name-'+i,title,prompt,themes:nameThemes({title,themes}),entries};
}
const singleNames = [...lists.map(([title,prompt,raw])=>({title,prompt,raw})),...require('./name-extra-questions'),...require('./name-studio-questions'),...require('./name-duell-questions'),...require('./name-finale-questions'),...require('./name-version2-questions'),...require('./name-round2-questions'),...require('./name-round3-questions'),...require('./name-theme-questions'),...require('./name-fill-questions'),...require('./name-knowledge-questions')].map(readList);
const names = [...singleNames,...require('./name-combinations-questions')(singleNames)];
// Hersteller und Oberbegriffe dürfen dabeistehen oder fehlen: „Nintendo Wii“ zählt als „Wii“, „Gouda Käse“ als „Gouda“.
const EXTRA=new Set('der die das ein eine nintendo sony microsoft sega atari google apple samsung konsole spielkonsole handy kaese brot salat stadt land insel see fluss gebirge berg baum pflanze blume tier hund hunderasse fisch vogel wurst bier wein getraenk saft likoer schokolade eis suppe sauce sosse nudeln pizza burger gewuerz obst gemuese beere film serie spiel videospiel band rapper rapperin saenger saengerin trainer spieler team verein fc sv vfl vfb tsg borussia auto marke app'.split(' '));
function variants(text){
  const words=String(text).trim().split(/[\s-]+/).filter(Boolean),out=[];
  for(let a=0;a<words.length;a++)for(let b=words.length;b>a;b--)if(b-a<words.length&&[...words.slice(0,a),...words.slice(b)].every(w=>EXTRA.has(norm(w))))out.push(words.slice(a,b).join(' '));
  return out.sort((x,y)=>y.length-x.length);
}
function findEntry(list,text){
  const direct=lookup(list,text);if(direct>=0)return direct;
  for(const v of variants(text)){const t=norm(v),i=t.length>1?list.entries.findIndex(e=>e.accept.includes(t)):-1;if(i>=0)return i;}
  // Andersherum: Auf der Liste steht „Nintendo 64“, gesagt wurde nur „64“.
  const t=norm(text);if(t.length<2||EXTRA.has(t))return -1;
  const hits=list.entries.flatMap((e,i)=>variants(e.label).some(v=>norm(v)===t)?[i]:[]);return hits.length===1?hits[0]:-1;
}
// Erst exakt, dann mit kleiner Tippfehler-Toleranz. Gibt den Index zurück oder -1.
function lookup(list,text){
  const t=norm(text);if(!t)return -1;
  const exact=list.entries.findIndex(e=>e.accept.includes(t));if(exact>=0)return exact;
  let best=-1,score=99;
  list.entries.forEach((e,i)=>e.accept.forEach(a=>{const max=tolerance(a);if(!max)return;const d=lev(t,a,max);if(d<=max&&d<score){score=d;best=i;}}));
  return best;
}
module.exports={buzzer,names,singleNames,checkBuzzer,findEntry,norm};
