# Διαγράμματα ροής

Περιεχόμενα: κανόνες, σχεδίαση, δέντρα και γράφοι, διπλά συνδεδεμένες λίστες, διαγράμματα κλάσεων, από διάγραμμα σε ΓΛΩΣΣΑ, λύση με πίνακα τιμών, ασκήσεις.

Πρότυπο είναι το **aepp-flow v1.9**: το στιλ στο `assets/aepp-flow.sty` και οι κανόνες παρακάτω. Αν ο εκπαιδευτικός δώσει νεότερο στιλ ή κανόνες, ισχύουν εκείνα.

## Κανόνες

| Σχήμα | Χρήση |
|---|---|
| Έλλειψη (`term`) | Αρχή, Τέλος |
| Παραλληλόγραμμο (`io`) | Διάβασε, Εμφάνισε, Εκτύπωσε |
| Ορθογώνιο (`proc`) | εκχώρηση, υπολογισμός |
| Ρόμβος (`cond`) | κάθε συνθήκη: `ΑΝ`, `ΟΣΟ`, `ΜΕΧΡΙΣ_ΟΤΟΥ` και η συνθήκη της `ΓΙΑ` |

- Μόνο ορθές γωνίες. Καμία γραμμή δεν κόβει άλλη γραμμή ή σχήμα.
- Στον ρόμβο μπαίνουμε από πάνω. Σε επιλογή, **ΑΛΗΘΗΣ δεξιά** και **ΨΕΥΔΗΣ αριστερά**, και οι δύο κλάδοι καταλήγουν στο ΤΕΛΟΣ_ΑΝ.
- `ΟΣΟ`, `ΓΙΑ`: η επιστροφή ανεβαίνει από δεξιά και ενώνεται **πάνω** από τον ρόμβο. ΑΛΗΘΗΣ προς τα κάτω, στο σώμα. ΨΕΥΔΗΣ βγαίνει αριστερά και περνά κάτω από όλο τον βρόχο. Με το χέρι γίνεται και αντίστροφα: αν το ΨΕΥΔΗΣ βγαίνει δεξιά σε διπλανό σχήμα, η επιστροφή ανεβαίνει από αριστερά, πάλι πάνω από τον ρόμβο.
- `ΜΕΧΡΙΣ_ΟΤΟΥ`: ο ρόμβος μετά το σώμα. Με ΨΕΥΔΗΣ επιστρέφει πάνω από την πρώτη εντολή, με ΑΛΗΘΗΣ συνεχίζει κάτω.
- **ΤΕΛΟΣ_ΑΝ**: προτίμησε δύο κάθετα βέλη που πέφτουν πάνω σε μία οριζόντια γραμμή. Η γραμμή προεξέχει λίγο από τα βέλη. Αν οι κλάδοι φτάνουν σε αυτήν χωρίς αιχμή (`line`), τελειώνει ακριβώς στον πρώτο και στον τελευταίο κλάδο, χωρίς προεξοχή. Η ροή συνεχίζει κάτω από τη συνθήκη. Ισχύει και όταν ένας κλάδος είναι κενός. Σε `ΑΛΛΙΩΣ_ΑΝ` και `ΕΠΙΛΕΞΕ` όλοι οι κλάδοι πέφτουν στην ίδια γραμμή και η ροή συνεχίζει κάτω από την πρώτη συνθήκη, ώστε ο κύριος άξονας να μένει ευθεία.
- **Είσοδος από πάνω**: σε κάθε παραλληλόγραμμο και ορθογώνιο μπαίνουμε από το `.north`. Το βέλος βγαίνει οριζόντια από τη συνθήκη, φτάνει στο x του σχήματος και πέφτει κατακόρυφα, ώστε να μην περνά δίπλα ή πάνω από άλλο σχήμα.
- **Κλιμάκωση εξόδων**: όταν μια επιλογή έχει τρεις ή περισσότερες παράλληλες εξόδους (`Εμφάνισε`, εκχώρηση), κάθε επόμενη κατεβαίνει τουλάχιστον 1 cm (π.χ. y = 2.8, 1.8, 0.8, -0.2), ώστε οι πλάγιες γωνίες να μην ακουμπούν. Η γραμμή ΤΕΛΟΣ_ΑΝ μπαίνει 1,6 cm ή περισσότερο κάτω από το κέντρο της χαμηλότερης. Μετρούν και οι έξοδοι των εμφωλευμένων επιλογών. Στο απλό `ΑΝ ... ΑΛΛΙΩΣ`, με μία έξοδο σε κάθε κλάδο, οι δύο έξοδοι μένουν στο ίδιο ύψος, εκτός αν βρίσκεται μέσα σε επιλογή με περισσότερες εξόδους.
- **Χώρος για την ετικέτα σε οριζόντιο βέλος**: αν ένα σχήμα μπαίνει δίπλα στον ρόμβο και το βέλος πάει κατευθείαν σε αυτό (π.χ. το σώμα ενός βρόχου στα δεξιά της συνθήκης), άφησε τουλάχιστον 2,5 cm κενό από την κορυφή του ρόμβου ως την πλευρά του σχήματος. Με σχήματα συνηθισμένου μεγέθους τα δύο κέντρα απέχουν 4,8 με 5,2 cm. Με μεγαλύτερα σχήματα μέτρησε το κενό, όχι τα κέντρα. Το ΑΛΗΘΗΣ ή ΨΕΥΔΗΣ μπαίνει στη μέση του βέλους, λίγο πάνω από τη γραμμή, χωρίς να ακουμπά κανένα από τα δύο σχήματα. Η διάταξη αυτή γίνεται μόνο με το χέρι και είναι εξαίρεση: εδώ δεν ισχύουν η είσοδος από πάνω, το ΑΛΗΘΗΣ προς τα κάτω και η ετικέτα δίπλα στην κορυφή. Το script μπαίνει πάντα από πάνω.
- Πριν από κάθε αιχμή φαίνεται πάντα γραμμή, τουλάχιστον 0,5 cm. Ποτέ σκέτη αιχμή. Άρα δύο διαδοχικά σχήματα απέχουν τουλάχιστον 0,75 cm από πλευρά σε πλευρά, δηλαδή περίπου 1,6 cm από κέντρο σε κέντρο για σχήματα μίας γραμμής. Ο ρόμβος είναι ψηλότερος και θέλει περισσότερο. Το script αφήνει 1 cm.
- **Διάβασε, Εμφάνισε, Εκτύπωσε σε μία γραμμή**: το κείμενο του παραλληλογράμμου δεν σπάει (όχι `\\` στο TikZ), ώστε το σχήμα να μένει χαμηλό. Αν το μήνυμα είναι μεγάλο, το σχήμα γίνεται πιο μακρύ, όχι πιο ψηλό, και τα διπλανά απομακρύνονται.
- **Εξαίρεση, μεγάλα μηνύματα σε παράλληλους κλάδους**: αν ένα Εμφάνισε πέφτει πάνω σε διπλανό σχήμα, περνά ξυστά από γραμμή επιστροφής ή κάνει το διάγραμμα πολύ πλατύ, το κείμενο σπάει: η λέξη ΓΡΑΨΕ στην πρώτη γραμμή και το μήνυμα από κάτω, `ΓΡΑΨΕ\\"ΤΟΥΛΑΧΙΣΤΟΝ\\ΤΕΤΡΑΨΗΦΙΟΣ"`. Σπάσε με τον ίδιο τρόπο και τα υπόλοιπα της ίδιας επιλογής, για να μοιάζουν. Με `io/.append style={inner xsep=4pt, inner ysep=5pt}` το κείμενο δεν ακουμπά τις πλευρές. Το ψηλότερο σχήμα θέλει και πιο χαμηλή γραμμή ΤΕΛΟΣ_ΑΝ. Στο `flow.cjs` το κάνει η παράμετρος `--wrap`, μόνο στις επιλογές που έχουν τέτοιο μήνυμα.
- **Διπλανά σχήματα δεν ακουμπούν**: τουλάχιστον 0,5 cm από πλευρά σε πλευρά, και σε διαφορετικούς κλάδους. Το `proc` έχει πλάτος τουλάχιστον 3 cm, άρα κέντρα σε x = -1,6 και x = 1,6 σχεδόν ακουμπούν. Σε εμφωλευμένη επιλογή βρες πρώτα τα x της πιο κάτω σειράς και μετά βάλε κάθε ρόμβο στη μέση των δικών του κλάδων.
- **Η οριζόντια γραμμή από τον ρόμβο ως τη στροφή έχει μήκος τουλάχιστον 1,5 cm**, για να χωρά πάνω της το ΑΛΗΘΗΣ ή ΨΕΥΔΗΣ. Σε πιο κοντή γραμμή η ετικέτα πέφτει πάνω στην πλευρά του ρόμβου, και το λευκό φόντο της τη σβήνει.
- **Κενός κλάδος (`ΑΝ` χωρίς `ΑΛΛΙΩΣ`) με τις εντολές στον κύριο άξονα**: το ΨΕΥΔΗΣ κατεβαίνει στο πλάι και καταλήγει οριζόντια, **με αιχμή** (`arr`), πάνω στο κατακόρυφο βέλος ροής, πριν από την επόμενη εντολή. Δεν μπαίνει στο πλάι της εντολής. Το κατακόρυφο βέλος μένει μονοκόμματο. Με δύο εμφωλευμένα `ΑΝ` ο εσωτερικός κλάδος ενώνεται πιο πάνω και ο εξωτερικός περίπου 0,7 cm πιο κάτω, από τις δύο πλευρές. Χωρίς αιχμή (`line`) μένουν μόνο οι κλάδοι που ενώνονται μεταξύ τους σε μία οριζόντια γραμμή, από την οποία φεύγει ένα βέλος.
- **Από ρόμβο σε ρόμβο** άφησε 1 με 1,3 cm από κορυφή σε κορυφή, ώστε να χωρά το ΑΛΗΘΗΣ και να φαίνεται η γραμμή. Τα κέντρα απέχουν το άθροισμα των δύο μισών υψών + 1 cm, συνήθως 2,8 με 3,1 cm.
- **Μία εντολή σε κάθε γραμμή** του ορθογωνίου: `SUM $\leftarrow$ 1\\i $\leftarrow$ 2`, όχι με κόμμα.
- **Ένα βέλος, μία γραμμή**: κάθε βέλος σχεδιάζεται μονοκόμματο από σχήμα σε σχήμα, με μία μόνο αιχμή στο τέλος. Δεν σπάει στο σημείο όπου το ακουμπά άλλο βέλος (επιστροφή βρόχου, έξοδος κλάδου). Το άλλο βέλος καταλήγει απλώς πάνω στη συνεχή γραμμή.
- Η επιστροφή βρόχου ενώνεται πάνω στη γραμμή του επόμενου βέλους, αρκετά πιο πάνω από την αιχμή του. Φτάνει εκεί οριζόντια, με ορθή γωνία. Αν δεν υπάρχει χώρος, μάκρυνε το κατακόρυφο βέλος. **Σε συνθήκη βρόχου το σημείο ένωσης (`\coordinate (c1_top)`) μπαίνει 0,8 με 1,2 cm πάνω από την κορυφή του ρόμβου**, και μένουν περίπου 0,5 cm ως το προηγούμενο σχήμα. Με σχήμα μίας γραμμής από πάνω, τα κέντρα απέχουν μισό ύψος ρόμβου + 1,8 cm: 2,5 cm για ρόμβο ύψους 1,4 και 3 cm για ύψος 2,4, όπως βγαίνει μια συνθήκη με `ΚΑΙ`. Μέτρα από την κορυφή του ρόμβου, όχι από το κέντρο του. Το ίδιο ισχύει για τη `ΜΕΧΡΙΣ_ΟΤΟΥ`: η επιστροφή πέφτει στη γραμμή πάνω από την πρώτη εντολή, όχι στο ίδιο το σχήμα, στην ίδια απόσταση από την κορυφή του (0,8 με 1,2 cm). Άφησε γι' αυτό 2 cm ανάμεσα στα κέντρα της πρώτης εντολής και του σχήματος από πάνω της. Δύο αιχμές δεν ακουμπούν. Η επιστροφή ανεβαίνει **έξω από όλα τα σχήματα του βρόχου**, τουλάχιστον 0,5 cm πέρα από την άκρη του πιο πλατιού (συνήθως το παραλληλόγραμμο), ποτέ ανάμεσα στον ρόμβο και στο σώμα: εκεί κόβει το βέλος του ΑΛΗΘΗΣ και ακουμπά το παραλληλόγραμμο. Ποτέ δεν καταλήγει στον ίδιο τον ρόμβο (όχι `cond.west` ή `cond.east`): στον ρόμβο μπαίνει μόνο το βέλος από πάνω.
- **Έξοδος βρόχου κατευθείαν σε `ΜΕΧΡΙΣ_ΟΤΟΥ`**: όταν μια εμφωλευμένη `ΟΣΟ` ή `ΓΙΑ` είναι η τελευταία εντολή πριν από τη συνθήκη της `ΜΕΧΡΙΣ_ΟΤΟΥ`, το βέλος του ΨΕΥΔΗΣ δεν καταλήγει στο πλάι του ρόμβου. Κατεβαίνει σε δική του λωρίδα, έρχεται οριζόντια **πάνω από τον ρόμβο** και μπαίνει από το `.north`. Αφού δεν υπάρχει άλλη εντολή ανάμεσα, το ίδιο βέλος στρίβει και συνεχίζει ως τον ρόμβο, μονοκόμματο.
- **Εμφωλευμένοι βρόχοι**: όλα τα σχήματα σε έναν κατακόρυφο κορμό. Μη βάζεις κάθε βρόχο πιο δεξιά από τον προηγούμενο, σαν σκαλοπάτια: οι επιστροφές και οι έξοδοι καταλήγουν τότε να περνούν μέσα από σχήματα και ετικέτες. Όλες οι επιστροφές πάνε στη μία πλευρά και όλες οι έξοδοι στην άλλη. Κάθε μία έχει δική της λωρίδα, με τον εσωτερικό βρόχο πιο κοντά στον κορμό.
- **Σε κάθε σχήμα μπαίνει ορατό βέλος.** Όταν δύο κλάδοι συναντιούνται πάνω από μια εντολή, οι κλάδοι σχεδιάζονται με `line`, χωρίς αιχμή, ως ένα κοινό σημείο (`\coordinate (join)`), και από εκεί ξεκινά **ένα** `arr` ως το `.north` της εντολής. Δύο αιχμές που κοιτάζονται στο ίδιο σημείο αφήνουν την εντολή χωρίς βέλος. **Κανένας κλάδος δεν σταματά στον αέρα**: και με τρεις ή περισσότερους κλάδους, όλοι κατεβαίνουν ως την ίδια οριζόντια γραμμή.
- **Η αιχμή της επιστροφής δείχνει οριζόντια**, προς την κατακόρυφη γραμμή όπου καταλήγει. Τέλειωσε τη διαδρομή μία φορά σε ένα σημείο με όνομα: `(add.north) -- (-0.2, -3.4) -- (inc_top)`. Αν το ίδιο σημείο γραφτεί δύο φορές, π.χ. `-- (4.6, -3.2) -- (inc.north |- 4.6, -3.2)`, το τελευταίο τμήμα δεν έχει μήκος και η αιχμή γυρίζει προς τα πάνω.
- **Από κάθε εντολή φεύγει ένα μόνο βέλος.** Η τελευταία εντολή του σώματος (π.χ. `Υ ← Υ + 1`) γυρίζει μόνο στον βρόχο της. Μην τη συνδέεις και με το σχήμα που βρίσκεται από κάτω της: εκεί πηγαίνει μόνο το ΨΕΥΔΗΣ της συνθήκης.
- Οι ετικέτες ΑΛΗΘΗΣ, ΨΕΥΔΗΣ μπαίνουν έξω από τον ρόμβο, δίπλα στην κορυφή εξόδου, και δεν πέφτουν πάνω σε σχήμα, γραμμή ή βέλος, ούτε της διπλανής στήλης. Αν δεν χωρούν, απομάκρυνε τη στήλη ή βάλε την ετικέτα στην άλλη πλευρά της γραμμής.
- Η συνθήκη δεν ακουμπά τις πλευρές του ρόμβου. Αν δεν χωρά, μεγαλώνει ο ρόμβος. Μεγάλη συνθήκη σπάει σε γραμμές πριν από το `ΚΑΙ` ή το `Η`.
- Στα σχήματα οι τελεστές γράφονται με σύμβολα, όχι όπως στον κώδικα: `$\le$`, `$\ge$`, `$\ne$`, `$\leftarrow$`, όχι `<=`, `>=`, `<>`, `<-`.
- Όχι κενοί ρόμβοι για ενώσεις. Η `ΓΙΑ` αναλύεται σε αρχική τιμή, συνθήκη, σώμα, αύξηση.

