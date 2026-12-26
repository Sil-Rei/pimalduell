'use strict';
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
    questions.push({id,type:'sort',group,category:'Sortieren · '+category,prompt,unit,low,high,items:set,answer,note:unit==='Jahr'?'Reihenfolge nach dem angegebenen Jahr.':'Referenzwerte sind teilweise gerundet. Entscheidend sind die gezeigten Vergleichswerte.'});
  }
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
