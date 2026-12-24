#!/usr/bin/env node
'use strict';
// Έλεγχος σχεδίου διαγωνίσματος ή φύλλου ασκήσεων: μονάδες, ροή δυσκολίας, φόρτος ανά τύπο, ύλη.
// Χρήση: node exam-check.cjs plan.md [--exam ekfoniseis.md]
//        node exam-check.cjs --marks ekfoniseis.md [--total 100]
// Κωδικός εξόδου: 0 χωρίς λάθη, 1 με λάθη, 2 σφάλμα χρήσης. Οι παρατηρήσεις δεν αλλάζουν τον κωδικό.
const fs = require('fs');

const LEVELS = ['', 'Γνώση', 'Κατανόηση', 'Εφαρμογή', 'Ανάλυση', 'Σύνθεση', 'Αξιολόγηση'];
const TYPES = [
  ['Σωστό/Λάθος', /^(σωστο|σ\/λ|1$)/], ['Θεωρία', /^(θεωρια|2$)/], ['Αντιστοίχιση', /^(αντιστοιχ|3$)/],
  ['Αποτίμηση εκφράσεων', /^(αποτιμ|εκφρασ|4$)/], ['Μετατροπές', /^(μετατροπ|5$)/],
  ['Συμπλήρωση κενών', /^(συμπληρ|κενα|6$)/], ['Διάγραμμα ροής', /^(διαγραμμα ροης|7$)/],
  ['Κωδικοποίηση', /^(κωδικοπ|8$)/], ['Πίνακας τιμών', /^(πινακας τιμων|τι θα εμφανισει|9$)/],
  ['Τμήμα προγράμματος', /^(τμημα|10$)/], ['Υποπρόγραμμα', /^(υποπρογρ|11$)/],
  ['Εκσφαλμάτωση', /^(εκσφαλμ|ανιχνευσ|αποσφαλμ|12$)/], ['Δομές δεδομένων', /^(δομες|δομη|χειρισμος δομων|13$)/],
  ['Αντικειμενοστρεφής', /^(αντικειμενοστ|14$)/], ['Πρόγραμμα', /^προγραμμα/],
];
// Ύλη 2027 (references/yli.md). Σ = συμπληρωματικό υλικό (Βιβλίο 2).
const UNITS = ('1.1 1.2 1.3 1.4 2.1 2.2 2.3 2.4.1 2.4.2 2.4.3 2.4.4 2.4.5 3.1 3.2 3.3 3.4 3.5 3.6 3.7 4.1 ' +
  '6.1 6.3 6.4.1 6.4.2 6.4.3 6.5 6.7 7.1 7.2 7.3 7.4 7.5 7.6 7.7 7.8 7.9 7.10 8.1 8.2 9.1 9.2 9.3 9.4 ' +
  '10.1 10.2 10.3 10.4 10.5 10.6 13.1 13.2 Σ1.1 Σ1.2 Σ1.3 Σ2.1 Σ3.1 Σ4.1 Σ4.2 Σ4.3 Σ4.4 Σ4.5 Σ4.6 Σ5.1 Σ5.2 Σ5.3').split(' ');
const STAGES = [ // σωρευτικά, με ενδεικτική σειρά διδασκαλίας
  ['ακολουθια', '1 2.1 2.2 2.3 2.4.1 7'], ['επιλογη', '2.4.2 2.4.3 2.4.4 8.1 Σ3'], ['επαναληψη', '2.4.5 8.2'],
  ['μονοδιαστατοι', '3.1 3.2 3.3 3.6 3.7 9.1 9.2 9.4'], ['δισδιαστατοι', '9.3'], ['στοιβα και ουρα', '3.4 3.5 Σ1.1 Σ1.2'],
  ['υποπρογραμματα', '10'], ['λιστες, δεντρα, γραφοι', '4.1 Σ1.3 Σ2'], ['αντικειμενοστρεφης', '6.5 Σ4'],
  ['εκσφαλματωση', '13 Σ5'], ['ολη', '6'],
];