Δύο σημεία που το aepp-flow δεν ορίζει και το εργαλείο τα σχεδιάζει έτσι: η `ΕΠΙΛΕΞΕ` γίνεται διαδοχικοί ρόμβοι, και η `ΚΑΛΕΣΕ` ορθογώνιο.

## Σχεδίαση

**Κάθε διάγραμμα που βγαίνει από αλγόριθμο σχεδιάζεται με το `flow.cjs`**, γιατί τηρεί μόνο του όλους τους κανόνες. Μην υπολογίζεις συντεταγμένες με το χέρι. Με το χέρι γράφεις TikZ μόνο όταν ζητείται διάταξη που το script δεν κάνει (π.χ. σχήμα δίπλα στον ρόμβο) ή όταν διορθώνεις έτοιμο κώδικα. Τότε ξεκίνα από ένα πρότυπο και τρέξε τον έλεγχο, δες πιο κάτω. Γράψε τον αλγόριθμο σε ΓΛΩΣΣΑ ή ψευδογλώσσα (ή μόνο το τμήμα εντολών) και τρέξε:

```bash
node scripts/flow.cjs prog.glo -o diagramma                  # diagramma.svg και diagramma.tex
node scripts/flow.cjs prog.glo -o askisi --blank 3,5         # κενά (1), (2) στα σχήματα 3 και 5
node scripts/flow.cjs prog.glo -o diagramma --print Εκτύπωσε
node scripts/flow.cjs prog.glo -o ypo --unit ΟΝΟΜΑ           # υποπρόγραμμα
node scripts/flow.cjs prog.glo -o diagramma --wrap           # μεγάλα μηνύματα σε γραμμές, για στενότερο σχήμα
```

Το script τυπώνει αριθμημένα τα σχήματα και ελέγχει τη διάταξη. Αν ξεκινάς από εκφώνηση, γράψε πρώτα το πρόγραμμα, εκτέλεσέ το με το `glossa.cjs` και μετά σχεδίασε από το ίδιο αρχείο, ώστε διάγραμμα και κώδικας να συμφωνούν.

- **SVG**: ανοίγει παντού και μπαίνει σε Word. Για PNG: `rsvg-convert -h 1600 diagramma.svg -o diagramma.png` ή όποιος μετατροπέας υπάρχει.
- **TeX**: για Overleaf με XeLaTeX. Δώσε μαζί και το `assets/aepp-flow.sty`, αλλιώς δεν μεταγλωττίζεται.
- Κοίταξε την εικόνα πριν την παραδώσεις.
- Αν γράψεις ή διορθώσεις TikZ με το χέρι: δώσε στον `cond` αρκετό `minimum width` και `minimum height`. Το `lblH` βάζει την ετικέτα στη μέση του οριζόντιου τμήματος, λίγο πάνω από τη γραμμή. Αν το τμήμα είναι κοντό, η ετικέτα πέφτει πάνω στον ρόμβο: μάκρυνε τη γραμμή. Το `lblV` τη βάζει δεξιά από κατακόρυφη γραμμή. Αν εκεί υπάρχει άλλη στήλη, γράψε `left=2pt`, ή `lblVL`, που τη βάζει αριστερά, κοντά στην κάτω γωνία του ρόμβου. Το `io` έχει ήδη `trapezium stretches=true`, ώστε οι πλάγιες πλευρές να μην το πλαταίνουν άσκοπα. Μεγάλο κείμενο το κάνει πάντως πλατύτερο από το `minimum width`.
- **Μη γράφεις δικό σου `\tikzset` για τα `term`, `proc`, `io`, `cond`.** Βάλε `\usepackage{aepp-flow}` ή, αν ζητηθεί ένα μόνο αρχείο, αντίγραψε τα στιλ αυτολεξεί από το `assets/aepp-flow.sty`. Αν λείψει το `trapezium stretches=true`, το ίδιο «ΓΡΑΨΕ ΑΘΡ, ΓΙΝ» βγαίνει 5,7 cm αντί για 3,5 και πέφτει πάνω στις διπλανές γραμμές. Μικρότερο `minimum width` ή `inner xsep` δεν το διορθώνει.
- Οι σχετικές θέσεις (`right=2.6cm of cond, yshift=-1.6cm`) δεν δείχνουν πού πέφτουν τα κέντρα και έτσι δεν φαίνεται πού περνά η επιστροφή. Γράψε συντεταγμένες, όπως στα πρότυπα. Μη γράφεις `|- (body.north)` από άλλο x: το βέλος τρέχει τότε πάνω στην πλευρά του σχήματος.

### Έλεγχος για TikZ με το χέρι

```bash
node scripts/tikz-check.cjs diagramma.tex
```

Δεν χρειάζεται LaTeX. Βρίσκει βέλη χωρίς αρκετή γραμμή, βέλη που σπάνε, σχήμα όπου δεν μπαίνει βέλος, κλάδους που σταματούν στον αέρα ή φτάνουν στη ροή χωρίς αιχμή, ρόμβους πολύ κοντά, επιστροφή πολύ κοντά στην αιχμή, διπλανά σχήματα που ακουμπούν, αιχμές που συναντιούνται χωρίς συνέχεια ή δείχνουν λάθος, επιστροφή ή έξοδο βρόχου που μπαίνει στον ρόμβο από το πλάι, εντολή με δύο βέλη εξόδου, παραλληλόγραμμο πιο πλατύ από όσο χρειάζεται, γραμμές που περνούν ξυστά από σχήμα, γραμμές που διασταυρώνονται ή πέφτουν η μία πάνω στην άλλη, γραμμές και ετικέτες πάνω σε σχήματα, κείμενο `io` που σπάει χωρίς λόγο και ελληνικά μέσα σε `$...$`. Σε δέντρα και γράφους ελέγχει το κενό από κόμβο σε κόμβο, τα κενά ανάμεσα σε χωριστά σχήματα και τη θέση των γραμμάτων. Στα δέντρα αποφάσεων ελέγχει από πού ξεκινούν τα βέλη και σε ποια πλευρά μπαίνουν το ΝΑΙ και το ΟΧΙ. Στις διπλά συνδεδεμένες λίστες ελέγχει κελιά, ύψη και διασταυρώσεις των δεικτών. Στις κλάσεις ελέγχει τα κολλημένα κουτιά με ίσο πλάτος, αν χωρά το κείμενο, το κενό ανάμεσα στις κλάσεις, τη διακεκομμένη γραμμή, τη στοίχιση, την άνω και κάτω τελεία και το λευκό βέλος. **Μην παραδίδεις TikZ γραμμένο με το χέρι πριν γράψει ΣΩΣΤΟ**, και γράψε το αποτέλεσμα κάτω από το σχήμα, ώστε ο εκπαιδευτικός να βλέπει ότι έγινε ο έλεγχος. Διόρθωσε και ξανατρέξε. Αν γράψει «Δεν ελέγχθηκε», δεν διάβασε εκείνη την εντολή και το λάθος μπορεί να βρίσκεται ακριβώς εκεί. Ξαναγράψε την με πιο απλή μορφή (συντεταγμένες, ονόματα κόμβων με `.north`, `.south`) ώσπου να ελεγχθεί. Αν δεν γίνεται, κοίταξέ την στην εικόνα. Τα μεγέθη είναι κατά προσέγγιση, γι' αυτό κοίταξε και την εικόνα αν υπάρχει LaTeX. Αν δεν μπορείς να τρέξεις Node.js, μέτρησε κάθε βέλος: απόσταση κέντρων μείον τα δύο μισά ύψη (ή πλάτη), τουλάχιστον 0,75 cm. Ένας ρόμβος έχει ύψος περίπου 1,6 με 2,1 cm.

### Πρότυπα για TikZ με το χέρι

Βρόχος `ΟΣΟ` με το σώμα δεξιά από τη συνθήκη. Κράτησε αυτές τις αποστάσεις: 1,6 cm ανάμεσα στα κέντρα διαδοχικών σχημάτων, 4,8 cm από τη συνθήκη στο διπλανό σχήμα, ένωση της επιστροφής 1,7 cm πάνω από το κέντρο του ρόμβου. Αν τα κέντρα πέσουν στο 1,1 με 1,3 και το κείμενο σπάσει σε δύο γραμμές, μένει σκέτη αιχμή. Τα σύμβολα γράφονται `$\leftarrow$`, `$\ge$`, `$\le$`, `$\ne$`. Τα ελληνικά γράμματα μένουν **έξω** από τα `$...$`, αλλιώς το XeLaTeX τα παραλείπει: γράψε `Ρ $\leftarrow$ 0`, όχι `$Ρ \leftarrow 0$`.

