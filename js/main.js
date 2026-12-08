import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { initHero } from "./hero.js";
import { initSections } from "./sections.js";
import { initProjects } from "./projects.js";
import { initProcess } from "./process.js";
import { initExtras } from "./extras.js";
import { initFinale } from "./finale.js";

gsap.registerPlugin(ScrollTrigger);
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---------- Smooth scroll ----------
const lenis = new Lenis({ lerp: 0.1 });
lenis.stop();
lenis.on("scroll", ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);

// ---------- Nav: solid after hero, hide on scroll down ----------
const nav = document.querySelector(".nav");
let lastY = 0;
const progressBar = document.querySelector(".scroll-progress span");
const dock = document.querySelector(".dock");
lenis.on("scroll", ({ scroll, limit }) => {
  if (progressBar) progressBar.style.transform = `scaleX(${limit ? scroll / limit : 0})`;
  // dock shows after the hero, hides over the footer so it never covers the contact details
  if (dock) dock.classList.toggle("is-visible", scroll > innerHeight * 0.8 && scroll < limit - innerHeight * 0.6);
  nav.classList.toggle("is-scrolled", scroll > innerHeight * 0.8);
  nav.classList.toggle("is-hidden", scroll > 400 && scroll > lastY);
  lastY = scroll;
});
document.querySelectorAll('a[href^="#"]').forEach((a) =>
  a.addEventListener("click", (e) => {
    const target = a.getAttribute("href");
    if (target.length > 1) { e.preventDefault(); lenis.scrollTo(target, { offset: -80 }); }
  })
);

// ---------- Magnetic buttons ----------
if (matchMedia("(hover: hover)").matches && !reduced) {
  document.querySelectorAll(".magnetic").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      gsap.to(el, { x: (e.clientX - r.left - r.width / 2) * 0.3, y: (e.clientY - r.top - r.height / 2) * 0.35, duration: 0.4 });
    });
    el.addEventListener("pointerleave", () => gsap.to(el, { x: 0, y: 0, duration: 0.7, ease: "elastic.out(1, 0.4)" }));
  });
}

// ---------- 3D hero ----------
let hero = { intro: 1 };
try {
  hero = initHero(document.querySelector(".hero__canvas"), { video: document.querySelector(".hero__video"), centered: true });
} catch (err) {
  console.warn("WebGL unavailable, hero falls back to gradient", err);
}

// ---------- Preloader → hero intro ----------
const counter = { v: 0 };
const countEl = document.querySelector(".js-count");
const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
// line-splitting needs the real font metrics
// pinned sections must be created in page order
fontsReady.then(() => { initSections(); initProjects(); initProcess(); initExtras(); initFinale(); ScrollTrigger.refresh(); });
addEventListener("webpop:scrollto", (e) => lenis.scrollTo(e.detail, { duration: 1.4 }));
const k = reduced ? 0.2 : 1; // speed factor

const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
tl.to(".preloader__letters span", { y: 0, duration: 1 * k, stagger: 0.06 * k })
  .to(counter, {
    v: 100, duration: 2 * k, ease: "power2.inOut",
    onUpdate: () => (countEl.textContent = Math.round(counter.v)),
  }, 0.2 * k)
  .to(".preloader__bar span", { scaleX: 1, duration: 2 * k, ease: "power2.inOut" }, 0.2 * k)
  .to(".preloader__dot", { scale: 1, duration: 0.6 * k, ease: "back.out(3)" }, 1.4 * k)
  .addPause("+=0", () => fontsReady.then(() => tl.play()))
  // letters leave, the pink dot swallows the screen, then the curtain lifts
  .to(".preloader__letters span", { y: "-105%", duration: 0.6 * k, stagger: 0.04 * k, ease: "expo.in" })
  .to(".preloader__meta, .preloader__bar", { opacity: 0, duration: 0.3 * k }, "<")
  .to(".preloader__dot", { scale: 90, duration: 0.9 * k, ease: "expo.in" }, "-=0.25")
  .to(".preloader", { clipPath: "inset(0 0 100% 0)", duration: 1 * k, ease: "expo.inOut" })
  .add(() => {
    document.body.classList.remove("is-loading");
    document.querySelector(".preloader").remove();
    lenis.start();
  })
  // hero intro, overlapping the curtain
  .to(hero, { intro: 1, duration: 1.8 * k, ease: "elastic.out(1, 0.55)" }, "-=0.7")
  .to(".hero .reveal-line > span", { y: 0, duration: 1.2 * k, stagger: 0.09 * k }, "<0.1")
  .to(".hero .fade-up", { opacity: 1, y: 0, duration: 1 * k, stagger: 0.08 * k }, "<0.4")
  .fromTo(".nav", { y: -40, opacity: 0 }, { y: 0, opacity: 1, duration: 1 * k, clearProps: "transform,opacity" }, "<");

// ---------- Hero text parallax on scroll ----------
gsap.to(".hero__inner", {
  yPercent: -6, ease: "none", // no fade: the hero is now readable content, not a backdrop
  scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
});
