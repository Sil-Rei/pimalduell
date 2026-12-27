'use strict';
/* Two local studio tracks with a synthesized fallback. */
const StageAudio=(()=>{
  const $=id=>document.getElementById(id);
  const read=k=>{try{return localStorage.getItem('pmd-'+k)!=='off'}catch{return true}};
  const write=(k,v)=>{try{localStorage.setItem('pmd-'+k,v?'on':'off')}catch{}};
  let music=read('music'),voice=read('voice'),ctx=null,master=null,bus=null,noise=null,next=0,step=0,mode='lobby',urgent=false,clock=null,started=false,activated=false,voiceEpoch=0,ducked=false,voiceTimer=null,currentUtterance=null;
  const speech=typeof window!=='undefined'&&window.speechSynthesis;
  const voices=()=>speech?.getVoices?.()||[];
  // ElevenLabs studio takes. Text doubles as the accessible caption.
  const takes=[
    ["host","welcome","Willkommen bei Pi mal Duell! Der Pilot hat keinen Führerschein."],
    ["host","six","Sechs. Sieben. Mehr Finger waren nicht im Budget."],
    ["host","map","Ab ins Kartenstudio! Euer Navi hat sich krankgemeldet."],
    ["host","sort","Willkommen im Sortierwerk! Und jetzt bringt den Scheiß in Ordnung."],
    ["host","estimate","Das Schätzlabor! Wir messen die Grenzen eurer Bildung."],
    ["host","tomato","Oh, eine Tomate! Die hat mehr Punkte als du."],
    ["host","blur","Die Regie fragt, ob wir dein Gesicht verpixeln sollen."],
    ["host","applause","Applaus! Das war verdammt nah dran!"],
    ["crowd","bad","Wer hat denn den Vollpfosten eingeladen?"],
    ["crowd","bad","Mein Mann ist seit acht Jahren tot. Der wär näher dran."],
    ["crowd","bad","Alter, war das deine Postleitzahl?"],
    ["crowd","bad","Wirf die Tomate! Die große!"],
    ["crowd","mapbad","Im Atlas steht das unter Vollkatastrophe."],
    ["crowd","mapbad","So, jetzt brauchst du ein U-Boot, du Held!"],
    ["crowd","sortbad","Mein Gott, der sortiert nach Sympathie."],
    ["crowd","sortbad","Du solltest die ordnen, nicht mischen!"],
    ["crowd","slow","Schätzchen, ich hab nicht mehr so viel Zeit."],
    ["crowd","slow","Mach hin, ich park im Halteverbot!"],
    ["crowd","win","Alter, wie zur Hölle wusstest du das?"],
    ["crowd","win","Der hat doch einen Knopf im Ohr!"],
    ["crowd","tie","Zweimal derselbe Blödsinn. Faszinierend."],
    ["crowd","tie","Seid ihr miteinander verwandt?"],
    ["crowd","timeout","Eine Schweigeminute für den letzten Gedanken."],
    ["crowd","timeout","Bist du eingepennt, du Klappspaten?"],
    ["host","lobby","Willkommen im Studio! Wo bleibt der zweite Kandidat?"],
    ["host","ready","Zwei Kandidaten. Zusammen fast ein Abitur. Los geht's!"],
    ["host","final","Was für ein Finale! Jetzt die Hand geben. Oder direkt Revanche."],
    ["host","draw","Unentschieden. Das schreit nach einer Revanche!"],
    ["host","roast","Das war geistige Fahrerflucht. Und wir haben dein Kennzeichen."],
    ["host","roast","Die Redaktion hat deine Antwort eingeschläfert. Sie hat sich nur noch gequält."],
    ["host","close","Das war eng! Ich brauch die Zeitlupe."],
    ["host","point","Ein Punkt. Den kann dir jetzt keiner mehr wegnehmen. Leider."],
    ["host","round","Nächste Runde! Diesmal gerne mit eingeschaltetem Gehirn."],
    ["host","round","Die Regie hat die Haftung ausgeschlossen. Weiter geht's."],
    ["host","round","Alles auf Anfang. Und jetzt konzentriert euch!"],
    ["crowd","lock","Der hat einfach irgendwas gedrückt!"],
    ["crowd","lock","So schnell? Das war geraten!"],
    ["crowd","lock","Interessant. Das Selbstvertrauen ist jedenfalls da."],
    ["crowd","lock","Mein Enkel macht das auch immer falsch."],
    ["crowd","bad","Das war jetzt aber wirklich Scheiße."],
    ["crowd","bad","Ist der aus dem Publikum oder arbeitet der hier?"],
    null,
    ["crowd","sortbad","Bruder, andersrum wäre das fast gut gewesen."],
    ["crowd","win","Na endlich! Das hat sich ja gelohnt!"],
    ["crowd","slow","Komm jetzt, die Parkuhr läuft!"],
    ["crowd","final","Revanche! Ich setz wieder auf den Falschen!"],
    ["crowd","final","Noch eine Runde! Ich kann nicht mehr!"]
  ];
  const recordings={host:[],crowd:[]},byText=new Map(),bags=new Map();
  takes.forEach((take,i)=>{
    if(!take)return;
    const [role,event,text]=take;
    recordings[role].push(text);
    byText.set(text,{role,event,i});
  });
  function pickTake(role,event){
    const key=role+event;
    let bag=bags.get(key);
    if(!bag?.length){
      bag=recordings[role].filter(text=>byText.get(text).event===event);
      for(let i=bag.length-1;i>0;i--){
        const j=Math.floor(Math.random()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]];
      }
      bags.set(key,bag);
    }
    return bag.pop();
  }
  let source=null,reader=false,mixer=null,utteranceRole=null;
  try{reader=localStorage.getItem('pmd-reader')==='on'}catch{}
  const samples=new Map();
  function sample(i){
    if(!samples.has(i))samples.set(i,fetch('/media/stimmen/take-'+i+'.mp3')
      .then(r=>{if(!r.ok)throw Error('Aufnahme fehlt');return r.arrayBuffer()})
      .then(bytes=>ctx.decodeAudioData(bytes)).catch(()=>{samples.delete(i);return null}));
    return samples.get(i);
  }
  function prepare(){
    if(typeof fetch!=='function'||!ctx?.decodeAudioData)return;
    for(const i of [0,1,2,3,4,5,24,25])sample(i);
  }
  function recorded(text,role,priority){
    const take=byText.get(text);
    if(!take||!ctx?.decodeAudioData)return;
    if(!priority&&(source||currentUtterance||speech?.speaking))return false;
    cancelSpeech();
    const epoch=voiceEpoch;
    const node=source=ctx.createBufferSource();
    sample(take.i).then(buffer=>{
      if(source!==node||epoch!==voiceEpoch)return;
      if(!buffer){source=null;return}
      const gain=ctx.createGain();gain.gain.value=role==='crowd'?.78:.97;
      node.buffer=buffer;node.connect(gain);gain.connect(mixer?.[role]||ctx.destination);
      setDucking(true);speaking(role);
      node.onended=()=>{if(source===node){source=null;setDucking(false);speaking('none')}};
      node.start();
    });
    return true;
  }
  function label(){
    for(const [id,value,word] of [['musicToggle',music,'Musik'],['voiceToggle',voice,'Stimme']]){
      const el=$(id);if(!el)continue;el.textContent=word+(value?' an':' aus');el.setAttribute('aria-pressed',String(value));el.title=word+(value?' ausschalten':' einschalten');
      if(id==='voiceToggle'&&!speech&&typeof Audio==='undefined'){el.disabled=true;el.textContent='Stimme n/v';el.title='Sprachausgabe wird von diesem Browser nicht unterstützt.'}
    }
  }
  const hz=n=>440*Math.pow(2,(n-69)/12);
  // Original four-bar harmonic movement; bass and syncopated synth stabs
  // are intentionally designed to stay below dialogue, not imitate a theme.
  const progression=[
    {bass:38,chord:[62,65,69,76],color:[74,77,81,79]},
    {bass:34,chord:[58,62,65,72],color:[74,77,81,72]},
    {bass:41,chord:[60,65,69,74],color:[72,76,77,81]},
    {bass:36,chord:[60,64,67,74],color:[72,79,76,74]}
  ];
  let loading=false,tracks=null,meter=null,bins=null;
  async function loadScore(){
    if(!ctx.decodeAudioData||typeof fetch!=='function')return;
    loading=true;
    try{
      const buffers=await Promise.all(['theme','pulse'].map(async name=>{
        const res=await fetch('/media/'+name+'.mp3');
        if(!res.ok)throw Error(name);
        return ctx.decodeAudioData(await res.arrayBuffer());
      }));
      meter=ctx.createAnalyser();meter.fftSize=1024;meter.smoothingTimeConstant=.48;
      meter.maxDecibels=-12;bins=new Uint8Array(6);meter.connect(master);
      // Both cues have a 32-second cycle. Keep their playheads running through cuts.
      const when=ctx.currentTime+.04;
      tracks=buffers.map(buffer=>{
        const src=ctx.createBufferSource(),mix=ctx.createGain();
        src.buffer=buffer;src.loop=true;src.loopStart=3.98;src.loopEnd=35.98;
        mix.gain.value=0;src.connect(mix).connect(meter);src.start(when);
        return {src,mix};
      });
      mixScore();gainTarget();
    }catch{next=ctx.currentTime+.05}
    finally{loading=false}
  }
  function mixScore(){
    if(!tracks)return;
    const tension=mode==='guess'||mode==='reveal';
    tracks.forEach(({src,mix},i)=>{
      mix.gain.setTargetAtTime(i===Number(tension)?1:0,ctx.currentTime,.12);
      src.playbackRate.setTargetAtTime(i&&urgent?1.07:1,ctx.currentTime,.55);
    });
  }
  function energy(){
    if(!music||!meter||document.hidden)return 0;
    meter.getByteFrequencyData(bins);
    return Math.max(0,Math.min(1,(Math.max(bins[1],bins[2],bins[3])-154)/86));
  }
  function gainTarget(){
    if(!master||!ctx)return;
    const inPreview=!globalThis.director||document.body?.classList.contains('demo');
    const level=(!music||document.hidden||!inPreview)?0:ducked?.13:tracks?({guess:.39,reveal:.21,result:.32,finished:.55}[mode]??.48):.34;
    master.gain.cancelScheduledValues(ctx.currentTime);master.gain.setTargetAtTime(level,ctx.currentTime,.11);
  }
  function unlock(context,routes){
    activated=true;if(started||!context)return;ctx=context;mixer=routes;started=true;prepare();
    master=ctx.createGain();master.gain.value=0;
    const compressor=ctx.createDynamicsCompressor();compressor.threshold.value=-16;compressor.knee.value=18;compressor.ratio.value=5;compressor.attack.value=.015;compressor.release.value=.15;
    master.connect(compressor);compressor.connect(mixer?.music||ctx.destination);
    bus=ctx.createGain();bus.connect(master);
    noise=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.35),ctx.sampleRate);
    const data=noise.getChannelData(0);let r=98571;for(let i=0;i<data.length;i++){r=(Math.imul(r,1664525)+1013904223)|0;data[i]=(r>>>0)/2147483648-1;}
    loadScore();next=ctx.currentTime+.07;clock=setInterval(schedule,35);gainTarget();schedule();
  }
  function tone(n,t,d,amp,type='triangle',cut=1500,slide=null){
    const o=ctx.createOscillator(),g=ctx.createGain(),f=ctx.createBiquadFilter();o.type=type;o.frequency.setValueAtTime(hz(n),t);
    if(slide!==null)o.frequency.exponentialRampToValueAtTime(hz(slide),t+Math.min(d,.14));
    f.type='lowpass';f.frequency.value=cut;f.Q.value=.75;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,amp),t+.009);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(f).connect(g).connect(bus);o.start(t);o.stop(t+d+.02);
  }
  function percussion(t,d,vol,filterFreq,type='highpass'){
    const src=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();src.buffer=noise;f.type=type;f.frequency.value=filterFreq;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);src.connect(f).connect(g).connect(bus);src.start(t);src.stop(t+d+.015);
  }
  function kick(t,vol=.16){
    const o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.setValueAtTime(116,t);o.frequency.exponentialRampToValueAtTime(48,t+.085);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+.22);o.connect(g).connect(bus);o.start(t);o.stop(t+.24);
  }
  function beat(index,t){
    const k=index%16,bar=Math.floor(index/16)%4,p=progression[bar],lobby=mode==='lobby',reveal=mode==='reveal',done=mode==='finished',result=mode==='result';
    const energy=urgent&&!lobby&&!reveal,fast=energy||reveal;
    if(reveal){
      // Quiet rising harmonic tension underneath the number counter.
      if(k%2===0)tone(p.bass+(k>=8?12:0),t,.18,.12,'sine',750);
      if(k%4===0)tone(p.color[(k/4)%4],t,.22,.038,'triangle',1800);
      percussion(t,.06,k%4===0?.025:.014,4800);return;
    }
    if([0,8,11].includes(k)||(!lobby&&k===4)||fast&&k===14)kick(t,lobby?.095:.145);
    if(k===4||k===12){percussion(t,.16,lobby?.035:.065,1300,'bandpass');tone(45,t,.07,.022,'triangle',600);}
    if(k%2===0||fast)percussion(t,k===14?.13:.055,k%4===0?.016:.025,6500);
    const bassSteps=[0,3,6,8,10,14];if(bassSteps.includes(k)){const note=p.bass+(k===6?12:k===14?7:0);tone(note,t,k===0?.34:.17,lobby?.076:.11,'triangle',520);}
    if([2,7,10,15].includes(k)){
      const chord=done?[p.chord[0]+12,p.chord[1]+12,p.chord[2]+12]:p.chord;
      for(const [i,n] of chord.entries())tone(n,t+i*.008,done?.34:.19,lobby?.014:.021,'triangle',lobby?1200:2100);
    }
    if([1,5,9,13].includes(k)&&!lobby)tone(p.color[(Math.floor(k/4)+bar)%4],t,.12,result?.024:.035,'sine',2200);
    if(fast&&[3,7,11,15].includes(k))tone(p.color[(k>>2)%4]+12,t,.07,.025,'triangle',3200);
  }
  function schedule(){
    if(loading||tracks||!ctx||ctx.state!=='running')return;
    if(!music||document.hidden||globalThis.director&&!document.body.classList.contains("demo")){next=ctx.currentTime+.07;return;}
    if(next<ctx.currentTime-.05)next=ctx.currentTime+.04;
    const bpm=mode==='lobby'?109:mode==='reveal'?140:urgent?146:mode==='finished'?124:120;
    while(next<ctx.currentTime+.16){beat(step++,next);next+=60/bpm/4;}
  }
  function setMode(value){
    if(mode===value&&!urgent){gainTarget();return;}mode=value;urgent=false;step=0;
    mixScore();if(ctx&&bus&&!tracks){const old=bus;old.gain.setTargetAtTime(0,ctx.currentTime,.045);bus=ctx.createGain();bus.connect(master);next=ctx.currentTime+.065;setTimeout(()=>{try{old.disconnect()}catch{}},450);}
    gainTarget();
  }
  function urgency(seconds){const now=seconds<=12&&seconds>0;if(now!==urgent){urgent=now;mixScore();gainTarget();}}
  function setDucking(value){ducked=value;gainTarget();}
  function speaking(role){document.body?.setAttribute?.('data-speaking',role);}
  function cancelSpeech(){
    if(source){if(source.buffer)source.stop();source=null;}
    voiceEpoch++;clearTimeout(voiceTimer);if(speech){try{speech.cancel()}catch{}}
    currentUtterance=null;setDucking(false);speaking('none');
  }
  function syncMixer(){
    if(currentUtterance&&mixer?.level(utteranceRole)===0)cancelSpeech();
  }
  function speak(text,role='host',priority=false){
    if(!voice||!activated||!text||document.hidden)return false;
    const played=recorded(text,role,priority);if(played!==undefined)return played;
    if(ctx?.decodeAudioData&&!reader)return true;
    if(!speech||source&&!priority)return false;
    if(!priority&&speech.speaking)return false;
    if(priority)cancelSpeech();
    const epoch=++voiceEpoch,u=new SpeechSynthesisUtterance(String(text).slice(0,650));const variation=Array.from(u.text||'').reduce((n,c)=>n+c.charCodeAt(0),0)%5;u.lang='de-DE';u.rate=role==='crowd'?1.06+variation*.035:1.04;u.pitch=role==='crowd'?1.03+variation*.085:.90;u.volume=.88*(mixer?.level(role)??1);
    const german=voices().filter(v=>/^de([_-]|$)/i.test(v.lang));const local=german.filter(v=>v.localService);
    const candidates=local.length?local:german;
    if(candidates.length)u.voice=candidates[role==='crowd'&&candidates.length>1?1+variation%(candidates.length-1):0];
    if(!u.volume)return false;
    utteranceRole=role;currentUtterance=u;setDucking(true);speaking(role);const end=()=>{if(epoch===voiceEpoch){clearTimeout(voiceTimer);currentUtterance=null;setDucking(false);speaking('none');}};
    u.onstart=()=>{if(epoch===voiceEpoch)speaking(role)};u.onend=end;u.onerror=end;clearTimeout(voiceTimer);voiceTimer=setTimeout(end,Math.max(5000,u.text.length*120));
    try{speech.speak(u);return true}catch{end();return false}
  }
  function init(activate){
    label();
    const button=$('readerToggle');
    if(button){
      function labelReader(){button.textContent=reader?'Vorlesen an':'Vorlesen aus';button.setAttribute('aria-pressed',String(reader))}
      button.hidden=!speech;labelReader();
      button.onclick=()=>{activate();reader=!reader;write('reader',reader);labelReader();if(!reader&&currentUtterance)cancelSpeech()};
    }
    const m=$('musicToggle'),v=$('voiceToggle');
    if(m)m.onclick=()=>{activate();music=!music;write('music',music);gainTarget();label();};
    if(v)v.onclick=()=>{activate();voice=!voice;write('voice',voice);if(!voice)cancelSpeech();else speak(recordings.host[7],'host',true);label();};
    document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelSpeech();gainTarget();if(ctx)next=ctx.currentTime+.07;});
  }
  return{energy,init,unlock,syncMixer,setMode,urgency,speak,cancelSpeech,recordings,pickTake};
})();
