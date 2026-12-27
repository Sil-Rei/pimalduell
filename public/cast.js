import * as T from './three.js';

// Each rigid body part is baked once with vertex colours. Multiple actors share
// a mesh but carry independent joint transforms, timing and facial expressions.
const {sin,cos,PI}=Math, sides=[-1,1],ink=0x100f16;
const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>clamp(x)**2*(3-2*clamp(x));
const mix=(a,b,k)=>a+(b-a)*k;
const pigment=(c,k)=>new T.Color(c).multiplyScalar(k).getHex();
const skin=[0xd58a5d,0x844128,0xf5bd90,0xa45b36,0xe3a777,0x63321f,0xe69d70,0xb46a42];
const hair=[0x261713,0x110e12,0x68351b,0x181216,0xdaa354,0x252031,0x963c1e,0x9f9993,0x3e2418];
const cloth=[0x9c2338,0x114995,0xc58221,0x1e7568,0x502f79,0xdac6af,0x324161,0xbb445c,0x1f292c,0x188699,0x833e28,0x5c638b,0x235795,0x4c7550,0xa32a61,0xb7b9b8];
const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.72});
const unit=new T.Object3D();
function bake(detail=false){
 const parts=[];
 function add(raw,c,x,y,z,w=1,h=1,d=1,rx=0,ry=0,rz=0){
  unit.position.set(x,y,z);unit.rotation.set(rx,ry,rz);unit.scale.set(w,h,d);unit.updateMatrix();
  const g=raw.applyMatrix4(unit.matrix),col=new T.Color(c),rgb=new Float32Array(g.attributes.position.count*3);
  for(let i=0;i<rgb.length;i+=3)col.toArray(rgb,i);
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));parts.push(g);
 }
 const oval=(...args)=>add(new T.SphereGeometry(1,detail?17:8,detail?11:5),...args);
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
 const {oval,block,profile,line,add,finish}=bake(lead);
 const face=skin[id%8],style=id%10,dark=pigment(face,.56),lip=pigment(face,.42),hairColor=lead?[0x3a2218,0x171216,0x70655f][id]:hair[(id*5+2)%9];
 const long=!lead&&[1,3,6,8].includes(style),jaw=long?.076:.088+.009*sin(id*3);
 // The skull narrows at the temples. The jaw and chin project forward.
 const rows=[[-.166,.021,.065],[-.153,jaw*.74,.053],[-.12,jaw*1.1,.033],[-.076,.112,.017],[-.03,.129,.001],[.048,.13,-.003],[.106,.12,-.009],[.143,.091,-.016],[.169,.05,-.021],[.176,.002,-.02]];
 const skull=new T.LatheGeometry(rows.map(([y,r])=>new T.Vector2(r,y)),lead?44:22);
 const pos=skull.attributes.position;
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),offset=rows[i%rows.length][2];
  const socket=Math.exp(-((Math.abs(x)-.055)**2/.0008+y*y/.0012));
  pos.setZ(i,z*1.09+offset-(z>0?.012*socket:0));
 }
 skull.computeVertexNormals();add(skull,face,0,0,0);
 const beard=lead?id===0:!long&&id%3===0;
 if(beard){
  profile(hairColor,[[-.18,.022],[-.168,.064],[-.132,.101],[-.093,.112],[-.084,.108]],1.03,.031);
  for(const s of sides)line(hairColor,.016,[s*.104,-.098,.041],[s*.104,-.064,.076],[s*.12,.028,.034]);
 }
 for(const s of sides){
  oval(face,s*.129,-.018,.001,.024,.044,.022,0,0,-s*.13);
  oval(dark,s*.141,-.017,.015,.009,.025,.01);
  if(long&&id%3)oval(0xf7cb74,s*.135,-.064,.018,.009,.018,.009);
  oval(pigment(face,.91),s*.053,.012,.12,.038,.019,.012,.05,s*.31,s*.06);
  oval(0xfff3dd,s*.052,.004,.123,.028,.012,.009,0,s*.32,s*.05);
  oval(id%3===0?0x365351:0x37221c,s*.05,.004,.131,.011,.012,.005);
  oval(ink,s*.05,.004,.135,.006,.008,.003);
  oval(0xffffff,s*.05-.003,.009,.138,.0028,.0028,.002);
  if(!lead)line(hairColor,long?.005:.008,[s*.019,.035,.137],[s*.059,.044+.006*sin(id),.122],[s*.093,.034,.094]);
  line(pigment(hairColor,.62),.0025,[s*.024,.004,.134],[s*.053,.016,.132],[s*.082,.01,.111]);
  oval(dark,s*.013,-.052,.156,.009,.004,.009);
  if(beard)oval(hairColor,s*.021,-.077,.148,.029,.008,.009,0,s*.2,-s*.2);
 }
 oval(face,0,-.021,.142,.017,.049,.017,-.29);
 oval(face,0,-.043,.156,.023,.016,.022);
 for(const s of sides)oval(face,s*.018,-.045,.149,.013,.01,.013);
 oval(long?0x9f3c3b:lip,0,-.093,.145,.039,.008,.008);
 line(0x371c1e,.003,[-.04,-.086,.14],[0,-.09,.153],[.04,-.086,.14]);
 if(!lead&&id%4===0){
  for(const s of sides){
   add(new T.TorusGeometry(.04,.004,5,20),ink,s*.055,.004,.152,1,.87,1,0,s*.16);
   block(ink,s*.111,.012,.087,.007,.008,.128,0,-s*.25);
  }
  block(ink,0,.005,.158,.036,.006,.005);
 }
 if(!lead&&id%5===1){
  for(const s of sides){
   line(0x171628,.012,[s*.149,-.005,0],[s*.159,.116,-.02],[s*.086,.206,-.024],[0,.217,0]);
   oval(0x202136,s*.151,-.014,.016,.034,.064,.06);
   oval(0xc9a975,s*.18,-.014,.016,.009,.041,.039);
  }
 }
 if(style!==5||lead){
  oval(hairColor,0,.07,-.052,.142,.136,.128);
  for(const s of sides)oval(hairColor,s*.117,.075,-.021,.024,.091,.092);
  if(long){
   oval(hairColor,0,-.029,-.102,.157,.211,.094);
   for(const s of sides)for(let k=0;k<3;k++){
    const dx=s*(.11+k*.016);
    line(pigment(hairColor,1+.11*k),.029,[dx*.6,.146,.067],[dx,.062,.047],[dx*1.08,-.075,.029],[dx*1.18,-.21+.034*k,.064]);
   }
   if(style===3)oval(hairColor,0,.198,-.09,.087,.083,.086);
  }
  if(style===2&&!lead||style===7){
   for(let j=0;j<16;j++)oval(pigment(hairColor,.82+.25*cos(j*5)),.107*sin(j*2.4),.15+.04*sin(j),.105*cos(j*2.4),.062,.062,.066);
  }else if(style===4&&!lead){
   oval(cloth[id%16],0,.132,-.013,.149,.088,.161);
   oval(cloth[id%16],0,.089,.129,.145,.013,.112,.09);
  }else{
   for(let j=0;j<(lead?14:7);j++){
    const k=j/(lead?13:6);
    oval(pigment(hairColor,.85+.3*sin(j*7)),(k-.5)*.212,.148+.034*sin(k*PI),.053,.052,.045,.099,.23,.43,-.35);
   }
   if(lead)for(let j=0;j<14;j++){
    const x=(j-7)*.014;
    line(pigment(hairColor,1.5),.002,[x,.145,.133],[x+.035,.207,.081],[x+.046,.199,-.011]);
   }
  }
 }
 return finish();
}
export function faceRig(head,id){
 const face=new T.Mesh(portrait(id,true),mat);head.add(face);
 const mouth=new T.Mesh(new T.SphereGeometry(1,12,8),new T.MeshStandardMaterial({color:0x341e20}));
 mouth.position.set(0,-.089,.153);mouth.scale.set(.035,.005,.006);head.add(mouth);
 const lids=sides.map(s=>{
  const lid=new T.Mesh(new T.SphereGeometry(1,10,6),new T.MeshStandardMaterial({color:skin[id]}));
  lid.scale.set(.031,.0001,.006);lid.position.set(s*.052,.005,.135);lid.rotation.y=s*.27;head.add(lid);return lid;
 });
 const eyebrows=sides.map(s=>{
  const b=new T.Mesh(new T.SphereGeometry(1,16,8),new T.MeshStandardMaterial({color:[0x301b13,0x170e11,0x514745][id]}));
  b.scale.set(.043,.008,.008);b.position.set(s*.054,.04,.125);b.rotation.y=s*.48;head.add(b);return b;
 });
 const teeth=new T.Mesh(new T.SphereGeometry(1,18,8),new T.MeshStandardMaterial({color:0xfff0d7}));
 teeth.position.set(0,-.09,.162);head.add(teeth);
 mouth.position.z=.159;
 head.userData.express=(joy,stress,emphasis)=>{
  const opening=mouth.scale.y;
  mouth.scale.x=.034+.015*joy-.007*stress;
  mouth.position.y=-.09-opening*.26;
  teeth.visible=opening>.006;
  teeth.scale.set(mouth.scale.x*.88,.001+opening*.33,.004);
  for(const [j,b] of eyebrows.entries()){
   b.position.y=.04+joy*.012+stress*.008+emphasis*(j?.016:.007);
   b.rotation.z=sides[j]*(.05-.23*stress+.08*joy);
  }
 };
 head.scale.setScalar(1.16);
 return {mouth,lids};
}
function outfit(i){
 const {oval,block,profile,line,finish}=bake(),c=cloth[i],contrast=i%2?0xf9ead9:0x17263b;
 profile(c,[[0,.165],[.05,.182],[.12,.166],[.26,.196],[.355,.216],[.406,.183],[.445,.081],[.45,0]],.69);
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

export function createAudience(scene){
 const group=new T.Group();scene.add(group);
 const batches=[];
 function batch(geometry,count,material=mat){
  const inst=new T.InstancedMesh(geometry,material,count);
  inst.frustumCulled=false;group.add(inst);batches.push(inst);return inst;
 }
 const faces=Array.from({length:24},(_,i)=>batch(portrait(i),6));
 const clothes=cloth.map((c,i)=>batch(outfit(i),10));
 const solid=new T.MeshStandardMaterial({roughness:.71});
 const ovals=batch(new T.SphereGeometry(1,9,6),84*44,solid),boxes=batch(new T.BoxGeometry(),84*13,solid);
 const joints=batch(new T.CylinderGeometry(.95,.8,1,10),84*14,solid);
 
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
  const head=(id*7+row*2)%24,shirt=(seat*7+row*5+Math.floor(seat/4))%16;
  return {x,z,row,id,head,shirt,phase:id*2.39996,rate:.76+.34*sin(id*77),height:.91+.14*(.5+.5*cos(id*38)),action:({3:'phone',7:'flip',12:'phone',23:'phone',33:'phone',41:'phone',55:'phone',66:'phone',73:'phone',9:'smoke',11:'six',13:'finger',15:'moon',27:'six',37:'smoke',48:'finger',59:'flip',74:'six'})[id]};
 });
 const smokeMap=document.createElement('canvas');smokeMap.width=smokeMap.height=64;
 const ctx=smokeMap.getContext('2d'),g=ctx.createRadialGradient(32,32,1,32,32,32);
 g.addColorStop(0,'#e1efff99');g.addColorStop(1,'#e1efff00');ctx.fillStyle=g;ctx.fillRect(0,0,64,64);
 const haze=new T.CanvasTexture(smokeMap);
 const smoke=actors.filter(a=>a.action==='smoke').map(()=>Array.from({length:12},()=>{
  const s=new T.Sprite(new T.SpriteMaterial({map:haze,transparent:true,opacity:.35,depthWrite:false}));group.add(s);return s;
 }));
 // Seated bodies pivot at the hips. Hands use separate paths for every action.
 function animate(t,cheering,feature,boo,still,focus=0){
  if(cheering&&!wasCheering)cheerStart=t;
  wasCheering=cheering;
  for(const b of batches)b.count=0;
  let smoker=0;
  for(const {x,z,row,id,head,shirt,phase,rate,height,action} of actors){
   const f=skin[head%8],c=cloth[shirt],pants=[0x132339,0x27232a,0x343b4f,0x403433][id%4];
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
   const look=scan+stare*.42*(1-talk)+toward*talk*.93;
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
   const stand=Math.max(rise,moon,six,finger*.86,action==='flip'?act:0,cheering&&id%7===0?response*.62:0);
   const clap=action?0:response*(1-cringe);
   const hip=.48+.55*row+.37*stand+jump+.012*breath+.055*rise*Math.abs(sin(p*8))+.016*chuckle*sin(t*17);
   const lean=spin>.01?0:.095+.083*sin(p*.89)+.043*breath+.18*fidget+.23*cringe-.16*chuckle;
   basis.copy(transform(x,0,z,0,-x*.063,0));
   part(boxes,0x111928,0,.382+row*.55,-.01,.67,.136,.546);
   part(boxes,0x29354a,0,.67+row*.55,-.26,.62,.635,.099,-.12);
   part(ovals,0x242e48,0,.92+row*.55,-.27,.311,.126,.069);
   for(const s of sides){
    part(boxes,0x0d1527,s*.284,.684+row*.55,-.187,.063,.527,.12,-.1);
    part(boxes,id%2?0xa38a68:0x537b9e,s*.289,.682+row*.55,-.124,.009,.46,.014,-.1);
   }
   for(const s of sides)part(boxes,0x354259,s*.323,.586+.55*row,.064,.043,.063,.364);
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
   part(clothes[shirt],null,0,0,0,1+.12*cos(phase),1,1);
   part(ovals,f,0,.475,0,.077,.113,.071);
   local.multiplyMatrices(basis,transform(0,.61,.012,.025+.072*sin(p*1.7)+.035*sin(p*4)+.09*clap*sin(phase+t*8)+.24*cringe+.13*chuckle*sin(p*7)+.21*fidget-.13*filming,look,.069*sin(p*.71)));
   part(faces[head],null,0,0,0,1,1,1,0,0,0,local);
   const blink=still?0:ease(1-Math.abs(((p+64)%4.21)-2.11)*10);
   for(const s of sides)part(ovals,f,.052*s,.006,.136,.034,.0001+blink*.016,.007,0,s*.29,0,local);
   part(ovals,0x3e1819,0,-.093,.154,.034,.003+response*(.012+.009*sin(p*12))+.014*speaking*Math.abs(sin(p*13))+.014*chuckle,.006,0,0,0,local);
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
  for(const b of batches)b.instanceMatrix.needsUpdate=true;
  first=false;
 }
 return {group,animate};
}
