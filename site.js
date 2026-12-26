// GYMY exercises: multilingual (EN / FR / AR) search and filters over exercises.json and text/<lang>.json.
// Based on GymBells exercises (MIT licensed site code), extended with French & Arabic translations and RTL support.
const $ = (id) => document.getElementById(id);
const SUPPORTED = ["en", "fr", "ar"];
const norm = (s) =>
  String(s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\u064B-\u065F\u0670]/g, "") // strip Arabic tashkeel
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();

const UI = {
  en: {
    dir: "ltr",
    pageTitle: "GYMY Exercises — Multilingual Catalogue",
    navCatalogue: "Catalogue",
    navPrograms: "Programs",
    navLicensing: "Licensing",
    heroTitle: "631 exercises, each drawn at the start and at the end.",
    heroSub: 'Every one has its steps, equipment and muscles, with the worked muscles in red. Available in <strong>English</strong>, <strong>Français</strong> and <strong>العربية</strong> for the GYMY fitness app.',
    heroMeta: 'Free for non-commercial use with credit (<a href="LICENSE">CC BY-NC 4.0</a>). Illustrations by <a href="https://gymbells.gellyfish.dev">GymBells</a>. <a href="programs.html">38 training programs</a> use these exercises.',
    searchPlaceholder: "Search names, e.g. RDL, skull crusher",
    allEquipment: "All equipment",
    bodyweightOnly: "Bodyweight only",
    bodyweight: "Bodyweight",
    allMuscles: "All muscles",
    allLevels: "All levels",
    count: (shown, total) => `${shown} of ${total} exercises`,
    aka: (list) => `Also called ${list}`,
    start: "Start",
    end: "End",
    equipment: "Equipment",
    primaryMuscles: "Primary muscles",
    secondaryMuscles: "Secondary muscles",
    level: "Level",
    mechanic: "Mechanic",
    pattern: "Pattern",
    category: "Category",
    id: "Id",
    swapFor: "Swap for",
    easier: "Easier",
    harder: "Harder",
    usedIn: "Used in",
    close: "Close",
    credit: 'Credit: Exercise illustrations by <a href="https://gymbells.gellyfish.dev">GymBells</a>, CC BY-NC 4.0 · FR/AR translations added by GYMY.',
    loadError: (msg) => `Could not load the catalogue: ${msg}`,
  },
  fr: {
    dir: "ltr",
    pageTitle: "GYMY Exercices — Catalogue Multilingue",
    navCatalogue: "Catalogue",
    navPrograms: "Programmes",
    navLicensing: "Licence",
    heroTitle: "631 exercices, illustrés au début et à la fin.",
    heroSub: 'Chaque exercice inclut les étapes, le matériel et les muscles sollicités en rouge. Disponible en <strong>English</strong>, <strong>Français</strong> et <strong>العربية</strong> pour l’application GYMY.',
    heroMeta: 'Gratuit pour un usage non commercial avec crédit (<a href="LICENSE">CC BY-NC 4.0</a>). Illustrations par <a href="https://gymbells.gellyfish.dev">GymBells</a>. <a href="programs.html">38 programmes d’entraînement</a> utilisent ces exercices.',
    searchPlaceholder: "Rechercher un exercice, ex. RDL, développé, squat",
    allEquipment: "Tout le matériel",
    bodyweightOnly: "Poids du corps uniquement",
    bodyweight: "Poids du corps",
    allMuscles: "Tous les muscles",
    allLevels: "Tous les niveaux",
    count: (shown, total) => `${shown} sur ${total} exercices`,
    aka: (list) => `Aussi appelé : ${list}`,
    start: "Début",
    end: "Fin",
    equipment: "Matériel",
    primaryMuscles: "Muscles principaux",
    secondaryMuscles: "Muscles secondaires",
    level: "Niveau",
    mechanic: "Mécanique",
    pattern: "Schéma",
    category: "Catégorie",
    id: "ID",
    swapFor: "Alternatives",
    easier: "Plus facile",
    harder: "Plus difficile",
    usedIn: "Utilisé dans",
    close: "Fermer",
    credit: 'Crédit : Illustrations d’exercices par <a href="https://gymbells.gellyfish.dev">GymBells</a>, CC BY-NC 4.0 · Traductions FR/AR ajoutées par GYMY.',
    loadError: (msg) => `Impossible de charger le catalogue : ${msg}`,
  },
  ar: {
    dir: "rtl",
    pageTitle: "GYMY تمارين — كتالوج متعدد اللغات",
    navCatalogue: "التمارين",
    navPrograms: "البرامج",
    navLicensing: "الترخيص",
    heroTitle: "631 تمريناً، مع رسوم للبداية والنهاية.",
    heroSub: 'كل تمرين يحتوي على الخطوات، المعدات، والعضلات المستهدفة باللون الأحمر. متوفر بـ <strong>English</strong> و<strong>Français</strong> و<strong>العربية</strong> لتطبيق اللياقة GYMY.',
    heroMeta: 'مجاني للاستخدام غير التجاري مع ذكر المصدر (<a href="LICENSE">CC BY-NC 4.0</a>). الرسوم من <a href="https://gymbells.gellyfish.dev">GymBells</a>. <a href="programs.html">38 برنامجاً تدريبياً</a> تستخدم هذه التمارين.',
    searchPlaceholder: "ابحث عن تمرين، مثلاً: سكوات، ضغط، RDL",
    allEquipment: "كل المعدات",
    bodyweightOnly: "وزن الجسم فقط",
    bodyweight: "وزن الجسم",
    allMuscles: "كل العضلات",
    allLevels: "كل المستويات",
    count: (shown, total) => `${shown} من أصل ${total} تمريناً`,
    aka: (list) => `يُعرف أيضاً بـ: ${list}`,
    start: "البداية",
    end: "النهاية",
    equipment: "المعدات",
    primaryMuscles: "العضلات الأساسية",
    secondaryMuscles: "العضلات المساعدة",
    level: "المستوى",
    mechanic: "النوع",
    pattern: "النمط",
    category: "الفئة",
    id: "المعرّف",
    swapFor: "بدائل",
    easier: "أسهل",
    harder: "أصعب",
    usedIn: "مستخدم في",
    close: "إغلاق",
    credit: 'المصدر: رسوم التمارين من <a href="https://gymbells.gellyfish.dev">GymBells</a> بترخيص CC BY-NC 4.0 · تمت إضافة الترجمة الفرنسية والعربية بواسطة GYMY.',
    loadError: (msg) => `تعذر تحميل الكتالوج: ${msg}`,
  },
};

