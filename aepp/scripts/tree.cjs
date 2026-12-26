#!/usr/bin/env node
"use strict";
/*
 * Σχεδίαση δέντρων: οι θέσεις των κόμβων υπολογίζονται εδώ, όχι με το μάτι.
 *
 *   node tree.cjs dentra.txt -o sxima      γράφει sxima.svg και sxima.tex
 *   --per-row N    πόσα δέντρα σε κάθε σειρά (προεπιλογή 2)
 *   --plain        γραμμές χωρίς αιχμή σε όλα τα δέντρα
 *
 * Ένα δέντρο σε κάθε γραμμή του αρχείου, με το γράμμα του αν υπάρχει:
 *   α. 39(32(-, 32), -)        τιμή(αριστερό, δεξί), με - όπου δεν υπάρχει παιδί
 *   β. 70(21(1, 30), 89, 95)   τρία ή περισσότερα παιδιά: γενικό δέντρο
 *   γ. 5(7)                    ένα παιδί χωρίς κόμμα: ακριβώς από κάτω
 *   δ. ~ 100(55(37, -), -)     με ~ οι ακμές είναι γραμμές χωρίς αιχμή
 *   ε. "Α, Β"("-1", "")        εισαγωγικά για ειδικούς χαρακτήρες, "" για κενό κόμβο
 * Γραμμή που αρχίζει με # είναι σχόλιο.
 *
 * Σχεδιάζει ό,τι του δοθεί. Δεν ελέγχει αν είναι δυαδικό δέντρο αναζήτησης και δεν διορθώνει τιμές.
 * Κωδικοί εξόδου: 0 σωστό, 1 σφάλμα στην περιγραφή ή στη διάταξη, 2 λάθος χρήση.
 */
const fs = require("fs"), path = require("path"), { spawnSync } = require("child_process");
const { EM, tw } = require("./lib/metrics.cjs");
const fail = (m, c = 1) => { process.stdout.write("ΣΦΑΛΜΑ: " + m + "\n"); process.exit(c); };

const USE = "Χρήση: node tree.cjs dentra.txt -o όνομα [--per-row 2] [--plain]";
const opt = { row: 2 }, argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === "-o") opt.out = argv[++i];
  else if (a === "--per-row") opt.row = Number(argv[++i]);
  else if (a === "--plain") opt.plain = true;
  else if (a.startsWith("-")) fail(`Άγνωστη παράμετρος ${a}. ${USE}`, 2);
  else opt.file = a;
}
if (!opt.file || !fs.existsSync(opt.file)) fail(`Δεν βρέθηκε αρχείο. ${USE}`, 2);
if (!Number.isInteger(opt.row) || opt.row < 1) fail("Το --per-row θέλει ακέραιο από 1 και πάνω.", 2);
opt.out = (opt.out || opt.file).replace(/\.(svg|tex|txt)$/, "");

