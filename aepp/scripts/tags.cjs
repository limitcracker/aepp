#!/usr/bin/env node
"use strict";
/*
 * Ετικέτες ασκήσεων: κατάλογος, έλεγχος, καταμέτρηση, νέες ετικέτες. Κατάλογος: assets/etiketes.json.
 *
 *   node tags.cjs --list [κατηγορίες|τεχνικές]    όλες οι ετικέτες με τη σημασία τους
 *   node tags.cjs --find λέξη                     αναζήτηση σε ονόματα, παλιά ονόματα και σημασίες
 *   node tags.cjs askisi.md ...                   έλεγχος των γραμμών «Κατηγορίες: α, β» και «Τεχνικές: γ, δ»,
 *                                                 και των στηλών «Κατηγορίες» και «Τεχνικές» σε πίνακα Markdown
 *   node tags.cjs --count a.md b.md ...           πλήθος ανά ετικέτα και, αν βρεθούν έτη, πότε εμφανίζεται
 *
 *   node tags.cjs --add τεχνική "Όνομα" --note "σημασία" [--parent "Ετικέτα"] [--related "Ετικέτα"]
 *                 [--alias "Άλλο όνομα"] [--example 2027-kanonikes#Γ3]       νέα ετικέτα, ως πρόταση
 *   node tags.cjs --approve "Όνομα"                                          η πρόταση εγκρίνεται
 *   node tags.cjs --deprecate "Όνομα" [--into "Ετικέτα"]                     αποσύρεται ή συγχωνεύεται
 *
 * Οι αλλαγές γράφονται στο etiketes-mou.json του τρέχοντος φακέλου, που διαβάζεται πάντα μαζί με τον κατάλογο.
 * Άλλο αρχείο: --file ΑΡΧΕΙΟ. Καμία ετικέτα δεν σβήνεται, ώστε οι παλιές αναθέσεις να βρίσκονται πάντα.
 * Κωδικοί εξόδου: 0 σωστό, 1 βρέθηκαν λάθη, 2 λάθος χρήση ή καμία γραμμή ετικετών.
 */
const fs = require("fs"), path = require("path");
const say = (s) => process.stdout.write(s + "\n"), fail = (s, c = 2) => { say("ΣΦΑΛΜΑ: " + s); process.exit(c); };
// Σύγκριση χωρίς τόνους, κεφαλαία, κενά και διαφορές στην παύλα.
const key = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/ς/g, "σ").replace(/[‐-―−]/g, "-").replace(/\s*([-/])\s*/g, "$1").replace(/\s+/g, " ").trim();

/* ---------- Παράμετροι ---------- */
const MODES = ["--list", "--find", "--count", "--add", "--approve", "--deprecate"], MULTI = ["related", "alias"], ONE = ["note", "parent", "example", "into", "file", "group"];
const args = [], o = { related: [], alias: [] }; let mode = "";
for (let v = process.argv.slice(2), i = 0; i < v.length; i++) {
  const k = v[i].replace(/^--/, "");
  if (MODES.includes(v[i])) { if (mode) fail("Μία ενέργεια κάθε φορά."); mode = v[i]; }
  else if (v[i].startsWith("--") && [...MULTI, ...ONE].includes(k)) { const x = v[++i]; if (x === undefined) fail(`Λείπει τιμή στο --${k}.`); if (MULTI.includes(k)) o[k].push(x.normalize("NFC")); else o[k] = x.normalize("NFC"); }
  else if (v[i].startsWith("--")) fail("Άγνωστη παράμετρος " + v[i]);
  else args.push(v[i]);
}