const errors = [], notes = [], info = [];
const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/ς/g, 'σ').trim();
const P = s => plain(s); // τα πρότυπα γράφονται χωρίς τόνους και με σ
for (const t of TYPES) t[1] = new RegExp(t[1].source.replace(/ς/g, 'σ'));
const num = s => parseFloat(String(s).replace(',', '.'));
const r1 = x => String(Math.round(x * 10) / 10).replace('.', ',');
const fixId = s => s.replace(/[*\s.)]/g, '').replace(/^(άσκηση|ασκηση|θέμα|θεμα|ερώτημα|ερωτημα)(?=\d)/i, '').replace(/^[AB]/, c => ({ A: 'Α', B: 'Β' }[c]));
const usage = m => { console.error(m); process.exit(2); };
const read = f => { try { return fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, ''); } catch (e) { return usage('Δεν διαβάζεται: ' + f); } };

const leaves = u => UNITS.filter(x => x === u || x.startsWith(u + '.'));
function scope(text) {
  const out = new Set(), bad = [];
  let t = P(text);
  const drop = [];
  t = t.replace(/χωρισ\s+(.*)$/, (_, x) => { drop.push(...x.split(/[,\s]+/)); return ''; });
  for (let part of t.split(/[,;+]/).map(x => x.trim()).filter(Boolean)) {
    const upto = part.replace(/^(εωσ|μεχρι)\s+(και\s+)?/, '');
    const code = upto.toUpperCase().replace(/^S/, 'Σ').replace(/^ΚΕΦ\S*\s*/, '');
    if (/^Σ?\d+(\.\d+)*$/.test(code)) {
      let l = leaves(code);
      if (upto !== part && l.length) { // «έως κεφάλαιο 8»: με τη σειρά του ίδιου βιβλίου
        const book = UNITS.filter(x => x.startsWith('Σ') === code.startsWith('Σ'));
        l = book.slice(0, book.indexOf(l[l.length - 1]) + 1);
        if (!code.startsWith('Σ')) notes.push(`Ύλη «έως ${code}»: μετρά μόνο το κύριο βιβλίο. Για το συμπληρωματικό πρόσθεσε π.χ. «Σ1.1».`);
      } if (l.length) l.forEach(x => out.add(x)); else bad.push(code);
      continue;
    }
    const alias = { 'πινακεσ': 'δισδιαστατοι', 'ολη η υλη': 'ολη', 'δομεσ': 'λιστεσ', 'ουρα': 'στοιβα', 'δεντρα': 'λιστεσ', 'δενδρα': 'λιστεσ', 'γραφοι': 'λιστεσ', 'κλασεισ': 'αντικειμενοστρεφησ' };
    const key = alias[upto] || upto;
    const i = STAGES.findIndex(s => P(s[0]).startsWith(key));
    if (i < 0 || key.length < 3) { bad.push(part); continue; }
    STAGES.slice(0, i + 1).forEach(s => s[1].split(' ').forEach(c => leaves(c).forEach(x => out.add(x))));
  }
  for (const d of drop.filter(Boolean)) leaves(d.toUpperCase()).forEach(x => out.delete(x));
  return { set: out, bad };
}

// Μονάδες κάθε ερωτήματος μέσα στο κείμενο των εκφωνήσεων. Επιστρέφει id -> { sum, alt }
// Αρίθμηση ασκήσεων (1, 2, ...): «Άσκηση 1», επικεφαλίδα, έντονα ή απλό «1.», με αυτή τη σειρά προτίμησης,
// ώστε οι αριθμημένες προτάσεις μέσα σε μια άσκηση να μη μετρούν ως νέα άσκηση.
const NUMBERED = [/^[#*\s>]*(?:Άσκηση|ΑΣΚΗΣΗ|Θέμα|ΘΕΜΑ|Ερώτημα|ΕΡΩΤΗΜΑ)\s+(\d{1,2})(?!\d)/, /^\s*#+\s*\**(\d{1,2})(?=[.)*\s:]|$)/,
  /^\s*\*\*(\d{1,2})(?=[.)*\s:])/, /^(\d{1,2})[.)](?=\s)/];
