// Durendal Labs — restrained interaction layer.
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

  // Method: live diagram linked to the steps.
  // A probe travels from outside to the core, pinging each layer it crosses, while the
  // step being read (scroll centre, hover or focus) lights the layers it concerns.
  const steps = [...document.querySelectorAll("[data-steps] .step")];
  const diagram = document.querySelector("[data-diagram]");
  if (diagram) {
    const NS = "http://www.w3.org/2000/svg";
    const names = ["PERIMETER", "IDENTITY", "NETWORK", "CLOUD", "CODE"];
    const radii = [270, 220, 170, 120, 70];
    const rings = [...diagram.querySelectorAll(".ring")];
    const labels = [...diagram.querySelectorAll(".labels text")];
    const probe = diagram.querySelector(".probe");
    const packet = diagram.querySelector(".packet");
    const pings = diagram.querySelector(".pings");
    const halo = diagram.querySelector(".core-halo");
    const readout = diagram.querySelector("[data-readout]");
    const focus = diagram.querySelector("[data-focus]");

    const light = (layers) => {
      const set = new Set(layers === "core" ? [] : layers.split(" "));
      rings.forEach((r) => r.classList.toggle("is-lit", set.has(r.dataset.layer)));
      labels.forEach((l) => l.classList.toggle("is-lit", set.has(l.dataset.layer)));
      halo.classList.toggle("is-pulsing", layers === "core" && !reduce);
    };
    const activate = (step) => {
      steps.forEach((s) => s.classList.toggle("is-active", s === step));
      light(step.dataset.layers);
      const code = step.querySelector(".mono").textContent;
      const title = step.querySelector("h3").textContent.toUpperCase();
      const scope = step.dataset.layers === "core" ? "CORE"
        : step.dataset.layers.split(" ").length === 5 ? "ALL LAYERS"
        : step.dataset.layers.split(" ").map((n) => "L" + n).join("–").replace(/–L\d–/, "–");
      focus.textContent = `${code} · ${title} · ${scope}`;
    };

    if ("IntersectionObserver" in window) {
      const so = new IntersectionObserver((entries) => {
        entries.forEach((entry) => { if (entry.isIntersecting) activate(entry.target); });
      }, { rootMargin: "-45% 0px -45% 0px" });
      steps.forEach((s) => so.observe(s));
    }
    steps.forEach((s) => {
      s.addEventListener("mouseenter", () => activate(s));
      s.addEventListener("focus", () => activate(s));
    });

    const len = probe.getTotalLength();
    const place = (p) => { packet.setAttribute("cx", p.x); packet.setAttribute("cy", p.y); };

    if (reduce) {
      place(probe.getPointAtLength(len));
      readout.textContent = "OUTSIDE → IN";
    } else {
      const ping = (r) => {
        const c = document.createElementNS(NS, "circle");
        c.setAttribute("cx", 300); c.setAttribute("cy", 300); c.setAttribute("r", r);
        pings.appendChild(c);
        setTimeout(() => c.remove(), 1200);
      };
      const TRAVEL = 4800, HOLD = 1400;
      let start = null, crossed = -1, running = false, raf = 0;
      const frame = (ts) => {
        if (!running) return;
        if (start === null) start = ts;
        const t = ts - start;
        const k = Math.min(t / TRAVEL, 1);
        const eased = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        const p = probe.getPointAtLength(eased * len);
        place(p);
        const d = Math.hypot(p.x - 300, p.y - 300);
        const layer = radii.findIndex((r, i) => d <= r && (i === radii.length - 1 || d > radii[i + 1]));
        if (layer > crossed) {
          for (let i = crossed + 1; i <= layer; i++) ping(radii[i]);
          crossed = layer;
        }
        readout.textContent = k >= 1 ? "CORE REACHED · REPORT"
          : layer >= 0 ? `SCANNING L${layer} · ${names[layer]}` : "APPROACHING PERIMETER";
        if (t >= TRAVEL + HOLD) { start = ts; crossed = -1; }
        raf = requestAnimationFrame(frame);
      };
      // Animate only while the diagram is on screen
      const vo = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting && !running) { running = true; start = null; raf = requestAnimationFrame(frame); }
        if (!entry.isIntersecting && running) { running = false; cancelAnimationFrame(raf); }
      });
      vo.observe(diagram);
    }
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

  // Written-on-scroll text.
  // Headings are typed character by character behind a lime caret; body copy
  // rises in word by word. Each block runs once, when it scrolls into view.
  const TYPE_SEL = ".hero__title, .display, .manifesto__statement, .closing__title, .eyebrow, .section-id";
  const WORD_SEL = ".hero__lede, .capabilities__intro, .services__intro, .work__intro, .method__text > p, .principles p, .case p, .tile p, .step p";

  // Wrap every character of an element's text nodes, keeping inner markup (em, br, spans).
  const splitChars = (el) => {
    const chars = [];
    const walk = (node) => {
      [...node.childNodes].forEach((child) => {
        if (child.nodeType === 3) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            const word = document.createElement("span");
            word.className = "tw-word";
            [...part].forEach((ch) => {
              const s = document.createElement("span");
              s.className = "tw-char";
              s.textContent = ch;
              word.appendChild(s);
              chars.push(s);
            });
            frag.appendChild(word);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === 1 && child.tagName !== "BR") {
          walk(child);
        }
      });
    };
    walk(el);
    return chars;
  };

  const splitWords = (el) => {
    let i = 0;
    const walk = (node) => {
      [...node.childNodes].forEach((child) => {
        if (child.nodeType === 3) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            const w = document.createElement("span");
            w.className = "wr-word";
            w.textContent = part;
            w.style.transitionDelay = `${Math.min(i++ * 22, 900)}ms`;
            frag.appendChild(w);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === 1 && child.tagName !== "BR") {
          walk(child);
        }
      });
    };
    walk(el);
  };

  const typeOut = (el, chars) => {
    const caret = document.createElement("span");
    caret.className = "tw-caret";
    caret.setAttribute("aria-hidden", "true");
    // The hero title is typed at a deliberate pace; other headings stay quick.
    const step = el.matches(".hero__title") ? Math.max(40, 3400 / chars.length) : Math.max(9, Math.min(34, 1100 / Math.max(chars.length, 1)));
    let i = 0;
    const tick = () => {
      if (i < chars.length) {
        const c = chars[i++];
        c.classList.add("on");
        c.after(caret);
        setTimeout(tick, step);
      } else {
        setTimeout(() => caret.classList.add("is-done"), 900);
        setTimeout(() => caret.remove(), 1600);
      }
    };
    tick();
  };

  if (!reduce && "IntersectionObserver" in window) {
    const typed = new Map();
    document.querySelectorAll(TYPE_SEL).forEach((el) => {
      const clone = el.cloneNode(true);
      clone.querySelectorAll("br").forEach((br) => br.replaceWith(" "));
      el.setAttribute("aria-label", clone.textContent.replace(/\s+/g, " ").trim());
      el.classList.add("tw-host");
      typed.set(el, splitChars(el));
    });
    document.querySelectorAll(WORD_SEL).forEach((el) => {
      el.classList.add("wr-host");
      splitWords(el);
    });
    const wo = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        wo.unobserve(el);
        if (typed.has(el)) typeOut(el, typed.get(el));
        else el.classList.add("is-in");
      });
    }, { threshold: 0.25, rootMargin: "0px 0px -8% 0px" });
    typed.forEach((_, el) => wo.observe(el));
    document.querySelectorAll(".wr-host").forEach((el) => wo.observe(el));
  }

  doc.classList.remove("no-js");
})();
