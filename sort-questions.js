'use strict';
const {forSort}=require('./themes');
const bank=new Map(require('./questions').map(q=>[q.id,q]));
const groups=[
  ['animal-mass','Tierwelt','Sortiere die Tiere nach Gewicht großer ausgewachsener Exemplare.','kg','leicht','schwer',[
    [1,'Blauwal'],[10,'Eisbär (männlich)'],[15,'Kaiserpinguin (männlich)'],[242,'Wasserschwein'],[244,'Südlicher See-Elefant (männlich)'],[248,'Gorilla (männlich)'],[251,'Galápagos-Riesenschildkröte'],[253,'Walross (männlich)'],[256,'Weißes Nashorn'],[459,'Löwe (männlich)'],[462,'Tiger'],[465,'Roter Panda'],[468,'Grauwolf'],[480,'Orang-Utan (männlich)'],[481,'Rosaflamingo'],[486,'Helmkasuar (weiblich)'],[497,'Steinadler (weiblich)']]],
  ['babies','Tierwelt','Sortiere diese Tierbabys nach Geburtsgewicht.','kg','leicht','schwer',[
    [239,'Elefantenkalb'],[240,'Großer Panda'],[461,'Löwenbaby'],[464,'Tigerbaby'],[470,'Wolfswelpe'],[472,'Braunbärenbaby'],[474,'Zebrafohlen'],[490,'Tapirbaby'],[502,'Eisbärenbaby']]],
  ['animal-length','Tierwelt','Sortiere die Tiere nach ihrer angegebenen maximalen oder typischen Länge.','m','kurz','lang',[
    [2,'Nilkrokodil'],[12,'Komodowaran'],[232,'Blauwal'],[236,'Großer Ameisenbär (mit Schwanz)'],[245,'Schwertwal (männlich)'],[249,'Lederschildkröte'],[255,'Salzwasserkrokodil'],[257,'Honigbiene'],[259,'Axolotl'],[261,'Walhai'],[460,'Löwe (Körper)'],[467,'Roter Panda (Körper)'],[469,'Grauwolf (Körper)'],[491,'Amerikanischer Bison']]],
  ['animal-height','Tierwelt','Sortiere die Tiere nach der Höhe großer ausgewachsener Exemplare.','m','niedrig','hoch',[
    [5,'Giraffenbulle'],[238,'Afrikanischer Elefant (Schulter)'],[241,'Flusspferd (Schulter)'],[250,'Elch (Schulter)'],[473,'Braunbär (Schulter)'],[475,'Zebra (Schulter)'],[478,'Schimpanse (aufrecht)'],[482,'Rosaflamingo'],[499,'Strauß (männlich)']]],
  ['animal-speed','Tempo','Sortiere nach der ungefähren Spitzengeschwindigkeit der Tiere in der angegebenen Bewegung.','km/h','langsam','schnell',[
    [4,'Gepard (Sprint)'],[234,'Strauß (Sprint)'],[237,'Wanderfalke (Sturzflug)'],[429,'Zebra (Sprint)'],[433,'Känguru (Hüpfen)'],[435,'Brillenpinguin (Schwimmen)'],[436,'Steinadler (Sturzflug)'],[437,'Flusspferd (Sprint)'],[438,'Rennpferd (Galopp)']]],
  ['landmarks','Bauwerke','Sortiere diese Bauwerke nach der Höhe.','m','niedrig','hoch',[
    [26,'Eiffelturm (mit Antenne)'],[27,'Burj Khalifa'],[28,'Cheops-Pyramide (ursprünglich)'],[262,'Freiheitsstatue (mit Sockel)'],[266,'Atomium'],[269,'The Shard'],[270,'Kölner Dom'],[274,'Schiefer Turm von Pisa'],[275,'Berliner Fernsehturm'],[276,'Ulmer Münster'],[277,'Christusstatue Rio (ohne Sockel)'],[279,'Elizabeth Tower / Big Ben'],[291,'Silver Star']]],
  ['sky-sizes','Weltraum','Sortiere diese Himmelskörper nach ihrem Durchmesser.','km','klein','groß',[
    [42,'Jupiter'],[44,'Mars'],[45,'Mond'],[54,'Sonne'],[402,'Saturn'],[403,'Venus'],[404,'Merkur'],[405,'Neptun'],[406,'Pluto'],[409,'Ganymed'],[410,'Erde'],[413,'Titan']]],
  ['transport-length','Verkehr','Sortiere diese Fahrzeuge nach ihrer Gesamtlänge.','m','kurz','lang',[
    [192,'Boeing 747-8'],[197,'Titanic'],[294,'ICE 4 (13-teilig)'],[299,'Gelenkbus'],[305,'Concorde'],[505,'VW Golf VIII'],[509,'Tesla Model 3'],[512,'MINI Cooper 5-Türer'],[515,'Toyota Yaris Hybrid'],[522,'Boeing 787-9'],[525,'Boeing 737 MAX 8'],[528,'Boeing 777-300ER'],[531,'EU-Sattelzug']]],
  ['transport-speed','Tempo','Sortiere nach der angegebenen Höchst- oder Reisegeschwindigkeit.','km/h','langsam','schnell',[
    [312,'Concorde (Reise)'],[440,'Fahrrad (gemütlich)'],[442,'E-Scooter (Deutschland)'],[443,'Golf VIII GTI'],[444,'MINI Cooper S'],[445,'Porsche 911 Carrera S'],[446,'Model 3 Performance'],[447,'ICE 4 (nach Upgrade)'],[448,'ICE 3neo'],[449,'Tokaido-Shinkansen (Betrieb)'],[450,'Airbus A380 (Reise)'],[451,'Kreuzfahrtschiff (Reise)']]],
  ['extreme-speed','Tempo','Sortiere diese Bewegungen nach ihrer Geschwindigkeit.','km/h','langsam','schnell',[
    [439,'Zügiger Spaziergang'],[456,'Geworfene Bowlingkugel'],[457,'Schneller Tennisaufschlag'],[450,'Airbus A380 (Reise)'],[455,'Schall in Luft (20 °C)'],[312,'Concorde (Reise)'],[453,'Mond um die Erde'],[452,'ISS um die Erde'],[454,'Erde um die Sonne']]],
  ['transport-weight','Verkehr','Sortiere diese Fahrzeuge und Maschinen nach ihrer angegebenen Masse.','kg','leicht','schwer',[
    [508,'Tesla Model 3 (leer)'],[514,'MINI Cooper S (leer)'],[519,'Porsche 911 Carrera S (leer)'],[532,'Sattelzug (zulässige Gesamtmasse)'],[527,'Boeing 737 MAX 8 (max. Startmasse)'],[524,'Boeing 787-9 (max. Startmasse)'],[530,'Boeing 777-300ER (max. Startmasse)'],[191,'Airbus A380 (max. Startmasse)'],[293,'ICE 4 (leer, 13-teilig)'],[196,'Saturn V (startbereit)']]],
  ['everyday-weight','Alltag','Sortiere diese Alltagsgegenstände nach Gewicht.','kg','leicht','schwer',[
    [102,'Ein Blatt DIN A4'],[108,'1-Euro-Münze'],[384,'Hühnerei (M)'],[561,'iPhone 15'],[399,'Leere Weinflasche (0,75 l)'],[400,'Volle Getränkedose (0,5 l)'],[564,'MacBook Air M3'],[388,'Ananas'],[542,'500 Blatt A4-Papier'],[401,'Federkernmatratze (90 × 200 cm)'],[310,'Europalette'],[558,'Yamaha U1 Klavier']]],
  ['gadgets','Technik','Sortiere diese Geräte und Zubehörteile nach Gewicht.','g','leicht','schwer',[
    [95,'Joy-Con-Paar'],[88,'Original-iPhone (2007)'],[561,'iPhone 15'],[314,'iPhone 15 Pro'],[316,'Nintendo Switch 2 (mit Controllern)'],[319,'3,5-Zoll-Festplatte'],[427,'Original-iPod'],[564,'MacBook Air M3']]],
  ['diameters','Alltag','Sortiere diese runden Dinge nach dem Durchmesser.','cm','klein','groß',[
    [117,'2-Euro-Münze'],[89,'Standard-CD'],[321,'12-Zoll-Schallplatte'],[322,'7-Zoll-Single-Schallplatte'],[328,'AA-Batterie'],[373,'Tischtennisball'],[378,'Golfball'],[382,'Basketball Größe 7'],[383,'Fußball Größe 5'],[552,'Basketballring']]],
  ['sports-length','Sport','Sortiere die Sportanlagen und Distanzen nach Länge bzw. Breite.','m','kurz','lang',[
    [381,'Steeldart-Wurfdistanz'],[372,'Tischtennistisch (Länge)'],[554,'Fußballtor (Breite)'],[64,'Elfmeterpunkt (Abstand)'],[376,'Tennisplatz (Länge)'],[556,'Olympische Schwimmbahn'],[379,'NHL-Eishockeyfeld (Länge)'],[59,'Marathonstrecke']]],
  ['areas','Geografie','Sortiere diese Länder, Regionen und Gebiete nach Fläche.','km²','klein','groß',[
    [21,'Saarland'],[24,'Deutschland'],[31,'Vatikanstadt'],[36,'Australien'],[283,'Grand Canyon Nationalpark'],[285,'Grönland'],[290,'Monaco']]],
  ['distances','Geografie','Sortiere nach der Länge dieser Flüsse, Tunnel und bekannten Strecken.','km','kurz','lang',[
    [25,'Rhein'],[29,'Chinesische Mauer (alle Abschnitte)'],[30,'Eurotunnel'],[33,'Panamakanal'],[38,'Gotthard-Basistunnel'],[287,'Donau'],[288,'Amazonas'],[59,'Marathon']]],
  ['history','Zeitreise','Bringe diese historischen Ereignisse in die richtige zeitliche Reihenfolge.','Jahr','früh','spät',[
    [56,'Erste bemannte Mondlandung'],[199,'Fall der Berliner Mauer'],[200,'Gründung der Bundesrepublik'],[201,'Euro-Bargeld in Deutschland'],[202,'Jungfernfahrt der Titanic'],[203,'Baubeginn des Eiffelturms'],[204,'Erste moderne Olympiade'],[205,'Gründung von Wikipedia'],[208,'Magna Carta'],[209,'Französische Revolution'],[210,'US-Unabhängigkeitserklärung'],[211,'Fall von Konstantinopel'],[212,'Eröffnung des Suezkanals']]],
  ['pop-history','Popkultur & Technik','Sortiere diese Releases und Premieren nach dem jeweiligen Jahr.','Jahr','früh','spät',[
    [87,'Game Boy (Japan)'],[144,'Simpsons (reguläre Serie)'],[155,'Minecraft 1.0'],[205,'Wikipedia'],[206,'Erstes iPhone'],[207,'Erste PlayStation (Japan)']]],
];
/* Gruppen ohne Foto: Kürzel, Kategorien, Auftrag, Einheit, Anfang, Ende, Mindestabstand, Karten mit Wert */
const plain=[
  ...require('./sort-studio-questions'),
  ...require('./sort-finale-questions'),
  ...require('./sort-round2-questions'),
  ...require('./sort-round3-questions'),
  ...require('./sort-theme-questions'),
  ...require('./sort-fill-questions'),
  ...require('./sort-knowledge-questions'),
  ['film-years',['filme'],'Sortiere diese Filme nach ihrem Kinostart.','Jahr','früh','spät',0,'Vom Winde verweht:1939;Psycho:1960;Der Pate:1972;Der weiße Hai:1975;Krieg der Sterne:1977;E.T.:1982;Zurück in die Zukunft:1985;Jurassic Park:1993;Titanic:1997;Matrix:1999;Shrek:2001;Avatar:2009;Die Eiskönigin:2013;Barbie:2023'],
  ['film-length',['filme'],'Sortiere diese Filme nach ihrer Länge.','Minuten','kurz','lang',1.12,'Toy Story:81;Kevin – Allein zu Haus:103;Matrix:136;Pulp Fiction:154;Avengers Endgame:181;Titanic:194;Vom Winde verweht:238'],
  ['series-episodes',['serien'],'Sortiere diese Serien nach der Zahl ihrer Folgen.','Folgen','wenige','viele',1.12,'Chernobyl:5;Dark:26;Stranger Things:42;Stromberg:46;Breaking Bad:62;Game of Thrones:73;Alf:102;The Walking Dead:177;How I Met Your Mother:208;Friends:236;The Big Bang Theory:279;Lindenstraße:1758'],
  ['series-years',['serien'],'Sortiere diese Serien nach ihrem Start.','Jahr','früh','spät',0,'Tatort:1970;Dallas:1978;Die Simpsons:1989;GZSZ:1992;Friends:1994;Die Sopranos:1999;Lost:2004;Breaking Bad:2008;Game of Thrones:2011;Stranger Things:2016;Dark:2017;Squid Game:2021'],
  ['game-years',['gaming'],'Sortiere diese Spiele nach ihrem Erscheinen.','Jahr','früh','spät',0,'Pong:1972;Pac-Man:1980;Super Mario Bros.:1985;Doom:1993;Pokémon Rot:1996;Die Sims:2000;World of Warcraft:2004;League of Legends:2009;GTA 5:2013;Fortnite:2017;Elden Ring:2022'],
  ['console-years',['gaming'],'Sortiere diese Konsolen nach ihrem ersten Verkaufsstart.','Jahr','früh','spät',0,'Atari 2600:1977;NES in Japan:1983;Game Boy:1989;PlayStation:1994;Nintendo 64:1996;PlayStation 2:2000;Wii:2006;PlayStation 4:2013;Nintendo Switch:2017;PlayStation 5:2020;Nintendo Switch 2:2025'],
  ['net-years',['stream'],'Sortiere diese Plattformen nach ihrem Start.','Jahr','früh','spät',0,'Google:1998;Wikipedia:2001;Facebook:2004;YouTube:2005;Twitter:2006;WhatsApp:2009;Instagram:2010;Twitch:2011;Vine:2013;Discord:2015;Kick:2022;Threads:2023'],
  ['net-limits',['stream'],'Sortiere diese Internet-Zahlen nach der Größe.','','klein','groß',1.12,'Sekunden in einem Vine:6;Sekunden im ersten YouTube-Video:19;Zeichen in einem alten Tweet:140;Millionen Dollar für Twitch:970;Abos für den silbernen Play Button:100000;Abos für den goldenen Play Button:1000000'],
  ['song-years',['pop'],'Sortiere diese Songs nach ihrem Erscheinen.','Jahr','früh','spät',0,'Bohemian Rhapsody:1975;Dancing Queen:1976;99 Luftballons:1983;Last Christmas:1984;Smells Like Teen Spirit:1991;Wannabe:1996;Umbrella:2007;Satellite:2010;Gangnam Style:2012;Atemlos durch die Nacht:2013;Despacito:2017;Blinding Lights:2019'],
  ['german-cities',['de'],'Sortiere diese Städte nach ihrer Einwohnerzahl.','Einwohner','wenige','viele',1.15,'Flensburg:95000;Ulm:128000;Kiel:250000;Bonn:330000;Nürnberg:525000;Leipzig:620000;Frankfurt:760000;Köln:1080000;München:1500000;Hamburg:1860000;Berlin:3700000'],
  ['german-states',['de'],'Sortiere diese Bundesländer nach ihrer Fläche.','km²','klein','groß',1.15,'Bremen:419;Hamburg:755;Saarland:2570;Schleswig-Holstein:15800;Hessen:21100;Brandenburg:29600;Nordrhein-Westfalen:34100;Niedersachsen:47700;Bayern:70500'],
  ['german-peaks',['de'],'Sortiere diese Berge nach ihrer Höhe.','Meter','niedrig','hoch',1.12,'Teufelsberg in Berlin:120;Drachenfels am Rhein:321;Großer Feldberg im Taunus:881;Brocken im Harz:1141;Feldberg im Schwarzwald:1493;Watzmann:2713;Wendelstein:1838'],
  ['stadiums',['sport','de'],'Sortiere diese Stadien nach ihren Zuschauerplätzen.','Plätze','wenige','viele',1.12,'Heidenheim:15000;Union Berlin:22012;Freiburg:34700;Bremen:42100;Schalke:62271;FC Bayern:75000'],
  ['sport-counts',['sport'],'Sortiere diese Sport-Zahlen nach der Größe.','','klein','groß',1.12,'Spieler einer Handballmannschaft auf dem Feld:7;Spieler einer Fußballmannschaft auf dem Feld:11;Löcher beim Golf:18;Teams in der NFL:32;Teams bei der Fußball-WM 2026:48;Minuten im Fußball:90;Höchste Punktzahl mit drei Darts:180;Bundesliga-Tore von Gerd Müller:365'],
];
const asBase={Tonnen:1000,kg:1,Gramm:0.001,Meter:1,cm:.01,mm:.001,km:1000,'km/h':1,'km²':1,Jahr:1};
const unitBase={kg:1,g:.001,m:1,cm:.01,km:1000,'km/h':1,'km²':1,Jahr:1};
const digest=s=>{let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;};
function combinations(items,n,start=0,picked=[]){
  if(picked.length===n)return [picked];
  const out=[];for(let i=start;i<=items.length-(n-picked.length);i++)out.push(...combinations(items,n,i+1,[...picked,items[i]]));return out;
}
const questions=[];
for(const [group,category,prompt,unit,low,high,refs] of groups){
  const items=refs.map(([id,label])=>{
    const q=bank.get(id);if(!q||asBase[q.unit]===undefined)throw Error('Missing sort fact '+id);
    return {id:'item-'+id,photoId:id,label,imageTitle:q.imageTitle,category:q.category,value:q.answer*asBase[q.unit]/unitBase[unit],sourceValue:q.answer,sourceUnit:q.unit};
  });
  // Avoid near-ties for approximate estimates (or select equivalent alternatives
  // out). Exact dates never share a year. No Guinness-style measurements.
  const viable=combinations(items,5).filter(set=>{
    const values=set.map(x=>x.value).sort((a,b)=>a-b);
    return values.every((v,i)=>!i||(unit==='Jahr'?v>values[i-1]:v>=values[i-1]*1.12));
  }).sort((a,b)=>digest(group+':'+a.map(x=>x.id).join('-'))-digest(group+':'+b.map(x=>x.id).join('-')));
  for(const set of viable.slice(0,24)){
    const id='sort-'+group+'-'+set.map(x=>x.photoId).join('-');
    const answer=[...set].sort((a,b)=>a.value-b.value).map(x=>x.id);
    questions.push({id,type:'sort',group,themes:forSort(group),category:'Sortieren · '+category,prompt,unit,low,high,items:set,answer,note:unit==='Jahr'?'Reihenfolge nach dem angegebenen Jahr.':'Referenzwerte sind teilweise gerundet. Entscheidend sind die gezeigten Vergleichswerte.'});
  }
}
for(const [group,themes,prompt,unit,low,high,gap,raw] of plain){
  const items=raw.split(';').map((s,i)=>{const at=s.lastIndexOf(':'),v=Number(s.slice(at+1));return {id:'item-'+group+'-'+i,photoId:null,label:s.slice(0,at),imageTitle:null,category:'',value:v,sourceValue:v,sourceUnit:unit};});
  const viable=combinations(items,5).filter(set=>{const v=set.map(x=>x.value).sort((a,b)=>a-b);return v.every((x,i)=>!i||(gap?x>=v[i-1]*gap:x>v[i-1]));}).sort((a,b)=>digest(group+a.map(x=>x.id).join())-digest(group+b.map(x=>x.id).join()));
  if(viable.length<4)throw Error('Zu wenige Kombinationen: '+group);
  for(const set of viable.slice(0,24))questions.push({id:'sort-'+group+'-'+set.map(x=>x.id.split('-').at(-1)).join('-'),type:'sort',group,themes,category:'Sortieren',prompt,unit,low,high,items:set,answer:[...set].sort((a,b)=>a.value-b.value).map(x=>x.id),note:'Teilweise gerundete Werte.'});
  groups.push([group,'',prompt]);
}
const PAIRS=10;
function validGuess(guess,q){
  return Array.isArray(guess)&&guess.length===q.items.length&&new Set(guess).size===guess.length&&guess.every(id=>typeof id==='string'&&q.items.some(x=>x.id===id));
}
function inversions(guess,answer){
  const rank=new Map(answer.map((id,i)=>[id,i]));let error=0;
  for(let i=0;i<guess.length;i++)for(let j=i+1;j<guess.length;j++)if(rank.get(guess[i])>rank.get(guess[j]))error++;
  return error;
}
const publicItem=({id,label,imageTitle,category,photoId})=>({id,label,imageTitle,category,photoId});
module.exports={questions,groups,validGuess,inversions,PAIRS,publicItem};