```latex
\begin{tikzpicture}[aepp]
  % --- Entry, input and initialisation (generous vertical spacing) ---
  \coordinate (entry) at (0, 8.2);
  \node (read)  [io]   at (0, 6.8) {Διάβασε Χ};
  \node (init)  [proc] at (0, 5.2) {Κ $\leftarrow$ -3};
  \coordinate (merge)  at (0, 4.1);
  \node (cond)  [cond] at (0, 2.4) {Κ $\ge$ Χ};
  \node (write) [io]   at (4.8, 2.4) {Γράψε Κ};
  \node (dec)   [proc] at (4.8, 0.8) {Κ $\leftarrow$ Κ - 1};
  \coordinate (exit)   at (0, 0.1);

  % --- Flow (clear arrow shaft before every arrowhead) ---
  \draw[arr]  (entry) -- (read.north);
  \draw[arr]  (read.south) -- (init.north);
  \draw[arr]  (init.south) -- (cond.north);
  \draw[arr]  (cond.east) -- (write.west) node[lblH] {ΑΛΗΘΗΣ};
  \draw[arr]  (write.south) -- (dec.north);
  \draw[arr]  (cond.south) -- (exit) node[lblV] {ΨΕΥΔΗΣ};

  % --- Return lane (right) back above the diamond with clear margin ---
  \draw[arr] (dec.south) -- (4.8, -0.2) -- (7.0, -0.2) -- (7.0, 4.1) -- (merge);
\end{tikzpicture}
```

Βρόχος `ΟΣΟ` με το σώμα δεξιά και την έξοδο αριστερά, και τα δύο πιο χαμηλά από τον ρόμβο. Κάθε κλάδος βγαίνει οριζόντια, φτάνει στο x του σχήματος και πέφτει στο `.north`. Η επιστροφή ανεβαίνει στο x = 6,8, δεξιά από όλα τα σχήματα του σώματος.

```latex
\begin{tikzpicture}[aepp]
  % --- Main vertical spine (x = 0) ---
  \node[term] (start) at (0, 0.4)  {ΑΡΧΗ};
  \node[proc] (init)  at (0, -1.6) {ΑΘΡ $\leftarrow$ 0\\ΓΙΝ $\leftarrow$ 1\\Χ $\leftarrow$ 5};
  \coordinate (cond_top) at (0, -2.8);
  \node[cond] (cond)  at (0, -4.2) {Χ $\le$ 100};
  % --- Branches ---
  \node[proc] (body) at (3.6, -6.2)  {ΑΘΡ $\leftarrow$ ΑΘΡ $+$ Χ\\ΓΙΝ $\leftarrow$ ΓΙΝ $*$ Χ$/$5};
  \node[io]   (out)  at (3.6, -8.0)  {ΓΡΑΨΕ ΑΘΡ, ΓΙΝ};
  \node[proc] (step) at (3.6, -9.6)  {Χ $\leftarrow$ Χ $+$ 25};
  \node[term] (end)  at (-3.6, -6.2) {ΤΕΛΟΣ};
  % --- Flow ---
  \draw[arr] (start.south) -- (init.north);
  \draw[arr] (init.south)  -- (cond.north);
  \draw[arr] (cond.east) -- node[lblH] {ΑΛΗΘΗΣ} (3.6, -4.2) -- (body.north);
  \draw[arr] (body.south) -- (out.north);
  \draw[arr] (out.south)  -- (step.north);
  \draw[arr] (cond.west) -- node[lblH] {ΨΕΥΔΗΣ} (-3.6, -4.2) -- (end.north);
  % --- Return: outer right lane (x = 6.8), hits the line ABOVE cond ---
  \draw[arr] (step.south) -- (3.6, -10.6) -- (6.8, -10.6) -- (6.8, -2.8) -- (cond_top);
\end{tikzpicture}
```

Βρόχος `ΜΕΧΡΙΣ_ΟΤΟΥ` μέσα σε `ΑΝ`. Η στήλη του βρόχου απέχει 3,8 cm από τον κύριο άξονα, ώστε να χωρούν οι ετικέτες, και η επιστροφή άλλα 3 cm. Το βέλος από το `cond1.east` φτάνει μονοκόμματο στο `add.north` και η επιστροφή πέφτει πάνω του στο `merge`. Το ίδιο κάνει ο κύριος άξονας στο `join_l`. Το κάτω ΨΕΥΔΗΣ μπαίνει αριστερά, μακριά από τη στήλη του βρόχου.

```latex
\begin{tikzpicture}[aepp, cond/.append style={aspect=1.9, inner sep=5pt, minimum width=2.8cm, minimum height=1.5cm}]
  % --- Main spine (x = 0) ---
  \node (start) [term] at (0, 11.4) {Αρχή};
  \node (init)  [proc] at (0, 9.8)  {$s \leftarrow 0$};
  \node (read1) [io]   at (0, 8.2)  {Διάβασε $x$};
  \node (cond1) [cond] at (0, 6.2)  {$x > 0$};

  % --- Right loop column shifted to x = 3.8 for label clearance ---
  \coordinate (merge)  at (3.8, 5.0);
  \node (add)   [proc] at (3.8, 3.8)  {$s \leftarrow s + x$};
  \node (read2) [io]   at (3.8, 2.2)  {Διάβασε $x$};
  \node (cond2) [cond] at (3.8, 0.2)  {$x \leq 0$};

  % --- Convergence point (ΤΕΛΟΣ_ΑΝ) & END ---
  \coordinate (join_l) at (0, -1.2);
  \coordinate (join_r) at (3.8, -1.2);
  \node (end)   [term] at (0, -2.6) {Τέλος};

  % --- Main vertical flow ---
  \draw[arr] (start.south) -- (init.north);
  \draw[arr] (init.south)  -- (read1.north);
  \draw[arr] (read1.south) -- (cond1.north);

  % Single continuous arrow from cond1.east straight down to add.north
  \draw[arr] (cond1.east) -- (3.8, 6.2) node[lblH] {ΑΛΗΘΗΣ} -- (add.north);

  \draw[arr] (add.south)   -- (read2.north);
  \draw[arr] (read2.south) -- (cond2.north);

  % Returning loop arrow touches the continuous line at (merge) cleanly
  \draw[arr] (cond2.east) -- (6.8, 0.2) node[lblH] {ΨΕΥΔΗΣ} -- (6.8, 5.0) -- (merge);

  % Exit branches converging cleanly
  \draw[arr] (cond2.south) -- (join_r) node[pos=0.35, right=2pt, font=\footnotesize\bfseries] {ΑΛΗΘΗΣ} -- (join_l);
  \draw[arr] (cond1.south) -- (end.north) node[pos=0.10, left=2pt, font=\footnotesize\bfseries] {ΨΕΥΔΗΣ};
\end{tikzpicture}
```

Βρόχος `ΟΣΟ` με `ΑΝ` μέσα του και την έξοδο δεξιά. Η επιστροφή ανεβαίνει αριστερά και πέφτει στη γραμμή πάνω από το `cond1`, στο `loop_merge`. Οι ρόμβοι είναι ψηλοί, γι' αυτό τα κέντρα τους απέχουν 2,6 cm και η δεξιά στήλη 5,4 cm.

```latex
\begin{tikzpicture}[aepp,
  proc/.append style={minimum width=2.8cm},
  cond/.append style={aspect=1.9, inner sep=5pt, minimum width=3.0cm, minimum height=1.6cm},
  lblH/.append style={above=5pt, fill=white, inner sep=2pt},
  lblV/.append style={pos=0.22, right=6pt, fill=white, inner sep=2pt}]
  % --- Main spine (x = 0) ---
  % Note: Greek letters stay OUTSIDE math mode ($...$) so XeLaTeX never drops them!
  \node (start) [term] at (0, 12.6) {Αρχή};
  \node (read)  [io]   at (0, 11.0) {Διάβασε Μ1, Μ2};
  \node (init)  [proc] at (0, 9.4)  {Ρ $\leftarrow$ 0};

  % Merge point well ABOVE cond1 so the return arrow hits the line, not the diamond
  \coordinate (loop_merge) at (0, 8.0);
  \node (cond1) [cond] at (0, 6.2)  {Μ2 $>$ 0};
  \node (cond2) [cond] at (0, 3.2)  {Μ2 mod 2 = 1};
  \node (upd)   [proc] at (0, -0.2)  {Μ1 $\leftarrow$ Μ1 * 2\\Μ2 $\leftarrow$ Μ2 div 2};

  % --- Right branches (shifted right for clean arrow shafts & label clearance) ---
  \node (add)  [proc] at (5.4, 3.2) {Ρ $\leftarrow$ Ρ + Μ1};
  \node (show) [io]   at (5.4, 6.2) {Εμφάνισε Ρ};
  \node (end)  [term] at (9.4, 6.2) {Τέλος};

  % --- Main vertical flow ---
  \draw[arr]  (start.south) -- (read.north);
  \draw[arr]  (read.south)  -- (init.north);
  \draw[arr]  (init.south)  -- (cond1.north);

  \draw[arr]  (cond1.south) -- (cond2.north) node[lblV] {ΑΛΗΘΗΣ};
  \draw[arr]  (cond2.south) -- (upd.north)   node[lblV] {ΨΕΥΔΗΣ};

  % --- Exit branch (cond1 -> show -> end) ---
  \draw[arr] (cond1.east) -- (show.west) node[lblH] {ΨΕΥΔΗΣ};
  \draw[arr] (show.east)  -- (end.west);

  % --- Inner branch converging cleanly on the line ABOVE upd (at y = 1.2) ---
  \draw[arr] (cond2.east) -- (add.west) node[lblH] {ΑΛΗΘΗΣ};
  \draw[arr] (add.south) -- (5.4, 1.2) -- (0, 1.2);

  % --- Loop return on the left lane, hitting the line ABOVE cond1 ---
  \draw[arr] (upd.south) -- (0, -1.6) -- (-4.0, -1.6) -- (-4.0, 8.0) -- (loop_merge);
\end{tikzpicture}
```

`ΜΕΧΡΙΣ_ΟΤΟΥ` μέσα σε `ΟΣΟ`, με δύο επιστροφές αριστερά. Η εσωτερική ανεβαίνει στο x = -4,2 και η εξωτερική στο x = -5,6, ώστε να μη συναντιούνται και να χωρά το ΨΕΥΔΗΣ. Κάθε μία έχει δικό της σημείο στη γραμμή, 1,3 με 1,5 cm πάνω από το κέντρο του επόμενου σχήματος.

```latex
\begin{tikzpicture}[aepp,
  cond/.append style={aspect=1.9, inner sep=5pt, minimum width=3.2cm, minimum height=1.6cm},
  lblH/.append style={above=5pt, fill=white, inner sep=2pt},
  lblV/.append style={pos=0.22, right=6pt, fill=white, inner sep=2pt}]
  % --- Main spine (x = 0) with generous vertical spacing ---
  \node[term] (start) at (0, 0.3) {ΑΡΧΗ};
  \node[proc, minimum width=3.0cm] (init) at (0, -1.3) {S $\leftarrow$ 0\\i $\leftarrow$ 1};

  % Merge coordinate well ABOVE c1 (at y = -2.3)
  \coordinate (loop_c1) at (0, -2.3);
  \node[cond, minimum width=3.4cm] (c1) at (0, -4.0) {i $\le$ 20};

  % Merge coordinate well ABOVE msg (at y = -5.6)
  \coordinate (loop_msg) at (0, -5.6);
  \node[io, minimum width=4.2cm] (msg) at (0, -6.9) {Εμφάνισε «Δώσε θετικό αριθμό»};
  \node[io] (read) at (0, -8.6) {Διάβασε Π[i]};
  \node[cond, minimum width=3.4cm] (c2) at (0, -10.6) {Π[i] $>$ 0};
  \node[proc, minimum width=3.4cm] (sum) at (0, -12.6) {S $\leftarrow$ S + Π[i]};
  \node[proc, minimum width=3.4cm] (inc) at (0, -14.2) {i $\leftarrow$ i + 1};

  % --- Right exit branch (shifted right for clear arrow shaft & label) ---
  \node[io]   (out) at (5.4, -4.0) {Εμφάνισε S};
  \node[term] (end) at (5.4, -5.6) {ΤΕΛΟΣ};

  % --- Main vertical flow ---
  \draw[arr] (start.south) -- (init.north);
  \draw[arr] (init.south)  -- (c1.north);
  \draw[arr] (c1.south)    -- node[lblV] {ΑΛΗΘΗΣ} (msg.north);
  \draw[arr] (msg.south)   -- (read.north);
  \draw[arr] (read.south)  -- (c2.north);
  \draw[arr] (c2.south)    -- node[lblV] {ΑΛΗΘΗΣ} (sum.north);
  \draw[arr] (sum.south)   -- (inc.north);

  % --- Returning arrow for ΜΕΧΡΙΣ_ΟΤΟΥ (inner left lane x = -4.2 -> hits line ABOVE msg) ---
  \draw[arr] (c2.west) -- (-4.2, -10.6) node[lblH] {ΨΕΥΔΗΣ} -- (-4.2, -5.6) -- (loop_msg);

  % --- Returning arrow for ΟΣΟ (outer left lane x = -5.6 -> hits line ABOVE c1) ---
  \draw[arr] (inc.west) -- (-5.6, -14.2) -- (-5.6, -2.3) -- (loop_c1);

  % --- Exit branch ---
  \draw[arr] (c1.east)  -- node[lblH] {ΨΕΥΔΗΣ} (out.west);
  \draw[arr] (out.south) -- (end.north);
\end{tikzpicture}
```

