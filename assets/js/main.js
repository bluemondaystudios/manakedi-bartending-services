(() => {
  const WA_NUMBER = "27716368014";

  // Header background on scroll
  const header = document.querySelector(".site-header");
  const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 30);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  // Mobile nav
  const toggle = document.getElementById("navToggle");
  const nav = document.getElementById("nav");
  const setNav = (open) => {
    nav.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };
  toggle.addEventListener("click", () => setNav(!nav.classList.contains("open")));
  nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setNav(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setNav(false); });

  // Footer year
  document.getElementById("year").textContent = new Date().getFullYear();

  // Reveal on scroll
  const revealEls = document.querySelectorAll(".sec-head, .svc, .steps li, .intro-grid > *, .about-grid > *, .careers-grid > *, .book-grid > *, .sig-copy");
  if ("IntersectionObserver" in window) {
    revealEls.forEach((el) => el.classList.add("reveal"));
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach((el) => io.observe(el));
  }

  // Gallery filters
  const items = [...document.querySelectorAll("#masonry a")];
  document.querySelectorAll(".filters button").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".filters button").forEach((b) => { b.classList.remove("on"); b.setAttribute("aria-selected", "false"); });
      btn.classList.add("on"); btn.setAttribute("aria-selected", "true");
      const f = btn.dataset.f;
      items.forEach((it) => it.classList.toggle("hide", f !== "all" && it.dataset.c !== f));
    });
  });

  // Lightbox
  const lb = document.getElementById("lightbox");
  const lbImg = lb.querySelector("img");
  let idx = 0;
  const visible = () => items.filter((i) => !i.classList.contains("hide"));
  const show = (i) => {
    const list = visible();
    idx = (i + list.length) % list.length;
    const a = list[idx];
    lbImg.src = a.getAttribute("href");
    lbImg.alt = a.querySelector("img").alt;
  };
  const open = (a) => { show(visible().indexOf(a)); lb.hidden = false; document.body.style.overflow = "hidden"; lb.querySelector(".lb-close").focus(); };
  const close = () => { lb.hidden = true; document.body.style.overflow = ""; };
  items.forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); open(a); }));
  lb.querySelector(".lb-close").addEventListener("click", close);
  lb.querySelector(".lb-prev").addEventListener("click", () => show(idx - 1));
  lb.querySelector(".lb-next").addEventListener("click", () => show(idx + 1));
  lb.addEventListener("click", (e) => { if (e.target === lb) close(); });
  document.addEventListener("keydown", (e) => {
    if (lb.hidden) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") show(idx - 1);
    if (e.key === "ArrowRight") show(idx + 1);
  });

  // Booking form -> WhatsApp
  const form = document.getElementById("bookForm");
  const err = document.getElementById("formErr");
  const dateInput = form.elements.date;
  dateInput.min = new Date().toISOString().slice(0, 10);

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

    const url = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
    window.open(url, "_blank", "noopener");
  });
})();
