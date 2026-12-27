import {createAudience,faceRig} from './cast.js';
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
 if(!paints.has(color))paints.set(color,new T.MeshStandardMaterial({color,roughness:.48,metalness:.09}));
 return paints.get(color);
}
const neon=color=>new T.MeshBasicMaterial({color});
const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,20,14),tube=new T.CylinderGeometry(1,1,1,36);
const group=(p,x=0,y=0,z=0)=>mesh(p,null,null,x,y,z);
const box=(p,...v)=>mesh(p,cube,...v),ball=(p,...v)=>mesh(p,sphere,...v),cyl=(p,...v)=>mesh(p,tube,...v);
const ring=(p,c,x,y,z,r,b=.034)=>mesh(p,new T.TorusGeometry(r,b,8,72),c,x,y,z);
const gold=neon(0xffd18a),ice=neon(0x9fe5ff),pink=neon(0xff4424),white=neon(0xfff6df);
const ink=0x06080e,navy=0x152338,skin=[0xd79261,0x85402b,0xf4a073],sides=[-1,1];
const hemi=new T.HemisphereLight(0xc9dfff,0x4a5573,.64),key=new T.DirectionalLight(0xffe6ce,1.66),rim=new T.DirectionalLight(0x91ceff,4.6);
key.position.set(-4,7,5);rim.position.set(1,4,-5);
scene.add(hemi,key,rim);scene.fog=new T.Fog(0x061124,11,27);
// Lighting palette: haze, metallic trim, two banks of LED fins and the video wall.
const colors={
 mix:[0x100a35,0xffcb70,0x028cff,0xff168c,'#5439aa','#251358','#0e0a2b'],
 estimate:[0x180832,0xffba39,0x8647ff,0xff4672,'#733281','#32115b','#0e0b2d'],
 map:[0x031c34,0x5dffde,0x096bfd,0x00ffb7,'#0e8498','#054770','#02112d'],
 sort:[0x26051f,0xff9443,0xff2376,0xff7019,'#a33140','#55124b','#200723']
};
const banks=[neon(0x028cff),neon(0xff168c)],fins=[],washes=[],flashbulbs=[];
function paintSet(){
 const palette=colors[mode];
 banks.forEach((m,i)=>m.color.set(palette[2+i]));
 for(const {sprite,bank} of washes)sprite.material.color.copy(banks[bank].color);
 rim.color.copy(banks[0].color).lerp(ice.color,.46);
}
const trim=neon(0xffcf82);
const glowMap=document.createElement('canvas');glowMap.width=glowMap.height=128;
const glowCtx=glowMap.getContext('2d'),grad=glowCtx.createRadialGradient(64,64,0,64,64,64);
for(const [r,a] of [[0,1],[.06,.87],[.15,.42],[.4,.11],[1,0]])grad.addColorStop(r,'rgba(255,255,255,'+a+')');
glowCtx.fillStyle=grad;glowCtx.fillRect(0,0,128,128);
const halo=new T.CanvasTexture(glowMap);
function glow(parent,x,y,z,color,w,h,opacity=1){
 const spr=new T.Sprite(new T.SpriteMaterial({map:halo,color,opacity,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
 spr.position.set(x,y,z);spr.scale.set(w,h,1);parent.add(spr);return spr;
}
const floor=new T.Reflector(new T.PlaneGeometry(42,36),{color:0x555d70,textureWidth:1024,textureHeight:576,clipBias:.003});
floor.rotation.x=-pi/2;floor.position.y=-.018;scene.add(floor);
for(const r of [2.4,2.45,3.8,5.75,5.82,6.12,7.44,7.55,9.2])ring(scene,r===5.82||r===2.45?white:trim,0,0,0,r,.012).rotation.x=pi/2;

// Map the video floor in stage coordinates so patterns follow the podiums
// through dolly moves. Composite in linear light before output conversion.
const deck=floor.material;
const signal={
  kickLevel:{value:0},leftTint:{value:banks[0].color},rightTint:{value:banks[1].color},seconds:{value:0},studio:{value:0},accent:{value:new T.Color()},burst:{value:10},
  remaining:{value:1},award:{value:0},leftLock:{value:20},rightLock:{value:20},
  leftPool:{value:new T.Vector2()},rightPool:{value:new T.Vector2()}
};
Object.assign(deck.uniforms,signal);
deck.vertexShader='varying vec2 stageXY;\n'+deck.vertexShader.replace('vUv =','stageXY=vec2(position.x,-position.y); vUv =');
deck.fragmentShader=`
varying vec2 stageXY;
uniform float seconds,studio,burst,remaining,award,leftLock,rightLock;
uniform vec2 leftPool,rightPool;
uniform vec3 accent,leftTint,rightTint;
uniform float kickLevel;
float band(float x,float w){
 return 1.-smoothstep(w,w+max(.003,fwidth(x)),abs(x));
}
float ringlight(float r,float at){
 float d=abs(r-at);
 return .39*band(d,.009)+.083*exp(-18.*d);
}
float pulse(float d,float elapsed){
 return exp(-5.*abs(d-4.9*elapsed))*max(0.,1.-elapsed*.58);
}
float pool(vec2 p){
 return exp(-dot(p,p)*.91)+.17*exp(-dot(p,p)*.22);
}
vec3 glass(vec3 mirror){
 vec2 p=stageXY;
 float r=length(p);
 float angle=atan(p.y,p.x);
 vec3 a=vec3(1.,.51,.13),b=vec3(.09,.56,1.);
 vec3 tint=mix(a,b,smoothstep(-1.3,1.3,p.x));
 float heat=1.-smoothstep(.0,.2,remaining);
 vec3 light=mix(accent,vec3(1.,.045,.012),heat*(.65+.35*sin(seconds*7.)));
 vec3 under=mirror*vec3(.68,.77,.91)+vec3(.002,.006,.013);
 float l=length(p-vec2(-4.55,.68)),h=length(p-vec2(4.55,.68));
 float poolLight=pool(p-leftPool)+pool(p-rightPool);
 vec3 sheen=mix(leftTint,rightTint,smoothstep(-3.,3.,p.x));
 under+=poolLight*(sheen*.36+vec3(.018,.021,.036));
 under+=sheen*(.04+kickLevel*.034)*smoothstep(1.6,6.,r);
 under+=sheen*exp(-abs(r-5.8)*4.)*(.25+.21*kickLevel);
 float spin=angle+seconds*.19;
 float arc=smoothstep(.72,.93,cos(5.*spin));
 float tick=band(fract(angle*19.0986+.5)-.5,.098);
 float readout=step(abs(angle/3.14159-.5)*2.,remaining);
 float glow=ringlight(r,4.1)*(.11+arc)+ringlight(r,5.48)*.42;
 glow+=.14*band(r-5.22,.095)*tick*(.09+.91*readout);
 glow+=ringlight(r,2.77)*smoothstep(-.4,.4,sin(angle*3.-seconds*.69));
 glow+=.28*band(r-4.64,.045)*smoothstep(.7,.74,cos(angle*10.+seconds));
 float panel=0.;
 if(studio==1.){
   // Survey grid, concentric range rings and rotating radar line.
   vec2 lines=abs(fract(p*.94+.5)-.5);
   panel=.082*band(min(lines.x,lines.y),.004);
   panel+=.12*band(fract(r*.91+.5)-.5,.009);
   panel+=.38*pow(max(0.,cos(angle-seconds*.81)),94.);
 }else if(studio==2.){
   // Opposing chevrons moving along the conveyor.
   panel=.22*band(fract(abs(p.x)*1.6-.42*abs(p.y-3.45)+seconds*.95)-.5,.14)*band(p.y-3.45,.38);
   panel+=.086*band(fract(abs(p.x)+seconds*.18)-.5,.05);
 }else if(studio==3.){
   panel=.18*band(r-4.35,.116)*tick;
   panel+=.21*band(r-3.4,.092)*band(fract(angle*6.366)-.5,.05);
   panel+=.37*pow(max(0.,cos(angle-1.6-.97*sin(seconds*.9))),58.);
 }else{
   panel=.06*band(fract(r*.8+.5)-.5,.009)*(.55+.45*cos(3.*spin));
 }
 panel*=smoothstep(1.7,2.5,r)*(1.-smoothstep(5.2,5.8,r));
 vec3 led=mix(light,sheen,.53)*(panel*1.35+glow*(.71+.28*kickLevel));
 led+=a*(.88*pulse(l,leftLock)+.23*ringlight(l,1.17));
 led+=b*(.88*pulse(h,rightLock)+.23*ringlight(h,1.17));
 float impact=pulse(r,burst)+pulse(r,burst-.34)*step(.34,burst);
 led+=(award==0.?light:(award<0.?a:b))*impact*1.28;
 led+=tint*.026*pow(max(0.,cos(4.*spin)),5.);
 float pixel=1.-.27*step(.42,abs(fract(p.x*34.)-.5))*(1.-smoothstep(.18,.75,fwidth(p.x)*34.));
 return under+led*pixel;
}
`+deck.fragmentShader.replace('blendOverlay( base.rgb, color )','glass(blendOverlay( base.rgb, color ))').replace(
 'vec4 base = texture2DProj( tDiffuse, vUv );',
 `vec2 st=vUv.xy/vUv.w;
 vec2 offset=vec2(.00039,.0027);
 vec4 base=texture2D(tDiffuse,st)*.44;
 base+=.14*(texture2D(tDiffuse,st+offset)+texture2D(tDiffuse,st-offset)+texture2D(tDiffuse,st+offset.yx)+texture2D(tDiffuse,st-offset.yx));`);
const sideLights=[],floorLabels=[],lockTime=[-90,-90],lockedBefore=[false,false];
for(const side of sides){
 const x=side*4.55,color=side<0?0xffbe6e:0x66ccff;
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
  label.visible=!!player&&s.phase!=='landing';
  if(!label.visible)return;
  const g=canvas.getContext('2d'),tint=i?'#86dcff':'#ffce87';
  g.clearRect(0,0,768,256);g.textAlign='center';g.fillStyle=tint;g.shadowColor=tint;g.shadowBlur=14;
  g.font='900 88px Arial';g.fillText(player.name.toUpperCase(),384,99,685);
  const score=(player.score||0)-(!showPoints&&s.phase==='reveal'&&s.result.entries[i?1-s.me:s.me].won?1:0);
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
 for(const {sprite,phase} of washes)sprite.material.opacity=.47+.12*sin(phase+t*.86)+punch*.27+bass*.18;
 for(const [i,sprite] of flashbulbs.entries()){
  const cycle=(t+i*3.771)%(3+i%5);
  sprite.visible=!reduced&&s.phase!=='landing'&&cycle<(beat<3.8?.21:.07);
  if(sprite.visible)sprite.material.opacity=1.5*Math.exp(-cycle*16);
 }
 sideLights.forEach(({fill,kicker,strip,rimGlow},i)=>{
  const locked=s.phase==='guess'&&!!s.players[i?1-s.me:s.me]?.locked;
  if(locked&&!lockedBefore[i])lockTime[i]=now;
  lockedBefore[i]=locked;
  const age=reduced?90:now-lockTime[i];
  (i?signal.rightLock:signal.leftLock).value=age;
  const intensity=Math.exp(-age*3)+(winner===i?punch:0);
  fill.intensity=2.1+intensity*5;
  kicker.color.copy(banks[i].color);kicker.intensity=11+bass*5+intensity*16+(danger?3*sin(t*8):0);
  strip.material.opacity=.6+intensity;rimGlow.material.opacity=.55+intensity;
 });
 for(const [i,p] of beams.entries()){
  const z=p.rotation.z;
  if(i===1||i===5)(i===1?signal.leftPool:signal.rightPool).value.set(p.position.x+sin(z)*5.97,p.position.z+1.4);
  const beam=p.children[2].material;
  beam.color.copy(banks[i<4?0:1].color).lerp(white.color,i%2?.46:.08);
  p.children[3].material.color.copy(banks[i<4?0:1].color).lerp(white.color,.22);
  beam.opacity=(opening?1.76:1.39)+punch*1.6+bass*.48;
  p.children[3].material.opacity=.8+.23*sin(t*1.14+i*2.7)+punch;
 }
}
let receivedAt=0;
function sync(s){
 if(current&&current.code===s.code&&current.phase===s.phase){
  current=s;receivedAt=clock();
 }
}

const steel=new T.MeshStandardMaterial({color:0x39435c,metalness:.78,roughness:.26});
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
  const panel=box(p,neon(0xffffff),0,.28,.249,.414,7.24,.014);
  fins.push({panel,phase:s*(j*.46+.1)});
  box(p,j%4?banks[bank]:gold,0,.3,.269,.027,7.2,.03);
  if(j%3===0){
   const sprite=glow(p,0,.39,.45,0xffffff,3.8,10.5);
   washes.push({sprite,bank,phase:j});
  }
  for(let i=0;i<18;i++)bulb(p.position.x,1+i*.36,p.position.z+.32,.028);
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
for(const y of [5.82,6.09,6.36,6.48]){
 const r=7.65;
 ring(scene,y===6.09?steel:trim,0,y,0,r,y===6.09?.21:.018).rotation.x=pi/2;
 for(let i=0;i<145;i++)bulb(r*sin(i*.043),y+.08,r*cos(i*.043),.038);
}
// The fluted wings catch light in alternating polished and dark facets.
const wings=group(scene);
for(const s of sides){
 const bank=s<0?0:1;
 for(let j=0;j<7;j++){
  const path=[[5.72,.42,-2.62],[5.87,1.48,-2.91],[6.36,2.38,-3.15],[7.54,3.55,-3.16],[9.83,4.92,-3.4],[12.15,5.88,-3.44]];
  const spline=new T.CatmullRomCurve3(path.map(([x,y,z],i)=>new T.Vector3(s*(x+j*.39),y-j*.23*i/5,z+j*.084)));
  const rail=(m,r,z)=>mesh(wings,new T.TubeGeometry(spline,42,r,8),m,0,0,z);
  rail(steel,.139,0);rail(j%3===0?gold:banks[bank],.039,.137);
  rail(white,.009,.176);
  for(let k=0;k<32;k++){
   const v=spline.getPointAt(k/32);bulb(v.x+s*.094,v.y,v.z+.149,.026);
  }
  if(j%2===0){
   const v=spline.getPointAt(.32);const sprite=glow(wings,v.x,v.y,v.z+.24,0xffffff,1.7,1.7);
   washes.push({sprite,bank,phase:j});
  }
 }
}
// A suspended curtain of fine, individually twinkling flecks in the light cones.
const dustPositions=[],dustColors=[];
for(let i=0;i<960;i++){
 const x=sin(i*31.71)*9,y=3.55+sin(i*8.331)*3.47,z=-3.6+cos(i*74.83)*2.65;
 dustPositions.push(x,y,z);
 const light=i%4?new T.Color(0xffd584):new T.Color(0xbdeaff);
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
screen.onBeforeCompile=shader=>{
 shader.uniforms.seconds=signal.seconds;
 shader.fragmentShader='uniform float seconds;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
 #include <map_fragment>
 float x=vMapUv.x+.12*vMapUv.y;
 float streak=x-mod(seconds*.27,2.4)+.48;
 float foil=smoothstep(.55,.95,diffuseColor.r)*smoothstep(.2,.52,diffuseColor.g);
 diffuseColor.rgb+=vec3(.75,.64,.42)*foil*exp(-streak*streak*251.);
 `);
};
curved(0,11.8,4.83,-.18,steel);curved(0,11.52,4.58,0,screen);
for(const s of sides){
 curved(s*2.34,11.72,.035,.01,trim);
 curved(s*2.5,11.94,.014,.025,white);
 box(wall,trim,s*5.79,0,1.31,.042,4.73,.042);
 for(let i=0;i<6;i++)glow(wall,s*(i+.33),2.34,.12+i*i*.04,0xffaf55,1.8,.46,.54);
}
let lastDisplay;
document.fonts.load('950 312px Montserrat').then(()=>{if(lastDisplay)display(...lastDisplay)});
function display(title,sub){
 lastDisplay=[title,sub];
 const g=board.getContext('2d'),w=board.width,h=board.height;
 const bg=g.createRadialGradient(1200,410,40,1200,450,1250);
 bg.addColorStop(0,colors[mode][4]);bg.addColorStop(.64,colors[mode][5]);bg.addColorStop(1,colors[mode][6]);g.fillStyle=bg;g.fillRect(0,0,w,h);
 for(let side=0;side<2;side++){
  const x=side*w,edge=g.createRadialGradient(x,515,5,x,515,1070);
  const tint='#'+banks[side].color.getHexString();
  edge.addColorStop(0,tint+'ed');edge.addColorStop(.55,tint+'52');edge.addColorStop(1,tint+'00');
  g.fillStyle=edge;g.fillRect(0,0,w,h);
 }

 g.lineWidth=3;
 for(let i=0;i<46;i++){
  g.strokeStyle=i%8?'#97c3ff30':'#f3d09e99';g.beginPath();g.ellipse(1200,1170,920+i*18,815+i*13,0,0,2*pi);g.stroke();
 }
 for(let i=0;i<950;i++){
  g.fillStyle=i%6?'#9ccfff55':'#ffce87dd';g.fillRect((i*351.9)%2400,940*(.5+.5*sin(i*163)),i%4+1,i%4+1);
 }
 // Guilloché, polished edges and an inset star on either side of the masthead.
 g.save();
 g.translate(1200,1100);
 for(let i=-56;i<=56;i++){
  g.save();g.rotate(i*.0175);
  g.fillStyle=i%4?'#a0caff24':'#ffe29277';
  g.fillRect(-2,-1060,4,i%4?20:52);
  g.restore();
 }
 g.restore();
 for(const side of sides){
  g.save();g.translate(1200+side*781,156);g.scale(side,1);
  const gleam=g.createLinearGradient(0,0,320,0);
  gleam.addColorStop(0,'#ffecaf');gleam.addColorStop(1,'#ffcd6900');g.fillStyle=gleam;
  g.fillRect(40,-3,280,6);g.fillRect(64,10,160,2);
  g.beginPath();
  for(let i=0;i<8;i++){const r=i%2?9:35;g.lineTo(r*cos(i*pi/4),r*sin(i*pi/4))}g.closePath();g.fill();
  g.restore();
 }
 g.textAlign='center';g.fillStyle='#ffedbf';g.font='800 61px Montserrat, Arial';g.letterSpacing='19px';
 g.fillText(sub,1210,181,1370);g.letterSpacing='0px';
 g.font='950 312px Montserrat, Arial';g.lineJoin='round';
 const write=(y)=>g.fillText(title,1200,y,2120);
 g.shadowColor='#08041f';g.shadowBlur=36;g.shadowOffsetY=28;
 g.strokeStyle='#160b20';g.lineWidth=28;g.strokeText(title,1200,549,2120);
 g.shadowBlur=0;g.shadowOffsetY=0;
 for(let i=24;i>0;i-=2){
  g.strokeStyle=i>21?'#fec778':i>15?'#512009':'#96511f';g.lineWidth=12;
  g.strokeText(title,1200,523+i,2120);
 }
 g.lineWidth=11;g.strokeStyle='#fff4c4';g.strokeText(title,1200,523,2120);
 g.lineWidth=5;g.strokeStyle='#9f581e';g.strokeText(title,1200,524,2120);
 const foil=g.createLinearGradient(0,292,0,531);
 for(const [p,c] of [[0,'#fffdec'],[.14,'#fff1c6'],[.49,'#ffcc6a'],[.51,'#e79532'],[.85,'#ffe28f'],[1,'#fffad3']])foil.addColorStop(p,c);
 g.fillStyle=foil;write(523);
 g.fillStyle='#0002';
 for(let i=0;i<940;i+=5)g.fillRect(0,i,2400,1);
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
const globeMat=new T.MeshStandardMaterial({color:0x168ef2});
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
 ring(stand,gold,0,0,0,1.55);
 for(let i=0;i<6;i++)ring(stand,ice,0,0,0,1.39,.009).rotation.y=i*pi/6;
 for(let i=-2;i<=2;i++)ring(stand,ice,0,i*.46,0,Math.sqrt(1.39**2-(i*.46)**2),.012).rotation.x=pi/2;
 for(let j=0;j<2;j++){
  const gear=group(sets.sort,x+s*j*2.15,3.6-j*.68,-4.5);wheels.push(gear);
  ring(gear,j?pink:gold,0,0,0,j?.68:1.04,.17);
  for(let i=0;i<12;i++){
   const tooth=group(gear);tooth.rotation.z=i*pi/6;box(tooth,0xff8726,0,j?.86:1.25,0,.27,.39,.32);
   if(i%3===0)box(tooth,0xff8726,0,.5,0,.16,1,.18);
  }
 }
 for(let i=0;i<5;i++){
  const k=group(sets.sort,x+(i-2)*.7,5.2,-4.35);box(k,0x823c1b,0,0,0,.6,.75,.2);sign(k,String(i+1),0,0,.13,1.6,.47);
 }
 const dial=group(sets.estimate,x,3.96,-4.4);
 cyl(dial,navy,0,0,0,1.49,.18,1.49).rotation.x=pi/2;ring(dial,gold,0,0,.12,1.51,.06);
 for(let i=-12;i<=12;i++){const tick=group(dial);tick.rotation.z=i*.19;box(tick,i<-7?pink:white,0,1.27,.13,.042,i%3?.14:.34,.06)}
 const arm=group(dial);box(arm,pink,0,.55,.18,.07,1.3,.05);ball(arm,white,0,0,.2,.13,.13,.13);dial.userData.arm=arm;
 sign(dial,'× 1000',0,-.56,.14,1.4,.42);
 for(let i=0;i<3;i++)ring(sets.mix,i===1?white:trim,x,3.6,-5,1.18+i*.26,.045);
 sign(sets.mix,'π',x,3.6,-4.9,1.8,2.1,'#ffde25');
}
function contestant(index){
 const side=index?1:-1,c=index?ice:gold,shirt=index===2?0x542a24:index?0x182338:0x252327,face=skin[index];
 const root=group(scene,side*4.55,0,0),body=group(root),head=group(body,0,2.01,0),arms=[],elbows=[],legs=[];
 const shape=(p,mat,x,y,z,rt,rb,h,depth=1)=>mesh(p,new T.CylinderGeometry(rt,rb,h,28),mat,x,y,z,1,1,depth);

 shape(body,shirt,0,1.284,0,.333,.229,.702,.63);
 shape(body,shirt,0,1.662,0,.15,.336,.064,.645);
 ball(body,shirt,0,1.615,0,.35,.095,.207);
 shape(body,shirt,0,.96,0,.243,.277,.285,.78);
 shape(body,face,0,1.8,0,.087,.103,.33);
 shape(body,0xdddddc,0,1.704,0,.113,.148,.096);
 const {mouth,lids}=faceRig(head,index);
 for(let j=0;j<3;j++)ball(body,steel,0,1.29-j*.1,.201-j*.012,.019,.019,.012);
 for(const s of sides){
  const lapel=box(body,index===2?0x311520:0x101421,s*.158,1.51,.167,.105,.34,.031);
  lapel.rotation.z=-s*.42;lapel.rotation.y=s*.37;
  box(body,index===2?gold:ice,s*.194,1.54,.195,.017,.021,.017);
 }
 for(const s of sides){
  const leg=group(body,s*.132,1,0);legs.push(leg);
  shape(leg,shirt,0,-.46,0,.131,.094,.92);
  ball(leg,ink,0,-.92,.057,.115,.084,.213);
  box(body,0xe9ebee,s*.056,1.581,.199,.085,.202,.036).rotation.z=s*-.42;
  box(body,steel,s*.118,1.456,.178,.081,.467,.027).rotation.z=-s*.39;
  const arm=group(body,s*.307,1.59,0);arms.push(arm);
  ball(arm,shirt,0,-.029,0,.108,.13,.129);shape(arm,shirt,0,-.178,0,.107,.079,.362);
  const elbow=group(arm,0,-.35,0);elbows.push(elbow);
  ball(elbow,shirt,0,0,0,.082,.079,.081);
  shape(elbow,shirt,0,-.17,0,.081,.064,.334);
  cyl(elbow,0xe3e6ee,0,-.346,0,.067,.042,.067);
  ball(elbow,face,0,-.438,.018,.062,.083,.067);
  for(let j=0;j<4;j++)ball(elbow,face,0,-.521+.009*Math.abs(1-j),-.033+j*.033,.036,.055,.018);
  ball(elbow,face,-s*.057,-.432,.064,.032,.058,.042);
 }
 box(body,c,.214,1.52,.156,.081,.019,.016);
 box(body,ink,0,1.52,.219,.047,.287,.035);box(body,ink,0,1.645,.223,.054,.054,.039).rotation.z=.76;

 if(index===2)return {root,head,arms,elbows,legs,mouth,lids};
 const desk=group(scene,side*4.55,0,.68);
 for(const [y,w,h,d,m] of [[.055,1.66,.11,1.1,steel],[.13,1.58,.036,1.06,c],[.65,1.3,1,.82,ink],[1.13,1.55,.14,1,steel],[1.21,1.59,.024,1.03,c],[1.26,1.61,.08,1.04,ink]])box(desk,m,0,y,0,w,h,d);
 for(const s of sides){
  box(desk,steel,s*.626,.65,.42,.058,.978,.061);
  box(desk,c,s*.578,.65,.42,.015,.947,.022);
 }
 for(let i=-9;i<=9;i++)box(desk,navy,i*.06,.65,.411,.016,.92,.012);
 sign(desk,index?'02':'01',0,.66,.478,1.28,.45,index?'#b9ebff':'#ffe0ab');
 glow(desk,0,1.21,.56,index?0x6abaff:0xffae50,2.75,.28,.65);
 cyl(desk,steel,0,1.32,.05,.183,.043,.183);
  const lacquer=new T.MeshStandardMaterial({color:0xe60b14,emissive:0x690006,roughness:.19,metalness:.22});
 const buzzer=ball(desk,lacquer,0,1.357,.05,.148,.074,.148);
 buzzer.userData.red=lacquer;
 for(const [r,m] of [[.157,ink],[.183,c],[.214,steel],[.228,c]])ring(desk,m,0,r<.2?1.341:1.305,.05,r,.006).rotation.x=pi/2;
 for(const s of sides){
  box(desk,c,s*.693,1.304,0,.009,.006,.91);
  box(desk,steel,s*.714,1.304,0,.018,.006,.91);
  box(desk,c,0,1.304,s*.466,1.39,.006,.008);
  for(let j=0;j<3;j++)box(desk,c,s*(.42+.049*j),.65,.442,.014,.15-.037*j,.009);
 }
 cyl(desk,ink,0,.65,.434,.355,.021,.355).rotation.x=pi/2;
 ring(desk,steel,0,.65,.455,.352,.021);
 ring(desk,c,0,.65,.472,.345,.006);
 ring(desk,c,0,.65,.462,.282,.003);
 const shadow=mesh(scene,new T.PlaneGeometry(3.4,2.4),new T.MeshBasicMaterial({map:halo,color:0x000000,transparent:true,opacity:.94,depthWrite:false}),side*4.55,.007,.68);
 shadow.rotation.x=-pi/2;
 const stain=group(head,0,.012,.149);stain.scale.set(.79,.76,.42);
 for(let i=0;i<13;i++)ball(stain,i%2?0xef1515:0xb90713,.109*sin(i*2.4),.094*cos(i*2.4),0,.068,.063+i*.003,.025);
 ball(stain,0xf21d12,0,0,.03,.118,.121,.042);stain.visible=false;
 return {root,body,head,arms,elbows,legs,lids,mouth,stain,buzzer,side};
}
const players=[contestant(0),contestant(1)];
const presenter=contestant(2);
presenter.root.scale.setScalar(1.09);
const mic=group(presenter.elbows[0],0,-.434,0);mic.rotation.x=-.31;
cyl(mic,steel,0,0,0,.033,.34,.033);
ball(mic,ink,0,-.2,0,.076,.094,.076);
cyl(mic,gold,0,-.129,0,.054,.018,.054);
function host(t,visible){
 const p=presenter;p.root.visible=visible;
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
 for(const lid of p.lids)lid.scale.y=!reduced&&t%4<.15?.014:.0001;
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
 const digit=group(scene,0,0,0);digits.push(digit);sign(digit,s===-1?'6':'7',0,0,0,2.44,.68,s===-1?'#ffde25':'#5affff');
 box(chute,white,s*.58,.97,0,.022,2.1,.022).rotation.z=-s*.4;
}
for(let i=-3;i<=3;i++)ball(chute,i%2?0xef2844:0xfff5e1,i*.33,2-.043*i*i,0,.386,.36,.78);
ball(tomato,0xfe1116,0,0,0,.163,.147,.165);ball(tomato,0x319c24,0,.143,0,.105,.034,.1);
// Satin gold cup, with a folded rim and curved handles.
const trophy=group(scene);
const brass=new T.MeshStandardMaterial({color:0xffb647,metalness:.59,roughness:.2,emissive:0x432000});
const bowl=[[0,.015],[0,.16],[.04,.17],[.09,.076],[.2,.042],[.26,.084],[.31,.153],[.4,.221],[.53,.237],[.57,.258],[.59,.257],[.59,.24],[.53,.219],[.41,.2],[.34,.14],[.32,.006]];
mesh(trophy,new T.LatheGeometry(bowl.map(([y,r])=>new T.Vector2(r,y)),56),brass,0,.108,0);
for(const s of sides){
 const path=[[.215,.63],[.359,.66],[.354,.537],[.24,.434],[.132,.42]].map(([x,y])=>new T.Vector3(s*x,y,0));
 mesh(trophy,new T.TubeGeometry(new T.CatmullRomCurve3(path),24,.019,10,false),brass,0,0,0);
}
ring(trophy,gold,0,.69,0,.25,.008).rotation.x=pi/2;
cyl(trophy,ink,0,.053,0,.195,.106,.195);
cyl(trophy,brass,0,.014,0,.205,.026,.205);
box(trophy,brass,0,.065,.185,.16,.058,.018);
const glint=glow(trophy,-.17,.69,.19,0xfff0a3,.67,.67);
// Model the banks of studio softboxes as reflected strips on the spun gold.
brass.onBeforeCompile=shader=>{
 shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
  vec3 R=reflect(-normalize(vViewPosition),normal);
  float az=atan(R.x,R.z);
  float strips=pow(abs(sin(az*3.+.24)),18.);
  float keyLight=pow(abs(cos(az*2.-.54)),28.);
  float rail=exp(-abs(R.y-.33)*41.)+exp(-abs(R.y+.23)*66.);
  outgoingLight=outgoingLight*.66+vec3(1.,.51,.075)*(.12+strips*.68+rail)+vec3(1.,.86,.52)*keyLight*.83;
  #include <opaque_fragment>
 `);
};
for(const [y,r] of [[.135,.17],[.17,.113],[.31,.048],[.617,.235],[.654,.25]]){
 ring(trophy,brass,0,y,0,r,.009).rotation.x=pi/2;
}
cyl(trophy,navy,0,.532,.226,.103,.025,.103).rotation.x=pi/2;
ring(trophy,brass,0,.532,.243,.104,.012);
sign(trophy,'π',0,.539,.246,.43,.178,'#ffde87');
for(const s of sides){
 for(let j=0;j<7;j++){
  const a=.53+j*.11;
  const leaf=ball(trophy,brass,s*.224*sin(a),.455+.018*j,.224*cos(a),.014,.028,.012);
  leaf.rotation.z=-s*.69;
 }
}
const star=glow(trophy,-.17,.69,.19,0xffefb5,1.22,.034);
const jets=new T.InstancedMesh(cube,neon(0xffffff),1152);
const shard=new T.Object3D();
jets.frustumCulled=false;scene.add(jets);
for(let i=0;i<jets.count;i++)jets.setColorAt(i,new T.Color([0xffae34,0xfffcd3,0xffcf70,0xfff3a5][i%4]));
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
const bits=Array.from({length:74},(_,i)=>box(scene,[pink,ice,gold,white][i%4],0,0,0,.088,.16,.03));
// The wave front and airborne spray share a time and position function.
const storm=group(scene),waterClock={value:0},waterSlide={value:0};
const sea=new T.ShaderMaterial({
 uniforms:{age:waterClock,front:waterSlide},side:T.DoubleSide,transparent:true,depthWrite:true,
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
const rubble=new T.InstancedMesh(stone,new T.MeshStandardMaterial({roughness:.92,flatShading:true}),112);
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
   
   lids[j].scale.set(.032,(t+1.55*i)%3.88<.12&&!reduced?.015:.0001,.006);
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
const sparks=Array.from({length:44},(_,i)=>box(scene,i%3?gold:white,0,0,0,.026,.026,.14+i%5*.08));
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
globalThis.director={cut,home,react,preview,endDemo,sync};
if(typeof state!=='undefined'&&state)cut(state);else home();
