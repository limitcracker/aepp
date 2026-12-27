#!/usr/bin/env node
"use strict";
/*
 * Έλεγχος διαγράμματος TikZ γραμμένου με το χέρι, με τους κανόνες του references/diagrammata.md.
 *
 *   node tikz-check.cjs diagramma.tex      (ή αρχείο .md με μπλοκ ```latex)
 *
 * Δεν χρειάζεται LaTeX: τα μεγέθη υπολογίζονται κατά προσέγγιση από το στιλ και το κείμενο.
 * Όσα δεν μπορεί να διαβάσει τα αναφέρει ως «δεν ελέγχθηκε».
 * Κωδικοί εξόδου: 0 σωστό, 1 βρέθηκαν λάθη ή έμεινε κάτι χωρίς έλεγχο, 2 λάθος χρήση ή τίποτα προς έλεγχο.
 */
const fs = require("fs"), path = require("path");
const { tw } = require("./lib/metrics.cjs");

const TIP = 0.25;   // μήκος αιχμής
const MIN = 0.55;   // ελάχιστο βέλος μαζί με την αιχμή, με ανοχή για την προσέγγιση των μεγεθών
const E = 0.05, PT = 1 / 28.45;
const file = process.argv[2];
if (!file || !fs.existsSync(file)) { process.stdout.write("Χρήση: node tikz-check.cjs diagramma.tex\n"); process.exit(2); }

/* ---------- Ανάγνωση ---------- */
// Επιστρέφει τη θέση μετά το κλείσιμο της αγκύλης που ανοίγει στη θέση i.
function close(s, i) {
  const o = s[i], c = { "{": "}", "[": "]", "(": ")" }[o]; let d = 0, b = 0;
  for (; i < s.length; i++) {
    if (s[i] === "\\") { i++; continue; }
    if (o !== "{" && s[i] === "{") b++; else if (o !== "{" && s[i] === "}") b--;
    else if (!b && s[i] === o) d++; else if (!b && s[i] === c && !--d) return i + 1;
  }
  throw new Error("δεν κλείνει " + o);
}
function options(s) { // χωρισμός με κόμμα έξω από αγκύλες
  const out = []; let cur = "", d = 0;
  for (const c of s) { if ("{[(".includes(c)) d++; if ("}])".includes(c)) d--; if (c === "," && !d) { out.push(cur.trim()); cur = ""; } else cur += c; }
  return [...out, cur.trim()].filter(Boolean);
}
const cm = (v) => { const m = String(v).trim().match(/^(-?[\d.]+)\s*(cm|mm|pt)?$/); return m ? m[1] * ({ mm: 0.1, pt: PT }[m[2]] || 1) : NaN; };
const uncomment = (s) => s.replace(/(^|[^\\])%.*$/gm, "$1");

function readStyles(s, st) {
  const re = /([\w ]+?)\/\.(append )?style\s*=\s*\{/g; let m;
  while ((m = re.exec(s))) {
    const a = re.lastIndex - 1, name = m[1].trim(), body = options(s.slice(a + 1, close(s, a) - 1));
    if (name === "aepp") { st.aepp = [...(st.aepp || []), ...body.filter((o) => /^node distance/.test(o))]; continue; } // συνεχίζει μέσα στο aepp για τα line, arr
    st[name] = m[2] ? [...(st[name] || []), ...body] : body;
    re.lastIndex = close(s, a);
  }
  return st;
}
const flat = (opts, st) => opts.flatMap((o) => (st[o] ? flat(st[o], { ...st, [o]: null }) : [o]));
const get = (o, k) => { const v = o.filter((x) => x.startsWith(k + "=") || x.startsWith(k + " =")); return v.length ? v[v.length - 1].split("=").slice(1).join("=").trim() : undefined; };

/* ---------- Κείμενο ---------- */
const SYM = { leftarrow: "←", gets: "←", ge: "≥", geq: "≥", le: "≤", leq: "≤", ne: "≠", neq: "≠", times: "*", cdot: "." };
const plain = (s) => s.replace(/\\textquotesingle\s*(?:\{\})?/g, "'").replace(/\\textquotedbl\s*(?:\{\})?/g, '"').replace(/\\(?:mathrm|text|textbf|mathbf)\s*\{([^}]*)\}/g, "$1").replace(/\\([a-zA-Z]+)\s*/g, (_, c) => (SYM[c] ? ` ${SYM[c]} ` : "")).replace(/\\ /g, " ").replace(/\\(.)/g, "$1").replace(/[${}]/g, "").replace(/\s+/g, " ").trim();
const rows = (s) => s.split(/\\\\(?:\[[^\]]*\])?/).map(plain);

const DOTS = 0.18; // πλάτος του κειμένου στα ακριανά κελιά ενός κόμβου λίστας
const HS = /\\hspace\*?\s*\{([^{}]*)\}/g;
const cell = (t) => t.split(/\\nodepart\s*\{two\}/).pop().split(/\\nodepart/)[0]; // το μεσαίο κελί
const MB = /\\makebox\s*\[([^\]]*)\]\s*(?:\[(\w)\])?\s*\{((?:[^{}]|\{[^{}]*\})*)\}/; // η τιμή σε κουτί σταθερού πλάτους
const cellText = (t) => plain(cell(t).replace(HS, "").replace(MB, "$3")), hs = (t) => [...t.matchAll(HS)].reduce((a, m) => a + (cm(m[1]) || 0), 0);
function sized(kind, opts, text) {
  if (kind === "dnode") { const p = 2 * (cm(get(opts, "inner xsep")) || 0.106), side = DOTS + p, mb = cell(text).match(MB), mid = (mb ? cm(mb[1]) || 0 : tw(cellText(text))) + hs(cell(text)) + p; return { w: 2 * side + mid, h: Math.max(0.49, cm(get(opts, "minimum height")) || 0), side }; }
  const r = rows(text), sep = cm(get(opts, "inner sep")) || 0.106, sx = cm(get(opts, "inner xsep")) || sep, sy = cm(get(opts, "inner ysep")) || sep;
  if (r.length > 1 && !r[r.length - 1]) r.pop(); // το κενό μετά το τελευταίο \\\\
  const extra = [...text.matchAll(/\\\\\[([^\]]*)\]/g)].reduce((a, m) => a + (cm(m[1]) || 0), 0), wide = cm(get(opts, "text width"));
  // Με text width το κείμενο αναδιπλώνεται στα κενά. Τα απλά γράμματα είναι πιο στενά από τα έντονα.
  const slim = /^(?!.*bf)/.test(get(opts, "font") || "bf"), raw = text.split(/\\\\(?:\[[^\]]*\])?/), thin = (i) => (slim && !/\\textbf|\\bfseries/.test(raw[i]) ? 0.9 : 1);
  const n = !wide ? r.length : r.reduce((a, t, i) => { let k = 1, x = 0; for (const v of t.split(" ")) { const l = tw(v) * thin(i); if (x && x + 0.1 + l > wide) { k++; x = l; } else x += (x ? 0.1 : 0) + l; } return a + k; }, 0);
  const w = (text.trim() ? (wide || Math.max(...r.map(tw))) : 0) + 2 * sx, h = (text.trim() ? 0.28 + (n - 1) * 0.42 + extra : 0) + 2 * sy;
  const mw = cm(get(opts, "minimum width")) || cm(get(opts, "minimum size")) || 0, mh = cm(get(opts, "minimum height")) || cm(get(opts, "minimum size")) || 0;
  if (kind === "cond") { const a = +(get(opts, "aspect") || 1), H = Math.max(w / a + h, mh, mw / a); return { w: a * H, h: H }; }
  if (kind === "term") return { w: Math.max(w * Math.SQRT2, mw), h: Math.max(h * Math.SQRT2, mh) };
  if (kind === "circle") { const d = Math.max(Math.hypot(w, h), mw, mh); return { w: d, h: d }; }
  const H = Math.max(h, mh);
  if (kind === "io") {
    // Χωρίς trapezium stretches το TikZ μεγαλώνει αναλογικά πλάτος και ύψος.
    const k = !/^$|=\s*false$/.test(opts.filter((o) => /^trapezium stretches\s*(=|$)/.test(o)).pop() || ""), base = w + 0.728 * h;
    return { w: k ? Math.max(w + 0.728 * H, mw) : Math.max(base * Math.max(1, mh / h), mw), h: k ? H : Math.max(h * Math.max(1, mw / base), H) };
  }
  return { w: Math.max(w, mw), h: H };
}

