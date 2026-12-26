/* ديوان البر — «الرحلة تبدأ بالتجهيز»
   GSAP 3.13 + ScrollTrigger + Lenis. Arabic is animated by whole words only (never letters).
   Everything runs on the device: the kit planner, the search, the basket and the WhatsApp agent example make no
   network calls and send nothing. WhatsApp links only open the store's chat when the visitor taps them.
   Catalogue = the store's public product list (assets/js/data.js). */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const D = window.DIWAN;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasG = !!(window.gsap && window.ScrollTrigger);
  const motion = hasG && !reduce;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const isPort = () => innerWidth < 761 || innerWidth / innerHeight < 0.95;
  const clamp = (a, b, v) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const sstep = (t) => t * t * (3 - 2 * t);
  const ease3 = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const num = (v) => { const r = Math.round(v * 100) / 100; return Number.isInteger(r) ? String(r) : r.toFixed(2); };
  const money = (v) => `${num(v)} ر.س`;
  const wait = (ms) => new Promise((r) => setTimeout(r, reduce ? 0 : ms));
  // Arabic count nouns: 1 → «منتج واحد», 2 → «منتجين», 3–10 → plural, 11+ → singular
  const CN = { p: ["منتج واحد", "منتجين", "منتجات", "منتج"], o: ["خيار واحد", "خيارين", "خيارات", "خيار"], c: ["بطاقة واحدة", "بطاقتين", "بطاقات", "بطاقة"], q: ["قطعة واحدة", "قطعتين", "قطع", "قطعة"] };
  const cn = (n, k, b) => { const w = CN[k], d = b ? `<b>${n}</b>` : n; return n === 1 ? w[0] : n === 2 ? w[1] : n <= 10 ? `${d} ${w[2]}` : `${d} ${w[3]}`; };
  const ppl = (n) => (n === 1 ? "شخص واحد" : n === 2 ? "شخصين" : n <= 10 ? `${n} أشخاص` : `${n} شخص`);
  const WA = D.wa;
  const waLink = (text) => `https://wa.me/${WA}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
  const STORE = D.store;

  if (!motion) root.classList.add("rm");
  else { root.classList.add("motion"); gsap.registerPlugin(ScrollTrigger); }
  if (fine) root.classList.add("fine");

  /* =========================================================
     catalogue model: products, families (same display name in the same category = one product with options)
     ========================================================= */
  const ITEMS = D.items.map((a) => ({ id: a[0], n: a[1], r: a[2], m: a[3], p: a[4], c: a[5], so: !!a[6], img: !!a[7], off: !!a[8], f: a[9], u: a[10], sc: a[11] ? a[11].split("|") : [], d: a[12] }));
  const BY = Object.fromEntries(ITEMS.map((i) => [i.id, i]));
  const FAMS = [];
  const FAM = {};
  ITEMS.forEach((i) => { if (!FAM[i.f]) { FAM[i.f] = { id: i.f, items: [], c: i.c, n: i.n }; FAMS.push(FAM[i.f]); } FAM[i.f].items.push(i); });
  FAMS.forEach((f) => {
    f.items.sort((a, b) => a.p - b.p);
    const live = f.items.filter((i) => !i.so);
    f.min = (live.length ? live : f.items)[0].p;
    f.max = f.items[f.items.length - 1].p;
    f.off = f.items.some((i) => i.off);
    f.so = !live.length;
    f.lead = f.items.find((i) => i.id === f.id) || f.items[0];
    f.pic = live.find((i) => i.img) || f.items.find((i) => i.img) || f.lead;
  });
  const famOf = (id) => FAM[BY[id].f];
  const CAT = D.cats;
  const groupOf = {};
  D.groups.forEach((g) => g.cats.forEach((c) => { groupOf[c] = g; }));

  const imgURL = (it) => `assets/img/p/${it.id}.webp?v=1`;
  const fallback = (it) => `<span class="fb"><svg><use href="#i-tent"/></svg><span>${esc(CAT[it.c])}</span></span>`;
  const thumb = (it, cls = "th") => `<span class="${cls}">${it.img ? `<img src="${imgURL(it)}" alt="" loading="lazy" decoding="async" width="400" height="400">` : fallback(it)}</span>`;

  /* ---------- Arabic search with spelling + synonym tolerance ---------- */
  const DIG = "٠١٢٣٤٥٦٧٨٩";
  const norm = (s) => String(s).toLowerCase()
    .replace(/[\u064B-\u0652\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/ؤ/g, "و").replace(/ئ/g, "ي")
    .replace(/[٠-٩]/g, (d) => DIG.indexOf(d))
    .replace(/[^\p{L}\p{N}.]+/gu, " ").replace(/\s+/g, " ").trim();
  const SYN = [
    ["شاي", "شاهي"], ["موقد", "دافور", "مواقد", "طباخ"], ["مظله", "مضله", "خيمه", "خيام", "رواق", "مظلات"],
    ["فحم", "فخم"], ["ترمس", "ثرمس", "ترامس"], ["فناجيل", "فنجال", "فناجين", "فنجان", "فنجانين"], ["كرسي", "كراسي"],
    ["طاوله", "طاولات", "ماصه"], ["فرشه", "فرش", "مفرش", "فراش", "مده"], ["مركي", "مركا", "مراكي", "تكايه", "مساند"],
    ["لمبه", "لمبات", "اضاءه", "انارة", "اناره", "ضوء"], ["كشاف", "كشافات", "تورش", "فلاش"], ["ابريق", "اباريق", "براد"],
    ["حطب", "حطبه"], ["منقل", "مناقل", "شوايه", "شوي", "شواء"], ["ماطور", "كمبروسر", "كمبريسر", "منفاخ"],
    ["فلين", "حافظه", "ثلاجه", "كولر"], ["جركل", "جالون", "خزان"], ["بطاريه", "حجر", "بطاريات"], ["شاحن", "شحن"],
    ["دله", "دلال"], ["قهوه", "بن"], ["سياره", "سيارات"], ["مبخره", "مباخر", "بخور"], ["ولاعه", "قداحه", "ولاعات"],
    ["شنطه", "شنط", "حقيبه"], ["كاسات", "كاسه", "كوب", "اكواب"], ["دفايه", "دفايات", "تدفيه", "دفا"], ["شيول", "مجرفه", "كريك"],
  ];
  const SYNMAP = {};
  SYN.forEach((g) => g.forEach((w) => { SYNMAP[w] = g; }));
  const STOP = new Set(["عندكم", "عندك", "ابغي", "ابغا", "ابغى", "ابي", "ابى", "وش", "ايش", "كم", "سعر", "اسعار", "بكم", "فيه", "في", "هل", "لو", "سمحت", "تكفى", "تكفي", "اريد", "حق", "عن", "من", "على", "يا", "ممكن", "لي", "الله", "يعطيك", "العافيه", "متوفر", "موجود", "توفر", "تبيعون", "حقكم", "ارخص", "رخيص", "اغلى", "اغلي", "اغلا", "افخم", "افضل", "احسن", "ابا", "ابغاها", "تكفون", "عندنا", "ابغاه", "و", "او"]);
  const tokens = (q) => norm(q).split(" ").filter(Boolean).map((t) => (t.length > 4 && t.startsWith("ال") ? t.slice(2) : t.length > 4 && t.startsWith("وال") ? t.slice(3) : t)).filter((t) => !STOP.has(t) && (t.length > 1 || /\d/.test(t)));
  FAMS.forEach((f) => {
    f.txtN = norm(f.items.map((i) => i.n).join(" "));
    f.txt = norm(f.items.map((i) => `${i.n} ${i.r} ${i.m}`).join(" ") + " " + CAT[f.c] + " " + groupOf[f.c].n);
  });
  ITEMS.forEach((i) => { i.txt = norm(`${i.n} ${i.r} ${i.m} ${CAT[i.c]}`); });
  const variants = (t) => (SYNMAP[t] || [t]);
  const matchScore = (txt, txtN, toks) => {
    let sc = 0;
    for (const t of toks) {
      const vs = variants(t);
      const hit = vs.find((v) => txt.includes(v));
      if (!hit) return 0;
      sc += txtN && vs.some((v) => txtN.includes(v)) ? 2 : 1;
      if (txtN && vs.some((v) => txtN.startsWith(v))) sc += 1;
    }
    return sc;
  };
  const searchFams = (q) => {
    const toks = tokens(q);
    if (!toks.length) return [];
    const phrase = toks.join(" ");
    return FAMS.map((f) => { const s = matchScore(f.txt, f.txtN, toks); return { f, s: s && toks.length > 1 && f.txtN.includes(phrase) ? s + 3 : s }; }).filter((x) => x.s > 0).sort((a, b) => b.s - a.s || (a.f.so - b.f.so)).map((x) => x.f);
  };

  /* =========================================================
     header height, notice, mobile nav, smooth scroll
     ========================================================= */
  const hd = $("#hd"), notice = $("#notice");
  const setHd = () => root.style.setProperty("--hd", `${hd.offsetHeight}px`);
  setHd();
  if (window.ResizeObserver) new ResizeObserver(setHd).observe(hd);
  $("#noticeMore").addEventListener("click", (e) => { notice.classList.add("open"); e.currentTarget.setAttribute("aria-expanded", "true"); setHd(); });
  $("#noticeX").addEventListener("click", () => { notice.classList.add("gone"); setHd(); if (motion) ScrollTrigger.refresh(); });
  const navBtn = $("#navBtn"), navSheet = $("#navSheet");
  const closeNav = () => { navSheet.hidden = true; navBtn.setAttribute("aria-expanded", "false"); };
  navBtn.addEventListener("click", () => { const o = navSheet.hidden; navSheet.hidden = !o; navBtn.setAttribute("aria-expanded", String(o)); });
  document.addEventListener("click", (e) => { if (!navSheet.hidden && !e.target.closest("#navSheet, #navBtn")) closeNav(); });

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
    if (lenis) lenis.scrollTo(el, { offset: off, duration: 1.5, force: true });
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
    const dlg = a.closest("dialog");
    if (dlg) dlg.close();
    goTo(el);
  });
  const lockScroll = (on) => { if (lenis) (on ? lenis.stop() : lenis.start()); };

  const toastEl = $("#toast");
  let toastT = 0;
  const toast = (msg) => { toastEl.textContent = msg; toastEl.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove("on"), 2300); };
  const copyText = async (txt) => {
    try { await navigator.clipboard.writeText(txt); toast("نسخنا الرسالة"); }
    catch (e) { const t = document.createElement("textarea"); t.value = txt; document.body.appendChild(t); t.select(); try { document.execCommand("copy"); toast("نسخنا الرسالة"); } catch (x) { toast("ما قدرنا ننسخ"); } t.remove(); }
  };

  /* =========================================================
     1. THE BUILD — 40 AI frames over one stable desert plate, scrubbed by scroll
     ========================================================= */
  const FR = 40;
  const META = { d: { plate: [1872, 1248], crop: [196, 320, 1266, 598], cx: 829, cy: 619 }, m: { plate: [984, 1476], crop: [108, 454, 768, 982], cx: 492, cy: 945 } };
  const KEY = [5, 10, 15, 20, 25, 30, 35]; // frame index where stage s lands
  const STAGES = [
    { w: "الظل", l: "الظل" }, { w: "الفرشة", l: "الفرشة" }, { w: "الجلسة", l: "الجلسة" }, { w: "الضوء", l: "السفرة والضوء" },
    { w: "النار", l: "النار" }, { w: "الشاهي", l: "الشاهي" }, { w: "الضيافة", l: "الضيافة" },
  ];
  // every piece in the scene is a real product (id, price from the store); tag anchors are in plate pixels
  const KIT = [
    { s: 1, id: "1726511325", q: 1, d: [[838, 440]], m: [[494, 582]] },
    { s: 2, id: "1946288047", q: 1, d: [[560, 760]], m: [[300, 960]] },
    { s: 2, id: "575565764", q: 1, d: [[800, 628]], m: [[505, 830]] },
    { s: 3, id: "392569693", q: 2, d: [[500, 548], [1118, 548]], m: [[318, 758], [676, 758]] },
    { s: 4, id: "330420080", q: 1, d: [[850, 640]], m: [[395, 1030]] },
    { s: 4, id: "678509667", q: 1, d: [[1262, 402]], m: [[783, 632]] },
    { s: 5, id: "311470173", q: 1, d: [[860, 822]], m: [[494, 1180]] },
    { s: 5, id: "1007319906", q: 1, d: [[1100, 800]], m: [[770, 1111]] },
    { s: 6, id: "167513361", q: 1, d: [[900, 560]], m: [[480, 905]] },
    { s: 6, id: "810274020", q: 1, d: [[935, 668]], m: [[470, 1000]] },
    { s: 7, id: "785696514", q: 1, d: [[745, 600]], m: [[410, 944]] },
    { s: 7, id: "753637257", q: 1, d: [[815, 652]], m: [[590, 974]] },
    { s: 7, id: "1530640150", q: 1, d: [[400, 742]], m: [[192, 1018]] },
  ];
  const KIT_TOTAL = KIT.reduce((s, k) => s + BY[k.id].p * k.q, 0);
  const KIT_PCS = KIT.reduce((s, k) => s + k.q, 0);

  const build = $("#top"), stage = $("#stage"), cv = $("#seq"), ctx = cv.getContext("2d");
  const pack = $("#pack"), pkList = $("#pkList"), pkSteps = $("#pkSteps"), pkTotal = $("#pkTotal"), pkN = $("#pkN"), hero = $("#hero"), fin = $("#fin"), sky = $("#sky"), tagsEl = $("#tags");
  pkList.innerHTML = KIT.map((k, i) => {
    const it = BY[k.id];
    const first = i === 0 || KIT[i - 1].s !== k.s;
    return `<li data-s="${k.s}" class="${first ? "st" : ""}">${first ? `<span class="sl">${k.s} · ${STAGES[k.s - 1].l}</span>` : ""}<span class="ck"><svg><use href="#i-check"/></svg></span><span class="nm">${esc(it.n)}${k.q > 1 ? `<small>×${k.q}</small>` : ""}</span><span class="pr">${num(it.p * k.q)}</span></li>`;
  }).join("");
  pkSteps.innerHTML = STAGES.map((s, i) => `<span data-s="${i + 1}">${s.w}</span>`).join("");
  sky.innerHTML = STAGES.map((s, i) => `<span class="sw" data-s="${i + 1}">${s.w}</span>`).join("");
  $(".fin-p bdi").textContent = num(KIT_TOTAL);
  $(".fin-s").textContent = `${KIT_PCS} قطعة من ${KIT.length} منتج، كلها من ديوان البر`;
  pkN.textContent = `0/${KIT_PCS}`;
  const TAGS = [];
  KIT.forEach((k) => {
    const it = BY[k.id];
    ["d", "m"].forEach((dir) => k[dir].forEach(([x, y]) => {
      const el = document.createElement("div");
      el.className = "tag";
      el.innerHTML = `<i></i><span>${esc(it.n)}<b>${money(it.p)}</b></span>`;
      tagsEl.appendChild(el);
      TAGS.push({ el, s: k.s, x, y, dir });
    }));
  });
  const pkLis = $$("li", pkList), stepEls = $$("span", pkSteps), swEls = $$(".sw", sky);

  const seq = { dir: isPort() ? "m" : "d", imgs: new Array(FR), plate: null, started: false, cur: 0, tgt: 0, dirty: true };
  const src = (i) => `assets/img/seq/${seq.dir}/s${String(i + 1).padStart(2, "0")}.webp?v=1`;
  const loadPlate = () => { const im = new Image(); const dir = seq.dir; im.onload = () => { if (dir === seq.dir) { seq.plate = im; seq.dirty = true; if (!motion) drawSeq(); } }; im.src = `assets/img/seq/${dir}/plate.webp?v=1`; };
  const loadAll = () => {
    if (seq.started) return;
    seq.started = true;
    const dir = seq.dir;
    const order = [0];
    KEY.forEach((k) => order.push(k));
    order.push(FR - 1);
    for (let i = 0; i < FR; i++) if (!order.includes(i)) order.push(i);
    order.forEach((i, n) => setTimeout(() => {
      if (dir !== seq.dir) return;
      const im = new Image();
      im.decoding = "async";
      im.onload = () => { if (dir === seq.dir) { seq.imgs[i] = im; seq.dirty = true; } };
      im.src = src(i);
    }, n < 9 ? 0 : 60 + n * 18));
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
  // camera: the plate always covers the stage; the camp sits beside the list (desktop) or under the strip (portrait)
  let zoomT = 1;
  const view = () => {
    const M = META[seq.dir], [PW, PH] = M.plate, W = cssW, H = cssH;
    const hdH = hd.offsetHeight;
    if (seq.dir === "d") {
      const s = Math.max(W / PW, H / PH) * lerp(1.07, 1, zoomT);
      const side = (pack.offsetWidth || 320) + 44;
      const tx = (W - side) / 2, ty = hdH + (H - hdH) * 0.54;
      return { s, ox: clamp(W - PW * s, 0, tx - M.cx * s), oy: clamp(H - PH * s, 0, ty - M.cy * s) };
    }
    let s = Math.max(W / PW, Math.min(W / 740, (H - hdH - 210) / 1000));
    s *= lerp(1.06, 1, zoomT);
    const ox = clamp(W - PW * s, 0, W / 2 - M.cx * s);
    const oy = Math.min(H - PH * s + 6, H * 0.2);
    return { s, ox, oy };
  };
  let V = { s: 1, ox: 0, oy: 0 };
  const drawSeq = () => {
    const M = META[seq.dir], [PW, PH] = M.plate, [cx, cy, cw, ch] = M.crop, k = kdpr;
    V = view();
    const { s, ox, oy } = V;
    ctx.imageSmoothingQuality = "high";
    if (seq.plate) {
      ctx.globalAlpha = 1;
      ctx.drawImage(seq.plate, ox * k, oy * k, PW * s * k, PH * s * k);
      if (oy > 0) ctx.drawImage(seq.plate, 0, 0, PW, 1, ox * k, 0, PW * s * k, oy * k + 1);
    }
    const f = clamp(0, FR - 1, seq.cur), i0 = Math.floor(f), a = f - i0;
    const A = seq.imgs[i0] || nearest(i0);
    if (A) {
      ctx.drawImage(A, (ox + cx * s) * k, (oy + cy * s) * k, cw * s * k, ch * s * k);
      const B = seq.imgs[i0 + 1];
      if (B && a > 0.01 && seq.imgs[i0]) { ctx.globalAlpha = a; ctx.drawImage(B, (ox + cx * s) * k, (oy + cy * s) * k, cw * s * k, ch * s * k); ctx.globalAlpha = 1; }
    }
    TAGS.forEach((t) => {
      const mine = t.dir === seq.dir;
      t.el.style.display = mine ? "" : "none";
      if (mine) t.el.style.transform = `translate(${(ox + t.x * s).toFixed(1)}px, ${(oy + t.y * s).toFixed(1)}px)`;
    });
  };

  // overlays driven by the frame
  let landedN = -1, actS = -1, doneOn = null, shownTotal = 0, swCur = -1;
  const totalTo = (v) => {
    if (!motion) { pkTotal.textContent = num(v); shownTotal = v; return; }
    const o = { v: shownTotal };
    gsap.to(o, { v, duration: 0.6, ease: "power2.out", overwrite: true, onUpdate: () => { pkTotal.textContent = num(o.v); } });
    shownTotal = v;
  };
  const setSky = (k) => {
    if (k === swCur) return;
    const prev = swEls[swCur - 1];
    swCur = k;
    if (!motion) return;
    if (prev) gsap.to(prev, { opacity: 0, yPercent: -18, duration: 0.45, ease: "power2.in", overwrite: true });
    const nw = swEls[k - 1];
    if (nw) gsap.fromTo(nw, { opacity: 0, yPercent: 22 }, { opacity: 0.13, yPercent: 0, duration: 0.8, ease: "power3.out", overwrite: true });
  };
  const paintOverlays = (f, done) => {
    let n = 0;
    KEY.forEach((k, i) => { if (f >= k - 0.45) n = i + 1; });
    const act = clamp(1, 7, Math.ceil((f - 0.5) / 5));
    if (n !== landedN) {
      const grew = n > landedN;
      landedN = n;
      let tot = 0, pcs = 0;
      KIT.forEach((k) => { if (k.s <= n) { tot += BY[k.id].p * k.q; pcs += k.q; } });
      pkN.textContent = `${pcs}/${KIT_PCS}`;
      totalTo(tot);
      pkLis.forEach((li) => {
        const s = +li.dataset.s, on = s <= n;
        li.classList.toggle("on", on);
        if (grew && s === n && motion) { li.classList.add("fresh"); setTimeout(() => li.classList.remove("fresh"), 700); }
      });
      stepEls.forEach((e) => e.classList.toggle("on", +e.dataset.s <= n));
      TAGS.forEach((t) => t.el.classList.toggle("on", t.s <= n));
    }
    if (act !== actS) {
      actS = act;
      pkLis.forEach((li) => li.classList.toggle("cur", +li.dataset.s === act));
      stepEls.forEach((e) => e.classList.toggle("cur", +e.dataset.s === act));
    }
    TAGS.forEach((t) => t.el.classList.toggle("cur", !done && t.s === n));
    setSky(done || f < 1 ? 0 : act);
    if (done !== doneOn) {
      doneOn = done;
      pack.classList.toggle("done", done);
      $("#pkAct").inert = !done;
      fin.setAttribute("aria-hidden", String(!done));
      if (motion) {
        gsap.killTweensOf(fin);
        if (done) { gsap.set(fin, { visibility: "visible" }); gsap.fromTo(fin, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" }); }
        else gsap.to(fin, { opacity: 0, duration: 0.3, onComplete: () => gsap.set(fin, { visibility: "hidden" }) });
      }
    }
  };
  const F0 = 0.05, F1 = 0.88;
  let packOn = null;
  const paintBuild = (p) => {
    seq.tgt = clamp(0, 1, (p - F0) / (F1 - F0)) * (FR - 1);
    const out = sstep(clamp(0, 1, (p - 0.006) / 0.05));
    hero.style.opacity = String(1 - out);
    hero.style.transform = `translateY(${-out * 40}px)`;
    hero.style.visibility = out > 0.99 ? "hidden" : "visible";
    zoomT = sstep(clamp(0, 1, p / 0.12));
    seq.dirty = true;
  };
  const tickBuild = () => {
    const d = seq.tgt - seq.cur;
    if (Math.abs(d) > 0.002) { seq.cur += d * 0.2; seq.dirty = true; } else if (d !== 0) { seq.cur = seq.tgt; seq.dirty = true; }
    if (seq.dirty) { seq.dirty = false; drawSeq(); }
    const f = seq.cur;
    const show = f >= 0.9;
    if (show !== packOn) { packOn = show; pack.classList.toggle("show", show); pack.inert = !show; }
    paintOverlays(f, f >= FR - 1.5);
  };
  const setPortClass = () => root.classList.toggle("port", isPort());
  setPortClass();
  sizeCanvas();
  loadPlate();
  if (motion) {
    loadAll();
    ScrollTrigger.create({
      trigger: build, start: "top top", end: "bottom bottom",
      onUpdate: (s) => paintBuild(s.progress),
      onRefresh: (s) => { sizeCanvas(); paintBuild(s.progress); },
    });
    paintBuild(0);
    gsap.ticker.add(tickBuild);
  } else {
    // reduced motion / no GSAP: the finished kashta, still, with the full list under it
    const im = new Image();
    im.onload = () => { seq.imgs[FR - 1] = im; seq.cur = FR - 1; drawSeq(); };
    im.src = src(FR - 1);
    seq.cur = FR - 1;
    build.appendChild(pack);
    hero.style.opacity = "1";
    pack.classList.add("show");
    paintOverlays(FR - 1, true);
    TAGS.forEach((t) => t.el.classList.add("on"));
    totalTo(KIT_TOTAL);
  }
  let lastW = innerWidth, lastH = innerHeight;
  addEventListener("resize", () => {
    setPortClass();
    const nd = isPort() ? "m" : "d";
    if (nd !== seq.dir) {
      seq.dir = nd; seq.imgs = new Array(FR); seq.started = false; seq.plate = null; loadPlate();
      if (motion) loadAll(); else { const im = new Image(); im.onload = () => { seq.imgs[FR - 1] = im; drawSeq(); }; im.src = src(FR - 1); }
    }
    if (innerWidth !== lastW || Math.abs(innerHeight - lastH) > 120 || !isPort()) { lastW = innerWidth; lastH = innerHeight; sizeCanvas(); drawSeq(); }
  });
  $("#pkAdd").addEventListener("click", () => { KIT.forEach((k) => addLine(k.id, k.q, false)); paintCart(true); toast(`أضفنا الكشتة كاملة للسلة: ${cn(KIT_PCS, "q")}`); });

  // header turns solid after the build; floating WhatsApp shows outside the dense sections
  const solid = () => hd.classList.toggle("solid", scrollY > build.offsetHeight - innerHeight * 0.9);
  addEventListener("scroll", solid, { passive: true });
  solid();
  const fab = $("#fab");
  const busy = new Set();
  const fabPaint = () => fab.classList.toggle("on", scrollY > innerHeight * 0.6 && !busy.size);
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => { es.forEach((e) => { if (e.isIntersecting) busy.add(e.target.id); else busy.delete(e.target.id); }); fabPaint(); }, { rootMargin: "0px 0px -0px 0px", threshold: 0 });
    ["sort", "planner", "shop", "agent"].forEach((id) => io.observe($("#" + id)));
    const ft = $(".ft"); if (ft) { ft.id = ft.id || "ft"; io.observe(ft); }
  }
  addEventListener("scroll", fabPaint, { passive: true });
  fabPaint();

  /* =========================================================
     2. marquee — their own lines + the cleaned categories
     ========================================================= */
  const SP = '<svg class="sp" aria-hidden="true"><use href="#i-spark"/></svg>';
  const catCount = {};
  ITEMS.forEach((i) => { catCount[i.c] = (catCount[i.c] || 0) + 1; });
  const fillTrack = (el, html) => {
    el.innerHTML = html;
    const row = el.parentElement;
    let reps = 1;
    while (el.scrollWidth < row.clientWidth * 1.25 && reps < 12) { el.innerHTML += html; reps++; }
    const half = el.innerHTML;
    el.innerHTML = half + half;
    el._half = el.scrollWidth / 2;
  };
  const mqA = $("#mqA"), mqB = $("#mqB");
  const buildMq = () => {
    fillTrack(mqA, ["نؤمن بأن الرحلة الممتعة تبدأ بالتجهيز المناسب", "استعد لرحلتك القادمة بثقة أكبر", "كود خصم 5٪ لجميع العملاء: diwan", "لطلبات الجملة: واتساب"].map((t) => `<span>${esc(t)}</span>${SP}`).join(""));
    fillTrack(mqB, Object.keys(CAT).map((k) => `<span>${esc(CAT[k])}<small>${catCount[k] || 0}</small></span>${SP}`).join(""));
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
        const sp = (0.5 + Math.abs(vel) * 0.32) * (dt / 16.7) * m.dir * sgn;
        m.t = (((m.t + sp) % h) + h) % h;
        m.el.style.transform = `translateX(${m.t.toFixed(2)}px) skewX(${clamp(-7, 7, -vel * 0.16 * m.dir).toFixed(2)}deg)`;
      });
    });
  }
  addEventListener("resize", () => { clearTimeout(buildMq._t); buildMq._t = setTimeout(buildMq, 250); });

  /* =========================================================
     4. sorting — raw store names fly to clean shelves
     ========================================================= */
  const SHELVES = [
    { k: "shade", n: "المظلات والخيام", cats: ["shade"] }, { k: "mats", n: "الفرش والمراكي", cats: ["mats"] },
    { k: "chairs", n: "الكراسي والطاولات", cats: ["chairs"] }, { k: "tea", n: "الشاي والقهوة", cats: ["tea"] },
    { k: "gas", n: "المواقد والغاز", cats: ["gas"] }, { k: "wood", n: "الحطب والفحم", cats: ["wood"] },
    { k: "light", n: "الإنارة والكشافات", cats: ["lamps", "torches"] }, { k: "car", n: "السيارة والطريق", cats: ["car"] },
  ];
  // raw = exactly as on the store (wrong parts marked), q = store name to look up, g = target group
  const SORT = [
    { g: "a", k: "shade", q: "مضلة رحلات", raw: "<mark>مضلة</mark> رحلات" },
    { g: "f", k: "tea", q: "ترمس شاهي 1لتر", raw: "ترمس شاهي <mark>1لتر</mark>" },
    { g: "d", k: "gas", q: "موقد رحلات رقم الموديل 9233", raw: "موقد رحلات <s>رقم الموديل 9233</s>" },
    { g: "b", k: "wood", q: "فخم سمر الذهبي", raw: "<mark>فخم</mark> سمر الذهبي" },
    { g: "i", k: "car", q: "مسنده ضهر سيارة", raw: "<mark>مسنده ضهر</mark> سيارة" },
    { g: "f", k: "tea", raw: "ترمس شاهي <mark>1لتر</mark>" },
    { g: "m", k: "mats", q: "يطانية رول نفر خفيف", raw: "<mark>يطانية</mark> رول نفر خفيف" },
    { g: "k", k: "light", q: "لمبه شحن +طاقه شمسيه رقم32811", raw: "<mark>لمبه</mark> شحن +<mark>طاقه شمسيه</mark> <s>رقم32811</s>" },
    { g: "g", k: "tea", q: "ابريق شاهي", raw: "<mark>ابريق</mark> شاهي" },
    { g: "o", k: "chairs", q: "كرسي رحلات معا طاوله", raw: "كرسي رحلات <mark>معا طاوله</mark>" },
    { g: "e", k: "gas", q: "راس دافور برتقالي دائري موديل الصنف 6285857000111", raw: "<mark>راس</mark> دافور برتقالي دائري <s>موديل الصنف 6285857000111</s>" },
    { g: "f", k: "tea", raw: "ترمس شاهي <mark>1لتر</mark>", dm: 1 },
    { g: "c", k: "wood", q: "حطب افريقي 3كيلو", raw: "حطب <mark>افريقي 3كيلو</mark>" },
    { g: "d", k: "gas", raw: "موقد رحلات<s>38554</s>" },
    { g: "l", k: "light", q: "كشاف راس رقم32846", raw: "كشاف <mark>راس</mark> <s>رقم32846</s>" },
    { g: "n", k: "mats", q: "مركا تركي كبير", raw: "<mark>مركا</mark> تركي كبير" },
    { g: "g", k: "tea", raw: "<mark>ابريق</mark> شاهي", dm: 1 },
    { g: "j", k: "car", q: "اشترك سيارة 1000امبير شحن", raw: "<mark>اشترك</mark> سيارة <mark>1000امبير</mark> شحن" },
    { g: "h", k: "tea", q: "فناجيل قهوه شد12حبه", raw: "فناجيل <mark>قهوه شد12حبه</mark>", dm: 1, dg: 1 },
    { g: "a", k: "shade", raw: "<mark>مضلة</mark> رحلات", dm: 1 },
    { g: "f", k: "tea", raw: "ترمس شاهي <mark>1لتر</mark>" },
    { g: "o", k: "chairs", raw: "كرسي رحلات <mark>معا طاوله</mark>", dm: 1 },
    { g: "d", k: "gas", raw: "موقد رحلات <s>38565</s>", dm: 1 },
    { g: "g", k: "tea", raw: "<mark>ابريق</mark> شاهي" },
  ];
  const sortStage = $("#sortStage"), pile = $("#pile"), shelvesEl = $("#shelves");
  const GRP = {};
  SORT.forEach((s) => {
    if (!s.q) return;
    const it = ITEMS.find((i) => i.r.replace(/\s+/g, " ") === s.q);
    if (!it) { console.warn("sort: not found", s.q); return; }
    const f = famOf(it.id);
    GRP[s.g] = { k: s.k, n: f.n, opts: f.items.length };
  });
  shelvesEl.insertAdjacentHTML("beforeend", SHELVES.map((sh) => {
    const cnt = sh.cats.reduce((a, c) => a + (catCount[c] || 0), 0);
    const cls = Object.entries(GRP).filter(([, g]) => g.k === sh.k).map(([gk, g]) => `<span class="cl" data-g="${gk}"><svg><use href="#i-check"/></svg><span>${esc(g.n)}</span>${g.opts > 1 ? `<em>${cn(g.opts, "o")}</em>` : ""}</span>`).join("");
    return `<div class="shelf"><h4>${sh.n}<small>${cn(cnt, "p")}</small></h4><div class="slots">${cls}</div></div>`;
  }).join(""));
  const sortT = Object.keys(GRP).length;
  $("#sortT").textContent = sortT;
  const withCode = ITEMS.filter((i) => i.m).length, merged = FAMS.filter((f) => f.items.length > 1);
  pile.insertAdjacentHTML("beforeend", `<div class="pile-done" id="pileDone" aria-hidden="true">
    <p><b>${ITEMS.length} ← ${FAMS.length}</b><span>بطاقة بعد دمج المتطابق: ${merged.reduce((a, f) => a + f.items.length, 0)} منتج مكرر صارت ${merged.length} منتج بخيارات</span></p>
    <p><b>${withCode}</b><span>اسم كان فيه رقم موديل، صار الرقم تفصيلة تحت الاسم</span></p>
    <p><b>${Object.keys(CAT).length} قسم</b><span>في ${D.groups.length} مجموعات واضحة، والحطب والفحم في قسم واحد</span></p></div>`);
  const pileDone = $("#pileDone");
  const rws = SORT.map((s, i) => {
    const el = document.createElement("span");
    el.className = "rw";
    el.innerHTML = s.raw;
    el.setAttribute("aria-hidden", "true");
    sortStage.appendChild(el);
    return { ...s, el, i };
  });
  const CLS = Object.fromEntries($$(".cl", shelvesEl).map((e) => [e.dataset.g, e]));
  let rand = 7;
  const rnd = () => { rand = (rand * 16807) % 2147483647; return (rand - 1) / 2147483646; };
  const JIT = SORT.map(() => [rnd(), rnd(), rnd()]);
  let sortGeo = null, sortP = 0;
  const sortLayout = () => {
    const mob = innerWidth < 761;
    const S = sortStage.getBoundingClientRect(), Pr = pile.getBoundingClientRect();
    const list = rws.filter((r) => !(mob && r.dm));
    rws.forEach((r) => { r.el.style.display = mob && r.dm ? "none" : ""; r.el.style.transform = "none"; r.el.style.opacity = "1"; });
    // groups that only fit on wide shelves
    rws.forEach((r) => { if (r.dg && CLS[r.g]) CLS[r.g].style.display = mob ? "none" : ""; });
    $("#sortT").textContent = new Set(list.map((r) => r.g).filter((g) => CLS[g])).size;
    const rows = Math.ceil(list.length / 2);
    const top = Pr.top - S.top + 40, left = Pr.left - S.left, pw = Pr.width, ph = Pr.height - 52;
    const pitch = ph / rows;
    sortGeo = list.map((r, j) => {
      const w = r.el.offsetWidth, h = r.el.offsetHeight;
      const row = Math.floor(j / 2), side = j % 2;
      const [a, b, c] = JIT[r.i];
      const half = pw / 2;
      let x = side === 0 ? left + pw - w - 10 - a * Math.max(0, half - w - 10) : left + 10 + a * Math.max(0, half - w - 10);
      x = clamp(left + 6, left + pw - w - 6, x);
      const y = top + row * pitch + (b - 0.5) * pitch * 0.35;
      const t = CLS[r.g];
      let tx = x, ty = y;
      if (t) { const R = t.getBoundingClientRect(); tx = R.left - S.left + R.width / 2 - w / 2; ty = R.top - S.top + R.height / 2 - h / 2; }
      return { r, x, y, tx, ty, rot: (c - 0.5) * 9, j, n: list.length };
    });
    paintSort(sortP);
  };
  const paintSort = (p) => {
    sortP = p;
    if (!sortGeo) return;
    const landed = new Set();
    sortGeo.forEach((g) => {
      const t0 = 0.06 + (g.j / g.n) * 0.66;
      const t = clamp(0, 1, (p - t0) / 0.2);
      const e = ease3(t);
      const lift = Math.sin(Math.PI * e) * -34;
      g.r.el.style.transform = `translate(${(g.x + (g.tx - g.x) * e).toFixed(1)}px, ${(g.y + (g.ty - g.y) * e + lift).toFixed(1)}px) rotate(${(g.rot * (1 - e)).toFixed(2)}deg) scale(${(1 + 0.08 * Math.sin(Math.PI * e)).toFixed(3)})`;
      g.r.el.style.opacity = String(t < 0.82 ? 1 : 1 - (t - 0.82) / 0.18);
      g.r.el.style.zIndex = t > 0 && t < 1 ? "6" : "5";
      if (t >= 0.86) landed.add(g.r.g);
    });
    Object.entries(CLS).forEach(([gk, el]) => el.classList.toggle("on", landed.has(gk)));
    $("#sortN").textContent = landed.size;
    pileDone.style.opacity = String(sstep(clamp(0, 1, (p - 0.84) / 0.12)));
  };
  if (motion) {
    ScrollTrigger.create({
      trigger: "#sortPin", start: () => `top ${hd.offsetHeight}px`, end: "bottom bottom",
      onUpdate: (s) => paintSort(s.progress),
      onRefresh: (s) => { sortP = s.progress; sortLayout(); },
    });
    addEventListener("load", sortLayout);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { sortLayout(); });
  } else {
    Object.values(CLS).forEach((el) => el.classList.add("on"));
    $("#sortN").textContent = sortT;
  }

  /* =========================================================
     basket
     ========================================================= */
  const cart = [];
  function addLine(id, qty, paint = true) {
    const ex = cart.find((l) => l.id === id);
    if (ex) ex.qty = Math.min(999, ex.qty + qty);
    else cart.push({ id, qty });
    if (paint) paintCart(true);
  }
  const cartTotal = () => cart.reduce((s, l) => s + BY[l.id].p * l.qty, 0);
  const cartCount = () => cart.reduce((s, l) => s + l.qty, 0);
  const label = (it) => `${it.n}${it.m ? ` (${it.m})` : ""}`;
  let wholesale = false;
  const cartMsg = () => {
    const L = ["السلام عليكم ديوان البر،", wholesale ? "عندي طلب جملة، أبغى تسعيرة الجملة للكميات هذي:" : "طلب من الموقع:", ""];
    cart.forEach((l) => { const it = BY[l.id]; L.push(`• ${l.qty} × ${label(it)} = ${num(it.p * l.qty)} ر.س`); });
    L.push("", `الإجمالي حسب أسعار المتجر: ${num(cartTotal())} ر.س`);
    if (!wholesale) L.push(`كود الخصم: ${D.code}`);
    L.push("الاسم: ", "المدينة: ");
    return L.join("\n");
  };
  const previewHTML = (msg, reply) => `<div class="preview"><h4><svg><use href="#i-wa"/></svg>معاينة رسالة واتساب</h4><div class="chat">
      <div class="bub me"><span class="bub-tag">رسالتك للمتجر</span>${esc(msg)}</div>
      <div class="bub bot"><span class="bub-tag">مثال للرد التلقائي</span>${esc(reply)}</div>
    </div><p class="prev-note">المعاينة على جهازك فقط. زر واتساب يفتح محادثة ديوان البر والرسالة جاهزة، وأنت اللي ترسلها.</p></div>`;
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
      drBody.innerHTML = '<div class="dr-empty"><img src="assets/img/logo.png?v=1" alt="" width="302" height="258"><p>السلة فاضية. اختر من المنتجات، أو خلّ «مجهّز الكشتة» يرتّبها لك.</p></div>';
      drFoot.innerHTML = '<div class="dr-row"><a class="btn btn-o press" href="#planner">مجهّز الكشتة</a><a class="btn btn-g press" href="#shop">المنتجات</a></div>';
      return;
    }
    const tot = cartTotal();
    if (drView === "check") {
      const msg = cartMsg();
      drBody.innerHTML = previewHTML(msg, wholesale ? "هلا والله! وصلنا طلب الجملة، فريق المبيعات يراجع الكميات ويرد عليك بالتسعيرة هنا." : `هلا والله! وصلتنا طلبيتك (${cn(cartCount(), "q")})، نتأكد من التوفر ونرد عليك هنا.`);
      drFoot.innerHTML = `<div class="dr-tot"><span>الإجمالي</span><b>${money(tot)}</b></div>
        <a class="btn btn-wa press" href="${waLink(msg)}" target="_blank" rel="noopener" data-wa><svg><use href="#i-wa"/></svg><span>افتح واتساب ديوان البر</span></a>
        <div class="dr-row"><button class="btn btn-g press" type="button" data-copy><svg><use href="#i-copy"/></svg><span>انسخ الرسالة</span></button><button class="btn btn-g press" type="button" data-back>رجوع للسلة</button></div>`;
      drFoot._msg = msg;
      return;
    }
    drBody.innerHTML = cart.map((l, i) => {
      const it = BY[l.id];
      return `<div class="line">${thumb(it)}
        <div><h5>${esc(it.n)}</h5>${it.m ? `<small>${esc(it.m)}</small>` : ""}<small>${money(it.p)} للحبة</small>
        <div class="stepper"><button type="button" class="press" data-li="${i}" data-d="-1" aria-label="أقل"><svg><use href="#i-minus"/></svg></button><output>${l.qty}</output><button type="button" class="press" data-li="${i}" data-d="1" aria-label="أكثر"><svg><use href="#i-plus"/></svg></button></div></div>
        <b class="lp">${money(it.p * l.qty)}</b></div>`;
    }).join("");
    drFoot.innerHTML = `<div class="dr-tot"><span>الإجمالي (${cn(cartCount(), "q")})</span><b>${money(tot)}</b></div>
      ${wholesale ? "" : `<div class="dr-sub"><span>بعد كود <bdi>${D.code}</bdi> (−${D.pct}٪، تقديري)</span><b>${money(tot * (1 - D.pct / 100))}</b></div>`}
      <label class="ws tg"><span>طلب جملة<small>يروح لفريق المبيعات على واتساب بدل الكود</small></span><input type="checkbox" data-ws ${wholesale ? "checked" : ""}><span class="tg-s" aria-hidden="true"></span></label>
      <button class="btn btn-o press" type="button" data-check><svg><use href="#i-wa"/></svg><span>جهّز رسالة واتساب</span></button>
      <button class="linkish" type="button" data-clear>تفريغ السلة</button>`;
  }
  const openDrawer = () => { drView = "cart"; renderDrawer(); drawer.showModal(); lockScroll(true); if (motion) gsap.fromTo($(".dr", drawer), { x: isPort() ? 0 : -60, y: isPort() ? 60 : 0, opacity: 0 }, { x: 0, y: 0, opacity: 1, duration: 0.45, ease: "power3.out" }); };
  $("#cartBtn").addEventListener("click", openDrawer);
  $("#drX").addEventListener("click", () => drawer.close());
  drawer.addEventListener("close", () => lockScroll(false));
  drawer.addEventListener("change", (e) => { if (e.target.matches("[data-ws]")) { wholesale = e.target.checked; renderDrawer(); } });
  drawer.addEventListener("click", (e) => {
    if (e.target === drawer) { drawer.close(); return; }
    const s = e.target.closest("[data-li]");
    if (s) { const l = cart[+s.dataset.li]; l.qty += +s.dataset.d; if (l.qty < 1) cart.splice(+s.dataset.li, 1); paintCart(false); renderDrawer(); return; }
    if (e.target.closest("[data-check]")) { drView = "check"; renderDrawer(); drBody.scrollTop = 0; return; }
    if (e.target.closest("[data-back]")) { drView = "cart"; renderDrawer(); return; }
    if (e.target.closest("[data-clear]")) { cart.length = 0; paintCart(false); renderDrawer(); return; }
    if (e.target.closest("[data-copy]")) { copyText(drFoot._msg || ""); }
  });

  /* =========================================================
     product sheet — one product with all its options
     ========================================================= */
  const sheet = $("#sheet");
  let shFam = null, shSel = null, shQty = 1;
  const optLabel = (it, k) => it.m || `خيار ${k + 1}`;
  const shPaint = () => {
    const it = shSel;
    $("#shWell").innerHTML = it.img ? `<img src="${imgURL(it)}" alt="${esc(it.n)}" width="400" height="400">` : fallback(it);
    $("#shName").textContent = it.n;
    $("#shRaw").innerHTML = it.r.replace(/\s+/g, " ") !== it.n ? `الاسم في المتجر: <b>${esc(it.r)}</b>` : "";
    $("#shDesc").textContent = it.d || "";
    $("#shPrice").innerHTML = `${num(it.p)} <small>ر.س شامل الضريبة</small>${it.so ? '<span class="so">نفدت الكمية</span>' : ""}${it.m ? `<small> · موديل ${esc(it.m)}</small>` : ""}`;
    $("#shStore").href = STORE + it.u;
    $("#shQ").textContent = shQty;
    $("#shTotal").textContent = money(it.p * shQty);
    $("#shAdd").disabled = it.so;
    $$(".opt", sheet).forEach((o) => { const on = o.dataset.id === it.id; o.classList.toggle("on", on); o.setAttribute("aria-pressed", String(on)); });
  };
  function openSheet(fid, pick) {
    const f = FAM[fid] || famOf(fid);
    if (!f) return;
    shFam = f; shQty = 1;
    shSel = (pick && BY[pick]) || f.items.find((i) => !i.so) || f.items[0];
    $("#shCat").textContent = `${groupOf[f.c].n} · ${CAT[f.c]}`;
    $("#shOpts").innerHTML = f.items.length > 1 ? `<h4>${cn(f.items.length, "o")} من نفس المنتج، كانت في المتجر بطاقات منفصلة</h4><div class="opts">${f.items.map((it, k) => `<button type="button" class="opt press" data-id="${it.id}" ${it.so ? "disabled" : ""} aria-pressed="false">${thumb(it)}<span><b>${num(it.p)}</b><small>${it.so ? "نفدت الكمية" : esc(optLabel(it, k))}</small></span></button>`).join("")}</div>` : "";
    shPaint();
    sheet.showModal();
    lockScroll(true);
    if (motion) gsap.fromTo($(".sh", sheet), { y: isPort() ? 60 : 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: "power3.out" });
  }
  sheet.addEventListener("close", () => lockScroll(false));
  sheet.addEventListener("click", (e) => {
    if (e.target === sheet) { sheet.close(); return; }
    const o = e.target.closest(".opt");
    if (o && !o.disabled) { shSel = BY[o.dataset.id]; shPaint(); return; }
    const q = e.target.closest("[data-q]");
    if (q) { shQty = clamp(1, 99, shQty + +q.dataset.q); shPaint(); }
  });
  $("#shAdd").addEventListener("click", () => { addLine(shSel.id, shQty); sheet.close(); toast(`أضفنا ${shQty > 1 ? shQty + " × " : ""}${shSel.n} للسلة`); });
  const quickAdd = (fid) => {
    const f = FAM[fid];
    const live = f.items.filter((i) => !i.so);
    if (live.length === 1 && f.items.length === 1) { addLine(live[0].id, 1); toast(`أضفنا ${live[0].n} للسلة`); }
    else openSheet(fid);
  };
  document.addEventListener("click", (e) => {
    const q = e.target.closest("[data-quick]");
    if (q) { quickAdd(q.dataset.quick); return; }
    const o = e.target.closest("[data-open]");
    if (o) openSheet(o.dataset.open, o.dataset.pick);
  });

  /* =========================================================
     5. «مجهّز الكشتة» — rule-based kit builder over the real catalogue
     ========================================================= */
  const PG = { seat: "الظل والجلسة", sleep: "المبيت والدفء", fire: "النار والشوي", tea: "الشاهي والقهوة", cook: "الطبخ", light: "الإضاءة", cool: "الماء والتبريد", car: "السيارة والطعوس", touch: "لمسات" };
  const STY = { family: "عائلية", dunes: "شباب وطعوس", light: "جلسة خفيفة" };
  const DUR = ["طلعة يوم", "ليلة", "ليلتين", "3 ليالي"];
  const SEA = { winter: "شتاء", spring: "ربيع" };
  // ids: candidates from basic to better (real products); q: quantity rule of thumb; drop: dropped first when over budget (0 = essential); up: upgrade order
  const SLOTS = [
    { k: "shade", g: "seat", ids: ["1726511325"], on: () => true, q: (c) => Math.ceil(c.N / 6), why: (c) => `ظل لـ ${ppl(c.N)}، مظلة لكل 6 تقريباً`, drop: 0 },
    { k: "mat", g: "seat", ids: ["1087024036", "1625056241", "1762901960", "1946288047"], on: () => true, q: (c) => Math.ceil(c.N / 4), why: () => "فرشة لكل 4 أشخاص تقريباً", up: 2, drop: 0 },
    { k: "cush", g: "seat", ids: ["575565764", "781592611"], on: () => true, q: (c) => Math.ceil(c.N / 2), why: () => "مركى لكل شخصين للجلسة على الأرض", up: 6, drop: 3 },
    { k: "chair", g: "seat", ids: ["366913290", "1561562077", "663907455", "392569693"], on: () => true, q: (c) => (c.style === "light" ? c.N : c.style === "dunes" ? Math.ceil(c.N / 3) : Math.ceil(c.N / 2)), why: (c) => (c.style === "light" ? "كرسي لكل شخص في الجلسة الخفيفة" : c.style === "dunes" ? "كرسي لكل 3، والباقي على الفرشة" : "كرسي لكل شخصين، والباقي على الفرشة"), up: 1, drop: 0 },
    { k: "table", g: "seat", ids: ["330420080", "2139906987", "2004572505"], on: () => true, q: (c) => Math.ceil(c.N / 8), why: () => "للشاهي والأكل، طاولة لكل 8", up: 8, drop: 5 },
    { k: "toilet", g: "sleep", ids: ["669556454"], on: (c) => c.style === "family" && c.nights > 0, q: () => 1, why: () => "خصوصية للعائلة في المبيت", drop: 8 },
    { k: "sleep", g: "sleep", ids: ["973221880", "301159240"], on: (c) => c.nights > 0, q: (c) => c.N, why: (c) => (c.season === "winter" ? "ليل الشتاء بارد، واحدة لكل شخص" : "للنوم، واحدة لكل شخص"), up: 12, drop: 0 },
    { k: "heater", g: "sleep", ids: ["1300501670", "1342526535"], on: (c) => c.season === "winter" && c.nights > 0, q: (c) => Math.ceil(c.N / 8), why: () => "دفاية لبرد ليالي الشتاء", up: 13, drop: 6 },
    { k: "grill", g: "fire", ids: ["1120126798", "311470173", "1155694722"], on: () => true, q: (c) => (c.N > 12 ? 2 : 1), why: () => "للنار والشوي", up: 4, drop: 0 },
    { k: "grate", g: "fire", ids: ["2002111505", "1301976185"], on: (c) => c.style !== "light", q: (c) => (c.N > 12 ? 2 : 1), why: () => "شبك للشوي فوق الجمر", up: 14, drop: 4 },
    { k: "wood", g: "fire", ids: ["474673732", "1007319906", "1625850908", "1331414312"], on: () => true, q: (c) => Math.ceil(c.ses * (c.season === "winter" ? 1.5 : 1) * Math.ceil(c.N / 6)), why: (c) => `كيس لكل جلسة نار تقريباً${c.season === "winter" ? "، وزدناه للشتاء" : ""}`, up: 10, drop: 0 },
    { k: "coal", g: "fire", ids: ["932320799", "1566417419", "215204086"], on: (c) => c.style !== "light", q: (c) => Math.max(1, Math.ceil(c.ses / 2)) * Math.ceil(c.N / 8), why: () => "فحم للشوي، كيس لكل ليلتين تقريباً", up: 15, drop: 3 },
    { k: "starter", g: "fire", ids: ["952043239"], on: (c) => c.style !== "light", q: () => 1, why: () => "مولع للفحم، 12 حبة بالعبوة", drop: 2 },
    { k: "tongs", g: "fire", ids: ["2007458589"], on: () => true, q: () => 1, why: () => "لترتيب الحطب والجمر", drop: 2 },
    { k: "lighter", g: "fire", ids: ["296150935", "829926042"], on: () => true, q: () => 1, why: () => "لإشعال النار والموقد", drop: 0 },
    { k: "tripod", g: "tea", ids: ["990195447", "1698902150", "167513361"], on: () => true, q: () => 1, why: () => "تعلّق عليه الإبريق فوق النار", up: 7, drop: 1 },
    { k: "kettle", g: "tea", ids: ["265362772", "810274020", "1731325157"], on: () => true, q: (c) => (c.N > 10 ? 2 : 1), why: () => "شاهي على الحطب", up: 5, drop: 0 },
    { k: "thermos", g: "tea", ids: ["1125481509", "1293636860", "785696514", "1697177801"], start: (c) => (c.N > 4 ? 2 : 0), on: () => true, q: (c) => (c.N > 4 ? Math.ceil(c.N / 6) : 1), why: (c) => (c.N > 4 ? "يحفظ الشاهي حار، ترمس 2 لتر لكل 6" : "يحفظ الشاهي حار"), up: 9, drop: 0 },
    { k: "cups", g: "tea", ids: ["1772679281", "1111350962"], on: () => true, q: (c) => Math.ceil(c.N / 12), why: () => "فناجيل للقهوة، 12 حبة بالعبوة", up: 16, drop: 1 },
    { k: "dallah", g: "tea", ids: ["2081763407"], on: (c) => c.style === "family", q: () => 1, why: () => "طقم دلال لقهوة الضيافة", drop: 7 },
    { k: "stove", g: "cook", ids: ["860345855", "1645944141", "1256685864"], on: (c) => c.nights > 0 || c.style === "family", q: () => 1, why: () => "للطبخ والقهوة السريعة", up: 11, drop: 2 },
    { k: "gas", g: "cook", ids: ["1295603393"], on: (c) => c.nights > 0 || c.style === "family", q: (c) => c.ses, why: () => "عبوة غاز لكل جلسة طبخ تقريباً", drop: 2 },
    { k: "pot", g: "cook", ids: ["399407369"], on: (c) => c.nights > 0 && c.N >= 5 && c.style !== "light", q: () => 1, why: (c) => `قدر ضغط 7 لتر لعشاء ${ppl(c.N)}`, drop: 4 },
    { k: "spoons", g: "cook", ids: ["1438522613"], on: (c) => c.style !== "light", q: (c) => Math.ceil((c.N * c.ses) / 50), why: () => "ملاعق بلاستيك، 50 حبة بالعبوة", drop: 1 },
    { k: "forks", g: "cook", ids: ["954856769"], on: (c) => c.style !== "light", q: (c) => Math.ceil((c.N * c.ses) / 50), why: () => "شوك بلاستيك، 50 حبة بالعبوة", drop: 1 },
    { k: "bag", g: "cook", ids: ["879690986"], on: (c) => c.nights > 0, q: () => 1, why: () => "شنطة عزبة تجمع فيها العدة والأواني", drop: 5 },
    { k: "lamp", g: "light", ids: ["455327667", "2028318188", "678509667"], on: (c) => c.nights > 0, q: (c) => Math.ceil(c.N / 8), why: () => "إضاءة للجلسة، لمبة لكل 8 أشخاص", up: 3, drop: 0 },
    { k: "head", g: "light", ids: ["769887285"], on: (c) => c.nights > 0, q: (c) => (c.style === "dunes" ? Math.ceil(c.N / 2) : 1), why: (c) => (c.style === "dunes" ? "كشاف رأس لكل اثنين للمشي بالليل" : "للتنقل بالليل وإيدك فاضية"), drop: 3 },
    { k: "string", g: "light", ids: ["404642705"], on: (c) => c.nights > 0 && c.style === "family", q: () => 1, why: () => "عقد إضاءة يعطي الجلسة أجواء", drop: 9 },
    { k: "cooler", g: "cool", ids: ["1022030236", "1530640150"], start: (c) => (c.season === "spring" ? 1 : 0), on: () => true, q: (c) => Math.ceil(c.N / 8), why: (c) => (c.season === "spring" ? "الربيع أدفأ، حافظة 40 لتر للمشروبات" : "للأكل والمشروبات، حافظة لكل 8"), up: 17, drop: 0 },
    { k: "water", g: "cool", ids: ["392447840"], on: () => true, q: (c) => Math.ceil((c.N * c.days * 3) / 20), why: () => "جركل 20 لتر تعبّيه ماء، تقريباً 3 لتر للشخص باليوم", drop: 0 },
    { k: "shovel", g: "car", ids: ["582492215", "370603896"], on: (c) => c.style === "dunes", q: (c) => Math.ceil(c.N / 4), why: () => "للتغريز، شيول لكل سيارة (4 أشخاص تقريباً)", drop: 0 },
    { k: "comp", g: "car", ids: ["1138559678", "2095459356"], on: (c) => c.style === "dunes", q: (c) => Math.ceil(c.N / 4), why: () => "ماطور هواء لتعبئة الكفرات بعد تنفيس الطعوس", drop: 4 },
    { k: "jump", g: "car", ids: ["1973836924", "781359455"], on: (c) => c.style === "dunes", q: () => 1, why: () => "اشتراك للسيارة لو فصلت البطارية", drop: 5 },
    { k: "incense", g: "touch", ids: ["1123199499"], on: (c) => c.style === "family", q: () => 1, why: () => "مبخرة صغيرة للضيافة", drop: 10 },
    { k: "fly", g: "touch", ids: ["2041541140"], on: (c) => c.season === "spring", q: () => 2, why: () => "مضارب للذباب، يكثر في الربيع", drop: 6 },
  ];
  const SLOT_ORDER = Object.fromEntries(SLOTS.map((s, i) => [s.k, i]));
  function plan(cfg, locks = {}) {
    const c = { ...cfg, days: Math.max(1, cfg.nights), ses: cfg.nights + 1 };
    let sl = SLOTS.filter((s) => s.on(c)).map((s) => {
      const ids = s.ids.filter((id) => BY[id] && !BY[id].so);
      if (!ids.length) return null;
      const st = s.start ? Math.min(ids.length - 1, s.start(c)) : 0;
      return { s, ids, lvl: s.k in locks ? locks[s.k] % ids.length : st, q: Math.max(1, s.q(c)) };
    }).filter(Boolean);
    const cost = (x) => BY[x.ids[x.lvl]].p * x.q;
    const tot = () => sl.reduce((a, x) => a + cost(x), 0);
    let warn = "";
    const dropped = [];
    if (cfg.open) {
      sl.forEach((x) => { if (!(x.s.k in locks)) x.lvl = x.ids.length - 1; });
    } else {
      const B = cfg.B;
      if (tot() > B) {
        const opt = sl.filter((x) => x.s.drop > 0 && !(x.s.k in locks)).sort((a, b) => b.s.drop - a.s.drop);
        for (const x of opt) { if (tot() <= B) break; sl = sl.filter((y) => y !== x); dropped.push(x); }
        if (tot() > B) sl.forEach((x) => { if (!(x.s.k in locks)) x.lvl = 0; });
        if (tot() > B) warn = `أقل قائمة لهذي الطلعة تكلف ${money(tot())} تقريباً، أعلى من ميزانيتك. شلنا الكماليات؛ تقدر تزيد الميزانية أو تقلل العدد.`;
      }
      const ups = sl.filter((x) => x.s.up && !(x.s.k in locks)).sort((a, b) => a.s.up - b.s.up);
      let changed = true;
      while (changed) {
        changed = false;
        for (const x of ups) {
          if (x.lvl >= x.ids.length - 1) continue;
          const d = (BY[x.ids[x.lvl + 1]].p - BY[x.ids[x.lvl]].p) * x.q;
          if (tot() + d <= B) { x.lvl++; changed = true; }
        }
      }
      dropped.slice().reverse().forEach((x) => { if (tot() + cost(x) <= B) sl.push(x); });
      if (dropped.length && !warn) {
        const left = dropped.filter((x) => !sl.includes(x));
        if (left.length) warn = `ضمن ميزانيتك شلنا: ${left.map((x) => BY[x.ids[x.lvl]].n).join("، ")}.`;
      }
    }
    sl.sort((a, b) => SLOT_ORDER[a.s.k] - SLOT_ORDER[b.s.k]);
    const lines = sl.map((x) => ({ k: x.s.k, g: x.s.g, id: x.ids[x.lvl], q: x.q, why: x.s.why(c), n: x.ids.length, lvl: x.lvl }));
    const total = lines.reduce((a, l) => a + BY[l.id].p * l.q, 0);
    return { c, cfg, lines, total, warn, locks };
  }
  const plForm = $("#plForm"), plOut = $("#plOut"), plB = $("#plB"), plOpen = $("#plOpen");
  const st = { N: 6, dur: 1, season: "winter", style: "family" };
  const rangeFill = () => plB.style.setProperty("--p", `${((plB.value - plB.min) / (plB.max - plB.min)) * 100}%`);
  const syncInputs = () => { $("#plN").textContent = st.N; $("#plBv").textContent = plOpen.checked ? "بدون حد" : `${plB.value} ر.س`; plB.disabled = plOpen.checked; rangeFill(); };
  syncInputs();
  $$(".chips[data-group] .chip", plForm).forEach((x) => x.setAttribute("aria-pressed", String(x.classList.contains("on"))));
  let planned = false, lastPlan = null, running = false, planT = 0;
  const cfgNow = () => ({ N: st.N, nights: st.dur, season: st.season, style: st.style, B: +plB.value, open: plOpen.checked });
  const queuePlan = () => { if (!planned) return; clearTimeout(planT); planT = setTimeout(() => runPlan(false), 240); };
  plForm.addEventListener("input", () => { syncInputs(); queuePlan(); });
  plForm.addEventListener("click", (e) => {
    const s = e.target.closest("[data-step]");
    if (s) { st.N = clamp(2, 30, st.N + +s.dataset.step); syncInputs(); queuePlan(); return; }
    const c = e.target.closest(".chips[data-group] .chip");
    if (c) {
      const g = c.parentElement.dataset.group;
      $$(".chip", c.parentElement).forEach((x) => { x.classList.toggle("on", x === c); x.setAttribute("aria-pressed", String(x === c)); });
      st[g] = g === "dur" ? +c.dataset.v : c.dataset.v;
      queuePlan();
    }
  });
  plForm.addEventListener("submit", (e) => { e.preventDefault(); runPlan(true); });
  async function runPlan(think) {
    if (running) return;
    running = true; planned = true;
    const cfg = cfgNow();
    if (think) {
      const n = SLOTS.filter((s) => s.on({ ...cfg, days: Math.max(1, cfg.nights), ses: cfg.nights + 1 })).length;
      plOut.innerHTML = `<div class="think"><p><i></i>يقرأ ${ITEMS.length} منتج من كتالوج ديوان البر بأسعارها…</p><p><i></i>يحدد ${cn(n, "q")} تحتاجها طلعة «${STY[cfg.style]}» ${DUR[cfg.nights]} في ${SEA[cfg.season]}…</p><p><i></i>يحسب الكميات لـ ${ppl(cfg.N)} ويوزّع ${cfg.open ? "بدون حد للميزانية" : money(cfg.B)}…</p></div>`;
      for (const p of $$(".think p", plOut)) { p.classList.add("on"); await wait(360); }
    }
    lastPlan = plan(cfg);
    renderPlan(lastPlan, think);
    running = false;
  }
  const planMsg = (P) => {
    const c = P.c;
    const L = ["السلام عليكم ديوان البر،", `أبغى أجهّز كشتة: ${ppl(c.N)} · ${DUR[c.nights]} · ${SEA[c.season]} · ${STY[c.style]}`, ""];
    P.lines.forEach((l) => { const it = BY[l.id]; L.push(`• ${l.q} × ${label(it)} = ${num(it.p * l.q)} ر.س`); });
    L.push("", `الإجمالي حسب أسعار المتجر: ${num(P.total)} ر.س`, `وأبغى أستخدم كود الخصم ${D.code}.`, "تأكدون لي التوفر؟");
    return L.join("\n");
  };
  function renderPlan(P, anim) {
    const c = P.c;
    const pcs = P.lines.reduce((a, l) => a + l.q, 0);
    const msg = planMsg(P);
    const groups = {};
    P.lines.forEach((l) => (groups[l.g] ||= []).push(l));
    const gHTML = Object.keys(PG).filter((g) => groups[g]).map((g) => `<div class="pr-g"><h4>${PG[g]}</h4>${groups[g].map((l) => {
      const it = BY[l.id];
      return `<div class="pr-line"><button type="button" class="th press" data-open="${it.f}" data-pick="${it.id}" aria-label="تفاصيل ${esc(it.n)}">${it.img ? `<img src="${imgURL(it)}" alt="" loading="lazy" width="400" height="400">` : fallback(it)}</button>
        <div class="tx"><h5>${esc(it.n)}${it.m ? `<small>${esc(it.m)}</small>` : ""}</h5><p>${esc(l.why)}</p>${l.n > 1 ? `<button type="button" class="swap press" data-swap="${l.k}" aria-label="بدّل ${esc(it.n)}"><svg><use href="#i-swap"/></svg>بدّل (${l.lvl + 1}/${l.n})</button>` : ""}</div>
        <div class="pe"><b>${money(it.p * l.q)}</b><small>${l.q} × ${num(it.p)}</small></div></div>`;
    }).join("")}</div>`).join("");
    plOut.innerHTML = `<div class="pr">
      <div class="pr-head"><h3>كشتة ${ppl(c.N)}، ${DUR[c.nights]}<small>${SEA[c.season]} · ${STY[c.style]} · ${P.cfg.open ? "بدون حد للميزانية" : `الميزانية ${money(P.cfg.B)}`}</small></h3>
        <div class="pr-kpis"><div><b data-n="${num(P.total)}">${num(P.total)}</b><span>الإجمالي ر.س</span></div><div><b data-n="${num(P.total / c.N)}">${num(P.total / c.N)}</b><span>للشخص ر.س</span></div><div class="k-code"><b data-n="${num(P.total * (1 - D.pct / 100))}">${num(P.total * (1 - D.pct / 100))}</b><span>بكود ${D.code} (تقديري)</span></div></div></div>
      ${P.warn ? `<p class="pr-warn">${esc(P.warn)}</p>` : ""}
      <div class="pr-groups">${gHTML}</div>
      <div class="pr-grid">
        ${previewHTML(msg, `هلا والله! وصلتنا قائمة الكشتة (${cn(pcs, "q")})، نتأكد من التوفر ونرد عليك بالإجمالي النهائي.`)}
        <div><p class="pr-note">الكميات تقديرية بقواعد بسيطة (مثلاً فرشة لكل 4، وكيس حطب لكل جلسة نار)، والأسعار من المتجر وقت إعداد النموذج. اضغط «بدّل» لأي قطعة تبي غيرها، أو صورة القطعة لتفاصيلها.</p>
        <div class="pr-act">
          <a class="btn btn-wa press" href="${waLink(msg)}" target="_blank" rel="noopener" data-wa><svg><use href="#i-wa"/></svg><span>أرسلها على واتساب</span></a>
          <button class="btn btn-o press" type="button" data-pl-add><svg><use href="#i-bag"/></svg><span>أضف القائمة للسلة</span></button>
          <button class="btn btn-g press" type="button" data-pl-copy><svg><use href="#i-copy"/></svg><span>انسخ الرسالة</span></button>
        </div></div>
      </div></div>`;
    plOut._msg = msg;
    if (motion && anim) {
      gsap.fromTo($$(".pr-head, .pr-line, .pr-grid > *", plOut), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.035, ease: "power3.out" });
      $$(".pr-kpis b", plOut).forEach((b) => { const to = +b.dataset.n; const o = { v: 0 }; gsap.to(o, { v: to, duration: 0.9, ease: "power2.out", onUpdate: () => { b.textContent = num(o.v); }, onComplete: () => { b.textContent = num(to); } }); });
    }
  }
  plOut.addEventListener("click", (e) => {
    if (!lastPlan) return;
    const sw = e.target.closest("[data-swap]");
    if (sw) {
      const k = sw.dataset.swap;
      const line = lastPlan.lines.find((l) => l.k === k);
      const locks = { ...lastPlan.locks, [k]: (line.lvl + 1) % line.n };
      Object.assign(locks, Object.fromEntries(lastPlan.lines.filter((l) => l.k !== k).map((l) => [l.k, l.lvl])));
      lastPlan = plan(lastPlan.cfg, locks);
      renderPlan(lastPlan, false);
      const nb = $(`[data-swap="${k}"]`, plOut);
      if (nb) { nb.focus({ preventScroll: true }); if (motion) gsap.fromTo(nb.closest(".pr-line"), { backgroundColor: "rgba(201,154,68,0.25)" }, { backgroundColor: "rgba(255,253,249,1)", duration: 0.9 }); }
      return;
    }
    if (e.target.closest("[data-pl-add]")) { lastPlan.lines.forEach((l) => addLine(l.id, l.q, false)); paintCart(true); toast(`أضفنا قائمة الكشتة للسلة: ${cn(lastPlan.lines.reduce((a, l) => a + l.q, 0), "q")}`); return; }
    if (e.target.closest("[data-pl-copy]")) copyText(plOut._msg || "");
  });
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => { if (es.some((x) => x.isIntersecting)) { io.disconnect(); if (!planned) runPlan(true); } }, { rootMargin: "0px 0px -35% 0px" });
    io.observe(plOut);
  }

  /* =========================================================
     6. catalogue — rail, search, offers, names toggle
     ========================================================= */
  const rail = $("#rail"), grid = $("#grid"), more = $("#more"), res = $("#res"), qIn = $("#q"), fOffer = $("#fOffer");
  const sh = { cat: "all", offer: false, q: "", raw: false, shown: 24 };
  const PAGE = 24;
  $("#offN").textContent = ITEMS.filter((i) => i.off).length;
  rail.innerHTML = `<button type="button" class="rail-all on" data-cat="all" aria-pressed="true">الكل<small>${ITEMS.length}</small></button>` + D.groups.map((g) => `<div class="rg"><h5>${g.n}</h5>${g.cats.map((c) => `<button type="button" data-cat="${c}" aria-pressed="false">${CAT[c]}<small>${catCount[c] || 0}</small></button>`).join("")}</div>`).join("");
  const cardHTML = (unit, raw) => {
    // unit = family (clean view) or a single product (raw view)
    const f = raw ? null : unit;
    const it = raw ? unit : unit.pic;
    const name = raw ? unit.r : unit.n;
    const opts = f ? f.items.length : 1;
    const so = raw ? unit.so : f.so;
    const off = raw ? unit.off : f.off;
    const fid = raw ? unit.f : f.id;
    const pick = raw ? ` data-pick="${unit.id}"` : "";
    const price = raw ? `${num(unit.p)}<small>ر.س</small>` : f.min !== f.max && opts > 1 ? `<span class="from">من</span>${num(f.min)}<small>ر.س</small>` : `${num(f.min)}<small>ر.س</small>`;
    const vars = f && opts > 1 ? `<div class="vars">${f.items.filter((v) => v.img && v.id !== it.id).slice(0, 3).map((v) => `<i style="background-image:url('${imgURL(v)}')"></i>`).join("")}<em>${opts}</em></div>` : "";
    const sub = raw ? (unit.m ? "" : "") : f.lead.m && opts === 1 ? `موديل ${esc(f.lead.m)}` : opts > 1 ? `${cn(opts, "o")}${f.items.some((v) => v.m) ? " بموديلات مختلفة" : ""}` : CAT[f.c];
    return `<article class="card">
      <button class="card-hit" type="button" data-open="${fid}"${pick} aria-label="${esc(name)}، ${raw ? num(unit.p) : num(f.min)} ريال${opts > 1 ? `، ${cn(opts, "o")}` : ""}"></button>
      <div class="well">${it.img ? `<img src="${imgURL(it)}" alt="${esc(name)}" loading="lazy" decoding="async" width="400" height="400">` : fallback(it)}
        <div class="badges">${off ? '<span class="bd off">عرض الشهر</span>' : ""}${so ? '<span class="bd so">نفدت الكمية</span>' : ""}</div>${vars}</div>
      <div class="meta"><h3>${esc(name)}</h3>${sub ? `<span class="mc">${sub}</span>` : ""}
        <div class="row"><span class="price">${price}</span><button class="add press" type="button" ${raw ? `data-open="${fid}"${pick}` : `data-quick="${fid}"`} ${so ? "disabled" : ""} aria-label="أضف ${esc(name)}"><svg><use href="#i-plus"/></svg></button></div>
      </div></article>`;
  };
  let shopList = [];
  const CAT_RANK = Object.fromEntries(D.groups.flatMap((g) => g.cats).map((c, i) => [c, i]));
  const byCat = (arr) => arr.map((u, i) => [u, i]).sort((a, b) => CAT_RANK[a[0].c] - CAT_RANK[b[0].c] || a[1] - b[1]).map((x) => x[0]);
  // clean view: tree order, then in stock → with photo → higher price (showcase first); raw view keeps store order inside each category
  const byShow = (arr) => arr.map((u, i) => [u, i]).sort((a, b) => CAT_RANK[a[0].c] - CAT_RANK[b[0].c] || (a[0].so - b[0].so) || ((a[0].pic.img ? 0 : 1) - (b[0].pic.img ? 0 : 1)) || (b[0].min - a[0].min) || a[1] - b[1]).map((x) => x[0]);
  const FAMS_ORD = byShow(FAMS), ITEMS_ORD = byCat(ITEMS);
  const filterShop = () => {
    const raw = sh.raw;
    let list;
    if (sh.q) {
      const fams = searchFams(sh.q);
      list = raw ? fams.flatMap((f) => f.items) : fams;
    } else list = raw ? ITEMS_ORD : FAMS_ORD;
    if (sh.cat !== "all") list = list.filter((u) => u.c === sh.cat);
    if (sh.offer) list = list.filter((u) => u.off);
    return list;
  };
  const paintShop = (anim) => {
    shopList = filterShop();
    const show = shopList.slice(0, sh.shown);
    grid.classList.toggle("raw-on", sh.raw);
    grid.innerHTML = show.length ? show.map((u) => cardHTML(u, sh.raw)).join("") : `<p class="empty">ما لقينا منتج بهذا البحث. جرّب كلمة ثانية مثل «شاهي» أو «دافور».</p>`;
    more.hidden = shopList.length <= sh.shown;
    more.textContent = `عرض المزيد (${shopList.length - sh.shown})`;
    const nProd = sh.raw ? shopList.length : shopList.reduce((a, f) => a + f.items.length, 0);
    const where = sh.cat === "all" ? "كل الأقسام" : CAT[sh.cat];
    res.innerHTML = sh.raw
      ? `${cn(shopList.length, "p", 1)} بأسمائها كما في المتجر اليوم، كل خيار منتج منفصل · ${where}`
      : `${cn(nProd, "p", 1)} في ${cn(shopList.length, "c", 1)} بعد دمج المتطابق · ${where}${sh.offer ? " · عروض الشهر" : ""}${sh.q ? ` · بحث «${esc(sh.q)}»` : ""}`;
    if (motion && anim) gsap.fromTo($$(".card", grid).slice(0, 12), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.45, stagger: 0.03, ease: "power3.out", overwrite: true });
    if (motion) ScrollTrigger.refresh();
  };
  paintShop(false);
  rail.addEventListener("click", (e) => {
    const b = e.target.closest("[data-cat]");
    if (!b) return;
    $$("[data-cat]", rail).forEach((x) => { const on = x === b; x.classList.toggle("on", on); x.setAttribute("aria-pressed", String(on)); });
    sh.cat = b.dataset.cat; sh.shown = PAGE;
    paintShop(true);
    if (innerWidth < 1024) b.scrollIntoView({ inline: "center", block: "nearest", behavior: reduce ? "auto" : "smooth" });
  });
  fOffer.addEventListener("click", () => { sh.offer = !sh.offer; fOffer.setAttribute("aria-pressed", String(sh.offer)); sh.shown = PAGE; paintShop(true); });
  $$(".names-tg [data-names]").forEach((b) => b.addEventListener("click", () => {
    sh.raw = b.dataset.names === "raw";
    $$(".names-tg [data-names]").forEach((x) => { const on = x === b; x.classList.toggle("on", on); x.setAttribute("aria-pressed", String(on)); });
    sh.shown = PAGE;
    paintShop(true);
  }));
  let qT = 0;
  qIn.addEventListener("input", () => { clearTimeout(qT); qT = setTimeout(() => { sh.q = qIn.value.trim(); sh.shown = PAGE; paintShop(false); }, 160); });
  more.addEventListener("click", () => { sh.shown += PAGE; paintShop(false); });

  /* =========================================================
     7. WhatsApp sales agent — example replies from the catalogue
     ========================================================= */
  const chat = $("#chat"), chatChips = $("#chatChips"), chatForm = $("#chatForm"), chatQ = $("#chatQ");
  const CHIPS = ["عندكم حطب؟", "ترمس شاهي 1 لتر", "وش أرخص موقد؟", "كم سعر كرسي السدو؟", "كود الخصم؟", "أبغى أطلب جملة", "تشحنون لمدينتي؟"];
  chatChips.innerHTML = CHIPS.map((c) => `<button type="button" class="chip press" data-ask="${esc(c)}">${esc(c)}</button>`).join("");
  const bub = (cls, html, tag) => { const d = document.createElement("div"); d.className = `bub ${cls}`; d.innerHTML = (tag ? `<span class="bub-tag">${tag}</span>` : "") + html; chat.appendChild(d); chat.scrollTop = chat.scrollHeight; return d; };
  const famRow = (f) => {
    const it = f.pic;
    const pr = f.items.length > 1 && f.min !== f.max ? `${cn(f.items.length, "o")}، من ${num(f.min)} إلى ${num(f.max)} ر.س` : `${num(f.min)} ر.س${f.off ? " · عرض الشهر" : ""}`;
    return `<span class="ag-it">${thumb(it)}<span><b>${esc(f.n)}</b><small>${pr}${f.so ? " · نفدت الكمية" : ""}</small></span><button type="button" class="add press" data-quick="${f.id}" ${f.so ? "disabled" : ""} aria-label="أضف ${esc(f.n)}"><svg><use href="#i-plus"/></svg></button></span>`;
  };
  const answer = (q) => {
    const n = norm(q);
    if (/(كود|خصم|كوبون|تخفيض)/.test(n)) return `كود الخصم <b>${D.code}</b> بنسبة ${D.pct}٪ لجميع العملاء.`;
    if (/(جمل|بالجمله|كميات|كميه كبيره|مؤسس|شرك)/.test(n)) return `لطلبات الجملة نحوّلك لفريق المبيعات على واتساب، ونرسل لهم طلبك جاهز.<span class="bl"><a href="${waLink("السلام عليكم ديوان البر، عندي طلب جملة.")}" target="_blank" rel="noopener">افتح واتساب الجملة</a></span>`;
    if (/(شحن|توصيل|توصلون|تشحنون|مدينت|مدن|مناطق)/.test(n)) return "نشحن لجميع مدن ومناطق المملكة.";
    if (/(استرجاع|استرجع|استبدال|استبدل|ترجيع|ارجاع)/.test(n)) return "الاستبدال والإسترجاع وفق سياسة الاستبدال والإسترجاع في المتجر.";
    if (/(اصلي|تقليد|مضمون)/.test(n)) return "المنتجات أصلية ومطابقة للوصف.";
    if (/(تالف|خربان|مكسور|عطلان)/.test(n)) return "نعتذر لك! أرسل لنا صور المنتج هنا ونتابع معك.";
    const cheap = /(ارخص|رخيص)/.test(n), dear = /(اغلي|افخم|افضل|احسن)/.test(n);
    let fams = searchFams(q);
    if (!fams.length) {
      if (/(كشته|رحله|طلعه|تخييم|تجهيز|كشتات|بر)/.test(n)) return `أقدر أجهّز لك قائمة كاملة: كم شخص وكم ليلة؟ جرّب <a href="#planner"><b>مجهّز الكشتة</b></a> في الصفحة.`;
      if (/^(السلام|سلام)/.test(n)) return "وعليكم السلام، حياك الله! وش تحتاج لطلعتك؟";
      if (/^(هلا|مرحبا|اهلا|صباح|مساء|هاي)/.test(n)) return "هلا وغلا، حياك الله! وش تحتاج لطلعتك؟";
      return `ما لقيت منتج بهالاسم. تبي أحوّلك لموظف؟<span class="bl"><a href="${waLink("السلام عليكم ديوان البر، عندي استفسار: " + q)}" target="_blank" rel="noopener">كلّم ديوان البر على واتساب</a></span>`;
    }
    const live = fams.filter((f) => !f.so);
    if (live.length) fams = live;
    if (cheap || dear) {
      // compare like with like: prefer products whose own name carries the word (a «دافور» query should not answer with a gas can)
      const toks = tokens(q), named = fams.filter((f) => toks.every((t) => variants(t).some((v) => f.txtN.includes(v))));
      if (named.length) fams = named;
      // …and among those, the ones that ARE the thing (name starts with it) over accessories for it («وصلة دافور»)
      const head = fams.filter((f) => toks.some((t) => variants(t).some((v) => f.txtN.startsWith(v))));
      if (head.length) fams = head;
      fams = fams.slice().sort(cheap ? (a, b) => a.min - b.min : (a, b) => b.max - a.max);
    }
    const top = fams.slice(0, 3);
    const nProd = fams.reduce((a, f) => a + f.items.length, 0);
    const head = cheap ? `أرخص خيار عندنا: <b>${esc(top[0].n)}</b> بـ ${num(top[0].min)} ر.س.` : dear ? `أعلى خيار عندنا: <b>${esc(top[0].n)}</b> بـ ${num(top[0].max)} ر.س.` : `إيه متوفر! لقيت لك ${cn(nProd, "p")}${fams.length > 3 ? "، أبرزها" : ""}:`;
    return `${head}<span class="ag-items">${top.map(famRow).join("")}</span>${fams.length > 3 ? `<span class="bl"><button type="button" data-more-q="${esc(q)}">شوف الكل في المنتجات</button></span>` : ""}`;
  };
  let chatBusy = false;
  const ask = async (q) => {
    q = q.trim();
    if (!q || chatBusy) return;
    chatBusy = true;
    bub("me", esc(q));
    const ty = document.createElement("div");
    ty.className = "typing"; ty.innerHTML = "<i></i><i></i><i></i>";
    chat.appendChild(ty); chat.scrollTop = chat.scrollHeight;
    await wait(650);
    ty.remove();
    bub("bot", answer(q), "مثال للرد التلقائي");
    chatBusy = false;
  };
  bub("bot", "هلا وغلا في ديوان البر! اسألني عن أي منتج أو سعر، أو قل لي وش تحتاج للكشتة.", "مثال للرد التلقائي");
  if ("IntersectionObserver" in window) {
    const io2 = new IntersectionObserver((es) => { if (es.some((x) => x.isIntersecting)) { io2.disconnect(); if (chat.children.length < 2) setTimeout(() => ask(CHIPS[0]), 500); } }, { rootMargin: "0px 0px -30% 0px" });
    io2.observe(chat);
  }
  chatChips.addEventListener("click", (e) => { const b = e.target.closest("[data-ask]"); if (b) ask(b.dataset.ask); });
  chatForm.addEventListener("submit", (e) => { e.preventDefault(); const v = chatQ.value; chatQ.value = ""; ask(v); });
  chat.addEventListener("click", (e) => {
    const m = e.target.closest("[data-more-q]");
    if (m) { qIn.value = tokens(m.dataset.moreQ).join(" "); sh.q = qIn.value; sh.cat = "all"; sh.shown = PAGE; $$("[data-cat]", rail).forEach((x) => { const on = x.dataset.cat === "all"; x.classList.toggle("on", on); x.setAttribute("aria-pressed", String(on)); }); paintShop(false); goTo($("#shop")); }
  });

  /* =========================================================
     motion: word reveals, fades, count-ups, magnetic buttons, press-squish, cursor / finger light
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
  if (motion) {
    splitWords($(".h1"));
    const tl = gsap.timeline({ delay: 0.15 });
    tl.from(".h1 .l1 .w", { yPercent: 60, opacity: 0, duration: 0.8, stagger: 0.08, ease: "power3.out" })
      .from(".h1 .l2 .w", { yPercent: 40, scale: 0.94, opacity: 0, duration: 0.9, ease: "back.out(1.5)" }, "-=0.5")
      .from(".hero .eyebrow, .hero .lede, .hero .ctas, .hero .hint", { y: 18, opacity: 0, duration: 0.6, stagger: 0.08, ease: "power3.out" }, "-=0.5");
    $$(".rv-w").forEach((el) => {
      splitWords(el);
      gsap.from($$(".w", el), { yPercent: 55, opacity: 0, duration: 0.75, stagger: 0.05, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 88%", once: true } });
    });
    $$(".rv").forEach((el) => gsap.to(el, { opacity: 1, y: 0, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 92%", once: true } }));
    $$(".cnt").forEach((b) => {
      const to = +b.dataset.to, o = { v: 0 };
      b.textContent = "0";
      ScrollTrigger.create({ trigger: b, start: "top 92%", once: true, onEnter: () => gsap.to(o, { v: to, duration: 1.4, ease: "power2.out", onUpdate: () => { b.textContent = String(Math.round(o.v)); } }) });
    });
    gsap.fromTo(".mq", { rotate: isPort() ? -2.2 : -1.4 }, { rotate: 0, ease: "none", scrollTrigger: { trigger: ".mq", start: "top bottom", end: "bottom 40%", scrub: true } });
    gsap.fromTo(".phone", { rotate: -4, y: 40 }, { rotate: 0, y: 0, ease: "none", scrollTrigger: { trigger: "#agent", start: "top bottom", end: "center center", scrub: true } });
  } else {
    $$(".rv").forEach((el) => { el.style.opacity = 1; el.style.transform = "none"; });
  }
  if (motion && fine) {
    $$(".mag").forEach((el) => {
      const qx = gsap.quickTo(el, "x", { duration: 0.45, ease: "power3.out" }), qy = gsap.quickTo(el, "y", { duration: 0.45, ease: "power3.out" });
      el.addEventListener("pointermove", (e) => { const r = el.getBoundingClientRect(); qx((e.clientX - (r.left + r.width / 2)) * 0.28); qy((e.clientY - (r.top + r.height / 2)) * 0.38); });
      el.addEventListener("pointerleave", () => { gsap.to(el, { x: 0, y: 0, duration: 0.8, ease: "elastic.out(1, 0.35)" }); });
    });
  }
  if (motion) {
    document.addEventListener("pointerdown", (e) => {
      const el = e.target.closest(".press, .btn, .chip, .card-hit");
      if (!el) return;
      const t = el.classList.contains("card-hit") ? el.closest(".card") : el;
      gsap.to(t, { scale: 0.94, duration: 0.12, ease: "power2.out", overwrite: "auto" });
      const up = () => { gsap.to(t, { scale: 1, duration: 0.6, ease: "elastic.out(1, 0.4)", overwrite: "auto" }); removeEventListener("pointerup", up); removeEventListener("pointercancel", up); };
      addEventListener("pointerup", up); addEventListener("pointercancel", up);
    }, { passive: true });
    const glow = $("#glow");
    const gx = gsap.quickTo(glow, "x", { duration: 0.55, ease: "power3.out" }), gy = gsap.quickTo(glow, "y", { duration: 0.55, ease: "power3.out" });
    let hideT = 0;
    document.addEventListener("pointermove", (e) => {
      if (e.pointerType === "mouse") { glow.classList.remove("touch"); glow.classList.add("on"); gx(e.clientX); gy(e.clientY); }
      else if (glow.classList.contains("on")) { gx(e.clientX); gy(e.clientY); }
    }, { passive: true });
    document.addEventListener("pointerdown", (e) => { if (e.pointerType === "mouse") return; glow.classList.add("touch"); gsap.set(glow, { x: e.clientX, y: e.clientY }); glow.classList.add("on"); clearTimeout(hideT); }, { passive: true });
    const off = (e) => { if (e.pointerType !== "mouse") { clearTimeout(hideT); hideT = setTimeout(() => glow.classList.remove("on"), 420); } };
    document.addEventListener("pointerup", off, { passive: true });
    document.addEventListener("pointercancel", off, { passive: true });
    document.addEventListener("mouseleave", () => glow.classList.remove("on"));
  }

  if (motion) addEventListener("load", () => ScrollTrigger.refresh());
  window.__diwan = { plan, searchFams, cart, seq, addLine, openSheet, runPlan, KIT, KIT_TOTAL, FAMS, ITEMS, ask, answer, get lastPlan() { return lastPlan; }, get V() { return V; } };
})();
