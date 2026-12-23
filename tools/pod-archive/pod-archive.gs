/**
 * POD auto-archive (Google Apps Script) — Mr. Jeong's Problem of the Day decks.
 *
 * Every school day at about 3 PM (Los Angeles time) it moves each dated POD slide
 * from the live deck to the archive deck 8 days after its date (e.g. Monday Dec 7 → moved Tuesday Dec 15, 3 PM).
 *  - Speaker notes (the answers) go with the slide.
 *  - The archive shows the NEWEST week first (Week 17, Week 16, Week 15 …), and inside each week
 *    Monday → Thursday. A new week's slides go right after the title slide; a later day goes after
 *    the earlier days of its own week.
 *  - When the week changes, the archive gets a "Week N" divider in front of that week's first slide:
 *    copied from the live deck if you made one, otherwise made new (same look as the other dividers,
 *    with the week number, Monday–Thursday dates and the topic from the POD slide).
 *    A live-deck divider leaves the live deck once all of its week's slides have moved.
 *  - The title slide and TEMPLATE slides never move.
 *
 * Setup (once): see README.md in this folder.
 *   previewPOD()        → only writes in the log what it WOULD move. Changes nothing.
 *   archivePOD()        → moves what is due now.
 *   setupDailyTrigger() → runs archivePOD every day at 3 PM by itself.
 *   lockLiveDeck()      → run once: turns off "anyone with the link" on the live deck.
 *                         Students still see it through the "Publish to web" link on the Class Hub.
 */

/* The deck IDs are NOT in this code (the code is in a public repo). Put them in
   Project Settings → Script Properties:  LIVE_ID = live POD deck,  ARCHIVE_ID = POD archive deck. */
function prop_(key) {
  const v = (PropertiesService.getScriptProperties().getProperty(key) || '').trim();
  if (!v) throw new Error('Script Properties에 ' + key + '를 넣어주세요 (Project Settings → Script Properties). / Add ' + key + ' in Script Properties.');
  return v;
}
const TZ = 'America/Los_Angeles';
const DAYS_LATER = 8;   // move this many days after the POD date
const AT = '15:00';     // ... at this time of day

const MONTHS = ['january','february','march','april','may','june','july','august','september','october','november','december'];
const DATE_RE = /^(monday|tuesday|wednesday|thursday|friday|saturday|sunday),\s+([a-z]+)\s+(\d{1,2})$/i;

function previewPOD() { return run_(false); }
function archivePOD() { return run_(true); }

function setupDailyTrigger() {
  ScriptApp.getProjectTriggers()
    .filter(t => t.getHandlerFunction() === 'archivePOD')
    .forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('archivePOD').timeBased().everyDays(1).atHour(15).nearMinute(5).inTimezone(TZ).create();
  Logger.log('Done: archivePOD will run every day at about 3 PM (' + TZ + ').');
}

/** Run once. Only people added by name (you + your school account) can open the live deck's /edit link.
 *  "Publish to web" is separate, so the Class Hub's "Today's Problem" button keeps working. */
function lockLiveDeck() {
  const f = DriveApp.getFileById(prop_('LIVE_ID'));
  f.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE);
  Logger.log('Live deck "' + f.getName() + '"');
  Logger.log('  link sharing now: ' + f.getSharingAccess() + ' / ' + f.getSharingPermission() +
             '   (PRIVATE / NONE = only people added by name)');
  Logger.log('  people added by name: ' + f.getEditors().length + ' editor(s), ' + f.getViewers().length + ' viewer(s)');
}

/* ---------- reading a slide ---------- */

function lines_(slide) {
  const out = [];
  const walk = el => {
    const t = el.getPageElementType();
    if (t === SlidesApp.PageElementType.SHAPE) {
      el.asShape().getText().asString().split('\n').forEach(s => { s = s.trim(); if (s) out.push(s); });
    } else if (t === SlidesApp.PageElementType.GROUP) {
      el.asGroup().getChildren().forEach(walk);
    }
  };
  slide.getPageElements().forEach(walk);
  return out;
}

/* kind: 'day' (has a date), 'divider' (a "Week N" slide), 'template', or 'other' (title slide etc.) */
function info_(slide, today) {
  const ls = lines_(slide);
  if (ls.some(s => /^TEMPLATE\b/i.test(s) || s === 'Day, Month DD')) return {kind: 'template'};
  const isPod = ls.some(s => s === 'Problem of the Day');
  const wkDay = ls.map(s => /^Week\s+(\d+)\s+·/.exec(s)).find(Boolean);
  for (const s of ls) {
    const m = DATE_RE.exec(s);
    if (isPod && m && MONTHS.indexOf(m[2].toLowerCase()) >= 0) {
      const mo = MONTHS.indexOf(m[2].toLowerCase()), d = +m[3];
      // school year: Aug–Dec belong to the year the school year started, Jan–Jul to the next one
      const ty = +today.slice(0, 4), tm = +today.slice(5, 7);
      const start = tm >= 8 ? ty : ty - 1, y = mo >= 7 ? start : start + 1;
      return {kind: 'day', label: s, date: ymd_(y, mo, d), week: wkDay ? +wkDay[1] : null};
    }
  }
  const wk = ls.map(s => /^Week\s+(\d+)$/.exec(s)).find(Boolean);
  if (!isPod && wk) return {kind: 'divider', week: +wk[1], label: 'Week ' + wk[1]};
  return {kind: 'other'};
}

