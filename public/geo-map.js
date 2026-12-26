'use strict';
// Self-contained canvas map renderer, no location requests or third-party JS.
const GeoMap=(()=>{
  const bounds={germany:[4,17,46,57],europe:[-33,43,32,73],world:[-180,180,-85,85]};
  let geometryPromise;
  const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
  function decode(topology){
    const {scale,translate}=topology.transform;
    const arcs=topology.arcs.map(a=>{let x=0,y=0;return a.map(([dx,dy])=>{x+=dx;y+=dy;return [x*scale[0]+translate[0],y*scale[1]+translate[1]]});});
    const ring=indexes=>indexes.flatMap((id,i)=>{const a=id<0?[...arcs[~id]].reverse():arcs[id];return i?a.slice(1):a;});
    return topology.objects.countries.geometries.flatMap(g=>(g.type==='Polygon'?[g.arcs]:g.arcs).map(poly=>poly.map(ring)));
  }
  function getGeometry(){
    return geometryPromise||(geometryPromise=fetch('/media/world-110m.json').then(r=>{if(!r.ok)throw Error('Karte nicht verfügbar');return r.json()}).then(decode).catch(e=>{geometryPromise=null;throw e;}));
  }
  const deg=n=>n*Math.PI/180;
  function route(a,b){
    const vec=p=>[Math.cos(deg(p.lat))*Math.cos(deg(p.lon)),Math.cos(deg(p.lat))*Math.sin(deg(p.lon)),Math.sin(deg(p.lat))];
    const u=vec(a),v=vec(b),d=Math.acos(clamp(u.reduce((s,x,i)=>s+x*v[i],0),-1,1)),sin=Math.sin(d);
    if(Math.abs(sin)<1e-8)return [a,b];
    return Array.from({length:41},(_,i)=>{const t=i/40,q=u.map((x,j)=>x*Math.sin((1-t)*d)/sin+v[j]*Math.sin(t*d)/sin);return{lat:Math.atan2(q[2],Math.hypot(q[0],q[1]))*180/Math.PI,lon:Math.atan2(q[1],q[0])*180/Math.PI};});
  }
  function mount(canvas,options){
    if(!canvas?.getContext)return null;
    const ctx=canvas.getContext('2d');if(!ctx)return null;
    const region=options.region,box=bounds[region]||bounds.world,[west,east,south,north]=box;
    const stretch=Math.cos(deg((north+south)/2));let center={lon:(west+east)/2,lat:(south+north)/2},zoom=1,marker=options.marker||null,entries=options.entries||[],actual=null,showRoutes=false,geometry=null,failed=false,dead=false,W=1,H=1,scale=1,drag=null;
    const project=p=>[W/2+(p.lon-center.lon)*scale*stretch,H/2-(p.lat-center.lat)*scale];
    const invert=(x,y)=>({lon:center.lon+(x-W/2)/(scale*stretch),lat:center.lat-(y-H/2)/scale});
    const inBounds=p=>p.lon>=west&&p.lon<=east&&p.lat>=south&&p.lat<=north;
    const status=canvas.parentElement.querySelector('.map-status');
    function size(){
      if(dead)return;const rect=canvas.getBoundingClientRect();W=Math.max(1,rect.width);H=Math.max(1,rect.height);
      const dpr=Math.min(window.devicePixelRatio||1,2);canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);draw();
    }
    function draw(){
      if(dead)return;scale=Math.min((W-14)/((east-west)*stretch),(H-14)/(north-south))*zoom;
      scale=Math.max(.01,scale);ctx.clearRect(0,0,W,H);ctx.fillStyle='#06101d';ctx.fillRect(0,0,W,H);
      const [x0,y0]=project({lon:west,lat:north}),[x1,y1]=project({lon:east,lat:south});
      ctx.save();ctx.beginPath();ctx.rect(x0,y0,x1-x0,y1-y0);ctx.clip();ctx.fillStyle='#0b2132';ctx.fillRect(x0,y0,x1-x0,y1-y0);
      const grid=region==='germany'?2:region==='europe'?10:30;
      ctx.strokeStyle='#38556b55';ctx.lineWidth=.7;ctx.beginPath();
      for(let x=Math.ceil(west/grid)*grid;x<=east;x+=grid){const [px]=project({lon:x,lat:0});ctx.moveTo(px,y0);ctx.lineTo(px,y1);}
      for(let y=Math.ceil(south/grid)*grid;y<=north;y+=grid){const [,py]=project({lon:0,lat:y});ctx.moveTo(x0,py);ctx.lineTo(x1,py);}
      ctx.stroke();
      if(geometry){
        ctx.fillStyle='#3e645f';ctx.strokeStyle='#94b6ad';ctx.lineWidth=zoom>2?.9:.55;
        for(const polygon of geometry){
          ctx.beginPath();
          for(const ring of polygon){ring.forEach(([lon,lat],i)=>{const [x,y]=project({lon,lat});i?ctx.lineTo(x,y):ctx.moveTo(x,y);});ctx.closePath();}
          ctx.fill('evenodd');ctx.stroke();
        }
      }else{
        ctx.fillStyle='#b8c5d5';ctx.textAlign='center';ctx.font='600 13px system-ui';ctx.fillText(failed?'Karte konnte nicht geladen werden.':'Karte wird geladen …',W/2,H/2);
      }
      if(showRoutes&&actual){
        for(const e of entries){if(!e.point)continue;ctx.strokeStyle=e.color;ctx.lineWidth=2;ctx.setLineDash([6,5]);ctx.beginPath();let last=null;for(const p of route(e.point,actual)){const [x,y]=project(p);if(last===null||Math.abs(last-p.lon)>180)ctx.moveTo(x,y);else ctx.lineTo(x,y);last=p.lon;}ctx.stroke();ctx.setLineDash([]);}
      }
      const pin=(p,color,label,target=false)=>{if(!p)return;const [x,y]=project(p);ctx.save();ctx.shadowColor=color;ctx.shadowBlur=15;ctx.strokeStyle='#111a23';ctx.lineWidth=2;ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,target?8:6.5,0,2*Math.PI);ctx.fill();ctx.stroke();ctx.shadowBlur=0;ctx.strokeStyle=color;ctx.beginPath();ctx.arc(x,y,target?13:10,0,2*Math.PI);ctx.stroke();if(label&&W>260){const width=Math.min(W-8,ctx.measureText(label).width+14);ctx.font='bold 11px system-ui';const tx=clamp(x-width/2,4,W-width-4),ty=clamp(y-34,4,H-22);ctx.fillStyle='#07101dee';ctx.fillRect(tx,ty,width,20);ctx.textAlign='center';ctx.fillStyle=color;ctx.fillText(label,tx+width/2,ty+14,width-4);}ctx.restore();};
      if(marker)pin(marker,'#e6fc71','Dein Pin');
      entries.forEach(e=>pin(e.point,e.color,e.label));if(actual)pin(actual,'#fff2a1','ZIEL',true);
      ctx.restore();
      // The reference frame is always visible, even before any player selects.
      ctx.strokeStyle='#4b6a7d';ctx.lineWidth=1;ctx.strokeRect(x0,y0,x1-x0,y1-y0);
    }
    function constrain(){
      const halfLon=W/(2*scale*stretch),halfLat=H/(2*scale);
      center.lon=halfLon*2>=east-west?(west+east)/2:clamp(center.lon,west+halfLon,east-halfLon);
      center.lat=halfLat*2>=north-south?(south+north)/2:clamp(center.lat,south+halfLat,north-halfLat);
    }
    function changeZoom(factor,around){
      const before=around?invert(around[0],around[1]):null;zoom=clamp(zoom*factor,1,region==='world'?12:8);draw();
      if(before){const after=invert(around[0],around[1]);center.lon+=before.lon-after.lon;center.lat+=before.lat-after.lat;}
      constrain();draw();
    }
    function local(e){const r=canvas.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
    function choose(x,y){if(options.locked||!geometry)return;const p=invert(x,y);if(!inBounds(p))return;marker={lat:Math.round(p.lat*10000)/10000,lon:Math.round(p.lon*10000)/10000};draw();options.onPick?.(marker);}
    canvas.addEventListener('pointerdown',e=>{if(e.button!==undefined&&e.button!==0)return;const [x,y]=local(e);drag={x,y,center:{...center},moved:false};canvas.setPointerCapture?.(e.pointerId);});
    canvas.addEventListener('pointermove',e=>{if(!drag)return;const [x,y]=local(e);if(Math.hypot(x-drag.x,y-drag.y)>6)drag.moved=true;if(drag.moved&&zoom>1){center.lon=drag.center.lon-(x-drag.x)/(scale*stretch);center.lat=drag.center.lat+(y-drag.y)/scale;constrain();draw();}});
    canvas.addEventListener('pointerup',e=>{if(drag&&!drag.moved)choose(...local(e));drag=null;});
    canvas.addEventListener('pointercancel',()=>{drag=null;});
    canvas.addEventListener('wheel',e=>{e.preventDefault();changeZoom(e.deltaY<0?1.27:1/1.27,local(e));},{passive:false});
    canvas.addEventListener('keydown',e=>{const movement={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];if(movement){e.preventDefault();if(!geometry||options.locked)return;const p=marker||center,step=(east-west)/120/zoom;marker={lon:clamp(p.lon+movement[0]*step,west,east),lat:clamp(p.lat+movement[1]*step,south,north)};draw();options.onPick?.(marker);}else if(e.key==='+'||e.key==='='){e.preventDefault();changeZoom(1.5);}else if(e.key==='-'){e.preventDefault();changeZoom(1/1.5);}else if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!marker)choose(W/2,H/2);}});
    for(const button of canvas.parentElement.querySelectorAll('[data-map-zoom]'))button.onclick=()=>{const v=button.dataset.mapZoom;if(v==='reset'){zoom=1;center={lon:(west+east)/2,lat:(south+north)/2};draw()}else changeZoom(v==='in'?1.5:1/1.5);};
    const observer=typeof ResizeObserver==='function'?new ResizeObserver(size):null;observer?.observe(canvas);size();
    getGeometry().then(g=>{if(dead)return;geometry=g;if(status)status.textContent='Natural Earth · Offline-Karte';draw();}).catch(()=>{if(dead)return;failed=true;if(status)status.textContent='Karte nicht verfügbar. Lade die Seite neu.';draw();});
    return {setEntries(v){entries=v;draw();},reveal(p){actual=p;showRoutes=true;draw();},destroy(){dead=true;observer?.disconnect();}};
  }
  return {mount,decode,bounds,route};
})();