Βρόχος με τη συνθήκη στη μέση: διάβασμα, έλεγχος, έξοδος προς τα κάτω με ΑΛΗΘΗΣ, και εντολή πάνω στην επιστροφή. Το ΨΕΥΔΗΣ πάει δεξιά, ανεβαίνει στο `add.south` και από το `add.north` γυρίζει στη γραμμή πάνω από το Διάβασε. Σε σχήμα που βρίσκεται πάνω στην επιστροφή μπαίνουμε από κάτω, γιατί εκεί η ροή ανεβαίνει. Ο ρόμβος γίνεται πιο ψηλός **τοπικά**, με `aspect=1.35`, μόνο για μικρή συνθήκη: σε μεγάλη ψηλώνει πολύ, οπότε άφησε εκεί τον κανονικό `cond`. Δώσε αρχική τιμή στο Σ πριν από τον βρόχο. Σε ΓΛΩΣΣΑ γράφεται `ΔΙΑΒΑΣΕ Χ`, `ΟΣΟ Σ <= 100 ΕΠΑΝΑΛΑΒΕ`, `Σ <- Σ + Χ`, `ΔΙΑΒΑΣΕ Χ`, `ΤΕΛΟΣ_ΕΠΑΝΑΛΗΨΗΣ`, `ΓΡΑΨΕ Σ`.

```latex
\begin{tikzpicture}[aepp, lblH/.append style={above=5pt, fill=white, inner sep=2pt}]
  % --- Main spine (x = 0) ---
  \coordinate (entry) at (0, 7.6);
  \coordinate (merge) at (0, 6.4);
  \node[io]   (read)  at (0, 4.8)  {ΔΙΑΒΑΣΕ Χ};
  \node[cond, aspect=1.35, inner sep=5pt, minimum width=2.8cm, minimum height=2.0cm] (check) at (0, 2.2) {Σ $>$ 100};
  \node[io]   (print) at (0, -0.8) {ΓΡΑΨΕ Σ};
  \coordinate (exit)  at (0, -2.2);

  % --- Right branch (update Σ) ---
  \node[proc] (add)   at (4.6, 3.6) {Σ $\leftarrow$ Σ + Χ};

  % --- Main vertical flow (single continuous line from entry to read.north) ---
  \draw[arr] (entry)       -- (read.north);
  \draw[arr] (read.south)  -- (check.north);
  \draw[arr] (check.south) -- node[lblVL] {ΑΛΗΘΗΣ} (print.north);
  \draw[arr] (print.south) -- (exit);

  % --- False branch: right -> up into add.south -> up -> left into merge ---
  \draw[arr] (check.east) -- (4.6, 2.2) node[lblH] {ΨΕΥΔΗΣ} -- (add.south);
  \draw[arr] (add.north)  -- (4.6, 6.4) -- (merge);
\end{tikzpicture}
```

`ΟΣΟ` μέσα σε `ΜΕΧΡΙΣ_ΟΤΟΥ` μέσα σε `ΟΣΟ`. Το ΨΕΥΔΗΣ της εσωτερικής `ΟΣΟ` (`cy`) κατεβαίνει στο x = 9,4, έξω από το `bt`, και μπαίνει στο `cu` από πάνω. Οι τρεις επιστροφές ανεβαίνουν αριστερά, η εσωτερική πιο κοντά.

```latex
\begin{tikzpicture}[aepp,
  cond/.append style={aspect=1.9, inner sep=5pt, minimum width=4.0cm, minimum height=1.6cm},
  lblH/.append style={above=5pt, fill=white, inner sep=2pt},
  lblV/.append style={pos=0.22, right=6pt, fill=white, inner sep=2pt}]
  % --- Main spine (x = 0) ---
  \node[term] (start) at (0, 0)      {Αρχή};
  \node[io]   (in1)   at (0, -1.6)   {Διάβασε Α[1]};
  \node[proc] (x2)    at (0, -3.2)   {Χ $\leftarrow$ 2};

  \coordinate (cx_top) at (0, -4.3);
  \node[cond] (cx)    at (0, -6.2)   {Χ $\le$ 100};

  \coordinate (in2_top) at (0, -8.0);
  \node[io]   (in2)   at (0, -9.3)   {Διάβασε ΣΤΟΙΧΕΙΟ};
  \node[proc] (bf)    at (0, -10.9)  {ΒΡΕΘ $\leftarrow$ ΨΕΥΔΗΣ};
  \node[proc] (y1)    at (0, -12.5)  {Υ $\leftarrow$ 1};

  \coordinate (cy_top) at (0, -13.6);
  \node[cond] (cy)    at (0, -15.5)  {Υ $\le$ Χ $-$ 1};
  \node[cond] (ce)    at (0, -19.2)  {ΣΤΟΙΧΕΙΟ = Α[Υ]};
  \node[proc] (bt)    at (7.0, -19.2) {ΒΡΕΘ $\leftarrow$ ΑΛΗΘΗΣ};
  \node[proc] (yi)    at (0, -22.8)  {Υ $\leftarrow$ Υ + 1};

  % Line above cu: the ΟΣΟ exit turns here and enters the diamond from the top
  \coordinate (cu_top) at (0, -24.2);
  \node[cond] (cu)    at (0, -26.4)  {ΒΡΕΘ = ΨΕΥΔΗΣ};
  \node[proc] (asg)   at (0, -29.2)  {Α[Χ] $\leftarrow$ ΣΤΟΙΧΕΙΟ};
  \node[proc] (xi)    at (0, -30.8)  {Χ $\leftarrow$ Χ + 1};
  \node[term] (end)   at (6.0, -6.2) {Τέλος};

  % --- Main vertical flow ---
  \draw[arr] (start.south) -- (in1.north);
  \draw[arr] (in1.south)   -- (x2.north);
  \draw[arr] (x2.south)    -- (cx.north);
  \draw[arr] (cx.south)    -- node[lblV] {ΑΛΗΘΗΣ} (in2.north);
  \draw[arr] (in2.south)   -- (bf.north);
  \draw[arr] (bf.south)    -- (y1.north);
  \draw[arr] (y1.south)    -- (cy.north);
  \draw[arr] (cy.south)    -- node[lblV] {ΑΛΗΘΗΣ} (ce.north);
  \draw[arr] (ce.south)    -- node[lblV] {ΨΕΥΔΗΣ} (yi.north);
  \draw[arr] (cu.south)    -- node[lblV] {ΑΛΗΘΗΣ} (asg.north);
  \draw[arr] (asg.south)   -- (xi.north);

  % --- Right branches ---
  \draw[arr] (cx.east) -- node[lblH] {ΨΕΥΔΗΣ} (end.west);
  \draw[arr] (ce.east) -- node[lblH] {ΑΛΗΘΗΣ} (bt.west);
  \draw[arr] (bt.south) -- (7.0, -21.6) -- (0, -21.6);

  % --- Exit of the inner ΟΣΟ: outer right lane, then ABOVE cu. yi has no arrow to cu ---
  \draw[arr] (cy.east) -- node[pos=0.18, above=5pt, font=\footnotesize\bfseries] {ΨΕΥΔΗΣ}
             (9.4, -15.5) -- (9.4, -24.2) -- (cu_top) -- (cu.north);

  % --- Returns on concentric left lanes, each on the line above its target ---
  \draw[arr] (yi.west) -- (-4.2, -22.8) -- (-4.2, -13.6) -- (cy_top);
  \draw[arr] (cu.west) -- node[pos=0.30, above=5pt, font=\footnotesize\bfseries] {ΨΕΥΔΗΣ}
             (-5.6, -26.4) -- (-5.6, -8.0) -- (in2_top);
  \draw[arr] (xi.west) -- (-7.0, -30.8) -- (-7.0, -4.3) -- (cx_top);
\end{tikzpicture}
```

Τρεις εμφωλευμένες `ΟΣΟ`. Όλα τα σχήματα μένουν σε **έναν κατακόρυφο κορμό** (x = 0), όχι σε σκαλοπάτια προς τα δεξιά. Οι επιστροφές ανεβαίνουν αριστερά, η πιο εσωτερική πιο κοντά στον κορμό (x = -3,6, -5, -6,4). Οι έξοδοι ΨΕΥΔΗΣ κατεβαίνουν δεξιά (x = 3,8, 5,4) και στρίβουν στη γραμμή πάνω από την επόμενη εντολή του εξωτερικού βρόχου. Έτσι δεν κόβεται καμία γραμμή.

```latex
\begin{tikzpicture}[aepp]
  % --- Κατακόρυφος κορμός (x = 0) ---
  \node[term] (start) at (0, 0)      {Αρχή};
  \node[proc] (x1)    at (0, -1.4)   {Χ $\leftarrow$ 1};
  \coordinate (cx_top) at (0, -2.2);
  \node[cond] (cx)    at (0, -3.5)   {Χ $\le$ 9};
  \node[proc] (y0)    at (0, -5.5)   {Υ $\leftarrow$ 0};
  \coordinate (cy_top) at (0, -6.3);
  \node[cond] (cy)    at (0, -7.6)   {Υ $\le$ 9};
  \node[proc] (z0)    at (0, -9.6)   {Ζ $\leftarrow$ 0};
  \coordinate (cz_top) at (0, -10.4);
  \node[cond] (cz)    at (0, -11.7)  {Ζ $\le$ 9};
  \node[io]   (out)   at (0, -13.7)  {ΓΡΑΨΕ Χ, Υ, Ζ};
  \node[proc] (zi)    at (0, -15.4)  {Ζ $\leftarrow$ Ζ $+$ 1};
  \node[proc] (yi)    at (0, -17.8)  {Υ $\leftarrow$ Υ $+$ 1};
  \node[proc] (xi)    at (0, -20.2)  {Χ $\leftarrow$ Χ $+$ 1};
  \node[term] (end)   at (5.0, -3.5) {Τέλος};
  % --- Κύρια ροή ---
  \draw[arr] (start.south) -- (x1.north);
  \draw[arr] (x1.south)    -- (cx.north);
  \draw[arr] (cx.south)    -- node[lblV] {ΑΛΗΘΗΣ} (y0.north);
  \draw[arr] (y0.south)    -- (cy.north);
  \draw[arr] (cy.south)    -- node[lblV] {ΑΛΗΘΗΣ} (z0.north);
  \draw[arr] (z0.south)    -- (cz.north);
  \draw[arr] (cz.south)    -- node[lblV] {ΑΛΗΘΗΣ} (out.north);
  \draw[arr] (out.south)   -- (zi.north);
  % --- Έξοδοι (ΨΕΥΔΗΣ) δεξιά, σε ομόκεντρες λωρίδες ---
  \draw[arr] (cx.east) -- node[lblH] {ΨΕΥΔΗΣ} (end.west);
  \draw[arr] (cz.east) -- node[lblH] {ΨΕΥΔΗΣ} (3.8, -11.7) |- (0, -16.5) -- (yi.north);
  \draw[arr] (cy.east) -- node[lblH] {ΨΕΥΔΗΣ} (5.4, -7.6) |- (0, -18.9) -- (xi.north);
  % --- Επιστροφές αριστερά, πάνω από την αιχμή κάθε ρόμβου ---
  \draw[arr] (zi.west) -- (-3.6, -15.4) -- (-3.6, -10.4) -- (cz_top);
  \draw[arr] (yi.west) -- (-5.0, -17.8) -- (-5.0, -6.3) -- (cy_top);
  \draw[arr] (xi.west) -- (-6.4, -20.2) -- (-6.4, -2.2) -- (cx_top);
\end{tikzpicture}
```

