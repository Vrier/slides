#!/usr/bin/env node
/* ============================================================
   scripts/check.mjs — THE test suite (`npm test`). No deps.
   Generic integrity checks for the teaching workspace:
   1. every local href/src in every HTML file resolves
   2. no NUL bytes / empty text files (host-tool truncation guard)
   3. <div> tags balance in every HTML file
   4. every deck.html loads deck-stage.js and has ≥1 slide section
   5. the hub's WEEKS/IDENTITIES mirror the shared/*-meta.js
      catalogues (title · section · reading/present · identities)
   6. no unreplaced {{TOKEN}}s outside templates/ (scaffold guard)
   7. every built deck opens and ends on the same Concepts and skills
      slide, matching the handout's What you need to know block
   8. no leftover merge-conflict markers in any text file
   9. every PDF in shared/pdf-list.js exists; warns (does not fail)
      when a page the hub links to has no PDF yet or has changed since
      its PDF was made: run `npm run pdfs` (scripts/make-pdfs.mjs)
   Add a check for every feature you ship.
   ============================================================ */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import { hubPages, pdfOf, sourceHash, readPdfList, PDF_LIST } from "./hub-pdfs.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const failures = [];
const fail = (msg) => failures.push(msg);
const warnings = [];
const rel = (p) => path.relative(ROOT, p).replaceAll(path.sep, "/");

const SKIP_DIRS = new Set([".git", "node_modules"]);
function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}
const allFiles = walk(ROOT);
const htmlFiles = allFiles.filter((f) => f.endsWith(".html"));

