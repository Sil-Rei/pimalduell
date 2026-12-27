import * as T from './three.js';

// Each tier has its own woven top and a rolled, double-ply binding.
export function makeRug({scene,rug,hook,paper,mesh,group,ball,cyl,cord,halo,ink}){
 const tau=Math.PI*2,{sin,cos}=Math,ivory=0xffe6bf,clay=0xbe512b,moss=0x638262,denim=0x38596b;
 const polar=(r,a,y)=>new T.Vector3(r*cos(a),y,r*sin(a));
 const clusters=new Map();
 function bead(color,x,y,z,w,h,d,angle=0){
  if(!clusters.has(color))clusters.set(color,[]);
  const obj=new T.Object3D();obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.y=-angle;obj.updateMatrix();
  clusters.get(color).push(obj.matrix);
 }
 function tier(r,top,bottom,color){
  mesh(scene,new T.CylinderGeometry(r,r,.012,160,1,false),rug,0,top-.006,0);
  mesh(scene,new T.CylinderGeometry(r-.012,r-.012,top-bottom-.006,160,1,true),paper(color),0,(top+bottom)/2-.006,0);
  for(const [dy,w,c] of [[-.015,.042,color],[-.064,.017,ivory],[bottom-top+.014,.025,ink]]){
   mesh(scene,new T.TorusGeometry(r,w,8,180),hook(c),0,top+dy,0).rotation.x=-Math.PI/2;
  }
  const count=Math.round(36*r);
  for(let i=0;i<count;i++){
   const a=tau*i/count;
   bead(i%2?ivory:0xdd9c6e,r*cos(a),top-.113,r*sin(a),.018,.032,.011,a);
  }
 }
 tier(6.46,-.20,-.41,0x854330);
 tier(5.56,0,-.20,denim);
 tier(2.79,.165,0,clay);
 tier(2.25,.34,.165,0x416258);

 function loop(radius,height,strand,cycles,width,lift,color,offset=0){
  const n=Math.max(160,cycles*9),points=[];
  for(let i=0;i<n;i++){
   const a=tau*i/n,phase=a*cycles+offset;
   points.push(polar(radius+width*cos(phase)+.006*sin(13*a),a,height+lift*sin(phase)+.004*cos(9*a)));
  }
  const path=new T.CatmullRomCurve3(points,true);
  mesh(scene,new T.TubeGeometry(path,n,strand,6,true),hook(color),0,0,0);
 }
 for(const [r,y,count,c] of [[2.19,.36,52,0xe29d6e],[2.71,.183,64,ivory],[3.79,.018,87,0x96a583],[5.49,.018,135,0xcc774a],[6.36,-.18,146,ivory]]){
  loop(r,y,.036,count,.035,.023,c);
  loop(r,y,.036,count,.035,.023,ivory,Math.PI);
 }
 // Interlaced chains around the outside of the carpet.
 for(const sign of [-1,1])loop(5.99,-.183,.04,56,.19,.015,sign<0?ivory:moss,sign*Math.PI/2);
 loop(5.04,.012,.021,32,.105,.004,moss);
 loop(3.21,.012,.021,26,.101,.006,0xb5c18b);
 loop(1.46,.36,.038,12,.33,.007,ivory);

 // Embroidered flowers and alternating pairs of leaves, batched by yarn.
 function wreath(radius,count,height,size){
  for(let i=0;i<count;i++){
   const a=tau*i/count,r=radius+.04*sin(i*8),x=cos(a)*r,z=sin(a)*r;
   if(x<0&&z>.86&&z<2.66&&radius<4)continue;
   const shade=[ivory,clay,0xf1ad78,ivory,0xc96b4a,0xffdbac][i%6];
   const k=size*(1+.09*sin(i*73));
   for(let j=0;j<7;j++){
    const u=a+tau*j/7;
    bead(shade,x+k*.55*cos(u),height+.047,z+k*.55*sin(u),k*.49,k*.23,k*.228,u);
   }
   bead(i%2?0x603e30:0xdb8045,x,height+.078,z,k*.336,k*.245,k*.336);
   const v=a+Math.PI/count;
   for(const sign of [-1,1]){
    const rr=radius+sign*.109;
    bead(sign<0?moss:0xaabc87,rr*cos(v),height+.03,rr*sin(v),.145,.046,.066,v+sign*.72);
   }
  }
 }
 wreath(3.20,26,0,.19);wreath(5.04,32,0,.224);
 for(let i=0;i<12;i++){
  const a=i*tau/12;
  for(const side of [-1,1]){
   const b=a+side*.074;
   bead(0xf3ad72,1.32*cos(b),.365,1.32*sin(b),.25,.042,.065,b+side*.38);
  }
  bead(ivory,1.61*cos(a),.368,1.61*sin(a),.056,.034,.056);
 }
 for(let i=0;i<99;i++){
  const a=tau*i/99;
  bead(i%3===0?0xd59361:ivory,2.46*cos(a),.189,2.46*sin(a),.112,.044,.055,a+.45);
 }
 // Tufted fringe on the lower step.
 for(let i=0;i<192;i++){
  const a=i*tau/192;
  for(let j=-1;j<=1;j++){
   const b=a+j*.007;
   bead(i%4===0?0xd99263:ivory,6.65*cos(b),-.36,6.65*sin(b),.22+.04*sin(i*53+j),.042,.039,b+j*.16);
  }
 }
 const seed=new T.SphereGeometry(1,10,7);
 for(const [color,list] of clusters){
  const row=new T.InstancedMesh(seed,hook(color),list.length);
  list.forEach((m,i)=>row.setMatrixAt(i,m));scene.add(row);
 }
 return makeCat({scene,hook,mesh,group,ball,cyl,cord,halo,ink});
}

