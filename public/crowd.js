'use strict';
/* A fictional heckling audience. Comments are never based on personal traits,
   only the current match, an entered display name, and estimating performance. */
const Crowd=(()=>{
  const lines={
    disaster:[
      '{name}, was zum Fick war das für eine Schätzung?!','{name}, du absolute Zahlen-Nulpe!',
      'Hat jemand {name} erklärt, wie Zahlen funktionieren?','{name}, du mathematischer Totalschaden!',
      '{name}, das war nicht knapp daneben, das war komplett beschissen.','{name}, du hast gerade den Taschenrechner beleidigt.',
      'Wer hat {name} aus dem Tutorial gelassen?','{name}, das war eine gottlose Schätzung!',
      '{name}, du Vollpfosten, das war nicht mal ungefähr!','Selbst die Deko hat besser geschätzt als {name}!',
      '{name}, du hast den Wert mit Anlauf verfehlt.','Ein Hoch auf {name}, den Endgegner der Maßeinheit!',
      '{name}, du Zahlenclown, setz dich wieder hin!','{name}, der Tipp gehört in den Papierkorb.',
      'Was eine Scheißantwort, {name}!','{name}, hast du vor der Runde die Augen zugemacht?',
      '{name}, du hast mehr Selbstvertrauen als Ahnung.','{name}, schätz nächstes Mal mit dem Kopf, nicht mit dem Ellenbogen.',
      'Der Tipp von {name} ist offiziell Kunst. Abstrakte Kunst.','{name}, du absolute Schätzkatastrophe!'
    ],
    bad:[
      '{name}, war das dein Ernst?','{name}, wir verklagen dich wegen Zahlenmisshandlung.',
      '{name}, dein Tipp war ja komplett für die Tonne.','Hast du Lack gesoffen, {name}?',
      '{name}, ein bisschen näher wäre schon geil gewesen.','{name}, du hast wenigstens Mut zum Quatsch.',
      '{name}, das war Kreisklasse.','{name}, den Tipp bitte aus dem Protokoll streichen.',
      '{name}, dafür kriegst du einen symbolischen Klaps auf den Taschenrechner.','{name}, der Wert war da drüben, Kollege!',
      '{name}, du bist heute gefährlich optimistisch.','{name}, das Publikum beantragt Nachhilfe.'
    ],
    missed:[
      '{name}, PENN NICHT EIN!','{name}, wir bezahlen hier keine Schweigeminuten!',
      '{name}, sogar meine Oma hätte inzwischen eine Zahl eingetippt.','{name}, der Taschenrechner hatte auch keine Antwort, was?',
      '{name}, dachte du bist hier zum Spielen, nicht zum Chillen!','{name}, du Schlafmütze!',
      'Hat jemand bei {name} den Stecker gezogen?','{name}, Tipp abgeben wäre ein stabiler erster Schritt.',
      '{name}, das ist eine Gameshow und kein Meditationskurs.','{name}, wir haben leider keine Geduld im Budget.'
    ],
    exact:[
      'HEILIGE SCHEISSE, {name}!','{name}, du Maschine!','{name}, absolut krank getroffen!',
      'LASS DIE WAAGE IN RUHE, {name}!','{name} ist der Endgegner!','{name}, der hat doch heimlich studiert!',
      'BÜHNE FREI FÜR {name}!','{name}, bitte einmal die ganze Redaktion übernehmen.',
      'Was ein Brett, {name}!','Gebt {name} den Pokal, sofort!'
    ],
    close:[
      '{name}, richtig stabil!','Der sitzt, {name}!','{name}, respektabel!','{name}, ganz großes Kino.',
      'Der kann ja doch was, {name}!','{name}, wir verneigen uns.','APPLAUS FÜR {name}!',
      'Okay, {name}, das war tatsächlich gut.','{name}, auf einmal wird hier professionell geschätzt!'
    ],
    normal:[
      '{name}, wenigstens einer kann hier schätzen.','Punkt ist Punkt, {name}. Auch wenn es hässlich war.',
      '{name}, nimm den Punkt und stell keine Fragen.','{name}, knapp genug für die Kreisliga!',
      'Das Publikum hat schon bessere Zahlen gesehen, {name}.','{name}, der Bauch hat abgeliefert.'
    ],
    thinking:[
      'Nicht denken, schätzen!','WER ZÖGERT, VERLIERT!','Keine Doktorarbeit draus machen!',
      'Kann hier jemand rechnen?!','Die Redaktion ist auch gespannt.','DAS IST KEIN MATHE-ABI!',
      'Nicht googeln, ihr Schätzbetrüger!','Bauchgefühl, Leute. Bauchgefühl!','EINFACH EINE ZAHL!',
      'Traut euch, ihr Zahlen-Clowns!','Wir wollen Action, keinen Bildschirm zum Einschlafen.',
      'Die Werbepause naht, Leute!'
    ],
    slow:[
      '{name}, was dauert da so lange?','{name}, wach werden, du Trantüte!','{name}, JETZT MAL HINMACHEN!',
      '{name}, dein Gegner ist schon fertig!','{name}, braucht ihr da hinten noch WLAN?',
      '{name}, du bist nicht im Mathematik-Olympia.','{name}, die Uhr ist leider nicht käuflich.',
      '{name}, nicht noch einen Kaffee kochen!','{name}, du bist schon in Runde zwei, oder was?'
    ],
    locked:[
      '{name} hat sich getraut!','MUTIG, {name}! Mal sehen, ob das peinlich wird.',
      'Der Tipp von {name} ist drin. Jetzt nicht heulen.','{name} hat eingeloggt. Das Publikum zittert.',
      '{name}, endlich mal jemand mit Eiern!','{name}, wir hoffen, du weißt, was du tust.',
      'Tipp steht. {name}, beten hilft jetzt auch nicht mehr.','{name} hat eine Zahl gefunden!'
    ],
    last:[
      'ZEIT! ZEIT! ZEIT!','LOS JETZT, IHR NASEN!','FÜNF SEKUNDEN!','LETZTE CHANCE!',
      'DIE UHR RENNT!','DIE REDAKTION WIRD NERVÖS!','REIN MIT DEM TIPP!','JETZT ODER NIE!'
    ],
    tie:['GLEICHSTAND! Nochmal!','Ihr zwei seid gleich gefährlich.','Revanche, Revanche!','Wer hat euch beiden dieselbe Zahl gegeben?'],
    empty:['BUH! NICHT MAL EINE ZAHL!','Ihr zwei habt das Konzept nicht verstanden.','Das Publikum möchte sein Geld zurück.','Zwei Leute, null Tipps. Großartig.'],
    final:['{name}, WAS EINE LEGENDE!','{name} ist heute der Schätz-Gott!','POKAL FÜR {name}!','{name}, die Tribüne ist außer sich!','{name} hat das Duell komplett gekocht!']
  };
  function hash(x){let h=2166136261;for(const c of String(x)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;}
  function pick(type,seed,name='ihr zwei'){const arr=lines[type]||lines.thinking;return arr[hash(seed)%arr.length].replaceAll('{name}',String(name).slice(0,20));}
  function seed(s,event){return s.code+':'+s.round+':'+event;}
  function verdict(r,s){
    if(r.type==='sort'){
      const ranked=r.entries.filter(e=>e.guess!==null).sort((a,b)=>a.error-b.error),best=ranked[0],worst=ranked.at(-1),n=seed(s,'sort');
      if(!best)return{kind:'boo',line:'Fünf Karten. Zwei Spieler. Kein Tipp. Respekt.',crowd:'IHR HATTET NUR EINE AUFGABE!',crowdType:'boo'};
      if(ranked.length!==2){const missed=r.entries.find(e=>e.guess===null);return{kind:'boo',line:missed.name+', die Karten mussten sortiert werden, nicht meditiert.',crowd:pick('missed',n,missed.name),crowdType:'boo'};}
      if(best.error===0){const lines=['{name}, fünf von fünf! SOR-TIER-GOTT!','{name}, so wird der Laden geführt!','{name}, das war sauberer als mein Kleiderschrank!'];return{kind:'clap',line:best.name+', perfekte Reihenfolge!',crowd:lines[hash(n)%lines.length].replace('{name}',best.name),crowdType:'clap'};}
      if(r.entries.every(e=>e.won))return{kind:'gasp',line:'Gleichstand! Beide haben gleich viele richtige Paare.',crowd:pick('tie',n),crowdType:'gasp'};
      if(worst.error>=7){const lines=['{name}, hast du ernsthaft rückwärts sortiert?','{name}, fünf Karten und du produzierst Sondermüll.','{name}, dein Ordnungssystem ist ein Verbrechen!','{name}, die Karten waren nicht zum Mischen gedacht, du Vogel.','{name}, DU hast das Chaos erfunden.'];return{kind:'boo',line:worst.name+', Ordnung war heute offenbar nicht deine Stärke.',crowd:lines[hash(n)%lines.length].replace('{name}',worst.name),crowdType:'boo'};}
      if(best.error<=2)return{kind:'clap',line:best.name+', fast perfekt! Das Studio feiert dich.',crowd:pick('close',n,best.name),crowdType:'clap'};
      return{kind:'gasp',line:best.name+', du hast das bessere Händchen bewiesen.',crowd:pick('normal',n,best.name),crowdType:'gasp'};
    }
    if(r.type==='map'){
      const ranked=r.entries.filter(e=>e.guess!==null).sort((a,b)=>a.error-b.error),best=ranked[0],worst=ranked.at(-1),n=seed(s,'geo');
      if(!best)return{kind:'boo',line:'Ihr zwei, selbst der Atlas schämt sich.',crowd:'NICHT MAL EIN PIN! BUUUH!',crowdType:'boo'};
      if(ranked.length!==2){const missed=r.entries.find(e=>e.guess===null);return{kind:'boo',line:missed.name+', auf welcher Weltkarte warst du unterwegs?',crowd:pick('missed',n,missed.name),crowdType:'boo'};}
      const scale={germany:120,europe:500,world:2000}[r.region]||1000;
      if(r.entries.every(e=>e.won))return{kind:'gasp',line:'Beide praktisch gleich weit daneben. Das muss man auch erst schaffen.',crowd:pick('tie',n),crowdType:'gasp'};
      if(worst.error>scale){const roasts=['{name}, hast du die Karte auf dem Kopf gehalten?','{name}, dein Navi hat gerade gekündigt!','{name}, das war Geografie mit verbundenen Augen.','{name}, deine Erdumrundung macht uns fertig!','{name}, sechs setzen, ab in den Erdkundeunterricht!','{name}, Google Maps weint gerade.','{name}, das ist nicht mal die richtige Postleitzahl, du Vogel.'];return{kind:'boo',line:worst.name+', du hast gerade eine ziemlich lange Anreise geplant.',crowd:roasts[hash(n)%roasts.length].replace('{name}',worst.name),crowdType:'boo'};}
      if(best.error<scale*.1)return{kind:'clap',line:best.name+', das ist beeindruckend nah dran!',crowd:pick('close',n,best.name),crowdType:'clap'};
      return{kind:'gasp',line:best.name+', du hast heute den besseren Orientierungssinn!',crowd:pick('normal',n,best.name),crowdType:'gasp'};
    }
    const scored=r.entries.filter(e=>e.guess!==null).sort((a,b)=>a.error-b.error),best=scored[0],worst=scored.at(-1),missed=r.entries.filter(e=>e.guess===null),n=seed(s,'verdict'),ratio=e=>e.error/Math.max(r.answer,1e-12);
    if(!best)return{kind:'boo',line:'Ihr zwei, das ist eine Schätzshow, kein betreutes Schweigen.',crowd:pick('empty',n),crowdType:'boo'};
    if(missed.length)return{kind:'boo',line:missed[0].name+', die Zeit ist um. Dein Tipp war offenbar in der Werbepause.',crowd:pick('missed',n,missed[0].name),crowdType:'boo'};
    if(best.error===0)return{kind:'clap',line:best.name+', Volltreffer. Das Studio explodiert!',crowd:ratio(worst)>=.85?pick('disaster',n,worst.name):pick('exact',n,best.name),crowdType:ratio(worst)>=.85?'boo':'clap'};
    if(r.entries.every(e=>e.won)&&ratio(best)<.85)return{kind:'gasp',line:'Gleichstand! Ihr habt euch doch abgesprochen.',crowd:pick('tie',n),crowdType:'gasp'};
    if(ratio(worst)>=.85)return{kind:'boo',line:worst.name+', die korrekte Antwort ist da drüben. Die Physik legt kurz eine Pause ein.',crowd:pick(ratio(worst)>=2?'disaster':'bad',n,worst.name),crowdType:'boo'};
    if(ratio(best)<=.08)return{kind:'clap',line:best.name+', das ist nicht mehr raten, das ist Handwerk.',crowd:pick('close',n,best.name),crowdType:'clap'};
    return{kind:'gasp',line:best.name+', der bessere Bauch gewinnt diese Runde.',crowd:pick(ratio(worst)>=.4?'bad':'normal',n,ratio(worst)>=.4?worst.name:best.name),crowdType:ratio(worst)>=.4?'boo':'gasp'};
  }
  function timeComment(s,seconds){
    const waiting=s.players.filter(p=>!p.locked);if(!waiting.length)return null;
    if(seconds===5)return{line:pick('last',seed(s,seconds)),kind:'urgent'};
    if([45,28,12].includes(seconds)){const single=waiting.length===1;return{line:pick(single?'slow':'thinking',seed(s,seconds),waiting[0].name),kind:seconds===12?'urgent':'talk'};}
    return null;
  }
  return{pick,seed,verdict,timeComment,count:Object.values(lines).flat().length};
})();
