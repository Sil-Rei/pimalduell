/* Material und Bausteine der Bühne. Alles besteht aus Wolle, Filz und Pappe:
   ein einziger Shader, ein Texturstapel, und Geometrie, die beim Aufbau zu wenigen großen Netzen verschmilzt. */
import * as T from '../three.js';
/* Augenhöhe der Figuren in Ruhe. Die Matschkleckse sparen die Augen damit aus. */
export const FACE = 1.88;
export const KNIT = 0, FELT = 1, KRAFT = 2, CROCHET = 3, YARN = 4, CORR = 5, PLAIN = 6, PAPER = 7, FOIL = 8;
export const TAU = Math.PI * 2, { sin, cos, abs, max, min, sqrt, PI, floor } = Math;
export const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, k) => a + (b - a) * k;
export const smooth = (a, b, v) => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); };
/* Federnder Endspurt, wie ein Pappaufsteller, der hochklappt. */
export const spring = k => k <= 0 ? 0 : k >= 1 ? 1 : 1 - Math.exp(-6.2 * k) * cos(k * 13);
export function dice(seed) { let s = seed | 0 || 1; return () => { s = Math.imul(s ^ s >>> 15, 0x2c1b3c6d) + 0x9e3779b9 | 0; let t = Math.imul(s ^ s >>> 12, 0x297a2d39); return ((t ^ t >>> 15) >>> 0) / 4294967296; }; }

// ---------- Texturen ----------
const N = 256;
function layer(height, tone) {
  const h = new Float32Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) h[y * N + x] = height(x / N, y / N);
  return { h, tone };
}
function noiseField(seed, strokes, length, dirs) {
  const r = dice(seed), f = new Float32Array(N * N);
  for (let i = 0; i < strokes; i++) {
    let x = r() * N, y = r() * N, a = dirs ? dirs(r) : r() * TAU; const v = r() * .9 + .1, n = length * (.5 + r()), bend = (r() - .5) * .16;
    for (let k = 0; k < n; k++) { const p = (floor(y) & 255) * N + (floor(x) & 255); f[p] = max(f[p], v * sin(PI * k / n)); x += cos(a); y += sin(a); a += bend; }
  }
  return f;
}
function legs(u, v) {
  // Eine rechte Masche ist ein V aus zwei Fäden, die Reihe darüber liegt obenauf.
  let best = 0;
  for (let row = -1; row <= 1; row++) for (const s of [-1, 1]) {
    const x = (u - .5) * s - .245, y = v - .5 - row * 1, c = cos(.46), z = sin(.46), a = (x * c - y * z * .72) / .235, b = (x * z + y * c * .9) / .74, d = a * a + b * b;
    if (d < 1) best = max(best, sqrt(1 - d) * (.9 + .1 * sin((a * 1.5 + b * 9) * 3.1)) + (y + .5) * .035);
  }
  return best;
}
export function makeWool(anisotropy = 4) {
  const fuzz = noiseField(5, 2600, 26), fibre = noiseField(9, 900, 44, r => (r() - .5) * .5), at = (f, u, v) => f[(floor(v * N) & 255) * N + (floor(u * N) & 255)], fr = v => v - floor(v), q = dice(31), crease = Array.from({ length: 78 }, q);
  const layers = [
    layer((u, v) => legs(fr(u * 4), fr(v * 4)) * .94 + at(fuzz, u, v) * .06, h => .5 + .56 * Math.pow(h, .62)),
    layer((u, v) => at(fuzz, u, v), h => .84 + .2 * h),
    layer((u, v) => .5 + .2 * sin(v * TAU * 16) + .24 * at(fibre, u, v), h => .87 + .2 * h),
    layer((u, v) => { const row = floor(v * 4), x = fr(u * 4 + (row & 1) * .5) - .5, y = fr(v * 4) - .5, d = x * x * 4.1 + y * y * 5.4; return d < 1 ? sqrt(1 - d) * (.88 + .12 * sin((x * 1.2 + y) * 34)) : 0; }, h => .52 + .52 * Math.pow(h, .6)),
    layer((u, v) => { const x = fr(u * 5) - .5, r = sqrt(max(0, 1 - x * x * 4)); return r * (.72 + .28 * sin((v * 12 + x * 1.1) * TAU)); }, h => .5 + .56 * Math.pow(h, .7)),
    layer((u, v) => { const wave = .5 + .36 * sin(u * TAU * 5), d = abs(fr(v) - wave); return max(smooth(.13, .04, d), smooth(.1, .03, min(v, 1 - v))); }, h => .42 + .62 * h),
    layer(() => 1, () => 1),
    layer((u, v) => at(fuzz, u * 1, v) * .4 + .3, h => .93 + .1 * h),
    // Zerknitterte Alufolie: lauter flache Facetten
    layer((u, v) => { let a = 9, b = 9, n = 0; for (let i = 0; i < 26; i++) { let x = abs(u - crease[i * 3]), y = abs(v - crease[i * 3 + 1]); x = min(x, 1 - x); y = min(y, 1 - y); const d = x * x + y * y; if (d < a) { b = a; a = d; n = i; } else if (d < b) b = d; } return clamp(.5 + (sqrt(b) - sqrt(a)) * 1.6 * (crease[n * 3 + 2] - .3)); }, h => .86 + .14 * h),
  ];
  const data = new Uint8Array(N * N * 4 * layers.length);
  layers.forEach(({ h, tone }, l) => {
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const p = (l * N * N + y * N + x) * 4, v = h[y * N + x], gx = (h[y * N + (x + 1 & 255)] - h[y * N + (x - 1 & 255)]) * N / 2, gy = (h[(y + 1 & 255) * N + x] - h[(y - 1 & 255) * N + x]) * N / 2;
      data[p] = clamp(tone(v) / 1.12) * 255; data[p + 1] = clamp(.5 + gx / 96) * 255; data[p + 2] = clamp(.5 + gy / 96) * 255; data[p + 3] = v * 255;
    }
  });
  const t = new T.DataArrayTexture(data, N, N, layers.length); t.wrapS = t.wrapT = 1000; t.magFilter = 1006; t.minFilter = 1008; t.generateMipmaps = true; t.anisotropy = anisotropy; t.needsUpdate = true; return t;
}

