import * as THREE from "three";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const IMG = "https://www.webpopdesign.com/wp-content/uploads/";
const PROJECTS = [
  { client: "Bloomridge", title: "Minimal Corporate Website", img: "2026/11/bloomridge-work-1200x900.png",
    desc: "A minimalist company website centred around sleek, design‑oriented aesthetics.", tags: ["Brand", "Web Design", "WordPress"] },
  { client: "All Response Media", title: "Performance Marketing Agency Website", img: "2026/04/arm-work.webp",
    desc: "Rebuilt service architecture, stronger client proof and a flexible content hub for podcasts, reports and articles.", tags: ["Redesign", "Content Hub", "CMS"] },
  { client: "Motorflog", title: "Automotive Sales Platform", img: "2026/04/motorflog-work-alt-v3.webp",
    desc: "Streamlining vehicle selling, ecommerce, trade sales, integrations and internal workflows.", tags: ["Platform", "Ecommerce", "Integrations"] },
  { client: "DEXScanner", title: "Crypto Intelligence Platform", img: "2026/11/dexscanner-work.webp",
    desc: "Simplifying token discovery, live prices, charts and decentralised exchange data.", tags: ["Web App", "Live Data", "UX"] },
  { client: "Everymind at Work", title: "Mental Health Platform Website", img: "2026/11/emaw-work.webp",
    desc: "Flexible page templates, improved content management and HubSpot CRM integration for lead capture.", tags: ["Rebuild", "HubSpot", "Templates"] },
  { client: "Cygnus Instruments", title: "Industrial Tooling Website & Portal", img: "2025/03/cygnus-instruments-work.webp",
    desc: "B2B platform with a gated distributor portal and a tailored online quoting flow.", tags: ["B2B", "Portal", "Quoting"] },
];

const vertexShader = /* glsl */ `
uniform float uVel; uniform float uHover;
varying vec2 vUv;
void main(){
  vUv = uv;
  vec3 p = position;
  // bend & ripple with scroll speed, small bulge on hover
  p.z += sin(uv.x * 3.14159) * uVel * 0.6;
  p.z += sin(uv.y * 3.14159) * sin(uv.x * 3.14159) * uHover * 0.18;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`;

const fragmentShader = /* glsl */ `
uniform sampler2D uTex; uniform float uVel; uniform float uHover; uniform float uFocus; uniform float uReady;
varying vec2 vUv;
void main(){
  vec2 uv = (vUv - 0.5) * (1.0 - uHover * 0.06) + 0.5;     // subtle zoom on hover
  float shift = uVel * 0.025;
  vec3 col = vec3(
    texture2D(uTex, uv + vec2(shift, 0.0)).r,
    texture2D(uTex, uv).g,
    texture2D(uTex, uv - vec2(shift, 0.0)).b);
  col = mix(vec3(dot(col, vec3(0.299, 0.587, 0.114))), col, 0.35 + 0.65 * uFocus); // desaturate side cards
  col *= 0.45 + 0.55 * uFocus;
  // rounded corners
  vec2 d = abs(vUv - 0.5) * 2.0;
  float r = 0.05;
  vec2 q = max(d - (1.0 - r), 0.0) / r;
  float mask = 1.0 - smoothstep(0.85, 1.0, length(q));
  gl_FragColor = vec4(col, mask * uReady);
}`;

