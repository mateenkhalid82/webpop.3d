import * as THREE from "three";

// Ashima simplex noise (MIT) — used to deform the blob
const NOISE = /* glsl */ `
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0);const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.0-g;vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857;vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0;vec4 s1=floor(b1)*2.0+1.0;vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}`;

const vertexShader = /* glsl */ `
uniform float uTime; uniform float uAmp; uniform float uFreq;
varying vec3 vNormal; varying vec3 vView; varying float vNoise;
${NOISE}
float disp(vec3 p){ return snoise(p*uFreq + vec3(uTime*0.22, uTime*0.17, 0.0)) * uAmp; }
vec3 orth(vec3 v){ return abs(v.x) > abs(v.z) ? vec3(-v.y, v.x, 0.0) : vec3(0.0, -v.z, v.y); }
void main(){
  vec3 n = normalize(position);
  float d = disp(position);
  vec3 p = position + n * d;
  // rebuild the normal from two displaced neighbours
  vec3 t = normalize(orth(n)); vec3 b = normalize(cross(n, t));
  vec3 q1 = position + t*0.01; q1 += normalize(q1) * disp(q1);
  vec3 q2 = position + b*0.01; q2 += normalize(q2) * disp(q2);
  vec3 dn = normalize(cross(q1 - p, q2 - p));
  if (dot(dn, n) < 0.0) dn = -dn;
  vNoise = d / max(uAmp, 0.001);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vView = -mv.xyz;
  vNormal = normalize(normalMatrix * dn);
  gl_Position = projectionMatrix * mv;
}`;

const fragmentShader = /* glsl */ `
uniform float uTime; uniform vec3 uPink; uniform vec3 uDeep;
uniform sampler2D uVideo; uniform float uUseVideo; uniform vec2 uRes; uniform float uVidAspect;
varying vec3 vNormal; varying vec3 vView; varying float vNoise;
void main(){
  vec3 N = normalize(vNormal); vec3 V = normalize(vView);
  vec3 L = normalize(vec3(-0.6, 0.8, 0.7));
  float diff = max(dot(N, L), 0.0);
  vec3 H = normalize(L + V);
  float spec = pow(max(dot(N, H), 0.0), 80.0);
  float fres = pow(1.0 - max(dot(N, V), 0.0), 2.4);
  vec3 irid = 0.14 * fres * (0.5 + 0.5*cos(6.2831*(fres*1.4 + vec3(0.0, 0.33, 0.67)) + uTime*0.6));
  vec3 col;
  if (uUseVideo > 0.5) {
    // Glass: look up the background video behind this pixel, bent by the surface normal.
    // The mapping copies CSS object-fit: cover so the lens lines up with the <video> behind it.
    vec2 s = gl_FragCoord.xy / uRes;
    float ca = uRes.x / uRes.y;
    vec2 k = ca > uVidAspect ? vec2(1.0, uVidAspect / ca) : vec2(ca / uVidAspect, 1.0);
    vec2 uv = 0.5 + ((s - 0.5) * 0.9 - N.xy * 0.045) * k;   // 0.9 = slight magnification
    vec2 ab = N.xy * 0.004 * (0.3 + fres);                     // faint chromatic split, mostly at the rim
    vec3 v = vec3(texture2D(uVideo, uv + ab).r, texture2D(uVideo, uv).g, texture2D(uVideo, uv - ab).b);
    vec3 tint = mix(vec3(1.0), vec3(1.0, 0.18, 0.45), 0.35);
    col = v * tint * (0.85 + 0.35 * diff);
    col = mix(col, uDeep, 0.12 + 0.25 * (1.0 - fres));
    col += spec * 1.3;
    col += fres * vec3(1.0, 0.3, 0.6) * 1.1;
  } else {
    vec3 base = mix(uDeep, uPink, clamp(0.35 + vNoise*0.35 + diff*0.55, 0.0, 1.0));
    col = base * (0.30 + 0.85*diff);
    col += spec * 1.1;
    col += fres * vec3(1.0, 0.55, 0.78) * 0.85;
  }
  col += irid * (1.0 - uUseVideo * 0.7);
  gl_FragColor = vec4(col, 1.0);
}`;