// ---- 1: local links resolve --------------------------------------------------
const LINK_RE = /(?:href|src)\s*=\s*"([^"]+)"/g;
for (const f of htmlFiles) {
  // strip <script> bodies — pages build links from strings the regex would misread
  const html = fs.readFileSync(f, "utf8").replace(/<script[\s\S]*?<\/script>/g, "<script></script>");
  for (const [, url] of html.matchAll(LINK_RE)) {
    if (/^(https?:|\/\/|mailto:|data:|javascript:|#)/.test(url)) continue;
    if (url.includes("{{")) continue; // template token (templates/week/*) — filled by new-week.mjs
    const clean = decodeURIComponent(url.split("#")[0].split("?")[0]);
    if (!clean) continue;
    const target = path.resolve(path.dirname(f), clean);
    const ok = clean.endsWith("/")
      ? fs.existsSync(path.join(target, "index.html"))
      : fs.existsSync(target);
    if (!ok) fail(`${rel(f)}: broken link "${url}"`);
  }
}

// ---- 2: NUL bytes / empty text files (truncation guard) -----------------------
const TEXT_EXT = new Set([".html", ".css", ".js", ".mjs", ".md", ".json", ".yml", ".yaml", ".gitignore"]);
for (const f of allFiles) {
  if (!TEXT_EXT.has(path.extname(f)) && path.basename(f) !== ".gitignore") continue;
  const buf = fs.readFileSync(f);
  if (buf.length === 0) fail(`${rel(f)}: file is empty`);
  if (buf.includes(0)) fail(`${rel(f)}: contains NUL bytes (truncated/corrupted write?)`);
}

// ---- 3: <div> balance ----------------------------------------------------------
// Legacy imbalances (browsers auto-close; pages render fine) are frozen at
// their known values — any NEW imbalance, or a change to these, fails.
const DIV_BASELINE = {
  "uploads/COMPOSE - Invitation to Formal Semantics Ch 6-8 -Teacher-.html": [178, 174],
  /* weeks-pragmatics/week-01/exercises.html: baseline removed 2026-09-13 —
     the file was rebuilt and now balances (53/53), so the default rule applies. */
  /* weeks-pragmatics/week-03/exercises.html: baseline removed 2026-10-05 —
     rebuilt as the Charlottesville data sheet, now balances (24/24). */
  /* weeks-pragmatics/week-04/exercises.html: baseline removed 2026-10-07 —
     rebuilt as the Brexit PMQs data sheet, now balances (24/24). */
  /* weeks-pragmatics/week-05/exercises.html: baseline removed 2026-10-13 —
     rebuilt as the BBC Panorama committee data sheet, now balances (105/105). */
  /* weeks-pragmatics/week-06/exercises.html: baseline removed 2026-11-04 —
     rebuilt as the Information exercise sheet, now balances (121/121). */
  "weeks-pragmatics/week-08/exercises.html": [35, 31],
  /* weeks-pragmatics/week-09/exercises.html and week-10/exercises.html: baselines
     removed 2026-11-18 — rebuilt as the Partygate data sheets, which balance. */
  "weeks-pragmatics/week-12/exercises.html": [35, 31],
  "weeks-semantics1/week-01/exercises.html": [35, 31],
  "weeks-semantics1/week-02/exercises.html": [35, 31],
  "weeks-semantics1/week-03/handout.html": [100, 101],
};
for (const f of htmlFiles) {
  const html = fs.readFileSync(f, "utf8");
  const open = (html.match(/<div\b/g) || []).length;
  const close = (html.match(/<\/div>/g) || []).length;
  const base = DIV_BASELINE[rel(f)];
  if (base ? open !== base[0] || close !== base[1] : open !== close)
    fail(`${rel(f)}: unbalanced <div> tags (${open} open vs ${close} close)`);
}

// ---- 4: deck sanity ------------------------------------------------------------
for (const f of htmlFiles.filter((f) => path.basename(f) === "deck.html")) {
  const html = fs.readFileSync(f, "utf8");
  if (!html.includes("deck-stage.js")) fail(`${rel(f)}: does not load shared/deck-stage.js`);
  if (!/<section class="slide/.test(html)) fail(`${rel(f)}: no <section class="slide"> found`);
}

// ---- 5: hub ↔ catalogue sync ---------------------------------------------------
// CLAUDE.md's #1 gotcha: week status/title changes must land in BOTH the module's
// shared/*-meta.js AND index.html's WEEKS array. This check makes drift fail CI
// (and CI gates deploys), so a mismatch can never go live. Compared per module:
// week set · title · section name · reading/present flags · identity codes+names.
// (Per-artifact status and `fig` strings live only in the hub — not compared.)
const CATALOGUES = {
  sem:   "shared/week-meta.js",
  sem2:  "shared/sem2-meta.js",
  sem3:  "shared/sem3-meta.js",
  prag1: "shared/prag1-meta.js",
  prag:  "shared/prag-meta.js",
  prag2: "shared/prag2-meta.js",
};

function loadCatalogue(file) {
  const src = fs.readFileSync(path.join(ROOT, file), "utf8");
  const window = {};
  vm.runInNewContext(src, { window });
  return window;
}

// Pull `const NAME = […] / {…}` out of the hub's inline script and evaluate the
// literal. closer is the top-level terminator ("\n];" or "\n};") — nested lines
// are indented, so the first column-0 occurrence closes the literal.
function extractHubConst(html, name, closer) {
  const marker = `const ${name} = `;
  const i = html.indexOf(marker);
  if (i === -1) return null;
  const j = html.indexOf(closer, i);
  if (j === -1) return null;
  const literal = html.slice(i + marker.length, j + closer.length - 1); // drop ";"
  return vm.runInNewContext("(" + literal + ")");
}

{
  const hubHtml = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  let hubWeeks = null, hubIdent = null;
  try { hubWeeks = extractHubConst(hubHtml, "WEEKS", "\n];"); } catch (e) { fail(`index.html: WEEKS array did not evaluate (${e.message})`); }
  try { hubIdent = extractHubConst(hubHtml, "IDENTITIES", "\n};"); } catch (e) { fail(`index.html: IDENTITIES map did not evaluate (${e.message})`); }
  if (!hubWeeks) fail("index.html: could not locate/evaluate the WEEKS array");
  if (!hubIdent) fail("index.html: could not locate/evaluate the IDENTITIES map");

  for (const [m, file] of Object.entries(CATALOGUES)) {
    let cat;
    try { cat = loadCatalogue(file); }
    catch (e) { fail(`${file}: failed to evaluate (${e.message})`); continue; }
    const metaWeeks = cat.WEEKS || [];
    if (!metaWeeks.length) fail(`${file}: no WEEKS found`);
    if (!hubWeeks) continue;
    const hub = hubWeeks.filter((w) => w.m === m);

    const metaNos = metaWeeks.map((w) => w.no).sort((a, b) => a - b).join(",");
    const hubNos = hub.map((w) => w.no).sort((a, b) => a - b).join(",");
    if (metaNos !== hubNos) { fail(`hub↔${file}: week sets differ (hub: [${hubNos}] vs meta: [${metaNos}])`); continue; }

    for (const mw of metaWeeks) {
      const hw = hub.find((w) => w.no === mw.no);
      const where = `hub↔${file} week ${mw.no}`;
      if (hw.title !== mw.title) fail(`${where}: title "${hw.title}" (hub) ≠ "${mw.title}" (meta)`);
      const secName = (cat.MODULE_SECTIONS || [])[mw.section];
      if (hw.sec !== secName) fail(`${where}: section "${hw.sec}" (hub) ≠ "${secName}" (meta)`);
      if (!!hw.reading !== !!mw.reading) fail(`${where}: 'reading' flag differs (hub: ${!!hw.reading} vs meta: ${!!mw.reading})`);
      if (!!hw.present !== !!mw.present) fail(`${where}: 'present' flag differs (hub: ${!!hw.present} vs meta: ${!!mw.present})`);
    }

    const metaIds = (((cat.MODULE || {}).identities) || []).map((i) => `${i.code} ${i.name}`).join(" | ");
    const hubIds = (((hubIdent || {})[m]) || []).map((i) => `${i.code} ${i.name}`).join(" | ");
    if (metaIds !== hubIds) fail(`hub↔${file}: identities differ (hub: "${hubIds}" vs meta: "${metaIds}")`);
  }
}

// ---- 6: no unreplaced template tokens outside templates/ ------------------------
// templates/week/*.html legitimately contain {{TOKEN}}s; anywhere else one appears,
// a new-week.mjs substitution failed or a template was copied by hand unfilled.
for (const f of htmlFiles) {
  if (rel(f).startsWith("templates/")) continue;
  const hits = fs.readFileSync(f, "utf8").match(/\{\{[A-Z0-9_]+\}\}/g);
  if (hits) fail(`${rel(f)}: unreplaced template token(s) ${[...new Set(hits)].join(", ")}`);
}

// ---- 7: Concepts and skills ------------------------------------------------------
// docs/deck-style.md § 11 and § 12. A one-deck week carries the
// week's Concepts and skills slide twice: within the first five slides (after
// "This week") and as the last slide. The two must list the same items, and when
// the week's handout has a closing What you need to know block (.wyntk), its two
// lists must match the deck's too. Scaffolds (still holding a .todo-box) are
// skipped. A deck built elsewhere before the slides existed can be baselined here
// until it gets them; a baselined deck that gains the slides must come off the list.
const CS_MODULE_DIRS = ["weeks-semantics2/", "weeks-semantics3/", "weeks-pragmatics1/", "weeks-pragmatics/", "weeks-pragmatics2/"];
const CS_BASELINE = new Set([
  "weeks-semantics2/week-05/deck.html", // built 12 Oct in chat, patch not yet pushed; add the slides when it lands
]);
const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", rsquo: "\u2019", lsquo: "\u2018",
  rdquo: "\u201d", ldquo: "\u201c", ndash: "\u2013", mdash: "\u2014", hellip: "\u2026", times: "\u00d7" };
const plain = (h) => h.replace(/<[^>]+>/g, "")
  .replace(/&#x([0-9a-f]+);/gi, (_, x) => String.fromCodePoint(parseInt(x, 16)))
  .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
  .replace(/&([a-z]+);/gi, (m, n) => ENT[n] ?? m)
  .replace(/\s+/g, " ").trim();
const listItems = (olHtml) => [...olHtml.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/g)].map((m) => plain(m[1]));
for (const f of htmlFiles.filter((f) => path.basename(f) === "deck.html")) {
  const r = rel(f);
  if (!CS_MODULE_DIRS.some((d) => r.startsWith(d))) continue;
  const html = fs.readFileSync(f, "utf8");
  if (/class="todo-box/.test(html)) continue; // scaffold
  const slides = html.split(/<section class="slide/).slice(1);
  const cs = slides.map((s, i) => [i, s]).filter(([, s]) => /data-label="Concepts and skills"/.test(s));
  // Two-lecture weeks (December 2026): a week with a deck-2.html has the lists once on
  // slides, as the last slide of Lecture 2, three or four items a column, and deck.html
  // has no such slide. The handout's What you need to know block must match.
  const d2 = path.join(path.dirname(f), "deck-2.html");
  if (fs.existsSync(d2)) {
    const r2 = rel(d2);
    if (cs.length) fail(`${r}: a two-lecture week keeps Concepts and skills off Lecture 1 (found ${cs.length})`);
    const s2 = fs.readFileSync(d2, "utf8").split(/<section class="slide/).slice(1);
    const c2 = s2.map((s, i) => [i, s]).filter(([, s]) => /data-label="Concepts and skills"/.test(s));
    if (c2.length !== 1 || c2[0][0] !== s2.length - 1) { fail(`${r2}: needs one Concepts and skills slide, as the last slide`); continue; }
    const L = [...c2[0][1].matchAll(/<ol class="cs-list">([\s\S]*?)<\/ol>/g)].map((m) => listItems(m[1]));
    if (L.length !== 2) { fail(`${r2}: the Concepts and skills slide needs two ol.cs-list lists (Concepts, Skills)`); continue; }
    ["Concepts", "Skills"].forEach((name, j) => {
      if (L[j].length < 2 || L[j].length > 4) fail(`${r2}: ${name} has ${L[j].length} items; three or four are wanted, never more than four`);
    });
    const ho2 = path.join(path.dirname(f), "handout.html");
    const h2 = fs.existsSync(ho2) ? fs.readFileSync(ho2, "utf8") : "";
    const k2 = h2.indexOf('class="sec flow wyntk"') !== -1 ? h2.indexOf('class="sec flow wyntk"') : h2.indexOf('class="sec wyntk"');
    if (k2 === -1) fail(`${r2}: handout.html has no What you need to know block to match`);
    else {
      const HL = [...h2.slice(k2).matchAll(/<ol class="steps">([\s\S]*?)<\/ol>/g)].slice(0, 2).map((m) => listItems(m[1]));
      ["Concepts", "Skills"].forEach((name, j) => {
        if (JSON.stringify(HL[j] || []) !== JSON.stringify(L[j]))
          fail(`${r2}: ${name} differ from the What you need to know block in handout.html`);
      });
    }
    continue;
  }
  if (CS_BASELINE.has(r)) {
    if (cs.length) fail(`${r}: has Concepts and skills slides now; remove it from CS_BASELINE in scripts/check.mjs`);
    continue;
  }
  if (cs.length !== 2) { fail(`${r}: needs two Concepts and skills slides (opening and last), found ${cs.length}`); continue; }
  const [[i0, s0], [i1, s1]] = cs;
  if (i0 > 4) fail(`${r}: the opening Concepts and skills slide should be within the first five slides (it is slide ${i0 + 1})`);
  if (i1 !== slides.length - 1) fail(`${r}: the closing Concepts and skills slide must be the last slide`);
  const lists = (s) => [...s.matchAll(/<ol class="cs-list">([\s\S]*?)<\/ol>/g)].map((m) => listItems(m[1]));
  const L0 = lists(s0), L1 = lists(s1);
  if (L0.length !== 2 || L0.some((l) => l.length < 2)) { fail(`${r}: the opening Concepts and skills slide needs two ol.cs-list lists (Concepts, Skills) of at least two items`); continue; }
  if (JSON.stringify(L0) !== JSON.stringify(L1)) fail(`${r}: the opening and closing Concepts and skills slides list different items`);
  const ho = path.join(path.dirname(f), "handout.html");
  if (fs.existsSync(ho)) {
    const h = fs.readFileSync(ho, "utf8");
    const k = h.indexOf('class="sec wyntk"');
    if (k !== -1) {
      const HL = [...h.slice(k).matchAll(/<ol class="steps">([\s\S]*?)<\/ol>/g)].slice(0, 2).map((m) => listItems(m[1]));
      ["Concepts", "Skills"].forEach((name, j) => {
        if (JSON.stringify(HL[j] || []) !== JSON.stringify(L0[j]))
          fail(`${r}: ${name} differ from the What you need to know block in handout.html`);
      });
    }
  }
}

// ---- 8: no leftover merge-conflict markers ----------------------------------------
// Two half-resolved merges went into main in October 2026 (e64e633, ceae8eb).
// A line that opens with seven <, | or > characters fails, so the deploy stops.
const MARKER_RE = /^(<{7}|\|{7}|>{7})( |$)/;
for (const f of allFiles) {
  if (!TEXT_EXT.has(path.extname(f)) && path.basename(f) !== ".gitignore") continue;
  const lines = fs.readFileSync(f, "utf8").split(/\r?\n/);
  const i = lines.findIndex((l) => MARKER_RE.test(l));
  if (i !== -1) fail(`${rel(f)}:${i + 1}: leftover merge-conflict marker (${lines[i].slice(0, 7)})`);
}

// ---- 9: premade PDFs behind the hub's PDF buttons ----------------------------
{
  let list = {};
  try { list = readPdfList(ROOT); } catch (e) { fail(`${PDF_LIST}: did not evaluate (${e.message})`); }
  for (const page of Object.keys(list))
    if (!fs.existsSync(path.join(ROOT, pdfOf(page)))) fail(`${PDF_LIST}: lists ${page}, but ${pdfOf(page)} is missing`);
  const missing = [], stale = [];
  for (const page of hubPages(ROOT)) {
    if (!(page in list)) missing.push(page);
    else if (list[page] !== sourceHash(ROOT, page)) stale.push(page);
  }
  if (missing.length) warnings.push(`${missing.length} hub page(s) have no PDF yet, so no PDF button: ${missing.slice(0, 6).join(", ")}${missing.length > 6 ? ", …" : ""}`);
  if (stale.length) warnings.push(`${stale.length} PDF(s) older than their page: ${stale.slice(0, 6).join(", ")}${stale.length > 6 ? ", …" : ""}`);
  if (missing.length || stale.length) warnings.push("run `npm run pdfs` and commit the PDFs with shared/pdf-list.js");
}

// ---- report ---------------------------------------------------------------------
for (const m of warnings) console.warn("  ! " + m);
if (failures.length) {
  console.error(`FAIL — ${failures.length} problem(s):`);
  for (const m of failures) console.error("  ✗ " + m);
  process.exit(1);
}
console.log(`OK — ${htmlFiles.length} HTML file(s): links, integrity, deck sanity, hub↔catalogue sync, concepts and skills, conflict markers, PDFs all green.`);
