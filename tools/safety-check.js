#!/usr/bin/env node
/* Safety check for the class hub links.
   Run from the repo root:   node tools/safety-check.js
   It reads every site/data/*.js file, collects every link, and checks:
     (a) the link starts with https://
     (b) the link goes to an allowed host (Google Drive / Docs, TCI, the school Canvas, YouTube videos)
     (c) the same link is not used twice
   It also checks UPDATED in settings.js: a real date written YYYY-MM-DD, not later than today.
   Problems are listed with the file and the place in the data. Exit code 1 = problems found. */
const fs = require('fs'), path = require('path'), vm = require('vm');

const ALLOWED_HOSTS = [/^drive\.google\.com$/, /^docs\.google\.com$/, /(^|\.)teachtci\.com$/, /^comptonusd\.instructure\.com$/, /^www\.youtube\.com$/,
  /^script\.google\.com$/];   // only the Missing Work web app (MISSING.url in settings.js)
const DATA_DIR = process.argv[2] || path.join(__dirname, '..', 'site', 'data');

const files = fs.readdirSync(DATA_DIR).filter(f => f.endsWith('.js')).sort();
const links = [];                       // {url, file, where}
let updated = null;                     // {value, file} from settings.js
const looksLikeLink = s => /^[a-z][a-z0-9+.-]*:\/\//i.test(s) || /^www\./i.test(s);

function walk(v, where, file) {
  if (typeof v === 'string') { const s = v.trim(); if (s && looksLikeLink(s)) links.push({url: s, file, where}); return; }
  if (Array.isArray(v)) return v.forEach((x, i) => walk(x, `${where}[${i}]`, file));
  if (v && typeof v === 'object') for (const k of Object.keys(v)) walk(v[k], `${where}.${k}`, file);
}

for (const f of files) {
  const src = fs.readFileSync(path.join(DATA_DIR, f), 'utf8');
  const names = [...src.matchAll(/^\s*(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=/gm)].map(m => m[1]);
  const ctx = {}; vm.createContext(ctx);
  try {
    vm.runInContext(src + `\n;this.__vals = {${names.join(',')}};`, ctx, {filename: f});
  } catch (e) { console.log(`✗ ${f}: the file has a typo and cannot be read (${e.message})`); process.exitCode = 1; continue; }
  for (const n of names) walk(ctx.__vals[n], n, f);
  if (names.includes('UPDATED')) updated = {value: ctx.__vals.UPDATED, file: f};
}

const problems = [];

// UPDATED: must be a real date written YYYY-MM-DD and not in the future.
// "Today" is the later of this computer's date and the UTC date, so a time-zone gap never gives a false alarm.
const ymd = d => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((x, i) => String(x).padStart(i ? 2 : 4, '0')).join('-');
const now = new Date(), utc = now.toISOString().slice(0, 10), today = ymd(now) > utc ? ymd(now) : utc;
if (!updated) problems.push('[UPDATED missing] site/data/settings.js should have  const UPDATED = \'YYYY-MM-DD\';');
else {
  const v = updated.value, m = typeof v === 'string' && /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
  const real = m && (() => { const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])); return d.toISOString().slice(0, 10) === v; })();
  if (!real) problems.push(`[UPDATED not a YYYY-MM-DD date] ${updated.file} → UPDATED\n    ${JSON.stringify(v)}`);
  else if (v > today) problems.push(`[UPDATED is in the future] ${updated.file} → UPDATED\n    ${v} (today is ${today})`);
}
const seen = new Map();
for (const l of links) {
  const at = `${l.file} → ${l.where}`;
  let host = '';
  try { host = new URL(l.url).hostname.toLowerCase(); } catch (e) { problems.push(`[not a link] ${at}\n    ${l.url}`); continue; }
  if (!/^https:\/\//i.test(l.url)) problems.push(`[not https] ${at}\n    ${l.url}`);
  if (!ALLOWED_HOSTS.some(r => r.test(host))) problems.push(`[not Drive/Docs/TCI/Canvas/YouTube: ${host}] ${at}\n    ${l.url}`);
  // YouTube links differ only in ?v=ID, so keep that part; other links drop ?… and #… before comparing
  const yt = /^https:\/\/www\.youtube\.com\/watch\?(?:.*&)?v=([\w-]{11})/.exec(l.url);
  const key = yt ? 'yt:' + yt[1] : l.url.replace(/[?#].*$/, '').replace(/\/(view|edit|copy|preview)$/, '').toLowerCase();
  if (seen.has(key)) problems.push(`[used twice] ${at}\n    also at ${seen.get(key)}\n    ${l.url}`);
  else seen.set(key, at);
}

console.log(`Checked ${links.length} links in ${files.length} files (${files.join(', ')}).`);
if (problems.length) { console.log(`\n${problems.length} problem(s):\n`); problems.forEach(p => console.log(' - ' + p)); process.exitCode = 1; }
else console.log(`No problems found: every link is https, goes to Drive/Docs/TCI/Canvas/YouTube, and is used once. UPDATED = ${updated.value}.`);
