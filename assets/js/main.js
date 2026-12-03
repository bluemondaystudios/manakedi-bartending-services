(() => {
  const WA_NUMBER = "27716368014";
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Header: solid on scroll, hides when scrolling down, returns when scrolling up
  const header = document.querySelector(".site-header");
  let lastY = window.scrollY;
  const onScroll = () => {
    const y = window.scrollY;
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

  // The look: crossfading slideshow with progress lines
  const stage = document.getElementById("lookStage");
  if (stage) {
    const slides = [...stage.querySelectorAll(".look-slide")];
    const lnav = document.getElementById("lookNav");
    const dots = [...lnav.querySelectorAll("button")];
    const count = lnav.querySelector(".look-count b");
    const HOLD = 5200;
    let cur = 0, t = null, inView = false;
    lnav.style.setProperty("--look-hold", `${HOLD}ms`);
    // warm the next photo so each fade lands on a loaded image
    const warm = (i) => slides[i % slides.length].querySelectorAll("img").forEach((im) => { im.loading = "eager"; });
    const go = (i) => {
      slides[cur].classList.remove("is-on");
      dots[cur].removeAttribute("aria-current");
      cur = (i + slides.length) % slides.length;
      void lnav.offsetWidth; // let the progress line restart
      slides[cur].classList.add("is-on");
      dots[cur].setAttribute("aria-current", "true");
      count.textContent = String(cur + 1).padStart(2, "0");
      warm(cur + 1);
      if (!reduceMotion && inView) schedule();
    };
    const schedule = () => { clearTimeout(t); t = setTimeout(() => go(cur + 1), HOLD); };
    dots.forEach((d, i) => d.addEventListener("click", () => go(i)));
    let sx = null;
    stage.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; }, { passive: true });
    stage.addEventListener("touchend", (e) => {
      if (sx === null) return;
      const dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 40) go(cur + (dx < 0 ? 1 : -1));
      sx = null;
    });
    if (!reduceMotion && "IntersectionObserver" in window) {
      lnav.classList.add("auto");
      const run = () => {
        const on = inView && !document.hidden;
        lnav.classList.toggle("paused", !on);
        clearTimeout(t);
        if (on) go(cur); // restart the current line from zero
      };
      new IntersectionObserver(([e]) => {
        inView = e.isIntersecting;
        if (inView) warm(1);
        run();
      }, { threshold: 0.35 }).observe(stage);
      document.addEventListener("visibilitychange", run);
    }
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
    lbImg.src = a.getAttribute("href");
    lbImg.alt = a.querySelector("img").alt;
    lbCap.textContent = `${lbImg.alt}  ·  ${idx + 1} / ${list.length}`;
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
  form.elements.date.min = new Date().toISOString().slice(0, 10);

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
  });
})();