export function initHero(canvas, { centered = false, video = null } = {}) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.z = 7;

  // Blob — the "." from the logo, in 3D
  const uniforms = {
    uTime: { value: 0 },
    uAmp: { value: 0.2 },
    uFreq: { value: 0.85 },
    uPink: { value: new THREE.Color("#f20056") },
    uDeep: { value: new THREE.Color("#3a0a2a") },
    uVideo: { value: null },
    uUseVideo: { value: 0 },
    uRes: { value: new THREE.Vector2(1, 1) },
    uVidAspect: { value: 16 / 9 },
  };
  if (video) {
    // texture stays in raw sRGB so it matches the CSS <video> pixel-for-pixel
    uniforms.uVideo.value = new THREE.VideoTexture(video);
    uniforms.uUseVideo.value = 1;
    const setAspect = () => video.videoWidth && (uniforms.uVidAspect.value = video.videoWidth / video.videoHeight);
    setAspect();
    video.addEventListener("loadedmetadata", setAspect);
    if (reduced) video.pause();
  }
  const blob = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.25, 64),
    new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms })
  );
  const group = new THREE.Group();
  group.add(blob);
  scene.add(group);

  // Soft pink glow behind the blob
  const glowTex = (() => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d");
    const grd = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    grd.addColorStop(0, "rgba(242,0,86,0.55)");
    grd.addColorStop(1, "rgba(242,0,86,0)");
    g.fillStyle = grd;
    g.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(c);
  })();
  const glow = new THREE.Mesh(
    new THREE.PlaneGeometry(7, 7),
    new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false })
  );
  glow.position.z = -1.5;
  glow.visible = !video; // no pink haze over the B&W video frame
  group.add(glow);

  // Dust particles for depth
  const COUNT = 700;
  const pos = new Float32Array(COUNT * 3);
  for (let i = 0; i < COUNT; i++) {
    const r = 2.2 + Math.random() * 5;
    const th = Math.random() * Math.PI * 2;
    const ph = Math.acos(2 * Math.random() - 1);
    pos.set([r * Math.sin(ph) * Math.cos(th), r * Math.sin(ph) * Math.sin(th), r * Math.cos(ph) - 2], i * 3);
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const dust = new THREE.Points(
    dustGeo,
    new THREE.PointsMaterial({ color: 0xffffff, size: 0.018, transparent: true, opacity: 0.45, depthWrite: false })
  );
  scene.add(dust);

  // Layout: blob right on desktop, top-right & smaller on mobile
  let baseX = 0, baseY = 0, baseScale = 1;
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.getDrawingBufferSize(uniforms.uRes.value);
    const mobile = w < 900;
    const halfW = Math.tan((camera.fov * Math.PI) / 360) * camera.position.z * camera.aspect;
    baseX = centered ? 0 : mobile ? halfW * 0.45 : halfW * 0.5;
    baseY = centered ? 0 : mobile ? 1.4 : 0;
    baseScale = centered ? (mobile ? 0.8 : 1.15) : mobile ? 0.62 : 0.88;
  }
  resize();
  addEventListener("resize", resize);

  // Mouse: tilt + "excitement" from speed
  const mouse = { x: 0, y: 0, tx: 0, ty: 0, energy: 0 };
  addEventListener("pointermove", (e) => {
    const nx = (e.clientX / innerWidth) * 2 - 1;
    const ny = (e.clientY / innerHeight) * 2 - 1;
    mouse.energy = Math.min(mouse.energy + Math.hypot(nx - mouse.tx, ny - mouse.ty) * 2, 1);
    mouse.tx = nx; mouse.ty = ny;
  });

  // Only render while the hero is on screen
  let visible = true;
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    // the video only runs while the hero is on screen
    if (video && !reduced) visible ? video.play().catch(() => {}) : video.pause();
  }).observe(canvas);

  const state = { intro: 0 }; // 0 → 1, driven by GSAP after the preloader
  const clock = new THREE.Clock();
  renderer.setAnimationLoop(() => {
    if (!visible) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    const speed = reduced ? 0.25 : 1;

    mouse.x += (mouse.tx - mouse.x) * 0.06;
    mouse.y += (mouse.ty - mouse.y) * 0.06;
    mouse.energy *= 0.95;

    uniforms.uTime.value += dt * speed * (1 + mouse.energy * 2);
    const baseAmp = video ? 0.13 : 0.2; // glass reads better smoother
    uniforms.uAmp.value += (baseAmp + mouse.energy * 0.16 - uniforms.uAmp.value) * 0.08;

    // scroll: blob drifts up and shrinks as the hero leaves
    const sp = centered ? 0 : Math.min(scrollY / innerHeight, 1); // only the hero drifts on scroll

    const s = baseScale * state.intro * (1 - sp * 0.35);
    group.scale.setScalar(Math.max(s, 0.0001));
    group.position.set(baseX + mouse.x * 0.25, baseY - mouse.y * 0.2 + sp * 1.6, 0);
    blob.rotation.y = t * 0.15 * speed + mouse.x * 0.5;
    blob.rotation.x = mouse.y * 0.4;
    dust.rotation.y = t * 0.02;
    dust.rotation.x = mouse.y * 0.05;

    renderer.render(scene, camera);
  });

  return state;
}
