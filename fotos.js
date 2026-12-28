'use strict';
/* Die Seite /fotos: Bilder für „Wer ist das?“ einsammeln. Sie schreibt in eigene-bilder/Wer ist das/
   und antwortet deshalb nur dem PC, auf dem der Server läuft. */
const fs=require('node:fs'),path=require('node:path');
const people=require('./people-questions'),photos=require('./photos');
const PAGE=path.join(__dirname,'public','fotos.html'),MAX=12_000_000;
const HOSTS=/^(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/i,LOOP=/^(?:127\.\d+\.\d+\.\d+|::1|::ffff:127\.\d+\.\d+\.\d+)$/;
/* Hinter einem Proxy kommt jeder Besucher scheinbar vom eigenen PC. Deshalb zählen auch Hostname und Proxy-Kopfzeilen. */
function allowed(req){
  const h=req.headers;if(!LOOP.test(req.socket.remoteAddress||'')||!HOSTS.test(h.host||''))return false;
  if(h['x-forwarded-for']||h['x-forwarded-host']||h['x-real-ip']||h.forwarded||h['cf-connecting-ip'])return false;
  if(h.origin&&h.origin!=='http://'+h.host)return false;return h['sec-fetch-site']!=='cross-site'||req.method==='GET'&&h['sec-fetch-mode']==='navigate';
}
const send=(res,code,data)=>{res.writeHead(code,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(data));};
async function body(req){
  if(!/^application\/json/i.test(req.headers['content-type']||''))throw Object.assign(new Error('Ungültige Anfrage.'),{status:400});
  const parts=[];let size=0;for await(const c of req){size+=c.length;if(size>MAX)throw Object.assign(new Error('Das Bild ist zu groß.'),{status:413});parts.push(c);}
  try{return JSON.parse(Buffer.concat(parts).toString('utf8'))||{};}catch{throw Object.assign(new Error('Ungültige Anfrage.'),{status:400});}
}
const list=()=>({people:people.roster(),min:people.MIN});
async function serve(req,res,pathname){
  if(!allowed(req)){res.writeHead(403,{'Content-Type':'text/plain; charset=utf-8'});return res.end('Diese Seite geht nur auf dem PC, auf dem der Server läuft. Öffne sie dort über localhost.');}
  if(req.method==='GET'&&pathname==='/fotos'){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Frame-Options':'DENY','Referrer-Policy':'no-referrer'});return res.end(fs.readFileSync(PAGE));}
  if(req.method==='GET'&&pathname==='/fotos/liste')return send(res,200,list());
  const image=req.method==='GET'&&pathname.match(/^\/fotos\/bild\/(who-[0-9a-f]+)$/);
  if(image){
    const p=people.photoOf(image[1]),got=p&&await photos.get(p.photo).catch(()=>null),m=got?.src?.match(/^data:([^;]+);base64,(.*)$/s);if(p?.photo.link)photos.forget(p.photo);
    if(!m)return send(res,404,{error:'Kein Bild.'});res.writeHead(200,{'Content-Type':m[1],'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});return res.end(Buffer.from(m[2],'base64'));
  }
  if(req.method!=='POST')return send(res,404,{error:'Nicht gefunden.'});
  const b=await body(req);
  if(pathname==='/fotos/link')await people.saveLink(b.name,b.link);
  else if(pathname==='/fotos/datei')people.saveImage(b.name,b.data);
  else if(pathname==='/fotos/weg')people.remove(b.id);
  else if(pathname==='/fotos/neu')people.add(b.names,b.hint);
  else return send(res,404,{error:'Nicht gefunden.'});
  return send(res,200,list());
}
module.exports={serve,allowed};
