import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const canHover = matchMedia("(hover: hover)").matches;

// Wrap each word in a span; returns the spans
function splitWords(el, cls) {
  const words = el.innerHTML.trim().split(/\s+(?![^<]*>)/); // keep inline tags (e.g. the pink dot) intact
  el.innerHTML = words.map((w) => `<span class="${cls}">${w}</span>`).join(" ");
  return [...el.querySelectorAll(`.${cls}`)];
}

// Group words into masked lines by their rendered row
// shortcut: lines are measured once on load, not on resize — fine for a pitch demo, re-split on resize if needed
function splitLines(el) {
  const words = splitWords(el, "wl");
  const rows = [];
  words.forEach((w) => {
    const top = w.offsetTop;
    const row = rows.find((r) => Math.abs(r.top - top) < 4);
    row ? row.words.push(w) : rows.push({ top, words: [w] });
  });
  el.innerHTML = rows.map((r) => `<span class="line"><span>${r.words.map((w) => w.innerHTML).join(" ")}</span></span>`).join("");
  return el.querySelectorAll(".line > span");
}

export function initSections() {
  // ---------- Heading line reveals ----------
  document.querySelectorAll(".split-lines").forEach((h) => {
    const lines = splitLines(h);
    gsap.from(lines, {
      yPercent: 110, duration: 1.2, stagger: 0.08, ease: "expo.out",
      scrollTrigger: { trigger: h, start: "top 85%" },
    });
  });

  // ---------- Generic fade-up ----------
  gsap.utils.toArray(".reveal-up").forEach((el) =>
    gsap.to(el, { opacity: 1, y: 0, duration: 1, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 90%" } })
  );

  // ---------- Intro: words light up as you scroll ----------
  document.querySelectorAll(".js-words").forEach((p) => {
    const words = splitWords(p, "w");
    gsap.to(words, {
      opacity: 1, stagger: 0.1, ease: "none",
      scrollTrigger: { trigger: p, start: "top 80%", end: "bottom 45%", scrub: true },
    });
  });

  // ---------- Intro: 3D browser stack ----------
  const stage = document.querySelector(".stage");
  const layers = gsap.utils.toArray(".stage [data-depth]");
  gsap.set(stage, { rotateY: -16, rotateX: 10 });
  layers.forEach((el) => gsap.set(el, { z: +el.dataset.depth * 45 }));

  if (!reduced) {
    // windows fly in from depth, then drift at different speeds while scrolling
    gsap.from(layers, {
      opacity: 0, z: -400, rotateX: -25, duration: 1.6, stagger: 0.12, ease: "expo.out",
      scrollTrigger: { trigger: ".intro__stage", start: "top 80%" },
    });
    layers.forEach((el) =>
      gsap.fromTo(el, { y: +el.dataset.depth * 30 }, {
        y: -el.dataset.depth * 30, ease: "none",
        scrollTrigger: { trigger: ".intro", start: "top bottom", end: "bottom top", scrub: true },
      })
    );
    if (canHover) {
      const section = document.querySelector(".intro");
      section.addEventListener("pointermove", (e) => {
        const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5;
        gsap.to(stage, { rotateY: -16 + nx * 18, rotateX: 10 - ny * 14, duration: 1.2, ease: "power3.out" });
      });
      section.addEventListener("pointerleave", () => gsap.to(stage, { rotateY: -16, rotateX: 10, duration: 1.4 }));
    }
  }

  // ---------- Services: pinned horizontal scroll on desktop ----------
  const track = document.querySelector(".services__track");
  const mm = gsap.matchMedia();
  mm.add("(min-width: 901px)", () => {
    const distance = () => track.scrollWidth - innerWidth;
    gsap.to(track, {
      x: () => -distance(), ease: "none",
      scrollTrigger: {
        trigger: ".services", start: "top top", end: () => "+=" + distance(),
        pin: true, scrub: 1, invalidateOnRefresh: true,
        onUpdate: (st) => gsap.set(".js-progress", { scaleX: st.progress }),
      },
    });
  });
  if (!reduced) {
    gsap.from(".card", {
      y: 80, opacity: 0, rotateY: -12, duration: 1.2, stagger: 0.07, ease: "expo.out",
      scrollTrigger: { trigger: ".services__viewport", start: "top 85%" },
    });
  }

  // ---------- Card 3D tilt + spotlight ----------
  if (canHover && !reduced) {
    document.querySelectorAll(".card, .tile").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        card.style.setProperty("--mx", `${x * 100}%`);
        card.style.setProperty("--my", `${y * 100}%`);
        gsap.to(card, { rotateY: (x - 0.5) * 14, rotateX: (0.5 - y) * 12, duration: 0.5, ease: "power2.out" });
      });
      card.addEventListener("pointerleave", () => gsap.to(card, { rotateY: 0, rotateX: 0, duration: 0.9, ease: "elastic.out(1, 0.5)" }));
    });
  }
}
