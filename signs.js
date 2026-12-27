'use strict';
/* Zeichnet Kennzeichen als SVG. Es sind Nachzeichnungen mit freien Schriften, keine Fotos und keine echten Nummern. */
const art=require('./sign-art.json');
const {plate:P,cjk:C}=art.glyphs;
const width=(text,size,gap=0)=>[...text].reduce((w,c)=>w+(P[c]||C[c]||P[' '])[0]*size/1000+gap,-gap);
/* Schreibt Text als Umrisse. squeeze staucht ihn, wenn er sonst nicht in max passt. */
function text(str,x,y,size,fill,{gap=0,align='middle',max=1e9}={}){
  const w=width(str,size,gap),k=Math.min(1,max/w),left=align==='middle'?x-w*k/2:align==='end'?x-w*k:x;let at=0,out='';
  for(const c of str){const g=P[c]||C[c]||P[' '];if(g[1])out+=`<path transform="translate(${at.toFixed(1)} 0) scale(${size/1000})" d="${g[1]}"/>`;at+=g[0]*size/1000+gap;}
  return `<g transform="translate(${left.toFixed(1)} ${y}) scale(${k.toFixed(3)} 1)" fill="${fill}">${out}</g>`;
}
const box=(x,y,w,h,r,fill,more='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${more}/>`;
const frame=(w,h,body)=>`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${w} ${h}" width="${w*2}" height="${h*2}">${body}</svg>`;
const star=(x,y,r,fill)=>{let d='';for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.4:r;d+=(i?'L':'M')+(x+Math.cos(a)*q).toFixed(2)+' '+(y+Math.sin(a)*q).toFixed(2);}return `<path d="${d}Z" fill="${fill}"/>`;};
const euStars=(x,y,r)=>Array.from({length:12},(_,i)=>star(x+Math.sin(i*Math.PI/6)*r,y-Math.cos(i*Math.PI/6)*r,r*.2,'#ffcc00')).join('');
// Die Flagge wird als eigenes kleines SVG eingesetzt.
const flag=(iso,x,y,w)=>art.flags[iso].replace(/<svg([^>]*)>/,(_,a)=>`<svg x="${x}" y="${y}" width="${w}" height="${w*.75}"${a.replace(/\s(?:width|height|id|x|y)="[^"]*"/g,'')}>`);
const BLUE='#0b3d9e';
/* Klebeband in Maßband-Optik verdeckt, was die Lösung verraten würde. */
const tape=(x,y,w,h)=>{let t='';for(let i=0;i*7<w-4;i++)t+=`<path d="M${x+4+i*7} ${y}v${i%5?h*.3:h*.52}" stroke="#1b0f3d" stroke-width="${i%5?1:1.7}"/>`;return `<g transform="rotate(-1.2 ${x+w/2} ${y+h/2})">${box(x,y,w,h,2,'#ffc42e')}${t}</g>`;};
const shine=(w,h,r)=>`<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".1"/></linearGradient></defs>${box(0,0,w,h,r,'url(#s)')}`;
// Länge der Nummer hängt vom Kürzel ab, die Ziffern sind ausgedacht und für jedes Kürzel fest.
const digest=s=>[...s].reduce((n,c)=>(n*31+c.codePointAt(0))>>>0,7);
const LETTERS='ABCDEFHJKLMNPRSTUVWXYZ',number=(seed,n)=>String(1+digest(seed)%9)+Array.from({length:n-1},(_,i)=>digest(seed+i)%10).join('');
function german(code){
  const l=LETTERS[digest(code)%22]+LETTERS[digest(code+'x')%22],n=number(code,code.length>2?3:4),W=520,H=110,size=[112,112,110,102][code.length],gap=[5,5,4,3][code.length],a=width(code,size,gap),b=width(l,size,gap),c=width(n,size,gap),seal=44,free=(W-62-a-b-c-seal)/5,x=52+free;
  return frame(W,H,box(1.5,1.5,W-3,H-3,11,'#fff','stroke="#111" stroke-width="3.4"')+`<path d="M12 3.2h36v103.6H12a9 9 0 0 1-9-9V12a9 9 0 0 1 9-8.8z" fill="${BLUE}"/>`+euStars(26,34,13)+text('D',26,95,40,'#fff')
    +text(code,x,94,size,'#111',{gap,align:'start'})+`<circle cx="${x+a+free+seal/2}" cy="31" r="17" fill="#f08a1c"/><circle cx="${x+a+free+seal/2}" cy="31" r="7.5" fill="#fff" fill-opacity=".85"/>${Array.from({length:12},(_,i)=>`<path d="M${x+a+free+seal/2} 31m${(Math.sin(i*Math.PI/6)*11).toFixed(1)} ${(-Math.cos(i*Math.PI/6)*11).toFixed(1)}l${(Math.sin(i*Math.PI/6)*3.6).toFixed(1)} ${(-Math.cos(i*Math.PI/6)*3.6).toFixed(1)}" stroke="#111" stroke-width="1.5"/>`).join('')}`
    +`<circle cx="${x+a+free+seal/2}" cy="78" r="20" fill="#dfe3e8" stroke="#8f98a3" stroke-width="1.5"/><path d="M${x+a+free+seal/2-9} 66h18v12c0 7-5 10-9 12-4-2-9-5-9-12z" fill="#aab3bd"/>`
    +text(l+' '+n,x+a+free*2+seal,94,size,'#111',{gap,align:'start',max:W-14-(x+a+free*2+seal)})+shine(W,H,11));
}
function austrian(code){
  const W=520,H=110,n=number(code,5-Math.min(1,code.length-1)),rest=n+' '+LETTERS[digest(code)%22]+(code.length>1?LETTERS[digest(code+'y')%22]:'');
  return frame(W,H,box(1.5,1.5,W-3,H-3,10,'#fff','stroke="#111" stroke-width="3"')+box(48,4,W-54,4,0,'#d3122e')+box(48,11,W-54,3,0,'#d3122e')+box(48,H-14,W-54,3,0,'#d3122e')+box(48,H-8,W-54,4,0,'#d3122e')+box(3,3,44,H-6,8,BLUE)+euStars(25,34,13)+text('A',25,95,40,'#fff')
    +text(code,62,88,92,'#111',{gap:5,align:'start'})+`<g transform="translate(${62+width(code,92,5)+34} 55)"><path d="M-17-22h34v22c0 13-10 19-17 23-7-4-17-10-17-23z" fill="#fff" stroke="#111" stroke-width="2"/><path d="M-16-9h32v14h-31z" fill="#d3122e"/></g>`+text(rest,62+width(code,92,5)+66,88,92,'#111',{gap:5,align:'start',max:W-78-width(code,92,5)-66})+shine(W,H,10));
}
function swiss(code){
  const W=500,H=110,n=number(code,6),shield=(x,body)=>`<g transform="translate(${x} 55)"><path id="w" d="M-24-30h48v32c0 17-13 25-24 31-11-6-24-14-24-31z" fill="#d3122e" stroke="#111" stroke-width="2"/>${body}</g>`;
  return frame(W,H,box(1.5,1.5,W-3,H-3,8,'#fff','stroke="#111" stroke-width="3"')+shield(42,'<path d="M-5-20h10v13h13v10h-13v13h-10v-13h-13v-10h13z" fill="#fff"/>')+text(code+' '+n.slice(0,3)+' '+n.slice(3),W/2,91,98,'#111',{gap:3,max:350})+`<g transform="translate(${W-42} 55)"><path d="M-24-30h48v32c0 17-13 25-24 31-11-6-24-14-24-31z" fill="#cfd5dc" stroke="#111" stroke-width="2"/></g>`+text('?',W-42,69,44,'#5d6670')+shine(W,H,8));
}
function land(str,s={}){
  if(s.kind==='japan')return frame(330,165,box(1.5,1.5,327,162,12,'#fff','stroke="#0f6b45" stroke-width="3"')+text('品川 500',165,54,46,'#0f6b45',{gap:3})+text('さ',34,128,44,'#0f6b45')+text('12-34',184,146,104,'#0f6b45',{gap:4,max:250})+shine(330,165,12));
  if(s.kind==='mercosur')return frame(400,130,box(1.5,1.5,397,127,11,'#fff','stroke="#111" stroke-width="3"')+`<path d="M3 34V12a9 9 0 0 1 9-9h376a9 9 0 0 1 9 9v22z" fill="${BLUE}"/>`+flag(s.flag,352,7,30).replace(/^/,'')+[[-7,-4],[0,4],[7,-6],[1,-9]].map(([x,y])=>star(26+x,20+y,3.4,'#fff')).join('')+tape(338,2,56,31)+tape(110,5,180,26)+text(str,200,117,100,'#111',{gap:5,max:376})+shine(400,130,11));
  if(s.kind==='tall')return frame(330,160,box(1.5,1.5,327,157,12,s.bg,'stroke="#111" stroke-width="4"')+text(str,165,106,108,'#111',{gap:5,max:300})+tape(85,122,160,26)+shine(330,160,12));
  const W=520,H=110,bg=s.bg||'#fff',fg=s.fg||'#111',L=s.left,R=s.right,end=L?.end;let body=box(1.5,1.5,W-3,H-3,10,bg,`stroke="${s.border||'#111'}" stroke-width="3.4"`),a=16,b=W-16;
  if(L){
    const x=end?W-49:3,c=x+23,color=L.color||BLUE,ink=L.ink||'#fff';body+=box(x,3,46,H-6,8,color);
    if(L.stars)body+=euStars(c,34,13);if(L.flag)body+=flag(L.flag,c-16,16,32)+box(c-16,16,32,24,0,'none','stroke="#0003"');
    body+=text(L.code,c,L.stars||L.flag?94:68,L.code.length>2?25:L.code.length>1?32:40,ink,{max:42});if(end)b=W-58;else a=58;
  }
  if(R){body+=box(W-49,3,46,H-6,8,BLUE)+(R.text?text(R.text,W-26,94,28,'#fff'):'');b=W-58;}
  return frame(W,H,body+text(str,(a+b)/2,94,108,fg,{gap:4,max:b-a})+shine(W,H,10));
}
/* Nordamerika und Australien: Der Name des Bundesstaats steckt unter dem Klebeband, der Werbespruch bleibt lesbar. */
function state(slogan,{bg,fg,seed}){
  const W=360,H=180,n=number(seed,3),l=LETTERS[digest(seed)%22]+LETTERS[digest(seed+'a')%22]+LETTERS[digest(seed+'b')%22],hole=(x,y)=>box(x,y,30,9,4.5,'#0b0820','fill-opacity=".55"');
  return frame(W,H,box(2,2,W-4,H-4,15,bg,`stroke="${fg}" stroke-width="4"`)+box(9,9,W-18,H-18,10,'none',`stroke="${fg}" stroke-opacity=".35" stroke-width="1.5"`)+hole(52,14)+hole(W-82,14)+hole(52,H-23)+hole(W-82,H-23)+tape(92,11,176,32)+text(l+' '+n,W/2,132,98,fg,{gap:4,max:W-44})+text(slogan,W/2,164,27,fg,{gap:.6,max:W-176})+shine(W,H,15));
}
const plate=(kind,str,spec)=>({de:german,at:austrian,ch:swiss,land,state}[kind])(str,spec);
module.exports={plate};
