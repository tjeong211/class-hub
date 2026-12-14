/* Loaded by index.html before js/app.js. Plain JavaScript data: keep the commas and quotes.
   Rules for what may go here are in CLAUDE.md (no quiz links, no answer keys / Teacher files, no student info). */

/* SS_UNITS: the Social Studies unit folders (same fields as MATH_UNITS in data/math.js). */
const SS_UNITS = [
 {folder:'ss',   n:3, en:'Ancient India',      es:'India antigua'}
];

/* READINGS (Social Studies)
   folder: "ss".   unit: unit number.   n: reading number.   title: English and Spanish.
   date:  the day the class reads it.   due: Reading Check due date.   added: the day you posted it.
          An empty date or due hides that line, and a reading with no due is not listed in Due This Week or Check Missing Work.
   tci:   the TCI link for the reading (opens in a new tab; students log in with their TCI account).
   check: the Reading Check PDF (done on paper, turned in in class).
   words (optional): key words, e.g. ['Indus River','citadel'] or [['citadel','ciudadela']]. */
const READINGS = [
 {folder:'ss', unit:3, n:14,
  title:{en:'Mohenjodaro', es:'Mohenjo-daro'},
  date:'', due:'', added:'2026-12-11',
  tci:'https://subscriptions.teachtci.com/shared/sections/12355?program_id=239',
  check:'https://drive.google.com/file/d/1oKsS_f_7zgN7jcdfAb4n7u_GmKtXclKv/view',
  words:['Indus River','citadel','planned city','archaeologist']}
];