/* ---------- Κατάλογος ---------- */
const KINDS = { categories: "Κατηγορίες", techniques: "Τεχνικές" }, kinds = Object.keys(KINDS);
const read = (f) => { try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch (e) { return fail(`το ${f} δεν διαβάζεται: ${e.message}`); } };
const mine = o.file || "etiketes-mou.json", own = fs.existsSync(mine) ? read(mine) : {};
const list = read(path.join(__dirname, "../assets/etiketes.json")), byId = new Map();
for (const k of kinds) { own[k] = own[k] || []; for (const t of own[k]) { const i = list[k].findIndex((x) => x.id === t.id); if (i < 0) list[k].push(t); else list[k][i] = t; } for (const t of list[k]) { t.kind = k; byId.set(t.id, t); } }
// Αν ο κατάλογος συγχωνεύει ανάποδα από το δικό σου αρχείο, ισχύει το δικό σου: η ετικέτα που κράτησες μένει σε χρήση.
const owned = new Set(kinds.flatMap((k) => own[k].map((t) => t.id)));
for (const id of owned) for (let t = byId.get(byId.get(id).merged_into), n = 0; t && t.merged_into && n < 9; n++, t = byId.get(t.merged_into)) if (t.merged_into === id && !owned.has(t.id)) { delete t.merged_into; t.status = "active"; }
const all = kinds.flatMap((k) => list[k]);
// Όνομα ή παλιό όνομα → ετικέτα. Προηγούνται όσες είναι σε χρήση, και ακολουθούνται οι συγχωνεύσεις.
function resolve(name, kind) {
  const k = key(name), pool = kind ? list[kind] : all, live = pool.filter((t) => t.status !== "deprecated");
  let t = live.find((x) => key(x.name) === k) || live.find((x) => (x.aliases || []).some((a) => key(a) === k)) || pool.find((x) => x.id === name || [x.name, ...(x.aliases || [])].some((a) => key(a) === k));
  for (let n = 0; t && t.merged_into && n < 9; n++) t = byId.get(t.merged_into);
  return t;
}
const label = (id) => (byId.get(id) || { name: id }).name;
const mark = (t) => (t.status === "proposed" ? " (νέα)" : "") + (t.definition_needed ? " (;)" : "") + (t.on_hold ? " (σε αναμονή)" : "");
const line = (t) => `- ${t.name}${mark(t)}: ${t.note || ""}` + (t.aliases ? ` [αλλιώς: ${t.aliases.join(", ")}]` : "") + (t.parent ? ` [ειδική του: ${label(t.parent)}]` : "");

if (mode === "--list") {
  const k = args.length ? kinds.filter((x) => key(KINDS[x]).startsWith(key(args[0]).slice(0, 5))) : kinds; if (!k.length) fail("Γράψε κατηγορίες ή τεχνικές.");
  for (const x of k) {
    const L = list[x].filter((t) => t.status !== "deprecated"); say(`## ${KINDS[x]} (${L.length})`);
    for (const g of [...new Set(L.map((t) => t.group || ""))].sort((a, b) => !a - !b)) say((x === "techniques" ? `\n### ${g || "Χωρίς ομάδα"}\n` : "") + L.filter((t) => (t.group || "") === g).map(line).join("\n")); say("");
  }
  process.exit(0);
}
if (mode === "--find") {
  const k = key(args.join(" ")); if (!k) fail("Γράψε λέξη μετά το --find.");
  const hit = all.filter((t) => [t.name, t.note || "", ...(t.aliases || [])].some((s) => key(s).includes(k)));
  for (const x of kinds) { const h = hit.filter((t) => t.kind === x); if (h.length) say(`${KINDS[x]} (${h.length})\n` + h.map((t) => (t.status === "deprecated" ? `- ${t.name}: αποσύρθηκε${t.merged_into ? `, τώρα «${label(t.merged_into)}»` : ""}` : line(t))).join("\n")); }
  if (!hit.length) say("Καμία ετικέτα δεν ταιριάζει."); process.exit(hit.length ? 0 : 1);
}