Επιλογή που έχει μέσα της βρόχο με τη συνθήκη στη μέση. Η επιστροφή περνά από το `add` και καταλήγει οριζόντια πάνω από το `inc`, 0,5 cm κάτω από τον πρώτο ρόμβο. Το ΨΕΥΔΗΣ της επιλογής και η έξοδος του βρόχου ενώνονται χωρίς αιχμή στο `join_print`, και από εκεί ένα βέλος μπαίνει στο ΓΡΑΨΕ. Τα δύο σχήματα του βρόχου απέχουν 5,6 cm, ώστε το ΨΕΥΔΗΣ να χωρά ανάμεσά τους. Κράτα από εδώ μόνο τη διάταξη: με αυτές τις εντολές ο βρόχος δεν τελειώνει ποτέ, αφού το Χ αυξάνεται.

```latex
\begin{tikzpicture}[aepp,
  cond/.append style={aspect=1.8, inner sep=5pt, minimum width=3.2cm, minimum height=1.5cm},
  lblH/.append style={above=5pt, fill=white, inner sep=2pt},
  lblV/.append style={right=6pt, fill=white, inner sep=2pt}]
  % --- Nodes ---
  \node[proc] (init)  at (0, 0)      {Σ $\leftarrow$ 0};
  \node[cond] (c1)    at (0, -2.0)   {Χ $\ge$ 0};

  \coordinate (inc_top) at (5.4, -3.4);
  \node[proc] (inc)   at (5.4, -4.7) {Χ $\leftarrow$ Χ $+$ 1};
  \node[cond] (c2)    at (5.4, -6.9) {Χ $<$ 0};

  \node[proc] (add)   at (-0.2, -6.9) {Σ $\leftarrow$ Σ $+$ Χ};

  \coordinate (join_print) at (0, -8.5);
  \node[io]   (print) at (0, -9.7)   {ΓΡΑΨΕ Σ};

  % --- Main vertical flow ---
  \draw[arr] (0, 1.2) -- (init.north);
  \draw[arr] (init.south) -- (c1.north);
  \draw[arr] (inc.south)  -- (c2.north);

  % --- c1 branches ---
  \draw[line] (c1.west) -- node[lblH] {ΨΕΥΔΗΣ} (-4.6, -2.0) -- (-4.6, -8.5) -- (join_print);
  \draw[arr] (c1.east) -- node[lblH] {ΑΛΗΘΗΣ} (5.4, -2.0) -- (inc.north);

  % --- c2 branches ---
  \draw[arr] (c2.west) -- node[lblH] {ΨΕΥΔΗΣ} (add.east);
  % Returning loop: ends on the vertical line ABOVE inc, coming from the side
  \draw[arr] (add.north) -- (-0.2, -3.4) -- (inc_top);
  \draw[line] (c2.south) -- node[lblV] {ΑΛΗΘΗΣ} (5.4, -8.5) -- (join_print);

  % --- Visible arrow into ΓΡΑΨΕ Σ ---
  \draw[arr] (join_print) -- (print.north);

  % --- Exit arrow ---
  \draw[arr] (print.south) -- (0, -10.9);
\end{tikzpicture}
```

Πολλαπλή επιλογή με μεγάλα μηνύματα. Κάθε ΓΡΑΨΕ σπάει σε γραμμές, γιατί σε μία γραμμή το τελευταίο θα έπεφτε πάνω στο διπλανό του. Το τελευταίο ΨΕΥΔΗΣ μπαίνει από το πλάι, επειδή το σχήμα του είναι ακριβώς κάτω από τον ρόμβο. Εδώ, κατ' εξαίρεση, τα δύο τελευταία ΓΡΑΨΕ μένουν στο ίδιο ύψος, αφού απέχουν αρκετά, και η ροή συνεχίζει από τη μέση της κάτω γραμμής αντί για κάτω από την πρώτη συνθήκη.

```latex
\begin{tikzpicture}[aepp,
  cond/.append style={aspect=1.8, inner sep=5pt, minimum width=3.2cm, minimum height=1.5cm},
  io/.append style={inner xsep=4pt, inner ysep=5pt},
  lblH/.append style={above=5pt, fill=white, inner sep=2pt},
  lblV/.append style={right=6pt, fill=white, inner sep=2pt}]
  \node[io]   (read) at (0, 0)       {ΔΙΑΒΑΣΕ Χ};
  \node[cond] (c0)   at (0, -2.2)    {Χ $>$ 0};
  \node[cond] (c1)   at (0, -5.0)    {Χ $<$ 10};
  \node[cond] (c2)   at (-4.6, -7.4) {Χ $<$ 100};
  \node[cond] (c3)   at (-9.2, -9.8) {Χ $<$ 1000};
  \node[io]   (p1)   at (5.4, -7.4) {ΓΡΑΨΕ\\"ΜΟΝΟΨΗΦΙΟΣ"};
  \node[io]   (p2)   at (0.8, -9.8) {ΓΡΑΨΕ\\"ΔΙΨΗΦΙΟΣ"};
  \node[io]   (p3)   at (-4.6, -12.4) {ΓΡΑΨΕ\\"ΤΡΙΨΗΦΙΟΣ"};
  \node[io]   (p4)   at (-9.2, -12.4) {ΓΡΑΨΕ\\"ΤΟΥΛΑΧΙΣΤΟΝ\\ΤΕΤΡΑΨΗΦΙΟΣ"};
  \coordinate (join) at (-1.9, -14.6);

  \draw[arr] (0, 1.7) -- (read.north);
  \draw[arr] (read.south) -- (c0.north);
  % ΨΕΥΔΗΣ: επανάληψη ανάγνωσης, πάνω από την αιχμή προς το read
  \draw[arr] (c0.west) -- node[lblH] {ΨΕΥΔΗΣ} (-4.6, -2.2) -- (-4.6, 1.1) -- (0, 1.1);
  \draw[arr] (c0.south) -- node[lblV] {ΑΛΗΘΗΣ} (c1.north);
  \draw[arr] (c1.east) -- node[lblH] {ΑΛΗΘΗΣ} (5.4, -5.0) -- (p1.north);
  \draw[arr] (c1.west) -- node[lblH] {ΨΕΥΔΗΣ} (-4.6, -5.0) -- (c2.north);
  \draw[arr] (c2.east) -- node[lblH] {ΑΛΗΘΗΣ} (0.8, -7.4) -- (p2.north);
  \draw[arr] (c2.west) -- node[lblH] {ΨΕΥΔΗΣ} (-9.2, -7.4) -- (c3.north);
  \draw[arr] (c3.east) -- node[lblH] {ΑΛΗΘΗΣ} (-4.6, -9.8) -- (p3.north);
  \draw[arr] (c3.west) -- node[lblH] {ΨΕΥΔΗΣ} (-12.6, -9.8) -- (-12.6, -12.4) -- (p4.west);
  % Σύγκλιση
  \draw[line] (p1.south) -- (5.4, -14.6);
  \draw[line] (p2.south) -- (0.8, -14.6);
  \draw[line] (p3.south) -- (-4.6, -14.6);
  \draw[line] (p4.south) -- (-9.2, -14.6);
  \draw[line] (-9.2, -14.6) -- (5.4, -14.6);
  \draw[arr] (join) -- (-1.9, -15.6);
\end{tikzpicture}
```

Επιλογή μέσα σε κάθε κλάδο άλλης επιλογής. Τα τέσσερα ορθογώνια έχουν κενό τουλάχιστον 1,2 cm, και κάθε οριζόντια γραμμή έχει χώρο για την ετικέτα της.

```latex
\begin{tikzpicture}[aepp,
  cond/.append style={aspect=1.8, inner sep=5pt, minimum width=2.8cm, minimum height=1.4cm},
  lblH/.append style={above=5pt, fill=white, inner sep=2pt}]
  \node[io]   (in)  at (0, 0)         {ΔΙΑΒΑΣΕ Χ};
  \node[cond] (c1)  at (0, -2.0)      {Χ $>$ 0};
  \node[cond] (c2)  at (-4.9, -4.2)   {Χ $<$ $-$10};
  \node[cond] (c3)  at (4.9, -4.2)    {Χ $>$ 10};
  \node[proc, minimum width=2.8cm] (p4) at (-7.8, -6.6) {Υ $\leftarrow$ 4};
  \node[proc, minimum width=2.8cm] (p3) at (-2.0, -6.6) {Υ $\leftarrow$ 3};
  \node[proc, minimum width=2.8cm] (p2) at (2.0, -6.6)  {Υ $\leftarrow$ 2};
  \node[proc, minimum width=2.8cm] (p1) at (7.8, -6.6)  {Υ $\leftarrow$ 1};
  \coordinate (m) at (0, -8.0);
  \node[io]   (out) at (0, -9.2)      {ΕΜΦΑΝΙΣΕ Υ};
  \draw[arr] (in.south) -- (c1.north);
  \draw[arr] (c1.west) -- node[lblH] {ΨΕΥΔΗΣ} (-4.9, -2.0) -- (c2.north);
  \draw[arr] (c1.east) -- node[lblH] {ΑΛΗΘΗΣ} (4.9, -2.0)  -- (c3.north);
  \draw[arr] (c2.west) -- node[lblH] {ΨΕΥΔΗΣ} (-7.8, -4.2) -- (p4.north);
  \draw[arr] (c2.east) -- node[lblH] {ΑΛΗΘΗΣ} (-2.0, -4.2) -- (p3.north);
  \draw[arr] (c3.west) -- node[lblH] {ΨΕΥΔΗΣ} (2.0, -4.2)  -- (p2.north);
  \draw[arr] (c3.east) -- node[lblH] {ΑΛΗΘΗΣ} (7.8, -4.2)  -- (p1.north);
  \draw[line] (p4.south) -- (-7.8, -8.0) -- (7.8, -8.0);
  \draw[line] (p3.south) -- (-2.0, -8.0);
  \draw[line] (p2.south) -- (2.0, -8.0);
  \draw[line] (p1.south) -- (7.8, -8.0);
  \draw[arr] (m) -- (out.north);
\end{tikzpicture}
```

`ΜΕΧΡΙΣ_ΟΤΟΥ` με εμφωλευμένη επιλογή μέσα του. Οι τρεις κλάδοι κατεβαίνουν ως μία κοινή γραμμή, και από το `join_p5` φεύγει ένα βέλος. Η επιστροφή ανεβαίνει έξω από όλα τα σχήματα και ενώνεται στο `in1_top`, πάνω από το ΔΙΑΒΑΣΕ.

```latex
\begin{tikzpicture}[aepp]
  % --- Αρχή, με άνετο κενό ανάμεσα σε p1 και in1 ---
  \node[term] (start) at (0, 0)     {Αρχή};
  \node[proc] (p1)    at (0, -1.4)  {SUM $\leftarrow$ 0};
  \coordinate (in1_top) at (0, -2.2);
  \node[io]   (in1)   at (0, -3.4)  {ΔΙΑΒΑΣΕ Χ};
  % --- Επιλογές ---
  \node[cond] (c1)    at (0, -5.2)    {Χ $+$ 2 $<$ 0};
  \node[cond] (c2)    at (-4.8, -7.0) {Χ $+$ 2 $>$ 0};
  \node[proc, minimum width=3.0cm] (p2) at (4.8, -7.0)  {Υ $\leftarrow$ Α\_Τ(Χ $+$ 2)};
  \node[proc, minimum width=3.0cm] (p3) at (-2.0, -8.8) {Υ $\leftarrow$ (Χ $+$ 2)\^{}2};
  \node[proc, minimum width=3.0cm] (p4) at (-7.6, -8.8) {Υ $\leftarrow$ 0};
  % --- Σύγκλιση και συνέχεια ---
  \coordinate (join_p5) at (0, -10.0);
  \node[proc] (p5)    at (0, -11.0) {SUM $\leftarrow$ SUM $+$ Υ};
  \node[io]   (out)   at (0, -12.6) {ΕΜΦΑΝΙΣΕ Χ, Υ, SUM};
  \node[cond] (c3)    at (0, -14.5) {SUM $>$ 100};
  \node[term] (end)   at (4.8, -14.5) {Τέλος};
  % --- Κύρια ροή ---
  \draw[arr] (start.south) -- (p1.north);
  \draw[arr] (p1.south)    -- (in1.north);
  \draw[arr] (in1.south)   -- (c1.north);
  % --- Κλάδοι ---
  \draw[arr] (c1.east) -- node[lblH] {ΑΛΗΘΗΣ} (4.8, -5.2)  -- (p2.north);
  \draw[arr] (c1.west) -- node[lblH] {ΨΕΥΔΗΣ} (-4.8, -5.2) -- (c2.north);
  \draw[arr] (c2.east) -- node[lblH] {ΑΛΗΘΗΣ} (-2.0, -7.0) -- (p3.north);
  \draw[arr] (c2.west) -- node[lblH] {ΨΕΥΔΗΣ} (-7.6, -7.0) -- (p4.north);
  % --- Κοινή γραμμή σύγκλισης, και από αυτήν ένα βέλος ---
  \draw[line] (p4.south) -- (-7.6, -10.0) -- (4.8, -10.0);
  \draw[line] (p3.south) -- (-2.0, -10.0);
  \draw[line] (p2.south) -- (4.8, -10.0);
  \draw[arr]  (join_p5)  -- (p5.north);
  % --- Συνέχεια και έξοδος ---
  \draw[arr] (p5.south)  -- (out.north);
  \draw[arr] (out.south) -- (c3.north);
  \draw[arr] (c3.east)   -- node[lblH] {ΑΛΗΘΗΣ} (end.west);
  % --- Επιστροφή: άνετα πάνω από την αιχμή προς το in1 ---
  \draw[arr] (c3.west) -- node[lblH] {ΨΕΥΔΗΣ} (-9.7, -14.5) -- (-9.7, -2.2) -- (in1_top);
\end{tikzpicture}
```