// A sleepy calico. Its front paws stay planted as the shoulders roll forward.
function makeCat({scene,hook,mesh,group,ball,cyl,cord,halo,ink}){
 const {sin,cos}=Math,cream=hook(0xffefd7),ginger=hook(0xc05b2b),coal=hook(0x44332f),pink=hook(0xd68672);
 const cat=group(scene,-3.04,.093,1.76);
 cat.rotation.y=-.53;
 ball(cat,hook(0x395d5f),.026,-.036,0,1.08,.069,.48);
 const shade=mesh(cat,new T.PlaneGeometry(2.1,1.21),new T.MeshBasicMaterial({map:halo,color:0x230f09,opacity:.93,transparent:true,depthWrite:false}),0,.003,0);
 shade.rotation.x=-Math.PI/2;shade.position.y=.036;
 const trunk=group(cat,-.17,.23,0);
 ball(trunk,cream,0,0,0,.49,.229,.278);
 ball(trunk,ginger,-.15,.011,-.042,.353,.239,.271);
 ball(trunk,coal,-.35,-.054,.133,.216,.188,.169);
 const head=group(cat,.19,.348,.12);
 ball(head,cream,0,0,0,.302,.255,.241);
 ball(head,ginger,-.109,.091,.002,.2,.187,.219);
 ball(head,coal,.14,.132,.011,.158,.146,.163);
 const ears=[],paws=[],lids=[],forelegs=[];
 const tip=new T.CylinderGeometry(.08,1,1,18);
 for(const sign of [-1,1]){
  const ear=group(head,sign*.204,.219,.026);
  ear.rotation.z=-sign*.31;ears.push(ear);
  mesh(ear,tip,sign<0?ginger:coal,0,.046,0,.121,.246,.094);
  mesh(ear,tip,pink,0,.039,.037,.085,.178,.068);
  const x=sign*.12;
  ball(head,cream,sign*.053,-.071,.212,.08,.063,.042);
  const eye=group(head,x,.009,.222);lids.push(eye);
  ball(eye,0x211817,0,0,0,.032,.047,.016);
  ball(eye,0xffffff,-.009,.014,.015,.008,.01,.004);
  cord(head,0x302320,.009,[[x-.049,.003,.218],[x,-.013,.231],[x+.049,.004,.218]]);
  for(let j=0;j<3;j++)cord(head,0x735145,.003,[[sign*.10,-.068-j*.012,.243],[sign*.189,-.062-j*.026,.248],[sign*.343,-.046-j*.048,.237]]);
  ball(cat,cream,-.36,.098,sign*.175,.198,.102,.109);
  ball(trunk,sign>0?ginger:cream,-.215,-.029,sign*.139,.188,.207,.132);
  const shin=ball(cat,cream,-.4,.175,sign*.147,.115,.188,.09);
  shin.rotation.z=-.27;
  forelegs.push(ball(cat,cream,.22,.134,.15+sign*.118,.22,.084,.093));
  const paw=group(cat,.318,.08,.183+sign*.111);paws.push(paw);
  ball(paw,cream,0,0,0,.198,.079,.095);
  for(let i=0;i<3;i++)ball(paw,cream,.128,.002,(i-1)*.05,.076,.065,.037);
 }
 ball(head,pink,0,-.045,.262,.036,.023,.021);
 const tail=[];let link=group(cat,-.5,.148,-.04);
 for(let i=0;i<14;i++){
  link=group(link,-.066,0,0);
  ball(link,i>10?cream:i%4<2?ginger:coal,0,0,0,.081,.065,.064);tail.push(link);
 }
 const toy=group(cat,.961,.126,.18);
 ball(toy,hook(0xa04327),0,0,0,.128,.128,.128);
 for(let j=0;j<9;j++){
  const band=mesh(toy,new T.TorusGeometry(.124,.011,5,28),j%3?0xc25232:0xe28346,0,0,0);
  band.rotation.set(j*.55,j*.89,j*.72);
 }
 cord(cat,0xc75d33,.012,[[.94,.086,.26],[.86,.023,.36],[.7,.014,.42],[.58,.015,.38],[.5,.012,.48],[.64,.01,.535],[.69,.013,.46],[.746,.019,.35]]);
 return (t,s)=>{
  cat.visible=s.type!=='arcade'&&s.phase!=='finished';
  const u=t%17,stretch=Math.max(0,Math.sin((u-7)*Math.PI/4))*(u>=7&&u<11?1:0);
  const wake=u>5&&u<13?Math.sin((u-5)*Math.PI/8):0;

  trunk.scale.y=1+.037*sin(t*2.7)+stretch*.19;
  trunk.position.y=.23+.008*sin(t*2.7)+stretch*.13;
  trunk.rotation.z=-stretch*.35;
  head.position.set(.19+.225*stretch,.341+.115*wake-.155*stretch+.008*sin(t*2.7),.12);
  head.rotation.set(.04+.14*stretch,.53+.31*wake,-.25+.28*wake+.036*sin(t));
  paws.forEach((p,i)=>{
   p.position.x=.307+.29*stretch+.042*i;
   const leg=forelegs[i];
   leg.position.x=.178+.143*stretch;
   leg.scale.x=.22+.142*stretch;leg.rotation.z=-.31+.14*stretch;
  });
  lids.forEach(e=>{e.visible=wake>.33;e.scale.y=Math.max(.001,(wake-.3)*1.4)*(u>6.7&&u<6.87?.01:1)});
  ears.forEach((e,i)=>e.rotation.x=.22*Math.pow(Math.max(0,sin(t*3+i)),18));
  tail.forEach((e,i)=>{e.rotation.y=.183+.05*sin(t*1.6-.32*i);e.rotation.z=-.026-.032*cos(t*2-i*.47)});
  toy.rotation.z=-.38*stretch;toy.position.x=.953+.067*stretch;
 };
}
