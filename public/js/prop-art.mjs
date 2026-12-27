// Original cutout props for the counter and the memory stage.
const colors={
 apple:'#b95140', milk:'#4c8291', bread:'#cb9061', jar:'#af6380', soap:'#75977a',
 carrot:'#e38249', cheese:'#f3bf67', coffee:'#805841', egg:'#d9b786', tea:'#57907e',
 honey:'#db9a43', chocolate:'#68452f', yarn:'#af5b40', teapot:'#58827a', clock:'#bd6449',
 camera:'#4e6575', boot:'#528580', lamp:'#c5794b', cactus:'#659766', duck:'#efbd54',
 gift:'#4c7b86', mushroom:'#ba503d', bell:'#b78a50', fish:'#6c94a3',
};
const cache=new Map();

function draw(id){
 const canvas=document.createElement('canvas');
 canvas.width=144;canvas.height=144;
 const g=canvas.getContext('2d');
 g.scale(1.44,1.44);
 const dye=colors[id]||'#b07153', ink='#422c24', cream='#f6e1ba', dark='#8e563d';
 function path(fill,points){
  g.beginPath();
  points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));
  g.closePath();
  finish(fill);
 }
 function finish(fill){
  if(fill){g.fillStyle=fill;g.fill()}
  g.strokeStyle=ink;g.lineWidth=2;g.lineJoin='round';g.stroke();
 }
 function ellipse(fill,x,y,rx,ry){
  g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);finish(fill);
 }
 function box(fill,x,y,w,h,r=5){
  g.beginPath();g.roundRect(x,y,w,h,r);finish(fill);
 }
 function line(color,width,points,dashes=[]){
  g.beginPath();
  points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));
  g.strokeStyle=color;g.lineWidth=width;g.lineCap='round';g.setLineDash(dashes);g.stroke();g.setLineDash([]);
 }
 function tuft(fill,x,y,rx,ry,angle){
  g.save();g.translate(x,y);g.rotate(angle);ellipse(fill,0,0,rx,ry);
  line(cream,1,[[0,-ry+3],[0,ry-3]],[1,3]);g.restore();
 }
 function label(text,x,y,w){
  box(cream,x,y,w,17,3);
  g.fillStyle=ink;g.font='800 9px system-ui';g.textAlign='center';g.fillText(text,x+w/2,y+12,w-6);
 }
 g.fillStyle='#422c2435';g.beginPath();g.ellipse(50,87,37,8,0,0,Math.PI*2);g.fill();
 switch(id){
  case 'apple':
   ellipse(dye,39,58,22,25);ellipse(dye,61,57,22,25);
   ellipse(dye,51,59,25,25);line(ink,4,[[50,43],[52,27],[56,20]]);
   tuft('#69946e',65,27,8,15,.9);line(cream,2,[[35,51],[31,60],[33,67]],[2.5,4]);break;
  case 'milk':
   path(cream,[[29,83],[27,43],[37,32],[37,22],[63,22],[63,32],[73,43],[71,82]]);
   box(dye,32,16,36,13,4);box(dye,29,53,43,23,4);label('MILCH',34,55,33);break;
  case 'bread':
   g.save();g.translate(51,58);g.rotate(-.25);ellipse(dark,0,3,33,23);ellipse(dye,0,-4,33,24);
   for(let i=-1;i<=1;i++)line(cream,4,[[i*15-4,-23],[i*15+5,-12],[i*15+6,-6]]);
   line('#e9c29a',1.8,[[-26,4],[-20,12],[-5,17],[16,12],[26,5]],[3,4]);g.restore();break;
  case 'jar':case 'honey':case 'tea':case 'coffee':
   box(dark,27,33,46,53,11);box(dye,27,28,46,53,10);
   box(id==='tea'?'#d99263':cream,25,21,50,16,4);
   for(let i=0;i<8;i++)line('#694b3b',1.2,[[29+i*6,24],[29+i*6,33]]);
   label({jar:'BEERE',honey:'HONIG',tea:'TEE',coffee:'KAFFEE'}[id],28,51,44);
   line(cream,1.4,[[34,41],[34,47]],[1,3]);break;
  case 'soap':
   g.save();g.translate(50,62);g.rotate(-.15);box(dark,-30,-16,60,37,12);box(dye,-30,-21,60,36,12);
   label('SEIFE',-24,-12,48);g.restore();ellipse('#e9ebd3',25,27,7,7);ellipse('#c4d2c4',40,19,5,5);break;
  case 'carrot':
   for(const x of [36,56]){
    tuft('#598267',x,28,6,14,-.35);tuft('#7f9b58',x+8,26,6,13,.4);
    path(dye,[[x-9,43],[x+10,39],[x+13,52],[x-11,86]]);
    line(cream,2,[[x-4,56],[x+1,56],[x-7,66],[x-3,66]]);
   }break;
  case 'cheese':
   path('#cb8850',[[21,65],[77,47],[81,76],[25,88]]);
   path(dye,[[21,65],[47,34],[77,47],[81,76],[25,88]]);
   path('#ffde87',[[21,65],[47,34],[77,47]]);
   for(const [x,y,r] of [[48,49,5],[42,72,5],[63,66,4],[32,61,3]])ellipse('#c78651',x,y,r,r*.75);
   break;
  case 'egg':
   box(dye,18,59,64,26,7);
   for(let i=0;i<3;i++)ellipse(i===1?'#e7b888':cream,29+i*20,53,11,18);
   path('#a48664',[[18,64],[27,74],[74,71],[82,61],[81,82],[19,84]]);
   line(cream,1.7,[[24,78],[76,77]],[2,4]);break;
  case 'chocolate':
   box(dark,29,22,42,61,4);
   for(let i=0;i<4;i++)for(let j=0;j<2;j++)box(dye,32+j*18,25+i*13,15,10,2);
   path('#b65647',[[25,58],[71,56],[76,82],[26,86]]);
   label('KAKAO',28,62,43);break;
  case 'yarn':
   ellipse(dye,50,57,30,29);
   for(let i=-2;i<=2;i++){
    line(i%2?cream:dark,2,[[24,69+i*4],[37,48+i*4],[55,38+i*4],[70,38+i*5]]);
    line('#dfae86',1,[[39+i*5,83],[56+i*5,68],[72+i*3,58]]);
   }
   line(dye,4,[[75,74],[87,78],[79,89],[61,86],[57,91]]);break;
  case 'teapot':
   ellipse(null,71,55,17,14);
   path(dye,[[34,71],[20,65],[13,40],[25,44],[31,58],[40,56]]);
   ellipse(dye,50,63,26,21);ellipse('#8bae95',50,44,21,6);
   ellipse(cream,51,36,6,5);line(cream,1.7,[[29,68],[40,77],[59,77],[69,69]],[2,4]);break;
  case 'clock':
   line(ink,4,[[31,81],[26,87],[67,80],[74,87]]);
   tuft(dye,34,32,11,8,-.4);tuft(dye,66,32,11,8,.4);
   ellipse(dye,50,61,29,27);ellipse(cream,50,61,21,20);
   line(ink,2.4,[[49,48],[50,61],[61,64]]);
   for(const [x,y] of [[50,44],[66,61],[50,78],[33,61]])ellipse(ink,x,y,1,1);
   break;
  case 'camera':
   box(ink,32,38,25,12,3);
   box(dye,18,46,64,36,6);box(cream,23,48,13,8,2);ellipse(ink,54,64,17,16);
   ellipse('#79a4ab',54,64,11,10);line(cream,2,[[49,60],[53,57],[57,58]]);break;
  case 'boot':
   path(dye,[[38,23],[66,26],[63,66],[77,71],[80,82],[43,86],[29,80],[36,61]]);
   path(dark,[[28,77],[44,81],[80,77],[80,84],[43,88],[28,83]]);
   line(cream,2,[[41,27],[61,29],[58,55]],[3,4]);break;
  case 'lamp':
   box(dark,26,77,49,9,5);box(dye,46,38,8,42,2);
   path(dye,[[35,26],[65,26],[77,61],[24,61]]);
   line(cream,1.6,[[30,57],[70,57]],[2,3]);break;
  case 'cactus':
   box(dye,37,37,25,34,10);box(dye,30,45,17,18,8);box(dye,56,28,15,30,8);
   path(dark,[[29,64],[72,64],[66,85],[35,85]]);
   line(cream,1.5,[[45,42],[45,61],[55,42],[55,61]],[2,3]);break;
  case 'duck':
   ellipse(dye,48,68,31,16);ellipse(dye,64,47,18,17);
   path('#e68b49',[[77,47],[92,50],[81,58],[76,54]]);
   ellipse(ink,68,44,2.5,2.5);tuft('#ecc169',46,67,13,8,.16);break;
  case 'gift':
   path(dark,[[21,43],[56,41],[79,47],[76,77],[56,88],[23,77]]);
   path(dye,[[21,43],[56,41],[56,88],[23,77]]);
   path('#659a97',[[21,43],[46,32],[79,47],[56,54]]);
   line(cream,4,[[37,82],[37,48],[59,39]]);
   tuft('#d39362',43,32,12,6,.45);tuft('#d39362',55,31,6,12,.75);break;
  case 'mushroom':
   box(cream,41,48,18,38,8);
   g.beginPath();g.moveTo(20,58);g.bezierCurveTo(13,25,83,20,80,56);g.quadraticCurveTo(58,70,20,58);finish(dye);
   for(const [x,y,r] of [[35,48,5],[49,39,5],[66,47,4],[56,54,3]])ellipse(cream,x,y,r,r*.7);
   break;
  case 'bell':
   ellipse(cream,51,83,9,5);
   path(dye,[[43,29],[59,29],[65,57],[77,74],[23,74],[36,54]]);
   ellipse('#ddab67',50,72,28,7);ellipse(dark,50,30,7,6);
   line(cream,2,[[42,42],[39,53],[34,61]]);break;
  case 'fish':
   path(dark,[[31,63],[10,46],[9,73]]);
   path(dye,[[60,47],[44,31],[38,54]]);
   ellipse(dye,53,60,31,20);ellipse(ink,71,57,3,3);
   line(cream,2,[[28,61],[43,73],[58,75],[72,69]],[3,4]);break;
 }
 return canvas.toDataURL();
}

export function propImage(id){
 if(!cache.has(id))cache.set(id,draw(id));
 return cache.get(id);
}
