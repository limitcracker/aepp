#!/usr/bin/env node
"use strict";
/*
 * Σχεδίαση διαγράμματος ροής από ΓΛΩΣΣΑ ή ψευδογλώσσα, με τους κανόνες του aepp-flow v1.9.
 *
 *   node flow.cjs prog.glo -o diagramma            γράφει diagramma.svg και diagramma.tex
 *   --unit ΟΝΟΜΑ      διάγραμμα υποπρογράμματος αντί για το κύριο πρόγραμμα
 *   --blank 3,5       κενά (1), (2)... στα σχήματα 3 και 5, για ασκήσεις συμπλήρωσης
 *   --print ΛΕΞΗ      λέξη για το ΓΡΑΨΕ (προεπιλογή Εμφάνισε)
 *   --wrap            τα μηνύματα παράλληλων κλάδων σπάνε σε γραμμές, όταν κάποιο είναι πολύ μακρύ
 *
 * Η διάταξη υπολογίζεται εδώ. Στο τέλος ελέγχεται ότι καμία γραμμή δεν κόβει σχήμα ή άλλη γραμμή,
 * ότι οι ετικέτες ΑΛΗΘΗΣ, ΨΕΥΔΗΣ δεν ακουμπούν τίποτα, ότι οι συνθήκες δεν ακουμπούν τον ρόμβο
 * ότι πριν από κάθε αιχμή φαίνεται γραμμή και ότι κάθε βέλος μπαίνει από πάνω στο σχήμα.
 * Κωδικοί εξόδου: 0 σωστό, 1 σφάλμα στον κώδικα ή στη διάταξη, 2 λάθος χρήση.
 */
const fs = require("fs");
const path = require("path");
const fail = (m, c = 1) => { process.stdout.write("ΣΦΑΛΜΑ: " + m + "\n"); process.exit(c); };

const opt = { print: "Εμφάνισε", blank: [] };
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === "-o") opt.out = argv[++i];
  else if (a === "--unit") opt.unit = argv[++i];
  else if (a === "--print") opt.print = argv[++i];
  else if (a === "--wrap") opt.wrap = true;
  else if (a === "--blank") opt.blank = (argv[++i] || "").split(",").map(Number);
  else if (a.startsWith("-")) fail("Άγνωστη παράμετρος " + a, 2);
  else opt.file = a;
}
if (!opt.file) fail("Δεν δόθηκε αρχείο. Χρήση: node flow.cjs prog.glo -o όνομα [--unit Χ] [--blank 3,5] [--print Εκτύπωσε] [--wrap]", 2);
opt.out = (opt.out || opt.file).replace(/\.(svg|tex|glo|txt)$/, "");

