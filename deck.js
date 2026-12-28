'use strict';
/* Der Kartenstapel: Hier liegen alle Fragen nach Spiel und Kategorie sortiert, und hier wird gemischt. */
const crypto=require('node:crypto');
const allQuestions=require('./questions'),geo=require('./geo-questions'),sorting=require('./sort-questions'),timeline=require('./time-questions'),prices=require('./price-questions'),pictures=require('./picture-questions');
const people=require('./people-questions'),{buzzer,names}=require('./desk-questions'),{topics}=require('./liar-questions'),desk=require('./desk-games'),{plates,flags}=require('./sign-questions'),eye=require('./eye-questions');
const {THEMES,forEstimate,forPrice,forTime,forPicture}=require('./themes');
// Rechen-, Umrechnungs- und Dichteaufgaben. Sie bleiben in der Liste, damit die Nummern stimmen, werden aber nie gespielt.
const derived=new Set([58,69,79,85,86,93,96,99,100,101,102,103,104,106,107,109,111,112,113,114,115,116,118,125,126,128,130,131,132,134,158,168,174,175,194,198,213,216,217,218,222,223,224,225,227,228,229,231,313,322,323,324,325,365,377,385,386,387,389,390,391,392,393,394,395,396,397,398,400,411,414,428,451,535,536,537,538,539,540,541,542,545,546,550,551,557]);
const eligible=q=>Boolean(q.imageTitle)&&!derived.has(q.id)&&q.category!=='Kuriose Weltrekorde'&&!/guinness|weltrekord|rekordversuch|rekordfahrt|hochsprung-rekord|robert wadlow|chir[oó]n-prototyp/i.test(q.prompt);
const themed=(list,of)=>list.map(q=>({...q,themes:of(q)}));
const bank=[...themed(allQuestions.filter(eligible),forEstimate),...require('./estimate-extra-questions')];
const measurement=q=>/^(?:Tonnen|kg|Gramm|Meter|cm|mm|km|km²|m²|m³|Liter|ml|Zoll|Yards|Millionen km|Erdmassen)$/i.test(q.unit);
const kind=q=>q.unit==='km/h'||q.category==='Geschwindigkeit'?'speed':measurement(q)?'physical':'other';

/* need: so viele Fragen muss man gewinnen. max: danach entscheidet die Führung. extra: Fragen fürs Stechen bei Gleichstand.
   Buzzer und Bilderrätsel zählen ihre Fragen selbst (single), weil dort alles an einem Stück läuft. */