function ymd_(y, mo, d) { // tz-safe date arithmetic in UTC
  return Utilities.formatDate(new Date(Date.UTC(y, mo, d)), 'UTC', 'yyyy-MM-dd');
}
function addDays_(iso, n) {
  return ymd_(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10) + n);
}
function setNotes_(slide, text) {
  const t = slide.getNotesPage().getSpeakerNotesShape().getText();
  t.clear();
  if (text) t.setText(text);
}
function notes_(slide) {
  try { return slide.getNotesPage().getSpeakerNotesShape().getText().asString(); } catch (e) { return ''; }
}

/* ---------- the work ---------- */

function run_(apply) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) { Logger.log('Another run is busy. Try again later.'); return; }
  try {
    const now = Utilities.formatDate(new Date(), TZ, "yyyy-MM-dd'T'HH:mm");
    const today = now.slice(0, 10);
    const live = SlidesApp.openById(prop_('LIVE_ID')), arch = SlidesApp.openById(prop_('ARCHIVE_ID'));
    const ls = live.getSlides().map(s => ({s, i: info_(s, today)}));

    // which day slides are due, and which divider each one sits under
    let div = null;
    const due = [];
    ls.forEach(x => {
      if (x.i.kind === 'divider') div = x;
      if (x.i.kind === 'day') {
        x.div = div;
        x.dueAt = addDays_(x.i.date, DAYS_LATER) + 'T' + AT;
        if (now >= x.dueAt) due.push(x);
      }
    });
    due.sort((a, b) => a.i.date.localeCompare(b.i.date));

    const log = [];
    log.push((apply ? 'MOVING' : 'PREVIEW (nothing changes)') + ' · now ' + now + ' (' + TZ + ')');
    if (!due.length) log.push('Nothing is due yet.');

    let stopped = false; // set when a copy fails: later slides wait, so the archive keeps its order
    const planned = {}; // weeks that get a divider in this run (for the preview)
    due.forEach(x => {
      if (stopped) return;
      log.push('Move ' + x.i.label + (x.i.week ? ' (Week ' + x.i.week + ')' : '') + ' — due ' + x.dueAt.replace('T', ' '));
      const wk = x.i.week;
      // the week changed: the archive gets that week's divider, in front of the week's first slide
      const needDiv = wk != null && !planned[wk] && !hasDivider_(arch, wk, today);
      const liveDiv = x.div && x.div.i.week === wk ? x.div : null;
      if (needDiv) {
        planned[wk] = true;
        log.push('  + add a Week ' + wk + ' divider to the archive (' + (liveDiv ? 'copied from the live deck' : 'made new: ' + weekRange_(x.i.date) + ' · ' + weekTopic_(x.s)) + ')');
      }
      if (!apply) return;
      // 1. copy the slide into its week in the archive (newest week first, Mon → Thu inside a week), with its speaker notes
      const n = notes_(x.s);
      if (!n.trim()) log.push('  ! this slide has no answers in its speaker notes');
      const copy = arch.insertSlide(slotFor_(arch, x.i, today), x.s);
      // always write the answers ourselves, then read them back from a fresh look-up of the copy
      setNotes_(copy, n);
      const back = notes_(arch.getSlideById(copy.getObjectId()));
      if (back.trim() !== n.trim()) {
        log.push('  ! the answers did not copy correctly — this slide stays in the live deck. Check it by hand. Later slides wait until tomorrow.');
        copy.remove();
        stopped = true;
        return;
      }
      // 2. the divider
      if (needDiv) {
        // insert straight in front of the week's first archive slide
        const first = arch.getSlides().findIndex(s => { const i = info_(s, today); return i.kind === 'day' && i.week === wk; });
        const at = first >= 0 ? first : arch.getSlides().findIndex(s => s.getObjectId() === copy.getObjectId());
        const d = liveDiv ? arch.insertSlide(at, liveDiv.s) : newDivider_(arch, wk, x, at, today);
        if (!d) log.push('  ! no divider in the archive to copy the look from — skipped');
      }
      // 3. only now remove it from the live deck
      x.s.remove();
    });

    // a "Week N" divider leaves the live deck once no day slides are left under it
    // (only if that week already reached the archive, so a divider made ahead of time for next week stays)
    const after = apply ? live.getSlides().map(s => ({s, i: info_(s, today)})) : ls.filter(x => due.indexOf(x) < 0);
    after.forEach((x, k) => {
      if (x.i.kind !== 'divider') return;
      const next = after.slice(k + 1).find(y => y.i.kind !== 'other');
      const empty = !next || next.i.kind !== 'day';
      const reached = due.some(d => d.div && d.div.i.week === x.i.week) || weekInArchive_(arch, x.i.week, today);
      if (empty && reached) {
        log.push('Remove the ' + x.i.label + ' divider from the live deck (its days are all in the archive)');
        if (apply) x.s.remove();
      }
    });
    Logger.log(log.join('\n'));
    return log;
  } finally {
    lock.releaseLock();
  }
}

