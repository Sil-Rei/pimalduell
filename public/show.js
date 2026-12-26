/* Original studio presentation. No game state is decided on the client. */
'use strict';
const Show = (() => {
  const sheets={
    a:['Blue whale','Giraffe','African elephant|African bush elephant','Great white shark|Whale shark','Octopus|Giant Pacific octopus','Hippopotamus','Polar bear','Cheetah','Emperor penguin','Ostrich egg','Nile crocodile|Saltwater crocodile','Giant anteater','Titanic','Airbus A380|Airliner|Boeing 747-8','ICE 4','Bugatti Chiron|Porsche 911|Ferrari|Volkswagen Golf|Toyota Corolla|Tesla Model 3|Mini Cooper|Audi A4|Smart Fortwo|Mercedes-Benz','Articulated bus|Bus','Icon of the Seas|Cruise ship','Eiffel Tower','Statue of Liberty','Cologne Cathedral','Burj Khalifa|The Shard','Golden Gate Bridge','Great Pyramid of Giza','Saturn V|Apollo 11','International Space Station|Hubble Space Telescope','Jupiter','Mars|Olympus Mons','Moon|Ganymede (moon)|Titan (moon)','Saturn','Hamburger|Hot dog','Pizza','Chocolate bar','Coffee cup|Coffee','Giant pumpkin','Rubber duck'],
    b:['Smartphone|iPhone (1st generation)|iPhone 15 Pro','Nintendo Switch|Nintendo Switch 2|Game Boy|Joy-Con','PlayStation 5|PlayStation (console)|Xbox One|Nintendo 64','MacBook Air|iPad (1st generation)|Computer monitor|Ultra-high-definition television|Television set','Hard disk drive|Floppy disk','LP record|Single (music)|Compact disc','Lego minifigure','Lego|Lego brick','Rubik\'s Cube','Playing card','Chessboard','Football (ball)|Goal (sports)|Penalty kick (association football)|Roy Makaay','Basketball','Tennis ball|Tennis court','Table tennis|Table tennis ball','Golf ball|Golf course','Hockey puck|Ice hockey rink','Darts','Nail (anatomy)|Walking','Human skeleton|Rib cage|Human tooth|Small intestine|Human heart','Gold bar','Patek Philippe|Rolex Daytona','Shoe|Air Jordan|Nike, Inc.','Euro banknotes|Deutsche Mark|1 euro coin|2 euro coin|1 euro cent coin','Wine bottle|Beer bottle|Bottle|The Macallan|Tequila','Drink can','Coffee bean','Egg as food','Honey','Pineapple','Aquarium','Electric kettle','EUR-pallet','Intermodal container','Wind turbine','Weighing scale'],
    c:['Lobster|Japanese spider crab','Wandering albatross|Andean condor','Honey bee|Western honey bee','Kangaroo','Komodo dragon','Giant squid','Giant panda','Capybara','Southern elephant seal','Orca','Gorilla','Moose','Leatherback sea turtle|Galápagos tortoise','Walrus','Green anaconda','White rhinoceros','European hedgehog','Axolotl','Mount Everest|Mont Blanc|Zugspitze','Earth|Mercury (planet)|Sun|Venus|Neptune|Pluto|Neutron star|433 Eros','Rhine|Danube|Amazon River|Suez Canal|Panama Canal','Lake Constance|Lake Baikal|Greenland','Great Wall of China','Horseshoe Falls','Empire State Building','Leaning Tower of Pisa','Fernsehturm Berlin','Big Ben','Sagrada Família|Ulm Minster','Colosseum','Concorde','James Webb Space Telescope','Tower Bridge','Grand Canyon National Park|Mariana Trench','Silver Star (roller coaster)','Bathtub|Swimming pool']
  };
  sheets.d=['Lion','Tiger','Red panda','Wolf|Dog|Golden Retriever|Great Dane|English Mastiff','Brown bear','Zebra','Chimpanzee','Orangutan','Greater flamingo','Great white pelican|Pelican|Dalmatian pelican','Southern cassowary|Cassowary','Malayan tapir|Tapir','American bison','Cougar','Clouded leopard','Sea lion','Golden eagle|Peregrine falcon','Ostrich','Volkswagen Golf Mk8','Tesla Model 3','Mini Hatch','Toyota Yaris','Porsche 911','Semi-trailer truck|Truck','Boeing 787 Dreamliner','Boeing 737 MAX','Boeing 777','Shinkansen|ICE 3','Tractor','Excavator','Refrigerator','Washing machine','Piano','Banana','Cat','Bicycle|Electric bicycle|Electric scooter'];
  const exact=new Map();
  for(const [sheet,tiles] of Object.entries(sheets))tiles.forEach((list,index)=>list.split('|').forEach((name,i)=>exact.set(name.toLowerCase(),{sheet,index,symbol:i>0})));
  for(const [name,alias] of Object.entries({'iPhone 15':'Smartphone','African penguin':'Emperor penguin','Horse':'Zebra','Sound':'Coffee cup','Paper':'Euro banknotes','Paper size':'Euro banknotes','Olive oil':'Wine bottle','Cooking oil':'Wine bottle','Water':'Aquarium','Aluminium':'Gold bar','Steel':'Gold bar','Concrete':'Intermodal container','Bowling ball':'Basketball','Marathon':'Walking','Volleyball':'Football (ball)'})){const tile=exact.get(alias.toLowerCase());if(tile)exact.set(name.toLowerCase(),{...tile,symbol:true});}
  const categories={'Tierwelt':['a',2],'Welt & Reisen':['a',18],'Weltraum':['a',25],'Sport & Spiele':['b',11],'Technik & Nerdkram':['b',3],'Küche & Alltag':['b',35],'Geld & Preise':['b',23],'Popkultur & Gaming':['b',2],'Mensch & Rekorde':['b',19],'Kuriose Weltrekorde':['b',35],'Giganten der Technik':['a',13],'Zeitreise & Geschichte':['a',23],'Größenwahn & Rechnen':['b',35],'Auto & Verkehr':['a',15],'Tiergrößen & Gewichte':['a',2],'Alltag & Giganten':['b',33]};
  // Illustrations are intentionally marked as examples, never as documentary evidence.
  categories.Geschwindigkeit=['d',19];
  function picture(subject,category){
    const tile=exact.get(String(subject||'').toLowerCase());
    if(tile)return tile;
    const [sheet,index]=categories[category]||['b',35];return {sheet,index,symbol:true};
  }
  const escapes=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function photo(subject,category){
    const {sheet,index,symbol}=picture(subject,category);
    return {html:'<div class="fallback-tile" role="img" aria-label="'+escapes(symbol?'KI-Symbolbild zur Kategorie':'KI-Beispielbild: '+subject)+'" style="--tile:url(/media/atlas-'+sheet+'.png);--tx:'+((index%6)*20)+'%;--ty:'+(Math.floor(index/6)*20)+'%"></div>',credit:symbol?'KI-Symbolbild':'KI-Beispielbild'};
  }
  let enabled=true,active=null,drum=null,ctx=null,reactionTimer,unlocked=false,installed=null,shoutTimer,voiceLater,roundState=null,observedLocks=[],heardTimes=new Set(),lastShoutAt=0;
  const waves={clap:'applause',boo:'boo',gasp:'gasp',drum:'drumroll',fanfare:'fanfare'};
  const samples={};
  const $=id=>document.getElementById(id);
  try{enabled=localStorage.getItem('pmd-sound')!=='off'}catch{}
  function toggleLabel(){const b=$('soundToggle');if(!b)return;b.textContent=enabled?'SFX an':'SFX aus';b.setAttribute?.('aria-pressed',String(enabled));b.title=enabled?'Soundeffekte ausschalten':'Soundeffekte einschalten';if(enabled&&installed&&installed.size<5)b.title+=' – Browser-Sounds bereit; '+installed.size+'/5 Studioaufnahmen installiert';}
  function unlock(){if(unlocked)return;unlocked=true;try{const AudioContext=window.AudioContext||window.webkitAudioContext;if(AudioContext){ctx=new AudioContext();ctx.resume().catch(()=>{});}}catch{}StageAudio.unlock(ctx);}
  // Independent, short interface feedback for lock-in and last seconds.
  // Crowd recordings are played from local assets when installed.
  function cue(kind){if(!enabled||!ctx)return;try{if(ctx.state==='suspended')ctx.resume().catch(()=>{});const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime;const reveal=kind==='counter';o.type='sine';o.frequency.setValueAtTime(kind==='lock'?740:kind==='point'?1060:reveal?305:440,t);if(kind==='lock')o.frequency.exponentialRampToValueAtTime(1120,t+.09);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(reveal?.037:.075,t+.013);g.gain.exponentialRampToValueAtTime(.0001,t+(reveal?.075:.14));o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+.15);}catch{}}
  function stop(){if(active){active.pause();active.currentTime=0;active=null;}if(drum){drum.pause();drum.currentTime=0;drum=null;}}
  function play(kind){
    if(!enabled||!unlocked||typeof Audio==='undefined'||!waves[kind]||(installed&&!installed.has(waves[kind])))return;
    stop();
    const sample=samples[kind]||(samples[kind]=new Audio('/media/'+waves[kind]+'.wav'));sample.preload='auto';sample.volume=kind==='drum'?.48:.73;sample.currentTime=0;
    if(kind==='drum')drum=sample;else active=sample;
    sample.play().catch(()=>{});
  }
  function say(line,spoken=line,priority=true){const box=$('showmaster'),text=$('hostLine');if(!box||!text)return;text.textContent=line;box.hidden=false;box.classList.remove('host-pop');void box.offsetWidth;box.classList.add('host-pop');if(spoken)StageAudio.speak(spoken,'host',priority);}
  function shout(line,kind='talk',deferVoice=false){
    if(!line)return;const box=$('crowdStrip'),text=$('crowdLine');if(!box||!text)return;
    clearTimeout(shoutTimer);clearTimeout(voiceLater);lastShoutAt=Date.now();box.hidden=false;box.dataset.kind=kind;text.textContent=line;box.classList.remove('heckle-pop');void box.offsetWidth;box.classList.add('heckle-pop');document.body?.setAttribute('data-heckle',kind);
    let attempts=0;const trySpeak=()=>{if(!StageAudio.speak(line,'crowd',false)&&++attempts<3)voiceLater=setTimeout(trySpeak,1700);};
    if(deferVoice)voiceLater=setTimeout(trySpeak,2600);else trySpeak();
    shoutTimer=setTimeout(()=>{box.hidden=true;document.body?.setAttribute('data-heckle','idle');},deferVoice?8000:4700);
  }
  function observe(s,seconds){
    if(s.phase!=='guess'||!roundState||roundState.code!==s.code||roundState.round!==s.round)return;
    StageAudio.urgency(seconds);document.body?.setAttribute('data-urgency',seconds>0&&seconds<=12?'high':'normal');
    for(let i=0;i<s.players.length;i++)if(s.players[i].locked&&!observedLocks[i]){
      observedLocks[i]=true;
      if(Date.now()-lastShoutAt>1600&&seconds>3)shout(Crowd.pick('locked',Crowd.seed(s,'lock'+i),s.players[i].name),'clap');
    }
    if(heardTimes.has(seconds))return;
    const comment=Crowd.timeComment(s,seconds);
    if(comment){heardTimes.add(seconds);if(Date.now()-lastShoutAt>6500||seconds<=12)shout(comment.line,comment.kind);}
  }
  function react(kind,line,crowdLine,crowdType,spokenPrefix=''){const audience=$('audience'),banner=$('audienceCall'),chip=$('hostReaction');clearTimeout(reactionTimer);stop();StageAudio.setMode(kind==='fanfare'?'finished':'result');if(line)say(line,(spokenPrefix?spokenPrefix+' ':'')+line);if(crowdLine)shout(crowdLine,crowdType||kind,true);const call=({clap:'APPLAUS!',boo:'BUUUH!',gasp:'OOOH!',fanfare:'STANDING OVATION!'})[kind]||'';if(audience){audience.dataset && (audience.dataset.reaction=kind);if(banner)banner.textContent=call;}if(chip){chip.textContent=call;chip.hidden=!call;}document.body?.setAttribute('data-show',kind);if(kind!=='idle')play(kind);reactionTimer=setTimeout(()=>{if(audience?.dataset)audience.dataset.reaction='idle';document.body?.setAttribute('data-show','idle');if(chip)chip.hidden=true;},4100);}
  function reset(){clearTimeout(reactionTimer);clearTimeout(shoutTimer);clearTimeout(voiceLater);StageAudio.cancelSpeech();StageAudio.setMode('lobby');stop();const a=$('audience'),chip=$('hostReaction'),crowd=$('crowdStrip');if(a?.dataset)a.dataset.reaction='idle';if(chip)chip.hidden=true;if(crowd)crowd.hidden=true;roundState=null;observedLocks=[];heardTimes.clear();lastShoutAt=0;document.body?.setAttribute('data-show','idle');document.body?.setAttribute('data-urgency','normal');document.body?.setAttribute('data-heckle','idle');document.body?.setAttribute('data-phase','landing');}
  function pick(list,seed){return list[Math.abs(seed)%list.length];}
  function seed(s){return String(s.code||'').split('').reduce((x,c)=>x+c.charCodeAt(0),0)+s.round*7;}
  function verdict(r,s){return Crowd.verdict(r,s);}
  function phase(s){
    reset();const n=seed(s),p=s.players||[];roundState={code:s.code,round:s.round};observedLocks=p.map(x=>Boolean(x.locked));
    StageAudio.setMode(s.phase==='guess'?'guess':s.phase==='reveal'?'reveal':s.phase==='finished'?'finished':'lobby');
    if(s.phase==='lobby'){say(p.length===2?'Herzlich willkommen, '+p[0].name+' und '+p[1].name+'. Macht euch bereit!':'Willkommen im Studio, '+p[0]?.name+'! Wir warten noch auf dein Duell.');}
    if(s.phase==='guess'){
      const intro=pick(['Schätzen, nicht googeln. Die Zuschauer haben euch im Blick.','Und jetzt: einmal tief in den Bauch hören.','Die richtige Einheit ist übrigens keine Dekoration.','Wer zu lange nachdenkt, hat schon halb verloren.','Neue Runde, neues Glück. Traut euch!','Hand aufs Herz: Wie viel ist das wohl?'],n);
      say(intro,'Runde '+s.round+'. '+(s.question?.prompt||intro));
      document.body?.setAttribute('data-phase','guess');
    }else document.body?.setAttribute('data-phase',s.phase);
    if(s.phase==='reveal'){say(pick(['Jetzt wird es unangenehm spannend.','Trommelwirbel, bitte!','Die Redaktion hat nachgemessen …','Das Studio hält den Atem an.'],n),false);document.body?.setAttribute('data-show','drum');play('drum');}
    if(s.phase==='finished'){const [a,b]=p,winner=a.score>b.score?a:b;react('fanfare',a.score===b.score?'Unentschieden! Die Revanche ist praktisch Pflicht.':winner.name+', du bist der Schätzchampion! Das Studio steht Kopf.',a.score===b.score?Crowd.pick('tie',Crowd.seed(s,'final')):Crowd.pick('final',Crowd.seed(s,'final'),winner.name),'clap');}
  }
  function init(){const audience=$('audience');if(audience)for(const side of ['left','right']){const el=$('crowd-'+side);if(el)el.innerHTML='';}
    const particles=$('stageParticles');if(particles)particles.innerHTML=Array.from({length:48},(_,i)=>'<i style="--x:'+((i*47)%100)+'%;--rot:'+(i*73)+'deg;--delay:'+(i%11*.045)+'s;--c:'+['#e6fc71','#b8a5ff','#ffdc90','#f8f6ff'][i%4]+';--drift:'+((i*71)%180-90)+'px"></i>').join('');
    toggleLabel();if(typeof fetch==='function')fetch('/health',{cache:'no-store'}).then(r=>r.json()).then(r=>{installed=new Set(r.sounds||[]);toggleLabel();}).catch(()=>{});const b=$('soundToggle');if(b)b.onclick=()=>{unlock();enabled=!enabled;try{localStorage.setItem('pmd-sound',enabled?'on':'off')}catch{}if(!enabled)stop();else cue('lock');toggleLabel();};
    StageAudio.init(unlock);document.addEventListener('pointerdown',unlock,{once:true});document.addEventListener('keydown',unlock,{once:true});
  }
  return {photo,picture,init,phase,verdict,react,stop,reset,say,cue,observe,shout};
})();
Show.init();
