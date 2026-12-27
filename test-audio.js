'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const events=[],settings=new Map(),elements=new Map();let sequence;
const param=()=>({value:0,setValueAtTime(){},exponentialRampToValueAtTime(){},cancelScheduledValues(){},setTargetAtTime(v){events.push(['gain',v])}});
const node=()=>({gain:param(),frequency:param(),Q:param(),threshold:param(),knee:param(),ratio:param(),attack:param(),release:param(),connect(n){return n},disconnect(){},start(t){events.push(['sound',t])},stop(){}});
const ctx={sampleRate:1000,currentTime:0,state:'running',destination:node(),createGain:node,createDynamicsCompressor:node,createBiquadFilter:node,createOscillator:node,createBufferSource:node,createBuffer(){return{getChannelData(){return new Float32Array(350)}}}};
const speech={speaking:false,getVoices(){return [{lang:'de-DE',localService:true},{lang:'de-DE',localService:true}]},speak(u){events.push(['speech',u.text,u.voice,u.pitch]);this.speaking=true;this.last=u},cancel(){this.speaking=false;events.push(['cancel'])}};
const document={hidden:false,getElementById(id){if(!elements.has(id))elements.set(id,{setAttribute(){}});return elements.get(id)},addEventListener(){}};
const sandbox=vm.createContext({window:{speechSynthesis:speech},SpeechSynthesisUtterance:function(text){this.text=text},document,localStorage:{getItem:k=>settings.get(k),setItem:(k,v)=>settings.set(k,v)},setInterval:fn=>{sequence=fn;return 1},setTimeout:()=>0,clearTimeout(){},ctx});
vm.runInContext(fs.readFileSync(path.join(__dirname,'public/stage-audio.js'),'utf8'),sandbox);
const run=s=>vm.runInContext(s,sandbox);
const script=fs.readFileSync(path.join(__dirname,'public/stage-audio.js'),'utf8');
const takes=JSON.parse(script.match(/const takes=(\[[\s\S]*?\]);/)[1]);
for (const [i,take] of takes.entries()) {
  if(!take)continue;
  const clip=path.join(__dirname,'public/media/stimmen','take-'+i+'.mp3');
  assert.ok(fs.statSync(clip).size>5000,'missing or empty studio recording '+i);
}
for (const [role,events] of [['host',['welcome','six','map','sort','estimate','tomato','blur','applause','ready','lobby','round','draw','final','close','point','roast']],['crowd',['bad','sortbad','mapbad','slow','win','lock','final','timeout','tie']]]) {
  for(const event of events){
    const pool=takes.filter(t=>t&&t[0]===role&&t[1]===event);
    assert.ok(pool.length,'missing recording for '+event);
    const played=new Set(pool.map(()=>run('StageAudio.pickTake("'+role+'","'+event+'")')));
    assert.equal(played.size,pool.length,'no repeated takes before cycling');
  }
}
run('StageAudio.init(()=>{});StageAudio.unlock(ctx)');
assert.ok(events.some(e=>e[0]==='sound'),'music begins after unlocking');
run('StageAudio.setMode("guess");StageAudio.urgency(10)');ctx.currentTime=.5;sequence();assert.ok(events.filter(e=>e[0]==='sound').length>5,'adaptive score schedules multiple notes');
assert.equal(run('StageAudio.speak("Ada, dein Tipp steht.","host",true)'),true);
assert.ok(events.some(e=>e[0]==='speech'&&e[1].includes('Ada')));
assert.ok(events.some(e=>e[0]==='gain'&&e[1]===.13),'music ducks for speech');
assert.equal(run('StageAudio.speak("Crowd","crowd",false)'),false,'no overlapping utterances');
speech.speaking=false;speech.last.onend();
assert.equal(run('StageAudio.speak("Bob, du Zahlenclown!","crowd",false)'),true);
assert.ok(events.filter(e=>e[0]==='speech').at(-1)[3]>=1.03);
elements.get('voiceToggle').onclick();assert.equal(settings.get('pmd-voice'),'off');assert.equal(run('StageAudio.speak("Aus","host",true)'),false);
elements.get('musicToggle').onclick();assert.equal(settings.get('pmd-music'),'off');const before=events.filter(e=>e[0]==='sound').length;ctx.currentTime=1.5;sequence();assert.equal(events.filter(e=>e[0]==='sound').length,before);
console.log('PASS · adaptive browser score · speech ducking · nonoverlapping utterances · independent toggles');
