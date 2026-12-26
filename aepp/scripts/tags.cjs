#!/usr/bin/env node
"use strict";
/*
 * Έλεγχος και καταμέτρηση ετικετών. Οι κατάλογοι διαβάζονται από το references/etiketes.md.
 *
 *   node tags.cjs askisi.md ...           ελέγχει τις γραμμές «Κατηγορίες: α, β» και «Τεχνικές: γ, δ»
 *   node tags.cjs --count a.md b.md       πλήθος ανά ετικέτα, για ευρετήριο
 *   node tags.cjs --find λέξη             ετικέτες που περιέχουν τη λέξη. Χωρίς λέξη, όλες
 *
 * Κωδικοί εξόδου: 0 σωστό, 1 βρέθηκαν λάθη, 2 λάθος χρήση ή καμία γραμμή ετικετών.
 */
const fs = require("fs"), path = require("path");
const say = (s) => process.stdout.write(s + "\n");
const KINDS = ["Κατηγορίες", "Τεχνικές"];
// Σύγκριση χωρίς τόνους, κεφαλαία, κενά και διαφορές στην παύλα.
const key = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/ς/g, "σ").replace(/[‐-―−]/g, "-").replace(/\s*-\s*/g, "-").replace(/\s+/g, " ").trim();

const list = { Κατηγορίες: [], Τεχνικές: [] };
let sec = "", part = "";
for (const l of fs.readFileSync(path.join(__dirname, "../references/etiketes.md"), "utf8").split(/\r?\n/)) {
  let m;
  if ((m = l.match(/^## (.+)/))) { sec = m[1].trim(); part = ""; }
  else if (/^Προτεινόμενες/.test(sec) && (m = l.match(/^(Κατηγορίες|Τεχνικές):$/))) part = m[1];
  else if ((m = l.match(/^- \*\*(.+?)\*\*( \(;\))?: (.*)/))) {
    const kind = KINDS.includes(sec) ? sec : part;
    if (kind) list[kind].push({ name: m[1], key: key(m[1]), guess: !!m[2], fresh: !!part, note: m[3] });
  }
}
const mark = (t) => (t.fresh ? " (νέα)" : "") + (t.guess ? " (;)" : "");

const args = process.argv.slice(2), mode = ["--count", "--find"].includes(args[0]) ? args.shift() : "";
if (mode === "--find") {
  const k = key(args.join(" ")); let n = 0;
  for (const kind of KINDS) { const hit = list[kind].filter((t) => t.key.includes(k)); n += hit.length; if (hit.length) say(`${kind} (${hit.length})\n` + hit.map((t) => `  ${t.name}${mark(t)}: ${t.note}`).join("\n")); }
  if (!n) say("Καμία ετικέτα δεν ταιριάζει.");
  process.exit(n ? 0 : 1);
}
const lost = args.filter((f) => !fs.existsSync(f));
if (!args.length || lost.length || args.some((a) => a.startsWith("--"))) { say(lost.length ? "Δεν βρέθηκε: " + lost.join(", ") : "Χρήση: node tags.cjs [--count] αρχείο.md ... ή --find λέξη"); process.exit(2); }

const dist = (a, b) => { let p = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = q; } return p[b.length]; };
const near = (k, kind) => list[kind].map((t) => [dist(k, t.key) / Math.max(k.length, t.key.length), t.name]).filter(([d]) => d < 0.4).sort((a, b) => a[0] - b[0]).slice(0, 3).map(([, n]) => `«${n}»`);
const count = { Κατηγορίες: new Map(), Τεχνικές: new Map() }, bad = [], fresh = new Set(), guess = new Set(); let lines = 0;
for (const f of args) fs.readFileSync(f, "utf8").normalize("NFC").split(/\r?\n/).forEach((l, i) => {
  const m = l.match(/^[\s>*_-]*(Κατηγορίες|Τεχνικές)[*_]*:[*_]*\s*(.+)$/); if (!m) return;
  lines++; const kind = m[1], at = `${path.basename(f)}:${i + 1}`, seen = new Set();
  for (const raw of m[2].replace(/[*_`]+/g, "").split(/[,;](?![^(]*\))|\s·\s/)) {
    const isNew = /\(νέα\)/.test(raw), text = raw.replace(/\((?:νέα|;)\)/g, "").replace(/\.\s*$/, "").trim(); if (!text) continue;
    const k = key(text), t = list[kind].find((x) => x.key === k), other = KINDS.find((x) => x !== kind);
    if (seen.has(k)) bad.push(`${at}: η «${text}» υπάρχει δύο φορές`); seen.add(k);
    if (t) {
      if (t.name !== text) bad.push(`${at}: γράψε «${t.name}» αντί για «${text}»`);
      if (t.fresh && !isNew) bad.push(`${at}: η «${t.name}» είναι προτεινόμενη. Γράψε δίπλα (νέα)`);
      if (!t.fresh && isNew) bad.push(`${at}: η «${t.name}» υπάρχει ήδη. Σβήσε το (νέα)`);
      if (t.guess) guess.add(t.name);
    } else if (!isNew) {
      const n = near(k, kind);
      bad.push(`${at}: δεν υπάρχει «${text}» στις ${kind.toLowerCase()}. ` + (list[other].some((x) => x.key === k) ? `Ανήκει στις ${other.toLowerCase()}` : n.length ? `Μήπως ${n.join(" ή ")};` : "Αν χρειάζεται, γράψε δίπλα (νέα)"));
    }
    if (isNew) fresh.add(t ? t.name : text);
    const name = t ? t.name : text; count[kind].set(name, (count[kind].get(name) || 0) + 1);
  }
});
if (!lines) { say("Δεν βρέθηκε γραμμή «Κατηγορίες:» ή «Τεχνικές:»."); process.exit(2); }
if (mode === "--count") for (const kind of KINDS) say(`${kind} (${count[kind].size})\n` + [...count[kind]].sort((a, b) => a[0].localeCompare(b[0], "el")).map(([n, c]) => `* ${n} (${c})`).join("\n") + "\n");
say(bad.length ? "ΘΕΛΕΙ ΔΙΟΡΘΩΣΗ\n" + bad.map((b) => "  - " + b).join("\n") : `ΣΩΣΤΟ (γραμμές ${lines})`);
if (fresh.size) say("Νέες, θέλουν έγκριση: " + [...fresh].join(", "));
if (guess.size) say("Αβέβαιη σημασία, ρώτα: " + [...guess].join(", "));
process.exit(bad.length ? 1 : 0);