/* ---------- Ανάγνωση ---------- */
function parse(line, no) {
  const bad = (m) => fail(`γραμμή ${no}: ${m}`);
  let s = line, label = "", plain = !!opt.plain;
  const m = s.match(/^(\(?(?:\p{L}|\d+)[.)])\s+/u); if (m) { label = m[1]; s = s.slice(m[0].length); }
  if (/^~/.test(s)) { plain = true; s = s.slice(1); }
  let i = 0; const ws = () => { while (/\s/.test(s[i] || "")) i++; };
  function node() { // κόμβος, ή null για -
    ws(); let t = "", quoted = false;
    if (s[i] === '"') { const e = s.indexOf('"', i + 1); if (e < 0) bad("δεν κλείνουν τα εισαγωγικά"); t = s.slice(i + 1, e).trim(); quoted = true; i = e + 1; ws(); }
    else { while (i < s.length && !'(),"'.includes(s[i])) t += s[i++]; t = t.trim(); }
    if (!quoted && t === "-") { if (s[i] === "(") bad("το - σημαίνει ότι λείπει κόμβος, άρα δεν έχει παιδιά. Για την τιμή γράψε \"-\""); return null; }
    if (!quoted && !t) bad("λείπει τιμή κόμβου. Γράψε - αν δεν υπάρχει παιδί ή \"\" για κενό κόμβο");
    const n = { t, kids: [] };
    if (s[i] === "(") {
      do { i++; n.kids.push(node()); ws(); } while (s[i] === ",");
      if (s[i] !== ")") bad(`περίμενα , ή ) στη θέση «${s.slice(i, i + 12) || "τέλος"}»`);
      i++; ws();
    }
    return n;
  }
  const root = node(); if (!root) bad("το δέντρο δεν έχει ρίζα");
  if (i < s.length) bad(`περισσεύει το «${s.slice(i, i + 20)}»`);
  return { label, plain, root };
}
const trees = fs.readFileSync(opt.file, "utf8").replace(/^\uFEFF/, "").normalize("NFC").split(/\r?\n/).map((l, i) => [l.trim(), i + 1]).filter(([l]) => l && !l.startsWith("#")).map(([l, i]) => parse(l, i));
if (!trees.length) fail("το αρχείο δεν έχει κανένα δέντρο.");

