/* Loaded by index.html before js/app.js. Plain JavaScript data: keep the commas and quotes.
   Rules for what may go here are in CLAUDE.md (no quiz links, no answer keys / Teacher files, no student info). */

/* ============ EDIT HERE ============
   RULE: never link a quiz, test, assessment, answer key, Teacher file or lesson plan (no file whose name has Quiz, Test, Assessment, Answer Key, Teacher or Lesson Plan) in any course — quizzes are handed out on paper in class only.
   Paste each link between the quotes. Leave "" if there is no link yet — the button shows "Coming soon" (or is hidden where noted).
   Files come from Mr. Jeong's Drive (anyone with the link). Never link Teacher folders, answer keys, quizzes, or lesson plans.
   Never put student names, photos or grades on this page.
   Link formats:  PDF    → https://drive.google.com/file/d/FILE_ID/view
                  Slides → https://docs.google.com/presentation/d/FILE_ID/edit

   HOW NEW ITEMS ARE ADDED
   Items are added one at a time, only when Mr. Jeong asks for a specific one.
   Each course has its own kind of page (FOLDERS type):
     Math (P1, P4)              → type 'lessons'  → add to LESSONS  (copy the last lesson block, paste it after it, change unit, n, title, words, links)
     Social Studies (P3, P5)    → type 'readings' → add to READINGS (copy the Reading block the same way)
     Intervention Math (P6, P7) → type 'projects' → add to PROJECTS (see the example in the comment there)
   A new unit also needs one line in UNITS.
   Leave date / due as '' until you know them — an empty date or due simply hides that line.
   Teacher's Slides: add after class.
   A course with nothing in it shows "This folder is empty for now." */
const SHOW_SAMPLE_NOTE = false;
/* SHOW_THEME_PICKER: true lets anyone tap the month name in the header to try another month's theme (saved on that device only). false = always this month's theme. */
const SHOW_THEME_PICKER = false;

/* COURSES: each course + period becomes its own folder (Math · Period 1, Math · Period 4, ...).
   id: letters only.   type: 'lessons' (Math), 'readings' (Social Studies), 'projects' (Intervention Math). */
const FOLDERS = [
 {id:'math', type:'lessons',  c:'#1f5c99', en:'Math',              es:'Matemáticas',                periods:[1,4]},
 {id:'ss',   type:'readings', c:'#a4471f', en:'Social Studies',    es:'Estudios Sociales',          periods:[3,5]},
 {id:'int',  type:'projects', c:'#6a4396', en:'Intervention Math', es:'Matemáticas de intervención', periods:[6,7]}
];

/* BREAK BANNER
   Shows a message at the top of every page from "from" up to the day before "back" (YYYY-MM-DD, the student's own date).
   It hides itself on the "back" day. Leave from:'' to turn it off. */
const BREAK = {from:'2026-12-19', back:'2027-01-04',
 en:'Happy Winter Break! See you on Monday, January 4.',
 es:'¡Felices vacaciones de invierno! Nos vemos el lunes 4 de enero.'};

/* LINKS
   ASK_URL: Canvas Inbox link — shows an "Ask Mr. Jeong" button on the Home page (hidden while ""). On an iPad the button opens the ClassLink app, with a small "Open in Safari" link to this address.
   The folded "More links" box above the footer holds one "Open ClassLink" button (Aeries, NextGen Math and Classtime
   are all inside ClassLink). It is set in js/app.js (CLASSLINK_APP / CLASSLINK_WEB) — nothing to fill in here. */
const ASK_URL = 'https://comptonusd.instructure.com/conversations#filter=type=inbox';

/* POD (Problem of the Day): Math only, shown in Math's This Week box as two buttons.
   Use the "Publish to web" links (File → Share → Publish to web), NOT the normal /edit link:
   the POD decks keep the answers in the speaker notes, and only the published link hides them.
   today: the live deck (this week's problems).  past: the archive deck.  "" hides that button. */
const POD = {
 today:'https://docs.google.com/presentation/d/e/2PACX-1vS04OrMbDAtNbMBNsofCfTsTB7PjlZygkwxchz_YEqXR2S5i4tx0sqBbMZA8-7D4-WhPA250ZUJfEtI/pub?start=false&loop=false&delayms=3000',
 past:'https://docs.google.com/presentation/d/e/2PACX-1vRw7PmsuqQu4Zk2lrnegklmzbBdwZF7dSm1G7QuS3o5Xrj9dy_r_hEQ6HZkmv5iCJYTq_8w1SA25ic9/pub?start=false&loop=false&delayms=3000'
};

/* TERMS: the school's trimesters. "Earlier weeks" in This Week shows every week of the trimester we are in now. */
const TERMS = [
 {n:1, from:'2026-08-12', to:'2026-11-06'},
 {n:2, from:'2026-11-09', to:'2027-03-01'},
 {n:3, from:'2027-03-02', to:'2027-06-04'}
];

/* MISSING WORK: students type their 6-digit student number and see only their own assignments.
   url:  the Apps Script web app (tools/missing-work). Empty = the Missing Work button is hidden.
   tabs: which tracker tab each class reads. A class not listed has no Missing Work page.
   The tracker sheet itself is private; nothing about students is stored on this site. */
const MISSING = {url:'https://script.google.com/macros/s/AKfycbzQobuiqA_LvhHJF4NRhDNAeUTmVOYiJELL2mnZI8p2fqDMd0CN848kg_SmKlFIJErfyA/exec', tabs:{math1:'Period 1', math4:'Period 4', ss3:'Period 3 Social Studies', ss5:'Period 5 Social Studies', int6:'Period 6 Intervention', int7:'Period 7 Intervention'}};

/* SCHOOL_START: first day of school (YYYY-MM-DD). "Week 18" in This Week counts calendar weeks from here. */
const SCHOOL_START = '2026-08-12';

/* UPDATED: last time the site content changed (YYYY-MM-DD), shown small in the footer. Empty or not a date = the line is hidden.
   Claude가 사이트 내용을 바꿀 때마다 오늘 날짜로 바꿈. */
const UPDATED = '2026-12-30';

/* CLASSES — one block per class folder: math1, math4, ss3, ss5, int6, int7.
   same:     use another class's settings, e.g. same:'math1'. Any field you add next to it overrides that one field.
   comingUp: quizzes and tests (names only, never a link) — date (YYYY-MM-DD) + name in English and Spanish. Past dates hide by themselves.
   did:      "Class Log" extras that are not lessons — NAMES ONLY, never a link (Mr. Jeong's rule). One entry per thing:
             Quick Check (number + platform):      {date:'2027-01-07', kind:'qc', n:13, site:'Classtime'}   → "Quick Check #13" + Classtime tag
             Task Model (page):                    {date:'2027-01-08', kind:'tm', page:12}                  → "Task Model" · Workbook p. 12
             Constructed Response (page):          {date:'2027-01-08', kind:'cr', page:20}                  → "Constructed Response" · Workbook p. 20
             Performance Task (name + page):       {date:'2027-01-09', kind:'pt', en:'Bake Sale', es:'Venta de pasteles', page:30}
                                                   → "Bake Sale" · Performance Task · Workbook p. 30
             Lessons show up by themselves from their date in math.js.
   Everything else in This Week fills itself from LESSONS, READINGS, PROJECTS and UNITS. */
const WEEK = {
 math1:{comingUp:[], did:[]},
 math4:{same:'math1'},
 ss3:{comingUp:[]},
 ss5:{same:'ss3'},
 int6:{comingUp:[]},
 int7:{same:'int6'}
};
