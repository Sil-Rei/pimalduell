/* Letzter Schritt vor dem Bildschirm: Kontaktschatten, Tiefenschärfe wie bei einer Miniatur, Lichtschein, Farbstimmung und die Verzerrungen der Verwandlungen. */
import { T } from './wool.mjs';
export function createPost(renderer) {
  const flat = { minFilter: 1006, magFilter: 1006, generateMipmaps: false, depthBuffer: false }, rt = () => new T.WebGLRenderTarget(4, 4, flat), depth = new T.DepthTexture(4, 4, 1014); depth.minFilter = depth.magFilter = 1003;
  const main = new T.WebGLRenderTarget(4, 4, { samples: 4, minFilter: 1006, magFilter: 1006, generateMipmaps: false, depthTexture: depth }), small = [0, 1, 2, 3].map(rt), shade = [rt(), rt()], soft2 = [rt(), rt()], scene = new T.Scene(), camera = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new T.Mesh(new T.PlaneGeometry(2, 2)); quad.frustumCulled = false; scene.add(quad);
  const V = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', pass = (uniforms, fragmentShader) => new T.ShaderMaterial({ uniforms, vertexShader: V, fragmentShader, depthTest: false, depthWrite: false });
  const lens = { inv: { value: new T.Matrix4() }, pro: { value: new T.Matrix4() }, focus: { value: new T.Vector3(14, 9, 1) }, z: { value: depth }, px: { value: new T.Vector2() } };
  // Kontaktschatten: Wo etwas aufliegt oder in einer Ecke steckt, wird es dunkler
  const ao = pass({ ...lens }, `uniform sampler2D z;uniform mat4 inv,pro;uniform vec2 px;varying vec2 v;
   vec3 at(vec2 u){vec4 p=inv*vec4(u*2.-1.,textureLod(z,u,0.).r*2.-1.,1.);return p.xyz/p.w;}
   void main(){float d=texture2D(z,v).r;vec3 p=at(v);if(d>.99999){gl_FragColor=vec4(1.,1.,0.,1.);return;}
   vec3 l=at(v-vec2(px.x,0.)),r=at(v+vec2(px.x,0.)),b=at(v-vec2(0.,px.y)),t=at(v+vec2(0.,px.y));vec3 dx=abs(l.z-p.z)<abs(r.z-p.z)?p-l:r-p,dy=abs(b.z-p.z)<abs(t.z-p.z)?p-b:t-p;vec3 n=normalize(cross(dx,dy));
   float g=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.283,sum=0.;float scale=pro[0][0]*.5/-p.z,sy=pro[1][1]*.5/-p.z;
   for(int i=0;i<16;i++){float k=(float(i)+.5)/16.,rad=mix(.05,1.15,k*k),a=g+float(i)*2.39996;vec2 o=vec2(cos(a)*scale,sin(a)*sy)*rad;vec3 q=at(v+o)-p;float len=length(q)+1e-4;sum+=max(0.,dot(n,q)/len-.09)*smoothstep(1.5,.3,len);}
   float e=clamp(1.-sum/16.*2.5,0.,1.);gl_FragColor=vec4(e,clamp(-p.z/60.,0.,1.),0.,1.);}`);
  const aoBlur = pass({ s: { value: null }, p: { value: new T.Vector2() } }, 'uniform sampler2D s;uniform vec2 p;varying vec2 v;void main(){vec2 c=textureLod(s,v,0.).rg;float w=1.,a=c.r;for(int i=-3;i<=3;i++){if(i==0)continue;vec2 q=textureLod(s,v+p*float(i),0.).rg;float k=exp(-float(i*i)*.14)*smoothstep(.016,.002,abs(q.g-c.g));a+=q.r*k;w+=k;}gl_FragColor=vec4(a/w,c.g,0.,1.);}');
  // Unschärfe: halbe Auflösung, goldene Spirale
  const COC = 'uniform vec3 focus;float coc(float q){float d=q*60.;float b=smoothstep(focus.y*.5,focus.y*3.4,d-focus.x),f=smoothstep(focus.y*.32,focus.y*.95,focus.x-d);return max(b,f)*focus.z;}';
  const dof = pass({ s: { value: main.texture }, a: { value: shade[0].texture }, p: { value: new T.Vector2() }, focus: lens.focus }, `uniform sampler2D s,a;uniform vec2 p;varying vec2 v;${COC}
   void main(){float d0=textureLod(a,v,0.).g,c0=coc(d0);vec3 c=textureLod(s,v,0.).rgb;c*=c;float w=1.;for(int i=0;i<40;i++){float k=sqrt((float(i)+.5)/40.),n=float(i)*2.39996;vec2 o=vec2(cos(n),sin(n))*k*7.;vec2 u=v+o*p*max(c0,.35);float d=textureLod(a,u,0.).g,q=coc(d);vec3 t=textureLod(s,u,0.).rgb;t*=t;float m=(d<d0-.02?smoothstep(.1,.6,q):1.)*smoothstep(0.,.3,max(q,.02)+.05);m*=1.+3.*smoothstep(.55,1.,max(t.r,max(t.g,t.b)));c+=t*m;w+=m;}gl_FragColor=vec4(sqrt(c/w),1.);}`);
  const bright = pass({ s: { value: null }, p: { value: new T.Vector2() } }, 'uniform sampler2D s;uniform vec2 p;varying vec2 v;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec3 q=texture2D(s,v+p*vec2(float(i%2)*2.-1.,float(i/2)*2.-1.)).rgb;q*=q;float l=max(q.r,max(q.g,q.b));float sat=l-min(q.r,min(q.g,q.b));c+=q*smoothstep(.72,1.05,l)*(.12+.88*smoothstep(.12,.6,sat));}gl_FragColor=vec4(c*.25,1.);}');
  const blur = pass({ s: { value: null }, p: { value: new T.Vector2() } }, 'uniform sampler2D s;uniform vec2 p;varying vec2 v;void main(){gl_FragColor=vec4(texture2D(s,v).rgb*.227+(texture2D(s,v+p*1.385).rgb+texture2D(s,v-p*1.385).rgb)*.316+(texture2D(s,v+p*3.231).rgb+texture2D(s,v-p*3.231).rgb)*.0703,1.);}');
  /* fx: Strudel, Klötzchen, Druckwelle, Wasserflimmern */
  const last = pass({ s: { value: main.texture }, a: { value: small[0].texture }, b: { value: small[2].texture }, o: { value: shade[0].texture }, f: { value: soft2[0].texture }, focus: lens.focus, k: { value: 1 }, flash: { value: 0 }, fx: { value: { x: 0, y: 0, z: 0, w: 0 } }, iris: { value: 9 }, ringAt: { value: 0 }, asp: { value: 1.7 }, time: { value: 0 }, tone: { value: new T.Vector3(1, 1, 1) } }, `uniform sampler2D s,a,b,o,f;uniform float k,flash,iris,ringAt,asp,time;uniform vec4 fx;uniform vec3 tone;varying vec2 v;${COC}
   void main(){vec2 u=v,c0=u-.5;c0.x*=asp;float r=length(c0);
   if(abs(fx.x)>.001){float w=fx.x*exp(-r*2.2);c0=mat2(cos(w),sin(w),-sin(w),cos(w))*c0;u=c0/vec2(asp,1.)+.5;}
   if(fx.y>.004){vec2 n=vec2(asp,1.)*mix(260.,26.,sqrt(fx.y));u=(floor(u*n)+.5)/n;}
   if(fx.z>.0005){float q=r-ringAt;u-=normalize(c0+1e-5)/vec2(asp,1.)*fx.z*exp(-q*q*90.)*sign(q);}
   if(fx.w>.0001){u+=vec2(sin(u.y*31.+time*5.),cos(u.x*27.-time*4.))*fx.w;}
   u=1.-abs(mod(u,2.)-1.);   // Über den Rand hinaus wird gespiegelt statt verschmiert
   vec2 ab=(u-.5)*dot(u-.5,u-.5)*.006;vec3 c=vec3(texture2D(s,u+ab).r,texture2D(s,u).g,texture2D(s,u-ab).b);vec2 g=texture2D(o,u).rg;float e=smoothstep(.04,.62,coc(g.g));if(e>.01){vec2 h=1./vec2(textureSize(f,0));vec3 w=(texture2D(f,u+h*vec2(.75,.35)).rgb+texture2D(f,u+h*vec2(-.35,.75)).rgb+texture2D(f,u+h*vec2(-.75,-.35)).rgb+texture2D(f,u+h*vec2(.35,-.75)).rgb)*.25;c=mix(c,w,e);}c*=c;
   float l0=max(c.r,max(c.g,c.b));vec3 dim=mix(vec3(g.r),vec3(1.),smoothstep(.35,.95,l0)*.75);c*=mix(dim,vec3(1.),vec3(.12,.02,0.));
   c+=(texture2D(a,u).rgb*.2+texture2D(b,u).rgb*.3)*k;vec2 q=v-.5;c*=1.-dot(q,q)*.62;float l=dot(c,vec3(.3,.55,.15));c=mix(vec3(l),c,mix(.88,1.05,smoothstep(0.,.2,l)));
   c=mix(c*c*(3.-2.*c),c,.6);c*=mix(vec3(.98,.98,1.05),vec3(1.01,1.,.975),smoothstep(0.,.5,l))*tone;
   c=mix(c,vec3(1.,.93,.8),flash);
   if(iris<2.){float an=atan(q.y,q.x*asp),bl=r*(cos(mod(an+iris*1.5,.6981)-.349))/iris;float m=smoothstep(1.,.985,bl);c=mix(vec3(.018,.014,.024)*(1.+.5*sin(an*9.+r*20.)),c,m);}
   float n=fract(sin(dot(gl_FragCoord.xy+fract(time)*61.,vec2(12.9898,78.233)))*43758.5453);gl_FragColor=vec4(sqrt(max(c,0.))+(n-.5)*.012,1.);}`);
  const U = last.uniforms, fx = U.fx.value; fx.set = (x, y, z, w) => { fx.x = x; fx.y = y; fx.z = z; fx.w = w; }; fx.toArray = (a = [], i = 0) => { a[i] = fx.x; a[i + 1] = fx.y; a[i + 2] = fx.z; a[i + 3] = fx.w; return a; };
  const plain = (() => { const c = document.createElement('canvas'); c.width = c.height = 1; const g = c.getContext('2d'); g.fillStyle = '#ff0000'; g.fillRect(0, 0, 1, 1); return new T.CanvasTexture(c); })();
  let W = 0, H = 0; const draw = (m, target) => { quad.material = m; renderer.setRenderTarget(target); renderer.render(scene, camera); }, soft = (m, from, over, w, h) => { m.uniforms.s.value = from.texture; m.uniforms.p.value.set(1 / w, 0); draw(m, over); m.uniforms.s.value = over.texture; m.uniforms.p.value.set(0, 1 / h); draw(m, from); };
  return {
    main, flash: U.flash, glow: U.k, fx, iris: U.iris, ringAt: U.ringAt, tone: U.tone.value, focus: lens.focus.value,
    size(w, h) { if (w === W && h === H) return; W = w; H = h; main.setSize(w, h); const a = Math.max(2, w >> 2), b = Math.max(2, h >> 2), c = Math.max(2, w >> 1), d = Math.max(2, h >> 1); for (const r of [...shade, ...soft2]) r.setSize(c, d); small[0].setSize(a, b); small[1].setSize(a, b); small[2].setSize(a >> 2 || 1, b >> 2 || 1); small[3].setSize(a >> 2 || 1, b >> 2 || 1); U.asp.value = w / h; lens.px.value.set(2 / w, 2 / h); },
    samples(n) { if (main.samples !== n) { main.samples = n; main.dispose(); } },
    finish(cam, time, q) {
      lens.inv.value.copy(cam.projectionMatrixInverse); lens.pro.value.copy(cam.projectionMatrix); U.time.value = time; const { width: a, height: b } = small[0], { width: c, height: d } = small[2], { width: e, height: g } = shade[0];
      U.o.value = q.ao ? shade[0].texture : plain; if (!q.dof) lens.focus.value.z = 0; if (q.ao) { draw(ao, shade[0]); soft(aoBlur, shade[0], shade[1], e, g); if (q.dof) { dof.uniforms.p.value.set(1 / e, 1 / g); draw(dof, soft2[0]); } }
      bright.uniforms.s.value = main.texture; bright.uniforms.p.value.set(1 / W, 1 / H); draw(bright, small[0]); soft(blur, small[0], small[1], a, b); blur.uniforms.s.value = small[0].texture; blur.uniforms.p.value.set(1 / a, 0); draw(blur, small[2]); soft(blur, small[2], small[3], c, d); soft(blur, small[2], small[3], c / 2, d / 2); draw(last, null);
    },
  };
}
