# Semantics I / Describing Meaning: LIU11011 / LI7869

**Trinity College Dublin · Dr. Thomas Stephen · Semester 2 / Hilary · 2026–2027**
*Dual-coded: the undergraduate Semantics I and the MPhil Describing Meaning share
these weeks.*

> **Revision note (2026-12-07).** Restructured for Hilary 2027. The topic weeks stay,
> and λ-calculus now runs alongside them using COMPOSE: a composition week with
> pronouns and binding, then a modification week. Events and thematic roles merge
> into one week. Modality leaves the module, since Semantics II opens with it and
> assumes nothing from Semantics I.

## Workspace mapping

12-slot workspace, 11 taught weeks, reading week at 7.

| WS wk | Topic | Files on 2026-12-07 |
|---|---|---|
| 1 | What is Meaning? | as before |
| 2 | Sentences and Connectives | as before (scaffold) |
| 3 | Predicates and Set Theory | as before; predicate logic, variables and assignments belong here |
| 4 | Types, λ and Binding | **new, not built** |
| 5 | Modification | **new, not built** |
| 6 | Generalised Quantifiers | deck, handout, homework from old week 5; readings already here |
| 7 | **Reading Week** | |
| 8 | Quantifiers and Scope | deck, handout, homework from old week 6; readings from old week 5 |
| 9 | Events and Thematic Roles | old week 8 (Verbs & Events) |
| 10 | Stuff and Things | old week 4 |
| 11 | Aktionsart and Time | old week 10 |
| 12 | Tense and Aspect | old week 11 |

Parked, unlinked from the hub: `weeks-semantics1/parked-thematic-roles/` (old week 9)
and `weeks-semantics1/parked-modality/` (old week 12). They still read "Week 9" and
"Week 12" inside. Their decks carry `data-week="parked-…"`, which `week-meta.js`
resolves through `PARKED_WEEKS`, so the rail shows "Parked" and the old title.

Moved pages were renumbered inside (titles, footers, due dates, cross-references).
Their content is otherwise unchanged from Hilary 2026.

Catalogue: `shared/week-meta.js`; rail: `shared/deck-rail.js`; no theme override.

---

## Week notes

Decisions from the planning chat of 6 and 7 December 2026. Content for the new weeks
is still to be planned in text and agreed before building.

**4 · Types, λ and Binding.** Types, λ and function application; pronouns as
variables (a free pronoun is true or false relative to an assignment); λ-abstraction
binds a variable, and a bound pronoun is one caught by that abstraction. Week 3 sets
it up with variables and assignments. The hardest jump in the module: a few
derivations by hand before COMPOSE takes over. Predicate modification and adjectives
move to week 5.

**5 · Modification.** Adjectives (intersective, subsective, privative) and relative
clauses (λ-abstraction over the gap, then predicate modification with the noun). A
second week of practice on week 4's rules, on new data.

**8 · Quantifiers and Scope.** Quantifier raising reuses the abstraction step of
weeks 4 and 5.

**9 · Events and Thematic Roles.** The events week plus the part of thematic roles
that composes: neo-Davidsonian roles and severing the external argument. UTAH,
lexical conceptual structure and Reinhart's features drop out. The parked deck is
the source for anything brought back.

**10 · Stuff and Things.** Now sits next to Aktionsart, for Bach's parallel between
mass and count and atelic and telic.

Keep the new rules few: function application and predicate modification (weeks 4 and
5), λ-abstraction for binding and scope (weeks 4, 5, 8), event closure (week 9).
Every other week composes one sentence of its own in COMPOSE. The engine in
`shared/compose-kit/` has function application, predicate modification and predicate
abstraction.

## Last year's material (2025–26), added 2026-12-07

Thomas's Semantics I (LIU11011) lecture and handout PDFs from Hilary 2026, placed in the
week each one feeds and listed on the hub as draft rows (`l25`/`h25`, and `l25b`/`h25b` for a
second set). They are sources to build the Hilary 2027 weeks from; the hub's other rows are
unchanged.

| WS wk | Files | 2025–26 source |
|---|---|---|
| 1 | `lecture-2025-26.pdf`, `handout-2025-26.pdf` | Week 1 lecture (What is Meaning?) and workshop handout |
| 2 | `lecture-2025-26.pdf`, `handout-2025-26.pdf` | Week 2 lecture (Sentences and Connectives); week 3 seminar handout on truth tables |
| 3 | `lecture-2025-26.pdf` | Week 3 lecture (Predicates and Individuals) |
| 5 | (links to week 3's lecture) | Its intersective modification section |
| 6 | `lecture-2025-26.pdf`, `handout-2025-26.pdf` | Week 5 lecture and handout (Determiners and Generalised Quantifiers) |
| 8 | `lecture-2025-26.pdf`, `handout-2025-26.pdf` | Week 6 lecture and exercises (Quantifiers and Scope) |
| 9 | `lecture-2025-26.pdf`; `lecture-2025-26-roles.pdf`, `handout-2025-26-roles.pdf` | Week 8 lecture (Event Semantics); week 9 lecture and handout (Thematic Roles) |
| 10 | `lecture-2025-26.pdf`, `handout-2025-26.pdf` | Week 4 lecture and handout (Stuff and Things) |
| 11 | `lecture-2025-26.pdf`, `handout-2025-26.pdf` | Week 10 lecture and handout (Aktionsart) |
| 12 | `lecture-2025-26.pdf` | Week 11 lecture (Tense and Aspect) |

Not uploaded: the week 8 events handout, the week 11 tense handout and the week 12
modality lecture (the Describing Meaning versions are in `pdfs/`).

**No λ-calculus in last year's course.** None of the 2025–26 Semantics I or Describing
Meaning PDFs uses λ or types; the λ material in `weeks-semantics2/semantics-i-summary.html`
was added for the Semantics II refresher. Week 4 (Types, λ and Binding) has no source from
last year, and week 5 has only the week 3 lecture's section on intersective modification.
Coppock and Champollion and the COMPOSE worksheets for the ESSLLI course are the nearest
starting points.

## Open points

- Week 9's files are still the Verbs & Events week as taught; the roles material is
  not merged in yet.
- Considered and left out: definite descriptions, negation and polarity items, sense
  relations, a gradable adjectives and vagueness week, semantic fieldwork methods.
- `shared/_readings-data.md` and the week 2 deck (Truth & Reference scaffold) predate
  this structure.