const BEST={need:3,max:5,extra:2};
const SHORT={need:2,max:3,extra:1};
const RULES={estimate:BEST,price:BEST,time:BEST,map:BEST,plate:BEST,flag:BEST,sort:BEST,eye:BEST,liar:SHORT,name:SHORT,bid:SHORT,buzzer:{...BEST,single:true},picture:{...BEST,single:true},who:{...BEST,single:true}};
const GAMES=Object.keys(RULES);
const drawn=type=>{const r=RULES[type];return r.max+r.extra+(type==='picture'||type==='who'?desk.SPARE:0);};
const groupOf={estimate:q=>q.category,price:q=>q.unit,time:q=>Math.floor((q.answer-1820)/35),map:q=>q.region,plate:q=>q.topic,flag:q=>q.region,eye:q=>q.kind,sort:q=>q.group,picture:q=>q.kind,who:q=>q.hint};
const pools={
  estimate:()=>bank,price:()=>PRICES,time:()=>TIMES,map:()=>geo.questions,sort:()=>sorting.questions,plate:()=>plates,flag:()=>flags,eye:()=>eye.questions,name:()=>names,bid:()=>BIDS,buzzer:()=>buzzer,liar:()=>topics,
  who:()=>people.ready(),
  picture:()=>[...PICTURES,...themed(pictures.own(),forPicture)],
};
// Fürs Reizen braucht ein Thema genug Einträge, sonst ist nach zwei Geboten Schluss.
const BIDS=names.filter(n=>n.entries.length>=14);
const PRICES=themed(prices.questions,forPrice),TIMES=themed(timeline.questions,forTime),PICTURES=themed(pictures.questions,forPicture);
// Zwei Fragen mit derselben Lösung sollen nicht im selben Spiel landen.
const subjectOf=q=>q.answer?.lat!==undefined?q.answer.lat.toFixed(1)+','+q.answer.lon.toFixed(1):q.imageTitle||q.title||q.claim||(q.accept?q.answer:q.id);
const inThemes=(type,themes)=>pools[type]().filter(q=>q.themes.some(t=>themes.includes(t)));
/* Wie viele Fragen gibt es je Spiel für diese Kategorien? 0 heißt: zu wenige für ein ganzes Spiel. */
const counted=new Map();
function available(themes){
  const key=themes.join();
  if(!counted.has(key))counted.set(key,Object.fromEntries(GAMES.filter(type=>type!=='who').map(type=>{
    const list=inThemes(type,themes),enough=list.length>=drawn(type)&&(type!=='sort'||new Set(list.map(q=>q.group)).size>=3);
    return [type,enough?list.length:0];
  })));
  // Eure eigene Fotoliste kann sich jederzeit ändern und wird deshalb immer frisch gezählt.
  const who=new Set(inThemes('who',themes).map(q=>q.answer)).size;return {...counted.get(key),who:who>=people.MIN?who:0};
}
const pick=list=>list[crypto.randomInt(list.length)];
function shuffled(list){const a=[...list];for(let i=a.length-1;i>0;i--){const j=crypto.randomInt(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;}
function weighted(options){let r=crypto.randomInt(1e6)/1e6*options.reduce((s,o)=>s+o[1],0);for(const [x,w] of options)if((r-=w)<0)return x;return options.at(-1)[0];}
/* Zieht Fragen für ein Spiel. Kategorien wechseln sich ab, größere kommen etwas öfter; danach zählen Untergruppen und Motive. */
function draw(room,type,count){
  const pool=inThemes(type,room.themes),group=groupOf[type]||(()=>''),seenThemes={},seenGroups={},subjects=new Set(),out=[];
  let fresh=pool.filter(q=>!room.used.has(q.id)&&!room.dealt.has(q.id));
  if(fresh.length<count){pool.forEach(q=>room.used.delete(q.id));fresh=pool.filter(q=>!room.dealt.has(q.id));}
  if(fresh.length<count)fresh=[...pool];
  while(out.length<count){
    const theme=weighted(room.themes.map(t=>{const n=fresh.filter(q=>q.themes.includes(t)).length;return [t,Math.sqrt(n)/(1+3*(seenThemes[t]||0))];}).filter(o=>o[1]>0));
    let list=fresh.filter(q=>q.themes.includes(theme));const narrow=f=>{const x=list.filter(f);if(x.length)list=x;};
    // Beim Schätzen im Allgemeinwissen überwiegen Maße und Gewichte vor Tempo und allem anderen.
    if(type==='estimate'&&theme==='wissen'){const want=weighted([['physical',7],['speed',2],['other',1]]);narrow(q=>kind(q)===want);}
    // Flüsse, Gebirge, Geschichte und Städte sollen sich auf der Karte abwechseln.
    if(type==='map'){const want=weighted([...new Set(list.map(q=>q.topic))].map(t=>[t,Math.sqrt(list.filter(q=>q.topic===t).length)/(1+4*(seenGroups['topic '+t]||0))]));narrow(q=>q.topic===want);}
    narrow(q=>!subjects.has(subjectOf(q)));
    const least=Math.min(...list.map(q=>seenGroups[group(q)]||0));narrow(q=>(seenGroups[group(q)]||0)===least);
    const q=pick(list);out.push(q);fresh=fresh.filter(x=>x!==q);room.dealt.add(q.id);subjects.add(subjectOf(q));
    seenThemes[theme]=(seenThemes[theme]||0)+1;seenGroups[group(q)]=(seenGroups[group(q)]||0)+1;if(type==='map')seenGroups['topic '+q.topic]=(seenGroups['topic '+q.topic]||0)+1;
  }
  return out;
}
/* Eigene Bilder machen bis zu zwei der ersten fünf aus, der Rest kommt aus der Sammlung. */
function drawPictures(room){
  const total=drawn('picture'),mine=pictures.own().map(q=>({...q,themes:room.themes})).filter(q=>!room.dealt.has(q.id)),unseen=mine.filter(q=>!room.used.has(q.id));
  if(!unseen.length)mine.forEach(q=>room.used.delete(q.id));
  const own=shuffled(unseen.length?unseen:mine).slice(0,2);own.forEach(q=>room.dealt.add(q.id));
  const rest=[];while(own.length+rest.length<total){const more=draw(room,'picture',total-own.length-rest.length).filter(q=>q.kind!=='own'&&!rest.includes(q));if(!more.length)break;rest.push(...more);}
  const all=[...own,...rest],first=RULES.picture.max;return [...shuffled(all.slice(0,first)),...all.slice(first)];
}
/* Jede Person höchstens einmal pro Spiel, Unverbrauchte zuerst, und die Bereiche (Streamer, Politik …) wechseln sich ab. */
function drawPeople(room,count){
  const pool=inThemes('who',room.themes),old=q=>(room.dealt.has(q.id)?2:0)+(room.used.has(q.id)?1:0),names=new Set(),groups={},out=[];
  let list=shuffled(pool).sort((a,b)=>old(a)-old(b));
  while(out.length<count){
    list=list.filter(q=>!names.has(q.answer));if(!list.length)break;const best=old(list[0]),fresh=list.filter(q=>old(q)===best),least=Math.min(...fresh.map(q=>groups[q.hint]||0)),q=fresh.find(x=>(groups[x.hint]||0)===least);
    out.push(q);names.add(q.answer);groups[q.hint]=(groups[q.hint]||0)+1;room.dealt.add(q.id);
  }
  return out;
}
function dealGame(room,type){
  if(type==='picture')return [desk.pictureDuel(drawPictures(room))];
  if(type==='who')return [desk.whoDuel(drawPeople(room,drawn('who')))];
  const items=draw(room,type,drawn(type));
  if(type==='buzzer')return [desk.buzzerDuel(items)];
  return items.map(wrap(type));
}
const wrap=type=>({name:desk.nameRound,bid:desk.bidRound,liar:desk.liarRound})[type]||(q=>q);
/* Ersatz für eine annullierte Frage. Beim Buzzern und beim Bilderrätsel ist es eine einzelne Frage, sonst eine ganze Runde. */
const spare=(room,type)=>type==='who'?drawPeople(room,1)[0]:wrap(type)(draw(room,type,1)[0]);
/* Jedes gewählte Spiel kommt gleich oft und nie zweimal hintereinander. */
function dealMatch(room){
  const open=available(room.themes),games=room.games.filter(g=>open[g]),order=[];if(!games.length)return null;
  while(order.length<room.total){const cycle=shuffled(games);if(cycle.length>1&&cycle[0]===order.at(-1))cycle.push(cycle.shift());order.push(...cycle);}
  room.dealt=new Set();return order.slice(0,room.total).map(type=>({type,...RULES[type],questions:dealGame(room,type)}));
}
/* Stechen um den Gesamtsieg: eine Schätzfrage, wer näher dran ist, gewinnt. Vier weitere liegen bereit, falls beide gleich tippen. */
const dealPlayoff=room=>({type:'estimate',need:1,max:1,playoff:true,questions:draw(room,'estimate',5)});
module.exports={spare,dealPlayoff,bank,eligible,kind,GAMES,RULES,THEMES,available,dealMatch,shuffled,allQuestions,counts:()=>Object.fromEntries(GAMES.map(g=>[g,pools[g]().length]))};