let currentLang = "en";
let rawExercises = null;
const textCache = {};
let items = [], labels = {}, programs = [], used = {};

const t = () => UI[currentLang] || UI.en;
const label = (group, key) => (labels[group] && labels[group][key]) || key;
const list = (group, keys) => keys.map((k) => label(group, k)).join(currentLang === "ar" ? "، " : ", ");

function detectLang() {
  const param = new URLSearchParams(location.search).get("lang");
  if (SUPPORTED.includes(param)) return param;
  const saved = localStorage.getItem("gymy_lang");
  if (SUPPORTED.includes(saved)) return saved;
  const nav = (navigator.language || "en").slice(0, 2).toLowerCase();
  return SUPPORTED.includes(nav) ? nav : "en";
}

function applyUiChrome() {
  const s = t();
  document.documentElement.lang = currentLang;
  document.documentElement.dir = s.dir;
  document.title = s.pageTitle;
  $("nav-catalogue").textContent = s.navCatalogue;
  $("nav-programs").textContent = s.navPrograms;
  $("nav-licensing").textContent = s.navLicensing;
  $("foot-programs").textContent = s.navPrograms;
  $("foot-licensing").textContent = s.navLicensing;
  $("hero-title").textContent = s.heroTitle;
  $("hero-sub").innerHTML = s.heroSub;
  $("hero-meta").innerHTML = s.heroMeta;
  $("q").placeholder = s.searchPlaceholder;
  $("q").setAttribute("aria-label", s.searchPlaceholder);
  $("close").setAttribute("aria-label", s.close);
  $("cap-start").textContent = s.start;
  $("cap-end").textContent = s.end;
  $("d-credit").innerHTML = s.credit;
  document.querySelectorAll(".lang-switch button[data-lang]").forEach((btn) => {
    btn.setAttribute("aria-pressed", String(btn.dataset.lang === currentLang));
  });
}