// ---------- Shader ----------
export const BONES = 20;
/* Gemeinsame Lichtwerte: Ein Objekt für alle Materialien, also ein Wert pro Bild. */
export const light = {
  uTime: { value: 0 }, uEarth: { value: 1 }, uKeyDir: { value: new T.Vector3(-.42, .78, .62).normalize() }, uKey: { value: new T.Vector3(.94, .86, .75) }, uSky: { value: new T.Vector3(.14, .155, .23) }, uGround: { value: new T.Vector3(.12, .08, .075) },
  uSpot: { value: new T.Vector3(.35, .35, .35) }, uSpotX: { value: new T.Vector3(-4.3, 0, 4.3) }, uBack: { value: new T.Vector3(.2, .3, .5) }, uHouse: { value: 1 }, uFog: { value: new T.Vector3(.06, .065, .105) }, uFlash: { value: new T.Vector2(0, 0) }, uChase: { value: 1 },
  // Gegenlicht von hinten links und rechts, vier fahrende Scheinwerfer, Discokugel
  uDirA: { value: new T.Vector3(-.66, .4, -.62).normalize() }, uDirB: { value: new T.Vector3(.66, .4, -.62).normalize() }, uRimA: { value: new T.Vector3(1.1, .36, .16) }, uRimB: { value: new T.Vector3(.14, .48, 1.15) },
  uBeamP: { value: [0, 1, 2, 3].map(() => new T.Vector3(0, 10, 0)) }, uBeamD: { value: [0, 1, 2, 3].map(() => new T.Vector3(0, -1, 0)) }, uBeamC: { value: [0, 1, 2, 3].map(() => new T.Vector3()) }, uDisco: { value: 0 }, uBall: { value: new T.Vector3(-6.3, 8, -3.2) },
  uFlip: { value: 1 }, uMirror: { value: null }, uView: { value: new T.Vector2(1, 1) }, uShine: { value: 1 }, uDrape: { value: new T.Vector3(.5, .03, .03) }, uFloorA: { value: null }, uFloorB: { value: null }, uWipe: { value: new T.Vector3(99, -1, 0) },
  // Stromausfall im Studio (0 bis 1), dazu Blaulicht von links und rechts
  uGloom: { value: new T.Vector3(0, 0, 0) }, uLamp: { value: [0, 0, 1, 0] }, uPit: { value: [0, 0, 0, 0] },   // Lichtfleck im Dunkeln: x, z, Radius, Stärke. Loch im Boden: x, z, halbe Breite, halbe Tiefe
  uWool: { value: null }, uShadow: { value: null }, uShadowM: { value: new T.Matrix4() },
};
const VERT = /* glsl */`
attribute vec4 a_tone; attribute vec4 a_skin; attribute float a_w;
varying vec3 vW; varying vec3 vN; varying vec2 vUv; varying vec4 vTone; flat varying float vLayer; flat varying float vSlot;
uniform float uTime,uFlip;
#ifdef FUR
uniform float uShell;
#endif
#ifdef MUD
varying vec4 vO;
#endif
#ifdef RIG
uniform mat4 bones[${BONES}];
#endif
//CROWD
void main(){
 vec3 p=position,n=normal; vUv=uv; vTone=a_tone; vLayer=a_skin.z; vSlot=a_skin.w;
#ifdef MUD
 vO=vec4(position,step(8.5,a_skin.x)*(1.-step(10.5,a_skin.x))+step(14.5,a_skin.x)*(1.-step(17.5,a_skin.x)));
#endif
#ifdef CROWD
 guest(p,n);
 vec4 w=vec4(p,1.);
#else
#ifdef RIG
 mat4 m=bones[int(a_skin.x+.5)]; if(a_w>.001)m=m*(1.-a_w)+bones[int(a_skin.y+.5)]*a_w;
 p=(m*vec4(p,1.)).xyz; n=mat3(m)*n;
#endif
 #ifdef USE_INSTANCING
 p=(instanceMatrix*vec4(p,1.)).xyz; n=mat3(instanceMatrix)*n;
 #ifdef USE_INSTANCING_COLOR
 vTone.rgb*=sqrt(instanceColor.rgb);
 #endif
 #endif
 vec4 w=modelMatrix*vec4(p,1.); n=mat3(modelMatrix)*n;
#endif
#ifdef FUR
 w.xyz+=normalize(n)*uShell*.042; w.y-=uShell*uShell*.012;
#endif
 vW=w.xyz; vN=n; w.y*=uFlip; gl_Position=projectionMatrix*viewMatrix*w;
#ifdef FUR
 if(a_skin.x>8.5&&a_skin.x<17.5&&abs(a_skin.x-13.5)>1.)gl_Position=vec4(2.,2.,2.,1.);
#endif
}`;
const FRAG = /* glsl */`
uniform sampler2DArray uWool; uniform highp sampler2DShadow uShadow; uniform mat4 uShadowM;
uniform vec3 uKeyDir,uKey,uSky,uGround,uSpot,uSpotX,uBack,uFog,uDirA,uDirB,uRimA,uRimB,uBall,uDrape; uniform vec3 uBeamP[4],uBeamD[4],uBeamC[4]; uniform vec3 uGloom; uniform vec4 uLamp; uniform vec2 uFlash; uniform float uTime,uHouse,uChase,uDisco;
#ifdef PRINT
uniform sampler2D uMap;
#endif
#ifdef CROWD
uniform sampler2D uSigns;
#endif
#ifdef GLOSS
uniform sampler2D uMirror,uFloorA,uFloorB; uniform vec2 uView; uniform vec3 uWipe; uniform float uShine; uniform vec4 uPit;
#endif
#ifdef MUD
uniform float uMud; varying vec4 vO;
#endif
varying vec3 vW; varying vec3 vN; varying vec2 vUv; varying vec4 vTone; flat varying float vLayer; flat varying float vSlot;
#ifdef FUR
uniform float uShell;
#endif
const float RELIEF[9]=float[9](.024,.004,.0032,.028,.02,.016,0.,.002,.03);
const float FUZZ[9]=float[9](.62,.5,.1,.5,.7,.06,0.,.12,0.);
/* Was sich in Folie und Lack spiegelt: Deckenlampen, links warmes, rechts kaltes Licht. */
vec3 studio(vec3 r){ float up=smoothstep(-.25,.6,r.y); vec3 c=mix(uGround*.35,uBack*.9+uSky*.5,up);
 c+=vec3(1.7,1.4,.95)*smoothstep(.55,.95,sin(r.x*11.+r.y*3.)*sin(r.z*9.+1.))*up*1.5; c+=uRimA*smoothstep(.35,.95,-r.x)*.55+uRimB*smoothstep(.35,.95,r.x)*.55; return c; }
/* Naturgefärbte Wolle: Rot wird Terrakotta, Blau wird Jeans, Gelb wird Senf. Je greller, desto stärker. */
uniform float uEarth;
vec3 earth(vec3 c,float k){ float hi=max(c.r,max(c.g,c.b)),s=(hi-min(c.r,min(c.g,c.b)))/(hi+1e-4),l=dot(c,vec3(.3,.55,.15)); c=mix(vec3(l),c,1.-.2*s*k); float w=smoothstep(0.,.45,(c.r-c.b)/(hi+1e-4)); return c*mix(vec3(1.),vec3(1.,1.,mix(1.,.86,w*s)),k)*(1.-.2*s*k); }
void main(){
 int L=int(vLayer+.5); vec4 t=texture(uWool,vec3(vUv,vLayer)); vec3 N=normalize(vN),V=normalize(cameraPosition-vW);
 if(!gl_FrontFacing)N=-N;
 float cover=1.;
#ifdef FUR
 if(L!=0&&L!=4)discard; { vec2 q=vUv*17.+(texture(uWool,vec3(vUv*.8,1.)).gb-.5)*uShell*7.,ci=floor(q); float hr=fract(sin(dot(ci,vec2(12.9898,78.233)))*43758.5453); vec2 f=fract(q)-.5; float left=hr-uShell; if(hr<.3||left<0.)discard; cover=smoothstep(.5,.2,length(f)/(.3+left*.9))*.8; if(cover<.1)discard; }
#endif
 vec3 alb=vTone.rgb;
#ifdef GLOSS
 float edge=0.; if(vSlot==251.){ if(uPit.z>.01){ vec2 q=(vW.xz-uPit.xy)/uPit.zw; float w=atan(q.y,q.x); if(length(q)<1.+.05*sin(w*3.+1.)+.035*sin(w*7.))discard; } vec2 fu=vec2(vW.x,-vW.z)/18.5+.5; float wob=.25*sin(vW.x*3.)+.18*sin(vW.x*7.+vW.z*5.); float k1=uWipe.x-vW.z+wob,k2=uWipe.y-length(vW.xz-vec2(0.,-.75))+wob; float k=max(k1,k2); alb=mix(texture2D(uFloorA,fu).rgb,texture2D(uFloorB,fu).rgb,smoothstep(-.05,.05,k)); edge=exp(-abs(k)*5.)*uWipe.z; }
#endif
#ifdef PRINT
 vec4 ink=texture2D(uMap,vUv); if(ink.a<.35)discard; alb=ink.rgb;
#endif
#ifdef CROWD
 if(L==15){alb=texture2D(uSigns,vUv).rgb;L=6;t=vec4(.893);}
#endif
 alb*=alb; if(vSlot==250.)alb*=uBack; if(vSlot==252.)alb=mix(alb,uDrape,step(alb.g*3.,alb.r));
#ifdef PRINT
 alb=earth(alb,uEarth*.95);
#else
 alb=earth(alb,uEarth);
#endif
 float glow=vTone.a,wet=0.;
#ifdef MUD
 // Matsch auf der Figur: Kleckse, die mit uMud wachsen. Gesichtszüge bleiben sauber, um die Augen ist frei gewischt.
 if(uMud>.004&&vO.w<.5){ vec3 q=vO.xyz*4.6; float n=sin(q.x*1.3+sin(q.y*1.2)*1.4)*.5+sin(q.y*1.7+q.z*1.9+1.)*.4+sin(q.z*2.3-q.x*1.6+q.y*.6)*.35+(t.a-.5)*.5-vO.y*.14*(1.-uMud); wet=smoothstep(0.,.16,n+mix(-1.25,.8,uMud)); if(vO.z>.2)wet*=smoothstep(.17,.215,length(vec2(abs(vO.x)-.235,(vO.y-FACE_Y)*.9))); alb=mix(alb,vec3(.12,.052,.021)*(.7+.6*t.a),wet*.97); }
#endif
#ifndef PRINT
 alb*=t.r*1.12;
#ifndef FLAT
 if(L!=6){
  vec3 dx=dFdx(vW),dy=dFdy(vW); vec2 ux=dFdx(vUv),uy=dFdy(vUv); vec3 r1=cross(dy,N),r2=cross(N,dx); float det=dot(dx,r1); vec2 g=(t.gb-.5)*96.*RELIEF[L];
  N=normalize(abs(det)*N-sign(det)*(dot(g,ux)*r1+dot(g,uy)*r2)*1.);
 }
#endif
#endif
#ifdef FUR
 alb*=1.1+uShell*.9;
#endif
 float nl=dot(N,uKeyDir),d=clamp((nl+.22)/1.22,0.,1.),sh=1.;
#ifdef SHADOW
 vec4 sp=uShadowM*vec4(vW+normalize(vN)*.05,1.);
 if(sp.x>.01&&sp.x<.99&&sp.y>.01&&sp.y<.99&&sp.z<1.){ vec2 e=vec2(1.3/1024.,0.); float z=sp.z-.0016;
  sh=(texture(uShadow,vec3(sp.xy+e.xx*.8,z))+texture(uShadow,vec3(sp.xy-e.xx*.8,z)))*.5; }
#endif
 // Die Bühne steht im Licht, der Saal liegt im Halbdunkel
 float stage=smoothstep(10.6,7.2,length(vW.xz-vec2(0.,.6))),low=.5+.5*smoothstep(-.35,1.3,vW.y);
 vec3 h=mix(uGround,uSky,N.y*.5+.5)*low;
 vec3 from=abs(vec3(vW.x)-uSpotX-vec3(vW.z*-.05)); vec3 pool=smoothstep(vec3(2.5),vec3(.9),from)*uSpot*smoothstep(-4.2,-1.4,vW.z);
 float beam=dot(pool,vec3(1.));
 vec3 lit=h*uHouse*mix(1.1,1.,stage)+uKey*d*mix(.2*uHouse,sh*(.42+.2*uHouse),stage)+vec3(.7,.63,.53)*beam*d*sh+vec3(.42,.39,.36)*stage*uHouse*(.25+.75*clamp(dot(N,vec3(.06,.2,.978)),0.,1.))+vec3(.34,.29,.27)*uHouse*(1.-stage)*(.2+.8*clamp(dot(N,normalize(vec3(-vW.x,3.,4.-vW.z))),0.,1.))*smoothstep(26.,13.,length(vW.xz));
 float a=clamp(dot(N,uDirA)*.85+.15,0.,1.),b=clamp(dot(N,uDirB)*.85+.15,0.,1.); vec3 kick=(uRimA*a*a+uRimB*b*b); kick=mix(vec3(dot(kick,vec3(.4,.45,.15))),kick,1.-.22*uEarth)*(1.-.22*uEarth);
 lit+=kick*.62;
 for(int i=0;i<4;i++){ vec3 q=vW-uBeamP[i]; float along=dot(q,uBeamD[i]),r=sqrt(max(0.,dot(q,q)-along*along)); lit+=uBeamC[i]*smoothstep(1.,.62,r/(along*.105+.12))*max(.2,-dot(N,uBeamD[i])); }
 if(uDisco>.01){ vec3 q=vW-uBall; q/=length(q); float w=uTime*.22; q.xz=mat2(cos(w),sin(w),-sin(w),cos(w))*q.xz; vec2 g=vec2(atan(q.z,q.x)*7.,asin(q.y)*8.5),c=floor(g); g=fract(g)-.5; float k=fract(sin(dot(c,vec2(12.99,78.23)))*43758.5); lit+=mix(vec3(1.,.82,.5),vec3(.6,.85,1.),k)*smoothstep(.05,.012,dot(g,g))*step(.35,k)*uDisco; }
 lit+=vec3(1.,.36,.22)*uFlash.x*smoothstep(3.4,.4,from.x)*.8+vec3(.25,.6,1.)*uFlash.y*smoothstep(3.4,.4,from.z)*.8;
 vec3 col=alb*lit; float nv=max(dot(N,V),0.);
 float rim=pow(1.-nv,2.6)*FUZZ[L];
 col+=(alb*.75+.05)*rim*(uSky*.9*uHouse+uKey*max(0.,nl)*.4*stage+kick*2.1);
 if(L==6){ vec3 H=normalize(uKeyDir+V); col+=vec3(.7)*pow(max(dot(N,H),0.),48.)+studio(reflect(-V,N))*(.05+.5*pow(1.-nv,4.)); }
 if(wet>.01){ vec3 H=normalize(uKeyDir+V); col+=wet*vec3(.09)*pow(max(dot(N,H),0.),14.); }
 if(L==8){ col=alb*(studio(reflect(-V,N))*1.25+lit*.28); }
#ifdef GLOSS
 { vec2 s=gl_FragCoord.xy/uView,j=N.xz*.022; float soft=.0022+.004*smoothstep(3.,14.,length(cameraPosition-vW)); vec3 m=texture2D(uMirror,s+j).rgb*.4+texture2D(uMirror,s+j+vec2(soft,-soft)).rgb*.2+texture2D(uMirror,s+j-vec2(soft,soft)).rgb*.2+texture2D(uMirror,s+j+vec2(0.,-3.*soft)).rgb*.2; m*=m; float F=(.16+.6*pow(1.-nv,3.))*uShine; col=col*(1.-F*.75)+m*F+vec3(1.6,1.,.35)*edge; }
#endif
 if(vSlot>200.&&vSlot<250.){ float k=.5+.5*sin(uTime*5.-vSlot*1.257); glow*=mix(.92,.34+.66*k*k,uChase); }
 if(vSlot>200.&&vSlot<250.)col=mix(alb*.4,alb*1.15+vec3(.35,.17,.03),glow); else col=mix(col,alb*.95,glow);
 if(uGloom.x+uGloom.y+uGloom.z>.001){ float own=step(.5,glow)*step(vSlot,1.); col*=mix(1.-.8*uGloom.x,1.,max(max(own,.8*smoothstep(.55,1.15,beam)),uLamp.w*smoothstep(uLamp.z,uLamp.z*.45,length(vW.xz-uLamp.xy)))); col+=alb*(1.-own)*(vec3(1.1,.09,.05)*uGloom.y*(.2+.8*clamp(.35-N.x,0.,1.))+vec3(.05,.2,1.4)*uGloom.z*(.2+.8*clamp(.35+N.x,0.,1.))); }
 float far=length(cameraPosition-vW); col=mix(col,uFog,smoothstep(17.,52.,far)*.62*(1.-glow));
 col*=1.02; col=col*(2.51*col+.03)/(col*(2.43*col+.59)+.14);
 gl_FragColor=vec4(sqrt(clamp(col,0.,1.)),cover);
}`;
/* Flaum: hauchdünne Schalen über der Oberfläche, auf denen nur einzelne Fasern stehen bleiben */
export function fur(mesh, bones, mud, shells = 5) { const list = []; for (let i = 1; i <= shells; i++) { const m = new T.Mesh(mesh.geometry, wool({ rig: bones, mud, extra: { uShell: { value: i / shells * .92 } } })); m.material.defines.FUR = 1; m.material.alphaToCoverage = true; m.frustumCulled = false; m.renderOrder = 2; mesh.add(m); list.push(m); } return { show(v) { for (const m of list) { m.visible = v; m.geometry = mesh.geometry; } } }; }
/* rig: Knochen-Array, map: Leinwand statt Farbe, crowd: Zusatzcode fürs Publikum */
export function wool({ rig = null, map = null, crowd = '', shadow = true, flat = false, gloss = false, mud = null, extra = {}, side } = {}) {
  const defines = {}; if (rig) defines.RIG = 1; if (map) defines.PRINT = 1; if (crowd) defines.CROWD = 1; if (shadow) defines.SHADOW = 1; if (flat) defines.FLAT = 1; if (gloss) defines.GLOSS = 1; if (mud) { defines.MUD = 1; defines.FACE_Y = FACE.toFixed(3); }
  const m = new T.ShaderMaterial({ defines, uniforms: { ...light, ...(rig ? { bones: { value: rig } } : {}), ...(map ? { uMap: { value: map } } : {}), ...(mud ? { uMud: mud } : {}), ...extra }, vertexShader: VERT.replace('//CROWD', crowd), fragmentShader: FRAG });
  if (side) m.side = side; return m;
}
export const caster = rig => new T.ShaderMaterial({ defines: rig ? { RIG: 1 } : {}, uniforms: { uTime: light.uTime, uFlip: { value: 1 }, ...(rig ? { bones: { value: rig } } : {}) }, vertexShader: VERT, fragmentShader: 'void main(){gl_FragColor=vec4(1.);}', side: 2 });

