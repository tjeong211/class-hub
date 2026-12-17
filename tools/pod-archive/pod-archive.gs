/**
 * POD auto-archive (Google Apps Script) — Mr. Jeong's Problem of the Day decks.
 *
 * Every school day at about 3 PM (Los Angeles time) it moves each dated POD slide
 * from the live deck to the archive deck 8 days after its date (e.g. Monday Dec 7 → moved Tuesday Dec 15, 3 PM).
 *  - Speaker notes (the answers) go with the slide.
 *  - New slides go just before the archive's TEMPLATE slide, in date order.
 *  - A "Week N" divider is copied into the archive in front of that week's first slide,
 *    and leaves the live deck once all of its week's slides have moved.
 *  - The title slide and TEMPLATE slides never move.
 *
 * Setup (once): see README.md in this folder.
 *   previewPOD()        → only writes in the log what it WOULD move. Changes nothing.
 *   archivePOD()        → moves what is due now.
 *   setupDailyTrigger() → runs archivePOD every day at 3 PM by itself.
 */

const LIVE_ID    = '1ufyQtFHr5jmgPJ94fQbCvEsa0yRKb6y-77WCKj6_Uww'; // POD - Problem of the Day 2026-27
const ARCHIVE_ID = '1etV-UmGjx0xm5X8cEx8GKscpXDdjbkAqdgGtZvb-Eu0'; // POD Archive 2026-27 (Teacher Only)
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
    const live = SlidesApp.openById(LIVE_ID), arch = SlidesApp.openById(ARCHIVE_ID);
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

    due.forEach(x => {
      log.push('Move ' + x.i.label + (x.i.week ? ' (Week ' + x.i.week + ')' : '') + ' — due ' + x.dueAt.replace('T', ' '));
      if (!apply) return;
      const wk = x.i.week != null ? x.i.week : (x.div ? x.div.i.week : null);
      // 1. copy the slide in front of the archive's TEMPLATE (or at the end)
      const copy = insertBeforeTemplate_(arch, x.s, today);
      const n = notes_(x.s);
      if (n && notes_(copy) !== n) copy.getNotesPage().getSpeakerNotesShape().getText().setText(n);
      // 2. the week's divider, in front of that week's first archive slide, if the archive has none yet
      if (wk != null && x.div && !hasDivider_(arch, wk, today)) {
        const d = insertBeforeTemplate_(arch, x.div.s, today);
        const first = arch.getSlides().findIndex(s => { const i = info_(s, today); return i.kind === 'day' && i.week === wk; });
        if (first >= 0) d.move(first);
        log.push('  + copied the Week ' + wk + ' divider into the archive');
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

function insertBeforeTemplate_(arch, slide, today) {
  const ss = arch.getSlides();
  const t = ss.findIndex(s => info_(s, today).kind === 'template');
  return t >= 0 ? arch.insertSlide(t, slide) : arch.appendSlide(slide);
}
function weekInArchive_(arch, wk, today) {
  return arch.getSlides().some(s => { const i = info_(s, today); return i.week === wk; });
}
function hasDivider_(arch, wk, today) {
  return arch.getSlides().some(s => { const i = info_(s, today); return i.kind === 'divider' && i.week === wk; });
}
