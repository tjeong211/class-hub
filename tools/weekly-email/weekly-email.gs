/**
 * Weekly schedule email for Mr. Jeong's Class Hub.
 *
 * Every Sunday at about 7 PM (Los Angeles):
 *   1. Last week's rows in the Planner's "This Week" tab are copied to the "Log" tab.
 *   2. "This Week" is filled with the coming Mon–Fri: date, kind of day (from the "Breaks" tab)
 *      and the time the Teacher's Slides go up on the Class Hub.
 *   3. An email goes to you with a button that opens "This Week". Type each day's lesson there.
 *   On a week with no school at all, the tab is still filled but no email is sent.
 *
 * Claude reads "This Week" early Monday morning, posts the slides at each day's time,
 * and writes what it did in the "Posted" column.
 *
 * Run once: setupWeeklyEmail  (then you can try previewWeeklyEmail / sendWeeklyEmailNow)
 */
/* The Planner sheet ID is NOT in this code (the code is in a public repo).
   Put it in Project Settings → Script Properties:  PLANNER_ID = the Class Hub Planner sheet. */
function prop_(key) {
  const v = (PropertiesService.getScriptProperties().getProperty(key) || '').trim();
  if (!v) throw new Error('Script Properties에 ' + key + '를 넣어주세요 (Project Settings → Script Properties). / Add ' + key + ' in Script Properties.');
  return v;
}
const TZ = 'America/Los_Angeles';
const HEAD = ['Day', 'Date', 'School day', 'Lesson (type here, e.g. U5 L6)', 'Slides go up', 'Posted (Claude fills this)', 'Notes'];
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

function setupWeeklyEmail() {
  ScriptApp.getProjectTriggers()
    .filter(t => t.getHandlerFunction() === 'weeklyEmail')
    .forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('weeklyEmail').timeBased().onWeekDay(ScriptApp.WeekDay.SUNDAY)
    .atHour(19).nearMinute(0).inTimezone(TZ).create();
  Logger.log('Done: weeklyEmail will run every Sunday at about 7 PM (' + TZ + ').');
}

/** What Sunday's run would put in the tab (changes nothing, sends nothing). */
function previewWeeklyEmail() {
  const week = buildWeek_(nextMonday_(today_()));
  Logger.log(week.rows.map(r => r.join(' | ')).join('\n'));
  Logger.log(week.allOff ? 'No school this week: no email would be sent.' : 'An email would be sent to ' + me_() + '.');
}

/** Try it now: fills the tab and sends the email, as Sunday would. */
function sendWeeklyEmailNow() { weeklyEmail(); }

