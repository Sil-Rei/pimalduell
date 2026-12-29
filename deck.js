'use strict';
/* Der Kartenstapel: Hier liegen alle Fragen nach Spiel und Kategorie sortiert, und hier wird gemischt. */
const crypto=require('node:crypto');
const allQuestions=require('./questions'),geo=require('./geo-questions'),sorting=require('./sort-questions'),timeline=require('./time-questions'),prices=require('./price-questions'),pictures=require('./picture-questions');
const {buzzer,names}=require('./desk-questions'),{topics}=require('./liar-questions'),desk=require('./desk-games'),{plates,flags}=require('./sign-questions'),eye=require('./eye-questions');
const {THEMES,estimateThemes,forPrice,forTime,forPicture}=require('./themes');
// Rechen-, Umrechnungs- und Dichteaufgaben. Sie bleiben in der Liste, damit die Nummern stimmen, werden aber nie gespielt.
const derived=new Set([58,69,79,85,86,93,96,99,100,101,102,103,104,106,107,109,111,112,113,114,115,116,118,125,126,128,130,131,132,134,158,168,174,175,194,198,213,216,217,218,222,223,224,225,227,228,229,231,313,322,323,324,325,365,377,385,386,387,389,390,391,392,393,394,395,396,397,398,400,411,414,428,451,535,536,537,538,539,540,541,542,545,546,550,551,557]);
const eligible=q=>Boolean(q.imageTitle)&&!derived.has(q.id)&&q.category!=='Kuriose Weltrekorde'&&!/guinness|weltrekord|rekordversuch|rekordfahrt|hochsprung-rekord|robert wadlow|chir[oó]n-prototyp/i.test(q.prompt);
const themed=(list,of)=>list.map(q=>({...q,themes:of(q)}));
const bank=themed([...allQuestions.filter(eligible),...require('./estimate-extra-questions'),...require('./estimate-studio-questions'),...require('./estimate-finale-questions'),...require('./estimate-round2-questions'),...require('./estimate-round3-questions'),...require('./estimate-theme-questions'),...require('./estimate-fill-questions'),...require('./estimate-knowledge-questions')],estimateThemes);
const measurement=q=>/^(?:Tonnen|kg|Gramm|Meter|cm|mm|km|km²|m²|m³|Liter|ml|Zoll|Yards|Millionen km|Erdmassen)$/i.test(q.unit);
const kind=q=>q.unit==='km/h'||q.category==='Geschwindigkeit'?'speed':measurement(q)?'physical':'other';

/* need: so viele Fragen muss man gewinnen, vorher endet kein Spiel. deal: so viele liegen zu Beginn bereit, der Server zieht nach.
   Buzzer und Bilderrätsel zählen ihre Fragen selbst (single), weil dort alles an einem Stück läuft. */
const BEST={need:3,deal:7};
const SHORT={need:2,deal:4};
const studio=require('./studio-questions');
const propGames=require('./prop-questions');
const RULES={props:BEST,color:BEST,dictation:BEST,estimate:BEST,price:BEST,time:BEST,map:BEST,plate:BEST,flag:BEST,sort:BEST,eye:BEST,liar:SHORT,name:SHORT,bid:SHORT,buzzer:{...BEST,single:true},picture:{need:3,deal:10,single:true},
  allin:{need:1,deal:8,single:true},lexikon:{need:3,deal:5,single:true},rhythm:BEST,ears:{...BEST,single:true},curling:SHORT,tug:SHORT,customs:{need:5,deal:6,single:true},rhyme:SHORT,iq:{need:4,deal:9,single:true}};
