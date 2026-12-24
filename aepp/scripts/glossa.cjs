#!/usr/bin/env node
"use strict";
/*
 * Εκτέλεση και έλεγχος προγραμμάτων ΓΛΩΣΣΑΣ με τον διερμηνευτή js-glossa (armados).
 *
 *   node glossa.cjs prog.glo                      εκτέλεση χωρίς είσοδο
 *   node glossa.cjs prog.glo --in "5;ΑΝΝΑ;12.5"   τιμές εισόδου χωρισμένες με ;
 *   node glossa.cjs prog.glo --in-file data.txt   μία τιμή ανά γραμμή
 *   node glossa.cjs prog.glo --trace              και ίχνος εκτέλεσης (για πίνακες τιμών)
 *   node glossa.cjs prog.glo --table              πίνακας τιμών σε Markdown (στήλες: μεταβλητές, συνθήκη, έξοδος)
 *   node glossa.cjs prog.glo --check              μόνο σύνταξη και στατικός έλεγχος
 *   --max-steps N                                 όριο εντολών (προεπιλογή 2000000)
 *
 * Κωδικοί εξόδου: 0 σωστό, 1 σφάλμα σύνταξης ή εκτέλεσης, 2 λάθος χρήση, 3 όριο βημάτων.
 * Οι προειδοποιήσεις του στατικού ελέγχου δεν αλλάζουν τον κωδικό εξόδου.
 */
const fs = require("fs");
const path = require("path");
const LIB = path.join(__dirname, "lib", "glossajs.cjs");
if (!fs.existsSync(LIB)) {
  process.stderr.write("Λείπει ο διερμηνευτής js-glossa (scripts/lib/glossajs.cjs), οπότε ο κώδικας δεν εκτελέστηκε.\n" +
    "Δεν περιλαμβάνεται στο αποθετήριο. Τρέξε «node setup.mjs» στον αρχικό φάκελο του https://github.com/limitcracker/aepp\n");
  process.exit(2);
}
const { GlossaJS } = require(LIB);

const print = (s) => process.stdout.write(s + "\n");
const usage = (msg) => {
  print(msg + "\nΧρήση: node glossa.cjs prog.glo [--in \"τιμή;τιμή\" | --in-file αρχείο] [--trace] [--table] [--check] [--max-steps N]");
  process.exit(2);
};

const opt = { maxSteps: 2000000, inputs: [] };
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === "--in") { const v = argv[++i] || ""; opt.inputs = v === "" ? [] : v.split(";").map((s) => s.trim()); }
  else if (a === "--in-file") opt.inputs = fs.readFileSync(argv[++i], "utf8").replace(/\r/g, "").replace(/\n$/, "").split("\n").map((s) => s.trim());
  else if (a === "--trace") opt.trace = true;
  else if (a === "--table") opt.table = true;
  else if (a === "--check") opt.check = true;
  else if (a === "--max-steps") opt.maxSteps = Number(argv[++i]);
  else if (a.startsWith("--")) usage("Άγνωστη παράμετρος " + a);
  else opt.file = a;
}
if (!opt.file) usage("Δεν δόθηκε αρχείο.");

// Το τυπωμένο ← γίνεται <- . Ο διερμηνευτής θέλει και αλλαγή γραμμής στο τέλος.
const source = fs.readFileSync(opt.file, "utf8").replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n").replace(/←/g, "<-") + "\n";

