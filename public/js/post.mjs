/* Bildnachbearbeitung: Lichthof um helle Flächen, Spiegelung im Bühnenboden und leichte Randabdunklung. */
import * as T from '../vendor/three.min.js';
const QUAD = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
export function createPost(renderer) {
  const flat = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new T.Mesh(new T.PlaneGeometry(2, 2)), stage = new T.Scene(); quad.frustumCulled = false; stage.add(quad);
  const rt = (samples = 0, depth = false) => new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples, depthBuffer: depth }), main = rt(4, true), levels = [4, 9, 20].map(div => ({ div, a: rt(), b: rt() }));
  const mat = (fragmentShader, uniforms) => new T.ShaderMaterial({ vertexShader: QUAD, fragmentShader, uniforms, depthTest: false, depthWrite: false, toneMapped: false });
  const bright = mat('uniform sampler2D s;varying vec2 vUv;void main(){vec3 c=clamp(texture2D(s,vUv).rgb,0.,5.);float m=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(1.08,1.9,m),1.);}', { s: { value: null } });
  const blur = mat('uniform sampler2D s;uniform vec2 d;varying vec2 vUv;void main(){vec3 c=texture2D(s,vUv).rgb*.227;c+=(texture2D(s,vUv+d*1.385).rgb+texture2D(s,vUv-d*1.385).rgb)*.316;c+=(texture2D(s,vUv+d*3.231).rgb+texture2D(s,vUv-d*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}', { s: { value: null }, d: { value: new T.Vector2() } });
  const mix = mat('uniform sampler2D s,x,y,z;uniform float k,v;varying vec2 vUv;void main(){vec3 c=texture2D(s,vUv).rgb+(texture2D(x,vUv).rgb*.55+texture2D(y,vUv).rgb*.6+texture2D(z,vUv).rgb*.7)*k;vec2 p=vUv-.5;c*=1.-v*smoothstep(.18,.95,dot(p,p)*2.2);gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}', { s: { value: main.texture }, x: { value: levels[0].a.texture }, y: { value: levels[1].a.texture }, z: { value: levels[2].a.texture }, k: { value: .95 }, v: { value: .5 } }); mix.toneMapped = true;
  const pass = (m, target) => { quad.material = m; renderer.setRenderTarget(target); renderer.render(stage, flat); };
  return {
    mix,
    resize(w, h) { main.setSize(w, h); for (const l of levels) { const a = Math.max(2, Math.round(w / l.div)), b = Math.max(2, Math.round(h / l.div)); l.a.setSize(a, b); l.b.setSize(a, b); } },
    render(scene, camera) {
      const auto = renderer.shadowMap.autoUpdate; renderer.setRenderTarget(main); renderer.render(scene, camera); renderer.shadowMap.autoUpdate = false;
      let from = null; for (const l of levels) { if (!from) { bright.uniforms.s.value = main.texture; pass(bright, l.a); } else { blur.uniforms.s.value = from; blur.uniforms.d.value.set(0, 0); pass(blur, l.a); } blur.uniforms.s.value = l.a.texture; blur.uniforms.d.value.set(1.2 / l.a.width, 0); pass(blur, l.b); blur.uniforms.s.value = l.b.texture; blur.uniforms.d.value.set(0, 1.2 / l.a.height); pass(blur, l.a); from = l.a.texture; }
      pass(mix, null); renderer.shadowMap.autoUpdate = auto;
    },
  };
}
/* Spiegelt alles auf Ebene 1 in der Höhe y. Das Ergebnis liegt als weicher Glanz auf dem Boden. */
export function createMirror(renderer, y, radius) {
  const target = new T.WebGLRenderTarget(512, 288, { type: T.HalfFloatType, samples: 0 }), eye = new T.PerspectiveCamera(), tm = new T.Matrix4(), look = new T.Vector3(), dir = new T.Vector3(); eye.layers.set(1);
  const mat = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { s: { value: target.texture }, tm: { value: tm }, k: { value: .5 }, r: { value: radius } }, vertexShader: 'uniform mat4 tm;varying vec4 q;varying vec3 e;varying vec2 p;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xz;q=tm*w;e=cameraPosition-w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: 'uniform sampler2D s;uniform float k,r;varying vec4 q;varying vec3 e;varying vec2 p;void main(){vec2 u=q.xy/q.w;float n=sin(p.x*41.)*sin(p.y*37.)*.0012;vec3 c=vec3(0.);float w=0.;for(int i=-3;i<=3;i++){float f=float(i),g=exp(-f*f*.18);c+=g*texture2D(s,u+vec2(n+f*.0014,f*.0042)).rgb;w+=g;}float fr=pow(1.-clamp(normalize(e).y,0.,1.),2.2);gl_FragColor=vec4(min(c/w,vec3(1.2))*k*(.12+.88*fr)*(1.-smoothstep(r*.9,r,length(p))),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
  const mesh = new T.Mesh(new T.CircleGeometry(radius, 64), mat); mesh.rotation.x = -Math.PI / 2; mesh.position.y = y + .004; mesh.renderOrder = 2;
  return {
    mesh, resize(w, h) { target.setSize(Math.max(2, Math.round(w / 2)), Math.max(2, Math.round(h / 2))); },
    render(scene, camera) {
      camera.updateMatrixWorld(); camera.getWorldDirection(dir); look.copy(camera.position).add(dir); eye.position.set(camera.position.x, 2 * y - camera.position.y, camera.position.z); look.y = 2 * y - look.y; eye.up.set(0, 1, 0); eye.lookAt(look); eye.updateMatrixWorld(); eye.near = camera.near; eye.far = camera.far;
      /* Der Bildausschnitt ist verschoben, sobald eine Karte unten liegt. In der Spiegelung kehrt sich die senkrechte Verschiebung um. */
      eye.projectionMatrix.copy(camera.projectionMatrix); eye.projectionMatrix.elements[9] *= -1; eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert();
      tm.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(eye.projectionMatrix).multiply(eye.matrixWorldInverse);
      const auto = renderer.shadowMap.autoUpdate, seen = mesh.visible; mesh.visible = false; renderer.shadowMap.autoUpdate = false; renderer.setRenderTarget(target); renderer.render(scene, eye); renderer.setRenderTarget(null); renderer.shadowMap.autoUpdate = auto; mesh.visible = seen;
    },
  };
}
