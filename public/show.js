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
  const waves={clap:'applause',boo:'boo',gasp:'gasp',drum:'drumroll',fanfare:'applause'};
  const samples={};
  const $=id=>document.getElementById(id);
  try{enabled=localStorage.getItem('pmd-sound')!=='off'}catch{}
  function toggleLabel(){const b=$('soundToggle');if(!b)return;b.textContent=enabled?'SFX an':'SFX aus';b.setAttribute?.('aria-pressed',String(enabled));b.title=enabled?'Soundeffekte ausschalten':'Soundeffekte einschalten';}
  let mixer=null;
  function connectMixer(context,routes){
    if(unlocked)return;
    ctx=context;mixer=routes;unlock();
  }
  function syncMixer(){StageAudio.syncMixer();}
  function unlock(){
    if(unlocked)return;
    unlocked=true;
    try{
      const AudioContext=window.AudioContext||window.webkitAudioContext;
      if(!ctx&&AudioContext){ctx=new AudioContext();ctx.resume().catch(()=>{});}
    }catch{}
    prepareEffects();
    StageAudio.unlock(ctx,mixer);
  }
  const effects={},playing=new Set();
  const levels={fly:.42,crash:.41,chute:.28,lock:.57,splat:.6,sweep:.4,point:.32,victory:.4};
  let generation=0;
  function prepareEffects(){
    if(!ctx?.decodeAudioData||typeof fetch!=='function')return;
    for(const name of Object.keys(levels)){
      effects[name]=fetch('/media/'+name+'.mp3').then(r=>r.arrayBuffer())
        .then(bytes=>ctx.decodeAudioData(bytes)).catch(()=>null);
    }
  }
  function stopEffects(){
    generation++;
    for(const node of playing)node.stop();
    playing.clear();
  }
  function effect(kind){
    if(!effects[kind])return false;
    const epoch=generation,at=ctx.currentTime;
    effects[kind].then(buffer=>{
      if(!enabled||epoch!==generation||!buffer||ctx.currentTime-at>.55)return;
      const src=ctx.createBufferSource(),gain=ctx.createGain();
      src.buffer=buffer;gain.gain.value=levels[kind];
      if(kind==='fly'){
        const pan=ctx.createStereoPanner();
        pan.pan.setValueAtTime(-.85,ctx.currentTime);
        pan.pan.linearRampToValueAtTime(.72,ctx.currentTime+1);
        src.playbackRate.value=1.44;
        src.connect(pan).connect(gain);
      }else src.connect(gain);
      gain.connect(mixer?.sfx||ctx.destination);
      playing.add(src);src.onended=()=>playing.delete(src);
      src.start();
    });
    return true;
  }
  // Independent, short interface feedback for lock-in and last seconds.
  // Crowd recordings are played from local assets when installed.
  function cue(kind){if(!enabled||!ctx)return;if(effect(kind))return;try{if(ctx.state==='suspended')ctx.resume().catch(()=>{});const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime;const reveal=kind==='counter';o.type='sine';o.frequency.setValueAtTime(kind==='lock'?740:kind==='point'?1060:reveal?305:440,t);if(kind==='lock')o.frequency.exponentialRampToValueAtTime(1120,t+.09);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(reveal?.037:.075,t+.013);g.gain.exponentialRampToValueAtTime(.0001,t+(reveal?.075:.14));o.connect(g);g.connect(mixer?.sfx||ctx.destination);o.start(t);o.stop(t+.15);}catch{}}
  function fx(kind){
    if(kind==='surf'&&ctx&&enabled){
      effect('crash');
      const buf=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate),data=buf.getChannelData(0);
      for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
      const src=ctx.createBufferSource(),low=ctx.createBiquadFilter(),g=ctx.createGain(),t=ctx.currentTime;
      src.buffer=buf;low.type='lowpass';low.frequency.setValueAtTime(165,t);
      low.frequency.exponentialRampToValueAtTime(3200,t+1.12);low.frequency.exponentialRampToValueAtTime(240,t+2.9);
      g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(.14,t+.85);g.gain.exponentialRampToValueAtTime(.001,t+2.94);
      src.connect(low).connect(g).connect(mixer?.sfx||ctx.destination);playing.add(src);src.onended=()=>playing.delete(src);src.start();return;
    }
    if(!ctx||!enabled||effect(kind)||!['fly','crash','splat'].includes(kind))return;
    const length=kind==='fly'?1.1:kind==='splat'?.32:.54;
    const noise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*length),ctx.sampleRate);
    const data=noise.getChannelData(0);
    for(let i=0;i<data.length;i++){
      const u=i/data.length;
      data[i]=(Math.random()*2-1)*(kind==='fly'?Math.sin(Math.PI*u)**2:Math.exp(-u*5)*(kind==='splat'?Math.sin(u*48)**2:1));
    }
    const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
    src.buffer=noise;filter.frequency.setValueAtTime(kind==='fly'?350:3700,ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(kind==='fly'?3000:100,ctx.currentTime+length);
    gain.gain.value=kind==='fly'?.16:.45;
    src.connect(filter);filter.connect(gain);gain.connect(mixer?.sfx||ctx.destination);src.start();
  }
  function stop(){if(active){active.pause();active.currentTime=0;active=null;}if(drum){drum.pause();drum.currentTime=0;drum=null;}}
  function play(kind){
    if(!enabled||!unlocked||typeof Audio==='undefined'||!waves[kind]||(installed&&!installed.has(waves[kind])))return;
    stop();
    if(!samples[kind]){
      const sample=new Audio('/media/'+waves[kind]+'.wav');
      sample.preload='auto';
      sample.volume=kind==='drum'?.29:.36;
      if(mixer&&ctx.createMediaElementSource)ctx.createMediaElementSource(sample).connect(kind==='drum'?mixer.sfx:mixer.people);
      samples[kind]=sample;
    }
    const sample=samples[kind];
    sample.currentTime=0;
    if(kind==='drum')drum=sample;else active=sample;
    sample.play().catch(()=>{});
  }
  function say(line,spoken=line,priority=true){clearTimeout(announcement);const box=$('showmaster'),text=$('hostLine');if(!box||!text)return;text.textContent=line;box.hidden=false;box.classList.remove('host-pop');void box.offsetWidth;box.classList.add('host-pop');if(spoken)StageAudio.speak(spoken,'host',priority);}
  function shout(line,kind='talk',deferVoice=false){
    if(!line)return;const box=$('crowdStrip'),text=$('crowdLine');if(!box||!text)return;
    clearTimeout(shoutTimer);clearTimeout(voiceLater);lastShoutAt=Date.now();box.hidden=false;box.dataset.kind=kind;text.textContent=line;box.classList.remove('heckle-pop');void box.offsetWidth;box.classList.add('heckle-pop');document.body?.setAttribute('data-heckle',kind);
    let attempts=0;const trySpeak=()=>{if(!StageAudio.speak(line,'crowd',false)&&++attempts<15)voiceLater=setTimeout(trySpeak,375);};
    if(deferVoice)voiceLater=setTimeout(trySpeak,1600);else trySpeak();
    shoutTimer=setTimeout(()=>{box.hidden=true;document.body?.setAttribute('data-heckle','idle');},deferVoice?10300:4700);
  }
  const heckle=event=>StageAudio.pickTake('crowd',event);
  const hostTake=event=>StageAudio.pickTake('host',event);
  function observe(s,seconds){
    if(s.phase!=='guess'||!roundState||roundState.code!==s.code||roundState.round!==s.round)return;
    StageAudio.urgency(seconds);document.body?.setAttribute('data-urgency',seconds>0&&seconds<=12?'high':'normal');
    for(let i=0;i<s.players.length;i++)if(s.players[i].locked&&!observedLocks[i]){
      observedLocks[i]=true;
      if(Date.now()-lastShoutAt>1600&&seconds>3)shout(heckle('lock'),'clap');
    }
    if(heardTimes.has(seconds))return;
    const comment=Crowd.timeComment(s,seconds);
    if(comment){if(seconds===12)comment.line=heckle('slow');heardTimes.add(seconds);if(Date.now()-lastShoutAt>6500||seconds<=12)shout(comment.line,comment.kind);}
  }
  function react(kind,line,crowdLine,crowdType,spokenPrefix=''){const audience=$('audience'),banner=$('audienceCall'),chip=$('hostReaction');clearTimeout(reactionTimer);stop();StageAudio.setMode(kind==='fanfare'?'finished':'result');if(line)say(line,hosts.includes(line)?line:(spokenPrefix?spokenPrefix+' ':'')+line);if(crowdLine)shout(crowdLine,crowdType||kind,true);const call=({clap:'APPLAUS!',boo:'BUUUH!',gasp:'OOOH!',fanfare:'STANDING OVATION!'})[kind]||'';if(audience){audience.dataset && (audience.dataset.reaction=kind);if(banner)banner.textContent=call;}if(chip){chip.textContent=call;chip.hidden=!call;}document.body?.setAttribute('data-show',kind);if(kind!=='idle')play(kind);reactionTimer=setTimeout(()=>{if(audience?.dataset)audience.dataset.reaction='idle';document.body?.setAttribute('data-show','idle');if(chip)chip.hidden=true;},4100);}
  let announcement, lastStudio='', lastLobby='';
  function reset(){stopEffects();clearTimeout(announcement);clearTimeout(reactionTimer);clearTimeout(shoutTimer);clearTimeout(voiceLater);StageAudio.cancelSpeech();StageAudio.setMode('lobby');stop();const a=$('audience'),chip=$('hostReaction'),crowd=$('crowdStrip');if(a?.dataset)a.dataset.reaction='idle';if(chip)chip.hidden=true;if(crowd)crowd.hidden=true;roundState=null;observedLocks=[];heardTimes.clear();lastShoutAt=0;document.body?.setAttribute('data-show','idle');document.body?.setAttribute('data-urgency','normal');document.body?.setAttribute('data-heckle','idle');document.body?.setAttribute('data-phase','landing');}
  function pick(list,seed){return list[Math.abs(seed)%list.length];}
  function seed(s){return String(s.code||'').split('').reduce((x,c)=>x+c.charCodeAt(0),0)+s.round*7;}
  const {host:hosts}=StageAudio.recordings;
  const roasts=[
    'Bei der Antwort hat sogar der Teleprompter „Fick dich“ angezeigt.',
    'Das war geistige Fahrerflucht. Und wir haben dein Kennzeichen.',
    'Dein Bauchgefühl ist eine verdammte Abrissbirne.',
    'Die Regie hat deinen Tipp unter Pissbrühe archiviert. Direkt neben dem alten Quellcode.',
    'Die Regie hat gerade deinen Bildungsweg als Cold Case gemeldet.',
    'Wir haben die Antwort eingeschläfert. Sie hat sich nur noch gequält.',
    'So selbstbewusst hat hier zuletzt der Typ mit dem falschen Fallschirm geguckt.'
  ];
  function verdict(r,s){
    const v=Crowd.verdict(r,s),n=seed(s);
    const errors=r.entries.map(e=>e.error??Infinity);
    const bad=v.kind==='boo'||v.crowdType==='boo'&&v.kind==='clap'?Number(errors[1]>errors[0]):-1;
    globalThis.director?.react(r,s,bad);
    if(bad>=0){
      const loser=r.entries[bad];
      if(loser.guess!==null&&v.kind==='boo'){
        v.line=s.round===1?hosts[5]:n%4===0?hosts[6]:n%4===1?loser.name+'! '+pick(roasts,n+s.round):hostTake('roast');
      }
      v.crowd=heckle(loser.guess===null?'timeout':r.type==='sort'?'sortbad':r.type==='map'?'mapbad':'bad');
    }else if(v.kind==='clap'){
      v.line=hosts[7];
      v.crowd=heckle('win');
    }else if(r.entries.every(e=>e.won)){
      v.crowd=heckle('tie');
    }else{
      const close=Math.abs(errors[0]-errors[1])<=Math.max(...errors)*.15;
      v.line=hostTake(close?'close':'point');
      if(v.crowdType==='boo')v.crowd=heckle('bad');
    }
    return v;
  }
  function phase(s){
    reset();const n=seed(s),p=s.players||[];roundState={code:s.code,round:s.round};observedLocks=p.map(x=>Boolean(x.locked));
    StageAudio.setMode(s.phase==='guess'?'guess':s.phase==='reveal'?'reveal':s.phase==='finished'?'finished':'lobby');
    if(s.phase==='lobby'){
      const lobbyKey=s.code+p.length;
      const line=hostTake(p.length===2?'ready':'lobby');
      say(line,lobbyKey===lastLobby?false:line);
      lastLobby=lobbyKey;
    }else lastLobby='';
    if(s.phase==='guess'){
      const intro=s.question?.type==='sort'?'Fünf Karten. Zehn Paare. Die Uhr läuft.':s.question?.type==='map'?'Ein Pin pro Kopf. Wer liegt näher dran?':pick(['Schätzen, nicht googeln. Die Zuschauer haben euch im Blick.','Und jetzt: einmal tief in den Bauch hören.','Die richtige Einheit ist übrigens keine Dekoration.','Wer zu lange nachdenkt, hat schon halb verloren.','Neue Runde, neues Glück. Traut euch!','Hand aufs Herz: Wie viel ist das wohl?'],n);
      const studio=s.question?.type||'estimate';
      if(s.round===1&&s.deadline-s.now>s.roundMs){
        StageAudio.setMode('intro');say(hosts[0]);fx('fly');lastStudio=studio;
        announcement=setTimeout(()=>{StageAudio.setMode('guess');say(intro,'Runde eins. '+s.question.prompt)},Math.max(0,s.deadline-s.now-s.roundMs));
      }else if(lastStudio!==studio){fx('sweep');
        say(hosts[{map:2,sort:3,estimate:4}[studio]]);
        announcement=setTimeout(()=>say(intro,s.question.prompt),4520);
        lastStudio=studio;
      }else {say(hostTake('round'));announcement=setTimeout(()=>say(intro,s.question.prompt),4100);}
      document.body?.setAttribute('data-phase','guess');
    }else document.body?.setAttribute('data-phase',s.phase);
    if(s.phase==='reveal'){say(pick(['Jetzt wird es unangenehm spannend.','Trommelwirbel, bitte!','Die Redaktion hat nachgemessen …','Das Studio hält den Atem an.'],n),false);document.body?.setAttribute('data-show','drum');play('drum');}
    if(s.phase==='finished'){fx('victory');const [a,b]=p;react('fanfare',hostTake(a.score===b.score?'draw':'final'),heckle('final'),'clap');}
  }
  function init(){const audience=$('audience');if(audience)for(const side of ['left','right']){const el=$('crowd-'+side);if(el)el.innerHTML='';}
    const particles=$('stageParticles');if(particles)particles.innerHTML=Array.from({length:48},(_,i)=>'<i style="--x:'+((i*47)%100)+'%;--rot:'+(i*73)+'deg;--delay:'+(i%11*.045)+'s;--c:'+['#e6fc71','#b8a5ff','#ffdc90','#f8f6ff'][i%4]+';--drift:'+((i*71)%180-90)+'px"></i>').join('');
    toggleLabel();if(typeof fetch==='function')fetch('/health',{cache:'no-store'}).then(r=>r.json()).then(r=>{if(Array.isArray(r.sounds))installed=new Set(r.sounds);toggleLabel();}).catch(()=>{});const b=$('soundToggle');if(b)b.onclick=()=>{unlock();enabled=!enabled;try{localStorage.setItem('pmd-sound',enabled?'on':'off')}catch{}if(!enabled){stop();stopEffects()}else cue('lock');toggleLabel();};
    StageAudio.init(unlock);
  }
  return {connectMixer,syncMixer,fx,play,photo,picture,init,phase,verdict,react,stop,reset,say,cue,observe,shout};
})();
globalThis.Show=Show;
Show.init();
