import * as T from './three.js';

// Each rigid body part is baked once with vertex colours. Multiple actors share
// a mesh but carry independent joint transforms, timing and facial expressions.
const {sin,cos,PI}=Math, sides=[-1,1],ink=0x100f16;
const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>clamp(x)**2*(3-2*clamp(x));
const mix=(a,b,k)=>a+(b-a)*k;
const pigment=(c,k)=>new T.Color(c).multiplyScalar(k).getHex();
const skin=[0xd58a5d,0x844128,0xf5bd90,0xa45b36,0xe3a777,0x63321f,0xe69d70,0xb46a42];
const hair=[0x261713,0x110e12,0x68351b,0x181216,0xdaa354,0x252031,0x963c1e,0x9f9993,0x3e2418];
const cloth=[0xa64e27,0x375d72,0xbe6942,0x537557,0x537557,0xdac6af,0x324161,0xa64e27,0x1f292c,0x375d72,0x245044,0x375d72,0x375d72,0x4c7550,0x93412a,0xb7b9b8];
// A seamless tile of twisted stockinette stitches. The same yarn is used on the game panels.
function swatch(knit){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=384;
 const g=canvas.getContext('2d');let seed=11293;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 g.fillStyle=knit?'#464646':'#aaa';g.fillRect(0,0,384,384);
 if(knit)for(let y=-32;y<=416;y+=32)for(let x=0;x<=384;x+=32){
  for(const s of [-1,1]){
   const k=rand()*2;
   for(let j=0;j<8;j++){
    const v=[45,62,91,130,165,190,205,216][j];
    g.strokeStyle='rgb('+v+' '+v+' '+v+')';g.lineCap='round';g.lineWidth=16-j*1.95;
    g.beginPath();g.moveTo(x+s*12,y-8-j*.6);
    g.bezierCurveTo(x+s*15,y+9-j*.6,x+s*(4+k),y+11-j*.6,x+s*3,y+26-j*.6);g.stroke();
   }
   for(let j=0;j<12;j++){
    const u=j/12,yy=y-6+u*30,xx=x+s*(13-10*u);
    g.strokeStyle=j%3?'#ffffff34':'#00000029';g.lineWidth=.85;
    g.beginPath();g.moveTo(xx-5,yy-3);g.quadraticCurveTo(xx-2,yy+1,xx+5,yy+2);g.stroke();
   }
  }
 }
 for(let i=0;i<23500;i++){
  const x=rand()*384,y=rand()*384,a=rand()*PI*2,r=1+rand()*12;
  g.strokeStyle=i%2?'#ffffff35':'#00000029';g.lineWidth=rand()*1.25;
  g.beginPath();g.moveTo(x,y);g.lineTo(x+r*cos(a),y+r*sin(a));g.stroke();
 }
 const tex=new T.CanvasTexture(canvas);tex.wrapS=tex.wrapT=1000;tex.anisotropy=4;
 document.documentElement.style.setProperty(knit?'--knit':'--felt','url('+canvas.toDataURL('image/webp',.9)+')');
 return tex;
}
export const yarn=swatch(true),felt=swatch(false);
// The crochet has staggered interlocking arcs, the card has short pressed fibres.
function sampleMaterial(kind){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=384;
 const g=canvas.getContext('2d');let seed=39475;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const loops=kind==='crochet';
 g.fillStyle=loops?'#606060':'#939393';g.fillRect(0,0,384,384);
 g.lineCap='round';
 if(loops){
  for(let row=-2;row<=16;row++)for(let col=-1;col<=12;col++){
   const x=(col+row%2*.5)*32,y=row*24+1.6*random();
   for(let j=0;j<6;j++){
    const v=[53,91,129,161,182,193][j];
    g.lineWidth=16-2.65*j;g.strokeStyle='rgb('+v+' '+v+' '+v+')';
    g.beginPath();g.moveTo(x-15,y+9-j*.86);
    g.bezierCurveTo(x-13,y-8-j*.86,x+11,y-6-j*.86,x+16,y+10-j*.86);g.stroke();
   }
   for(let k=0;k<8;k++){
    const a=PI*(k+.5)/8;
    g.strokeStyle=k%2?'#ffffff36':'#26262630';g.lineWidth=1.2;
    g.beginPath();g.moveTo(x+8*cos(a),y+9-7*sin(a));
    g.quadraticCurveTo(x+14*cos(a-.12),y+9-13*sin(a-.12),x+21*cos(a-.23),y+9-21*sin(a-.23));g.stroke();
   }
  }
 }else{
  for(let i=0;i<384;i++){
   g.fillStyle=i%8===0?'#4235300a':'#ffffff05';
   g.fillRect(i,0,1,384);
  }
  for(let i=0;i<180;i++){
   const x=random()*384,y=random()*384;
   g.fillStyle=random()>.5?'#ffffff09':'#49343108';
   g.beginPath();g.ellipse(x,y,random()*30,random()*12,.2,0,PI*2);g.fill();
  }
 }
 for(let i=0;i<16500;i++){
  const x=random()*384,y=random()*384,a=random()*PI*2,len=random()*(loops?10:4);
  g.lineWidth=.2+random();g.strokeStyle=i%2?'#ffffff35':'#17101428';
  g.beginPath();g.moveTo(x,y);g.lineTo(x+len*cos(a),y+len*sin(a));g.stroke();
 }
 document.documentElement.style.setProperty('--'+kind,'url('+canvas.toDataURL('image/webp',.94)+')');
 const tex=new T.CanvasTexture(canvas);tex.wrapS=tex.wrapT=1000;tex.anisotropy=4;return tex;
}
export const crochet=sampleMaterial('crochet'),stock=sampleMaterial('stock');
export function textile(material,pattern=yarn,density=2.1){
 material.roughness=1;material.metalness=0;
 material.customProgramCacheKey=()=> 'wool-1';
 material.onBeforeCompile=shader=>{
  shader.uniforms.weave={value:pattern===stock?.21:pattern===felt?.43:pattern===crochet?.84:1.04};
  shader.uniforms.fibres={value:pattern};shader.uniforms.density={value:density};
  shader.vertexShader='varying vec3 fibrePos; varying vec3 fibreNormal;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   mat3 frame=mat3(modelMatrix);
   #ifdef USE_INSTANCING
    frame=frame*mat3(instanceMatrix);
   #endif
   fibrePos=position*vec3(length(frame[0]),length(frame[1]),length(frame[2]));
   fibreNormal=normal;
  `);
  shader.fragmentShader='varying vec3 fibrePos; varying vec3 fibreNormal;uniform float weave;uniform sampler2D fibres; uniform float density;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec3 weights=pow(abs(normalize(fibreNormal)),vec3(5.));
   weights/=max(.001,dot(weights,vec3(1.)));
   vec3 uvw=fibrePos*density;
   float thread=dot(weights,vec3(texture2D(fibres,uvw.zy).r,texture2D(fibres,uvw.xz).r,texture2D(fibres,uvw.xy).r));
   diffuseColor.rgb*=max(.27,1.+weave*(thread-.58)*2.12);
  `).replace('#include <opaque_fragment>',`
   outgoingLight+=.26*weave*sqrt(diffuseColor.rgb)*pow(1.-abs(dot(normalize(vViewPosition),normal)),2.);
   #include <opaque_fragment>
  `);
 };
 return material;
}
const mat=textile(new T.MeshStandardMaterial({vertexColors:true}),crochet,3.35);
const unit=new T.Object3D();
function bake(detail=false){
 const parts=[];
 function add(raw,c,x,y,z,w=1,h=1,d=1,rx=0,ry=0,rz=0){
  unit.position.set(x,y,z);unit.rotation.set(rx,ry,rz);unit.scale.set(w,h,d);unit.updateMatrix();
  const g=raw.applyMatrix4(unit.matrix),col=new T.Color(c),rgb=new Float32Array(g.attributes.position.count*3);
  for(let i=0;i<rgb.length;i+=3)col.toArray(rgb,i);
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));parts.push(g);
 }
 const oval=(...args)=>add(new T.SphereGeometry(1,detail?28:13,detail?20:9),...args);
 const block=(...args)=>add(new T.BoxGeometry(),...args);
 function profile(c,rows,depth=1,z=0){
  const g=new T.LatheGeometry(rows.map(([y,r])=>new T.Vector2(r,y)),detail?32:22);
  add(g,c,0,0,z,1,1,depth);
 }
 function line(c,r,...points){
  const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
  add(new T.TubeGeometry(path,detail?12:5,r,detail?7:4,false),c,0,0,0);
 }
 function finish(){return T.mergeGeometries(parts)}
 return {oval,block,profile,line,add,finish};
}
function portrait(id,lead=false){
 const {oval,block,line,add,finish}=bake(lead);
 const face=skin[id%8],style=id%10,h=lead?[0x552c24,0x413329,0x78604c][id]:hair[(id*5+2)%9];
 const long=!lead&&[1,3,6,8].includes(style);
 oval(face,0,.002,0,.177,.177,.16);
 const cocoa=0x291e2b;
 for(const s of sides){
  oval(face,s*.174,-.013,0,.029,.045,.031);
  oval(pigment(face,.65),s*.184,-.011,.023,.013,.024,.012);
  oval(0xef8d85,s*.107,-.037,.123,.038,.023,.009,0,s*.58);
  for(let k=0;k<3;k++)oval(0xffdcc6,s*(.092+.011*k),-.034+.004*sin(k*3),.136-.007*k,.003,.003,.003);
  // Four-hole buttons sewn on with crossed lengths of cream thread.
  oval(ink,s*.067,.014,.15,.033,.034,.012,0,s*.22);
  add(new T.TorusGeometry(.026,.004,6,20),0x43354a,s*.067,.014,.161,1,1,1,0,s*.22);
  for(const j of sides)block(0xe7d9c2,s*.067,.014,.165,.025,.004,.004,0,s*.22,j*.79);
  oval(0xffffff,s*.067-.013,.03,.165,.006,.006,.004);
  if(!lead)line(h,.005,[s*.04,.06,.142],[s*.07,.069,.132],[s*.095,.058,.116]);
  if(long)oval(0xf5dec3,s*.18,-.055,.019,.011,.021,.011);
  if(!lead&&id%4===0)add(new T.TorusGeometry(.047,.004,6,26),0x1b2538,s*.067,.014,.172,1,.95,1,0,s*.16);
  if(long)for(let j=0;j<5;j++)line(pigment(h,1+j*.085),.019,[s*.09,.13,.04],[s*(.154+j*.007),.066,.054-j*.022],[s*(.17+.007*j),-.062,.037-j*.022],[s*(.136+.01*j),-.17+.018*sin(j),.068-j*.019]);
 }
 if(!lead&&id%4===0)block(ink,0,.016,.18,.042,.006,.006);
 oval(pigment(face,.88),0,-.021,.164,.021,.016,.018);
 line(cocoa,.004,[-.043,-.056,.147],[-.022,-.07,.148],[0,-.072,.148],[.022,-.07,.148],[.043,-.056,.147]);
 if(style!==5||lead){
  oval(h,0,.093,-.061,.177,.129,.143);
  const count=lead?22:13;
  for(let j=0;j<count;j++){
   const k=j/(count-1),x=.32*(k-.5),y=.137-.06*(x/.16)**2;
   const tint=pigment(h,.82+.42*(.5+.5*cos(j*4)));
   line(tint,lead?.018:.021,[x,.025,-.093],[x,.128,-.072],[x*.86,y+.077,.022],[x*.93+.024,y+.014,.102],[x*.94+.009,y-.023+.021*sin(k*7+id),.134-.061*(x/.16)**2]);
  }
  if(lead&&id===1||!lead&&(style===7||style===2))for(let j=0;j<21;j++)oval(h,.146*sin(j*2.4),.15+.04*sin(j),.105*cos(j*2.4),.052,.053,.056);
  if(style===3||style===6)for(const s of sides)oval(h,s*.16,.144,-.07,.085,.081,.082);
  if(lead&&id===2||!lead&&(style===4||style===9)){
   const c=lead?0xa64e27:cloth[id%16];oval(c,0,.144,-.014,.196,.134,.184);
   oval(pigment(c,1.3),0,.1,.001,.205,.048,.188);
   oval(0xffeadb,0,.284,-.014,.063,.063,.063);
   if(lead)for(let k=0;k<27;k++){
    const a=k*2.4,r=.054*sin(k*14);
    oval(0xffebdc,r*cos(a),.284+.051*cos(k*14),-.014+r*sin(a),.021,.021,.021);
   }
  }
 }
 if(lead&&id===0||!lead&&!long&&style===0){
  for(let j=-7;j<=7;j++)oval(h,j*.016,-.137+.048*(j/7)**2,.089,.028,.043,.039);
 }
 return finish();
}
export function faceRig(head,id){
 head.add(new T.Mesh(portrait(id,true),mat));
 const mouth=new T.Mesh(new T.SphereGeometry(1,14,9),new T.MeshStandardMaterial({color:0x492033}));
 mouth.position.set(0,-.071,.15);mouth.scale.set(.034,.005,.006);head.add(mouth);
 const lids=[],brows=[];
 for(const s of sides){
  const lid=new T.Mesh(new T.SphereGeometry(1,14,9),matLid(id));
  lid.position.set(s*.067,.014,.166);head.add(lid);lids.push(lid);
  const brow=new T.Mesh(new T.SphereGeometry(1,10,6),new T.MeshStandardMaterial({color:0x402337}));
  brow.scale.set(.031,.006,.006);brow.position.set(s*.067,.064,.142);brow.rotation.y=s*.42;
  head.add(brow);brows.push(brow);
 }
 head.userData.express=(joy,stress,emphasis)=>{
  mouth.scale.x=.033+.012*joy-.009*stress;
  brows.forEach((b,j)=>{b.position.y=.065+.012*joy+.016*emphasis;b.rotation.z=sides[j]*(.08-.32*stress+.08*joy)});
 };
 head.scale.setScalar(1.62);
 return {mouth,lids};
}
function matLid(id){return textile(new T.MeshStandardMaterial({color:skin[id]}))}
function outfit(i){
 const {oval,block,profile,line,finish}=bake(),c=cloth[i],contrast=i%2?0xf9ead9:0x17263b;
 profile(c,[[0,.128],[.026,.178],[.065,.182],[.12,.169],[.2,.18],[.26,.199],[.319,.215],[.355,.215],[.386,.201],[.406,.176],[.428,.141],[.445,.081],[.45,0]],.72);
 if(i%4===0){
  for(let k=0;k<4;k++){
   const y=.088+k*.074,r=.164+.168*(y-.07);
   profile(contrast,[[y,r+.006],[y+.028,r+.011]],.699);
  }
 }else if(i%4===1){
  for(const s of sides)block(contrast,s*.062,.391,.101,.063,.151,.018,0,0,-s*.51);
  for(let k=0;k<4;k++)oval(contrast,0,.33-k*.065,.15-.009*k,.009,.009,.007);
  block(pigment(c,.84),.117,.283,.112,.082,.086,.009,0,.31);
 }else if(i%4===2){
  oval(pigment(c,.64),0,.409,-.064,.21,.091,.148);
  for(const s of sides)line(0xfff5df,.005,[s*.054,.424,.079],[s*.056,.36,.15],[s*.051,.245,.144]);
 }else{
  profile(contrast,[[.399,.131],[.433,.103],[.445,.088]],.8,.022);
  block(contrast,.092,.316,.131,.058,.017,.006,0,.38);
 }
 return finish();
}

