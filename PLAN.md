# PLAN.md — slides.tstephen.com (Trinity Teaching Workspace)

Plan of record. Repo: `github.com/Vrier/slides`. This file is the only memory
between sessions — read it first, append to §Session log every session, commit
it every session.

## What this repo is

The **Trinity teaching workspace** — five formal semantics & pragmatics
modules (weekly deck · handout · readings · homework), served at
**https://slides.tstephen.com**. `CLAUDE.md` is the authoring guide: modules,
catalogues, rails, themes, reference weeks, per-artifact recipes. Read it
before building any week.

History note: this repo briefly hosted a research-talks scaffold (hub +
`templates/deck/` + demo deck, commits up to 2026-07-11); Thomas repointed it
to host the teaching workspace instead. The talks scaffold lives in git
history (`git log` around "Bootstrap slides workspace") and can be resurrected
when a home for research talks is decided (still open — see W-open below).

## Infrastructure (standard static recipe — never any other path)

- Serve: Caddy on the Hetzner VPS (167.233.233.109), block
  `slides.tstephen.com { root * /srv/slides, file_server, encode gzip }`.
- Deploy: push to `main` → GitHub Actions runs `npm test` → SSHes as
  `compose@167.233.233.109` → `git -C /srv/slides fetch origin main && git -C
  /srv/slides reset --hard origin/main`. No restarts. CI red = no deploy.
- `DEPLOY_SSH_KEY` Actions secret: base64 of the `gha-slides` key
  (provisioned & proven green 2026-07-11). Workflow tries `base64 -d` first,
  falls back to raw.
- Repo deploy key `.deploy-key`(+`.pub`) in the repo root, gitignored, unique
  to this repo, added on GitHub WITH write access. Cowork pushes with:
  `GIT_SSH_COMMAND="ssh -i .deploy-key -o IdentitiesOnly=yes -o StrictHostKeyChecking=accept-new" git push origin HEAD:main`
- Claude chat sessions push directly once Thomas says yes (since
  2026-11-23); see CLAUDE.md § 6 Deploy.
- One-time setup recipe: `DEPLOY.md` (already done for this repo).

## Checks — `npm test`

`node scripts/check.mjs`, no dependencies: every local `href`/`src` in every
HTML file resolves; no NUL bytes / empty text files (host-tool truncation
guard); `<div>` balance (legacy imbalances frozen in `DIV_BASELINE` — new
files must balance, changes to legacy counts fail); every `deck.html` loads
`deck-stage.js` and has ≥1 slide; the hub's `WEEKS`/`IDENTITIES` mirror the
five `shared/*-meta.js` catalogues (week set · title · section name ·
reading/present flags · identity codes+names — the CLAUDE.md double-entry
gotcha, now CI-enforced); no leftover merge-conflict markers in any text
file (added 2026-11-23); every PDF in shared/pdf-list.js exists, with a warning
for hub pages whose PDF is missing or out of date (added 2026-11-24). Add a
check for every feature you ship.

## Work items

- [x] **T1 — Import**: teaching workspace (5 modules, hub, shared, docs,
      pdfs/uploads — 248 files) replaces the talks scaffold; docs repointed
      teaching.tstephen.com → slides.tstephen.com; checks adapted.
- [ ] **T2 — Ongoing weekly authoring** per CLAUDE.md (e.g. Semantics II
      weeks are readings-only; `sem2-rail.js` doesn't exist yet).
- [ ] **W-open — Research talks home**: undecided. The scaffold (hub keyed on
      `shared/decks.js`, `templates/deck/`, `talk-rail.js`, `examples.css`,
      demo deck) is in git history, ready to transplant to a new repo/
      subdomain when Thomas picks one.

## Working discipline

Start green (`npm test` before touching anything) · stay in scope · end green
· update §Session log · commit (docs in the same commit as the code they
describe) · push · verify live with curl after each deploy. Never push red.
If repo and docs disagree, the repo wins — verify, then fix the doc.
Hub gotcha (from CLAUDE.md): week status/title changes must update BOTH the
module's `shared/*-meta.js` AND the `WEEKS` array in `index.html`.

Cowork gotchas: edits to EXISTING files go through the sandbox shell (python
heredocs with exact-anchor asserts); Write tool for NEW files only. Absolute
paths every bash call. Template-token substitution by split/join, never
`String.replace` (content contains `$`-sequences). The mounted folder can't
hold `.git` — keep the git database in the sandbox
(`GIT_DIR=/tmp/slides.git GIT_WORK_TREE=<mounted repo>`) or clone fresh from
GitHub (the repo is the source of truth).

## Session log

*(append one entry per session: date · what shipped · surprises/decisions ·
what the next session must know)*

### 2026-07-11 — bootstrap (research-talks scaffold, since superseded)

- Shipped W1–W4 of the original talks plan: vendored deck system, hub +
  `decks.js`, `templates/deck/`, demo deck, checks, deploy pipeline; site
  live and verified. Full details in this file's history at that commit.
- **Deploy debugging (worth keeping):** first deploys failed with Permission
  denied — the `DEPLOY_SSH_KEY` value was never actually authorized for
  compose@VPS, then a regenerated key's halves drifted (pubkey installed ≠
  private key in the secret). Fixed by generating the pair ON the VPS in one
  sitting (`gha-slides`, SHA256:j7oTNRHf…) and pasting its base64 into the
  secret immediately. Diagnosis trick: temporarily have the workflow push its
  `ssh -v` transcript to a ci-debug branch (Actions logs aren't API-readable
  without auth). Scaffolding removed after; the key transited chat once —
  rotate at leisure.

### 2026-07-11 (later) — pivot: this repo now hosts the teaching workspace

- **Shipped:** replaced repo content with the Trinity teaching export
  (zip → 248 files, verified by checksum against the source). Docs repointed
  to slides.tstephen.com; kept the proven deploy workflow (`npm test` +
  `/srv/slides` pull) and the same deploy key/secret — zero server-side
  changes needed. `scripts/check.mjs` rewritten to generic integrity checks
  (links / NUL / div balance / deck sanity); deck-catalogue checks dropped
  (they were talks-specific).
- **Surprises:** 14 legacy files have unbalanced `<div>`s (render fine —
  browsers auto-close); frozen as `DIV_BASELINE` in check.mjs rather than
  editing working teaching materials.
- **Decisions:** research-talks hosting deliberately left open (W-open); the
  talks scaffold is recoverable from git history. The separate `Vrier/
  teaching` repo prepared earlier this session was never created on GitHub —
  abandoned, local copy deleted.
- **Mobile pass:** decks were already touch-ready (deck-stage: tap-to-
  advance, auto-scale, rail hidden <640px). Added a screen-only mobile
  block to `shared/handout.css` (the fixed 210mm A4 card now reflows to
  the viewport ≤840px — covers handouts, readings AND homework, print
  untouched; lens roadmap 4→2 cols, trees scroll horizontally) and made
  the hub's module filter bar wrap ≤560px.
- **Pragmatics I week 1 deck shipped** (34 slides, style ported from the
  sem1 wk1 bespoke deck: mrail TOC, Q/A pairs, lineage, facts/weeks/recap).
  Content per Thomas: hook = Grundy ch.1 footpath exchange; Empirical =
  six phenomenon intuitions keyed to this year's blocks (wks 2–8);
  Historical = genealogy (positivism → OLP → Grice + three side threads),
  with Thomas's diagram embedded (week-01/pragmatics-genealogy.svg);
  Formal = the four programmes = wks 9–12 + 'one datum four ways';
  Applied = in-the-wild + project. prag-meta wk1 lenses filled; hub deck
  status ready; exercises.html semester fixed to 1 (LI7862 = Sem 1;
  undergrad sister LIU22012 = Sem 2, content to be copied over later).
  Housekeeping details carried from last year's L1 — CONFIRM with Thomas
  (times, office hours, due date left as 'see Learn'). Handout still
  pending for wk1 (deliberately out of scope this pass).
- **Wk1 deck expanded to 41 slides:** Historical gains foundations
  (Frege·Russell·early-Wittgenstein, Commons photos), a Tractatus slide,
  and a Vienna Circle slide (Schlick·Neurath photos, Ayer plate); Formal
  gains one slide per programme (NG, RT, RSA incl. Bayes formula,
  Grammaticalism). Thomas pasted portraits for Carnap/Grice/Strawson/
  Austin as INLINE chat images — not saved as files, so those figures
  remain name-plates; if he re-attaches them as file uploads, drop into
  weeks-pragmatics/week-01/images/ and swap the .npf plates for <img>
  portraits (pattern: sem1 wk1 images/pearse.jpg). Commons has no usable
  photos for Horn/Levinson/Sperber/Wilson/Frank/Goodman/Chierchia/Fox
  ("Danny Fox.jpg" is a footballer).
