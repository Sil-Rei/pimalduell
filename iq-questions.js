'use strict';
/* IQ-Test: die Klassiker aus dem Einstellungstest. Zahlen, Buchstaben, Figuren und Matrizen rechnet das Programm selbst aus, Analogien, Logik und Alltag sind von Hand geschrieben.
   Ein Feld ist Text {t:'12'}, ein Motiv {s:Form, c:Farbe, r:Drehung, n:Anzahl, z:klein}, ein Punktefeld {g:neun Bits} oder eine Figur aus Klötzen {f:'110/011', c:Farbe}.
   hole ist die Stelle mit dem Loch. Beim Ausreißer ist nichts offen, dort steckt an dieser Stelle der Fehler und fix ist das richtige Feld. */
const themes=Object.keys(require('./themes').THEMES);
const NAMES={zahl:'Zahlenreihe',buch:'Buchstabenreihe',bild:'Figurenreihe',feld:'Matrix',dreh:'Gedrehte Figur',analog:'Analogie',logik:'Logik',alltag:'Lebenserfahrung',fehler:'Ausreißer'};
const SHAPES=['socke','ente','pfeil','handschuh','knopf','stern','herz','knaeuel','pilz'],LOPSIDED=SHAPES.slice(0,4),COLORS=['Rot','Blau','Gelb','Lila'];
// Fester Zufall, damit jede Frage bei jedem Start dieselbe Kennung und denselben Inhalt hat.
function dice(seed){let s=seed>>>0;const next=n=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return Math.floor(s/4294967296*n);};for(let i=0;i<5;i++)next(2);return {n:next,span:(a,b)=>a+next(b-a+1),pick:list=>list[next(list.length)],mix(list){const a=[...list];for(let i=a.length-1;i>0;i--){const j=next(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;}};}
const text=v=>({t:String(v)}),key=cell=>JSON.stringify(cell),range=n=>Array.from({length:n},(_,i)=>i);
const run=(n,start,f)=>{const out=[start];while(out.length<n)out.push(f(out.at(-1),out.length,out));return out;};
const diffs=seq=>seq.slice(1).map((v,i)=>v>=seq[i]?'+'+(v-seq[i]):'−'+(seq[i]-v));
/* Drei falsche Zahlen, die plausibel aussehen: knapp daneben oder mit dem falschen Schritt weitergerechnet. */
function near(d,answer,extra=[]){
  const out=[],add=v=>{if(Number.isInteger(v)&&v>=0&&v!==answer&&!out.includes(v))out.push(v);};
  d.mix(extra).slice(0,2).forEach(add);const wide=answer>40?[1,2,3,4,10]:[1,2,3];while(out.length<3)add(answer+(d.n(2)?1:-1)*d.pick(wide));return out.slice(0,3);
}

// ---------- Zahlen ----------
const PRIMES=[2,3,5,7,11,13,17,19,23,29,31,37,41,43,47];
const clock=m=>`${Math.floor(m/60)%24}:${String(m%60).padStart(2,'0')}`;
const NUMBERS=[
  {level:1,of:14,make(d){const k=d.span(3,13),s=run(6,d.span(1,20),v=>v+k);return {s,why:`Immer ${k} dazu.`,extra:[s[4]+k-1,s[4]+k+1]};}},
  {level:1,of:8,make(d){const k=d.span(3,9),s=run(6,k*6+d.span(2,30),v=>v-k);return {s,why:`Immer ${k} weniger.`,extra:[s[4]-k+1,s[4]-k-1]};}},
  {level:1,of:7,make(d){const s=run(6,d.span(1,9),v=>v*2);return {s,why:'Immer verdoppelt.',by:'·2',extra:[s[4]*3,s[4]+s[3]]};}},
  {level:2,of:4,make(d){const s=run(5,d.span(1,5),v=>v*3);return {s,why:'Immer mal drei.',by:'·3',extra:[s[3]*2,s[3]*4]};}},
  {level:1,of:6,make(d){const s=run(6,d.span(1,7)*32,v=>v/2);return {s,why:'Immer halbiert.',by:':2',extra:[s[4]-1,s[5]+2]};}},
  {level:2,of:14,make(d){const a=d.span(1,12),k=d.span(1,3),s=run(6,a,(v,i)=>v+i*k);return {s,why:k===1?'Erst 1 dazu, dann 2, dann 3 und so weiter.':`Der Schritt wird jedes Mal um ${k} größer.`,extra:[s[4]+4*k,s[4]+6*k]};}},
  {level:2,of:7,make(d){const a=d.span(1,7),s=range(6).map(i=>(a+i)**2);return {s,why:`Quadratzahlen: ${a} mal ${a}, ${a+1} mal ${a+1} und so weiter.`,extra:[s[4]+2*(a+4)-1,s[5]+2]};}},
  {level:3,of:3,make(d){const a=d.span(1,3),s=range(5).map(i=>(a+i)**3);return {s,why:`Kubikzahlen: ${a} mal ${a} mal ${a} und so weiter.`,extra:[(a+4)**2,s[4]-10]};}},
  {level:2,of:10,make(d){const a=d.span(1,6),b=a+d.span(1,6),s=run(7,a,(v,i,o)=>i===1?b:v+o[i-2]);return {s,why:'Immer die letzten beiden zusammengezählt.',extra:[s[5]*2,s[5]+s[3]]};}},
  {level:2,of:12,make(d){const a=d.span(5,12),b=d.span(1,a-2),s=run(7,d.span(2,20),(v,i)=>i%2?v+a:v-b);return {s,why:`Immer im Wechsel ${a} dazu und ${b} weg.`,extra:[s[5]+a,s[5]-a]};}},
  {level:3,of:8,make(d){const k=d.span(1,3),s=run(7,d.span(k+1,6),(v,i)=>i%2?v*2:v-k);return {s,why:`Immer im Wechsel verdoppelt und ${k} abgezogen.`,by:i=>i%2?'−'+k:'·2',extra:[s[5]*2,s[5]+k]};}},
  {level:3,of:6,make(d){const k=d.pick([1,1,3]),s=run(6,d.span(1,6),v=>v*2+k);return {s,why:`Immer verdoppelt und ${k} dazu.`,by:'·2 +'+k,extra:[s[4]*2,s[4]*2-k]};}},
  {level:3,of:14,make(d){const a=d.span(1,9),x=d.span(2,5),b=d.span(20,40),y=d.span(2,6),s=range(8).map(i=>i%2?b-(i-1)/2*y:a+i/2*x);return {s,why:`Zwei Reihen in einer: eine steigt um ${x}, die andere fällt um ${y}.`,quiet:true,extra:[s[6]+x,s[5]+y]};}},
  {level:2,of:7,make(d){const a=d.n(8),s=PRIMES.slice(a,a+6);return {s,why:'Primzahlen, der Reihe nach.',quiet:true,extra:[s[5]-1,s[4]+1]};}},
  {level:2,of:6,make(d){const a=d.span(1,5),s=[0,1,2].flatMap(i=>{const x=a+i,y=x+1+d.n(1);return [x*10+y,y*10+x];});return {s,why:'Immer die Ziffern umgedreht.',quiet:true,extra:[s[4]+1,s[4]+10]};}},
  {level:3,of:1,make(){return {s:[1,11,21,1211,111221],why:'Vorlesen! 1211 heißt: eine Eins, eine Zwei, zwei Einsen. Also 11 12 21.',quiet:true,extra:[121121,2121]};}},
  {level:2,of:10,make(d){const k=d.pick([15,20,25,35,40,45,50]),m=run(5,d.span(6,17)*60+d.pick([0,5,10,15,30]),v=>v+k);return {s:m,show:clock,why:`Alle ${k} Minuten.`,quiet:true,extra:[m[3]+k-5,m[3]+k+5,m[3]+k+10]};}},
];
function numbers(){
  const out=[];
  NUMBERS.forEach((family,f)=>{const seen=new Set();for(let i=0;seen.size<family.of&&i<400;i++){
    const d=dice(f*7919+i*104729+11),{s,why,by,quiet,extra,show=text=>String(text)}=family.make(d),id=s.join('-');if(seen.has(id))continue;seen.add(id);
    // Bei einfachen Reihen darf das Loch auch mal in der Mitte sein.
    const hole=family.level===1&&s.length>5&&i%3===2?s.length-3:s.length-1,answer=s[hole];
    const wrong=(show===clock?extra:near(d,answer,hole===s.length-1?extra:[])).map(v=>text(show(v)));
    out.push({kind:'zahl',level:family.level,cells:s.map(v=>text(show(v))),hole,answer:text(show(answer)),wrong,why,steps:quiet?null:by?s.slice(1).map((_,k)=>typeof by==='function'?by(k):by):diffs(s)});
  }});
  return out;
}

// ---------- Buchstaben ----------
const ABC='ABCDEFGHIJKLMNOPQRSTUVWXYZ',at=i=>ABC[(i+260)%26];
const LETTERS=[
  {level:1,of:12,make(d){const k=d.span(2,4),a=d.n(26-k*5);return {s:range(6).map(i=>at(a+i*k)),why:k===2?'Immer ein Buchstabe übersprungen.':`Immer ${k-1} Buchstaben übersprungen.`};}},
  {level:2,of:8,make(d){const k=d.span(1,3),a=25-d.n(26-k*5);return {s:range(6).map(i=>at(a-i*k)),why:k===1?'Das Alphabet rückwärts.':`Das Alphabet rückwärts, ${k===2?'ein Buchstabe':'zwei Buchstaben'} übersprungen.`};}},
  {level:2,of:7,make(d){const a=d.n(9);return {s:range(6).map(i=>at(a+i*(i+1)/2)),why:'Erst 1 weiter, dann 2, dann 3 und so weiter.'};}},
  {level:2,of:5,make(d){const a=d.n(5);return {s:range(8).map(i=>i%2?at(25-a-(i-1)/2):at(a+i/2)),why:'Abwechselnd von vorne und von hinten.'};}},
  {level:2,of:6,make(d){const a=d.n(8);return {s:range(5).map(i=>at(a+i)+at(25-a-i)),why:'Vorne geht es vorwärts, hinten rückwärts durchs Alphabet.'};}},
  {level:2,of:10,make(d){const a=d.n(12),k=d.span(1,2),n=d.span(1,4),q=d.span(2,3);return {s:range(5).map(i=>at(a+i*k)+(n+i*q)),why:`Der Buchstabe geht ${k} weiter, die Zahl ${q}.`};}},
  {level:3,of:8,make(d){const a=d.span(2,14);return {s:run(7,a,(v,i)=>i%2?v+3:v-1).map(at),why:'Immer 3 vor und 1 zurück.'};}},
];
/* Anfangsbuchstaben und andere Reihen, die man kennt, sobald man sie erkennt. */
const INITIALS=`1|M D M D F S|S|T W A|Die Wochentage: Montag bis Sonntag.
1|J F M A M J|J|A S D|Die Monate: Nach Juni kommt Juli.
1|E Z D V F S|S|A N E|Die Zahlen: eins bis sieben.
2|M V E M J S U|N|P A S|Die Planeten: Nach Uranus kommt Neptun.
2|S M S T W M|J|A Q D|Sekunde, Minute, Stunde, Tag, Woche, Monat, Jahr.
2|Q W E R T Z|U|Y I X|Die oberste Reihe der Tastatur.
2|A S D F G H|J|K I Z|Die mittlere Reihe der Tastatur.
3|P I M A L D U E L|L|E T O|Wie heißt diese Show noch mal?
1|I V X L C D|M|K Z N|Römische Zahlen: 1, 5, 10, 50, 100, 500, 1.000.
2|C D E F G A|H|B I K|Die Tonleiter. In Deutschland endet sie mit H.
2|R O G G B|I|T W S|Der Regenbogen: Vor Violett kommt Indigo.
3|H He Li Be B C N|O|F Ne Na|Das Periodensystem: Nummer 8 ist Sauerstoff.
3|B W B B H H H|M|N S T|Die Bundesländer nach dem Alphabet: Auf Hessen folgt Mecklenburg-Vorpommern.`.split('\n').map(l=>{const [level,s,answer,wrong,why]=l.split('|');return {level:Number(level),s:[...s.split(' '),answer],wrong:wrong.split(' '),why};});
function letters(){
  const out=INITIALS.map(q=>({kind:'buch',level:q.level,cells:q.s.map(text),hole:q.s.length-1,answer:text(q.s.at(-1)),wrong:q.wrong.map(text),why:q.why}));
  LETTERS.forEach((family,f)=>{const seen=new Set();for(let i=0;seen.size<family.of&&i<400;i++){
    const d=dice(f*6101+i*92821+5),{s,why}=family.make(d),id=s.join('');if(seen.has(id))continue;seen.add(id);
    const answer=s.at(-1),shift=(v,k)=>[...v].map((c,j)=>/\d/.test(c)?c:j===0||k%2?at(ABC.indexOf(c)+k):c).join(''),wrong=[];
    const digits=/^([A-Z])(\d+)$/.exec(answer),options=digits?[at(ABC.indexOf(digits[1])+1)+digits[2],digits[1]+(Number(digits[2])+1),at(ABC.indexOf(digits[1])-1)+digits[2],digits[1]+(Number(digits[2])-1)]:[1,-1,2,-2].map(k=>shift(answer,k));
    for(const v of d.mix(options))if(v!==answer&&!wrong.includes(v)&&wrong.length<3)wrong.push(v);
    out.push({kind:'buch',level:family.level,cells:s.map(text),hole:s.length-1,answer:text(answer),wrong:wrong.map(text),why});
  }});
  return out;
}

// ---------- Bilder ----------
const cell=({s,c=0,r=0,n=1,z=0})=>({s,c,r:((r%360)+360)%360,n,z});
const list=names=>names.length===2?names.join(' und '):names.slice(0,-1).join(', ')+' und '+names.at(-1);
/* Zu jeder Bildantwort drei Beinahe-Treffer: jeweils eine Eigenschaft falsch, am liebsten eine, auf die es ankommt. */
function almost(d,a,active,pool){
  const tries=[],others=(all,v)=>d.mix(all.filter(x=>x!==v));
  for(const k of [...d.mix(active),...d.mix(['c','s'].filter(x=>!active.includes(x)))]){
    if(k==='c')tries.push(...others(pool.c,a.c).map(c=>({...a,c})));if(k==='s')tries.push(...others(pool.s,a.s).map(s=>({...a,s})));
    if(k==='r')tries.push(...others([0,45,90,180,270],0).slice(0,3).map(r=>cell({...a,r:a.r+r})));if(k==='n')tries.push(...others([1,2,3,4,5,6].filter(n=>Math.abs(n-a.n)<3),a.n).map(n=>({...a,n})));if(k==='z')tries.push({...a,z:1-a.z});
  }
  // Reihum durch die Eigenschaften, damit nicht alle drei dieselbe Sorte Fehler haben.
  const kinds=new Map();for(const t of tries){const which=Object.keys(t).find(k=>t[k]!==a[k]);if(!which)continue;if(!kinds.has(which))kinds.set(which,[]);kinds.get(which).push(t);}
  const out=[],rows=[...kinds.values()];for(let i=0;out.length<3&&i<8;i++)for(const row of rows)if(row[i]&&out.length<3)out.push(row[i]);return out;
}
function pictures(){
  const out=[],seen=new Set(),WANT={1:36,2:60,3:44};
  for(let i=0;i<6000&&Object.values(WANT).some(Boolean);i++){
    const d=dice(i*75913+3),level=1+i%3;if(!WANT[level])continue;const active=d.mix(['s','c','r','n','z']).slice(0,level);if(active.includes('r')&&active.includes('n')||active.includes('z')&&active.includes('n'))continue;
    const turn=active.includes('r'),forms=d.mix(turn?LOPSIDED:SHAPES).slice(0,4),tones=d.mix([0,1,2,3]),why=[],pool={s:forms,c:tones},of={};
    const every=(k,values,say)=>{of[k]=n=>values[n%values.length];why.push(say(values));};
    of.s=()=>forms[0];of.c=()=>tones[0];
    if(active.includes('s'))every('s',forms.slice(0,2+d.n(2)),v=>v.length===2?'Zwei Motive im Wechsel.':'Drei Motive im Wechsel.');
    if(active.includes('c'))every('c',tones.slice(0,2+d.n(2)),v=>`Farben im Wechsel: ${list(v.map(c=>COLORS[c]))}.`);
    if(turn){const k=d.pick([90,45,-90,-45]);of.r=n=>n*k;why.push(`Dreht sich jedes Mal um ${Math.abs(k)} Grad ${k>0?'nach rechts':'nach links'}.`);}
    if(active.includes('n')){const mode=d.n(3);if(mode===0)every('n',[1,2,3],()=>'Eins, zwei, drei und wieder von vorn.');else if(mode===1)every('n',[1,2],()=>'Eins und zwei im Wechsel.');else{of.n=n=>1+Math.floor(n/2);why.push('Nach je zwei Bildern kommt eins dazu.');}}
    if(active.includes('z'))every('z',d.n(2)?[0,1]:[1,0],()=>'Groß und klein im Wechsel.');
    const cells=range(7).map(n=>cell(Object.fromEntries(Object.entries(of).map(([k,f])=>[k,f(n)])))),id=cells.map(key).join();if(seen.has(id))continue;seen.add(id);
    const wrong=almost(d,cells[6],active,pool);if(new Set([cells[6],...wrong].map(key)).size<4)continue;WANT[level]--;
    out.push({kind:'bild',level,cells,hole:6,answer:cells[6],wrong,why:why.join(' ')});
  }
  return [...out,...walks()];
}
/* Punkte wandern im Kreis um das Mittelfeld. */
const RING=[0,1,2,5,8,7,6,3],dots=list=>({g:[...new Set(list)].reduce((sum,i)=>sum|1<<i,0)}),count9=g=>range(9).filter(i=>g>>i&1).length;
// Zwei gleiche Punkte darf man nicht auch anders verfolgen können, sonst gäbe es zwei richtige Lösungen.
const PATHS=range(8).flatMap(a=>[-3,-2,-1,0,1,2,3,4].map(k=>range(6).map(n=>1<<RING[(a+n*k+80)%8])));
const clear=g=>PATHS.every(p=>PATHS.every(q=>p[5]+q[5]===g[5]||[0,1,2,3,4].some(n=>(p[n]|q[n])!==g[n])));
function walks(){
  const out=[],seen=new Set();
  for(let i=0;out.length<34;i++){
    const d=dice(i*50021+13),two=i%2,a=d.n(8),k=d.pick(two?[1,2,-1,-2]:[1,2,3,-1,-2,-3]),b=(a+d.span(1,7))%8,m=two?d.pick([1,-1].filter(x=>x!==k)):0,step=n=>dots(two?[RING[(a+n*k+80)%8],RING[(b+n*m+80)%8]]:[RING[(a+n*k+80)%8]]);
    const cells=range(6).map(step),id=cells.map(key).join();if(seen.has(id)||two&&(cells.some(c=>count9(c.g)<2)||!clear(cells.map(c=>c.g))))continue;
    const wrong=[],add=c=>{if(count9(c.g)===1+two&&![cells[5],...wrong].some(x=>x.g===c.g))wrong.push(c);};
    d.mix(two?[step(6),dots([RING[(a+5*k+80)%8],RING[(b+4*m+80)%8]]),dots([RING[(a+4*k+80)%8],RING[(b+5*m+80)%8]]),dots([RING[(a+5*k+81)%8],RING[(b+5*m+80)%8]])]:[step(6),step(4),dots([RING[(a+5*k+81)%8]]),dots([RING[(a+5*k+79)%8]])]).forEach(add);
    if(wrong.length<3)continue;seen.add(id);const go=(x,who)=>`${who} wandert ${Math.abs(x)===1?'ein Feld':Math.abs(x)===2?'zwei Felder':'drei Felder'} ${x>0?'im':'gegen den'} Uhrzeigersinn`;
    out.push({kind:'bild',level:two?3:Math.abs(k)>1?2:1,cells,hole:5,answer:cells[5],wrong:wrong.slice(0,3),why:two?go(k,'Ein Knopf')+', '+go(m,'der andere')+'.':go(k,'Der Knopf')+'.'});
  }
  return out;
}

// ---------- Gedrehte Figuren ----------
/* Zufällige Figuren aus Klötzen, die sich nicht durch Drehen auf ihr Spiegelbild legen lassen. */
const rowsOf=cells=>{const x0=Math.min(...cells.map(c=>c[0])),y0=Math.min(...cells.map(c=>c[1])),w=Math.max(...cells.map(c=>c[0]))-x0+1,h=Math.max(...cells.map(c=>c[1]))-y0+1;return range(h).map(y=>range(w).map(x=>cells.some(c=>c[0]===x+x0&&c[1]===y+y0)?1:0).join('')).join('/');};
const turned=cells=>{const out=[cells];while(out.length<4)out.push(out.at(-1).map(([x,y])=>[-y,x]));return out.map(rowsOf);};
function figure(d,size){
  for(;;){const cells=[[0,0]];while(cells.length<size){const [x,y]=d.pick(cells),[a,b]=d.pick([[1,0],[-1,0],[0,1],[0,-1]]);if(!cells.some(c=>c[0]===x+a&&c[1]===y+b))cells.push([x+a,y+b]);}
    const own=turned(cells),mirror=turned(cells.map(([x,y])=>[-x,y])),wide=Math.max(own[0].split('/').length,own[1].split('/').length);
    if(wide<=4&&new Set([...own,...mirror]).size===8)return {own,mirror};}
}
function rotations(){
  const out=[],seen={};
  for(let i=0;out.length<72;i++){
    const d=dice(i*39119+2),size=[4,5,5,6,6,7][i%6],c=d.n(4),{own,mirror}=figure(d,size),id=[...own,...mirror].sort()[0];if((seen[id]||0)>=(size<5?4:size<6?3:1))continue;
    const cell=f=>({f,c}),answer=cell(own[d.span(1,3)]);if(out.some(q=>key(q.cells[0])===key(cell(own[0]))&&key(q.answer)===key(answer)))continue;seen[id]=(seen[id]||0)+1;
    out.push({kind:'dreh',level:size<5?1:size<6?2:3,cells:[cell(own[0]),answer],hole:1,answer,wrong:d.mix(mirror).slice(0,3).map(cell),why:'Die anderen drei sind gespiegelt.'});
  }
  return out;
}

// ---------- Matrizen: drei mal drei ----------
const GRIDS=[
  {level:1,of:18,make(d,f,c){return {at:(r,k)=>cell({s:f[r],c:c[k]}),active:['s','c'],why:'Jede Zeile hat ihr Motiv, jede Spalte ihre Farbe.'};}},
  {level:1,of:14,make(d,f,c){return {at:(r,k)=>cell({s:f[r],c:c[r],n:k+1}),active:['n','s'],why:'Jede Zeile hat ihr Motiv, und nach rechts wird es immer eins mehr.'};}},
  {level:2,of:18,make(d,f,c){return {at:(r,k)=>cell({s:f[(r+k)%3],c:c[r]}),active:['s','c'],why:'In jeder Zeile und Spalte kommt jedes Motiv einmal vor. Jede Zeile hat ihre Farbe.'};}},
  {level:3,of:18,make(d,f,c){return {at:(r,k)=>cell({s:f[(r+k)%3],c:c[(r+2*k)%3]}),active:['s','c'],why:'In jeder Zeile kommt jedes Motiv und jede Farbe genau einmal vor.'};}},
  {level:3,of:12,make(d,f,c){const s=d.pick(LOPSIDED);return {at:(r,k)=>cell({s,c:c[r],r:(r+k)*90}),active:['r','c'],why:'Nach rechts und nach unten dreht es sich jedes Mal um 90 Grad. Jede Zeile hat ihre Farbe.'};}},
  {level:2,of:16,make(d,f,c){const q=[[1,2],[2,1],[1,3],[3,1],[2,2],[2,3],[3,2],[1,4],[4,1]],rows=d.mix(q).slice(0,3);return {at:(r,k)=>cell({s:f[0],c:c[k],n:k<2?rows[r][k]:rows[r][0]+rows[r][1]}),active:['n'],why:'Links plus Mitte ergibt rechts.'};}},
  {level:2,of:16,number:true,make(d){const m=range(3).map(()=>[d.span(2,19),d.span(2,19)]);return {at:(r,k)=>k<2?m[r][k]:m[r][0]+m[r][1],why:'In jeder Zeile: links plus Mitte ergibt rechts.'};}},
  {level:3,of:12,number:true,make(d){const m=range(3).map(()=>[d.span(2,9),d.span(3,9)]);return {at:(r,k)=>k<2?m[r][k]:m[r][0]*m[r][1],why:'In jeder Zeile: links mal Mitte ergibt rechts.'};}},
  {level:3,of:10,number:true,make(d){const m=range(3).map(()=>[d.span(2,9),d.span(2,9)]);return {at:(r,k)=>k===1?m[r][0]+m[r][1]:m[r][k?1:0],why:'Die Mitte ist immer die Summe von links und rechts.'};}},
  {level:3,of:26,make(d){const a=range(3).map(()=>[d.span(1,510),d.span(1,510)]),ok=a.every(([x,y])=>count9(x)>2&&count9(x)<6&&count9(y)>2&&count9(y)<6&&(x&y)&&count9(x^y)>1&&count9(x^y)<8);return ok&&{at:(r,k)=>({g:k<2?a[r][k]:a[r][0]^a[r][1]}),bits:true,mixup:a[2],why:'Links und Mitte übereinandergelegt. Was doppelt ist, verschwindet.'};}},
  {level:2,of:22,make(d){const a=range(3).map(()=>[d.span(1,510),d.span(1,510)]),ok=a.every(([x,y])=>count9(x)>1&&count9(x)<5&&count9(y)>1&&count9(y)<5&&!(x&y));return ok&&{at:(r,k)=>({g:k<2?a[r][k]:a[r][0]|a[r][1]}),bits:true,why:'Links und Mitte übereinandergelegt ergibt rechts.'};}},
  {level:3,of:16,make(d){const a=range(3).map(()=>[d.span(1,511),d.span(1,511)]),ok=a.every(([x,y])=>count9(x)>3&&count9(x)<7&&count9(y)>3&&count9(y)<7&&count9(x&y)>1&&x!==y&&(x&y)!==x&&(x&y)!==y);return ok&&{at:(r,k)=>({g:k<2?a[r][k]:a[r][0]&a[r][1]}),bits:true,why:'Rechts bleibt nur, was links und in der Mitte liegt.'};}},
];
/* Punktefelder, die um ein oder zwei Knöpfe danebenliegen. */
function nearly(d,g,extra){const out=[],add=v=>{if(v>0&&v<512&&v!==g&&!out.includes(v))out.push(v);};(extra||[]).forEach(add);while(out.length<3)add(g^1<<d.n(9)^(d.n(2)?1<<d.n(9):0));return out.slice(0,3).map(g=>({g}));}
function grids(){
  const out=[];
  GRIDS.forEach((family,f)=>{const seen=new Set();for(let i=0;seen.size<family.of&&i<20000;i++){
    const d=dice(f*4409+i*61403+17),forms=d.mix(SHAPES).slice(0,3),tones=d.mix([0,1,2,3]).slice(0,3),made=family.make(d,forms,tones);if(!made)continue;const {at,active,why,bits,mixup}=made,raw=range(9).map(n=>at(Math.floor(n/3),n%3)),cells=family.number?raw.map(text):raw,id=cells.map(key).join();
    const rows=[0,3,6].map(n=>cells.slice(n,n+3).map(key).join());if(seen.has(id)||new Set(rows).size<3)continue;
    const wrong=bits?nearly(d,raw[8].g,mixup&&[mixup[0]|mixup[1]]):family.number?near(d,raw[8],[raw[5]+raw[2],raw[8]+1]).map(text):almost(d,raw[8],active,{s:forms,c:tones});if(new Set([cells[8],...wrong].map(key)).size<4)continue;seen.add(id);
    out.push({kind:'feld',level:family.level,cells,hole:8,answer:cells[8],wrong,why});
  }});
  return out;
}

// ---------- Analogien ----------
// Schwierigkeit | A;B;C | D | drei falsche | Erklärung
const ANALOGIES=`1|Hund;Welpe;Katze|Kätzchen|Maus;Kater;Fell|Tier und Nachwuchs.
1|Vogel;Nest;Mensch|Haus|Ei;Auto;Hut|Wer wo wohnt.
1|Heiß;Kalt;Hoch|Tief|Berg;Warm;Weit|Gegenteile.
1|Hand;Handschuh;Fuß|Socke|Zeh;Hut;Ring|Was man drüberzieht.
1|Auge;Sehen;Ohr|Hören|Nase;Riechen;Ring|Sinnesorgan und Sinn.
1|Fisch;Wasser;Regenwurm|Erde|Angel;Vogel;Luft|Wo es sich zu Hause fühlt.
1|Huhn;Ei;Kuh|Milch|Stall;Gras;Kalb|Tier und Frühstück.
1|Bäcker;Brötchen;Metzger|Wurst|Messer;Kuchen;Schürze|Beruf und Ware.
1|Stift;Schreiben;Schere|Schneiden|Papier;Stein;Kleben|Werkzeug und Zweck.
1|Tag;Nacht;Sommer|Winter|Sonne;Herbst;Urlaub|Gegenstücke.
1|Biene;Honig;Schaf|Wolle|Wiese;Lamm;Käse|Tier und Erzeugnis.
1|Zug;Schiene;Auto|Straße|Reifen;Garage;Ampel|Worauf es fährt.
1|Frankreich;Paris;Italien|Rom|Pizza;Mailand;Madrid|Land und Hauptstadt.
1|Finger;Hand;Zeh|Fuß|Nagel;Bein;Schuh|Teil und Ganzes.
1|Regen;Schirm;Sonne|Sonnencreme|Mond;Gummistiefel;Schnee|Wetter und Schutz.
1|Lehrer;Schule;Arzt|Praxis|Spritze;Kreide;Patient|Beruf und Arbeitsplatz.
1|Pilot;Flugzeug;Kapitän|Schiff|Hafen;Uniform;Matrose|Wer was steuert.
1|Bier;Hopfen;Wein|Traube|Flasche;Kater;Korken|Getränk und Zutat.
2|Thermometer;Temperatur;Waage|Gewicht|Fieber;Küche;Zucker|Messgerät und Messwert.
2|Meter;Länge;Liter|Volumen|Milch;Gewicht;Tempo|Einheit und Größe.
2|Wüste;Oase;Meer|Insel|Welle;Kamel;Strand|Die Rettung mittendrin.
2|Buch;Kapitel;Theaterstück|Akt|Bühne;Autor;Vorhang|Ganzes und Abschnitt.
2|Pferd;Hengst;Schwein|Eber|Ferkel;Sau;Stier|Tier und männliches Tier.
2|Kuh;Kalb;Reh|Kitz|Hirsch;Fohlen;Geweih|Tier und Junges.
2|Wolf;Rudel;Fisch|Schwarm|Angel;Herde;Flosse|Tier und Gruppe.
2|Japan;Yen;USA|Dollar|Euro;Texas;Burger|Land und Währung.
2|Deutschland;Adler;Kanada|Ahornblatt|Bär;Hirsch;Eishockey|Land und Wappenzeichen.
2|Beethoven;Musik;Picasso|Malerei|Spanien;Theater;Pinsel|Künstler und Kunst.
2|Goethe;Faust;Shakespeare|Hamlet|London;Räuber;Reim|Dichter und Drama.
2|Raupe;Schmetterling;Kaulquappe|Frosch|Teich;Fisch;Libelle|Vorher und nachher.
2|Eis;Wasser;Wasser|Dampf|Schnee;Durst;Glas|Einmal kräftig erhitzt.
2|Sekunde;Minute;Minute|Stunde|Tag;Uhr;Zeiger|Immer mal sechzig.
2|3;9;5|25|10;15;20|Mal sich selbst.
2|4;12;7|21|14;15;28|Immer mal drei.
2|100;10;81|9|8;18;41|Die Wurzel daraus.
2|ABC;CBA;XYZ|ZYX|YXZ;WVU;XZY|Einmal umgedreht.
2|LAGER;REGAL;LEBEN|NEBEL|BELEN;LIEBE;NABEL|Rückwärts gelesen.
2|Fußball;Tor;Basketball|Korb|Netz;Dunk;Halle|Wo der Ball rein muss.
2|Fußball;90;Handball|60|40;45;120|Spielzeit in Minuten.
2|Schach;König;Bowling|Kegel|Kugel;Bahn;Schuhe|Was am Ende fällt.
2|Neffe;Onkel;Enkel|Opa|Bruder;Cousin;Vater|Familie, von unten nach oben.
2|Batman;Gotham;Superman|Metropolis|Krypton;New York;Umhang|Held und Stadt.
2|Asterix;Obelix;Tim|Struppi|Idefix;Tintin;Comic|Comicheld und Begleitung.
2|Harry Potter;Zauberstab;Luke Skywalker|Lichtschwert|Raumschiff;Besen;Darth Vader|Held und Waffe.
2|Mario;Klempner;Popeye|Seemann|Spinat;Koch;Boxer|Figur und Beruf.
2|Apfel;Kern;Kirsche|Stein|Stiel;Kuchen;Baum|Was in der Mitte steckt.
2|Kaffee;Koffein;Bier|Alkohol|Hefe;Schaum;Malz|Getränk und Wirkstoff.
2|Montag;Müde;Freitag|Feierlaune|Mittwoch;Steuer;Fisch|Tag und Gemütslage.
2|Hammer;Nagel;Schraubenzieher|Schraube|Dübel;Zange;Bohrer|Werkzeug und Gegenstück.
2|Mücke;Stich;Hund|Biss|Leine;Knochen;Korb|Womit man nach Hause kommt.
3|Celsius;0;Fahrenheit|32|100;0;212|Hier gefriert Wasser.
3|Gold;Au;Eisen|Fe|Ei;Es;Ir|Element und Kürzel.
3|Österreich;Wien;Australien|Canberra|Sydney;Melbourne;Perth|Land und Hauptstadt.
3|Zeus;Jupiter;Poseidon|Neptun|Mars;Pluto;Merkur|Griechischer und römischer Gott.
3|Herz;Kardiologe;Haut|Dermatologe|Urologe;Kosmetiker;Orthopäde|Organ und Facharzt.
3|Münze;Numismatik;Briefmarke|Philatelie|Post;Philosophie;Etymologie|Sammelstück und Sammelkunde.
3|Spinne;8;Biene|6|4;8;2|Zahl der Beine.
3|Dreieck;3;Würfel|12|6;8;4|Zahl der Kanten.
3|Geige;Streichen;Harfe|Zupfen|Blasen;Klopfen;Saite|Instrument und Spielweise.
3|Oper;Libretto;Film|Drehbuch|Leinwand;Regisseur;Popcorn|Werk und Textvorlage.
3|Rot;Grün;Blau|Orange|Lila;Gelb;Türkis|Die Farbe gegenüber im Farbkreis.
3|Optimist;Pessimist;Altruist|Egoist|Realist;Idealist;Tourist|Gegenteile.
3|Ebbe;Flut;Zenit|Nadir|Horizont;Mittag;Äquator|Gegenstücke.
3|Kolumbus;Amerika;Amundsen|Südpol|Nordpol;Australien;Mond|Wer zuerst da war. Zumindest laut Schulbuch.
3|Rakete;Startrampe;Baby|Kreißsaal|Kita;Wiege;Schnuller|Wo es losgeht.
2|Toast;Toaster;Pulli|Trockner|Schrank;Bügel;Schaf|Warm und etwas kleiner wieder raus.
1|Montagmorgen;Kaffee;Freitagabend|Bier|Wecker;Meeting;Tee|Uhrzeit und Getränk.
2|Baby;Windel;Bauarbeiter|Dixi-Klo|Helm;Bagger;Schaufel|Wohin im Notfall.
2|Elster;Diebstahl;Finanzamt|Steuern|Kaffee;Beamter;Briefkasten|Wer wie an dein Geld kommt.
2|Diät;Montag;Kündigung|Lottogewinn|Freitag;Chef;Vertrag|Wann es angeblich losgeht.`.split('\n').map(l=>{const [level,s,answer,wrong,why]=l.split('|');return {level:Number(level),s:s.split(';'),answer,wrong:wrong.split(';'),why};});
const analogies=()=>ANALOGIES.map(q=>({kind:'analog',level:q.level,cells:[...q.s,q.answer].map(text),hole:3,answer:text(q.answer),wrong:q.wrong.map(text),why:q.why}));

// ---------- Logik ----------
// Schwierigkeit | Aufgabe | Antwort | drei falsche | Erklärung
const LOGIC=`2|Alle Socken sind Hunde. Alle Hunde bellen.|Alle Socken bellen|Kein Hund ist eine Socke;Alles, was bellt, ist eine Socke;Manche Socken bellen nicht|Klingt dumm, ist aber sauber gefolgert.
1|Kein Schaf ist Beamter. Karl ist ein Schaf.|Karl ist kein Beamter|Karl ist Beamter;Alle Beamten heißen Karl;Karl ist kein Schaf|Karl hat trotzdem um 15 Uhr Feierabend.
1|Jochen ist größer als Uwe. Uwe ist größer als Ines. Wer ist am kleinsten?|Ines|Uwe;Jochen;Weiß man nicht|Jochen, Uwe, Ines: von groß nach klein.
2|Wenn es regnet, ist Joachim nass. Joachim ist trocken.|Es regnet nicht|Es regnet;Joachim duscht;Morgen regnet es|Bei Regen wäre er ja nass.
3|Wenn es regnet, ist Joachim nass. Joachim ist nass.|Es könnte regnen|Es regnet;Es regnet nicht;Joachim ist trocken|Vielleicht hat er auch nur geduscht. Wäre mal Zeit.
1|Ein Ei kocht fünf Minuten. Wie lange kochen fünf Eier in einem Topf?|5 Minuten|25 Minuten;1 Minute;10 Minuten|Sie kochen ja gleichzeitig.
3|Schläger und Ball kosten zusammen 1,10 Euro. Der Schläger kostet einen Euro mehr als der Ball. Was kostet der Ball?|5 Cent|10 Cent;1 Cent;15 Cent|1,05 Euro plus 5 Cent. Bei 10 Cent wären es 1,20 Euro.
3|Fünf Omas stricken in fünf Minuten fünf Socken. Wie lange brauchen 100 Omas für 100 Socken?|5 Minuten|100 Minuten;20 Minuten;1 Minute|Jede Oma braucht fünf Minuten für ihre Socke.
3|Seerosen verdoppeln sich jeden Tag. Nach 48 Tagen ist der See voll. Wann war er halb voll?|Nach 47 Tagen|Nach 24 Tagen;Nach 46 Tagen;Nach 36 Tagen|Einen Tag vorher war es die Hälfte.
2|Du überholst beim Rennen den Zweiten. Welcher Platz bist du jetzt?|Zweiter|Erster;Dritter;Letzter|Du hast nur seinen Platz übernommen.
2|Ein Bauer hat 17 Schafe. Alle bis auf neun büxen aus. Wie viele bleiben?|9|8;17;26|Alle bis auf neun. Steht doch da.
2|Annas Mutter hat vier Töchter: Nana, Nene, Nini und …?|Anna|Nono;Nunu;Nena|Es ist ja Annas Mutter.
2|Manche Monate haben 31 Tage, manche 30. Wie viele haben 28?|Alle zwölf|Einer;Vier;Keiner|28 Tage hat jeder, die meisten haben nur noch mehr.
2|Übermorgen ist Sonntag. Welcher Tag war gestern?|Donnerstag|Freitag;Mittwoch;Samstag|Heute ist Freitag.
2|Vorgestern war Dienstag. Welcher Tag ist morgen?|Freitag|Donnerstag;Samstag;Mittwoch|Heute ist Donnerstag.
3|Zwei Väter und zwei Söhne essen je ein Ei. Es fehlen aber nur drei Eier. Wie viele sitzen am Tisch?|3|4;2;6|Opa, Vater und Sohn.
3|Alle Dackel sind schlau. Uwe ist schlau.|Uwe könnte ein Dackel sein|Uwe ist ein Dackel;Uwe ist kein Dackel;Uwe ist dumm|Schlau dürfen auch andere sein.
2|Manche Pullis kratzen. Alles, was kratzt, nervt.|Manche Pullis nerven|Alle Pullis nerven;Kein Pulli nervt;Alles, was nervt, kratzt|Mindestens die, die kratzen.
3|Ein Backstein wiegt ein Kilo plus einen halben Backstein. Wie viel wiegt er?|2 Kilo|1,5 Kilo;1 Kilo;3 Kilo|Der halbe Stein wiegt das eine Kilo.
3|Im Dunkeln liegen zehn rote und zehn blaue Socken. Wie viele musst du greifen, um sicher ein gleiches Paar zu haben?|3|2;11;20|Bei drei Socken und zwei Farben sind zwei immer gleich.
3|Eine Schnecke klettert tags drei Meter hoch und rutscht nachts zwei runter. Am wievielten Tag ist sie aus dem Zehn-Meter-Brunnen raus?|Am 8. Tag|Am 10. Tag;Am 7. Tag;Am 9. Tag|Nach sieben Nächten sitzt sie auf sieben Metern. Drei drauf, fertig.
2|Karl ist älter als Olga. Olga ist älter als Kurt. Fritz ist älter als Karl. Wer ist am zweitältesten?|Karl|Fritz;Olga;Kurt|Fritz, Karl, Olga, Kurt.
3|Ein Pulli kostet 100 Euro. Er wird erst 20 Prozent teurer, dann 20 Prozent billiger. Was kostet er jetzt?|96 Euro|100 Euro;104 Euro;80 Euro|120 Euro minus 24 Euro.
2|Du hast drei Schnäpse und trinkst jede halbe Stunde einen, den ersten sofort. Wann kippst du den letzten?|Nach einer Stunde|Nach 1,5 Stunden;Nach 2 Stunden;Nach 30 Minuten|Sofort, nach einer halben und nach einer ganzen Stunde.
2|Zwei Maler streichen in zwei Stunden zwei Zäune. Wie viele Zäune schaffen vier Maler in vier Stunden?|8|4;6;16|Doppelt so viele Leute, doppelt so viel Zeit.
3|Eine Kirchturmuhr braucht für sechs Schläge fünf Sekunden. Wie lange braucht sie für zwölf?|11 Sekunden|10 Sekunden;12 Sekunden;6 Sekunden|Zwischen zwölf Schlägen liegen elf Pausen.
3|Opa ist 60, sein Enkel 10. In wie vielen Jahren ist Opa dreimal so alt wie der Enkel?|In 15 Jahren|In 20 Jahren;In 10 Jahren;In 25 Jahren|Dann sind sie 75 und 25.
3|Mutter und Kind sind zusammen 40. Die Mutter ist 30 Jahre älter. Wie alt ist das Kind?|5|10;8;15|35 plus 5.
3|Eine Pizza, drei gerade Schnitte, kein Verschieben. Wie viele Stücke sind höchstens drin?|7|6;8;9|Wenn sich die Schnitte nicht alle in einem Punkt treffen.
1|Alle Bürgermeister lügen. Detlef lügt nie.|Detlef ist kein Bürgermeister|Detlef ist Bürgermeister;Alle Detlefs lügen;Kein Bürgermeister lügt|Sonst müsste er ja lügen.
2|Familie Krause hat fünf Söhne. Jeder Sohn hat eine Schwester. Wie viele Kinder sind es mindestens?|6|10;5;11|Eine Schwester reicht für alle fünf.`.split('\n').map(l=>{const [level,text,answer,wrong,why]=l.split('|');return {level:Number(level),text,answer,wrong:wrong.split(';'),why};});
const logic=()=>LOGIC.map(q=>({kind:'logik',level:q.level,text:q.text,cells:[],hole:-1,answer:text(q.answer),wrong:q.wrong.map(text),why:q.why}));

// ---------- Lebenserfahrung ----------
// Schwierigkeit | Reihe | Antwort | drei falsche | Erklärung
const DAILY=`1|Ei;Raupe;Puppe|Schmetterling|Huhn;Biene;Kaulquappe|So wird aus einem Ei ein Falter.
1|Montag;Mittwoch;Freitag|Sonntag|Samstag;Donnerstag;Dienstag|Immer ein Tag übersprungen.
1|Januar;März;Mai|Juli|Juni;August;April|Immer ein Monat übersprungen.
2|Kohl;Schröder;Merkel;Scholz|Merz|Habeck;Söder;Lindner|Bundeskanzler, der Reihe nach.
1|Bier;Noch ein Bier;Wegbier;Döner|Kater|Yogakurs;Salat;Steuererklärung|Der klassische Freitagabend.
1|5 Min. später;10 Min. später;30 Min. später|Zug fällt aus|Pünktlich;Freigetränke;5 Min. zu früh|Deutsche Bahn. Man kennt es.
1|Nur mal gucken;Teelichter;Noch mehr Teelichter|Hotdog|Badehose;Steuerberater;Zugticket|Jeder Besuch im Möbelhaus endet gleich.
1|Wecker;Schlummern;Schlummern;Schlummern|Verschlafen|Joggen;Ausgeschlafen;Mittagspause|Nur noch fünf Minuten.
1|100 %;50 %;20 %;5 %|Akku leer|Akku voll;Neues Handy;Vollmond|Und das Ladekabel liegt zu Hause.
1|Hose runter;Hinsetzen;Handy raus|Beine taub|Siegerehrung;Elfmeter;Frühstück|Die klassische Klositzung.
1|Drücken Sie die 1;Drücken Sie die 2;Drücken Sie die 3|Warteschleife|Rückruf;Lösung;Mitarbeiter|Ihr Anruf ist uns wichtig.
2|Millimeter;Zentimeter;Dezimeter|Meter|Kilometer;Meile;Zoll|Immer mal zehn.
1|Kilobyte;Megabyte;Gigabyte|Terabyte|Petabyte;Bit;Exabyte|Immer die nächste Größe.
1|Solo;Duo;Trio;Quartett|Quintett|Sextett;Oktett;Septett|Immer einer mehr.
2|Merkur;Venus;Erde;Mars|Jupiter|Saturn;Neptun;Uranus|Die Planeten von der Sonne aus.
2|Regionalliga;3. Liga;2. Bundesliga|Bundesliga|Oberliga;Kreisliga;DFB-Pokal|So steigt man auf.
1|Achtelfinale;Viertelfinale;Halbfinale|Finale|Elfmeterschießen;Vorrunde;Rückspiel|Der Weg zum Pokal.
1|Daumen;Zeigefinger;Mittelfinger;Ringfinger|Kleiner Finger|Großer Zeh;Handgelenk;Ellenbogen|Einmal quer über die Hand.
1|Vorspeise;Hauptgang;Nachtisch|Rechnung|Frühstück;Speisekarte;Vorspeise|Und wer zahlt?
2|Weiß;Gelb;Orange;Grün;Blau;Braun|Schwarz|Rosa;Lila;Gold|Die Gürtel im Judo.
2|Rot;Rot-Gelb;Grün;Gelb|Rot|Blau;Rot-Gelb;Blinker|Eine Runde an der Ampel.
2|PlayStation 2;PlayStation 3;PlayStation 4|PlayStation 5|Xbox 5;Nintendo Switch;PlayStation 1|Immer eine Generation weiter.
2|iPhone 6;iPhone 7;iPhone 8|iPhone X|iPhone 9;iPhone 12;iPhone 5|Ein iPhone 9 gab es nie.
2|Windows XP;Windows Vista;Windows 7;Windows 8|Windows 10|Windows 9;Windows 98;Windows 11|Die 9 hat Microsoft einfach übersprungen.
2|Stein der Weisen;Kammer des Schreckens;Gefangener von Askaban|Feuerkelch|Orden des Phönix;Halbblutprinz;Heiligtümer des Todes|Harry Potter, Band eins bis vier.
2|Einrad;Fahrrad;Dreirad|Auto|Motorrad;Roller;Schlitten|Immer ein Rad mehr.
1|Dreieck;Viereck;Fünfeck|Sechseck|Kreis;Achteck;Würfel|Immer eine Ecke mehr.
2|Huhn;Hund;Käfer|Spinne|Schlange;Tausendfüßler;Katze|Zwei, vier, sechs, acht Beine.
1|1 Cent;2 Cent;5 Cent;10 Cent;20 Cent|50 Cent|25 Cent;30 Cent;40 Cent|Die Münzen im Portemonnaie.
1|5 Euro;10 Euro;20 Euro;50 Euro|100 Euro|75 Euro;60 Euro;80 Euro|Die Scheine, die man selten sieht.
3|London;Rio;Tokio;Paris|Los Angeles|Peking;Athen;Brisbane|Olympische Sommerspiele von 2012 bis 2028.
3|Italien;Spanien;Deutschland;Frankreich|Argentinien|Brasilien;England;Kroatien|Fußballweltmeister von 2006 bis 2022.
2|Anton;Berta;Cäsar;Dora|Emil|Friedrich;Ida;Gustav|Das alte Buchstabieralphabet.
2|Alpha;Bravo;Charlie;Delta|Echo|Foxtrot;Epsilon;Golf|Das Nato-Alphabet.
2|Alpha;Beta;Gamma|Delta|Omega;Epsilon;Sigma|Das griechische Alphabet.
3|Apfelbaum;Baumhaus;Haustür|Türschloss|Hausschuh;Apfelkuchen;Baumarkt|Jedes Wort beginnt mit dem Ende des letzten.
3|Fußball;Ballkleid;Kleiderschrank|Schrankwand|Fußmatte;Kleidergröße;Ballermann|Jedes Wort beginnt mit dem Ende des letzten.
3|Kuhmilch;Milchreis;Reiskorn|Kornfeld|Reisfeld;Milchzahn;Kuhglocke|Jedes Wort beginnt mit dem Ende des letzten.
3|Regenwurm;Wurmloch;Lochblech|Blechdose|Regenschirm;Lochkarte;Wurmkur|Jedes Wort beginnt mit dem Ende des letzten.
3|Ei;Eis;Reis;Preis|Preise|Greise;Eisbär;Kreise|Jedes Mal kommt ein Buchstabe dazu.
1|Affe;Bär;Chamäleon;Dachs|Esel|Fuchs;Hund;Giraffe|Tiere nach dem Alphabet.
3|Ei;Kuh;Hase;Tiger|Dackel|Giraffe;Pferd;Maus|Immer ein Buchstabe mehr.
2|Einhorn;Zweirad;Dreieck|Vierbeiner|Fünfkampf;Sechserpack;Achterbahn|Vorne wird gezählt.
1|Morgen;Mittag;Abend|Nacht|Vormittag;Gestern;Feierabend|Einmal durch den Tag.
2|Glumanda;Glutexo;Glurak|Schiggy|Pikachu;Bisasam;Turtok|Pokémon Nummer 4, 5, 6 und 7.
1|S;M;L;XL|XXL|XS;XXS;XM|Eine Nummer größer, bitte.
2|Sehr gut;Gut;Befriedigend;Ausreichend|Mangelhaft|Ungenügend;Geht so;Sitzen geblieben|Schulnoten von eins bis fünf.
2|Karo;Herz;Pik|Kreuz|Joker;Ass;Trumpf|Die Farben beim Skat, von unten nach oben.
3|Ein Paar;Zwei Paare;Drilling;Straße|Flush|Full House;Vierling;Royal Flush|Pokerblätter, jedes schlägt das davor.
3|Basel;Mannheim;Mainz;Köln|Düsseldorf|Straßburg;Koblenz;Konstanz|Den Rhein hinunter.
2|Berlin;Hamburg;München;Köln|Frankfurt|Leipzig;Bonn;Bremen|Die größten Städte Deutschlands.
1|Maus;Katze;Hund;Pferd|Elefant|Hamster;Huhn;Biene|Immer größer.
1|Sekunde;Minute;Stunde;Tag|Woche|Jahr;Monat;Jahrhundert|Immer die nächste Einheit.
1|Jahr;Jahrzehnt;Jahrhundert|Jahrtausend|Schaltjahr;Lichtjahr;Quartal|Immer mal zehn.
2|Million;Milliarde;Billion|Billiarde|Trillion;Zillion;Trilliarde|Immer mal tausend.
3|Silberne Hochzeit;Goldene Hochzeit;Diamantene Hochzeit|Eiserne Hochzeit|Papierhochzeit;Hölzerne Hochzeit;Rosenhochzeit|25, 50, 60 und 65 Jahre. Respekt.
3|Star Wars 4;Star Wars 5;Star Wars 6|Star Wars 1|Star Wars 7;Star Wars 3;Star Wars 2|In dieser Reihenfolge kamen sie ins Kino.
2|Vice City;San Andreas;GTA 4|GTA 5|GTA 3;GTA 2;Red Dead Redemption|Eine Reihe zum Autoklauen.
3|Roger Moore;Timothy Dalton;Pierce Brosnan|Daniel Craig|Sean Connery;George Lazenby;Idris Elba|Die Darsteller von James Bond.
2|Clinton;Bush;Obama;Trump|Biden|Harris;Reagan;Carter|Präsidenten der USA.
2|Johannes Paul II.;Benedikt XVI.;Franziskus|Leo XIV.|Pius XIII.;Franziskus II.;Johannes XXIV.|Die Päpste, der Reihe nach.
2|Karfreitag;Ostersonntag;Himmelfahrt|Pfingsten|Rosenmontag;Nikolaus;Reformationstag|Kirchliche Feiertage im Jahr.
1|Neujahr;Valentinstag;Ostern;Halloween|Weihnachten|Rosenmontag;Muttertag;Tag der Arbeit|Einmal durchs Jahr.
1|Rot;Orange;Gelb;Grün|Blau|Rosa;Violett;Braun|Der Regenbogen von außen nach innen.
3|Anna;Uhu;Lagerregal|Rentner|Kellner;Renate;Handwerker|Von vorne wie von hinten dasselbe.
3|Otto;Radar;Reittier|Kajak|Kanu;Paddel;Eule|Von vorne wie von hinten dasselbe.
3|Zweifel;Dreist;Klavier|Achtung|Gitarre;Vorsicht;Mutig|In jedem Wort steckt eine Zahl.
3|Traube;Most;Wein|Essig|Rosine;Bier;Wasser|Wenn man die Flasche offen stehen lässt.
1|Korn;Mehl;Teig|Brot|Butter;Ähre;Müsli|So wird gebacken.
1|Schaf;Wolle;Garn|Pulli|Ziege;Schere;Knopf|So entsteht hier übrigens das ganze Studio.
2|Kakaobohne;Kakaobutter;Schokolade|Hüftgold|Vanille;Kaffee;Karamell|Leider ja.
2|Flirten;Verlieben;Zusammenziehen;Heiraten|Steuerklasse 3|Erstes Date;Tinder;Nummer tauschen|Die Romantik ist nicht tot, sie spart nur Steuern.
1|Passwort;Passwort1;Passwort12|Passwort123|Passwort2;Hallo123;Passwort13|Und morgen ist das Konto weg.
1|Do;Re;Mi;Fa|So|La;Ti;Da|Die Tonleiter zum Singen.
2|Ganze;Halbe;Viertel;Achtel|Sechzehntel|Zehntel;Zwölftel;Drittel|Notenwerte, immer halbiert.
1|Kita;Schule;Ausbildung;Job|Rente|Einschulung;Abschlussball;Kindergeld|Und dazwischen ist man müde.
2|Gemüse;Obst;Salat|Pizza|Sport;Wasser;Vollkorn|Diätplan, Tag vier.
1|Ich schreib mal in die Gruppe;Wer kann wann?;Mir egal;Mir auch egal|Treffen fällt aus|Alle da;Pünktlich;Beschlossen|Jede Gruppe im Handy.`.split('\n').map(l=>{const [level,s,answer,wrong,why]=l.split('|');return {level:Number(level),s:s.split(';'),answer,wrong:wrong.split(';'),why};});
const daily=()=>DAILY.map(q=>({kind:'alltag',level:q.level,cells:[...q.s,q.answer].map(text),hole:q.s.length,answer:text(q.answer),wrong:q.wrong.map(text),why:q.why}));

// ---------- Ausreißer: Einer passt nicht ----------
const ODD=`1|Amsel;Drossel;Star;Fledermaus;Fink|Fledermaus|Die Fledermaus ist ein Säugetier.
2|Delfin;Wal;Hai;Robbe;Seekuh|Hai|Der Hai ist ein Fisch, der Rest sind Säugetiere.
3|Tomate;Gurke;Kürbis;Karotte;Aubergine|Karotte|Botanisch sind alle anderen Früchte. Die Karotte ist eine Wurzel.
2|Oslo;Hamburg;Stockholm;Kopenhagen;Helsinki|Hamburg|Alle anderen sind Hauptstädte.
3|Canberra;Wien;Ottawa;Sydney;Bern|Sydney|Australiens Hauptstadt ist Canberra.
1|Geige;Cello;Flöte;Harfe;Gitarre|Flöte|Die Flöte hat keine Saiten.
1|Merkur;Mond;Mars;Venus;Saturn|Mond|Der Mond ist kein Planet.
1|Skat;Poker;Mau-Mau;Schach;Uno|Schach|Schach spielt man ohne Karten.
2|Ameise;Biene;Käfer;Fliege;Spinne|Spinne|Die Spinne hat acht Beine und ist kein Insekt.
3|Banane;Gurke;Erdbeere;Kürbis;Wassermelone|Erdbeere|Botanisch sind alle Beeren. Nur die Erdbeere nicht.
2|2;3;5;9;11|9|9 ist keine Primzahl.
1|Elbe;Rhein;Bodensee;Donau;Main|Bodensee|Der Bodensee ist kein Fluss.
2|Eisbär;Koalabär;Braunbär;Grizzlybär;Schwarzbär|Koalabär|Der Koala ist ein Beuteltier.
2|Goethe;Schiller;Lessing;Kafka;Beethoven|Beethoven|Beethoven schrieb Noten.
1|Pils;Helles;Riesling;Kölsch;Alt|Riesling|Riesling ist Wein.
2|Butter;Quark;Margarine;Joghurt;Käse|Margarine|Margarine wird nicht aus Milch gemacht.
2|Kreis;Würfel;Quadrat;Dreieck;Raute|Würfel|Der Würfel ist nicht flach.
2|Pinguin;Strauß;Adler;Emu;Kiwi|Adler|Nur der Adler kann fliegen.
3|Zugspitze;Watzmann;Matterhorn;Brocken;Feldberg|Matterhorn|Das Matterhorn steht nicht in Deutschland.
1|Mario;Luigi;Sonic;Peach;Toad|Sonic|Sonic gehört zu Sega.
2|Anna;Otto;Peter;Hannah;Bob|Peter|Peter liest sich rückwärts anders.
1|Pizza;Lasagne;Döner;Spaghetti;Risotto|Döner|Der Döner kommt nicht aus Italien.
2|Porsche;BMW;Audi;Volvo;Opel|Volvo|Volvo kommt aus Schweden.
1|Hammer;Säge;Zange;Löffel;Feile|Löffel|Mit dem Löffel baut man kein Regal.`.split('\n').map(l=>{const [level,s,odd,why]=l.split('|');return {level:Number(level),s:s.split(';'),odd,why};});
function faults(numeric,lettered){
  const out=ODD.map(q=>({kind:'fehler',level:q.level,odd:true,cells:q.s.map(text),hole:q.s.indexOf(q.odd),answer:text(q.odd),fix:null,why:q.why}));
  // Nur Reihen mit einer Regel, die auch mit einem falschen Glied eindeutig bleibt.
  const steady=numeric.filter(q=>q.steps&&q.cells.length>=6&&/^(Immer \d+ (dazu|weniger)|Immer verdoppelt\.|Erst 1 dazu)/.test(q.why));
  steady.forEach((q,i)=>{const d=dice(i*3571+9),hole=2+d.n(q.cells.length-3),right=Number(q.cells[hole].t),off=d.pick(right>12?[1,2,-1,-2,10]:[1,2,-1]);if(right+off<=0)return;const cells=q.cells.map((c,n)=>n===hole?text(right+off):c);if(new Set(cells.map(key)).size<cells.length)return;out.push({kind:'fehler',level:Math.min(3,q.level+1),cells,hole,answer:cells[hole],fix:q.cells[hole],why:q.why});});
  lettered.filter(q=>/übersprungen/.test(q.why)).forEach((q,i)=>{const d=dice(i*2203+4),hole=1+d.n(4),right=q.cells[hole].t,bad=at(ABC.indexOf(right)+(d.n(2)?1:-1));out.push({kind:'fehler',level:2,cells:q.cells.map((c,n)=>n===hole?text(bad):c),hole,answer:text(bad),fix:q.cells[hole],why:q.why});});
  // Vier Drehungen einer Figur und ein Spiegelbild.
  for(let i=0;i<30;i++){const d=dice(i*42043+6),c=d.n(4),{own,mirror}=figure(d,[4,5,5,6][i%4]),hole=d.n(5),bad={f:d.pick(mirror),c},cells=d.mix(own).map(f=>({f,c}));cells.splice(hole,0,bad);out.push({kind:'fehler',level:3,odd:true,cells,hole,answer:bad,fix:null,why:'Die Figur ist gespiegelt, alle anderen sind nur gedreht.'});}
  // Bilder: zwei Farben im Wechsel oder eine gleichmäßige Drehung.
  for(let i=0,n=0;n<44;i++){
    const d=dice(i*8887+21),turn=i%3===0,s=d.pick(turn?LOPSIDED:SHAPES),[a,b,c]=d.mix([0,1,2,3]),forms=d.mix(SHAPES.filter(x=>x!==s)),k=d.pick([45,90,-90]),two=i%3===1;
    const row=range(turn?7:8).map(x=>turn?cell({s,c:a,r:x*k}):cell({s:two&&x%2?forms[0]:s,c:two?a:[a,b][x%2],z:!two&&i%2?x%2:0})),hole=1+d.n(row.length-2),good=row[hole],bad=turn?cell({...good,r:good.r+d.pick([90,180,270])}):two?{...good,s:forms[1]}:{...good,c:d.n(2)?c:[a,b][(hole+1)%2]};
    out.push({kind:'fehler',level:turn?3:two?1:2,cells:row.map((x,y)=>y===hole?bad:x),hole,answer:bad,fix:good,why:turn?`Alle drehen sich jedes Mal um ${Math.abs(k)} Grad ${k>0?'nach rechts':'nach links'}.`:two?'Zwei Motive im Wechsel.':`Farben im Wechsel: ${COLORS[a]} und ${COLORS[b]}.`});n++;
  }
  return out;
}
const PROMPT={zahl:'Welche Zahl fehlt?',buch:'Was gehört in die Lücke?',bild:'Was kommt als Nächstes?',feld:'Was gehört unten rechts hin?',dreh:'Welche Figur ist dieselbe, nur gedreht?',analog:'Was passt in die Lücke?',alltag:'Wie geht es weiter?'};
const promptOf=q=>q.kind==='logik'?/\?$/.test(q.text)?'Erst denken, dann drücken!':'Was stimmt dann auf jeden Fall?':q.kind==='fehler'?q.odd?'Was passt nicht dazu?':q.cells[0].t?/\d/.test(q.cells[0].t)?'Welche Zahl ist falsch?':'Welcher Buchstabe ist falsch?':'Welches Bild stört das Muster?':PROMPT[q.kind];
const digits=numbers(),script=letters();
const count={},questions=[...digits,...script,...pictures(),...rotations(),...grids(),...analogies(),...logic(),...daily(),...faults(digits,script)].map(q=>{const n=count[q.kind]=(count[q.kind]??-1)+1;return {id:`iq-${q.kind}-${n}`,type:'iq',category:'IQ-Test',prompt:promptOf(q),themes,...q};});
module.exports={questions,NAMES,SHAPES,key};
