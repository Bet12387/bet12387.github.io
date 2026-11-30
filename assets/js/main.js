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

  // Hero scan panel: an illustrative walk through the external checks, looping.
  // It shows the method (what gets checked), never results or figures.
  const scan = document.querySelector("[data-scan]");
  if (scan) {
    const rows = [...scan.querySelectorAll(".scan__rows li")];
    const bar = scan.querySelector(".scan__bar i");
    const set = (li, cls, label) => {
      li.classList.remove("is-scanning", "is-done");
      if (cls) li.classList.add(cls);
      li.querySelector("b").textContent = label;
    };
    if (reduce) {
      rows.forEach((li) => set(li, "is-done", "Checked"));
      if (bar) bar.style.width = "100%";
    } else {
      let i = 0;
      const step = () => {
        if (i === 0) rows.forEach((li) => set(li, null, "Queued"));
        if (i > 0) set(rows[i - 1], "is-done", "Checked");
        if (i < rows.length) {
          set(rows[i], "is-scanning", "Scanning");
          if (bar) bar.style.width = `${(i / rows.length) * 100}%`;
          i += 1;
          setTimeout(step, 1100);
        } else {
          if (bar) bar.style.width = "100%";
          i = 0;
          setTimeout(step, 3200);
        }
      };
      setTimeout(step, 900);
    }
  }

  // Services grid: hover and keyboard focus reveal details through CSS.
  // On touch screens (no hover) a tap opens one tile at a time.
  const svcRoot = document.querySelector("[data-services]");
  if (svcRoot) {
    const tiles = [...svcRoot.querySelectorAll(".svc")];
    const canHover = window.matchMedia("(hover: hover)").matches;
    const close = () => tiles.forEach((t) => t.classList.remove("is-open"));
    tiles.forEach((t) => {
      t.addEventListener("click", () => {
        if (canHover) return;
        const open = t.classList.contains("is-open");
        close();
        if (!open) t.classList.add("is-open");
      });
      t.addEventListener("keydown", (e) => {
        if (e.key === "Escape") { t.blur(); close(); }
      });
    });
  }

  doc.classList.remove("no-js");
})();