- **Wk1 portraits self-hosted:** week-01/images/ now holds 14 portraits
  (frege, russell, wittgenstein×2, schlick, neurath, carnap, ayer,
  austin, strawson, grice, sperber, frank, goodman — sourced via
  Wikipedia/Commons APIs; austin/strawson/grice are en-wiki fair-use
  files matching Thomas's photos, strawson only 120px so upscaled-soft).
  All hotlinks removed. Still name-plates (no usable photo found):
  Wilson, Horn, Levinson, Chierchia, Fox/Spector.
- **More portraits:** wilson.jpg (Commons 'Deirdre Wilson Books.jpg' — the
  photo Thomas pasted) and spector.jpg (Institut Nicod). Fox card removed
  from the Grammaticalism slide at Thomas's request; Spector has his own
  card. Horn & Levinson photos NOT found online (MPI/Yale pages are
  JS-rendered) — still plates; Thomas has photos, needs to send as FILE
  attachments (pasted-inline images never reach disk).
- **Horn + Levinson portraits found** (Yale ling profile asset directly;
  MPI portrait via Wayback Machine — double-encode %20 as %2520 in the
  nested URL to stop web.archive.org 400s; useful trick). Every figure
  card in the wk1 deck now has a real photo except Chierchia (plate).
- **Style rule (Thomas, applies to ALL future decks):** no numeral-slogan
  headings ('Four strands, one field', 'One datum, four ways') — rule now
  codified in CLAUDE.md §Conventions. Wk1 headings rewritten; each
  programme slide gained a typeset core formula panel (Horn-scale schema,
  Relevance ratio, RSA listener/speaker pair, EXH operator).
- **Next session must know:** this is now the teaching repo — follow
  CLAUDE.md for authoring. Clone from GitHub; `npm test` before touching
  anything.

### 2026-09-12 — templates groundwork: sync check + shared scaffold patterns

- **Plan of record (agreed with Thomas):** four streamlining pieces, in order:
  (1) hub↔catalogue CI check → (2) shared scaffold CSS + retrofit →
  (3) templates/ + scripts/new-week.mjs generator (incl. sem2-rail.js + teal
  theme) → (4) slide pattern library page. Retrofit-as-we-go approved.
- **Shipped (1):** check 5 in `scripts/check.mjs` — the hub's `WEEKS`/
  `IDENTITIES` must mirror the five `shared/*-meta.js` catalogues (week set ·
  title · section name · reading/present flags · identity codes+names).
  CLAUDE.md gotcha block + this file's §Checks updated.
- **Shipped (2):** per-deck `.p3-*`/`.p2-*` scaffold styles promoted to shared —
  `deck-slides.css` gains q-banner, spine-cards (+`.cols-2 .compact`),
  chip-row›chip, todo-box, figs-line, reads-box, park-grid/park-card;
  `handout.css` gains print twins h-band›tag, todo-box, reads-plain; homework
  scaffolds reuse the existing `.hw-todo`. All 42 sem3+prag2 scaffold files
  retrofitted (two parallel subagents); grep-verified zero `p2-`/`p3-` remain.
  Deliberate deltas: deck todo-box unified to 26px; homework todo adopts the
  `.hw-todo` look. CLAUDE.md §1 recipe now lists the shared patterns.
- **Environment surprise:** the session's sandbox shell never mounted its
  shares ("no Plan9 drive shares mounted") — npm test and git could not run
  from Cowork. All edits made via host file tools, verified by grep +
  desk-check. Chrome extension refuses file:// URLs, so no browser check
  either. **Commits + npm test left for Thomas / a healthy session.**
- `.deploy-key` is absent from this clone (gitignored ⇒ not in fresh clones) —
  restore it, or mint a new write-access deploy key, if Cowork should push.
- **Shipped (3):** `templates/week/` (deck-lenses · deck-spine · handout ·
  readings · exercises — {{TOKEN}} skeletons, placed two dirs deep so their
  `../../shared/` links resolve) + `scripts/new-week.mjs` (`npm run new --
  <module> <week>`): resolves the module table, reads the week from its
  `*-meta.js` via node:vm, pre-fills roadmap/dividers from lens q/d (or
  arc/approach spine-cards), skips existing files (--force overrides),
  flips hub artifact statuses 'none'→'draft' (split/join, single line),
  refuses reading/presentation weeks. New `shared/sem2-rail.js` (twin of
  deck-rail.js) + `shared/theme-teal.css` (#136f5c ramp; lens palette
  re-tuned — Empirical moved off sage onto steel blue to clear the brand
  green). check.mjs: check 6 (no unreplaced {{TOKEN}}s outside templates/)
  + link check skips {{…}} URLs. package.json gains "new". CLAUDE.md:
  module table row for sem2 completed, scaffold step added to §0, file
  structure updated.
- **Workout:** sem2 week-01 deck/handout/exercises scaffolded (hand-applied
  from the templates — the shell VM was down, so new-week.mjs itself has
  NOT yet executed; its first real run should be `npm run new -- sem2 2`
  and diff-eyeballed against week-01). Hub sem2 wk1 statuses → draft.
- **Shipped (4):** `pattern-library/` — `deck.html` (a real deck-stage deck:
  one canonical slide per shared pattern — title, roadmap, divider, callouts,
  worked steps, the piece-2 scaffold patterns, summary — plus a field-guide
  slide signposting the prag-wk1 bespoke vocabulary, which stays deliberately
  un-promoted for now) + `print.html` (three A4 cards: handout blocks incl. a
  live COMPOSE tree, homework blocks, readings blocks). Chrome divs are left
  empty by design (no rail JS loaded — the library shows what you TYPE);
  `.pl-*` classes are library-only annotations. Both files sit ONE level deep
  (`../shared/…`) — copying into a week needs `../../shared/…`; flagged in
  both file headers and CLAUDE.md. Docs updated (reference-weeks: "start
  here"; file structure).
- **Next:** npm test + first `npm run new -- sem2 2` + commit + push (shell
  VM permitting — see Environment surprise above), verify live. All four
  template-streamlining pieces are now written; everything is uncommitted
  and desk-verified only.

### 2026-09-12 (later) — Pragmatics I week 1: handout + homework authored

- **Scope (agreed with Thomas):** the wk-1 deck (~40 slides) and readings were
  already ready and untouched; the missing artifacts were the handout (no file)
  and the homework (scaffold only). Content derived strictly from the deck's own
  material; homework is formative (not assessed), default due line kept.
- **Authored then WITHDRAWN:** `weeks-pragmatics/week-01/handout.html` — a full
  wk-02-modelled handout was written, then Thomas decided a handout is not
  appropriate for week 1. The file is still on disk (shell VM down — Cowork
  could not delete it): **delete it before committing**, or keep it aside if
  wanted later. Hub handout status reverted to 'none'.
- **Shipped:** wk-01 `exercises.html` — four `.hw-todo` placeholders replaced
  with real lens problems (presupposition/accommodation/indirectness data ·
  Grice + three threads · semantics/pragmatics boundary + slogan matching ·
  field-collection task doubling as a project datum). Band now reads
  "formative · not assessed"; per-problem marks are "—".
- **Hub:** prag wk 1 ex draft→ready; handout stays 'none' (see withdrawal
  above). Statuses live only in the hub; meta title/section untouched, so
  check 5 unaffected. Deck assets desk-verified: pragmatics-genealogy.svg +
  images/ portraits present (Chierchia is a deliberate no-photo block).
- **Shipped (same session, later):** `weeks-pragmatics/overview-li7862.html` —
  the LI7862 module overview (HTML, print-clean via handout.css + mono print
  override; ONE level deep ⇒ `../shared/…`). Sections: description + two-arc
  narrative, 5 learning outcomes (DRAFTED from repo content — Thomas to review
  before deploy), 12-week schedule table (topics link to each week's
  readings.html — wk 3/8/12 existence spot-checked), assessment (project
  write-up = the 3,500–4,000-word assignment, 100%, **due Monday 14 December
  2026**, Blackboard; weekly exercises formative), logistics (Mon 10:00–12:00
  · PX113; OH Thu 14:00–15:00; tmurrays@tcd.ie; Grundy 3rd ed.), policies
  pointer to the CLCS handbook. Wiring: meta `MODULE.identities` li7862
  overview status none→ready; hub `modToolsHTML` now renders a live Overview
  link when an identity has `ov:'ready'` (new `a.mt-ov.ready` CSS; li7862 got
  the flag) — check 5 only compares identity code+name, so the extra field is
  safe. NOTE for wk-12 row: figures shown as Chierchia · Fox · Spector (from
  the wk-1 deck; meta has none). Redrafted same session per Thomas: clipped
  fragment style throughout, and NO set textbook — "selected readings from
  across the literature" replaces Grundy. Style rules now standing for
  overview-adjacent prose: no em/en dashes, no hyphens, no "not X but Y".
- **Deck additions (same session, Thomas's request):** wk-1 deck gains two
  Housekeeping slides carrying the overview info — "The assessment" (21a,
  data-sec `assess`: format/weight/deadline facts + choose·collect·analyse
  hnote) and "Learning outcomes" (21b, data-sec `outc`: five erows). Bespoke
  mrail TITLES/GROUPS extended (Housekeeping keys now mod2·assess·outc·wk·sum).
  Housekeeping slide 21 aligned with the overview: PX113, tmurrays@tcd.ie,
  Selected readings (Grundy line REMOVED), deadline Mon 14 Dec 2026,
  Learn→Blackboard. Grammaticalism slide: `.npf` text block replaced by
  `images/chierchia.jpg` — **the image file does NOT exist yet** (VM down, no
  binary copy): Thomas must save his supplied photo to
  `weeks-pragmatics/week-01/images/chierchia.jpg` BEFORE `npm test`
  (check 1 fails on the missing src until then). Edits desk-verified
  div-balanced.
- **Correction (Thomas):** the wk-1 RSA slides wrongly featured Michael C.
  Frank (Stanford); the module's figure is Michael FRANKE (Universität
  Tübingen — affiliation verified via uni-tuebingen.de; meta wk 11 already
  said Franke). Deck slide 17c card is now Franke (`images/franke.jpg`, from
  his homepage's wald.JPG — Thomas downloads it, command supplied) and the
  four-programmes slide says "Franke & Goodman". `images/frank.jpg` is now
  ORPHANED (harmless to checks; delete at will). Environment notes: his
  machine lacks npm/Node — CI (deploy.yml runs npm test before SSH) is the
  test gate for now; also the chat-uploads dir is session-virtual, so binary
  images must reach the repo via user download/copy, not Cowork file tools.
- **Also added:** wk-1 deck slide 21c "This week's readings" (data-sec
  `reads`, shared `.reads-box` pattern ×3: textbook/classical/contemporary)
  — all five items and one-line notes taken from the week's readings.html
  (NB the earlier PDF-harvest manifest covered only 3 of the 5; Grice 1957
  already has an open PDF link in readings.html, Carston 2008 is
  library-access). mrail Housekeeping keys now
  mod2·assess·outc·reads·wk·sum.
- **Deck restyle (Thomas's direction, applied to wk-1 deck):** (1) Grundy
  footpath hook DELETED (both "An exchange" slides; data-sec `how` gone) and
  the Tractatus slide DELETED (`tlp` gone) — mrail TITLES/GROUPS updated;
  screen-labels now have gaps (cosmetic). (2) "What is pragmatic meaning?"
  slide: new lead ("…literal *semantic* content…"); "The boundary" row
  replaced by four interface rows (Grammar/Cognition/Society/Politics —
  content from the module's own material; matches the original brief's
  applied line). (3) Titles now plain school/topic names: Logical
  Positivism, Ordinary Language Philosophy, The Vienna Circle, Grice, The
  historical spine, The genealogy map, and the six empirical answers are
  Speech Acts/Implicature/Presupposition/Common Ground/Information/
  Politeness with bare week wktags; Applied pair now "Pragmatics in everyday
  talk" + "The term project". (4) ALL em-dashes stripped from visible text
  (colons/parens/commas; en-dash dates kept per Thomas); interrogatives
  rephrased as statements/imperatives except the slide title "What is
  pragmatic meaning?" (kept as framing) and object-language questions in
  data. (5) Dangling refs fixed: mother's echo → hearer's reply; "small talk
  on footpaths" → "small talk"; Strawson's "(4)" → prose. STYLE RULES NOW
  STANDING for this module's prose: no em-dashes, no "not X but Y",
  fragments over flow, plain title names.
- **Overview polish:** callout accent colours (purple def / yellow key /
  note) neutralised to greys via file-local custom-property overrides — the
  page now runs ink/grey + the burgundy section rules only. Assessment word
  count changed everywhere from "3,500–4,000" to a **limit of 3,500 words**
  (overview · deck 21a fact · prag-meta words field · hub identity
  assessment title — the last pair not check-5-compared but kept in sync).
- **Docs:** CLAUDE.md now codifies the session's style decisions as
  "§Conventions › House style for slide & document prose" (titles name
  things · no em-dashes · no contrastive not-framings · fragments ·
  statements over questions · no hooks · real portraits, verified · plain
  callouts on print docs · LI7862 module facts incl. 3,500-word limit,
  Blackboard, PX113). prag wk-1 deck + overview added to Reference weeks as
  the prose-style reference; deck-building Rules point at the block.
- **Known style drift left for later:** exercises.html still has the
  em-dash car datum + question leads; readings.html notes have em-dashes;
  prag-meta wk-1 lens q/d strings are questions with em-dashes (feed hub);
  deck head has now-unused .bigask/.qsrc CSS.
- **Also:** week-1 readings PDF hunt — `readings/_MANIFEST.md` (repo root, keep
  out of git or move if unwanted publicly): Ayer ch. 1 (LSE course PDF) and
  Horn & Ward intro (publisher sample) verified with download commands;
  Levinson 1983 ch. 1 has no verified open copy (candidate UPF scan noted,
  unverifiable — VM down + site unreachable from browser).
- **Environment:** shell VM down again all session ("VM service not running") —
  npm test NOT run; everything desk-verified by grep (div balance, no leftover
  todos/placeholders, links against shared/). **Commits + npm test + live
  verify left for Thomas / a healthy session**, on top of the still-uncommitted
  template-streamlining work above.

### 2026-09-15 — Pragmatics II week 1 authored (deck · handout · homework · readings)

- **Brief disambiguation (worth keeping):** the request opened "my Pragmatics II
  slides for week 1" but the task line read "[Linguistic Pragmatics] week [1] —
  [Pragmatics Meaning]", which is a different module (prag, LI7862) whose week 1
  is already fully built and whose handout Thomas withdrew on 2026-09-12.
  Confirmed with Thomas: **Pragmatics II / LIU44008**. The bracketed template in
  the request appears to be stale from a prag session; the artifact bracket also
  arrived unedited as the full slash-list. Both were resolved by asking.
- **Content source:** the brief itself never arrived (nothing followed "Artifacts
  wanted"). Agreed with Thomas: build from `docs/pragmatics-2-course-plan.md`
  §Week 1 (S1 recap reframed; S2 three corners, two diagnostics, interface,
  course question) plus the already-authored `weeks-pragmatics/week-01` deck for
  the recap material, on the grounds that "the prior pragmatics course" is
  literally Pragmatics I (the stated prereq). `uploads/`/`pdfs/` NOT touched.
- **Shipped:** `weeks-pragmatics2/week-01/` deck 4 scaffold slides → **14
  authored slides** (title · this week · recap · implicature · speech acts ·
  presupposition · Grice reread · three approaches · two diagnostics · SI in each
  corner · the interface · course question · readings · wrap); handout skeleton →
  three approaches + two diagnostics callouts, an `.ex-tool-intro`/`.ex-tasks`
  three-corner test, an `.ex-prog` deriving one datum three ways, and two
  `.ex-instrn` tasks; `exercises.html` 2 placeholders → **4 real problems**;
  `readings.html` 3 placeholder slots → Grice 1975 (classical) · Sperber &
  Wilson 1995 ch. 1 (contemporary) · Levinson 1983 intro (textbook), per the
  course plan, with per-item notes. No link blocks added (no open-access copies
  verified this session).
- **Housekeeping block deliberately SKIPPED** (Thomas's call). CLAUDE.md's house
  style wants one on a week-1 deck, but the hard-coded module facts there are
  **LI7862's, not LIU44008's** — room, time, office hours, platform, deadline and
  learning outcomes are all unknown for this module, and course plan §6.3 flags
  the 40/60 Presentation/Essay split as unconfirmed. A "This week's readings"
  slide WAS included (content, not logistics). Add the rest once the facts land.
- **Meta:** `prag2-meta.js` wk 1 needed **no change** — title, `section: 0`,
  `approach: null` and figures were already correct. `approach: null` is right for
  an introduction week: no `.spine-card` takes `.on`.
- **Hub:** prag2 wk 1 deck/handout/ex/rd all `draft` → `ready`; `fig` string
  gained Levinson to match the meta. Title/section untouched, so check 5 is
  unaffected.
- **Pattern discipline:** the prag2 deck does **not** load `lens.css`, and the
  prag wk-1 bespoke vocabulary (`.mrail` `.convo` `.brn` `.egpanel` `.erow`
  `.qwrap`) is deliberately un-promoted — so the recap was rebuilt in **shared**
  vocabulary only (`.c-box`/`.f-box-wrap`, `.b-steps`, `.q-banner`,
  `.spine-cards`, `.chip-row`, `.figs-line`, `.reads-box`). NB `.f-box-wrap` is
  defined in no stylesheet at all; it is nonetheless the canonical wrapper (5 uses
  in sem1 wk 3, plus the pattern library) and `.c-box + .c-box` does the spacing.
- **House style fixes:** the generator's S1/S2 headings were long question-form
  sentences with em-dashes — replaced with plain titles. One em-dash in the
  Approach 3 spine-card fixed. Two **numeral-slogan** forms caught in this
  session's own first draft and rewritten ("one datum, three derivations" →
  "the same datum, derived three ways"; "Three architectures…, one datum" →
  "Each derivation assumes a different architecture"). The week title "Three
  Roads to Meaning" sits close to that veto but is Thomas's own, from the course
  plan and meta, so it stands.
- **Cleared since last session:** `weeks-pragmatics/week-01/images/chierchia.jpg`
  **and** `franke.jpg` both now exist (the two check-1 blockers flagged on
  09-12), and the withdrawn prag wk-1 `handout.html` is gone from disk. Nothing
  outstanding there.
- **Still unconfirmed for LIU44008:** `exercises.html` carries the generator's
  band "Due Week 2 · 17:00 · submit via Blackboard" — Blackboard is documented as
  the **LI7862** platform, not verified for this module; marks read "—". Check
  before circulating. Scaffolded `<title>` tags carry template em-dashes across
  every generated week (cosmetic, template-wide).
- **Environment:** shell VM down for the **third consecutive session** ("no Plan9
  drive shares mounted under /mnt/.virtiofs-root/shared"). `npm test` NOT run;
  no browser step-through (extension refuses `file://`, and no local server
  without the VM). Desk-verified instead: `<div>` balance exact in all four files
  (deck 194/194, handout 46/46, ex 29/29, readings 21/21), 14 slides with
  balanced `<section>`s, `deck-stage.js` + `prag2-meta.js` + `prag2-rail.js`
  still loaded, file tails intact, zero leftover todo/placeholder strings, zero
  unreplaced `{{TOKEN}}`s, no new local `href`/`src` introduced.
- **Next session must know:** **commits + `npm test` + push + live verify are
  still outstanding**, now covering three sessions of work (template
  streamlining, prag wk-1 handout/homework/overview, and this week). Verify the
  deck in a browser once a healthy environment exists: rail fills from
  `data-week="1"`, `.spine-cards` render 3-up with none active, MathJax is loaded
  but unused on these slides.

- **REVISION, same session (Thomas's steer): the deck was rebuilt around the
  course's actual arc.** The first pass treated LIU44008 as a topic-coverage
  recap, which Thomas rejected ("you've missed the point of the course"). Two
  corrective passes followed.
  - **What the sweep established** (read across all of `weeks-pragmatics/`,
    `weeks-pragmatics2/`, both course plans, and the live site): the live prag2
    weeks 2–8 are byte-identical scaffolds to local, so nothing was published
    that the clone lacks. Pragmatics I already teaches **Shannon, entropy, Zipf
    and Huffman in its week 6**, and its weeks 9–12 ARE Neo-Gricean / RT / RSA /
    Grammaticalism (readings only, no decks). Its **week 1 already runs the same
    datum, *Some of the students passed*, four ways** across those programmes. So
    prag2 wk 1 is a reprise, not an introduction. Thomas's call on prior depth:
    **assume little** (cohort varies, gap can be ~18 months, wks 9–12 engagement
    patchy).
  - **THE ARC (Thomas, verbatim intent):** the course is not three co-equal
    corners adjudicated against each other. The hook is **cognitive science
    joined to Relevance Theory, Bayesian reasoning (RSA) and information
    theory** — RT's effects-against-effort, RSA's Bayesian recursion and
    surprisal \(-\log_2 p\) as three notations for **comprehension as inference
    under resource limits**. **Grammar is the contrast case** the picture gets
    tested against. LLMs enter as a **measuring instrument** (next-token
    surprisal ↔ reading times) before they are a rival.
  - **Deck rebuilt to 16 slides**, S1/S2 split kept as the course plan has it
    (Thomas: keep the LLM material light in S1, hold the space and the course
    question for S2 — an earlier draft wrongly pulled them forward). S1: two
    specimens cold → scalar implicature (Grice derivation + cancellation) →
    presupposition (negation test) → the asymmetry side by side → Grice reread →
    speech acts in passing. S2: the space → **"Comprehension as inference under
    resource limits"** (the arc slide) → **"Cognitive science as the connective
    tissue"** (processing, prediction, models as instruments) → grammar as
    contrast → interface thread → course question → readings → wrap.
  - Presupposition is now framed as content that "was already probable", which
    seeds the information-theoretic thread inside the week-1 recap.
  - Course question restored to Thomas's **"and/or"** (an earlier draft wrote
    "and", collapsing three possible answers to two).
  - **DRIFT FLAGGED, NOT FIXED:** `docs/pragmatics-2-course-plan.md` and
    `prag2-meta.js`'s `APPROACHES` glosses still describe three co-equal
    approaches, and the **scaffolded S1/S2 headings for weeks 2–8 were generated
    from that doc**. Week 1 now announces the convergence arc, so the eight weeks
    behind it are inconsistent until the plan is rewritten. The plan's own §6.1
    ("where cognition went" — redistributed, with a note on restoring it) and
    §6.5 ("your own angle … experimental-pragmatics") are the two open decisions
    Thomas has effectively closed. **Next session should offer to rewrite the
    course plan doc to match, then regenerate/adjust weeks 2–8.**
  - Handout, homework and readings were NOT revised to the new arc this pass and
    still reflect the neutral three-corner framing. They need a second look.
  - Verified after rebuild: `<div>` 226/226, 16 slides with balanced
    `<section>`s, zero em-dashes in the file, scripts and tail intact, two
    house-style slips caught in Claude's own prose and fixed ("three ways of
    writing down one idea" and "Three outcomes, not two").

- **SECOND REVISION, same session: LIU44008 REDESIGNED as a modelling and
  methods course.** Thomas's brief, verbatim in intent: "build up theories in
  RSA, information theory, game theory, and cognitive science so that students
  can propose their own analyses of phenomena in terms of them and can design
  studies of data". This supersedes both the original three-approaches plan and
  the convergence-arc revision earlier in this session. **Game theory is new**
  as a named pillar; **adjudication between camps is no longer the point**;
  capability is.
  - **Design:** four frameworks as four aspects of ONE object (a speaker and
    listener choosing under uncertainty with limited resources). Game theory =
    strategic structure; information theory = the currency; RSA = the composed
    implementation; cognitive science = the resource bound and the link to data.
    Built in dependency order, because game theory needs no probability,
    information theory supplies the utility, probability supplies the priors,
    RSA composes all three, cognition bounds and tests it. The two diagnostics
    survive as worked examples and now have a *reason*: scalar implicature
    probes **alternatives**, presupposition probes **priors**, which are the two
    halves of a Bayesian model.
  - **New week structure** (7 taught): 1 From Logic to Probability · 2 Game
    Theory and Signalling · 3 Information Theory · 4 Probability, Priors and
    Common Ground · 5 Rational Speech Act Models · 6 Cognitive Science and
    Resource Limits · 7 Reading Week · 8 Models, Data and Language Models.
    New `MODULE_SECTIONS`: Introduction · Frameworks · The Model · Cognition ·
    Reading Week · Application · Presentations.
  - **Files changed:** `docs/pragmatics-2-course-plan.md` rewritten whole (design,
    6 learning outcomes, week-by-week with per-week readings and a methods
    component, the cumulative methods spine, re-tagged 10-topic presentation
    pool, open decisions, probLang mapping table, and a §9 list of citations
    needing verification). `shared/prag2-meta.js` rewritten: new
    MODULE_SECTIONS, new week titles/sections/figures, `window.APPROACHES`
    repopulated with the FOUR frameworks (**name deliberately kept** because
    `scripts/new-week.mjs` reads `cat.APPROACHES`), new `window.DIAGNOSTICS`.
    `index.html` WEEKS array synced (check 5 verified by hand: week set, titles,
    section names, reading/present flags all mirror the meta).
  - **Week-01 files retitled** "Three Roads to Meaning" → "From Logic to
    Probability" across deck/handout/readings/exercises, and `<title>` em-dashes
    normalised to middle dots. **Hub statuses regressed deck/handout/ex from
    'ready' to 'draft'** — honest, because the bodies were written for the
    three-corner design. Readings stays 'ready': Grice 1975 / Sperber & Wilson
    1995 ch.1 / Levinson 1983 are unchanged for week 1 under the new plan.
  - **Weeks 02–08 retitled by subagent** (24 files, 78 substitutions, verified
    zero old titles remain, div counts unchanged). Section tags remapped too.
  - **RESEARCH DONE THIS PASS (three parallel agents, ~580k subagent tokens).**
    Findings worth keeping: (a) **relevance has been formalised repeatedly but
    never by relevance theorists** — decision-theoretic (van Rooy 2001),
    information-theoretic (entropy reduction, Lindley 1956), argumentative
    (Merin 1999), with **Bernardo 1979** proving entropy-reduction relevance is
    a special case of decision-theoretic relevance under log utility. That is a
    SECOND containment result structurally identical to probLang App 2's
    flat-prior one. (b) **Nobody has formalised processing effort in RT's
    sense** — every formalisation captures effects. That asymmetry is the state
    of the art. (c) **The two literatures barely cite each other**: Degen 2023
    cites Sperber & Wilson once, Franke & Jäger 2016 mention RT once, no
    relevance theorist has published a substantial critique of RSA, and **no
    experiment has been designed to adjudicate satisficing against
    optimising**. Unger & Buschmeier 2025 (arXiv) is the only bridging attempt.
    Recorded in the plan as presentation topic 11. (d) RT and RSA sit at
    different Marr levels; Griffiths, Lieder & Goodman 2015's "rational process
    models" is the level where they reconcile. (e) Best single teaching hook
    found: **Oh & Schuler 2023** — larger, lower-perplexity LMs fit reading
    times WORSE, driven by excessive accuracy on rare words.
  - **Two overclaims by Claude corrected by the research:** gradedness is well
    evidenced for presupposition **projection** (Tonhauser, Beaver & Degen 2018;
    Degen & Tonhauser 2021) but the **accommodation** record is contradictory
    (Tiemann et al. 2015 find none and propose "minimize accommodation";
    Domaneschi & Di Paola 2018 find it immediate and costly; Singh et al. 2016
    find it plausibility-gated). And "projection falls out because negation
    leaves the prior untouched" is a first approximation only: Schwarz & Tiemann
    2017 find projection cognitively effortful; Degen & Tonhauser 2025 say no
    analysis on the market captures their data. Both corrections are written
    into the plan as teaching notes.
  - **Bad citations caught and recorded in plan §9** (do not let these back in):
    there is **no** Chemla paper "Presupposition projection from quantified
    sentences: strengthened meanings and tacit variables" (conflation of Chemla
    2009 *NLS* 17:299–340 with Sudo, Romoli, Hackl & Fox 2012); there is **no**
    Ryskin & Gibson noisy-channel *Annual Review*; Lieder & Griffiths 2020 is
    **not** a language paper (credit Hahn et al. 2022, Futrell et al. 2020,
    Zaslavsky, Hu & Levy 2021); Kristina Liefke has nothing on relevance.
  - **KNOWN INCONSISTENCIES LEFT (next session's job).** (1) Every prag2 deck
    still renders the OLD three-approach `spine-cards` (Inference / Grammar /
    Information) — a real content mismatch with the four-framework meta, and it
    needs an editorial decision, not a rename. Four cards want
    `.spine-cards cols-2`, not the default 3-up. (2) Weeks 02–08 scaffold
    BODIES still carry S1/S2 headings generated from the OLD course plan; they
    want regenerating with `npm run new -- prag2 N --force` once the VM is up.
    (3) Week-01's deck body is still the convergence-arc version and needs
    rebuilding to the new week 1 (logical inheritance → the four cracks → the
    move → what a model is). (4) todo-box prose in wks 02–04 decks points at
    retitled weeks. (5) `b-kick` wrap-up lines across prag2 retain em-dashes.
  - **Three consequences Thomas has accepted or must confirm:** the grammatical
    account **loses its dedicated week** (exhaustification survives as a named
    rival in wk 5 and as a presentation topic; the post-2016 hybrid position of
    Potts et al. 2016 and Franke & Bergen 2020 will not get taught properly);
    **WebPPL becomes compulsory** rather than optional, with no lab time in the
    2×1hr format (plan §7.2 lists three mitigations); and **probability is a
    real prerequisite by week 3**.
  - **Environment:** shell VM still down (third session). `npm test` NOT run.
    Desk-verified: `<div>` balance across all of `weeks-pragmatics2/` is
    964/964 and every file matches its own count; meta↔hub check 5 fields
    compared by hand and agree; zero stale title strings remain.

- **THIRD REVISION, same session: week 1 rebuilt from Thomas's own handoff note.**
  Thomas worked independently on week 1 and supplied
  `prag2-week1-and-structure-handoff.md` (a beat sheet with timings, a
  slide-level keep/revise/cut inventory, a house shape for taught weeks, and a
  closed assessment decision). Its audit was checked and is accurate: its
  slide inventory maps exactly onto the 16-slide deck, with correct numbering.
  - **Adopted from the note, and worth keeping:** **politeness replaces speech
    acts** in week 1 as "the reserved case". The argument is that it names the
    **third model component**: implicature probes alternatives, presupposition
    probes priors, **politeness probes utilities**. Brown & Levinson's
    \(W_x = D(S,H) + P(H,S) + R_x\) is taught as "an additive formula over three
    quantities inside a theory with no way to run it", which makes the
    logic-to-probability thesis concrete in a third register. Yoon, Tessler,
    Goodman & Frank (2020), *Open Mind*, is the runnable counterpart
    (**verified by search**: real, three competing goals — informational,
    social, self-presentational; and note it is Michael C. **Frank**, Stanford,
    not Franke, Tübingen — the trap that has already cost this repo a round).
  - Also adopted: S1 stays **monochrome** (no probability, RSA or WebPPL; the
    turn only lands if S2 owns the move); Strawson-against-Russell BEFORE the
    negation test, so the origin reads as a truth-value gap; the derivation
    shown as a **numbered argument with the competence premise visible** in S1
    and cashed as Geurts's standard recipe in S2; and the S1 close on "you
    cannot cancel the conclusion of a valid argument", which S2 opens on.
  - **Deck rebuilt: 16 → 20 slides**, split S1 (10) / S2 (10). S1: title ·
    four-framework spine cards · orientation and assessment · two sentences ·
    scalar implicature · presupposition · the asymmetry · the logical
    inheritance · politeness · close. S2: where it strains · the standard
    recipe · degrees of belief · what a model is · your first model (WebPPL) ·
    the shape of the term · the interface thread · the assessment · readings ·
    wrap. **Spine cards are now the FOUR frameworks in `cols-2 compact`**, which
    was the fix flagged last pass.
  - **Handout and homework rebuilt to match** (they still carried the retired
    three-corner test and "inference or code"). Homework band changed to
    "Formative · bring to Week 2 · not assessed", dropping the generator's
    unverified "submit via Blackboard" claim, which is an **LI7862** fact and
    was never confirmed for LIU44008.
  - Hub statuses for prag2 wk 1 deck/handout/ex back to 'ready'.
  - **ASSESSMENT DECISION CLOSED by Thomas:** 40% presentation (weeks 9–12) +
    60% essay, **2,500 words**, end of term, deadline TBA. This is now on deck
    slides 3 and 18. **NOT YET in the catalogue:** `prag2-meta.js`'s
    `MODULE.identities[0].assessments` needs a `words: "2500"` field (the
    LI7862 identity has one; keep the two apart, LI7862 is 3,500) and the hub's
    identity block kept in sync.
  - **Open points raised by the note, not yet resolved.** (1) It assumes **five**
    learning outcomes; the rewritten plan has **six**. The shared rubric depends
    on which. (2) It retires the convergence slide to "week 6"; the plan puts
    probLang App 2's identities in **week 5 S2**, with week 6 being
    relevance-and-resource-rationality. The slide blended both, so it was cut
    from week 1 and needs splitting across 5 and 6 rather than moving whole.
    (3) Its week 6 S2 is listed as carrying both the Bott & Noveck standoff AND
    a whole-hour study-design workshop, which breaks the house shape the same
    note sets (30 strain / 25 methods / 5 close). (4) **Topic sign-up should
    move to week 5 or 6** so reading week is usable; currently implied at week 8,
    one week before presentations. Deck slide 18 says week 5, so the plan doc
    and the topic pool need to follow.
  - **Natural deduction block added to week 1 (Thomas's request, same session).**
    S1 now teaches a propositional ND system explicitly before the contrast is
    drawn. Five slides between the asymmetry and politeness: **Deductive
    reasoning** (\(\Gamma \vdash A\); validity; what the guarantee ignores) ·
    **A natural deduction system** (\(\wedge\)I/E, \(\rightarrow\)I/E,
    \(\neg\)I, with assumption-and-discharge called out as what makes it
    natural) · **A proof** (five lines, two applications of \(\rightarrow\)E) ·
    **Monotonicity** (\(\Gamma \vdash A \Rightarrow \Gamma \cup \{B\} \vdash A\),
    flagged as the property the hour breaks) · **The derivation fails both
    tests** (validity fails: cooperative speaker, partial access, premises true
    and conclusion false; monotonicity fails: add "the speaker has no idea how
    many" and the conclusion goes; the repair costs the competence premise;
    Grice's own calculability-plus-cancellability pair says the inference is
    reasoning and is not deduction). Deck now **24 slides**, S1 14 / S2 10.
  - S1 close rewritten: it previously posed the cancellable-valid-argument
    puzzle, which the ND block now demonstrates, so it states the two halves to
    keep (it is reasoning; it is not deduction) and hands the "what kind of
    reasoning, then" question to S2. S2's defeasibility box sharpened to name
    non-monotonic and default logics as the attempt to repair pragmatics by
    dropping the monotonicity rule students have just been taught.
  - Handout gained a matching ND block (rules restated, two proofs to complete,
    one monotonicity check) and the progression now runs the validity and
    monotonicity tests explicitly on Grice's derivation.
  - **Franke & Jäger incorporated into week 1** (Thomas supplied the PDF; read in
    full). Three things taken, all of which replace assertions with material:
    (1) **"Levels of explanation"**, a new S2 slide built from their Figure 1:
    constraints (Hurford) · principles (strongest meaning) · maxims (Quantity) ·
    reasons (optimal language use) · processes, each with its what/why/how
    question. It tells students where the course operates (the level of reasons)
    and why that does not displace the structural approaches ("one task, many
    tools"). Carries Anderson's line that rational analysis "does not imply any
    actual logical deduction in choosing optimal behavior, only that the
    behavior will be optimized", which is Thomas's week-1 thesis in the words of
    the person who founded the framework. (2) **"Gradience, measured"**, a new S2
    slide: the ten-circles demo (people answer four or five; two feels less
    likely than six), the categorical account's flat prediction against the
    observed peaked-then-falling ratings for *Some of the As are Bs* (van Tiel;
    Degen & Tanenhaus), and **scalar diversity** (*some*/*all* and
    *sometimes*/*always* readily, *big*/*enormous* and *attractive*/*stunning*
    much less, which entailment alone cannot explain). This is the empirical
    crux and it was previously one thin assertion. (3) **Grice's own words** on
    the S1 close: "talking as a special case or variety of purposive, indeed
    rational, behaviour", and conversational practice as "something that it is
    *reasonable* for us to follow". Rational, purposive, reasonable; validity
    never enters. Textual support for "reasoning but not deduction".
  - Handout gained a third ex-block on gradience: the ten-circles judgement, a
    two-curve sketch (categorical prediction against your own ratings), and a
    scalar-diversity ranking with the entailment account asked to explain it.
  - Deck now **26 slides**, S1 14 / S2 12.
  - Paper added to the course plan: optional week-1 framing read (§§1–3, §5) and
    a set week-5 reading (§4 reference-game model with fitted likelihood, §6
    indirect speech acts via game theory, which also back-fills week 2).
    **Citation flag recorded in the plan:** the copy in hand is the Tübingen
    preprint filed as 2015; the published version is *Zeitschrift für
    Sprachwissenschaft* 35(1), 3–44, 2016, and the section numbers cited are the
    preprint's.
  - **Not yet used, worth mining later:** their §6 indirect-speech-act material
    (the veiled bribe from *Fargo*, Stalnaker's John Snow dollar example, the
    mobster's veiled threat, and the fully worked carpet-sale signalling game
    with payoff trees and posterior tables) is close to ideal for **week 2**, and
    the Cleo-marbles case with the wonky-worlds joint inference belongs in
    **week 4** with the priors material.
  - **Still outstanding:** weeks 02–08 deck BODIES (stale S1/S2 stubs and
    three-approach spine cards); weeks 09–12 have no pages at all and
    `new-week.mjs` **refuses presentation weeks**, so they need hand-building;
    `overview-liu44008.html` and both assessment pages are 404.

### 2026-09-18 — Semantics II week 2 deck drafted; deck conventions codified

- **Shipped:** `weeks-semantics2/week-02/deck.html` (new, 38 slides: 28 content,
  4 dividers, 4 question slides, title, close) for **Worlds, Intensions & Modal
  Logic**, and `docs/deck-style.md` (new), the deck counterpart of
  `docs/handout-style.md`.
- **Where the conventions came from:** a diff of the week 1 deck between
  `c49a186` (Claude's restyle, 43 slides) and `d1980b3` (Thomas's own edit, 27
  slides). His version is the rule: one deck per lecture, "Part" for "Act", no
  forward teasers or commentary on the lecture, no dramatic callout labels or
  synthesis paragraphs, title-only overview slides, one citation-only readings
  slide, hook moved inside the Empirical lens, examples numbered continuously,
  plain "Lecture closes" ending. The table is in `docs/deck-style.md` §1.
- **Brief (Thomas, in chat):** nothing presumed from Semantics I; enough of the
  philosophy of possible worlds, with a light touch on fictionalism; Scots and
  Irish English as the typological cases alongside Nez Perce; history and
  applications carried by the lecture, content by the handout.
- **Build:** head, local `<style>` block and `.mrail` script copied from week 1;
  `TITLES`/`GROUPS` rewritten (six groups, "What a world is" as a sub-block in the
  Historical colour). Additions at the end of the style block: `.qsrc` (copied
  from prag wk 1; week 1 uses the class but never defined it), `.kfig` for the
  inline-SVG Kripke model, `.fl .fm` for a formula under a `.fourways` label.
- **NUMBERING GOTCHA:** the renumbering that drops Negation has **not landed on
  `main`**. `sem2-meta.js` and the hub still say week 2 = Negation, and
  `week-02/readings.html` is still the Negation list. The deck hard-codes its own
  week title in the sidebar, so it renders correctly either way; only the lens
  steppers read the catalogue. **Hub status deliberately NOT flipped** (the sem2
  wk 2 row is still the Negation row). When the renumber is applied, it must keep
  `week-02/deck.html` in place while `week-03/readings.html` moves down to join
  it, then flip deck `none` → `draft`.
- **Open TODOs (HTML comments in the deck):** glossed *-o'qa* example from Deal
  2011; authors of the 2024 *ELL* double-modals paper for (20); check (19)
  against Brown & Miller 1975: 174; Lakoff attribution of the Bardot sentence;
  page reference for Kripke's dice. Four portraits hotlink Wikimedia Commons
  (licences on the slides): localise to `week-02/images/`. Commons' "David Lewis
  1968.jpg" is not verified as the philosopher; the 1962 photo is used.
- **Length:** about ten slides over week 1's count. First cuts: "Two frames from
  games", "Uses of the semantics", the *can't seem to* row.
- **Not yet built for week 2:** handout, homework, revised readings list (plan
  agreed in chat; stale chapter references to fix: vF&H §2.3–2.4.1 in the current
  build, Coppock & Champollion ch. 12, Portner ch. 2).
- **Same day, second pass (Thomas's notes):** material conditional slide kept;
  two Carnap slides added (state-descriptions; necessity as truth in every
  state-description, drawn as four cards with a truth table under them); three
  diagram slides added, all inline SVG under a new `.wfig` block in the deck's
  style block: logical space as a 2×2 grid with propositions as regions
  (Empirical), then Necessity and Possibility on one shared frame (Formal, before
  "Frames and models"). Readings slide now lists three: vF&H §2.3/§2.4.1, Carnap
  1947 §2 and §39, Deal 2011 §§1–3 (Deal not yet confirmed). Deck now 43 slides.
  Zamorano-Mansilla 2023 (epistemic *mustn't*) is held for week 3 at his request.
- **2026-09-19, third pass: last year's modality materials folded in** (Thomas's
  Semantics III handout 3 "Propositional Modal Logic", Portner 2009 ch. 2, Coppock &
  Champollion "Toward a theory of modality", Oct 2025 draft where it is §13.3; the
  Sept 2026 draft numbers the chapter 12, so cite by section title).
  **Deck** (still 43 slides): "Two frames from games" out, "Portner's ants" in before
  the axiom table (examples renumbered, now (1) to (25)); "Frames and flavours" rows
  now define epistemic and deontic R after Portner and carry the H3 system names
  (S5, KD45, KD) plus a future-time row; validity slide labels T "also M" and
  separates validity in a model from validity on a frame; "Limits" rebuilt from this
  week's sources (whose knowledge and when; must/should and "most worlds"; Cresswell's
  rich/poor sentence; Catch-22 and seriality), with Robin's fine and graded modality
  held for week 3; may/can gap added to "Flavours"; world-variable row on "Must and
  may"; textbook reading is now Portner ch. 2 §§2.1 to 2.2.3.
  **Handout** (new, `week-02/handout.html`, classic sheet, ten blocks, ten A4 pages in
  Chrome): 0 The modal language · 1 Kripke semantics · 2 Validity · 3 Frame conditions ·
  4 Axioms and flavours · 5 Accessibility relations · 6 World variables · 7 Substitution
  under necessity · 8 Scots, Ulster, Irish English, Nez Perce · 9 What you need to know.
  Definitions in blocks 0, 1, 3 and 4 keep the H3 wording. H3's "further
  correspondences" (functional, shift-reflexive, dense, convergent) are left for
  Semantics III week 2.
  **CSS:** the classic-sheet styles are lifted to `shared/handout-classic.css` (open
  item in docs/handout-style.md), with three additions: `.draw`, `table.rec.fill`,
  `.mfig`. The Pragmatics II week 1 handout still carries its inline copy; repoint it
  when that file is next touched.
- **2026-09-19, fourth pass (Thomas's notes):** typological data lives in the slides
  only, so handout block 8 (Scots, Ulster, Irish English, Nez Perce) is cut; the
  sheet is now nine blocks, 0 to 8, examples (1) to (25), nine A4 pages. Deck set up
  against the sheet block by block: the validity slide is split into **Validity**
  (model vs frame, a countermodel at w2) and **Frame conditions**; "Frames and
  flavours" renamed **Axioms and flavours**; new **Substitution under necessity**
  slide (Quine's number of planets, rigid designators) ahead of handout block 7; the
  Cresswell formula is off the Limits slide because block 6 asks students to write
  it; closing slide lists Thursday's skills. Deck 45 slides, examples (1) to (27).
  **Type:** `shared/font-latex.css` + `shared/fonts/newcm/` (New Computer Modern Book,
  GUST licence, unmodified WOFF2 re-wraps, about 3 MB). Opt-in per file; week 2 deck
  and handout link it. Rolling it out elsewhere is one `<link>` per file, or an
  `@import` in tokens.css for every deck at once. Unicode subscripts replaced by
  `<sub>`/`<tspan>` because no NewCM face has them. Slide text sizes raised
  (docs/deck-style.md §7); every slide re-measured headlessly, none overflows.
- **2026-09-19, fifth pass: Menzel's SEP "Possible worlds" read and applied.** It had
  been cited from memory as a reading and never actually read; two things in the
  philosophy block were wrong. "Ersatz worlds; Kripke's dice" is replaced by **Three
  answers**: concretism (Lewis), abstractionism (Adams's consistent total sets of
  propositions; Plantinga's maximal possible states of affairs), combinatorialism
  (Armstrong, the Tractatus; Carnap's state-descriptions are its linguistic version,
  Lewis's "linguistic ersatzism"). Corrections: "ersatzism" is Lewis's label, not the
  field's neutral one; Plantinga works with states of affairs, not sets of
  propositions; the objection to abstractionism is not circularity but that the
  definitions are irreducibly modal, which loses the extensionality that motivated
  possible-world semantics. Lewis slide gains Menzel's two framing questions (what a
  world is; what it is to exist in one), the maximal-connected-object definition, and
  no-overlap giving worldboundedness and counterparts. Fictionalism slide notes
  Armstrong's parallel as-if move. Substitution slide and handout block 7 gain
  Menzel's §1.1 predicate case (John's dogs and pets under necessity), which is a
  cleaner failure of classical substitutivity than the Ginsburg pair alone. Menzel §2
  added to the readings slide as optional. Deck 45 slides, examples (1) to (28);
  handout examples (1) to (28), still nine pages.
- **2026-09-20, sixth pass (Thomas's review notes).** Flavours and *Must and may* stay
  in Monday's lecture and now come **early** in the Formal lens, straight after the
  worked model: order is Necessity, Possibility, Frames and models, Truth at a world,
  Worked, Your turn, **Must and may**, **Other notations**, Portner's ants, Validity,
  Frame conditions, Axioms and flavours, Substitution, Limits. The epistemic and
  deontic definitions of R moved onto *Must and may* so the intuitive account is
  complete before the frame-condition material. Historical cuts as agreed: the spine
  and *Uses of the semantics* are gone, the two Carnap slides are one, Armstrong's row
  is off *Fictionalism*. **One notation** (docs/deck-style.md §8): `wRw′`, `R(w)`,
  `M,w ⊨ φ`, `V(p)`, T/5; the lexical entries now read `∀w′[wRw′ → w′ ∈ p]`; a new
  **Other notations** slide and a table on the sheet's last page carry the variants.
  *Axioms and flavours* now says outright that the simple theory makes epistemic
  *must p* entail *p*, and that (14) is a problem for it. `#` on (22) kept at
  Thomas's say-so. Verified tonight and corrected: the Bardot sentence is McCawley's,
  in Lakoff 1968; Carnap's Leibniz gloss is MN p. 9; Łukasiewicz was RIA Professor of
  Mathematical Logic from autumn 1946 (honorary TCD doctorate 1955); Kripke's dice
  are N&N preface pp. 15 to 17; the Hawick tweet is from Morin, Desagulier & Grieve
  2024. Still open: Brown & Miller 1975 full reference; a glossed Deal example.
  **Portraits localised** to `week-02/images/` (four files, licences on the slides).
  **Aesthetic pass:** every slide screenshotted and measured headlessly; type scale
  raised in four rounds to a 40px body with `dense` and `snug` fallbacks
  (docs/deck-style.md §7); logical-space figure redrawn larger; a merge bug that put
  the lens icon where Carnap's figure belonged was caught on the contact sheet.
  **Handout:** C&C's M1 dropped for the lecture's single model with a C&C-style
  fill-in table; block 6 rewritten without Ty2/acc; (T) for (M) throughout; print
  type up half a point for Computer Modern (rules live in font-latex.css under
  `.sheet`); nine blocks, nine pages. Deck 43 slides, examples (1) to (28).
- **2026-09-20 (later): glossed Nez Perce examples added.** The Nez Perce slide now carries
  two interlinear examples from Deal: the blankets sentence (*'inehne-no'qa 'ee kii lepit
  cickan*, accepted as both "can" and "should") and the negated *# weet'u 'ee kiy-o'qa*,
  which only means "you can't go". Text taken from the October 2010 draft on the Semantics
  Archive (exx. 1 and 52); **numbers and orthography still to be checked against the
  published Language version.** New `.igl` interlinear-gloss component in the deck's
  style block. Deck examples now (1) to (30).
- **2026-09-20 (night): Thomas's corrections before Monday.** Week 1 covered only the
  problems for an extensional semantics, so **intensions are defined this week**: new
  *Intensions* slide (extension table over the four worlds; intension as a function from
  worlds to extensions; proposition as a set of worlds), and every "last week" callback
  to propositions or DOX is gone. Banner is now "What *can* and *must* must and can
  mean". q is *I have an umbrella* throughout (Harry is gone). Flavours expanded with two
  question/answer pairs: *He must be on stage now* and two more, each to be given an
  evidence reading and a rules reading; then four sentences to label by finishing "in
  view of …". Kripke slide now opens on the syntactic/semantic contrast and credits
  Hintikka in parallel (kept consistent with the Carnap slide: his semantics fitted one
  system only). **Never "closes":** final slide is headed "Thursday"; rule recorded in
  docs/deck-style.md §2. Technical tail cut to two brief slides: *Conditions on R* (four
  small Kripke frame diagrams with T, D, 4, B; one line on the ants) and *Flavours and
  conditions*; *Portner's ants*, *Validity*, *Frame conditions* and *Axioms and flavours*
  are out of the deck and live in the handout. Deck: 46 sections, 42 numbered slides,
  examples (1) to (35). Handout block 7 gains an *Intension* definition.
- **2026-09-21 (morning): week 1's questions tied in.** New *Last week's questions*
  slide after *Intensions* (nesting, empty predicates, *might* and the tallest building,
  *every car must be registered*, and what stays open: Morning Star / Evening Star,
  weeks 4 and 6). Week 1's own sentences are now the running examples: *Every car must
  be registered* replaces *Visitors must sign in* everywhere (the Necessity figure now
  draws week 1's observation that it can be true while *every car is registered* is
  false); *Hannah may be in the library* is (13); the substitution slide is retitled
  *Last week's swap, explained* and runs on week 1's Empire State Building pair in place
  of Quine's planets. Left for later weeks on purpose: intensional adjectives, *seeking a
  unicorn*, the commitment shift under *believes*. Deck 47 sections, 43 numbered.
- **2026-09-21: Thomas's line edits.** Readings: Deal out, Coppock & Champollion §13.3
  in (Deal stays only as the data source on the Nez Perce slide). *Last week's questions*
  renamed *Problems for extensional semantics*; its examples are now bold italic serif
  under the labels (`.fourways.exl`). Intensions loses "Last week's problem". Scope
  question gains *You cannot go in there* and *I don't think the sun revolves around the
  Earth*; the answer is a four-row table (the last flagged as neg-raising, week 5) and
  its closing sentence has no label (`.plainline`). Cut: Flavours' "Constant and
  variable", In view of's "The test", both *Flavours and inference* slides, von Wright's
  slide, the Fictionalism slide, and "then the question of what a possible world is" on
  the Historical divider. Kripke slide titled *Saul Kripke*, first row "Syntax and
  semantics", "The advance" gone. Lewis slide: "The reply" replaced by a restricted-
  quantifier row (the empty fridge). *Three answers* is now *Philosophy of possible
  worlds*, with a Fictionalism row (Kripke, Rosen) replacing "The cost of the second" and
  "Kripke's advice". References to deleted examples rewritten in words; examples
  renumbered (1) to (32). Deck 43 sections, 39 numbered.
- **2026-09-21: new opening for the Empirical lens.** The five-letter word game is gone
  (Thomas: it does not work as a way in to modals). In its place, **displacement**, after
  von Fintel & Heim §1.1 and von Fintel 2006: five versions of *it is raining*, said in
  Dublin with the curtains closed (here and now; in Tokyo; at noon yesterday; *might*;
  *must*), with the question "where would you look to check each one". Answer slide:
  place, time, then possibility as the third dimension, with *might* as some and *must*
  as all of the ways things could be given what is known; Hockett 1960 and Childe's bear;
  hand-off to *Possible worlds*. It reuses the deck's running proposition and picks up
  week 1's "events and times" as the point the extensional system reached. Examples now
  (1) to (33).
- **2026-09-21: hub renumbered; another round of deck edits; overlay PDF.** Hub, catalogue,
  overview, course plan and readings pages now follow the structure without Negation (wk 2
  Worlds, 3 Kratzer, 4 Attitudes, 5 Factivity, 6 Hyperintensionality). Deck: Today lists
  Łukasiewicz; readings without access notes; displacement answer trimmed; "Still open" row
  cut; *Epistemic and Deontic Flavour*; Alethic row on Flavours; *In view of…* prompt;
  *Trinity College Dublin* slide; photo credits off the slides (kept in comments); Kripke
  rows reworded, Hintikka row as Thomas worded it; Worked example, Your turn, Last week's
  swap and Limits cut; Irish English without Duality and Show of hands; final slide
  without "The handout:". 39 sections, examples (1) to (30). Beamer-style overlay PDF
  generated by capture (one page per revealed block), not in the repo.
- **2026-09-21: handout rebuilt as the companion to the deck's formal material.** Nine
  blocks, one per A4 page, in slide order, each margin note naming its slides: 0
  Intensions and propositions (the slide's four-world table incl. the tallest building and
  *is happy*); 1 The modal language (the deck's duality and scope sentences); 2 Frames,
  models, truth at a world (worked evaluation at w1 replaces the cut slides); 3 *Must* and
  *may* as quantifiers over worlds; 4 Validity (ants); 5 Frame conditions; 6 Flavours and
  their logics (six flavours as on the slide); 7 Substitution under necessity (Empire
  State pair, John's dogs, Ginsburg); 8 What you need to know + notation table mirroring
  the Other notations slide. Examples (1) to (26). Dropped from the old sheet: world
  variables with *rich/poor* (week 4), Miss America, the may/can gap exercise, chess and
  Rubik's cube.
- **2026-09-24: handout takes the wording and layout of Thomas's Semantics III H3.** Block 1:
  syntax line, intended readings, duality, parallel with ∀ and ∃ (his text). Block 2: his
  frame/model/clause wording plus his "Intuitively" box; block runs to two pages with a
  clean break before the worked example. Block 5: his intro sentence, core and further
  correspondences (⇔), named systems useful to linguistics. Block 6: his "what modal logic
  is for" list (plus circumstantial, to match the slide) and "Which axioms are plausible
  to model what?" with his judgements; the ✓/✗ exercise now asks about the flavours his
  list leaves open (circumstantial, teleological, bouletic); two pages. Ants-and-axioms
  task moved from block 5 to block 4 (d). 11 pages. (□M) written (□T) to keep T.
- **2026-09-24: handout cut and reordered (Thomas).** No "Slides." lines in the margins. Block
  0 keeps the definitions (short forms) and the table, no exercise. Block 1: Scope gains the
  English glosses; the old six sentences and three tasks replaced by one graded translation
  exercise, thirteen sentences from "It is necessary that she is home" to "It might be that
  John doesn't know whether Mary is tall", with an answer column (`table.rec.trans`).
  *Must and may* and *Substitution under necessity* removed. Order now: 0 Intensions, 1
  Modal language, 2 Frame conditions, 3 Flavours, 4 What you need to know, 5 Frames,
  models, truth at a world, 6 Validity (Thomas: models and validity at the very end).
  Checklist loses the must/may and substitution items. Examples (1) to (22). 10 pages.
- **2026-09-24: handout flows continuously (Thomas: less blank space, no new page per
  section).** Week 2 handout overrides the classic sheet's page-per-block rule in its own
  <style>: blocks run on with 14pt between them; definition and procedure boxes may split
  between entries; headings and intro sentences stay with what follows; orphans/widows 3.
  Frame-conditions exercise removed. 8 pages. Other classic handouts keep page-per-block.
- `npm test` green (166 files).


### 2026-10-05 — Pragmatics II week 3 deck (Information Theory), as built 29 Sept – 1 Oct
- `weeks-pragmatics2/week-03/deck.html` replaces the skeleton: 46 slides in four strands, ending cold on
  Wilkins. Empirical: bits per letter, letters in binary (ASCII, Unicode 18.0), the guessing game on Genesis 1:1
  (one lecture-PDF frame per letter; live in a browser via html.gg-live, which a PDF builder must remove),
  Morse code, BNC letter frequencies, short words, the 100 most common words in English and Irish (BNC;
  corpas.ie), short forms in context (Mahowald et al. 2013). Historical: Markov (with a vowel/consonant chain),
  Shannon, Weaver, Bar-Hillel and Carnap, Chomsky. Formal: the ba/di language game (equal then unequal
  frequencies), two lexicons, the space of syllable strings (built in ten steps), the best lexicon, logarithms,
  probability to length, surprisal, entropy, calculating entropy, lexicon B is perfect, surprisal in context,
  the coding theorem, other notations. Applied: optional *that* (Jaeger 2010), information rates (Coupé et al.
  2019, drawn from the authors' data), redundancy, redundancy and entropy, Wilkins's taxonomy, his p. 415 table,
  and the pomiferous trees. Photos in `week-03/images/` with licences in HTML comments.
- **Text register sweep (docs/deck-style.md § 9).** Rows rewritten as full sentences; bold leads only for
  terms, sources and titles (year and label leads gone); question slides carry data only (prompt and source
  lines removed, plain topic labels); a `.srcl` source line on 21 content and answer slides (the corpas.ie
  CC BY-SA credit restored there); portrait captions name and dates only. Five slides re-fitted after the
  sweep (binary, top 100, Markov, Chomsky, information rates). Kept as Thomas dictated: the guessing-game
  instruction, the naming tasks, the uneven-distribution wording, the top-100 notes, Weaver's A/B/C line.
- **2026-09-27: Semantics II week 3 deck drafted (The Kratzer System).** Built from the week 2
  deck's head and style, with full-width rows (no label column) and a larger type pass. 41
  slides, examples (1) to (35): Recap part before the lenses (Read the box; T, D, 4 and 5 as
  question/answer pairs with *always*, *knows*, *must*; Readings and their logics), then
  Empirical (In view of, graded modality, weak *must*, Chisholm), Historical (Kratzer, no free
  photo so monogram plate; Against ambiguity), Formal (conversational backgrounds, f to R,
  properties of f, ordering source, Best, Chisholm solved, Your turn, T revisited, Other
  notations), Typological (English and Nez Perce, St'át'imcets, epistemic *mustn't*). Banner:
  "Where the arrows come from". St'át'imcets examples to be checked against RMD (2008) and
  glossed. Hub: deck draft. Overlay PDF generated by capture, not in the repo.
- **2026-09-27: week 3 deck, second pass (Thomas).** David Lewis slide added before Kratzer
  (1973 similarity ordering and conditional obligation; 1975 *if*-clauses as restrictors; 1981
  ordering and premise semantics equivalent), with the week 2 public-domain portrait; Kratzer
  photo supplied by Thomas replaces the monogram (source and licence to record in the comment).
  St'át'imcets examples now the minimal pair *plan k'a tu7 qwatsáts* 'He must have left by now'
  / *plan k'a qwatsáts* 'Maybe he's already gone', text and glosses verbatim from the RMD
  manuscript (exx. 93b, 6e). Historical divider: "Lewis and Kratzer". Hub and catalogue
  figures: Lewis · Kratzer. 42 slides.
- **2026-09-27: week 3 deck, writing pass (Thomas: "not so LLM-like").** Aphorisms and clever
  titles replaced with plain statements: banner now the question "How does context fix what a
  modal means?"; "Read the box" → "Four readings of □"; "Chisholm, solved" → "Solving Chisholm's
  paradox"; "T, revisited" → "T and the ordering source"; dividers "Modal logic, again",
  "Context and grading", "Modals across languages". Cut: "Same □, different R, different logic",
  "Two forces are too few", "Smaller subset, weaker claim", "one level down", "Keep T. Put the
  evidence into the meaning", emphatic mid-sentence bold. Contrastive "consistent, not realistic"
  reworded. Content unchanged.
- **2026-09-27: Semantics II week 3 handout (classic sheet, continuous flow as week 2).** Six
  blocks, examples (1) to (15), 8 pages: 0 Conversational backgrounds (Thomas's Sem III
  "Kratzerian Modals" wording; properties of f table; H3 Exercise 7 plus realistic/consistent
  table and an inconsistent-rules task); 1 Ordering semantics (≤, <, Best, must/might, limit
  assumption; Logan; H3 Exercise 6 with a new (d) where must ¬p holds at a p-world); 2 Modal
  bases and ordering sources (split as Portner (106); H3 Exercise 5 plus the flu example, as a
  fill table); 3 Graded modality (Portner (98)–(104), Kratzer 1991 table; four-world model to
  classify p, q, r and show weak necessity); 4 Deontic paradoxes (Åqvist's Samaritan, Kratzer's
  solution, three-world model, Chisholm by modal base); 5 What you need to know + notation
  table. Deck and sheet notation row now "Semantics III notes" for ≤ with subscript g,w.
  Hub: handout draft.
- **2026-09-27: week 3 handout, motivating data (Thomas: "make sure the devices are motivated by
  clear linguistic examples").** Each device now follows numbered data: conversational
  backgrounds after (1)–(3) *Mary must leave* / *in view of*; realism and consistency after
  (4) #*Sue knows that it is raining, but it isn't*, (5) *You must be home by six, but you won't
  be*, (6) inconsistent rules; the ordering source after Portner's coffee cup, (7)–(8), where
  moral principles in f make ∩f(w) empty; modal base types after Kratzer's hydrangeas (9)–(10)
  and ordering sources after the flu pair (11)–(12); graded force after (17)–(20). Examples now
  (1) to (27), 9 pages. Deck "Ordering source" slide: p, q, r read as three house rules.
- **2026-09-27: week 3 deck, classic data before each device (Thomas).** Conversational
  backgrounds now open on Kratzer's (1991) Maori trio (28)–(30), with the ∩f(w) figure on its own
  slide ("Intersecting a background"); Portner's coffee cup (31)–(32) motivates the ordering
  source and is solved on Best worlds; Kratzer's hydrangeas (33)–(34) motivate the two modal
  bases before Your turn (now (35)–(38)); graded modality uses Portner's (84) Mary-lost set with
  Kratzer (1991); weak *must* attributed to von Fintel & Gillies (2010); Properties of f and
  From f to R point back to (2), (3), (7), (13), (14); T and the ordering source cites Portner's
  doctor. 45 slides, examples (1) to (42). Roadmap Formal list trimmed to eight items.
- **2026-09-27: week 3 deck, "Logics without D" (Thomas: every system shown so far had D).**
  New Recap slide after the D answer: time with a last moment (K4.3), Sartre's student as a moral
  dilemma (Lemmon 1962, van Fraassen 1973, Marcus 1980; K), conflicting desires with *want* (K),
  Kratzer 1977 with inconsistent rules; closing row on dead-end frames and on Kratzer 1981's
  ordering source keeping *must p* and *must ¬p* apart. Examples renumbered, now (1) to (46);
  46 slides.
- **2026-09-28: week 3 deck, Thomas's round of edits.** Thursday session removed (housekeeping
  and closing slide); both now say Assessment 1 is released on Friday. "Each reading puts English
  words…" and "Which hold whatever the facts" cut. 4 and 5 split into their own question/answer
  sections with four examples each (time, knowledge, rules, evidence); every axiom's question
  slide ends with a note on what it says and where its name comes from (T: Feys 1937 / von
  Wright's M; D: deontic; 4 and 5: Becker 1930, Lewis & Langford's S4/S5; K after Kripke on the
  logics slide). Positive and negative introspection distinguished on the 4 and 5 answers and
  as a new euclidean row on Properties of f. Empirical divider line: "Modal bases and context."
  New closing Summary part (teal, roadmap sixth stop): Force, flavour and two backgrounds; A
  modal, compositionally (must/might with f, g; types; in view of on (22)); Attitude verbs,
  compositionally (believe/know after Hintikka 1969, Dox/Epi, know presupposes p). 51 slides,
  examples (1) to (50).
- **2026-09-28: week 3 deck, diagrams (Thomas chose four).** (1) Kripke frames: reflexive, serial,
  transitive (forced arrow dashed) and euclidean pictures beside each axiom's note on the T, D,
  4 and 5 question slides; a dead-end frame on Logics without D; small copies in a new "frame"
  column on Properties of f. (3) Chisholm's three grades as stacked bands: on the paradox answer
  with the one line an accessibility relation can draw; on Solving Chisholm's paradox with
  brackets for the three modal bases of (32), (34), (35) and stars on their best worlds.
  (4) New slide "Best worlds, pictured": ranked ∩f(w) with Best shaded, p covering all best worlds
  (must, tied to the coffee cup) and only some (might). (5) New slide "English and St'át'imcets":
  force × flavour grids, English words filling rows and St'át'imcets words filling columns, after
  Rullmann, Matthewson & Davis (2008). Figure helpers live outside the repo (figs_w3.py). 53 slides.
- **2026-09-28: week 3 deck, Thomas's trim.** Housekeeping adds "Due: Friday 16 October".
  "Four readings of □" → "Readings of □". T answer (4): "'It must be raining' said when looking
  at the rain??". Dead-end figure loses its "no arrows out" label. Cut: the In view of Q/A pair,
  weak-must "Last week's theory" row, Lewis's gloss on premise semantics, Kratzer 2012 "collected
  and revised", Portner's gloss on From f to R, the rows under Properties of f, "back to the week
  2 system", the Your turn summary row and title (answer slide now titleless), the St'át'imcets
  analysis row, the rows under the force/flavour grids, the Epistemic mustn't slide, and the whole
  Summary part (force/flavour and both compositional slides: moved to Thursday). Chisholm prompt
  "Translate each into modal logic"; (32) now "It must be the case that if Mary does not rob
  John, she is not punished" (wide scope), and Solving Chisholm's paradox reworked to match:
  (29) and (32) under f, (31) under f + r; brackets redrawn. "Best worlds, pictured" titled
  "Best worlds". Your turn prompt "What is the modal base and ordering source?", no citation.
  Closing Assessment 1 slide moved into Typological. 47 slides, examples (1) to (45).
- **2026-09-28: week 3 handout rebuilt for Thursday.** The lecture stopped at the start of the
  ordering-source material, so the sheet now starts there and follows the rest of the deck, plus
  the compositional first pass moved to Thursday. Blocks: 0 Ordering sources (coffee cup; ≤, <,
  incomparable; house-rules model with five worlds); 1 Best worlds (Logan; coffee cup worked;
  Semantics III Exercise 6 with the T-failure task); 2 Chisholm's paradox (the slides' four
  sentences, translate and derive □q ∧ □¬q; Kratzer's solution on a four-world model);
  3 Modal bases and ordering sources (hydrangeas, doctor; Exercise 5 table; T with a realistic
  base); 4 Graded modality (Portner (84), Kratzer's grades, four-world model); 5 Force and flavour
  across languages (English may; St'át'imcets k'a pair glossed verbatim from RMD; grid tasks);
  6 Modals and attitude verbs, compositionally (types, must/might/believe/know entries; tree and
  derivations); 7 What you need to know + notation. Examples (1) to (26); 10 pages; ruled lines
  capped at two per task. Conversational-background block and Samaritan material dropped.
- **2026-09-28: week 3 Thursday handout, trees (Thomas: exercises working entries in a tree).**
  Block 6 rebuilt: types with cb abbreviating ⟨s,⟨⟨s,t⟩,t⟩⟩; FA and IFA defined; entries with
  their types; a worked tree for *Mary might leave* (numbered nodes, bottom-up table of type and
  denotation, FA/IFA marked); exercise trees with blank tables for *must* (f = the committee's
  rules, g empty) and *Sue believes that it is raining*; *know*'s presupposition by node;
  draw-your-own tree for epistemic *must* over *know*; T and D for the verbs. Trees drawn as
  inline SVG, each kept on one page with its table. Coffee-cup worked box dropped from block 1
  (it repeated the slide); St'át'imcets grid task now written, not drawn. Examples (1) to (28);
  12 pages.
- **2026-09-29: week 3 Thursday handout simplified (Thomas: "overly complex").** Pitched at
  LIU33008: plain-language definitions, small models, short tasks; 12 → 8 pages. Kept the block
  order (ordering sources, Best, Chisholm, modal bases, graded modality, force and flavour, trees,
  what you need to know). Cut: set-notation definitions of ≤ and Best, incomparability as a
  defined term, limit assumption, the T-failure task, the KD proof and fourth world in Chisholm,
  doxastic ordering source, Kratzer's formal grade definitions and the four-world grading model
  (now three questions on Portner's (84) plus the name table), the St'át'imcets shape/Kratzer
  questions, types and FA (only IFA stated, informally), the know-presupposition and must-know
  tree tasks, and the notation table. Tree tables are denotation-only.
- **2026-09-29: week 3 Thursday handout checked against the textbooks (Portner 2009 §3.1; von
  Fintel & Heim ch. 3).** Definitions of ≤, <, Best, must/might, the empty ordering source, the
  Chisholm solution and Kratzer's grade names all match Portner (90), (91), (96), (100), (122) and
  Table 3.2. Changes: Logan replaced by von Fintel & Heim's textbook example *Howard has to pay a
  fine* (ch. 3, (19)); Chisholm ordering source gets Portner's third ideal (non-robbers are not
  punished), without which (7) depended on the model leaving out a world; Kratzer's solution now
  says why f leaves the robbery open (Portner: with (5) in f, (4) could not be said); weak *must*
  flagged as contested (von Fintel & Gillies 2010, as both textbooks note); tree block points to
  von Fintel & Heim's covert-argument entry (26) and Exercise 3.4.
- **2026-09-30: week 3 Thursday handout, more real sentences (Thomas).** House rules now tested on
  sentences: (3) *You have to be quiet*, (4) *You must take your shoes off*, (5) *You can make some
  noise*, with the facts narrowing ∩f(w). Block 1's abstract model replaced by a Howard model in
  words, with (7) *Howard may leave without paying* and (8) *Howard has to return the book on
  time*. Block 3 exercise adds von Fintel & Heim's *you ought to take the Red Line*. Block 5 grid
  task now places six sentences by force and flavour ((27)–(32)). Examples (1) to (38); 8 pages.
- **2026-09-30: week 3 Thursday handout, lattice (Thomas).** The ordering lattice from the
  lecture's Ordering source slide (Portner's Figure 3.2: pqr; pq, pr, qr; p, q, r) added to block 0
  in black and white, keyed to the house rules before the five-world model. 9 pages.
- **2026-09-30: week 3 Thursday handout reframed after Thomas's Semantics III "Kratzerian Modals".**
  Opens with "Monday: Kratzer's first move / This sheet: Kratzer's second move"; block 0 retitled
  "Kratzer's second move: ordering semantics" and uses last year's wording (binary cut vs graded
  comparison; modal base = which worlds are relevant, ordering source = which are better in view
  of norms, ideals or goals; an "Intuition:" gloss on ≤). Block 1 adds last year's two framing
  sentences (all best accessible worlds; f and g yield the flavours without lexical ambiguity) and
  a "small worked example" in last year's format, on Howard. Block 2 opens with what the ordering
  source buys (blocks 2–4). Exercises numbered and named as last year: Exercise 1 (rank the worlds)
  to Exercise 7 (compose in a tree). What you need to know split into Key notions and Skills.
  9 pages.
- **2026-09-30: week 3 Thursday handout, Exercise 5 (draw the model).** End of block 3: a picture
  of six worlds labelled with which of T (temperature), F (flu), C (cold) hold; f(w) = {T},
  g(w) = {T → F, ¬(F ∧ C)}. Students circle ∩f(w), mark where each ideal holds, star the best
  world, then judge (22) *You must have the flu*, (23) *You might have a cold*, (24) *You must
  have a temperature*, (25) *You might not have the flu*, and say which answers change with no
  ordering source. (Best = {w1}: 22 and 24 true, 23 and 25 false; with g empty 22 false, 23 and
  25 true.) Later examples renumbered, (1) to (42); exercises 6–8 renumbered; Skills gains a
  drawing line. 10 pages.
- **2026-09-30: week 3 Thursday handout, Thomas's round of edits.** Block 0 "Ordering Semantics",
  opening "Modal bases. … Gradability (and Chisholm's paradox, a.o.) demonstrate that we need
  something more than this. Kratzer proposes ordering semantics to solve this."; Conversational
  background added to the first definitions; lattice intro line and the "rank the worlds" label
  cut. Empty ordering source: "Equivalent to no ordering source. Note that this predicts no
  gradability." "This keeps modal force from before". Chisholm: translations printed beside
  (9)–(12) (done in lecture), translate task cut. Hydrangea/flu data and the weak-must note cut.
  Drawing exercise rebuilt as a deontic doctor's-guidelines model (I infection, A antibacterials,
  R at risk of flu, J flu jab; f = {I}; g = {I → A, R → J}; best w1, w4) with (18)–(22) and an
  "R learned" task. Force and flavour block removed. Graded modality now computed on a
  stereotypical model (why Mary isn't at the party; best w1), with finite definitions of slight
  possibility, more likely and probable, and (27)–(31). Attitude verbs removed from the tree
  block ("Modals in a tree"). Six blocks plus What you need to know; examples (1) to (33); 9 pages.
- **2026-09-30: week 3 Thursday handout, wording pass (Thomas).** World tables use T/F; "Five worlds
  in ∩f(w)" cut; house-rules (3)–(5) moved after a new (d) ("Imagine it is after 11 and the dishes
  have not been done. Which worlds are now in ∩f(w)?") with (e) judging them. Worked box retitled
  "Best worlds", last step reworded; framing paragraph after the definitions cut; exercise labels
  dropped (Exercise 1 … 6); drawing task (e) now adds ¬R and recalculates (18)–(22); f, g
  "Inserted by context or by an explicit 'in view of' clause"; tree exercise heading cut.
- **2026-09-30: week 3 Thursday handout, empty ordering sources.** Block 1 gains a subsection after
  the Howard box: (9) *We all must die* and (10) *Water must boil at 100 °C at sea level* (physical
  necessity), (11) *This car can reach 200 km an hour* and (12) *Avocado trees can grow there*
  (ability/disposition), (13) *Jo must have locked them* (strict deduction), each walked through as
  circumstantial or epistemic with no ideals; no ranking so no grades; contrast (14) the doctor's
  *You must have the flu* (stereotypical). Later examples renumbered, (1) to (39); 10 pages.
- **2026-09-30: week 3 Thursday handout, pagination.** Still 10 pages, with less spill: blocks 0–4
  each start a fresh page (block 5 follows Exercise 6; What you need to know follows block 5);
  boxes, definition strips, example lists, tables and each task with its ruled lines no longer
  split; run-in leads stay with what follows; Exercise 5's picture, f/g line and tasks (a)–(c)
  kept together; What you need to know set in two compact columns; trees at 66% width and
  drawing boxes 26 mm. Every exercise now sits on a single page.

### 2026-10-09 — Pragmatics II week 3 handout (Information Theory)
- `weeks-pragmatics2/week-03/handout.html` replaces the skeleton: classic sheet, sections run on as in week 2,
  calculation only, focused on computing entropy, the link between probability and bits, and a little redundancy.
  Worked examples give the basic case; exercises repeat it with less even numbers; probabilities written as decimals
  between 0 and 1 throughout. 0 Probability (32 references, 14 / 3 / 9 / 6). 1 Information and Logarithms (Guess Who:
  even-board table and Derek table, each with its first row worked in place). 2 Entropy. 3 Redundancy. 4 The
  Reference Game in Bits.
- Reference-game thread (Thomas, Oct 2026): the reference game recurs every week, adding one piece at a time
  until full RSA. Week 2 payoffs and best response; week 3 the same game in bits, listener beliefs given;
  week 4 deriving those beliefs by conditioning on a prior (and Markov chains with conditional entropy);
  week 5 the soft-max speaker and pragmatic listener.
- `handout-answers.html` beside it, not linked from the hub, styled as the Semantics II answer sheets
  (#1f4e79, sans, answers in place of the ruled lines, no colons); figures and tables carry their answers in the same blue.

### 2026-10-13 — Semantics I summary and exercises on the hub; Pragmatics II week 3 handout ready
- `weeks-semantics2/semantics-i-summary.html` and `semantics-i-exercises.html`: the Semantics I refresher sheets
  from 20 September, unchanged apart from the stylesheet path (now one level up). Linked from the LIU33008
  tools row beside Overview through a new optional `docs:` list on the module identity.
- Hub: Pragmatics II week 3 handout marked ready (the handout patch of 9 October is applied).

### 2026-10-13 — Concepts and skills at the start and end of every week
- Thomas: each week starts and ends with the concepts students will learn and the skills they should have
  by the end of the week. One list per week, agreed first in the text plan, shown word for word on slide 3
  of the deck, on the deck's last slide, and in the handout's closing What you need to know block.
- `docs/deck-style.md` § 11 (new) has the rules, markup and item register; § 2 running order, § 9 and § 10
  updated (the closing slide replaces the old no-closing rule). `docs/handout-style.md`, `CLAUDE.md` and
  `docs/new-week-prompt.md` point to it.
- `shared/deck-slides.css`: `.cs-grid` pattern. `templates/week/deck-*.html`: placeholder slides in place of
  the old Summary / Wrap slides, so scaffolds come with them.
- `scripts/check.mjs` § 7: built decks in sem2, sem3, prag and prag2 must carry both slides, identical, and
  matching the handout block. Decks built before today are baselined in `CS_BASELINE` (Sem II week 5
  included, pending its patch).
- Worked example: Semantics II week 4 deck, lists taken from its handout block (now headed Concepts and Skills).
- Retrofit (same day): the slides added to every built deck so far. Semantics II weeks 1 to 3, LI7862 weeks
  1 to 5, Pragmatics II weeks 1 to 3. Lists taken from the handouts where a week had them (Sem II week 3's
  closing block, Sem II week 2's "After this week you can"), otherwise drafted from the deck and the week's
  exercises, for Thomas to review. Sem II week 3 sheets now headed Concepts and Skills. The old closing slides
  (Summary, Wrap, Thursday, Friday, Lecture 1 closes, Assessment 1) are left in place before the new last
  slide. Pragmatics II week 1 uses the older .b-rail layout, so its two slides carry no data-sec.

### 2026-11-08 — Semantics II week 9 (Conditionals): deck, formal handout, answers, readings
- Deck `weeks-semantics2/week-09/deck.html`, 37 numbered slides and four dividers on the week 4 chrome, in the
  register of weeks 6 and 8 (lens-coloured leads, coloured author–year and example numbers, citation-only source
  lines). Examples are numbered automatically in order of first appearance by `renumber()` in the generator;
  generator row markup `**lead**`, `__term__`, `//italic//`, `((n))`.
- Empirical: Wason's cards (Q/A, chart of Johnson-Laird & Wason 1970), Truth functions (truth table of not, and,
  or and the material conditional; validity), The material conditional (Q/A: the dinner promise row by row),
  Difficult cases for the material conditional (Q/A: false antecedent, true consequent, the Pope pair, a Dutchman conditional, a tautology,
  the earthquake denial; Grice and Jackson), Indicatives and counterfactuals (not truth-functional), Kinds of
  conditional (Q/A), Modals under *if*, strengthening, transitivity and contraposition. Historical: Ancient logic,
  Lewis Carroll (the 1894 barbershop paradox; Johnson and Russell's material-conditional answer; public-domain self-portrait),
  Ramsey and Stalnaker, David Lewis, Lewis and Kratzer. Formal: strict conditional, Kratzer's thesis, covert
  operators, the Lockhart model (Q/A), the ordering source (von Fintel & Gillies 2026 fig. 1; no licence on the
  Zenodo record, so ask before public posting), Bizet and Verdi (Q/A), yo-yo conditionals (Q/A), Other notations.
  Typological: conditionals are topics, clause order (chart of Diessel 2001 table 4), marking the protasis (with
  Irish má and dá). Examples (1) to (49).
- Handout, sections running on: 0 Truth functions and the material conditional (reference truth table, the dinner
  promise, equivalences, the difficult cases, a tautology, Carroll's barbershop); 1 Indicatives and
  counterfactuals; 2 The strict conditional; 3 Similarity and the variably strict conditional; 4 Stalnaker and
  Lewis (Bizet and Verdi; Henry's 2009 handball as a would/might exercise); 5 The restrictor analysis (operators,
  stacked if-clauses after Kipling, the horse-sale argument); 6 Counterfactuals as restricted modals; 7 What you
  need to know. Examples (1) to (54).
- `readings.html`, `sem2-meta.js` and the hub as before. `npm test` green. Overlay PDF generated by capture.
- 2026-11-09 edits: Cheng & Holyoak row reworded; Callimachus and the Lewis "Ties" row cut; the Irish row loses the
  lenition sentence; the proverbs slide cut; historical divider line "Ancient Logical Theories and the Restrictor Analysis".
  PDFs: one page per slide (deck.pdf) and one page per reveal (builds).
- 2026-11-10 handout rebuild in the course style of the week 6 sheet: a one-line Method on every exercise lead,
  the restrictor truth condition displayed with its parts labelled (modal base, if-clause, consequent), the Oswald
  example box and the Stalnaker dual task cut, no notation table in the closing section (as in weeks 5 and 6).
  Twelve pages each sheet.

### 2026-11-14 — Semantics II week 10 (Aspect & the Perfect): deck, handout, answers, readings
- `weeks-semantics2/week-10/deck.html`: 37 numbered slides (43 with the recap below), examples (1) to (29), in the week 6 to 9 register (bold lens-coloured
  leads, coloured author–year references and example references, citation-only source lines, data-only question slides).
  Empirical: viewpoint aspect, the imperfective paradox, interrupted events, the present perfect puzzle, readings of the perfect,
  lifetime effects. Historical: Vendler, Dowty, Reichenbach and Klein (name plates; no photographs sourced). Formal: aspect in the
  tree, interval semantics, inertia worlds, continuation branches, the progressive as a modal (Portner 1998, parts labelled),
  Crossing the street (the formula on four worlds), events under descriptions, the perfect time span, present tense in the
  perfect, Other notations. Typological: WALS features 65A and 68A as two interactive maps (the 222 language points
  and values from the wals.info GeoJSON, CC BY 4.0, on a Natural Earth outline, self-contained in the deck; hover a point for the
  language name, click a legend entry to isolate a value), culmination
  (St'át'imcets, Hindi), Irish English perfects with their Irish sources. Figures are drawn in the deck's SVG style; the
  continuation-branch diagram follows Landman (1992: 27) and is a redraw.
- Readability and voice pass (Thomas: not yet in his voice, readability could be better). Every content slide cut to three
  rows at most, each opening on a term or source and then the judgement on the numbered examples (median 23 words a row,
  previously 40 to 60); no dense or snug classes outside the glossed Culmination slide, so rows run at 40px (36px beside a
  figure or table, previously 31 to 33px); labelling leads (The difficulty, Necessity, Normal courses of events), pay-off and
  contrast rows removed. Jutta moved from the Empirical answer slide to Continuation branches, where it motivates the device;
  Parsons and the unicorn split out to a new Incomplete objects slide; the anteriority point moved from the puzzle answer to
  Present tense in the perfect; Vlach's second truck and the Past perfect row cut (Vlach stays in handout Exercise 4(b)).
  Figure labels enlarged to 35px and the timeline, continuation-branch and perfect-time-span figures redrawn without overlaps.
- Lens order in this deck is Empirical, Historical, Typological, Formal, at Thomas's request, so the cross-linguistic
  slides are not lost if the lecture runs short. The Culmination slide no longer uses the term inertia worlds.
- `handout.html` and `handout-answers.html`: classic sheet, sections 0 to 6, examples (1) to (39), ten exercises, 10 pages each.
  0 Times and aspect, 1 The imperfective paradox, 2 Inertia worlds, 3 The progressive as a modal, 4 The perfect,
  5 Aspect across languages, 6 What you need to know. Answers in navy, no colons.
- `readings.html`: list changed to Kroeger (2022) chs 20 and 22, Dowty (1977), Klein (1992), Portner (1998), Iatridou,
  Anagnostopoulou & Izvorski (2001). The earlier list (Kearns, Vendler, Klein 1994, Kratzer 1998, Altshuler 2014) is in git history.
- Catalogue, hub and overview: week 10 lens q/d filled; figures now Vendler · Dowty · Landman · Klein · Portner; deck, handout
  and answers marked ready.
- To check: Portner's bus example is given with "oncoming" (Bhatt & Pancheva's handout has "incoming"); in Exercise 6 the
  ordering source is stated per description; Kirk & Kallen (2006) is cited for the ICE-Ireland example.
- Conditionals recap (Thomas was ill for the Conditionals week, so it was not taught). Six slides after Readings under a
  Recap kicker and their own Recap sidebar group, as in week 5, with no wording about earlier weeks: Indicatives and
  counterfactuals (Oswald pair, biscuits), The material conditional (dinner promise and truth table), Strict and variably
  strict (kangaroos, sphere figure), Stalnaker and Lewis (Bizet and Verdi, yo-yo), The restrictor analysis (lights, horse
  sale, ordering source), What you need to know (the Conditionals week's Concepts and skills word for word, in an
  `ol.cs-recap` under the data-label "Recap ·What you need to know", so the deck's own Concepts and skills check is
  unaffected). Content taken from the session that built the Conditionals week, since its deck is not in this repo. The recap examples are (1) to (11), so this
  week's examples now run (12) to (40). Deck now 43 slides.
- Course-fit pass: topic time, event time and the two inclusions defined in words on Viewpoint aspect; Interrupted events
  states the Atlantic judgement and gives Landman's point as two counterfactuals; the progressive as a modal now writes
  Best(Circ(e, P), NI(e)), the week 3 form Best(f(w), g(w)), in the deck, handout and answers, with Portner's
  Best(Circ, NI, e, P) kept on Other notations.
- Photos (Thomas: most slides should carry an image or figure). Ten openly licensed images from Wikimedia Commons, local
  copies in `weeks-semantics2/week-10/images/` (1200px JPEG, about 2 MB in all): one under the data on each question slide
  (Tea: teapot, CC0; Carts and circles: hands on a trolley, CC BY 2.0, and a public-domain compasses engraving;
  Interruptions: Sagrada Família with cranes, CC BY 2.0; York: train at York station, CC0; Einstein: Nassau Hall, CC0;
  Irish English: The Grey Hound pub, CC BY-SA 4.0; The bus: a bus coming towards the kerb, CC BY-SA 2.0), biscuits beside
  the recap's example panel (CC BY-SA 4.0) and a timber house frame beside the rows of Incomplete objects (CC BY-SA 4.0).
  Each image has its Commons link, licence and author in a source comment, as in weeks 2 to 4 (Thomas had the visible
  licence credits on the source lines taken out). No captions.
- Thomas's edits (Nov 16): portraits of Vendler, Dowty and Reichenbach supplied by him replace the name plates
  (images/vendler.jpg, dowty.jpg, reichenbach.jpg); Klein's card and name taken off the Reichenbach slide (title, sidebar,
  roadmap, divider now "Hans Reichenbach" / "Vendler, Dowty, Reichenbach"), his row kept; topic-time row dropped from
  Viewpoint aspect (met before); The imperfective paradox shows (16) and (17) as neo-Davidsonian representations with
  tense left aside, (16) = (17) plus T ⊆ τ(e), so the entailment prediction is visible; the Atlantic row now says the
  judgement is false if Mary is a very bad swimmer; the Dowty row reads "Dowty calls these 'inertia worlds'". Lecture PDF
  now delivered twice: one page per slide, and one page per build step.
- Event time written E throughout (Thomas, Nov 16), replacing τ(e): The imperfective paradox, the PFV and IPFV entries on
  Aspect in the tree, and the handout and answer sheet (definitions, AspP and TP lines, the annotated tree). τ(e) ⊆ t
  stays on Other notations as the form students will meet in the readings.
- Handout simplified (Thomas, Nov 18: "overly complex"; focus on Portner, clear machinery, short definitions, a clear
  statement of problem and analysis to work through). Now 7 pages, 8 exercises, sections 0 to 5: Times and aspect (four
  short definitions, the tea Example, timelines, Anna's denotations in place of the tree); The imperfective paradox (the
  problem stated with the ∃e∃x representations from the deck); The progressive as a modal (Portner only: modal base,
  ordering source, Better, Best, PROG, must; the truck Example, then the pencil (true) and the Atlantic with a very bad
  swimmer (false)); The perfect (span, existential, universal, the puzzle; the Anna timeline); Aspect across languages
  (culmination, after-perfect, medial-object perfect). Dowty's interval and inertia-world section, events under
  descriptions, the readings table, PERF and the extra Irish English forms are out of the sheet (still in the lecture).
  "Evaluate a progressive in a model with inertia worlds" taken off the skills list in both the deck and the sheet.
- Formal section revised to follow the sheet (Thomas, Nov 18), without naming it: Aspect in the tree (types dropped,
  PAST puts T before S); Mary made tea (the sheet's worked example, VP, AspP, TP, with a timeline); IPFV and the paradox
  (the TP of (16) with IPFV, the predicted entailment); The progressive as a modal (Portner, the parallel with must, the
  best worlds doing the work of inertia worlds); The entry for PROG (labelled formula; modal base, ordering source, Better,
  Best, worded as on the sheet); Crossing the street (the sheet's truck table, n1 and n2, T and F); The perfect time span
  (Anna's timeline and sentences, universal and existential; the PERF entry dropped); Present tense in the perfect; Other
  notations (Best(Circ(e, P), NI(e)) as the module's form, Portner's, Dowty's Inr and Landman's CON as alternatives).
  Cut: Interval semantics, Inertia worlds, Continuation branches, The bus Q and A (Events under descriptions), Incomplete
  objects; images/bus.jpg and images/house-frame.jpg removed. Concept 3 is now "Inertia worlds." in deck and sheet.
  Deck 40 slides, examples (1) to (39).
- Thomas then asked for Continuation branches, the bus question and answer (Events under descriptions) and Incomplete
  objects back, a bit after the slides that follow the sheet: they now sit after Crossing the street and before The
  perfect time span, with their photos (images/bus.jpg, images/house-frame.jpg) restored. Concept 3 is "Inertia worlds;
  continuation branches." again in deck and sheet. Deck 44 slides, examples (1) to (43).
  A horse-fair photo for The restrictor analysis was tried and dropped (no room without splitting the formula line).
- Sheet and deck, Thomas's edits of 19 Nov: Exercise 1 lead now reminds that adverbial *when* clauses typically give the
  topic time explicitly; Exercise 3 lost its Method line, now asks for state, activity or accomplishment, and has a State
  definition plus two more rows (Niamh was living in Cork, state; Seán was singing, activity). Exercise 5 lists
  Circ(e, P) = {c1, c2} (very bad swimmer, ocean 3,000 km wide) as table columns over seven worlds v0 to v6; best are v2
  and v6; v3 is the trick world (all of NI true and a complete crossing, but Mary is a strong swimmer, so it is outside
  ∩Circ). The v5 question about a 3 km ocean is gone. Section 2 ends with "The paradox resolved." Sections 3 (The
  perfect) and 4 (Aspect across languages) are cut from the sheet; What you need to know is now section 3, its lists
  unchanged so they still match the deck. Sheet 5 pages, answers 6.
  New deck slide "Resolving the paradox" after Crossing the street (IPFV row, a three-world figure of the half circle in
  w0 and complete circles in w1 and w2, the Portner row, the activities row). Deck 45 slides, examples (1) to (43).
- Thomas cut Continuation branches, The perfect time span and Present tense in the perfect from the Formal lens (Anna's
  timeline goes with them). Formal now runs Aspect in the tree to Resolving the paradox, then Events under descriptions,
  Incomplete objects and Other notations (its perfect time span row dropped). Divider retitled "Aspect and worlds",
  "Entries for aspect and the progressive." Lists in deck and sheet: concept 3 is "Inertia worlds." again, the perfect
  time span concept is gone, and skill 5 is "Classify a perfect by its reading." Deck 42 slides, examples (1) to (40);
  sheet 5 pages, answers 5.
- Sheet: "Method: the same steps, with IPFV in place of PFV" (Exercise 2) and "This is the problem." (Example (8)) cut.
  "The paradox resolved." replaced by a worked example, "Example (8) with PROG": a drawn tree (TP, PAST, AspP, PROG, VP)
  with each node's denotation, ⟦PROG⟧ = λP.λt.∃e[t ⊆ E ∧ PROG(e, P)], then four steps ending in the non-entailment.
  Sheet and answers 6 pages each. Deck unchanged.
- The modal head is now IPFV_mod, ⟦IPFV_mod⟧ = λP.λt.∃e[t ⊆ E ∧ PROG(e, P)], with PROG(e, P) kept as Portner's modal
  relation inside it. Sheet: IPFV_mod definition row in section 2 ("The English progressive."), tree node IPFV_mod, steps
  1 and 3 reworded, the worked example retitled "John was drawing a circle". Deck: IPFV_mod row on The entry for PROG
  (NI row shortened to fit), new slide "John was drawing a circle" with the same tree after Crossing the street, the
  Resolving the paradox row led by IPFV_mod, and an IPFV_mod row on Other notations. Deck 43 slides; sheet and answers 6.
- Reference group (sidebar "Reference", kick "Reference") between Formal and the closing Concepts and skills: one slide
  per handout exercise, titled by content: Placing T and E (two timelines, Mary made tea / was making tea), From the
  tree to truth conditions (PFV and IPFV entries, Mary made tea computed), Classes of verb phrase (state, activity,
  accomplishment with examples not on the sheet, and the entailment test), Finding the best worlds (four steps),
  Circumstances and interruptions (Circ filters, NI ranks; Max example). No builds on these. The sheet's State example
  is now "own a car" (it had matched Exercise 3's Niamh row). Deck 48 slides.
- The five reference slides now sit inside the Formal lens where the sheet reaches each exercise: Placing T and E and
  From the tree to truth conditions after Mary made tea; Classes of verb phrase after IPFV and the paradox; Finding the
  best worlds and Circumstances and interruptions after Crossing the street (before John was drawing a circle). They
  take the Formal colour, keep the "Reference" kick, and are listed in the Formal group of the sidebar.

### 2026-11-23 — Upload from the week chats (Semantics II weeks 5–10, LI7862 weeks 8–10)
- Semantics II: week 8 handout and answer sheet from sem2-week08.patch (built on a3abb81, so only those two files
  taken; the deck stays deck.pdf, which matches the chat's deck, and the live readings page is kept, being the newer
  one). Weeks 9 and 10 from sem2-week09.patch and sem2-week10.patch (deck, handout, answers, readings, catalogue,
  overview; hub ready). Weeks 5 and 6 answer sheets replaced by the versions after Thomas's voice-and-tone pass,
  keeping the live "Concepts" heading (week 5) and the corrected Moltmann pages 159–200 (week 6).
- Week 9 deck, slide "The ordering source": von Fintel & Gillies (2026) fig. 1 kept on the public site at Thomas's
  decision (fair use for teaching), though the Zenodo record carries no licence.
- LI7862: week 8 data task posted as the final PDF (exercises.pdf, hub files ex); the HTML needs patches 0009–0015 from
  the Politeness chat. Week 9 explanatory handout (patch 0009) and the Partygate data tasks with answer sheets for
  weeks 9 and 10 (files ans: exercises-answers.html); week 10 Relevance Theory deck with images and CREDITS.md;
  check.mjs baselines for the week 9 and 10 exercises removed. Week 9 deck still to come.
- Pragmatics II weeks 2 and 3: readings marked ready on the hub (the pages were already finished).
- The Twilight recap deck was dropped.

### 2026-11-24 — Upload from the week chats (Semantics II week 11, LI7862 weeks 9 and 11, Pragmatics II weeks 6 and 9)
- Lecture PDFs as deck.pdf (hub files deck): Semantics II week 11, LI7862 week 9 (Neo-Gricean Pragmatics) and
  week 11 (Rational Speech Acts). Semantics II week 11 renamed Evidentiality & Mood after its lecture (hub,
  sem2-meta.js, overview), figures Boas · Aikhenvald · Izvorski · Faller · Matthewson · Murray. Its readings page
  is still the old one; the handout, answers and new readings are in week11-fresh-1-week.patch and
  week11-fresh-2-hub.patch, not yet uploaded.
- Pragmatics II week 6: handout-answers.html built from the live handout and the answers in
  prag2-week06-handout-answers.pdf (22 Oct). Not on the hub, like weeks 3 and 5.
- Pragmatics II week 9: handout.html, handout-code.html and handout.ipynb from patch 0011, applied to a regenerated
  scaffold (its handout blob 1da9427 is the patch base). The patch's deck.html hunk waits for the deck (patches
  0001–0010). All five WebPPL boxes and the notebook run and print the handout's outputs. Hub handout ready.
- prag2-peer-feedback-2.patch not applied: it edits presentation-feedback.html, which comes from
  prag2-peer-feedback.patch.

### 2026-11-24 — Hub tidy, PDF buttons, phones
- Hub: the status key and "N weeks shown" line removed; presentation weeks' badge and note say Student presentations.
- PDF buttons: every ready row, module document and ready assessment on the hub carries a PDF button beside it that
  downloads a premade PDF (named e.g. "LIU33008 Week 10 Handout answers.pdf"); rows that are already PDFs download
  themselves. `npm run pdfs` (scripts/make-pdfs.mjs, playwright-core + Chrome) prints each page beside itself
  (x.html → x.pdf) the way Chrome's Print → Save as PDF does and records a hash of the page and its local
  CSS/JS/images in shared/pdf-list.js; the hub reads that list. 131 PDFs, 64 MB. check.mjs check 9 fails on a
  listed PDF that is missing and warns on missing or out-of-date ones. Deck PDFs checked: one page per
  non-skipped slide, builds shown as on the last step.
- Phones: handout-classic.css and handout.css reflow below 840 px (screen only; print and PDFs unchanged), as do
  the inline Semantics I summary and exercises; all 105 ready non-deck pages now fit 390 px with only tables,
  code and long maths scrolling in their own box. Decks show a dismissible "Turn your phone sideways" pill when a
  touch screen is upright (deck-stage.js, never printed). Hub on phones: the identity switch wraps under the
  module name, compact cards without "open →", masthead left-aligned, and it opens on the current term
  (Michaelmas September to December, Hilary January to April).

### 2026-11-27 — LI7862 week 12 lecture (Grammaticalism)
- weeks-pragmatics/week-12/deck.html built in a chat session, from the week 10 deck's head, style block and sidebar
  script: 67 slides (62 without the five dividers). Five strands: Empirical (embedded implicatures), Historical,
  Formal (exh), Comparison and Pragmatics in general; no Applied strand this week. The last two are extra strands
  with their own colours (classes lens-cmp and lens-gen, set in the deck's week 12 style block). See the last
  bullets for what was later cut (the Review strand, the slides carried over from week 11, and others).
- Thomas's additions after the first build: two opening slides on grammaticalism in general (Grammaticalism;
  Encoded and inferred meaning), a recap of the scalar implicatures met earlier (the week 3 examples), Hurford's
  constraint and "He ate some or all of the cookies", and a closing Review strand with one slide per earlier topic
  (data, findings, theories), titled by topic with no week numbers.
- Then, at his request, the motivation for exh from focus opens the Formal strand: MARY won the race / Mary WON
  the race / Mary won the RACE (question slide), Focus and alternatives (Rooth; a figure of each sentence's
  alternatives), Focus and only (a sports-day results card; truth values change with the stress; FINISHED as a
  scale), Exhaustive answers (Groenendijk & Stokhof; Gotzner 2019; Chevallier et al. 2008; exh as a silent only).
  Concept 3 and skill 2 were reworded to name focus.
- Then alternatives and exh made explicit, after Only: Generating alternatives (focus, scales, deletion; Katzir 2007,
  Fox & Katzir 2011), The symmetry problem (Kroch 1972; worlds figure), Exhaustification step by step (1 generate,
  2 set aside what the sentence entails, 3 deny the rest, 4 add the denials), Innocent exclusion (Sauerland's
  alternatives for or; Fox 2007; worlds figure). The exh formula now denies every alternative the sentence does not
  entail, so it also covers focus alternatives. Concepts 2 and 3 and skill 2 reworded again.
- Style pass at his request (his voice, no LLM phrasing, clear presentation): labelling leads replaced by terms,
  sources or example numbers ("Scope", "Subtraction", "Division of labour", "Disagreement", "A silent only",
  "Describe/Explain/Predict/Apply"); pay-off and punchline sentences cut or rewritten as claims; stock phrases out
  ("does the work", "extra machinery", "do not decide the matter"); "negates" unified to "denies"; question slide
  "Students and papers" retitled "Every and some" and "The watch in each framework" retitled "Hyperbole in each
  framework"; a wrong claim fixed on Focus and only (18a and 18b do not have the same word order); example numbers
  in rows coloured automatically by the generator's row().
- Then twelve slides added to Pragmatics in general, at his request for more general and philosophical material
  on the place of pragmatics in linguistics and on grammar, cognition, reasoning, probability and context, with
  recursive mind reading: Pragmatics in linguistics (competence and performance, the wastebasket), Code and
  inference, Language and communication, Inference and language change (since; weil, puisque), Grammar, context,
  reasoning and probability, Grammar and cognition (modularity), Context, Mind reading (Grice's garage, example 27),
  Recursive mind reading (orders of intentionality), Depth of reasoning (the two-thirds guessing game: question and
  answer slides) and Probability. Concept 5 and skill 5 are new, giving seven of each.
- Their eleven figures have hand-drawn lines (matplotlib's xkcd style) and lettering in the deck's own fonts,
  NewCM Sans for labels and NewCM italic for example sentences, read from shared/fonts/newcm:
  images/xk-*.png, made by images/xkcd_figures.py (run it to redraw them). Classes img.xk (full width) and
  .ph.fig.xkf (beside the rows) are in the deck's style block.
- Then: (1) repeated on The symmetry problem; Danny Fox's photo (images/fox.jpg, supplied by Thomas) replaces his
  name plate.
- Then: examples repeated where a slide cites them from far back ((6)-(8) on Some or all, (2) on Innocent
  exclusion, (27) on Recursive mind reading, the game on the Depth of reasoning answer slide); label leads replaced
  by terms (Division of labour, Component view, Crucial experiment, Relevance Theory); the Pragmatics in general
  divider line shortened; author-year references in table cells bold and coloured (gtab does it).
- Then, at his request (2026-11-29): a new slide after Reasoning about a whole utterance, Derivations in other
  frameworks (neo-Gricean, Relevance Theory and RSA derivations of (1) in three numbered columns, class fw3);
  Hurford's constraint now shows (6a)-(6d) first and the constraint at the next build, with the Paris explanation
  row cut; Russell (2006) cut from Belief reports; the menu figure cut from Conditionals and disjunction; the
  Historical, Formal and Comparison divider lines removed; "Exhaustification by hand" retitled "Exhaustification";
  The programmes side by side retitled "The four frameworks"; Grammar and cognition rewritten around Fodor
  (modules, encapsulation, Swinney 1979, central systems), with the figure labelling where each framework puts
  pragmatic inference; Mind reading is one figure carrying (26) in speech bubbles, drawn on Grice's analysis:
  B's thought bubble holds the exchange as he intends it (B says the sentence, A thinks the garage is open), and
  A's holds B saying it while picturing that exchange, one level deeper; one row beneath it (Grice 1957, with
  theory of mind); the ??? entries on Pragmatic phenomena replace "disputed" and "in part".
- Cut at the same time: the six Comparison slides carried over from the untaught end of week 11 (Grice's derivation
  and RSA, The maxims in RSA, Defaults or context, Relevance and utility, Differences between Relevance Theory and
  RSA, Hyperbole in each framework), which Thomas will teach from the week 11 deck; Depth of reasoning (question
  and answer) and Probability, with their two figures; The goals of pragmatics; and the Review strand (divider and
  ten slides). Examples renumbered to stay continuous, (1) to (26). images/degen-hu-2023.jpg removed with its slide.
- exh is defined in a simplified form (it negates the stronger alternatives); innocent exclusion is named on Other
  notations only. Free choice is shown as a phenomenon, with no derivation.
- Readings: Schlenker (2008) added to readings.html, five sources. Hub: fig Chierchia · Fox · Spector, deck ready.
  The catalogue's figures for week 12 stay empty: editing shared/prag-meta.js marks every LI7862 deck PDF as out of
  date. The data analysis task (exercises.html) is still the scaffold.
- Built by a generator kept outside the repo; the deck is edited directly from here on.

### 2026-11-27 — Semantics II week 12 (Modals & Tense)
- Deck (45 slides), classic handout (sections 0 to 5, ten exercises), answer sheet and rewritten readings page, built
  from the text plan agreed in chat: mainly Hacquard (2009, 2010) on modals, tense, aspect and scope, with Condoravdi's
  temporal perspective and orientation as the bridge, and a shorter part on tense as a modal (will over historical
  alternatives; fake past). Lens order Empirical, Historical, Typological, Formal, as weeks 10 and 11. The handout
  covers the formal half of the lecture.
- Figures: timelines, Cinque's hierarchy, a tile chart of the twelve languages of Chen et al. (2017), two-position
  trees, the same event in two worlds, the event binders, branching time and exclusion, all drawn in the deck's SVG
  style. WALS feature 67A as an interactive map (110 / 112 of 222; points from the WALS CLDF dataset on GitHub, CC BY
  4.0; Equal Earth centred on 11° E, the projection of the week 10 maps). Photos: York station (reused from week 10),
  a postman (Commons, CC0), Prior (reused from week 2, CC BY-SA 4.0, credited on the source line). Name plates for
  Bhatt, Condoravdi and Hacquard, replaced on 28 Nov by portraits Thomas supplied (cropped; images/bhatt.jpg,
  condoravdi.jpg, hacquard.jpg).
- sem2-meta.js: week 12 lens q/d filled, figures Prior · Cinque · Bhatt · Condoravdi · Hacquard (hub, overview and
  course plan to match). Hub: deck, handout and answers ready.
- 28 Nov, at Thomas's request: a slide on the futurate (Arsenal play Brentford on Wednesday); question slides
  labelled by the construction (Past modals, Might have, Perfective and imperfective, Will) in place of scene names
  such as "The game"; and, as this is the final lecture, three slides before the closing Concepts and skills slide:
  The module, Modal analyses 1912 to 2010, Modal analyses beyond the module.
- 29 Nov, at Thomas's request: a pass for his voice and for clarity across deck and handout. Rewrote stock phrasing
  ("do the work of", "in language after language", "has no place for", "fills them in its own way", "which a world
  cannot do", "reports the evidence"), and labelling leads that named no term or source. Fixed: the claim that an
  epistemic modal is about the speech time "whatever tense it carries" (contradicted by the past-perspective data; now
  "in a main clause, normally"); the imperfective formula, now Hacquard's GEN over events normal from the
  perspective of w0; the handout's epistemic paraphrases (necessity "given what the speaker knows", possibility "it is
  compatible with what the speaker knows that"); Example (1) now names scope, since the perfect is not tense. Dropped
  Catalan and Bulgarian from the Hindi slide and Schulz (2014) from a source line, as unused or unchecked. The
  futurate added to the concepts list and to the handout (Exercise 10; old Exercise 10 is now 11). The module slide
  uses the catalogue's week titles.
- 29 Nov, at Thomas's request: Catalan and Bulgarian back in, each on a typological slide of its own: Catalan
  *poder* (Real Puigdollers 2025, Borealis 14: 50), with her *veure-hi* point, and Bulgarian *moga* (Hacquard 2020,
  Companion to Semantics, ex. 40a and 40c); the Hacquard (2009) language list restored on the Hindi slide. English
  tests: *She had to be home by 6* under four frames (given what I know now, what I knew then, the curfew now, the
  curfew then), built on Hacquard's (2007: 308–309) frames, with a judgement slide (The time of the modal base); the
  question slide has no topic label and opens on the sentence; and *Yesterday / Back then, Jane was able to lift the table,
  but …* before the actuality-entailment slide. Ten original stick-figure panels for these, drawn in matplotlib's xkcd
  mode with Comic Relief (OFL) lettering, as SVG in images/ (no xkcd or Franke artwork copied). The frames get four
  strips of two panels, then above now, each showing the modal base at the time it holds: (a) no evidence then, a
  photo of her lit window and bike today; (b) the light and the bike seen then, and her saying today that she was
  out; (c) no rule then, a new HOME BY 6 note today; (d) the note then, crossed out today. The judgement grid uses
  the panel with the modal base from each strip. Deck examples
  renumbered: (3) is the frames test, (13) and (14) the English pair, (22) to (25) Catalan and Bulgarian, the rest
  shifted to end at (39). Handout: the frames as Exercise 2 (exercises now run to 12), with the four strips and
  the table across the full width of the sheet and tasks on the speaker's evidence and the hedge reading; the
  Catalan and Bulgarian pairs in Exercise 7 (e), (f).
- 29 Nov, trees (deck now 54 slides): Cinque's functional heads, a right-branching tree of 37 heads (Cinque 1999: 106
  down to Mod possibility; Cinque 2006: 93, ex. 64, from Asp habitual), with the ten heads of the lecture
  highlighted; Cinque's hierarchy redrawn as a five-level tree in place of the row of boxes; The perfect and the
  modal (might over have and have over might, Condoravdi 2002); The world of the event (PFV over can, GEN over can,
  can over PFV); Will and would (woll under PRES and PAST, Abusch 1997). No new numbered examples.
- 29 Nov, trim at Thomas's request: rows, table cells and figure labels cut to the claim; underbrace glosses taken
  out of the formulas; no references to "this lecture" or "this module" (the notation table is now Notation / Variants).
- 29 Nov, recap (deck now 58 slides): four slides after Readings under a Recap group, one row per earlier topic
  with its observation, tools and analysis, and no week numbers: Worlds and modals; Attitudes; Fiction and
  conditionals; Aspect, evidentials and mood. Content taken from each week's concepts and skills lists.
- 29 Nov, handout cut at Thomas's request (twelve exercises to four, twelve pages to six; Hacquard only): the
  frames test; one model for both readings of *Anne a pu s'enfuir* (the earlier Anna and Anne models merged: a
  fourth event g4 makes the root reading true and carries the event-identification step, and taking it out leaves
  only the epistemic reading true; the epistemic modal base now contains w0); the actuality-entailment test on the
  Hindi, Catalan and Bulgarian pairs; the events table. Out: the paraphrase exercise, the perspective and orientation
  table, the node-by-node denotations, the Italian item, and the whole section on *will*, the futurate and the fake
  past, which stay in the lecture. Perfective and the two scope structures are now defined in section 1. Skills cut
  from seven to five to match the sheet (deck slides 3 and 58 with it); the concepts list is unchanged.
- 29 Nov, deck restructure at Thomas's request (58 slides): the This week slide out; the *had to be home by 6* pair
  now opens the Empirical section, before the French *a dû* pair (examples renumbered: the frames test is (1), the
  French (2) and (3)); "(3) is built on her frames" cut from its source line; Epistemic and root modals rebuilt as two
  definitions and a table of what each is relative to (person, time, attitude report, examples); Temporal perspective
  and orientation and Orientation and the complement rebuilt as tables (sentence, perspective or complement,
  orientation) with a small timeline per row; (11) marked # on the question slide; Languages tested out. A second
  empirical section, The future, between Typological and Formal: The future tense (WALS), Will (question), Futures
  about the present, Will as a modal (moved from Formal), and a new slide, Presents about the future: (36) Arsenal play
  Brentford on Wednesday, (37) #Arsenal beat Brentford on Wednesday, (38) #It rains on Wednesday (constructed, the
  pattern from Lakoff 1971 and Copley 2008). The formal futurate slide now keeps only Kaufmann's truth conditions and
  settledness. Examples from (33) on renumbered to end at (40). sem2-meta lens descriptions updated to match.
- 30 Nov, deck edits at Thomas's request (still 58 slides): tables restyled for cleaner line breaks (recap tables
  now one topic row over three columns, revealed row by row; text-wrap pretty on table cells; citations kept whole on
  Modal analyses beyond the module); (13) marked ? on its continuation; Epistemic and root modals now sorts the
  flavours met in the module (epistemic, evidential with a ?, deontic, teleological, bouletic, ability, metaphysical)
  with an example each, and a new slide, Time and individual relativity, holds the person and time table with (4);
  new Historical slide, Cartographic syntax (Rizzi 1997, Cinque 1999, Cinque photo supplied by Thomas), before the big
  tree; the big tree drops its pills and instead shows tense, mood and modal heads in bold, one colour per category,
  revealed in that order in the build PDF; "Five of them" and the "down to / from" notes cut; Past perspective for
  epistemic modals and Will as a modal cut (Will and would now names Anna said she would call in its row); new postman
  photo (supplied by Thomas) and no topic label on that question slide; the Presents about the future examples come in
  one by one, "With will, all three are fine" cut. Examples renumbered to end at (34). sem2-meta lens text updated.
  Lecture build PDF (one page per reveal) made by capture, not in the repo.
- 2 Dec, Assessment 3 checked against the taught materials. Q2 (week 10), Q3 (week 11 deck) and Q4 (week 12) are
  covered. Q1 had two gaps, filled in the week 8 handout and answers: section 0 gains Strict conditional and Similarity
  by counting definitions and Exercise 1(b) to (d) (strengthening against a strict conditional; ranking the match
  worlds by counting agreements, which makes the Example sentence false; Fine 1975 and Lewis 1979 on why); section 1
  gains Counterfactual in a fiction and Exercise 2(e), (f) on a counterfactual inside The Lord of the Rings, with
  closeness measured from the story worlds (Frodo's failure at the Crack of Doom). Week 8 handout now 10 pages.
- 2 Dec, week 12 wording matched to Assessment 3 Q4: actuality entailment defined neutrally (the entailment that the
  event described under the modal took place), with the perfective-root pattern stated as a finding; low and high modal
  now named as aspect above the modal (root reading) and the modal above tense and aspect (epistemic reading), in the
  handout definitions, section and slide titles; the handout says where PFV puts its event under each reading. Handout
  now 7 pages (Exercise 2 kept on one page).
- 2 Dec, new closing slide, The module, 1892 to 2010 (before Concepts and skills; replaces Modal analyses, 1912 to
  2010): a two-row timeline of 22 figures and works from Frege 1892 to Hacquard 2010, portraits in coloured rings by
  theme (worlds and modals, attitudes, fiction and conditionals, tense and aspect, evidentials and mood), initials where
  no portrait is in the repo; rows revealed one per build. Portrait crops in week-12/images/tl/, from the week 2, 3, 4,
  9, 10 and 12 portraits.
- 2 Dec, two closing slides from Kratzer (2013), "Modality for the 21st century" (Anderson, Moeschler & Reboul
  eds., The Language-Cognition Interface, Droz: 179-199; the copy Thomas supplied is the pre-proceedings, paginated
  181-201), after the timeline and before Concepts and skills, as rail group Modality for the 21st century. Modal
  anchors: Lewis's sorcerer, (34) This glass is fragile vs (35) This glass can break easily, the anchor of each and
  the worlds projected from it, the Modal Anchor Hypothesis. Factual and content modality: [[can]] with f_fact(s), the
  two domain-fixing functions, German reportative sollen (36), Hacquard's events as one kind of anchor.
- 2 Dec, formal slides The futurate (Kaufmann's settledness) and The past as a modal (fake past, Iatridou) cut; the
  futurate stays in The future section (Presents about the future). Concepts now end "Will as a modal; historical
  alternatives; the futurate." (Fake past dropped), in the deck and the handout; sem2-meta formal lens text to match.
  Kratzer examples renumbered (34) to (36). Deck now 58 slides. Stale Pragmatics II deck PDFs (weeks 1, 2, 3, 5)
  reprinted in the same run.
- 3 Dec, formal section at Thomas's request: a short explanatory sentence or row added to most formal slides (the
  three times S, T, E; the modal base as the worlds where every proposition in f(w) is true; what (2) and (3) are
  about; ModP as a property of events; the actuality entailment of (11); scope of a high modal; GEN as habitual-like;
  Hacquard's f taking an event; PRES/PAST plus woll; will in words). New slide after Speech, attitude and verb-phrase
  events: Composing the root reading, the node-by-node lambda derivation of (11) after Hacquard (2009, 2010), with
  f_circ(e) and every node ending in lambda w, revealed row by row. Deck now 59 slides.
- 3 Dec, timeline portraits from Thomas: Carnap, Cresswell, Barwise (for Barwise & Perry), Portner, Matthewson (for
  Matthewson et al.), cropped into images/tl/. Villalta (2008) taken off the timeline. C. I. Lewis and the Kiparskys
  keep their initials.
- To check against the published papers: the Hindi transliteration in (20) and (21) (Bhatt 1999); the example
  numbers taken from Hacquard's Sinn und Bedeutung 11 paper where the 2010 article was not to hand; the gloss line of
  Bulgarian (25) (Hacquard 2020, ex. 40c), written by analogy with (40a); the English judgements on (3), which follow
  Hacquard's frames for French; the label Asp inceptive in Cinque's (64), which may carry a (I) in the book.
- Print: a content slide filled to the pixel (its source line pushed below y = 911, slide bottom past 957) prints
  without its source line. Found and fixed on week 12 slides 10, 17 and 47. Week 4 slide 38 and week 9 slides 17
  and 31 still print without theirs.

### 2026-12-07 — Pragmatics I split from LI7862; Semantics I restructured (Hilary 2027)
- Planned with Thomas in chat on 6 and 7 December. Plans: `docs/pragmatics-1-course-plan.md`,
  `docs/semantics-1-course-plan.md`.
- **Pragmatics I (LIU22012) is its own module**, hub key `prag1`: catalogue `shared/prag1-meta.js`, rail
  `shared/prag1-rail.js`, folder `weeks-pragmatics1/`, burgundy theme and accent shared with LI7862 for now.
  Twelve week titles, no materials: Pragmatic Meaning, Speech Acts, Implicature, Games & Mind Reading,
  Presupposition, Common Ground & Projection, Reading Week, Questions & Information Structure, Information,
  Efficient Communication, Politeness, Pragmatic Frameworks. Registered in `scripts/check.mjs` (catalogue
  sync, concepts and skills) and `scripts/new-week.mjs` (`npm run new -- prag1 <week>`).
- **LI7862 untouched** apart from `prag-meta.js` and the hub listing it as a single-coded module
  (button "Linguistic Pragmatics"). Its week pages are as taught; its PDFs were reprinted only because the
  catalogue file they load changed.
- `overview-liu22012.html` moved to `weeks-pragmatics1/`: new week table (no reading links until the weeks
  exist) and the summary sentence on what the weeks cover. Its assessment section still names the old week
  ranges; Thomas has parked assessment for now.
- **Semantics I / Describing Meaning**: week 4 Types, λ and Binding and week 5 Modification are new (not
  built). Moved: mass and count 4 to 10; generalised quantifiers deck, handout and homework 5 to 6 (the
  readings were already at 6); scope deck, handout and homework 6 to 8 with the scope readings from 5; events
  8 to 9 (now Events and Thematic Roles); Aktionsart 10 to 11; tense and aspect 11 to 12. Week labels, due
  lines and cross-references inside the moved pages renumbered; content otherwise unchanged. Sections are now
  Foundations, Logic & Sets, Composition, Quantification, Reading Week, Scope, Events & Roles, Nouns &
  Plurality, Time & Aspect (week 8 has its own section because the rail lists sections in teaching order).
- Parked, unlinked from the hub: `weeks-semantics1/parked-thematic-roles/` and `parked-modality/`.
  `week-meta.js` gains `PARKED_WEEKS` and `deck-rail.js` prints a week's `label` when it has one, so a parked
  deck's rail reads "Parked" with its old title.
- Week 1 deck, Week by week slide: new titles in three groups (Meaning & logic; Composition &
  quantification; Events, things & time). Figure gallery section titles renumbered.
- To do: build Semantics I weeks 4 and 5; merge the roles material into week 9; build the Pragmatics I
  weeks; revisit the Pragmatics I assessment text.

### 2026-12-07 (later) — Pragmatics I drafts copied from LI7862; last year's Semantics I PDFs added as drafts
- **Pragmatics I**: weeks 1, 2, 3, 5, 6, 9, 11 copied from LI7862 weeks 1, 2, 3, 4, 5, 6, 8 into
  `weeks-pragmatics1/` and marked draft on the hub. HTML relabelled (LIU22012, Pragmatics I, Semester 2,
  Hilary 2027, `prag1-meta.js`/`prag1-rail.js`, `data-week`, week references mapped 4→5, 5→6, 6→9, 8→11,
  9–12→12); CSS/HTML comments left as they were. Lecture PDFs for weeks 9 and 11 and the week 11 task PDF
  are copied as they are (no HTML source). LI7862 week 8's unfinished `exercises.html` scaffold was not
  copied. No premade PDFs for the copied HTML until weeks turn ready. `prag1` now has LI7862's card rows,
  status keys and reading-week note. Week 1 deck's housekeeping and module tour still LI7862's: see
  `docs/pragmatics-1-course-plan.md`.
- **Semantics I**: Thomas's 2025–26 Semantics I lecture and handout PDFs (17 files) placed in the weeks
  they feed (`lecture-2025-26.pdf`, `handout-2025-26.pdf`, plus `-roles` files in week 9) and listed as
  optional draft rows (`l25`, `h25`, `l25b`, `h25b` in `CARD_ROWS.sem`). Week 5's row links to week 3's
  lecture (intersective modification). None of last year's material has λ-calculus; week 4 has no source.
  Mapping: `docs/semantics-1-course-plan.md`.

