'use strict';
/* Augenmaß: kleine Proben für Auge, Hand und Zeitgefühl. Kein Wissen nötig, deshalb passen sie zu jeder Kategorie.
   kind bestimmt, was man im Browser bedient (public/js/eye.mjs). span ist der größte sinnvolle Fehler. */
const {THEMES}=require('./themes');
const all=Object.keys(THEMES),de=n=>String(n).replace('.',',');
const row=(kind,unit,span,max,values,prompt,note,more=()=>({}))=>values.map(n=>({id:'eye-'+kind+'-'+String(n).replace('.','-'),type:'eye',kind,unit,span,max,answer:n,themes:all,prompt:typeof prompt==='function'?prompt(n):prompt,note,voice:typeof prompt==='function'?undefined:'eye-'+kind,category:'Augenmaß',...more(n)}));
/* Verteilt n Tomaten so, dass sich keine ganz verdeckt. Immer gleich für dieselbe Zahl. */
function scatter(n){
  let seed=n*7919+13;const random=()=>(seed=(seed*48271)%2147483647)/2147483647,out=[];
  for(let tries=0;out.length<n&&tries<20000;tries++){const x=.05+random()*.9,y=.08+random()*.84,near=tries<9000?.078:.055;if(out.every(p=>Math.hypot((p[0]-x)*1.9,p[1]-y)>near*1.6))out.push([x,y,.8+random()*.4,random()*360]);}
  return out.map(p=>p.map(v=>Number(v.toFixed(3))));
}
const questions=[
  ...row('clock','Sekunden',5,60,[5,6,7,8,9,11,12,13,15,4,10,14,16,18,21],n=>`Stopp die Uhr nach genau ${n} Sekunden.`,'Nach zwei Sekunden verschwindet die Anzeige, ab da zählt nur das Gefühl.'),
  ...row('tape','cm',100,100,[13,17,22,28,37,43,58,64,71,77,83,91,9,19,26,34,49,54,67,73,88,96],n=>`Das Maßband ist einen Meter lang. Setz die Marke auf ${n} Zentimeter.`,'Die Striche tauchen erst zur Auflösung auf.'),
  ...row('angle','Grad',180,360,[25,40,65,75,105,120,140,155,200,230,15,35,55,85,95,130,165,185,215,255],n=>`Öffne den Winkel auf genau ${n} Grad.`,'Ein rechter Winkel hat 90 Grad, ein Halbkreis 180.'),
  ...row('pour','Liter',1,1,[.2,.3,.4,.6,.7,.8,.15,.25,.35,.45,.55,.65,.75,.85],n=>`Füll die Maß bis genau ${de(n)} Liter. Zurückschütten geht nicht.`,'Randvoll wäre genau ein Liter.'),
  ...row('circle','%',100,300,[31,38,44,52,59,66,26,34,41,48,55,62,69,72],'Mach den rechten Kreis genau so groß wie den linken.','100 Prozent heißt: exakt gleich breit.',n=>({size:n})).map(q=>({...q,answer:100})),
  ...row('share','%',100,100,[12,17,23,28,34,39,46,57,62,68,74,81,8,14,26,32,48,54,65,71,79,87,92],'Wie viel Prozent des Kreises sind gold?','Geschätzt wird in ganzen Prozent.',n=>({slice:n})),
  ...row('count','Tomaten',60,999,[14,17,21,24,28,33,37,42,46,51,57,63,68,74,12,19,27,31,34,39,45,49,55,59,64,70],'Wie viele Tomaten liegen hier? Du hast drei Sekunden zum Hinsehen.','Gezählt wird, was auf der Bühne liegt.',n=>({dots:scatter(n)})),
];
/* Was der Browser zum Zeichnen braucht. Die Lösung selbst steht nur dabei, wenn sie ohnehin in der Aufgabe steht. */
const setup=q=>({kind:q.kind,max:q.max,size:q.size,slice:q.slice,dots:q.dots});
const validGuess=(g,q)=>typeof g==='number'&&Number.isFinite(g)&&g>=0&&g<=q.max;
module.exports={questions,setup,validGuess};