function numberStyle(lines, ids) {
  let best = null, top = 0;
  for (const re of NUMBERED) {
    const f = new Set(lines.map(l => (l.match(re) || [])[1]).filter(x => x && (!ids || ids.has(x))));
    if (f.size > top) { best = re; top = f.size; }
    // το πρώτο ύφος που φτάνει· αλλιώς μια λίστα μέσα σε άσκηση θα κέρδιζε τις επικεφαλίδες
    if (f.size && (!ids || f.size >= Math.min(2, ids.size))) return re;
  }
  return best;
}
function marksIn(text, ids) {
  const nre = !ids || [...ids].some(x => /^\d+$/.test(x)) ? numberStyle(text.replace(/```[\s\S]*?```/g, '').split(/\r?\n/), ids) : null;
  // χωρίς σχέδιο το σκέτο «1.» δεν ξεχωρίζει από λίστα, και σε διαγώνισμα με Α1, Β2 μετρά μόνο το ρητό «Άσκηση 1»
  const lettered = /^[#*\s>|-]*[ΑΒΓΔAB]\s?\d{1,2}(?=[.)*\s:(|]|$)/m.test(text);
  const style = !ids && (nre === NUMBERED[3] || lettered && nre !== NUMBERED[0]) ? null : nre;
  const items = new Map(); let cur = null, theme = null, skip = false, fence = false;
  let sub = 0, subMarks = false, subGap = false, blank = false; // λίστα 1, 2, 3 μέσα σε άσκηση
  // Μια λίστα ξεκινά πάντα από το 1 ενώ είμαστε ήδη σε άσκηση, και συνεχίζει με τον επόμενο αριθμό.
  const isExercise = (n, line) => {
    if (style === NUMBERED[0] || cur === null) return true;
    if (!sub) { if (n !== 1) return true; sub = 1; subMarks = subGap = false; return false; }
    if (n === 1) { sub = 1; return false; }
    if (n !== sub + 1) return true;
    const next = n === +cur + 1 && (subMarks || (blank && !subGap && sub > 1) || /[Μμ]ονάδ/.test(line));
    if (!next) { sub = n; if (blank) subGap = true; }
    return next;
  };
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim()) { blank = true; continue; }

    if (/^\s*```/.test(line)) { fence = !fence; continue; }
    if (!fence) {
      const th = line.match(/^[#*\s]*(?:Θέμα|ΘΕΜΑ)\s+([ΑΒΓΔAB])(?![Α-Ωα-ωά-ώ])/);
      if (th) { theme = fixId(th[1]); cur = theme; skip = false; continue; }
      const it = line.match(/^[#*\s>|-]*([ΑΒΓΔAB]\s?\d{1,2})(?=[.)*\s:(|]|$)/);
      if (it) { cur = fixId(it[1]); skip = false; }
      const nm = style && line.match(style);
      // και όσες λείπουν από το σχέδιο, για να μη χρεωθούν στην προηγούμενη
      if (nm && isExercise(+nm[1], line)) { cur = nm[1]; skip = false; sub = 0; }
      if (/^[#*\s]*(ενδεικτικ\S+\s+)?(λυσ(η|εισ)|απαντησ(η|εισ))(?![α-ω])/.test(P(line))) skip = true;
    }
    blank = false;
    if (skip || fence && !/[Μμ]ον[άα]δ/.test(line)) continue;
    const re = /(μονάδ(?:ες|α)|Μονάδ(?:ες|α)|ΜΟΝΑΔ(?:ΕΣ|Α))\s*:?\s*(?:\d+\s*[x×*]\s*\d+\s*=\s*)?(\d+(?:[.,]\d+)?)|(\d+(?:[.,]\d+)?)\s+(μονάδ(?:ες|α))(?!\s*:?\s*\d)/g;
    for (let m; (m = re.exec(line));) {
      const id = cur || '?';
      if (!items.has(id)) items.set(id, []);
      if (sub) subMarks = true;
      items.get(id).push({ v: num(m[2] || m[3]), big: /^Μ/.test(m[1] || '') });
    }
  }
  const out = new Map();
  out.decimals = [...items].filter(([, l]) => l.some(x => !Number.isInteger(x.v))).map(([id]) => id);
  for (const [id, l] of items) {
    const all = l.reduce((s, x) => s + x.v, 0);
    const big = l.filter(x => x.big), small = l.filter(x => !x.big);
    const ss = small.reduce((s, x) => s + x.v, 0);
    // «Μονάδες 5» μαζί με ανάλυση «(μονάδες 2) ... (μονάδες 3)»: το σύνολο δεν μετρά δύο φορές
    if (big.length === 1 && small.length) {
      if (big[0].v === ss) out.set(id, { sum: ss });
      else out.set(id, { sum: big[0].v, note: `σύνολο ${r1(big[0].v)} αλλά η ανάλυση δίνει ${r1(ss)}` });
    } else out.set(id, { sum: all });
  }
  return out;
}

function parsePlan(text) {
  const meta = {}, rows = []; let head = null;
  text.split(/\r?\n/).forEach((line, n) => {
    const kv = line.match(/^\s*([Α-Ωα-ωά-ώΆ-Ώ]+)\s*:\s*(.+?)\s*$/);
    if (kv && !head) { meta[P(kv[1])] = kv[2]; return; }
    if (!/^\s*\|/.test(line)) return;
    const c = line.trim().replace(/^\||\|$/g, '').split('|').map(x => x.trim());
    if (/^:?-+:?$/.test(c[0])) return;
    if (!head) { head = c.map(P); return; }
    const get = k => { const i = head.findIndex(h => h.startsWith(k)); return i < 0 ? '' : c[i] || ''; };
    const id = fixId(get('ερωτημα'));
    if (!id) return;
    const lv = get('επιπεδο'), li = /^\d$/.test(lv) ? +lv : LEVELS.findIndex(x => x && P(x) === P(lv));
    rows.push({ id, line: n + 1, marks: num(get('μοναδεσ')), rawMarks: get('μοναδεσ'), type: get('τυποσ'), level: li, rawLevel: lv,
      units: get('υλη').split(/[,\s]+/).filter(Boolean).map(x => x.toUpperCase().replace(/^S/, 'Σ')) });
  });
  return { meta, rows };
}

const args = process.argv.slice(2);
const opt = n => { const i = args.indexOf(n); if (i < 0) return null; const v = args[i + 1]; if (!v) usage('Λείπει τιμή για ' + n); args.splice(i, 2); return v; };
const marksFile = opt('--marks'), totalArg = opt('--total'), examFile = opt('--exam');

const fractions = f => {
  if (f.length) notes.push(`Δεκαδικές μονάδες (${f.join(', ')}). Στις Πανελλαδικές οι μονάδες είναι ακέραιες.`);
};
function finish() {
  info.forEach(x => console.log(x));
  if (errors.length) console.log('\nΛΑΘΗ'), errors.forEach(x => console.log('  ✗ ' + x));
  if (notes.length) console.log('\nΠΑΡΑΤΗΡΗΣΕΙΣ (κρίνει ο δημιουργός)'), notes.forEach(x => console.log('  • ' + x));
  console.log('\n' + (errors.length ? `Λάθη: ${errors.length}` : 'Χωρίς λάθη') + `, παρατηρήσεις: ${notes.length}`);
  process.exit(errors.length ? 1 : 0);
}

if (marksFile) {
  const m = marksIn(read(marksFile)); let sum = 0; const th = {};
  for (const [id, x] of m) { sum += x.sum; th[id[0]] = (th[id[0]] || 0) + x.sum; if (x.note) errors.push(`${id}: ${x.note}`); }
  info.push('Μονάδες ανά ερώτημα: ' + [...m].map(([i, x]) => `${i}=${r1(x.sum)}`).join(', '));
  const named = Object.entries(th).filter(([k]) => /[ΑΒΓΔ]/.test(k));
  info.push((named.length ? 'Ανά θέμα: ' + named.map(([k, v]) => `${k}=${r1(v)}`).join(', ') + '. ' : '') + `Σύνολο: ${r1(sum)}`);
  fractions(m.decimals);
  if (!m.size) errors.push('Δεν βρέθηκαν μονάδες στο κείμενο.');
  if (m.has('?')) notes.push('Υπάρχουν μονάδες χωρίς αναγνωρισμένο ερώτημα, οπότε ανάλυση και σύνολο ίσως μέτρησαν μαζί. Αρίθμησε «Άσκηση 1» ή «Α1».');
  const want = num(totalArg || 100);
  if (!(want > 0)) usage('Το --total θέλει αριθμό');
  if (Math.abs(sum - want) > 1e-6) errors.push(`Σύνολο ${r1(sum)} αντί για ${r1(want)} (${sum > want ? 'περισσεύουν' : 'λείπουν'} ${r1(Math.abs(sum - want))}).`);
  finish();
}
if (args.length !== 1 || args[0].startsWith('-')) usage('Χρήση: node exam-check.cjs plan.md [--exam ekfoniseis.md]\n       node exam-check.cjs --marks ekfoniseis.md [--total 100]');

const { meta, rows } = parsePlan(read(args[0]));
if (!rows.length) usage('Το σχέδιο δεν έχει πίνακα με στήλες: Ερώτημα, Μονάδες, Τύπος, Επίπεδο, Ύλη');
const known = ['τιτλοσ', 'ειδοσ', 'συνολο', 'θεματα', 'υλη'];
Object.keys(meta).filter(k => !known.includes(k)).forEach(k => notes.push(`Άγνωστη ρύθμιση «${k}», αγνοήθηκε.`));
const isExam = !/^ασκησ/.test(P(meta['ειδοσ'] || 'διαγωνισμα'));
const seen = new Set();
for (const r of rows) {
  if (seen.has(r.id)) errors.push(`Το ${r.id} υπάρχει δύο φορές στο σχέδιο.`); seen.add(r.id);
  if (!(r.marks > 0)) { errors.push(`${r.id}: μη έγκυρες μονάδες «${r.rawMarks}».`); r.marks = 0; }
  if (!(r.level >= 1 && r.level <= 6)) { errors.push(`${r.id}: άγνωστο επίπεδο «${r.rawLevel}» (1 έως 6 ή ${LEVELS.slice(1).join(', ')}).`); r.level = 0; }
  const first = P(r.type.split('+')[0]);
  const t = TYPES.find(x => x[1].test(first));
  r.t = t ? t[0] : (r.type.split('+')[0].trim() || 'χωρίς τύπο');
  if (!r.type) errors.push(`${r.id}: λείπει ο τύπος.`); else if (!t) notes.push(`${r.id}: τύπος «${r.t}» εκτός προφίλ. Αν είναι σκόπιμα νέος τύπος, εντάξει.`);
}
const sum = rows.reduce((s, r) => s + r.marks, 0);
const themes = {}; rows.forEach(r => (themes[r.id[0]] = themes[r.id[0]] || []).push(r));
const tm = l => l.reduce((s, r) => s + r.marks, 0);
const avg = l => { const v = l.filter(r => r.level); const w = tm(v); return w ? v.reduce((s, r) => s + r.marks * r.level, 0) / w : 0; };

// 1. Μονάδες
info.push('ΜΟΝΑΔΕΣ  ' + (isExam ? Object.keys(themes).map(k => `${k}: ${r1(tm(themes[k]))}`).join('  ') + '  ' : '') + `Σύνολο: ${r1(sum)}`);
const want = meta['συνολο'] ? num(meta['συνολο']) : isExam ? 100 : null;
if (want !== null && !(want > 0)) errors.push(`Μη έγκυρο σύνολο «${meta['συνολο']}».`);
else if (want !== null && Math.abs(sum - want) > 1e-6) errors.push(`Σύνολο ${r1(sum)} αντί για ${r1(want)} (${sum > want ? 'περισσεύουν' : 'λείπουν'} ${r1(Math.abs(sum - want))}).`);
if (meta['θεματα']) {
  const w = meta['θεματα'].split(/\s*[-–,]\s*/).map(num), ks = Object.keys(themes);
  if (w.length !== ks.length) errors.push(`Η ρύθμιση «θέματα» έχει ${w.length} τιμές, το σχέδιο ${ks.length} θέματα.`);
  else ks.forEach((k, i) => { if (Math.abs(tm(themes[k]) - w[i]) > 1e-6) errors.push(`Θέμα ${k}: ${r1(tm(themes[k]))} μονάδες αντί για ${r1(w[i])}.`); });
}
const decimals = new Set(rows.filter(r => !Number.isInteger(r.marks)).map(r => r.id));
if (examFile) {
  const m = marksIn(read(examFile), seen);
  m.decimals.forEach(id => decimals.add(id));
  if (!m.size) errors.push('Δεν βρέθηκαν μονάδες στις εκφωνήσεις.');
  for (const r of rows) {
    const x = m.get(r.id);
    if (!x) errors.push(`${r.id}: δεν βρέθηκαν μονάδες στις εκφωνήσεις.`);
    else if (x.note) errors.push(`${r.id}: ${x.note} (εκφωνήσεις).`);
    else if (Math.abs(x.sum - r.marks) > 1e-6) errors.push(`${r.id}: ${r1(x.sum)} μονάδες στις εκφωνήσεις, ${r1(r.marks)} στο σχέδιο.`);
  }
  for (const id of m.keys()) if (!seen.has(id)) errors.push(`${id}: υπάρχει στις εκφωνήσεις αλλά όχι στο σχέδιο.`);
}

fractions([...decimals]);

// 2. Ροή δυσκολίας
info.push('\nΡΟΗ (μέσο επίπεδο Bloom με βάρος τις μονάδες, ανεπίσημη κλίμακα 1 έως 6)');
const ks = Object.keys(themes);
if (isExam) {
  for (const k of ks) info.push(`  ${k}  ${r1(avg(themes[k])).padEnd(4)} ${'█'.repeat(Math.round(avg(themes[k]) * 4))}   ${themes[k].map(r => r.id + ':' + r.level).join(' ')}`);
  ks.forEach((k, i) => { if (i && avg(themes[k]) < avg(themes[ks[i - 1]]) - 0.05) notes.push(`Ροή: το Θέμα ${k} (${r1(avg(themes[k]))}) βγαίνει ευκολότερο από το ${ks[i - 1]} (${r1(avg(themes[ks[i - 1]]))}).`); });
  for (const r of themes['Α'] || []) if (r.level >= 4) notes.push(`${r.id}: επίπεδο «${LEVELS[r.level]}» στο Θέμα Α. Ταιριάζει στο Β ή θέλει απλούστευση.`);
  const b = themes['Β']; if (b && b.every(r => r.level <= 2)) notes.push('Θέμα Β: μόνο ανάκληση και κατανόηση. Χρειάζεται τουλάχιστον ένα ερώτημα εφαρμογής ή ανάλυσης.');
  for (const k of ['Γ', 'Δ']) {
    const l = themes[k]; if (!l) continue;
    if (l.every(r => r.level <= 3)) notes.push(`Θέμα ${k}: κανένα ερώτημα ανάλυσης ή σύνθεσης, δεν ξεχωρίζει τους πολύ καλά προετοιμασμένους.`);
    if (l.length > 1 && l[0].level > avg(l)) notes.push(`Θέμα ${k}: ξεκινά με δύσκολο ερώτημα (${l[0].id}). Βάλε πρώτα δηλώσεις ή είσοδο.`);
  }
  for (const r of rows) if (r.level === 6) notes.push(`${r.id}: επίπεδο «Αξιολόγηση», ασυνήθιστο για Πανελλαδικές. Έλεγξε ότι βαθμολογείται αντικειμενικά.`);
}
const byLevel = LEVELS.slice(1).map((n, i) => [n, tm(rows.filter(r => r.level === i + 1))]).filter(x => x[1]);
info.push('  Μονάδες ανά επίπεδο: ' + byLevel.map(([n, v]) => `${n} ${r1(v)}`).join(', '));

// 3. Φόρτος ανά τύπο. Στο διαγώνισμα μετρούν τα Α και Β, γιατί τα Γ και Δ είναι πάντα προγράμματα.
const pool = isExam ? rows.filter(r => 'ΑΒ'.includes(r.id[0])) : rows;
if (pool.length) {
  const tot = tm(pool), by = {};
  pool.forEach(r => { const x = by[r.t] = by[r.t] || { m: 0, ids: [] }; x.m += r.marks; x.ids.push(r.id); });
  const list = Object.entries(by).sort((a, b) => b[1].m - a[1].m);
  info.push(`\nΤΥΠΟΙ ${isExam ? '(Θέματα Α και Β)' : ''}`);
  list.forEach(([t, x]) => info.push(`  ${t.padEnd(22)} ${r1(x.m).padStart(4)} μον.  ${String(Math.round(100 * x.m / tot)).padStart(3)}%  ${x.ids.join(', ')}`));
  if (isExam && themes['Α'] && themes['Β']) {
    for (const [t, x] of list) {
      if (x.m / tot > 1 / 3 + 1e-9) notes.push(`Φόρτος: ο τύπος «${t}» πιάνει ${Math.round(100 * x.m / tot)}% των Α και Β (${x.ids.join(', ')}). Στις Πανελλαδικές σπάνια ξεπερνά το 33%.`);
      if (x.ids.length > 2) notes.push(`Φόρτος: «${t}» σε ${x.ids.length} ερωτήματα (${x.ids.join(', ')}). Στις Πανελλαδικές συνήθως έως 2.`);
    }
    if (list.length < 5) notes.push(`Ποικιλία: ${list.length} τύποι στα Α και Β. Στις Πανελλαδικές από το 2022 είναι τουλάχιστον 5.`);
  } else if (list.length > 1 && list[0][1].m / tot > 0.6) notes.push(`Φόρτος: ο τύπος «${list[0][0]}» πιάνει ${Math.round(100 * list[0][1].m / tot)}%. Αν είναι φύλλο εξάσκησης σε αυτόν τον τύπο, εντάξει.`);
}

// 4. Ύλη
info.push('\nΥΛΗ  ' + (meta['υλη'] || 'δεν δηλώθηκε'));
if (!meta['υλη']) errors.push('Δεν δηλώθηκε μέχρι ποιο σημείο της ύλης πάει. Ρώτησε τον δημιουργό και γράψε «ύλη: ...».');
else {
  const { set, bad } = scope(meta['υλη']);
  bad.forEach(b => errors.push(`Ύλη: δεν αναγνωρίζεται το «${b}».`));
  const use = {};
  for (const r of rows) {
    if (!r.units.length) notes.push(`${r.id}: δεν γράφτηκε παράγραφος ύλης, δεν ελέγχθηκε.`);
    for (const u of r.units) {
      const l = leaves(u); (use[u] = use[u] || []).push(r);
      if (!l.length) errors.push(`${r.id}: η παράγραφος ${u} δεν είναι στην εξεταστέα ύλη 2027.`);
      else if (!l.every(x => set.has(x))) errors.push(`${r.id}: η παράγραφος ${u} είναι έξω από την ύλη του διαγωνίσματος.`);
    }
  }
  if (isExam) for (const [u, l] of Object.entries(use)) {
    const ab = l.filter(r => 'ΑΒ'.includes(r.id[0]));
    if (ab.length > 2) notes.push(`Η παράγραφος ${u} εξετάζεται σε ${ab.length} ερωτήματα των Α και Β (${ab.map(r => r.id).join(', ')}).`);
  }
  if (examFile) {
    const raw = read(examFile), blocks = raw.match(/```[^\n]*\n[\s\S]*?```/g) || [], prose = raw.replace(/```[\s\S]*?```/g, '');
    const index = '(?:\\d+|[Α-Ωα-ωA-Za-z](?:\\s*[-+]\\s*\\d+)?)', array = new RegExp(`[Α-ΩΆ-Ώα-ωά-ώA-Za-z_][Α-ΩΆ-Ώα-ωά-ώA-Za-z_0-9]*\\[\\s*${index}(?:\\s*,\\s*${index})?\\s*\\](?!\\()`, 'g');
    const inline = [...(prose.match(/`[^`\n]+`/g) || []).map(x => x.slice(1, -1)), ...(prose.replace(/`[^`\n]+`/g, ' ').match(array) || [])];
    const code = P(blocks.filter(b => !/^```(tikz|text|latex)/.test(b)).concat(inline).join('\n').replace(/'[^'\n]*'|"[^"\n]*"|‘[^’\n]*’|!.*$/gm, ''));
    const has = u => set.has(u);
    const W = w => new RegExp(`(^|[^α-ωa-z_0-9])(${w})(?![α-ωa-z_0-9])`, 'm');
    const rules = [
      ['επιλογή (ΑΝ)', W('αν'), has('8.1') || has('2.4.2')], ['ΕΠΙΛΕΞΕ', W('επιλεξε'), has('Σ3.1') || has('8.1')],
      ['επανάληψη', W('για|οσο|μεχρισ_οτου|αρχη_επαναληψησ'), has('8.2') || has('2.4.5')],
      ['πίνακα', /[α-ωa-z_0-9]\[/, has('9.1') || has('3.3')], ['δισδιάστατο πίνακα', /[α-ωa-z_0-9]\[[^\]\n]*,/, has('9.3')],
      ['υποπρόγραμμα', W('συναρτηση|διαδικασια|καλεσε'), leaves('10').some(has)],
    ];
    for (const [n, re, ok] of rules) if (!ok && re.test(code)) errors.push(`Οι εκφωνήσεις έχουν κώδικα με ${n}, που είναι έξω από την ύλη του διαγωνίσματος.`);
  }
}
finish();