function weeklyEmail() {
  const ss = SpreadsheetApp.openById(prop_('PLANNER_ID'));
  const tab = ss.getSheetByName('This Week'), log = ss.getSheetByName('Log');
  const monday = nextMonday_(today_());

  const cur = tab.getRange(2, 1, 5, HEAD.length).getDisplayValues();

  // 1. keep last week: copy its rows to the Log (only weeks with something typed or posted)
  const old = cur.filter(r => r[1] && r[1] !== monday);
  if (old.some(r => r[3] || r[5] || r[6])) {
    if (log.getLastRow() === 0) log.appendRow(['Week of'].concat(HEAD));
    log.getRange(log.getLastRow() + 1, 1, old.length, 3).setNumberFormat('@');
    log.getRange(log.getLastRow() + 1, 1, old.length, HEAD.length + 1).setValues(old.map(r => [old[0][1]].concat(r)));
  }

  // 2. fill the coming week (dates as plain text so Sheets keeps them as YYYY-MM-DD).
  //    Run twice for the same week? What you already typed (lesson, posted, notes) is kept.
  const week = buildWeek_(monday);
  week.rows.forEach((r, k) => { if (cur[k][1] === r[1]) { r[3] = cur[k][3]; r[5] = cur[k][5]; r[6] = cur[k][6]; } });
  tab.getRange(1, 1, 1, HEAD.length).setValues([HEAD]).setFontWeight('bold');
  tab.getRange(2, 2, 5, 1).setNumberFormat('@');
  tab.getRange(2, 1, 5, HEAD.length).clearContent().setValues(week.rows);

  // 3. the email
  if (week.allOff) { Logger.log('No school the week of ' + monday + ': no email.'); return; }
  const url = ss.getUrl() + '#gid=' + tab.getSheetId();
  const lines = week.rows.map(r => '<tr><td style="padding:4px 10px">' + r[0] + ' ' + short_(r[1]) +
    '</td><td style="padding:4px 10px">' + r[2] + '</td><td style="padding:4px 10px">' + r[4] + '</td></tr>').join('');
  MailApp.sendEmail({
    to: me_(),
    subject: 'Class Hub: this week\'s Math schedule (week of ' + short_(monday) + ')',
    htmlBody:
      '<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5">' +
      '<p>Hi Mr. Jeong! Please type this week\'s Math lessons (e.g. <b>U5 L6</b>, <b>U5 Project</b>).</p>' +
      '<p><a href="' + url + '" style="display:inline-block;background:#0d8a5f;color:#fff;padding:12px 20px;' +
      'border-radius:10px;text-decoration:none;font-weight:bold">Open This Week</a></p>' +
      '<table style="border-collapse:collapse;font-size:14px"><tr><th align="left" style="padding:4px 10px">Day</th>' +
      '<th align="left" style="padding:4px 10px">School day</th><th align="left" style="padding:4px 10px">Slides go up</th></tr>' +
      lines + '</table>' +
      '<p style="color:#666;font-size:13px">Claude reads the tab early Monday morning. If the plan changes in the week, tell Claude in the Class Hub chat.</p></div>'
  });
  Logger.log('Email sent to ' + me_() + ' for the week of ' + monday + '.');
}

/* ---------- helpers ---------- */
function buildWeek_(monday) {
  const breaks = readBreaks_();
  const rows = DAYS.map((d, k) => {
    const date = addDays_(monday, k), type = dayType_(date, breaks);
    const time = type.startsWith('No school') ? '—'
      : /^(Minimum day|Last day)/.test(type) ? '12:30 PM'
      : /^Early release/.test(type) ? '1:30 PM' : '3:30 PM';
    return [d, date, type, '', time, '', ''];
  });
  return {rows, allOff: rows.every(r => r[2].startsWith('No school'))};
}
function readBreaks_() {
  const v = SpreadsheetApp.openById(prop_('PLANNER_ID')).getSheetByName('Breaks').getDataRange().getDisplayValues();
  return v.slice(1).filter(r => /^\d{4}-\d\d-\d\d$/.test(r[0])).map(r => ({from: r[0], to: r[1] || r[0], type: r[2], name: r[3]}));
}
function dayType_(date, breaks) {
  const b = breaks.find(x => x.type === 'No school' && date >= x.from && date <= x.to)  // no school wins
         || breaks.find(x => date >= x.from && date <= x.to);
  return b ? b.type + ' (' + b.name + ')' : 'Regular';
}
function today_() { return Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd'); }
function me_() { return Session.getEffectiveUser().getEmail(); }
function addDays_(ymd, n) {
  const d = new Date(Date.UTC(+ymd.slice(0, 4), +ymd.slice(5, 7) - 1, +ymd.slice(8, 10) + n));
  return d.toISOString().slice(0, 10);
}
function nextMonday_(ymd) {  // the Monday after today (Sunday → tomorrow)
  const dow = new Date(ymd + 'T12:00:00Z').getUTCDay();
  return addDays_(ymd, ((8 - dow) % 7) || 7);
}
function short_(ymd) {
  const m = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][+ymd.slice(5, 7) - 1];
  return m + ' ' + (+ymd.slice(8, 10));
}