`ΟΣΟ` με δύο εμφωλευμένα `ΑΝ` χωρίς `ΑΛΛΙΩΣ`, όλα στον κύριο άξονα. Οι δύο κενοί κλάδοι καταλήγουν με αιχμή στο βέλος προς το Εμφάνισε, ο εσωτερικός από δεξιά και ο εξωτερικός από αριστερά.

```latex
\begin{tikzpicture}[aepp]
  \node[term] (start) at (0, 0)     {Αρχή};
  \node[io]   (read)  at (0, -1.5)  {Διάβασε Χ};
  \node[proc] (init)  at (0, -3.2)  {SUM $\leftarrow$ 1\\i $\leftarrow$ 2};

  % --- ΟΣΟ ---
  \coordinate (c1_top) at (0, -4.4);
  \node[cond, minimum width=4.2cm] (c1) at (0, -6.4) {i $\leq$ Χ MOD 5 $+$ 2};
  \node[term] (end)   at (6.2, -6.4) {Τέλος};

  % --- Εξωτερικό ΑΝ: 1,1 cm από κορυφή σε κορυφή ρόμβου ---
  \node[cond, minimum width=3.6cm] (c2) at (0, -9.5) {Χ MOD i $=$ 0};
  \node[proc] (addi)  at (0, -11.7) {SUM $\leftarrow$ SUM $+$ i};

  % --- Εσωτερικό ΑΝ ---
  \node[cond, minimum width=4.4cm] (c3) at (0, -14.0) {i $\neq$ Χ DIV i};
  \node[proc, minimum width=4.6cm] (adddiv) at (0, -16.4) {SUM $\leftarrow$ SUM $+$ Χ DIV i};

  % --- Σημεία όπου καταλήγουν οι κενοί κλάδοι ---
  \coordinate (join_c3) at (0, -17.4);
  \coordinate (join_c2) at (0, -18.1);
  \node[io]   (out)   at (0, -19.4) {Εμφάνισε i, Χ, SUM};
  \node[proc] (inc)   at (0, -21.0) {i $\leftarrow$ i $+$ 1};

  % --- Κύρια ροή, κάθε βέλος μονοκόμματο ---
  \draw[arr] (start.south) -- (read.north);
  \draw[arr] (read.south)  -- (init.north);
  \draw[arr] (init.south)  -- (c1.north);
  \draw[arr] (c1.south)    -- node[lblV] {ΑΛΗΘΗΣ} (c2.north);
  \draw[arr] (c2.south)    -- node[lblV] {ΑΛΗΘΗΣ} (addi.north);
  \draw[arr] (addi.south)  -- (c3.north);
  \draw[arr] (c3.south)    -- node[lblV] {ΑΛΗΘΗΣ} (adddiv.north);
  \draw[arr] (adddiv.south) -- (out.north);
  \draw[arr] (out.south)   -- (inc.north);
  \draw[arr] (c1.east)     -- node[lblH] {ΨΕΥΔΗΣ} (end.west);

  % --- Κενοί κλάδοι: καταλήγουν με αιχμή στο βέλος ροής ---
  \draw[arr] (c3.east) -- node[lblH] {ΨΕΥΔΗΣ} (4.8, -14.0) -- (4.8, -17.4) -- (join_c3);
  \draw[arr] (c2.west) -- node[lblH] {ΨΕΥΔΗΣ} (-4.8, -9.5) -- (-4.8, -18.1) -- (join_c2);

  % --- Επιστροφή, πάνω από την αιχμή του c1 ---
  \draw[arr] (inc.west) -- (-6.2, -21.0) -- (-6.2, -4.4) -- (c1_top);
\end{tikzpicture}
```

## Δέντρα και γράφοι

Εδώ οι ακμές είναι λοξές και οι κόμβοι κύκλοι, άρα δεν ισχύουν οι κανόνες για ορθές γωνίες και είσοδο από πάνω.

**Κάθε δέντρο σχεδιάζεται με το `tree.cjs`** (για δέντρα αποφάσεων δες την επόμενη ενότητα), που υπολογίζει μόνο του τις θέσεις. Μη διαλέγεις συντεταγμένες με το μάτι: έτσι πέφτουν κόμβοι ο ένας πάνω στον άλλο. Γράψε ένα δέντρο σε κάθε γραμμή ενός αρχείου και τρέξε:

```
α. 39(32(-, 32), -)
β. 70(21(1, 30), 89, 95)
γ. ~ 100(55(37, -), -)
```

```bash
node scripts/tree.cjs dentra.txt -o sxima               # sxima.svg και sxima.tex
node scripts/tree.cjs dentra.txt -o sxima --per-row 1   # ένα δέντρο σε κάθε σειρά (αλλιώς 2)
node scripts/tree.cjs dentra.txt -o sxima --plain       # όλες οι ακμές χωρίς αιχμή
```

- `τιμή(αριστερό, δεξί)`, με `-` όπου δεν υπάρχει παιδί. Σε δυαδικό δέντρο γράφε πάντα και τις δύο θέσεις, ώστε να φαίνεται αν το μοναδικό παιδί είναι αριστερό ή δεξί. Τρία ή περισσότερα παιδιά κάνουν γενικό δέντρο.
- Το γράμμα μπροστά (`α.`, `1)`) είναι προαιρετικό. Με `~` το δέντρο έχει γραμμές χωρίς αιχμή. Τιμή με κόμμα ή παρένθεση μπαίνει σε `"..."`, και το `""` είναι κενός κόμβος για συμπλήρωση.
- Σχεδιάζει ό,τι του δώσεις. Δεν ελέγχει αν είναι δυαδικό δέντρο αναζήτησης και δεν διορθώνει τιμές, γιατί σε ασκήσεις Σωστό ή Λάθος το δέντρο είναι συχνά λάθος επίτηδες. Σύγκρινε την περιγραφή που τυπώνει με την εκφώνηση.

**Με το χέρι** γράφεις TikZ για γράφους, για ετικέτες έξω από τους κόμβους, ή όταν διορθώνεις έτοιμο κώδικα. Τότε ισχύουν τα παρακάτω:

- **Καμία ετικέτα κόμβου δεν ακουμπά άλλον κόμβο, ακμή ή ετικέτα.** Δέσε την στον κόμβο της με `below=4pt of k5`, ποτέ με δικές της συντεταγμένες.
- Στα φύλλα η ετικέτα μπαίνει **από κάτω**, όπου δεν υπάρχει ακμή. Στη ρίζα και στους εσωτερικούς κόμβους μπαίνει στην **εξωτερική** πλευρά: αριστερά στο αριστερό υποδέντρο, δεξιά στο δεξί.
- Εσωτερικός κόμβος με γείτονες και από τις δύο πλευρές: άνοιξε το επίπεδο ώσπου να χωρά η ετικέτα, ή γράψε την μέσα στον κύκλο.
- **Κανένας κόμβος δεν πέφτει πάνω σε άλλον.** Από κύκλο σε κύκλο μένουν τουλάχιστον **0,5 cm**, δηλαδή 1,6 cm από κέντρο σε κέντρο με τον `gnode` (κύκλος 1,1 cm). Ισχύει και για κόμβους με **διαφορετικό γονέα**: εκεί γίνεται συνήθως το λάθος, στο δεξί παιδί του αριστερού υποδέντρου με το αριστερό παιδί του δεξιού.
- **Βρες τα x από κάτω προς τα πάνω.** Βάλε πρώτα στη σειρά τους κόμβους του πιο γεμάτου επιπέδου, με τις αποστάσεις που χρειάζονται, και μετά κάθε γονέα ανάμεσα στα παιδιά του. Αν δύο κόμβοι είναι κοντά, άνοιξε ολόκληρα τα δύο υποδέντρα μαζί με τους γονείς τους, όχι μόνο τον έναν κόμβο.
- Τα επίπεδα απέχουν 1,6 cm. Αν οι ετικέτες μπαίνουν έξω από τους κύκλους, τα κέντρα στο ίδιο επίπεδο απέχουν τουλάχιστον 1,8 cm. Με πλατύτερες ετικέτες μεγάλωσε τις αποστάσεις.
- **Τρέξε το `scripts/tikz-check.cjs` σε κάθε σχήμα**, όσο απλό κι αν φαίνεται. Βρίσκει κόμβους που επικαλύπτονται ή είναι πολύ κοντά, και σχήματα που μπλέκονται. Αν αλλάξεις έστω και μία συντεταγμένη, ξανατρέξε το.
- **Πολλά δέντρα ή γράφοι στην ίδια εικόνα (α., β., γ., δ.) χωρίζονται καθαρά**, ώστε ο μαθητής να μην τα περάσει για ένα σχήμα. Από άκρη κύκλου σε άκρη κύκλου άφησε τουλάχιστον **1,3 cm**, και ανάμεσα σε διπλανά και ανάμεσα σε δύο σειρές. Για τις σειρές προτίμησε 2,5 cm, όταν χωρά η σελίδα. Αν δεν χωρούν, κατέβασε τη δεύτερη σειρά, μη μικρύνεις τα κενά. Το γράμμα (`glab`) μπαίνει αριστερά, στο ίδιο ύψος με τη ρίζα του δέντρου του.

```latex
\begin{tikzpicture}[aepp]
  \node[circle, draw=black, line width=1.1pt, minimum size=0.9cm] (k1) at (0, 3.2) {};
  \node[circle, draw=black, line width=1.1pt, minimum size=0.9cm] (k2) at (-2.0, 1.6) {};
  \node[circle, draw=black, line width=1.1pt, minimum size=0.9cm] (k3) at (2.0, 1.6) {};
  \node[circle, draw=black, line width=1.1pt, minimum size=0.9cm] (k4) at (-3.2, 0) {};
  \node[circle, draw=black, line width=1.1pt, minimum size=0.9cm] (k5) at (-0.8, 0) {};
  \node[circle, draw=black, line width=1.1pt, minimum size=0.9cm] (k6) at (1.0, 0) {};

  \node[right=4pt of k1] {(Κ1)};
  \node[left=4pt of k2]  {(Κ2)};
  \node[right=4pt of k3] {(Κ3)};
  \node[below=4pt of k4] {(Κ4)};
  \node[below=4pt of k5] {(Κ5)};
  \node[below=4pt of k6] {(Κ6)};

  \draw[arr] (k1) -- (k2);
  \draw[arr] (k1) -- (k3);
  \draw[arr] (k2) -- (k4);
  \draw[arr] (k2) -- (k5);
  \draw[arr] (k3) -- (k6);
\end{tikzpicture}
```

Τέσσερα χωριστά σχήματα, σε δύο σειρές. Τα στιλ `gnode` και `glab` είναι στο `assets/aepp-flow.sty`. Κράτα τις ακμές όπως τις δίνει η εκφώνηση: `arr` με αιχμή, `line` χωρίς.

```latex
\begin{tikzpicture}[aepp]
  % --- α. ---
  \node[glab] at (-1.6, 0.8) {α.};
  \node[gnode] (a39)  at (0.8, 0.8)   {39};
  \node[gnode] (a32a) at (-0.6, -0.8) {32};
  \node[gnode] (a32b) at (0.8, -2.4)  {32};
  \draw[arr] (a39) -- (a32a);
  \draw[arr] (a32a) -- (a32b);

  % --- β. ---
  \node[glab] at (3.6, 0.8) {β.};
  \node[gnode] (b31) at (6.0, 0.8)  {31};
  \node[gnode] (b20) at (4.6, -0.8) {20};
  \node[gnode] (b30) at (7.4, -0.8) {30};
  \draw[arr] (b31) -- (b20);
  \draw[arr] (b31) -- (b30);

  % --- γ. (second row, well below the first) ---
  \node[glab] at (-1.6, -6.2) {γ.};
  \node[gnode] (g70) at (1.6, -6.2)  {70};
  \node[gnode] (g21) at (-0.6, -8.0) {21};
  \node[gnode] (g89) at (2.0, -9.8)  {89};
  \node[gnode] (g95) at (3.8, -8.0)  {95};
  \node[gnode] (g1)  at (-1.8, -9.8) {1};
  \node[gnode] (g30) at (0.4, -9.8)  {30};
  \draw[arr] (g70) -- (g21);
  \draw[arr] (g70) -- (g89);
  \draw[arr] (g70) -- (g95);
  \draw[arr] (g21) -- (g1);
  \draw[arr] (g21) -- (g30);

  % --- δ. (undirected edges: line, not arr) ---
  \node[glab] at (6.2, -6.2) {δ.};
  \node[gnode] (d100) at (9.0, -6.2) {100};
  \node[gnode] (d55)  at (7.6, -8.0) {55};
  \node[gnode] (d37)  at (6.2, -9.8) {37};
  \draw[line] (d100) -- (d55);
  \draw[line] (d55) -- (d37);
\end{tikzpicture}
```