function option(select, firstLabel, group, keys) {
  const prev = select.value;
  select.innerHTML = "";
  select.add(new Option(firstLabel, ""));
  for (const k of [...keys].sort((a, b) => label(group, a).localeCompare(label(group, b), currentLang))) {
    select.add(new Option(label(group, k), k));
  }
  select.value = prev;
}

function card(it) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "card";
  b.innerHTML = `<img class="start" loading="lazy" alt="" width="512" height="512"><img class="end" loading="lazy" alt="" width="512" height="512"><span><b></b><small></small></span>`;
  const [start, end] = b.querySelectorAll("img");
  start.src = `images/${it.pose}/start.png`;
  end.src = `images/${it.pose}/end.png`;
  start.alt = `${it.name}, ${t().start}`;
  end.alt = `${it.name}, ${t().end}`;
  b.querySelector("b").textContent = it.name;
  b.querySelector("small").textContent = it.equipment.length ? list("equipment", it.equipment) : t().bodyweight;
  b.onclick = () => { location.hash = it.id; };
  return b;
}

function filter() {
  const words = norm($("q").value).split(" ").filter(Boolean);
  const eq = $("equipment").value, mu = $("muscle").value, lv = $("level").value;
  const shown = items.filter((it) =>
    words.every((w) => it.search.includes(w)) &&
    (!eq || (eq === "-" ? !it.equipment.length : it.equipment.includes(eq))) &&
    (!mu || it.primary_muscles.includes(mu) || it.secondary_muscles.includes(mu)) &&
    (!lv || it.level === lv));
  $("grid").replaceChildren(...shown.map((it) => it.el));
  $("count").textContent = t().count(shown.length, items.length);
}

function show() {
  const s = t();
  const it = items.find((x) => x.id === decodeURIComponent(location.hash.slice(1)));
  const d = $("detail");
  if (!it) { if (d.open) d.close(); return; }
  $("d-name").textContent = it.name;
  $("d-aka").textContent = it.other_names.length ? s.aka(it.other_names.join(currentLang === "ar" ? "، " : ", ")) : "";
  $("d-start").src = `images/${it.pose}/start.png`;
  $("d-start").alt = `${it.name}, ${s.start}`;
  $("d-end").src = `images/${it.pose}/end.png`;
  $("d-end").alt = `${it.name}, ${s.end}`;
  const facts = [
    [s.equipment, it.equipment.length ? list("equipment", it.equipment) : s.bodyweight],
    [s.primaryMuscles, list("muscle", it.primary_muscles)],
    [s.secondaryMuscles, list("muscle", it.secondary_muscles)],
    [s.level, label("level", it.level)],
    [s.mechanic, it.mechanic ? label("mechanic", it.mechanic) : ""],
    [s.pattern, it.pattern ? label("pattern", it.pattern) : ""],
    [s.category, label("category", it.category)],
    [s.id, it.id],
  ].filter(([, v]) => v);
  $("d-facts").replaceChildren(...facts.flatMap(([k, v]) => {
    const dt = document.createElement("dt"), dd = document.createElement("dd");
    dt.textContent = k; dd.textContent = v;
    return [dt, dd];
  }));
  $("d-steps").replaceChildren(...it.steps.map((step) => { const li = document.createElement("li"); li.textContent = step; return li; }));
  const mini = (o) => {
    const a = document.createElement("a");
    a.className = "mini";
    a.href = `#${encodeURIComponent(o.id)}`;
    a.innerHTML = `<img alt="" loading="lazy" width="512" height="512"><span></span>`;
    a.querySelector("img").src = `images/${o.pose}/end.png`;
    a.querySelector("span").textContent = o.name;
    return a;
  };
  const group = (title, nodes, cls) => {
    if (!nodes.length) return [];
    const h = document.createElement("h3"), box = document.createElement("div");
    h.textContent = title; box.className = cls; box.append(...nodes);
    return [h, box];
  };
  const find = (ids) => ids.map((id) => items.find((x) => x.id === id)).filter(Boolean);
  $("d-related").replaceChildren(
    ...group(s.swapFor, find(it.swaps || []).map(mini), "minis"),
    ...group(s.easier, find([it.easier]).map(mini), "minis"),
    ...group(s.harder, find([it.harder]).map(mini), "minis"),
    ...group(s.usedIn, (used[it.id] || []).map((pid) => programs.find((p) => p.id === pid)).filter(Boolean).map((p) => {
      const a = document.createElement("a");
      a.href = `programs.html#${p.id}`; a.textContent = p.name;
      return a;
    }), "usedin"));
  if (!d.open) d.showModal();
  d.scrollTop = 0;
}

