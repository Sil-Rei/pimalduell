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
const dictation=[...standard,...require('./dictation-hard-questions')].map(({answer,difficulty},i)=>({
 type:'dictation',id:'satz-'+i,answer,difficulty,themes,prompt:'Schreibe den gehörten Satz auf.',category:'Diktat'
}));
const arcade=Array.from({length:64},(_,i)=>({type:'arcade',id:'lauf-'+i,seed:i+1,themes,answer:1200,prompt:'Wollflucht · Strecke '+(i+1),category:'Gametime'}));
const clean=s=>s.normalize('NFC').trim().replace(/\s+/gu,' ');
function distance(a,b){
 let row=Array.from({length:b.length+1},(_,i)=>i);
 for(const c of a){
  const next=[row[0]+1];
  for(let i=0;i<b.length;i++)next.push(Math.min(next[i]+1,row[i+1]+1,row[i]+Number(c!==b[i])));
  row=next;
 }
 return row[b.length];
}
module.exports={dictation,arcade,clean,distance};
