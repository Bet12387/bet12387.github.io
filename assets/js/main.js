// The Uninteresting Company — restrained interaction layer.
// Scroll reveals, solid nav on scroll, band parallax, active method step. No dependencies.
(() => {
  const doc = document.documentElement;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Footer year
  const year = document.querySelector("[data-year]");
  if (year) year.textContent = new Date().getFullYear();

  // Navigation becomes solid once the hero is left behind
  const nav = document.querySelector("[data-nav]");
  const onScroll = () => nav && nav.classList.toggle("is-solid", window.scrollY > 40);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  // Reveals
  const targets = document.querySelectorAll(".reveal, .diagram");
  if (reduce || !("IntersectionObserver" in window)) {
    targets.forEach((el) => el.classList.add("is-visible"));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    targets.forEach((el) => io.observe(el));
  }

  // Method: highlight the step closest to the viewport centre
  const steps = [...document.querySelectorAll("[data-steps] .step")];
  if (steps.length && "IntersectionObserver" in window) {
    const so = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          steps.forEach((s) => s.classList.remove("is-active"));
          entry.target.classList.add("is-active");
        }
      });
    }, { rootMargin: "-45% 0px -45% 0px" });
    steps.forEach((s) => so.observe(s));
  }

  // Band parallax, light and capped
  const para = document.querySelector("[data-parallax]");
  if (para && !reduce) {
    let ticking = false;
    const update = () => {
      const r = para.parentElement.getBoundingClientRect();
      const vh = window.innerHeight;
      if (r.bottom > 0 && r.top < vh) {
        const progress = (vh - r.top) / (vh + r.height); // 0 → 1
        para.style.transform = `translate3d(0, ${(progress - 0.5) * -8}%, 0)`;
      }
      ticking = false;
    };
    window.addEventListener("scroll", () => {
      if (!ticking) { requestAnimationFrame(update); ticking = true; }
    }, { passive: true });
    update();
  }

  doc.classList.remove("no-js");
})();