/* ---------- Διάταξη ---------- */
const BIG = 12 / 9; // \large προς \small
const walk = (n, f) => { f(n); n.kids.forEach((k) => k && walk(k, f)); };
let D = 1.1; // ίδιος κύκλος παντού, όσο θέλει η πιο μεγάλη τιμή
for (const t of trees) walk(t.root, (n) => { D = Math.max(D, Math.ceil((Math.hypot(tw(n.t) * BIG, 0.32) + 0.07) * 10) / 10); });
const GAP = 0.5, CLEAR = 0.15, STEP = 0.1, SIDE = D + 0.1; // κενό κόμβων, απόσταση ακμής από κόμβο, βήμα, μισό άνοιγμα δύο παιδιών
const r2 = (v) => +v.toFixed(2) || 0;
const far = (p, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, u = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy))); return Math.hypot(p.x - a.x - u * dx, p.y - a.y - u * dy); };
const side = (a, b, p) => Math.sign((b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x));
const cross = (e, f) => !e.includes(f[0]) && !e.includes(f[1]) && side(...e, f[0]) * side(...e, f[1]) < 0 && side(...f, e[0]) * side(...f, e[1]) < 0;
const parts = (n) => { const N = [], L = []; walk(n, (q) => { N.push(q); q.kids.forEach((k) => k && L.push([q, k])); }); return { N, L }; };
const EPS = 1e-6;
function clash(A, B) {
  return A.N.some((a) => B.N.some((b) => Math.hypot(a.x - b.x, a.y - b.y) < D + GAP - EPS))
    || [[A, B], [B, A]].some(([P, Q]) => P.N.some((p) => Q.L.some((l) => !l.includes(p) && far(p, ...l) < D / 2 + CLEAR - EPS)))
    || A.L.some((e) => B.L.some((f) => cross(e, f)));
}
const shift = (n, dx) => walk(n, (q) => { q.x += dx; });
// Κάθε υποδέντρο σχεδιάζεται πρώτο και μετά τα αδέλφια απομακρύνονται ώσπου να μην ακουμπά τίποτα.
function place(n, depth, H) {
  n.x = 0; n.y = -depth * H;
  const real = n.kids.filter(Boolean); real.forEach((k) => place(k, depth + 1, H));
  if (n.kids.length === 1 || real.length === 0) return;
  if (n.kids.length === 2) {
    const [l, r] = n.kids;
    if (!l || !r) { shift(l || r, l ? -SIDE - 0.2 : SIDE + 0.2); return; } // μόνο αριστερό ή μόνο δεξί: φαίνεται ποιο είναι
    let d = SIDE; const L = parts(l); shift(l, -d); shift(r, d);
    for (const R = parts(r); clash(L, R); d += STEP / 2) { shift(l, -STEP / 2); shift(r, STEP / 2); }
    return;
  }
  // Γενικό δέντρο: από αριστερά προς τα δεξιά, και ο γονέας στη μέση. Το - κρατά κενή θέση.
  const done = []; let x = 0;
  for (const k of n.kids) {
    if (k) { shift(k, x); const K = parts(k); while (done.some((P) => clash(P, K))) { shift(k, STEP); x += STEP; } done.push(K); }
    x += D + GAP;
  }
  const mid = (real[0].x + real[real.length - 1].x) / 2; real.forEach((k) => shift(k, -mid));
}
for (const t of trees) {
  let upright = false; walk(t.root, (n) => { if (n.kids.length === 1 || n.kids.length > 2) upright = true; }); // κατακόρυφη ακμή θέλει πιο μεγάλο ύψος
  for (let H = D + (upright ? 0.7 : 0.5); ; H += STEP) {
    place(t.root, 0, H);
    const P = parts(t.root);
    if (!P.N.some((p) => P.L.some((l) => !l.includes(p) && far(p, ...l) < D / 2 + CLEAR - EPS))) break;
    if (H > 12) fail(`το δέντρο με ρίζα «${t.root.t}» είναι πολύ πλατύ για να σχεδιαστεί καθαρά. Χώρισέ το.`);
  }
  const xs = parts(t.root).N.map((n) => n.x);
  t.x0 = Math.min(...xs) - D / 2; t.x1 = Math.max(...xs) + D / 2; t.h = -Math.min(...parts(t.root).N.map((n) => n.y));
}
// Πλέγμα: 1,3 cm ή περισσότερο ανάμεσα σε διπλανά, 2,5 cm ανάμεσα σε σειρές. Το γράμμα στο ύψος της ρίζας.
const cols = Array.from({ length: Math.min(opt.row, trees.length) }, (_, c) => trees.filter((_, i) => i % opt.row === c));
let left = 0, WIDE = 0;
for (const col of cols) {
  const lw = Math.max(...col.map((t) => (t.label ? tw(t.label) * BIG + 0.7 : 0)));
  for (const t of col) { t.lx = left; t.lw = tw(t.label) * BIG; shift(t.root, left + lw - t.x0); }
  WIDE = left + lw + Math.max(...col.map((t) => t.x1 - t.x0)); left = WIDE + 1.4;
}
let y = 0, LOW = 0;
for (let i = 0; i < trees.length; i += opt.row) {
  const row = trees.slice(i, i + opt.row), h = Math.max(...row.map((t) => t.h));
  row.forEach((t) => { t.y = y; walk(t.root, (n) => { n.y += y; }); }); LOW = y - h - D / 2; y -= h + D + 2.5;
}

/* ---------- SVG ---------- */
const U = 50, M = 0.4, X = (v) => r2((v + M) * U), Y = (v) => r2((D / 2 + M - v) * U), F = EM * BIG * U;
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const W = r2((WIDE + 2 * M) * U), HT = r2((D / 2 - LOW + 2 * M) * U), svg = [`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${HT}" width="${W}" height="${HT}" font-family="'DejaVu Sans',Verdana,Arial,sans-serif" font-weight="bold">`, `<rect width="100%" height="100%" fill="#fff"/>`, `<defs><marker id="a" viewBox="0 0 10 8" refX="10" refY="4" markerWidth="12" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L10 4L0 8z"/></marker></defs>`];
for (const t of trees) {
  const { N, L } = parts(t.root);
  for (const [a, b] of L) { const l = Math.hypot(b.x - a.x, b.y - a.y), ux = ((b.x - a.x) / l) * (D / 2), uy = ((b.y - a.y) / l) * (D / 2); svg.push(`<path d="M${X(a.x + ux)} ${Y(a.y + uy)}L${X(b.x - ux)} ${Y(b.y - uy)}" stroke="#000" stroke-width="1.6"${t.plain ? "" : ' marker-end="url(#a)"'}/>`); }
  for (const n of N) svg.push(`<circle cx="${X(n.x)}" cy="${Y(n.y)}" r="${r2((D / 2) * U)}" fill="#fff" stroke="#000" stroke-width="1.8"/>`, `<text x="${X(n.x)}" y="${r2(Y(n.y) + F * 0.36)}" font-size="${r2(F)}" text-anchor="middle">${esc(n.t)}</text>`);
  if (t.label) svg.push(`<text x="${X(t.lx)}" y="${r2(Y(t.y) + F * 0.36)}" font-size="${r2(F)}">${esc(t.label)}</text>`);
}
svg.push("</svg>");
fs.writeFileSync(opt.out + ".svg", svg.join("\n"));

