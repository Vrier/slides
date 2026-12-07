/* ============================================================
   shared/prag1-meta.js — LIU22012 Pragmatics I
   The undergraduate introduction, Hilary term. Split from
   prag-meta.js (LI7862 Linguistic Pragmatics) on 2026-12-07, when
   Pragmatics I took its own 12-week structure for Hilary 2027.
   Same global API (MODULE_SECTIONS / LENSES / WEEKS / getWeek)
   so the rail filler can read it unchanged.

   The four lenses keep their CSS *keys* (empirical / historical /
   formal / typological); the FOURTH is labelled "Applied", as in
   LI7862, with glyph id g-app.
   ------------------------------------------------------------
   Plan and what each week carries: docs/pragmatics-1-course-plan.md.
   Lens framing (q/d) is filled in as each week's deck is authored.
   ============================================================ */

window.MODULE_SECTIONS = [
  "Foundations",                      // 0 — wk 1
  "Speech Acts",                      // 1 — wk 2
  "Implicature",                      // 2 — wk 3
  "Games",                            // 3 — wk 4
  "Presupposition & Common Ground",   // 4 — wk 5, 6
  "Reading Week",                     // 5 — wk 7
  "Discourse Structure",              // 6 — wk 8
  "Information",                      // 7 — wk 9, 10
  "Politeness",                       // 8 — wk 11
  "Frameworks",                       // 9 — wk 12
];

/* Fixed teaching order. key = CSS hook (unchanged); label = what
   the student sees; glyph = <use href="#…"> id used in markup. */
window.LENSES = [
  { key: "empirical",   label: "Empirical",  glyph: "g-emp", roman: "I",
    prompt: "What utterance data motivates this?" },
  { key: "historical",  label: "Historical", glyph: "g-his", roman: "II",
    prompt: "Who developed this, and in what context?" },
  { key: "formal",      label: "Formal",     glyph: "g-for", roman: "III",
    prompt: "What analytical machinery do we need?" },
  { key: "typological", label: "Applied",    glyph: "g-app", roman: "IV",
    prompt: "How does it play out in real social use?" },
];

/* section = index into MODULE_SECTIONS. figures = key figures the
   week covers (drives historical framing + the workspace card). */
window.WEEKS = [
  { no: 1,  title: "Pragmatic Meaning", section: 0,
    figures: ["Logical Positivism", "Wittgenstein"],
    note: "Carries deixis and indexicals: the first case of meaning depending on context", lenses: blankLenses() },

  { no: 2,  title: "Speech Acts", section: 1,
    figures: ["Austin", "Searle"], lenses: blankLenses() },

  { no: 3,  title: "Implicature", section: 2,
    figures: ["Grice"],
    note: "Carries non-literal language: metaphor, irony and hyperbole as quality flouts", lenses: blankLenses() },

  { no: 4,  title: "Games & Mind Reading", section: 3,
    figures: ["Nash", "Lewis"], lenses: blankLenses() },

  { no: 5,  title: "Presupposition", section: 4,
    figures: ["Russell", "Frege", "Strawson"], lenses: blankLenses() },

  { no: 6,  title: "Common Ground & Projection", section: 4,
    figures: ["Stalnaker", "Heim"], lenses: blankLenses() },

  { no: 7,  title: "Reading Week", section: 5, reading: true, lenses: blankLenses() },

  { no: 8,  title: "Questions & Information Structure", section: 6,
    figures: ["Roberts", "Rooth", "Potts"],
    note: "Questions under discussion, focus and contrastive topic, at-issue content", lenses: blankLenses() },

  { no: 9,  title: "Information", section: 7,
    figures: ["Bayes", "Shannon"], lenses: blankLenses() },

  { no: 10, title: "Efficient Communication", section: 7,
    figures: ["Zipf", "Horn"], lenses: blankLenses() },

  { no: 11, title: "Politeness", section: 8,
    figures: ["Brown", "Levinson"], lenses: blankLenses() },

  { no: 12, title: "Pragmatic Frameworks", section: 9,
    figures: ["Horn", "Sperber & Wilson", "Frank & Goodman", "Chierchia"],
    note: "Neo-Gricean, Relevance Theory, RSA and Grammaticalism compared; returns to non-literal language", lenses: blankLenses() },
];

function blankLenses() {
  return { empirical: { q: "", d: "" }, historical: { q: "", d: "" }, formal: { q: "", d: "" }, typological: { q: "", d: "" } };
}

window.getWeek = function (no) { return window.WEEKS.find((w) => w.no === Number(no)); };

/* Module-level documents. Single-coded since 2026-12-07 (the MPhil twin LI7862
   keeps its own catalogue, prag-meta.js, and its own week files).
   Coordinated by Dr Conor Pyle. Weightings from the 2025-26 handbook.
   status: 'none' until authored. */
window.MODULE = {
  default: "liu22012",
  identities: [
    { key: "liu22012", code: "LIU22012", name: "Pragmatics I", term: "Semester 2 / Hilary", coordinator: "Dr Conor Pyle",
      overview: { file: "overview-liu22012.html", status: "ready" },
      assessments: [
        { no: 1, title: "Assessment 1", weight: 20, file: "assessments/liu22012-a1.html", status: "none" },
        { no: 2, title: "Assessment 2", weight: 20, file: "assessments/liu22012-a2.html", status: "none" },
        { no: 3, title: "Assessment 3", weight: 60, file: "assessments/liu22012-a3.html", status: "none" },
      ] },
  ],
};
