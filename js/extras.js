import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

export function initExtras() {
  // ---------- Stats: count up once in view ----------
  document.querySelectorAll(".js-count-up").forEach((el) => {
    const to = +el.dataset.to, dec = +(el.dataset.decimals || 0);
    const obj = { v: 0 };
    gsap.to(obj, {
      v: to, duration: reduced ? 0 : 2.2, ease: "expo.out",
      onUpdate: () => (el.textContent = obj.v.toFixed(dec)),
      scrollTrigger: { trigger: ".stats__grid", start: "top 85%", once: true },
    });
  });

  // ---------- Marquee: loops forever, speeds up & skews with scroll velocity ----------
  const track = document.querySelector(".marquee__track");
  track.innerHTML += track.innerHTML; // two copies → seamless loop at -50%
  const loop = gsap.to(track, { xPercent: -50, duration: 40, ease: "none", repeat: -1 });
  if (!reduced) {
    let skewTarget = 0;
    ScrollTrigger.create({
      trigger: ".marquee", start: "top bottom", end: "bottom top",
      onUpdate: (self) => {
        const v = self.getVelocity();
        loop.timeScale(1 + Math.min(Math.abs(v) / 300, 6));
        skewTarget = gsap.utils.clamp(-12, 12, v / -120);
      },
      onLeave: () => loop.timeScale(1),
      onLeaveBack: () => loop.timeScale(1),
    });
    // settle back to normal speed when scrolling stops
    gsap.ticker.add(() => {
      loop.timeScale(gsap.utils.interpolate(loop.timeScale(), 1, 0.04));
      skewTarget *= 0.9;
      if (Math.abs(skewTarget) > 0.01) gsap.set(track, { skewX: skewTarget });
      else if (skewTarget) { skewTarget = 0; gsap.set(track, { skewX: 0 }); }
    });
  } else {
    loop.pause();
  }

  // ---------- Testimonials: drag, buttons, tilt with motion ----------
  const rail = document.querySelector(".js-quotes");
  const quotes = [...rail.children];
  const stepSize = () => quotes[0].offsetWidth + 24;
  document.querySelector(".js-prev").addEventListener("click", () => rail.scrollBy({ left: -stepSize(), behavior: "smooth" }));
  document.querySelector(".js-next").addEventListener("click", () => rail.scrollBy({ left: stepSize(), behavior: "smooth" }));

  let down = null;
  rail.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse") return; // touch already scrolls natively
    down = { x: e.clientX, left: rail.scrollLeft, moved: false };
  });
  addEventListener("pointermove", (e) => {
    if (!down) return;
    const dx = e.clientX - down.x;
    if (Math.abs(dx) > 4 && !down.moved) { down.moved = true; rail.classList.add("is-dragging"); }
    rail.scrollLeft = down.left - dx;
  });
  addEventListener("pointerup", () => {
    if (!down) return;
    down = null;
    rail.classList.remove("is-dragging");
    // snap to the nearest card after a drag
    rail.scrollTo({ left: Math.round(rail.scrollLeft / stepSize()) * stepSize(), behavior: "smooth" });
  });

  if (!reduced) {
    let last = rail.scrollLeft, tilt = 0;
    gsap.ticker.add(() => {
      const v = rail.scrollLeft - last;
      last = rail.scrollLeft;
      const next = tilt + (gsap.utils.clamp(-14, 14, -v * 0.6) - tilt) * 0.12;
      if (Math.abs(next - tilt) < 0.01) return; // idle: don't touch the DOM
      tilt = next;
      gsap.set(quotes, { rotateY: tilt });
    });
    gsap.from(quotes, {
      x: 160, opacity: 0, duration: 1.2, stagger: 0.08, ease: "expo.out",
      scrollTrigger: { trigger: rail, start: "top 85%" },
    });

    // ---------- Why: tiles rise in ----------
    gsap.from(".tile", {
      y: 100, opacity: 0, rotateX: -20, duration: 1.2, stagger: 0.1, ease: "expo.out",
      scrollTrigger: { trigger: ".why__tiles", start: "top 85%" },
    });
  }
}
