// Durendal Labs — restrained interaction layer.
// Scroll reveals, solid nav on scroll, active method step. No dependencies.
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

  // Hero panel: global threat watch. Reads data/threats.json, refreshed every 3 hours by a
  // GitHub Action from public feeds (SANS ISC DShield attack sources, CISA KEV). Real data only:
  // if the file can't be read, the panel says so instead of showing anything made up.
  const watch = document.querySelector("[data-watch]");
  if (watch) {
    const NS = "http://www.w3.org/2000/svg";
    const $ = (sel) => watch.querySelector(sel);
    const pts = $("[data-watch-points]");
    const list = $("[data-watch-countries]");
    const kev = $("[data-watch-kev]");
    const row = (left, right) => {
      const li = document.createElement("li");
      const s = document.createElement("span"); s.textContent = left;
      const b = document.createElement("b"); b.textContent = right;
      li.append(s, b);
      return li;
    };
    const fail = () => {
      list.replaceChildren(row("Feed temporarily unavailable", "—"));
      kev.replaceChildren(row("Feed temporarily unavailable", "—"));
      $("[data-watch-updated]").textContent = "Offline";
    };
    fetch("data/threats.json", { cache: "no-cache" })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d) => {
        const when = new Date(d.generatedAt);
        const hrs = (Date.now() - when) / 36e5;
        const hhmm = when.toISOString().slice(11, 16);
        $("[data-watch-updated]").textContent = hrs < 20
          ? `Updated ${hhmm} UTC`
          : `Updated ${when.toISOString().slice(0, 10)}`;
        $("[data-watch-infocon]").textContent = `Infocon · ${d.infocon}`;

        const countries = d.attackSources.countries;
        const top = countries.slice(0, 4);
        const marks = [];
        countries.forEach((c, i) => {
          const x = c.lon + 180, y = 80 - Math.max(-58, Math.min(80, c.lat));
          const r = 1.4 + Math.sqrt(c.share) * 5;
          const g = document.createElementNS(NS, "g");
          const ring = document.createElementNS(NS, "circle");
          ring.setAttribute("class", "watch__ring");
          ring.setAttribute("cx", x); ring.setAttribute("cy", y); ring.setAttribute("r", r);
          ring.style.animationDelay = `${(i * 0.37) % 3.2}s`;
          const dot = document.createElementNS(NS, "circle");
          dot.setAttribute("class", "watch__pt");
          dot.setAttribute("cx", x); dot.setAttribute("cy", y); dot.setAttribute("r", r);
          const t = document.createElementNS(NS, "title");
          t.textContent = `${c.name}: ${(c.share * 100).toFixed(1)}% of reports`;
          dot.appendChild(t);
          g.append(ring, dot);
          pts.appendChild(g);
          marks.push(dot);
        });
        list.replaceChildren(...top.map((c) => row(c.name, `${(c.share * 100).toFixed(1)}%`)));

        const fmt = (iso) => new Date(iso + "T00:00:00Z").toLocaleDateString("en-GB", { day: "2-digit", month: "short", timeZone: "UTC" }).toUpperCase();
        kev.replaceChildren(...d.exploited.latest.slice(0, 3).map((v) => row(`${v.cve} · ${v.product.toLowerCase().startsWith(v.vendor.toLowerCase()) ? v.product : v.vendor + " " + v.product}`, fmt(v.added))));

        // Walk through the top sources, lighting the row and its point together.
        const rows = [...list.children];
        let k = 0;
        const light = () => {
          rows.forEach((li, i) => li.classList.toggle("is-active", i === k));
          marks.forEach((m, i) => m.classList.toggle("is-active", i === k));
        };
        light();
        if (!reduce && rows.length > 1) setInterval(() => { k = (k + 1) % rows.length; light(); }, 2600);
      })
      .catch(fail);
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
