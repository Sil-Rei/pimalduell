'use strict';
// Gemeinsames Werkzeug der Tests: Server starten, Uhr vorstellen, Duell aufbauen.
const {server,rooms}=require('./server');
let base,clock=0;const realNow=Date.now;Date.now=()=>realNow()+clock;
const realFetch=globalThis.fetch;
async function post(action,data){const res=await realFetch(base+'/api/'+action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});return [res.status,await res.json()];}
const get=path=>realFetch(base+path);
async function match(options={}){
  const [,c]=await post('create',{name:'Ada',total:5,jokers:[],pick:false,...options}),a={code:c.state.code,token:c.token},[,j]=await post('join',{code:a.code,name:'Bob'}),b={code:a.code,token:j.token};
  const [,s]=await post('start',a);return {a,b,s,room:rooms.get(a.code)};
}
async function next(m,phase){if(phase==='reveal'&&m.room.hold)clock+=Math.max(0,m.room.hold-Date.now())+5;const round=m.room.roundIndex+1;await post('next',{...m.a,phase,round});return (await post('next',{...m.b,phase,round}))[1];}
// Bringt ein Duell bis zur nächsten Eingabe.
async function toGuess(m){if(m.room.phase==='intro')await next(m,'intro');if(m.room.phase==='reveal')await next(m,'reveal');if(m.room.phase==='announce')await next(m,'announce');return (await post('state',m.a))[1];}
// Alle Fragen eines Spiels und die gerade laufende.
const dealt=(m,g=0)=>m.room.sets[g].questions,current=m=>dealt(m,m.room.gameIndex)[m.room.part];
function run(name,fn){(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));base='http://127.0.0.1:'+server.address().port;const info=await fn();console.log('PASS · '+name+(info?' · '+info:''));})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>{server.close();server.closeAllConnections?.();});}
module.exports={dealt,current,post,get,match,next,toGuess,run,rooms,forward:ms=>{clock+=ms;}};
