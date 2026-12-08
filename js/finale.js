import { gsap } from "gsap";
import { initHero } from "./hero.js";

const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

export function initFinale() {
  // ---------- FAQ: animated <details> (native element keeps keyboard + screen reader support) ----------
  document.querySelectorAll(".qa").forEach((qa) => {
    const summary = qa.querySelector("summary");
    const body = qa.querySelector(".qa__body");
    summary.addEventListener("click", (e) => {
      e.preventDefault();
      if (qa.open) {
        gsap.to(body, { height: 0, duration: 0.5, ease: "expo.inOut", onComplete: () => { qa.open = false; gsap.set(body, { clearProps: "height" }); } });
      } else {
        qa.open = true;
        gsap.from(body, { height: 0, duration: 0.6, ease: "expo.out", clearProps: "height" });
        gsap.from(body.children, { y: 12, opacity: 0, duration: 0.6, ease: "expo.out", delay: 0.1 });
      }
    });
  });
  gsap.from(".qa", {
    y: 30, opacity: 0, duration: 0.9, stagger: 0.05, ease: "expo.out",
    scrollTrigger: { trigger: ".faq__list", start: "top 85%" },
  });

  // ---------- CTA: the pink "." returns, big centered ----------
  let blob = { intro: 1 };
  try {
    blob = initHero(document.querySelector(".cta__canvas"), { centered: true });
  } catch (err) {
    console.warn("WebGL unavailable for CTA", err);
  }
  gsap.timeline({ scrollTrigger: { trigger: ".cta", start: "top 65%" } })
    .to(blob, { intro: 1, duration: reduced ? 0.01 : 2, ease: "elastic.out(1, 0.5)" })
    .to(".cta .reveal-line > span", { y: 0, duration: 1.2, stagger: 0.1, ease: "expo.out" }, 0.1)
    .from(".cta__text, .cta__actions", { y: 30, opacity: 0, duration: 1, stagger: 0.1, ease: "expo.out" }, 0.5);

  // ---------- Blog ----------
  gsap.from(".post", {
    y: 80, opacity: 0, duration: 1.2, stagger: 0.12, ease: "expo.out",
    scrollTrigger: { trigger: ".blog__grid", start: "top 85%" },
  });

  // ---------- Footer: giant wordmark letters rise ----------
  const word = document.querySelector(".footer__word");
  word.innerHTML = [...word.childNodes]
    .map((n) => (n.nodeType === 3 ? [...n.textContent].map((c) => `<span class="ch">${c}</span>`).join("") : `<span class="ch">${n.outerHTML}</span>`))
    .join("");
  gsap.set(".footer__word .ch", { display: "inline-block" });
  gsap.from(".footer__word .ch", {
    yPercent: 100, opacity: 0, duration: 1.4, stagger: 0.06, ease: "expo.out",
    scrollTrigger: { trigger: ".footer__word", start: "top 95%" },
  });
}
