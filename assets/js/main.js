(() => {
  const WA_NUMBER = "27716368014";
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Header: solid on scroll, hides when scrolling down, returns when scrolling up
  const header = document.querySelector(".site-header");
  let lastY = window.scrollY;
  const progress = document.getElementById("progress");
  const onScroll = () => {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.setProperty("--p", max > 0 ? (y / max).toFixed(4) : 0);
    header.classList.toggle("scrolled", y > 30);
    header.classList.toggle("hidden", y > 500 && y > lastY && !document.body.classList.contains("menu-open"));
    lastY = y;
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  // Mobile nav
  const toggle = document.getElementById("navToggle");
  const nav = document.getElementById("nav");
  const setNav = (open) => {
    nav.classList.toggle("open", open);
    document.body.classList.toggle("menu-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };
  toggle.addEventListener("click", () => setNav(!nav.classList.contains("open")));
  nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setNav(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setNav(false); });

  // Active nav link follows the section on screen
  const navLinks = [...nav.querySelectorAll('a[href^="#"]:not(.btn)')];
  const spySecs = navLinks.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
  if ("IntersectionObserver" in window) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        navLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === `#${en.target.id}`));
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    spySecs.forEach((s) => spy.observe(s));
  }

  // WhatsApp button: out of the way on the landing (it has its own buttons) and beside the booking form
  const fab = document.querySelector(".wa-float");
  if (fab && "IntersectionObserver" in window) {
    const busyZones = new Set();
    const fo = new IntersectionObserver((entries) => {
      entries.forEach((en) => (en.isIntersecting ? busyZones.add(en.target) : busyZones.delete(en.target)));
      fab.classList.toggle("away", busyZones.size > 0);
    }, { threshold: 0.25 });
    [".hero", "#book"].forEach((sel) => { const el = document.querySelector(sel); if (el) fo.observe(el); });
  }

  // Photos ease in as they load
  document.querySelectorAll('img[loading="lazy"]').forEach((im) => {
    if (im.closest(".look-frame")) return;
    if (im.complete && im.naturalWidth) return;
    im.classList.add("lazy-fade");
    const done = () => im.classList.add("loaded");
    im.addEventListener("load", done, { once: true });
    im.addEventListener("error", done, { once: true });
  });

  // Footer year
  document.getElementById("year").textContent = new Date().getFullYear();

  // Reveal on scroll (with stagger for grids)
  const groups = [".svc-grid > *", ".arches > *", ".steps > li", ".stats > li", ".ladder > li", ".look-list > li"];
  groups.forEach((sel) => document.querySelectorAll(sel).forEach((el, i) => el.style.setProperty("--rd", `${(i % 4) * 0.12}s`)));
  const revealEls = document.querySelectorAll(
    ".sec-head, .svc, .arch-card, .steps li, .intro-grid > *, .about-imgs, .about-copy, .careers-copy, .careers-imgs, .book-grid > *, .look-copy, .masonry a, .footer-big"
  );
  if ("IntersectionObserver" in window && !reduceMotion) {
    revealEls.forEach((el) => el.classList.add("reveal"));
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { threshold: 0.1, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach((el) => io.observe(el));
  }

  // Count-up stats
  const counters = document.querySelectorAll("[data-count]");
  if ("IntersectionObserver" in window && !reduceMotion) {
    const co = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const el = en.target, end = +el.dataset.count, t0 = performance.now(), dur = 1600;
        const tick = (t) => {
          const p = Math.min(1, (t - t0) / dur);
          el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        co.unobserve(el);
      });
    }, { threshold: 0.3 });
    counters.forEach((c) => { c.textContent = "0"; co.observe(c); });
  }

  // Gentle parallax on hero art
  const para = document.querySelectorAll("[data-parallax]");
  if (para.length && !reduceMotion) {
    let ticking = false;
    const move = () => {
      const y = window.scrollY;
      if (y < window.innerHeight * 1.2) para.forEach((el) => { el.style.translate = `0 ${y * parseFloat(el.dataset.parallax)}px`; });
      ticking = false;
    };
    window.addEventListener("scroll", () => { if (!ticking) { requestAnimationFrame(move); ticking = true; } }, { passive: true });
  }

  // Hero slideshow: photos glide right-to-left, one at a time, in an endless loop
  const track = document.getElementById("heroTrack");
  if (track && !reduceMotion) {
    const HOLD = 3200, GLIDE = 1200;
    let timer = null, busy = false, visible = true;
    const step = () => {
      if (busy || !visible || document.hidden) return;
      const first = track.firstElementChild;
      const shift = first.getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || 0);
      busy = true;
      track.style.transition = `transform ${GLIDE}ms cubic-bezier(.65,0,.35,1)`;
      track.style.transform = `translate3d(${-shift}px,0,0)`;
      setTimeout(() => {
        track.style.transition = "none";
        track.appendChild(first);
        track.style.transform = "translate3d(0,0,0)";
        void track.offsetWidth;
        busy = false;
      }, GLIDE);
    };
    const start = () => { if (!timer) timer = setInterval(step, HOLD + GLIDE); };
    const stop = () => { clearInterval(timer); timer = null; };
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? start() : stop(); }).observe(track.parentElement);
    document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
  }

  // The look: one fixed 3:4 frame; photos slide right-to-left, follow the finger on swipe
  const lookShow = document.getElementById("lookShow");
  if (lookShow) {
    const frame = document.getElementById("lookFrame");
    const slides = [...frame.querySelectorAll(".look-slide")];
    const dotsWrap = document.getElementById("lookDots");
    const dots = [...dotsWrap.querySelectorAll("button")];
    const count = lookShow.querySelector(".look-count b");
    const cap = document.getElementById("lookCap");
    const N = slides.length, HOLD = 4800, DUR = reduceMotion ? 0 : 950;
    const EASE = "cubic-bezier(.7,0,.2,1)";
    let cur = 0, busy = false, timer = null, inView = false, hover = false, drag = null;
    dotsWrap.style.setProperty("--look-hold", `${HOLD}ms`);

    const wrapI = (i) => (i + N) % N;
    const warm = (i) => { const im = slides[wrapI(i)].querySelector("img"); im.loading = "eager"; };
    const place = (el, x, z) => { el.style.visibility = "visible"; el.style.zIndex = z; el.style.transform = `translate3d(${x}px,0,0)`; };
    const reset = (el) => { el.style.cssText = ""; el.getAnimations().forEach((a) => a.cancel()); };

    const mark = () => {
      dots.forEach((d) => d.removeAttribute("aria-current"));
      void dotsWrap.offsetWidth; // restart the progress line
      dots[cur].setAttribute("aria-current", "true");
      count.textContent = String(cur + 1).padStart(2, "0");
      cap.classList.add("swap");
      setTimeout(() => { cap.textContent = slides[cur].dataset.cap; cap.classList.remove("swap"); }, 220);
    };

    const playing = () => !reduceMotion && inView && !hover && !drag && !document.hidden;
    const schedule = () => {
      clearTimeout(timer);
      dotsWrap.classList.toggle("paused", !playing());
      if (playing()) timer = setTimeout(() => go(cur + 1, 1), HOLD);
    };

    // Slide from `cur` to `to`; dir 1 = new photo enters from the right. `from` = current drag offset in px.
    function go(to, dir, from = 0) {
      to = wrapI(to);
      if (busy || to === cur) { if (!busy) snapBack(from); return; }
      busy = true; clearTimeout(timer);
      const w = frame.clientWidth, a = slides[cur], b = slides[to];
      const left = Math.max(0.3, 1 - Math.abs(from) / w);
      const opts = { duration: DUR * left, easing: from ? "cubic-bezier(.2,.7,.1,1)" : EASE, fill: "forwards" };
      place(a, from, 1); place(b, dir * w + from, 2);
      a.animate([{ transform: `translate3d(${from}px,0,0)`, filter: "brightness(1)" }, { transform: `translate3d(${-dir * w * 0.35}px,0,0)`, filter: "brightness(.35)" }], opts);
      const anim = b.animate([{ transform: `translate3d(${dir * w + from}px,0,0)` }, { transform: "translate3d(0,0,0)" }], opts);
      const prev = cur; cur = to; mark(); warm(cur + 1);
      const done = () => { slides[prev].classList.remove("is-on"); reset(slides[prev]); b.classList.add("is-on"); reset(b); busy = false; schedule(); };
      if (DUR) anim.onfinish = done; else done();
    }

    function snapBack(from) {
      if (!from) return schedule();
      const w = frame.clientWidth, a = slides[cur], n = slides[wrapI(cur + (from < 0 ? 1 : -1))];
      const opts = { duration: 380, easing: "cubic-bezier(.2,.7,.1,1)", fill: "forwards" };
      busy = true;
      a.animate([{ transform: `translate3d(${from}px,0,0)` }, { transform: "translate3d(0,0,0)" }], opts);
      const anim = n.animate([{ transform: `translate3d(${(from < 0 ? w : -w) + from}px,0,0)` }, { transform: `translate3d(${from < 0 ? w : -w}px,0,0)` }], opts);
      anim.onfinish = () => { reset(a); reset(n); busy = false; schedule(); };
    }

    // Swipe / drag that follows the finger
    frame.addEventListener("pointerdown", (e) => {
      if (busy || (e.pointerType === "mouse" && e.button !== 0)) return;
      drag = { x: e.clientX, dx: 0, id: e.pointerId, n: null };
      clearTimeout(timer);
    });
    frame.addEventListener("pointermove", (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x;
      if (!drag.moved && Math.abs(dx) < 6) return;
      if (!drag.moved) { drag.moved = true; frame.setPointerCapture(e.pointerId); }
      const w = frame.clientWidth, ni = wrapI(cur + (dx < 0 ? 1 : -1));
      if (drag.n !== null && drag.n !== ni) reset(slides[drag.n]);
      drag.n = ni; drag.dx = dx;
      place(slides[cur], dx, 1);
      place(slides[ni], (dx < 0 ? w : -w) + dx, 2);
    });
    const endDrag = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const { dx, moved } = drag; drag = null;
      if (!moved) return schedule();
      if (Math.abs(dx) > frame.clientWidth * 0.18) go(cur + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1, dx);
      else snapBack(dx);
    };
    frame.addEventListener("pointerup", endDrag);
    frame.addEventListener("pointercancel", endDrag);

    lookShow.querySelectorAll(".look-arrow").forEach((b) => b.addEventListener("click", () => { const d = +b.dataset.dir; go(cur + d, d); }));
    dots.forEach((d, i) => d.addEventListener("click", () => go(i, i > cur ? 1 : -1)));
    lookShow.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") go(cur + 1, 1);
      if (e.key === "ArrowLeft") go(cur - 1, -1);
    });
    lookShow.addEventListener("mouseenter", () => { hover = true; schedule(); });
    lookShow.addEventListener("mouseleave", () => { hover = false; mark(); schedule(); });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([e]) => {
        inView = e.isIntersecting;
        if (inView) { warm(1); mark(); }
        schedule();
      }, { threshold: 0.4 }).observe(frame);
    }
    document.addEventListener("visibilitychange", () => { if (!document.hidden) mark(); schedule(); });
    if (!reduceMotion) dotsWrap.classList.add("auto");
  }

  // Gallery: captions + filters
  const items = [...document.querySelectorAll("#masonry a")];
  items.forEach((a) => {
    const cap = document.createElement("span");
    cap.className = "cap";
    cap.textContent = a.querySelector("img").alt;
    a.appendChild(cap);
  });
  document.querySelectorAll(".filters button").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".filters button").forEach((b) => { b.classList.remove("on"); b.setAttribute("aria-selected", "false"); });
      btn.classList.add("on"); btn.setAttribute("aria-selected", "true");
      const f = btn.dataset.f;
      items.forEach((it) => {
        it.classList.toggle("hide", f !== "all" && it.dataset.c !== f);
        it.classList.add("in");
      });
    });
  });

  // Lightbox
  const lb = document.getElementById("lightbox");
  const lbImg = lb.querySelector("img");
  const lbCap = lb.querySelector("figcaption");
  let idx = 0, lastFocus = null;
  const visible = () => items.filter((i) => !i.classList.contains("hide"));
  const show = (i) => {
    const list = visible();
    idx = (i + list.length) % list.length;
    const a = list[idx];
    const src = a.getAttribute("href");
    if (lbImg.getAttribute("src") !== src) {
      lbImg.classList.add("loading");
      lbImg.onload = () => lbImg.classList.remove("loading");
      lbImg.src = src;
    }
    lbImg.alt = a.querySelector("img").alt;
    lbCap.textContent = `${lbImg.alt}  ·  ${idx + 1} / ${list.length}`;
    [idx - 1, idx + 1].forEach((j) => { new Image().src = list[(j + list.length) % list.length].getAttribute("href"); });
  };
  const open = (a) => { lastFocus = a; show(visible().indexOf(a)); lb.hidden = false; document.body.style.overflow = "hidden"; lb.querySelector(".lb-close").focus(); };
  const close = () => { lb.hidden = true; document.body.style.overflow = ""; if (lastFocus) lastFocus.focus(); };
  items.forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); open(a); }));
  lb.querySelector(".lb-close").addEventListener("click", close);
  lb.querySelector(".lb-prev").addEventListener("click", () => show(idx - 1));
  lb.querySelector(".lb-next").addEventListener("click", () => show(idx + 1));
  lb.addEventListener("click", (e) => { if (e.target === lb || e.target.tagName === "FIGURE") close(); });
  document.addEventListener("keydown", (e) => {
    if (lb.hidden) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") show(idx - 1);
    if (e.key === "ArrowRight") show(idx + 1);
  });
  let touchX = null;
  lb.addEventListener("touchstart", (e) => { touchX = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", (e) => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1));
    touchX = null;
  });

  // Booking form -> WhatsApp
  const form = document.getElementById("bookForm");
  const err = document.getElementById("formErr");
  const sentNote = document.getElementById("formOk");
  form.elements.date.min = new Date().toISOString().slice(0, 10);
  form.addEventListener("input", (e) => {
    if (e.target.classList.contains("err") && e.target.value.trim()) e.target.classList.remove("err");
    if (!form.querySelector(".err")) err.hidden = true;
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const required = ["name", "phone", "date", "type", "venue"];
    let ok = true;
    required.forEach((n) => {
      const el = form.elements[n];
      const bad = !el.value.trim();
      el.classList.toggle("err", bad);
      if (bad) ok = false;
    });
    err.hidden = ok;
    if (!ok) { form.querySelector(".err").focus(); return; }

    const v = (n) => form.elements[n].value.trim();
    const services = [...form.querySelectorAll('input[name="svc"]:checked')].map((c) => c.value);
    const nice = new Date(v("date") + "T12:00:00").toLocaleDateString("en-ZA", { weekday: "short", day: "numeric", month: "long", year: "numeric" });

    const lines = [
      "Hi Manakedy! I'd like a quote for my event.",
      "",
      `*Name:* ${v("name")}`,
      `*Phone:* ${v("phone")}`,
      `*Date:* ${nice}`,
      `*Event:* ${v("type")}`,
      `*Venue / town:* ${v("venue")}`,
      v("guests") ? `*Guests:* ${v("guests")}` : null,
      services.length ? `*Services:* ${services.join(", ")}` : null,
      v("notes") ? `*Notes:* ${v("notes")}` : null,
    ].filter((l) => l !== null);

    window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`, "_blank", "noopener");
    sentNote.hidden = false;
  });
})();
