/* Loaded by index.html before js/app.js. Plain JavaScript data: keep the commas and quotes.
   Rules for what may go here are in CLAUDE.md (no quiz links, no answer keys / Teacher files, no student info). */

/* SS_UNITS: the Social Studies unit folders (same fields as MATH_UNITS in data/math.js). */
const SS_UNITS = [
 {folder:'ss',   n:3, en:'Ancient India',      es:'India antigua',
  goal:{en:'I can describe how people lived in ancient India.', es:'Puedo describir cómo vivía la gente en la India antigua.'}}
];

/* READINGS (Social Studies)
   folder: "ss".   unit: unit number.   n: reading number.   title: English and Spanish.
   date:  the day the class reads it.   due: Reading Check due date.   added: the day you posted it.
          An empty date or due hides that line, and a reading with no due is not listed in Due This Week or Check Missing Work.
   n is also the TCI lesson number: the page shows a how-to card (ClassLink app → TCI → Lesson n), because TCI only opens inside ClassLink. No TCI link is needed.
   check: the Reading Check PDF (done on paper, turned in in class).
   words (optional): key words as ['English','Spanish'] pairs, e.g. [['citadel','ciudadela']].
          English only (e.g. ['Indus River','citadel']) still works. */
const READINGS = [
 {folder:'ss', unit:3, n:14,
  title:{en:'Mohenjodaro', es:'Mohenjo-daro'},
  date:'', due:'', added:'2026-12-11',
  check:'https://drive.google.com/file/d/1oKsS_f_7zgN7jcdfAb4n7u_GmKtXclKv/view',
  words:[['Indus River','río Indo'],['citadel','ciudadela'],['planned city','ciudad planificada'],['archaeologist','arqueólogo']]}
];

/* SS_WORDS: what pops up when a student taps a key word in a reading.
   Key = the English word exactly as in a reading's words (lowercase is fine). en / es = a short definition.
   English comes from the TCI textbook; Mr. Jeong checks each definition before it is added. */
const SS_WORDS = {
 'citadel':                   {en:'A fortress built to protect a city.',
                               es:'Una fortaleza construida para proteger una ciudad.'},
 'mohenjodaro':               {en:'One of the first major settlements in ancient India that became a center of the Indus River valley civilization.',
                               es:'Uno de los primeros asentamientos grandes de la antigua India que se convirtió en un centro de la civilización del valle del río Indo.'},
 'indus valley civilization': {en:'An early civilization with an advanced culture, located in the Indus River valley on the Indian subcontinent.',
                               es:'Una civilización antigua con una cultura avanzada, ubicada en el valle del río Indo en el subcontinente indio.'},
 'granary':                   {en:'A place to store grain.',
                               es:'Un lugar para guardar granos.'}
};