async function loadLang(lang) {
  if (!SUPPORTED.includes(lang)) lang = "en";
  currentLang = lang;
  localStorage.setItem("gymy_lang", lang);
  const url = new URL(location.href);
  url.searchParams.set("lang", lang);
  history.replaceState(null, "", url.pathname + url.search + url.hash);

  applyUiChrome();

  if (!textCache[lang]) {
    textCache[lang] = await fetch(`text/${lang}.json`).then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status} for text/${lang}.json`);
      return r.json();
    });
  }
  const enFallback = textCache.en;
  const pack = textCache[lang];
  labels = pack.labels || enFallback.labels;

  items = Object.entries(rawExercises).map(([id, e]) => {
    const tr = (pack.exercises && pack.exercises[id]) || enFallback.exercises[id];
    const en = enFallback.exercises[id];
    const searchTokens = [tr.name, ...(tr.other_names || []), en.name, ...(en.other_names || []), id.replace(/_/g, " ")];
    const it = { id, ...e, name: tr.name, other_names: tr.other_names || [], steps: tr.steps };
    it.search = " " + norm(searchTokens.join(" ")) + " ";
    it.el = card(it);
    return it;
  }).sort((a, b) => a.name.localeCompare(b.name, currentLang));

  const usedKeys = (f) => new Set(items.flatMap(f));
  const eqSel = $("equipment");
  const prevEq = eqSel.value;
  option(eqSel, t().allEquipment, "equipment", usedKeys((it) => it.equipment));
  if (items.some((it) => !it.equipment.length)) eqSel.add(new Option(t().bodyweightOnly, "-"), 1);
  eqSel.value = prevEq;

  option($("muscle"), t().allMuscles, "muscle", usedKeys((it) => [...it.primary_muscles, ...it.secondary_muscles]));

  const lvSel = $("level");
  const prevLv = lvSel.value;
  lvSel.innerHTML = "";
  lvSel.add(new Option(t().allLevels, ""));
  for (const k of ["beginner", "intermediate", "expert"]) {
    if (items.some((it) => it.level === k)) lvSel.add(new Option(label("level", k), k));
  }
  lvSel.value = prevLv;

  filter();
  if ($("detail").open) show();
}

async function main() {
  currentLang = detectLang();
  applyUiChrome();
  const [ex, en] = await Promise.all([
    fetch("exercises.json").then((r) => r.json()),
    fetch("text/en.json").then((r) => r.json()),
  ]);
  rawExercises = ex.exercises;
  textCache.en = en;
  fetch("programs/index.json").then((r) => r.json()).then((p) => { programs = p.programs; used = p.used; show(); }).catch(() => {});

  for (const id of ["q", "equipment", "muscle", "level"]) $(id).addEventListener("input", filter);
  document.querySelectorAll(".lang-switch button[data-lang]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.dataset.lang !== currentLang) loadLang(btn.dataset.lang).catch((e) => { $("count").textContent = t().loadError(e.message); });
    });
  });
  $("close").onclick = () => $("detail").close();
  $("detail").addEventListener("close", () => { if (location.hash) history.replaceState(null, "", location.pathname + location.search); });
  $("detail").addEventListener("click", (e) => { if (e.target === $("detail")) $("detail").close(); });
  window.addEventListener("hashchange", show);

  await loadLang(currentLang);
  show();
}

main().catch((e) => { $("count").textContent = t().loadError(e.message); });
