/* Identical fixed-step simulation for the CRT and server scoring. */
export const frames=1200, countdown=3000;
export function course(seed){
 let n=seed;
 const pick=k=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return Math.floor(n/4294967296*k)};
 return Array.from({length:12},(_,i)=>({at:120+92*i+pick(18),high:!!pick(2),star:100+pick(3)*76}));
}
export function run(seed){
 const obstacles=course(seed);
 const p={tick:0,x:176,y:0,vy:0,duck:false,score:0,combo:0,hit:-99,bonus:-99,obstacles};
 let prev=0;
 p.step=keys=>{
  p.tick++;
  p.x=Math.min(270,Math.max(80,p.x+((keys&2?1:0)-(keys&1))*4));
  p.duck=!!(keys&8)&&p.y===0;
  if((keys&4)&&!(prev&4)&&!p.y&&!p.duck)p.vy=11;
  prev=keys;
  p.y=Math.max(0,p.y+p.vy);p.vy=p.y?p.vy-.55:0;
  for(const o of obstacles){
   const dx=176+(o.at-p.tick)*5-p.x;
   if(!o.checked&&Math.abs(dx)<24&&(o.high?!p.duck:p.y<32)){
    o.checked='hit';p.hit=p.tick;p.combo=0;
   }
   if(!o.checked&&dx<=-24){o.checked='pass';p.score+=75;p.combo++}
   if(p.tick===o.at-44&&Math.abs(p.x-o.star)<29){p.score+=25;p.bonus=p.tick}
  }
 };
 return p;
}
export function replay(seed,inputs){
 if(!Array.isArray(inputs)||inputs.length>480)return null;
 const p=run(seed);let mask=0,last=-1;
 for(const event of inputs){
  if(!Number.isInteger(event)||event<0||event>=frames*16)return null;
  const tick=event>>4;
  if(tick<=last)return null;
  while(p.tick<tick)p.step(mask);
  mask=event&15; last=tick;
 }
 while(p.tick<frames)p.step(mask);
 return p.score;
}
