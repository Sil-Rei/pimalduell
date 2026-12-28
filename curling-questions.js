'use strict';
/* Klorollen-Curling: 42 Bahnen. g Kleister, s Seife, b Hindernis mit Bild, w Gebläse (minus drückt nach oben). Maße in Metern. */
const themes=Object.keys(require('./themes').THEMES);
const raw=[
['frei','Freie Bahn'],['frei','Frisch gewischt'],['frei','Klassisch dreilagig'],['frei','Ohne Ausreden'],
['kleber','Kleisterpfütze','g7,0,.9'],['kleber','Zwei Pfützen Kleister','g6,-1,.75','g8.5,1,.75'],['kleber','Klebriger Zieleinlauf','g10.2,0,.7'],['kleber','Der Praktikant hat gekleckert','g4.5,.7,.6','g7,-.6,.6','g9.3,.8,.6'],['kleber','Links klebt’s','g7,-1.1,1','g9.4,-1.2,.7'],['kleber','Rechts klebt’s','g7,1.1,1','g9.4,1.2,.7'],['kleber','Kleistergasse','g6.5,-1.25,.85','g6.5,1.25,.85'],
['seife','Schmierseife','s7,0,1'],['seife','Seifenoper','s5.5,-.8,.8','s8.5,.8,.8'],['seife','Rutschpartie','s6,0,.8','s9,0,.8'],['seife','Glitschige Mitte','s10,0,.9'],['seife','Badetag','s5,.9,.7','s7.4,-.7,.8','s9.8,.9,.6'],['seife','Seife links, Hoffnung rechts','s8,-1,1.1'],
['ente','Quietscheente im Weg','b7.5,0,.38,ente'],['ente','Drei Enten, kein Teich','b6,-1.35,.32,ente','b7.6,.1,.3,ente','b9,1.4,.32,ente'],['ente','Entenparade','b8,-.95,.34,ente','b8,.95,.34,ente'],['ente','Die Ente bewacht das Ziel','b10,0,.4,ente'],
['kasten','Bierkasten auf der Bahn','b7,.3,.48,kasten'],['kasten','Getränkelieferung','b6,-1,.44,kasten','b8.6,1,.44,kasten'],['kasten','Zwischen zwei Kästen','b9,-1,.48,kasten','b9,1,.48,kasten'],
['tasche','Tante Inges Handtasche','b8,-.3,.45,tasche'],['tasche','Handtasche und Gebiss','b6.4,.85,.4,tasche','b9.2,-.95,.28,gebiss'],['tasche','Wem gehört das Gebiss?','b9.6,.15,.28,gebiss'],
['pömpel','Pömpelslalom','b5,.75,.26,poempel','b7,-.75,.26,poempel','b9,.75,.26,poempel'],['pömpel','Pömpelwache','b10.2,-.6,.26,poempel','b10.2,.6,.26,poempel'],
['wind','Fenster offen','w.32'],['wind','Durchzug','w-.32'],['wind','Der Ventilator hustet','w.48'],['wind','Reihe drei pustet','w-.48'],
['chaos','Kleister und Ente','g6,.4,.8','b9,-.4,.36,ente'],['chaos','Seife und Bierkasten','s6,0,.9','b9.4,.5,.46,kasten'],['chaos','Gegenwind mit Gebiss','w.3','b8.6,-.4,.28,gebiss'],['chaos','Erst rutschen, dann kleben','s6,0,.9','g9.4,0,.6'],['chaos','Erst kleben, dann rutschen','g5.4,0,.6','s8.6,0,.9'],['chaos','Hausputz bei Sturm','w-.34','s7.5,.6,.9'],['chaos','Sperrmüll','b6,1.15,.44,kasten','b7.4,-1.1,.4,tasche','b9.4,.75,.26,poempel'],['chaos','Der Hausmeister kündigt','g6,-.9,.7','s7.6,.9,.8','b9.6,0,.34,ente'],['chaos','Alles auf einmal','w.25','g5.4,.5,.6','s8,-.7,.7','b9.6,.6,.36,ente'],
];
// Two side obstacles leave two approaches. A patch or crosswind changes the line.
for(const [i,[front,back]] of [[4.8,8.4],[5.3,9],[5.8,8.7],[6.3,9.5],[6.8,9.9],[7.3,10.3]].entries()){
  for(const [suffix,side] of [['links',-1],['rechts',1]]){
    const gates=[`b${front},${side*1.1},.36,ente`,`b${back},${side*-.95},.42,kasten`];
    const label=(i+1)+' · '+suffix;
    raw.push(['chaos','Kleistersack '+label,...gates,`g${front+.7},${side*.52},.64`]);
    raw.push(['seife','Nasse Gasse '+label,...gates,`s${back-.6},${side*.34},.72`]);
    raw.push(['wind','Querwind '+label,...gates,`w${side*(.22+i*.035)}`]);
  }
}
const questions=raw.map(([kind,title,...parts],i)=>{
  const rink={wind:0,patches:[],blocks:[]};
  for(const p of parts){
    if(p[0]==='w'){rink.wind=Number(p.slice(1));continue;}
    const [x,y,r,art]=p.slice(1).split(',');
    if(p[0]==='b')rink.blocks.push({x:+x,y:+y,r:+r,art});else rink.patches.push({x:+x,y:+y,r:+r,kind:p[0]==='g'?'glue':'soap'});
  }
  return {type:'curling',id:'bahn-'+i,kind,title,rink,themes,category:'Klorollen-Curling'};
});
module.exports={questions};