// The roll is a hollow lathed shell, with a second material inside the tube.
function tissue(){
 const c=document.createElement('canvas');c.width=c.height=192;
 const g=c.getContext('2d');g.fillStyle='#fffcf6';g.fillRect(0,0,192,192);
 for(let y=0;y<=192;y+=32)for(let x=0;x<=192;x+=32){
  const u=x+(y%64?16:0);
  for(let i=0;i<6;i++){
   const a=i*PI/3;
   g.beginPath();g.ellipse(u+6*cos(a),y+6*sin(a),4.4,2.4,a,0,2*PI);
   g.lineWidth=1.6;g.strokeStyle='#e2dcd5';g.stroke();g.fillStyle='#fff';g.fill();
  }
 }
 document.documentElement.style.setProperty('--tissue','url('+c.toDataURL()+')');
 const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;return texture;
}
export const tissueMat=new T.MeshStandardMaterial({map:tissue(),side:T.DoubleSide,roughness:1});
const tubeMat=new T.MeshStandardMaterial({color:0x805136,side:T.DoubleSide});
export function roll(){
 const roll=new T.Group();
 const skin=new T.LatheGeometry([[.367,-.81],[.96,-.81],[1,-.77],[1,.77],[.96,.81],[.367,.81]].map(([r,y])=>new T.Vector2(r,y)),32);
 const paper=new T.Mesh(skin,tissueMat);
 paper.add(new T.Mesh(new T.CylinderGeometry(.37,.37,1.64,32,1,true),tubeMat));
 for(const s of sides){
  const rim=new T.Mesh(new T.TorusGeometry(.374,.029,5,28),tubeMat);
  rim.rotation.x=PI/2;rim.position.y=s*.815;paper.add(rim);
 }
 paper.rotation.x=PI/2;
 roll.add(paper);
 const flap=new T.Mesh(new T.PlaneGeometry(1.05,1.58),tissueMat);
 flap.position.set(.995,-.51,0);flap.rotation.set(0,PI/2,PI/2,'YXZ');roll.add(flap);
 return roll;
}
function makeMerch(){
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=192;
 const g=canvas.getContext('2d');g.translate(256,96);g.rotate(-.07);g.textAlign='center';g.textBaseline='middle';
 g.font='italic 1000 126px Arial';g.lineJoin='round';g.lineWidth=10;g.strokeStyle='#152a21';g.strokeText('HESLIG',0,2,494);
 g.fillStyle='#fff5de';g.fillText('HESLIG',0,2,494);
 g.lineWidth=8;g.beginPath();g.moveTo(-162,67);g.quadraticCurveTo(-31,49,185,69);g.strokeStyle='#df7943';g.stroke();
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
 const geo=new T.PlaneGeometry(.325,.125,22,1),v=geo.attributes.position;
 for(let i=0;i<v.count;i++)v.setZ(i,-2.04*v.getX(i)**2);
 const sign=new T.Mesh(geo,new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}));
 sign.position.set(0,.271,.156);
 const jacket=new T.Group();jacket.add(sign);jacket.matrixAutoUpdate=false;
 return jacket;
}
function plush(){
 const cat=new T.Group(),ginger=0xc16b38,cream=0xffefcf;
 const {oval,line,add,finish}=bake(true);
 oval(ginger,0,-.045,0,.117,.137,.104);
 oval(cream,0,-.044,.061,.084,.114,.064);
 oval(ginger,0,.093,.003,.145,.122,.128);
 for(const s of sides){
  add(new T.CylinderGeometry(.008,.066,.12,12),ginger,s*.09,.189,0,1,1,.72,0,0,-s*.2);
  oval(0xf5b192,s*.096,.193,.032,.025,.038,.014);
  oval(ink,s*.058,.105,.122,.016,.019,.012);
  oval(0xffffff,s*.056,.112,.132,.004,.005,.004);
  oval(cream,s*.023,.068,.123,.032,.022,.018);
  oval(ginger,s*.119,-.021,.028,.052,.086,.049,0,0,s*.63);
  oval(cream,s*.145,.03,.046,.048,.045,.048);
  oval(cream,s*.071,-.149,.045,.052,.061,.058);
  for(let j=0;j<3;j++)line(0x5c4232,.002,[s*.04,.07-j*.006,.139],[s*.14,.087-j*.02,.14]);
 }
 oval(0x562b23,0,.084,.142,.014,.011,.008);
 line(ginger,.028,[.07,-.126,-.039],[.207,-.127,-.067],[.241,-.037,-.086],[.207,-.006,-.086]);
 cat.add(new T.Mesh(finish(),textile(new T.MeshStandardMaterial({vertexColors:true}),crochet,3.8)));
 return cat;
}
// Three-beat cascade. Each catch follows the same inward scoop as the throwing hand.
function scoop(s,beat){
 const q=((beat-(s===1?0:1))%2+2)%2;
 const u=q>1.4?(q-1.4)/.6:1-q/1.4;
 return [s*(.128+.168*(1-u)),.354+(q>1.4?-.106:.047)*sin(PI*u),.338];
}
function cascade(rolls,basis,time,amount){
 const beat=time/.346;
 rolls.forEach((obj,i)=>{
  obj.visible=amount>.001;if(!obj.visible)return;
  const phase=beat-i,cycle=Math.floor(phase/3),turn=phase-cycle*3;
  const side=(cycle*3+i)%2===0?1:-1,u=clamp(turn/2.4);
  const [x,y,z]=turn<2.4?
   [side*mix(.128,-.296,u),.354+3.26*u*(1-u),.338+.076*sin(u*PI)]:
   scoop(-side,beat);
  obj.position.set(x,y+.135,z).applyMatrix4(basis);
  obj.rotation.set(.31+.48*sin(beat*2+i),.35+cos(beat+i)*.37,side*2*PI*u);
  obj.scale.setScalar(.095*amount);
 });
}
export function createAudience(scene){
 const group=new T.Group();scene.add(group);
 const rolls=[roll(),roll(),roll()],cat=plush(),jacket=makeMerch();
 const launch=new T.Vector3(),release=new T.Vector3(),catchPoint=new T.Vector3();
 group.add(...rolls,cat,jacket);
 const batches=[];
 function batch(geometry,count,material=mat){
  const inst=new T.InstancedMesh(geometry,material,count);
  inst.frustumCulled=false;group.add(inst);batches.push(inst);return inst;
 }
 const faces=Array.from({length:24},(_,i)=>batch(portrait(i),6));
 const wardrobe=[textile(new T.MeshStandardMaterial({vertexColors:true}),felt,2),
  textile(new T.MeshStandardMaterial({vertexColors:true}),yarn,1.9),
  textile(new T.MeshStandardMaterial({vertexColors:true}),crochet,1.52)];
 const clothes=cloth.map((c,i)=>batch(outfit(i),10,wardrobe[i%3]));
 const solid=textile(new T.MeshStandardMaterial(),felt,1.6);
 const ovals=batch(new T.SphereGeometry(1,12,8),84*44,solid),boxes=batch(new T.BoxGeometry(),84*13,solid);
 const joints=batch(new T.LatheGeometry([[-.54,.02],[-.5,.57],[-.41,.84],[-.25,.93],[.17,1.04],[.39,.99],[.485,.77],[.54,.02]].map(([y,r])=>new T.Vector2(r,y)),12),84*14,solid);
 
 const color=new T.Color(),up=new T.Vector3(0,1,0),dir=new T.Vector3(),pose=new T.Object3D();
 const basis=new T.Matrix4(),local=new T.Matrix4(),combined=new T.Matrix4();
 let first=true,cheerStart=-100,wasCheering=false;
 function push(mesh,c,parent){
  pose.updateMatrix();
  if(first&&c!==null)mesh.setColorAt(mesh.count,color.set(c));
  mesh.setMatrixAt(mesh.count++,combined.multiplyMatrices(parent,pose.matrix));
 }
 function part(mesh,c,x,y,z,w=1,h=1,d=1,rx=0,ry=0,rz=0,parent=basis){
  pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.rotation.set(rx,ry,rz);push(mesh,c,parent);
 }
 function limb(c,x,y,z,toX,toY,toZ,r){
  dir.set(x-toX,y-toY,z-toZ);
  pose.position.set((x+toX)/2,(y+toY)/2,(z+toZ)/2);
  pose.scale.set(r,dir.length()+.018,r);pose.quaternion.setFromUnitVectors(up,dir.normalize());push(joints,c,basis);
 }
 function transform(x,y,z,rx,ry,rz,size=1){
  pose.position.set(x,y,z);pose.scale.setScalar(size);pose.rotation.set(rx,ry,rz,'YXZ');pose.updateMatrix();return pose.matrix;
 }
 const actors=Array.from({length:84},(_,id)=>{
  const row=Math.floor(id/21),seat=id%21;
  const x=(seat-10)*.83+(row%2?.15:0),z=-2.08-row*1.08;
  const head=id===14?3:(id*7+row*2)%24,shirt=id===12?10:(seat*7+row*5+Math.floor(seat/4))%16;
  return {x,z,row,id,head,shirt,phase:id*2.39996,rate:.76+.34*sin(id*77),height:.91+.14*(.5+.5*cos(id*38)),action:({3:'phone',7:'flip',8:'juggle',12:'pitch',14:'catch',23:'phone',33:'phone',41:'phone',55:'phone',66:'phone',73:'phone',9:'smoke',11:'six',13:'finger',15:'moon',27:'six',37:'smoke',48:'finger',59:'flip',74:'six'})[id]};
 });
 const smokeMap=document.createElement('canvas');smokeMap.width=smokeMap.height=64;
 const ctx=smokeMap.getContext('2d'),g=ctx.createRadialGradient(32,32,1,32,32,32);
 g.addColorStop(0,'#e1efff99');g.addColorStop(1,'#e1efff00');ctx.fillStyle=g;ctx.fillRect(0,0,64,64);
 const haze=new T.CanvasTexture(smokeMap);
 const smoke=actors.filter(a=>a.action==='smoke').map(()=>Array.from({length:12},()=>{
  const s=new T.Sprite(new T.SpriteMaterial({map:haze,transparent:true,opacity:.35,depthWrite:false}));group.add(s);return s;
 }));
 // Seated bodies pivot at the hips. Hands use separate paths for every action.
 function animate(t,cheering,feature,boo,still,focus=0,sketch=-1){
  if(cheering&&!wasCheering)cheerStart=t;
  wasCheering=cheering;
  for(const b of batches)b.count=0;
  let smoker=0;
  const catTime=still?30:sketch>=0?sketch:(t+7)%31;
  const flight=clamp((catTime-1.05)/.75),bounce=clamp((catTime-1.8)/.44);
  const recoil=sin(PI*bounce),hug=ease((catTime-1.55)*3)*ease((3.72-catTime)*2);
  const throwPose=ease((catTime-.16)*2)*ease((1.58-catTime)*2);
  const juggling=feature>=0?feature:((t+4)%18);
  const showRolls=still?0:ease(juggling*3)*ease((5.65-juggling)*2);
  for(const {x,z,row,id,head,shirt,phase,rate,height,action} of actors){
   const jugglingNow=action==='juggle'?showRolls:0;
   const pitcher=action==='pitch',receiver=action==='catch';
   const f=skin[head%8],c=cloth[shirt],pants=[0x3c392f,0x27232a,0x343b4f,0x403433][id%4];
   const p=t*rate+phase,breath=sin(p*2.1),scan=sin(p*.97)*.12+sin(p*.44)*.11;
   // Seat neighbours share a conversation clock, with a delayed answer.
   const seat=id%21,pair=Math.floor(seat/2),toward=seat%2?-1:1;
   const chatTime=(t+row*4.9+pair*3.71)%16;
   const talk=action||cheering||still||seat===20||[1,3,4,5,6,7].includes(pair)&&row===0?0:ease(chatTime*2)*ease((4.3-chatTime)*2);
   const answer=ease((chatTime-1.72)*3);
   const speaking=talk*(toward>0?1-answer:answer);
   const chuckle=talk*answer*(toward>0?1:.32);
   const phone=action==='phone';
   const filming=phone&&!still?(cheering||feature>=0?1:ease(.55+.79*sin(t*.73+phase))):0;
   const fidget=still||action||cheering?0:ease(2.4*sin(p*.62)-1.4)*(1-talk);
   const stare=still?0:ease(.5+sin(p*.55))*(focus||Math.sign(sin(p*.26)));
   const look=jugglingNow?.2*sin(juggling*7):pitcher&&catTime<3?.56:receiver&&catTime<2.1?-.61:scan+stare*.42*(1-talk)+toward*talk*.93;
   const waveTime=t-cheerStart-.062*(focus<0?x+9:9-x)-.12*row-.13*sin(phase);
   const rally=cheering&&!still?ease(waveTime*3.6):0;
   const cyclic=(t+(id*3.13)%17)%(19+id%7);
   const cue=feature>=0?(row===0?feature:9):cyclic;
   const act=still?0:ease(cue*3)*ease((5.6-cue)*2);
   const moon=action==='moon'?act:0;
   const six=action==='six'?act:0,finger=action==='finger'?(boo?1:act):0;
   const flip=action==='flip'&&!still?clamp((cue-.74)/1.32):0;
   const spin=sin(flip*PI),jump=4*flip*(1-flip)*1.18;
   const cig=action==='smoke',drag=cig?ease(.54+.7*sin(feature>=0?feature*2-1:p*1.42)):0;
   const wave=still?0:ease(4*sin(t*1.6-x*.47-row*.57)-3.4);
   const response=still?0:cheering?rally*(.86+.14*sin(t*3.5+phase)):wave*(1-talk); 
   const rise=action?0:rally*(id%3===0?.97:id%4===0?.61:.09);
   const cringe=boo&&!action&&!still?ease(.8+sin(p*.93)*.4):0;
   const stand=Math.max(jugglingNow*.66,rise,moon,six,finger*.86,action==='flip'?act:0,cheering&&id%7===0?response*.62:0);
   const clap=action?0:response*(1-cringe);
   const hip=.48+.55*row+.37*stand+jump+.012*breath+.055*rise*Math.abs(sin(p*8))+.016*chuckle*sin(t*17);
   const lean=spin>.01?0:.095+.083*sin(p*.89)+.043*breath+.18*fidget+.23*cringe-.16*chuckle-(receiver?.52*recoil:0);
   basis.copy(transform(x,0,z,0,-x*.063,0));
   part(boxes,0x3c392f,0,.382+row*.55,-.01,.67,.136,.546);
   part(boxes,0x413329,0,.67+row*.55,-.26,.62,.635,.099,-.12);
   part(ovals,0x413329,0,.92+row*.55,-.27,.311,.126,.069);
   for(const s of sides){
    part(boxes,0x0d1527,s*.284,.684+row*.55,-.187,.063,.527,.12,-.1);
    part(boxes,id%2?0xa38a68:0x537b9e,s*.289,.682+row*.55,-.124,.009,.46,.014,-.1);
   }
   for(const s of sides)part(boxes,0x413329,s*.323,.586+.55*row,.064,.043,.063,.364);
   basis.copy(transform(x,hip,z+.29*stand,-2*PI*flip,moon*PI-x*.064+.065*sin(p*.59),.031*cos(p),height));
   for(const s of sides){
    const kneeY=mix(-.045,-.345,stand)+spin*.43,kneeZ=mix(.325,.04,stand)+spin*.26;
    const footY=kneeY-.347+spin*.29,footZ=kneeZ+.033*breath-sin(phase)*.078;
    limb(pants,s*.105,0,0,s*.138,kneeY,kneeZ,.108);
    part(ovals,pants,s*.138,kneeY,kneeZ,.089,.092,.094);
    limb(pants,s*.138,kneeY,kneeZ,s*.143,footY,footZ,.086);
    part(ovals,id%3?0x222128:0xe6d6c3,s*.143,footY-.025,footZ+.068,.084,.066,.148,0,s*.1);
    part(ovals,0xcac1b2,s*.143,footY-.068,footZ+.07,.084,.023,.152);
   }
   if(action==='moon'){
    // Black broadcast censor bar, attached to the actor through the turn.
    for(const s of sides)part(ovals,f,s*.086,-.026,-.058,.098*moon+.001,.115*moon+.001,.094*moon+.001);
    part(boxes,0x080808,0,-.013,-.156,.476*moon+.001,.186*moon+.001,.025);
    for(let j=0;j<3;j++)part(boxes,0xd1bb93,0,.022-.031*j,-.171,(j===1?.26:.19)*moon+.001,.009,.006);
   }
   basis.multiply(transform(0,0,0,lean+.75*moon,.06*sin(p*.54)+toward*talk*.32,.056*sin(p*.82)-toward*.24*talk+.065*rally*sin(p*6),1+.012*breath));
   if(action==='juggle')cascade(rolls,basis,juggling,jugglingNow);
   if(pitcher){jacket.matrix.copy(basis);jacket.matrixWorldNeedsUpdate=true}
   if(receiver)catchPoint.set(0,.625-.35*ease(bounce),.29).applyMatrix4(basis);
   part(clothes[shirt],null,0,0,0,1+.12*cos(phase),1,1);
   part(ovals,f,0,.475,0,.077,.113,.071);
   local.multiplyMatrices(basis,transform(0,.647,.012,.025+.072*sin(p*1.7)+.035*sin(p*4)+.09*clap*sin(phase+t*8)+.24*cringe+.13*chuckle*sin(p*7)+.21*fidget-.13*filming-.35*jugglingNow+(receiver?.29*hug-.47*recoil:0),look,.069*sin(p*.71)));
   part(faces[head],null,0,0,0,1,1,1,0,0,0,local);
   const blink=still?0:ease(1-Math.abs(((p+64)%4.21)-2.11)*10);
   for(const s of sides)part(ovals,f,.067*s,.014,.166,.037,.0001+blink*.036,.007,0,s*.29,0,local);
   part(ovals,0x3e1819,0,-.071,.15,.034,.003+response*(.012+.009*sin(p*12))+.014*speaking*Math.abs(sin(p*13))+.014*chuckle,.006,0,0,0,local);
   for(const s of sides){
    const sixBeat=s*sin(t*8+row),r=sin(p*.71+s);
    let ex=s*(.27+.019*r),ey=.114+.019*r,ez=.096;
    let hx=s*(.168+.052*sin(p*.83+s)),hy=.07+.038*r,hz=.31;
    if(!action){
     const gesture=cringe||fidget;
     if(s===(id%2?1:-1)){
      hx=mix(hx,s*(cringe?.045:.09),gesture);hy=mix(hy,cringe?.61:.48,gesture);
      hz=mix(hz,.2,gesture);ey+=.14*gesture;ez+=.111*gesture;
     }
     if(s===toward){
      hx=mix(hx,s*.11,speaking);hy=mix(hy,.53,speaking);hz=mix(hz,.18,speaking);ey+=.17*speaking;
     }
    }
    if(jugglingNow){
     const hand=scoop(s,juggling/.346);
     hx=mix(hx,hand[0],jugglingNow);hy=mix(hy,hand[1],jugglingNow);hz=mix(hz,hand[2],jugglingNow);
     ex=s*.283;ey=.19+.42*(hy-.31);ez=.148;
    }
    if(pitcher&&s===1){
     const whip=ease((catTime-.8)*4);
     hx=mix(hx,.145+.22*whip,throwPose);hy=mix(hy,.65-.08*whip,throwPose);
     hz=mix(hz,.344,throwPose);ey+=.238*throwPose;ez+=.082*throwPose;
     launch.set(hx,hy+.104,hz).applyMatrix4(basis);
     if(flight===0||release.lengthSq()===0)release.copy(launch);
    }
    if(receiver){
     hx=mix(hx,s*.135,hug);hy=mix(hy,.217+.23*(1-bounce),hug);hz=mix(hz,.382,hug);ey+=.11*hug;
    }
    if(phone){
     const lift=filming,dy=.018*sin(p*2.7),dx=.041*sin(p*1.17);
     hx=s*.089+dx;hy=.164+.55*lift+dy;hz=.348;
     ex=s*.251+dx;ey=.106+.336*lift;ez=.2;
     if(s===1){
      part(boxes,ink,dx,hy+.014,hz,.215,.116,.024);
      part(boxes,0x63acff,dx,hy+.014,hz-.013,.203,.105,.004);
      for(let k=0;k<2;k++)part(ovals,0x657590,dx+.067-k*.027,hy+.047,hz+.012,.012,.012,.006);
      part(ovals,0xff4444,dx-.055,hy+.046,hz+.014,.008,.008,.006);
     }
    }
    if(clap>0){
     const reach=id%3===0;
     ex=mix(ex,s*(reach?.36:.253),clap);ey=mix(ey,reach?.539:.218,clap);ez=mix(ez,.141,clap);
     hx=mix(hx,s*(reach?.39+.084*r:.034+.15*(.5+.5*sin(p*13))),clap);
     hy=mix(hy,reach?.8+.043*r:.404+.017*r,clap);hz=mix(hz,reach?.186:.318,clap);
    }
    if(six){ex=mix(ex,s*.318,six);ey=mix(ey,.207+.056*sixBeat,six);hx=mix(hx,s*.362,six);hy=mix(hy,.367+.17*sixBeat,six);hz=.319}
    if(finger&&s===1){ex=mix(ex,.298,finger);ey=mix(ey,.295,finger);hx=mix(hx,.202,finger);hy=mix(hy,.568,finger);hz=.24}
    if(cig&&s===-1){
     ex=-.244;ey=.183;ez=.146;hx=mix(-.33,-.046,drag);hy=mix(.21,.515,drag);hz=mix(.298,.214,drag);
     part(boxes,0xf6e9d8,hx-.023,hy+.011,hz+.042,.012,.012,.15,0,-.52);
     part(ovals,0xff5418,hx-.061,hy+.012,hz+.11,.012,.01,.012);
     for(const [i,sprite] of smoke[smoker].entries()){
      const q=(t*.59+i/12)%1;
      sprite.position.set(hx-.06+.056*sin(q*9+t*2),hy+.02+q*.53,hz+.113+q*.07).applyMatrix4(basis);
      sprite.scale.setScalar(.046+.17*q);sprite.material.opacity=.56*(1-q);
     }smoker++;
    }
    const shoulder=s*(.194+.015*cos(phase));
    part(ovals,c,shoulder,.347,0,.089,.083,.101);
    limb(c,shoulder,.364,0,ex,ey,ez,.088);
    const sleeve=shirt%4===2||shirt%4===1;
    part(ovals,sleeve?c:f,ex,ey,ez,.066,.071,.066);
    limb(sleeve?c:f,ex,ey,ez,hx,hy,hz,.066);
    part(ovals,f,hx,hy,hz,.052,.065,.037,six*1.51,s*(clap*1.33+.36),-s*.24);
    part(ovals,f,hx-s*.043,hy+.013,hz+.018,.022,.042,.022,0,0,s*.39);
    if(action==='finger'&&s===1){
     part(ovals,f,hx,hy+.087*finger,hz+.008,.016,.093*finger+.001,.016);
     for(const j of [-2,-1,1])part(ovals,f,hx+j*.022,hy+.024,hz+.029,.013,.028,.021);
    }
    if(!action)for(let k=0;k<4;k++){
     const tip=(k-1.5)*.021;
     part(ovals,f,hx+tip*(1-clap),hy+.057,hz+.015+tip*clap,.012,.033-.004*Math.abs(k-1.5),.014,0,0,-s*.17);
    }
    if(action==='six')for(let j=0;j<4;j++)part(ovals,f,hx+(j-1.5)*.021,hy+.024,hz+.069*six,.011,.014,.049*six+.004);
   }
  }
  cat.visible=catTime<3.68;
  if(cat.visible){
   if(flight===0)cat.position.copy(launch);
   else {
    // At release the cat leaves the hand. Its centre follows a ballistic arc.
    cat.position.copy(release).lerp(catchPoint,flight);
    cat.position.y+=2.72*flight*(1-flight)+.12*recoil;
    cat.position.z+=.164*sin(PI*flight);
   }
   cat.rotation.z=-2*PI*flight+.21*recoil;
   cat.scale.setScalar(ease(catTime*5)*ease((3.68-catTime)*2.8));
  }
  for(const b of batches)b.instanceMatrix.needsUpdate=true;
  first=false;
 }
 return {group,animate};
}