/* ---------- Νέες ετικέτες ---------- */
const GR = { α: "a", β: "v", γ: "g", δ: "d", ε: "e", ζ: "z", η: "i", θ: "th", ι: "i", κ: "k", λ: "l", μ: "m", ν: "n", ξ: "x", ο: "o", π: "p", ρ: "r", σ: "s", τ: "t", υ: "y", φ: "f", χ: "ch", ψ: "ps", ω: "o" };
const slug = (s) => key(s).replace(/ου/g, "ou").replace(/[α-ω]/g, (c) => GR[c] || "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const today = () => new Date().toISOString().slice(0, 10);
function save(t, msg) {
  const { kind, ...x } = t, L = own[kind], i = L.findIndex((y) => y.id === x.id); if (i < 0) L.push(x); else L[i] = x;
  const J = (k) => `"${k}": [\n${own[k].map(({ kind: _, ...y }) => JSON.stringify(y)).join(",\n")}\n]`;
  fs.writeFileSync(mine, `{\n"updated": "${today()}",\n${kinds.map(J).join(",\n")}\n}\n`); say(`${msg}\nΓράφτηκε στο ${mine}. Κράτησέ το μαζί με τις ασκήσεις σου.`); process.exit(0);
}
const must = (n) => resolve(n) || fail(`δεν υπάρχει ετικέτα «${n}».`, 1);
if (mode === "--add") {
  const kind = kinds.find((x) => key(KINDS[x]).slice(0, 5) === key(args[0] || "").slice(0, 5)), name = (args[1] || "").normalize("NFC").trim();
  if (!kind || !name || args.length > 2) fail('Χρήση: --add τεχνική "Όνομα" --note "σημασία"'); if (!o.note) fail("Γράψε και τη σημασία με --note, αλλιώς σε λίγο καιρό κανείς δεν θα τη θυμάται.");
  if (/[,;]/.test(name.replace(/\([^)]*\)/g, ""))) fail("Το όνομα δεν μπορεί να έχει κόμμα ή ερωτηματικό: χωρίζουν τις ετικέτες.");
  for (const n of [name, ...o.alias]) { const t = resolve(n, kind); if (t) fail(`το «${n}» υπάρχει ήδη: «${t.name}».`, 1); }
  const parent = o.parent && must(o.parent); if (parent && parent.kind !== kind) fail("Η --parent πρέπει να είναι του ίδιου είδους. Για άλλο είδος βάλε --related.", 1);
  let id = `${kind === "categories" ? "cat" : "tech"}-${slug(name)}`; for (let b = id, n = 2; byId.has(id); n++) id = `${b}-${n}`;
  const g = o.group || (parent && parent.group);
  save({ kind, id, name, note: o.note, ...(g && { group: g }), ...(o.alias.length && { aliases: o.alias }), ...(parent && { parent: parent.id }), ...(o.related.length && { related: o.related.map((r) => must(r).id) }), ...(o.example && { example: o.example }), status: "proposed", added: today() }, `Πρόταση: ${name} (νέα)`);
}
if (mode === "--approve" || mode === "--deprecate") {
  if (args.length !== 1) fail(`Χρήση: ${mode} "Όνομα"`);
  // Μόνο με το επίσημο όνομα ή το id: ένα παλιό όνομα μπορεί να οδηγεί σε ετικέτα που πήρε τη θέση άλλης και να άλλαζε εκείνη.
  const exact = (n) => {
    const named = all.filter((x) => x.id === n || key(x.name) === key(n)), live = named.filter((x) => x.status !== "deprecated");
    if (!named.length) fail(`το «${n}» δεν είναι επίσημο όνομα. Είναι άλλο όνομα της «${must(n).name}»: αν εννοείς αυτήν, γράψε το επίσημο.`, 1);
    if (live.length > 1) fail(`το «${n}» υπάρχει δύο φορές. Γράψε το id: ${live.map((x) => x.id).join(" ή ")}.`, 1);
    return live[0] || named[0];
  }, t = exact(args[0]);
  if (mode === "--approve") { if (t.status !== "proposed") fail(`η «${t.name}» δεν είναι πρόταση (${t.status}).`, 1); save({ ...t, status: "active", approved: today() }, `Εγκρίθηκε: ${t.name}`); }
  const into = o.into && exact(o.into); if (into && (into.id === t.id || into.status === "deprecated")) fail("Η --into πρέπει να είναι άλλη ετικέτα, σε χρήση.", 1);
  if (into && into.on_hold) fail(`η «${into.name}» είναι σε αναμονή, δεν δέχεται ακόμη άλλες ετικέτες.`, 1);
  if (t.status === "deprecated") fail(`η «${t.name}» έχει ήδη αποσυρθεί.`, 1);
  save({ ...t, status: "deprecated", ...(into && { merged_into: into.id }) }, `Αποσύρθηκε: ${t.name}${into ? `, τώρα «${into.name}»` : ""}`);
}

