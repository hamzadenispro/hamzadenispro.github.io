/* Hamza Denis — portfolio interactions */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const body = document.body;
  const FR = root.lang !== "en";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ── Smooth scroll ── */
  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  const scrollTo = (target, opts = {}) => {
    if (lenis) lenis.scrollTo(target, { offset: 0, duration: 1.4, ...opts });
    else (typeof target === "number" ? window.scrollTo({ top: target, behavior: reduce ? "auto" : "smooth" }) : target.scrollIntoView({ behavior: reduce ? "auto" : "smooth" }));
  };
  let locks = 0;
  const lockScroll = (on) => {
    locks = Math.max(0, locks + (on ? 1 : -1));
    if (locks) { lenis && lenis.stop(); root.style.overflow = "hidden"; }
    else { lenis && lenis.start(); root.style.overflow = ""; }
  };

  /* ── Split helpers ── */
  $$("[data-letters]").forEach((el) => {
    const t = el.textContent;
    el.textContent = "";
    [...t].forEach((c, i) => { const s = document.createElement("span"); s.className = "ch"; s.style.setProperty("--i", i); s.textContent = c; el.appendChild(s); });
  });
  $$("[data-split]").forEach((el) => {
    const words = el.textContent.trim().split(/\s+/);
    el.setAttribute("aria-label", el.textContent.trim());
    el.innerHTML = words.map((w, i) => `<span class="w" aria-hidden="true"><span style="--i:${i}">${w}</span></span>`).join(" ");
  });
  // Word-by-word scrub (keeps <sup>, <strong>)
  $$("[data-scrub]").forEach((el) => {
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) frag.appendChild(document.createTextNode(part));
            else { const s = document.createElement("span"); s.className = "w"; s.textContent = part; frag.appendChild(s); }
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) {
          if (n.tagName === "SUP") n.classList.add("w"); else walk(n);
        }
      });
    };
    walk(el);
  });

  /* ── Preloader ── */
  const loader = $(".loader");
  const count = $("[data-loader-count]");
  const bar = $(".loader__bar i");
  const ready = () => { body.classList.remove("is-loading"); body.classList.add("is-ready"); setTimeout(() => $$(".hero .reveal").forEach((el) => el.classList.add("is-in")), 900); };
  if (reduce || !loader) { loader && loader.remove(); ready(); }
  else {
    let n = 0, done = false;
    const finish = () => {
      if (done) return; done = true;
      count.textContent = "100"; bar.style.width = "100%";
      setTimeout(() => { loader.classList.add("is-done"); ready(); }, 250);
      setTimeout(() => loader.remove(), 1500);
    };
    const tick = () => {
      if (done) return;
      const loaded = document.readyState === "complete";
      n = Math.min(loaded ? n + 4 : Math.min(n + 1.6, 86), 100);
      count.textContent = String(Math.floor(n)).padStart(3, "0");
      bar.style.width = n + "%";
      if (n >= 100) finish(); else setTimeout(tick, 18);
    };
    tick();
    setTimeout(finish, 4000);
  }

  /* ── Clock & year ── */
  const clocks = $$("[data-clock]");
  const fmt = new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Paris" });
  const tickClock = () => clocks.forEach((c) => (c.textContent = fmt.format(new Date())));
  tickClock(); setInterval(tickClock, 15000);
  $$("[data-year]").forEach((y) => (y.textContent = new Date().getFullYear()));

  /* ── Roles cycling ── */
  const roles = $$("[data-roles] li");
  if (roles.length) {
    let r = 0;
    roles[0].classList.add("is-on");
    setInterval(() => { roles[r].classList.remove("is-on"); r = (r + 1) % roles.length; roles[r].classList.add("is-on"); }, 1800);
  }

  /* ── Education progress ── */
  $$(".edu__progress").forEach((p) => {
    const a = new Date(p.dataset.start), b = new Date(p.dataset.end);
    const pct = clamp(((Date.now() - a) / (b - a)) * 100, 0, 100);
    p.closest(".edu__row").style.setProperty("--pct", pct.toFixed(1) + "%");
    $(".edu__pct", p).textContent = FR ? `${Math.round(pct)} % effectué` : `${Math.round(pct)}% done`;
  });

  /* ── Counters ── */
  const nf = new Intl.NumberFormat(FR ? "fr-FR" : "en-GB");
  const runCount = (el) => {
    if (el.dataset.done) return; el.dataset.done = 1;
    const to = +el.dataset.count;
    if (reduce) { el.textContent = nf.format(to); return; }
    const t0 = performance.now(), dur = to < 10 ? 900 : 1800;
    const step = (t) => {
      const k = clamp((t - t0) / dur, 0, 1), e = 1 - Math.pow(1 - k, 4);
      el.textContent = nf.format(Math.round(to * e));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  /* ── Reveal on intersection ── */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("is-in");
      $$("[data-count]", e.target).forEach(runCount);
      if (e.target.matches("[data-count]")) runCount(e.target);
      io.unobserve(e.target);
    });
  }, { rootMargin: "0px 0px -10% 0px", threshold: 0.12 });
  $$(".reveal, [data-split], .edu__row, .proj, .num, .chart").forEach((el) => io.observe(el));

  /* ── Video ── */
  const vframe = $("[data-video]");
  const video = vframe && $("video", vframe);
  const playVideo = () => {
    if (!video) return;
    video.controls = true;
    vframe.classList.add("is-playing");
    const p = video.play();
    p && p.catch(() => {});
  };
  vframe && $(".video__play", vframe).addEventListener("click", playVideo);
  video && video.addEventListener("ended", () => { vframe.classList.remove("is-playing"); video.controls = false; video.load(); });
  $$("[data-play-video]").forEach((a) => a.addEventListener("click", (e) => {
    e.preventDefault();
    scrollTo(vframe, { offset: -120, onComplete: playVideo });
    if (!lenis) setTimeout(playVideo, 700);
  }));

  /* ── Anchor links ── */
  const menu = $(".menu"), burger = $(".nav__burger");
  const closeMenu = () => {
    if (!menu.classList.contains("is-open")) return;
    menu.classList.remove("is-open"); menu.setAttribute("aria-hidden", "true");
    burger.setAttribute("aria-expanded", "false"); lockScroll(false);
  };
  burger.addEventListener("click", () => {
    const open = !menu.classList.contains("is-open");
    if (!open) return closeMenu();
    menu.classList.add("is-open"); menu.removeAttribute("aria-hidden");
    burger.setAttribute("aria-expanded", "true"); lockScroll(true);
  });
  $$('a[href^="#"]').forEach((a) => {
    if (a.hasAttribute("data-play-video")) return;
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      const target = id === "#top" ? 0 : $(id);
      if (target === null) return;
      e.preventDefault();
      closeMenu();
      setTimeout(() => scrollTo(target, { offset: id === "#projets" ? 0 : -20 }), menu.classList.contains("is-open") ? 300 : 0);
    });
  });

  /* ── Nav theme, active link, hide on scroll ── */
  const nav = $("[data-nav]");
  const themed = $$("[data-theme]");
  const links = $$(".nav__links a");
  const sections = links.map((l) => $(l.getAttribute("href")));
  let lastY = 0;
  const onScrollNav = () => {
    const y = window.scrollY;
    nav.classList.toggle("is-scrolled", y > 20);
    nav.classList.toggle("is-hidden", y > lastY && y > 600 && !menu.classList.contains("is-open"));
    lastY = y;
    const probe = 34;
    let theme = "light";
    for (const s of themed) {
      const r = s.getBoundingClientRect();
      if (r.top <= probe && r.bottom > probe) theme = s.dataset.theme;
    }
    nav.classList.toggle("on-dark", theme === "dark");
    nav.classList.toggle("on-accent", theme === "accent");
    // cursor color
    const mid = innerHeight / 2;
    let ct = "light";
    for (const s of themed) { const r = s.getBoundingClientRect(); if (r.top <= mid && r.bottom > mid) ct = s.dataset.theme; }
    body.classList.toggle("on-dark", ct === "dark");
    let active = -1;
    sections.forEach((s, i) => { if (s && s.getBoundingClientRect().top < innerHeight * 0.4) active = i; });
    links.forEach((l, i) => l.classList.toggle("is-active", i === active));
  };

  /* ── Marquees (speed reacts to scroll velocity) ── */
  const marquees = $$("[data-marquee]").map((el) => {
    // duplicate content for seamless loop
    if (!el.classList.contains("trust__row")) el.innerHTML += el.innerHTML;
    $$("span", el).forEach((s, i) => { if (i >= $$("span", el).length / 2) s.setAttribute("aria-hidden", "true"); });
    return { el, dir: +el.dataset.marquee, x: 0, w: 0 };
  });
  const measure = () => marquees.forEach((m) => (m.w = m.el.scrollWidth / 2));
  measure();
  let vel = 0, prevY = window.scrollY;

  /* ── Stacking cards & horizontal scroll ── */
  const jobs = $$(".job");
  const work = $("[data-hscroll]");
  const track = $("[data-track]");
  const prog = $("[data-progress]");
  const portrait = $("[data-parallax] img");
  const scrubWords = $$("[data-scrub] .w");
  const scrubEl = $("[data-scrub]");
  const footerChars = [];
  const fname = $("[data-footer-name]");
  if (fname) {
    const t = fname.textContent; fname.textContent = "";
    [...t].forEach((c) => { const s = document.createElement("span"); s.className = "ch"; s.textContent = c === " " ? "\u00a0" : c; fname.appendChild(s); footerChars.push(s); });
  }
  const isDesk = () => innerWidth > 900;
  const setWorkHeight = () => {
    if (!work || !track) return;
    if (isDesk() && !reduce) {
      const dist = track.scrollWidth - innerWidth;
      work.style.height = innerHeight + Math.max(0, dist) + "px";
    } else { work.style.height = ""; track.style.transform = ""; }
  };
  setWorkHeight();

  const frame = () => {
    const y = window.scrollY;
    vel = vel * 0.9 + (y - prevY) * 0.1; prevY = y;

    // marquees
    marquees.forEach((m) => {
      if (!m.w) return;
      const speed = reduce ? 0 : (0.6 + Math.min(Math.abs(vel) * 0.25, 8)) * m.dir;
      m.x -= speed;
      if (m.x <= -m.w) m.x += m.w;
      if (m.x > 0) m.x -= m.w;
      m.el.style.transform = `translate3d(${m.x}px,0,0)`;
    });

    if (!reduce) {
      // stacking jobs: scale down covered cards
      jobs.forEach((j, i) => {
        const next = jobs[i + 1];
        if (!next) return;
        const r = next.getBoundingClientRect();
        const topStick = parseFloat(getComputedStyle(next).top) || 0;
        const k = clamp(1 - (r.top - topStick) / innerHeight, 0, 1);
        j.style.transform = `scale(${1 - k * 0.06})`;
        j.style.filter = `brightness(${1 - k * 0.25})`;
      });

      // horizontal scroll
      if (work && track && isDesk()) {
        const r = work.getBoundingClientRect();
        const dist = track.scrollWidth - innerWidth;
        const k = clamp(-r.top / Math.max(1, r.height - innerHeight), 0, 1);
        track.style.transform = `translate3d(${-k * dist}px,0,0)`;
        if (prog) prog.style.transform = `scaleX(${k})`;
      }

      // portrait parallax
      if (portrait) {
        const r = portrait.parentElement.getBoundingClientRect();
        const k = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
        portrait.style.setProperty("--py", (k * -40).toFixed(1) + "px");
        portrait.style.transform = `translateY(${(k * -30).toFixed(1)}px) scale(1.1)`;
      }

      // footer wave
      if (footerChars.length) {
        const r = fname.getBoundingClientRect();
        const k = clamp((innerHeight - r.top) / (r.height + 200), 0, 1);
        footerChars.forEach((c, i) => (c.style.transform = `translateY(${((1 - k) * (40 + (i % 3) * 30)).toFixed(1)}%)`));
      }
    }

    // statement scrub
    if (scrubEl) {
      const r = scrubEl.getBoundingClientRect();
      const k = reduce ? 1 : clamp((innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.35), 0, 1);
      const on = Math.round(k * scrubWords.length);
      scrubWords.forEach((w, i) => w.classList.toggle("on", i < on));
    }

    onScrollNav();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);

  let rt;
  addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { measure(); setWorkHeight(); }, 150); });
  addEventListener("load", () => { measure(); setWorkHeight(); });

  /* ── Drawer (project details) ── */
  const drawer = $(".drawer");
  const dContent = $(".drawer__content", drawer);
  let lastFocus = null;
  const openDrawer = (key) => {
    const tpl = $(`template[data-detail-tpl="${key}"]`);
    if (!tpl) return;
    lastFocus = document.activeElement;
    dContent.innerHTML = "";
    dContent.appendChild(tpl.content.cloneNode(true));
    $(".drawer__panel", drawer).scrollTop = 0;
    drawer.hidden = false;
    lockScroll(true);
    requestAnimationFrame(() => requestAnimationFrame(() => drawer.classList.add("is-open")));
    $(".drawer__close", drawer).focus({ preventScroll: true });
  };
  const closeDrawer = () => {
    if (drawer.hidden) return;
    drawer.classList.remove("is-open");
    lockScroll(false);
    setTimeout(() => { drawer.hidden = true; dContent.innerHTML = ""; }, 700);
    lastFocus && lastFocus.focus({ preventScroll: true });
  };
  $$("[data-detail]").forEach((p) => {
    let sx = 0;
    p.addEventListener("pointerdown", (e) => (sx = e.clientX));
    p.addEventListener("click", (e) => { if (Math.abs(e.clientX - sx) < 8) openDrawer(p.dataset.detail); });
    p.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openDrawer(p.dataset.detail); } });
  });
  $$("[data-close]", drawer).forEach((b) => b.addEventListener("click", closeDrawer));

  /* ── Photo viewer ── */
  const viewer = $(".viewer");
  const shots = $$("[data-shot]");
  const vImg = $(".viewer__img", viewer), vPlace = $(".viewer__place", viewer), vCount = $(".viewer__count", viewer);
  let cur = 0;
  const show = (i) => {
    cur = (i + shots.length) % shots.length;
    const s = shots[cur];
    vImg.classList.add("is-changing");
    const img = new Image();
    img.onload = img.onerror = () => {
      vImg.src = s.dataset.src; vImg.alt = s.dataset.alt || "";
      vPlace.textContent = s.dataset.place; vCount.textContent = `${cur + 1} / ${shots.length}`;
      requestAnimationFrame(() => vImg.classList.remove("is-changing"));
    };
    img.src = s.dataset.src;
  };
  const openViewer = (i) => {
    lastFocus = document.activeElement;
    viewer.hidden = false; lockScroll(true); show(i);
    requestAnimationFrame(() => viewer.classList.add("is-open"));
    $(".viewer__close", viewer).focus({ preventScroll: true });
  };
  const closeViewer = () => {
    if (viewer.hidden) return;
    viewer.classList.remove("is-open"); lockScroll(false);
    setTimeout(() => (viewer.hidden = true), 400);
    lastFocus && lastFocus.focus({ preventScroll: true });
  };
  $(".viewer__close", viewer).addEventListener("click", closeViewer);
  $(".viewer__nav--prev", viewer).addEventListener("click", () => show(cur - 1));
  $(".viewer__nav--next", viewer).addEventListener("click", () => show(cur + 1));
  viewer.addEventListener("click", (e) => { if (e.target === viewer) closeViewer(); });
  let tx = null;
  viewer.addEventListener("touchstart", (e) => (tx = e.touches[0].clientX), { passive: true });
  viewer.addEventListener("touchend", (e) => {
    if (tx === null) return;
    const dx = e.changedTouches[0].clientX - tx; tx = null;
    if (Math.abs(dx) > 40) show(cur + (dx < 0 ? 1 : -1));
  });

  addEventListener("keydown", (e) => {
    if (e.key === "Escape") { closeViewer(); closeDrawer(); closeMenu(); }
    if (!viewer.hidden) { if (e.key === "ArrowRight") show(cur + 1); if (e.key === "ArrowLeft") show(cur - 1); }
  });

  /* ── Draggable photo strip ── */
  const strip = $("[data-drag]");
  if (strip) {
    let down = false, startX = 0, startL = 0, moved = 0;
    strip.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse") return;
      down = true; moved = 0; startX = e.clientX; startL = strip.scrollLeft;
    });
    addEventListener("pointermove", (e) => {
      if (!down) return;
      const dx = e.clientX - startX; moved = Math.max(moved, Math.abs(dx));
      if (moved > 5) strip.classList.add("is-dragging");
      strip.scrollLeft = startL - dx;
    });
    addEventListener("pointerup", () => { down = false; setTimeout(() => strip.classList.remove("is-dragging"), 0); });
    shots.forEach((s, i) => s.addEventListener("click", (e) => { if (moved > 5) { e.preventDefault(); moved = 0; return; } openViewer(i); }));
  }

  /* ── Toast & email copy ── */
  const toast = $(".toast");
  let toastT;
  const say = (msg) => { toast.textContent = msg; toast.classList.add("is-on"); clearTimeout(toastT); toastT = setTimeout(() => toast.classList.remove("is-on"), 2600); };
  $$("[data-email]").forEach((b) => b.addEventListener("click", async () => {
    const mail = b.dataset.email;
    try { await navigator.clipboard.writeText(mail); say(FR ? "Adresse copiée ✓" : "Address copied ✓"); }
    catch { location.href = "mailto:" + mail; }
  }));

  /* ── CV download inside the Claude viewer ── */
  $$("a[download]").forEach((a) => a.addEventListener("click", async (e) => {
    if (!(window.claude && typeof window.claude.use === "function")) return;
    try {
      const dl = await window.claude.use("downloads");
      if (!dl) return;
      e.preventDefault();
      const res = await fetch(a.href); const blob = await res.blob();
      const fn = dl.save || dl.download;
      await fn.call(dl, { filename: "CV-Hamza-Denis.pdf", data: blob, mimeType: "application/pdf" });
    } catch { /* fall back to normal link */ }
  }));

  /* ── Cursor & magnetic buttons ── */
  if (fine && !reduce) {
    const cur = $(".cursor"), label = $(".cursor__label", cur);
    let mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my;
    addEventListener("pointermove", (e) => { mx = e.clientX; my = e.clientY; }, { passive: true });
    const loop = () => { cx += (mx - cx) * 0.2; cy += (my - cy) * 0.2; cur.style.transform = `translate3d(${cx}px,${cy}px,0)`; requestAnimationFrame(loop); };
    loop();
    document.addEventListener("pointerover", (e) => {
      const t = e.target.closest("a, button, [data-cursor], .passion, .tools__grid li");
      cur.classList.toggle("is-hover", !!t);
      const lab = t && t.dataset.cursor;
      cur.classList.toggle("has-label", !!lab);
      label.textContent = lab || "";
    });
    $$("[data-magnetic]").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        el.style.transform = `translate(${dx * 0.22}px, ${dy * 0.3}px)`;
      });
      el.addEventListener("pointerleave", () => (el.style.transform = ""));
    });
  }
})();
