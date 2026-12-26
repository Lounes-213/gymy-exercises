// GYMY exercises: multilingual programs page (EN / FR / AR exercise names & UI labels).
// Based on GymBells exercises (MIT licensed site code).
const $ = (id) => document.getElementById(id);
const el = (tag, text, cls) => { const e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; };
const SUPPORTED = ["en", "fr", "ar"];
const norm = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const UNITS = { seconds: " s", minutes: " min", metres: " m" };

const UI = {
  en: {
    dir: "ltr",
    pageTitle: "GYMY exercises: training programs",
    navCatalogue: "Catalogue", navPrograms: "Programs", navLicensing: "Licensing",
    heroTitle: "38 training programs, written out in full.",
    heroSub: "Every day, exercise, set and rest, with a picture of each exercise and the swaps you can make. Exercise names adapt to <strong>EN</strong>, <strong>FR</strong> and <strong>AR</strong>.",
    searchPlaceholder: "Search programs, e.g. dumbbell, 5×5",
    allLevels: "All levels", anyDays: "Any number of workouts",
    back: "All programs",
    count: (s, t) => `${s} of ${t} programs`,
    workouts: (n) => `${n} ${n === 1 ? "workout" : "workouts"}`,
    weeks: (n) => `${n} weeks`,
    rest: (s) => `Rest ${s}`,
    swaps: (n) => `${n} ${n === 1 ? "swap" : "swaps"}`,
    optional: "Optional",
    startWeight: (w) => `Start around ${w} kg`,
    superset: (o) => `Superset with exercise ${o}`,
    levels: { beginner: "Beginner", intermediate: "Intermediate", advanced: "Advanced", expert: "Expert" },
  },
  fr: {
    dir: "ltr",
    pageTitle: "GYMY exercices : programmes d’entraînement",
    navCatalogue: "Catalogue", navPrograms: "Programmes", navLicensing: "Licence",
    heroTitle: "38 programmes d’entraînement complets.",
    heroSub: "Chaque séance, exercice, série et temps de repos, avec l’image et les alternatives. Les noms d’exercices s’adaptent en <strong>EN</strong>, <strong>FR</strong> et <strong>AR</strong>.",
    searchPlaceholder: "Rechercher un programme, ex. dumbbell, 5×5",
    allLevels: "Tous les niveaux", anyDays: "Nombre de séances",
    back: "Tous les programmes",
    count: (s, t) => `${s} sur ${t} programmes`,
    workouts: (n) => `${n} ${n === 1 ? "séance" : "séances"}`,
    weeks: (n) => `${n} semaines`,
    rest: (s) => `Repos ${s}`,
    swaps: (n) => `${n} ${n === 1 ? "alternative" : "alternatives"}`,
    optional: "Optionnel",
    startWeight: (w) => `Début vers ${w} kg`,
    superset: (o) => `Superset avec l’exercice ${o}`,
    levels: { beginner: "Débutant", intermediate: "Intermédiaire", advanced: "Avancé", expert: "Expert" },
  },
  ar: {
    dir: "rtl",
    pageTitle: "GYMY تمارين: البرامج التدريبية",
    navCatalogue: "التمارين", navPrograms: "البرامج", navLicensing: "الترخيص",
    heroTitle: "38 برنامجاً تدريبياً مفصلاً.",
    heroSub: "كل حصة، تمرين، مجموعة ووقت راحة، مع صورة لكل تمرين والبدائل الممكنة. أسماء التمارين تظهر بـ <strong>EN</strong> و<strong>FR</strong> و<strong>AR</strong>.",
    searchPlaceholder: "ابحث عن برنامج، مثلاً: dumbbell, 5×5",
    allLevels: "كل المستويات", anyDays: "عدد الحصص",
    back: "كل البرامج",
    count: (s, t) => `${s} من أصل ${t} برنامجاً`,
    workouts: (n) => `${n} حصص`,
    weeks: (n) => `${n} أسابيع`,
    rest: (s) => `راحة ${s}`,
    swaps: (n) => `${n} بدائل`,
    optional: "اختياري",
    startWeight: (w) => `ابدأ بحوالي ${w} كغ`,
    superset: (o) => `سوبرسيت مع التمرين ${o}`,
    levels: { beginner: "مبتدئ", intermediate: "متوسط", advanced: "متقدم", expert: "خبير" },
  },
};

