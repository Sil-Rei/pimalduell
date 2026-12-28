const themes=Object.keys(require('./themes').THEMES);
const standard=[
'Der kleine Fuchs schläft unter der alten Brücke.',
'Warum trägt der Moderator heute zwei verschiedene Schuhe?',
'Der letzte Bus fährt pünktlich um Mitternacht.',
'Beim Aufräumen fand ich drei verlorene Socken.',
'Niemand weiß, wem die gelbe Jacke gehört.',
'Ich hoffe, dass du den Schlüssel noch hast.',
'Das Publikum klatscht, obwohl der Vorhang schon fällt.',
'Seit gestern steht ein Kühlschrank auf der Bühne.',
'Der Schiedsrichter übersah den entscheidenden Fehler.',
'Im Großen und Ganzen war der Abend ziemlich ruhig.',
'Die Katze ließ sich das Frühstück schmecken.',
'Wer hat eigentlich die Fernbedienung versteckt?',
'Der Wecker klingelte zum dritten Mal.',
'Während es draußen regnete, strickte Oma einen Schal.',
'Wir müssen uns beeilen, sonst verpassen wir den Zug.',
'Das größte Stück Kuchen gehört der Gewinnerin.',
'Zum Glück blieb der Bildschirm diesmal ganz.',
'Der Zuschauer rechts hinten jongliert mit Klopapier.',
'Nach dem Essen gingen wir gemeinsam spazieren.',
'Es ist schwieriger, als ich gedacht hatte.',
'Meine Schwester vergisst ständig ihr Passwort.',
'Plötzlich wurde es im ganzen Studio still.',
'Die nächste Runde beginnt in wenigen Sekunden.',
'Wieso liegt ein nasser Schwamm auf meinem Stuhl?',
'Der erste Versuch ging gründlich daneben.',
'Ein Eichhörnchen versteckte seine Nüsse im Garten.',
'Das schönste Geschenk war ein selbst gemachter Schal.',
'Der Kaffee schmeckt heute außergewöhnlich gut.',
'Ich weiß nicht, ob die Antwort stimmt.',
'Die Zuschauer hielten für einen Augenblick den Atem an.',
'Wer zuletzt lacht, hat den Witz zu spät verstanden.',
'Der Papierflieger landete mitten im Kartoffelsalat.'
].concat(require('./dictation-extra-questions')).map(answer => ({answer, difficulty:'standard'}));
const dictation=[...standard,...require('./dictation-hard-questions'),...require('./dictation-duell-questions'),...require('./dictation-round2-questions')].map(({answer,difficulty},i)=>({
 type:'dictation',id:'satz-'+i,answer,difficulty,themes,prompt:'Schreibe den gehörten Satz auf.',category:'Diktat'
}));
const arcade=Array.from({length:64},(_,i)=>({type:'arcade',id:'lauf-'+i,seed:i+1,themes,answer:1200,prompt:'Wollflucht · Strecke '+(i+1),category:'Gametime'}));
const clean=s=>s.normalize('NFC').trim().replace(/\s+/gu,' ');
function compareDictation(guess, answer) {
 const typed=[...guess], expected=[...answer];
 const grid=Array.from({length:typed.length+1},(_,i)=>[i]);
 grid[0]=Array.from({length:expected.length+1},(_,i)=>i);
 for(let i=1;i<=typed.length;i++){
  for(let j=1;j<=expected.length;j++){
   grid[i][j]=Math.min(grid[i-1][j]+1,grid[i][j-1]+1,
    grid[i-1][j-1]+Number(typed[i-1]!==expected[j-1]));
  }
 }

 // Follow the same minimum-cost path used for scoring so the highlights and
 // the awarded error count always agree.
 const steps=[];
 let i=typed.length,j=expected.length;
 while(i||j){
  const symbol=typed[i-1], target=expected[j-1];
  if(i&&j&&grid[i][j]===grid[i-1][j-1]+Number(symbol!==target)){
   steps.push({kind:symbol===target?'correct':'wrong',typed:symbol,expected:target});
   i--;
   j--;
  }else if(j&&grid[i][j]===grid[i][j-1]+1){
   steps.push({kind:'missing',typed:'',expected:target});
   j--;
  }else{
   steps.push({kind:'extra',typed:symbol,expected:''});
   i--;
  }
 }
 const edits=[];
 for(const step of steps.reverse()){
  const last=edits.at(-1);
  if(last?.kind===step.kind){
   last.typed+=step.typed;
   last.expected+=step.expected;
  }else edits.push(step);
 }
 return {error:grid[typed.length][expected.length],edits};
}
module.exports={dictation,arcade,clean,compareDictation};