// ---------- Bastelkasten ----------
const rgb = c => typeof c === 'number' ? [c >> 16 & 255, c >> 8 & 255, c & 255] : [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
export const hexOf = c => typeof c === 'number' ? c : parseInt(c.slice(1), 16);
export const tint = (c, k) => { const v = rgb(c).map(x => k < 0 ? x * (1 + k) : x + (255 - x) * k); return (v[0] << 16) + (v[1] << 8) + (v[2] | 0) | 0; };
const helper = new T.Object3D(), vec = new T.Vector3(), nor = new T.Vector3();
export class Kit {
  static detail = 1;   // unter 1 werden runde Formen gröber gebaut
  static n(v, least = 5) { return Kit.detail === 1 ? v : max(least, Math.round(v * Kit.detail)); }
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.s = []; this.w = []; this.i = []; this.stack = [new T.Matrix4()]; this.defaults = {}; }
  /* Alles, was in fn gebaut wird, sitzt relativ zu dieser Stelle. */
  group({ at = [0, 0, 0], rot = [0, 0, 0], scale = 1, ...defaults }, fn) {
    helper.position.set(...at); helper.rotation.set(...rot); typeof scale === 'number' ? helper.scale.setScalar(scale) : helper.scale.set(...scale); helper.updateMatrix();
    this.stack.push(this.stack.at(-1).clone().multiply(helper.matrix)); const old = this.defaults; this.defaults = { ...old, ...defaults }; fn(this); this.defaults = old; this.stack.pop(); return this;
  }
  mesh(verts, norms, uvs, faces, options = {}) {
    const o = { ...this.defaults, ...options }, { at = [0, 0, 0], rot = [0, 0, 0], scale = 1, color = 0xffffff, mat = PLAIN, bone = 0, glow = 0, slot = 0, skin, shade, paint } = o, base = this.p.length / 3, col = rgb(color);
    helper.position.set(...at); helper.rotation.set(...rot); typeof scale === 'number' ? helper.scale.setScalar(scale) : helper.scale.set(...scale); helper.updateMatrix();
    const m = this.stack.at(-1).clone().multiply(helper.matrix), e = m.elements, flip = m.determinant() < 0;
    const len = [0, 4, 8].map(k => e[k] ** 2 + e[k + 1] ** 2 + e[k + 2] ** 2);
    for (let k = 0; k < verts.length; k += 3) {
      const lx = verts[k], ly = verts[k + 1], lz = verts[k + 2], a = norms[k] / len[0], b = norms[k + 1] / len[1], c = norms[k + 2] / len[2]; vec.set(lx, ly, lz).applyMatrix4(m);
      nor.set(e[0] * a + e[4] * b + e[8] * c, e[1] * a + e[5] * b + e[9] * c, e[2] * a + e[6] * b + e[10] * c).normalize();
      this.p.push(vec.x, vec.y, vec.z); this.n.push(nor.x, nor.y, nor.z); this.u.push(uvs[k / 3 * 2], uvs[k / 3 * 2 + 1]);
      const tone = paint ? rgb(paint(lx, ly, lz, vec) ?? color) : col, q = (1 - .16 * max(0, -nor.y)) * (shade ? shade(vec.x, vec.y, vec.z, nor, lx, ly, lz) : 1); this.c.push(min(255, tone[0] * q), min(255, tone[1] * q), min(255, tone[2] * q), glow * 255);
      const sk = skin ? skin(vec.x, vec.y, vec.z, lx, ly, lz) : [bone, bone, 0]; this.s.push(sk[0], sk[1], mat, slot); this.w.push(sk[2]);
    }
    for (let k = 0; k < faces.length; k += 3) flip ? this.i.push(base + faces[k], base + faces[k + 2], base + faces[k + 1]) : this.i.push(base + faces[k], base + faces[k + 1], base + faces[k + 2]);
    return this;
  }
  /* Gekrümmte Fläche aus einer Formel. tiles sagt, wie oft sich das Muster wiederholt. */
  patch(nu, nv, f, { tiles = [1, 1], closed = false, inside = false, ...o } = {}) {
    const v = [], n = new Float32Array((nu + 1) * (nv + 1) * 3), uv = [], q = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const r = f(i / nu, j / nv); v.push(r[0], r[1], r[2]); uv.push(i / nu * tiles[0], j / nv * tiles[1]); }
    const at = (i, j) => j * (nu + 1) + i, face = (a, b, c) => {
      const A = a * 3, B = b * 3, C = c * 3, ux = v[B] - v[A], uy = v[B + 1] - v[A + 1], uz = v[B + 2] - v[A + 2], wx = v[C] - v[A], wy = v[C + 1] - v[A + 1], wz = v[C + 2] - v[A + 2], x = uy * wz - uz * wy, y = uz * wx - ux * wz, z = ux * wy - uy * wx;
      if (x * x + y * y + z * z < 1e-14) return; q.push(a, b, c); for (const k of [A, B, C]) { n[k] += x; n[k + 1] += y; n[k + 2] += z; }
    };
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = at(i, j), b = at(i + 1, j), c = at(i + 1, j + 1), d = at(i, j + 1); if (inside) { face(a, c, b); face(a, d, c); } else { face(a, b, c); face(a, c, d); } }
    if (closed) for (let j = 0; j <= nv; j++) { const a = at(0, j) * 3, b = at(nu, j) * 3; for (let k = 0; k < 3; k++) n[a + k] = n[b + k] = n[a + k] + n[b + k]; }
    for (const j of [0, nv]) { const a = at(0, j) * 3, b = at(nu >> 1, j) * 3; if (abs(v[a] - v[b]) + abs(v[a + 1] - v[b + 1]) + abs(v[a + 2] - v[b + 2]) < 1e-6) { let x = 0, y = 0, z = 0; for (let i = 0; i <= nu; i++) { const k = at(i, j) * 3; x += n[k]; y += n[k + 1]; z += n[k + 2]; } for (let i = 0; i <= nu; i++) { const k = at(i, j) * 3; n[k] = x; n[k + 1] = y; n[k + 2] = z; } } }
    for (let k = 0; k < n.length; k += 3) { const l = sqrt(n[k] ** 2 + n[k + 1] ** 2 + n[k + 2] ** 2) || 1; n[k] /= l; n[k + 1] /= l; n[k + 2] /= l; }
    return this.mesh(v, n, uv, q, o);
  }
  /* st ist die Kantenlänge eines Musterstücks (vier Maschen) in Bühneneinheiten. */
  ball(rx, ry = rx, rz = rx, { seg = 20, st = .36, mat = KNIT, from = 0, to = 1, power = 1, ...o } = {}) {
    seg = Kit.n(seg, 6);
    const f = (u, v) => { const a = u * TAU, b = PI * mix(from, to, v), s = Math.pow(sin(b), power); return [-cos(a) * s * rx, -cos(b) * ry, sin(a) * s * rz]; };
    return this.patch(seg, max(4, Math.round(seg * .62 * (to - from))), f, { closed: true, mat, tiles: [max(1, Math.round(PI * (rx + rz) / st)), PI * (ry + (rx + rz) / 2) / 2 * (to - from) / st], ...o });
  }
  lathe(profile, { seg = 24, st = .36, mat = KNIT, squash = 1, ...o } = {}) {
    seg = Kit.n(seg, 7);
    const run = [0]; let big = 0; profile.forEach((p, i) => { if (i) run.push(run[i - 1] + Math.hypot(p[0] - profile[i - 1][0], p[1] - profile[i - 1][1])); big = max(big, p[0]); });
    const n = profile.length - 1, total = run[n], f = (u, v) => { const k = Math.round(v * n), a = u * TAU; return [-cos(a) * profile[k][0], profile[k][1], sin(a) * profile[k][0] * squash]; }, first = this.u.length;
    this.patch(seg, n, f, { closed: true, mat, tiles: [max(1, Math.round(TAU * big / st)), total / st], ...o });
    for (let k = first, i = 0; k < this.u.length; k += 2, i++) this.u[k + 1] = run[floor(i / (seg + 1))] / st; return this;
  }
  /* Glatte Hülle durch wenige Stützpunkte */
  hull(points, o = {}) { const n = Kit.n(o.steps || 14, 6), P = points, out = []; for (let k = 0; k <= n; k++) { const x = k / n * (P.length - 1), i = min(P.length - 2, floor(x)), t = x - i, a = P[max(0, i - 1)], b = P[i], c = P[i + 1], d = P[min(P.length - 1, i + 2)], s = j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3); out.push([max(0, s(0)), s(1)]); } return this.lathe(out, o); }
  cyl(r0, r1, h, { cap = true, seg = 24, bevel = .03, ...o } = {}) { const b = min(bevel, h / 3), p = [[r0 - b, -h / 2], [r0, -h / 2 + b], [r1, h / 2 - b], [r1 - b, h / 2]]; if (cap) { p.unshift([0, -h / 2]); p.push([0, h / 2]); } return this.lathe(p, { seg, ...o }); }
  tube(points, r, { seg = 8, steps = 24, st = .3, mat = YARN, caps = true, loop = false, ...o } = {}) {
    seg = Kit.n(seg, 5); steps = steps > 3 ? Kit.n(steps, 4) : steps;
    const curve = new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p)), loop), length = curve.getLength(), frames = curve.computeFrenetFrames(steps, loop), spots = curve.getPoints(steps), size = typeof r === 'function' ? r : () => r;
    const f = (u, v) => { const k = Math.round(v * steps), a = -u * TAU, s = size(k / steps), c = spots[k], A = frames.normals[k], B = frames.binormals[k]; return [c.x + (A.x * cos(a) + B.x * sin(a)) * s, c.y + (A.y * cos(a) + B.y * sin(a)) * s, c.z + (A.z * cos(a) + B.z * sin(a)) * s]; };
    this.patch(seg, steps, f, { closed: true, inside: true, mat, tiles: [max(1, Math.round(TAU * size(.5) / st)), length / st], ...o });
    if (caps && !loop) for (const k of [0, steps]) this.ball(size(k / steps), size(k / steps), size(k / steps), { seg: max(6, seg), st, mat, ...o, at: spots[k].toArray() }); return this;
  }
  ring(R, r, o = {}) { let { seg = 8, steps = 40, st = .3, mat = YARN, ...rest } = o; seg = Kit.n(seg, 5); steps = Kit.n(steps, 9); return this.patch(steps, seg, (u, v) => { const a = u * TAU, b = v * TAU; return [cos(a) * (R + cos(b) * r), sin(b) * r, sin(a) * (R + cos(b) * r)]; }, { inside: true, mat, tiles: [Math.round(TAU * R / st), max(1, Math.round(TAU * r / st))], closed: true, ...rest }); }
  /* Pappkarton: sechs Seiten mit runder Kante */
  box(w, h, d, { bevel = .03, st = .6, mat = KRAFT, ...o } = {}) {
    const H = [w / 2, h / 2, d / 2], b = min(bevel, ...H), v = [], n = [], uv = [], q = [], id = {}, axes = [[0, 1, 2], [1, 2, 0], [2, 0, 1]];
    axes.forEach(([a, i, j]) => { for (const s of [-1, 1]) { const base = v.length / 3; [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([x, y]) => { const p = [0, 0, 0], m = [0, 0, 0]; p[a] = s * H[a]; p[i] = x * (H[i] - b); p[j] = y * (H[j] - b); m[a] = s; const sign = [0, 0, 0]; sign[a] = s; sign[i] = x; sign[j] = y; id[a + ':' + sign.join()] = v.length / 3; v.push(...p); n.push(...m); const [U, V] = a === 1 ? [0, 2] : a === 0 ? [2, 1] : [0, 1]; uv.push(p[U] / st, p[V] / st); }); s > 0 ? q.push(base, base + 1, base + 2, base, base + 2, base + 3) : q.push(base, base + 2, base + 1, base, base + 3, base + 2); } });
    const outward = (A, B, C, k) => { const P = i => [v[i * 3], v[i * 3 + 1], v[i * 3 + 2]], [a, b2, c] = [P(A), P(B), P(C)], x = [b2[0] - a[0], b2[1] - a[1], b2[2] - a[2]], y = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], g = (x[1] * y[2] - x[2] * y[1]) * k[0] + (x[2] * y[0] - x[0] * y[2]) * k[1] + (x[0] * y[1] - x[1] * y[0]) * k[2]; g > 0 ? q.push(A, B, C) : q.push(A, C, B); };
    for (const [a, i, j] of axes) for (const s of [-1, 1]) for (const t of [-1, 1]) { const g = (ax, e) => { const m = [0, 0, 0]; m[a] = s; m[i] = t; m[j] = e; return id[ax + ':' + m.join()]; }, k = [0, 0, 0]; k[a] = s; k[i] = t; const A = g(a, -1), B = g(a, 1), C = g(i, 1), D = g(i, -1); outward(A, B, C, k); outward(A, C, D, k); }
    for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) { const k = [x, y, z]; outward(id['0:' + k.join()], id['1:' + k.join()], id['2:' + k.join()], k); }
    return this.mesh(v, n, uv, q, { mat, ...o });
  }
  /* Ausschneideform: vorn bemalt, an der Schnittkante sieht man die Wellpappe. Die Form muss von der Mitte aus überall sichtbar sein. */
  cut(shape, depth = .12, { edge = 0xc99a63, back, st = .8, mat = PAPER, edgeMat = CORR, mid, ...o } = {}) {
    const n = shape.length, c = mid || [shape.reduce((s, p) => s + p[0], 0) / n, shape.reduce((s, p) => s + p[1], 0) / n], z = depth / 2; let area = 0; shape.forEach((p, i) => { const q = shape[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }); const S = area < 0 ? [...shape].reverse() : shape;
    for (const s of [1, -1]) { const v = [c[0], c[1], s * z], m = [0, 0, s], uv = [c[0] / st, c[1] / st], q = []; S.forEach((p, i) => { v.push(p[0], p[1], s * z); m.push(0, 0, s); uv.push(p[0] / st, p[1] / st); const a = i + 1, b = (i + 1) % n + 1; s > 0 ? q.push(0, a, b) : q.push(0, b, a); }); this.mesh(v, m, uv, q, { mat, ...o, ...(s < 0 && back ? { color: back } : {}) }); }
    const v = [], m = [], uv = [], q = []; let run = 0;
    S.forEach((p, i) => { const e = S[(i + 1) % n], l = Math.hypot(e[0] - p[0], e[1] - p[1]), nx = (e[1] - p[1]) / (l || 1), ny = -(e[0] - p[0]) / (l || 1), k = v.length / 3; for (const [P, r] of [[p, run], [e, run + l]]) for (const s of [-1, 1]) { v.push(P[0], P[1], s * z); m.push(nx, ny, 0); uv.push(r / (depth * 5.5), s < 0 ? .02 : .98); } q.push(k, k + 2, k + 3, k, k + 3, k + 1); run += l; });
    return this.mesh(v, m, uv, q, { ...o, paint: undefined, mat: edgeMat, color: edge });
  }
  build() {
    const g = new T.BufferGeometry(), add = (k, a, s, norm) => g.setAttribute(k, new T.BufferAttribute(a, s, norm)), count = this.p.length / 3;
    add('position', new Float32Array(this.p), 3); const n4 = new Int8Array(count * 4); for (let k = 0; k < count; k++) for (let a = 0; a < 3; a++) n4[k * 4 + a] = this.n[k * 3 + a] * 127; add('normal', n4, 4, true); add('uv', new Float32Array(this.u), 2); add('a_tone', new Uint8Array(this.c), 4, true); add('a_skin', new Uint8Array(this.s), 4, false); add('a_w', new Float32Array(this.w), 1);
    g.setIndex(new T.BufferAttribute(count > 65535 ? new Uint32Array(this.i) : new Uint16Array(this.i), 1)); this.p = this.n = this.u = this.c = this.s = this.w = this.i = null; return g;
  }
}
// ---------- Formen zum Ausschneiden ----------
export const disc = (r, n = 28, sq = 1) => Array.from({ length: n }, (_, i) => [cos(i / n * TAU) * r, sin(i / n * TAU) * r * sq]);
export const star = (r, inner = .5, n = 5, turn = 0) => Array.from({ length: n * 2 }, (_, i) => { const a = PI / 2 + turn + i / n * PI, d = i % 2 ? r * inner : r; return [cos(a) * d, sin(a) * d]; });
export const slab = (w, h, r = .15, n = 5) => [[1, 1], [-1, 1], [-1, -1], [1, -1]].flatMap(([sx, sy], k) => Array.from({ length: n + 1 }, (_, i) => { const a = (k + i / n) * PI / 2; return [sx * (w / 2 - r) + cos(a) * r, sy * (h / 2 - r) + sin(a) * r]; }));
export function cloud(w, seed = 1, bumps = 7) { const r = dice(seed), out = []; for (let i = 0; i < 64; i++) { const a = i / 64 * TAU, b = abs(sin(a * bumps / 2 + seed)), low = sin(a) < -.1 ? .45 : 1; out.push([cos(a) * w * (.42 + .1 * b), sin(a) * w * .26 * low * (.8 + .34 * b)]); } void r; return out; }

