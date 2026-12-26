/* أحلام الخليج — catalog (40 real products from the shop's public site, prices exact) + on-device card-writing bank.
   Names: Arabic shown matches each photo (a few store names contradicted their photo and were corrected).
   c = colours seen in the photo · o = suitable occasions · r = romance-coded · k = form */
window.DAK = (function () {
  const CATS = [
    { k: "lux", n: "باقات فاخرة", t: 0 },
    { k: "bq", n: "باقات ورد", t: 4 },
    { k: "box", n: "بوكسات ورد", t: 19 },
    { k: "rom", n: "تنسيقات رومانسية", t: 37 },
    { k: "love", n: "هدايا حب", t: 23 },
    { k: "grad", n: "هدايا تخرج", t: 10 },
    { k: "cong", n: "باقات تهنئة", t: 25 },
    { k: "vase", n: "فازات ورد", t: 31 },
    { k: "arr", n: "مزهريات ورد", t: 38 },
    { k: "one", n: "ورود مفردة", t: 39 }
  ];
  const P = [
    ["التاج الأحمر الفاخر", "Luxury Red Crown Bouquet", 1900, "lux", "red", "anniv birthday congrats none", 1, "giant"],
    ["الفخامة الثنائية", "Dual Luxury Floral Design", 169, "lux", "pink white", "birthday thanks congrats newborn none", 0, "pot"],
    ["باقة ورد أبيض وليليوم", "White Roses & Lilies Bouquet", 249, "bq", "white", "thanks getwell newborn congrats none", 0, "vase"],
    ["باقة أحمر وأبيض ملكية", "Royal Red & White Bouquet", 299, "bq", "red white", "congrats birthday anniv grad thanks", 0, "vase"],
    ["باقة الحلم الوردي", "Pink Dream Bouquet", 129, "bq", "pink", "birthday newborn thanks apology none", 0, "hand"],
    ["باقة الشغف الأحمر", "Passion Red Bouquet", 649, "bq", "red", "anniv birthday apology none", 1, "wrap"],
    ["باقة برتقالية مشرقة", "Bright Orange Bouquet", 199, "bq", "orange yellow", "congrats birthday getwell grad thanks none", 0, "wrap"],
    ["باقة بنفسجي وأبيض مميزة", "Purple & White Special Bouquet", 179, "bq", "purple white", "birthday getwell thanks none", 0, "pot"],
    ["باقة بينك راقية", "Elegant Pink Bouquet", 279, "bq", "pink white", "birthday anniv thanks newborn none", 0, "vase"],
    ["باقة بينك وأبيض راقية", "Pink & White Elegant Bouquet", 149, "bq", "pink white", "birthday newborn thanks apology none", 0, "wrap"],
    ["باقة تخرج ورد أبيض فاخر", "Elegant White Graduation Roses", 269, "grad", "white", "grad congrats", 0, "vase"],
    ["باقة رومانسية ناعمة", "Soft Romantic Bouquet", 199, "bq", "pink purple white", "birthday anniv apology newborn none", 0, "wrap"],
    ["باقة صفراء مبهجة", "Cheerful Yellow Bouquet", 199, "bq", "yellow", "congrats getwell birthday grad thanks newborn none", 0, "wrap"],
    ["باقة توليب أحمر فاخرة", "Luxury Red Tulip Bouquet", 199, "bq", "red", "birthday anniv congrats none", 1, "vase"],
    ["باقة ورد أحمر كلاسيك", "Classic Red Rose Bouquet", 129, "bq", "red purple", "anniv apology birthday none", 1, "wrap"],
    ["باقة بيضاء فاخرة", "Luxury White Bouquet", 219, "bq", "white", "thanks getwell newborn congrats none", 0, "vase"],
    ["باقة ورد تخرج مميزة", "Special Graduation Bouquet", 149, "bq", "white yellow", "grad congrats thanks getwell", 0, "vase"],
    ["باقة تخرّج بالوردي والأحمر", "Pink Graduation Roses Bouquet", 280, "grad", "pink red", "grad congrats birthday", 0, "vase"],
    ["باقة ورد وردي كلاسيك في فازة زجاج", "Classic Pink Roses in Glass Vase", 224, "rom", "pink", "birthday anniv thanks apology none", 0, "vase"],
    ["بوكس ورد مشكل فاخر", "Luxury Mixed Flower Box", 219, "box", "pink white purple", "birthday thanks newborn congrats none", 0, "box"],
    ["بوكيه أقحوان وردي ناعم", "Soft Pink Chrysanthemum Bouquet", 79, "bq", "pink purple white", "none thanks birthday getwell", 0, "wrap"],
    ["تنسيق أحمر وأبيض في صندوق خشبي", "Soft White Rose Bouquet", 249, "bq", "red white", "congrats birthday thanks grad", 0, "box"],
    ["بوكيه ورد أبيض ووردي راقي", "Elegant Pink & White Bouquet", 179, "bq", "pink white", "birthday newborn thanks apology none", 0, "wrap"],
    ["بوكيه ورد أحمر رومانسي", "Romantic Red Rose Bouquet", 129, "love", "red purple", "anniv apology none", 1, "wrap"],
    ["بوكيه ورد أحمر فاخر بتغليف أحمر", "Luxury Red Rose Bouquet", 199, "bq", "red", "anniv birthday none", 1, "wrap"],
    ["باقة ورد وردي بقبعة تخرج", "Bright Yellow Rose Bouquet", 179, "cong", "pink", "grad congrats", 0, "vase"],
    ["بوكيه ورد فاخر", "Luxury Flower Bouquet", 179, "bq", "pink white", "birthday anniv congrats none", 0, "wrap"],
    ["بوكيه ورد وردي بسيط", "Simple Pink Rose Bouquet", 125, "bq", "pink", "none thanks apology birthday", 0, "hand"],
    ["بوكيه ورد وردي وأبيض فاخر", "Pink & White Luxury Bouquet", 179, "bq", "pink white", "birthday newborn anniv thanks", 0, "wrap"],
    ["تنسيق ليليوم أبيض فاخر", "Luxury White Lily Arrangement", 349, "vase", "white", "thanks congrats getwell", 0, "table"],
    ["تنسيق ورد فاخر مشكل", "Premium Mixed Floral Arrangement", 349, "lux", "pink purple white", "congrats birthday thanks newborn", 0, "grand"],
    ["توليب الأناقة", "Elegant Tulip Arrangement", 299, "vase", "pink white", "birthday thanks newborn none", 0, "vase"],
    ["تنسيق العشق الأحمر", "Red Love Flower Box", 549, "box", "red white", "anniv congrats birthday", 1, "grand"],
    ["صندوق النقاء الأبيض", "Pure White Flower Box", 219, "box", "white", "thanks getwell newborn congrats", 0, "box"],
    ["فازة الهدوء الوردي", "Pink Harmony Vase", 259, "vase", "pink white", "birthday thanks newborn getwell none", 0, "vase"],
    ["فازة كريزنتيم بينك", "Pink Chrysanthemum Vase", 149, "vase", "purple pink", "getwell thanks none birthday", 0, "vase"],
    ["فازة ورد أحمر كلاسيك", "Classic Red Rose Vase", 149, "bq", "red pink", "birthday thanks anniv none", 0, "vase"],
    ["قلب المشاعر", "Heart of Emotions", 319, "rom", "red", "anniv apology", 1, "heart"],
    ["مزهرية ورد أحمر ملكي", "Royal Red Rose Arrangement", 139, "arr", "red", "anniv birthday apology none", 1, "vase"],
    ["وردة حمراء مفردة أنيقة", "Elegant Single Red Rose", 10, "one", "red", "none apology anniv", 1, "single"]
  ].map((a, i) => ({
    id: i, ar: a[0], en: a[1], price: a[2], cat: a[3], c: a[4].split(" "), o: a[5].split(" "), r: !!a[6], k: a[7],
    img: "assets/img/p/p" + String(i).padStart(2, "0") + ".webp"
  }));
  /* curated default order: a lively mix of forms, colours and prices */
  const ORDER = [37, 3, 22, 13, 19, 25, 12, 31, 5, 8, 33, 6, 18, 30, 4, 10, 1, 24, 34, 20, 29, 11, 17, 2, 26, 15, 35, 14, 28, 7, 21, 9, 36, 16, 27, 23, 32, 38, 39, 0];

  /* ---------- conversation vocabulary ---------- */
  const REC = [
    { k: "partner", n: "شريك العمر", g: null, ack: ["اختيار من القلب.", "أجمل الهدايا ما كان لشريك العمر."] },
    { k: "mother", n: "أمّي", g: "f", ack: ["لا شيء يشبه فرحة الأم بالورد.", "أغلى الناس… تستاهل الأجمل."] },
    { k: "father", n: "أبي", g: "m", ack: ["لفتة جميلة؛ الورد للآباء أيضاً.", "سندنا الأول يستاهل لفتة مميزة."] },
    { k: "sibling", n: "أخ أو أخت", g: null, ack: ["شريك الذكريات يستاهل.", "الإخوة أجمل صدفة."] },
    { k: "friend", n: "صديق أو صديقة", g: null, ack: ["الأصدقاء يستاهلون.", "الصداقة الحلوة تستاهل ورداً."] },
    { k: "work", n: "زميل أو مدير", g: null, ack: ["لفتة راقية تترك أثراً في العمل.", "التقدير في العمل يبدأ بلفتة."] },
    { k: "self", n: "لنفسي", g: "s", ack: ["وأخيراً أحد يدلّل نفسه!", "تستحق ذلك، بلا نقاش."] }
  ];
  const OCC = {
    birthday: "عيد ميلاد", anniv: "ذكرى زواج", grad: "تخرّج", congrats: "تهنئة ونجاح", newborn: "مولود جديد",
    thanks: "شكر وتقدير", getwell: "سلامتك", apology: "اعتذار", none: "بلا مناسبة"
  };
  const OCC_FOR = {
    partner: ["birthday", "anniv", "congrats", "grad", "newborn", "getwell", "apology", "none"],
    mother: ["birthday", "thanks", "congrats", "grad", "getwell", "apology", "none"],
    father: ["birthday", "thanks", "congrats", "grad", "getwell", "apology", "none"],
    sibling: ["birthday", "grad", "congrats", "newborn", "getwell", "apology", "none"],
    friend: ["birthday", "grad", "congrats", "newborn", "thanks", "getwell", "apology", "none"],
    work: ["congrats", "thanks", "birthday", "grad", "newborn", "getwell", "none"],
    self: ["none", "birthday", "congrats", "grad"]
  };
  const MOOD = [
    { k: "red", n: "شغف أحمر", sw: "#a3263f", c: ["red"] },
    { k: "pink", n: "وردي ناعم", sw: "#eaa7b4", c: ["pink"] },
    { k: "white", n: "أبيض نقي", sw: "#f6f1ea", c: ["white"] },
    { k: "bright", n: "مبهج ومشرق", sw: "#f2c14e", c: ["yellow", "orange"] },
    { k: "dream", n: "حالم بنفسجي", sw: "#a98bc4", c: ["purple"] },
    { k: "any", n: "فاجئني", sw: "conic", c: [] }
  ];
  const BUDGET = [
    { k: "b1", n: "حتى ١٥٠ ر.س", lo: 0, hi: 150 },
    { k: "b2", n: "١٥٠ – ٣٠٠ ر.س", lo: 150, hi: 300 },
    { k: "b3", n: "٣٠٠ – ٧٠٠ ر.س", lo: 300, hi: 700 },
    { k: "b4", n: "فخامة بلا حدود", lo: 700, hi: 99999 }
  ];

  /* ---------- card-message bank ----------
     {m|f} picks by recipient gender. Groups: partner · mother · father · sibling · friend · work · self */
  const OPEN = {
    partner: ["إلى {رفيق|رفيقة} العمر،", "إلى أجمل أيامي،", "إلى من يجعل الأيام أخف،"],
    mother: ["أمّي الغالية،", "إلى أغلى الناس،", "يا نبع الحنان،"],
    father: ["أبي الغالي،", "إلى سندي الأول،", "إلى أغلى الناس،"],
    sibling: ["{أخي الغالي|أختي الغالية}،", "إلى {شريك|شريكة} الطفولة،", "إلى {سندي وأخي|أختي ورفيقة عمري}،"],
    friend: ["{صديقي العزيز|صديقتي العزيزة}،", "إلى أجمل {الأصدقاء|الصديقات}،", "إلى {رفيق|رفيقة} الأيام الحلوة،"],
    work: ["{الأستاذ العزيز|الأستاذة العزيزة}،", "{زميلي العزيز|زميلتي العزيزة}،", "إلى {زميل|زميلة} يصنع الفرق،"],
    self: ["ملاحظة لنفسي:", "إليّ أنا،", "لي أنا، اليوم:"]
  };
  const OPEN_NAMED = {
    partner: ["إلى {name}،", "{name}… يا أجمل الحكايات،"], mother: ["أمّي {name}،", "إلى الغالية {name}،"],
    father: ["أبي {name}،", "إلى الغالي {name}،"], sibling: ["إلى {name}،", "{name} {الغالي|الغالية}،"],
    friend: ["إلى {name}،", "{name} {العزيز|العزيزة}،"], work: ["{الأستاذ|الأستاذة} {name}،", "إلى {الزميل العزيز|الزميلة العزيزة} {name}،"],
    self: ["إليّ أنا،"]
  };
  const CLOSE = {
    partner: ["بكل الحب،", "لك قلبي دائماً،", "معك دائماً،"],
    mother: ["بكل الحب،", "مع حبي الدائم،", "مع امتناني الدائم،"],
    father: ["بكل الحب والتقدير،", "مع حبي الدائم،"],
    sibling: ["بكل الود،", "مع محبتي،"],
    friend: ["بكل الود،", "مع محبتي،", "{دمتَ|دمتِ} بخير،"],
    work: ["مع خالص التقدير،", "مع أطيب التحيات،"],
    self: ["بكل لطف،", "أنا، بكل فخر،"]
  };
  /* bodies per occasion; key "fam" covers mother/father/sibling when no specific entry exists */
  const BODY = {
    birthday: {
      partner: ["كل عام و{أنتَ|أنتِ} أجمل ما في عمري. هذا الورد لا يقول إلا القليل مما في القلب.", "في يومك أردت أن يصلك شيء يشبهك: ناعم، وجميل، ولا يُنسى.", "سنة جديدة من عمرك، وأنا أحتفل بها كأنها هديتي أنا."],
      mother: ["كل عام وأنتِ نور البيت وفرحته. وردٌ قليل في حق من أعطتنا كل شيء.", "في يوم ميلادك، أهديكِ وردًا يحمل امتنان سنين لا تكفيها الكلمات."],
      father: ["كل عام وأنت بخير وصحة، وكل عام وأنت السند الذي نفخر به.", "في يوم ميلادك، شكرًا لأنك كنت دائمًا الظل والأمان."],
      sibling: ["كل عام و{أنتَ|أنتِ} بخير يا {شريك|شريكة} الذكريات. عسى سنتك الجديدة أجمل من كل ما مضى.", "عيد ميلاد سعيد! كبرنا معًا، وما زلت أقرب الناس إليّ."],
      friend: ["كل عام و{أنتَ|أنتِ} بخير! سنة جديدة مليانة ضحك ونجاحات تشبهك.", "عيد ميلاد سعيد لأجمل صدفة في حياتي. {ابقَ|ابقي} كما {أنتَ|أنتِ}، فهذا يكفي العالم جمالًا."],
      work: ["كل عام و{أنتَ|أنتِ} بخير، مع أطيب التمنيات بعام مليء بالنجاح والإنجاز.", "بمناسبة يوم ميلادك، أطيب الأمنيات بعام جديد من التوفيق والسعادة."],
      self: ["سنة جديدة، وبداية أهدأ وأجمل. أستحق هذا الورد، وأستحق كل ما هو قادم.", "عيد ميلاد سعيد لي. شكرًا لأنني صبرت، وتعلّمت، وما زلت أحلم."]
    },
    anniv: {
      partner: ["سنة أخرى معك، وما زلت أختارك كل يوم. كل عام ونحن أجمل.", "في ذكرانا، أهديك وردًا بعدد الأيام التي جعلتها أجمل.", "معك عرفت أن الحب تفاصيل صغيرة… وهذا الورد واحدة منها."]
    },
    grad: {
      partner: ["أفتخر بك أكثر مما تقوله الكلمات. مبروك التخرّج، والقادم أجمل.", "تعبك أزهر اليوم. مبروك يا أجمل {خرّيج|خرّيجة}."],
      fam: ["مبروك التخرّج! تعب السنين أزهر اليوم، وهذه أول باقة في طريق طويل من النجاحات.", "ألف مبروك! اليوم {تحصد|تحصدين} ما {زرعت|زرعتِ}، والقادم أجمل بكثير."],
      friend: ["ألف مبروك التخرّج! كنت أعرف أن هذا اليوم سيأتي، والآن {ابدأ|ابدئي} الحلم التالي.", "مبروك! أخيرًا انتهت المذاكرة وبدأت الحكاية الأجمل."],
      work: ["تهانينا القلبية بمناسبة التخرّج، مع أطيب التمنيات بمسيرة مهنية مشرقة.", "ألف مبروك هذا الإنجاز المستحق، وإلى نجاحات أكبر."],
      self: ["تخرّجت! كل الليالي الطويلة كانت تستحق. إلى الفصل التالي."]
    },
    congrats: {
      partner: ["مبروك يا أجمل خبر! نجاحك فرحتي قبل أن يكون فرحتك.", "كنت أعرف أنك {ستصل|ستصلين}. مبروك، وهذا الورد أول المحتفلين."],
      fam: ["ألف مبروك! نجاحك يستاهل احتفالًا، وهذا الورد أول المحتفلين.", "مبروك من القلب. فرحتنا بك أكبر من أي باقة."],
      friend: ["ألف مبروك! قلت لك إنك {تقدر|تقدرين}. والحين وقت الاحتفال.", "مبروك يا {بطل|بطلة}! نجاحك يفرحني كأنه نجاحي."],
      work: ["تهانينا الحارة بهذا الإنجاز المستحق، مع خالص التمنيات بمزيد من التميز.", "ألف مبروك! نجاح يليق بجهودك واحترافيتك."],
      self: ["فعلتها! هذا الورد احتفال صغير بخطوة كبيرة."]
    },
    newborn: {
      partner: ["مبروك علينا أجمل هدية. شكرًا لأنك {جعلت|جعلتِ} بيتنا أكمل وأجمل."],
      fam: ["ألف مبروك المولود الجديد! يتربّى في عزّكم ويملأ أيامكم فرحًا.", "مبروك ما جاكم! نوّر البيت وزاد الفرح فرحين."],
      friend: ["ألف مبروك! يتربّى في عزّكم، وننتظر نشوف هالضحكة الصغيرة.", "مبروك ما جاكم! أجمل خبر سمعته هالسنة."],
      work: ["أجمل التهاني بقدوم المولود الجديد، مع أطيب الأمنيات بالسعادة لكم جميعًا.", "ألف مبروك! يتربّى في عزّكم، وكل التمنيات الطيبة لعائلتكم."]
    },
    thanks: {
      partner: ["شكرًا لأنك {تجعل|تجعلين} الأيام العادية أجمل.", "شكرًا على كل التفاصيل الصغيرة التي لا {تنتبه|تنتبهين} أنها تعني لي الكثير."],
      mother: ["شكرًا على كل شيء لا يُرى، وكل حب لا يُقال. هذا الورد بعض الامتنان.", "لن تكفي الكلمات، فقلتها بالورد: شكرًا يا أمي."],
      father: ["شكرًا لأنك دائمًا هناك. كل ما فيّ من خير بدأ منك.", "شكرًا على كل تعب لم تذكره يومًا."],
      fam: ["شكرًا لأنك دائمًا في صفّي. وجودك يفرق كثير.", "شكرًا من القلب، على كل شيء."],
      friend: ["شكرًا لأنك {موجود|موجودة} دائمًا في الوقت الصح. وجودك فرق معي كثير.", "بعض الناس شكرهم ما ينقال بالكلام… فقلته بالورد."],
      work: ["شكرًا لدعمك وتعاونك الدائم، وتقديرًا لجهودك التي تصنع الفرق.", "مع خالص الشكر على مهنيتك وروحك الجميلة في العمل."]
    },
    getwell: {
      partner: ["سلامتك يا كل الناس. {ارتح|ارتاحي} وأنا معك، والورد يكمّل الباقي.", "البيت ناقص بدون ضحكتك. سلامتك، {وارجع|وارجعي} لنا بكامل صحتك."],
      fam: ["سلامتك، ما {تشوف|تشوفين} شر. ورد يذكّرك أن الأيام القادمة أخف وأجمل.", "نتمنى لك الشفاء العاجل، {وترجع|وترجعين} لنا بكامل صحتك قريبًا."],
      friend: ["سلامتك ما {تشوف|تشوفين} شر! {ارتح|ارتاحي} زين، ونشوفك قريب بكامل نشاطك.", "سلامتك! هذا الورد يحرسك لين {ترجع|ترجعين} لنا."],
      work: ["أطيب التمنيات بالشفاء العاجل والعودة إلينا بصحة وعافية.", "سلامتك، والمكتب بانتظار عودتك قريبًا."]
    },
    apology: {
      partner: ["أعتذر من قلبي. أحيانًا الورد يقول ما تعجز عنه الكلمات.", "ما كان يليق بك أي زعل. أعتذر… ومكانك في قلبي ما تغيّر."],
      fam: ["أعتذر… ومكانك في قلبي ما تغيّر ولن يتغيّر.", "{سامحني|سامحيني}؛ ما في شيء يستاهل أن يبعدنا."],
      friend: ["أعتذر إن كنت أزعجتك. صداقتنا أغلى من أي سوء فهم.", "أعتذر… أو بالأصح: هذا الورد يعتذر عني."]
    },
    none: {
      partner: ["بدون مناسبة… فقط لأنك أجمل مناسبة في أيامي.", "شفت هالورد وتذكرتك. ما يحتاج سبب أكثر من كذا."],
      mother: ["بدون مناسبة، لأن حبك ما يحتاج مناسبة.", "مر يومي وأنا أفكر فيكِ، فأرسلت لكِ وردًا."],
      father: ["بدون مناسبة؛ فقط لأقول إنك في بالي دائمًا.", "لفتة صغيرة لأكبر سند في حياتي."],
      fam: ["بدون مناسبة… بس لأنك {تستاهل|تستاهلين}.", "تذكرتك اليوم، فقلت أخلّي الورد يسلّم عليك."],
      friend: ["شفت هالورد وتذكرتك. ولا يحتاج سبب أكثر من كذا.", "بدون مناسبة… بس لأن الدنيا أحلى بوجودك."],
      work: ["لمسة ورد بسيطة تقديرًا لروحك الجميلة في الفريق.", "بدون مناسبة، تقديرًا {لزميل يجعل|لزميلة تجعل} العمل أجمل."],
      self: ["بدون مناسبة. لأن الأيام العادية تستحق وردًا أيضًا.", "تذكير لطيف: أنا أستحق الأشياء الجميلة."]
    }
  };
  return { CATS, P, ORDER, REC, OCC, OCC_FOR, MOOD, BUDGET, OPEN, OPEN_NAMED, CLOSE, BODY };
})();