/* ---------- Ανάλυση κώδικα ---------- */
// Κεφαλαία χωρίς τόνους, με ίδιο μήκος, ώστε οι θέσεις να αντιστοιχούν στο αρχικό κείμενο.
const norm = (s) => [...s].map((c) => { const u = c.normalize("NFD")[0].toUpperCase(); return u.length === 1 ? u : c; }).join("");
// Αφαίρεση σχολίων έξω από εισαγωγικά.
const strip = (l) => { let q = null; for (let i = 0; i < l.length; i++) { const c = l[i]; if (q) { if (c === q) q = null; } else if (c === "'" || c === '"') q = c; else if (c === "!" ) return l.slice(0, i); } return l; };
const outside = (s, f) => s.split(/('[^']*'|"[^"]*")/).map((p, i) => (i % 2 ? p : f(p))).join("");
const pretty = (s) => outside(s, (t) => t.replace(/<-|←/g, " ← ").replace(/<=/g, "≤").replace(/>=/g, "≥").replace(/<>/g, "≠").replace(/\s+/g, " ")).trim();

const raw = fs.readFileSync(opt.file, "utf8").replace(/^\uFEFF/, "").normalize("NFC").replace(/\r\n?/g, "\n").replace(/\n\s*&/g, " ");
let lines = raw.split("\n").map((t, i) => ({ t: strip(t).trim(), no: i + 1 })).filter((l) => l.t);
lines.forEach((l) => (l.n = norm(l.t)));

const HEAD = /^(ΠΡΟΓΡΑΜΜΑ|ΣΥΝΑΡΤΗΣΗ|ΔΙΑΔΙΚΑΣΙΑ|ΑΛΓΟΡΙΘΜΟΣ)\s+([^\s(:]+)/;
const startOf = lines.findIndex((l) => { const m = l.n.match(HEAD); return m && (!opt.unit || m[2] === norm(opt.unit)); });
if (opt.unit && startOf < 0) fail("Δεν βρέθηκε υποπρόγραμμα με όνομα " + opt.unit);
if (startOf >= 0) {
  const formal = !lines[startOf].n.startsWith("ΑΛΓΟΡΙΘΜΟΣ");
  lines = lines.slice(startOf + 1);
  if (formal) { const b = lines.findIndex((l) => l.n === "ΑΡΧΗ"); if (b < 0) fail("Λείπει η ΑΡΧΗ."); lines = lines.slice(b + 1); }
  const e = lines.findIndex((l) => /^ΤΕΛΟΣ(_ΠΡΟΓΡΑΜΜΑΤΟΣ|_ΣΥΝΑΡΤΗΣΗΣ|_ΔΙΑΔΙΚΑΣΙΑΣ)?(\s|$)/.test(l.n));
  if (e < 0) fail("Λείπει το ΤΕΛΟΣ του αλγορίθμου ή του προγράμματος.");
  lines = lines.slice(0, e);
}
lines = lines.filter((l) => !/^(ΔΕΔΟΜΕΝΑ|ΑΠΟΤΕΛΕΣΜΑΤΑ)\s*\/\//.test(l.n));

let pos = 0;
const neg = (s) => /^-/.test(s.trim());
const atom = (s) => (/^[\p{L}\d_.]+(\[[^\]]*\])?$/u.test(s) ? s : "(" + s + ")");
function caseCond(expr, list) {
  const parts = []; let depth = 0, cur = "", q = null;
  for (const c of list) { if (q) { if (c === q) q = null; } else if (c === "'" || c === '"') q = c; else if ("([".includes(c)) depth++; else if (")]".includes(c)) depth--; if (c === "," && !depth && !q) { parts.push(cur); cur = ""; } else cur += c; }
  parts.push(cur);
  const conds = parts.map((p) => p.trim()).map((p) => {
    const r = p.match(/^(.+?)\.\.(.+)$/);
    if (r) return `${expr} >= ${r[1].trim()} ΚΑΙ ${expr} <= ${r[2].trim()}`;
    return /^(<|>|=)/.test(p) ? `${expr} ${p}` : `${expr} = ${p}`;
  });
  return conds.join(" Η ");
}
function chain(branches, otherwise) {
  let tail = otherwise || [];
  for (let i = branches.length - 1; i >= 0; i--) tail = [{ k: "if", c: branches[i].c, yes: branches[i].b, no: tail, elif: i > 0 }];
  return tail[0];
}
function simple(t, n, no) {
  let m;
  if ((m = n.match(/^ΔΙΑΒΑΣΕ(\s+)/))) return { k: "io", s: "Διάβασε " + pretty(t.slice(m[0].length)) };
  if ((m = n.match(/^(ΓΡΑΨΕ|ΕΜΦΑΝΙΣΕ|ΕΚΤΥΠΩΣΕ)(\s+|$)/))) return { k: "io", s: (m[1] === "ΕΚΤΥΠΩΣΕ" ? "Εκτύπωσε" : opt.print) + " " + pretty(t.slice(m[0].length)) };
  if (/^ΚΑΛΕΣΕ\s/.test(n) || /<-|←/.test(t)) return { k: "proc", s: pretty(t) };
  fail(`Γραμμή ${no}: άγνωστη εντολή «${t}».`);
}
function block(stops) {
  const out = [];
  while (pos < lines.length) {
    const { t, n, no } = lines[pos]; let m;
    if (stops.some((s) => s.test(n))) return out;
    pos++;
    const need = (re, what) => { if (pos >= lines.length || !re.test(lines[pos].n)) fail(`Γραμμή ${no}: λείπει ${what}.`); return lines[pos++]; };
    if ((m = n.match(/^ΑΝ\s+(.+?)\s+ΤΟΤΕ(?:\s+(.+))?$/))) {
      const at = n.indexOf(m[1], 2), c = t.slice(at, at + m[1].length);
      if (m[2]) { out.push({ k: "if", c, yes: [simple(t.slice(-m[2].length), m[2], no)], no: [] }); continue; }
      const S = [/^ΑΛΛΙΩΣ/, /^ΤΕΛΟΣ_ΑΝ$/], br = [{ c, b: block(S) }]; let other = null;
      while (pos < lines.length && (m = lines[pos].n.match(/^ΑΛΛΙΩΣ_ΑΝ\s+(.+?)\s+ΤΟΤΕ$/))) {
        const at2 = lines[pos].n.indexOf(m[1], 9), c2 = lines[pos].t.slice(at2, at2 + m[1].length);
        pos++; br.push({ c: c2, b: block(S) });
      }
      if (pos < lines.length && lines[pos].n === "ΑΛΛΙΩΣ") { pos++; other = block(S); }
      need(/^ΤΕΛΟΣ_ΑΝ$/, "το ΤΕΛΟΣ_ΑΝ");
      out.push(chain(br, other));
    } else if ((m = n.match(/^ΟΣΟ\s+(.+?)\s+ΕΠΑΝΑΛΑΒΕ$/))) {
      const at = n.indexOf(m[1], 3), b = block([/^ΤΕΛΟΣ_ΕΠΑΝΑΛΗΨΗΣ$/]);
      need(/^ΤΕΛΟΣ_ΕΠΑΝΑΛΗΨΗΣ$/, "το ΤΕΛΟΣ_ΕΠΑΝΑΛΗΨΗΣ");
      out.push({ k: "while", c: t.slice(at, at + m[1].length), b });
    } else if ((m = n.match(/^ΓΙΑ\s+(.+?)\s+ΑΠΟ\s+(.+?)\s+ΜΕΧΡΙ\s+(.+?)(?:\s+ΜΕ[_ ]ΒΗΜΑ\s+(.+))?$/))) {
      // Οι θέσεις των τμημάτων βρίσκονται με τη σειρά μέσα στη γραμμή.
      let p = 0; const seg = (x) => { p = n.indexOf(x, p); const r = t.slice(p, p + x.length); p += x.length; return r; };
      p = 3; const v = seg(m[1]); p = n.indexOf(" ΑΠΟ ", p) + 5; const a = seg(m[2]); p = n.indexOf(" ΜΕΧΡΙ ", p) + 7; const z = seg(m[3]);
      let st = "1"; if (m[4]) st = t.slice(-m[4].length);
      if (!/^-?\s*[\d.]+$/.test(st)) process.stdout.write(`Προσοχή, γραμμή ${no}: το βήμα «${st}» δεν είναι αριθμός. Η συνθήκη σχεδιάστηκε για ${neg(st) ? "αρνητικό" : "θετικό"} βήμα.\n`);
      const b = block([/^ΤΕΛΟΣ_ΕΠΑΝΑΛΗΨΗΣ$/]);
      need(/^ΤΕΛΟΣ_ΕΠΑΝΑΛΗΨΗΣ$/, "το ΤΕΛΟΣ_ΕΠΑΝΑΛΗΨΗΣ");
      out.push({ k: "proc", s: `${pretty(v)} ← ${pretty(a)}` });
      out.push({ k: "while", c: `${v} ${neg(st) ? ">=" : "<="} ${z}`, b: [...b, { k: "proc", s: `${pretty(v)} ← ${pretty(v)} ${neg(st) ? "- " + st.replace(/^-\s*/, "") : "+ " + atom(st)}` }] });
    } else if (n === "ΑΡΧΗ_ΕΠΑΝΑΛΗΨΗΣ") {
      const b = block([/^ΜΕΧΡΙΣ_ΟΤΟΥ\s/]), l = need(/^ΜΕΧΡΙΣ_ΟΤΟΥ\s/, "το ΜΕΧΡΙΣ_ΟΤΟΥ");
      out.push({ k: "until", c: l.t.slice(12).trim(), b });
    } else if ((m = n.match(/^ΕΠΙΛΕΞΕ\s+/))) {
      const e = t.slice(m[0].length), S = [/^ΠΕΡΙΠΤΩΣΗ\s/, /^ΤΕΛΟΣ_ΕΠΙΛΟΓΩΝ$/], br = []; let other = null;
      while (pos < lines.length && /^ΠΕΡΙΠΤΩΣΗ\s/.test(lines[pos].n)) {
        const l = lines[pos++]; const v = l.t.slice(10).trim();
        if (norm(v) === "ΑΛΛΙΩΣ") other = block(S); else br.push({ c: caseCond(e, v), b: block(S) });
      }
      need(/^ΤΕΛΟΣ_ΕΠΙΛΟΓΩΝ$/, "το ΤΕΛΟΣ_ΕΠΙΛΟΓΩΝ");
      if (br.length) out.push(chain(br, other)); else out.push(...(other || []));
    } else out.push(simple(t, n, no));
  }
  return out;
}
const tree = block([]);
if (pos < lines.length) fail(`Γραμμή ${lines[pos].no}: απρόσμενο «${lines[pos].t}».`);

/* ---------- Μετρήσεις (cm) ---------- */
const { EM, tw } = require("./lib/metrics.cjs"), LH = 0.42;
// WIDE: περιθώριο για γραμματοσειρές λίγο πλατύτερες από την DejaVu (π.χ. Verdana).
// TXH: μισό ύψος γραμμής κειμένου. CLEAR: ελάχιστη απόσταση συνθήκης από την πλευρά του ρόμβου.
// LX, LH0, LV, CAP: θέση και ύψος των ετικετών ΑΛΗΘΗΣ, ΨΕΥΔΗΣ.
const WIDE = 1.06, TXH = 0.15, CLEAR = 0.15, LX = 0.12, LH0 = 0.12, LV = 0.38, CAP = 0.21, BOX = 0.16;
// Αναδίπλωση μεγάλου κειμένου, ποτέ μέσα σε εισαγωγικά.
function wrap(s, max) {
  if (tw(s) <= max) return [s];
  const toks = s.match(/(?:'[^']*'|"[^"]*"|[^\s'"])+/g) || [s], out = [""];
  for (const k of toks) { const c = out[out.length - 1], j = c ? c + " " + k : k; if (c && tw(j) > max) out.push(k); else out[out.length - 1] = j; }
  return out;
}
// Οι συνθήκες κόβονται πρώτα πριν από ΚΑΙ, Η, ώστε κάθε σύγκριση να μένει ολόκληρη.
function wrapCond(s, max) {
  if (tw(s) <= max) return [s];
  // Ο τελεστής ξεχωρίζει και όταν ακουμπά παρένθεση, π.χ. «)ΚΑΙ(».
  const op = /(?<![\p{L}\d_])(?:ΚΑΙ|Η)(?![\p{L}\d_])/gu;
  const sep = outside(s, (t) => { let a = "", at = 0; for (const m of norm(t).matchAll(op)) { const end = m.index + m[0].length; a += t.slice(at, m.index) + " " + t.slice(m.index, end) + " "; at = end; } return (a + t.slice(at)).replace(/\s+/g, " "); }).trim();
  const toks = sep.match(/(?:'[^']*'|"[^"]*"|[^\s'"])+/g) || [s], parts = [[]];
  for (const k of toks) { if (/^(ΚΑΙ|Η)$/.test(norm(k)) && parts[parts.length - 1].length) parts.push([]); parts[parts.length - 1].push(k); }
  const out = [];
  for (const p of parts.map((x) => x.join(" "))) { const j = out.length ? out[out.length - 1] + " " + p : p; if (out.length && tw(j) <= max) out[out.length - 1] = j; else out.push(...wrap(p, max + 1)); }
  return out;
}
// Με --wrap: η λέξη Διάβασε ή Εμφάνισε στην πρώτη γραμμή και το μήνυμα από κάτω, σπασμένο στα κενά.
function wrapIo(s) {
  const [cmd, ...rest] = s.split(" "); if (!rest.some(Boolean)) return [s];
  return rest.reduce((a, t) => { const l = a.length - 1; if (l && tw(a[l] + " " + t) <= 3.2) a[l] += " " + t; else a.push(t); return a; }, [cmd]);
}
const nodes = [], edges = [], bars = [], merges = [];
function shape(k, s, broken) {
  // Τα Διάβασε, Εμφάνισε μένουν σε μία γραμμή, ώστε το παραλληλόγραμμο να μένει χαμηλό. broken: εξαίρεση για παράλληλους κλάδους με --wrap.
  const lines = k === "cond" ? wrapCond(s, 4.2) : k === "io" ? (broken ? wrapIo(s) : [s]) : wrap(s, 6.2), w = Math.max(...lines.map(tw)), h = lines.length * LH;
  if (k === "cond") {
    // Λόγος πλευρών 2:1. Κάθε γραμμή κειμένου μένει τουλάχιστον CLEAR μέσα από τις πλευρές.
    // Το TikZ χωρά στον ρόμβο όλο το ορθογώνιο του κειμένου (BOX: τα περιθώριά του), αλλιώς τον μεγαλώνει μόνο του.
    const H = Math.max(1.1, (w * WIDE) / 2 + h + BOX, ...lines.map((t, i) => (tw(t) * WIDE) / 2 + 2 * (Math.abs((i - (lines.length - 1) / 2) * LH) + TXH) + CLEAR * Math.sqrt(5)));
    return { k, lines, w: 2 * H, h: H };
  }
  if (k === "io") { const H = Math.max(0.85, h + 0.3), sl = 0.364 * H; return { k, lines, w: Math.max(3, w + 0.35 + 2 * sl), h: H, sl }; }
  if (k === "term") return { k, lines, w: Math.max(2.2, w * 1.42 + 0.3), h: 0.75 };
  return { k, lines, w: Math.max(3, w + 0.4), h: Math.max(0.85, h + 0.3) };
}

/* ---------- Διάταξη ---------- */
// TIP: μήκος αιχμής. SHAFT: ελάχιστη γραμμή που φαίνεται πριν από κάθε αιχμή.
// JOIN: από το σημείο όπου επιστρέφει ένας βρόχος ως το επόμενο σχήμα, ώστε οι δύο αιχμές να μην πέφτουν η μία πάνω στην άλλη.
// OVER: πόσο προεξέχει η γραμμή του ΤΕΛΟΣ_ΑΝ από τα δύο βέλη που πέφτουν πάνω της.
// STEP, DROP: κλιμάκωση παράλληλων εξόδων και απόσταση του ΤΕΛΟΣ_ΑΝ από το κέντρο της χαμηλότερης.
const STEP = 1, DROP = 1.6;
const GAP = 1, TIP = 0.28, SHAFT = 0.7, JOIN = 1.1, OVER = 0.3, LANE = 1.2, LBL = 2, r = (v) => Math.round(v * 100) / 100;
// Τα κενά ορίζονται με τη σειρά που εμφανίζονται τα σχήματα στον κώδικα.
let counter = 1; // το 1 είναι η Αρχή
// Με --wrap σπάνε μόνο τα μηνύματα μιας επιλογής που έχει μηνύματα και στους δύο κλάδους και τουλάχιστον ένα πολύ μακρύ. Τότε σπάνε όλα της, για να μοιάζουν.
const arms = (b) => [b.yes, b.no, b.b].filter(Boolean), io = (list) => list.flatMap((q) => (q.k === "io" ? [q] : arms(q).flatMap(io)));
// Η σειρά των σχημάτων στον κώδικα, πριν από τη διάταξη: το μήκος κρίνεται από ό,τι φαίνεται, άρα ένα κενό (1) δεν είναι μακρύ.
const number = (list) => { for (const b of list) { if (b.k === "until") { number(b.b); b.num = ++counter; } else { b.num = ++counter; arms(b).forEach(number); } } };
const long = (list) => io(list).some((q) => !opt.blank.includes(q.num) && shape("io", q.s).w > 4.6);
const crowded = (b) => io(b.yes).length > 0 && io(b.no).length > 0 && (long(b.yes) || long(b.no));
function prep(list, broken = false) {
  for (const b of list) {
    const mk = (k, s) => { const i = opt.blank.indexOf(b.num); const sh = shape(k, i < 0 ? s : `(${i + 1})`, broken); sh.id = b.num; sh.full = s; return sh; };
    if (b.k === "until") { prep(b.b, broken); b.sh = mk("cond", pretty(b.c)); }
    else if (b.k === "while") { b.sh = mk("cond", pretty(b.c)); prep(b.b, broken); }
    else if (b.k === "if") { b.sh = mk("cond", pretty(b.c)); const on = broken || (!!opt.wrap && crowded(b)); prep(b.yes, on); prep(b.no, on); }
    else b.sh = mk(b.k, b.s);
  }
}
// ΑΛΛΙΩΣ_ΑΝ και ΕΠΙΛΕΞΕ: όλοι οι κλάδοι καταλήγουν στην ίδια γραμμή ΤΕΛΟΣ_ΑΝ.
const chained = (b) => b.no.length === 1 && b.no[0].elif;
// Έξοδος: κλάδος χωρίς άλλη επιλογή, που αρχίζει με παραλληλόγραμμο ή ορθογώνιο.
const isExit = (arm) => arm.length > 0 && !arm.some((q) => q.k === "if") && (arm[0].k === "io" || arm[0].k === "proc");
const exitsOf = (b) => [b.yes, b.no].reduce((a, arm) => a + (isExit(arm) ? 1 : arm.filter((q) => q.k === "if").reduce((c, q) => c + exitsOf(q), 0)), 0);
function measure(list) {
  let L = 0, R = 0;
  for (const b of list) {
    const h = b.sh.w / 2; let l = h, q = h;
    if (b.k === "while") { const m = measure(b.b); b.lane = [Math.max(m.L + LANE, h + LBL), Math.max(m.R, h) + LANE]; [l, q] = b.lane; }
    else if (b.k === "until") { const m = measure(b.b); b.lane = [0, Math.max(m.R + LANE, h + LBL)]; l = Math.max(m.L, h); q = b.lane[1]; }
    else if (b.k === "if") {
      const y = measure(b.yes), n = measure(b.no);
      b.d = r(chained(b) ? Math.max(h + LBL, (y.L + n.R + 0.6) / 2) : Math.max(h + LBL, y.L + 0.6, n.R + 0.6)); l = b.d + Math.max(n.L, OVER); q = b.d + Math.max(y.R, OVER);
    }
    L = Math.max(L, l); R = Math.max(R, q);
  }
  return { L, R };
}
let stair = null, step = false; // stair: οι παράλληλες έξοδοι που έχουν ήδη μπει στην ίδια επιλογή
let y = 0, pend = null; // pend: η ακμή που περιμένει προορισμό
const arrive = (x, yy, to) => { if (!pend) return; pend.pts.push([x, yy]); pend.to = to; edges.push(pend); pend = null; };
function put(sh, x, gap = GAP) {
  if (pend && pend.from.m) gap = JOIN;
  if (pend) y -= pend.label === "ΑΛΗΘΗΣ" && pend.v ? gap + 0.3 : gap;
  if (step && stair) {
    // Κατεβαίνει όσο χρειάζεται, ώστε να απέχει τουλάχιστον STEP από κάθε άλλη έξοδο.
    for (let moved = true; moved; ) { moved = false; for (const s of stair) if (y > s.top - Math.max(STEP, s.h + 0.25) + 1e-6 && y < s.top + Math.max(STEP, sh.h + 0.25) - 1e-6) { y = s.top - Math.max(STEP, s.h + 0.25); moved = true; } }
    stair.push({ top: y, h: sh.h });
  }
  step = false;
  const n = { ...sh, x, top: y, y: y - sh.h / 2, bot: y - sh.h }; nodes.push(n);
  arrive(x, y, { n, a: "north" }); y = n.bot;
  pend = { from: { n, a: "south" }, pts: [[x, y]] };
  return n;
}
function place(list, x) {
  for (const b of list) {
    if (b.k === "io" || b.k === "proc") { put(b.sh, x); continue; }
    if (b.k === "if") {
      const many = exitsOf(b) > 2, own = many && !stair, first = nodes.length, ends = []; let low = Infinity;
      if (own) stair = [];
      for (let q = b, qx = x; q; ) {
        const n = put(q.sh, qx); let next = null, nx = qx; low = Math.min(low, y);
        for (const [side, arm, label] of [[1, q.yes, "ΑΛΗΘΗΣ"], [-1, q.no, "ΨΕΥΔΗΣ"]]) {
          const ax = qx + side * q.d; y = n.bot + 0.35;
          pend = { from: { n, a: side > 0 ? "east" : "west" }, pts: [[qx + (side * n.w) / 2, n.y], [ax, n.y]], label, side };
          if (side < 0 && chained(q)) { next = arm[0]; nx = ax; continue; }
          step = isExit(arm); place(arm, ax); step = false;
          ends.push({ e: pend, x: ax }); low = Math.min(low, y);
        }
        q = next; qx = nx;
      }
      if (own) stair = null;
      y = low - GAP; if (many) y = Math.min(y, ...nodes.slice(first).map((n) => n.y - DROP));
      const ex = ends.map((q) => q.x), bar = { x, l: Math.min(...ex), r: Math.max(...ex), ex, y, id: bars.length + 1 }; bars.push(bar);
      ends.forEach((q, i) => { pend = q.e; arrive(q.x, y, { bar, a: "e" + i }); });
      pend = { from: { bar, a: "m" }, pts: [[x, y]] };
      continue;
    }
    // Βρόχοι: το σημείο συνένωσης μπαίνει πάνω από τον ρόμβο ή πάνω από την πρώτη εντολή.
    const outer = stair; stair = null; step = false;
    y -= pend && pend.v ? 0.85 : 0.55; const m = { x, y, id: merges.length + 1 }; merges.push(m);
    arrive(x, y, { m }); pend = { from: { m }, pts: [[x, y]] };
    if (edges.length) edges[edges.length - 1].plain = true;
    if (b.k === "while") {
      const n = put(b.sh, x);
      pend.label = "ΑΛΗΘΗΣ"; pend.v = true;
      place(b.b, x);
      y -= 0.5;
      pend.pts.push([x, y], [x + b.lane[1], y], [x + b.lane[1], m.y], [x, m.y]); pend.to = { m }; pend.kind = "ret"; pend.by = y; pend.lane = x + b.lane[1]; edges.push(pend);
      y -= 0.4;
      pend = { from: { n, a: "west" }, pts: [[x - n.w / 2, n.y], [x - b.lane[0], n.y], [x - b.lane[0], y], [x, y]], label: "ΨΕΥΔΗΣ", side: -1, kind: "false", by: y, lane: x - b.lane[0] };
    } else {
      place(b.b, x);
      const n = put(b.sh, x);
      edges.push({ from: { n, a: "east" }, pts: [[x + n.w / 2, n.y], [x + b.lane[1], n.y], [x + b.lane[1], m.y], [x, m.y]], to: { m }, label: "ΨΕΥΔΗΣ", side: 1 });
      pend.label = "ΑΛΗΘΗΣ"; pend.v = true;
    }
    stair = outer;
  }
}
number(tree); prep(tree);
const box = measure(tree);
const start = { ...shape("term", "Αρχή"), id: 1, full: "Αρχή" }; put(start, 0);
place(tree, 0);
put({ ...shape("term", "Τέλος"), id: counter + 1, full: "Τέλος" }, 0);
pend = null;

/* ---------- Έλεγχος διάταξης ---------- */
const problems = [], segs = [], E = 0.02;
edges.forEach((e, i) => { e.pts = e.pts.filter((p, j) => !j || Math.abs(p[0] - e.pts[j - 1][0]) > 1e-6 || Math.abs(p[1] - e.pts[j - 1][1]) > 1e-6); for (let j = 1; j < e.pts.length; j++) segs.push({ e: i, a: e.pts[j - 1], b: e.pts[j] }); });
bars.forEach((b, i) => segs.push({ e: "b" + i, a: [b.l - OVER, b.y], b: [b.r + OVER, b.y] }));
const rng = (s) => [Math.min(s.a[0], s.b[0]), Math.max(s.a[0], s.b[0]), Math.min(s.a[1], s.b[1]), Math.max(s.a[1], s.b[1])];
for (const s of segs) {
  const [x0, x1, y0, y1] = rng(s);
  if (x1 - x0 > 1e-6 && y1 - y0 > 1e-6) problems.push("υπάρχει λοξή γραμμή");
  for (const n of nodes) if (x1 > n.x - n.w / 2 + E && x0 < n.x + n.w / 2 - E && y1 > n.bot + E && y0 < n.top - E) problems.push(`γραμμή περνά πάνω από το σχήμα «${n.full}»`);
}
for (let i = 0; i < segs.length; i++) for (let j = 0; j < i; j++) {
  const A = rng(segs[i]), B = rng(segs[j]), hA = A[3] - A[2] < 1e-6, hB = B[3] - B[2] < 1e-6;
  if (hA === hB) continue; const [H, V] = hA ? [A, B] : [B, A];
  if (V[0] > H[0] + E && V[0] < H[1] - E && H[2] > V[2] + E && H[2] < V[3] - E) problems.push("δύο γραμμές διασταυρώνονται");
}
for (let i = 0; i < nodes.length; i++) for (let j = 0; j < i; j++) { const a = nodes[i], b = nodes[j]; if (Math.abs(a.x - b.x) < (a.w + b.w) / 2 - E && a.top > b.bot + E && b.top > a.bot + E) problems.push(`τα σχήματα «${a.full}» και «${b.full}» επικαλύπτονται`); }
// Βέλη: πριν από κάθε αιχμή φαίνεται γραμμή, και η επιστροφή βρόχου ενώνεται πιο πάνω από την επόμενη αιχμή.
for (const e of edges) if (!e.plain) {
  const [p, q] = e.pts.slice(-2), len = Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]);
  if (len < TIP + SHAFT - E) problems.push("σε ένα βέλος δεν φαίνεται η γραμμή");
  if (e.from.m && len < JOIN - E) problems.push("επιστροφή βρόχου πέφτει πάνω σε άλλη αιχμή");
  if (e.to.n && (Math.abs(p[0] - q[0]) > 1e-6 || p[1] < q[1] || Math.abs(q[0] - e.to.n.x) > 1e-6 || Math.abs(q[1] - e.to.n.top) > 1e-6)) problems.push(`το βέλος δεν μπαίνει από πάνω στο σχήμα «${e.to.n.full}»`);
  if (e.to.bar && p[0] !== q[0]) problems.push("βέλος δεν πέφτει κάθετα στη γραμμή του ΤΕΛΟΣ_ΑΝ");
}

// Ετικέτες και κείμενα συνθηκών: ορθογώνια που δεν πρέπει να ακουμπούν τίποτα.
const inside = (n, px, py) => (n.k === "cond" ? Math.abs(px - n.x) / (n.w / 2) + Math.abs(py - n.y) / (n.h / 2) < 1 : Math.abs(px - n.x) < n.w / 2 && Math.abs(py - n.y) < n.h / 2);
const labels = edges.filter((e) => e.label).map((e) => {
  const [px, py] = e.pts[0], w = tw(e.label) * (0.282 / EM) * WIDE;
  const q = e.v ? [px + LX, px + LX + w, py - LV, py - LV + CAP] : e.side > 0 ? [px + LX, px + LX + w, py + LH0, py + LH0 + CAP] : [px - LX - w, px - LX, py + LH0, py + LH0 + CAP];
  return { e, q };
});
for (const { e, q } of labels) {
  const [x0, x1, y0, y1] = [q[0] - 0.04, q[1] + 0.04, q[2] - 0.04, q[3] + 0.04];
  // Το πλησιέστερο σημείο του ορθογωνίου προς το κέντρο κάθε σχήματος.
  for (const n of nodes) if (inside(n, Math.min(Math.max(n.x, x0), x1), Math.min(Math.max(n.y, y0), y1))) problems.push(`η ετικέτα ${e.label} ακουμπά το σχήμα «${n.full}»`);
  for (const s of segs) { const g = rng(s); if (x1 > g[0] && x0 < g[1] && y1 > g[2] && y0 < g[3]) problems.push(`γραμμή περνά πάνω από ετικέτα ${e.label}`); }
  for (const o of labels) if (o.e !== e && x1 > o.q[0] && x0 < o.q[1] && y1 > o.q[2] && y0 < o.q[3]) problems.push("δύο ετικέτες επικαλύπτονται");
}
for (const n of nodes) if (n.k === "cond") n.lines.forEach((t, i) => {
  // Απόσταση της γωνίας κάθε γραμμής κειμένου από την πλευρά του ρόμβου.
  const cy = Math.abs((i - (n.lines.length - 1) / 2) * LH) + TXH, cx = (tw(t) * WIDE) / 2, a = n.w / 2, b = n.h / 2;
  if (((1 - cx / a - cy / b) * a * b) / Math.hypot(a, b) < CLEAR - 1e-6) problems.push(`η συνθήκη «${n.full}» ακουμπά τον ρόμβο`);
});

/* ---------- Ενιαία βέλη ---------- */
// Η διάταξη κόβει τη γραμμή σε κάθε σημείο συνένωσης βρόχου. Εδώ τα κομμάτια ενώνονται,
// ώστε κάθε βέλος να σχεδιάζεται μονοκόμματο ως το σχήμα και η επιστροφή να πέφτει πάνω του.
const strokes = [];
for (const e of edges) {
  const p = e.from.m && strokes.find((q) => q.plain && q.to.m === e.from.m);
  if (!p) { strokes.push({ ...e, pts: [...e.pts] }); continue; }
  const [a, b] = p.pts.slice(-2), c = e.pts[1];
  if ((a[0] === b[0] && b[0] === c[0]) || (a[1] === b[1] && b[1] === c[1])) p.pts.pop();
  p.pts.push(...e.pts.slice(1)); p.to = e.to; p.plain = e.plain;
}

/* ---------- SVG ---------- */
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const U = 40, minX = -Math.max(box.L, 1.2) - 0.5, maxX = Math.max(box.R, 1.2) + 0.5, X = (v) => r((v - minX) * U), Y = (v) => r((0.4 - v) * U);
const HT = 0.4 - y + 0.4, svg = [];
svg.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${r((maxX - minX) * U)} ${r(HT * U)}" width="${r((maxX - minX) * U)}" height="${r(HT * U)}" font-family="'DejaVu Sans',Verdana,Arial,sans-serif" font-weight="bold">`,
  `<defs><marker id="a" viewBox="0 0 10 8" refX="10" refY="4" markerWidth="11" markerHeight="8.8" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L10 4L0 8z"/></marker></defs><rect width="100%" height="100%" fill="#fff"/>`, `<g fill="none" stroke="#000" stroke-width="1.4">`);
for (const e of strokes) svg.push(`<path d="M${e.pts.map((p) => X(p[0]) + " " + Y(p[1])).join("L")}"${e.plain ? "" : ' marker-end="url(#a)"'}/>`);
for (const b of bars) svg.push(`<path d="M${X(b.l - OVER)} ${Y(b.y)}H${X(b.r + OVER)}"/>`);
svg.push(`</g><g fill="#fff" stroke="#000" stroke-width="1.8">`);
for (const n of nodes) {
  const l = n.x - n.w / 2, R = n.x + n.w / 2, P = (...a) => `<path d="M${a.map((p) => X(p[0]) + " " + Y(p[1])).join("L")}z"/>`;
  if (n.k === "term") svg.push(`<ellipse cx="${X(n.x)}" cy="${Y(n.y)}" rx="${r((n.w / 2) * U)}" ry="${r((n.h / 2) * U)}"/>`);
  else if (n.k === "cond") svg.push(P([n.x, n.top], [R, n.y], [n.x, n.bot], [l, n.y]));
  else if (n.k === "io") svg.push(P([l + n.sl, n.top], [R, n.top], [R - n.sl, n.bot], [l, n.bot]));
  else svg.push(P([l, n.top], [R, n.top], [R, n.bot], [l, n.bot]));
}
svg.push(`</g><g font-size="${r(EM * U)}" text-anchor="middle">`);
for (const n of nodes) n.lines.forEach((t, i) => svg.push(`<text x="${X(n.x)}" y="${r(Y(n.y) + (i - (n.lines.length - 1) / 2) * LH * U + EM * U * 0.36)}">${esc(t)}</text>`));
svg.push(`</g><g font-size="${r(0.282 * U)}">`);
for (const e of edges) if (e.label) { const [px, py] = e.pts[0]; svg.push(e.v ? `<text x="${X(px + LX)}" y="${Y(py - LV)}">${e.label}</text>` : `<text x="${X(px + LX * e.side)}" y="${Y(py + LH0)}" text-anchor="${e.side > 0 ? "start" : "end"}">${e.label}</text>`); }
svg.push("</g></svg>");
fs.writeFileSync(opt.out + ".svg", svg.join("\n"));

/* ---------- TikZ με το aepp-flow ---------- */
const TX = { "\\": "\\textbackslash{}", "^": "\\textasciicircum{}", "~": "\\textasciitilde{}", "'": "\\textquotesingle{}", '"': "\\textquotedbl{}" };
const tex = (s) => s.replace(/[\\^~'"_#&%${}]/g, (c) => TX[c] || "\\" + c), C = (p) => `(${r(p[0])}, ${r(p[1])})`;
const ref = (o) => (o.n ? `n${o.n.id}.${o.a}` : o.m ? `m${o.m.id}` : `b${o.bar.id}${o.a}`);
// trapezium stretches: αλλιώς το TikZ πλαταίνει τα παραλληλόγραμμα πέρα από το πλάτος που υπολόγισε η διάταξη.
const T = ["% Παράχθηκε από το scripts/flow.cjs. Μεταγλώττιση με XeLaTeX, με το aepp-flow.sty στον ίδιο φάκελο.", "\\documentclass[tikz,border=14pt]{standalone}", "\\usepackage{fontspec}", "\\setmainfont{DejaVu Sans}", "\\usepackage{aepp-flow}", "\\begin{document}", "\\begin{tikzpicture}[aepp, io/.append style={trapezium stretches=true}]", "  % Σχήματα"];
for (const n of nodes) T.push(`  \\node (n${n.id}) [${n.k}, minimum width=${r(n.w)}cm, minimum height=${r(n.h)}cm] at ${C([n.x, n.y])} {${n.lines.map(tex).join(" \\\\ ")}};`);
T.push("  % Σημεία συνένωσης βρόχων"); for (const m of merges) T.push(`  \\coordinate (m${m.id}) at ${C([m.x, m.y])};`);
T.push("  % Τέλος επιλογής"); for (const b of bars) {
  T.push("  " + [...b.ex.map((v, i) => [`e${i}`, v]), ["m", b.x]].map(([k, v]) => `\\coordinate (b${b.id}${k}) at ${C([v, b.y])};`).join(" "));
  T.push(`  \\draw[line] ${C([b.l - OVER, b.y])} -- ${C([b.r + OVER, b.y])};`);
}
T.push("  % Ροή");
// Οι ετικέτες μπαίνουν σε ρητή θέση δίπλα στην κορυφή, ώστε να μην πέφτουν πάνω σε σχήμα όταν η γραμμή είναι κοντή.
const lab = (e) => { if (!e.label) return ""; const [px, py] = e.pts[0]; return ` \\node[font=\\footnotesize\\bfseries, inner sep=0pt, anchor=base ${e.v || e.side > 0 ? "west" : "east"}] at ${C(e.v ? [px + LX, py - LV] : [px + LX * e.side, py + LH0])} {${e.label}};`; };
for (const e of strokes) {
  const f = ref(e.from), t = ref(e.to), mid = e.pts.slice(1, -1), st = e.plain ? "line" : "arr";
  if (e.kind === "ret" && !e.label && e.from.a === "south") T.push(`  \\WrapReturnRight{${f}}{${t}}{${r(e.by)}}{${r(e.lane)}}`);
  else if (e.kind === "false" && e.to.n) T.push(`  \\WrapFalseLeft{${f}}{${t}}{${r(e.lane)}}{${r(e.by)}}{}${lab(e)}`);
  else {
    let s = `  \\draw[${st}] (${f})`;
    mid.forEach((p) => (s += ` -- ${C(p)}`)); s += ` -- (${t});`;
    s += lab(e);
    T.push(s);
  }
}
T.push("\\end{tikzpicture}", "\\end{document}", "");
fs.writeFileSync(opt.out + ".tex", T.join("\n"));

for (const n of [...nodes].sort((a, b) => a.id - b.id)) process.stdout.write(`${String(n.id).padStart(3)}  ${{ term: "έλλειψη", io: "παραλληλόγραμμο", proc: "ορθογώνιο", cond: "ρόμβος" }[n.k].padEnd(16)}${n.full}${opt.blank.includes(n.id) ? "   [κενό " + (opt.blank.indexOf(n.id) + 1) + "]" : ""}\n`);
process.stdout.write(`\nΓράφτηκαν: ${path.basename(opt.out)}.svg, ${path.basename(opt.out)}.tex\n`);
if (problems.length) fail("Η διάταξη θέλει διόρθωση: " + [...new Set(problems)].join(". "));
