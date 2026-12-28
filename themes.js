'use strict';
/* Die Kategorien aus der Lobby. Eine Frage darf in mehreren stecken. */
const THEMES={wissen:'Allgemeinwissen',de:'Deutschland',pop:'Pop-Kultur',stream:'Streaming',serien:'Serien',filme:'Filme',gaming:'Gaming',sport:'Sport',natur:'Naturwissenschaften',zeitgeschehen:'Zeitgeschehen',zehner:'2010er'};
const ids=(theme,list)=>list.map(id=>[id,theme]);
const in2010s=year=>year>=2010&&year<=2019;
const scienceEstimates=new Set(['Tierwelt','Tiergrößen & Gewichte','Weltraum']);
const withThemes=(themes,extra)=>[...new Set([...themes,...extra])];
/* Ältere Fragen haben keine Kategorie dabei und werden hier einsortiert. Alles Übrige ist Allgemeinwissen. */
const ESTIMATE=new Map([...ids('filme',[139,140,145,146,157,425,426]),...ids('serien',[141,142,143,144]),...ids('gaming',[84,87,95,120,121,122,124,136,147,148,149,150,151,152,153,155,156,207,316,317,318]),...ids('pop',[137,138,154,159,160,353,364,418,419,420,421,422,423,424,427]),...ids('sport',[354]),...ids('de',[21,22,23,24,25,40,199,200,201,270,271,272,273,275,276,287,291,292])]);
const forEstimate=q=>[ESTIMATE.get(q.id)||(q.category==='Sport & Spiele'?'sport':'wissen')];
const estimateThemes=q=>{
  const extra=[];
  if(scienceEstimates.has(q.category))extra.push('natur');
  if(q.unit==='Jahr'&&in2010s(q.answer))extra.push('zehner');
  return withThemes(q.themes||forEstimate(q),extra);
};
const PRICE=new Map([...ids('gaming',[4,8,9,10,11,12,13,14,15,16,17,18,21,60,66,67,68,69]),...ids('stream',[64,65]),...ids('de',[30,48,49,50,59]),...ids('sport',[40,54,55]),...ids('pop',[0,1,7,19,23,25,57,58,62,63])]);
const TIME=new Map([...ids('pop',[18,19,27,39,43,48,49,64]),...ids('de',[25,37,41,57,58,61]),...ids('sport',[30,66])]);TIME.set(40,['de','sport']);TIME.set(67,['de','sport']);TIME.set(80,'stream');TIME.set(81,'sport');
const byNumber=(map,id)=>[map.get(Number(String(id).split('-').at(-1)))||'wissen'].flat();
const forPrice=q=>withThemes(byNumber(PRICE,q.id),/\b201\d\b/.test(q.desc)?['zehner']:[]);
const legacyScienceTime=new Set(['time-9','time-20','time-33','time-44','time-46','time-47','time-51','time-52','time-53','time-55','time-56','time-59','time-60','time-68','time-69','time-70','time-73','time-74','time-76','time-77','time-79']);
const legacyNewsTime=new Set(['time-63','time-65','time-71','time-72','time-74']);
const forTime=q=>{
  const extra=[];
  if(legacyScienceTime.has(q.id))extra.push('natur');
  if(legacyNewsTime.has(q.id))extra.push('zeitgeschehen');
  if(in2010s(q.answer))extra.push('zehner');
  return withThemes(q.themes||byNumber(TIME,q.id),extra);
};
const WORDS=[
  [/Signal Iduna/,['sport','de']],[/Golfplatz|Netz und sechs|olympische Logo|Fußballmannschaft|Fußballspiel/,['sport']],
  [/höchste Berg Deutsch|Binnensee|Sylt|Berliner Mauer|Vorwahl|Brandenburger|Skatblatt/,['de']],
  [/SpongeBob|Simpson/,['serien']],[/Harry Potter|Gryffindor|Dschungelbuch|Terminator|Han Solo|Drachenzähmen|Eiskönigin|Bruce Wayne|Peter Parker|Batman/,['filme']],
  [/Pokémon|Klempner|Creeper/,['gaming']],[/Queen|ABBA|Paulchen|Tim und Struppi/,['pop']],
];
const forBuzzer=q=>WORDS.find(([re])=>re.test(q.prompt))?.[1]||['wissen'];
const NAMES={'Bundesländer':['de'],'Bundeskanzler':['de'],'Städte mit mehr als 400.000 Einwohnern':['de'],'Weltmeister im Fußball':['sport'],'Sportarten bei Olympischen Sommerspielen':['sport'],'Pokémon der ersten Generation':['gaming'],'Marvel-Helden':['filme'],'Harry-Potter-Figuren':['filme'],'Brettspiele':['pop']};
const forName=q=>NAMES[q.title]||['wissen'];
const scienceLists=new Set(['Planeten','Chemische Elemente','Chemische Elemente mit einem Buchstaben','Elemente eins bis dreißig','Elemente einunddreißig bis sechzig','Teile des menschlichen Arms und Schultergürtels','Eruptiv-, Sediment- und Umwandlungsgesteine','Messier-Objekte mit gebräuchlichen Eigennamen','Skelett des menschlichen Fußes','Abgeleitete Einheiten mit SI-Sondernamen']);
const newsLists=new Set(['EU-Länder','Amtssprachen der Europäischen Union','Gastgeberstädte der Fußball-EM 2024','Teilnehmer der Frauen-Fußball-WM 2023']);
const nameThemes=q=>withThemes(q.themes||forName(q),scienceLists.has(q.title)?['natur']:newsLists.has(q.title)?['zeitgeschehen']:q.title==='Weltmeister-Kader von 2014'?['zehner']:[]);
const GERMAN=/Brandenburger Tor|Neuschwanstein|Kölner Dom|Reichstag|Fernsehturm|Elbphilharmonie|Goethe|Schiller|Luther|Bach$|Friedrich der|Kant|Dürer|Döner|Brezel|Currywurst|Gartenzwerg|Nebelmeer|Feldhase|Beethoven/;
const forPicture=q=>q.kind==='own'?Object.keys(THEMES):GERMAN.test(q.answer)?['de','wissen']:['wissen'];
const LIARS=['de','wissen','sport','wissen','wissen','wissen','wissen','filme','wissen','wissen','wissen','pop','filme','gaming','wissen','wissen','wissen','sport','pop','wissen','pop','de','wissen',['sport','de'],'wissen','wissen','de','wissen','wissen','wissen','wissen','pop','de'];
const forLiar=i=>[LIARS[i]||'wissen'].flat();
const SORTS={'sports-length':['sport'],'pop-history':['pop']};
const forSort=group=>SORTS[group]||['wissen'];
const valid=list=>{const all=Object.keys(THEMES),set=Array.isArray(list)?all.filter(t=>list.includes(t)):[];return set.length?set:all;};
module.exports={THEMES,valid,estimateThemes,forPrice,forTime,forBuzzer,nameThemes,forPicture,forLiar,forSort};
