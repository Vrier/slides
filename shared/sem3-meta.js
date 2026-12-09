/* ============================================================
   shared/sem3-meta.js — LIU44010 Semantics III
   Final-year (Senior Sophister) module on clause-embedding
   predicates. Restructured Dec 2026 for Hilary 2027: week 1 lays
   the foundations (clause-embedding verbs, intensional semantics);
   every other taught week is built around a pair of verbs, and
   the tools each needs are taught in that week. Data from DACE
   (dace.tstephen.com) runs through every week.
   Weeks 10–12 are student presentations, each on a verb pair
   from window.SEM3_TOPICS (below).

   Same global API (MODULE_SECTIONS / WEEKS / getWeek) so the rail
   filler (sem3-rail.js) reads it unchanged. Full plan lives in
   docs/semantics-3-course-plan.md.
   ============================================================ */

window.MODULE_SECTIONS = [
  "Introduction",          // 0 — wk 1
  "Predicate Families",    // 1 — wk 2–6, 8, 9
  "Reading Week",          // 2 — wk 7
  "Presentations",         // 3 — wk 10, 11, 12
];

/* section = index into MODULE_SECTIONS. figures = key figures the week covers
   (to fill in as each week is planned). */
window.WEEKS = [
  { no: 1,  title: "Clause-Embedding Verbs and Intensional Semantics", section: 0, figures: [] },
  { no: 2,  title: "Believing and Knowing",          section: 1,figures: [] },
  { no: 3,  title: "Discovering and Finding Out",    section: 1,figures: [] },
  { no: 4,  title: "Asking and Wondering",           section: 1,figures: [] },
  { no: 5,  title: "Wanting and Hoping",             section: 1,figures: [] },
  { no: 6,  title: "Saying and Telling",             section: 1,figures: [] },
  { no: 7,  title: "Reading Week",                   section: 2, reading: true },
  { no: 8,  title: "Annoying and Being Surprised",   section: 1,figures: [] },
  { no: 9,  title: "Explaining and Proving",         section: 1,figures: [] },
  { no: 10, title: "Student Presentations",          section: 3, present: true },
  { no: 11, title: "Student Presentations",          section: 3, present: true },
  { no: 12, title: "Student Presentations",          section: 3, present: true },
];

/* Potential student weeks: verb pairs for the presentation block (weeks 10–12),
   each with the data it raises and the tools it needs. Any of them can be
   promoted to a taught week by swapping it into WEEKS above. */
window.SEM3_TOPICS = [
  { title: "Believing and Thinking",      blurb: "Both neg-raising, both reject whether, one Hintikka entry; they split on noun phrases (believe the rumour, *think the rumour).", tools: "Possible worlds, Hintikka, neg-raising" },
  { title: "Remembering and Forgetting",  blurb: "One verb, three frames: remember that (factive), remember to (implicative), remember -ing (experiential).", tools: "Control, de se, centred worlds" },
  { title: "Ordering and Insisting",      blurb: "Insist that he is here vs insist that he be here: mood alone changes the meaning. Object control with order and persuade.", tools: "Mandative subjunctive, priority orderings" },
  { title: "Doubting and Being Certain",  blurb: "Certain whether is good only under negation; doubt that vs doubt whether.", tools: "Triviality as an explanation of selection" },
  { title: "Seeing and Hearing",          blurb: "See that vs see him leave: epistemic vs direct perception.", tools: "Situations and events" },
  { title: "Trying and Managing",         blurb: "What follows from managed to and didn't manage to.", tools: "Implicative entailments, control" },
  { title: "Seeming and Appearing",       blurb: "Seems that, seems to, seems like.", tools: "Raising vs control, evidential inference" },
  { title: "Amusing and Annoying",        blurb: "Clauses as subjects, extraposition, I am amused that.", tools: "Psych-verb argument structure" },
  { title: "Promising and Persuading",    blurb: "Subject vs object control; persuade that vs persuade to.", tools: "Control, belief vs intention" },
  { title: "Intending and Deciding",      blurb: "Intention reports; decide that vs decide to.", tools: "De se, commitment vs preference" },
  { title: "Imagining and Dreaming",      blurb: "Counterfactual attitudes, dream reports, imagine -ing.", tools: "Centred worlds, counterparts" },
  { title: "Pretending and Lying",        blurb: "Why languages seem to lack contrafactive verbs.", tools: "The veridicality typology, lexical gaps" },
  { title: "Confessing and Admitting",    blurb: "Speech verbs that look factive.", tools: "The communicative factive gap" },
  { title: "Whispering and Shouting",     blurb: "Manner-of-speaking verbs, extraction, that-omission.", tools: "Bridge effects, backgrounding" },
  { title: "Finding and Considering",     blurb: "Find it boring: small clauses, subjective complements only.", tools: "Predicates of personal taste" },
  { title: "Wishing and Being Glad",      blurb: "Counterfactual vs factive desire; fake past under wish.", tools: "Preference orderings (Heim), extended from Wanting and Hoping" },
  { title: "Fearing and Worrying",        blurb: "Preference plus uncertainty; expletive negation in French; parenthetical I fear.", tools: "Preference orderings, parentheticals" },
  { title: "Caring and Mattering",        blurb: "Relevance predicates that take both clause types without being veridical.", tools: "Reductions between declaratives and questions" },
  { title: "Knowing How and Learning To", blurb: "Infinitival questions and ability.", tools: "Know-how as know-wh (Stanley & Williamson)" },
];

window.getWeek = function (no) { return window.WEEKS.find((w) => w.no === Number(no)); };

/* Module-level documents. Single Year-4 proseminar (LIU44010) — no twin.
   Two assessments per the TJH Linguistics handbook 2025-26: Participation 30% +
   Research paper 70%. status: 'none' until authored — reserves the room. */
window.MODULE = {
  default: "liu44010",
  identities: [
    { key: "liu44010", code: "LIU44010", name: "Semantics III", term: "Semester 2 / Hilary", coordinator: "Dr Thomas Stephen",
      overview: { file: "overview-liu44010.html", status: "none" },
      assessments: [
        { no: 1, title: "Participation & discussion-leading", weight: 30, file: "assessments/liu44010-a1.html", status: "none" },
        { no: 2, title: "Research paper", weight: 70, file: "assessments/liu44010-a2.html", status: "none" },
      ] },
  ],
};