/* ---------- Έλεγχος ενός tikzpicture ---------- */
function check(src, base) {
  const bad = new Set(), skipped = new Set(), wideIo = [];
  const st = { ...base }, nodes = {}, shapes = [], labels = [], arrows = [], lines = [], seps = [], dots = []; let nullWord = false;
  let i = src.match(/^\s*/)[0].length, pic = "";
  if (src[i] === "[") { const e = close(src, i); pic = src.slice(i + 1, e - 1); readStyles(pic, st); i = e; }

  // node distance: από το aepp ή από τις επιλογές του διαγράμματος, «ύψος and πλάτος» ή μία τιμή.
  const nd = String(get(options(pic).flatMap((o) => (o === "aepp" ? st.aepp || [] : [o])), "node distance") || "1cm and 1.8cm").split(/\s+and\s+/), DV = cm(nd[0]), DH = cm(nd[1] || nd[0]);
  const half = (n, dx, dy) => { // από το κέντρο ως το περίγραμμα, προς την κατεύθυνση (dx, dy)
    const l = Math.hypot(dx, dy) || 1, a = Math.abs(dx / l), b = Math.abs(dy / l), W = n.w / 2, H = n.h / 2;
    if (n.k === "cond") return 1 / (a / W + b / H);
    if (n.k === "circle" || n.k === "term") return 1 / Math.hypot(a / W, b / H);
    return Math.min(a ? W / a : Infinity, b ? H / b : Infinity);
  };
  const owner = new Map(); // κουτί κλάσης → τίτλος, για να ονομάζουν τα μηνύματα την κλάση
  const name = (p) => (p.n ? `«${(owner.get(p.n) || p.n).t}»` : `(${+p.x.toFixed(2)}, ${+p.y.toFixed(2)})`);
  const nice = (v) => Math.max(0, v).toFixed(2).replace(".", ",");
  const DIR = { north: [0, 1], south: [0, -1], east: [1, 0], west: [-1, 0] };
  function point(t) { // {x, y, n, side} ή null
    t = t.trim(); let m;
    if ((m = t.match(/^\[([^\]]*)\]\s*(.+)$/s))) { const a = point(m[2]), o = options(m[1]); if (!a || o.some((x) => !/^[xy]shift\s*=/.test(x))) return null; return { x: a.x + (cm(get(o, "xshift") || 0)), y: a.y + (cm(get(o, "yshift") || 0)) }; }
    if ((m = t.match(/^(.+?)\s*(\|-|-\|)\s*(.+)$/))) { const a = point(m[1]), b = point(m[3]); return a && b && (m[2] === "|-" ? { x: a.x, y: b.y } : { x: b.x, y: a.y }); }
    if ((m = t.match(/^(-?[\d.]+(?:cm)?)\s*,\s*(-?[\d.]+(?:cm)?)$/))) return { x: cm(m[1]), y: cm(m[2]) };
    // Σημείο πάνω σε ευθεία: $(α)!0.68!(β)$
    if ((m = t.match(/^\$\s*\(([^()]*)\)\s*!\s*(-?[\d.]+)\s*!\s*\(([^()]*)\)\s*\$$/))) { const a = point(m[1]), b = point(m[3]); return a && b && { ...a, x: a.x + (b.x - a.x) * m[2], y: a.y + (b.y - a.y) * m[2] }; }
    if ((m = t.match(/^\$\s*\(([^()]*)\)\s*\+\s*\(\s*([^(),]*),([^(),]*)\)\s*\$$/))) { const a = point(m[1]), x = cm(m[2]), y = cm(m[3]); if (!a || isNaN(x + y)) return null; const q = { x: a.x + x, y: a.y + y }, n = a.n, mid = a.part && n.x + { one: -1, two: 0, three: 1 }[a.part] * (n.w - n.side) / 2;
      return a.part && a.part !== "two" && Math.abs(q.x - mid) < n.side / 2 && Math.abs(q.y - n.y) < n.h / 2 ? { ...a, ...q } : q; }
    // Κελί κόμβου λίστας: a.one north, a.three south κ.λπ.
    if ((m = t.match(/^(.+)\.(one|two|three)(?: (north|south))?$/))) {
      const n = nodes[m[1].trim()]; if (!n || n.k !== "dnode") return null;
      return { x: n.x + { one: -1, two: 0, three: 1 }[m[2]] * (n.w - n.side) / 2, y: n.y + ({ north: 1, south: -1 }[m[3]] || 0) * n.h / 2, n, part: m[2], side: "" };
    }
    const [, name, side] = t.match(/^(.*?)(?:\.((?:north|south)(?: (?:east|west))?|east|west|center))?$/), n = nodes[name.trim()];
    if (!n) return null;
    if (!n.w) return n.part ? { x: n.x, y: n.y, n: n.n, part: n.part, side: "" } : { x: n.x, y: n.y };
    if (side === "center") return { x: n.x, y: n.y, n, side };
    if (/ /.test(side || "")) return n.k === "io" || n.k === "cond" ? null : { x: n.x + (/east/.test(side) ? n.w : -n.w) / 2, y: n.y + (/north/.test(side) ? n.h : -n.h) / 2, n, side };
    if (!DIR[side]) return { x: n.x, y: n.y, n, auto: true };
    const [dx, dy] = DIR[side], slant = n.k === "io" ? 0.182 * n.h : 0;
    return { x: n.x + dx * (n.w / 2 - slant), y: n.y + (dy * n.h) / 2, n, side };
  }
  // Θέση κόμβου: at (x, y) ή below=1cm of a.
  function relative(opts, sz) {
    for (const o of opts) {
      const m = o.match(/^(below|above|left|right)(?:\s*=\s*([\d.]+\s*(?:cm|mm|pt))?\s*of\s+([^\s]+))$/); if (!m) continue;
      const a = nodes[m[3]]; if (!a) return null;
      if (!m[2] && (isNaN(DV) || isNaN(DH))) return null;
      const v = m[1] === "below" || m[1] === "above", d = m[2] ? cm(m[2]) : v ? DV : DH, s = m[1] === "below" || m[1] === "left" ? -1 : 1;
      return v ? { x: a.x, y: a.y + s * (((a.h || 0) + sz.h) / 2 + d) } : { x: a.x + s * (((a.w || 0) + sz.w) / 2 + d), y: a.y };
    }
    return null;
  }
  const box = (x, y, t, small) => { const r = rows(t), w = Math.max(...r.map(tw)) * (small ? 0.89 : 1), h = 0.22 + (r.length - 1) * 0.42; return { t: r.join(" "), x0: x - w / 2, x1: x + w / 2, y0: y - h / 2, y1: y + h / 2 }; };

  function node(s) { // το κομμάτι μετά το \node
    let p = 0, name = "", at = null, o = [], text = null;
    while (p < s.length) {
      const c = s[p];
      if (/\s/.test(c)) p++;
      else if (c === "[") { const e = close(s, p); o.push(...options(s.slice(p + 1, e - 1))); p = e; }
      else if (c === "(") { const e = close(s, p); name = s.slice(p + 1, e - 1).trim(); p = e; }
      else if (s.startsWith("at", p)) { p = s.indexOf("(", p); const e = close(s, p); at = point(s.slice(p + 1, e - 1)); if (!at) throw new Error("θέση"); p = e; }
      else if (c === "{") { const e = close(s, p); text = s.slice(p + 1, e - 1); p = e; }
      else throw new Error("μορφή");
    }
    const f = flat(o, st), k = ["term", "proc", "io", "cond", "dnode"].find((x) => o.includes(x)) || (f.includes("circle") ? "circle" : f.includes("diamond") ? "cond" : f.includes("trapezium") ? "io" : f.includes("ellipse") ? "term" : f.some((x) => /^(rectangle|draw)\b/.test(x)) ? "proc" : null);
    // Η \ClassBox πλαταίνει και τα τρία κουτιά όταν μια ιδιότητα ή μέθοδος δεν χωρά.
    const need = cm(get(f, "clsNeed")); if (need > cm(get(f, "minimum width"))) f.push(`minimum width=${need}cm`, `text width=${need - 0.6}cm`);
    // Τελεία NULL: nullDot, ή γεμάτος κύκλος χωρίς όνομα μέσα σε κόμβο λίστας. Κάθε άλλος κύκλος είναι κορυφή.
    const dot = f.includes("circle") && f.includes("fill=black") || o.includes("nullDot"), home = dot && at && shapes.find((n) => n.k === "dnode" && Math.abs(at.x - n.x) < n.w / 2 && Math.abs(at.y - n.y) < n.h / 2);
    if (home) { if (name) nodes[name] = { x: at.x, y: at.y, dot: home }; dots.push({ n: home, x: at.x, part: Math.abs(at.x - home.x) < home.w / 2 - home.side ? "two" : at.x < home.x ? "one" : "three", y: at.y }); return; }
    if (o.includes("nullDot")) return;
    if (k === "dnode") text = text || "";
    const sz = f.includes("coordinate") ? { w: 0, h: 0 } : sized(k, f, text || ""), pos = at || relative(o, sz) || (o.some((x) => /\bof\b/.test(x)) ? null : { x: 0, y: 0 });
    if (!pos) throw new Error("θέση");
    for (const x of f) { const m = x.match(/^([xy])shift\s*=\s*(.+)$/); if (!m) continue; const v = cm(m[2]); if (isNaN(v)) throw new Error("μετατόπιση"); pos[m[1]] += v; }
    if (f.includes("coordinate")) { if (name) nodes[name] = { x: pos.x, y: pos.y }; return; }
    const n = { ...sz, k, x: pos.x, y: pos.y, t: (k === "dnode" ? cellText(text) : rows(text || "").join(" ").trim()) || name, rows: rows(text || ""), box: k === "dnode" ? cell(text).match(MB) : null, val: k === "dnode" ? cellText(text) : "", around: k === "dnode" && cell(text).replace(MB, "").replace(/\\(?:bfseries|mdseries|itshape|normalsize|small|footnotesize)\b|[{}\s]/g, "") !== "", // κάτι δίπλα στο κουτί μετακινεί την τιμή
      typed: k === "dnode" && /[·•∙]|\\cdot|\\bullet/.test(text.replace(cell(text), "")), left: f.includes("align=left"), drawn: f.filter((x) => /^draw\b/.test(x) && !/^draw opacity/.test(x)).some((x, i, l) => i === l.length - 1 && !/none/.test(x)), wide: cm(get(f, "text width")) || 0, thin: /^(?!.*bf)/.test(get(f, "font") || "bf") ? 0.9 : 1 };
    const an = k ? get(f, "anchor") || "" : "";
    if (/north/.test(an)) n.y -= n.h / 2; if (/south/.test(an)) n.y += n.h / 2; if (/west/.test(an)) n.x += n.w / 2; if (/east/.test(an)) n.x -= n.w / 2;
    if (name) nodes[name] = n;
    if (k) shapes.push(n); else if ((text || "").trim()) {
      const b = box(n.x, n.y, text, f.some((x) => /footnotesize/.test(x))), an = get(f, "anchor") || "";
      const mx = /west/.test(an) ? (b.x1 - b.x0) / 2 : /east/.test(an) ? (b.x0 - b.x1) / 2 : 0, my = /base|south/.test(an) ? (b.y1 - b.y0) / 2 : /north/.test(an) ? (b.y0 - b.y1) / 2 : 0;
      labels.push({ ...b, glab: o.includes("glab"), free: true, x0: b.x0 + mx, x1: b.x1 + mx, y0: b.y0 + my, y1: b.y1 + my });
    }
    if (k === "io" && n.rows.filter(Boolean).length > 1) n.single = sized(k, f, n.t).w; // πλάτος αν έμενε σε μία γραμμή
    // Χωρίς trapezium stretches το σχήμα πλαταίνει για να φτάσει το minimum height, και πέφτει πάνω στις διπλανές γραμμές.
    if (k === "io" && n.w - sized(k, [...f, "trapezium stretches=true"], text || "").w > 0.5) wideIo.push(n.t);
  }
  const fromNull = (n) => bad.add(`από την τελεία NULL του «${n.t}» ξεκινά γραμμή. Σβήσε την: το NULL είναι μόνο η τελεία μέσα στο κελί`);
  function draw(s) { // το κομμάτι μετά το \draw
    let p = 0, o = [], pts = [], op = null, wait = [], rel = false;
    for (const m of s.replace(/\$[^$]*\$/g, "").matchAll(/\(\s*([^().,$]+?)\s*(?:\.[\w ]+)?\)/g)) if ((nodes[m[1]] || {}).dot) fromNull(nodes[m[1]].dot);
    const label = (l, a, b) => {
      const f = flat(l.o, st); let q = cm(get(f, "pos")); const near = f.lastIndexOf("midway"), at = f.findIndex((x) => x.startsWith("pos"));
      if (isNaN(q) || near > at) q = 0.5;
      const x = a.x + (b.x - a.x) * q, y = a.y + (b.y - a.y) * q, bx = box(x, y, l.t, f.some((v) => /footnotesize/.test(v)));
      const sep = isNaN(cm(get(f, "inner sep"))) ? 0.1 : cm(get(f, "inner sep")), w = bx.x1 - bx.x0, h = bx.y1 - bx.y0;
      const side = f.filter((v) => /^(above|below|left|right)\b/.test(v)).pop() || "", d = sep + (cm(side.split("=")[1]) || 0);
      const both = side.match(/^(above|below) (left|right)/), [d1, d2] = (side.split("=")[1] || "").split(/\s+and\s+/).map((v) => cm(v) || 0);
      const mv = both ? [(both[2] === "left" ? -1 : 1) * (sep + (d2 || d1 || 0) + w / 2), (both[1] === "above" ? 1 : -1) * (sep + (d1 || 0) + h / 2)] : side.startsWith("above") ? [0, d + h / 2] : side.startsWith("below") ? [0, -d - h / 2] : side.startsWith("left") ? [-d - w / 2, 0] : side.startsWith("right") ? [d + w / 2, 0] : [0, 0];
      mv[0] += cm(get(f, "xshift")) || 0; mv[1] += cm(get(f, "yshift")) || 0;
      labels.push({ ...bx, on: s, pad: f.some((v) => /^fill\b/.test(v)) ? sep : 0, x0: bx.x0 + mv[0], x1: bx.x1 + mv[0], y0: bx.y0 + mv[1], y1: bx.y1 + mv[1] });
    };
    const flush = () => { if (pts.length > 1) for (const l of wait) label(l, pts[pts.length - 2], pts[pts.length - 1]); if (pts.length > 1) wait = []; };
    while (p < s.length) {
      const c = s[p];
      if (/\s/.test(c)) p++;
      else if (c === "[") { const e = close(s, p); o.push(...options(s.slice(p + 1, e - 1))); p = e; }
      else if (s.startsWith("--", p)) { flush(); op = "--"; p += 2; }
      else if (s.startsWith("|-", p) || s.startsWith("-|", p)) { flush(); op = s.slice(p, p + 2); p += 2; }
      else if (/^\+\+\s*\(/.test(s.slice(p))) { rel = true; p = s.indexOf("(", p); }
      else if (c === "(") {
        const a = pts[pts.length - 1], e = close(s, p); let q = point(s.slice(p + 1, e - 1)); if (!q || (rel && !a)) throw new Error("σημείο"); p = e;
        if (rel) { q = { x: a.x + q.x, y: a.y + q.y }; rel = false; }
        if (a && op === "|-") pts.push({ x: a.x, y: q.y }); if (a && op === "-|") pts.push({ x: q.x, y: a.y });
        pts.push(q); if (wait.length) flush();
      } else if (/^coordinate\s*\([^()]+\)/.test(s.slice(p)) && pts.length) { // όνομα στο τελευταίο σημείο
        const m = s.slice(p).match(/^coordinate\s*\(([^()]+)\)/), q = pts[pts.length - 1]; nodes[m[1].trim()] = { x: q.x, y: q.y }; p += m[0].length;
      } else if (s.startsWith("node", p)) {
        p += 4; const l = { o: [], t: "" };
        while (p < s.length && !l.t) { if (/\s/.test(s[p])) p++; else if (s[p] === "[") { const e = close(s, p); l.o.push(...options(s.slice(p + 1, e - 1))); p = e; } else if (s[p] === "{") { const e = close(s, p); l.t = s.slice(p + 1, e - 1) || " "; p = e; } else throw new Error("ετικέτα"); }
        if (l.t.trim()) wait.push(l);
        // node μετά το σημείο: ανήκει στο τμήμα που μόλις τελείωσε. Πριν από αυτό: στο επόμενο.
        if (/\)\s*(node\b[^;]*)?$/.test(s.slice(0, s.lastIndexOf("node", p)))) flush();
      } else throw new Error("διαδρομή");
    }
    flush();
    if (pts.length < 2) return;
    // Άκρα χωρίς πλευρά (π.χ. (a) -- (b)): ξεκινούν από το περίγραμμα.
    const trim = (a, b) => { if (!a.auto) return a; const d = half(a.n, b.x - a.x, b.y - a.y), l = Math.hypot(b.x - a.x, b.y - a.y) || 1, dx = (b.x - a.x) / l, dy = (b.y - a.y) / l; return { x: a.x + dx * d, y: a.y + dy * d, n: a.n, side: Math.abs(dx) < 0.02 ? (dy > 0 ? "north" : "south") : Math.abs(dy) < 0.02 ? (dx > 0 ? "east" : "west") : "" }; };
    const L = pts.length - 1, first = trim(pts[0], pts[1]), last = trim(pts[L], pts[L - 1]);
    pts[0] = first; pts[L] = last;
    const stub = L > 1 && Math.hypot(last.x - pts[L - 1].x, last.y - pts[L - 1].y) < 0.02; // το τελευταίο τμήμα δεν έχει μήκος
    pts = pts.filter((q, j) => !j || Math.hypot(q.x - pts[j - 1].x, q.y - pts[j - 1].y) > 1e-6);
    const f = flat(o, st), ptr = o.includes("ptrArr"), arrow = ptr || o.includes("arr") || f.some((x) => /^-?>|->|-\{/.test(x));
    // Μεγάλη λευκή αιχμή: ανοιχτό τρίγωνο τουλάχιστον 10pt. Κρατάμε το μήκος του, για να μετρηθεί η γραμμή που φαίνεται.
    const tri = f.map((x) => (x.match(/-\{\s*Triangle\s*\[([^\]]*)\]/) || [])[1]).filter(Boolean).pop(), size = tri ? ["length", "width"].map((k) => (cm(get(options(tri), k)) || 0) * (+get(options(tri), "scale") || 1)) : [0, 0];
    const white = !!tri && options(tri).includes("open") && Math.min(...size) > 9.9 * PT, tip = tri ? size[0] || TIP : TIP;
    if (pts.length < 2) { if (arrow) bad.add(`ένα βέλος στο ${name(first)} δεν έχει καθόλου γραμμή. Απομάκρυνε τα σχήματα`); return; }
    if (!arrow && pts.length === 2 && Math.abs(pts[0].y - pts[1].y) < E) { // ίσως χώρισμα μέσα σε κλάση: κρίνεται όταν βρεθούν οι κλάσεις
      const x0 = Math.min(pts[0].x, pts[1].x), x1 = Math.max(pts[0].x, pts[1].x), n = shapes.find((b) => b.k === "proc" && Math.abs(pts[0].y - b.y) < b.h / 2 - E && x0 > b.x - b.w / 2 - 0.1 && x1 < b.x + b.w / 2 + 0.1);
      if (n) { seps.push({ pts, n }); return; }
    }
    if (arrow && stub) bad.add(`το βέλος ${name(first)} → ${name(last)} γράφει το τελευταίο σημείο δύο φορές, και η αιχμή του δείχνει σε λάθος κατεύθυνση. Σβήσε το δεύτερο, συνήθως ένα (α |- x, y) στο τέλος`);
    (arrow ? arrows : lines).push({ src: s, pts, ptr, white, tip, dash: f.some((x) => /dashed$/.test(x)) });
    if (ptr) pointer(pts);
  }
  // Δείκτης διπλά συνδεδεμένης λίστας: ξεκινά μέσα από το κελί του και καταλήγει στην απέναντι πλευρά.
  function pointer(pts) {
    const a = pts[0], z = pts[pts.length - 1];
    const own = a.n && a.n.k === "dnode" ? a.n : null, to = shapes.find((n) => n.k === "dnode" && n !== own && Math.abs(Math.abs(z.x - n.x) - n.w / 2) < 0.12 && Math.abs(z.y - n.y) < n.h / 2 + E);
    if (!own || !a.part || a.part === "two") { bad.add(`ο δείκτης από ${name(a)} δεν ξεκινά μέσα από ακριανό κελί (one για prev, three για next)`); return; }
    if (!to) { bad.add(`ο δείκτης από «${own.t}» δεν καταλήγει στην πλευρά κάποιου κόμβου`); return; }
    const next = a.part === "three", who = `${next ? "next" : "prev"} «${own.t}» → «${to.t}»`;
    if (next !== to.x > own.x) bad.add(`το ${who} ξεκινά από λάθος κελί`);
    if (next ? z.x > to.x : z.x < to.x) bad.add(`το ${who} δεν μπαίνει από την απέναντι πλευρά`);
    const l = own.x < to.x ? own : to, q = l === own ? to : own, gap = q.x - q.w / 2 - l.x - l.w / 2, dy = Math.abs(own.y - to.y), level = dy < 0.07;
    if (gap < (level ? 0.95 : 1.65)) bad.add(`οι κόμβοι «${l.t}» και «${q.t}» απέχουν ${nice(gap)} cm. Άφησε τουλάχιστον ${level ? "1" : "1,7"} cm κενό για τους δείκτες`);
    if (!level && dy < 0.8 - 1e-6) bad.add(`οι κόμβοι «${l.t}» και «${q.t}» έχουν μικρή διαφορά ύψους. Βάλε τους στο ίδιο ύψος ή με διαφορά 0,8 cm και πάνω`);
    own[a.part] = true; // από αυτό το κελί ξεκινά δείκτης
    const from = (a.y - own.y) / own.h + 0.5, want = next ? 0.7 : 0.3, end = z.y - to.y, off = next ? 0.2 : -0.15;
    if (Math.abs(from - want) > 0.08) bad.add(`το ${who} ξεκινά σε λάθος ύψος του κελιού (${from.toFixed(2)}). Μέτρα από το south: !${want}!`);
    if (!level && Math.abs(end - off) > 0.06) bad.add(`το ${who} πρέπει να καταλήγει ${next ? "0,2 cm πάνω" : "0,15 cm κάτω"} από τη μέση του «${to.t}»`);
    if (level && pts.some((p) => Math.abs(p.y - a.y) > 0.02)) bad.add(`το ${who} ενώνει κόμβους στο ίδιο ύψος. Σχεδίασέ το ως μία ευθεία, στο ύψος που ξεκινά`);
    a.x = own.x + (next ? 1 : -1) * own.w / 2; // από εδώ και πέρα μετρά μόνο το έξω μέρος
  }
  function listLink(p, q) {
    const a = nodes[p], b = nodes[q]; if (!a || !b || a.k !== "dnode" || b.k !== "dnode") throw new Error("κόμβος λίστας");
    const mid = (a.x + a.w / 2 + b.x - b.w / 2) / 2, d = b.y < a.y ? 0.3 : -0.3, level = Math.abs(a.y - b.y) < 0.07;
    const path = (u, v, part, t, lane, end) => { const s = part === "three" ? 1 : -1, y = u.y + (t - 0.5) * u.h, w = level ? y : v.y + end, X = v.x - (s * v.w) / 2;
      const P = [{ x: u.x + (s * (u.w - u.side)) / 2, y, n: u, part }, { x: lane, y }, { x: lane, y: w }, { x: X, y: w }].filter((c, j, A) => !level || j === 0 || j === A.length - 1);
      arrows.push({ pts: P, ptr: true }); pointer(P); };
    path(a, b, "three", 0.7, mid + d, 0.2); path(b, a, "one", 0.3, mid - d, -0.15);
  }

  // Εντολές ως το ; έξω από αγκύλες.
  while (i < src.length) {
    if (/\s/.test(src[i])) { i++; continue; }
    let e = i; while (e < src.length && src[e] !== ";") e = "{[".includes(src[e]) ? close(src, e) : e + (src[e] === "\\" ? 2 : 1);
    const cmd = src.slice(i, e).trim(); i = e + 1; if (!cmd) continue;
    if (/^\\(node|draw)\b/.test(cmd) && /\{[\s$]*(?:\\[a-z]+[\s{$]*)*NULL[\s}$]*\}/.test(cmd)) nullWord = true;
    try {
      let m;
      if ((m = cmd.match(/^\\node\b/))) node(cmd.slice(5));
      else if ((m = cmd.match(/^\\coordinate\s*\(([^)]*)\)\s*at\s*\((.*)\)$/s))) { const q = point(m[2]); if (!q) throw new Error("θέση"); nodes[m[1].trim()] = q.part ? { x: q.x, y: q.y, n: q.n, part: q.part } : { x: q.x, y: q.y }; }
      else if (/^\\draw\b/.test(cmd)) draw(cmd.slice(5));
      else if ((m = cmd.match(/^\\ListLink\s*\{([^{}]*)\}\s*\{([^{}]*)\}$/))) listLink(m[1].trim(), m[2].trim());
      else if ((m = cmd.match(/^\\ListEnds\s*\{([^{}]*)\}\s*\{([^{}]*)\}$/))) { for (const [q, part] of [[m[1], "one"], [m[2], "three"]]) { const n = nodes[q.trim()]; if (!n || n.k !== "dnode") throw new Error("κόμβος λίστας"); dots.push({ n, part, x: n.x + ((part === "three" ? 1 : -1) * (n.w - n.side)) / 2, y: n.y + (part === "three" ? 0.2 : -0.2) * n.h }); } }
      else throw new Error("εντολή");
    } catch (x) { skipped.add(cmd.replace(/\s+/g, " ").slice(0, 90)); }
  }

  /* Κανόνες */
  // Το κείμενο του io σπάει μόνο σε παράλληλους κλάδους, όταν σε μία γραμμή κάποιο σχήμα θα έπεφτε πάνω σε διπλανό ή θα έβγαινε πολύ μακρύ, ή όταν θα έπεφτε πάνω σε γραμμή. Τότε σπάνε όλα της ίδιας επιλογής.
  const broken = shapes.filter((n) => n.single);
  if (broken.length) {
    const all = [...arrows, ...lines], lineSet = new Set(lines), end = (a) => a.pts[a.pts.length - 1];
    const of = (p) => p.n || shapes.find((n) => Math.abs(p.x - n.x) < n.w / 2 + 0.1 && Math.abs(p.y - n.y) < n.h / 2 + 0.1);
    const onPath = (p, a) => a.pts.slice(1).some((v, i) => { const u = a.pts[i], l = Math.hypot(v.x - u.x, v.y - u.y) || 1, t = ((p.x - u.x) * (v.x - u.x) + (p.y - u.y) * (v.y - u.y)) / l; return t > -E && t < l + E && Math.abs((p.x - u.x) * (v.y - u.y) - (p.y - u.y) * (v.x - u.x)) / l < E; });
    // Επόμενα σχήματα κάθε σχήματος: down πιο χαμηλά, up επιστροφή βρόχου.
    const next = new Map(shapes.map((n) => {
      const down = new Set(), up = new Set(), seen = new Set(), todo = all.filter((a) => of(a.pts[0]) === n);
      while (todo.length) {
        const a = todo.pop(); if (seen.has(a)) continue; seen.add(a);
        const z = end(a), v = of(z); if (v) { (v.y < n.y - E ? down : up).add(v); continue; }
        todo.push(...all.filter((b) => b !== a && !seen.has(b) && (onPath(z, b) || (lineSet.has(a) && !of(b.pts[0]) && onPath(b.pts[0], a)))));
      }
      return [n, { down, up }];
    }));
    const reach = new Map(); // ό,τι ακολουθεί το σχήμα, μαζί με το ίδιο
    for (const n of [...shapes].sort((a, b) => a.y - b.y)) reach.set(n, new Set([n, ...[...next.get(n).down].flatMap((v) => [...(reach.get(v) || [])])]));
    // Οι δύο κλάδοι κάθε επιλογής. Συνθήκη όπου γυρίζει μόνο ο ένας κλάδος είναι βρόχος, όχι επιλογή.
    const forks = shapes.filter((c) => c.k === "cond").flatMap((c) => {
      const [u, v] = [...next.get(c).down].map((x) => reach.get(x)); if (!v) return [];
      const back = (r) => [...r].some((x) => next.get(x).up.has(c));
      return back(u) === back(v) ? [[u, v]] : [];
    });
    const par = (a, b) => Math.abs(a.x - b.x) > 0.5 && forks.some(([u, v]) => (u.has(a) && !v.has(a) && v.has(b) && !u.has(b)) || (v.has(a) && !u.has(a) && u.has(b) && !v.has(b)));
    const wide1 = (n) => n.single || n.w, hits = (a, b) => b !== a && Math.abs(a.x - b.x) > 0.5 && Math.abs(a.y - b.y) < (a.h + b.h) / 2 && Math.abs(a.x - b.x) < (a.single + wide1(b)) / 2 + 0.5;
    // Γραμμή που σε μία γραμμή κειμένου θα περνούσε πάνω ή ξυστά (0,5 cm) από το σχήμα, π.χ. επιστροφή βρόχου.
    const lane = (n) => all.some((a) => a.pts.slice(1).some((v, i) => { const u = a.pts[i], d = Math.abs(u.x - n.x); return of(u) !== n && of(v) !== n && Math.abs(u.x - v.x) < E && d > n.w / 2 && d < n.single / 2 + 0.5 && Math.min(u.y, v.y) < n.y + n.h / 2 && Math.max(u.y, v.y) > n.y - n.h / 2; }));
    const need = broken.filter((a) => lane(a) || shapes.some((b) => hits(a, b) || (b.k === "io" && a.single > 4.5 && par(a, b))));
    for (const n of broken) if (!need.some((a) => a === n || par(a, n) || shapes.some((b) => par(a, b) && par(n, b)))) bad.add(`το κείμενο «${n.t}» σπάει σε γραμμές χωρίς λόγο. Στο παραλληλόγραμμο μένει σε μία, εκτός αν πέφτει πάνω σε διπλανό σχήμα ή γραμμή`);
  }
  if (wideIo.length) bad.add(`το παραλληλόγραμμο ${wideIo.map((t) => `«${t}»`).join(", ")} βγαίνει πολύ πιο πλατύ από το κείμενο. Πρόσθεσε trapezium stretches=true στο στιλ io, ή πάρε το στιλ από το aepp-flow.sty`);
  // Τελείες στις λίστες: μόνη της είναι NULL, αλλιώς ανήκει στον δείκτη που ξεκινά από το κελί.
  for (const d of dots) {
    if (d.part === "two") { bad.add(`μια τελεία NULL πέφτει στο κείμενο του «${d.n.t}». Βάλε την στο ακριανό κελί`); continue; }
    const want = d.part === "three" ? 0.7 : 0.3, who = `${d.part === "three" ? "next" : "prev"} του «${d.n.t}»`;
    if (Math.abs((d.y - d.n.y) / d.n.h + 0.5 - want) > 0.08) bad.add(`η τελεία NULL στο ${who} μπαίνει ${d.part === "three" ? "πάνω" : "κάτω"}: μέτρα από το south !${want}!`);
    if (d.n[d.part]) bad.add(`το ${who} έχει και δείκτη και τελεία NULL. Κράτησε ένα από τα δύο`);
  }
  for (const d of dots) for (const a of [...arrows, ...lines]) if (!a.ptr && [a.pts[0], a.pts[a.pts.length - 1]].some((p) => Math.hypot(p.x - d.x, p.y - d.y) < 0.12)) fromNull(d.n);
  // Η τιμή κάθε κόμβου σε κουτί σταθερού πλάτους: ίδιοι κόμβοι, τιμή στο κέντρο.
  const list = shapes.filter((n) => n.k === "dnode");
  if (nullWord && list.length) bad.add("δίπλα στη λίστα είναι γραμμένη η λέξη «NULL». Σβήσε την: το NULL είναι μόνο η τελεία μέσα στο κελί");
  for (const n of list) {
    if (!n.box || n.around || (n.box[2] && n.box[2] !== "c")) bad.add(`η τιμή «${n.t}» δεν είναι κεντραρισμένη σε σταθερό πλάτος. Γράψε \\makebox[1.4cm][c]{${n.t}} στο μεσαίο κελί, χωρίς \\hspace, ή χρησιμοποίησε την \\ListNode`);
    else if (tw(n.val) > cm(n.box[1]) + 0.1) bad.add(`η τιμή «${n.t}» δεν χωρά στο μεσαίο κελί. Μεγάλωσε το πλάτος σε όλους τους κόμβους: [aepp, listWidth=${(Math.ceil((tw(n.val) + 0.3) * 5) / 5).toFixed(1)}cm]`);
  }
  if (list.some((n) => Math.abs(n.w - list[0].w) > E)) bad.add("οι κόμβοι της λίστας δεν έχουν όλοι το ίδιο πλάτος. Δώσε το ίδιο \\makebox[1.4cm][c]{...} σε όλους");
  for (const n of shapes) if (n.k === "dnode" && n.typed) bad.add(`στον «${n.t}» η τελεία είναι γραμμένη ως κείμενο. Σβήσε την: τη βάζει το ptrArr όπου ξεκινά δείκτης και το nullDot όπου είναι NULL`);
  const edge = (p) => shapes.find((n) => { const x = Math.abs(p.x - n.x) - n.w / 2, y = Math.abs(p.y - n.y) - n.h / 2; return n.k === "dnode" && Math.abs(Math.max(x, y)) < 0.12; });
  for (const a of arrows) if (!a.ptr) {
    const p = edge(a.pts[0]), q = edge(a.pts[a.pts.length - 1]);
    if (p && q && p !== q) bad.add(`το βέλος «${p.t}» → «${q.t}» δεν έχει τελεία στην αρχή. Σχεδίασέ το με ptrArr, μέσα από το κελί του «${p.t}»`);
  }
  // Κλάση: ορθογώνιο με τίτλο και αμέσως κάτω του σώμα με αριστερή στοίχιση.
  const pair = new Map();
  // Χωρίς σχήματα ροής, σώμα είναι και όποιο ορθογώνιο έχει γραμμές «Όνομα:» ή «Μέθοδος()», ακόμη κι αν είναι κεντραρισμένο ή μακριά από τον τίτλο.
  const noFlow = !shapes.some((n) => ["term", "io", "cond"].includes(n.k)), members = (n) => noFlow && n.k === "proc" && n.rows.some((t) => /(:|\(\s*\))$/.test(t));
  // Μέθοδος: παρενθέσεις στο τέλος, χωρίς άνω και κάτω τελεία πριν από αυτές. «Τιμή: 5 (ευρώ)» είναι ιδιότητα.
  const isMethod = (t) => /^[^:(]*\(.*\)$/.test(t);
  const body = (n) => n.k === "proc" && (n.left || members(n)), FIX = (p) => `Βάλε το με anchor=north στο (${p}.south)`;
  for (const b of shapes.filter(body).sort((x, y) => y.y - x.y)) {
    const under = (x) => x.y - x.h / 2 - b.y - b.h / 2, near = (x, max) => x !== b && x.k === "proc" && Math.abs(x.x - b.x) < (noFlow ? (x.w + b.w) / 2 : 0.3) && under(x) > -0.5 && under(x) < max;
    const pick = (l) => l.sort((x, y) => Math.abs(under(x)) - Math.abs(under(y)) || Math.abs(x.x - b.x) - Math.abs(y.x - b.x))[0];
    // Μέθοδοι: κουτί κολλημένο κάτω από το κουτί των ιδιοτήτων.
    const up = pick(shapes.filter((x) => pair.has(x) && !x.up && !x.meths && near(x, 0.5))), a = up ? pair.get(up) : pick(shapes.filter((x) => !body(x) && near(x, members(b) ? 2 + 1e-6 : 0.5)));
    if (!a) continue;
    // Κλάση σε τρία χωριστά ορθογώνια χωρίς στοίχιση: άλλη διάταξη, δεν ελέγχεται εδώ.
    if (!up && !b.left && shapes.some((x) => x !== a && x !== b && x.k === "proc" && Math.abs(x.x - a.x) < E && Math.abs(x.y - x.h / 2 - a.y - a.h / 2) < E)) continue;
    pair.set(b, a); if (up) { b.up = up; up.meths = b; }
    const top = up || a, what = up ? "το κουτί των μεθόδων" : "το κουτί των ιδιοτήτων", on = up ? "ιδιότητες" : "τίτλος", who = `στην κλάση «${a.t}» `;
    if (Math.abs(under(top)) > E) bad.add(`${who}${what} δεν ακουμπά ακριβώς στο από πάνω. ${FIX(on)}`);
    if (Math.abs(top.x - b.x) > E) bad.add(`${who}${what} είναι ${nice(Math.abs(top.x - b.x))} cm πιο ${b.x > top.x ? "δεξιά" : "αριστερά"} από το από πάνω. ${FIX(on)}`);
    if (Math.abs(a.w - b.w) > E) bad.add(`${who}ο τίτλος έχει πλάτος ${nice(a.w)} και ${what} ${nice(b.w)} cm. Δώσε το ίδιο πλάτος, που να χωρά το κείμενο`);
    if (!b.left || !b.wide) bad.add(`${who}το κείμενο δεν αρχίζει από αριστερά. Πρόσθεσε ${[b.left ? "" : "align=left", b.wide ? "" : "text width"].filter(Boolean).join(" και ")}`);
    for (const t of b.rows) if (t) {
      if (!isMethod(t) && !/:/.test(t)) bad.add(up ? `${who}η μέθοδος «${t}» δεν έχει παρενθέσεις` : `${who}η ιδιότητα «${t}» δεν έχει άνω και κάτω τελεία, ή η τιμή της δεν είναι στην ίδια γραμμή`);
      else if (up && !isMethod(t)) bad.add(`${who}η ιδιότητα «${t}» είναι στο κουτί των μεθόδων`);
      if (b.wide && tw(t) * b.thin > b.wide) bad.add(`${who}το «${t}» δεν χωρά στο πλάτος`);
    }
  }
  // Κάθε κλάση: χωριστά κουτιά, διακεκομμένη ανάμεσά τους και ένα περίγραμμα γύρω από τα δύο.
  // Εντολή που δεν διαβάστηκε μπορεί να σχεδιάζει γραμμή που φαίνεται να λείπει, εκτός από όσες δεν τραβούν γραμμές.
  const unsure = [...skipped].some((c) => !/^\\(fill|node|coordinate|shade|clip)\b/.test(c));
  // Καλύπτεται η πλευρά από συνεχείς γραμμές, σε ένα ή περισσότερα κομμάτια; u: ο άξονας της πλευράς.
  const covered = (u, c, lo, hi) => {
    const v = u === "x" ? "y" : "x", part = [];
    for (const l of [...lines, ...seps]) if (!l.dash) l.pts.slice(1).forEach((q, i) => { const p = l.pts[i]; if (Math.abs(p[v] - c) < 0.1 && Math.abs(q[v] - c) < 0.1) part.push([Math.min(p[u], q[u]), Math.max(p[u], q[u])]); });
    for (const [p, q] of part.sort((x, y) => x[0] - y[0])) if (p < lo + 0.1) lo = Math.max(lo, q);
    return lo > hi - 0.1;
  };
  for (const [b, a] of pair) if (!b.up) {
    const who = `στην κλάση «${a.t}» `, m = b.meths;
    if (!m) { bad.add(`${who}ιδιότητες και μέθοδοι δεν είναι σε χωριστά κουτιά. Σχεδίασέ την με \\ClassBox`); continue; }
    for (const t of b.rows) if (isMethod(t)) bad.add(`${who}η μέθοδος «${t}» είναι στο κουτί των ιδιοτήτων`);
    const y = b.y - b.h / 2, low = m.y - m.h / 2, x0 = b.x - b.w / 2, x1 = b.x + b.w / 2, top = b.y + b.h / 2;
    const cut = lines.filter((l) => l.pts.length === 2 && l.pts.every((p) => Math.abs(p.y - y) < E && p.x > x0 - 0.1 && p.x < x1 + 0.1));
    if (b.drawn || m.drawn || cut.some((l) => !l.dash)) bad.add(`${who}η γραμμή ανάμεσα σε ιδιότητες και μεθόδους είναι συνεχής. Θέλει draw=none στα δύο κουτιά και μία γραμμή dashed`);
    else if (!cut.length) { if (!unsure) bad.add(`${who}λείπει η διακεκομμένη γραμμή ανάμεσα σε ιδιότητες και μεθόδους`); }
    else if (!unsure && !cut.some((l) => Math.abs(l.pts[0].x - l.pts[1].x) > b.w - 0.2)) bad.add(`${who}η διακεκομμένη γραμμή δεν πάει από άκρη σε άκρη`);
    if (!b.drawn && !unsure && !(covered("x", low, x0, x1) && covered("y", x0, low, top) && covered("y", x1, low, top))) bad.add(`${who}λείπει το περίγραμμα γύρω από ιδιότητες και μεθόδους`);
  }
  // Γραμμή μέσα σε κουτί κλάσης περνά πάνω από το κείμενο. Μόνο στα όρια των κουτιών επιτρέπεται.
  for (const s of seps) if (!pair.has(s.n) || ((s.n.up || s.n.meths) && Math.abs(s.pts[0].y - s.n.y) < s.n.h / 2 - 0.1)) lines.push(s);
  // Κληρονομικότητα: βέλος που καταλήγει σε κλάση έχει μεγάλη λευκή αιχμή.
  const classes = new Set([...pair.keys(), ...pair.values()]);
  for (const a of arrows) {
    const z = a.pts[a.pts.length - 1], c = z.n || [...classes].find((n) => { const x = Math.abs(z.x - n.x) - n.w / 2, y = Math.abs(z.y - n.y) - n.h / 2; return Math.max(x, y) < E && Math.max(x, y) > -E; });
    if (classes.has(c) && !a.white) bad.add(`το βέλος προς την κλάση «${(pair.get(c) || c).t}» δεν είναι το μεγάλο λευκό. Σχεδίασέ το με inheritArr`);
  }
  for (const [b, a] of pair) owner.set(b, a);
  // Χωριστές κλάσεις: κενό ανάμεσά τους, μετρημένο σε όλη την κλάση και όχι σε κάθε κουτί.
  const titles = [...new Set(pair.values())], whole = titles.map((a) => { const g = [a, ...[...pair].filter(([, v]) => v === a).map(([b]) => b)]; return { t: a.t, x0: Math.min(...g.map((n) => n.x - n.w / 2)), x1: Math.max(...g.map((n) => n.x + n.w / 2)), y0: Math.min(...g.map((n) => n.y - n.h / 2)), y1: Math.max(...g.map((n) => n.y + n.h / 2)) }; });
  whole.forEach((a, i) => whole.slice(0, i).forEach((b) => {
    const gap = Math.max(a.x0 - b.x1, b.x0 - a.x1, a.y0 - b.y1, b.y0 - a.y1);
    if (gap < 0.49) bad.add(gap < 0 ? `οι κλάσεις «${b.t}» και «${a.t}» πέφτουν η μία πάνω στην άλλη. Απομάκρυνέ τες, ώστε να μείνει κενό τουλάχιστον 0,5 cm` : `οι κλάσεις «${b.t}» και «${a.t}» απέχουν μόνο ${nice(gap)} cm. Άφησε τουλάχιστον 0,5 cm`);
  }));
  for (const a of titles) if (a.wide && a.rows.some((t) => t.split(" ").some((v) => tw(v) > a.wide))) bad.add(`στην κλάση «${a.t}» ο τίτλος δεν χωρά στο πλάτος. Μεγάλωσε το clsWidth`);
  const flow = shapes.some((n) => n.k !== "circle"), segs = [];
  if (!flow) apart();
  // Χωριστά δέντρα ή γράφοι στην ίδια εικόνα: καθαρό κενό ανάμεσά τους και γράμμα στο ύψος της ρίζας.
  function apart() {
    // Γράμμα ή αριθμός σχήματος: στιλ glab ή «α.», «β)», «1)». Η ετικέτα κορυφής ή ακμής («Α») δεν είναι.
    const mid = (l) => ({ x: (l.x0 + l.x1) / 2, y: (l.y0 + l.y1) / 2 }), letters = labels.filter((l) => l.free && (l.glab ? /^\(?(\p{L}|\d+)[.)]?$/u : /^\(?(\p{L}|\d+)[.)]$/u).test(l.t));
    // Κορυφή χωρίς ακμές είναι χωριστό σχήμα μόνο όταν έχει δικό της γράμμα. Αλλιώς μπορεί να ανήκει σε μη συνεκτικό γράφο.
    const lettered = (n) => letters.some((l) => { const p = mid(l), row = shapes.filter((q) => q.x > p.x && Math.abs(q.y - p.y) < 0.6).sort((q, r) => q.x - r.x); return row[0] === n; });
    const root = new Map(shapes.map((n) => [n, n])), find = (n) => (root.get(n) === n ? n : find(root.get(n)));
    for (const a of [...arrows, ...lines]) { const p = a.pts[0].n, q = a.pts[a.pts.length - 1].n; if (root.has(p) && root.has(q)) root.set(find(p), find(q)); }
    const parts = [...new Set(shapes.map(find))].map((r) => shapes.filter((n) => find(n) === r)).filter((g) => g.length > 1 || lettered(g[0])).map((g) => ({
      g, top: g.reduce((a, b) => (b.y > a.y + E ? b : a)), x0: Math.min(...g.map((n) => n.x - n.w / 2)), x1: Math.max(...g.map((n) => n.x + n.w / 2)), y0: Math.min(...g.map((n) => n.y - n.h / 2)), y1: Math.max(...g.map((n) => n.y + n.h / 2)) }));
    // Κόμβοι του ίδιου σχήματος: κενό από κύκλο σε κύκλο, ακόμη κι αν έχουν άλλον γονέα. Όσοι συνδέονται με βέλος κρίνονται από το μήκος του.
    const alone = (n) => !parts.some((p) => p.g.includes(n)); // κορυφή χωρίς ακμές και χωρίς δικό της γράμμα
    const tied = (n, q) => arrows.some((a) => { const u = a.pts[0].n, v = a.pts[a.pts.length - 1].n; return (u === n && v === q) || (u === q && v === n); });
    shapes.forEach((n, i) => shapes.slice(0, i).forEach((q) => {
      const gap = Math.hypot(n.x - q.x, n.y - q.y) - (n.w + q.w) / 2;
      if ((find(n) === find(q) || alone(n) || alone(q)) && gap > -E && gap < 0.45 && !tied(n, q)) bad.add(`οι κόμβοι «${q.t}» και «${n.t}» απέχουν μόνο ${nice(gap)} cm. Άφησε τουλάχιστον 0,5 cm από κύκλο σε κύκλο, ανοίγοντας και τους γονείς τους`);
    }));
    if (parts.length < 2) return;
    parts.forEach((a, i) => parts.slice(0, i).forEach((b) => {
      const dx = Math.max(a.x0 - b.x1, b.x0 - a.x1), dy = Math.max(a.y0 - b.y1, b.y0 - a.y1);
      if (dx > 1.25 || dy > 1.25) return;
      const who = `τα σχήματα με κορυφή «${b.top.t}» και «${a.top.t}»`;
      bad.add(dy > 0 && dx <= 0 ? `${who} απέχουν κατακόρυφα ${nice(dy)} cm και μοιάζουν ένα. Κατέβασε το δεύτερο, ώστε να μείνουν τουλάχιστον 1,3 cm` : `${who} απέχουν οριζόντια ${nice(dx)} cm και μοιάζουν ένα. Άφησε τουλάχιστον 1,3 cm`);
    }));
    // Κάθε γράμμα με το δικό του σχήμα: πρώτα όσα είναι ήδη στο ύψος μιας ρίζας, από το κοντινότερο ζευγάρι, και μετά τα υπόλοιπα.
    const free = new Set(parts), rest = new Set(letters), far = (l, p) => Math.hypot(p.top.x - mid(l).x, p.top.y - mid(l).y);
    const match = (ok, f) => { for (const [l, p] of letters.flatMap((l) => parts.filter((p) => p.top.x > mid(l).x && ok(l, p)).map((p) => [l, p])).sort((a, b) => far(...a) - far(...b))) if (rest.has(l) && free.has(p)) { rest.delete(l); free.delete(p); f(l, p); } };
    const low = (l, p) => bad.add(`το γράμμα «${l.t}» δεν είναι στο ύψος της ρίζας «${p.top.t}». Βάλε το στο y = ${+p.top.y.toFixed(2)}`);
    match((l, p) => Math.abs(p.top.y - mid(l).y) <= 0.15, () => {}); match(() => true, low);
    for (const l of rest) { // περισσότερα γράμματα από σχήματα
      const { x, y } = mid(l); if (parts.some((p) => p.top.x > x && Math.abs(p.top.y - y) <= 0.15)) continue; // δίπλα σε ρίζα, ακόμη κι αν μια άλλη πέφτει πιο κοντά
      const near = parts.filter((p) => p.top.x > x).sort((p, q) => Math.hypot(p.top.x - x, p.top.y - y) - Math.hypot(q.top.x - x, q.top.y - y))[0];
      if (near) low(l, near);
    }
  }
  for (const a of [...arrows, ...lines]) for (let j = 1; j < a.pts.length; j++) segs.push({ a: a.pts[j - 1], b: a.pts[j], of: a, last: j === a.pts.length - 1 });
  const len = (s) => Math.hypot(s.b.x - s.a.x, s.b.y - s.a.y);
  const on = (p, s) => { const l = len(s) || 1, t = ((p.x - s.a.x) * (s.b.x - s.a.x) + (p.y - s.a.y) * (s.b.y - s.a.y)) / l; return t > -E && t < l + E && Math.abs((p.x - s.a.x) * (s.b.y - s.a.y) - (p.y - s.a.y) * (s.b.x - s.a.x)) / l < E ? l - t : null; };
  // Στη γραμμή του ΤΕΛΟΣ_ΑΝ ένα βέλος μπορεί να τελειώνει ακριβώς εκεί όπου ξεκινά το επόμενο.
  const onBar = (p) => segs.some((s) => lines.includes(s.of) && Math.abs(s.a.y - s.b.y) < E && len(s) > E && on(p, s) !== null);
  for (const a of arrows) {
    const P = a.pts, z = P[P.length - 1], q = P[P.length - 2], s = { a: q, b: z };
    const tip = a.tip || TIP;
    if (len(s) < (a.white ? 0.49 : MIN - TIP) + tip) bad.add(`στο βέλος ${name(P[0])} → ${name(z)} φαίνεται γραμμή μόνο ${nice(len(s) - tip)} cm πριν από την αιχμή. Απομάκρυνε τα σχήματα`);
    if (z.n && z.n.k === "cond" && z.side !== "north") bad.add(`το βέλος ${name(P[0])} → ${name(z)} μπαίνει στον ρόμβο από το πλάι. Κατάληξε στη γραμμή πάνω από τον ρόμβο`);
    if (len(s) > E && ((/^(north|south)$/.test(z.side || "") && Math.abs(q.y - z.y) < E) || (/^(east|west)$/.test(z.side || "") && Math.abs(q.x - z.x) < E))) bad.add(`το βέλος ${name(P[0])} → ${name(z)} τρέχει πάνω στην πλευρά του σχήματος. Πήγαινε πρώτα στο x του σχήματος και μετά κατέβα κάθετα`);
    if (P[0].n && /^(proc|io)$/.test(P[0].n.k) && len({ a: P[0], b: P[1] }) > E && ((/^(north|south)$/.test(P[0].side || "") && Math.abs(P[1].y - P[0].y) < E) || (/^(east|west)$/.test(P[0].side || "") && Math.abs(P[1].x - P[0].x) < E))) bad.add(`το βέλος ${name(P[0])} → ${name(z)} ξεκινά πάνω στην πλευρά του σχήματος. Βγες πρώτα κάθετα από την πλευρά και μετά στρίψε`);
    for (const b of [...arrows, ...lines]) if (b !== a) {
      // Ένα βέλος που συνεχίζει ίσια εκεί όπου τελειώνει άλλο: ήταν ένα και έσπασε.
      const c = b.pts[0], d = b.pts[1], l = len({ a: c, b: d }) || 1;
      if (!z.n && !c.n && !onBar(z) && Math.hypot(c.x - z.x, c.y - z.y) < E && Math.abs((z.x - q.x) / len(s) - (d.x - c.x) / l) < 0.05 && Math.abs((z.y - q.y) / len(s) - (d.y - c.y) / l) < 0.05) bad.add(`το βέλος από ${name(P[0])} σπάει στο ${name(z)}. Σχεδίασέ το μονοκόμματο ως ${name(b.pts[b.pts.length - 1])}`);
      // Κάποιο βέλος ή στροφή που πέφτει πάνω σε άλλο βέλος, πολύ κοντά στην αιχμή του.
      const B = b.pts, e = { a: B[B.length - 2], b: B[B.length - 1] };
      if (!arrows.includes(b)) continue;
      for (const v of P.slice(1)) { if (v.n) continue; const r = on(v, e); if (r !== null && r > E && r < MIN && !(v === z && B[B.length - 1] === z)) bad.add(`στο ${name(v)} ένα βέλος πέφτει ${nice(r)} cm από την αιχμή προς ${name(e.b)}. Βάλε το σημείο πιο πάνω`);
        // Επιστροφή βρόχου (βέλος που ανεβαίνει) πάνω από ρόμβο ή πάνω από την πρώτη εντολή της ΜΕΧΡΙΣ_ΟΤΟΥ: άνετα πάνω από την αιχμή.
        else if (r !== null && r >= MIN && v === z && e.b.n && r < (e.b.n.k === "cond" ? 0.75 : 0.65) && z.y > P[0].y + E) bad.add(`η επιστροφή στο ${name(z)} πέφτει μόνο ${nice(r)} cm πάνω από το ${name(e.b)}. Άφησε 0,8 με 1,2 cm από την κορυφή του, και κατέβασε το σχήμα αν δεν χωρά`); }
    }
  }
  // Οι συγκρίσεις γράφονται με τα σύμβολα ≤ ≥ ≠, όπως τα γράφει και το flow.cjs. Σε συνθήκη το «Χ<-1» είναι σύγκριση με αρνητικό.
  // Ό,τι είναι μέσα σε εισαγωγικά μένει όπως είναι. Στα μηνύματα χωρίς εισαγωγικά κοιτάμε μόνο σκέτη σύγκριση, π.χ. «Εμφάνισε Χ <= 10».
  const code = (n) => n.rows.join(" ").replace(/"[^"]*"|'[^']*'|«[^»]*»/g, " ‹› ");
  // Σκέτη σύγκριση: και οι δύο πλευρές είναι παραστάσεις, χωρίς δύο λέξεις στη σειρά όπως σε μια φράση.
  const expr = (t) => { const c = ` ${t} `.replace(/\s(?:MOD|DIV|ΚΑΙ|ΟΧΙ)(?=\s)/gi, " + ").replace(/(\S)\s+[ΗηήΉ]\s+(?=\S)/g, "$1 + ").replace(/\s*[-+*/^()[\]]\s*/g, "+").trim(); return /[\p{L}\p{N}‹]/u.test(c) && !/\s/.test(c); };
  const shown = { test: (t) => t.replace(/^\S+\s+/, "").split(",").some((p) => { const q = p.split(/<\s*=|>\s*=|<\s*>/); return q.length > 1 && q.every(expr); }) };
  const raw = shapes.filter((n) => (n.k === "cond" ? /<\s*=|>\s*=|<\s*>/ : n.k === "proc" ? /<\s*=|>\s*=|<\s*>|<-/ : n.k === "io" ? shown : /(?!)/).test(code(n))).map((n) => `«${n.t}»`);
  if (raw.length) bad.add(`οι τελεστές στο ${raw.join(", ")} είναι γραμμένοι όπως στον κώδικα. Στο διάγραμμα γράψε $\\le$, $\\ge$, $\\ne$, $\\leftarrow$`);
  // Ροή που κόβεται: σχήμα όπου δεν μπαίνει κανένα βέλος, ή βέλη που συναντιούνται και δεν συνεχίζουν.
  if (shapes.some((n) => ["io", "cond"].includes(n.k))) {
    const near = (p, q) => Math.hypot(p.x - q.x, p.y - q.y) < E, end = (a) => a.pts[a.pts.length - 1], top = Math.max(...shapes.map((n) => n.y));
    const at = (n, p) => p.n === n || Math.abs(p.x - n.x) < n.w / 2 + 0.1 && Math.abs(p.y - n.y) < n.h / 2 + 0.1;
    for (const n of shapes) if (["io", "proc", "cond"].includes(n.k) && n.y < top - E && !arrows.some((a) => at(n, end(a))) && arrows.some((a) => at(n, a.pts[0]))) bad.add(`στο «${n.t}» δεν μπαίνει κανένα βέλος. Σχεδίασε ένα ως το .north του, με γραμμή που φαίνεται`);
    // Κενός κλάδος: καταλήγει οριζόντια, με αιχμή, πάνω στο κατακόρυφο βέλος ροής, όχι στο πλάι της επόμενης εντολής.
    const vert = (g) => Math.abs(g.a.x - g.b.x) < E && len(g) > E, horiz = (g) => Math.abs(g.a.y - g.b.y) < E && len(g) > E, fromCond = (a) => shapes.find((n) => n.k === "cond" && at(n, a.pts[0]));
    for (const l of lines) {
      const z = end(l), n = fromCond(l); if (!n || !horiz({ a: l.pts[l.pts.length - 2], b: z })) continue;
      if (segs.some((g) => g.of !== l && vert(g) && Math.max(g.a.y, g.b.y) > z.y + E && (near(g.a, z) || near(g.b, z) || on(z, g) !== null))) bad.add(`ο κλάδος από το «${n.t}» φτάνει στο βέλος ροής (${name(z)}) χωρίς αιχμή. Σχεδίασέ τον με arr`);
    }
    for (const a of arrows) {
      const z = end(a), n = fromCond(a), m = z.n;
      if (n && m && a.pts.length > 2 && ["io", "proc"].includes(m.k) && /^(east|west)$/.test(z.side || "") && arrows.some((b) => b !== a && at(m, end(b)) && Math.abs(end(b).y - m.y - m.h / 2) < 0.1)) bad.add(`ο κλάδος από το «${n.t}» μπαίνει στο «${m.t}» από το πλάι. Κατάληξε οριζόντια στο βέλος πάνω από το σχήμα`);
      // Από ρόμβο σε ρόμβο: χώρος για την ετικέτα και για γραμμή που φαίνεται.
      const g = { a: a.pts[0], b: z };
      if (n && m && m.k === "cond" && a.pts.length === 2 && vert(g) && len(g) >= MIN && len(g) < 0.8) bad.add(`οι ρόμβοι «${n.t}» και «${m.t}» απέχουν μόνο ${nice(len(g))} cm. Άφησε 1 με 1,3 cm από κορυφή σε κορυφή`);
    }
    // Μία εντολή σε κάθε γραμμή του ορθογωνίου.
    for (const n of shapes) if (n.k === "proc" && n.rows.some((t) => (t.replace(/"[^"]*"|'[^']*'/g, "").match(/←/g) || []).length > 1)) bad.add(`στο «${n.t}» υπάρχουν δύο εντολές στην ίδια γραμμή. Γράψε μία εντολή σε κάθε γραμμή, με \\\\ ανάμεσα`);
    // Κλάδος που σταματά στον αέρα. Χωρίς Τέλος στο σχήμα επιτρέπεται ένα βέλος εξόδου, όπως σε τμήμα αλγορίθμου.
    const goesOn = (a) => { const z = end(a); return z.n || shapes.some((n) => at(n, z)) || [...arrows, ...lines].some((b) => b !== a && (near(b.pts[0], z) || near(end(b), z))) || segs.some((g) => g.of !== a && on(z, g) !== null); };
    // Γραμμή χωρίς αιχμή που φεύγει από σχήμα: κι αυτή φτάνει ως την κοινή οριζόντια. Αν άλλοι κλάδοι πέφτουν πάνω της, είναι η ίδια η οριζόντια.
    const carries = (l) => segs.some((g) => g.of === l && [...arrows, ...lines].some((b) => b !== l && on(end(b), g) !== null));
    const loose = [...arrows.filter((a) => !a.ptr && !a.white && !goesOn(a)), ...lines.filter((l) => shapes.some((n) => at(n, l.pts[0])) && !goesOn(l) && !carries(l))], closed = shapes.some((n) => n.k === "term" && !arrows.some((a) => at(n, a.pts[0])));
    if (loose.length > (closed ? 0 : 1)) for (const a of loose) bad.add(`${lines.includes(a) ? "η γραμμή" : "το βέλος"} ${name(a.pts[0])} → ${name(end(a))} σταματά στον αέρα. Οδήγησε όλους τους κλάδους με γραμμές (line) ως μία κοινή οριζόντια, και από εκεί ένα βέλος στο επόμενο σχήμα`);
    arrows.forEach((a, x) => {
      const z = end(a); if (z.n || shapes.some((n) => at(n, z)) || !arrows.slice(0, x).some((b) => near(end(b), z))) return;
      if (![...arrows, ...lines].some((b) => near(b.pts[0], z) || lines.includes(b) && near(end(b), z)) && !segs.some((g) => !near(g.a, z) && !near(g.b, z) && on(z, g) !== null)) bad.add(`δύο βέλη σταματούν στο ${name(z)} και η ροή δεν συνεχίζει. Ένωσέ τα με γραμμές χωρίς αιχμή (line) και ξεκίνα από εκεί ένα βέλος προς το επόμενο σχήμα`);
    });
  }
  // Δέντρο αποφάσεων: ερωτήσεις σε ορθογώνια, με απαντήσεις ΝΑΙ και ΟΧΙ πάνω σε βέλη. Οι λοξές γραμμές και τα δύο βέλη από ορθογώνιο είναι σωστά.
  const YES = /^ναι$/i, NO = /^[όο]χι$/i, tree = !shapes.some((n) => ["io", "cond", "dnode"].includes(n.k)) && labels.some((l) => l.on && (YES.test(l.t) || NO.test(l.t)));
  if (tree) {
    const kids = new Map();
    for (const a of arrows) {
      const p = a.pts[0], q = a.pts[1], z = a.pts[a.pts.length - 1], n = p.n || shapes.find((b) => Math.abs(p.x - b.x) < b.w / 2 + 0.1 && Math.abs(p.y - b.y) < b.h / 2 + 0.15);
      const who = `${n ? `«${n.t}»` : name(p)} → ${name(z)}`;
      if (n && n.k === "proc" && (Math.abs(p.x - n.x) > n.w / 2 - 0.45 || Math.abs(p.y - n.y + n.h / 2) > 0.15)) bad.add(`το βέλος ${who} ξεκινά από γωνία ή από το πλάι. Ξεκίνα το από την κάτω πλευρά, πιο μέσα: ($(q.south)+(${z.x < n.x ? "-" : ""}1.0cm, 0)$)`);
      const l = labels.find((b) => b.on === a.src && (YES.test(b.t) || NO.test(b.t))), o = kids.get(n) || { yes: [], no: [], bare: 0 }; if (n && n.k === "proc") kids.set(n, o);
      if (!l) { if (!labels.some((b) => b.on === a.src)) o.bare++; continue; }
      const yes = YES.test(l.t), cx = (l.x0 + l.x1) / 2, cy = (l.y0 + l.y1) / 2, k = Math.abs(q.y - p.y) > E ? Math.min(1, Math.max(0, (cy - p.y) / (q.y - p.y))) : 0.5, X = p.x + (q.x - p.x) * k;
      if (yes ? cx > X : cx < X) bad.add(`το «${l.t}» στο βέλος ${who} μπαίνει ${yes ? "αριστερά" : "δεξιά"} από το βέλος, στην έξω πλευρά: node[pos=0.45, ${yes ? "left" : "right"}=6pt, yshift=4pt]`);
      if (l.pad) for (let t = 0; t <= 200; t++) { const x = p.x + ((q.x - p.x) * t) / 200, y = p.y + ((q.y - p.y) * t) / 200; if (x > l.x0 - l.pad && x < l.x1 + l.pad && y > l.y0 - l.pad && y < l.y1 + l.pad) { bad.add(`το λευκό φόντο του «${l.t}» κόβει το βέλος ${who}. Σήκωσε την ετικέτα με yshift=4pt`); break; } }
      o[yes ? "yes" : "no"].push(z.x);
    }
    for (const [n, o] of kids) {
      for (const [k, t] of [["yes", "ΝΑΙ"], ["no", "ΟΧΙ"]]) if (o[k].length > 1) bad.add(`από την ερώτηση «${n.t}» φεύγουν ${o[k].length} βέλη με ${t}. Κάθε ερώτηση έχει ένα ΝΑΙ και ένα ΟΧΙ`);
      if (o.bare && o.yes.length + o.no.length) bad.add(`στην ερώτηση «${n.t}» ένα βέλος δεν έχει απάντηση. Γράψε ΝΑΙ ή ΟΧΙ`);
      if (o.yes.length === 1 && o.no.length === 1 && o.yes[0] >= o.no[0]) bad.add(`στην ερώτηση «${n.t}» το ΝΑΙ πάει δεξιά και το ΟΧΙ αριστερά. Κράτησε παντού το ΝΑΙ αριστερά και το ΟΧΙ δεξιά`);
    }
  }
  // Από εντολή φεύγει ένα μόνο βέλος. Δύο δρόμοι βγαίνουν μόνο από ρόμβο.
  if (!tree && shapes.some((n) => ["term", "io", "cond"].includes(n.k))) for (const n of shapes) if (["term", "io", "proc", "cond"].includes(n.k)) {
    // Η αρχή μπορεί να είναι και σημείο με όνομα πάνω στο μέσο μιας πλευράς: \coordinate (exit) at (yi.south).
    const mids = Object.values(DIR).map(([dx, dy]) => ({ x: n.x + dx * (n.w / 2 - (n.k === "io" ? 0.182 * n.h : 0)), y: n.y + (dy * n.h) / 2 }));
    const from = (p) => p.n === n || (!p.n && mids.some((q) => Math.hypot(p.x - q.x, p.y - q.y) < E));
    const out = arrows.filter((a) => from(a.pts[0]) && !a.ptr && !a.white), max = n.k === "cond" ? 2 : 1;
    if (out.length > max) bad.add(`από το «${n.t}» φεύγουν ${out.length} βέλη (προς ${out.map((a) => name(a.pts[a.pts.length - 1])).join(" και ")}). ${max === 1 ? "Από εντολή φεύγει ένα: κράτησε αυτό που ακολουθεί ο αλγόριθμος" : "Από συνθήκη φεύγουν δύο, ΑΛΗΘΗΣ και ΨΕΥΔΗΣ"}`);
  }
  // Στον ρόμβο καταλήγει ένα μόνο βέλος. Τα υπόλοιπα πέφτουν στη γραμμή πάνω από αυτόν.
  for (const n of shapes) if (n.k === "cond") {
    const into = arrows.filter((a) => { const z = a.pts[a.pts.length - 1]; return Math.hypot(z.x - n.x, z.y - n.y - n.h / 2) < E; });
    if (into.length > 1) bad.add(`στον ρόμβο «${n.t}» καταλήγουν ${into.length} βέλη. Κράτησε ένα, και κατάληξε τα άλλα στη γραμμή πάνω από τον ρόμβο`);
  }
  // Οι δείκτες λίστας δεν διασταυρώνονται.
  const ptrs = segs.filter((s) => s.of.ptr), mix = (u, v, w) => (w - u) * (w - v) < -1e-4;
  ptrs.forEach((s, x) => ptrs.slice(0, x).forEach((q) => {
    if (s.of === q.of) return;
    const [h, v] = Math.abs(s.a.y - s.b.y) < E ? [s, q] : [q, s];
    if (Math.abs(h.a.y - h.b.y) < E && Math.abs(v.a.x - v.b.x) < E && mix(h.a.x, h.b.x, v.a.x) && mix(v.a.y, v.b.y, h.a.y)) bad.add(`δύο δείκτες διασταυρώνονται στο (${nice(v.a.x)}, ${h.a.y.toFixed(2).replace(".", ",")}). Άλλαξε τις κατακόρυφες λωρίδες: όταν ο επόμενος κόμβος είναι χαμηλότερα, το next πάει δεξιά και το prev αριστερά, αλλιώς αντίστροφα`);
    else if (Math.abs(v.a.x - v.b.x) < E && Math.abs(h.a.x - h.b.x) < E && Math.abs(v.a.x - h.a.x) < 0.1 && Math.min(Math.max(v.a.y, v.b.y), Math.max(h.a.y, h.b.y)) - Math.max(Math.min(v.a.y, v.b.y), Math.min(h.a.y, h.b.y)) > E) bad.add(`δύο δείκτες πέφτουν στην ίδια κατακόρυφη λωρίδα, x = ${v.a.x.toFixed(2).replace(".", ",")}`);
  }));
  // Στη ροή καμία γραμμή δεν κόβει άλλη και δύο γραμμές δεν πέφτουν η μία πάνω στην άλλη. Βέλος που καταλήγει σε άλλη γραμμή (Τ) επιτρέπεται, και βέλος που ξεκινά πάνω στη γραμμή ΤΕΛΟΣ_ΑΝ.
  if (shapes.some((n) => ["term", "io", "cond"].includes(n.k))) segs.forEach((s, x) => segs.slice(0, x).forEach((q) => {
    if (s.of === q.of || s.of.ptr || q.of.ptr || s.of.white || q.of.white) return;
    const flat = (g) => Math.abs(g.a.y - g.b.y) < E, up = (g) => Math.abs(g.a.x - g.b.x) < E, who = (g) => `${name(g.of.pts[0])} → ${name(g.of.pts[g.of.pts.length - 1])}`;
    const [h, v] = flat(s) ? [s, q] : [q, s], within = (u, w, t) => t > Math.min(u, w) + E && t < Math.max(u, w) - E, both = (k) => Math.min(Math.max(s.a[k], s.b[k]), Math.max(q.a[k], q.b[k])) - Math.max(Math.min(s.a[k], s.b[k]), Math.min(q.a[k], q.b[k]));
    if (flat(h) && up(v) && !up(h) && !flat(v) && within(h.a.x, h.b.x, v.a.x) && within(v.a.y, v.b.y, h.a.y)) bad.add(`οι γραμμές ${who(q)} και ${who(s)} διασταυρώνονται στο (${+v.a.x.toFixed(2)}, ${+h.a.y.toFixed(2)}). Δώσε σε κάθε επιστροφή και έξοδο δική της λωρίδα`);
    else if (![s, q].some((g) => lines.includes(g.of)) && (flat(s) && flat(q) && Math.abs(s.a.y - q.a.y) < E && both("x") > 0.1 || up(s) && up(q) && Math.abs(s.a.x - q.a.x) < E && both("y") > 0.1)) bad.add(`οι γραμμές ${who(q)} και ${who(s)} πέφτουν η μία πάνω στην άλλη. Δώσε σε καθεμία δική της λωρίδα`);
  }));
  const inside = (n, x, y, m = 0) => {
    if (n.k === "io") return Math.abs(y - n.y) < n.h / 2 + m && Math.abs(x - n.x - 0.364 * (y - n.y)) < n.w / 2 - 0.182 * n.h + m;
    const a = Math.abs(x - n.x) / (n.w / 2 + m), b = Math.abs(y - n.y) / (n.h / 2 + m); return n.k === "cond" ? a + b < 1 : n.k === "circle" || n.k === "term" ? a * a + b * b < 1 : a < 1 && b < 1;
  };
  const steps = shapes.some((n) => ["term", "io", "cond"].includes(n.k)), NEAR = 0.3;
  for (const s of segs) {
    if (flow && !tree && Math.abs(s.a.x - s.b.x) > E && Math.abs(s.a.y - s.b.y) > E) bad.add(`λοξή γραμμή ${name(s.a)} → ${name(s.b)}${classes.has(s.a.n) && classes.has(s.b.n) ? ". Στη συνεργασία γράψε το τέλος ως (a_attrs.east -| b_attrs.west), για να βγει οριζόντια" : ""}`);
    for (const n of shapes) for (let t = 0; t <= 100; t++) if (inside(n, s.a.x + ((s.b.x - s.a.x) * t) / 100, s.a.y + ((s.b.y - s.a.y) * t) / 100, -E)) { bad.add(`η γραμμή ${name(s.a)} → ${name(s.b)} περνά πάνω από το «${n.t}»`); break; }
    // Γραμμή που δεν ανήκει στο σχήμα μένει και σε απόσταση από αυτό.
    if (steps && !s.of.ptr && !s.of.white) for (const n of shapes) if (s.a.n !== n && s.b.n !== n && ![s.a, s.b].some((p) => inside(n, p.x, p.y, E))) {
      const hit = (m) => { for (let t = 0; t <= 100; t++) if (inside(n, s.a.x + ((s.b.x - s.a.x) * t) / 100, s.a.y + ((s.b.y - s.a.y) * t) / 100, m)) return true; return false; };
      if (hit(NEAR) && !hit(-E)) bad.add(`η γραμμή ${name(s.a)} → ${name(s.b)} περνά ξυστά από το «${n.t}». Βάλε τη λωρίδα πιο έξω, τουλάχιστον 0,5 cm από την άκρη του`);
    }
  }
  shapes.forEach((a, x) => shapes.slice(0, x).forEach((b) => { if (pair.get(a) === b || pair.get(b) === a || (pair.has(a) && pair.get(a) === pair.get(b))) return; for (let t = 0; t <= 20; t++) if (inside(a, b.x + ((a.x - b.x) * t) / 20, b.y + ((a.y - b.y) * t) / 20) && inside(b, b.x + ((a.x - b.x) * t) / 20, b.y + ((a.y - b.y) * t) / 20)) { bad.add(`τα σχήματα «${b.t}» και «${a.t}» επικαλύπτονται${[a, b].some((n) => n.k === "io" && !n.single) && Math.abs(a.x - b.x) > 0.5 ? ". Σπάσε το κείμενο στα παραλληλόγραμμα: ΓΡΑΨΕ\\\\\"ΜΗΝΥΜΑ\", ή απομάκρυνέ τα" : ""}`); break; } }));
  const hits = (l, n, m) => { for (let u = 0; u <= 8; u++) for (let v = 0; v <= 4; v++) if (inside(n, l.x0 - m + ((l.x1 - l.x0 + 2 * m) * u) / 8, l.y0 - m + ((l.y1 - l.y0 + 2 * m) * v) / 4)) return true; return false; };
  // Διπλανά σχήματα ροής (παράλληλοι κλάδοι) δεν ακουμπούν: τουλάχιστον 0,5 cm από πλευρά σε πλευρά.
  const flowK = ["term", "io", "proc", "cond"];
  if (shapes.some((n) => ["io", "cond"].includes(n.k))) shapes.forEach((a, x) => shapes.slice(0, x).forEach((b) => {
    // Το παραλληλόγραμμο γέρνει, άρα το κενό μετριέται στα ύψη που έχουν κοινά τα δύο σχήματα. Στα άλλα μετράμε από άκρη σε άκρη.
    const [p, q] = a.x < b.x ? [a, b] : [b, a], edge = (n, y, side) => n.x + side * n.w / 2 + (n.k === "io" ? 0.364 * (y - n.y) - side * 0.182 * n.h : 0);
    const gap = Math.min(...[Math.min(a.y + a.h / 2, b.y + b.h / 2), Math.max(a.y - a.h / 2, b.y - b.h / 2)].map((y) => edge(q, y, -1) - edge(p, y, 1)));
    if (flowK.includes(a.k) && flowK.includes(b.k) && Math.abs(a.y - b.y) < (a.h + b.h) / 2 - E && gap > -E && gap < 0.45) bad.add(`τα σχήματα «${b.t}» και «${a.t}» ${gap < E ? "ακουμπούν" : `απέχουν μόνο ${nice(gap)} cm`}. Άφησε τουλάχιστον 0,5 cm ανάμεσα σε διπλανά σχήματα`);
  }));
  labels.forEach((l, x) => {
    // Το λευκό φόντο της ετικέτας σβήνει την πλευρά του ρόμβου, ακόμη κι όταν τα γράμματα δεν την ακουμπούν.
    if (l.pad) for (const n of shapes) if (n.k === "cond" && !hits(l, n, 0) && hits(l, n, l.pad)) bad.add(`το λευκό φόντο του «${l.t}» σβήνει την πλευρά του «${n.t}». Μάκρυνε την οριζόντια γραμμή: τουλάχιστον 1,5 cm από τον ρόμβο ως τη στροφή`);
    for (const n of shapes) if (hits(l, n, 0)) bad.add(`η ετικέτα «${l.t}» ακουμπά το σχήμα «${n.t}»`);
    for (const s of segs) for (let t = 0; t <= 200; t++) { const X = s.a.x + ((s.b.x - s.a.x) * t) / 200, Y = s.a.y + ((s.b.y - s.a.y) * t) / 200; if (X > l.x0 && X < l.x1 && Y > l.y0 && Y < l.y1) { bad.add(`γραμμή περνά πάνω από την ετικέτα «${l.t}»`); break; } }
    labels.slice(0, x).forEach((o) => { if (l.x1 > o.x0 && l.x0 < o.x1 && l.y1 > o.y0 && l.y0 < o.y1) bad.add(`οι ετικέτες «${o.t}» και «${l.t}» επικαλύπτονται`); });
  });
  for (const m of src.matchAll(/\$([^$]*)\$/g)) if (/\p{Script=Greek}/u.test(m[1])) bad.add(`ελληνικά μέσα σε $...$: «${m[1]}». Το XeLaTeX τα παραλείπει`);
  return { bad: [...bad], skipped: [...skipped], shapes: shapes.length, arrows: arrows.length };
}

/* ---------- Εκτέλεση ---------- */
// Οι έτοιμες εντολές του aepp-flow.sty γράφονται αναλυτικά, ώστε να ελέγχονται και αυτές.
const A = "\\s*\\{([^{}]*)\\}", expand = (s) => s
  .replace(/\\usetikzlibrary\s*\{[^{}]*\}/g, "")
  .replace(/clsWidth\s*=\s*([\d.]+)\s*cm/g, (_, w) => ["clsTitle", "clsAttrs", "clsMeths"].map((k) => `${k}/.append style={minimum width=${w}cm, text width=${w - 0.6}cm}`).join(", "))
  .replace(new RegExp("\\\\ClassBox\\s*\\{([^{}]*)\\}\\s*\\{([^{}]*)\\}" + "\\s*\\{((?:[^{}]|\\{(?:[^{}]|\\{[^{}]*\\})*\\})*)\\}".repeat(3) + "\\s*;?", "g"), (_, n, at, t, p, m) => { const w = (Math.max(...`${p}\\\\${m}`.split("\\\\").map((r) => tw(plain(r)) * (/\\textbf|\\bfseries/.test(r) ? 1 : 0.9))) + 0.7).toFixed(2); return `\\node[clsTitle, clsNeed=${w}cm] (${n}_name) at (${at}) {${t}}; \\node[clsAttrs, clsNeed=${w}cm] (${n}_attrs) at (${n}_name.south) {${p}}; \\node[clsMeths, clsNeed=${w}cm] (${n}_meths) at (${n}_attrs.south) {${m}}; \\draw (${n}_attrs.north west) -- (${n}_meths.south west) -- (${n}_meths.south east) -- (${n}_attrs.north east); \\draw[dashed] (${n}_attrs.south west) -- (${n}_attrs.south east);`; })
  .replace(new RegExp("\\\\ListHead" + A.repeat(4) + "\\s*;?", "g"), "\\node[ptrbox] ($1) at ($2) {$3}; \\draw[simpleArr] ($1.east) -- ++(0.6, 0) |- ($$($4.west)+(0, 0.20)$$);")
  .replace(new RegExp("\\\\ListTail" + A.repeat(4) + "\\s*;?", "g"), "\\node[ptrbox] ($1) at ($2) {$3}; \\draw[simpleArr] ($1.west) -- ++(-0.6, 0) |- ($$($4.east)+(0, -0.20)$$);")
  .replace(new RegExp("\\\\WrapReturnRight" + A.repeat(4), "g"), "\\draw[arr] ($1) -- ($1 |- 0, $3) -- ($4, $3) |- ($2);")
  .replace(new RegExp("\\\\WrapFalseLeft" + A.repeat(5), "g"), "\\draw[arr] ($1) -- ($3, 0 |- $1) node[lblH] {$5} -- ($3, $4) -| ($2);")
  .replace(/\\ListNode\s*\{([^{}]*)\}\s*\{([^{}]*)\}\s*\{((?:[^{}]|\{[^{}]*\})*)\}\s*;?/g, (_, n, at, t) => `\\node[dnode] (${n}) at (${at}) {\\hspace{0.18cm}\\nodepart{two}\\makebox[${((s.match(/listWidth\s*=\s*([\d.]+\s*(?:cm|mm|pt))/) || [])[1] || "1.4cm")}][c]{${t}}\\nodepart{three}\\hspace{0.18cm}};`)
  .replace(/(\\List(?:Link|Ends)\s*\{[^{}]*\}\s*\{[^{}]*\})(?!\s*;)/g, "$1;")
  .replace(new RegExp("\\\\EndIfBar" + A.repeat(5), "g"), "\\coordinate ($1) at (-$4, $5); \\coordinate ($2) at (0, $5); \\coordinate ($3) at ($4, $5); \\draw[line] ($1) -- ($3);");
const text = uncomment(fs.readFileSync(file, "utf8").replace(/\r\n?/g, "\n")).normalize("NFC").replace(/&gt;/g, ">").replace(/&lt;/g, "<");
const sty = readStyles(uncomment(fs.readFileSync(path.join(__dirname, "../assets/aepp-flow.sty"), "utf8")), {});
const head = text.split("\\begin{tikzpicture}")[0], base = readStyles(head, sty);
const pics = [...text.matchAll(/\\begin\{tikzpicture\}([\s\S]*?)\\end\{tikzpicture\}/g)].map((m) => expand(m[1]));
if (!pics.length) { process.stdout.write("Δεν βρέθηκε tikzpicture στο αρχείο.\n"); process.exit(2); }
let wrong = 0;
pics.forEach((p, i) => {
  const r = check(p, base), t = pics.length > 1 ? `Διάγραμμα ${i + 1}: ` : "";
  if (r.bad.length || r.skipped.length) wrong++;
  process.stdout.write(`${t}${r.bad.length ? "ΘΕΛΕΙ ΔΙΟΡΘΩΣΗ" : r.skipped.length ? "ΔΕΝ ΕΛΕΓΧΘΗΚΕ ΟΛΟΚΛΗΡΟ" : "ΣΩΣΤΟ"} (σχήματα ${r.shapes}, βέλη ${r.arrows})\n` + r.bad.map((b) => `  - ${b}.\n`).join("") + r.skipped.map((b) => `  Δεν ελέγχθηκε: ${b}\n`).join(""));
});
process.exit(wrong ? 1 : 0);