/* ---------- Στατικός έλεγχος: όσα ο διερμηνευτής δεν βλέπει ή ερμηνεύει αλλιώς ---------- */
const KEYWORDS = new Set(("ΠΡΟΓΡΑΜΜΑ ΤΕΛΟΣ_ΠΡΟΓΡΑΜΜΑΤΟΣ ΣΥΝΑΡΤΗΣΗ ΤΕΛΟΣ_ΣΥΝΑΡΤΗΣΗΣ ΔΙΑΔΙΚΑΣΙΑ ΤΕΛΟΣ_ΔΙΑΔΙΚΑΣΙΑΣ ΑΡΧΗ " +
  "ΣΤΑΘΕΡΕΣ ΜΕΤΑΒΛΗΤΕΣ ΑΚΕΡΑΙΕΣ ΠΡΑΓΜΑΤΙΚΕΣ ΧΑΡΑΚΤΗΡΕΣ ΛΟΓΙΚΕΣ ΑΚΕΡΑΙΑ ΠΡΑΓΜΑΤΙΚΗ ΧΑΡΑΚΤΗΡΑΣ ΛΟΓΙΚΗ " +
  "ΓΡΑΨΕ ΔΙΑΒΑΣΕ ΟΣΟ ΕΠΑΝΑΛΑΒΕ ΤΕΛΟΣ_ΕΠΑΝΑΛΗΨΗΣ ΑΡΧΗ_ΕΠΑΝΑΛΗΨΗΣ ΜΕΧΡΙΣ_ΟΤΟΥ ΓΙΑ ΑΠΟ ΜΕΧΡΙ ΜΕ_ΒΗΜΑ ΜΕ ΒΗΜΑ " +
  "ΑΝ ΤΟΤΕ ΑΛΛΙΩΣ_ΑΝ ΑΛΛΙΩΣ ΤΕΛΟΣ_ΑΝ ΕΠΙΛΕΞΕ ΠΕΡΙΠΤΩΣΗ ΤΕΛΟΣ_ΕΠΙΛΟΓΩΝ ΚΑΛΕΣΕ ΚΑΙ Η Ή ΟΧΙ DIV MOD ΑΛΗΘΗΣ ΨΕΥΔΗΣ " +
  "και η ή οχι όχι div mod αληθης αληθής ψευδης ψευδής ΌΧΙ ΑΛΗΘΉΣ ΨΕΥΔΉΣ").split(" "));
const BUILTINS = new Set("Α_Μ Α_Τ Τ_Ρ ΗΜ ΣΥΝ ΕΦ Ε ΛΟΓ".split(" "));
const LATIN = "ABEZHIKMNOPTYXovx", GREEK = "ΑΒΕΖΗΙΚΜΝΟΡΤΥΧονχ";
const toGreek = (s) => s.replace(/[A-Za-z]/g, (c) => (LATIN.includes(c) ? GREEK[LATIN.indexOf(c)] : c));