let currentLang = "en";
let index = [], exercises = {}, names = {}, rawIdx = null;
const textCache = {};
const t = () => UI[currentLang] || UI.en;

const range = (a, b, unit) => (a === b ? `${a}` : `${a}\u2013${b}`) + (unit || "");
const restFmt = (s) => (s % 60 ? `${s} s` : `${s / 60} min`);
const meta = (p) => [t().levels[p.level] || p.level, t().workouts(p.days), p.weeks ? t().weeks(p.weeks) : ""].filter(Boolean).join(" \u00b7 ");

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
  $("nav-catalogue").textContent = s.navCatalogue;
  $("nav-programs").textContent = s.navPrograms;
  $("nav-licensing").textContent = s.navLicensing;
  $("foot-catalogue").textContent = s.navCatalogue;
  $("foot-licensing").textContent = s.navLicensing;
  $("hero-title").textContent = s.heroTitle;
  $("hero-sub").innerHTML = s.heroSub;
  $("q").placeholder = s.searchPlaceholder;
  $("back-link").textContent = s.back;
  document.querySelectorAll(".lang-switch button[data-lang]").forEach((btn) => {
    btn.setAttribute("aria-pressed", String(btn.dataset.lang === currentLang));
  });
}

function filter() {
  const words = norm($("q").value).split(" ").filter(Boolean), lv = $("level").value, days = $("days").value;
  const shown = index.filter((p) => words.every((w) => p.search.includes(w)) && (!lv || p.level === lv) && (!days || String(p.days) === days));
  $("plist").replaceChildren(...shown.map((p) => p.el));
  $("count").textContent = t().count(shown.length, index.length);
}

function row(e) {
  const ex = exercises[e.catalogueId], li = el("li", null, "ex");
  const img = el("img");
  img.src = `images/${ex.pose}/end.png`; img.alt = ""; img.loading = "lazy"; img.width = img.height = 512;
  const body = el("div");
  const a = el("a", names[e.catalogueId] || e.name);
  a.href = `index.html?lang=${currentLang}#${encodeURIComponent(e.catalogueId)}`;
  const head = el("p", null, "ex-head");
  head.append(a, el("span", `${e.sets} \u00d7 ${range(e.repRangeMin, e.repRangeMax, UNITS[e.measure])}`, "num"));
  body.append(head);
  const notes = [];
  if (e.setPlan) notes.push(e.setPlan.map((s) => range(s.repRangeMin, s.repRangeMax) + (s.weightFactor !== 1 ? ` @ ${Math.round(s.weightFactor * 100)}%` : "")).join(", "));
  if (e.defaultWeight) notes.push(t().startWeight(e.defaultWeight));
  if (e.restSeconds) notes.push(t().rest(restFmt(e.restSeconds)));
  if (e.supersetWithOrder) notes.push(t().superset(e.supersetWithOrder));
  if (e.isOptional) notes.push(t().optional);
  if (e.notes) notes.push(e.notes);
  if (notes.length) body.append(el("p", notes.join(" \u00b7 "), "ex-notes"));
  if (e.swaps && e.swaps.length) {
    const d = el("details"), p = el("p");
    d.append(el("summary", t().swaps(e.swaps.length)));
    e.swaps.forEach((id, i) => {
      const s = el("a", names[id] || id);
      s.href = `index.html?lang=${currentLang}#${encodeURIComponent(id)}`;
      p.append(i ? (currentLang === "ar" ? "، " : ", ") : "", s);
    });
    d.append(p);
    body.append(d);
  }
  li.append(img, body);
  return li;
}

