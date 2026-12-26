/* أحلام الخليج — "حلمٌ يتفتّح"
   GSAP 3.13 + ScrollTrigger + Flip + Lenis. Arabic is animated by words/lines only, never letters.
   The gift concierge is fully client-side: no network calls, nothing stored or sent. */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const D = window.DAK;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasGsap = !!(window.gsap && window.ScrollTrigger);
  const motion = hasGsap && !reduce;
  const fine = matchMedia("(hover:hover) and (pointer:fine)").matches;
  const isMobile = () => innerWidth < 761;
  const nf = new Intl.NumberFormat("ar-SA-u-nu-arab");
  const n = (v) => nf.format(v);
  const sar = (v) => `${n(v)} ر.س`;
  const priceHTML = (v) => `<bdi>${n(v)}</bdi><small>ر.س</small>`;
  const catName = (k) => (D.CATS.find((c) => c.k === k) || {}).n || "";
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const sleep = (ms) => new Promise((r) => setTimeout(r, reduce ? Math.min(ms, 60) : ms));
  const rnd = (a) => a[(Math.random() * a.length) | 0];
  const WA = "966551915572";
  const waLink = (text) => `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;
  const countLabel = (c) => `${n(c)} ${c === 1 ? "تصميم" : c === 2 ? "تصميمان" : c <= 10 ? "تصاميم" : "تصميماً"}`;

  if (motion) {
    gsap.registerPlugin(ScrollTrigger);
    if (window.Flip) gsap.registerPlugin(Flip);
    root.classList.add("motion");
  } else root.classList.add("no-anim");

  /* ---------- smooth scroll ---------- */
  let lenis = null;
  if (motion && window.Lenis) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  const hdH = () => parseInt(getComputedStyle(root).getPropertyValue("--hd"), 10) || 70;
  const goTo = (el, off) => {
    if (typeof el === "string") el = $(el);
    if (!el) return;
    off = off ?? -hdH() + 1;
    if (lenis) lenis.scrollTo(el, { offset: off, duration: 1.5, force: true });
    else { const y = el.getBoundingClientRect().top + scrollY + off; scrollTo({ top: Math.max(0, y), behavior: reduce ? "auto" : "smooth" }); }
  };
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute("href");
    if (id.length < 2) return;
    const el = $(id);
    if (!el) return;
    e.preventDefault();
    closeMenu();
    goTo(el, id === "#top" ? 0 : undefined);
  });

  /* ---------- header + menu ---------- */
  const hd = $("#hd");
  const fab = $("#aiFab");
  const heroEl = $("#top");
  const menuBtn = $("#menuBtn"), sheet = $("#msheet");
  let aiInView = false, bagOpen = false;
  const onScroll = () => {
    hd.classList.toggle("solid", scrollY > innerHeight * 0.55);
    fab.classList.toggle("away", scrollY < Math.max(innerHeight * 0.6, heroEl.offsetHeight - innerHeight * 0.9) || aiInView || bagOpen || !sheet.hidden);
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  function closeMenu() {
    if (sheet.hidden) return;
    sheet.hidden = true; onScroll();
    menuBtn.setAttribute("aria-expanded", "false");
    if (lenis) lenis.start();
  }
  menuBtn.addEventListener("click", () => {
    const open = sheet.hidden;
    sheet.hidden = !open; onScroll();
    menuBtn.setAttribute("aria-expanded", String(open));
    if (open) {
      if (lenis) lenis.stop();
      if (motion) gsap.from($$("#msheet nav a, #msheet .btn"), { y: 30, opacity: 0, stagger: 0.05, duration: 0.6, ease: "power3.out", clearProps: "transform,opacity" });
    } else if (lenis) lenis.start();
  });

  /* ---------- petals (canvas particles) ---------- */
  class Petals {
    constructor(cv, count, palette) {
      this.cv = cv; this.ctx = cv.getContext("2d"); this.count = count; this.wind = 0; this.alpha = 1; this.run = false;
      this.sprites = palette.map(([a, b]) => {
        const c = document.createElement("canvas"); c.width = c.height = 64;
        const x = c.getContext("2d"); const g = x.createLinearGradient(0, 4, 0, 60);
        g.addColorStop(0, b); g.addColorStop(1, a); x.fillStyle = g;
        x.beginPath(); x.moveTo(32, 4); x.bezierCurveTo(61, 14, 55, 50, 32, 60); x.bezierCurveTo(9, 50, 3, 14, 32, 4); x.fill();
        x.strokeStyle = "rgba(255,255,255,.28)"; x.lineWidth = 1.3; x.beginPath(); x.moveTo(32, 12); x.quadraticCurveTo(29, 34, 32, 55); x.stroke();
        return c;
      });
      this.resize(); this.ps = Array.from({ length: count }, () => this.spawn(true));
    }
    resize() {
      const r = this.cv.getBoundingClientRect(); this.dpr = Math.min(devicePixelRatio || 1, 2);
      this.w = r.width || 1; this.h = r.height || 1; this.cv.width = Math.round(this.w * this.dpr); this.cv.height = Math.round(this.h * this.dpr);
    }
    spawn(init) {
      const s = 12 + Math.random() * 18;
      return { x: Math.random() * this.w, y: init ? Math.random() * this.h : -30 - Math.random() * 60, s, r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.024,
        vy: 0.3 + Math.random() * 0.6, sw: Math.random() * 6.28, sp: 0.008 + Math.random() * 0.012, fl: Math.random() * 6.28, fs: 0.012 + Math.random() * 0.024,
        img: this.sprites[(Math.random() * this.sprites.length) | 0], a: 0.5 + Math.random() * 0.45 };
    }
    tick() {
      const c = this.ctx; c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); c.clearRect(0, 0, this.w, this.h);
      this.wind *= 0.95;
      for (const p of this.ps) {
        p.sw += p.sp; p.fl += p.fs; p.r += p.vr + this.wind * 0.004;
        p.y += p.vy + Math.abs(this.wind) * 0.2; p.x += Math.sin(p.sw) * 0.55 + this.wind;
        if (p.y > this.h + 40 || p.x < -60 || p.x > this.w + 60) Object.assign(p, this.spawn(false));
        c.save(); c.translate(p.x, p.y); c.rotate(p.r); c.scale(Math.cos(p.fl), 1);
        c.globalAlpha = p.a * this.alpha; c.drawImage(p.img, -p.s / 2, -p.s / 2, p.s, p.s); c.restore();
      }
    }
    watch(el) {
      if (!motion) return;
      new IntersectionObserver((es) => { this.run = es[0].isIntersecting; }, { rootMargin: "80px" }).observe(el);
      gsap.ticker.add(() => { if (this.run) this.tick(); });
    }
  }
  const PAL_SOFT = [["#9c3550", "#eab2bc"], ["#b8506a", "#f6d6d9"], ["#7d2440", "#d98fa0"], ["#c97a8c", "#f8e4e2"]];
  const PAL_RED = [["#7a1428", "#d23a52"], ["#9c1d33", "#e2566b"], ["#5e1020", "#b7283f"]];

  /* ---------- hero: canvas image sequence ---------- */
  const FR = 40, frames = [];
  const seq = $("#seq"), sctx = seq.getContext("2d");
  let seqP = motion ? 0 : 1, seqT = seqP, seqDrawn = -1;
  function drawSeq(force) {
    const f = seqP * (FR - 1);
    if (!force && Math.abs(f - seqDrawn) < 0.003) return;
    const ok = (im) => im && im.complete && im.naturalWidth;
    let a = Math.floor(f), b = Math.min(FR - 1, a + 1);
    while (a > 0 && !ok(frames[a])) a--;
    while (b < FR - 1 && !ok(frames[b])) b++;
    const A = frames[a], B = frames[b], t = b > a ? (f - a) / (b - a) : 0;
    if (!ok(A) || !seq.width) return;
    seqDrawn = f;
    sctx.globalAlpha = 1; sctx.drawImage(A, 0, 0, seq.width, seq.height);
    if (t > 0.002 && ok(B) && B !== A) { sctx.globalAlpha = t; sctx.drawImage(B, 0, 0, seq.width, seq.height); sctx.globalAlpha = 1; }
    seq.style.backgroundImage = "none";
  }
  function sizeSeq() {
    const r = seq.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
    seq.width = Math.round(r.width * dpr); seq.height = Math.round(r.height * dpr); drawSeq(true);
  }
  const all = [...Array(FR).keys()];
  const order = motion ? [...all.filter((i) => i % 3 === 0 || i === FR - 1), ...all.filter((i) => i % 3 !== 0 && i !== FR - 1)] : [FR - 1];
  order.forEach((i) => {
    const im = new Image(); im.decoding = "async";
    im.onload = () => { if (Math.abs(i - seqP * (FR - 1)) < 3.2) drawSeq(true); };
    im.src = `assets/img/bloom/b${String(i + 1).padStart(2, "0")}.webp`;
    frames[i] = im;
  });
  if (!motion) seq.classList.add("static-end");
  sizeSeq();
  const heroPetals = new Petals($("#petals"), isMobile() ? 11 : 22, PAL_SOFT);
  heroPetals.watch($("#top"));
  heroPetals.alpha = 0.35;

  /* ---------- intro + hero choreography ---------- */
  if (motion) {
    root.classList.add("anim-ok");
    const intro = gsap.timeline({ defaults: { ease: "power3.out" }, onComplete: () => { const el = $("#intro"); if (el) el.remove(); } });
    intro.fromTo("#intro img", { opacity: 0, scale: 0.86 }, { opacity: 1, scale: 1, duration: 0.7 })
      .to("#intro img", { opacity: 0, y: -18, duration: 0.4 }, "+=0.2")
      .to("#intro", { clipPath: "inset(0 0 100% 0)", duration: 0.95, ease: "power4.inOut" }, "-=0.15")
      .from("#seqIn", { scale: 1.14, opacity: 0, duration: 1.8, ease: "power2.out" }, "-=0.75")
      .from("#hd", { y: -24, opacity: 0, duration: 0.8 }, "-=1.5")
      .from("#hcA .eyebrow", { y: 18, opacity: 0, duration: 0.7 }, "-=1.4")
      .from("#hcA .h-hero .w", { yPercent: 60, opacity: 0, rotate: -3, filter: "blur(12px)", duration: 1.2, stagger: 0.16 }, "-=1.25")
      .from("#hcA .lead, #hcA .cta-row", { y: 24, opacity: 0, duration: 0.8, stagger: 0.12 }, "-=0.75")
      .from("#cue", { opacity: 0, duration: 0.8 }, "-=0.5");

    const st = ScrollTrigger.create({
      trigger: "#top", start: "top top", end: "bottom bottom",
      onUpdate: (s) => {
        seqT = Math.min(1, s.progress / 0.8);
        heroPetals.wind += gsap.utils.clamp(-3, 3, s.getVelocity() / 2500);
      }
    });
    gsap.ticker.add(() => {
      const d = seqT - seqP;
      if (Math.abs(d) > 0.0004) { seqP += d * 0.16; drawSeq(); heroPetals.alpha = 0.35 + 0.65 * seqP; }
    });
    const tl = gsap.timeline({ scrollTrigger: { trigger: "#top", start: "top top", end: "bottom bottom", scrub: 0.7, invalidateOnRefresh: true } });
    tl.fromTo("#cue", { opacity: 1 }, { opacity: 0, duration: 0.05, immediateRender: false }, 0)
      .fromTo("#seq", { scale: 1 }, { scale: () => (isMobile() ? 0.9 : 1.07), duration: 0.8, ease: "none", immediateRender: false }, 0)
      .to("#hcA .h-hero .w", { yPercent: -40, opacity: 0, duration: 0.16, stagger: 0.03, ease: "power2.in" }, 0.12)
      .to("#hcA .eyebrow, #hcA .lead, #hcA .cta-row", { y: -30, autoAlpha: 0, duration: 0.14, stagger: 0.02, ease: "power2.in" }, 0.1)
      .fromTo("#hcB .w", { yPercent: 70, opacity: 0, rotate: 3 }, { yPercent: 0, opacity: 1, rotate: 0, duration: 0.2, stagger: 0.035, ease: "power3.out" }, 0.48)
      .to("#hcB .ln:first-child", { x: () => (isMobile() ? 0 : -20), duration: 0.3, ease: "none" }, 0.7)
      .set({}, {}, 1);
    void st;
  }

  /* ---------- marquee ---------- */
  const marq = $("#marq");
  const mHTML = D.CATS.map((c, i) => `<span class="${i % 2 ? "o" : ""}">${c.n}</span><svg aria-hidden="true"><use href="#i-flower"/></svg>`).join("");
  marq.innerHTML = mHTML + mHTML;
  if (motion) {
    let mx = 0, mv = 1, mOn = false;
    new IntersectionObserver((es) => { mOn = es[0].isIntersecting; }).observe(marq);
    gsap.ticker.add((t, dt) => {
      if (!mOn) return;
      mx = (mx + 0.0022 * dt * mv) % 50; if (mx < 0) mx += 50;
      gsap.set(marq, { xPercent: mx });
      mv += (1 - mv) * 0.04;
    });
    ScrollTrigger.create({ trigger: ".marq", start: "top bottom", end: "bottom top", onUpdate: (s) => { mv = 1 + gsap.utils.clamp(-7, 7, s.getVelocity() / 260); } });
  }

  /* ---------- story ---------- */
  const sp = $("#storyP");
  sp.innerHTML = sp.textContent.trim().split(/\s+/).map((w) => `<span class="wd${/الورود|اليوم|لحظة/.test(w) ? " k" : ""}">${w}</span>`).join(" ");
  if (motion) {
    gsap.to("#storyP .wd", { opacity: 1, stagger: 0.1, ease: "none", scrollTrigger: { trigger: sp, start: "top 82%", end: "bottom 50%", scrub: 0.5 } });
    gsap.to("#storyP .wd.k", { color: "#8b2e46", stagger: 0.1, ease: "none", scrollTrigger: { trigger: sp, start: "top 70%", end: "bottom 50%", scrub: 0.5 } });
    gsap.fromTo("#storyArch", { scale: 0.82, y: 40 }, { scale: 1, y: 0, ease: "none", scrollTrigger: { trigger: ".story-fig", start: "top 98%", end: "center 55%", scrub: 0.6 } });
    gsap.fromTo("#storyArch img", { scale: 1.3, yPercent: -5 }, { scale: 1.02, yPercent: 4, ease: "none", scrollTrigger: { trigger: ".story-fig", start: "top bottom", end: "bottom top", scrub: true } });
    $$("[data-count]").forEach((el) => {
      const to = +el.dataset.count, o = { v: 0 };
      el.textContent = n(0);
      gsap.to(o, { v: to, duration: 1.6, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 92%", once: true }, onUpdate: () => { el.textContent = n(Math.round(o.v)); } });
    });
    $$("[data-rv]").forEach((el) => gsap.from(el, { y: 36, opacity: 0, duration: 1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 90%", once: true } }));
  }

  /* =========================================================
     GIFT CONCIERGE — on-device rules + template writer
     ========================================================= */
  const gpick = (s, g) => s.replace(/\{([^{}|]*)\|([^{}]*)\}/g, (_, m, f) => (g === "f" ? f : m));
  const OCC_SELF = { birthday: "عيد ميلادي", congrats: "احتفال بإنجاز", grad: "تخرّجي", none: "بلا مناسبة… دلع" };
  const occLabel = (k, rk) => (rk === "self" && OCC_SELF[k]) || D.OCC[k];
  const OCC_WHY = { birthday: "تليق بعيد الميلاد", anniv: "لذكرى تستحق", grad: "تليق بالتخرّج", congrats: "تليق بالتهنئة", newborn: "ناعمة لاستقبال المولود", thanks: "تعبّر عن الامتنان", getwell: "تبهج أيام التعافي", apology: "تعتذر بلطف", none: "لفتة بلا مناسبة" };
  const MOOD_WHY = { red: "بالأحمر الذي اخترته", pink: "بالوردي الناعم", white: "بالأبيض النقي", bright: "ألوان مبهجة", dream: "لمسة بنفسجية حالمة" };
  const FORM_WORK = ["vase", "box", "table", "grand", "pot"];
  let lastBody = "";

  function bodyList(occ, rk) {
    const bank = D.BODY[occ] || D.BODY.none;
    const fam = ["mother", "father", "sibling"].includes(rk);
    return bank[rk] || (fam && bank.fam) || bank.friend || bank.fam || D.BODY.none[rk] || D.BODY.none.friend;
  }
  function writeCard({ rk, g, occ }) {
    if (occ === "anniv" && rk !== "partner") occ = "none";
    const list = bodyList(occ, rk);
    let body = rnd(list), guard = 0;
    while (list.length > 1 && body === lastBody && guard++ < 8) body = rnd(list);
    lastBody = body;
    return { rk, g, occ, open: rnd(D.OPEN[rk]), openNamed: rnd(D.OPEN_NAMED[rk]), body: gpick(body, g), close: gpick(rnd(D.CLOSE[rk]), g) };
  }
  const opener = (c, name) => gpick(name ? c.openNamed.replace("{name}", name) : c.open, c.g);
  const cardText = (c, name, from) => [opener(c, name), c.body, c.close + (from ? ` ${from}` : "")].join(" ");

  function score(p, a) {
    let s = 0; const why = [];
    const occ = a.occ, rk = a.rec.k, m = a.mood, b = a.bud;
    if (p.o.includes(occ)) { s += 5; why.push(OCC_WHY[occ]); } else if (occ === "none") s += 1; else s -= 1;
    if (m.k !== "any") {
      if (m.c.includes(p.c[0])) { s += 4; why.push(MOOD_WHY[m.k]); }
      else if (m.c.some((c) => p.c.includes(c))) { s += 2; why.push(MOOD_WHY[m.k]); }
      else s -= 2.5;
    } else s += p.c.length >= 2 ? 1.5 : 0.5;
    if (p.price >= b.lo && p.price <= b.hi) { s += 4; why.push("ضمن ميزانيتك"); }
    else { const d = p.price < b.lo ? b.lo - p.price : p.price - b.hi; s -= Math.min(9, d / 55); }
    if (b.k === "b4") s += p.price / 380;
    if (rk === "partner" && p.r) s += 2;
    if (rk === "mother") { if (p.r && !p.c.includes("white")) s -= 3; if (p.c.includes("pink") || p.c.includes("white")) s += 1; }
    if (rk === "father") { if (p.r) s -= 5; if (p.c[0] === "pink") s -= 1; if (p.c.some((c) => ["white", "yellow", "orange"].includes(c))) s += 1; }
    if ((rk === "sibling" || rk === "friend") && p.r) s -= 4;
    if (rk === "work") {
      if (p.r) s -= 7;
      else if (FORM_WORK.includes(p.k)) { s += 1.5; why.push("أنيقة لبيئة العمل"); }
      if (m.k === "red" && p.c.includes("red") && p.c.includes("white")) s += 3;
    }
    if (p.k === "single" && b.k !== "b1") s -= 5;
    if (occ === "grad" && (p.cat === "grad" || p.id === 25)) s += 2;
    if (occ === "anniv" && p.k === "heart") s += 2;
    return { s, why };
  }
  const seen = new Set();
  function pickThree(a) {
    const pool = D.P.map((p) => { const r = score(p, a); return { p, s: r.s + Math.random() * 1.7 - (seen.has(p.id) ? 3.5 : 0), why: r.why }; });
    const out = [];
    while (out.length < 3 && pool.length) {
      let bi = 0, bv = -1e9;
      pool.forEach((c, i) => {
        let v = c.s;
        if (out.some((o) => o.p.k === c.p.k)) v -= 2;
        if (out.some((o) => o.p.cat === c.p.cat)) v -= 0.8;
        if (v > bv) { bv = v; bi = i; }
      });
      out.push(pool.splice(bi, 1)[0]);
    }
    out.forEach((o) => seen.add(o.p.id));
    const prices = out.map((o) => o.p.price);
    out.forEach((o) => {
      if (o.p.price === Math.min(...prices) && out.length > 1 && !o.why.includes("ضمن ميزانيتك")) o.why.push("الخيار الأوفر");
      if (o.p.price === Math.max(...prices) && a.bud.k !== "b1") o.why.push("الأفخم بين الاقتراحات");
      o.why = [...new Set(o.why)].slice(0, 3);
      if (!o.why.length) o.why = ["تنسيق متوازن"];
    });
    return out;
  }
  function summary(a, picks) {
    const g = a.g, k = a.rec.k;
    const recPh = { partner: "لشريك العمر", mother: "لأمّك", father: "لأبيك", sibling: g === "f" ? "لأختك" : "لأخيك", friend: g === "f" ? "لصديقتك" : "لصديقك", work: g === "f" ? "لزميلتك" : "لزميلك", self: "لك أنت" }[k];
    const occPh = a.occ === "none" ? "بلا مناسبة" : `بمناسبة ${k === "self" ? occLabel(a.occ, k) : D.OCC[a.occ]}`;
    const moodPh = a.mood.k === "any" ? "بتشكيلة ألوان مفاجئة" : `بروح «${a.mood.n}»`;
    const budPh = { b1: "وبميزانية حتى ١٥٠ ر.س", b2: "وبين ١٥٠ و٣٠٠ ر.س", b3: "وبين ٣٠٠ و٧٠٠ ر.س", b4: "وبلا حدود للفخامة" }[a.bud.k];
    let t = `اخترت ${recPh} ثلاثة تصاميم ${occPh}، ${moodPh} ${budPh}.`;
    if (k === "work" && a.mood.k === "red") t += " ولأنها لبيئة العمل، خففت الأحمر الرومانسي وفضّلت ما يمزجه بالأبيض ليبقى الانطباع راقياً.";
    else if (k === "work") t += " وراعيت أن تكون أنيقة ومناسبة لبيئة العمل.";
    else if (k === "father") t += " وابتعدت عن الطابع الرومانسي لصالح لمسة هادئة وراقية.";
    else if (k === "mother") t += " وملت للوردي والأبيض بلمسة حنان.";
    else if (k === "partner" && a.occ === "anniv") t += " وللذكرى، قدّمت الأحمر لأنه لغة الحب الأوضح.";
    else if (k === "self") t += " دلّل نفسك؛ هذه اختيارات تشبه مزاجك اليوم.";
    if (picks.some((o) => o.p.id === 0)) t += " وبدأت بـ«التاج الأحمر الفاخر»، أكبر قطعة في المجموعة.";
    if (picks.some((o) => o.p.price < a.bud.lo || o.p.price > a.bud.hi)) t += " لم أجد ثلاثة خيارات كاملة ضمن هذه الميزانية، فأضفت أقرب بديل.";
    return `${t}<br>الأقرب لذوقك: <b>«${esc(picks[0].p.ar)}»</b>.`;
  }

  const log = $("#aiLog"), inp = $("#aiInput"), orb = $("#orb"), aiSteps = $$("#aiSteps li");
  $(".orb-petals").innerHTML = Array.from({ length: 10 }, (_, i) => `<g transform="rotate(${i * 36})"><path class="op" d="M0,-16 C 15,-30 19,-62 0,-88 C -19,-62 -15,-30 0,-16 Z" fill="url(#gOrb)" opacity=".92" style="animation-delay:${(-i * 0.4).toFixed(1)}s"/></g>`).join("");
  const ans = {};
  let ackText = "", busy = false, cardCtx = null, cardName = "", aiTouched = false;
  $("#concierge").addEventListener("pointerdown", () => { aiTouched = true; }, true);
  $("#concierge").addEventListener("keydown", () => { aiTouched = true; }, true);
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const keepVisible = () => {
    if (!aiTouched) return;
    requestAnimationFrame(() => {
      const r = inp.getBoundingClientRect();
      if (r.bottom > innerHeight - 24 && r.top > hdH()) {
        const y = scrollY + Math.min(r.bottom - innerHeight + 110, r.top - hdH() - 20);
        if (lenis) lenis.scrollTo(y, { duration: 0.9 }); else scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" });
      }
    });
  };
  async function bot(html, wait = 650, fast = false) {
    const m = el("div", "msg bot", `<span class="av"><svg aria-hidden="true"><use href="#i-spark"/></svg></span><div class="bub">${fast ? html : '<span class="typing"><span></span><span></span><span></span></span>'}</div>`);
    log.appendChild(m);
    if (fast) return m;
    if (motion) gsap.from(m, { y: 14, opacity: 0, duration: 0.4, ease: "power3.out" });
    keepVisible();
    await sleep(wait);
    const b = m.querySelector(".bub"); b.innerHTML = html;
    if (motion) gsap.from(b, { opacity: 0, duration: 0.35 });
    keepVisible();
    return m;
  }
  function me(text, fast) {
    const m = el("div", "msg me", `<div class="bub">${esc(text)}</div>`);
    log.appendChild(m);
    if (motion && !fast) gsap.from(m, { x: -24, opacity: 0, duration: 0.45, ease: "power3.out" });
  }
  function setStep(i) { aiSteps.forEach((li, k) => { li.classList.toggle("on", k === i); li.classList.toggle("done", k < i); }); }
  function toolsHTML(canBack) {
    return `<div class="ai-tools">${canBack ? '<button type="button" data-t="back"><svg aria-hidden="true"><use href="#i-back"/></svg><span>السابق</span></button>' : "<span></span>"}<button type="button" data-t="restart"><svg aria-hidden="true"><use href="#i-refresh"/></svg><span>ابدأ من جديد</span></button></div>`;
  }
  inp.addEventListener("click", (e) => {
    const t = e.target.closest("[data-t]");
    if (!t || busy) return;
    if (t.dataset.t === "restart") { Object.keys(ans).forEach((k) => delete ans[k]); seen.clear(); flow(true); }
    if (t.dataset.t === "back") back();
  });
  function options(list, onPick, canBack, hint) {
    inp.innerHTML = `${hint ? `<span class="opt-sub">${hint}</span>` : ""}<div class="opts">${list.map((o, i) => `<button class="opt" type="button" data-i="${i}">${o.sw ? `<i class="sw${o.sw === "conic" ? " conic" : ""}" style="--sw:${o.sw}"></i>` : ""}${o.n}</button>`).join("")}</div>${toolsHTML(canBack)}`;
    if (motion) gsap.from($$(".opt", inp), { y: 14, opacity: 0, duration: 0.45, stagger: 0.035, ease: "power3.out", clearProps: "transform,opacity" });
    $$(".opt", inp).forEach((b) => b.addEventListener("click", () => { if (!busy) onPick(list[+b.dataset.i]); }));
    keepVisible();
  }
  const needG = () => ans.rec && ans.rec.g === null;
  const Q = {
    rec: () => "لمن الهدية؟",
    g: () => `${ackText} هل الهدية <b>له</b> أم <b>لها</b>؟`,
    occ: () => `${needG() ? "" : ackText + " "}ما المناسبة؟`,
    mood: () => "أي إحساس تحب أن تحمله الباقة؟",
    bud: () => "وكم الميزانية التي تناسبك؟"
  };
  const LABEL = {
    rec: () => ans.rec.n, g: () => (ans.g === "f" ? "لها" : "له"),
    occ: () => occLabel(ans.occ, ans.rec.k), mood: () => ans.mood.n, bud: () => ans.bud.n
  };
  const keys = () => (needG() ? ["rec", "g", "occ", "mood", "bud"] : ["rec", "occ", "mood", "bud"]);
  const stepOf = (k) => ({ rec: 0, g: 0, occ: 1, mood: 2, bud: 3 }[k]);
  async function flow(restart) {
    busy = true;
    log.innerHTML = ""; inp.innerHTML = "";
    const fast = !restart && Object.keys(ans).length > 0;
    await bot("أهلاً! أنا <b>منسّق الهدايا الذكي</b> في أحلام الخليج. أربع إجابات فقط، وأختار لك من ٤٠ تصميماً حقيقياً في المتجر.", restart ? 500 : 0, !restart);
    for (const k of keys()) {
      if (ans[k] === undefined) break;
      await bot(Q[k](), 0, true); me(LABEL[k](), true);
    }
    void fast;
    busy = false;
    next();
  }
  async function next() {
    const k = keys().find((x) => ans[x] === undefined);
    if (!k) return think();
    setStep(stepOf(k));
    busy = true;
    await bot(Q[k](), 600);
    busy = false;
    const canBack = k !== "rec";
    if (k === "rec") options(D.REC, (r) => answer("rec", r), false);
    if (k === "g") options([{ n: "له", g: "m" }, { n: "لها", g: "f" }], (o) => answer("g", o.g), true);
    if (k === "occ") options(D.OCC_FOR[ans.rec.k].map((o) => ({ k: o, n: occLabel(o, ans.rec.k) })), (o) => answer("occ", o.k), true);
    if (k === "mood") options(D.MOOD, (o) => answer("mood", o), canBack, ans.rec.k === "work" ? "للعمل، الأبيض والأصفر خياران راقيان دائماً." : "");
    if (k === "bud") options(D.BUDGET, (o) => answer("bud", o), canBack);
  }
  function answer(k, v) {
    ans[k] = v;
    if (k === "rec") { delete ans.g; ackText = rnd(v.ack); if (v.g) ans.g = v.g === "s" ? "m" : v.g; }
    inp.innerHTML = "";
    me(LABEL[k]());
    next();
  }
  function back() {
    const ks = keys().filter((k) => ans[k] !== undefined && !(k === "g" && !needG()));
    const last = ks.pop();
    if (!last) return;
    delete ans[last];
    if (last === "rec") delete ans.g;
    log.querySelectorAll(".res").forEach((r) => r.remove());
    flow(false);
  }
  async function think() {
    busy = true;
    setStep(4); inp.innerHTML = ""; orb.classList.add("think");
    const lines = ["أفهم لمن الهدية ومناسبتها…", "أطابق الألوان مع ٤٠ تصميماً حقيقياً…", "أوازن الميزانية وتنوّع الأشكال…", "أكتب رسالة البطاقة…"];
    const reps = D.CATS.map((c) => D.P[c.t].img);
    const m = el("div", "msg bot", `<span class="av"><svg aria-hidden="true"><use href="#i-spark"/></svg></span><div class="bub think-box">${lines.map((l) => `<div class="think-l"><span class="spin"></span><span>${l}</span></div>`).join("")}<div class="shuffle">${`<span><img alt="" src="${reps[0]}"></span>`.repeat(isMobile() ? 4 : 5)}</div></div>`);
    log.appendChild(m); keepVisible();
    const imgs = $$(".shuffle img", m); let tick = 0;
    const iv = setInterval(() => { imgs.forEach((im, j) => { im.src = reps[(tick * 3 + j * 7) % reps.length]; }); tick++; }, 120);
    const ls = $$(".think-l", m);
    for (const l of ls) {
      if (motion) gsap.to(l, { opacity: 1, duration: 0.3 }); else l.style.opacity = 1;
      await sleep(640); l.classList.add("ok");
    }
    clearInterval(iv); orb.classList.remove("think");
    m.querySelector(".bub").innerHTML = `<div class="think-l ok" style="opacity:1"><span class="spin"></span><span>حلّلت ٤٠ تصميماً في لحظة، على جهازك.</span></div>`;
    await results();
    busy = false;
  }
  function recHTML(o, i) {
    const p = o.p;
    return `<article class="rec">${i === 0 ? '<span class="rec-rank">الأقرب لذوقك</span>' : ""}<div class="rec-img"><img src="${p.img}" alt="${esc(p.ar)}" width="720" height="854"></div><h4>${esc(p.ar)}</h4><p class="rec-price">${priceHTML(p.price)}</p><div class="why">${o.why.map((w) => `<span>${w}</span>`).join("")}</div><button class="btn btn-soft btn-sm" type="button" data-add="${p.id}"><svg aria-hidden="true"><use href="#i-bag"/></svg><span>أضف للسلة</span></button></article>`;
  }
  let picks = [];
  function aiWaText() {
    const ls = ["مرحباً أحلام الخليج 🌸", "اختار لي المنسّق الذكي هذه التصاميم:"];
    picks.forEach((o) => ls.push(`• ${o.p.ar} — ${sar(o.p.price)}`));
    if (cardCtx) ls.push("", "نص البطاقة:", `«${cardText(cardCtx, cardName)}»`);
    return ls.join("\n");
  }
  function renderMini() {
    const t = $("#mcTxt"); if (!t || !cardCtx) return;
    t.innerHTML = `<span class="o">${esc(opener(cardCtx, cardName))}</span> ${esc(cardCtx.body)} <span class="o">${esc(cardCtx.close)}</span>`;
    const wa = $("#aiWa"); if (wa) wa.href = waLink(aiWaText());
  }
  async function results() {
    picks = pickThree(ans);
    cardCtx = writeCard({ rk: ans.rec.k, g: ans.g, occ: ans.occ });
    await bot(summary(ans, picks), 450);
    const r = el("div", "res", `<div class="recs" id="recs">${picks.map(recHTML).join("")}</div>`);
    log.appendChild(r);
    if (motion) gsap.from($$(".rec", r), { y: 46, opacity: 0, rotateX: -14, transformOrigin: "50% 100%", stagger: 0.12, duration: 0.85, ease: "power3.out" });
    await sleep(500);
    await bot(ans.rec.k === "self" ? "وكتبت لك ملاحظة لطيفة لنفسك:" : "وكتبت لك رسالة للبطاقة؛ أضف الاسم إن أحببت:", 650);
    const nameHolder = ans.rec.k === "self" ? "" : ans.rec.k === "mother" ? "اسمها (اختياري)" : ans.rec.k === "father" ? "اسمه (اختياري)" : ans.g === "f" ? "اسمها (اختياري)" : "اسمه (اختياري)";
    const c = el("div", "res", `<div class="mini-card"><p class="mc-tag"><svg aria-hidden="true"><use href="#i-spark"/></svg><span>رسالة كتبها المنسّق</span></p><p class="mc-txt" id="mcTxt"></p><div class="mc-row">${nameHolder ? `<input id="mcName" maxlength="24" placeholder="${nameHolder}" aria-label="${nameHolder}" autocomplete="off">` : ""}<button class="btn btn-line btn-sm" type="button" id="mcNew"><svg aria-hidden="true"><use href="#i-refresh"/></svg><span>رسالة أخرى</span></button><button class="btn btn-soft btn-sm" type="button" id="mcEdit"><svg aria-hidden="true"><use href="#i-pen"/></svg><span>خصّصها في الاستوديو</span></button></div></div>`);
    log.appendChild(c);
    cardName = "";
    renderMini();
    if (motion) gsap.from(c.firstChild, { y: 30, opacity: 0, rotate: -1.5, duration: 0.8, ease: "power3.out" });
    const nm = $("#mcName");
    if (nm) nm.addEventListener("input", () => { cardName = nm.value.trim(); renderMini(); });
    $("#mcNew").addEventListener("click", () => {
      cardCtx = writeCard({ rk: ans.rec.k, g: ans.g, occ: ans.occ });
      renderMini();
      const t = $("#mcTxt"); t.classList.remove("swap"); void t.offsetWidth; t.classList.add("swap");
      if (motion) gsap.from(t, { opacity: 0, y: 8, filter: "blur(4px)", duration: 0.5 });
    });
    $("#mcEdit").addEventListener("click", () => studioLoad(cardCtx, cardName));
    inp.innerHTML = `<div class="res-acts"><a class="btn btn-wa" id="aiWa" href="${waLink(aiWaText())}" target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#i-wa"/></svg><span>اطلب الاقتراحات عبر واتساب</span></a><button class="btn btn-line" type="button" id="aiMore"><svg aria-hidden="true"><use href="#i-refresh"/></svg><span>اقترح غيرها</span></button></div>${toolsHTML(true)}`;
    if (motion) gsap.from(inp.children, { y: 16, opacity: 0, duration: 0.5, stagger: 0.08 });
    $("#aiMore").addEventListener("click", () => {
      picks = pickThree(ans);
      const box = $("#recs");
      const swap = () => {
        box.innerHTML = picks.map(recHTML).join("");
        if (motion) gsap.from($$(".rec", box), { y: 30, opacity: 0, rotateY: 18, stagger: 0.1, duration: 0.7, ease: "power3.out" });
        renderMini();
      };
      if (motion) gsap.to($$(".rec", box), { y: -16, opacity: 0, duration: 0.3, stagger: 0.05, onComplete: swap }); else swap();
      toast("ثلاثة اقتراحات جديدة من المجموعة");
    });
    keepVisible();
  }
  {
    // the assistant pill steps aside wherever a section already offers its own call to action
    const busyZones = new Set();
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => (e.isIntersecting ? busyZones.add(e.target) : busyZones.delete(e.target)));
      aiInView = busyZones.size > 0; onScroll();
    }, { threshold: 0.25 });
    ["#concierge", "#crown .crown-stage", ".finale"].forEach((q) => { const z = $(q); if (z) io.observe(z); });
  }
  flow(true);

  /* =========================================================
     CARD STUDIO
     ========================================================= */
  const cTo = $("#cTo"), cFrom = $("#cFrom"), cMsg = $("#cMsg"), cRec = $("#cRec"), cOcc = $("#cOcc"), cG = $("#cG");
  const gTo = $("#gTo"), gBody = $("#gBody"), gClose = $("#gClose"), gFrom = $("#gFrom"), gcard = $("#gcard");
  const studio = { g: "f", c: null, attached: false };
  cRec.innerHTML = D.REC.map((r) => `<option value="${r.k}">${r.n}</option>`).join("");
  function fillOcc(rk, keep) {
    cOcc.innerHTML = D.OCC_FOR[rk].map((o) => `<option value="${o}">${occLabel(o, rk)}</option>`).join("");
    if (keep && D.OCC_FOR[rk].includes(keep)) cOcc.value = keep;
  }
  function syncSeg() {
    const r = D.REC.find((x) => x.k === cRec.value);
    if (r.g) studio.g = r.g === "s" ? "m" : r.g;
    cG.classList.toggle("off", !!r.g);
    $$("button", cG).forEach((b) => b.setAttribute("aria-checked", String(b.dataset.g === studio.g)));
  }
  function renderCard() {
    const c = studio.c;
    const to = cTo.value.trim();
    gTo.textContent = to ? (c ? opener(c, to) : `إلى ${to}،`) : c ? opener(c, "") : "إلى من تحب،";
    gBody.textContent = cMsg.value.trim() || "اكتب رسالتك هنا، وستظهر على البطاقة فوراً.";
    gClose.textContent = c ? c.close : "بكل الود،";
    gFrom.textContent = cFrom.value.trim();
    $("#cCount").textContent = `${n(cMsg.value.length)}/${n(200)}`;
    if (studio.attached) syncCardToBag();
  }
  function studioText() { return [gTo.textContent, gBody.textContent, gClose.textContent, gFrom.textContent].filter(Boolean).join(" "); }
  async function typeInto(text) {
    const words = text.split(" ");
    if (!motion) { cMsg.value = text; renderCard(); return; }
    cMsg.value = "";
    for (let i = 0; i < words.length; i++) { cMsg.value += (i ? " " : "") + words[i]; renderCard(); await sleep(38); }
    gBody.classList.remove("swap"); void gBody.offsetWidth; gBody.classList.add("swap");
  }
  function studioGen() {
    studio.c = writeCard({ rk: cRec.value, g: studio.g, occ: cOcc.value });
    if (gcard.classList.contains("flipped")) gcard.classList.remove("flipped");
    typeInto(studio.c.body);
  }
  function studioLoad(c, name) {
    cRec.value = c.rk; fillOcc(c.rk, c.occ); studio.g = c.g; syncSeg();
    studio.c = c; cTo.value = name || ""; cMsg.value = c.body;
    renderCard(); gcard.classList.remove("flipped");
    goTo("#card");
    setTimeout(() => { gBody.classList.remove("swap"); void gBody.offsetWidth; gBody.classList.add("swap"); }, 900);
  }
  cRec.addEventListener("change", () => { fillOcc(cRec.value, cOcc.value); syncSeg(); studioGen(); });
  cOcc.addEventListener("change", studioGen);
  cG.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; studio.g = b.dataset.g; syncSeg(); studioGen(); });
  $("#cGen").addEventListener("click", studioGen);
  [cTo, cFrom, cMsg].forEach((x) => x.addEventListener("input", renderCard));
  $("#cardForm").addEventListener("submit", (e) => e.preventDefault());
  $("#cPaper").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    $$("#cPaper button").forEach((x) => x.setAttribute("aria-checked", String(x === b)));
    gcard.dataset.paper = b.dataset.paper;
    if (motion) gsap.fromTo("#cardTilt", { rotateZ: -2 }, { rotateZ: 0, duration: 0.6, ease: "elastic.out(1,.5)" });
  });
  $("#cFlip").addEventListener("click", () => gcard.classList.toggle("flipped"));
  $("#cAttach").addEventListener("click", () => {
    studio.attached = true; syncCardToBag();
    const b = $("#cAttach"); b.classList.add("done"); b.querySelector("span").textContent = "أُرفقت بطلبك";
    toast("أُرفقت البطاقة بطلبك؛ ستظهر في رسالة واتساب");
  });
  cRec.value = "mother"; fillOcc("mother", "thanks"); syncSeg();
  studio.c = writeCard({ rk: "mother", g: "f", occ: "thanks" });
  cMsg.value = studio.c.body; renderCard();
  if (motion) {
    gsap.fromTo("#cardTilt", { rotateY: -38, rotateX: 14, y: 80, opacity: 0 }, { rotateY: 0, rotateX: 0, y: 0, opacity: 1, ease: "power3.out", duration: 1.4, scrollTrigger: { trigger: "#cardStage", start: "top 80%", once: true },
      onComplete: () => gsap.to("#cardTilt", { y: -10, duration: 3.2, ease: "sine.inOut", yoyo: true, repeat: -1 }) });
    if (fine) {
      const stg = $("#cardStage"), tilt = $("#cardTilt");
      const qx = gsap.quickTo(tilt, "rotationY", { duration: 0.6, ease: "power3" }), qy = gsap.quickTo(tilt, "rotationX", { duration: 0.6, ease: "power3" });
      stg.addEventListener("pointermove", (e) => { const r = stg.getBoundingClientRect(); qx(((e.clientX - r.left) / r.width - 0.5) * 18); qy(-((e.clientY - r.top) / r.height - 0.5) * 12); });
      stg.addEventListener("pointerleave", () => { qx(0); qy(0); });
    }
  }

  /* =========================================================
     COLLECTION — petal wheel + Flip grid
     ========================================================= */
  const prods = $("#prods"), moreBtn = $("#more"), wheelRot = $("#wheelRot");
  const tagFor = (p) => (p.id === 0 ? '<span class="pc-tag">الأفخم</span>' : p.cat === "grad" || p.id === 25 ? '<span class="pc-tag">تخرّج</span>' : "");
  prods.innerHTML = D.ORDER.map((id) => {
    const p = D.P[id];
    return `<article class="pc" data-id="${p.id}"><div class="pc-in"><div class="pc-tile">${tagFor(p)}<img src="${p.img}" alt="${esc(p.ar)}" width="720" height="854" loading="lazy" decoding="async"><button class="pc-add" type="button" data-add="${p.id}" aria-label="أضف ${esc(p.ar)} إلى السلة"><svg aria-hidden="true"><use href="#i-plus"/></svg></button></div><div class="pc-meta"><p class="pc-cat">${catName(p.cat)}</p><h3 class="pc-name">${esc(p.ar)}</h3><p class="pc-price">${priceHTML(p.price)}</p></div></div></article>`;
  }).join("");
  $("#wheelPetals").innerHTML = D.CATS.map((c, i) => `<g transform="rotate(${i * 36})"><path d="M0,-21 C 17,-37 21,-76 0,-98 C -21,-76 -17,-37 0,-21 Z"/></g>`).join("");
  wheelRot.insertAdjacentHTML("beforeend", D.CATS.map((c, i) => `<button class="wp" type="button" style="--a:${i * 36}" data-cat="${c.k}" aria-label="${c.n}"><img src="${D.P[c.t].img}" alt="" width="720" height="854" loading="lazy"><span class="tip">${c.n}</span></button>`).join(""));
  const cnt = (k) => (k === "all" ? D.P.length : D.P.filter((p) => p.cat === k).length);
  $("#chips").innerHTML = `<button class="chip on" type="button" data-cat="all">الكل<sup>${n(40)}</sup></button>` + D.CATS.map((c) => `<button class="chip" type="button" data-cat="${c.k}">${c.n}<sup>${n(cnt(c.k))}</sup></button>`).join("");
  let cat = "all", showAll = false, sortMode = "rec";
  const wheel = { r: 0 };
  const setR = () => wheelRot.style.setProperty("--r", wheel.r.toFixed(2));
  function apply(animate) {
    const cards = $$(".pc", prods);
    const flipOK = animate && motion && window.Flip;
    if (flipOK) gsap.set(cards, { clearProps: "opacity,transform" });
    const state = flipOK ? Flip.getState(cards) : null;
    const ids = sortMode === "rec" ? D.ORDER.slice() : D.P.map((p) => p.id).sort((a, b) => (sortMode === "asc" ? D.P[a].price - D.P[b].price : D.P[b].price - D.P[a].price));
    ids.forEach((id) => prods.appendChild(prods.querySelector(`[data-id="${id}"]`)));
    const limit = cat === "all" && !showAll ? (isMobile() ? 8 : 12) : 99;
    let shown = 0, total = 0;
    ids.forEach((id) => {
      const ok = cat === "all" || D.P[id].cat === cat;
      if (ok) total++;
      const vis = ok && shown < limit; if (vis) shown++;
      prods.querySelector(`[data-id="${id}"]`).classList.toggle("out", !vis);
    });
    moreBtn.parentElement.hidden = !(cat === "all" && !showAll && total > limit);
    $("#resCount").textContent = countLabel(total);
    $("#wcCount").textContent = countLabel(total);
    if (state) {
      Flip.from(state, {
        duration: 0.75, ease: "power3.inOut", absolute: true, stagger: 0.01, scale: true,
        onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.82, y: 30 }, { opacity: 1, scale: 1, y: 0, duration: 0.6, ease: "power3.out", stagger: 0.03 }),
        onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.82, duration: 0.35 }),
        onComplete: () => ScrollTrigger.refresh()
      });
    } else if (motion) ScrollTrigger.refresh();
  }
  function selectCat(k) {
    if (k === cat) return;
    cat = k; showAll = false;
    const i = D.CATS.findIndex((c) => c.k === k);
    $$("#wheelPetals path").forEach((p, j) => p.classList.toggle("on", j === i));
    $$(".wp").forEach((b, j) => b.classList.toggle("on", j === i));
    $$(".chip").forEach((c) => c.classList.toggle("on", c.dataset.cat === k));
    $("#wcName").textContent = i >= 0 ? D.CATS[i].n : "الكل";
    if (i >= 0) {
      const d = ((-i * 36 - wheel.r) % 360 + 540) % 360 - 180;
      if (motion) gsap.to(wheel, { r: wheel.r + d, duration: 1.2, ease: "elastic.out(1,.8)", onUpdate: setR });
      else { wheel.r += d; setR(); }
    }
    if (motion) gsap.fromTo("#wheelCore", { scale: 0.86 }, { scale: 1, duration: 0.7, ease: "back.out(2.4)", clearProps: "scale" });
    const chip = $(`.chip[data-cat="${k}"]`);
    if (chip && isMobile()) chip.scrollIntoView({ behavior: reduce ? "auto" : "smooth", inline: "center", block: "nearest" });
    apply(true);
  }
  $("#wheel").addEventListener("click", (e) => { const b = e.target.closest(".wp"); if (b) selectCat(b.dataset.cat); else if (e.target.closest("#wheelCore")) selectCat("all"); });
  $("#chips").addEventListener("click", (e) => { const b = e.target.closest(".chip"); if (b) selectCat(b.dataset.cat); });
  $("#sort").addEventListener("change", (e) => { sortMode = e.target.value; apply(true); });
  moreBtn.addEventListener("click", () => { showAll = true; apply(true); });
  apply(false);
  if (motion) {
    gsap.from("#wheelPetals path", { scale: 0, svgOrigin: "0 0", duration: 1, ease: "back.out(1.6)", stagger: 0.05, scrollTrigger: { trigger: "#wheel", start: "top 85%", once: true } });
    gsap.from(wheel, { r: -140, duration: 2, ease: "power3.out", onUpdate: setR, scrollTrigger: { trigger: "#wheel", start: "top 85%", once: true } });
    gsap.from(".wp img", { scale: 0, duration: 0.8, ease: "back.out(2)", stagger: 0.05, delay: 0.3, clearProps: "transform", scrollTrigger: { trigger: "#wheel", start: "top 85%", once: true } });
    const vis = $$(".pc:not(.out)", prods);
    gsap.set(vis, { opacity: 0, y: 50 });
    ScrollTrigger.batch(vis, { start: "top 94%", once: true, onEnter: (b) => gsap.to(b, { opacity: 1, y: 0, stagger: 0.07, duration: 0.85, ease: "power3.out", overwrite: true }) });
    if (fine) {
      $$(".pc", prods).forEach((pc) => {
        const inr = $(".pc-in", pc);
        const qx = gsap.quickTo(inr, "rotationY", { duration: 0.5, ease: "power3" }), qy = gsap.quickTo(inr, "rotationX", { duration: 0.5, ease: "power3" });
        pc.addEventListener("pointermove", (e) => { const r = pc.getBoundingClientRect(); qx(((e.clientX - r.left) / r.width - 0.5) * 14); qy(-((e.clientY - r.top) / r.height - 0.5) * 10); });
        pc.addEventListener("pointerleave", () => { qx(0); qy(0); });
      });
    }
  }

  /* =========================================================
     BASKET (in memory only) → prefilled WhatsApp
     ========================================================= */
  const bag = new Map();
  const bagN = $("#bagN"), drawer = $("#drawer");
  let cardForBag = "";
  function syncCardToBag() { cardForBag = studioText(); renderBag(); }
  function bagTotal() { let t = 0; bag.forEach((q, id) => { t += D.P[id].price * q; }); return t; }
  function bagMsg() {
    const ls = ["مرحباً أحلام الخليج 🌸", "أرغب بطلب:"];
    bag.forEach((q, id) => ls.push(`• ${D.P[id].ar} × ${n(q)} — ${sar(D.P[id].price * q)}`));
    ls.push(`المجموع: ${sar(bagTotal())}`);
    if (cardForBag) ls.push("", "نص البطاقة:", `«${cardForBag}»`);
    return ls.join("\n");
  }
  function renderBag() {
    let c = 0; bag.forEach((q) => { c += q; });
    bagN.hidden = !c; bagN.textContent = n(c);
    const list = $("#drList");
    list.innerHTML = c
      ? [...bag].map(([id, q]) => { const p = D.P[id]; return `<div class="dr-item"><div class="dr-thumb"><img src="${p.img}" alt="" width="720" height="854"></div><div><p class="dr-name">${esc(p.ar)}</p><p class="dr-price">${sar(p.price)}</p></div><div class="qty"><button type="button" data-q="+" data-id="${id}" aria-label="زيادة"><svg aria-hidden="true"><use href="#i-plus"/></svg></button><b>${n(q)}</b><button type="button" data-q="-" data-id="${id}" aria-label="إنقاص"><svg aria-hidden="true"><use href="#i-minus"/></svg></button></div></div>`; }).join("")
      : `<div class="dr-empty"><svg aria-hidden="true"><use href="#i-flower"/></svg><b>سلتك تنتظر الورد</b><span>أضف تصميماً من المجموعة، أو دع المنسّق الذكي يختار لك.</span><a class="btn btn-wine btn-sm" href="#shop" data-close>تصفّح المجموعة</a></div>`;
    const dc = $("#drCard");
    dc.hidden = !cardForBag;
    if (cardForBag) dc.innerHTML = `<p>بطاقة الإهداء المرفقة<q>${esc(cardForBag)}</q></p><button type="button" id="drCardX">إزالة</button>`;
    $("#drSum").textContent = sar(bagTotal());
    const go = $("#drGo");
    go.href = c ? waLink(bagMsg()) : `https://wa.me/${WA}`;
    go.style.opacity = c ? 1 : 0.55;
  }
  function bump() { const b = $("#bagBtn"); b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump"); }
  function fly(img) {
    if (!motion || !img) { bump(); return; }
    const r = img.getBoundingClientRect(), t = $("#bagBtn").getBoundingClientRect();
    if (!r.width) { bump(); return; }
    const f = document.createElement("img");
    f.src = img.currentSrc || img.src; f.className = "fly"; f.alt = "";
    Object.assign(f.style, { left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px" });
    document.body.appendChild(f);
    const dx = t.left + t.width / 2 - (r.left + r.width / 2), dy = t.top + t.height / 2 - (r.top + r.height / 2);
    gsap.to(f, { x: dx, duration: 0.85, ease: "power1.inOut" });
    gsap.to(f, { y: dy, duration: 0.85, ease: "back.in(1.4)" });
    gsap.to(f, { scale: 0.08, rotation: -30, opacity: 0.6, duration: 0.85, ease: "power2.in", onComplete: () => { f.remove(); bump(); } });
  }
  let toastT;
  function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 2600); }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-add]");
    if (!b) return;
    e.preventDefault();
    const id = +b.dataset.add;
    bag.set(id, (bag.get(id) || 0) + 1);
    renderBag();
    fly(b.closest(".pc, .rec, .crown-stage")?.querySelector(".pc-tile img, .rec-img img, .crown-fig img"));
    toast(`أُضيفت «${D.P[id].ar}» إلى السلة`);
    if (b.classList.contains("pc-add")) { b.classList.add("ok"); b.innerHTML = '<svg aria-hidden="true"><use href="#i-check"/></svg>'; setTimeout(() => { b.classList.remove("ok"); b.innerHTML = '<svg aria-hidden="true"><use href="#i-plus"/></svg>'; }, 1400); }
  });
  $("#drList").addEventListener("click", (e) => {
    const b = e.target.closest("[data-q]"); if (!b) return;
    const id = +b.dataset.id, q = (bag.get(id) || 0) + (b.dataset.q === "+" ? 1 : -1);
    if (q <= 0) bag.delete(id); else bag.set(id, q);
    renderBag();
  });
  $("#drCard").addEventListener("click", (e) => {
    if (!e.target.closest("#drCardX")) return;
    cardForBag = ""; studio.attached = false;
    const a = $("#cAttach"); a.classList.remove("done"); a.querySelector("span").textContent = "أرفقها بطلبي";
    renderBag();
  });
  let lastFocus = null;
  function openBag() {
    lastFocus = document.activeElement;
    drawer.hidden = false; bagOpen = true; onScroll();
    requestAnimationFrame(() => drawer.classList.add("open"));
    if (lenis) lenis.stop();
    setTimeout(() => $(".dr-hd .ic-btn").focus(), 60);
  }
  function closeBag() {
    drawer.classList.remove("open"); bagOpen = false; onScroll();
    if (lenis) lenis.start();
    setTimeout(() => { drawer.hidden = true; if (lastFocus) lastFocus.focus({ preventScroll: true }); }, reduce ? 0 : 520);
  }
  $("#bagBtn").addEventListener("click", openBag);
  drawer.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) closeBag(); });
  addEventListener("keydown", (e) => { if (e.key === "Escape") { if (!drawer.hidden) closeBag(); closeMenu(); } });
  renderBag();

  /* =========================================================
     SHOWPIECE — the crown
     ========================================================= */
  if (motion) {
    const crownPetals = new Petals($("#petals2"), isMobile() ? 9 : 16, PAL_RED);
    crownPetals.watch($("#crown"));
    const pEl = $("#crownPrice"), easeP = gsap.parseEase("power2.out");
    const mm = gsap.matchMedia();
    mm.add({ desk: "(min-width: 901px)", mob: "(max-width: 900px)" }, (ctx) => {
      const { desk } = ctx.conditions;
      gsap.set("#crownCopy > *", { y: 40, opacity: 0 });
      gsap.set("#crownCopy", { "--scrim": 0 });
      // mobile: park the crown in the space left above the copy block (which rises while the demo notice shows)
      const fig = $("#crownFig"), copy = $("#crownCopy");
      const park = () => {
        const h0 = fig.offsetHeight, H = innerHeight, top = parseFloat(getComputedStyle(root).getPropertyValue("--hd")) + 12;
        const bottom = copy.offsetTop - 18, avail = Math.max(120, bottom - top);
        const sc = Math.min(0.78, avail / h0);
        return { sc, y: (top + bottom) / 2 - H / 2 };
      };
      const tl = gsap.timeline({ scrollTrigger: { trigger: "#crown", start: "top top", end: "bottom bottom", scrub: 0.8, invalidateOnRefresh: true, onUpdate: (s) => { crownPetals.wind += gsap.utils.clamp(-2, 2, s.getVelocity() / 3000); } } });
      tl.fromTo("#crownFig", { scale: 0.42, rotation: -12, yPercent: 16 }, { scale: 1, rotation: 0, yPercent: 0, duration: 0.5, ease: "power2.out" }, 0)
        .fromTo(".crown-word", { xPercent: -26 }, { xPercent: 16, duration: 1, ease: "none" }, 0)
        .to("#crownFig", { xPercent: desk ? -38 : 0, yPercent: 0, y: () => (desk ? 0 : park().y), scale: () => (desk ? 0.9 : park().sc), duration: 0.3, ease: "power2.inOut" }, 0.52)
        .to("#crownCopy", { "--scrim": 1, duration: 0.2, ease: "none" }, 0.55)
        .to("#crownCopy > *", { y: 0, opacity: 1, stagger: 0.04, duration: 0.22, ease: "power3.out" }, 0.62)
        .set({}, {}, 1);
      // price counts up with the scroll; read from the timeline's own time so refreshes can never leave it stale
      const priceAt = () => { pEl.textContent = n(Math.round((1900 * easeP(gsap.utils.clamp(0, 1, (tl.time() - 0.66) / 0.24))) / 10) * 10); };
      tl.eventCallback("onUpdate", priceAt);
      ScrollTrigger.addEventListener("refresh", priceAt);
      return () => ScrollTrigger.removeEventListener("refresh", priceAt);
    });
  }

  /* =========================================================
     SAME DAY — route draws with scroll
     ========================================================= */
  const route = $("#route"), courier = $("#courier"), dSteps = $$("#dSteps li");
  if (motion) {
    const L = route.getTotalLength();
    route.style.strokeDasharray = `${L}`;
    route.style.strokeDashoffset = `${L}`;
    const pr = { p: 0 };
    const draw = (sp) => {
      const p = gsap.utils.clamp(0, 1, (sp - 0.08) / 0.78);
      route.style.strokeDashoffset = `${L * (1 - p)}`;
      const pt = route.getPointAtLength(L * p);
      courier.setAttribute("transform", `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`);
      courier.style.opacity = p > 0.005 && p < 0.995 ? 1 : 0;
      const si = sp < 0.1 ? 0 : sp < 0.42 ? 1 : sp < 0.84 ? 2 : 3;
      dSteps.forEach((li, i) => li.classList.toggle("on", i <= si));
      $("#homePin").classList.toggle("arrived", p >= 0.995);
    };
    gsap.to(pr, { p: 1, ease: "none", scrollTrigger: { trigger: "#delivery", start: "top top", end: "bottom bottom", scrub: 0.8 }, onUpdate: () => draw(pr.p) });
    draw(0);
    gsap.from(".pin-br", { scale: 0, transformOrigin: "50% 50%", duration: 0.8, ease: "back.out(2)", stagger: 0.12, scrollTrigger: { trigger: "#delivery", start: "top 70%", once: true } });
  } else dSteps.forEach((li) => li.classList.add("on"));

  /* ---------- demo notice ---------- */
  const notice = $("#notice");
  const KEY = "dak-demo-notice-v1";
  let seenNotice = false;
  try { seenNotice = localStorage.getItem(KEY) === "1"; } catch (e) { /* storage blocked */ }
  const lift = () => {
    const vis = !notice.hidden && !notice.classList.contains("hide") && innerWidth < 761;
    root.style.setProperty("--fab-lift", vis ? notice.offsetHeight + 10 + "px" : "0px");
  };
  if (seenNotice) notice.hidden = true;
  lift();
  $("#noticeOk").addEventListener("click", () => {
    notice.classList.add("hide");
    try { localStorage.setItem(KEY, "1"); } catch (e) { /* ignore */ }
    setTimeout(() => { notice.hidden = true; lift(); if (motion) setTimeout(() => ScrollTrigger.refresh(), 520); }, 480);
  });

  /* ---------- resize / fonts ---------- */
  let rz;
  addEventListener("resize", () => {
    clearTimeout(rz);
    rz = setTimeout(() => { sizeSeq(); heroPetals.resize(); lift(); if (motion) ScrollTrigger.refresh(); }, 180);
  });
  if (document.fonts && motion) document.fonts.ready.then(() => ScrollTrigger.refresh());
})();
