'use strict';
// Self-contained canvas map renderer, no location requests or third-party JS.
const GeoMap=(()=>{
  const bounds={germany:[4,17,46,57],europe:[-33,43,32,73],world:[-180,180,-85,85]};
  let geometryPromise,relief;
  function terrain(){
    if(!relief){
      relief=new Image();
      relief.src='/media/relief-50m.webp';
    }
    return relief;
  }
  const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
  function decode(topology){
    const {scale,translate}=topology.transform;
    const arcs=topology.arcs.map(a=>{let x=0,y=0;return a.map(([dx,dy])=>{x+=dx;y+=dy;return [x*scale[0]+translate[0],y*scale[1]+translate[1]]});});
    const ring=indexes=>indexes.flatMap((id,i)=>{const a=id<0?[...arcs[~id]].reverse():arcs[id];return i?a.slice(1):a;});
    return topology.objects.countries.geometries.flatMap(g=>(g.type==='Polygon'?[g.arcs]:g.arcs).map(poly=>Object.assign(poly.map(ring),{country:g.properties?.name||g.id})));
  }
  function getGeometry(){
    if(!geometryPromise)geometryPromise=Promise.all([
      fetch('/media/countries-50m.json').then(r=>r.ok?r.json():Promise.reject()).catch(()=>fetch('/media/world-110m.json').then(r=>r.json())),
      fetch('/media/rivers-50m.json').then(r=>r.json()).catch(()=>[])
    ]).then(([data,lines])=>{
      const countries=new Map(),rivers=new Path2D();
      for(const polygon of decode(data)){
        if(!countries.has(polygon.country))countries.set(polygon.country,new Path2D());
        const path=countries.get(polygon.country);
        for(const ring of polygon){
          // Keep the vertices continuous across ±180°, then draw the other half on the opposite edge.
          let previous=ring[0][0],wrap=0;
          const points=ring.map(([lon,lat])=>{
            if(lat>-89){
              while(lon-previous>180)lon-=360;
              while(lon-previous< -180)lon+=360;
            }
            previous=lon;
            if(lon>180)wrap=-360;
            if(lon< -180)wrap=360;
            return [lon,-lat];
          });
          for(const shift of wrap?[0,wrap]:[0]){
            points.forEach(([x,y],i)=>i?path.lineTo(x+shift,y):path.moveTo(x+shift,y));path.closePath();
          }
        }
      }
      for(const points of lines)points.forEach(([x,y],i)=>i?rivers.lineTo(x,-y):rivers.moveTo(x,-y));
      return {countries,rivers};
    }).catch(e=>{geometryPromise=null;throw e;});
    return geometryPromise;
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
      dpr=Math.min(window.devicePixelRatio||1,2);canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);scale=fit();constrain();draw();
    }
    const atlas=document.createElement('canvas'),g=atlas.getContext('2d');
    let cached='',dpr=1;
    const origin=()=>({lon:(west+east)/2,lat:(south+north)/2});
    const fit=()=>Math.max(.01,Math.min(W/((east-west)*stretch),H/(north-south))*zoom);
    function paintAtlas(){
      const signature=[W,H,center.lon,center.lat,scale,!!geometry,failed,dpr].join('/');
      if(cached===signature)return;
      cached=signature;atlas.width=canvas.width;atlas.height=canvas.height;
      g.setTransform(dpr,0,0,dpr,0,0);
      const sea=g.createLinearGradient(0,0,W,H);
      sea.addColorStop(0,'#114968');sea.addColorStop(.55,'#082c4e');sea.addColorStop(1,'#051632');
      g.fillStyle=sea;g.fillRect(0,0,W,H);
      if(!geometry){
        g.fillStyle='#b8c5d5';g.textAlign='center';g.font='600 13px system-ui';g.fillText(failed?'Karte konnte nicht geladen werden.':'Karte wird geladen …',W/2,H/2);return;
      }
      const [x,y]=project({lon:0,lat:0});
      g.save();g.translate(x,y);g.scale(scale*stretch,scale);g.lineJoin='round';
      const factor=scale*Math.sqrt(stretch);
      g.lineWidth=1/factor;
      const tones=['#357f81','#357789','#407e89','#418988','#368198','#448e96'];
      let k=0;
      for(const [name,path] of geometry.countries){
        const local=region==='germany'&&name==='Germany';
        g.fillStyle=local?'#269a91':tones[(k++*7)%tones.length];
        g.strokeStyle='#99cece';g.fill(path,'evenodd');g.stroke(path);
      }
      const reliefMap=terrain();
      if(reliefMap.complete&&reliefMap.naturalWidth){
        g.save();
        g.globalCompositeOperation='overlay';
        g.globalAlpha=.88;
        g.drawImage(reliefMap,-180,-90,360,180);
        g.restore();
      }
      g.strokeStyle='#50d3f0ac';g.lineWidth=(region==='germany'?1.5:.68)/factor;g.stroke(geometry.rivers);
      if(region==='germany'){
        const border=geometry.countries.get('Germany');
        if(border){
          g.strokeStyle='#09353d';g.lineWidth=4.5/factor;g.stroke(border);
          g.shadowColor='#bbcdaf';g.shadowBlur=6;g.strokeStyle='#bbcdaf';g.lineWidth=2/factor;g.stroke(border);
        }
      }
      g.restore();
      const step=region==='germany'?2:region==='europe'?10:30;
      g.lineWidth=.6;g.strokeStyle='#a1eaff40';g.beginPath();
      for(let lon=-180;lon<=180;lon+=step){const [x]=project({lon,lat:0});g.moveTo(x,0);g.lineTo(x,H)}
      for(let lat=-90;lat<=90;lat+=step){const [,y]=project({lon:0,lat});g.moveTo(0,y);g.lineTo(W,y)}
      g.stroke();
      const [x0,y0]=project({lon:west,lat:north}),[x1,y1]=project({lon:east,lat:south});
      const shade=g.createLinearGradient(0,0,W,0);
      for(const [x,opacity] of [[0,'b0'],[x0-24,'66'],[x0,'22'],[x1,'22'],[x1+24,'66'],[W,'b0']]){
        shade.addColorStop(clamp(x/W,0,1),'#03112b'+opacity);
      }
      g.fillStyle=shade;g.fillRect(0,0,W,H);
      g.strokeStyle='#d3ffff40';g.setLineDash([3,5]);g.strokeRect(x0,y0,x1-x0,y1-y0);g.setLineDash([]);
      if(region==='germany'){
        g.textAlign='center';g.fillStyle='#c2dfefb0';g.font='700 10px Montserrat';g.letterSpacing='2px';
        for(const [name,lon,lat] of [['NORDSEE',6,55],['OSTSEE',13.5,55.55],['POLEN',18,52],['FRANKREICH',3,48],['TSCHECHIEN',15.8,49.5],['SCHWEIZ',8,46.6],['ÖSTERREICH',14,47.3]]){
          const [x,y]=project({lon,lat});if(x>48&&x<W-48&&y>16&&y<H-14)g.fillText(name,x,y);
        }
      }
      // Light textile grain, keeping all landmarks and boundaries legible.
      if(globalThis.director?.felt){
        g.save();g.globalCompositeOperation='overlay';g.globalAlpha=.22;g.scale(.48,.48);
        g.fillStyle=g.createPattern(globalThis.director.felt,'repeat');g.fillRect(0,0,W/.48,H/.48);g.restore();
      }
      g.save();g.translate(34,42);g.strokeStyle='#bbcdafab';g.fillStyle='#bbcdaf';g.font='800 11px Montserrat';g.textAlign='center';g.fillText('N',0,-20);
      g.beginPath();g.arc(0,0,14,0,2*Math.PI);g.stroke();
      for(let i=0;i<4;i++){g.rotate(Math.PI/2);g.beginPath();g.moveTo(0,-18);g.lineTo(4,0);g.lineTo(-4,0);g.closePath();g.fillStyle=i===3?'#bbcdaf':'#efffffaa';g.fill()}g.restore();
    }
    function draw(){
      if(dead)return;scale=fit();paintAtlas();ctx.drawImage(atlas,0,0,W,H);ctx.save();
      const focus=actual||marker;
      if(focus&&geometry){
        ctx.save();ctx.resetTransform();
        const match=[...geometry.countries.values()].find(path=>ctx.isPointInPath(path,focus.lon,-focus.lat,'evenodd'));
        ctx.restore();
        if(match){
          const [x,y]=project({lon:0,lat:0});
          ctx.save();ctx.translate(x,y);ctx.scale(scale*stretch,scale);
          ctx.fillStyle=actual?'#ffffff55':'#5affdf38';ctx.fill(match,'evenodd');
          ctx.strokeStyle=actual?'#ffffff':'#befff6';ctx.lineWidth=1.9/(scale*Math.sqrt(stretch));ctx.stroke(match);ctx.restore();
        }
      }
      if(showRoutes&&actual){
        for(const e of entries){if(!e.point)continue;ctx.strokeStyle=e.color;ctx.lineWidth=2;ctx.setLineDash([6,5]);ctx.beginPath();let last=null;for(const p of route(e.point,actual)){const [x,y]=project(p);if(last===null||Math.abs(last-p.lon)>180)ctx.moveTo(x,y);else ctx.lineTo(x,y);last=p.lon;}ctx.stroke();ctx.setLineDash([]);}
      }
      function pin(p,color,label,target=false){
        if(!p)return;
        const [x,y]=project(p),side=target?0:label==='Gegner'?1:-1;
        const dir=y<39?1:-1;
        const tx=clamp(x+side*11,8,W-8),ty=y+dir*(target?23:18);
        ctx.save();
        ctx.beginPath();ctx.arc(x,y,3.8,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();
        ctx.lineWidth=1.5;ctx.strokeStyle='#211c30';ctx.stroke();
        ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(tx,ty);ctx.strokeStyle='#151727';ctx.lineWidth=3.6;ctx.stroke();
        ctx.strokeStyle='#f9eae1';ctx.lineWidth=1.45;ctx.stroke();
        const radius=target?9:7;
        ctx.shadowBlur=4;ctx.shadowOffsetY=3;ctx.shadowColor='#180d26ac';
        ctx.beginPath();ctx.arc(tx,ty,radius,0,2*Math.PI);ctx.fillStyle=color;ctx.fill();ctx.strokeStyle='#372536';ctx.stroke();
        ctx.shadowColor='transparent';
        ctx.beginPath();ctx.arc(tx-2,ty-2,2,0,2*Math.PI);ctx.fillStyle='#fffeee';ctx.fill();
        if(label&&W>260){
          ctx.font='bold 11px Montserrat';
          const width=ctx.measureText(label).width+18;
          const left=clamp(tx+(side<0?-width-10:side>0?10:-width/2),3,W-width-3);
          const top=clamp(ty-10+(target?dir*22:0),3,H-23);
          ctx.fillStyle='#28213bf5';ctx.beginPath();ctx.roundRect(left,top,width,20,5);ctx.fill();
          ctx.strokeStyle=color;ctx.lineWidth=.85;ctx.setLineDash([3,3]);ctx.stroke();
          ctx.textAlign='center';ctx.fillStyle=color;ctx.fillText(label,left+width/2,top+14);
        }
        ctx.restore();
      }
      if(marker)pin(marker,'#ffaf75','Dein Pin');
      entries.forEach(e=>pin(e.point,e.color,e.label));if(actual)pin(actual,'#ffffff','ZIEL',true);
      ctx.restore();
    }
    function constrain(){
      const halfLon=W/(2*scale*stretch),halfLat=H/(2*scale);
      center.lon=halfLon*2>=east-west?(west+east)/2:clamp(center.lon,west+halfLon,east-halfLon);
      center.lat=halfLat*2>=north-south?(south+north)/2:clamp(center.lat,south+halfLat,north-halfLat);
    }
    function changeZoom(factor,around){
      const before=around?invert(around[0],around[1]):null;zoom=clamp(zoom*factor,1,region==='world'?20:10);scale=fit();
      if(before){const after=invert(around[0],around[1]);center.lon+=before.lon-after.lon;center.lat+=before.lat-after.lat;}
      constrain();draw();
    }
    function local(e){const r=canvas.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
    function choose(x,y){if(options.locked||!geometry)return;const p=invert(x,y);if(!inBounds(p)){if(status)status.textContent='Pin innerhalb des markierten Gebiets setzen';return;}if(status)status.textContent='Natural Earth · Offline-Karte';marker={lat:Math.round(p.lat*10000)/10000,lon:Math.round(p.lon*10000)/10000};draw();options.onPick?.(marker);}
    function nearPin(x,y){
      if(!marker||options.locked)return false;
      const [px,py]=project(marker);
      return Math.hypot(px-x,py-y)<13||Math.hypot(clamp(px-11,8,W-8)-x,py+(py<39?18:-18)-y)<12;
    }
    canvas.addEventListener('pointerdown',e=>{if(e.button!==undefined&&e.button!==0)return;const [x,y]=local(e);const pin=marker&&project(marker);drag={x,y,center:{...center},moved:false,pin:nearPin(x,y),anchor:pin};canvas.setPointerCapture?.(e.pointerId);});
    canvas.addEventListener('pointermove',e=>{const [x,y]=local(e);if(!drag){canvas.style.cursor=nearPin(x,y)?'grab':inBounds(invert(x,y))?'crosshair':'not-allowed';return;}if(Math.hypot(x-drag.x,y-drag.y)>6)drag.moved=true;if(drag.moved&&drag.pin){choose(drag.anchor[0]+x-drag.x,drag.anchor[1]+y-drag.y);return}if(drag.moved&&zoom>1){center.lon=drag.center.lon-(x-drag.x)/(scale*stretch);center.lat=drag.center.lat+(y-drag.y)/scale;constrain();draw();}});
    canvas.addEventListener('pointerup',e=>{if(drag&&!drag.moved&&!drag.pin)choose(...local(e));drag=null;});
    canvas.addEventListener('pointercancel',()=>{drag=null;});
    canvas.addEventListener('wheel',e=>{e.preventDefault();changeZoom(e.deltaY<0?1.27:1/1.27,local(e));},{passive:false});
    canvas.addEventListener('keydown',e=>{const movement={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];if(movement){e.preventDefault();if(!geometry||options.locked)return;const p=marker||center,step=(east-west)/120/zoom;marker={lon:clamp(p.lon+movement[0]*step,west,east),lat:clamp(p.lat+movement[1]*step,south,north)};draw();options.onPick?.(marker);}else if(e.key==='+'||e.key==='='){e.preventDefault();changeZoom(1.5);}else if(e.key==='-'){e.preventDefault();changeZoom(1/1.5);}else if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!marker)choose(W/2,H/2);}});
    for(const button of canvas.parentElement.querySelectorAll('[data-map-zoom]'))button.onclick=()=>{const v=button.dataset.mapZoom;if(v==='reset'){zoom=1;center=origin();draw()}else changeZoom(v==='in'?1.5:1/1.5);};
    const observer=typeof ResizeObserver==='function'?new ResizeObserver(size):null;observer?.observe(canvas);size();
    terrain().decode().then(()=>{if(!dead){cached='';draw()}}).catch(()=>{});
    getGeometry().then(g=>{if(dead)return;geometry=g;if(status)status.textContent='Natural Earth · Offline-Karte';draw();}).catch(()=>{if(dead)return;failed=true;if(status)status.textContent='Karte nicht verfügbar. Lade die Seite neu.';draw();});
    return {setEntries(v){entries=v;draw();},reveal(p){
      actual=p;showRoutes=true;
      const all=[p,...entries.map(e=>e.point).filter(Boolean)];
      const lons=all.map(p=>p.lon),lats=all.map(p=>p.lat);
      const dx=Math.max(...lons)-Math.min(...lons),dy=Math.max(...lats)-Math.min(...lats);
      zoom=1;
      zoom=clamp(Math.min(W*.68/(Math.max(dx,.01)*stretch),H*.55/Math.max(dy,.01))/fit(),1,region==='world'?9:2.6);
      center={lon:Math.min(...lons)+dx/2,lat:Math.min(...lats)+dy/2};scale=fit();constrain();draw();
    },destroy(){dead=true;observer?.disconnect();}};
  }
  return {mount,decode,bounds,route};
})();
