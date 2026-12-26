/* صامولي وأكثر — «صامولي الساعة ٤ الفجر»
   GSAP 3.13 + ScrollTrigger + Lenis. Arabic is animated by whole words only (never letters).
   Everything here runs on the device: the planner, the basket and the order preview make no network calls
   and send nothing. Menu data = the shop's own e-menu (assets/js/data.js). */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const D = window.SAMOLY;
  const ITEMS = D.items;
  const BY = Object.fromEntries(ITEMS.map((i) => [i.id, i]));
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasG = !!(window.gsap && window.ScrollTrigger);
  const motion = hasG && !reduce;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const isM = () => innerWidth < 761;
  const clamp = (a, b, v) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const sstep = (t) => t * t * (3 - 2 * t);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const num = (v) => String(Math.round(v * 100) / 100);
  const money = (v) => `${num(v)} ر.س`;
  const AR = new Intl.NumberFormat("ar-SA");
  const wait = (ms) => new Promise((r) => setTimeout(r, reduce ? 0 : ms));
  const bgOf = (it) => (it.bg === "white" ? "#ffffff" : it.bg);

  if (!motion) root.classList.add("rm");
  else { root.classList.add("motion"); gsap.registerPlugin(ScrollTrigger); }

  /* =========================================================
     header height, notice, mobile nav
     ========================================================= */
  const hd = $("#hd"), notice = $("#notice");
  const setHd = () => root.style.setProperty("--hd", `${hd.offsetHeight}px`);
  setHd();
  if (window.ResizeObserver) new ResizeObserver(setHd).observe(hd);
  $("#noticeMore").addEventListener("click", (e) => { notice.classList.add("open"); e.currentTarget.setAttribute("aria-expanded", "true"); setHd(); });
  $("#noticeX").addEventListener("click", () => { notice.classList.add("gone"); setHd(); });
  const navBtn = $("#navBtn"), navSheet = $("#navSheet");
  const closeNav = () => { navSheet.hidden = true; navBtn.setAttribute("aria-expanded", "false"); };
  navBtn.addEventListener("click", () => { const o = navSheet.hidden; navSheet.hidden = !o; navBtn.setAttribute("aria-expanded", String(o)); });
  document.addEventListener("click", (e) => { if (!navSheet.hidden && !e.target.closest("#navSheet, #navBtn")) closeNav(); });

  /* ---------- smooth scroll ---------- */
  let lenis = null;
  if (motion && window.Lenis) {
    lenis = new Lenis({ duration: 1.1, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  const goTo = (el) => {
    if (!el) return;
    const off = el.id === "top" ? 0 : -hd.offsetHeight + 1;
    if (lenis) lenis.scrollTo(el, { offset: off, duration: 1.6, force: true });
    else scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + scrollY + off), behavior: reduce ? "auto" : "smooth" });
  };
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute("href");
    if (id.length < 2) return;
    const el = $(id);
    if (!el) return;
    e.preventDefault();
    closeNav();
    goTo(el);
  });
  const lockScroll = (on) => { if (lenis) (on ? lenis.stop() : lenis.start()); };

  /* =========================================================
     live status — Riyadh time (UTC+3), open 4:00 → 16:00
     ========================================================= */
  const OPEN = 4 * 3600, CLOSE = 16 * 3600;
  const riyadhSec = () => { const d = new Date(Date.now() + 3 * 3600e3); return d.getUTCHours() * 3600 + d.getUTCMinutes() * 60 + d.getUTCSeconds(); };
  const pad2 = (n) => String(n).padStart(2, "0");
  const hms = (s) => `${Math.floor(s / 3600)}:${pad2(Math.floor((s % 3600) / 60))}:${pad2(s % 60)}`;
  const status = () => {
    const sec = riyadhSec();
    const open = sec >= OPEN && sec < CLOSE;
    const left = open ? CLOSE - sec : sec < OPEN ? OPEN - sec : 86400 - sec + OPEN;
    return { open, left, sec };
  };
  let lastOpen = null;
  const paintLive = () => {
    const st = status();
    if (st.open !== lastOpen) {
      lastOpen = st.open;
      $$("[data-live-long]").forEach((e) => { e.textContent = st.open ? "مفتوح الآن · يغلق ٤ العصر" : "مغلق · يفتح ٤ الفجر"; });
      $$("[data-live-short]").forEach((e) => { e.textContent = st.open ? "مفتوح الآن" : "مغلق الآن"; });
      $$("[data-live-pill], [data-live-chip], #dial").forEach((e) => { e.classList.toggle("is-open", st.open); e.classList.toggle("is-shut", !st.open); });
    }
    $$(".live-chip [data-cd]").forEach((e) => { e.textContent = `${st.open ? "باقي" : "بعد"} ${hms(st.left)}`; });
    const dcd = $(".dial-cd");
    if (dcd) dcd.textContent = hms(st.left);
    const dt = $(".dial-t");
    if (dt) dt.firstChild.textContent = st.open ? "باقي على الإغلاق، بتوقيت الرياض " : "باقي على الفتح، بتوقيت الرياض ";
    const now = $("#dialNow");
    if (now) now.textContent = `${pad2(Math.floor(st.sec / 3600))}:${pad2(Math.floor((st.sec % 3600) / 60))}`;
    const hand = $("#dHand");
    if (hand) hand.style.transform = `rotate(${(st.sec / 86400) * 360}deg)`;
  };

  /* ---------- the 24-hour dial ---------- */
  (() => {
    const C = 150, R = 118;
    const pt = (h, r = R) => { const a = (h / 24) * Math.PI * 2 - Math.PI / 2; return [C + r * Math.cos(a), C + r * Math.sin(a)]; };
    const [x1, y1] = pt(4), [xm, ym] = pt(10), [x2, y2] = pt(16);
    $("#dOpen").setAttribute("d", `M${x1},${y1} A${R},${R} 0 0 1 ${xm},${ym} A${R},${R} 0 0 1 ${x2},${y2}`);
    let t = "";
    for (let h = 0; h < 24; h++) {
      const major = h % 6 === 0;
      const [a, b] = pt(h, major ? 92 : 97), [c, d] = pt(h, 104);
      t += `<line class="d-tick${major ? " major" : ""}" x1="${a.toFixed(1)}" y1="${b.toFixed(1)}" x2="${c.toFixed(1)}" y2="${d.toFixed(1)}"/>`;
    }
    $("#dTicks").innerHTML = t;
    // place the two labels next to the ends of the open arc
    const place = (el, h) => { const [x, y] = pt(h, 152); el.style.left = `${(x / 300) * 100}%`; el.style.top = `${(y / 300) * 100}%`; el.style.right = "auto"; el.style.bottom = "auto"; el.style.transform = "translate(-50%, -50%)"; };
    place($(".l4a"), 4); place($(".l4p"), 16);
  })();
  paintLive();
  setInterval(paintLive, 1000);

  /* =========================================================
     toast
     ========================================================= */
  const toastEl = $("#toast");
  let toastT = 0;
  const toast = (msg) => { toastEl.textContent = msg; toastEl.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove("on"), 2200); };

  /* =========================================================
     1. THE BUILD — 40-frame canvas sequence, scrubbed by scroll
     ========================================================= */
  const stage = $("#stage"), cv = $("#seq"), ctx = cv.getContext("2d");
  const FR = 40;
  const FRAME = { d: { w: 1024, h: 880, ax: 518, ay: 450 }, m: { w: 800, h: 1000, ax: 396, ay: 488 } };
  const seq = { dir: isM() ? "m" : "d", imgs: new Array(FR), started: false, cur: 0, tgt: 0, p: 0, ps: 0, dirty: true };
  const src = (i) => `assets/img/seq/${seq.dir}/s${pad2(i + 1)}.webp?v=1`;
  const loadAll = () => {
    if (seq.started) return;
    seq.started = true;
    const order = [0];
    for (let i = 4; i < FR; i += 4) order.push(i);
    order.push(FR - 1);
    for (let i = 0; i < FR; i++) if (!order.includes(i)) order.push(i);
    order.forEach((i, n) => setTimeout(() => {
      const im = new Image();
      im.decoding = "async";
      im.onload = () => { seq.imgs[i] = im; seq.dirty = true; };
      im.src = src(i);
    }, n < 12 ? 0 : 40 + n * 14));
  };
  const nearest = (i) => { for (let d = 1; d < FR; d++) { if (seq.imgs[i - d]) return seq.imgs[i - d]; if (seq.imgs[i + d]) return seq.imgs[i + d]; } return null; };
  let cssW = 1, cssH = 1, kdpr = 1;
  const sizeCanvas = () => {
    const r = stage.getBoundingClientRect();
    cssW = Math.max(1, r.width); cssH = Math.max(1, r.height);
    kdpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(cssW * kdpr); cv.height = Math.round(cssH * kdpr);
    seq.dirty = true;
  };
  // camera: where the sandwich sits (anchor x/y in css px) and how big (scale), per phase
  const views = () => {
    const W = cssW, H = cssH;
    if (seq.dir === "m") {
      const s = Math.max(W / 760, W / 800 + 0.001);
      return {
        hero: { x: W / 2, y: H * 0.765, s },
        build: { x: W / 2, y: H * 0.43, s },
        final: { x: W / 2, y: H * 0.5, s },
        still: { x: W / 2, y: H * 0.765, s },
      };
    }
    const top = hd.offsetHeight, cy = (top + H) / 2;
    const s0 = Math.min((H - top) / 800, (W * 0.5) / 650);
    // keep the sandwich (≈ -315..+400 frame px around the anchor, cup included) between the ticket and the final copy
    const key = `${W}x${H}`;
    if (views._k !== key) {
      views._k = key;
      const tk = $("#ticket").getBoundingClientRect(), fe = $("#final").getBoundingClientRect();
      views._tr = tk.width ? tk.right : W * 0.24;
      views._cl = fe.width ? fe.left : W * 0.7;
    }
    const tr = views._tr, cl = views._cl;
    const sb = s0 * 0.96, sf = Math.min(s0 * 0.88, (cl - tr - 60) / 715);
    return {
      hero: { x: W * 0.3, y: cy + H * 0.04, s: s0 * 0.94 },
      build: { x: Math.max(W * 0.5, tr + 24 + 315 * sb), y: cy, s: sb },
      final: { x: (tr + cl) / 2 - 44 * sf, y: cy + H * 0.02, s: sf },
      still: { x: W * 0.29, y: cy + H * 0.03, s: s0 * 0.84 },
    };
  };
  const mix = (a, b, t) => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), s: lerp(a.s, b.s, t) });
  let camT1 = 0, camT2 = 0, camStill = false;
  const camera = () => {
    const V = views();
    if (camStill) return V.still;
    return mix(mix(V.hero, V.build, camT1), V.final, camT2);
  };
  const paintFrame = (img, alpha, v, ext) => {
    const F = FRAME[seq.dir], k = kdpr, s = v.s * k;
    const W = cv.width, H = cv.height;
    const dw = F.w * s, dh = F.h * s, dx = v.x * k - F.ax * s, dy = v.y * k - F.ay * s;
    ctx.globalAlpha = alpha;
    ctx.drawImage(img, dx, dy, dw, dh);
    if (!ext) return;
    // the frames' borders are the shared studio backdrop: stretch them to fill any screen shape
    if (dx > 0) ctx.drawImage(img, 0, 0, 1, F.h, 0, dy, dx + 1, dh);
    if (dx + dw < W) ctx.drawImage(img, F.w - 1, 0, 1, F.h, dx + dw - 1, dy, W - (dx + dw) + 1, dh);
    if (dy > 0) {
      ctx.drawImage(img, 0, 0, F.w, 1, dx, 0, dw, dy + 1);
      if (dx > 0) ctx.drawImage(img, 0, 0, 1, 1, 0, 0, dx + 1, dy + 1);
      if (dx + dw < W) ctx.drawImage(img, F.w - 1, 0, 1, 1, dx + dw - 1, 0, W - (dx + dw) + 1, dy + 1);
    }
    if (dy + dh < H) {
      ctx.drawImage(img, 0, F.h - 1, F.w, 1, dx, dy + dh - 1, dw, H - (dy + dh) + 1);
      if (dx > 0) ctx.drawImage(img, 0, F.h - 1, 1, 1, 0, dy + dh - 1, dx + 1, H - (dy + dh) + 1);
      if (dx + dw < W) ctx.drawImage(img, F.w - 1, F.h - 1, 1, 1, dx + dw - 1, dy + dh - 1, W - (dx + dw) + 1, H - (dy + dh) + 1);
    }
  };
  const drawSeq = () => {
    const f = clamp(0, FR - 1, seq.cur), i0 = Math.floor(f), a = f - i0;
    const A = seq.imgs[i0] || nearest(i0);
    if (!A) return;
    const v = camera();
    ctx.imageSmoothingQuality = "high";
    paintFrame(A, 1, v, true);
    const B = seq.imgs[i0 + 1];
    if (B && a > 0.01 && seq.imgs[i0]) paintFrame(B, a, v, false);
    ctx.globalAlpha = 1;
  };

  /* ---------- overlays driven by the same progress ---------- */
  const hero = $("#hero"), ticket = $("#ticket"), paper = $("#tkPaper"), finalEl = $("#final");
  const tkEls = $$("#ticket [data-at]");
  const giantW = $$("#giant .gw");
  let printed = -1, giantCur = -1, finalOn = false;
  const printTo = (f) => {
    let n = 0;
    tkEls.forEach((el, i) => { if (+el.dataset.at <= f + 0.05) n = i + 1; });
    if (n === printed) return;
    const grew = n > printed;
    printed = n;
    const head = $(".tk-head", paper);
    const last = n ? tkEls[n - 1] : head;
    const vis = last.offsetTop + last.offsetHeight + (n ? 12 : 10);
    paper.style.transform = `translateY(${Math.max(0, paper.offsetHeight - vis)}px)`;
    if (grew && n) { last.classList.add("fresh"); setTimeout(() => last.classList.remove("fresh"), 650); }
    // keep not-yet-printed lines (and the action buttons) out of the tab order
    tkEls.forEach((el, i) => { el.inert = i >= n; });
  };
  const setGiant = (f, show) => {
    let k = -1;
    if (show) giantW.forEach((g, i) => { if (+g.dataset.from <= f) k = i; });
    if (k === giantCur) return;
    const prev = giantW[giantCur];
    giantCur = k;
    if (prev) gsap.to(prev, { opacity: 0, yPercent: -14, duration: 0.45, ease: "power2.in", overwrite: true });
    const nw = giantW[k];
    if (nw) gsap.fromTo(nw, { opacity: 0, yPercent: 16 }, { opacity: 0.12, yPercent: 0, duration: 0.7, ease: "power3.out", overwrite: true });
  };
  const F0 = 0.045, F1 = 0.865;
  const paintBuild = (p) => {
    seq.tgt = clamp(0, 1, (p - F0) / (F1 - F0)) * (FR - 1);
    const out = sstep(clamp(0, 1, (p - 0.004) / 0.05));
    hero.style.opacity = String(1 - out);
    hero.style.transform = `translateY(${-out * 46}px)`;
    hero.style.visibility = out > 0.99 ? "hidden" : "visible";
    camT1 = sstep(clamp(0, 1, (p - 0.01) / 0.09));
    camT2 = sstep(clamp(0, 1, (p - 0.86) / 0.1));
    seq.dirty = true;
  };
  // per-tick: ease the frame toward its target, then update the frame-driven overlays
  const tickBuild = () => {
    const d = seq.tgt - seq.cur;
    if (Math.abs(d) > 0.002) { seq.cur += d * 0.2; seq.dirty = true; } else if (d !== 0) { seq.cur = seq.tgt; seq.dirty = true; }
    if (seq.dirty) { seq.dirty = false; drawSeq(); }
    const f = seq.cur;
    ticket.classList.toggle("show", f >= 2.6);
    printTo(f);
    setGiant(f, camT1 > 0.6 && !(camT2 > 0.5 && isM()));
    const fo = f >= FR - 1.6 && camT2 > 0.5;
    if (fo !== finalOn) {
      finalOn = fo;
      finalEl.setAttribute("aria-hidden", String(!fo));
      gsap.killTweensOf(finalEl);
      if (fo) {
        gsap.set(finalEl, { visibility: "visible" });
        gsap.fromTo(finalEl, { opacity: 0, y: isM() ? -12 : 26 }, { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" });
        gsap.fromTo($$(".final-h .w", finalEl), { opacity: 0, yPercent: 50 }, { opacity: 1, yPercent: 0, duration: 0.6, stagger: 0.06, ease: "power3.out" });
      } else gsap.to(finalEl, { opacity: 0, duration: 0.3, onComplete: () => gsap.set(finalEl, { visibility: "hidden" }) });
    }
  };

  sizeCanvas();
  if (motion) {
    loadAll();
    ScrollTrigger.create({
      trigger: "#top", start: "top top", end: "bottom bottom",
      onUpdate: (s) => paintBuild(s.progress),
      onRefresh: (s) => { sizeCanvas(); paintBuild(s.progress); },
    });
    paintBuild(0);
    gsap.ticker.add(tickBuild);
  } else {
    // reduced motion / no GSAP: the finished Signature, still, beside the headline
    camStill = true;
    const im = new Image();
    im.onload = () => { seq.imgs[FR - 1] = im; seq.cur = FR - 1; drawSeq(); };
    im.src = src(FR - 1);
  }
  let lastW = innerWidth;
  addEventListener("resize", () => {
    const nd = isM() ? "m" : "d";
    if (nd !== seq.dir) { seq.dir = nd; seq.imgs = new Array(FR); seq.started = false; if (motion) loadAll(); else { const im = new Image(); im.onload = () => { seq.imgs[FR - 1] = im; drawSeq(); }; im.src = src(FR - 1); } }
    if (innerWidth !== lastW || !isM()) { lastW = innerWidth; sizeCanvas(); drawSeq(); printed = -1; }
  });

  $("#tkAdd").addEventListener("click", () => { addLine("signature", [], 1); addLine("karak", [], 1); toast("أضفنا سيجنتشر وكرك للسلة"); });
  $("#tkEdit").addEventListener("click", () => openSheet("signature"));

  /* header turns solid once the build is passed */
  const buildEl = $("#top");
  const solid = () => hd.classList.toggle("solid", scrollY > buildEl.offsetHeight - innerHeight * 0.9);
  addEventListener("scroll", solid, { passive: true });
  solid();

  /* =========================================================
     2. velocity marquee of real item names
     ========================================================= */
  const SP = '<svg class="sp" aria-hidden="true"><use href="#i-spark"/></svg>';
  const fillTrack = (el, names) => {
    const chunk = names.map((n) => `<span>${esc(n)}</span>${SP}`).join("");
    el.innerHTML = chunk;
    const row = el.parentElement;
    let reps = 1;
    while (el.scrollWidth < row.clientWidth * 1.25 && reps < 12) { el.innerHTML += chunk; reps++; }
    const half = el.innerHTML;
    el.innerHTML = half + half;
    el._half = el.scrollWidth / 2;
  };
  const mqA = $("#mqA"), mqB = $("#mqB");
  const buildMq = () => {
    fillTrack(mqA, ITEMS.filter((i) => i.c !== "drinks").map((i) => i.n));
    fillTrack(mqB, ITEMS.filter((i) => i.c === "drinks").map((i) => i.n).concat(["دبل بيض", "شطة", "كمون", "بطاطس عمان"]));
  };
  buildMq();
  const mq = [{ el: mqA, dir: 1, t: 0 }, { el: mqB, dir: -1, t: 0 }];
  if (motion) {
    let vel = 0, lastY = scrollY;
    gsap.ticker.add((time, dt) => {
      const y = scrollY, dy = y - lastY; lastY = y;
      vel += (clamp(-60, 60, dy) - vel) * 0.12;
      const sgn = vel < -0.5 ? -1 : 1;
      mq.forEach((m) => {
        const h = m.el._half || 1;
        const sp = (0.55 + Math.abs(vel) * 0.35) * (dt / 16.7) * m.dir * sgn;
        m.t = (((m.t + sp) % h) + h) % h;
        m.el.style.transform = `translateX(${m.t.toFixed(2)}px) skewX(${clamp(-7, 7, -vel * 0.18 * m.dir).toFixed(2)}deg)`;
      });
    });
  }
  addEventListener("resize", () => { clearTimeout(buildMq._t); buildMq._t = setTimeout(buildMq, 250); });

  /* =========================================================
     3. price ladder — every item stacked over its real price
     ========================================================= */
  const ladder = $("#ladder");
  const groupOrder = { sandwiches: 0, sweets: 1, drinks: 2 };
  const prices = [...new Set(ITEMS.map((i) => i.p))].sort((a, b) => a - b);
  const byPrice = prices.map((p) => ({ p, items: ITEMS.filter((i) => i.p === p).sort((a, b) => groupOrder[a.c] - groupOrder[b.c]) }));
  const chip = (it) => `<button class="lc" type="button" data-open="${it.id}" data-tip="${esc(it.n)}" data-tp="${num(it.p)}" style="--bg:${bgOf(it)}" aria-label="${esc(it.n)}، ${num(it.p)} ريال"><img src="${it.img}?v=1" alt="" loading="lazy" width="${it.w}" height="${it.h}"></button>`;
  let ladderMode = "";
  const buildLadder = () => {
    const mode = isM() ? "rows" : "towers";
    if (mode === ladderMode) return;
    ladderMode = mode;
    let h = "";
    if (mode === "towers") {
      const pos = (p) => 4 + ((p - 1) / 9) * 90; // % from the inline start (right, RTL)
      h += '<div class="lad-axis"></div>';
      for (let p = 1; p <= 10; p++) h += `<span class="lad-tick" style="inset-inline-start:${pos(p)}%">${p}</span>`;
      h += `<span class="lad-tick unit" style="inset-inline-start:${pos(10) + 4.5}%">ر.س</span>`;
      byPrice.forEach((g) => {
        h += `<div class="lad-col" style="inset-inline-start:${pos(g.p)}%">${g.items.map(chip).join("")}</div>`;
      });
      const tall = byPrice.find((g) => g.p === 3);
      const top = (n) => `calc(60px + var(--lc) + var(--st) * ${n - 1})`;
      h += `<p class="lad-lab" style="inset-inline-start:${pos(3)}%;bottom:${top(tall.items.length)}"><b>${AR.format(tall.items.length)} صنف</b>بـ&nbsp;٣&nbsp;ريال</p>`;
      h += `<p class="lad-lab" style="inset-inline-start:${pos(10)}%;bottom:${top(1)}"><b>١٠ ريال</b>أغلى صامولي</p>`;
      // 2.5 sits right beside the 3-tower: hang its label off the low side, away from the tower
      h += `<p class="lad-lab side" style="inset-inline-start:calc(${pos(2.5)}% - var(--lc) * 0.5 - 150px + var(--lc));bottom:${top(2)}"><b>٢٫٥ ريال</b>أرخص صامولي</p>`;
    } else {
      h += '<div class="lad-rows">' + byPrice.map((g) => `<div class="lad-row"><span class="lad-rp"><b>${num(g.p)}</b> ر.س</span><div class="lad-rc">${g.items.map(chip).join("")}</div></div>`).join("") + "</div>";
    }
    h += '<span class="lad-tip" id="ladTip"></span>';
    ladder.innerHTML = h;
    ladder.classList.toggle("rows", mode === "rows");
    if (motion) gsap.set($$(".lc", ladder), ladderDone ? { opacity: 1, y: 0 } : { opacity: 0 });
  };
  let ladderDone = false;
  buildLadder();
  addEventListener("resize", () => { clearTimeout(buildLadder._t); buildLadder._t = setTimeout(buildLadder, 200); });
  ladder.addEventListener("pointerover", (e) => {
    const c = e.target.closest(".lc"); const tip = $("#ladTip");
    if (!c || !tip || !fine) return;
    tip.innerHTML = `${esc(c.dataset.tip)}<b>${c.dataset.tp} ر.س</b>`;
    const r = c.getBoundingClientRect(), L = ladder.getBoundingClientRect();
    tip.style.left = `${r.left - L.left + r.width / 2}px`; tip.style.top = `${r.top - L.top - 8}px`;
    tip.style.transform = "translate(-50%, -100%)";
    tip.classList.add("on");
  });
  ladder.addEventListener("pointerout", (e) => { if (e.target.closest(".lc")) { const t = $("#ladTip"); if (t) t.classList.remove("on"); } });

  /* =========================================================
     4. menu grid + filter
     ========================================================= */
  const grid = $("#grid"), filters = $("#filters");
  const counts = { all: ITEMS.length };
  ITEMS.forEach((i) => { counts[i.c] = (counts[i.c] || 0) + 1; });
  filters.innerHTML = D.cats.map((c, i) => `<button type="button" role="tab" class="chip press${i ? "" : " on"}" data-cat="${c.k}" aria-selected="${!i}">${c.n}<small>${counts[c.k]}</small></button>`).join("");
  grid.innerHTML = ITEMS.map((it) => {
    const tall = it.h > it.w * 1.15;
    const has = it.o.length + it.a.length;
    return `<article class="card" data-c="${it.c}">
      <button class="card-hit" type="button" data-open="${it.id}" aria-label="${esc(it.n)}، ${num(it.p)} ريال${has ? "، عرض الخيارات" : ""}"></button>
      <div class="well${tall ? " tall" : ""}" style="--bg:${bgOf(it)}"><img src="${it.img}?v=1" alt="${esc(it.n)}" loading="lazy" width="${it.w}" height="${it.h}"></div>
      <div class="meta"><h3>${esc(it.n)}</h3>${it.d ? `<p>${esc(it.d)}</p>` : ""}${has ? `<span class="opts">${has} خيارات وإضافات</span>` : ""}
        <div class="row"><span class="price">${num(it.p)}<small>ر.س</small></span><button class="add press" type="button" data-quick="${it.id}" aria-label="أضف ${esc(it.n)}"><svg><use href="#i-plus"/></svg></button></div>
      </div></article>`;
  }).join("");
  filters.addEventListener("click", (e) => {
    const b = e.target.closest("[data-cat]");
    if (!b) return;
    $$("[data-cat]", filters).forEach((x) => { const on = x === b; x.classList.toggle("on", on); x.setAttribute("aria-selected", String(on)); });
    const k = b.dataset.cat;
    const cards = $$(".card", grid);
    cards.forEach((c) => c.classList.toggle("hide", k !== "all" && c.dataset.c !== k));
    if (motion) gsap.fromTo(cards.filter((c) => !c.classList.contains("hide")), { opacity: 0, y: 18, scale: 0.97 }, { opacity: 1, y: 0, scale: 1, duration: 0.5, stagger: 0.025, ease: "power3.out", overwrite: true });
    if (motion) ScrollTrigger.refresh();
  });
  document.addEventListener("click", (e) => {
    const q = e.target.closest("[data-quick]");
    if (q) {
      const it = BY[q.dataset.quick];
      if (it.o.length + it.a.length) openSheet(it.id);
      else { addLine(it.id, [], 1); toast(`أضفنا ${it.n} للسلة`); }
      return;
    }
    const o = e.target.closest("[data-open]");
    if (o) openSheet(o.dataset.open);
  });

  /* =========================================================
     item sheet: real options + add-ons, live price
     ========================================================= */
  const sheet = $("#sheet");
  let shItem = null, shSel = new Set(), shQty = 1;
  const extraPrice = (it, names) => names.reduce((s, n) => { const f = [...it.o, ...it.a].find((x) => x[0] === n); return s + (f ? f[1] : 0); }, 0);
  const shRender = () => {
    const unit = shItem.p + extraPrice(shItem, [...shSel]);
    $("#shQ").textContent = shQty;
    $("#shTotal").textContent = money(unit * shQty);
    $$("#shGroups .chip").forEach((c) => { const on = shSel.has(c.dataset.n); c.classList.toggle("on", on); c.setAttribute("aria-pressed", String(on)); });
  };
  const group = (title, list) => (list.length ? `<div class="og"><h4>${title}</h4><div class="chips">${list.map(([n, p]) => `<button type="button" class="chip press" data-n="${esc(n)}" aria-pressed="false">${esc(n)}${p ? `<small>+${num(p)}</small>` : ""}</button>`).join("")}</div></div>` : "");
  function openSheet(id) {
    const it = BY[id];
    if (!it) return;
    shItem = it; shSel = new Set(); shQty = 1;
    $("#shWell").style.setProperty("--bg", bgOf(it));
    const img = $("#shImg"); img.src = `${it.img}?v=1`; img.alt = it.n;
    $("#shName").textContent = it.n;
    $("#shDesc").textContent = it.d || "";
    $("#shBase").textContent = money(it.p);
    $("#shGroups").innerHTML = group("خيارات", it.o) + group("إضافات", it.a) + (it.o.length + it.a.length ? "" : '<p class="sh-desc">بدون خيارات إضافية في المنيو.</p>');
    shRender();
    sheet.showModal();
    lockScroll(true);
    if (motion) gsap.fromTo($(".sh", sheet), { y: isM() ? 60 : 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: "power3.out" });
  }
  sheet.addEventListener("close", () => lockScroll(false));
  sheet.addEventListener("click", (e) => {
    if (e.target === sheet) { sheet.close(); return; }
    const c = e.target.closest("#shGroups .chip");
    if (c) { const n = c.dataset.n; shSel.has(n) ? shSel.delete(n) : shSel.add(n); shRender(); return; }
    const q = e.target.closest("[data-q]");
    if (q) { shQty = clamp(1, 99, shQty + +q.dataset.q); shRender(); }
  });
  $("#shAdd").addEventListener("click", () => {
    addLine(shItem.id, [...shSel], shQty);
    sheet.close();
    toast(`أضفنا ${shQty > 1 ? shQty + " × " : ""}${shItem.n} للسلة`);
  });

  /* =========================================================
     basket + checkout preview
     ========================================================= */
  const cart = [];
  const orderSel = (it, names) => [...it.o, ...it.a].map((x) => x[0]).filter((n) => names.includes(n));
  function addLine(id, names, qty) {
    const it = BY[id];
    const sel = orderSel(it, names);
    const key = `${id}|${sel.join("،")}`;
    const ex = cart.find((l) => l.key === key);
    if (ex) ex.qty = Math.min(999, ex.qty + qty);
    else cart.push({ key, id, sel, unit: it.p + extraPrice(it, sel), qty });
    paintCart(true);
  }
  const cartTotal = () => cart.reduce((s, l) => s + l.unit * l.qty, 0);
  const cartCount = () => cart.reduce((s, l) => s + l.qty, 0);
  const lineLabel = (l) => `${BY[l.id].n}${l.sel.length ? ` (${l.sel.join("، ")})` : ""}`;
  const msgFrom = (lines, head) => {
    const L = [head, ""];
    lines.forEach((l) => L.push(`${l.qty} × ${lineLabel(l)} = ${num(l.unit * l.qty)} ر.س`));
    const tot = lines.reduce((s, l) => s + l.unit * l.qty, 0);
    L.push("", `الإجمالي: ${num(tot)} ر.س`, "الاسم: ", "وقت الاستلام: ");
    return L.join("\n");
  };
  const previewHTML = (msg) => `<div class="preview"><h4>معاينة رسالة الطلب</h4><div class="chat">
      <div class="bub me"><span class="bub-tag">رسالتك للمطبخ (معاينة)</span>${esc(msg)}</div>
      <div class="bub bot"><span class="bub-tag">مثال للرد التلقائي</span>هلا والله! وصلنا طلبك، نجهّزه الحين ونبلغك أول ما يجهز.</div>
    </div><p class="prev-note">معاينة فقط، ما تنرسل لأي جهة. في نسخة مدى الفعلية تروح هالرسالة لواتساب المطبخ مباشرة، ويوصلك رد تلقائي. للطلب الحين: المنيو الحالي أو الاتصال.</p></div>`;
  const ctaHTML = () => `<a class="btn btn-o press" href="${D.emenu}" target="_blank" rel="noopener"><svg><use href="#i-ext"/></svg><span>اطلب من المنيو الحالي</span></a><a class="btn btn-g press" href="tel:${D.phone}"><svg><use href="#i-phone"/></svg><span>اتصال</span></a>`;
  const copyText = async (txt) => {
    try { await navigator.clipboard.writeText(txt); toast("نسخنا الرسالة"); }
    catch (e) { const t = document.createElement("textarea"); t.value = txt; document.body.appendChild(t); t.select(); try { document.execCommand("copy"); toast("نسخنا الرسالة"); } catch (x) { toast("ما قدرنا ننسخ"); } t.remove(); }
  };
  const drawer = $("#drawer"), drBody = $("#drBody"), drFoot = $("#drFoot"), cartN = $("#cartN");
  let drView = "cart";
  function paintCart(bump) {
    const n = cartCount();
    cartN.hidden = !n;
    cartN.textContent = n;
    if (bump && motion) gsap.fromTo("#cartBtn", { scale: 1 }, { scale: 1.18, duration: 0.18, yoyo: true, repeat: 1, ease: "power2.out" });
    if (drawer.open) renderDrawer();
  }
  function renderDrawer() {
    if (!cart.length) {
      drBody.innerHTML = '<div class="dr-empty"><span class="logo" aria-hidden="true"></span><p>السلة فاضية. اختر من المنيو أو خلّ «مخطط الفطور» يرتّبها لك.</p></div>';
      drFoot.innerHTML = '<a class="btn btn-o press" href="#menu" data-close>شوف المنيو</a>';
      return;
    }
    if (drView === "check") {
      const msg = msgFrom(cart, "السلام عليكم، طلب من موقع صامولي وأكثر:");
      drBody.innerHTML = previewHTML(msg);
      drFoot.innerHTML = `<div class="dr-tot"><span>الإجمالي</span><b>${money(cartTotal())}</b></div><div class="dr-row">${ctaHTML()}</div><div class="dr-row"><button class="btn btn-g press" type="button" data-copy>انسخ الرسالة</button><button class="btn btn-g press" type="button" data-back>رجوع للسلة</button></div>`;
      drFoot._msg = msg;
      return;
    }
    drBody.innerHTML = cart.map((l, i) => {
      const it = BY[l.id];
      return `<div class="line"><span class="lc" style="--bg:${bgOf(it)}"><img src="${it.img}?v=1" alt="" width="${it.w}" height="${it.h}"></span>
        <div><h5>${esc(it.n)}</h5>${l.sel.length ? `<small>${esc(l.sel.join("، "))}</small>` : ""}<small>${money(l.unit)} للحبة</small>
        <div class="stepper"><button type="button" class="press" data-li="${i}" data-d="-1" aria-label="أقل"><svg><use href="#i-minus"/></svg></button><output>${l.qty}</output><button type="button" class="press" data-li="${i}" data-d="1" aria-label="أكثر"><svg><use href="#i-plus"/></svg></button></div></div>
        <b class="lp">${money(l.unit * l.qty)}</b></div>`;
    }).join("");
    drFoot.innerHTML = `<div class="dr-tot"><span>الإجمالي (${cartCount()} صنف)</span><b>${money(cartTotal())}</b></div><button class="btn btn-o press" type="button" data-check>جهّز رسالة الطلب</button><button class="linkish" type="button" data-clear>تفريغ السلة</button>`;
  }
  const openDrawer = () => { drView = "cart"; renderDrawer(); drawer.showModal(); lockScroll(true); if (motion) gsap.fromTo($(".dr", drawer), { x: isM() ? 0 : -60, y: isM() ? 60 : 0, opacity: 0 }, { x: 0, y: 0, opacity: 1, duration: 0.45, ease: "power3.out" }); };
  $("#cartBtn").addEventListener("click", openDrawer);
  $("#drX").addEventListener("click", () => drawer.close());
  drawer.addEventListener("close", () => lockScroll(false));
  drawer.addEventListener("click", (e) => {
    if (e.target === drawer) { drawer.close(); return; }
    const s = e.target.closest("[data-li]");
    if (s) { const l = cart[+s.dataset.li]; l.qty += +s.dataset.d; if (l.qty < 1) cart.splice(+s.dataset.li, 1); paintCart(false); renderDrawer(); return; }
    if (e.target.closest("[data-check]")) { drView = "check"; renderDrawer(); drBody.scrollTop = 0; return; }
    if (e.target.closest("[data-back]")) { drView = "cart"; renderDrawer(); return; }
    if (e.target.closest("[data-clear]")) { cart.length = 0; paintCart(false); renderDrawer(); return; }
    if (e.target.closest("[data-copy]")) { copyText(drFoot._msg || ""); return; }
    if (e.target.closest("[data-close]")) drawer.close();
  });

  /* =========================================================
     5. «مخطط الفطور» — rule-based, built only from the real menu
     ========================================================= */
  const SAND = ITEMS.filter((i) => i.c === "sandwiches");
  const DRINK = {
    tea: ["tea"], karak: ["karak"], milk: ["milk-tea"], none: [],
    cold: ["rabea-juice", "pepsi", "seven", "dew", "mirinda", "citrus", "seven-mojito", "pepsi-diet", "seven-diet", "water"],
  };
  const TASTE = { hot: "حار", salty: "مالح", sweet: "حلو", light: "خفيف" };
  const DRN = { tea: "شاهي", karak: "كرك", milk: "شاهي حليب", cold: "مشروب بارد", none: "بدون مشروب" };
  const pool = (taste) => {
    if (taste === "hot") return SAND.filter((i) => i.a.some(([n]) => n === "شطة"));
    if (taste === "sweet") return [BY["jam-cheese"], BY.areeka, BY.masoub];
    if (taste === "light") return SAND.filter((i) => i.t.includes("light"));
    return SAND.filter((i) => i.t.includes("salty"));
  };
  const paidExtras = (it, taste) => [...it.o, ...it.a].filter(([n, p]) => p > 0 && !(taste === "light" && /دبل/.test(n)));
  const freeExtras = (it, taste) => (taste === "hot" && it.a.some(([n]) => n === "شطة") ? ["شطة"] : []);
  const mainsFor = (taste) => {
    const out = [];
    pool(taste).forEach((it) => {
      const free = freeExtras(it, taste);
      out.push({ it, sel: free, cost: it.p, paid: 0 });
      paidExtras(it, taste).forEach(([n, p]) => out.push({ it, sel: [...free, n], cost: it.p + p, paid: 1 }));
    });
    return out;
  };
  function plan(N, B, taste, drink, shift) {
    const mains = mainsFor(taste);
    const drinks = DRINK[drink].map((id) => BY[id]);
    const dOpts = drinks.length ? drinks : [null];
    const cands = [];
    const maxMains = taste === "light" ? 1 : 2;
    dOpts.forEach((dr) => {
      const dc = dr ? dr.p : 0;
      for (let a = 0; a < mains.length; a++) {
        const A = mains[a];
        const push = (ms) => {
          const cost = ms.reduce((s, m) => s + m.cost, 0) + dc;
          const paid = ms.reduce((s, m) => s + m.paid, 0);
          let sc = (cost / B) * 10 - paid * 0.18;
          if (ms.length === 2) sc += B - dc >= 6.5 ? 0.6 : -0.6;
          if (ms.length === 2 && ms[0].it === ms[1].it) sc -= 0.7;
          if (ms.some((m) => m.it.c === "sweets") && ms.length === 2 && ms.every((m) => m.it.c === "sweets")) sc -= 0.8;
          cands.push({ ms, dr, cost, sc, ok: cost <= B + 1e-9 });
        };
        push([A]);
        if (maxMains > 1) for (let b = a; b < mains.length; b++) push([A, mains[b]]);
      }
    });
    let ok = cands.filter((c) => c.ok).sort((x, y) => y.sc - x.sc || x.cost - y.cost);
    let warn = "";
    if (!ok.length) {
      const cheapest = cands.slice().sort((x, y) => x.cost - y.cost)[0];
      warn = `أقل تركيبة بذوق «${TASTE[taste]}» مع ${DRN[drink]} تكلف ${money(cheapest.cost)} للشخص، فاعتمدناها.`;
      ok = [cheapest];
    }
    const K = N >= 9 ? 3 : N >= 2 ? 2 : 1;
    const sig = (c) => c.ms.map((m) => m.it.id).sort().join("+");
    const picked = [];
    const used = new Set();
    let skip = shift * K;
    for (const c of ok) {
      const s = sig(c);
      if (used.has(s)) continue;
      const firstIds = new Set(picked.map((p) => p.ms[0].it.id));
      if (picked.length && firstIds.has(c.ms[0].it.id) && ok.length > 12) continue;
      if (drink === "cold" && picked.some((p) => p.dr && c.dr && p.dr.id === c.dr.id) && ok.length > 12) continue;
      used.add(s);
      if (skip > 0) { skip--; continue; }
      picked.push(c);
      if (picked.length === K) break;
    }
    if (!picked.length) picked.push(ok[0]);
    const base = Math.floor(N / picked.length);
    let rem = N - base * picked.length;
    const combos = picked.map((c) => ({ ...c, n: base + (rem-- > 0 ? 1 : 0) })).filter((c) => c.n > 0);
    // aggregate into order lines with real option names
    const lines = [];
    const addL = (it, sel, q) => { const key = `${it.id}|${sel.join("،")}`; const ex = lines.find((l) => l.key === key); if (ex) ex.qty += q; else lines.push({ key, id: it.id, sel, unit: it.p + extraPrice(it, sel), qty: q }); };
    combos.forEach((c) => { c.ms.forEach((m) => addL(m.it, orderSel(m.it, m.sel), c.n)); if (c.dr) addL(c.dr, [], c.n); });
    const total = lines.reduce((s, l) => s + l.unit * l.qty, 0);
    return { N, B, taste, drink, combos, lines, total, warn };
  }

  const plForm = $("#plForm"), plOut = $("#plOut");
  const plN = $("#plN"), plB = $("#plB");
  const st = { taste: "salty", drink: "karak", shift: 0 };
  const rangeFill = (r) => r.style.setProperty("--p", `${((r.value - r.min) / (r.max - r.min)) * 100}%`);
  const syncInputs = () => { $("#plNv").textContent = plN.value; $("#plBv").textContent = num(+plB.value); rangeFill(plN); rangeFill(plB); };
  syncInputs();
  plForm.addEventListener("input", () => { syncInputs(); st.shift = 0; queuePlan(false); });
  plForm.addEventListener("click", (e) => {
    const s = e.target.closest("[data-step]");
    if (s) { plN.value = clamp(1, 30, +plN.value + +s.dataset.step); syncInputs(); st.shift = 0; queuePlan(false); return; }
    const c = e.target.closest(".chips[data-group] .chip");
    if (c) {
      const g = c.parentElement.dataset.group;
      $$(".chip", c.parentElement).forEach((x) => { x.classList.toggle("on", x === c); x.setAttribute("aria-pressed", String(x === c)); });
      st[g] = c.dataset.v; st.shift = 0; queuePlan(false);
    }
  });
  $$(".chips[data-group] .chip", plForm).forEach((x) => x.setAttribute("aria-pressed", String(x.classList.contains("on"))));
  $("#plGo").addEventListener("click", () => runPlan(true));
  let planT = 0, planned = false, lastPlan = null, running = false;
  const queuePlan = () => { if (!planned) return; clearTimeout(planT); planT = setTimeout(() => runPlan(false), 260); };
  async function runPlan(think) {
    if (running) return;
    running = true; planned = true;
    const N = +plN.value, B = +plB.value;
    if (think) {
      const pc = pool(st.taste).length;
      plOut.innerHTML = `<div class="think"><p><i></i>يقرأ ٢٧ صنف من المنيو بأسعارها…</p><p><i></i>يختار ${AR.format(pc)} أصناف تناسب «${TASTE[st.taste]}»${st.taste === "hot" ? " ويضيف «شطة»" : ""}…</p><p><i></i>يوزّع ${num(B)} ر.س على كل شخص، لـ ${people(N)}…</p></div>`;
      const ps = $$(".think p", plOut);
      for (const p of ps) { p.classList.add("on"); await wait(340); }
    }
    lastPlan = plan(N, B, st.taste, st.drink, st.shift);
    renderPlan(lastPlan, think);
    running = false;
  }
  const people = (n) => (n === 1 ? "شخص واحد" : n === 2 ? "شخصين" : n <= 10 ? `${n} أشخاص` : `${n} شخص`);
  function renderPlan(P, anim) {
    const per = P.total / P.N;
    const msg = msgFrom(P.lines, `السلام عليكم، طلب فطور لـ ${people(P.N)}:`);
    const comboHTML = P.combos.map((c, i) => {
      const parts = c.ms.map((m) => ({ it: m.it, sub: m.sel.join("، ") }));
      if (c.dr) parts.push({ it: c.dr, sub: "" });
      return `<div class="combo"><span class="combo-n">×${c.n}</span><div class="combo-items">${parts.map((x) => `<div class="ci"><span class="lc" style="--bg:${bgOf(x.it)}"><img src="${x.it.img}?v=1" alt="" width="${x.it.w}" height="${x.it.h}"></span><div><b>${esc(x.it.n)}</b>${x.sub ? `<small>${esc(x.sub)}</small>` : `<small>${num(x.it.p)} ر.س</small>`}</div></div>`).join("")}</div><div class="combo-p">${money(c.cost)}<small>للشخص</small></div></div>`;
    }).join("");
    plOut.innerHTML = `<div class="pr">
      <div class="pr-head"><h3>فطور ${people(P.N)}، ذوق «${TASTE[P.taste]}»</h3>
        <div class="pr-kpis"><div><b>${num(P.total)}</b><span>الإجمالي ر.س</span></div><div><b>${num(Math.round(per * 100) / 100)}</b><span>للشخص ر.س</span></div><div><b>${P.lines.reduce((s, l) => s + l.qty, 0)}</b><span>حبة</span></div></div></div>
      ${P.warn ? `<p class="pr-warn">${esc(P.warn)}</p>` : ""}
      <div class="combos">${comboHTML}</div>
      <div class="pr-grid">
        <div class="pr-sum"><h4>الطلب مجمّع</h4><ul>${P.lines.map((l) => `<li><span>${l.qty} × ${esc(lineLabel(l))}</span><b>${money(l.unit * l.qty)}</b></li>`).join("")}<li class="tot"><span>الإجمالي</span><b>${money(P.total)}</b></li></ul></div>
        ${previewHTML(msg)}
      </div>
      <div class="pr-act">
        <button class="btn btn-o press" type="button" data-pl-add><svg><use href="#i-bag"/></svg><span>أضف الخطة للسلة</span></button>
        <button class="btn btn-g press" type="button" data-pl-more><svg><use href="#i-spark"/></svg><span>اقترح غيرها</span></button>
        ${ctaHTML()}
        <button class="btn btn-g press" type="button" data-pl-copy><svg><use href="#i-copy"/></svg><span>انسخ الرسالة</span></button>
      </div></div>`;
    plOut._msg = msg;
    if (motion && anim) {
      gsap.fromTo($$(".pr-head, .combo, .pr-grid > *, .pr-act", plOut), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.55, stagger: 0.07, ease: "power3.out" });
      $$(".pr-kpis b", plOut).forEach((b) => { const to = +b.textContent; const o = { v: 0 }; gsap.to(o, { v: to, duration: 0.9, ease: "power2.out", onUpdate: () => { b.textContent = num(Math.round(o.v * (to % 1 ? 100 : 1)) / (to % 1 ? 100 : 1)); } }); });
    }
  }
  plOut.addEventListener("click", (e) => {
    if (!lastPlan) return;
    if (e.target.closest("[data-pl-add]")) { lastPlan.lines.forEach((l) => addLine(l.id, l.sel, l.qty)); toast(`أضفنا فطور ${people(lastPlan.N)} للسلة`); return; }
    if (e.target.closest("[data-pl-more]")) { st.shift++; lastPlan = plan(lastPlan.N, lastPlan.B, st.taste, st.drink, st.shift); if (lastPlan.combos.length === 0) st.shift = 0; renderPlan(lastPlan, true); return; }
    if (e.target.closest("[data-pl-copy]")) copyText(plOut._msg || "");
  });
  // show it working once the section comes into view
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => { if (es.some((x) => x.isIntersecting)) { io.disconnect(); if (!planned) runPlan(true); } }, { rootMargin: "0px 0px -35% 0px" });
    io.observe($("#plOut"));
  }

  /* =========================================================
     motion: word reveals, fades, ladder drop, count-ups,
     magnetic buttons, press-squish, cursor / finger light
     ========================================================= */
  const splitWords = (el) => {
    if (el._split) return;
    el._split = true;
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const parts = n.textContent.split(/([ \t\n\r]+)/);
          const frag = document.createDocumentFragment();
          parts.forEach((p) => {
            if (!p) return;
            if (/^[ \t\n\r]+$/.test(p)) frag.appendChild(document.createTextNode(p));
            else { const s = document.createElement("span"); s.className = "w"; s.textContent = p; frag.appendChild(s); }
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && !n.classList.contains("w")) walk(n);
      });
    };
    walk(el);
  };
  splitWords($(".final-h"));
  if (motion) {
    // hero entrance
    splitWords($(".h1"));
    const tl = gsap.timeline({ delay: 0.15 });
    tl.from(".h1 .l1 .w", { yPercent: 70, rotate: -6, opacity: 0, duration: 0.9, ease: "back.out(1.6)" })
      .from(".h1 .l2 .w", { yPercent: 60, opacity: 0, duration: 0.7, stagger: 0.08, ease: "power3.out" }, "-=0.55")
      .from(".hero .eyebrow, .hero .lede, .hero .ctas, .hero .hint", { y: 18, opacity: 0, duration: 0.6, stagger: 0.08, ease: "power3.out" }, "-=0.45");

    $$(".rv-w").forEach((el) => {
      splitWords(el);
      gsap.from($$(".w", el), { yPercent: 55, opacity: 0, duration: 0.75, stagger: 0.06, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 86%", once: true } });
    });
    $$(".sec .rv, .ft .rv").forEach((el) => gsap.to(el, { opacity: 1, y: 0, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 90%", once: true } }));
    gsap.from(".card", { opacity: 0, y: 30, duration: 0.6, stagger: { each: 0.035, from: "start" }, ease: "power3.out", scrollTrigger: { trigger: "#grid", start: "top 85%", once: true } });

    // ladder: items drop and stack like coins on the counter
    ScrollTrigger.create({
      trigger: ladder, start: "top 78%", once: true,
      onEnter: () => {
        ladderDone = true;
        const cs = $$(".lc", ladder);
        gsap.fromTo(cs, { y: -140, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: "bounce.out", stagger: { each: 0.035 } });
        const labs = $$(".lad-lab", ladder);
        if (labs.length) gsap.from(labs, { opacity: 0, y: 10, duration: 0.5, delay: 1.1, stagger: 0.12 });
      },
    });
    gsap.set($$(".lc", ladder), { opacity: 0 });
    $$(".cnt").forEach((b) => {
      const to = +b.dataset.to, o = { v: 0 };
      ScrollTrigger.create({ trigger: b, start: "top 90%", once: true, onEnter: () => gsap.to(o, { v: to, duration: 1.3, ease: "power2.out", onUpdate: () => { b.textContent = AR.format(to % 1 ? Math.round(o.v * 10) / 10 : Math.round(o.v)); } }) });
    });
    // the marquee band leans in as it enters
    gsap.fromTo(".mq", { rotate: isM() ? -2.5 : -1.6 }, { rotate: 0, ease: "none", scrollTrigger: { trigger: ".mq", start: "top bottom", end: "bottom 40%", scrub: true } });
    // the snapshot and dial drift
    gsap.fromTo(".snap", { rotate: -7, y: 40 }, { rotate: -3, y: 0, ease: "none", scrollTrigger: { trigger: "#branch", start: "top bottom", end: "center center", scrub: true } });
  } else {
    $$(".rv").forEach((el) => { el.style.opacity = 1; el.style.transform = "none"; });
  }

  // magnetic buttons (fine pointers)
  if (motion && fine) {
    $$(".mag").forEach((el) => {
      const qx = gsap.quickTo(el, "x", { duration: 0.45, ease: "power3.out" }), qy = gsap.quickTo(el, "y", { duration: 0.45, ease: "power3.out" });
      el.addEventListener("pointermove", (e) => { const r = el.getBoundingClientRect(); qx((e.clientX - (r.left + r.width / 2)) * 0.28); qy((e.clientY - (r.top + r.height / 2)) * 0.38); });
      el.addEventListener("pointerleave", () => { gsap.to(el, { x: 0, y: 0, duration: 0.8, ease: "elastic.out(1, 0.35)" }); });
    });
  }
  // press-squish (all pointers; the touch equivalent of the magnetic pull)
  if (motion) {
    document.addEventListener("pointerdown", (e) => {
      const el = e.target.closest(".press, .btn, .chip, .card-hit, .lc");
      if (!el) return;
      const t = el.classList.contains("card-hit") ? el.closest(".card") : el;
      gsap.to(t, { scale: 0.93, duration: 0.12, ease: "power2.out", overwrite: "auto" });
      const up = () => { gsap.to(t, { scale: 1, duration: 0.6, ease: "elastic.out(1, 0.4)", overwrite: "auto" }); removeEventListener("pointerup", up); removeEventListener("pointercancel", up); };
      addEventListener("pointerup", up); addEventListener("pointercancel", up);
    }, { passive: true });
  }
  // cursor light / light under the finger
  if (motion) {
    const glow = $("#glow");
    const gx = gsap.quickTo(glow, "x", { duration: 0.55, ease: "power3.out" }), gy = gsap.quickTo(glow, "y", { duration: 0.55, ease: "power3.out" });
    let hideT = 0;
    document.addEventListener("pointermove", (e) => {
      if (e.pointerType === "mouse") { glow.classList.remove("touch"); glow.classList.add("on"); gx(e.clientX); gy(e.clientY); }
      else if (glow.classList.contains("on")) { gx(e.clientX); gy(e.clientY); }
    }, { passive: true });
    document.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "mouse") return;
      glow.classList.add("touch");
      gsap.set(glow, { x: e.clientX, y: e.clientY });
      glow.classList.add("on");
      clearTimeout(hideT);
    }, { passive: true });
    const off = (e) => { if (e.pointerType !== "mouse") { clearTimeout(hideT); hideT = setTimeout(() => glow.classList.remove("on"), 420); } };
    document.addEventListener("pointerup", off, { passive: true });
    document.addEventListener("pointercancel", off, { passive: true });
    document.addEventListener("mouseleave", () => glow.classList.remove("on"));
  }

  if (motion) addEventListener("load", () => ScrollTrigger.refresh());
  window.__samoly = { plan, status, cart, seq, addLine, openSheet, runPlan, get lastPlan() { return lastPlan; } };
})();