/* ---------- TikZ ---------- */
const TX = { "\\": "\\textbackslash{}", "~": "\\textasciitilde{}", "^": "\\textasciicircum{}", "≤": "$\\le$", "≥": "$\\ge$", "≠": "$\\ne$", "←": "$\\leftarrow$" };
const tex = (s) => s.replace(/[\\~^≤≥≠←]|[#$%&_{}]/g, (c) => TX[c] || "\\" + c);
const T = ["% Παράχθηκε από το scripts/tree.cjs. Μεταγλώττιση με XeLaTeX, με το aepp-flow.sty στον ίδιο φάκελο.", "\\documentclass[tikz,border=14pt]{standalone}", "\\usepackage{fontspec}", "\\setmainfont{DejaVu Sans}", "\\usepackage{aepp-flow}", "\\begin{document}", `\\begin{tikzpicture}[aepp${D > 1.1 ? `, gnode/.append style={minimum size=${r2(D)}cm}` : ""}]`];
trees.forEach((t, i) => {
  const { N, L } = parts(t.root); N.forEach((n, j) => { n.id = `t${i + 1}n${j + 1}`; });
  if (i) T.push("");
  if (t.label) T.push(`  % --- ${t.label} ---`, `  \\node[glab] at (${r2(t.lx + t.lw / 2)}, ${r2(t.y)}) {${tex(t.label)}};`);
  for (const n of N) T.push(`  \\node[gnode] (${n.id}) at (${r2(n.x)}, ${r2(n.y)}) {${tex(n.t)}};`);
  for (const [a, b] of L) T.push(`  \\draw[${t.plain ? "line" : "arr"}] (${a.id}) -- (${b.id});`);
});
T.push("\\end{tikzpicture}", "\\end{document}", "");
fs.writeFileSync(opt.out + ".tex", T.join("\n"));

/* ---------- Αναφορά ---------- */
trees.forEach((t, i) => {
  const say = (n) => (n ? (!n.t || n.t === "-" || /[(),]|^~/.test(n.t) ? `"${n.t}"` : n.t) + (n.kids.length ? `(${n.kids.map(say).join(", ")})` : "") : "-");
  process.stdout.write(`  ${t.label || i + 1 + "ο"}  ${say(t.root)}\n`);
});
const c = spawnSync(process.execPath, [path.join(__dirname, "tikz-check.cjs"), opt.out + ".tex"], { encoding: "utf8" });
process.stdout.write(`\nΓράφτηκαν: ${path.basename(opt.out)}.svg, ${path.basename(opt.out)}.tex\nΈλεγχος διάταξης: ${c.stdout || c.stderr || "δεν έτρεξε\n"}`);
if (WIDE > 17) process.stdout.write(`Το σχήμα έχει πλάτος ${WIDE.toFixed(1).replace(".", ",")} cm. Για σελίδα Α4 ${opt.row > 1 && trees.length > 1 ? "βάλε --per-row 1 ή μίκρυνέ το" : "μίκρυνέ το"} με \\resizebox.\n`);
process.exit(c.status === 0 ? 0 : 1); // null: ο έλεγχος δεν έτρεξε