/* ---------- Έλεγχος και καταμέτρηση ---------- */
const lost = args.filter((f) => !fs.existsSync(f)); if (!args.length || lost.length) fail(lost.length ? "δεν βρέθηκε " + lost.join(", ") : "δεν δόθηκε αρχείο. Δες τις οδηγίες στην αρχή του tags.cjs.");
const dist = (a, b) => { let p = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = q; } return p[b.length]; };
const near = (k, kind) => list[kind].filter((t) => t.status !== "deprecated").map((t) => [Math.min(...[t.name, ...(t.aliases || [])].map((n) => dist(k, key(n)) / Math.max(k.length, key(n).length))), t.name]).filter(([d]) => d < 0.4).sort((a, b) => a[0] - b[0]).slice(0, 3).map(([, n]) => `«${n}»`);
const count = { categories: new Map(), techniques: new Map() }, bad = [], old = [], fresh = new Set(), guess = new Set(); let lines = 0;
for (const f of args) {
  const src = fs.readFileSync(f, "utf8").normalize("NFC"), base = path.basename(f), year = (base.match(/(?:19|20)\d\d/) || src.match(/^year:\s*(\d{4})/m) || []).slice(-1)[0];
  const L = src.split(/\r?\n/); let cols = null; // στήλες του πίνακα Markdown που διαβάζεται
  const cellsOf = (l) => l.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim()), rule = (l) => /\|/.test(l || "") && cellsOf(l).every((c) => /^:?-+:?$/.test(c));
  const tags = (l, i) => {
    const m = l.match(/^[\s>*_-]*(Κατηγορίες|Τεχνικές)[*_]*:[*_]*\s*(.+)$/); if (m) { cols = null; return [[m[1], m[2]]]; }
    if (!l.includes("|")) { cols = null; return []; }
    if (!cols && rule(L[i + 1])) { cols = cellsOf(l).map((c) => c.replace(/[*_]/g, "")); return []; }
    return !cols ? [] : cellsOf(l).map((c, j) => [cols[j], c]).filter(([k, c]) => Object.values(KINDS).includes(k) && !/^[\s:–—-]*$/.test(c));
  };
  L.forEach((l, i) => { for (const [head, text] of tags(l, i)) {
    lines++; const kind = kinds.find((x) => KINDS[x] === head), at = `${base}:${i + 1}`, seen = new Set();
    for (const raw of text.replace(/[*`]+|(?<![\p{L}\p{N}])_+|_+(?![\p{L}\p{N}])/gu, "").split(/[,;](?![^(]*\))|\s·\s/)) {
      const isNew = /\(νέα\)/.test(raw), text = raw.replace(/\((?:νέα|;)\)/g, "").replace(/\.\s*$/, "").trim(); if (!text) continue;
      let t = resolve(text, kind); const moved = t && t.kind !== kind, other = !t && resolve(text);
      const id = t ? t.id : key(text); if (seen.has(id)) bad.push(`${at}: η «${t ? t.name : text}» υπάρχει δύο φορές`); seen.add(id);
      if (t && t.on_hold) bad.push(`${at}: η «${t.name}» είναι σε αναμονή και δεν μπαίνει ακόμη σε ασκήσεις`);
      if (moved) old.push(`${at}: η «${text}» συγχωνεύτηκε στις ${KINDS[t.kind].toLowerCase()}, ως «${t.name}»`);
      else if (t) {
        if (t.name !== text) (key(t.name) === key(text) ? bad : old).push(`${at}: γράψε «${t.name}» αντί για «${text}»`);
        if (t.status === "deprecated") old.push(`${at}: η «${t.name}» έχει αποσυρθεί`);
        if (t.status === "proposed" && !isNew) bad.push(`${at}: η «${t.name}» είναι πρόταση. Γράψε δίπλα (νέα)`);
        if (t.status === "active" && isNew) bad.push(`${at}: η «${t.name}» υπάρχει ήδη. Σβήσε το (νέα)`);
        if (t.definition_needed) guess.add(t.name);
      } else if (!isNew) { const n = near(key(text), kind); bad.push(`${at}: δεν υπάρχει «${text}» στις ${KINDS[kind].toLowerCase()}. ` + (other ? `Ανήκει στις ${KINDS[other.kind].toLowerCase()}` : n.length ? `Μήπως ${n.join(" ή ")};` : "Αν χρειάζεται, πρότεινέ την με --add και γράψε δίπλα (νέα)")); }
      if (isNew) fresh.add(t ? t.name : text);
      const M = count[t ? t.kind : kind], n = t ? t.name : text, c = M.get(n) || { n: 0, y: {} }; c.n++; if (year) c.y[year] = (c.y[year] || 0) + 1; M.set(n, c);
    }
  } });
}
if (!lines) fail("δεν βρέθηκε γραμμή «Κατηγορίες:» ή «Τεχνικές:», ούτε πίνακας με αυτές τις στήλες.");
if (mode === "--count") for (const k of kinds) say(`${KINDS[k]} (${count[k].size})\n` + [...count[k]].sort((a, b) => a[0].localeCompare(b[0], "el")).map(([n, c]) => `* ${n} (${c.n})` + (Object.keys(c.y).length ? "  " + Object.entries(c.y).map(([y, q]) => (q > 1 ? `${y}×${q}` : y)).join(", ") : "")).join("\n") + "\n");
say(bad.length ? "ΘΕΛΕΙ ΔΙΟΡΘΩΣΗ\n" + bad.map((b) => "  - " + b).join("\n") : `ΣΩΣΤΟ (σύνολα ετικετών ${lines})`);
if (old.length) say("Παλιά ονόματα, μετρούν κανονικά:\n" + old.map((b) => "  - " + b).join("\n"));
if (fresh.size) say("Νέες, θέλουν έγκριση: " + [...fresh].join(", "));
if (guess.size) say("Η σημασία τους θέλει επιβεβαίωση: " + [...guess].join(", "));
process.exit(bad.length ? 1 : 0);
