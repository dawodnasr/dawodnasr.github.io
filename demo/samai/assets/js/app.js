/* عيادات سماي — v5 «من أول سؤال إلى أن تتعافى»
   GSAP 3.13 + ScrollTrigger + Lenis. Arabic is animated by words or lines only, never letters.
   «اسأل سماي» runs entirely on the device: no network calls, nothing stored or sent. */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const WA = "966533669770";
  const IG = "https://www.instagram.com";
  const MAPS = "https://www.google.com/maps/search/?api=1&query=%D8%B9%D9%8A%D8%A7%D8%AF%D8%A7%D8%AA+%D8%B3%D9%85%D8%A7%D9%8A";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const hasGsap = !!(window.gsap && window.ScrollTrigger);
  const motion = hasGsap && !reduce;
  const isMobile = () => innerWidth < 761;
  const V = "?v=2";
  root.classList.toggle("motion", motion);
  if (!motion) root.classList.add("no-anim");
  if (motion) gsap.registerPlugin(ScrollTrigger);

  /* ---------- clinic data (specialties + team as published on samaiclinic.com) ---------- */
  const SPECS = [
    { k: "plastic", n: "الجراحة التجميلية والترميمية", d: "عمليات تجميلية وترميمية، ومنها نحت الجسم والثدي." },
    { k: "face", n: "تجميل الأنف والوجه والجفون", d: "تجميل الأنف والوجه، والجفون ورفع الحواجب." },
    { k: "jaw", n: "جراحة الوجه والفكين", d: "تقييم وعمليات الفكين والمفصل الفكي الصدغي، مع تخطيط رقمي ثلاثي الأبعاد." },
    { k: "fem", n: "جراحة التجميل النسائي", d: "جراحات تجميل وترميم الحوض والمنطقة الحساسة، بخصوصية تامة." },
    { k: "lymph", n: "جراحة الوذمة اللمفية والوذمة الدهنية", d: "توصيل الأوعية اللمفية، ونقل العقد اللمفية، وشفط الدهون للوذمة الدهنية." },
    { k: "derma", n: "الأمراض الجلدية", d: "تشخيص وعلاج مشاكل البشرة والجلد." },
    { k: "nonsurg", n: "الإجراءات غير الجراحية", d: "حقن وتقنيات للوجه والجسم بدون جراحة، يحدد الطبيب ملاءمتها بعد التقييم." },
    { k: "recovery", n: "التعافي والعلاج الطبيعي", d: "متابعة بعد العمليات، وتصريف لمفاوي يدوي، وتأهيل للوذمة اللمفية." },
  ];
  const T_PL = "استشاري جراحة التجميل والترميم", T_FN = "استشاري جراحة الوجه والأنف", T_JW = "استشاري جراحة الوجه والفكين", T_LY = "استشاري جراحة التجميل والترميم والوذمة اللمفية والدهنية", T_PT = "أخصائي أول علاج طبيعي وتصريف لمفاوي";
  // [specialty, name, title, photo slug or ""]
  const TEAM = [
    ["plastic", "د. عبدالرحمن المحيسن", T_PL, "abdulrahman-almuhaisen"], ["plastic", "د. عبدالرحمن الصحبي", T_PL, "abdulrahman-alsahbi"], ["plastic", "د. عبدالعزيز الهندي", T_PL, "abdulaziz-alhindi"],
    ["plastic", "د. تركي الحسن", "استشاري جراحة التجميل", "turki-alhassan"], ["plastic", "د. تغريد الحمصي", T_PL, "taghreed-alhomsi"], ["plastic", "د. أحمد السعيد", T_PL, "ahmed-alsaeed"], ["plastic", "د. أحمد الشمري", T_PL, "ahmed-alshammari"],
    ["face", "د. حمد السليمان", "استشاري طب وجراحة العيون وتجميل وترميم الجفون", "hamad-alsulaiman"], ["face", "د. زياد الراجحي", T_FN, "ziad-alrajhi"], ["face", "د. فيصل صائغ", T_FN, "faisal-saegh"], ["face", "د. زياد عبدالجبار", T_FN, "ziad-abduljabbar"], ["face", "د. ياسر الكبيسي", T_FN, ""],
    ["jaw", "د. سعد الهاجري", T_JW, "saad-alhajri"], ["jaw", "د. ناصر العسيري", T_JW, "nasser-alasiri"], ["jaw", "د. فالح الشهراني", T_JW, "falih-alshahrani"], ["jaw", "د. مشاعل السويدان", T_JW, "mashael-alsuwaidan"],
    ["fem", "د. محمد العسيري", "استشاري جراحة الحوض الترميمية والتجميلية والتجميل النسائي", "mohammed-alasiri"], ["fem", "د. حازم منديل", "جراحة التجميل النسائي", ""],
    ["lymph", "د. فراس الشومر", T_LY, "firas-alshoumar"], ["lymph", "د. سهام العرفج", T_LY, "siham-alarfaj"],
    ["derma", "د. أحمد الرميح", "استشاري الأمراض الجلدية", ""],
    ["recovery", "أ. سمية المدني", T_PT, "sumaya-almadani"], ["recovery", "أ. رنيم الطلال", T_PT, "raneem-altalal"],
  ].map(([s, n, t, p], i) => ({ id: "d" + i, s, n, t, p }));
  const specOf = (k) => SPECS.find((x) => x.k === k);
  const docByName = (n) => TEAM.find((d) => d.n === n);

  /* reels: the clinic's own educational videos (titles/captions lightly edited from their posts) */
  const REELS = [
    { code: "DhNepK_BHwT", t: "الانتفاخات والهالات… إبر ولا جراحة؟", doc: "د. حمد السليمان", role: "استشاري جراحة تجميل العيون", cap: "تحت عيونك هالات وما تدرين وش الحل المناسب لك؟\nد. حمد السليمان، استشاري جراحة تجميل العيون، يجاوبك في هذا الفيديو." },
    { code: "DhN7QhXBnGp", t: "التورّم اللي فيك… وذمة لمفاوية؟", doc: "د. سهام العرفج", role: "استشاري جراحة تجميل وترميم الوذمة الدهنية واللمفية", cap: "تورّم ما تعرف سببه؟ لا تحتار فيه لحالك.\nشوف الفيديو، وأرسله لشخص يهمّك." },
    { code: "DhPwAshBY6f", t: "تجميل الأنف… يأثّر على التنفس؟", doc: "د. زياد عبدالجبار", role: "استشاري جراحة الوجه والأنف", cap: "د. زياد عبدالجبار يجاوب: هل تجميل الأنف يأثّر على التنفس؟" },
    { code: "DhA57ihtdQ3", t: "تطلبين إجراء ما تحتاجينه؟", doc: "د. سعد الهاجري", role: "استشاري جراحة الوجه والفكين", cap: "مو كل إجراء تطلبينه يناسبك.\nوش يقول د. سعد الهاجري للمراجِعة اللي ما تحتاج العملية؟" },
    { code: "DhC7LP6ucp5", t: "جلسات بعد العملية… تفرق؟", doc: "أ. رنيم الطلال", role: "أخصائي أول علاج طبيعي وتصريف لمفاوي", cap: "جلسات العلاج الطبيعي والتصريف اللمفاوي بعد العملية: متى تُطلب، ولماذا يقرّرها طبيبك بحسب حالتك؟\nتجاوب أ. رنيم الطلال." },
    { code: "DhLLNdMp43j", t: "تعرّفوا على د. أحمد الشمري", doc: "د. أحمد الشمري", role: "استشاري جراحة التجميل والترميم", cap: "حاصل على البورد السعودي في جراحة التجميل والترميم، وعضو الجمعية الملكية لجراحي التجميل في أستراليا وبريطانيا.\n«رضى الشخص عن النتيجة الواقعية أهم عندي من الصور اللي تنعرض.»" },
  ];

  /* ---------- helpers ---------- */
  const AR = "٠١٢٣٤٥٦٧٨٩";
  const ar = (v) => String(v).replace(/\d/g, (d) => AR[d]).replace(/\./g, "٫");
  const en = (v) => String(v).replace(/[٠-٩]/g, (d) => AR.indexOf(d)).replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const sleep = (ms) => new Promise((r) => setTimeout(r, reduce ? Math.min(ms, 40) : ms));
  const clamp = (a, b, v) => Math.min(b, Math.max(a, v));
  const ARROW = '<svg class="ic" aria-hidden="true"><use href="#i-arrow"/></svg>';
  const MARK = '<svg viewBox="0 0 62 14" aria-hidden="true"><use href="#mark"/></svg>';
  const ICON = (id) => `<svg class="ic" aria-hidden="true"><use href="#${id}"/></svg>`;
  const initials = (n) => n.replace(/^(د|أ)\.\s*/, "").split(/\s+/).map((w) => w.replace(/^ال/, "")[0]).slice(0, 2).join(" ");
  const avatar = (d, cls = "") => d.p
    ? `<img class="${cls}" src="assets/img/doctors/av/${d.p}.webp${V}" width="176" height="176" alt="" loading="lazy">`
    : `<span class="mono ${cls}">${initials(d.n)}</span>`;
  const pad2 = (i) => ar(String(i).padStart(2, "0"));

  const riyadh = () => {
    const parts = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Riyadh", weekday: "short", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", hour12: false }).formatToParts(new Date());
    const g = (t) => (parts.find((p) => p.type === t) || {}).value;
    const WD = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    return { wd: WD[g("weekday")], y: +g("year"), mo: +g("month"), d: +g("day"), h: +g("hour") % 24, m: +g("minute") };
  };
  const openState = () => {
    const n = riyadh();
    const isOpen = n.wd !== 5 && n.h >= 12 && n.h < 20;
    let long, short;
    if (isOpen) { short = "مفتوح الآن"; long = "مفتوح الآن · حتى ٨ مساءً"; }
    else {
      short = "مغلق الآن";
      if (n.wd === 5) long = "الجمعة إجازة · نفتح السبت ١٢ ظهراً";
      else if (n.h < 12) long = "مغلق الآن · نفتح اليوم ١٢ ظهراً";
      else if (n.wd === 4) long = "مغلق الآن · نفتح السبت ١٢ ظهراً";
      else long = "مغلق الآن · نفتح غداً ١٢ ظهراً";
    }
    return { isOpen, short, long };
  };
  const paintOpen = () => {
    const s = openState();
    $$("[data-open-status]").forEach((el) => {
      el.classList.toggle("is-open", s.isOpen);
      const t = el.querySelector("span");
      if (t) t.textContent = el.classList.contains("open-pill") && !el.classList.contains("lg") ? s.short : s.long;
    });
  };
  paintOpen();
  setInterval(paintOpen, 60000);
  $$("[data-team-count]").forEach((el) => { el.textContent = ar(TEAM.length); if (el.dataset.count) el.dataset.count = TEAM.length; });

  /* ---------- render: hero avatars + marquee ---------- */
  const heroAv = $("#heroAvatars");
  ["د. حمد السليمان", "د. سهام العرفج", "د. سعد الهاجري"].forEach((n) => { const d = docByName(n); if (d) heroAv.insertAdjacentHTML("beforeend", avatar(d)); });
  const marq = $("#marq");
  const mHTML = SPECS.map((s, i) => `<span class="${i % 2 ? "o" : ""}">${s.n}</span><svg viewBox="0 0 62 14" aria-hidden="true"><use href="#mark"/></svg>`).join("");
  marq.innerHTML = mHTML + mHTML;

  /* ---------- render: specialties deck ---------- */
  const countLabel = (n, pt) => n === 1 ? (pt ? "أخصائية واحدة" : "طبيب واحد") : n === 2 ? (pt ? "أخصائيتان" : "طبيبان") : `${ar(n)} أطباء`;
  const deck = $("#specDeck"), spxList = $("#spxList");
  deck.innerHTML = SPECS.map((sp, i) => {
    const list = TEAM.filter((d) => d.s === sp.k);
    const meta = list.length
      ? `<span class="av-stack" aria-hidden="true">${list.slice(0, 4).map((d) => avatar(d)).join("")}</span><span>${countLabel(list.length, sp.k === "recovery")}</span>`
      : `<span>يرشّح لك فريق التنسيق الطبيب المناسب</span>`;
    return `<article class="sc" id="sp-${sp.k}" data-i="${i}">
      <img src="assets/img/spec/${sp.k}.webp${V}" width="640" height="794" alt="" loading="${i < 3 ? "eager" : "lazy"}" decoding="async">
      <span class="sc-n" aria-hidden="true">${pad2(i + 1)}</span>
      <div class="sc-body">
        <div class="sc-meta">${meta}</div>
        <h3>${sp.n}</h3><p>${sp.d}</p>
        <div class="sc-acts"><a class="pill pill-light" href="#book" data-book-svc="${sp.k}">احجز في هذا التخصص</a>${list.length ? `<a class="pill pill-glass" href="#doctors" data-doc-filter="${sp.k}">الأطباء</a>` : ""}</div>
      </div></article>`;
  }).join("");
  spxList.innerHTML = SPECS.map((sp, i) => `<li data-i="${i}">${sp.n}</li>`).join("");


  /* ---------- render: doctors directory ---------- */
  const docGrid = $("#docGrid"), docFilter = $("#docFilter");
  const filters = [{ k: "all", n: "الكل", c: TEAM.length }, ...SPECS.map((s) => ({ k: s.k, n: s.n, c: TEAM.filter((d) => d.s === s.k).length })).filter((f) => f.c)];
  docFilter.innerHTML = filters.map((f, i) => `<button type="button" role="tab" aria-selected="${i === 0}" data-f="${f.k}">${f.n}<i>${ar(f.c)}</i></button>`).join("");
  const docPhoto = (d) => {
    if (!d.p) return `<div class="dc-stage"><span class="dc-arch mono-arch"><b>${initials(d.n)}</b>${MARK.replace("<svg", '<svg class="dc-mk"')}</span></div>`;
    if (d.p === "ahmed-alshammari") return `<div class="dc-stage"><span class="dc-arch in"><img src="assets/img/doctors/${d.p}.webp${V}" width="500" height="640" alt="${esc(d.n)}" loading="lazy" draggable="false"></span></div>`;
    return `<div class="dc-stage"><span class="dc-arch">${MARK.replace("<svg", '<svg class="dc-mk"')}</span><img class="dc-cut" src="assets/img/doctors/${d.p}.webp${V}" width="540" height="583" alt="${esc(d.n)}" loading="lazy" draggable="false"></div>`;
  };
  const docPrev = $("#docPrev"), docNext = $("#docNext"), docBar = $("#docProg");
  const docPin = { st: null, dist: () => 0, to: null }; // filled by the pinned scene (desktop)
  const isRTL = () => getComputedStyle(docGrid).direction === "rtl";
  const docStep = () => { const c = $(".dc", docGrid); if (!c) return 300; const w = c.getBoundingClientRect().width + 14; return w * Math.max(1, Math.floor(docGrid.clientWidth / w) - 1); };
  const docSync = () => {
    if (docPin.st) {
      const d = docPin.dist(), p = docPin.st.progress, vis = docGrid.clientWidth / (docGrid.clientWidth + d || 1);
      if (docBar) { docBar.style.width = `${vis * 100}%`; docBar.style.insetInlineStart = `${p * (100 - vis * 100)}%`; }
      if (docPrev) docPrev.disabled = d < 4 || p < 0.005;
      if (docNext) docNext.disabled = d < 4 || p > 0.995;
      return;
    }
    const max = docGrid.scrollWidth - docGrid.clientWidth;
    const pos = Math.abs(docGrid.scrollLeft);
    const vis = docGrid.scrollWidth ? Math.min(1, docGrid.clientWidth / docGrid.scrollWidth) : 1;
    if (docBar) { docBar.style.width = `${vis * 100}%`; docBar.style.insetInlineStart = `${max > 0 ? (pos / max) * (100 - vis * 100) : 0}%`; }
    if (docPrev) docPrev.disabled = pos < 4;
    if (docNext) docNext.disabled = pos > max - 4;
  };
  const docGo = (sgn) => {
    if (docPin.st && docPin.to) { const d = docPin.dist() || 1, st = docPin.st; const p = Math.min(1, Math.max(0, (st.progress * d + sgn * docStep()) / d)); docPin.to(st.start + p * (st.end - st.start)); return; }
    docGrid.scrollBy({ left: sgn * docStep() * (isRTL() ? -1 : 1), behavior: "smooth" });
  };
  if (docPrev) docPrev.addEventListener("click", () => docGo(-1));
  if (docNext) docNext.addEventListener("click", () => docGo(1));
  docGrid.addEventListener("scroll", docSync, { passive: true });
  addEventListener("resize", docSync);
  let drag = null;
  docGrid.addEventListener("pointerdown", (e) => { if (docPin.st || e.pointerType !== "mouse" || e.button !== 0) return; drag = { x: e.clientX, s: docGrid.scrollLeft, moved: false }; });
  addEventListener("pointermove", (e) => { if (!drag) return; const dx = e.clientX - drag.x; if (Math.abs(dx) > 5) { drag.moved = true; docGrid.classList.add("dragging"); } if (drag.moved) docGrid.scrollLeft = drag.s - dx; });
  addEventListener("pointerup", () => {
    if (!drag) return;
    const m = drag.moved; drag = null; docGrid.classList.remove("dragging");
    if (m) { const stop = (ev) => { ev.stopPropagation(); ev.preventDefault(); }; docGrid.addEventListener("click", stop, { capture: true, once: true }); setTimeout(() => docGrid.removeEventListener("click", stop, { capture: true }), 60); }
  });
  const renderDocs = (k) => {
    const list = TEAM.filter((d) => k === "all" || d.s === k);
    docGrid.innerHTML = list.map((d, i) => `<article class="dc" style="animation-delay:${Math.min(i, 8) * 45}ms">
        <span class="dc-sp">${specOf(d.s).n}</span>
        ${docPhoto(d)}
        <div class="dc-info"><h3>${d.n}</h3><p>${d.t}</p></div>
        <button class="dc-book" type="button" data-book-doc="${d.id}"><span>${d.n.startsWith("أ.") ? "احجز مع الأخصائية" : "احجز مع الطبيب"}</span>${ARROW}</button>
      </article>`).join("");
    docGrid.scrollLeft = 0;
    requestAnimationFrame(docSync);
  };
  renderDocs("all");
  const setDocFilter = (k) => {
    $$("button", docFilter).forEach((b) => b.setAttribute("aria-selected", String(b.dataset.f === k)));
    renderDocs(k);
    refreshST();
  };
  docFilter.addEventListener("click", (e) => { const b = e.target.closest("button[data-f]"); if (b) setDocFilter(b.dataset.f); });

  /* ---------- render: reels ---------- */
  const reelsEl = $("#reels");
  reelsEl.innerHTML = REELS.map((r) => {
    const d = docByName(r.doc);
    return `<button class="reel" type="button" data-reel="${r.code}" aria-label="شاهد: ${esc(r.t)} — ${esc(r.doc)}">
      <img src="assets/img/reels/${r.code}.webp${V}" width="360" height="640" alt="" loading="lazy">
      <span class="reel-ig" aria-hidden="true"><svg><use href="#i-ig"/></svg></span>
      <i class="play" aria-hidden="true"><svg><use href="#i-play"/></svg></i>
      <span class="reel-b">${d ? avatar(d) : ""}<span><b>${r.doc}</b><small>${d ? d.t : r.role}</small></span></span>
    </button>`;
  }).join("");

  /* ---------- header + mobile nav ---------- */
  const hdr = $("#hdr");
  const onScrollUI = () => hdr.classList.toggle("scrolled", scrollY > 24);
  addEventListener("scroll", onScrollUI, { passive: true });
  onScrollUI();
  const burger = $(".burger"), mnav = $("#mnav");
  let lenis = null;
  const setMenu = (open) => {
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "إغلاق القائمة" : "فتح القائمة");
    mnav.hidden = !open;
    document.body.style.overflow = open ? "hidden" : "";
    if (lenis) open ? lenis.stop() : lenis.start();
    if (open && motion) gsap.from($$("#mnav nav a, #mnav .pill"), { y: 26, opacity: 0, stagger: 0.04, duration: 0.55, ease: "power3.out", clearProps: "transform,opacity" });
    tuckFab();
  };
  burger.addEventListener("click", () => setMenu(burger.getAttribute("aria-expanded") !== "true"));

  /* ---------- smooth scroll + anchors ---------- */
  if (motion && window.Lenis) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  const hdrH = () => parseFloat(getComputedStyle(root).getPropertyValue("--hdr")) || 64;
  const scrollToY = (y, dur = 1.3) => {
    y = Math.max(0, y);
    if (lenis) lenis.scrollTo(y, { duration: dur, force: true });
    else scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" });
  };
  const docY = (el) => { const sp = el.parentElement && el.parentElement.classList.contains("pin-spacer") ? el.parentElement : el; return sp.getBoundingClientRect().top + scrollY; };
  const goTo = (el, off = -80) => { if (el) scrollToY(docY(el) + off); };
  const goBook = () => { goTo($("#bk"), -84); pulseBook(); };
  let goSpec = (k) => { const c = $("#sp-" + k); if (c) { goTo(c, -110); c.classList.add("flash"); setTimeout(() => c.classList.remove("flash"), 1800); } };
  document.addEventListener("click", (e) => {
    const bd = e.target.closest("[data-book-doc]");
    if (bd) { e.preventDefault(); presetDoctor(bd.dataset.bookDoc); goBook(); return; }
    const a = e.target.closest("a[href^='#']");
    if (!a) return;
    const id = a.getAttribute("href");
    if (id.length < 2) return;
    const el = document.getElementById(id.slice(1));
    if (!el) return;
    e.preventDefault();
    if (!mnav.hidden) setMenu(false);
    if (a.hasAttribute("data-close")) { const d = a.closest("dialog"); if (d) d.close(); }
    if (a.dataset.bookSvc) { presetService(a.dataset.bookSvc); return goBook(); }
    if (a.dataset.docFilter) { setDocFilter(a.dataset.docFilter); setTimeout(() => goTo($("#doctors"), 0), 650); return; }
    if (a.dataset.svc) return goSpec(a.dataset.svc);
    if (id === "#top") return scrollToY(0, 1.6);
    if (id === "#book") return goBook();
    if (id === "#ask") { if (askStart) askStart(); return goTo(el, -hdrH() - 10); }
    if (id === "#specialties" || id === "#journey" || id === "#doctors") return goTo(el, 0);
    goTo(el);
  });
  const pulseBook = () => { if (motion) gsap.fromTo("#bk", { boxShadow: "0 0 0 0 rgba(122,100,182,.5)" }, { boxShadow: "0 0 0 16px rgba(122,100,182,0)", duration: 1.4, delay: .7, ease: "power2.out", clearProps: "boxShadow" }); };
  let stRefresh;
  function refreshST() { if (!motion) return; clearTimeout(stRefresh); stRefresh = setTimeout(() => ScrollTrigger.refresh(), 450); }
  let askStart = null; // set by the guide

  /* ---------- counters ---------- */
  const countUp = (el) => {
    const to = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0);
    const from = el.hasAttribute("data-plain") ? Math.round(to * 0.985) : 0;
    const o = { v: from };
    gsap.to(o, { v: to, duration: 1.8, ease: "power2.out", onUpdate: () => (el.textContent = ar(o.v.toFixed(dec))) });
  };

  /* =========================================================
     BOOKING FLOW (ClinicAI)
     ========================================================= */
  const bk = $("#bk"), panes = $$(".bk-pane"), stepsLi = $$("#bkSteps li");
  const prevB = $("#bkPrev"), nextB = $("#bkNext"), err = $("#bkErr"), bar = $("#bkBar");
  const S = { step: 1, svc: "", svcL: "", doc: "", docL: "", day: null, dayL: "", dayShort: "", slot: "", slotL: "" };
  const svcOpts = $("#svcOpts"), docOpts = $("#docOpts");
  svcOpts.innerHTML = SPECS.map((sp) => `<button type="button" role="radio" aria-checked="false" data-v="${sp.k}"><b>${sp.n}</b></button>`).join("") +
    `<button type="button" role="radio" aria-checked="false" data-v="guide" class="wide"><b>لست متأكداً؟ دع فريق التنسيق يوجّهك</b><small>نرتّب لك استشارة مع الطبيب المناسب لحالتك</small></button>`;

  const radios = (wrap, cb) => {
    wrap.addEventListener("click", (e) => {
      const b = e.target.closest("[role=radio]");
      if (!b || b.disabled) return;
      $$("[role=radio]", wrap).forEach((x) => x.setAttribute("aria-checked", String(x === b)));
      cb(b);
    });
  };
  const renderDocOpts = () => {
    const list = TEAM.filter((d) => d.s === S.svc);
    const first = S.svc === "guide" || !list.length
      ? `<button type="button" role="radio" aria-checked="false" data-v="any" class="first wide"><span class="o-av">${MARK}</span><span class="o-t"><b>فريق التنسيق يرشّح لك الطبيب المناسب</b><small>بحسب حالتك وأقرب موعد</small></span></button>`
      : `<button type="button" role="radio" aria-checked="false" data-v="any" class="first"><span class="o-av">${MARK}</span><span class="o-t"><b>أول طبيب متاح</b><small>أقرب موعد في هذا التخصص</small></span></button>`;
    docOpts.innerHTML = first + list.map((d) => `<button type="button" role="radio" aria-checked="false" data-v="${d.id}">${avatar(d, "o-av")}<span class="o-t"><b>${d.n}</b><small>${d.t}</small></span></button>`).join("");
    $("#docFor").textContent = S.svc === "guide" ? "توجيه من فريق التنسيق" : S.svcL;
    if (S.doc) { const b = $(`[data-v="${S.doc}"]`, docOpts); if (b) b.setAttribute("aria-checked", "true"); else { S.doc = ""; S.docL = ""; } }
  };
  radios(svcOpts, (b) => {
    const v = b.dataset.v;
    if (v !== S.svc) { S.doc = ""; S.docL = ""; }
    S.svc = v; S.svcL = v === "guide" ? "استشارة توجيهية" : specOf(v).n;
    err.textContent = ""; renderDocOpts(); updateRemind();
  });
  radios(docOpts, (b) => {
    S.doc = b.dataset.v;
    const d = TEAM.find((x) => x.id === S.doc);
    S.docL = d ? d.n : (S.svc === "guide" ? "يرشّحه فريق التنسيق" : "أول طبيب متاح");
    err.textContent = ""; updateRemind();
  });

  // days: next 6 working days in Riyadh (Friday closed)
  const fmt = (opts) => new Intl.DateTimeFormat("ar-SA-u-ca-gregory-nu-arab", { timeZone: "UTC", ...opts });
  const fWd = fmt({ weekday: "long" }), fD = fmt({ day: "numeric" }), fM = fmt({ month: "long" });
  const now = riyadh();
  const days = [];
  {
    let d = new Date(Date.UTC(now.y, now.mo - 1, now.d, 12));
    if (now.h >= 19 || d.getUTCDay() === 5) d = new Date(d.getTime() + 864e5);
    while (days.length < 6) {
      if (d.getUTCDay() !== 5) days.push(new Date(d));
      d = new Date(d.getTime() + 864e5);
    }
  }
  const todayKey = Date.UTC(now.y, now.mo - 1, now.d, 12);
  const daysWrap = $("#days"), slotsWrap = $("#slots");
  days.forEach((d, i) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "day"; b.setAttribute("role", "radio"); b.setAttribute("aria-checked", "false");
    const rel = d.getTime() === todayKey ? "اليوم" : d.getTime() === todayKey + 864e5 ? "غداً" : fWd.format(d);
    b.innerHTML = `<small>${rel}</small><b>${fD.format(d)}</b><span>${fM.format(d)}</span>`;
    b.dataset.i = i;
    b.setAttribute("aria-label", `${fWd.format(d)} ${fD.format(d)} ${fM.format(d)}`);
    daysWrap.appendChild(b);
  });
  const slotLabel = (h, m) => `${ar(h > 12 ? h - 12 : h)}:${ar(String(m).padStart(2, "0"))} م`;
  const renderSlots = (d) => {
    slotsWrap.innerHTML = "";
    const isToday = d.getTime() === todayKey;
    let n = 0;
    for (let h = 12; h < 20; h++) for (const m of [0, 30]) {
      const b = document.createElement("button");
      b.type = "button"; b.className = "slot"; b.setAttribute("role", "radio"); b.setAttribute("aria-checked", "false");
      b.dataset.v = `${h}:${String(m).padStart(2, "0")}`; b.dataset.l = slotLabel(h, m);
      b.textContent = b.dataset.l;
      const booked = (d.getUTCDate() * 7 + n * 13) % 5 === 0;
      const past = isToday && (h < now.h + 1 || (h === now.h + 1 && m < now.m));
      if (booked || past) { b.disabled = true; b.setAttribute("aria-label", b.dataset.l + " — غير متاح"); }
      slotsWrap.appendChild(b); n++;
    }
    if (!$(".slot:not([disabled])", slotsWrap)) slotsWrap.innerHTML = '<p class="empty">لا توجد مواعيد متاحة في هذا اليوم، جرّب يوماً آخر.</p>';
  };
  radios(daysWrap, (b) => {
    const d = days[+b.dataset.i];
    S.day = d; S.dayL = `${fWd.format(d)} ${fD.format(d)} ${fM.format(d)}`; S.dayShort = b.querySelector("small").textContent;
    S.slot = ""; S.slotL = ""; err.textContent = "";
    renderSlots(d); updateRemind();
  });
  radios(slotsWrap, (b) => { S.slot = b.dataset.v; S.slotL = b.dataset.l; err.textContent = ""; updateRemind(); });
  daysWrap.querySelector(".day").click();

  function updateRemind() {
    const remind = $("#remindTxt");
    const who = S.doc && S.doc !== "any" ? ` مع <b>${esc(S.docL)}</b>` : "";
    const when = S.day ? (S.dayShort === "اليوم" || S.dayShort === "غداً" ? `<b>${S.dayShort}</b>` : `يوم <b>${esc(S.dayL)}</b>`) : "<b>غداً</b>";
    const at = S.slotL ? `<b>${S.slotL}</b>` : "<b>٤:٣٠ م</b>";
    remind.innerHTML = `تذكير: موعد استشارتك${who} ${when} الساعة ${at} في مستشفى الدكتور محمد الفقيه – مبنى 2، الدور B1. للتأكيد ردّ بـ«١»، وللتعديل ردّ بـ«٢».`;
  }

  const phoneOk = (v) => {
    const p = en(v).replace(/[\s\-()]/g, "");
    return /^(05\d{8}|9665\d{8}|\+9665\d{8}|009665\d{8})$/.test(p) ? p : "";
  };
  const validate = (step) => {
    if (step === 1 && !S.svc) return "اختر التخصص أولاً.";
    if (step === 2 && !S.doc) return "اختر طبيباً، أو «أول طبيب متاح».";
    if (step === 3 && (!S.day || !S.slot)) return "اختر اليوم ثم الوقت المناسب.";
    if (step === 4) {
      const n = $("#fName"), ph = $("#fPhone");
      n.classList.toggle("bad", n.value.trim().length < 2);
      ph.classList.toggle("bad", !phoneOk(ph.value));
      if (n.value.trim().length < 2) return "اكتب اسمك من فضلك.";
      if (!phoneOk(ph.value)) return "رقم الجوال غير صحيح — مثال: 05XXXXXXXX";
      if (!$("#fOk").checked) return "يلزم الموافقة على التواصل عبر واتساب لإرسال الطلب.";
    }
    return "";
  };
  const show = (step) => {
    S.step = step;
    panes.forEach((p) => p.classList.toggle("on", +p.dataset.p === step));
    stepsLi.forEach((li, i) => { li.classList.toggle("on", i + 1 === step); li.classList.toggle("done", i + 1 < step); });
    prevB.disabled = step === 1;
    nextB.querySelector("span").textContent = step === 4 ? "راجع الطلب" : "التالي";
    bk.classList.toggle("final", step === 5);
    bar.style.width = step * 20 + "%";
    err.textContent = "";
    if (step === 5) buildSummary();
  };
  const buildSummary = () => {
    const name = $("#fName").value.trim(), phone = phoneOk($("#fPhone").value), note = $("#fNote").value.trim();
    const d = TEAM.find((x) => x.id === S.doc);
    $("#sumAv").innerHTML = d ? avatar(d) : MARK;
    $("#sumDoc").textContent = S.docL;
    $("#sumSpec").textContent = S.svcL;
    $("#sumWhen").textContent = `${S.dayL} · ${S.slotL}`;
    const rows = [["الاسم", name], ["الجوال", phone]];
    if (note) rows.push(["ملاحظة", note, "full"]);
    $("#sum").innerHTML = rows.map(([k, v, c]) => `<div class="${c || ""}"><dt>${k}</dt><dd${k === "الجوال" ? ' dir="ltr" style="text-align:right"' : ""}>${esc(v)}</dd></div>`).join("");
    const msg = [
      "مرحباً عيادات سماي",
      "طلب حجز موعد استشارة:",
      `• التخصص: ${S.svcL}`,
      `• الطبيب: ${S.docL}`,
      `• الموعد المفضّل: ${S.dayL} – ${S.slotL}`,
      `• الاسم: ${name}`,
      `• الجوال: ${phone}`,
      note ? `• ملاحظة: ${note}` : "",
      "(من نموذج الحجز التجريبي — بانتظار تأكيدكم)",
    ].filter(Boolean).join("\n");
    $("#waGo").href = `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;
  };
  nextB.addEventListener("click", () => {
    const m = validate(S.step);
    if (m) { err.textContent = m; if (motion) gsap.fromTo(bk, { x: -6 }, { x: 0, duration: .5, ease: "elastic.out(1,.3)" }); return; }
    if (S.step < 5) show(S.step + 1);
  });
  prevB.addEventListener("click", () => { if (S.step > 1) show(S.step - 1); });
  $("#bkForm").addEventListener("submit", (e) => { e.preventDefault(); nextB.click(); });
  ["#fName", "#fPhone"].forEach((s) => $(s).addEventListener("input", (e) => e.target.classList.remove("bad")));
  function presetService(key) {
    const b = $(`[data-v="${key}"]`, svcOpts);
    if (!b) return;
    b.click();
    show(2);
  }
  function presetDoctor(id) {
    const d = TEAM.find((x) => x.id === id);
    if (!d) return;
    $(`[data-v="${d.s}"]`, svcOpts).click();
    const b = $(`[data-v="${id}"]`, docOpts);
    if (b) b.click();
    show(3);
  }
  show(1);


  /* =========================================================
     DIALOGS: reels (official Instagram embed, loaded on demand), lightbox, articles
     ========================================================= */
  const openDlg = (d) => { if (typeof d.showModal === "function") d.showModal(); else d.setAttribute("open", ""); if (lenis) lenis.stop(); };
  $$("dialog").forEach((d) => {
    d.addEventListener("close", () => { if (lenis) lenis.start(); if (d.id === "reelDlg") $("#rdMedia").innerHTML = ""; });
    d.addEventListener("click", (e) => { if (e.target === d || e.target.closest("button[data-close]")) d.close(); });
  });

  const reelDlg = $("#reelDlg");
  let reelDoc = null;
  const openReel = (code) => {
    const r = REELS.find((x) => x.code === code);
    if (!r) return;
    const d = docByName(r.doc); reelDoc = d;
    $("#rdT").textContent = r.t;
    $("#rdDoc").innerHTML = `${d && d.p ? `<img src="assets/img/doctors/av/${d.p}.webp${V}" width="176" height="176" alt="">` : ""}<span><b>${r.doc}</b><small>${d ? d.t : r.role}</small></span>`;
    $("#rdCap").textContent = r.cap;
    $("#rdIg").href = `${IG}/samai_clinic/reel/${r.code}/`;
    $("#rdBook").querySelector("span").textContent = d && d.n.startsWith("أ.") ? "احجز مع الأخصائية" : "احجز مع الطبيب";
    $("#rdMedia").innerHTML = `<img class="rd-cover" src="assets/img/reels/${r.code}.webp${V}" alt=""><span class="rd-load">جارٍ تحميل الفيديو من إنستغرام…</span>
      <iframe src="${IG}/reel/${r.code}/embed/" title="${esc(r.t)} — فيديو على إنستغرام" loading="eager" allow="autoplay; encrypted-media; picture-in-picture; clipboard-write" referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
    const rdm = $("#rdMedia"); rdm.classList.remove("ok"); $("iframe", rdm).addEventListener("load", () => rdm.classList.add("ok"), { once: true });
    openDlg(reelDlg);
  };
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-reel]"); if (b) openReel(b.dataset.reel); });
  $("#rdBook").addEventListener("click", () => {
    reelDlg.close();
    if (reelDoc) presetDoctor(reelDoc.id);
    goBook();
  });

  const LB = [
    { src: "assets/img/clinic/reception-wide.webp" + V, cap: "استقبال سماي · مستشفى الدكتور محمد الفقيه – مبنى 2" },
    { src: "assets/img/clinic/welcome-shammari.webp" + V, cap: "«نُثري مسيرتنا بخبرات متميزة، ونرحّب بالدكتور أحمد الشمري ضمن نخبة أطباء سماي»" },
    { src: "assets/img/clinic/reception-tall.webp" + V, cap: "الاستقبال من زاوية أخرى" },
  ];
  const lb = $("#lb"), lbImg = $("#lbImg"), lbCap = $("#lbCap");
  let lbI = 0;
  const lbShow = (i) => { lbI = (i + LB.length) % LB.length; lbImg.src = LB[lbI].src; lbImg.alt = LB[lbI].cap; lbCap.textContent = LB[lbI].cap; };
  $$("[data-lb]").forEach((b) => b.addEventListener("click", () => { lbShow(+b.dataset.lb); openDlg(lb); }));
  $("#lbPrev").addEventListener("click", () => lbShow(lbI - 1));
  $("#lbNext").addEventListener("click", () => lbShow(lbI + 1));
  lb.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") lbShow(lbI + 1); if (e.key === "ArrowRight") lbShow(lbI - 1); });

  const art = $("#art"), artBody = $("#artBody"), artT = $("#artT"), tpl = $("#artTpl");
  $$(".read").forEach((b) => b.addEventListener("click", () => {
    const src = tpl.content.querySelector(`[data-id="${b.dataset.art}"]`);
    if (!src) return;
    const c = src.cloneNode(true);
    artT.textContent = c.querySelector("h3").textContent;
    c.querySelector("h3").remove();
    artBody.replaceChildren(...c.childNodes);
    openDlg(art);
  }));



  /* =========================================================
     «اسأل سماي» — on-device guide to the right specialty (no diagnosis, nothing sent)
     ========================================================= */
  const AREAS = [
    { k: "face", n: "الوجه والأنف والجفون", spec: "face", ack: "الوجه تفاصيل دقيقة، ولكل جزء مختص.", focus: [
      { k: "nose", n: "الأنف: شكله أو التنفس منه", docs: ["د. زياد عبدالجبار", "د. زياد الراجحي", "د. فيصل صائغ", "د. ياسر الكبيسي"], reel: "DhPwAshBY6f" },
      { k: "lids", n: "الجفون أو الهالات أو الحواجب", docs: ["د. حمد السليمان", "د. فيصل صائغ", "د. زياد الراجحي"], reel: "DhNepK_BHwT" },
      { k: "contour", n: "ملامح الوجه وتناسقها", docs: ["د. فيصل صائغ", "د. زياد الراجحي", "د. زياد عبدالجبار", "د. ياسر الكبيسي"] },
    ] },
    { k: "jaw", n: "الفكّان والذقن", spec: "jaw", ack: "الفكّان يحتاجان تقييماً دقيقاً قبل أي قرار.", reel: "DhA57ihtdQ3", focus: [
      { k: "bite", n: "بروز أو تراجع في الفك أو الذقن" },
      { k: "sym", n: "عدم تناسق ملامح الوجه" },
      { k: "tmj", n: "المفصل الفكي: طقطقة أو انزعاج" },
    ] },
    { k: "body", n: "الجسم والقوام", spec: "plastic", ack: "فهمت.", focus: [
      { k: "abdomen", n: "البطن والخصر" },
      { k: "breast", n: "الصدر" },
      { k: "contour", n: "نحت الجسم وتناسقه" },
      { k: "weight", n: "بعد فقدان وزن كبير" },
    ] },
    { k: "lymph", n: "تورّم مزمن أو وذمة لمفية", spec: "lymph", ack: "التورّم المستمر يستحق تقييماً متخصصاً.", reel: "DhN7QhXBnGp", focus: [
      { k: "limb", n: "تورّم مستمر في الذراع أو الساق" },
      { k: "lipedema", n: "تراكم دهني غير متناسق في الساقين أو الذراعين" },
      { k: "after", n: "تورّم ظهر بعد علاج أو جراحة سابقة" },
    ] },
    { k: "skin", n: "البشرة والجلد", spec: "derma", ack: "تمام.", focus: [
      { k: "acne", n: "حبوب أو آثارها" },
      { k: "pig", n: "تصبّغات ولون البشرة" },
      { k: "hair", n: "الشعر وفروة الرأس" },
      { k: "other", n: "مشكلة جلدية أخرى" },
    ] },
    { k: "recovery", n: "بعد العملية والتعافي", spec: "recovery", ack: "التعافي جزء من الرحلة، ومهم بنفس القدر.", reel: "DhC7LP6ucp5", focus: [
      { k: "postop", n: "أجريت عملية وأحتاج متابعة وجلسات" },
      { k: "mld", n: "جلسات تصريف لمفاوي يدوي" },
      { k: "rehab", n: "تأهيل للوذمة اللمفية" },
    ] },
    { k: "fem", n: "التجميل النسائي", spec: "fem", ack: "بكل خصوصية.", focus: [
      { k: "post", n: "ترميم بعد الولادة" },
      { k: "aes", n: "تجميل المنطقة الحساسة" },
      { k: "first", n: "استشارة أولية بخصوصية" },
    ] },
  ];
  const PREF = [
    { k: "non", n: "أفضّل حلاً غير جراحي إن كان مناسباً" },
    { k: "open", n: "منفتح على الخيار الجراحي" },
    { k: "unsure", n: "لست متأكداً، أريد رأي الطبيب" },
  ];
  const HIST = [
    { k: "first", n: "أول مرة أستشير في هذا" },
    { k: "second", n: "أبحث عن رأي ثانٍ" },
    { k: "prev", n: "أجريت إجراءً سابقاً في المنطقة نفسها" },
  ];
  const HIST_REC = [
    { k: "samai", n: "أُجريت العملية في سماي" },
    { k: "else", n: "أُجريت العملية في مكان آخر" },
  ];
  const areaOf = (k) => AREAS.find((a) => a.k === k);
  const needPref = (a) => a && a.k !== "recovery" && a.k !== "skin";

  /* free-text understanding (keywords, on the device) */
  const SOS = /طوار|نزيف|ينزف|ضيق (في )?التنفس|ضيق تنفس|اختناق|إغماء|اغماء|أغمي|اغمي|إسعاف|اسعاف|حرارة عالية|ألم شديد|الم شديد|تشنج|حساسية شديدة|ازرقاق|صديد/;
  const KW = [
    ["face", "nose", /أنف|انف|خشم|الحاجز|انحراف|اتنفس|أتنفس|تنفّس|تنفس/],
    ["face", "lids", /جفن|جفون|هالات|هالة|تحت العين|تحت عيوني|انتفاخ.*عين|عيون|حواجب|حاجب/],
    ["jaw", "tmj", /طقطق|المفصل|صدغي/],
    ["jaw", "bite", /بروز|تراجع|إطباق|اطباق|عضة|الفك|فكي|فكين|ذقن/],
    ["face", "contour", /ملامح|خدود|وجهي|الوجه|غماز/],
    ["lymph", "lipedema", /ليبيديما|وذمة دهنية|الوذمة الدهنية|دهون.*(الساق|الساقين|الفخذ)/],
    ["lymph", "after", /تورم بعد (علاج|استئصال|العلاج)|بعد علاج.*تورم/],
    ["lymph", "limb", /وذمة|لمف|تورم مزمن|تورّم مزمن|(الساق|الذراع|رجلي|يدي).*(متورم|تورم)|تورم.*(الساق|الذراع|رجلي|يدي)/],
    ["recovery", "mld", /تصريف|لمفاوي يدوي/],
    ["recovery", "rehab", /تأهيل|تاهيل/],
    ["recovery", "postop", /بعد العملية|بعد عملية|سويت عملية|أجريت عملية|علاج طبيعي|تعافي|تعافى/],
    ["body", "weight", /فقدان وزن|نزلت وزن|نزل وزني|تكميم|تحويل مسار|ربط معدة/],
    ["body", "abdomen", /بطن|كرش|خصر|ترهل|ترهّل/],
    ["body", "breast", /صدر|ثدي/],
    ["body", "contour", /شفط|نحت|دهون|قوام|جسمي|الجسم/],
    ["skin", "acne", /حبوب|حب الشباب|آثار|اثار|ندب/],
    ["skin", "pig", /تصبغ|تصبّغ|كلف|نمش|بقع|لون البشرة|تفتيح/],
    ["skin", "hair", /شعر|تساقط|ثعلبة|فروة/],
    ["skin", "other", /بشرة|بشرتي|جلد|جلدي|حكة|اكزيما|إكزيما|صدفية/],
    ["fem", "post", /ولادة|ولاده/],
    ["fem", "aes", /نسائي|المهبل|مهبل|المنطقة الحساسة|الحساسة|الحوض/],
  ];
  const NONSURG = /فيلر|بوتكس|بوتوكس|إبر|ابر|حقن|بدون جراحة|بلا جراحة|غير جراحي|بدون عملية/;
  const route = (q) => {
    const t = en(q).replace(/[ًٌٍَُِّْ]/g, "").toLowerCase();
    if (SOS.test(t)) return { type: "sos" };
    if (/سعر|اسعار|أسعار|تكلف|بكم|كم يكلف|عرض|عروض|خصم|تقسيط/.test(t)) return { type: "info", html: "لا أعطي أسعاراً؛ تختلف بحسب الإجراء وتقييم الطبيب، ويؤكدها فريق التنسيق مباشرة.<small>في المنصة الفعلية يجيب المساعد بالأسعار التي تعتمدها العيادة.</small>" };
    const hit = KW.find(([, , r]) => r.test(t));
    if (hit) return { type: "area", area: hit[0], focus: hit[1], non: NONSURG.test(t) };
    if (NONSURG.test(t)) return { type: "area", area: "face", focus: null, non: true, soft: true };
    if (/وقت|أوقات|اوقات|دوام|متى|تفتح|مفتوح|الجمعه|الجمعة/.test(t)) { const s = openState(); return { type: "info", html: `نستقبلكم من <b>السبت إلى الخميس</b>، من ١٢ ظهراً حتى ٨ مساءً، والجمعة إجازة.<small>${s.long}</small>` }; }
    if (/وين|أين|اين|موقع|عنوان|مكان|خريط|لوكيشن|الفقيه|مستشفى|مبنى/.test(t)) return { type: "info", html: `داخل <b>مستشفى الدكتور محمد الفقيه – مبنى 2، الدور B1</b>، طريق الملك عبدالله، حي الخليج، الرياض. <a href="${MAPS}" target="_blank" rel="noopener">افتح الخريطة</a>` };
    if (/حجز|احجز|أحجز|موعد/.test(t)) return { type: "info", html: "تقدر تحجز من نموذج الحجز في الصفحة، ويصل طلبك مرتّباً لفريق التنسيق. لكن خلّني أوجّهك أولاً للتخصص المناسب." };
    if (/شكر|يعطيك|تسلم/.test(t)) return { type: "info", html: "العفو! يسعدني أساعدك." };
    return null;
  };

  const askLog = $("#askLog"), askIn = $("#askInput"), orb = $("#orb"), askSteps = $$("#askSteps li");
  const ans = {};
  let busy = false, started = false, touched = false, seed = 0, lastRes = null;
  $("#askBox").addEventListener("pointerdown", () => { touched = true; }, true);
  $("#askBox").addEventListener("keydown", () => { touched = true; }, true);
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const keepVisible = () => {
    if (!touched) return;
    requestAnimationFrame(() => {
      const r = askIn.getBoundingClientRect();
      if (r.bottom > innerHeight - 20 && r.top > hdrH()) scrollToY(scrollY + Math.min(r.bottom - innerHeight + 120, r.top - hdrH() - 24), 0.9);
    });
  };
  const grew = () => { refreshST(); };
  async function bot(html, wait = 650, cls = "") {
    const m = el("div", `msg bot ${cls}`.trim(), `<span class="av">${MARK}</span><div class="bub">${wait ? '<span class="typing"><span></span><span></span><span></span></span>' : html}</div>`);
    askLog.appendChild(m);
    if (motion) gsap.from(m, { y: 14, opacity: 0, duration: 0.42, ease: "power3.out" });
    keepVisible();
    if (wait) {
      await sleep(wait);
      const b = m.querySelector(".bub"); b.innerHTML = html;
      if (motion) gsap.from(b, { opacity: 0, duration: 0.35 });
      keepVisible();
    }
    grew();
    return m;
  }
  function me(text) {
    const m = el("div", "msg me", `<div class="bub">${esc(text)}</div>`);
    askLog.appendChild(m);
    if (motion) gsap.from(m, { x: -22, opacity: 0, duration: 0.45, ease: "power3.out" });
  }
  const setStep = (i) => askSteps.forEach((li, k) => { li.classList.toggle("on", k === i); li.classList.toggle("done", k < i); });
  const tools = (canBack) => `<div class="ask-tools">${canBack ? `<button type="button" data-t="back">${ICON("i-back")}<span>السابق</span></button>` : "<span></span>"}<button type="button" data-t="restart">${ICON("i-refresh")}<span>ابدأ من جديد</span></button></div>`;
  const freeBox = (ph) => `<form class="ask-free" autocomplete="off"><input type="text" maxlength="140" placeholder="${ph}" aria-label="اكتب بكلماتك"><button type="submit" aria-label="إرسال"><svg aria-hidden="true"><use href="#i-send"/></svg></button></form>`;
  function options(list, onPick, { canBack = true, hint = "", free = "" } = {}) {
    askIn.innerHTML = `${hint ? `<span class="opt-sub">${hint}</span>` : ""}<div class="opts-a">${list.map((o, i) => `<button class="opt${o.soft ? " soft" : ""}" type="button" data-i="${i}">${o.num ? `<i>${o.num}</i>` : ""}${o.n}</button>`).join("")}</div>${free ? freeBox(free) : ""}${tools(canBack)}`;
    if (motion) gsap.from($$(".opt", askIn), { y: 12, opacity: 0, duration: 0.42, stagger: 0.035, ease: "power3.out", clearProps: "transform,opacity" });
    $$(".opt", askIn).forEach((b) => b.addEventListener("click", () => { if (!busy) onPick(list[+b.dataset.i]); }));
    const f = $(".ask-free", askIn);
    if (f) f.addEventListener("submit", (e) => { e.preventDefault(); const v = f.querySelector("input").value.trim(); if (v && !busy) typed(v); });
    keepVisible();
  }
  askIn.addEventListener("click", (e) => {
    const t = e.target.closest("[data-t]");
    if (!t || busy) return;
    if (t.dataset.t === "restart") {
      const bt = $("#askBox").getBoundingClientRect().top;
      if (bt < hdrH()) scrollToY(scrollY + bt - hdrH() - 16, 0.8);
      Object.keys(ans).forEach((k) => delete ans[k]); flow(true);
    }
    if (t.dataset.t === "back") back();
  });

  const Q = {
    area: () => "ما الذي يشغل بالك؟ اختر الأقرب، أو اكتبه بكلماتك.",
    focus: () => `${areaOf(ans.area).ack} ما الأقرب لما يشغلك؟`,
    pref: () => "وهل لديك تفضيل مبدئي في طريقة الحل؟",
    hist: () => (ans.area === "recovery" ? "وأين أُجريت العملية؟" : "سؤال أخير: هل هذه أول استشارة لك في هذا الموضوع؟"),
  };
  const LABEL = {
    area: () => areaOf(ans.area).n,
    focus: () => areaOf(ans.area).focus.find((f) => f.k === ans.focus).n,
    pref: () => PREF.find((p) => p.k === ans.pref).n,
    hist: () => (ans.area === "recovery" ? HIST_REC : HIST).find((h) => h.k === ans.hist).n,
  };
  const keys = () => (needPref(areaOf(ans.area)) ? ["area", "focus", "pref", "hist"] : ["area", "focus", "hist"]);
  const stepOf = { area: 0, focus: 1, pref: 2, hist: 3 };

  async function flow(restart) {
    busy = true;
    askLog.innerHTML = ""; askIn.innerHTML = ""; lastRes = null; seed = 0;
    await bot(`أهلاً، أنا <b>اسأل سماي</b>. أساعدك تعرف من أين تبدأ: أي تخصص يناسب ما يشغلك، ومن أطباؤه في سماي، وماذا تتوقع في استشارتك الأولى.<small>أسئلة قصيرة، وكل شيء يبقى على جهازك. لا أشخّص ولا أعد بنتائج.</small>`, restart ? 450 : 900);
    for (const k of keys()) {
      if (ans[k] === undefined) break;
      await bot(Q[k](), 0); me(LABEL[k]());
    }
    busy = false;
    next();
  }
  async function next() {
    const k = keys().find((x) => ans[x] === undefined);
    if (!k) return think();
    setStep(stepOf[k]);
    busy = true;
    await bot(Q[k](), 600);
    busy = false;
    if (k === "area") options(AREAS.map((a, i) => ({ ...a, num: ar(i + 1) })), (a) => answer("area", a.k), { canBack: false, free: "مثلاً: أنفي مائل وأتنفّس بصعوبة (بدون بيانات شخصية)" });
    if (k === "focus") options(areaOf(ans.area).focus, (f) => answer("focus", f.k));
    if (k === "pref") options(PREF, (p) => answer("pref", p.k), { hint: "ليس قراراً نهائياً؛ الطبيب يوضح ما يناسبك فعلاً بعد التقييم." });
    if (k === "hist") options(ans.area === "recovery" ? HIST_REC : HIST, (h) => answer("hist", h.k));
  }
  function answer(k, v) {
    ans[k] = v;
    if (k === "area") { delete ans.focus; delete ans.pref; delete ans.hist; }
    askIn.innerHTML = "";
    me(LABEL[k]());
    next();
  }
  function back() {
    const ks = keys().filter((k) => ans[k] !== undefined);
    const last = ks.pop();
    if (!last) return;
    delete ans[last];
    flow(false);
  }
  async function typed(text) {
    askIn.innerHTML = "";
    me(text);
    const r = route(text);
    busy = true;
    if (r && r.type === "sos") {
      await bot(`إذا كانت حالة طارئة، اتصل فوراً بالهلال الأحمر على <b>٩٩٧</b> أو توجّه لأقرب قسم طوارئ. وإن كانت أعراضاً بعد إجراء، تواصل مع العيادة الآن.<div class="res-acts" style="margin-top:10px"><a class="pill pill-dark pill-sm" href="tel:997">اتصل ٩٩٧</a><a class="pill pill-wa pill-sm" href="https://wa.me/${WA}" target="_blank" rel="noopener">${ICON("i-wa")}واتساب العيادة</a></div>`, 500, "sos");
      busy = false;
      if (!lastRes) { delete ans.area; next(); } else resultActions();
      return;
    }
    if (r && r.type === "info") {
      await bot(r.html, 550);
      busy = false;
      if (lastRes) resultActions(); else { delete ans.area; next(); }
      return;
    }
    if (r && r.type === "area") {
      Object.keys(ans).forEach((k) => delete ans[k]);
      ans.area = r.area;
      if (r.focus) ans.focus = r.focus;
      if (r.non && needPref(areaOf(r.area))) ans.pref = "non";
      const a = areaOf(r.area), f = r.focus && a.focus.find((x) => x.k === r.focus);
      await bot(r.soft ? `فهمت أنك تميل للحلول غير الجراحية. لنحدد المنطقة أولاً:` : `فهمت: <b>${f ? f.n : a.n}</b>${r.non ? "، مع تفضيل الحل غير الجراحي إن كان مناسباً" : ""}.`, 600);
      if (r.soft) { delete ans.area; delete ans.pref; ans._non = true; }
      lastRes = null;
      busy = false;
      if (r.soft) { setStep(0); options(AREAS.map((x, i) => ({ ...x, num: ar(i + 1) })), (x) => { answer("area", x.k); if (ans._non && needPref(areaOf(x.k))) ans.pref = "non"; }, { canBack: false }); return; }
      next();
      return;
    }
    await bot("لم أتأكد من فهمي. اختر الأقرب من القائمة، أو اكتبها بطريقة أخرى.", 500);
    busy = false;
    if (lastRes) resultActions(); else { delete ans.area; next(); }
  }

  /* -------- the recommendation -------- */
  const doctorPool = (spec, focus) => {
    let pool = TEAM.filter((d) => d.s === spec);
    if (focus && focus.docs) { const pri = focus.docs.map(docByName).filter(Boolean); pool = [...pri, ...pool.filter((d) => !pri.includes(d))]; }
    return [...pool.filter((d) => d.p), ...pool.filter((d) => !d.p)];
  };
  const pickDocs = (pool, s) => {
    if (pool.length <= 3) return pool;
    const out = [];
    for (let i = 0; i < 3; i++) out.push(pool[(s * 3 + i) % pool.length]);
    return [...new Set(out)];
  };
  const docPh = (d) => {
    if (!d.p) return `<span class="rd-ph"><span class="mono">${initials(d.n)}</span></span>`;
    if (d.p === "ahmed-alshammari") return `<span class="rd-ph"><img src="assets/img/doctors/av/${d.p}.webp${V}" alt="" style="width:76%;bottom:0;border-radius:999px 999px 12px 12px;aspect-ratio:1/1.08;object-fit:cover" loading="lazy"></span>`;
    return `<span class="rd-ph"><img src="assets/img/doctors/${d.p}.webp${V}" width="540" height="583" alt="" loading="lazy"></span>`;
  };
  const EXAM = {
    nose: "يفحص الأنف من الخارج والداخل؛ فالشكل والتنفس يُقيَّمان معاً.",
    lids: "يفحص منطقة العين والجفون، ويوضح لك متى يكفي خيار غير جراحي ومتى لا.",
    contour: "يقيّم ملامح الوجه وتناسقها قبل أن يقترح أي خيار.",
    jaw: "قد يطلب صور أشعة أو تخطيطاً رقمياً ثلاثي الأبعاد للفكين قبل أي قرار.",
    body: "يقيّم المنطقة ويناقش معك التوقعات الواقعية ومدة التعافي والعودة لنشاطك.",
    lymph: "قد يطلب تصويراً أو قياسات للمنطقة المتورّمة ليحدد الخطة المناسبة.",
    skin: "يفحص البشرة أو فروة الرأس، وقد يطلب تحاليل إن احتاج.",
    recovery: "تُبنى الجلسات وفق تعليمات الجراح المعالج ومرحلة تعافيك.",
    fem: "تُجرى الاستشارة بخصوصية تامة، ويشرح الطبيب الخيارات بهدوء ووضوح.",
  };
  function build() {
    const a = areaOf(ans.area), f = a.focus.find((x) => x.k === ans.focus), sp = specOf(a.spec);
    const pool = doctorPool(sp.k, f);
    const docs = pickDocs(pool, seed);
    const non = ans.pref === "non" && ["face", "body", "fem"].includes(a.k);
    const why = `لأنك ذكرت «${f.n}»، فالبداية الأنسب هي استشارة في <b>${sp.n}</b>.${non ? " واطلب من الطبيب مناقشة الخيار غير الجراحي أولاً." : ""}`;
    const exp = [a.k === "recovery" ? "يستمع المختص لما تمر به في تعافيك، ويطّلع على تقرير العملية وتعليمات جراحك." : "يستمع الطبيب لما يشغلك وتوقعاتك، ويسأل عن صحتك العامة وأدويتك."];
    exp.push(EXAM[a.k === "face" ? f.k : a.k]);
    if (non) exp.push("اسأله عن الخيار غير الجراحي وحدوده بوضوح؛ أحياناً يكون الأبسط هو الأنسب، وأحياناً لا.");
    else if (a.k === "recovery") exp.push("يوضح لك عدد الجلسات المتوقع، وما يمكنك فعله في المنزل بين الجلسات.");
    else exp.push("يشرح لك الخيارات المناسبة لحالتك، ومخاطر كلٍّ منها، وفترة التعافي المتوقعة.");
    const H = {
      first: 'اكتب أسئلتك قبل الموعد؛ <button type="button" class="lnk-in" data-art-open="a3">جهّزنا لك خمسة أسئلة تستحق أن تُطرح</button>.',
      second: "أحضر تقارير الاستشارة السابقة وصورها إن وُجدت؛ تختصر الكثير.",
      prev: "أحضر تقرير الإجراء السابق وتاريخه إن أمكن.",
      samai: "ملفك وتعليمات جراحك متاحة للفريق مباشرة، فلا داعي لإعادة القصة.",
      else: "أحضر تقرير العملية وتعليمات الجراح المكتوبة.",
    };
    exp.push(H[ans.hist]);
    const reel = REELS.find((r) => r.code === (f.reel || a.reel));
    return { a, f, sp, pool, docs, non, why, exp, reel };
  }
  const docsHTML = (R) => R.docs.map((d) => `<article class="rd">${docPh(d)}<span class="rd-t"><b>${d.n}</b><small>${d.t}</small></span><button class="pill pill-dark" type="button" data-book-doc="${d.id}">${d.n.startsWith("أ.") ? "احجز معها" : "احجز معه"}</button></article>`).join("");
  function resHTML(R) {
    return `<div class="rx" id="rx">
      <div class="rx-spec"><img src="assets/img/spec/${R.sp.k}.webp${V}" alt="" width="640" height="794"><div>
        <span class="rx-k">${ICON("i-spark")}التخصص الأنسب للبدء</span>
        <h4>${R.sp.n}</h4><p>${R.why}</p>${R.non ? '<span class="rx-also">قد يناقش طبيبك أيضاً: الإجراءات غير الجراحية</span>' : ""}
      </div></div>
      <div class="rx-sec"><div class="rx-h"><span>${R.pool.length > 1 ? `من فريق التخصص (${ar(R.pool.length)})` : "طبيب التخصص"}</span>${R.pool.length > 3 ? '<button type="button" data-rx="more">أطباء آخرون</button>' : ""}</div><div class="rx-docs" id="rxDocs">${docsHTML(R)}</div></div>
      <div class="rx-sec rx-exp"><div class="rx-h"><span>ماذا تتوقع في استشارتك الأولى</span></div><ul>${R.exp.map((x) => `<li>${ICON("i-check")}<span>${x}</span></li>`).join("")}</ul></div>
      ${R.reel ? `<button class="rx-reel" type="button" data-reel="${R.reel.code}"><img src="assets/img/reels/${R.reel.code}.webp${V}" alt="" width="360" height="640"><span><b>${R.reel.doc} يجاوب: «${R.reel.t}»</b>شاهد إجابته في فيديو قصير</span></button>` : ""}
      <p class="rx-note">${ICON("i-shield")}القرار الطبي بعد التقييم في الاستشارة.</p>
    </div>`;
  }
  const waText = (R, d) => [
    "مرحباً عيادات سماي",
    `أرغب بحجز استشارة في: ${R.sp.n}`,
    d ? `مع: ${d.n}` : "",
    "(وجّهني «اسأل سماي» في الموقع التجريبي)",
  ].filter(Boolean).join("\n");
  function resultActions() {
    const R = lastRes; if (!R) return;
    askIn.innerHTML = `<div class="res-acts"><a class="pill pill-dark mag" href="#book" data-book-svc="${R.sp.k}">${ICON("i-cal")}<span>احجز في هذا التخصص</span></a><a class="pill pill-wa" href="https://wa.me/${WA}?text=${encodeURIComponent(waText(R, R.docs.length === 1 ? R.docs[0] : null))}" target="_blank" rel="noopener">${ICON("i-wa")}<span>أرسل عبر واتساب</span></a><a class="pill pill-line" href="#doctors" data-doc-filter="${R.sp.k}"><span>كل أطباء التخصص</span></a></div>${freeBox("سؤال آخر؟ مثلاً: متى تفتحون؟")}${tools(true)}`;
    if (motion) gsap.from(askIn.children, { y: 14, opacity: 0, duration: 0.5, stagger: 0.07, clearProps: "transform,opacity" });
    const fm = $(".ask-free", askIn);
    fm.addEventListener("submit", (e) => { e.preventDefault(); const v = fm.querySelector("input").value.trim(); if (v && !busy) typed(v); });
    keepVisible();
  }
  async function think() {
    busy = true;
    setStep(4); askIn.innerHTML = ""; orb.classList.add("think");
    const R = build();
    const lines = ["أفهم ما يشغلك…", "أطابق إجاباتك مع ٨ تخصصات في سماي…", `أختار من ${ar(TEAM.length)} مختصاً…`, "أجهّز ما تحتاج معرفته قبل الاستشارة…"];
    const faces = TEAM.filter((d) => d.p);
    const n = isMobile() ? 4 : 6;
    const m = el("div", "msg bot", `<span class="av">${MARK}</span><div class="bub think-box">${lines.map((l) => `<div class="think-l"><span class="spin"></span><span>${l}</span></div>`).join("")}<div class="shuffle">${Array.from({ length: n }, (_, j) => `<span><img alt="" src="assets/img/doctors/av/${faces[j].p}.webp${V}"></span>`).join("")}</div></div>`);
    askLog.appendChild(m); keepVisible();
    const imgs = $$(".shuffle img", m); let tick = 0;
    const iv = setInterval(() => { imgs.forEach((im, j) => { im.src = `assets/img/doctors/av/${faces[(tick * 5 + j * 7) % faces.length].p}.webp${V}`; }); tick++; }, 110);
    for (const l of $$(".think-l", m)) {
      if (motion) gsap.to(l, { opacity: 1, duration: 0.3 }); else l.style.opacity = 1;
      await sleep(620); l.classList.add("ok");
    }
    clearInterval(iv); orb.classList.remove("think");
    m.querySelector(".bub").innerHTML = `<div class="think-l ok" style="opacity:1"><span class="spin"></span><span>طابقت إجاباتك مع ٨ تخصصات و${ar(TEAM.length)} مختصاً، على جهازك.</span></div>`;
    lastRes = R;
    await bot("حسب إجاباتك، هذه أنسب بداية لك:", 420);
    const r = el("div", "res", resHTML(R));
    askLog.appendChild(r);
    if (motion) {
      gsap.from(r.firstElementChild, { y: 40, opacity: 0, duration: 0.8, ease: "power3.out" });
      gsap.from($$(".rd", r), { y: 30, opacity: 0, rotateX: -12, transformOrigin: "50% 100%", stagger: 0.1, duration: 0.7, delay: 0.25, ease: "power3.out" });
      gsap.from($$(".rx-exp li", r), { x: 18, opacity: 0, stagger: 0.08, duration: 0.5, delay: 0.5, ease: "power3.out" });
    }
    resultActions();
    busy = false;
    grew();
  }
  askLog.addEventListener("click", (e) => {
    const more = e.target.closest('[data-rx="more"]');
    if (more && lastRes) {
      seed++; lastRes.docs = pickDocs(lastRes.pool, seed);
      const box = $("#rxDocs");
      const swap = () => { box.innerHTML = docsHTML(lastRes); if (motion) gsap.from($$(".rd", box), { y: 22, opacity: 0, stagger: 0.08, duration: 0.5, ease: "power3.out" }); };
      if (motion) gsap.to($$(".rd", box), { y: -12, opacity: 0, duration: 0.25, stagger: 0.04, onComplete: swap }); else swap();
      return;
    }
    const ao = e.target.closest("[data-art-open]");
    if (ao) { const b = $(`.read[data-art="${ao.dataset.artOpen}"]`); if (b) b.click(); }
  });
  askStart = () => { if (started) return; started = true; flow(false); };
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => { if (es.some((x) => x.isIntersecting)) { askStart(); io.disconnect(); } }, { rootMargin: "0px 0px -25% 0px" });
    io.observe($("#askBox"));
  } else askStart();

  /* =========================================================
     SCENES (GSAP + ScrollTrigger)
     ========================================================= */
  const splitWords = (el) => {
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const parts = n.textContent.split(/(\s+)/);
          const frag = document.createDocumentFragment();
          parts.forEach((p) => {
            if (!p) return;
            if (/^\s+$/.test(p)) frag.appendChild(document.createTextNode(p));
            else { const s = document.createElement("span"); s.className = "w"; s.textContent = p; frag.appendChild(s); }
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== "BR" && !n.classList.contains("w")) walk(n);
      });
    };
    walk(el);
    return $$(".w", el);
  };
  const vh = () => innerHeight;
  let threadAPI = null;
  let askInView = false;

  if (motion) {
    root.classList.add("anim-ok");
    const mm = gsap.matchMedia();

    /* ---------- HERO: intro ---------- */
    const heroT = $("#heroT"), heroWords = $$(".w", heroT);
    const heroCam = $("#heroCam"), heroImg = $("#heroImg"), signGlow = $("#signGlow");
    gsap.set(heroWords, { opacity: 0, yPercent: 60, filter: "blur(14px)" });
    gsap.set(["#heroCopy [data-hero]", "#heroMeta .hx"], { opacity: 0, y: 18 });
    gsap.set("#cue", { opacity: 0 });
    const intro = gsap.timeline({ defaults: { ease: "power3.out" }, delay: 0.05 });
    intro.fromTo("#heroReveal", { clipPath: "inset(47% 22% 47% 22% round 999px)" }, { clipPath: "inset(0% 0% 0% 0% round 0px)", duration: 1.6, ease: "expo.inOut", clearProps: "clipPath" }, 0)
      .fromTo(heroImg, { scale: 1.24 }, { scale: 1, duration: 2.6, ease: "power2.out" }, 0)
      .from("#hdr", { y: -24, opacity: 0, duration: 0.9, clearProps: "transform,opacity" }, 0.7)
      .to("#heroCopy [data-hero]:first-child", { opacity: 1, y: 0, duration: 0.8 }, 0.95)
      .to(heroWords, { opacity: 1, yPercent: 0, filter: "blur(0px)", duration: 1.2, stagger: 0.16 }, 1.0)
      .to(".hm-ctas", { opacity: 1, y: 0, duration: 0.9 }, 1.35)
      .to("#heroMeta .hx", { opacity: 1, y: 0, duration: 0.8, stagger: 0.08 }, 1.5)
      .fromTo(".hero-sweep", { xPercent: 70, opacity: 0 }, { xPercent: -70, opacity: 1, duration: 1.8, ease: "power2.inOut" }, 1.0)
      .to(".hero-sweep", { opacity: 0, duration: 0.4 }, 2.5)
      .to(signGlow, { keyframes: [{ opacity: 0.9, duration: 0.06 }, { opacity: 0.15, duration: 0.08 }, { opacity: 1, duration: 0.07 }, { opacity: 0.35, duration: 0.1 }, { opacity: 0.85, duration: 0.25 }], ease: "none" }, 1.3)
      .to("#cue", { opacity: 1, duration: 0.8 }, 2.0)
      .add(() => gsap.to(signGlow, { opacity: 0.55, duration: 2.2, ease: "sine.inOut", yoyo: true, repeat: -1 }), 2.2);

    /* ---------- HERO: the camera dollies into the sign, the wave lifts off ---------- */
    const stage = $("#heroStage"), lift = $("#lift"), liftM = $("#liftM"), liftL = $("#liftL"), liftR = $("#liftR");
    const tagA = $$(".tag-a .w"), tagB = $$(".tag-b .w");
    gsap.set([heroCam, lift, signGlow], { xPercent: -50, yPercent: -50 });
    const G = { x: 0, y: 0, z: 2, sx: 0, sy: 0, pad: 20, top: 72 };
    const probe = document.createElement("i");
    probe.style.cssText = "position:absolute;visibility:hidden;pointer-events:none;width:var(--pad);height:0";
    const heroGeom = () => {
      document.body.appendChild(probe); G.pad = probe.offsetWidth || 20; probe.remove();
      G.top = hdrH() + 8;
      const W = stage.clientWidth, H = stage.clientHeight;
      const mob = innerWidth <= 760;
      const AR = mob ? 840 / 1747 : 1600 / 777;
      const camW = Math.max(W, H * AR), camH = camW / AR;
      const ox = mob ? 0.599 : 0.506, oy = mob ? 0.851 : 0.602;
      const waveFrac = mob ? 153 / 840 : 125 / 1600;
      const z = mob ? 2.3 : 1.85;
      const dx = (ox - 0.5) * camW, dy = (oy - 0.5) * camH;
      // move the sign toward the centre, but never uncover the frame edge
      const clampAxis = (d, o, size, half) => clamp(half - d - (1 - o) * size * z, -half - d + o * size * z, -d);
      G.z = z;
      G.x = clampAxis(dx, ox, camW, W / 2);
      G.y = clampAxis(dy, oy, camH, H / 2);
      G.sx = dx + G.x; G.sy = dy + G.y;
      const lw = camW * waveFrac * z * 1200 / 228;
      lift.style.setProperty("--lw", Math.round(lw) + "px");
      $("#heroTag").style.setProperty("--lh", Math.round(Math.max(70, lw * 0.1)) + "px");
    };
    heroGeom();
    ScrollTrigger.addEventListener("refreshInit", heroGeom);
    [liftL, liftR].forEach((p) => { const L = p.getTotalLength(); gsap.set(p, { strokeDasharray: L, strokeDashoffset: L }); });
    const mL = liftM.getTotalLength();
    gsap.set(liftM, { strokeDasharray: mL, strokeDashoffset: mL });
    gsap.set(lift, { opacity: 0 });
    gsap.set([...tagA, ...tagB], { opacity: 0, y: 26, filter: "blur(10px)" });
    gsap.set(".tag-sub", { opacity: 0, y: 10 });
    const heroTL = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: { trigger: "#top", start: "top top", end: "bottom bottom", scrub: 0.6, invalidateOnRefresh: true },
    });
    heroTL
      .fromTo("#heroFrame", { clipPath: () => `inset(${G.top}px ${G.pad}px ${G.pad}px ${G.pad}px round 28px)` }, { clipPath: "inset(0px 0px 0px 0px round 0px)", duration: 0.3, ease: "power2.inOut" }, 0)
      .to("#cue", { autoAlpha: 0, duration: 0.05 }, 0)
      .to("#heroCopy", { y: () => -0.18 * vh(), opacity: 0, duration: 0.22, ease: "power1.in" }, 0.02)
      .to("#heroMeta", { y: 30, opacity: 0, duration: 0.14 }, 0.02)
      .to(".hero-shade", { opacity: 0, duration: 0.28 }, 0)
      .fromTo(heroCam, { scale: 1, x: 0, y: 0 }, { scale: () => G.z, x: () => G.x, y: () => G.y, duration: 0.52, ease: "power1.inOut" }, 0)
      .to(signGlow, { scale: 1.5, duration: 0.24 }, 0.14)
      .fromTo("#heroBloom", { opacity: 0 }, { opacity: 1, duration: 0.18, ease: "power1.inOut" }, 0.36)
      .fromTo(lift, { opacity: 0, scale: 0.94, x: () => G.sx, y: () => G.sy }, { opacity: 1, scale: 1, x: () => G.sx, y: () => G.sy, duration: 0.08 }, 0.38)
      .to(liftM, { strokeDashoffset: 0, duration: 0.1, ease: "power1.inOut" }, 0.38)
      .to([liftL, liftR], { strokeDashoffset: 0, duration: 0.3, ease: "power1.out" }, 0.47)
      .fromTo(".tag-a,.tag-b", { y: () => G.sy }, { y: () => G.sy, duration: 0.01 }, 0.38)
      .to(lift, { x: 0, y: 0, duration: 0.12, ease: "power2.inOut" }, 0.5)
      .to(".tag-a,.tag-b", { y: 0, duration: 0.12, ease: "power2.inOut" }, 0.5)
      .to(tagA, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.12, stagger: 0.035, ease: "power2.out" }, 0.6)
      .to(tagB, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.12, stagger: 0.035, ease: "power2.out" }, 0.7)
      .to(".tag-sub", { opacity: 1, y: 0, duration: 0.1 }, 0.84)
      .to({}, { duration: 0.06 }, 0.94);

    /* ---------- marquee: drifts on its own, speeds up with the scroll ---------- */
    let mx = 0, mv = 1, mOn = false;
    new IntersectionObserver((es) => { mOn = es[0].isIntersecting; }).observe(marq);
    gsap.ticker.add((t, dt) => {
      if (!mOn) return;
      mx = (mx + 0.0016 * dt * mv) % 50; if (mx < 0) mx += 50;
      gsap.set(marq, { xPercent: mx });
      mv += (1 - mv) * 0.04;
    });
    ScrollTrigger.create({ trigger: ".marq", start: "top bottom", end: "bottom top", onUpdate: (s) => { mv = 1 + clamp(-6, 6, s.getVelocity() / 240); } });

    /* ---------- headings: words rise once (never letters) ---------- */
    $$("[data-words]").forEach((h) => {
      const ws = splitWords(h);
      gsap.set(ws, { opacity: 0, yPercent: 55, filter: "blur(8px)" });
      const io = new IntersectionObserver((es) => {
        if (!es.some((x) => x.isIntersecting || x.boundingClientRect.bottom < 0)) return;
        io.disconnect();
        gsap.to(ws, { opacity: 1, yPercent: 0, filter: "blur(0px)", duration: 1, stagger: 0.07, ease: "power3.out", clearProps: "filter" });
      }, { rootMargin: "0px 0px -10% 0px" });
      io.observe(h);
    });

    /* ---------- reveal blocks ---------- */
    gsap.set("[data-rv]", { opacity: 0, y: 30 });
    const rvPend = new Set($$("[data-rv]"));
    const reveal = (els, anim) => {
      els.forEach((el) => { rvPend.delete(el); rvIO.unobserve(el); });
      if (anim) gsap.to(els, { opacity: 1, y: 0, duration: 1, stagger: Math.min(0.08, 0.48 / els.length), ease: "power3.out", overwrite: true });
      else gsap.set(els, { opacity: 1, y: 0 });
    };
    const rvIO = new IntersectionObserver((ents) => {
      const above = ents.filter((e) => !e.isIntersecting && e.boundingClientRect.bottom < 0).map((e) => e.target);
      const seen = ents.filter((e) => e.isIntersecting).map((e) => e.target);
      if (above.length) reveal(above, false);
      if (seen.length) reveal(seen, true);
    }, { rootMargin: "0px 0px -8% 0px" });
    rvPend.forEach((el) => rvIO.observe(el));
    let rvRaf = 0;
    addEventListener("scroll", () => {
      if (rvRaf || !rvPend.size) return;
      rvRaf = requestAnimationFrame(() => {
        rvRaf = 0;
        const above = [...rvPend].filter((el) => el.getBoundingClientRect().bottom < 0);
        if (above.length) reveal(above, false);
      });
    }, { passive: true });

    /* ---------- about: the statement reads itself as you scroll ---------- */
    const say = $("#aboutSay");
    if (say) {
      const KEYW = new Set(["رعاية", "متكاملة،", "حقيقي", "الاستشارة", "والإجراء", "والتعافي", "الفريق", "نفسه."]);
      say.innerHTML = say.textContent.trim().split(/\s+/).map((w) => `<span class="wd${KEYW.has(w) ? " k" : ""}">${w}</span>`).join(" ");
      gsap.to($$(".wd", say), { opacity: 1, stagger: 0.1, ease: "none", scrollTrigger: { trigger: say, start: "top 82%", end: "bottom 48%", scrub: true } });
    }
    $$("[data-count]").forEach((el) => ScrollTrigger.create({ trigger: el, start: "top 92%", once: true, onEnter: () => countUp(el) }));
    gsap.fromTo(".ap-collage .c1, .ap-collage .c3", { yPercent: 10 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: ".about-photo", start: "top bottom", end: "center center", scrub: true } });
    gsap.fromTo(".ap-collage .c2", { yPercent: 6 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: ".about-photo", start: "top bottom", end: "center center", scrub: true } });

    /* ---------- specialties: the deck peels card by card ---------- */
    const cards = $$(".sc", deck), N = cards.length, STEP = 1.3, HOLD = 0.3;
    const spxN = $("#spxN"), spxBar = $("#spxBar"), spxLis = $$("li", spxList);
    const slot = (k) => ({ y: -k * 16, scale: 1 - k * 0.05, rotation: k === 0 ? 0 : (k % 2 ? -1.6 : 1.6), opacity: k > 3 ? 0 : 1 - k * 0.12 });
    cards.forEach((c, i) => { const s = slot(i); gsap.set(c, { y: s.y, scale: s.scale, rotation: s.rotation, autoAlpha: s.opacity, zIndex: N - i, transformOrigin: "50% 0%" }); });
    const deckTL = gsap.timeline({ defaults: { ease: "power2.inOut" } });
    for (let i = 0; i < N - 1; i++) {
      const t0 = HOLD + i * STEP;
      deckTL.to(cards[i], { xPercent: -122, y: "+=36", rotation: -11, duration: 1, ease: "power2.in" }, t0)
        .to(cards[i], { autoAlpha: 0, duration: 0.22, ease: "none" }, t0 + 0.78);
      for (let j = i + 1; j < N; j++) {
        const s = slot(j - i - 1);
        deckTL.to(cards[j], { y: s.y, scale: s.scale, rotation: s.rotation, autoAlpha: s.opacity, duration: 1 }, t0 + 0.12);
      }
    }
    deckTL.to({}, { duration: HOLD }, HOLD + (N - 2) * STEP + 1);
    let spxCur = -1;
    const paintSpx = (t) => {
      let idx = 0;
      for (let j = 0; j < N - 1; j++) if (t > HOLD + j * STEP + 0.5) idx = j + 1;
      if (idx === spxCur) return;
      spxCur = idx;
      spxN.textContent = pad2(idx + 1);
      spxLis.forEach((li, k) => li.classList.toggle("on", k === idx));
      if (spxBar) spxBar.style.insetInlineStart = `${idx * (100 / N)}%`;
      cards.forEach((c, k) => c.toggleAttribute("inert", k !== idx));
    };
    const deckST = ScrollTrigger.create({
      trigger: "#specialties", start: "top top", end: "bottom bottom", scrub: 0.6, animation: deckTL,
      onRefresh: () => paintSpx(deckTL.time()),
    });
    deckTL.eventCallback("onUpdate", () => paintSpx(deckTL.time()));
    paintSpx(0);
    goSpec = (k) => {
      const i = SPECS.findIndex((s) => s.k === k);
      if (i < 0) return;
      const t = i === 0 ? 0.12 : i * STEP + 0.15;
      scrollToY(deckST.start + (deckST.end - deckST.start) * (t / deckTL.duration()), 1.4);
      const c = cards[i];
      setTimeout(() => { c.classList.add("flash"); setTimeout(() => c.classList.remove("flash"), 1600); }, 1300);
    };
    spxList.addEventListener("click", (e) => { const li = e.target.closest("li"); if (li) goSpec(SPECS[+li.dataset.i].k); });

    /* ---------- doctors: pin the section and walk the whole team sideways ---------- */
    mm.add("(min-width: 0px)", () => {
      const sec = $("#doctors");
      docGrid.classList.add("pinned");
      docGrid.scrollLeft = 0;
      const dist = () => {
        const cs = $$(".dc", docGrid);
        if (!cs.length) return 0;
        const pad = parseFloat(getComputedStyle(docGrid).paddingLeft) || 0;
        const last = cs[cs.length - 1];
        return Math.max(0, Math.round(docGrid.offsetLeft + pad - last.offsetLeft));
      };
      const hh = hdrH();
      const tw = gsap.to(docGrid, {
        x: () => dist(),
        ease: "none",
        scrollTrigger: {
          trigger: sec,
          pin: true,
          start: () => (sec.offsetHeight < innerHeight - hh ? `center center+=${hh / 2}` : "bottom bottom"),
          end: () => `+=${Math.max(1, Math.round(dist() * (innerWidth < 761 ? 0.7 : 1)))}`,
          scrub: 0.5,
          invalidateOnRefresh: true,
          anticipatePin: 1,
          onUpdate: docSync,
          onRefresh: docSync,
        },
      });
      docPin.st = tw.scrollTrigger;
      docPin.dist = dist;
      docPin.to = (y) => { if (lenis) lenis.scrollTo(y, { duration: 0.9 }); else scrollTo({ top: y, behavior: "smooth" }); };
      docSync();
      return () => { docPin.st = null; docPin.to = null; docGrid.classList.remove("pinned"); gsap.set(docGrid, { clearProps: "transform" }); docSync(); };
    });

    /* ---------- journey: the silk unknots as the steps advance ---------- */
    const canvas = $("#silk"), ctx = canvas.getContext("2d");
    const FR = 40, frames = new Array(FR);
    let seqDir = innerWidth >= 761 ? "d" : "m", seqLoaded = false, seqP = 0, seqT = 0, seqDrawn = -1;
    const loadSeq = () => {
      if (seqLoaded) return; seqLoaded = true;
      const order = [];
      for (let i = 0; i < FR; i += 4) order.push(i);
      for (let i = 0; i < FR; i++) if (!order.includes(i)) order.push(i);
      order.forEach((i, n) => setTimeout(() => {
        const im = new Image();
        im.decoding = "async";
        im.onload = () => { frames[i] = im; if (Math.abs(i - seqP) < 2) seqDrawn = -1; };
        im.src = `assets/img/silk/${seqDir}/s${String(i + 1).padStart(2, "0")}.webp?v=5`;
      }, n < 10 ? 0 : 60 + n * 12));
    };
    const sizeCanvas = () => {
      const r = canvas.getBoundingClientRect(), dpr = Math.min(1.5, devicePixelRatio || 1);
      canvas.width = Math.max(1, Math.round(r.width * dpr)); canvas.height = Math.max(1, Math.round(r.height * dpr));
      seqDrawn = -1;
    };
    const near = (i) => { for (let d = 0; d < FR; d++) { if (frames[i - d]) return frames[i - d]; if (frames[i + d]) return frames[i + d]; } return null; };
    const drawSeq = (f) => {
      const i0 = Math.floor(f), a = f - i0;
      const A = frames[i0] || near(i0);
      if (!A) return;
      ctx.globalAlpha = 1; ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(A, 0, 0, canvas.width, canvas.height);
      const B = frames[i0 + 1];
      if (B && a > 0.01 && frames[i0]) { ctx.globalAlpha = a; ctx.drawImage(B, 0, 0, canvas.width, canvas.height); ctx.globalAlpha = 1; }
      canvas.style.backgroundImage = "none";
    };
    sizeCanvas();
    new IntersectionObserver((es) => { if (es.some((x) => x.isIntersecting)) loadSeq(); }, { rootMargin: "200% 0px" }).observe($("#journey"));
    gsap.ticker.add(() => {
      const d = seqT - seqP;
      if (Math.abs(d) > 0.002) seqP += d * 0.16; else seqP = seqT;
      if (seqDrawn !== seqP) { seqDrawn = seqP; drawSeq(seqP); }
    });

    const jSteps = $$(".jr-step", $("#jrSteps")), jDots = $$("li", $("#jrDots"));
    const jSvg = $("#jrSvg"), jLine = $("#jrLine"), jGhost = $(".jr-ghost", jSvg), jTrack = $(".jr-track");
    jSteps.forEach((s) => splitWords(s.querySelector("h3")));
    let jCur = -1, jLen = 1, jKnots = [];
    const jEase = gsap.parseEase("power1.inOut");
    const BASE = 20;
    const buildTrack = () => {
      const W = jTrack.clientWidth || 300;
      jSvg.setAttribute("viewBox", `0 0 ${W} 56`);
      jSvg.setAttribute("preserveAspectRatio", "none");
      const xs = jDots.map((_, i) => W * (0.92 - i * 0.21));
      let d = `M${W * 0.995},${BASE}`;
      d += ` C${W * 0.97},${BASE} ${xs[0] + 18},${BASE} ${xs[0]},${BASE}`;
      for (let i = 0; i < xs.length - 1; i++) {
        const a = xs[i], b = xs[i + 1], g = (a - b) / 3, s = i % 2 ? 1 : -1;
        d += ` C${a - g},${BASE + s * 17} ${b + g},${BASE + s * 17} ${b},${BASE}`;
      }
      d += ` C${xs[4] - 18},${BASE} ${W * 0.03},${BASE} ${W * 0.005},${BASE}`;
      jLine.setAttribute("d", d); jGhost.setAttribute("d", d);
      jLen = jLine.getTotalLength();
      const at = (x) => { let lo = 0, hi = jLen; for (let k = 0; k < 22; k++) { const m = (lo + hi) / 2; if (jLine.getPointAtLength(m).x > x) lo = m; else hi = m; } return (lo + hi) / 2; };
      const Ls = xs.map(at);
      jKnots = [[0, Ls[0] * 0.45], [0.1, Ls[0]], [0.3, Ls[1]], [0.5, Ls[2]], [0.7, Ls[3]], [0.9, Ls[4]], [1, jLen]];
      jDots.forEach((li, i) => { li.style.left = `${(xs[i] / W) * 100}%`; li.style.top = `${BASE - 7}px`; });
      jLine.style.strokeDasharray = `${jLen} ${jLen}`;
    };
    const knotAt = (p) => { for (let i = 1; i < jKnots.length; i++) { const [p1, l1] = jKnots[i], [p0, l0] = jKnots[i - 1]; if (p <= p1) return l0 + (l1 - l0) * ((p - p0) / (p1 - p0)); } return jLen; };
    const jrSet = (i) => {
      if (i === jCur) return;
      const prev = jSteps[jCur];
      jCur = i;
      if (prev) { gsap.killTweensOf(prev); gsap.to(prev, { opacity: 0, y: -18, duration: 0.3, ease: "power2.in", onComplete: () => { if (jSteps[jCur] !== prev) prev.classList.remove("on"); } }); }
      const s = jSteps[i];
      gsap.killTweensOf(s);
      s.classList.add("on");
      gsap.fromTo(s, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.6, delay: prev ? 0.12 : 0, ease: "power3.out" });
      gsap.fromTo($$("h3 .w", s), { opacity: 0, yPercent: 60 }, { opacity: 1, yPercent: 0, duration: 0.6, stagger: 0.05, delay: prev ? 0.2 : 0.05, ease: "power3.out" });
      gsap.fromTo($$("p, .jr-cta, .jr-ic", s), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.55, stagger: 0.06, delay: prev ? 0.3 : 0.1, ease: "power3.out" });
      jDots.forEach((li, k) => li.classList.toggle("cur", k === i));
    };
    const paintJourney = (p) => {
      seqT = jEase(clamp(0, 1, p / 0.9)) * (FR - 1);
      jrSet(clamp(0, 4, Math.floor(p * 5)));
      const L = knotAt(p);
      jLine.style.strokeDashoffset = String(jLen - L);
      jDots.forEach((li, k) => li.classList.toggle("on", p >= 0.1 + k * 0.2 - 0.001 || k === 0));
    };
    buildTrack();
    const jST = ScrollTrigger.create({ trigger: "#journey", start: "top top", end: "bottom bottom", onUpdate: (s) => paintJourney(s.progress), onRefresh: (s) => { buildTrack(); sizeCanvas(); paintJourney(s.progress); } });
    paintJourney(0);
    addEventListener("resize", () => { const nd = innerWidth >= 761 ? "d" : "m"; if (nd !== seqDir && !seqLoaded) seqDir = nd; });

    /* ---------- footer: the wave draws itself in ---------- */
    const fw = $("#footWave");
    if (fw) { const L = fw.getTotalLength(); gsap.fromTo(fw, { strokeDasharray: L, strokeDashoffset: L }, { strokeDashoffset: 0, ease: "none", scrollTrigger: { trigger: "#foot", start: "top bottom", end: "top 35%", scrub: true } }); }

    /* ---------- academy / gallery parallax ---------- */
    $$(".g img").forEach((img) => gsap.fromTo(img, { yPercent: -4 }, { yPercent: 4, ease: "none", scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: true } }));
    mm.add("(min-width: 1180px)", () => {
      gsap.utils.toArray(".reel").forEach((r, i) => gsap.fromTo(r, { y: i % 2 ? 26 : 0 }, { y: i % 2 ? -10 : -26, ease: "none", scrollTrigger: { trigger: ".reels-rail", start: "top bottom", end: "bottom top", scrub: true } }));
    });

    /* ---------- THE THREAD: one Samai wave runs through the page (desktop) ---------- */
    mm.add("(min-width: 0px)", () => {
      const svg = $("#thread"), main = $("#main"), line = $("#thLine"), ghost = $("#thGhost"), nodesG = $("#thNodes"), head = $("#thHead");
      const NS = "http://www.w3.org/2000/svg";
      let len = 1, ys = [], STEPL = 6, nodes = [], cur = 0, tgt = 0, mainTop = 0, built = false;
      const rel = (el) => { const r = el.getBoundingClientRect(); return { top: r.top + scrollY - mainTop, bottom: r.bottom + scrollY - mainTop, h: r.height }; };
      const build = () => {
        mainTop = main.getBoundingClientRect().top + scrollY;
        const W = main.clientWidth, H = main.scrollHeight;
        svg.setAttribute("width", W); svg.setAttribute("height", H);
        svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
        svg.style.height = H + "px";
        const wrap = $("#ask .wrap") || $(".wrap");
        const cl = wrap.getBoundingClientRect().left;
        const mobT = innerWidth < 761;
        const Lx = mobT ? 5 : Math.max(16, cl * 0.5), Rx = W - Lx;
        const sec = (id) => { const el = document.getElementById(id); return el ? rel(el.parentElement && el.parentElement.classList.contains("pin-spacer") ? el.parentElement : el) : null; };
        const mq = rel($(".marq")), ask = sec("ask"), about = sec("about"), specs = sec("specialties"), docs = sec("doctors"), jr = sec("journey"), aca = sec("academy"), ins = sec("inside"), why = sec("why"), book = sec("book"), faq = sec("faq"), vis = sec("visit");
        const pts = [];
        const P = (x, y, label) => pts.push({ x, y, label });
        P(Rx, mq.bottom + 4);
        P(Rx, ask.top + 70, "السؤال");
        P(Rx, specs.top + vh() * 0.5, "التخصص");
        P(Rx, docs.top - 40, "الطبيب");
        if (book) P(Rx, book.top + 90, "الموعد");
        P(Rx, H - 40, "إلى أن تتعافى");
        // gentle wiggle on long same-lane runs
        const pp = [pts[0]];
        for (let i = 1; i < pts.length; i++) {
          const a = pts[i - 1], b = pts[i];
          if (Math.abs(a.x - b.x) < 2 && b.y - a.y > 520) {
            const n = Math.floor((b.y - a.y) / 360);
            for (let k = 1; k <= n; k++) pp.push({ x: a.x + (k % 2 ? 1 : -1) * Math.min(18, Lx * 0.45), y: a.y + ((b.y - a.y) * k) / (n + 1) });
          }
          pp.push(b);
        }
        let d = `M${pp[0].x.toFixed(1)},${pp[0].y.toFixed(1)}`;
        for (let i = 0; i < pp.length - 1; i++) {
          const p0 = pp[i - 1] || pp[i], p1 = pp[i], p2 = pp[i + 1], p3 = pp[i + 2] || p2;
          const c1x = p1.x + (p2.x - p0.x) / 6, c1y = p1.y + (p2.y - p0.y) / 6;
          const c2x = p2.x - (p3.x - p1.x) / 6, c2y = p2.y - (p3.y - p1.y) / 6;
          d += ` C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`;
        }
        line.setAttribute("d", d); ghost.setAttribute("d", d);
        len = line.getTotalLength();
        line.style.strokeDasharray = `${len} ${len}`;
        ys = [];
        for (let l = 0; l <= len; l += STEPL) ys.push(line.getPointAtLength(l).y);
        const lenAtY = (y) => { let lo = 0, hi = ys.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (ys[m] < y) lo = m + 1; else hi = m; } return lo * STEPL; };
        nodesG.innerHTML = "";
        const labels = cl >= 150 && innerWidth >= 1360;
        nodes = pts.filter((p) => p.label).map((p) => {
          const g = document.createElementNS(NS, "g"); g.setAttribute("class", "th-node");
          g.setAttribute("transform", `translate(${p.x.toFixed(1)},${p.y.toFixed(1)})`);
          g.innerHTML = `<circle r="${mobT ? 3.6 : 6}"/>${labels ? `<text x="-14" y="4" text-anchor="start">${p.label}</text>` : ""}`;
          nodesG.appendChild(g);
          return { g, l: lenAtY(p.y) - 2 };
        });
        threadAPI = { lenAtY, len: () => len };
        built = true;
        cur = tgt = lenAtY(scrollY - mainTop + vh() * 0.62);
        paint(true);
      };
      const paint = (force) => {
        if (!built) return;
        const l = clamp(0, len, cur);
        line.style.strokeDashoffset = String(len - l);
        const p = line.getPointAtLength(l);
        head.setAttribute("transform", `translate(${p.x.toFixed(1)},${p.y.toFixed(1)})${innerWidth < 761 ? " scale(.62)" : ""}`);
        head.style.opacity = l > 2 && l < len - 2 ? 1 : 0;
        nodes.forEach((n) => n.g.classList.toggle("on", l >= n.l));
      };
      const tick = () => {
        if (!built) return;
        tgt = threadAPI.lenAtY(scrollY - mainTop + vh() * 0.62);
        const d = tgt - cur;
        if (Math.abs(d) < 0.5) return;
        cur += d * 0.12;
        paint();
      };
      ScrollTrigger.addEventListener("refresh", build);
      gsap.ticker.add(tick);
      build();
      return () => { ScrollTrigger.removeEventListener("refresh", build); gsap.ticker.remove(tick); built = false; threadAPI = null; };
    });

    /* ---------- micro-interactions (fine pointers only) ---------- */
    if (finePointer) {
      $$(".mag").forEach((el) => {
        const qx = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3.out" }), qy = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3.out" });
        el.addEventListener("pointermove", (e) => { const r = el.getBoundingClientRect(); qx((e.clientX - r.left - r.width / 2) * 0.22); qy((e.clientY - r.top - r.height / 2) * 0.3); });
        el.addEventListener("pointerleave", () => { qx(0); qy(0); });
      });
      const cl = $(".cursor-light");
      if (cl && innerWidth >= 1024) {
        const cx = gsap.quickTo(cl, "x", { duration: 0.9, ease: "power3.out" }), cy = gsap.quickTo(cl, "y", { duration: 0.9, ease: "power3.out" });
        addEventListener("pointermove", (e) => { cx(e.clientX); cy(e.clientY); root.classList.add("cursor-on"); }, { passive: true });
        document.addEventListener("pointerleave", () => root.classList.remove("cursor-on"));
      }
    }

    /* ---------- touch equivalents: the light follows the finger, buttons respond to the press ---------- */
    if (!finePointer) {
      const tl = $(".cursor-light");
      if (tl) {
        const tx = gsap.quickTo(tl, "x", { duration: 0.45, ease: "power3.out" }), ty = gsap.quickTo(tl, "y", { duration: 0.45, ease: "power3.out" });
        let fade = 0, down = false;
        const show = (e) => { tx(e.clientX); ty(e.clientY); root.classList.add("cursor-on"); clearTimeout(fade); };
        addEventListener("pointerdown", (e) => { if (e.pointerType === "mouse") return; down = true; gsap.set(tl, { x: e.clientX, y: e.clientY }); show(e); }, { passive: true });
        addEventListener("pointermove", (e) => { if (down && e.pointerType !== "mouse") show(e); }, { passive: true });
        const up = () => { down = false; clearTimeout(fade); fade = setTimeout(() => root.classList.remove("cursor-on"), 650); };
        addEventListener("pointerup", up, { passive: true });
        addEventListener("pointercancel", up, { passive: true });
      }
      $$(".mag, .btn, .pill").forEach((el) => {
        el.addEventListener("pointerdown", () => gsap.to(el, { scale: 0.95, duration: 0.14, ease: "power2.out" }), { passive: true });
        const rel = () => gsap.to(el, { scale: 1, duration: 0.6, ease: "elastic.out(1, 0.45)" });
        el.addEventListener("pointerup", rel, { passive: true });
        el.addEventListener("pointerleave", rel, { passive: true });
        el.addEventListener("pointercancel", rel, { passive: true });
      });
    }

    /* ---------- order + refresh ---------- */
    ScrollTrigger.sort();
    addEventListener("load", () => ScrollTrigger.refresh());
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
  }

  /* ---------- nav state ---------- */
  const navLinks = $$(".nav a");
  const navEls = navLinks.map((a) => document.getElementById(a.getAttribute("href").slice(1)));
  const navStops = ["about", "inside", "why", "book", "faq"].map((id) => document.getElementById(id));
  const onNav = () => {
    let cur = -1, best = -Infinity;
    navEls.forEach((s, i) => { if (!s) return; const t = s.getBoundingClientRect().top; if (t < innerHeight * 0.4 && t > best) { best = t; cur = i; } });
    navStops.forEach((s) => { if (!s) return; const t = s.getBoundingClientRect().top; if (t < innerHeight * 0.4 && t > best) { best = t; cur = -1; } });
    navLinks.forEach((a, i) => a.classList.toggle("on", i === cur));
  };
  addEventListener("scroll", onNav, { passive: true });
  onNav();

  /* ---------- the floating «اسأل سماي» pill ---------- */
  const fab = $("#aiFab"), bkCard = $("#bk");
  function tuckFab() {
    if (!fab) return;
    const r = bkCard.getBoundingClientRect();
    const f = { top: fab.offsetTop, bottom: fab.offsetTop + fab.offsetHeight, left: fab.offsetLeft, right: fab.offsetLeft + fab.offsetWidth };
    fab.classList.toggle("tuck", r.top < f.bottom + 8 && r.bottom > f.top - 8 && r.left < f.right && r.right > f.left);
    fab.classList.toggle("pre", scrollY < $("#top").offsetHeight - innerHeight * 0.55);
    const inScene = isMobile() && motion && ["specialties", "doctors", "journey", "foot"].some((id) => { const q = document.getElementById(id).getBoundingClientRect(); return q.top < innerHeight * 0.5 && q.bottom > innerHeight * 0.5; });
    fab.classList.toggle("away", askInView || !mnav.hidden || inScene);
  }
  if ("IntersectionObserver" in window) new IntersectionObserver((es) => { askInView = es[0].isIntersecting; tuckFab(); }, { rootMargin: "-20% 0px -20% 0px" }).observe($("#askBox"));
  addEventListener("scroll", tuckFab, { passive: true });
  addEventListener("resize", tuckFab);
  tuckFab();
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !mnav.hidden) setMenu(false); });

  /* ---------- demo notice ---------- */
  const notice = $("#notice");
  const KEY = "samai-demo-notice-v5";
  let seen = false;
  try { seen = sessionStorage.getItem(KEY) === "1"; } catch (e) {}
  const liftFab = () => {
    const vis = !notice.hidden && !notice.classList.contains("hide") && innerWidth < 761;
    root.style.setProperty("--fab-lift", vis ? notice.offsetHeight + 10 + "px" : "0px");
  };
  const ntx = $(".nt-x", notice);
  if (ntx) ntx.addEventListener("click", () => { notice.classList.add("open"); ntx.setAttribute("aria-expanded", "true"); liftFab(); });
  if (seen) notice.hidden = true;
  else if (motion) gsap.from(notice, { y: 30, opacity: 0, duration: 0.8, delay: 2.6, ease: "power3.out", clearProps: "transform,opacity" });
  liftFab();
  addEventListener("resize", liftFab);
  $("#noticeOk").addEventListener("click", () => {
    notice.classList.add("hide");
    try { sessionStorage.setItem(KEY, "1"); } catch (e) {}
    liftFab();
    setTimeout(() => { notice.hidden = true; }, 500);
  });

  window.__samai = { S, TEAM, SPECS, REELS, show, openReel, presetDoctor, presetService, ans, route, get thread() { return threadAPI; }, get deck() { return motion ? ScrollTrigger.getAll().length : 0; } };
})();