function lint(src) {
  const warn = [];
  const add = (line, msg) => warn.push(`Γραμμή ${line}: ${msg}`);
  const lines = src.split("\n").map((l) => l.replace(/'[^']*'|"[^"]*"/g, (m) => "'" + " ".repeat(m.length - 2) + "'").replace(/!.*/, ""));
  const units = [];
  let u = null;
  const names = new Set();
  lines.forEach((l, i) => {
    const m = l.match(/^\s*(ΠΡΟΓΡΑΜΜΑ|ΣΥΝΑΡΤΗΣΗ|ΔΙΑΔΙΚΑΣΙΑ)\s+([\p{L}\d_]+)/u);
    if (m) { u = { kind: m[1], name: m[2], decl: new Map(), used: new Map(), section: "", params: [], line: i + 1 }; units.push(u); names.add(m[2]); }
    if (!u) return;
    const toks = l.match(/[\p{L}_][\p{L}\d_]*/gu) || [];
    for (const t of toks) {
      if (/[A-Za-z]/.test(t) && !KEYWORDS.has(t) && (KEYWORDS.has(toGreek(t)) || BUILTINS.has(toGreek(t))))
        add(i + 1, `το «${t}» έχει λατινικά γράμματα ενώ μοιάζει με δεσμευμένη λέξη ή ενσωματωμένη συνάρτηση.`);
      else if (/[A-Za-z]/.test(t) && /[\u0370-\u03FF]/.test(t) && !/[A-Za-z]/.test(toGreek(t))) add(i + 1, `το «${t}» ανακατεύει ελληνικά και λατινικά γράμματα.`);
    }
    if (m) {
      const p = l.match(/\(([^)]*)\)/);
      if (p) u.params = p[1].match(/[\p{L}_][\p{L}\d_]*/gu) || [];
      return;
    }
    if (/^\s*ΣΤΑΘΕΡΕΣ/.test(l)) { u.section = "c"; return; }
    if (/^\s*ΜΕΤΑΒΛΗΤΕΣ/.test(l)) { u.section = "v"; return; }
    if (/^\s*ΑΡΧΗ\s*$/.test(l)) { u.section = "b"; return; }
    if (u.section === "c") { const c = l.match(/^\s*([\p{L}_][\p{L}\d_]*)\s*=/u); if (c) u.decl.set(c[1], i + 1); return; }
    if (u.section === "v") {
      const body = l.includes(":") ? l.slice(l.indexOf(":") + 1) : l;
      for (const t of body.replace(/\[[^\]]*\]/g, "").match(/[\p{L}_][\p{L}\d_]*/gu) || []) {
        if (BUILTINS.has(t)) add(i + 1, `το όνομα «${t}» είναι ενσωματωμένη συνάρτηση.`);
        u.decl.set(t, i + 1);
      }
      return;
    }
    if (u.section !== "b") return;
    if (u.kind === "ΣΥΝΑΡΤΗΣΗ" && /^\s*(ΔΙΑΒΑΣΕ|ΓΡΑΨΕ)(?![\p{L}\d_])/u.test(l))
      add(i + 1, `εντολή εισόδου ή εξόδου μέσα στη συνάρτηση ${u.name}. Ο διερμηνευτής τη δέχεται, το σχολικό βιβλίο όχι.`);
    if (/(^|[^\p{L}\d_])(ΟΧΙ|ΌΧΙ|οχι|όχι)(?![\p{L}\d_])/u.test(l)) {
      // Είναι πρόβλημα μόνο αν ακολουθεί ΚΑΙ ή Η στο ίδιο επίπεδο παρενθέσεων.
      for (const m2 of l.matchAll(/(?<![\p{L}\d_])(ΟΧΙ|ΌΧΙ|οχι|όχι)(?![\p{L}\d_])/gu)) {
        let depth = 0, rest = l.slice(m2.index + m2[0].length), flat = "";
        for (const ch of rest) { if (ch === "(") depth++; if (depth === 0) flat += ch; if (ch === ")") { depth--; if (depth < 0) break; flat += " "; } }
        if (/(?<![\p{L}\d_])(ΚΑΙ|και|Η|Ή|ή|η)(?![\p{L}\d_])/u.test(flat))
          add(i + 1, "ο διερμηνευτής εφαρμόζει το ΟΧΙ σε όλη την υπόλοιπη έκφραση. Γράψε (ΟΧΙ ...) μέσα σε δική του παρένθεση.");
      }
    }
    for (const t of toks) if (!u.used.has(t)) u.used.set(t, i + 1);
  });
  for (const x of units) {
    for (const p of x.params) if (!x.decl.has(p)) add(x.line, `η παράμετρος «${p}» του υποπρογράμματος ${x.name} δεν δηλώνεται στις ΜΕΤΑΒΛΗΤΕΣ του.`);
    const lower = new Map([...x.decl.keys()].map((k) => [toGreek(k).toLowerCase(), k]));
    for (const [t, line] of x.used) {
      if (KEYWORDS.has(t) || BUILTINS.has(t) || names.has(t) || x.decl.has(t) || KEYWORDS.has(toGreek(t))) continue;
      const near = lower.get(toGreek(t).toLowerCase());
      add(line, `το «${t}» δεν έχει δηλωθεί στο ${x.name}` + (near ? ` (μοιάζει με το «${near}», διαφέρει σε πεζά/κεφαλαία ή ελληνικά/λατινικά).` : "."));
    }
    for (const [d, line] of x.decl) if (!x.used.has(d)) {
      const inDecl = lines.some((l, i) => i + 1 !== line && new RegExp(`\\[[^\\]]*(?<![\\p{L}\\d_])${d}(?![\\p{L}\\d_])`, "u").test(l));
      if (!inDecl) add(line, `το «${d}» δηλώνεται στο ${x.name} αλλά δεν χρησιμοποιείται.`);
    }
  }
  return warn;
}