## Δέντρα αποφάσεων

Κάθε ερώτηση είναι ορθογώνιο (`proc`) και κάθε τελική απάντηση έλλειψη (`term`). Εδώ επιτρέπονται λοξά βέλη και δύο βέλη από το ίδιο ορθογώνιο. Σχεδιάζεται με το χέρι και ελέγχεται με το `scripts/tikz-check.cjs`.

- **Τα βέλη ξεκινούν από την κάτω πλευρά, πιο μέσα από τις γωνίες**: `($(q.south)+(-1.0cm, 0)$)` και `($(q.south)+(1.0cm, 0)$)`, ποτέ από `.south west` ή `.south east`. Σε πιο πλατύ ορθογώνιο βάλε 1,2 cm. Καταλήγουν στο `.north` του επόμενου σχήματος.
- **Το ΝΑΙ πάει πάντα αριστερά και το ΟΧΙ δεξιά**, σε όλες τις ερωτήσεις του δέντρου.
- **Οι λέξεις μπαίνουν στην έξω πλευρά**, το ΝΑΙ αριστερά από το βέλος του (`pos=0.45, left=6pt`) και το ΟΧΙ δεξιά (`pos=0.45, right=6pt`), ώστε να μη διαβάζονται ανάμεσα στα δύο βέλη. Το `yshift=4pt` τις σηκώνει λίγο, για να μην κόβει το λευκό φόντο τους τα πλαγιαστά βέλη.

```latex
\begin{tikzpicture}[aepp]
  \node[proc, minimum width=4.2cm] (q1)    at (0, 0)       {Τρώει κρέας;};
  \node[term, minimum width=3.6cm] (kreat) at (-4.2, -2.2) {Κρεατοφάγος};
  \node[proc, minimum width=5.2cm] (q2)    at (2.6, -2.2)  {Τρώει ζωικά ή παράγωγα\\ζώων / ψαριών;};
  \node[term, minimum width=3.6cm] (chort) at (-0.6, -4.4) {Χορτοφάγος};
  \node[proc, minimum width=4.6cm] (q3)    at (4.6, -4.4)  {Τρώει μόνο καρπούς;};
  \node[term, minimum width=3.2cm] (omof)  at (2.8, -6.6)  {Ωμοφάγος};
  \node[term, minimum width=3.2cm] (vegan) at (6.4, -6.6)  {Vegan};
  \draw[arr] ($(q1.south)+(-1.0cm, 0)$) -- node[pos=0.45, left=6pt, yshift=4pt, font=\footnotesize\bfseries, fill=white, inner sep=2pt] {ΝΑΙ} (kreat.north);
  \draw[arr] ($(q1.south)+(1.0cm, 0)$) -- node[pos=0.45, right=6pt, yshift=4pt, font=\footnotesize\bfseries, fill=white, inner sep=2pt] {ΟΧΙ} (q2.north);
  \draw[arr] ($(q2.south)+(-1.2cm, 0)$) -- node[pos=0.45, left=6pt, yshift=4pt, font=\footnotesize\bfseries, fill=white, inner sep=2pt] {ΝΑΙ} (chort.north);
  \draw[arr] ($(q2.south)+(1.2cm, 0)$) -- node[pos=0.45, right=6pt, yshift=4pt, font=\footnotesize\bfseries, fill=white, inner sep=2pt] {ΟΧΙ} (q3.north);
  \draw[arr] ($(q3.south)+(-1.0cm, 0)$) -- node[pos=0.45, left=6pt, yshift=4pt, font=\footnotesize\bfseries, fill=white, inner sep=2pt] {ΝΑΙ} (omof.north);
  \draw[arr] ($(q3.south)+(1.0cm, 0)$) -- node[pos=0.45, right=6pt, yshift=4pt, font=\footnotesize\bfseries, fill=white, inner sep=2pt] {ΟΧΙ} (vegan.north);
\end{tikzpicture}
```

## Διπλά συνδεδεμένες λίστες

Κάθε κόμβος έχει τρία κελιά: `one` (prev), `two` (κείμενο), `three` (next). Το `assets/aepp-flow.sty` έχει έτοιμα τα στιλ `dnode`, `ptrArr`, `nullDot`, `ptrbox`, `simpleArr` και πέντε εντολές που τηρούν μόνες τους τους κανόνες. **Χρησιμοποίησέ τες αντί να υπολογίζεις λωρίδες με το χέρι.**

```latex
\begin{tikzpicture}[aepp]
  \ListNode{n1}{0, 0}{ΝΙΚΟΣ}
  \ListNode{n2}{4.4, -1.8}{ΤΑΚΗΣ}
  \ListNode{n3}{8.8, -1.8}{ΜΑΡΙΑ}
  \ListNode{n4}{13.2, 0}{ΒΑΣΩ}
  % next και prev ανάμεσα σε δύο διαδοχικούς κόμβους, πρώτα ο αριστερός
  \ListLink{n1}{n2}
  \ListLink{n2}{n3}
  \ListLink{n3}{n4}
  % NULL στον πρώτο και στον τελευταίο
  \ListEnds{n1}{n4}
\end{tikzpicture}
```

Λίστα σε μία ευθεία, με ΚΕΦΑΛΗ και ΟΥΡΑ:

```latex
\begin{tikzpicture}[aepp]
  \ListNode{timos}{3.6, 0}{ΤΙΜΟΣ}
  \ListNode{lina}{7.2, 0}{ΛΙΝΑ}
  \ListNode{faih}{10.8, 0}{ΦΑΙΗ}
  \ListNode{vaso}{14.4, 0}{ΒΑΣΩ}
  \ListLink{timos}{lina}
  \ListLink{lina}{faih}
  \ListLink{faih}{vaso}
  \ListEnds{timos}{vaso}
  % κουτί, θέση, κείμενο, κόμβος στον οποίο δείχνει
  \ListHead{head}{0, 1.6}{ΚΕΦΑΛΗ\\63}{timos}
  \ListTail{tail}{18.0, -1.6}{ΟΥΡΑ\\55}{vaso}
\end{tikzpicture}
```

Κανόνες:

- **Κόμβος (`dnode`)**: `rectangle split horizontal` με τρία μέρη. Τα ακριανά κελιά μένουν στενά (`\hspace{0.18cm}`), η τιμή μπαίνει μόνο στο μεσαίο.
- **Ίδιο πλάτος και τιμή στο κέντρο**: η τιμή γράφεται μέσα σε `\makebox[1.4cm][c]{342}` και ο κόμβος έχει `rectangle split part align={center, center, center}`. Έτσι όλοι οι κόμβοι έχουν ακριβώς το ίδιο πλάτος, όσα ψηφία κι αν έχει η τιμή. Μην κεντράρεις με `\hspace` δεξιά και αριστερά: το TikZ αγνοεί το κενό πριν από το `\nodepart` και η τιμή μετακινείται. Η `\ListNode` το κάνει μόνη της. Αν μια τιμή δεν χωρά, μεγάλωσε το πλάτος σε όλους μαζί με `[aepp, listWidth=2.6cm]` και άνοιξε ανάλογα τις αποστάσεις.
- **Δείκτης (`ptrArr`)**: ξεκινά με μαύρη τελεία μέσα από το στενό κελί και τελειώνει με αιχμή στην πλευρά του γειτονικού κόμβου.
- **Τι σημαίνει η τελεία**: ενωμένη με βέλος δείχνει από ποιον κόμβο ξεκινά ο δείκτης. Μόνη της σημαίνει NULL, δηλαδή δεν υπάρχει προηγούμενος ή επόμενος. Μην τη γράφεις ποτέ ως κείμενο (`·`) μέσα στα κελιά, και μη βάζεις σκέτο βέλος (`arr`) ανάμεσα σε κόμβους.
- **Πάνω ή κάτω**: η τελεία του `next` μπαίνει στο πάνω μέρος του δεξιού κελιού (0.70, μετρώντας από κάτω) και του `prev` στο κάτω μέρος του αριστερού (0.30), ώστε να φαίνεται η ροή. Το ίδιο ισχύει και για το NULL (`nullDot`): κάτω στο `prev` του πρώτου, πάνω στο `next` του τελευταίου.
- **Το NULL είναι μόνο η τελεία** μέσα στο κελί. Από αυτήν δεν βγαίνει ούτε γραμμή ούτε βέλος, και δίπλα στη λίστα δεν γράφεται η λέξη «NULL».
- **ΚΕΦΑΛΗ και ΟΥΡΑ (`ptrbox`)**: τα βέλη τους (`simpleArr`) δεν έχουν τελεία. Η ΚΕΦΑΛΗ μπαίνει στην αριστερή πλευρά του πρώτου κόμβου, 0,2 cm πάνω από τη μέση, και η ΟΥΡΑ στη δεξιά πλευρά του τελευταίου, 0,2 cm κάτω.
- **Διαφορετικά ύψη**: το `next` καταλήγει 0,2 cm πάνω από τη μέση του επόμενου. Το `prev` καταλήγει 0,15 cm κάτω από τη μέση του προηγούμενου.
- **Χωριστές κατακόρυφες λωρίδες**, 0,3 cm δεξιά και αριστερά από τη μέση του κενού (`x_mid`):

| Ο επόμενος κόμβος είναι | `next` | `prev` |
|---|---|---|
| χαμηλότερα | `x_mid + 0.3` | `x_mid - 0.3` |
| ψηλότερα | `x_mid - 0.3` | `x_mid + 0.3` |
| στο ίδιο ύψος | ευθεία, πάνω | ευθεία, κάτω |

- Άφησε τουλάχιστον 1 cm κενό ανάμεσα στις πλευρές δύο κόμβων στο ίδιο ύψος και 1,7 cm όταν έχουν διαφορετικό. Οι κόμβοι είναι στο ίδιο ύψος ή διαφέρουν 0,8 cm και πάνω.

Αν χρειαστεί δείκτης με το χέρι (π.χ. σε εισαγωγή ή διαγραφή κόμβου) ανάμεσα σε κόμβους με **διαφορετικό ύψος**, γράψε την αρχή ως `($(n1.three south)!0.70!(n1.three north)$)` για το `next` και `($(n2.one south)!0.30!(n2.one north)$)` για το `prev`, και το τέλος ως `([yshift=0.2cm]n2.west)` ή `([yshift=-0.15cm]n1.east)`. Ανάμεσά τους γράψε `-| (x, y) |-`, με x τη λωρίδα και y οποιοδήποτε ύψος ανάμεσα στα δύο άκρα. Στο **ίδιο ύψος** ο δείκτης είναι μία ευθεία στο ύψος που ξεκινά: `\draw[ptrArr] ($(n1.three south)!0.70!(n1.three north)$) coordinate (s) -- (s -| n2.west);`. Το `scripts/tikz-check.cjs` ελέγχει κελιά, πλάτη, ύψη, κενά, διασταυρώσεις και ότι από το NULL δεν βγαίνει γραμμή.

## Διαγράμματα κλάσεων

Τι μπαίνει σε κάθε κλάση το λέει το `methodologia.md`, ενότητα 9. Κάθε κλάση είναι τρία κουτιά κολλημένα το ένα κάτω από το άλλο: τίτλος, ιδιότητες, μέθοδοι. **Σχεδίασέ την πάντα με την εντολή `\ClassBox`** του `assets/aepp-flow.sty`, που τηρεί μόνη της τα τέσσερα πρώτα σημεία. Μην ξαναγράφεις τα στιλ `clsTitle`, `clsAttrs`, `clsMeths` μέσα στο διάγραμμα: για άλλο πλάτος υπάρχει το `clsWidth`.

