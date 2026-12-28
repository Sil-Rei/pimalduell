'use strict';
/* Taktgefühl: Name | Tempo | Klang | Muster in Sechzehnteln. Die Stufe steht über jedem Block. */
const themes=Object.keys(require('./themes').THEMES);
const raw=`#1
Der Nachbar klopft|96|knock|x...x...x...x...
Omas Kuckucksuhr|100|wood|x...x...x.x.x...
Stadionklatscher|108|clap|x...x...x.x.x.x.
Kaffeemaschine am Morgen|92|wood|x.x.x...x.x.x...
Zwei linke Füße|100|stomp|x...x.x.x...x.x.
Dorfkapelle, erste Probe|104|drum|x.....x.x.....x.
Polonaise im Festzelt|112|stomp|x...x...x...x.x.
Postbote mit Paket|96|knock|x.x...x.x...x...
Uhr mit Schluckauf|100|wood|x...x...x.....x.
Marsch der Klorollen|104|drum|x.x.x...x...x...
Tropfender Wasserhahn|88|pan|x.....x.....x...
Müde Waschmaschine|96|stomp|x...x.x.x.x.x...
Einkaufswagen mit Eierrad|100|pan|x.x.x.x.x...x...
Der Hausmeister kommt|92|stomp|x.......x...x...
#2
Specht mit Termindruck|100|knock|x.x.xxx.x.x.xxx.
Dackel auf Parkett|104|wood|x..x..x.x..x..x.
Tante Inge will rein|100|knock|x..x..x...x.x...
Wackelnder Kneipentisch|96|wood|x...x..x..x.x...
Drei Bier später|92|stomp|x..x....x..x..x.
Schlagzeuger im Umzug|108|drum|x..x..x.x.x.x...
Kartoffelschälen im Akkord|104|pan|x.xx..x.x.xx..x.
Fahrrad mit Karte in den Speichen|112|wood|xxxx....xxxx....
Sechser im Kegeln|100|wood|x.....x.xxx.....
Nudelsieb trifft Kochlöffel|104|pan|x.x..x.x..x.x...
Zugabe, Zugabe|108|clap|x.x.x...xxx.x...
Kasse vier, bitte|100|knock|x..x.x..x..x.x..
Der Bass von nebenan|112|stomp|x..x..x...x...x.
Regen auf dem Wohnwagen|96|pan|x.xx.x..x.xx.x..
Karnevalswagen in der Kurve|108|drum|x...xx..x...xx..
Heizung im Altbau|92|knock|x....x..x..x....
#3
Kiezdisco, zwei Uhr nachts|112|drum|x..x..x...x.x...x..x..x...x.x...
Eichhörnchen auf dem Blechdach|108|pan|x.xx.xx.x...x.x.
Wut am Kopierer|104|knock|xx.x..x.xx.x..x.
Schuhplattler mit Muskelkater|108|clap|x.xxx.x.x..x..x.
Der DJ hat Rücken|112|stomp|x..xx.x...xx.x..
Pferd mit Stepptanzkurs|116|wood|x.xx.xx.xx.x....
Marmeladenglas klemmt|100|knock|x..xx..xx...x...
Betonmischer in Love|104|drum|x.x..xx.x.x..x..
Popcorn, letzte Minute|108|wood|x.xx....xx.x.x..
Zahnarzt mit Taktgefühl|100|pan|xx..xx..x.x.xx..
Rolltreppe stottert|112|stomp|x.x.xx.x..x.xx..
Der Applaus der Finanzbeamten|96|clap|x....xx...x..x..
Tauben auf dem Fensterbrett|104|wood|x..x.xx...x.xx..
Hochzeit im Schützenheim|116|drum|x.x.x..x.x.x..x.
Kühlschrank im Todeskampf|100|knock|xx....x.xx..x...
Opa testet das Hörgerät|96|clap|x...x.xx....x.x.
#4
Tausendfüßler auf Brautschau|108|wood|x.xx.x.xx.xx.x..
Schlagbohrer am Sonntag|104|knock|xxx.xx.x.xxx.x..
Druckerstau, Fach zwei|112|drum|x..x.xx.x.x..xx.
Flamenco im Treppenhaus|108|clap|x..x..x.x.x.x..xxx..
Waschbär plündert die Tonne|100|pan|x.xx..xxx..x.xx.
Der Presslufthammer hat Gefühle|104|drum|xx.xx.x.x.xx.xx.
Schuhkarton voller Hummeln|116|wood|x.x.xx.xx.x.xxx.
Pogo im Altersheim|120|stomp|x.xx.xx.x.xx.x..x...x.x.xx..x...
Krabben auf Koffein|108|wood|xx.x.xx.x..xx.x.
Morsezeichen aus der Sauna|100|pan|x.x.x..xx.xx..x.x.x.....
Zwölf Kellner, eine Treppe|112|knock|x..xx.xx..x.xxx.
Schaukelpferd im Galopp|116|stomp|x..xx..xx.x.x..x
Der Tonmann schläft|100|drum|x.....xx.x....x...x.xx..x.......
Samba mit Bandscheibe|112|drum|x..x..x..x.x.xx.x...x.x..x..x...
Letzte Runde im Autoscooter|108|stomp|xx..x.xx...xx.x.
Konfettikanone verstopft|104|clap|x...xxx..x.xx..x`;
let level=0;const questions=[];
for(const line of raw.split('\n')){
  if(line[0]==='#'){level=Number(line[1]);continue;}
  const [title,bpm,sound,pattern]=line.split('|');
  questions.push({type:'rhythm',id:'takt-'+questions.length,title,prompt:title,bpm:Number(bpm),sound,pattern,level,themes,answer:(pattern.match(/x/g)||[]).length,unit:'Schläge',category:'Taktgefühl'});
}
// Original two-bar exercises. The first bar establishes the pulse, the second varies it.
const exercises=[
  [1,92,'wood','Holzwerkstatt',['x...x...x...x...','x...x.x.x...x...','x.x.x...x...x...'],['x...x...x.x.x...','x.x.x...x...x.x.','x.....x.x...x...','x...x.x.x.....x.']],
  [1,102,'knock','Treppenhaus',['x.....x.x...x...','x...x...x.x.x...','x...x.x.x...x.x.'],['x...x...x...x...','x.x.x...x.....x.','x...x.x.x.x.x...','x.x...x.x...x...']],
  [2,104,'clap','Klatschprobe',['x..x..x.x..x..x.','x.x...xxx...x.x.','xx..x...x..x.x..'],['x...xx..x..x..x.','x.xx..x.x...x.x.','x..x.x..xx..x...','xx..x..xx...x.x.']],
  [2,112,'pan','Topfdeckel',['x...xx.x.x..x...','x.x.x..x..x.x...','x..xx...x.x..x..'],['x.x..x..x..xx...','xx..x.x...x..x..','x...x..xx..x.x..','x..x..xx.x...x..']],
  [3,110,'stomp','Absatz auf Dielen',['xx.x..x.xx.x...x','x..xx.x...xx.x.x','x.x..xxx..x.xx..'],['x.x.xxx..x..xx.x','xx..x...xxx.x..x','x...xxx.x..xxx..','x..xxx..x.x.xx.x']],
  [3,118,'drum','Studioprobe',['x.xx.x.x..xx.xx.','x.x.xx.xxxx...x.','xx.x.x..x.x..xxx'],['xx.x..xx.x...xxx','x.xx..x...xxx.xx','x...xxx.x.x.x.xx','x.x.xxxx..x..x.x']],
];
const existing=new Set(questions.map(q=>q.pattern));
for(const [level,bpm,sound,label,starts,ends] of exercises){
  for(const [i,start] of starts.entries()) for(const [j,end] of ends.entries()){
    const pattern=start+end;
    if(existing.has(pattern))continue;
    existing.add(pattern);
    const title=label+' · '+(i*ends.length+j+1);
    questions.push({type:'rhythm',id:'takt-'+questions.length,title,prompt:title,bpm,sound,pattern,level,themes,answer:pattern.split('x').length-1,unit:'Schläge',category:'Taktgefühl'});
  }
}
module.exports={questions};