async function show() {
  const id = decodeURIComponent(location.hash.slice(1)), p = index.find((x) => x.id === id);
  $("list-view").hidden = !!p;
  $("program").hidden = !p;
  if (!p) { document.title = t().pageTitle; return; }
  const prog = await fetch(`programs/${p.id}.json`).then((r) => r.json());
  document.title = `${prog.name}: GYMY`;
  $("p-name").textContent = prog.name;
  $("p-text").textContent = prog.description;
  $("p-meta").textContent = meta(p);
  $("p-phases").replaceChildren(...prog.phases.map((ph) => {
    const sec = el("section");
    const weeks = ph.weekEnd ? `${range(ph.weekStart, ph.weekEnd)}` : `${ph.weekStart}+`;
    sec.append(el("h2", prog.phases.length > 1 ? `${ph.name} (${weeks})` : ph.name));
    const about = [ph.description, ph.restBetweenExercises ? t().rest(restFmt(ph.restBetweenExercises)) : ""].filter(Boolean).join(". ").replace("..", ".");
    if (about) sec.append(el("p", about));
    const days = el("div", null, "days");
    days.append(...[...ph.workoutDays].sort((a, b) => a.dayNumber - b.dayNumber).map((d) => {
      const box = el("div", null, "day");
      box.append(el("b", d.name));
      const ol = el("ol");
      ol.append(...[...d.exercises].sort((a, b) => a.order - b.order).map(row));
      box.append(ol);
      return box;
    }));
    sec.append(days);
    return sec;
  }));
  window.scrollTo(0, 0);
}

function buildList() {
  index = rawIdx.programs.map((p) => {
    const a = el("a", null, "prow");
    a.href = `#${p.id}`;
    a.append(el("b", p.name), el("span", p.description, "ptext"), el("span", meta(p), "num"));
    return { ...p, el: a, search: " " + norm(`${p.name} ${p.description}`) + " " };
  });
  const lvSel = $("level"); const prevLv = lvSel.value;
  lvSel.innerHTML = ""; lvSel.add(new Option(t().allLevels, ""));
  for (const k of Object.keys(t().levels)) if (index.some((p) => p.level === k)) lvSel.add(new Option(t().levels[k], k));
  lvSel.value = prevLv;
  const dSel = $("days"); const prevD = dSel.value;
  dSel.innerHTML = ""; dSel.add(new Option(t().anyDays, ""));
  for (const n of [...new Set(index.map((p) => p.days))].sort((a, b) => a - b)) dSel.add(new Option(t().workouts(n), n));
  dSel.value = prevD;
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
    textCache[lang] = await fetch(`text/${lang}.json`).then((r) => r.json());
  }
  names = Object.fromEntries(Object.entries(textCache[lang].exercises).map(([id, tr]) => [id, tr.name]));
  buildList();
  filter();
  show();
}

async function main() {
  currentLang = detectLang();
  applyUiChrome();
  const [idx, ex, en] = await Promise.all([
    fetch("programs/index.json").then((r) => r.json()),
    fetch("exercises.json").then((r) => r.json()),
    fetch("text/en.json").then((r) => r.json()),
  ]);
  rawIdx = idx;
  exercises = ex.exercises;
  textCache.en = en;
  for (const id of ["q", "level", "days"]) $(id).addEventListener("input", filter);
  document.querySelectorAll(".lang-switch button[data-lang]").forEach((btn) => {
    btn.addEventListener("click", () => { if (btn.dataset.lang !== currentLang) loadLang(btn.dataset.lang); });
  });
  window.addEventListener("hashchange", show);
  await loadLang(currentLang);
}

main().catch((e) => { $("count").textContent = `Could not load the programs: ${e.message}`; });