// Spiele, bei denen alle Fragen in einer einzigen Runde stecken.
const DUELS=['allin','lexikon','ears','customs','iq'];
const GAMES=Object.keys(RULES);
const drawn=type=>RULES[type].deal;
const groupOf={iq:q=>q.kind,rhyme:q=>q.family,allin:q=>q.topic,rhythm:q=>q.level,ears:q=>q.sort,curling:q=>q.kind,props:q=>q.layout.id,dictation:q=>q.difficulty,color:q=>q.figure,estimate:q=>q.category,price:q=>q.unit,time:q=>Math.floor((q.answer-1820)/35),map:q=>q.region,plate:q=>q.topic,flag:q=>q.region,eye:q=>q.kind,sort:q=>q.group,picture:q=>q.kind};
// Ohne Aufnahme kann man nichts hören. Was noch nicht eingesprochen ist, kommt gar nicht erst in den Topf.
const voices=(()=>{try{return require('./voice/index.json');}catch{return {};}})();
const recorded=q=>q.keys.every(k=>Object.hasOwn(voices,k));
const pools={props:()=>propGames.props,color:()=>require('./color-questions').questions,dictation:()=>studio.dictation,
  estimate:()=>bank,price:()=>PRICES,time:()=>TIMES,map:()=>geo.questions,sort:()=>sorting.questions,plate:()=>plates,flag:()=>flags,eye:()=>eye.questions,name:()=>names,bid:()=>BIDS,buzzer:()=>buzzer,liar:()=>topics,
  allin:()=>require('./allin-questions').questions,lexikon:()=>require('./lexikon-questions').questions,rhythm:()=>require('./rhythm-questions').questions,ears:()=>require('./ears-questions').questions.filter(recorded),curling:()=>require('./curling-questions').questions,tug:()=>require('./tug-questions').questions,customs:()=>require('./customs-questions').questions,rhyme:()=>require('./rhyme-questions').questions,iq:()=>require('./iq-questions').questions,
  picture:()=>[...PICTURES,...themed(pictures.own(),forPicture)],
};
// Fürs Reizen braucht ein Thema genug Einträge, sonst ist nach zwei Geboten Schluss.
const BIDS=names.filter(n=>(n.choices||[n]).every(topic=>topic.entries.length>=14));
const PRICES=themed(prices.questions,forPrice),TIMES=themed(timeline.questions,forTime),PICTURES=themed(pictures.questions,forPicture);
// Zwei Fragen mit derselben Lösung sollen nicht im selben Spiel landen.
const subjectOf=q=>q.type==='color'?q.answer:q.answer?.lat!==undefined?q.answer.lat.toFixed(1)+','+q.answer.lon.toFixed(1):q.imageTitle||q.title||q.claim||(q.accept?q.answer:q.id);
/* Gespielt wird aus einem großen Topf, die Lobby kann Themen rauswerfen. Rausgeworfen heißt raus, auch wenn eine Frage noch in ein anderes Thema passt.
   Allgemeinwissen ist nur der Rest vom Fest und reißt deshalb nichts mit. Sind mehr Themen draußen als drin und die Auswahl wird zu dünn, zählt wieder jede Frage, die auch dort hineinpasst. */