export function initProjects() {
  const section = document.querySelector(".projects");
  const canvas = section.querySelector(".projects__canvas");
  const n = PROJECTS.length;

  // ---------- DOM ----------
  const $ = (s) => section.querySelector(s);
  const dots = $(".js-proj-dots");
  dots.innerHTML = PROJECTS.map(() => "<li></li>").join("");
  $(".js-proj-total").textContent = String(n).padStart(2, "0");
  const infoEls = [".js-proj-client", ".js-proj-title", ".js-proj-desc", ".js-proj-tags"].map((s) => $(s));

  function fillInfo(i) {
    const p = PROJECTS[i];
    $(".js-proj-client").textContent = p.client;
    $(".js-proj-title").textContent = p.title;
    $(".js-proj-desc").textContent = p.desc;
    $(".js-proj-tags").innerHTML = p.tags.map((t) => `<li>${t}</li>`).join("");
    $(".js-proj-index").textContent = String(i + 1).padStart(2, "0");
    [...dots.children].forEach((d, k) => d.classList.toggle("is-active", k === i));
  }
  let active = 0;
  fillInfo(0);
  function setActive(i) {
    if (i === active) return;
    active = i;
    gsap.timeline()
      .to(infoEls, { y: -16, opacity: 0, duration: 0.25, stagger: 0.03, ease: "power2.in" })
      .add(() => fillInfo(i))
      .fromTo(infoEls, { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.05, ease: "expo.out" });
  }

  // ---------- Three ----------
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);

  // Cards sit on the inside of a cylinder around the camera
  const R = 7, W = 4, H = 3, STEP = 0.78;
  const geo = new THREE.PlaneGeometry(W, H, 48, 1);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const a = pos.getX(i) / R;
    pos.setXYZ(i, R * Math.sin(a), pos.getY(i), R * (1 - Math.cos(a)));
  }

  const loader = new THREE.TextureLoader();
  loader.crossOrigin = "anonymous";
  const ring = new THREE.Group();
  scene.add(ring);
  const meshes = PROJECTS.map((p, i) => {
    const uniforms = {
      uTex: { value: null }, uVel: { value: 0 }, uHover: { value: 0 }, uFocus: { value: 0 }, uReady: { value: 0 },
    };
    uniforms.uTex.value = loader.load(IMG + p.img, (t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      gsap.to(uniforms.uReady, { value: 1, duration: 1 });
    });
    const mesh = new THREE.Mesh(geo, new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms, transparent: true }));
    mesh.position.z = -R;
    mesh.userData.index = i;
    const pivot = new THREE.Object3D();
    pivot.rotation.y = -i * STEP;
    pivot.add(mesh);
    ring.add(pivot);
    return mesh;
  });

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // narrow screens: step back so the active card fits
    camera.position.z = camera.aspect < 1 ? 4.2 : camera.aspect < 1.4 ? 1.8 : 0.4;
    camera.position.y = camera.aspect < 1 ? -0.45 : 0;
    camera.updateProjectionMatrix();
  }
  resize();
  addEventListener("resize", resize);

  // ---------- Scroll: pin and rotate the ring ----------
  const state = { target: 0, current: 0, vel: 0 };
  ScrollTrigger.create({
    trigger: section, start: "top top", end: () => "+=" + innerHeight * 0.75 * (n - 1),
    pin: true, scrub: true, invalidateOnRefresh: true,
    snap: { snapTo: 1 / (n - 1), inertia: false, duration: { min: 0.2, max: 0.6 }, ease: "power2.inOut" },
    onUpdate: (st) => {
      state.target = st.progress * (n - 1);
      setActive(Math.round(state.target));
    },
  });

  // ---------- Hover ----------
  const ray = new THREE.Raycaster();
  const mouse = new THREE.Vector2(9, 9);
  let hovered = -1;
  section.addEventListener("pointermove", (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  });
  section.addEventListener("pointerleave", () => mouse.set(9, 9));

  let visible = false;
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(section);

  renderer.setAnimationLoop(() => {
    if (!visible) return;
    const prev = state.current;
    state.current += (state.target - state.current) * 0.08;
    state.vel += ((state.current - prev) * 6 - state.vel) * 0.15;
    ring.rotation.y = state.current * STEP;

    ray.setFromCamera(mouse, camera);
    const hit = ray.intersectObjects(meshes)[0];
    hovered = hit ? hit.object.userData.index : -1;
    canvas.style.cursor = hovered >= 0 ? "pointer" : "";

    meshes.forEach((m, i) => {
      const u = m.material.uniforms;
      const dist = Math.abs(i - state.current);
      u.uFocus.value = Math.max(0, 1 - dist * 0.85);
      u.uVel.value = THREE.MathUtils.clamp(state.vel, -1, 1);
      u.uHover.value += ((hovered === i ? 1 : 0) - u.uHover.value) * 0.1;
    });
    renderer.render(scene, camera);
  });

  // click a side card → scroll to it
  canvas.addEventListener("click", () => {
    if (hovered < 0) return;
    const st = ScrollTrigger.getAll().find((s) => s.trigger === section);
    const y = st.start + (st.end - st.start) * (hovered / (n - 1));
    window.dispatchEvent(new CustomEvent("webpop:scrollto", { detail: y }));
  });
}
