/**
 * Missing Work lookup for Mr. Jeong's Class Hub (Google Apps Script web app).
 *
 * A student picks their class on the Class Hub and types their 6-digit student number.
 * The Class Hub asks this web app; it reads the PRIVATE tracker sheet and sends back
 * only that student's assignments: name, week and status (done / missing / excused).
 * It never sends a name, another student's row, or the "# Missing" column.
 *
 * The tracker sheet ID is NOT in this code (the code is in a public repo).
 * Put it in Project Settings → Script Properties:  TRACKER_ID = the Missing Assignment Tracker sheet.
 *
 * What the tracker tab must look like (one tab per class, e.g. "Period 1"):
 *   - a header row whose first cell is "Student"; then "# Missing"; then one column per assignment
 *   - a column named "Student #" with each student's 6-digit number (anywhere in the header row)
 *   - the row just above the header: the week of each assignment (13 or "Week 13"); may be blank
 *     (if blank, a week written in the assignment name is used, e.g. "POD Week 13")
 *   - cells: checked = turned in, unchecked/blank = missing, EX = excused
 *
 * Setup (once): see README.md in this folder.
 *   testLookup() → type a real number and class in it first; writes the answer in the log.
 */

function prop_(key) {
  const v = (PropertiesService.getScriptProperties().getProperty(key) || '').trim();
  if (!v) throw new Error('Script Properties에 ' + key + '를 넣어주세요 (Project Settings → Script Properties). / Add ' + key + ' in Script Properties.');
  return v;
}
const MAX_PER_MINUTE = 120;   // all lookups together; slows down anyone trying many numbers

function doGet(e) {
  const p = (e && e.parameter) || {};
  return out_(lookup_(String(p.k || ''),   // k = tab name ("c" is reserved by Apps Script)
                      String(p.id || '').trim()));
}
function out_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function lookup_(tab, id) {
  if (!/^\d{6}$/.test(id)) return {ok: false, err: 'id'};
  // a simple speed limit for everyone together
  const cache = CacheService.getScriptCache(), key = 'n' + Math.floor(Date.now() / 60000);
  const n = +(cache.get(key) || 0) + 1;
  cache.put(key, String(n), 120);
  if (n > MAX_PER_MINUTE) return {ok: false, err: 'busy'};

  const ss = SpreadsheetApp.openById(prop_('TRACKER_ID'));
  const sh = ss.getSheetByName(tab);
  if (!sh || /teacher/i.test(tab)) return {ok: false, err: 'class'};
  const rg = sh.getDataRange(), v = rg.getValues(), d = rg.getDisplayValues();

  const h = v.findIndex(r => String(r[0]).trim().toLowerCase() === 'student');
  if (h < 0) return {ok: false, err: 'setup'};
  const head = d[h].map(s => String(s).trim());
  const idCol = head.findIndex(s => /^(student\s*(#|no\.?|number|id)|sis\s*(user\s*)?id)$/i.test(s));
  if (idCol < 0) return {ok: false, err: 'setup'};

  const r = v.findIndex((row, k) => k > h && String(d[k][idCol]).replace(/\D/g, '') === id);
  if (r < 0) { Utilities.sleep(700); return {ok: false, err: 'nf'}; }

  const weeks = h > 0 ? d[h - 1] : [];
  const items = [];
  head.forEach((name, c) => {
    if (c === 0 || c === idCol || !name || /^#\s*missing$/i.test(name)) return;
    const cell = v[r][c], txt = String(d[r][c]).trim();
    const s = cell === true ? 'done' : /^ex$/i.test(txt) ? 'ex' : 'missing';
    const wm = /(\d+)/.exec(String(weeks[c] || '')) || /week\s*(\d+)/i.exec(name);
    items.push({t: name, w: wm ? +wm[1] : null, s: s, o: c});
  });
  const note = String((d[1] || [])[0] || ''), up = /export,\s*([A-Za-z]+\s+\d{1,2},\s*\d{4})/.exec(note);
  return {ok: true, items: items, updated: up ? up[1] : ''};
}

/** Try it in the editor: change the class and number, run, and read the log. */
function testLookup() {
  Logger.log(JSON.stringify(lookup_('Period 1', '123456'), null, 1));
}