/* ---------- Εκτέλεση ---------- */
(async () => {
  const warnings = lint(source);
  if (warnings.length) print("Προειδοποιήσεις:\n" + warnings.map((w) => "  " + w).join("\n") + "\n");

  const app = new GlossaJS();
  const env = app.getEnv();
  app.setSourceCode(source);

  let steps = 0, limit = false, failed = false, entered = false;
  const inputs = opt.inputs.slice();
  // Πίνακας τιμών: μία γραμμή για κάθε εντολή που αλλάζει μεταβλητή, ελέγχει συνθήκη ή εμφανίζει.
  const rows = [], cols = [];
  let row = null;
  const cell = (line) => { if (!row || row.done) { row = { line: line || env.getScope().cmdLineNo, v: {}, c: [], o: [] }; rows.push(row); } return row; };
  if (opt.table) {
    app.on("memorysymbolupdate", (name, val) => {
      const t = env.getScope().scopeTitle || env.getScope().title || "";
      const key = /^(Συνάρτηση|Διαδικασία)/.test(t) ? `${name} (${t.replace(/^\S+\s/, "")})` : name;
      if (!cols.includes(key)) cols.push(key);
      cell().v[key] = val;
    });
    app.on("outputappend", (d) => cell().o.push(String(d)));
    app.on("outputdetailsappend", (d) => {
      const m = d.match(/Η (?:συνθήκη|περίπτωση) ([\s\S]+?) (?:έχει τιμή|είναι) (ΑΛΗΘΗΣ|ΨΕΥΔΗΣ)/);
      if (m) { if (row && Object.keys(row.v).length) row = null; cell().c.push(`${m[1]}: ${m[2]}`); }
    });
  }
  const active = env.setActiveLine.bind(env);
  env.setActiveLine = async (line) => {
    entered = true;
    row = null;
    if (opt.check) { throw new Error("check"); }
    if (++steps > opt.maxSteps) { limit = true; throw new Error("limit"); }
    return active(line);
  };
  env.setActiveLineWithoutStep = async (line) => { env.getScope().cmdLineNo = line; };
  if (!opt.trace && !opt.table) env.outputAddDetails = async () => {};
  app.on("outputdetailsappend", (d) => opt.trace && print("  · " + d));
  app.on("outputappend", (d) => opt.table || print(String(d)));
  app.on("error", (m) => { failed = true; print("ΣΦΑΛΜΑ: " + m); });
  app.setReadInputFunction(async (name) => {
    if (!inputs.length) return null;
    const v = inputs.shift();
    // Ο διερμηνευτής απορρίπτει τιμές όπως 10.0 ή 007 σε αριθμητικές μεταβλητές.
    const numeric = /(Float|Int)$/.test(env.getScope().getSymbolObject(name).constructor.name);
    return numeric && v !== "" && !isNaN(Number(v)) ? String(Number(v)) : v;
  });

  // Ο διερμηνευτής τυπώνει δικά του μηνύματα αποσφαλμάτωσης στο console.log.
  const internal = [];
  const log = console.log;
  console.log = (...a) => internal.push(a);
  await app.run();
  console.log = log;

  if (opt.check && entered && !failed) { print("Η σύνταξη είναι σωστή."); process.exit(0); }
  if (opt.table) {
    const e = (x) => String(x).replace(/\|/g, "\\|").trim();
    print(["| Γραμμή", ...cols, "Συνθήκη", "Έξοδος |"].join(" | "));
    print("|" + "---|".repeat(cols.length + 3));
    for (const w of rows) print(["| " + w.line, ...cols.map((c) => (c in w.v ? e(w.v[c]) : "")), e(w.c.join(", ")), e(w.o.join(" / ")) + " |"].join(" | "));
    print("");
  }
  if (limit) { print(`ΔΙΑΚΟΠΗ: ξεπεράστηκαν ${opt.maxSteps} βήματα. Πιθανός ατέρμων βρόχος.`); process.exit(3); }
  const crash = internal.findIndex((a) => String(a[0]).includes("unknown error code"));
  if (crash >= 0) {
    failed = true;
    const e = internal[crash + 1] && internal[crash + 1][0];
    print("ΣΦΑΛΜΑ ΔΙΕΡΜΗΝΕΥΤΗ (όχι απαραίτητα του προγράμματος): " + ((e && e.message) || e));
  }
  if (!failed && inputs.length) print(`Σημείωση: περίσσεψαν ${inputs.length} τιμές εισόδου.`);
  process.exit(failed ? 1 : 0);
})();
