import { gsap } from "gsap";

const GAP = 720; // px of depth between steps

export function initProcess() {
  const cards = gsap.utils.toArray(".step-card");
  const steps = gsap.utils.toArray(".steps li");
  const fill = document.querySelector(".js-steps-fill");
  const floor = document.querySelector(".tunnel__floor");
  const n = cards.length;
  const mm = gsap.matchMedia();

  // Desktop: pin and fly the camera forward through the cards
  mm.add("(min-width: 901px)", () => {
    let active = -1;
    const render = (p) => {
      const z = p * (n - 1) * GAP;
      cards.forEach((card, i) => {
        const rel = i * GAP - z; // >0 ahead of us, <0 behind
        const side = i % 2 ? 1 : -1;
        const ahead = Math.max(rel, 0) / GAP;
        const x = side * Math.min(ahead, 2.5) * 480;
        const y = -Math.min(ahead, 2.5) * 170;
        const rot = -side * Math.min(ahead, 1) * 12;
        const opacity = rel < 0 ? Math.max(0, 1 + rel / 320) : Math.max(0, 1 - ahead * 0.38);
        card.style.transform = `translateY(-50%) translate3d(${x}px, ${y}px, ${-rel}px) rotateY(${rot}deg)`;
        card.style.opacity = opacity;
        card.style.visibility = opacity <= 0.01 ? "hidden" : "visible";
        card.style.zIndex = String(n - i);
      });
      floor.style.backgroundPosition = `0 ${z * 0.9}px`;
      fill.style.transform = `scaleY(${p})`;
      const a = Math.min(n - 1, Math.round(p * (n - 1)));
      if (a !== active) {
        active = a;
        steps.forEach((s, k) => s.classList.toggle("is-active", k === a));
      }
    };
    const proxy = { p: 0 };
    render(0);
    const tween = gsap.to(proxy, {
      p: 1, ease: "none", onUpdate: () => render(proxy.p),
      scrollTrigger: {
        trigger: ".process", start: "top top", end: () => "+=" + innerHeight * 0.7 * (n - 1),
        pin: true, scrub: 1, invalidateOnRefresh: true,
        snap: { snapTo: 1 / (n - 1), inertia: false, duration: { min: 0.2, max: 0.5 }, ease: "power1.inOut" },
      },
    });
    return () => { tween.kill(); cards.forEach((c) => (c.style.cssText = "")); };
  });

  // Mobile: simple stacked reveal
  mm.add("(max-width: 900px)", () => {
    cards.forEach((card) =>
      gsap.from(card, { y: 50, opacity: 0, duration: 1, ease: "expo.out", scrollTrigger: { trigger: card, start: "top 90%" } })
    );
  });
}