/* Where a day slide goes in the archive (newest week first, Monday → Thursday inside a week):
 *  - before a later day of the same week, else right after the last slide of its week;
 *  - a week not in the archive yet goes in front of the first OLDER week (normally right after the title);
 *  - otherwise (no week number, or no older week) just before the TEMPLATE slide, or at the end. */
function slotFor_(arch, d, today) {
  const is = arch.getSlides().map(s => info_(s, today));
  const tmpl = is.findIndex(i => i.kind === 'template'), end = tmpl >= 0 ? tmpl : is.length;
  if (d.week == null) return end;
  const later = is.findIndex(i => i.kind === 'day' && i.week === d.week && i.date > d.date);
  if (later >= 0) return later;
  let last = -1; is.forEach((i, k) => { if (i.week === d.week) last = k; });
  if (last >= 0) return last + 1;
  const older = is.findIndex(i => i.week != null && i.week < d.week);
  return older >= 0 ? older : end;
}
/* Run once (the archive used to be oldest-first): puts the weeks newest-first, Monday → Thursday inside each.
 * The title slide stays first, the TEMPLATE stays last, speaker notes stay. previewReorder() only logs. */
function previewReorder() { return reorder_(false); }
function reorderArchiveNewestFirst() { return reorder_(true); }
function reorder_(apply) {
  const today = Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd');
  const arch = SlidesApp.openById(prop_('ARCHIVE_ID'));
  const ss = arch.getSlides(), is = ss.map(s => info_(s, today));
  const head = [], tail = [], weeks = {}, order = [];
  let wk = null;
  ss.forEach((s, k) => {
    const i = is[k];
    if (i.kind === 'divider' || (i.kind === 'day' && i.week != null)) wk = i.week;
    if (i.kind === 'template') { tail.push(s); return; }
    if (wk == null) { head.push(s); return; }
    if (!weeks[wk]) { weeks[wk] = []; order.push(wk); }
    weeks[wk].push(s);
  });
  order.sort((a, b) => b - a);
  const want = head.concat(...order.map(w => weeks[w]), tail);
  Logger.log((apply ? 'REORDER' : 'PREVIEW (nothing changes)') + ': ' + order.map(w => 'Week ' + w + ' (' + weeks[w].length + ' slides)').join(' → '));
  if (want.length !== ss.length) { Logger.log('! slide count does not match — nothing changed'); return; }
  if (!apply) return;
  want.forEach((s, k) => s.move(k));
  Logger.log('Done. ' + want.length + ' slides.');
}
/* A new "Week N" divider: a copy of the archive's last divider (same look) with new words. */
function newDivider_(arch, wk, x, at, today) {
  const ds = arch.getSlides().filter(s => info_(s, today).kind === 'divider');
  if (!ds.length) return null;
  const src = ds[ds.length - 1], old = lines_(src);   // e.g. ["Week 16", "November 30 – December 3", "Dividing Fractions (6.NS.1)"]
  const d = arch.insertSlide(at, src);
  const want = ['Week ' + wk, weekRange_(x.i.date), weekTopic_(x.s)];
  old.slice(0, 3).forEach((o, k) => { if (want[k] && o !== want[k]) d.replaceAllText(o, want[k]); });
  return d;
}
/* "December 14 – 17" or "November 30 – December 3": Monday to Thursday of that date's week */
function weekRange_(iso) {
  const dt = new Date(Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)));
  const dow = dt.getUTCDay() || 7, mon = new Date(dt.getTime() - (dow - 1) * 864e5), thu = new Date(mon.getTime() + 3 * 864e5);
  const M = d => Utilities.formatDate(d, 'UTC', 'MMMM'), D = d => +Utilities.formatDate(d, 'UTC', 'd');
  return M(mon) + ' ' + D(mon) + ' – ' + (M(thu) === M(mon) ? '' : M(thu) + ' ') + D(thu);
}
/* "Week 18 · Dividing Fractions · 6.NS.1" → "Dividing Fractions (6.NS.1)";  "Week 14 · Fraction Review" → "Fraction Review" */
function weekTopic_(slide) {
  const l = lines_(slide).find(s => /^Week\s+\d+\s+·/.test(s)) || '';
  const p = l.split('·').slice(1).map(s => s.trim()).filter(Boolean);
  return p.length >= 2 ? p[0] + ' (' + p.slice(1).join(' · ') + ')' : (p[0] || '');
}
function weekInArchive_(arch, wk, today) {
  return arch.getSlides().some(s => { const i = info_(s, today); return i.week === wk; });
}
function hasDivider_(arch, wk, today) {
  return arch.getSlides().some(s => { const i = info_(s, today); return i.kind === 'divider' && i.week === wk; });
}