// ---------- Knochen ----------
/* Rechnet eine Haltung in Matrizen um. bones: [Eltern, x, y, z] je Knochen, pose: 9 Werte je Knochen (Verschiebung, Drehung, Größe). */
export function rig(bones) {
  const out = new Float32Array(BONES * 16), pose = new Float32Array(bones.length * 9), loc = new Float32Array(16); for (let i = 0; i < BONES; i++) out[i * 16] = out[i * 16 + 5] = out[i * 16 + 10] = out[i * 16 + 15] = 1;
  const rest = () => { pose.fill(0); for (let i = 0; i < bones.length; i++) pose[i * 9 + 6] = pose[i * 9 + 7] = pose[i * 9 + 8] = 1; }; rest();
  function solve() {
    for (let i = 0; i < bones.length; i++) {
      const [parent, px, py, pz] = bones[i], k = i * 9, a = pose[k + 3], b = pose[k + 4], c = pose[k + 5], sx = pose[k + 6], sy = pose[k + 7], sz = pose[k + 8], A = cos(a), B = sin(a), C = cos(b), D = sin(b), E = cos(c), F = sin(c);
      loc[0] = C * E * sx; loc[1] = (A * F + B * E * D) * sx; loc[2] = (B * F - A * E * D) * sx; loc[4] = -C * F * sy; loc[5] = (A * E - B * F * D) * sy; loc[6] = (B * E + A * F * D) * sy; loc[8] = D * sz; loc[9] = -B * C * sz; loc[10] = A * C * sz;
      for (let r = 0; r < 3; r++) loc[12 + r] = (r === 0 ? px : r === 1 ? py : pz) + pose[k + r] - (loc[r] * px + loc[4 + r] * py + loc[8 + r] * pz);
      const o = i * 16; if (parent < 0) { for (let q = 0; q < 15; q++) out[o + q] = q % 4 === 3 ? 0 : loc[q]; out[o + 15] = 1; continue; }
      const m = parent * 16; for (let col = 0; col < 4; col++) for (let r = 0; r < 3; r++) out[o + col * 4 + r] = out[m + r] * loc[col * 4] + out[m + 4 + r] * loc[col * 4 + 1] + out[m + 8 + r] * loc[col * 4 + 2] + (col === 3 ? out[m + 12 + r] : 0);
      out[o + 3] = out[o + 7] = out[o + 11] = 0; out[o + 15] = 1;
    }
  }
  return { out, pose, rest, solve, point(i, x, y, z) { const o = i * 16; return [out[o] * x + out[o + 4] * y + out[o + 8] * z + out[o + 12], out[o + 1] * x + out[o + 5] * y + out[o + 9] * z + out[o + 13], out[o + 2] * x + out[o + 6] * y + out[o + 10] * z + out[o + 14]]; } };
}
export { T };