const ALL=Object.keys(THEMES),enough=(type,list)=>list.length>=drawn(type)&&(type!=='sort'||new Set(list.map(q=>q.group)).size>=3);
const TWO=new Set(['name','bid']);
function inThemes(type,themes){
  // Bei Nenn mir was und Große Klappe liegen immer zwei Themen zur Wahl. Die einzelnen stehen nur im Topf, damit Joachim sie einsprechen kann.
  const fits=pools[type]().filter(q=>(!TWO.has(type)||q.choices)&&q.themes.some(t=>themes.includes(t)));if(themes.length===ALL.length)return fits;
  const clean=fits.filter(q=>q.themes.length===ALL.length||q.themes.every(t=>t==='wissen'||themes.includes(t)));
  return enough(type,clean)&&(themes.length*2>ALL.length||clean.length>=3*drawn(type))?clean:fits;
}
/* Wie viele Fragen gibt es je Spiel für diese Kategorien? 0 heißt: zu wenige für ein ganzes Spiel. */
const counted=new Map();
function available(themes){
  const key=themes.join();
  if(!counted.has(key))counted.set(key,Object.fromEntries(GAMES.map(type=>{
    const list=inThemes(type,themes);
    return [type,enough(type,list)?list.length:0];
  })));
  return counted.get(key);
}
const dictationOrder=['spelling','advanced','spelling','advanced','spelling','advanced','advanced'];
const pick=list=>list[crypto.randomInt(list.length)];
function shuffled(list){const a=[...list];for(let i=a.length-1;i>0;i--){const j=crypto.randomInt(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;}
function weighted(options){let r=crypto.randomInt(1e6)/1e6*options.reduce((s,o)=>s+o[1],0);for(const [x,w] of options)if((r-=w)<0)return x;return options.at(-1)[0];}
/* Zieht Fragen für ein Spiel. Kategorien wechseln sich ab, größere kommen etwas öfter; danach zählen Untergruppen und Motive. */
function draw(room,type,count){
  const available=inThemes(type,room.themes);
  const warmups=type==='dictation'&&count>1 ? available.filter(q=>q.difficulty==='standard'&&!room.used.has(q.id)&&!room.dealt.has(q.id)) : [];
  const warmup=warmups.length&&crypto.randomInt(4)===0 ? pick(warmups) : null;
  const pool=type==='dictation'?available.filter(q=>q.difficulty!=='standard'||q===warmup):available;
  const group=groupOf[type]||(()=>''),seenThemes={},seenGroups={},subjects=new Set(),out=[];
  const subjectsOf=TWO.has(type)?q=>q.choices.map(topic=>topic.id):q=>[subjectOf(q)];
  let fresh=pool.filter(q=>!room.used.has(q.id)&&!room.dealt.has(q.id));
  if(fresh.length<count){pool.forEach(q=>room.used.delete(q.id));fresh=pool.filter(q=>!room.dealt.has(q.id));}
  // Alles schon ausgeteilt: Was am längsten her ist, darf wieder rein.
  if(fresh.length<count){const ids=new Set(pool.map(q=>q.id)),old=[...room.dealt].filter(id=>ids.has(id));old.slice(0,Math.max(count,Math.ceil(old.length/2))).forEach(id=>room.dealt.delete(id));fresh=pool.filter(q=>!room.dealt.has(q.id));}
  // Ein Thema soll nicht in einem anderen Paar gleich wieder auftauchen. Erst wenn alle dran waren, geht es von vorne los.
  const rested=q=>q.choices.every(t=>!room.used.has(t.id)&&!room.dealt.has(t.id));
  if(TWO.has(type)&&fresh.filter(rested).length<count)pool.forEach(q=>q.choices.forEach(t=>{room.used.delete(t.id);room.dealt.delete(t.id);}));
  while(out.length<count){
    const theme=weighted(room.themes.map(t=>{const n=fresh.filter(q=>q.themes.includes(t)).length;return [t,Math.sqrt(n)/(1+3*(seenThemes[t]||0))];}).filter(o=>o[1]>0));
    let list=fresh.filter(q=>q.themes.includes(theme));const narrow=f=>{const x=list.filter(f);if(x.length)list=x;};
    // Beim Schätzen im Allgemeinwissen überwiegen Maße und Gewichte vor Tempo und allem anderen.
    if(type==='estimate'&&theme==='wissen'){const want=weighted([['physical',7],['speed',2],['other',1]]);narrow(q=>kind(q)===want);}
    // Flüsse, Gebirge, Geschichte und Städte sollen sich auf der Karte abwechseln.
    if(type==='map'){const want=weighted([...new Set(list.map(q=>q.topic))].map(t=>[t,Math.sqrt(list.filter(q=>q.topic===t).length)/(1+4*(seenGroups['topic '+t]||0))]));narrow(q=>q.topic===want);}
    if(type==='dictation'){
      const level=warmup&&out.length===0?'standard':count===1?'advanced':dictationOrder[out.length];
      narrow(q=>q.difficulty===level);
    }
    if(TWO.has(type))narrow(rested);
    narrow(q=>subjectsOf(q).every(subject=>!subjects.has(subject)));
    const least=Math.min(...list.map(q=>seenGroups[group(q)]||0));narrow(q=>(seenGroups[group(q)]||0)===least);
    const q=pick(list);out.push(q);fresh=fresh.filter(x=>x!==q);room.dealt.add(q.id);if(q.choices)q.choices.forEach(t=>room.dealt.add(t.id));subjectsOf(q).forEach(subject=>subjects.add(subject));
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
  const all=[...own,...rest],first=5;return [...shuffled(all.slice(0,first)),...all.slice(first)];
}
function dealGame(room,type){
  if(type==='picture')return [desk.pictureDuel(drawPictures(room))];
  const items=draw(room,type,drawn(type));
  if(type==='buzzer')return [desk.buzzerDuel(items)];
  // Zum Warmwerden die leichten Aufgaben zuerst.
  if(type==='iq')items.sort((a,b)=>a.level-b.level);
  if(DUELS.includes(type))return [desk.partyDuel(type,items)];
  // Der Takt wird von Runde zu Runde fieser.
  if(type==='rhythm')items.sort((a,b)=>a.level-b.level);
  return items.map(wrap(type));
}
const wrap=type=>({name:desk.nameRound,bid:desk.bidRound,liar:desk.liarRound,curling:desk.curlingRound,tug:desk.tugRound,rhyme:desk.rhymeRound})[type]||(q=>q);
/* Ersatz für eine annullierte Frage oder Nachschub, wenn ein Spiel länger dauert. Beim Buzzern und beim Bilderrätsel ist es eine einzelne Frage, sonst eine ganze Runde. */
const spare=(room,type)=>wrap(type)(draw(room,type,1)[0]);
const deal=(room,type)=>({type,...RULES[type],questions:dealGame(room,type)});
const playable=room=>{const open=available(room.themes);return room.games.filter(g=>open[g]);};
/* Drei Spiele zur Auswahl. Das letzte kommt nicht gleich wieder, und was selten dran war oder zuletzt nicht im Angebot lag, hat Vorrang.
   Die Fragen liegen schon bereit, damit die Fotos laden können. Was niemand wählt, wandert mit release zurück in den Stapel. */
function offer(room,count,last=[]){
  const all=playable(room),before=room.sets.at(-1)?.type,games=all.length>2?all.filter(g=>g!==before):all;
  const rank=new Map(shuffled(games).map((g,i)=>[g,room.sets.filter(s=>s.type===g).length*100+(last.includes(g)?50:0)+i]));
  return [...rank.keys()].sort((a,b)=>rank.get(a)-rank.get(b)).slice(0,count).map(type=>{const held=new Set(room.dealt),set=deal(room,type);return {type,set,ids:[...room.dealt].filter(id=>!held.has(id))};});
}
const release=(room,options)=>options.forEach(o=>o.ids.forEach(id=>room.dealt.delete(id)));
/* Jedes gewählte Spiel kommt gleich oft und nie zweimal hintereinander. */
function dealMatch(room){
  const games=playable(room),order=[];if(!games.length)return null;
  // Wählen die Leute selbst, wird erst vor jedem Spiel ausgeteilt.
  if(room.pick&&games.length>1){room.dealt=new Set();return [];}
  while(order.length<room.total){const cycle=shuffled(games);if(cycle.length>1&&cycle[0]===order.at(-1))cycle.push(cycle.shift());order.push(...cycle);}
  room.dealt=new Set();return order.slice(0,room.total).map(type=>deal(room,type));
}
/* Stechen um den Gesamtsieg: eine Schätzfrage, wer näher dran ist, gewinnt. Tippen beide gleich, kommt die nächste. */
const dealPlayoff=room=>({type:'estimate',need:1,playoff:true,questions:draw(room,'estimate',2)});
module.exports={offer,release,catalogue:type=>pools[type](),spare,dealPlayoff,bank,eligible,kind,GAMES,RULES,THEMES,available,dealMatch,shuffled,allQuestions,counts:()=>Object.fromEntries(GAMES.map(g=>[g,pools[g]().length]))};
