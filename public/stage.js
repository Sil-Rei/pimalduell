import {createAudience,faceRig,textile,yarn,felt} from './cast.js';
import * as T from './three.js';

// One camera, three practical sets. World units are metres.
const pi=Math.PI, sin=Math.sin, cos=Math.cos, clamp=x=>Math.max(0,Math.min(1,x)), smooth=x=>clamp(x)**2*(3-2*clamp(x));
const scene=new T.Scene(), camera=new T.PerspectiveCamera(42,1,.08,65);
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let renderer, current, mode, start=0, intro=0, last=0, shot='', impact=-99, hit=-1, winner=-1, frameId;
let lockedAt=-100;
let deployed=false,smashed=false,splashed=false;
const clock=()=>performance.now()/1000;
const mesh=(parent,geometry,color,x,y,z,w=1,h=1,d=1)=>{
 const obj=geometry?new T.Mesh(geometry,color.isMaterial?color:paint(color)):new T.Group();
 obj.position.set(x,y,z);obj.scale.set(w,h,d);parent.add(obj);return obj;
};
const paints=new Map();
function paint(color){
 if(!paints.has(color))paints.set(color,textile(new T.MeshStandardMaterial({color}),yarn,1.52));
 return paints.get(color);
}
const neon=color=>new T.MeshBasicMaterial({color});
const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,20,14),tube=new T.CylinderGeometry(1,1,1,36);
const group=(p,x=0,y=0,z=0)=>mesh(p,null,null,x,y,z);
const box=(p,...v)=>mesh(p,cube,...v),ball=(p,...v)=>mesh(p,sphere,...v),cyl=(p,...v)=>mesh(p,tube,...v);
const ring=(p,c,x,y,z,r,b=.034)=>mesh(p,new T.TorusGeometry(r,b,8,72),c,x,y,z);
const frost=neon(0x65f0ff),ice=neon(0xd2b5ff),pink=neon(0xff4424),white=neon(0xecfaff);
const ink=0x292335,navy=0x294769,skin=[0xd79261,0x85402b,0xf4a073],sides=[-1,1];
const hemi=new T.HemisphereLight(0xfff0e2,0xa88399,1.16),key=new T.DirectionalLight(0xffeee0,1.91),rim=new T.DirectionalLight(0x91ceff,1.92);
key.position.set(-4,7,5);rim.position.set(1,4,-5);
scene.add(hemi,key,rim);scene.fog=new T.Fog(0x061124,14,34);
// Lighting palette: haze, metallic trim, two banks of LED fins and the video wall.
const colors={
 mix:[0x302744,0xd9c4b8,0x318e99,0xca6487,'#424e7b','#343251','#282242'],
 estimate:[0x180832,0xdaafff,0x8647ff,0xff4672,'#733281','#32115b','#0e0b2d'],
 map:[0x031c34,0x5dffde,0x096bfd,0x00ffb7,'#0e8498','#054770','#02112d'],
 sort:[0x26051f,0xff7f94,0xff2376,0xff7019,'#a33140','#55124b','#200723']
};
const banks=[neon(0x028cff),neon(0xff168c)],fins=[],washes=[],flashbulbs=[];
function paintSet(){
 const palette=colors[mode];
 banks.forEach((m,i)=>m.color.set(palette[2+i]));
 for(const {sprite,bank} of washes)sprite.material.color.copy(banks[bank].color);
 rim.color.copy(banks[0].color).lerp(ice.color,.46);
}
const trim=neon(0x65f0ff);
const glowMap=document.createElement('canvas');glowMap.width=glowMap.height=128;
const glowCtx=glowMap.getContext('2d'),grad=glowCtx.createRadialGradient(64,64,0,64,64,64);
for(const [r,a] of [[0,1],[.06,.87],[.15,.42],[.4,.11],[1,0]])grad.addColorStop(r,'rgba(255,255,255,'+a+')');
glowCtx.fillStyle=grad;glowCtx.fillRect(0,0,128,128);
const halo=new T.CanvasTexture(glowMap);
function glow(parent,x,y,z,color,w,h,opacity=1){
 const spr=new T.Sprite(new T.SpriteMaterial({map:halo,color,opacity,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
 spr.position.set(x,y,z);spr.scale.set(w,h,1);parent.add(spr);return spr;
}
// Round patchwork rug with concentric rows of running stitch.
const signal={
  kickLevel:{value:0},leftTint:{value:banks[0].color},rightTint:{value:banks[1].color},seconds:{value:0},studio:{value:0},accent:{value:new T.Color()},burst:{value:10},
  remaining:{value:1},award:{value:0},leftLock:{value:20},rightLock:{value:20},
  leftPool:{value:new T.Vector2()},rightPool:{value:new T.Vector2()},cloth:{value:yarn}
};
const rug=new T.ShaderMaterial({uniforms:signal,
 vertexShader:`varying vec2 p;void main(){p=vec2(position.x,-position.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`
 varying vec2 p;
 uniform vec3 leftTint,rightTint;
 uniform float burst,leftLock,rightLock,kickLevel;
 uniform sampler2D cloth;
 void main(){
  float r=length(p),a=atan(p.y,p.x);
  float thread=texture2D(cloth,p*.8).r;
  vec3 indigo=vec3(.044,.075,.149),rose=vec3(.46,.104,.18),cream=vec3(.91,.8,.69);
  vec3 tint=mix(leftTint,rightTint,.5+.48*sin(6.*a));
  vec3 col=mix(vec3(.145,.076,.085),vec3(.34,.18,.145),.5+.5*cos(p.x*3.1));
  if(r<6.45)col=indigo;
  if(r<6.16)col=rose;
  if(r<5.96)col=mix(indigo,tint,.24);
  if(r<5.54)col=indigo;
  if(r<4.64)col=mix(indigo,tint,.32);
  if(r<4.18)col=indigo;
  if(r<3.86)col=rose;
  if(r<3.56)col=mix(indigo,vec3(.08,.38,.37),.58);
  if(r<2.8)col=indigo;
  if(r<2.48)col=rose;
  if(r<2.23)col=vec3(.12,.21,.33);
  float seams=min(min(abs(r-2.36),abs(r-2.66)),min(abs(r-3.72),abs(r-4.02)));
  seams=min(seams,min(abs(r-5.4),abs(r-6.28)));
  if(seams<.033&&cos(a*round(r*32.))>-.45)col=cream;
  if(abs(r-3.2)+abs(fract(a*6.3662+.5)-.5)*.81<.242)col=cream;
  if(abs(r-5.)+.18*cos(a*44.)<.052&&abs(r-5.)+.18*cos(a*44.)>-.052)col=rose;
  float shadow=length((abs(p)-vec2(4.55,.65))*vec2(.73,1.1));
  col*=.42+.58*smoothstep(.35,1.2,shadow);
  col*=.55+.45*smoothstep(.0,1.5,length(p-vec2(0.,.46)));
  col+=.3*tint*exp(-abs(r-burst*5.)*6.)+.46*vec3(.85,.96,1.)*exp(-abs(shadow-(p.x<0.?leftLock:rightLock)*3.)*6.);
  col*=max(.15,thread*2.15-.28)*(.94+.1*kickLevel);
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
 }`
});
const floor=mesh(scene,new T.PlaneGeometry(42,36),rug,0,-.018,0);
floor.rotation.x=-pi/2;
for(const r of [2.26,3.54,3.87,5.55,5.99,6.45])ring(scene,r===5.55?navy:0xe9c9ad,0,-.015,0,r,.028).rotation.x=pi/2;
const sideLights=[],floorLabels=[],lockTime=[-90,-90],lockedBefore=[false,false];
for(const side of sides){
 const x=side*4.55,color=side<0?0x65f0ff:0xac73ff;
 const fill=new T.PointLight(color,3,5,2);
 fill.position.set(x-side*.89,2.48,1.75);scene.add(fill);
 const kicker=new T.PointLight(color,8,4.6,2);
 kicker.position.set(x+side*1.1,2.2,-1.47);scene.add(kicker);
 const strip=glow(scene,x,1.214,1.25,color,3.8,.22,.74);
 const rimGlow=glow(scene,x,.12,1.28,color,3.2,.34,.68);
 sideLights.push({fill,kicker,strip,rimGlow});
 const canvas=document.createElement('canvas');canvas.width=768;canvas.height=256;
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 const label=mesh(scene,new T.PlaneGeometry(2.43,1.24),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,blending:T.AdditiveBlending}),side*3.72,.012,2.28);
 label.rotation.x=-pi/2;label.rotation.z=side*.19;
 floorLabels.push({canvas,map,label});
}
function labelFloor(s,showPoints){
 floorLabels.forEach(({canvas,map,label},i)=>{
  const player=s.players[i?1-s.me:s.me];
  const counter=players[i].counter;
  const total=(player?.score||0)-(!showPoints&&s.phase==='reveal'&&s.result.entries[i?1-s.me:s.me].won?1:0);
  const number=String(player&&s.phase!=='lobby'?total:i+1).padStart(2,'0');
  if(counter.name!==number){
   const texture=counter.material.map,g=texture.image.getContext('2d');
   g.clearRect(0,0,768,192);g.fillText(number,384,100,730);
   texture.needsUpdate=true;counter.name=number;
  }
  label.visible=!!player&&s.phase!=='landing'&&s.phase!=='lobby';
  if(!label.visible)return;
  const g=canvas.getContext('2d'),tint=i?'#d2b5ff':'#65f0ff';
  g.clearRect(0,0,768,256);g.textAlign='center';g.fillStyle=tint;g.shadowColor=tint;g.shadowBlur=0;
  g.font='900 88px Arial';g.fillText(player.name.toUpperCase(),384,99,685);
  const score=total;
  g.font='700 91px Arial';g.fillText(String(score).padStart(2,'0'),384,218);
  g.fillRect(74,176,183,6);g.fillRect(511,176,183,6);map.needsUpdate=true;
 });
}
function rig(s,t,now,beat,opening){
 const tick=s.phase==='guess'&&s.roundMs?clamp((s.deadline-s.now-1000*(now-receivedAt))/s.roundMs):1;
 signal.remaining.value=tick;signal.seconds.value=t;signal.accent.value.copy(trim.color);
 signal.award.value=winner<0?0:winner===0?-1:1;
 signal.burst.value=reduced?10:beat;
 signal.studio.value=({map:1,sort:2,estimate:3,mix:0})[mode];
 const punch=beat<2&&!reduced?Math.exp(-2*beat):0;
 const danger=tick<.2&&!reduced;
 const bass=reduced?0:StageAudio.energy?.()||0;
 signal.kickLevel.value=bass;
 for(const {panel,phase} of fins){
  const level=.45+.23*sin(phase+t*1.34)+.18*cos(phase*2-t*.82)+bass*.24;
  panel.material.color.copy(banks[phase<0?0:1].color).multiplyScalar(Math.max(.12,level)+punch*.72);
 }
 for(const {sprite,phase} of washes)sprite.material.opacity=.15+.05*sin(phase+t*.86)+punch*.17+bass*.09;
 for(const [i,sprite] of flashbulbs.entries()){
  const cycle=(t+i*3.771)%(3+i%5);
  sprite.visible=!reduced&&s.phase!=='landing'&&cycle<(beat<3.8?.21:.07);
  if(sprite.visible)sprite.material.opacity=1.5*Math.exp(-cycle*16);
 }
 sideLights.forEach(({fill,kicker,strip,rimGlow},i)=>{
  const locked=s.phase==='guess'&&!!s.players[i?1-s.me:s.me]?.locked;
  if(locked&&!lockedBefore[i])lockTime[i]=now;
  lockedBefore[i]=locked;
  players[i].ticks.count=locked?60:Math.ceil(tick*60);
  const age=reduced?90:now-lockTime[i];
  (i?signal.rightLock:signal.leftLock).value=age;
  const intensity=Math.exp(-age*3)+(winner===i?punch:0);
  fill.intensity=1.53+intensity*4;
  kicker.color.copy(banks[i].color);kicker.intensity=4+bass*3+intensity*9+(danger?3*sin(t*8):0);
  strip.material.opacity=.04+intensity;rimGlow.material.opacity=.05+intensity;
 });
 for(const [i,p] of beams.entries()){
  const z=p.rotation.z;
  if(i===1||i===5)(i===1?signal.leftPool:signal.rightPool).value.set(p.position.x+sin(z)*5.97,p.position.z+1.4);
  const beam=p.children[2].material;
  beam.color.copy(banks[i<4?0:1].color).lerp(white.color,i%2?.46:.08);
  p.children[3].material.color.copy(banks[i<4?0:1].color).lerp(white.color,.22);
  beam.opacity=(opening?.83:.44)+punch*.78+bass*.24;
  p.children[3].material.opacity=.8+.23*sin(t*1.14+i*2.7)+punch;
 }
}
let receivedAt=0;
function sync(s){
 if(current&&current.code===s.code&&current.phase===s.phase){
  current=s;receivedAt=clock();
 }
}

const steel=paper(0x926450);
const cardboardFold=paper(0x523640);
const beams=[];
const pinGeo=new T.SphereGeometry(1,6,4),bulbs=[];
function bulb(x,y,z,r){bulbs.push([x,y,z,r])}
for(const s of sides){
 for(let j=0;j<20;j++){
  const p=group(scene,s*(5.6+j*.4),2.85,-6+j*.46);
  if(j<9)p.position.z-=1.8*sin(pi*j/9);
  p.rotation.y=-s*.65;
  const bank=s<0?0:1;
  box(p,steel,0,0,0,.49,9,.48);
  const panel=box(p,textile(new T.MeshStandardMaterial({color:0xffffff}),yarn,.82),0,.28,.249,.414,7.24,.014);
  fins.push({panel,phase:s*(j*.46+.1)});
  box(p,cardboardFold,0,.3,.269,.047,7.2,.03);
  if(j%3===0){
   const sprite=glow(p,0,.39,.45,0xffffff,3.8,10.5);
   washes.push({sprite,bank,phase:j});
  }

 }
 for(let i=0;i<6;i++){
  const tier=group(scene,s*7.65,.03+i*.38,-2.1-i*.99);
  box(tier,ink,0,0,0,9,.46,1.13);box(tier,i%3?banks[s<0?0:1]:trim,0,.15,.57,9,.045,.02);
  const sprite=glow(tier,0,.13,.61,0xffffff,9,.77);washes.push({sprite,bank:s<0?0:1,phase:i});
 }
 for(let i=0;i<4;i++){
  const p=group(scene,s*(3.25+i*1.52),5.85+i*.18,-3.45+i*.58);
  cyl(p,ink,0,0,0,.25,.62,.25);cyl(p,white,0,-.33,0,.218,.048,.218);
  const beamGeo=new T.CylinderGeometry(.13,1.34,8,32,14,true);
  const alphas=[];
  for(let j=0;j<beamGeo.attributes.position.count;j++){
   const k=(beamGeo.attributes.position.getY(j)+4)/8;
   alphas.push(.45,.7,1,.022+.33*k**5);
  }
  beamGeo.setAttribute('color',new T.Float32BufferAttribute(alphas,4));
  mesh(p,beamGeo,new T.MeshBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false}),0,-4.32,0);
  glow(p,0,-.41,.03,0x87c9ff,2.9,2.9);glow(p,0,-.41,.03,0xeaf6ff,5.4,.22);
  p.rotation.x=-.24;beams.push(p);
 }
}
for(const y of [6.36]){
 const r=7.65;
 ring(scene,y===6.09?steel:trim,0,y,0,r,y===6.09?.21:.018).rotation.x=pi/2;
 for(let i=0;i<45;i++)bulb(r*sin(i*.14),y+.08,r*cos(i*.14),.08);
}
// Small objects sewn and glued onto the cardboard proscenium.
const wings=group(scene),flags=[],kraft=paper(0xc49378),card=paper(0x865348);
function paper(color){return textile(new T.MeshStandardMaterial({color}),felt,2)}
function cord(p,color,r,points){
 const spline=new T.CatmullRomCurve3(points.map(([x,y,z])=>new T.Vector3(x,y,z)));
 return mesh(p,new T.TubeGeometry(spline,Math.max(14,points.length*2),r,6),color,0,0,0);
}
function button(p,x,y,z,size,c){
 const stud=group(p,x,y,z);stud.scale.setScalar(size);
 cyl(stud,c,0,0,0,1,.29,1).rotation.x=pi/2;
 ring(stud,c,0,0,.142,.852,.118);
 for(const a of sides){
  for(const b of sides)ball(stud,ink,a*.26,b*.26,.147,.117,.117,.038);
  box(stud,0xffeee0,0,0,.201,.81,.083,.061).rotation.z=a*pi/4;
 }
 return stud;
}

function yarnBall(p,x,y,z,r,color){
 const skein=group(p,x,y,z);skein.scale.setScalar(r);
 ball(skein,color,0,0,0,.956,.956,.956);
 for(let i=0;i<5;i++){
  const band=group(skein);
  band.rotation.set(i*.72,i*1.78,i*1.11);
  const yarns=[];
  for(let j=-4;j<=4;j++){
   const h=j*.094,rad=Math.sqrt(1-h*h)+i*.013;
   const hoop=new T.TorusGeometry(rad,.057,6,46);hoop.translate(0,0,h);yarns.push(hoop);
  }
  mesh(band,T.mergeGeometries(yarns),color,0,0,0);
 }
 for(let i=0;i<2;i++){
  const stick=group(skein);stick.rotation.z=(i?-.44:-.1)*Math.sign(x);
  cyl(stick,kraft,0,1.36,-.18,.042,1.31,.042);
  ball(stick,0xffe6cf,0,2.025,-.18,.104,.104,.104);
 }
 return skein;
}
for(const s of sides){
 const c=s<0?0x27aaa9:0x9c6cc5;
 for(let j=0;j<4;j++){
  const ridge=group(scene,s*(7.04+j*.76),.42,-4.3+j*.55);
  const top=1.86+.84*sin(j*4);
  ball(ridge,card,0,0,0,1.78,top,.26);
  ball(ridge,[0x247181,0x458983,0x334a6a,0x8e6176][j],0,0,.09,1.75,top*.985,.22);
  for(let n=0;n<18;n++){
   const a=n*pi/18;const seam=box(ridge,0xf6d8bc,1.6*cos(a),(top-.14)*sin(a),.2,.105,.017,.024);seam.rotation.z=a+pi/2;
  }
 }
 yarnBall(wings,6.54*s,3.04,-3.69,1.13,c);
 cord(wings,c,.062,[[s*6.6,2.11,-3],[s*5.7,1.25,-2.16],[s*6,.25,-.6],[s*5.16,.06,1.4],[s*4,.08,1.63],[s*3.1,.06,2.35],[s*3.6,.07,2.79],[s*4.1,.06,2.46],[s*3.17,.055,2.14],[s*2,.05,2.85]]);
 for(let j=0;j<3;j++){
  const puff=group(scene,s*(6.26+j*1.17),4.62+.42*sin(j*2.7),-5.22+j*.37);
  for(let k=-2;k<=2;k++)ball(puff,0xffeae2,k*.29,-.075*Math.abs(k),.02*k,.41,.42-.083*Math.abs(k),.23);
  cyl(puff,kraft,0,1.6,0,.014,3,.014);
 }
 const edge=group(wings,s*5.95,3.44,-4.29);
 box(edge,kraft,0,0,0,.33,5.21,.33);
 for(let i=0;i<16;i++)box(edge,0x774632,0,i*.311-2.37,.174,.26,.034,.02).rotation.z=i%2?.42:-.42;
 for(let j=0;j<2;j++)button(edge,0,j?2.36:-2.36,.222,.21,j?c:0xed6879);
}
const ropeY=x=>5.96+.016*x*x+.083*cos(x*1.2);
cord(scene,0xf5dfc2,.024,Array.from({length:45},(_,i)=>[i*.44-9.68,ropeY(i*.44-9.68),-2.6]));
for(let i=-12;i<=12;i++){
 const x=i*.76,p=group(scene,x,ropeY(x),-2.59);
 flags.push(p);
 const geo=new T.PlaneGeometry(.61,.65),pos=geo.attributes.position;
 for(let j=0;j<4;j++)if(pos.getY(j)<0)pos.setX(j,0);
 const m=paint([0xe96577,0x47c3b9,0xfcddd0,0xb387cf][(i+12)%4]);m.side=T.DoubleSide;
 mesh(p,geo,m,0,-.325,0);
 box(p,kraft,0,0,.02,.065,.16,.052).rotation.z=.15;
}
// A suspended curtain of fine, individually twinkling flecks in the light cones.
const dustPositions=[],dustColors=[];
for(let i=0;i<960;i++){
 const x=sin(i*31.71)*9,y=3.55+sin(i*8.331)*3.47,z=-3.6+cos(i*74.83)*2.65;
 dustPositions.push(x,y,z);
 const light=i%4?new T.Color(0xa1eaff):new T.Color(0xbdeaff);
 dustColors.push(...light.toArray());
}
const dust=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
 uniforms:{time:signal.seconds},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:`uniform float time;varying vec2 coord;varying vec3 tint;
 void main(){
  vec3 center=instanceMatrix[3].xyz;float id=center.x*41.+center.z*7.;
  vec3 p=center+.23*vec3(sin(time*.4+id),sin(time*.61+id),0.);
  vec4 v=modelViewMatrix*vec4(p,1.);
  float twinkle=pow(.5+.5*cos(time*1.67+id),5.);
  v.xy+=position.xy*(.046+.1*twinkle);
  gl_Position=projectionMatrix*v;coord=uv;
  tint=instanceColor*(.12+twinkle*.79);
 }`,
 fragmentShader:`varying vec2 coord;varying vec3 tint;void main(){vec2 xy=coord-.5;gl_FragColor=vec4(tint,exp(-dot(xy,xy)*32.));}`
}),dustPositions.length/3);
for(let i=0;i<dust.count;i++){
 dust.setMatrixAt(i,new T.Matrix4().makeTranslation(...dustPositions.slice(i*3,i*3+3)));
 dust.setColorAt(i,new T.Color().fromArray(dustColors,i*3));
}
scene.add(dust);
const lamps=new T.InstancedMesh(pinGeo,white,bulbs.length),lamp=new T.Object3D();
bulbs.forEach(([x,y,z,r],i)=>{lamp.position.set(x,y,z);lamp.scale.setScalar(r);lamp.updateMatrix();lamps.setMatrixAt(i,lamp.matrix)});
scene.add(lamps);
for(const s of sides){
 const bank=s<0?0:1;
 for(let j=0;j<3;j++){
  const p=group(scene,s*(5.9+j*1.08),.53,-2.16-j*.82);
  const shaft=mesh(p,new T.CylinderGeometry(.63,.042,6,24,1,true),new T.MeshBasicMaterial({color:colors.mix[2+bank],transparent:true,opacity:.08,blending:T.AdditiveBlending,depthWrite:false}),0,2.96,0);
  shaft.material.color=banks[bank].color;
  p.rotation.z=s*(.22+j*.11);
  const sprite=glow(p,0,.16,.12,0xffffff,2,2);
  washes.push({sprite,bank,phase:j*.6});
 }
 for(let i=0;i<16;i++){
  const row=i%4;
  flashbulbs.push(glow(scene,s*(1.72+(i*1.67)%5.1),1.08+row*.55,-1.69-row*1.08,0xebf8ff,1.1,1.1));
 }
}
// A continuous curved video wall with a matrix of LED pixels and aluminium surround.
const board=document.createElement('canvas');board.width=2400;board.height=940;
const video=new T.CanvasTexture(board);video.colorSpace=T.SRGBColorSpace;video.anisotropy=4;
const wall=group(scene,0,3.58,-5.7);
function curved(y,w,h,z,mat){
 const g=new T.PlaneGeometry(w,h,96,1),pos=g.attributes.position;
 for(let i=0;i<pos.count;i++)pos.setZ(i,pos.getX(i)**2*.038);
 g.computeVertexNormals();return mesh(wall,g,mat,0,y,z);
}
const screen=new T.MeshBasicMaterial({map:video,fog:false});
curved(0,11.8,4.83,-.18,steel);curved(0,11.52,4.58,0,screen);
for(const s of sides){
 curved(s*2.34,11.72,.035,.01,trim);
 curved(s*2.5,11.94,.014,.025,white);
 box(wall,trim,s*5.79,0,1.31,.042,4.73,.042);
 for(let i=0;i<6;i++)glow(wall,s*(i+.33),2.34,.12+i*i*.04,0xa1eaff,1.8,.46,.54);
}
let lastDisplay;
document.fonts.load('950 312px Montserrat').then(()=>{if(lastDisplay)display(...lastDisplay)});
function display(title,sub){
 lastDisplay=[title,sub];
 const g=board.getContext('2d'),w=board.width,h=board.height;
 const base=g.createLinearGradient(0,0,0,h);
 base.addColorStop(0,colors[mode][4]);base.addColorStop(1,colors[mode][6]);
 g.fillStyle=base;g.fillRect(0,0,w,h);
 // Embroidered patchwork and folded paper mountains.
 for(let i=0;i<24;i++){
  g.fillStyle=i%2?'#ffffff0c':'#130e340c';g.beginPath();g.moveTo(1200,820);g.lineTo((i-12)*360+1200,0);g.lineTo((i-11)*360+1200,0);g.fill();
 }
 for(const s of sides){
  g.save();g.translate(s===1?2400:0,0);g.scale(-s,1);
  for(let i=0;i<3;i++){
   g.fillStyle=['#6875aa','#3a9297','#246674'][i];g.beginPath();g.moveTo(0,480+i*120);g.lineTo(110+i*180,380+i*76);g.lineTo(830+i*120,940);g.lineTo(0,940);g.fill();
   g.strokeStyle='#f8efd9';g.lineWidth=4;g.setLineDash([17,11]);g.stroke();
  }
  g.restore();
 }
 g.save();g.strokeStyle='#fff0d9';g.lineWidth=5;g.setLineDash([24,14]);g.strokeRect(26,26,w-52,h-52);g.restore();
 for(let i=0;i<52;i++){
  const x=1200+sin(i*14)*1130,y=72+(i*137)%808;
  if(y<550&&Math.abs(x-1200)<990)continue;
  g.fillStyle=i%3?'#fff5e3':'#ffa09b';g.beginPath();
  for(let j=0;j<10;j++){const r=j%2?7:16;g.lineTo(x+r*sin(j*pi/5),y-r*cos(j*pi/5))}g.fill();
 }
 g.textAlign='center';g.fillStyle='#ffefe0';g.font='800 52px Montserrat, Arial';g.letterSpacing='15px';
 g.fillText(sub,1200,182,1550);g.letterSpacing='0px';
 g.font='950 300px Montserrat, Arial';g.lineJoin='round';
 const width=g.measureText(title).width,scale=Math.min(1,2050/width);
 let x=1200-width*scale/2;
 for(let i=0;i<title.length;i++){
  const letter=title[i],advance=g.measureText(letter).width*scale;
  g.save();g.translate(x+advance/2,505+8*sin(i*1.9));g.rotate(sin(i*13.9)*.055);g.scale(scale,1);
  g.shadowColor='#080a20ad';g.shadowBlur=14;g.shadowOffsetY=19;
  g.lineWidth=29;g.strokeStyle='#301d31';g.strokeText(letter,0,11);g.shadowColor='transparent';
  g.lineWidth=23;g.strokeStyle='#af7964';g.strokeText(letter,0,7);
  g.strokeStyle='#fff1db';g.lineWidth=20;g.strokeText(letter,0,0);
  g.fillStyle=title==='PI MAL DUELL'?(i<2?'#63dfda':i<6?'#ff8b89':'#d0bbff'):'#b4f1ed';
  g.fillText(letter,0,0);g.lineWidth=4;g.setLineDash([10,8]);g.strokeStyle='#53354db0';g.strokeText(letter,0,0);
  g.restore();x+=advance;
 }
 g.save();g.globalCompositeOperation='overlay';g.globalAlpha=.72;g.fillStyle=g.createPattern(yarn.image,'repeat');g.scale(.48,.48);g.fillRect(0,0,w/.48,h/.48);g.restore();
 g.save();g.globalCompositeOperation='multiply';g.globalAlpha=.26;g.fillStyle=g.createPattern(felt.image,'repeat');g.fillRect(0,0,w,h);g.restore();
 video.needsUpdate=true;
}
function sign(p,text,x,y,z,w,h,color='#fff'){
 const canvas=document.createElement('canvas');canvas.width=768;canvas.height=192;
 const ctx=canvas.getContext('2d');ctx.font='italic 900 138px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=color;ctx.fillText(text,384,100,730);
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
 return box(p,new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}),x,y,z,w,h,.001);
}
const sets={};
for(const name of Object.keys(colors))sets[name]=group(scene);
const globeMat=textile(new T.MeshStandardMaterial({color:0x168ef2}),yarn,1.08);
fetch('/media/world-110m.json').then(r=>r.json()).then(data=>{
 const canvas=document.createElement('canvas');canvas.width=1536;canvas.height=768;
 const ctx=canvas.getContext('2d');ctx.fillStyle='#1358a3';ctx.fillRect(0,0,1536,768);ctx.fillStyle='#63f7bd';
 for(const poly of GeoMap.decode(data)){
  ctx.beginPath();for(const ring of poly)ring.forEach(([lon,lat],i)=>ctx[i?'lineTo':'moveTo']((lon+180)*1536/360,(90-lat)*768/180));ctx.fill('evenodd');
 }
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;globeMat.map=tex;globeMat.color.set(0xffffff);globeMat.needsUpdate=true;
}).catch(()=>{});
const globes=[],wheels=[];
for(const s of sides){
 const x=s*6.45;
 let stand=group(sets.map,x,3.96,-4.35);stand.rotation.z=s*.32;
 globes.push(mesh(stand,new T.SphereGeometry(1.38,48,32),globeMat,0,0,0));
 ring(stand,frost,0,0,0,1.55);
 for(let i=0;i<6;i++)ring(stand,ice,0,0,0,1.39,.009).rotation.y=i*pi/6;
 for(let i=-2;i<=2;i++)ring(stand,ice,0,i*.46,0,Math.sqrt(1.39**2-(i*.46)**2),.012).rotation.x=pi/2;
 for(let j=0;j<2;j++){
  const gear=group(sets.sort,x+s*j*2.15,3.6-j*.68,-4.5);wheels.push(gear);
  const radius=j?.68:1.04;
  cyl(gear,card,0,0,0,radius,.14,radius).rotation.x=pi/2;
  ring(gear,j?0xeb787b:0x78bebd,0,0,.08,radius,.155);
  ring(gear,0xffe6d3,0,0,.214,radius,.016);
  button(gear,0,0,.2,j?.18:.245,j?0x77bcb3:0xdc6878);
  for(let i=0;i<12;i++){
   const tooth=group(gear);tooth.rotation.z=i*pi/6;box(tooth,kraft,0,j?.86:1.25,0,.27,.39,.32);
   if(i%3===0)box(tooth,kraft,0,.5,.082,.16,1,.1);
  }
 }
 for(let i=0;i<5;i++){
  const k=group(sets.sort,x+(i-2)*.7,5.2,-4.35);box(k,0x823c1b,0,0,0,.6,.75,.2);sign(k,String(i+1),0,0,.13,1.6,.47);
 }
 const dial=group(sets.estimate,x,3.96,-4.4);
 cyl(dial,navy,0,0,0,1.49,.18,1.49).rotation.x=pi/2;
 ring(dial,kraft,0,0,.12,1.51,.105);
 ring(dial,0xffdaca,0,0,.222,1.51,.015);
 button(dial,0,0,.24,.155,0xcc6478);
 for(let i=-12;i<=12;i++){const tick=group(dial);tick.rotation.z=i*.19;box(tick,i<-7?pink:white,0,1.27,.13,.042,i%3?.14:.34,.06)}
 const arm=group(dial);box(arm,pink,0,.55,.18,.07,1.3,.05);ball(arm,white,0,0,.2,.13,.13,.13);dial.userData.arm=arm;
 sign(dial,'× 1000',0,-.56,.14,1.4,.42);
 for(let i=0;i<3;i++)ring(sets.mix,i===1?white:trim,x,3.6,-5,1.18+i*.26,.045);
 sign(sets.mix,'π',x,3.6,-4.9,1.8,2.1,'#65f0ff');
}
function contestant(index){
 const side=index?1:-1,c=index?ice:frost,shirt=index===2?0x983556:index?0x754f9f:0x167e87,face=skin[index];
 const root=group(scene,side*4.55,0,0),body=group(root),head=group(body,0,2.075,0),arms=[],elbows=[],legs=[];
 const shape=(p,mat,x,y,z,rt,rb,h,depth=1)=>mesh(p,new T.CylinderGeometry(rt,rb,h,28),mat,x,y,z,1,1,depth);

 shape(body,shirt,0,1.284,0,.333,.229,.702,.63);
 shape(body,shirt,0,1.662,0,.15,.336,.064,.645);
 ball(body,shirt,0,1.615,0,.35,.095,.207);
 shape(body,shirt,0,.96,0,.243,.277,.285,.78);
 shape(body,face,0,1.8,0,.087,.103,.33);
 shape(body,0xdddddc,0,1.704,0,.113,.148,.096);
 const {mouth,lids}=faceRig(head,index);
 for(let j=0;j<3;j++)button(body,0,1.4-j*.14,.215-.015*j,.036,j%2?0xa5745c:0xecccb5);
 for(const s of sides){
  const leg=group(body,s*.132,1,0);legs.push(leg);
  shape(leg,shirt,0,-.46,0,.131,.094,.92);
  ball(leg,ink,0,-.92,.057,.115,.084,.213);
  ball(body,index===2?0x551d42:0xffe6ce,s*.074,1.653,.205,.089,.056,.05).rotation.z=s*.21;
  const arm=group(body,s*.307,1.59,0);arms.push(arm);
  ball(arm,shirt,0,-.029,0,.108,.13,.129);shape(arm,shirt,0,-.178,0,.107,.079,.362);
  const elbow=group(arm,0,-.35,0);elbows.push(elbow);
  ball(elbow,shirt,0,0,0,.082,.079,.081);
  shape(elbow,shirt,0,-.17,0,.081,.064,.334);
  cyl(elbow,0xe3e6ee,0,-.346,0,.067,.042,.067);
  ball(elbow,face,0,-.438,.018,.078,.115,.081);
  ball(elbow,face,-s*.057,-.432,.064,.032,.058,.042);
 }
 button(body,0,1.65,.255,.039,index===2?0xed8e97:0xa87868);

 if(index===2)return {root,head,arms,elbows,legs,mouth,lids};
 const desk=group(scene,side*4.55,0,.68);
 const clothColor=index?0x9365ae:0x218b95;
 const bunting=paint(clothColor);
 const carton=paper(0xc3967b);
 for(const [y,w,h,d,m] of [[.055,1.66,.11,1.1,card],[.128,1.62,.054,1.09,carton],[.65,1.3,1,.82,bunting],[1.13,1.55,.14,1,steel],[1.21,1.59,.04,1.03,carton],[1.268,1.61,.074,1.04,bunting]])box(desk,m,0,y,0,w,h,d);
 // Exposed fluting of the doubled cardboard top and the thread around the apron.
 const folds=[],stitches=[];
 for(let j=0;j<52;j++){
  const tab=new T.BoxGeometry(.012,.098,.012);tab.rotateZ(j%2?.34:-.34);tab.translate((j-25.5)*.029,1.132,.502);folds.push(tab);
 }
 mesh(desk,T.mergeGeometries(folds),carton,0,0,0);
 for(const s of sides){
  box(desk,kraft,s*.643,.65,.41,.068,.982,.075);
  for(let i=0;i<10;i++){
   const dash=new T.BoxGeometry(.018,.056,.016);dash.translate(s*.56,.224+.09*i,.419);stitches.push(dash);
  }
  for(let i=0;i<12;i++){
   const dash=new T.BoxGeometry(.056,.018,.016);dash.translate((i-5.5)*.092,.618+s*.407,.419);stitches.push(dash);
  }
  button(desk,s*.465,.65,.434,.071,0xf2a599);
 }
 mesh(desk,T.mergeGeometries(stitches),0xffebd5,0,0,0);
 const counter=sign(desk,index?'02':'01',0,.66,.478,1.28,.45,index?'#d2b5ff':'#ecfaff');
 const ticks=new T.InstancedMesh(cube,c,60);
 const mark=new T.Object3D();
 for(let i=0;i<60;i++){
  const a=i*pi/30;
  mark.position.set(.313*sin(a),.65+.313*cos(a),.473);
  mark.rotation.z=-a;mark.scale.set(.008,i%5?.016:.035,.006);mark.updateMatrix();ticks.setMatrixAt(i,mark.matrix);
 }
 desk.add(ticks);
 cyl(desk,steel,0,1.32,.05,.183,.043,.183);
 const lacquer=textile(new T.MeshStandardMaterial({color:0xe9435b}),yarn,2.4);
 const buzzer=ball(desk,lacquer,0,1.357,.05,.148,.074,.148);
 buzzer.userData.red=lacquer;
 ring(desk,0xf6d8bc,0,1.34,.05,.18,.018).rotation.x=pi/2;
 cyl(desk,ink,0,.65,.434,.355,.021,.355).rotation.x=pi/2;
 ring(desk,steel,0,.65,.455,.352,.021);
 ring(desk,c,0,.65,.472,.345,.006);
 ring(desk,c,0,.65,.462,.282,.003);
 const shadow=mesh(scene,new T.PlaneGeometry(3.4,2.4),new T.MeshBasicMaterial({map:halo,color:0x000000,transparent:true,opacity:.94,depthWrite:false}),side*4.55,.007,.68);
 shadow.rotation.x=-pi/2;
 const stain=group(head,0,.012,.18);stain.scale.set(.79,.76,.42);
 for(let i=0;i<13;i++)ball(stain,i%2?0xef1515:0xb90713,.109*sin(i*2.4),.094*cos(i*2.4),0,.068,.063+i*.003,.025);
 ball(stain,0xf21d12,0,0,.03,.118,.121,.042);stain.visible=false;
 return {root,body,head,arms,elbows,legs,lids,mouth,stain,buzzer,side,counter,ticks};
}
const players=[contestant(0),contestant(1)];
const presenter=contestant(2);
presenter.root.scale.setScalar(1.09);
const mic=group(presenter.elbows[0],0,-.434,0);mic.rotation.x=-.31;
cyl(mic,steel,0,0,0,.033,.34,.033);
ball(mic,ink,0,-.2,0,.076,.094,.076);
cyl(mic,frost,0,-.129,0,.054,.018,.054);
const footShade=mesh(scene,new T.PlaneGeometry(1.94,1.18),new T.MeshBasicMaterial({map:halo,color:0x17091e,transparent:true,opacity:.94,depthWrite:false}),0,.01,.51);
footShade.rotation.x=-pi/2;
function host(t,visible){
 const p=presenter;p.root.visible=visible;
 footShade.visible=visible;footShade.position.x=p.root.position.x;
 if(!visible)return;
 const talking=document.body.dataset.speaking==='host';
 p.root.position.set(.3*sin(t*.71),0,.46);p.root.rotation.y=.27*sin(t*.83);
 const address=sin(t*.94),gesture=talking?smooth(.5+.6*sin(4*t)):.12;
 p.head.rotation.y=.56*address;p.head.rotation.x=.042*sin(t*3)+gesture*.12;
 p.head.rotation.z=.074*sin(t*1.7);
 p.root.rotation.y=.37*address;
 p.root.rotation.z=.035*sin(t*2.7);
 p.mouth.scale.y=talking?.006+.011*Math.abs(sin(t*15)):.004;
 p.head.userData.express(.23,0,gesture);
 for(const lid of p.lids)lid.scale.set(.037,!reduced&&t%4<.15?.037:.0001,.008);
 p.arms[0].rotation.set(-1.04,0,-.08);p.elbows[0].rotation.set(-1.93,0,.69);
 p.arms[1].rotation.set(-.4,0,.47+.41*sin(t*2.7));p.elbows[1].rotation.x=-.58-.36*sin(t*2.7)-.75*gesture;
 p.arms[1].rotation.z+=gesture*.67;
 for(const [i,leg] of p.legs.entries())leg.rotation.z=(i?1:-1)*.07;
}
const seating=group(scene);
for(let i=0;i<4;i++){
 box(seating,ink,0,-.04+i*.58,-2.36-i*1.12,18.3,.51,1.05);
 box(seating,trim,0,.19+i*.58,-1.82-i*1.12,18.3,.012,.018);
}

const crowd=createAudience(scene);
let audienceFrame=-1;
const plane=group(scene),chute=group(scene),towers=[],digits=[],tomato=group(scene);
ball(plane,0xdedede,0,0,0,1.22,.33,.32);box(plane,0xe93126,0,0,0,.49,.09,3.1);box(plane,0xe93126,-.92,.31,0,.38,.55,.09);
ball(plane,0x183754,.26,.23,0,.48,.28,.284);
box(plane,steel,-.83,0,0,.27,.055,1.18);
for(let i=-2;i<=1;i++)for(const s of sides)ball(plane,ink,.24*i,.06,s*.31,.069,.076,.027);
for(const s of sides)glow(plane,0,.04,s*1.52,s<0?0xff2110:0x28ff99,.65,.65);
const prop=box(plane,ink,1.21,0,0,.07,1.28,.11);
for(const s of sides){
 const tower=group(scene,s*.64-1,0,-1.7);towers.push(tower);
 for(let i=0;i<7;i++){
  const block=group(tower,0,.34+i*.68,0);box(block,navy,0,0,0,1,.65,1);
  for(let row=0;row<3;row++)box(block,i%2?white:ice,0,row*.19-.19,.52,.88,.056,.05);
 }
 const digit=group(scene,0,0,0);digits.push(digit);sign(digit,s===-1?'6':'7',0,0,0,2.44,.68,s===-1?'#65f0ff':'#5affff');
 box(chute,white,s*.58,.97,0,.022,2.1,.022).rotation.z=-s*.4;
}
for(let i=-3;i<=3;i++)ball(chute,i%2?0xef2844:0xfff5e1,i*.33,2-.043*i*i,0,.386,.36,.78);
ball(tomato,0xfe1116,0,0,0,.163,.147,.165);ball(tomato,0x319c24,0,.143,0,.105,.034,.1);
// Satin silver cup, with a folded rim and curved handles.
const trophy=group(scene);
const chrome=textile(new T.MeshStandardMaterial({color:0xc2e4ff}),yarn,2.4);
const bowl=[[0,.015],[0,.16],[.04,.17],[.09,.076],[.2,.042],[.26,.084],[.31,.153],[.4,.221],[.53,.237],[.57,.258],[.59,.257],[.59,.24],[.53,.219],[.41,.2],[.34,.14],[.32,.006]];
mesh(trophy,new T.LatheGeometry(bowl.map(([y,r])=>new T.Vector2(r,y)),56),chrome,0,.108,0);
for(const s of sides){
 const path=[[.215,.63],[.359,.66],[.354,.537],[.24,.434],[.132,.42]].map(([x,y])=>new T.Vector3(s*x,y,0));
 mesh(trophy,new T.TubeGeometry(new T.CatmullRomCurve3(path),24,.019,10,false),chrome,0,0,0);
}
ring(trophy,frost,0,.69,0,.25,.008).rotation.x=pi/2;
cyl(trophy,ink,0,.053,0,.195,.106,.195);
cyl(trophy,chrome,0,.014,0,.205,.026,.205);
box(trophy,chrome,0,.065,.185,.16,.058,.018);
const glint=glow(trophy,-.17,.69,.19,0xecfaff,.67,.67);
// Model the banks of studio softboxes as reflected strips on the spun silver.
for(const [y,r] of [[.135,.17],[.17,.113],[.31,.048],[.617,.235],[.654,.25]]){
 ring(trophy,chrome,0,y,0,r,.009).rotation.x=pi/2;
}
cyl(trophy,navy,0,.532,.226,.103,.025,.103).rotation.x=pi/2;
ring(trophy,chrome,0,.532,.243,.104,.012);
sign(trophy,'π',0,.539,.246,.43,.178,'#a1eaff');
for(const s of sides){
 for(let j=0;j<7;j++){
  const a=.53+j*.11;
  const leaf=ball(trophy,chrome,s*.224*sin(a),.455+.018*j,.224*cos(a),.014,.028,.012);
  leaf.rotation.z=-s*.69;
 }
}
const star=glow(trophy,-.17,.69,.19,0xecfaff,1.22,.034);
const jets=new T.InstancedMesh(cube,neon(0xffffff),1152);
const shard=new T.Object3D();
jets.frustumCulled=false;scene.add(jets);
for(let i=0;i<jets.count;i++)jets.setColorAt(i,new T.Color([0xdaafff,0xecfaff,0xa1eaff,0xecfaff][i%4]));
function fountains(elapsed){
 jets.visible=!reduced&&current.phase==='finished'&&elapsed<5.4&&winner>=0;
 if(!jets.visible)return;
 for(let i=0;i<jets.count;i++){
  const side=i%2?1:-1,nozzle=(i>>1)%3;
  const delay=(i*.3731)%1.21;
  const age=(elapsed-.29-delay);
  const u=age%1.21,v=6.6+3.9*(.5+.5*sin(i*9.38)),dx=side*(1.9*sin(i*48)+nozzle-1);
  const y=.32+v*u-7.4*u*u;
  shard.position.set(side*(2.77+nozzle*1.78)+dx*u,y,-1.4+u*cos(i*15));
  shard.rotation.z=-Math.atan2(dx,v-14.8*u);
  const width=age<0||y<.31||elapsed-u>4.1?0:.012*(1-u*.68);
  shard.scale.set(width,width*(3+Math.abs(v-14.8*u)*.73),width);
  shard.updateMatrix();jets.setMatrixAt(i,shard.matrix);
 }
 jets.instanceMatrix.needsUpdate=true;
}
function prize(t,elapsed,finale){
 fountains(elapsed);
 star.material.opacity=.6+.48*sin(t*4);
 trophy.visible=current.phase==='finished'&&winner>=0;
 if(!trophy.visible)return;
 const side=winner===0?-1:1;
 const land=reduced?1:smooth(elapsed/.92);
 trophy.position.set(4.55*side-.51*side,1.31+3*(1-land),.69);
 trophy.rotation.y=(1-land)*pi*2+side*.26;glint.material.opacity=.6+.48*sin(t*4);
 if(!finale)return;
 const u=smooth(elapsed/2.8);
 camera.position.set(side*(4.39+u*1.72),1.52+.94*u,3.56-.55*sin(pi*u));
 camera.lookAt(side*4.29,1.78,.32);
}
const bits=Array.from({length:74},(_,i)=>box(scene,[pink,ice,frost,white][i%4],0,0,0,.088,.16,.03));
// The wave front and airborne spray share a time and position function.
const storm=group(scene),waterClock={value:0},waterSlide={value:0};
const sea=new T.ShaderMaterial({
 uniforms:{age:waterClock,front:waterSlide,stitchMap:{value:yarn}},side:T.DoubleSide,transparent:true,depthWrite:true,
 vertexShader:`
 uniform float age,front;
 varying vec3 world;
 varying float crest;
 void main(){
  vec2 p=position.xy;
  float x=p.x,z=p.y;
  float d=z-front-.39*sin(x*1.35+age*2.)-.18*cos(x*3.1-age*4.);
  float peak=exp(-d*d*1.26);
  float swell=.83+.25*sin(x*1.6)+.14*sin(x*3.2+age*5.);
  float amp=smoothstep(.04,.67,age)*(1.-smoothstep(1.75,3.35,age));
  float chop=.07*sin(z*5.+x*3.-age*12.)+.055*sin(z*7.-x*5.+age*7.)+.032*cos(x*12.+z*8.-age*15.);
  float level=(.32+chop)*smoothstep(-2.,-.05,-d)+peak*swell*(1.55+chop*2.35);
  world=vec3(x,-.036+amp*level,z+peak*.59);
  crest=peak*swell;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(world,1.);
 }`,
 fragmentShader:`
 uniform float age,front;
 varying vec3 world;
 varying float crest;
 uniform sampler2D stitchMap;
 float hash(vec2 p){return fract(sin(dot(mod(p,127.),vec2(71.3,17.1)))*4375.3);}
 float noise(vec2 p){
  vec2 a=floor(p),u=fract(p);u=u*u*(3.-2.*u);
  return mix(mix(hash(a),hash(a+vec2(1.,0.)),u.x),mix(hash(a+vec2(0.,1.)),hash(a+1.),u.x),u.y);
 }
 void main(){
  if(world.y<.001)discard;
  vec3 n=normalize(cross(dFdx(world),dFdy(world)));
  vec3 eye=normalize(cameraPosition-world);
  vec2 p=world.xz*vec2(2.4,3.8)-vec2(.2,3.6)*age;
  float turbulence=.53*noise(p)+.31*noise(p*2.7)+.16*noise(p*9.);
  float foam=smoothstep(.86,1.24,crest*.57+turbulence+.13*sin(world.y*15.));
  float fres=pow(1.-abs(dot(eye,n)),3.);
  vec3 hue=mix(vec3(.002,.052,.21),vec3(.006,.72,.69),clamp(world.y*.55+turbulence*.55,0.,1.));
  vec3 ray=reflect(-eye,n);
  float highlight=pow(max(0.,dot(ray,normalize(vec3(.32,.68,-.6)))),24.);
  hue+=vec3(.12,.45,.67)*fres+vec3(1.,.96,.79)*highlight;
  hue=mix(hue,vec3(.66,.93,1.),foam);
  float strand=texture2D(stitchMap,vec2(world.x,world.z*.64+world.y*.53-age*1.7)*.7).r;
  hue*=.12+strand*1.43;
  gl_FragColor=vec4(hue,smoothstep(.0,.12,world.y)*(.74+.26*foam));
  #include <colorspace_fragment>
 }`
});
const swell=mesh(storm,new T.PlaneGeometry(22,16,228,164),sea,0,0,0);
swell.frustumCulled=false;
const spray=new T.InstancedMesh(pinGeo,neon(0xc5ffff),950);
spray.frustumCulled=false;storm.add(spray);
const stone=new T.SphereGeometry(1,7,5),rockPos=stone.attributes.position;
for(let i=0;i<rockPos.count;i++){
 const x=rockPos.getX(i),y=rockPos.getY(i),z=rockPos.getZ(i),k=.98+.24*sin(19*x+13*y+7*z);
 rockPos.setXYZ(i,k*x,k*y,k*z);
}
const rubble=new T.InstancedMesh(stone,textile(new T.MeshStandardMaterial({flatShading:true}),felt),112);
for(let i=0;i<rubble.count;i++)rubble.setColorAt(i,new T.Color([0x384353,0x95684c,0x6a6774,0xb18a61,0x3e3542][i%5]));
storm.add(rubble);rubble.frustumCulled=false;
const mist=Array.from({length:42},(_,i)=>glow(storm,0,0,0,i%3?0x75edff:0xffffff,1,1));
const fragment=new T.Object3D();
let stormStart=-99,crack=false;
function weather(t,pan){
 const age=t-stormStart;
 storm.visible=mode==='map'&&age>=0&&age<3.36&&!reduced;
 if(!storm.visible)return;
 const flinch=smooth((age-.21)/.39)*(1-smooth((age-.92)/.72));
 const checkFeet=smooth((age-.92)/.49)*(1-smooth((age-2.1)/.92));
 presenter.head.rotation.x+=.59*checkFeet-.18*flinch;
 presenter.arms[1].rotation.z+=1.36*flinch;
 presenter.root.rotation.z-=.16*flinch;
 for(const p of players){
  p.head.rotation.x+=.55*checkFeet-.21*flinch;
  p.arms[0].rotation.z-=1.35*flinch;
  p.arms[1].rotation.z+=1.35*flinch;
  p.body.position.y+=flinch*.14;
 }
 if(age>.39&&!crack){crack=true;Show.fx('surf')}
 const front=-3.7+age*5.13;
 waterSlide.value=front;waterClock.value=age;
 const strength=smooth(age/.56)*(1-smooth((age-1.72)/1.44));
 for(let i=0;i<spray.count;i++){
  const x=9*sin(i*3.79),f=(age*1.41+i*.31678)%1;
  const peak=.83+.25*sin(x*1.6)+.14*sin(x*3.2+age*5);
  const height=peak*1.56+f*(1+sin(i*7))*2.45-4*f*f;
  fragment.position.set(x+f*.42*cos(i),strength*height,front+.39*sin(x*1.35+age*2)+.18*cos(x*3.1-age*4)+.48-f*1.86);
  const r=strength*(.008+.024*(.5+.5*cos(i*67)))*(1-f);
  fragment.scale.set(r,r*2.4,r);fragment.rotation.set(1-f*2,0,sin(i));
  fragment.updateMatrix();spray.setMatrixAt(i,fragment.matrix);
 }
 spray.instanceMatrix.needsUpdate=true;
 for(let i=0;i<rubble.count;i++){
  const s=i%2?1:-1,u=age-(i*.37)%1.18,dt=Math.max(0,u);
  const radius=(.12+.48*(.5+.5*cos(i*56))**3)*smooth(u*7)*(1-smooth((age-1.86)/1.33));
  const drop=4.62+sin(i*17)-10*dt*dt;
  const bounce=drop>0?drop:Math.abs(sin(drop*.44))*Math.exp(drop*.17);
  fragment.position.set(s*(7.56+sin(i*5)-dt*(1.61+.82*cos(i))),radius*.53+bounce,-2.62+dt*2.85+.9*sin(i*.7));
  fragment.rotation.set(i+dt*4,i*.54,s*dt*5);
  fragment.scale.set(radius*1.29,radius*.84,radius);
  fragment.updateMatrix();rubble.setMatrixAt(i,fragment.matrix);
 }
 rubble.instanceMatrix.needsUpdate=true;
 mist.forEach((g,i)=>{
  const x=8.5*sin(19.2*i);
  g.position.set(x,strength*(1.18+.65*sin(i*2.17+age*6)),front-.23+.58*cos(i));
  g.scale.set(2.52,2.1,1);g.material.opacity=.38*strength;
 });
 if(pan&&age<1.1){
  const k=sin(pi*clamp(age/1.1));
  camera.position.y+=k*.92;camera.rotateZ(k*(.07+.012*sin(age*48)));
 }
}
const titleNames={map:'KARTOGRAFIE',sort:'SORTIERWERK',estimate:'SCHÄTZLABOR',mix:'PI MAL DUELL'};
const slate=document.createElement('div');slate.id='slate';document.body.append(slate);
function home(){
 cancelAnimationFrame(frameId);shot='';current=null;intro=0;document.body.classList.remove('opening','onset');slate.hidden=true;
 cut({phase:'landing',mode:'mix',players:[],me:0,round:0,code:'home'});
}
function resize(){
 if(!renderer)return;
 renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
}
addEventListener('resize',resize);
function cut(s){
 if(!renderer){
  try{renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})}catch{return}
  renderer.domElement.id='set';renderer.domElement.setAttribute('aria-hidden','true');document.body.prepend(renderer.domElement);
  renderer.setPixelRatio(Math.min(1.45,devicePixelRatio));resize();
 }
 renderer.domElement.hidden=false;document.body.classList.add('onset');
 if(s.phase==='guess'&&s.myGuess!=null&&current?.myGuess==null)lockedAt=clock();
 else if(s.myGuess==null)lockedAt=-100;
 current=s;receivedAt=clock();labelFloor(s,false);
 const previousMode=mode;
 const next=s.question?.type||s.result?.type||(s.phase==='lobby'?s.mode:'mix')||'estimate';
 mode=sets[next]?next:'mix';
 for(const [name,set] of Object.entries(sets))set.visible=name===mode&&mode!=='mix';
 paintSet();scene.background=new T.Color(colors[mode][0]);trim.color.set(colors[mode][1]);scene.fog.color.copy(scene.background);
 const k=s.code+s.phase+s.round;
 display(titleNames[mode],s.phase==='landing'?'DIE 1 GEGEN 1 QUIZSHOW':s.phase==='finished'?'FINALE':'STUDIO 0'+({estimate:1,map:2,sort:3}[mode]||1));
 if(shot===k)return;
 document.body.classList.remove('replay','cutaway');
 deployed=false;smashed=false;shot=k;start=clock();impact=-99;hit=-1;winner=-1;
 intro=s.phase==='guess'&&!reduced?Math.max(0,(s.deadline-s.now-s.roundMs)/1000):0;
 if(s.phase==='guess'&&mode==='map'&&(previousMode!=='map'||s.round===1)){
  stormStart=start+(s.round===1?Math.max(0,intro-1.06):0);crack=false;
 }
 slate.textContent=({map:'Kartografie',estimate:'Schätzlabor',sort:'Sortierwerk'})[mode]||'Pi mal Duell';
 document.body.classList.toggle('opening',intro>0);
 if(s.phase==='finished'){winner=Math.sign(s.players[s.me].score-s.players[1-s.me].score);winner=winner===0?-1:winner>0?0:1;impact=start;display(winner<0?'GLEICHSTAND':s.players[winner===0?s.me:1-s.me].name.toUpperCase(),'FINALE')}
 cancelAnimationFrame(frameId);draw();
}
function react(r,s,bad){
 if(!current)return;
 labelFloor(current,true);splashed=false;impact=clock();winner=r.entries.findIndex(e=>e.won);
 if(r.entries.every(e=>e.won))winner=-1;
 if(winner>=0)winner=winner===s.me?0:1;
 if(bad>=0)hit=bad===s.me?0:1;
}
function draw(){
 if(!current)return;
 frameId=requestAnimationFrame(draw);
 const now=clock();if(document.hidden||now-last<(reduced?.16:1/61))return;last=now;
 const t=reduced?0:now,elapsed=now-start,opening=elapsed<intro,stunt=opening&&current.round===1,
 a=stunt?4.6-intro+elapsed:10,b=now-impact,party=b<3.8,crash=a-1.07;
 document.body.classList.toggle('opening',opening);
 slate.hidden=!opening||stunt&&a<3.94;slate.textContent=stunt&&a<3.24?'PI MAL DUELL!':({map:'Kartografie',sort:'Sortierwerk',estimate:'Schätzlabor'})[mode];
 const finale=current.phase==='finished'&&elapsed<2.8&&!reduced;
 document.body.classList.toggle('prize',finale);
 const landing=current.phase==='landing';wings.visible=mode==='mix';crowd.group.visible=seating.visible=!landing;
 host(t,!landing&&(!stunt||a>3.94)&&(!current.question||opening||document.body.classList.contains('demo')));
 const cheering=party||opening||mode==='map'&&now>stormStart&&now-stormStart<2.6||document.body.dataset.heckle==='clap';
 const demo=document.body.classList.contains('demo');
 const encore=!demo&&current.phase==='reveal'&&hit<0&&b<1.46&&current.round%2===1&&!reduced;
 const waiting=now-lockedAt-1;
 const cutaway=waiting>0&&waiting<4.2&&current.phase==='guess'&&!reduced;
 document.body.classList.toggle('cutaway',cutaway);
 const audienceCam=cutaway||encore||demo&&current.round===1&&elapsed>4.6&&elapsed<9.3&&!reduced;
 if(!landing&&now-audienceFrame>(audienceCam?.016:.033)){
  audienceFrame=now;
  crowd.animate(t,cheering&&(!audienceCam||encore),cutaway?waiting:encore?b+.66:audienceCam?elapsed-4.6:-1,hit>=0&&party,reduced,winner>=0?winner*2-1:hit>=0?hit*2-1:0);
 }
 flags.forEach((flag,i)=>{flag.rotation.x=.21*sin(t*1.6+i*.63);flag.rotation.z=.084*cos(t*.85+i)});
 beams.forEach((beam,i)=>beam.rotation.z=(i<4?1:-1)*(.33+.39*sin(t*(opening?1.45:.48)+i*4)));
 globes.forEach(g=>g.rotation.y=t*.27);
 wheels.forEach((g,i)=>g.rotation.z=(i%2?-1:1)*t*.55);
 sets.estimate.children.forEach(d=>d.userData.arm.rotation.z=1.5*sin(t*1.6)+.06*sin(t*22));
 plane.visible=a<1.6;plane.position.set(-11+9.4*a,4.22+.1*sin(a*5),-.7);prop.rotation.x=t*45;
 towers.forEach((p,i)=>{
  p.visible=a<2.75;p.children.forEach((o,j)=>{
   const u=Math.max(0,crash-Math.min(.18,Math.max(0,crash-.09))*.86-i*.1);
   o.position.set(u*(1+j*.73),.34+j*.68+u*j*.74-8*u*u,u*sin(j)*2);o.rotation.z=-u*(j+1);
  });
 });
 if(stunt&&crash>=0&&!smashed){smashed=true;Show.fx('crash')}
 if(stunt&&a>=1.36&&!deployed){deployed=true;Show.fx('chute')}
 const fall=smooth((a-1)/2.05);
 chute.visible=a>1&&a<3.37;chute.position.set(-1.6-2.95*fall,5.25-3.85*fall,0);
 chute.scale.setScalar(Math.max(.001,smooth((a-1)*3)*(1-smooth((a-3.04)*3))));
 digits.forEach((p,i)=>{p.visible=a>2.96&&a<3.92;p.position.set(4.55+(i?1:-1)*.92,2.08+(i?1:-1)*.34*sin(a*10),.3)});
 const shotTime=reduced?99:b,smack=shotTime-.69;
 players.forEach(({root,body,head,arms,elbows,legs,lids,mouth,side,stain,buzzer},i)=>{
  const running=i===1&&a<1.38,dancing=i===1&&a>=1.38&&a<3.94,falling=i===0&&a<3.1;
  const target=i===hit,win=party&&i===winner;
  root.visible=!landing&&(!falling||a>=1);
  root.position.set(falling?chute.position.x:side*4.55+(running?5*(1-smooth(a/1.38)):0),falling?chute.position.y-1.4:running?.18*Math.abs(sin(a*14)):0,0);
  root.rotation.y=running?-1.35:-side*.22;
  body.position.y=.024*sin(t*3+i)+(win?.12*Math.abs(sin(t*9)):0);
  body.rotation.z=falling?.15*sin(a*7):dancing?.1*sin(a*10):.027*sin(t*2+i);
  head.rotation.x=(target&&smack>0?-.64*Math.exp(-smack*6)*sin(smack*17):0)+.052*sin(t*3.1+i);
  head.rotation.y=.12*sin(t*1.5+i);head.rotation.z=.07*sin(t*2.35+i);
  stain.visible=target&&smack>=0&&smack<2.3;stain.position.y=.03-.12*clamp(smack);
  mouth.scale.y=.004+(win||target&&party?.011:0);
  const locked=current.phase==='guess'&&current.players[i?1-current.me:current.me]?.locked;
  buzzer.material=locked?ice:buzzer.userData.red;
  const age=now-lockTime[i];
  const strike=locked&&!reduced?smooth(1-Math.max(0,age-.14)*2.1):0;
  buzzer.position.y=1.357-.044*strike;
  const idle=!locked&&!party&&!opening&&!reduced&&current.phase==='guess';
  const thinking=idle?smooth(.43+.83*sin(t*.99+3.1*i)):0;
  const lost=!reduced&&party&&winner>=0&&!win&&!target?smooth(b*2)*smooth(3.8-b):0;
  const turn=locked&&!reduced?smooth(age*1.6):0;
  const shrug=lost*(.78+.22*sin(t*5));
  head.rotation.y-=side*(.57*turn+.24*thinking+.18*lost);
  head.rotation.x+=.22*thinking+.34*lost-(win?.085:0);
  head.rotation.z+=side*(.105*thinking+.15*shrug);
  body.rotation.y=side*(.11*thinking-.21*turn);
  body.position.x=.046*thinking*side-.043*lost*side;
  body.position.y-=lost*.08;
  if(win)mouth.scale.y=.023+.005*sin(t*15);
  head.userData.express(win?1:0,target&&party?1:lost,thinking);
  sides.forEach((s,j)=>{
   
   lids[j].scale.set(.037,(t+1.55*i)%3.88<.12&&!reduced?.037:.0001,.006);
   legs[j].rotation.x=running?s*sin(a*14):0;
   const press=strike&&s===-side?strike:0;
   arms[j].rotation.x=running?-s*sin(a*14):press?-.12-.83*press:dancing?-.24:-.12;
   elbows[j].rotation.x=running?-1.21:press?-.26-.81*press:dancing?-1.46:falling?-.12:-.26;
   elbows[j].rotation.z=dancing?s*.34*sin(a*10+s):0;
   arms[j].rotation.z=press?s*(.22-.66*press):s*(falling?2.77:dancing?1.61+s*.64*sin(a*10):win?2.7+.39*sin(t*11):.22+.05*sin(t*3));
   const ponder=s===side?thinking:0;
   arms[j].rotation.x-=.62*ponder+.55*shrug;
   arms[j].rotation.z+=s*(.12*ponder+.86*shrug);
   elbows[j].rotation.z+=-s*.71*ponder+s*.25*shrug;
   elbows[j].rotation.x-=2.36*ponder+1.23*shrug;
  });
 });
 if(hit>=0&&smack>=0&&!splashed){splashed=true;Show.fx('splat')}
 tomato.visible=hit!==-1&&shotTime<.69;
 const dir=hit===1?1:-1,u=clamp(shotTime/.69);
 tomato.position.set(dir*(5.2-.65*u),2.02+2.7*u*(1-u),2.45-2.19*u);tomato.rotation.z=shotTime*10;
 bits.forEach((o,i)=>{
  o.visible=party&&hit<0&&!reduced;
  if(o.visible){o.position.set((i*3.47)%14-7+sin(t+i)*.3,6.8-(b*2.7+i*.42)%8,sin(i*87)*2);o.rotation.set(t*3,i,t*4+i)}
 });
 const track=stunt?1-smooth((a-2.9)/1.7):0;
 const pan=opening&&!stunt?(1-smooth(elapsed/intro)):0;
 const kick=hit>=0&&smack>0?.15*Math.exp(-smack*7)*sin(smack*66):0;
 const zoom=party&&!reduced?.19*sin(pi*b/3.8):0;
 const distance=6.15/(Math.tan(camera.fov*pi/360)*camera.aspect);
 camera.position.set(track*(-4+1.6*a)+pan*5+kick+(reduced?0:.14*sin(t*.48)),2.32+track*1.65+pan*1.4,Math.max(6,distance)+track*3.4+pan*2.7-zoom);
 camera.lookAt(track*(-2.7+1.25*a),1.83+track*1.17,-.18);
 if(opening&&!stunt){
  const side=mode==='map'?-1:1;
  camera.position.x=pan*side*6.8;camera.position.z-=pan*7.7;
  camera.lookAt(side*pan*6,1.83+pan*1.6,-pan*4.3);
 }
 if(landing){
  const glide=reduced?0:Math.exp(-elapsed*1.14);
  camera.position.set((reduced?0:.38*sin(t*.22))+glide*2.7,2.08+glide*1.4,Math.max(7.7,distance*1.09)+glide*4);
  camera.lookAt(0,2.05,-2.5);
 }
 rig(current,t,now,b,opening);
 montage(a,crash,opening);
 // Brief instant replay on a miss. Keep the score, clock and advance button live.
 const replay=hit>=0&&!reduced&&b<1.78;
 document.body.classList.toggle('replay',replay||encore);
 if(replay){
  const u=1-smooth((b-1.28)/.5);
  camera.position.lerp({x:dir*3.25+kick,y:1.93+kick,z:3.85-.57*clamp(b)},u);
  camera.lookAt(dir*4.55*u,1.83+u*.2,0);camera.rotateZ(kick);
 }
 if(demo&&current.round===3&&elapsed>1.12&&elapsed<4.2&&!reduced){
  const u=(elapsed-1.12)/3.08,push=sin(pi*u)**2;
  camera.position.y+=push*6.28;camera.position.x+=push*(u-.5)*8;camera.position.z-=push*2.35;camera.lookAt(0,1.83-push*1.6,push);
 }
 if(audienceCam){
   const u=cutaway?waiting:encore?b*.88:elapsed-4.6;
   const x=u<2.2?-2.2+u*.43:1+(u-2.2)*(cutaway?1.52:1.04);
   const wide=1-smooth((u-1.6)/.55);
   camera.position.set(x+.29,1.31+.64*wide,.26+1.18*wide);
   camera.lookAt(x,1.21+.57*wide+(cutaway||encore?.31:0),-2.16);presenter.root.visible=false;
 }
 prize(t,elapsed,finale);
 weather(now,opening&&!stunt);
 renderer.render(scene,camera);
}
// The edit follows server time so a late poll joins the same shot.
const speed=document.createElement('div');speed.id='speed';document.body.append(speed);
const sparks=Array.from({length:44},(_,i)=>box(scene,i%3?frost:white,0,0,0,.026,.026,.14+i%5*.08));
const flare=glow(scene,-1.45,4.2,-.55,0xff9836,1,1);
function montage(a,crash,opening){
 const flash=Math.max(0,1-Math.abs(crash-.04)*7);
 speed.style.opacity=String(opening&&a<3.86?.62:0);
 speed.style.setProperty('--flash',flash);
 speed.classList.toggle('collision',crash>-.05&&crash<.19);
 const fire=crash>-.06&&crash<.82;
 flare.visible=fire;
 if(fire)flare.scale.setScalar(2+flash*9);
 sparks.forEach((s,i)=>{
  s.visible=fire;if(!fire)return;
  const u=Math.max(0,crash)**.68,d=1+i%8;
  s.position.set(-1.48+u*d*sin(i*7),4.15+u*d*cos(i*7)-3*u*u,-.76+u*(i%6));
  s.rotation.set(0,pi/2,-i*7);
 });
 const shot=(x,y,z,tx,ty,tz,roll)=>{
  camera.position.set(x,y,z);camera.lookAt(tx,ty,tz);camera.rotateZ(roll);
 };
 if(a<.88){
  const px=plane.position.x;
  shot(px+3.45-a*2.7,4.73-a*1.35,2.52,px+.33,4.16,-.6,-.19+.23*a);
 }else if(a<1.6){
  const k=crash>0?.25*Math.exp(-crash*4):0;
  shot(-3.9+crash*2,2.16+k*sin(a*89),3.7-crash*1.6,-1.2,3.98,-1.1,.19+k*sin(a*61));
 }else if(a<2.96){
  const x=chute.position.x;
  shot(x+1.68-1.42*(a-1.6),chute.position.y-.85,4.96-(a-1.6)*1.21,x,chute.position.y+.26,0,-.17+.13*(a-1.6));
 }else if(a<3.94){
  const u=a-2.96;
  shot(3.28+u*1.21,1.53+u*.52,3.39-u*.5,4.55,1.98,.08,.105-.18*u);
 }else if(a<4.6){
  const u=1-smooth((a-3.94)/.66);
  camera.position.z+=u*5;camera.position.y+=u*2;camera.lookAt(0,1.83+u*.55,0);
 }
}
let demoTimers=[];
function endDemo(){
 if(!document.body.classList.contains('demo'))return;
 demoTimers.forEach(clearTimeout);demoTimers=[];
 document.body.classList.remove('demo');
 document.getElementById('leave').hidden=true;
 Show.reset();home();
}
addEventListener('keydown',e=>{if(e.key==='Escape')endDemo()});
function preview(){
 if(!renderer){toast('Für die Studiovorschau wird WebGL 2 benötigt.');return}
 if(document.body.classList.contains('demo'))return;
 document.body.classList.add('demo');
 document.getElementById('leave').hidden=false;
 const later=(ms,fn)=>demoTimers.push(setTimeout(fn,ms));
 const players=[{name:'Silas'},{name:'Alex'}];
 function visit(type,round,duration){
  const now=Date.now();
  const s={phase:'guess',code:'VORSCHAU',round,question:{type},me:0,players,deadline:now+duration,now,roundMs:0};
  document.body.dataset.phase='guess';cut(s);return s;
 }
 Show.reset();StageAudio.setMode('intro');
 visit('estimate',1,4600);Show.fx('fly');Show.say(StageAudio.recordings.host[0]);
 later(4550,()=>{Show.say(StageAudio.recordings.host[1]);Show.play('clap')});
 later(8680,()=>Show.shout(StageAudio.pickTake('crowd','lock'),'talk'));
 later(12200,()=>{StageAudio.setMode('guess');Show.fx('sweep');visit('map',2,1100);Show.say(StageAudio.recordings.host[2])});
 later(16700,()=>{Show.fx('sweep');visit('sort',3,1100);Show.say(StageAudio.recordings.host[3])});
 later(21100,()=>{react({entries:[{}, {won:true}]},{me:0},0);Show.react('boo',StageAudio.recordings.host[5],StageAudio.pickTake('crowd','bad'),'boo')});
 later(28800,()=>{
   Show.reset();StageAudio.setMode('finished');Show.fx('victory');document.body.dataset.phase='finished';
   cut({phase:'finished',players:[{name:'Silas',score:4},{name:'Alex',score:2}],me:0,round:5,code:'VORSCHAU'});
   Show.play('clap');Show.say(StageAudio.pickTake('host','final'));
 });
 later(34200,endDemo);
}
globalThis.director={felt:felt.image,cut,home,react,preview,endDemo,sync};
if(typeof state!=='undefined'&&state)cut(state);else home();