- **Φαίνεται ως ένα ενιαίο ορθογώνιο**, με ένα περίγραμμα. Τίτλος, ιδιότητες και μέθοδοι έχουν **πάντα ακριβώς το ίδιο πλάτος**. Μεγάλος τίτλος σπάει σε δύο γραμμές (`ΕΡΓΑΖΟΜΕΝΟΣ\\ΕΣΤΙΑΣΗΣ`), δεν πλαταίνει μόνος του.
- **Καμία ιδιότητα ή μέθοδος δεν βγαίνει από το κουτί.** Αν κάτι δεν χωρά, μεγαλώνει όλη η κλάση, και τα τρία κουτιά μαζί. Η `\ClassBox` το κάνει μόνη της, αλλά τότε η κλάση βγαίνει πιο πλατιά από τις άλλες και πλησιάζει τις διπλανές. Καλύτερα μεγάλωσε το πλάτος σε όλες, όπως πιο κάτω.
- **Διακεκομμένη γραμμή ανάμεσα σε ιδιότητες και μεθόδους**, από άκρη σε άκρη. Μπαίνει ακριβώς στο κάτω μέρος του κουτιού των ιδιοτήτων, όσες κι αν είναι, και δεν ακουμπά ποτέ κείμενο. Μην την τοποθετείς με `yshift`.
- **Το κείμενο αρχίζει από την αριστερή πλευρά.**
- **Κάθε ιδιότητα τελειώνει με άνω και κάτω τελεία**: `Όνομα:`. Οι μέθοδοι γράφονται με `()`: `Κινείται()`.
- Αν δεν υπάρχουν ιδιότητες ή μέθοδοι, γράψε `\strut` στη θέση τους, ώστε το κουτί και η γραμμή να μένουν.
- **Κάθε ιδιότητα με την τιμή της χωρά σε μία γραμμή.** Το πλάτος είναι 4,8 cm και το κείμενο έχει 4,2. Αν κάτι δεν χωρά, μεγάλωσέ το για όλες τις κλάσεις μαζί (`[aepp, clsWidth=8.6cm]`) και άνοιξε ανάλογα τις αποστάσεις. Μη σπάσεις την τιμή σε δεύτερη γραμμή.
- **Τίποτα δεν πέφτει ποτέ πάνω σε γραμμή**, διακεκομμένη ή συνεχή: ούτε κείμενο ούτε ετικέτα ούτε άλλο σχήμα.
- **Καμία κλάση δεν ακουμπά ή σκεπάζει άλλη.** Άφησε τουλάχιστον 0,5 cm από πλευρά σε πλευρά: με πλάτος 4,8 τα κέντρα απέχουν τουλάχιστον 5,3 cm. Κατακόρυφα μέτρα από το **κάτω μέρος** της ψηλότερης γονικής: κάθε γραμμή κειμένου είναι περίπου 0,4 cm, οπότε γονική με πολλές ιδιότητες κατεβάζει τις υποκλάσεις.
- **Το βέλος της κληρονομικότητας είναι ένα μεγάλο λευκό τρίγωνο** (`inheritArr`), ποτέ το μικρό μαύρο `arr`. Πάει από τις υποκλάσεις στη γονική: οι γραμμές των υποκλάσεων ενώνονται σε μία οριζόντια (`line`) και από εκεί ανεβαίνει ένα βέλος. **Κάτω από το τρίγωνο φαίνεται πάντα γραμμή**, τουλάχιστον 0,5 cm, ποτέ σκέτη αιχμή: άφησε περίπου 1 cm από την οριζόντια ως τη γονική.
- **Συσχέτιση (συνεργασία)** δύο κλάσεων που δεν κληρονομούν η μία από την άλλη: απλή **οριζόντια ευθεία** γραμμή (`line`) χωρίς αιχμή, με την ετικέτα από πάνω. Γράψε το τέλος ως `(ox_attrs.east -| id_attrs.west)`, για να μη βγει λοξή όταν τα δύο κουτιά διαφέρουν στο ύψος.

```latex
\begin{tikzpicture}[aepp]
  % όνομα, θέση, τίτλος, ιδιότητες, μέθοδοι
  \ClassBox{ox}{0, 3.9}{ΟΧΗΜΑ}{Ρόδες:\\Τιμόνι:}{Κινείται()\\Μεταφέρει()}
  \ClassBox{id}{7.6, 3.9}{ΙΔΙΟΚΤΗΤΗΣ}{Ονοματεπώνυμο:\\Ηλικία:}{Οδηγεί()}
  \ClassBox{ay}{-3.4, -0.9}{ΑΥΤΟΚΙΝΗΤΟ}{ΆδειαΚυκλοφορίας:\\Κυβισμός:\\Μηχανή:}{ΚαταναλώνειΚαύσιμο()\\Ανατροφοδοτείται()\\Κινείται()}
  \ClassBox{po}{3.4, -0.9}{ΠΟΔΗΛΑΤΟ}{Πετάλια:\\Σέλα:}{Κινείται()}

  % --- Συσχέτιση ---
  \draw[line] (ox_attrs.east) -- node[above=3pt, font=\small] {Ανήκει} (ox_attrs.east -| id_attrs.west);

  % --- Σχέση κληρονομικότητας (μεγάλο λευκό βέλος) ---
  \coordinate (join) at (0, 0.15);
  \draw[line] (ay_name.north) -- (-3.4, 0.15) -- (3.4, 0.15) -- (po_name.north);
  \draw[inheritArr] (join) -- (ox_meths.south);
\end{tikzpicture}
```

Δύο ιεραρχίες δίπλα δίπλα. Οι υποκλάσεις απέχουν 5,4 cm από κέντρο σε κέντρο και κάθε γονική είναι στη μέση των δικών της. Το ύψος τους ορίζεται από την πιο ψηλή γονική, το ΦΑΓΗΤΟ.

```latex
\begin{tikzpicture}[aepp]
  \ClassBox{fa}{-5.4, 4.2}{ΦΑΓΗΤΟ}{Θερμίδες:\\Υδατάνθρακες:\\Λιπίδια:\\Πρωτεΐνη:\\Βάρος:}{Συσκευάζεται()\\Πωλείται()\\Μαγειρεύεται()}
  \ClassBox{er}{5.4, 4.2}{ΕΡΓΑΖΟΜΕΝΟΣ\\ΕΣΤΙΑΣΗΣ}{Θέση:\\Ηλικία:\\ΈτηΕμπειρίας:}{Εργάζεται()}
  \ClassBox{kr}{-8.1, -2.4}{ΚΡΕΑΣ}{Καρνίνη:}{Ξεκοκαλίζεται()}
  \ClassBox{sa}{-2.7, -2.4}{ΣΑΛΑΤΑ}{Λαχανικά:\\Λάδι:}{Πλένεται()}
  \ClassBox{ma}{2.7, -2.4}{ΜΑΓΕΙΡΑΣ}{Σκούφος:\\Ποδιά:}{Μαγειρεύει()}
  \ClassBox{se}{8.1, -2.4}{ΣΕΡΒΙΤΟΡΟΣ}{Δίσκος:}{ΜεταφέρειΦαγητό()\\ΔέχεταιΠαραγγελίες()}

  % --- Συνεργασία: οριζόντια ευθεία ---
  \draw[line] (fa_attrs.east) -- node[above=3pt, font=\small] {χειρίζεται} (fa_attrs.east -| er_attrs.west);

  % --- Κληρονομικότητα, με ορατή γραμμή κάτω από κάθε τρίγωνο ---
  \draw[line] (kr_name.north) -- (-8.1, -1.5) -- (-2.7, -1.5) -- (sa_name.north);
  \draw[inheritArr] (-5.4, -1.5) -- (fa_meths.south);
  \draw[line] (ma_name.north) -- (2.7, -1.5) -- (8.1, -1.5) -- (se_name.north);
  \draw[inheritArr] (5.4, -1.5) -- (er_meths.south);
\end{tikzpicture}
```

**Αντικείμενα (στιγμιότυπα).** Ίδια σχεδίαση με τις κλάσεις. Τίτλος είναι το όνομα του αντικειμένου, και δίπλα σε κάθε ιδιότητα μπαίνει η τιμή της με έντονα γράμματα:

```latex
\begin{tikzpicture}[aepp, clsWidth=8.6cm]
  \ClassBox{yaris}{0, 0}{YARIS}
    {ΆδειαΚυκλοφορίας: \textbf{ΧΥΖ1234}\\ Κυβισμός: \textbf{1300CC}\\ Μηχανή: \textbf{16V}}
    {ΚαταναλώνειΚαύσιμο()\\ Ανατροφοδοτείται()\\ Κινείται()}
  \ClassBox{maria}{10.2, 0}{ΠΑΠΑΔΟΠΟΥΛΟΥ}
    {\mbox{Ονοματεπώνυμο: \textbf{ΠΑΠΑΔΟΠΟΥΛΟΥ ΜΑΡΙΑ}}\\ Ηλικία: \textbf{35}}
    {Οδηγεί()}
\end{tikzpicture}
```

Το `\mbox{...}` κρατά την ιδιότητα και την τιμή της στην ίδια γραμμή. Δεν μεγαλώνει το κουτί, οπότε το πλάτος πρέπει πάλι να αρκεί.

## Από διάγραμμα σε ΓΛΩΣΣΑ

1. Κατάγραψε όλα τα σχήματα και, για κάθε ρόμβο, πού πάει το ΑΛΗΘΗΣ και πού το ΨΕΥΔΗΣ. Διάβασε τις ετικέτες, μην υποθέτεις πλευρά: σε θέματα εξετάσεων μπορεί να είναι αλλιώς. Αν κάτι δεν διαβάζεται, ρώτησε.
2. Βρες τα βέλη που γυρίζουν **προς τα πάνω**. Κάθε τέτοιο βέλος είναι βρόχος. Ρόμβος χωρίς βέλος επιστροφής είναι επιλογή.
3. Αναγνώρισε τον βρόχο:
   - Ρόμβος στην αρχή, ΑΛΗΘΗΣ μπαίνει στο σώμα → `ΟΣΟ`.
   - Ρόμβος στην αρχή, ΨΕΥΔΗΣ μπαίνει στο σώμα → `ΟΣΟ` με την άρνηση της συνθήκης.
   - Ρόμβος στο τέλος, ΨΕΥΔΗΣ γυρίζει → `ΜΕΧΡΙΣ_ΟΤΟΥ`.
   - Ρόμβος στο τέλος, ΑΛΗΘΗΣ γυρίζει → `ΜΕΧΡΙΣ_ΟΤΟΥ` με την άρνηση.
   - Αρχική τιμή, συνθήκη και σταθερό βήμα στον ίδιο μετρητή → μπορεί να γίνει και `ΓΙΑ`. Γράψ' την όταν ζητείται ή όταν δεν αλλάζει τίποτα άλλο.
   - Ρόμβος στη μέση, με εντολές πριν και μετά → οι εντολές που προηγούνται γράφονται πριν από την `ΟΣΟ` και ξανά στο τέλος του σώματος.
4. Γράψε από έξω προς τα μέσα. Πρόσεξε αν μια εντολή είναι πριν ή μετά την ένωση των κλάδων: πριν → μέσα στο `ΑΝ`, μετά → έξω.
5. **Επαλήθευσε**: ξανασχεδίασε τον κώδικα με το `flow.cjs`, σύγκρινε σχήμα προς σχήμα με το αρχικό, και εκτέλεσέ τον.

## Λύση με πίνακα τιμών

Μετάτρεψε το διάγραμμα σε πλήρες πρόγραμμα (πρόσθεσε δηλώσεις) και τρέξε:

```bash
node scripts/glossa.cjs prog.glo --table --in "12;5;0"
```

Βγαίνει πίνακας Markdown με μία γραμμή για κάθε εντολή που αλλάζει μεταβλητή, ελέγχει συνθήκη ή εμφανίζει κάτι. Κελί κενό σημαίνει ότι η τιμή δεν άλλαξε. Για τον μαθητή συμπύκνωσέ τον συνήθως σε **μία γραμμή ανά επανάληψη**, με τις στήλες που ζητά η εκφώνηση. Αν το διάγραμμα έχει `ΓΙΑ` αναλυμένη σε ρόμβο και αύξηση, γράψε την ως `ΟΣΟ`, για να φαίνεται η αύξηση ως χωριστό βήμα.

## Ασκήσεις

- Διάγραμμα → ΓΛΩΣΣΑ, ή ΓΛΩΣΣΑ → διάγραμμα.
- Συμπλήρωση κενών με `--blank`. Δοκίμασε αν δέχεται κι άλλη απάντηση κάθε κενό.
- «Τι θα εμφανίσει για είσοδο ...», «πόσες φορές θα εκτελεστεί το σχήμα ...».
- Εύρεση λάθους: σχεδίασε από σκόπιμα λανθασμένο κώδικα.

Στα διαγράμματα η συνήθης γλώσσα είναι «Διάβασε», «Εμφάνισε». Στον κώδικα ΓΛΩΣΣΑΣ είναι `ΔΙΑΒΑΣΕ`, `ΓΡΑΨΕ`.
