/* Page code. Reads the data files (data/, themes/, i18n/) loaded before it. */
{
const UNITS = [...MATH_UNITS, ...SS_UNITS];

/* ---------- Monthly theme: pastel watercolor ---------- */
const PAPER = '#FBF5EA';
const hx = h => [1,3,5].map(i => parseInt(h.slice(i,i+2),16));
const toHex = a => '#' + a.map(v => Math.round(Math.max(0,Math.min(255,v))).toString(16).padStart(2,'0')).join('');
const mixC = (a,b,t) => { const A = hx(a), B = hx(b); return toHex(A.map((v,i) => v*(1-t) + B[i]*t)); };
const lumC = h => hx(h).map(v => v/255).map(c => c<=.03928 ? c/12.92 : ((c+.055)/1.055)**2.4).reduce((s,c,i) => s + c*[.2126,.7152,.0722][i], 0);
const ratio = (a,b) => { const x = lumC(a), y = lumC(b); return (Math.max(x,y)+.05) / (Math.min(x,y)+.05); };
/* move a colour toward black (or white) until it reaches the contrast it needs on every background */
const readable = (c, to, bgs, min) => { for(let t = 0; t <= 1.0001; t += .03){ const k = mixC(c, to, t); if(bgs.every(b => ratio(k,b) >= min)) return k; } return to; };
const okHex = h => /^#[0-9a-f]{6}$/i.test(h||'');
let TH = null;
let themeMonth = 12;
const pickedMonth = () => { if(!SHOW_THEME_PICKER) return 0; const v = +store.get('hub-theme'); return v>=1 && v<=12 ? v : 0; };
function theme(){
 const m = pickedMonth() || (TODAY.getMonth() + 1), th = THEMES[m];
 const ok = th && Array.isArray(th.colors) && th.colors.length===6 && th.colors.every(okHex);
 themeMonth = ok ? m : 12;
 return ok ? th : THEMES[12];
}
/* ---------- Sticker pictures (doodles/*.png): plain <img>, a soft pastel spot behind each ---------- */
const okFile = n => /^[a-z0-9][a-z0-9-]*\.png$/.test(n||'');
const sticker = (file, cls, blob) => okFile(file) ? `<span class="${cls}" aria-hidden="true" style="--blob:var(--${blob})"><img class="stk" src="doodles/${file}" alt="" loading="lazy" decoding="async"></span>` : '';
/* a missing file leaves its spot empty */
document.addEventListener('error', e => { const t = e.target; if(t && t.classList && t.classList.contains('stk')) t.parentElement && t.parentElement.remove(); }, true);
const doodle = (i, cls='deco') => TH ? sticker(TH.doodles[i], cls, i ? 'c5' : 'c4') : '';
function applyTheme(){
 TH = theme();
 const [c1,c2,c3,c4,c5,c6] = TH.colors, r = document.documentElement.style;
 const card = mixC(PAPER, '#ffffff', .6);
 const dBg = mixC('#1b1815', c1, .10), dCard = mixC('#25211d', c1, .13), dSoft = mixC('#1b1815', c1, .22), dWash = mixC('#1b1815', c1, .32);
 const main = readable(c1, '#000000', ['#ffffff'], 4.6);
 const inkL = readable(c1, '#000000', [c5, c6, PAPER, card], 4.6);
 const inkD = readable(c3, '#ffffff', [dWash, dSoft, dCard, dBg], 4.6);
 const muteL = readable('#6b6258', '#000000', [c6, c5, PAPER, card], 4.6);
 const muteD = readable('#b6ab9e', '#ffffff', [dWash, dSoft, dCard], 4.6);
 const yelD = mixC(c3, dBg, .1);
 const set = (k,v) => r.setProperty(k,v);
 set('--bg', `light-dark(${PAPER}, ${dBg})`);
 set('--card', `light-dark(${card}, ${dCard})`);
 set('--soft', `light-dark(${c6}, ${dSoft})`);
 set('--wash', `light-dark(${c5}, ${dWash})`);
 set('--line', `light-dark(${mixC(c3, PAPER, .3)}, ${mixC(c3, dBg, .6)})`);
 set('--ink', 'light-dark(#2e2822, #f3ede4)');
 set('--mute', `light-dark(${muteL}, ${muteD})`);
 set('--blue', main);
 set('--blue-ink', `light-dark(${inkL}, ${inkD})`);
 set('--yel', `light-dark(${c3}, ${yelD})`);
 set('--on-accent', `light-dark(${readable('#2e2822', '#000000', [c3], 4.6)}, ${readable('#2e2822', '#000000', [yelD], 4.6)})`);
 [c2,c3,c4,c5,c6].forEach((c,i) => set(`--c${i+2}`, `light-dark(${c}, ${mixC(c, dBg, .12)})`));
 set('--art-line', 'light-dark(#3a322b, #efe6da)');
 set('--wc', `0 12px 24px -16px light-dark(${mixC(c3, '#000000', .15)}, #000000), 0 3px 0 -1px light-dark(${mixC(c4, PAPER, .45)}, ${mixC(c3, dBg, .82)})`);
 set('--blob1', `light-dark(${c5}c0, ${mixC(c5, dBg, .55)}66)`);
 set('--blob2', `light-dark(${c4}55, ${mixC(c4, dBg, .55)}44)`);
 set('--blob3', `light-dark(${c3}40, ${mixC(c3, dBg, .55)}33)`);
 drawLand();
 renderDividers();
 document.getElementById('decoMain').innerHTML = sticker(TH.doodles[0], 'deco-pic', 'c4');
 document.getElementById('decoFoot').innerHTML = sticker(TH.doodles[1], 'deco-pic', 'c5');
}
/* one long, slightly wobbly marker stroke (not a repeating pattern) */
function handLine(seed){
 let r = seed; const rn = () => (r = (r * 16807) % 2147483647) / 2147483647;
 const W = 600, N = 5, y = () => (10 + (rn() - .5) * 4.5).toFixed(1);
 let d = `M4 ${y()}`;
 for(let i = 1; i <= N; i++){ const x = 4 + (W - 8) * i / N, cx = x - (W - 8) / N / 2; d += ` Q${cx.toFixed(1)} ${y()} ${x.toFixed(1)} ${y()}`; }
 return `<svg viewBox="0 0 600 20" preserveAspectRatio="none"><path d="${d}" fill="none" style="stroke:var(--art-line)" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`;
}
function renderDividers(){
 document.querySelectorAll('.divd').forEach((el, k) => {
  const tilt = k % 2 ? 6 : -6, file = TH && okFile(TH.divider) ? TH.divider : '';
  el.innerHTML = `<span class="dl">${handLine(11 + k*97 + themeMonth*7)}</span>` +
   (file ? `<span class="dstk" style="transform:rotate(${tilt}deg)"><img class="stk" src="doodles/${file}" alt="" decoding="async"></span>` : '') +
   `<span class="dl">${handLine(53 + k*131 + themeMonth*11)}</span>`;
 });
}
const CAL_FILES = ['cal-jan.png','cal-feb.png','cal-mar.png','cal-apr.png','cal-may.png','cal-jun.png','cal-jul.png','cal-aug.png','cal-sep.png','cal-oct.png','cal-nov.png','cal-dec.png'];
function drawLand(){
 if(!TH) return;
 const [big, mid, small] = TH.scene;
 /* positions in a 300 x 190 picture; path = folder, file = name */
 const slot = (path, file, x, y, w, blob, rot, cls='') => okFile(file) ? `<span class="lp ${cls}" style="left:${x/3}%;top:${y/1.9}%;width:${w/3}%;height:${w/1.9}%;--blob:var(--${blob});transform:rotate(${rot}deg)"><img class="stk" src="${path}/${file}" alt="" decoding="async"></span>` : '';
 document.getElementById('landPics').innerHTML =
  slot('doodles', mid, 2, 6, 74, 'c4', -8, 'sm') +
  slot('doodles', small, 8, 108, 70, 'c5', 6, 'sm') +
  slot('calendars', CAL_FILES[themeMonth-1], 84, 16, 132, 'c5', -4, 'cal') +
  slot('doodles', big, 214, 64, 86, 'c4', 5, 'bg');
}
function renderRegion(){
 if(!TH) return;
 const mName = (m, style) => { const n = new Date(2026, m-1, 1).toLocaleDateString(lang==='es' ? 'es-US' : 'en-US', {month:style}).replace('.',''); return n.charAt(0).toUpperCase() + n.slice(1); };
 drawLand();
 document.getElementById('region').textContent = `${mName(themeMonth,'long')} · ${TH.name[lang] || TH.name.en}`;
 const btn = document.getElementById('regionBtn'), box = document.getElementById('tpick');
 btn.disabled = !SHOW_THEME_PICKER; btn.classList.toggle('static', !SHOW_THEME_PICKER);
 if(!SHOW_THEME_PICKER){ box.hidden = true; return; }
 const t = T[lang], cur = pickedMonth();
 box.setAttribute('aria-label', t.themeL);
 const order = [8,9,10,11,12,1,2,3,4,5,6,7];
 box.innerHTML = `<p class="tp-h">${t.themeL}</p><div class="tp-row">` +
  `<button type="button" class="tchip auto" data-theme-m="0" aria-pressed="${!cur}"><span class="sw" style="background:conic-gradient(${order.map((m,i) => `${THEMES[m].colors[2]} ${i*30}deg ${(i+1)*30}deg`).join(',')})"></span>${t.autoT}</button>` +
  order.map(m => { const c = THEMES[m].colors;
   return `<button type="button" class="tchip" data-theme-m="${m}" aria-pressed="${cur===m}" title="${esc(THEMES[m].name[lang] || THEMES[m].name.en)}"><span class="sw" style="background:linear-gradient(135deg,${c[0]} 0 34%,${c[2]} 34% 67%,${c[4]} 67%)"></span>${mName(m,'short')}</button>`; }).join('') + `</div>`;
}
function setThemeMonth(m){
 store.set('hub-theme', String(m||''));
 applyTheme(); renderRegion(); renderWeek(); render();
 document.querySelector(`[data-theme-m="${m||0}"]`)?.focus({preventScroll:true});
}

const ICON = {notes:['i-notes','#1d3fc4'],slides:['i-slides','#e2412b'],one:['i-one','#6a3fd1'],hw:['i-hw','#b07800'],worked:['i-worked','#0d8a5f'],video:['i-video','#c2410c']};

const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safe = u => /^https:\/\//i.test(u||'') ? u : '';
const store = {get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}}};

let lang = store.get('hub-lang') || ((navigator.language||'').toLowerCase().startsWith('es') ? 'es' : 'en');
const q = document.getElementById('q');
const F = id => FOLDERS.find(f => f.id===id);
const TYPE = id => (F(id)||{}).type || 'lessons';
/* the list a course's units hold: lessons (Math) or readings (Social Studies) */
const SRC = id => TYPE(id)==='readings' ? READINGS : TYPE(id)==='lessons' ? LESSONS : [];
const tx = v => v==null ? '' : typeof v==='string' ? v : (v[lang] || v.en || '');
const lp = l => (l.periods && l.periods.length) ? l.periods.map(Number) : (F(l.folder)||{periods:[]}).periods;
const count = (n, kind='lesson') => `${n} ${n===1 ? T[lang][kind+'1'] : T[lang][kind+'N']}`;
const plist = ps => `${ps.length>1 ? T[lang].periodsW : T[lang].period} ${ps.join(' & ')}`;

/* Location lives in the link: #math1 → #math1-u2 → #math1-u2-l1 (see readHash) */
const itemW = l => l.project ? T[lang].project : TYPE(l.folder)==='readings' ? T[lang].readingW : T[lang].lessonW;
const numOf = l => l.project ? 'P' : l.n;
const nameN = l => l.project ? T[lang].project : `${itemW(l)} ${l.n}`;
const label = l => `${T[lang].unit} ${l.unit} · ${nameN(l)}`;
const unitName = (f,n) => { const u = UNITS.find(u => u.folder===f && u.n===n); return `${T[lang].unit} ${n}${u ? ': '+u[lang] : ''}`; };
const unitsOf = f => TYPE(f)==='projects' ? [] : [...new Set([...UNITS.filter(u => u.folder===f).map(u => u.n), ...SRC(f).filter(l => l.folder===f).map(l => l.unit)])].sort((a,b) => a-b);
const pick = (f,p,u) => SRC(f).map((l,i) => [l,i]).filter(([l]) => l.folder===f && lp(l).includes(p) && (u==null || l.unit===u)).sort((a,b) => (a[0].unit-b[0].unit) || (a[0].n-b[0].n));
const TOPS = FOLDERS.flatMap(f => f.periods.map(p => f.id+p));
const topInfo = id => { const m = /^([a-z]+)(\d+)$/.exec(id); return {f:F(m[1]), p:+m[2]}; };
const CHEV = d => `<svg viewBox="0 0 24 24"><path d="${d<0?'M15 5l-7 7 7 7':'M9 5l7 7-7 7'}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
let loc = {};
/* Lesson links use the REAL unit/lesson numbers, never the list order (QR codes on paper homework use them — do not change):
   #math1-u5-l2 (Lesson 2) · #math1-u4-p (unit project) · #ss3-u3-r14 (Reading 14) · #math1-u5-op · #math1-u5-rv
   No period (#math-u5-l2, for QR / Canvas): the class saved on this iPad if it is that subject, else its first period.
   Old links (#math1-u5-l8 = 8th in the list) still open: the address bar is then changed to the new form. */
const itemKey = l => l.project ? 'p' : (TYPE(l.folder)==='readings' ? 'r' : 'l') + l.n;
function readHash(){
 const [top,u,l] = location.hash.slice(1).split('-'), m = /^([a-z]+)(\d*)$/.exec(top||'');
 loc = {};
 if(!m || !F(m[1])) return;
 const f = F(m[1]);
 if(m[2]==='') { const mc = myClass(), s = mc && topInfo(mc); loc.p = s && s.f.id===f.id ? s.p : f.periods[0]; }
 else if(f.periods.includes(+m[2])) loc.p = +m[2];
 else return;
 loc.f = f.id;
 if(u==='mw' && mwTab(loc.f + loc.p)){ loc.mw = true; return; }
 if(TYPE(loc.f)==='projects' || !/^u\d+$/.test(u||'') || !unitsOf(loc.f).includes(+u.slice(1))) return;
 loc.u = +u.slice(1);
 if(l==='op' && TYPE(loc.f)==='lessons'){ loc.op = true; return; }
 if(l==='rv' && TYPE(loc.f)==='lessons'){ loc.rv = true; return; }
 if(!l) return;
 const rows = pick(loc.f, loc.p, loc.u), src = SRC(loc.f);
 const hit = rows.find(([x]) => itemKey(x) === l);                 /* new form: real number */
 if(hit){ loc.l = hit[1]; return; }
 const old = /^l(\d+)$/.exec(l), i = old ? +old[1] : -1;          /* old form: place in the list */
 if(src[i] && rows.some(([,j]) => j===i)) loc.l = i;
 /* anything else (a lesson not posted yet): the unit page */
}
/* Last place on this iPad: 'hub-place' (new links). An older 'hub-loc' was saved with list-order numbers
   (#math1-u4-l1 = 2nd in the list), so it is read the old way once, turned into the new link, and removed. */
function savedPlace(){
 const now = store.get('hub-place'); if(now) return now;
 const old = store.get('hub-loc') || ''; store.del('hub-loc');
 const m = /^([a-z]+)(\d+)-u(\d+)-l(\d+)$/.exec(old);
 if(!m || !F(m[1])){ const h = /^[a-z]+\d/.test(old) && !/-l\d+$/.test(old) ? old : ''; if(h) store.set('hub-place', h); return h; }
 const l = SRC(m[1])[+m[4]];
 const h = l && l.folder===m[1] && l.unit===+m[3] && lp(l).includes(+m[2]) ? hashOf({f:m[1], p:+m[2], u:+m[3], l:+m[4]}) : `${m[1]}${m[2]}-u${m[3]}`;
 store.set('hub-place', h); return h;
}
/* after readHash: put the full, new-form address in the address bar (no new history step) */
function fixHash(){
 if(!loc.f) return;
 const h = hashOf(loc);
 if(location.hash.slice(1) !== h) history.replaceState(null, '', '#' + h);
}
const hashOf = o => { if(!o.f) return ''; if(o.mw) return o.f + o.p + '-mw'; const it = o.l!=null && SRC(o.f)[o.l] ? itemKey(SRC(o.f)[o.l]) : null;
 return [o.f+o.p, o.u!=null ? 'u'+o.u : null, o.op ? 'op' : o.rv ? 'rv' : it].filter(x => x!=null).join('-'); };
const lessonHash = (l,i) => hashOf({f:l.folder, p:(loc.f===l.folder && lp(l).includes(loc.p)) ? loc.p : lp(l)[0], u:l.unit, l:i});
function go(h){
 q.value = '';
 if(!h) h = 'home';
 if(location.hash.slice(1) === h){ render(); return; }
 location.hash = h;
}

const allOneTile = (U) => { const u = safe(U && U.onePager), t = T[lang], c = ICON.one[1];
 return u ? `<a class="tile opf" style="--c:${c}" href="${esc(u)}" target="_blank" rel="noopener"><svg class="ico"><use href="#i-one"/></svg><span><b>${t.allOne}</b><small>${t.allOneSub}</small></span></a>` : ''; };
const opTile = (l, url) => {
 const u = safe(url), t = T[lang], c = ICON.one[1];
 const inner = `<svg class="ico"><use href="#i-one"/></svg><span><b>${esc(l.title[lang])}</b>`;
 return u ? `<a class="tile" style="--c:${c}" href="${esc(u)}" target="_blank" rel="noopener">${inner}<small>${t.one} · ${nameN(l)}</small></span></a>`
          : `<div class="tile off" style="--c:${c}" aria-disabled="true">${inner}<small>${nameN(l)} · <span class="soon">${t.soon}</span></small></span></div>`;
};
const folderTile = (h, c, name, sub, big) =>
 `<button type="button" class="tile${big?' big':''}" style="--c:${c}" data-go="${h}"><svg class="ico"><use href="#i-folder"/></svg><span><b>${esc(name)}</b><small>${esc(sub)}</small></span></button>`;

/* Dates: always the student's local day */
const pad = n => String(n).padStart(2,'0');
const validD = s => /^\d{4}-\d{2}-\d{2}$/.test(s||'');
const parseD = s => { const [y,m,d] = s.split('-').map(Number); return new Date(y,m-1,d); };
const TODAY = (() => { const d = new Date(); d.setHours(0,0,0,0); return d; })();
const dayDiff = s => Math.round((parseD(s) - TODAY) / 864e5);
const DOW = {en:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'], es:['dom','lun','mar','mié','jue','vie','sáb']};
const dLabel = d => `${DOW[lang][d.getDay()]} ${d.getMonth()+1}/${d.getDate()}`;
const shortDate = s => dLabel(parseD(s));
const isoD = d => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const dueBadge = (s, rel) => {
 if(!validD(s)) return '';
 const t = T[lang], d = dayDiff(s), when = shortDate(s);
 if(d < 0) return `<span class="due red">${t.pastDue} · ${when}</span>`;
 if(!rel) return `<span class="due ${d===0?'red':d===1?'yel':''}">${t.due}: ${when}</span>`;
 if(d === 0) return `<span class="due red">${t.dayToday} · ${when}</span>`;
 if(d === 1) return `<span class="due yel">${t.dayTom} · ${when}</span>`;
 return `<span class="due">${when}</span>`;
};

const fileTile = (key, url, cls='', l=null, name=null) => {
 const tile = fileTile0(key, url, cls, l, name);
 return key==='hw' && sayBtn(T[lang].hwSub) ? `<div class="sayw">${tile}${sayBtn(T[lang].hwSub)}</div>` : tile;
};
const fileTile0 = (key, url, cls='', l=null, name=null) => {
 const [id,c] = ICON[key], u = safe(url), t = T[lang];
 const sub = key==='hw' ? t.hwSub : t.open, off = key==='slides' ? t.afterClass : t.soon;
 const due = key==='hw' && l ? dueBadge(l.due, false) : '';
 return u
  ? `<a class="tile ${cls}" style="--c:${c}" href="${esc(u)}" target="_blank" rel="noopener"><svg class="ico"><use href="#${id}"/></svg><span><b>${name || t[key]}</b><small>${sub}</small>${due}</span></a>`
  : `<div class="tile off ${cls}" style="--c:${c}" aria-disabled="true"><svg class="ico"><use href="#${id}"/></svg><span><b>${name || t[key]}</b><small class="soon">${off}</small>${due}</span></div>`;
};

/* More links (above the footer): one "Open ClassLink" button; Aeries, NextGen Math and Classtime are inside ClassLink */
const APPS = [['aeries','Aeries'],['nextgen','NextGen Math'],['classtime','Classtime']];
function renderLinks(){
 const t = T[lang], [a, n, c] = APPS.map(([id, name]) => `<span class="clapp"><svg class="ico" aria-hidden="true"><use href="#i-${id}"/></svg>${name}</span>`);
 document.getElementById('moreSec').hidden = false;
 document.getElementById('moreIn').innerHTML = `<p class="clnote">${t.clNote.replace('{a}', a).replace('{n}', n).replace('{c}', c)}</p>${classLinkBtn()}`;
}

function renderCrumbs(){
 const t = T[lang], term = q.value.trim(), parts = [['', t.home]];
 if(term) parts.push(['#search', t.results]);
 else {
  if(loc.f) parts.push([hashOf({f:loc.f,p:loc.p}), `${F(loc.f)[lang]} · ${t.period} ${loc.p}`]);
  if(loc.mw) parts.push([hashOf(loc), t.mwH]);
  if(loc.u!=null && (loc.l!=null || loc.op || loc.rv)) parts.push([hashOf({f:loc.f,p:loc.p,u:loc.u}), unitName(loc.f,loc.u)]);
  if(loc.op) parts.push([hashOf(loc), t.opF]);
  if(loc.rv) parts.push([hashOf(loc), t.rvF]);
  if(loc.l!=null) parts.push([hashOf(loc), tx(SRC(loc.f)[loc.l].title)]);
 }
 /* in a class folder the back button already says "Home", so the path starts at the folder */
 if(!term && loc.f && loc.l==null && !loc.op && !loc.rv) parts.shift();
 document.getElementById('crumbs').innerHTML = parts.map(([h,lab],i) => {
  const last = i===parts.length-1;
  return (i ? '<span class="sep" aria-hidden="true">›</span>' : '') +
   `<button type="button" ${last ? 'aria-current="page"' : `data-go="${esc(h)}"`}>${esc(lab)}</button>`;
 }).join('');
 const back = document.getElementById('back');
 back.disabled = !term && !loc.f;
 const bl = term ? t.back : (loc.l!=null || loc.op || loc.rv) ? `${t.unit} ${loc.u}` : loc.f ? t.home : '';
 document.getElementById('backTxt').textContent = bl;
 back.setAttribute('aria-label', `${t.back}: ${bl}`);
}

/* class page: every unit on one screen; the unit in progress opens by itself, one open at a time */
let accClosed = false;
/* newest unit that has lessons/readings in it */
const latestUnit = f => { const us = SRC(f).filter(l => l.folder===f).map(l => l.unit); return us.length ? Math.max(...us) : null; };
/* now = taught today · past = taught already (or no date, in a unit before the newest one) · next = not yet */
function lstate(l){
 const ds = ldates(l).slice().sort(), today = isoD(TODAY);
 if(ds.includes(today)) return 'now';
 if(ds.length) return ds[ds.length-1] < today ? 'past' : 'next';
 return l.unit < latestUnit(l.folder) ? 'past' : 'next';
}
/* the unit classView marks "Now" when there is no current lesson: the newest unit, unless all its lessons are past */
function nowUnitNoDates(fid, p){
 const u = latestUnit(fid); if(u == null) return null;
 const rows = pick(fid, p, u), allPast = rows.length > 0 && rows.every(([l]) => lstate(l)==='past');
 return allPast ? null : u;
}
function classView(){
 const t = T[lang], f = F(loc.f), p = loc.p, isR = f.type==='readings';
 const cur = currentLesson(f.id, p), units = unitsOf(f.id);
 const nowU = cur ? cur.l.unit : latestUnit(f.id);
 const openU = accClosed ? null : (loc.u != null ? loc.u : (nowU != null ? nowU : units[0]));
 if(!units.length) return `<div class="empty">${t.emptyF}</div>`;
 return `<div class="units">` + units.map(u => {
  const rows = pick(f.id, p, u), states = rows.map(([l]) => lstate(l));
  const allPast = rows.length > 0 && states.every(s => s==='past');
  const isNow = u === nowU && !(allPast && !cur), done = !isNow && allPast, open = u === openU;
  const U = UNITS.find(x => x.folder===f.id && x.n===u), name = U ? U[lang] : `${t.unit} ${u}`;
  const nP = rows.filter(([l]) => l.project).length, nL = rows.length - nP;
  const sub = isR ? count(nL, 'reading') : count(nL) + (nP ? ` + ${nP} ${nP===1 ? t.project1 : t.projectN}` : '');
  const chip = isNow ? `<span class="uchip now">${t.nowW}</span>` : done ? `<span class="uchip done">✓ ${t.doneU}</span>` : '';
  const head = `<button type="button" class="uhead" id="unit-${u}" data-unit="${u}" aria-expanded="${open}"><span class="ubadge" aria-hidden="true"><small>${t.unit}</small><b>${u}</b></span><span class="uname"><b><span class="sr">${t.unit} ${u}: </span>${esc(name)}</b><small>${esc(sub)}</small></span>${chip}<svg class="uchev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`;
  let body = '';
  if(open){
   body = rows.length ? `<ol class="trail" style="--c:${f.c}">${rows.map(([l,i], k) => {
     const ds = ldates(l).slice().sort(), st = states[k];
     const when = ds.length ? `${shortDate(ds[0])}${ds.length>1 ? '–' + shortDate(ds[ds.length-1]).replace(/^\S+ /,'') : ''}` : '';
     const due = isR && validD(l.due) ? ` · ${t.due}: ${shortDate(l.due)}` : '';
     return `<li class="${st}${l.project ? ' proj' : ''}"><span class="dot" aria-hidden="true">${numOf(l)}</span><button type="button" class="tile" style="--c:${f.c}" data-go="${hashOf({f:f.id,p,u,l:i})}"><span><b><span class="sr">${esc(nameN(l))}: </span>${esc(tx(l.title))}${st==='now' ? `<span class="nowchip">${t.dayToday}</span>` : ''}</b><small>${esc(nameN(l))}${when ? ' · ' + when : ''}${due}</small></span></button></li>`;
    }).join('')}</ol>` +
    (isR ? '' : `<button type="button" class="tile opall" style="--c:${ICON.one[1]}" data-go="${hashOf({f:f.id,p,u,op:true})}"><svg class="ico"><use href="#i-one"/></svg><span><b>${t.opAll}</b><small>${t.opN.replace('{n}', nL)}</small></span></button>`) +
    (!isR && hasReview(rows) ? `<button type="button" class="tile opall" style="--c:${ICON.video[1]}" data-go="${hashOf({f:f.id,p,u,rv:true})}"><svg class="ico"><use href="#i-book"/></svg><span><b>${t.rvAll}</b><small>${t.rvSub}</small></span></button>` : '')
   : `<div class="empty">${t.emptyF}</div>`;
   body = `<div class="ubody">${body}</div>`;
  }
  return `<section class="unit${open ? ' open' : ''}${isNow ? ' isnow' : ''}${done ? ' done' : ''}" style="--c:${f.c}">${head}${body}</section>`;
 }).join('') + `</div>`;
}

/* Read aloud (🔊): only the iPad's own voices (speechSynthesis) — no internet, nothing saved, never automatic.
   EN uses an en-US voice (else any English); ES uses es-US, then es-MX, then any Spanish.
   No voice for the page language → the buttons stay hidden (CSS reads html[data-say]). */
const SAY_OK = 'speechSynthesis' in window && typeof SpeechSynthesisUtterance === 'function';
const SPK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.6 7.6 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const STOPI = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2.5" fill="currentColor"/></svg>';
/* only words are read: sentences with a worked example (12 ÷ 3 = 4) or blanks (__) are skipped; arrows become pauses */
const speakable = text => String(text).split(/(?<=[.!?])\s+/).filter(x => !/\d\s*[×÷=+\-−]\s*\d|=|__/.test(x)).join(' ').replace(/\s*→\s*/g, ', ').trim();
const sayBtn = text => SAY_OK && text && speakable(text) ? `<button type="button" class="say" data-say="${esc(speakable(text))}" aria-label="${T[lang].sayL}">${SPK}</button>` : '';
function sayVoice(l){
 if(!SAY_OK) return null;
 const vs = speechSynthesis.getVoices(), is = tag => v => v.lang.replace('_','-').toLowerCase() === tag;
 return l === 'es' ? (vs.find(is('es-us')) || vs.find(is('es-mx')) || vs.find(v => /^es([-_]|$)/i.test(v.lang)) || null)
                   : (vs.find(is('en-us')) || vs.find(v => /^en([-_]|$)/i.test(v.lang)) || null);
}
function sayLangs(){ document.documentElement.dataset.say = ['en','es'].filter(sayVoice).join(' '); }
if(SAY_OK){ sayLangs(); speechSynthesis.addEventListener && speechSynthesis.addEventListener('voiceschanged', sayLangs); }
let sayCur = null;
function sayReset(b){ if(b){ b.classList.remove('on'); b.innerHTML = SPK; b.setAttribute('aria-label', T[lang].sayL); } }
function sayStop(){ if(!SAY_OK) return; const b = sayCur; sayCur = null; sayReset(b); speechSynthesis.cancel(); }
document.addEventListener('click', e => {
 const b = e.target.closest('.say'); if(!b) return;
 e.preventDefault(); e.stopPropagation();
 if(sayCur === b){ sayStop(); return; }
 sayStop();
 const v = sayVoice(lang); if(!v) return;
 const u = new SpeechSynthesisUtterance(b.dataset.say);
 u.voice = v; u.lang = v.lang; u.rate = 0.9;
 u.onend = u.onerror = () => { if(sayCur === b){ sayCur = null; sayReset(b); } };
 sayCur = b; b.classList.add('on'); b.innerHTML = STOPI; b.setAttribute('aria-label', T[lang].sayStop);
 speechSynthesis.speak(u);
}, true);

/* Key word definitions (tap a word to see it). Math: MATH_WORDS in data/math.js. Social Studies: SS_WORDS in data/social-studies.js. */
const GLOSS = { lessons: typeof MATH_WORDS === 'object' ? MATH_WORDS : {}, readings: typeof SS_WORDS === 'object' ? SS_WORDS : {} };
const defOf = (l, word) => { const g = GLOSS[F(l.folder).type] || {}; const d = g[String(word).toLowerCase()]; return d && d[lang] ? d : null; };
const wordsHtml = l => {
 const ws = (l.words||[]).filter(Boolean); if(!ws.length) return '';
 const chip = w => { const [a, b] = Array.isArray(w) ? w : [w, '']; const inner = `${esc(a)}${b ? ` <i>· ${esc(b)}</i>` : ''}`;
  const d = defOf(l, a);
  return d ? `<button type="button" class="w wdef" aria-expanded="false" data-def="${esc(d[lang])}" data-word="${esc(b ? `${a} · ${b}` : a)}" data-say="${esc(`${lang==='es' && b ? b : a}. ${d[lang]}`)}">${inner}</button>` : `<span class="w">${inner}</span>`; };
 return `<div class="words"><b>${T[lang].keyW}</b>${ws.map(chip).join('')}<p class="defbox" role="status" hidden></p></div>`;
};
/* Unit review (Math only): the unit's 5–7 key words with meanings, then each lesson's formula, strategy and Video Help.
   Content: MATH_UNITS review (data/math.js), taken from the unit One Pager. No quiz content. */
const unitOf = (fid, n) => UNITS.find(x => x.folder===fid && x.n===n);
const hasReview = rows => { const l = rows[0] && rows[0][0]; const U = l && unitOf(l.folder, l.unit);
 return !!(U && U.review) || rows.some(([l]) => !l.project && safe((l.help||{}).video)); };
function reviewView(){
 const t = T[lang], f = F(loc.f), U = unitOf(loc.f, loc.u), rv = (U && U.review) || {}, rows = pick(loc.f, loc.p, loc.u).filter(([l]) => !l.project);
 const esOf = w => { for(const [l] of rows) for(const x of (l.words||[])) if(Array.isArray(x) && x[0].toLowerCase()===w.toLowerCase()) return x[1]; return ''; };
 const g = GLOSS.lessons || {};
 const list = (rv.words||[]).map(w => { const d = g[w.toLowerCase()], es = esOf(w);
  const say = d && d[lang] ? sayBtn(`${lang==='es' && es ? es : w}. ${d[lang]}`) : '';
  return `<li><b>${esc(w)}${es ? ` <i>· ${esc(es)}</i>` : ''}</b>${d && d[lang] ? `<span>${esc(d[lang])}</span>` : ''}${say}</li>`; }).join('');
 const words = list ? `<section class="card rvc"><h3>${hIco('i-book')}${t.keyW}</h3><ul class="rvw">${list}</ul></section>` : '';
 const tips = rows.map(([l,i]) => {
  const tp = (rv.tips||[]).find(x => x.n===l.n), vid = safe((l.help||{}).video);
  if(!tp && !vid) return '';
  const fx = tp && tp.f ? (tp.f[lang] || tp.f.en) : '', sx = tp && tp.s ? (tp.s[lang] || tp.s.en) : '';
  return `<section class="card rvc"><h3><button type="button" class="rvl" data-go="${hashOf({f:loc.f,p:loc.p,u:loc.u,l:i})}"><small>${esc(nameN(l))}</small>${esc(tx(l.title))}</button></h3>${fx ? `<p class="rvf">${esc(fx)}</p>` : ''}${sx ? `<p class="rvs1"><b>${t.rvStrat}</b> ${esc(sx)}${sayBtn(sx)}</p>` : ''}${vid ? `<div class="grid">${fileTile('video', vid)}</div>` : ''}</section>`;
 }).join('');
 if(!words && !tips) return `<div class="empty">${t.emptyF}</div>`;
 return `<p class="rvnote">${t.rvNote}</p><div class="rvs" style="--c:${f.c}">${words}${tips ? `<h3 class="psec">${t.rvTips}</h3>${tips}` : ''}</div>`;
}
function lessonView(i){
 const t = T[lang], src = SRC(loc.f), l = src[i], L = l.links||{}, f = F(l.folder), isR = f.type==='readings';
 const sib = pick(loc.f, loc.p, l.unit), k = sib.findIndex(([,j]) => j===i);
 const gol = j => hashOf({f:loc.f, p:loc.p, u:l.unit, l:j});
 const nav = sib.length > 1 ? `<nav class="lnav" aria-label="${isR ? t.unitReadings : t.unitLessons}"><span>${t.unit} ${l.unit} · ${isR ? t.readingsW : t.lessonsW}</span>${sib.map(([s,j]) => `<button type="button" class="lnum" data-go="${gol(j)}" ${j===i ? 'aria-current="page"' : ''} aria-label="${esc(`${nameN(s)}: ${tx(s.title)}`)}">${numOf(s)}</button>`).join('')}</nav>` : '';
 const prev = k > 0 ? sib[k-1] : null, next = k >= 0 && k < sib.length-1 ? sib[k+1] : null;
 const pn = (prev || next) ? `<div class="pn">${prev ? `<button type="button" class="pnb prev" data-go="${gol(prev[1])}"><span aria-hidden="true">←</span><span>${esc(nameN(prev[0]))}: ${esc(tx(prev[0].title))}</span></button>` : ''}${next ? `<button type="button" class="pnb next" data-go="${gol(next[1])}"><span>${esc(nameN(next[0]))}: ${esc(tx(next[0].title))}</span><span aria-hidden="true">→</span></button>` : ''}</div>` : '';
 const ds = ldates(l).slice().sort(), when = ds.length ? `<span>· ${ds.map(shortDate).join(', ')}</span>` : '';
 let h = `<div class="lhead"><div class="meta"><span class="pill cc" style="--c:${f.c}">${esc(f[lang])}</span><span class="pill">${plist(lp(l))}</span><span>${esc(label(l))}</span>${isR ? when : ''}</div><h3>${esc(tx(l.title))}</h3>${wordsHtml(l)}</div>`;
 if(isR){
  const chk = safe(l.check);
  /* TCI opens only inside the ClassLink app, so this is a how-to card, not a link. */
  const arr = `<svg class="tarr" viewBox="0 0 32 32" aria-hidden="true"><path d="M5 16h20M18 9l7 7-7 7" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const tciT = `<div class="tci-card" style="--c:#1d3fc4"><p class="tci-h"><svg class="ico"><use href="#i-book"/></svg>${t.tci}</p>
   <p class="tci-l"><b>${t.tciLesson} ${esc(l.n)}</b> ${esc(tx(l.title))}</p>
   <ol class="tci-path" aria-label="${t.tciHow}">
    <li><svg class="tico" viewBox="0 0 32 32" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2.6"><rect x="4" y="4" width="10" height="10" rx="2.5"/><rect x="18" y="4" width="10" height="10" rx="2.5"/><rect x="4" y="18" width="10" height="10" rx="2.5"/><rect x="18" y="18" width="10" height="10" rx="2.5"/></g></svg><span>ClassLink</span></li>
    <li aria-hidden="true">${arr}</li>
    <li><svg class="tico"><use href="#i-book"/></svg><span>TCI</span></li>
    <li aria-hidden="true">${arr}</li>
    <li><span class="tci-n">${esc(l.n)}</span><span>${t.tciLesson} ${esc(l.n)}</span></li>
   </ol>
   <p class="tci-s">${t.tciHow}${sayBtn(t.tciHow)}</p>
   ${classLinkBtn()}</div>`;
  const due = dueBadge(l.due, false);
  const chkT = chk ? `<a class="tile hw" style="--c:${ICON.hw[1]}" href="${esc(chk)}" target="_blank" rel="noopener"><svg class="ico"><use href="#i-notes"/></svg><span><b>${t.check}</b><small>${t.checkSub}</small>${due}</span></a>`
                   : `<div class="tile off hw" style="--c:${ICON.hw[1]}" aria-disabled="true"><svg class="ico"><use href="#i-notes"/></svg><span><b>${t.check}</b><small class="soon">${t.soon}</small>${due}</span></div>`;
  return nav + h + `<div class="grid">${tciT}${chkT}</div>` + pn;
 }
 /* extra: more student files (Homework B, Shape Cards…) as plain buttons */
 const extra = (L.extra||[]).filter(x => safe(x.url)).map(x => fileTile0(/^homework/i.test(x.label && x.label.en || '') ? 'hw' : 'one', x.url, '', null, esc(tx(x.label)))).join('');
 const tiles = l.project
  ? ('slides' in L ? fileTile('slides',L.slides) : '') + extra + ('hw' in L ? fileTile('hw',L.hw,'hw',l,t.projSheet) : '')
  : fileTile('notes',L.notes) + fileTile('slides',L.slides) + fileTile('one',L.one) + fileTile('hw',L.hw,'hw',l) + extra;
 h += `<div class="grid">${tiles}</div>`;
 if(l.es) h += `<p class="grp esv"><svg class="ico"><use href="#i-globe"/></svg>${t.esH}</p><div class="grid">${fileTile('notes',l.es.notes)}${'slides' in l.es ? fileTile('slides',l.es.slides) : ''}${fileTile('one',l.es.one)}</div>`;
 const helps = ['worked','video'].filter(k => safe((l.help||{})[k]));
 if(helps.length) h += `<p class="grp"><svg class="ico"><use href="#i-book"/></svg>${t.helpH}</p><div class="grid">${helps.map(k => fileTile(k, l.help[k])).join('')}</div>`;
 return nav + h + pn;
}

/* ---------- Projects (Intervention Math) ---------- */
const projIn = (pr, f, p) => (pr.folder || 'int')===f && (!(pr.periods && pr.periods.length) || pr.periods.map(Number).includes(p));
const myProjects = (f, p) => PROJECTS.map((pr,i) => [pr,i]).filter(([pr]) => projIn(pr, f, p));
function pstate(pr){ const today = isoD(TODAY); if(validD(pr.start) && pr.start > today) return 'next'; if(validD(pr.end) && pr.end < today) return 'done'; return 'now'; }
const stepKey = (i,k) => `proj-${i}-s${k}`, finalKey = i => `proj-${i}-final`;
const pDates = pr => validD(pr.start) && validD(pr.end) ? `${shortDate(pr.start)} – ${shortDate(pr.end)}` : validD(pr.start) ? shortDate(pr.start) : validD(pr.end) ? shortDate(pr.end) : '';
function projCard(pr, i, kind){
 const t = T[lang], f = F(loc.f), done = doneSet();
 const row = (key, name, due) => { const on = done.has(key);
  return `<li class="${on?'fin':''}"><label><span class="cb"><input type="checkbox" data-done="${esc(key)}" ${on?'checked':''}><small>${t.doneB}</small></span><span><b>${esc(name)}</b></span>${on ? (validD(due) ? `<span class="due ok">${shortDate(due)}</span>` : '') : dueBadge(due, true)}</label></li>`; };
 const steps = (pr.steps||[]).map((s,k) => row(stepKey(i,k), tx(s.name), s.due)).join('');
 const mats = (pr.materials||[]).filter(m => safe(m.url)).map(m => `<a class="pbtn main" href="${esc(safe(m.url))}" target="_blank" rel="noopener">${esc(tx(m.label))}</a>`).join('');
 const dates = pDates(pr);
 return `<article class="pcard ${kind}" style="--c:${f.c}">
  <div class="meta">${kind==='now' ? `<span class="pill cc" style="--c:${f.c}">${t.nowW}</span>` : ''}${dates ? `<span>${dates}</span>` : ''}</div>
  <h3>${esc(tx(pr.title))}</h3>
  ${tx(pr.desc) ? `<p class="make"><small>${t.make}</small>${esc(tx(pr.desc))}</p>` : ''}
  ${steps ? `<h4>${t.stepsH}</h4><ul class="chk">${steps}</ul>` : ''}
  ${mats ? `<h4>${t.materials}</h4><div class="btns">${mats}</div>` : ''}
  ${validD(pr.due) ? `<h4>${t.finalDue}</h4><ul class="chk">${row(finalKey(i), t.finalP, pr.due)}</ul>` : ''}
 </article>`;
}
let pdoneOpen = false;
function projectsView(){
 const t = T[lang], list = myProjects(loc.f, loc.p);
 if(!list.length) return `<div class="empty">${t.emptyP}</div>`;
 const by = st => list.filter(([pr]) => pstate(pr)===st);
 const now = by('now'), next = by('next').sort((a,b) => (a[0].start||'').localeCompare(b[0].start||'')), done = by('done').sort((a,b) => (b[0].end||'').localeCompare(a[0].end||''));
 return (now.length ? `<div class="pcards">${now.map(([pr,i]) => projCard(pr,i,'now')).join('')}</div>` : '') +
  (next.length ? `<h3 class="psec">${t.upP}</h3><div class="pcards">${next.map(([pr,i]) => projCard(pr,i,'small')).join('')}</div>` : '') +
  (done.length ? `<details class="pdone" ${pdoneOpen ? 'open' : ''}><summary>✓ ${t.doneP} (${done.length})</summary><div class="pcards">${done.map(([pr,i]) => projCard(pr,i,'small')).join('')}</div></details>` : '');
}

/* Home "Recent": only the student's own class; hidden until they have picked one */
function recentList(){
 const t = T[lang], mc = myClass(); if(!mc) return '';
 const {f,p} = topInfo(mc), today = isoD(TODAY);
 const rows = SRC(f.id).map((l,i) => [l,i]).filter(([l]) => l.folder===f.id && lp(l).includes(p) && validD(l.added) && l.added <= today)
  .sort((a,b) => b[0].added.localeCompare(a[0].added) || b[0].unit-a[0].unit || b[0].n-a[0].n).slice(0,5);
 if(!rows.length) return '';
 return `<section class="recent"><h3><svg class="ico" style="width:24px;height:24px;color:var(--blue-ink)" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M12 7v5l3 2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>${t.recent}</h3><div class="rows">${rows.map(([l,i]) => {
  const day = parseD(l.added).toLocaleDateString(lang==='es'?'es-US':'en-US',{month:'short',day:'numeric'});
  return `<button type="button" class="row" style="--c:${f.c}" data-go="${hashOf({f:f.id,p,u:l.unit,l:i})}"><svg class="ico"><use href="#i-folder"/></svg><span><b>${esc(tx(l.title))}</b><small>${esc(f[lang])} · ${t.period} ${p} · ${esc(label(l))}</small></span><time datetime="${l.added}">${esc(day)}</time></button>`;
 }).join('')}</div></section>`;
}

function render(){
 const keepY = scrollY;
 sayStop();
 /* search box words follow the folder: readings / projects / lessons */
 q.placeholder = T[lang][TYPE(loc.f)==='readings' ? 'findR' : TYPE(loc.f)==='projects' ? 'findP' : 'find'];
 const t = T[lang], term = q.value.trim().toLowerCase(), v = document.getElementById('view');
 let h = '';
 if(term){
  const all = [...LESSONS.map((l,i) => [l,i]), ...READINGS.map((l,i) => [l,i])];
  const rows = all.filter(([l]) => F(l.folder) &&
   [tx(l.title.en),tx(l.title.es),unitName(l.folder,l.unit),...(l.words||[]).flat()].join(' ').toLowerCase().includes(term));
  h = rows.length ? `<div class="grid">${rows.map(([l,i]) => folderTile(lessonHash(l,i), F(l.folder).c, tx(l.title), `${F(l.folder)[lang]} · ${plist(lp(l))}`)).join('')}</div>`
                  : `<div class="empty">${t.none}</div>`;
 } else if(!loc.f){
  h = `<div class="homebar"><p>${t.pickClass}</p>${askHtml()}</div><div class="grid three">${TOPS.map(id => {
   const {f,p} = topInfo(id), name = `${f[lang]} · ${t.period} ${p}`;
   const rows = pick(f.id,p), nP = rows.filter(([l]) => l.project).length;
   const sub = f.type==='projects' ? count(myProjects(f.id,p).length, 'project') : f.type==='readings' ? count(rows.length, 'reading') : count(rows.length - nP) + (nP ? ` + ${nP} ${nP===1 ? t.project1 : t.projectN}` : '');
   return folderTile(hashOf({f:f.id,p}), f.c, name, sub, true);
  }).join('')}</div>` + recentList();
 } else if(loc.mw){
  h = missingView();
 } else if(TYPE(loc.f)==='projects'){
  h = projectsView();
 } else if(loc.rv){
  h = reviewView();
 } else if(!loc.op && loc.l==null){
  h = classView();
 } else if(loc.op){
  const rows = pick(loc.f, loc.p, loc.u).filter(([l]) => !l.project), esRows = rows.filter(([l]) => l.es);
  const U = UNITS.find(x => x.folder===loc.f && x.n===loc.u), all = allOneTile(U);
  h = (rows.length || all) ? `<div class="grid">${all}${rows.map(([l]) => opTile(l, (l.links||{}).one)).join('')}</div>` +
   (esRows.length ? `<p class="grp esv"><svg class="ico"><use href="#i-globe"/></svg>${t.esH}</p><div class="grid">${esRows.map(([l]) => opTile(l, l.es.one)).join('')}</div>` : '')
   : `<div class="empty">${t.emptyF}</div>`;
 } else h = lessonView(loc.l);
 /* Social Studies and Intervention have no This Week page, so their class page carries the Missing Work button */
 if(!term && loc.f && !loc.mw && !loc.rv && !loc.op && loc.u==null && loc.l==null && TYPE(loc.f)!=='lessons' && mwTab(loc.f + loc.p))
  h = `<div class="mwbar"><button type="button" class="mwopen" data-go="${loc.f}${loc.p}-mw">${t.mwOpen}</button></div>` + h;
 v.innerHTML = h;
 const ty = loc.f ? TYPE(loc.f) : '';
 document.getElementById('mainH').textContent = (!term && !loc.f) ? t.pickH : (!term && loc.mw) ? t.mwH : (!term && ty==='readings') ? t.readingsH : (!term && ty==='projects') ? t.projectsH : t.lessonsH;
 document.getElementById('steps').hidden = !!loc.f;
 document.querySelector('.fab').hidden = !loc.f && !term;
 renderCrumbs();
 holdScroll(keepY);
}

/* MISSING WORK (#math1-mw): the student types their 6-digit number; the Apps Script web app answers with
   only that student's assignments (name, week, done / missing / excused). The number and the answer stay
   in this page only: nothing is saved on the iPad, and a new class or reload clears it. */
const mwTab = id => { const m = typeof MISSING==='object' && MISSING; return m && /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(m.url||'') && m.tabs && m.tabs[id] || ''; };
let mw = {for:'', id:'', st:'', items:[], updated:'', show:'missing'};
function missingView(){
 const t = T[lang], cls = loc.f + loc.p;
 if(mw.for !== cls) mw = {for:cls, id:'', st:'', items:[], updated:'', show:'missing'};
 const form = `<form class="mwform" data-mwform><label for="mwid">${t.mwAsk}</label>
  <div class="mwrow"><input id="mwid" name="id" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="123456" value="${esc(mw.id)}" aria-describedby="mwnote">
  <button type="submit" class="mwgo">${t.mwGo}</button></div>
  <p id="mwnote" class="muted">${t.mwNote}</p></form>`;
 let body = '';
 if(mw.st==='busy') body = `<p class="muted mwmsg" role="status">${t.mwWait}</p>`;
 else if(mw.st && mw.st!=='ok') body = `<p class="mwmsg warn" role="alert">${t['mwE_'+mw.st] || t.mwE_net}</p>`;
 else if(mw.st==='ok'){
  const all = mw.items, nMiss = all.filter(x => x.s==='missing').length, nDone = all.filter(x => x.s==='done').length;
  const list = all.filter(x => mw.show==='all' || x.s===mw.show || (mw.show==='done' && x.s==='ex'));
  const segB = (k, lab, n) => `<button type="button" data-mwshow="${k}" aria-pressed="${mw.show===k}">${lab} (${n})</button>`;
  /* Math groups by week; Social Studies and Intervention show one plain list (no week headings) */
  const byWeek = TYPE(loc.f)==='lessons';
  const weeks = byWeek ? [...new Set(list.map(x => x.w))].sort((a,b) => (b==null) - (a==null) || b - a) : [null];
  const wkH = w => byWeek ? `<h3 class="mwweek">${w==null ? t.mwNoWk : `${t.weekN} ${w}`}</h3>` : '';
  const chip = s => `<span class="mwchip mw-${s}">${s==='done' ? t.mwDone : s==='ex' ? t.mwEx : t.mwMiss}</span>`;
  body = `<div class="mwsum" role="status">${nMiss ? `<b>${nMiss}</b> ${nMiss===1 ? t.mwOne : t.mwMany}` : `<b>${t.caughtUp}</b>`}${mw.updated ? `<small>${t.mwUpd} ${esc(mw.updated)}</small>` : ''}</div>
   <div class="seg" role="group" aria-label="${t.mwShow}">${segB('missing', t.mwInc, nMiss)}${segB('done', t.mwComp, all.length - nMiss)}${segB('all', t.mwAll, all.length)}</div>
   ${list.length ? weeks.map(w => `${wkH(w)}<ul class="mwlist">${list.filter(x => !byWeek || x.w===w).sort((a,b) => a.o-b.o).map(x =>
     `<li class="mw-${x.s}"><span>${esc(x.t)}</span>${chip(x.s)}</li>`).join('')}</ul>`).join('')
   : `<p class="caught">${mw.show==='missing' ? t.caughtUp : t.mwNone}</p>`}`;
 }
 else if(mw.st==='') body = '';
 return `<div class="card mwcard">${form}<div class="mwout" aria-live="polite">${mw.loading ? `<p class="muted mwmsg" role="status">${t.mwLoad}</p>` : body}</div></div>`;
}
async function mwLookup(id){
 const cls = loc.f + loc.p, tab = mwTab(cls);
 mw = {...mw, for:cls, id, st:'', items:[], loading:true}; render();
 if(!/^\d{6}$/.test(id)){ mw = {...mw, loading:false, st:'id'}; render(); return; }
 let r;
 try{
  const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 15000);
  const res = await fetch(`${MISSING.url}?k=${encodeURIComponent(tab)}&id=${id}`, {signal:ctl.signal, credentials:'omit', cache:'no-store'});
  clearTimeout(tm); r = await res.json();
 }catch(e){ r = {ok:false, err:'net'}; }
 if(mw.for !== cls || mw.id !== id) return;                     /* the student moved on */
 const items = r && r.ok && Array.isArray(r.items) ? r.items.filter(x => x && typeof x.t==='string' && ['done','missing','ex'].includes(x.s))
   .map(x => ({t:x.t.slice(0,120), w:Number.isInteger(x.w) ? x.w : null, s:x.s, o:+x.o||0})) : [];
 mw = {...mw, loading:false, st: r && r.ok ? 'ok' : String(r && r.err || 'net'), items, updated: r && r.ok && typeof r.updated==='string' ? r.updated.slice(0,40) : ''};
 render();
 document.querySelector('.mwout')?.focus?.();
}
document.addEventListener('submit', e => { const f = e.target.closest('[data-mwform]'); if(!f) return; e.preventDefault();
 mwLookup(String(f.elements.id.value||'').replace(/\D/g,'')); });
document.addEventListener('click', e => { const b = e.target.closest('[data-mwshow]'); if(!b) return;
 mw.show = b.dataset.mwshow; render(); document.querySelector(`[data-mwshow="${mw.show}"]`)?.focus({preventScroll:true}); });

/* THIS WEEK: the student picks their class once; it is remembered on their iPad. */
let showDone = false;
/* Finished-homework checkmarks: saved only on this iPad, never on the page. */
const hwKey = l => `${l.folder}-u${l.unit}-n${l.n}`;
const doneSet = () => { try{ const a = JSON.parse(store.get('hub-done')||'[]'); return new Set(Array.isArray(a) ? a : []); }catch(e){ return new Set(); } };
function setDone(key, on){ const d = doneSet(); on ? d.add(key) : d.delete(key); store.set('hub-done', JSON.stringify([...d])); }
const myClass = () => { const id = store.get('hub-myclass'); return TOPS.includes(id) ? id : null; };
const ldates = l => (Array.isArray(l.dates) ? l.dates : [l.date]).filter(validD);
const wkOf = id => { const w = WEEK[id] || {}, base = (w.same && WEEK[w.same]) ? WEEK[w.same] : {}; const o = {...base, ...w}; delete o.same; return o; };
const mondayOf = d => { const m = new Date(d); m.setDate(m.getDate() - ((m.getDay()+6) % 7)); return m; };
const weekNo = () => { if(!validD(SCHOOL_START)) return 0; const n = Math.round((mondayOf(TODAY) - mondayOf(parseD(SCHOOL_START))) / (7*864e5)) + 1; return n >= 1 ? n : 0; };
/* Today's lesson/reading, or the latest past one, for a class */
function currentLesson(f, p){
 const today = isoD(TODAY), mine = SRC(f).map((l,i) => [l,i]).filter(([l]) => l.folder===f && lp(l).includes(p));
 const hit = mine.filter(([l]) => ldates(l).includes(today)).sort((a,b) => a[0].unit-b[0].unit || a[0].n-b[0].n)[0];
 if(hit) return {l:hit[0], i:hit[1], today:true};
 let best = null, bd = '';
 for(const [l,i] of mine) for(const d of ldates(l)) if(d < today && (d > bd || (d===bd && best && (l.unit>best.l.unit || (l.unit===best.l.unit && l.n>best.l.n))))){ bd = d; best = {l,i,today:false}; }
 return best;
}
/* everything a student turns in for a class: homework (Math), Reading Checks (Social Studies), project steps (Intervention) */
function dueItems(f, p){
 const t = T[lang], today = isoD(TODAY);
 let all;
 if(f.type==='projects'){
  all = myProjects(f.id, p).flatMap(([pr,i]) => [
   ...(pr.steps||[]).map((s,k) => ({key:stepKey(i,k), title:tx(s.name), sub:tx(pr.title), due:s.due, added:pr.start, go:hashOf({f:f.id,p}), o1:i, o2:k})),
   ...(validD(pr.due) ? [{key:finalKey(i), title:t.finalP, sub:tx(pr.title), due:pr.due, added:pr.start, go:hashOf({f:f.id,p}), o1:i, o2:999}] : [])]);
 } else {
  const word = f.type==='readings' ? t.check : t.hw;
  all = SRC(f.id).map((l,i) => [l,i]).filter(([l]) => l.folder===f.id && lp(l).includes(p))
   .map(([l,i]) => ({key:hwKey(l), title:tx(l.title), sub:`${word} · ${label(l)}`, due:l.due, added:l.added, go:hashOf({f:f.id,p,u:l.unit,l:i}), o1:l.unit, o2:l.n}));
 }
 return all.filter(x => validD(x.due) && (!validD(x.added) || x.added <= today));
}
/* what the class did: lessons (from their dates) + names-only extras (WEEK.did: Task Model, CR, PT, Quick Check) */
function didItems(f, p, from, to){
 const t = T[lang], inR = d => validD(d) && d >= from && d <= to, out = [];
 if(f.type==='projects'){
  for(const [pr,i] of myProjects(f.id, p)) (pr.steps||[]).forEach(s => { if(inR(s.due)) out.push({d:s.due, title:tx(s.name), sub:tx(pr.title), go:hashOf({f:f.id,p})}); });
 } else {
  for(const [l,i] of SRC(f.id).map((l,i) => [l,i]).filter(([l]) => l.folder===f.id && lp(l).includes(p)))
   for(const d of ldates(l)) if(inR(d)) out.push({d, title:tx(l.title), sub:label(l), go:hashOf({f:f.id,p,u:l.unit,l:i}), o:0});
  /* Quick Check: number + platform tag · Task Model / Constructed Response: page · Performance Task: name + page */
  for(const x of (wkOf(f.id + p).did||[])) if(inR(x.date)){
   const k = (t.didK||{})[x.kind] || '', has = v => v != null && v !== '', pg = has(x.page) ? `${t.didWb}\u00a0${x.page}` : '', nm = x[lang] || x.en || '';
   if(x.kind==='qc') out.push({d:x.date, title:k + (has(x.n) ? ` #${x.n}` : ''), sub:x.site || '', kind:x.kind, o:1});
   else if(x.kind==='pt') out.push({d:x.date, title:nm || k, pg:[nm ? k : '', pg].filter(Boolean).join(' · '), kind:x.kind, o:1});
   else out.push({d:x.date, title:k, pg, kind:x.kind, o:1});
  }
 }
 return out.sort((a,b) => a.d.localeCompare(b.d) || (a.o||0)-(b.o||0));
}
const missedItems = (f, p) => didItems(f, p, isoD(mondayOf(TODAY)), isoD(TODAY));
/* the trimester we are in (settings.js TERMS) */
const termNow = () => { const d = isoD(TODAY), ts = typeof TERMS==='object' && Array.isArray(TERMS) ? TERMS.filter(x => validD(x.from) && validD(x.to)) : [];
 return ts.find(x => d >= x.from && d <= x.to) || ts.filter(x => x.to < d).pop() || null; };
const openWeeks = new Set();
/* Ask Mr. Jeong: on an iPad the button opens the ClassLink app (students reach Canvas only through ClassLink;
   "launchpad://" is the ClassLink app's own link, tested on Mr. Jeong's iPad). Elsewhere it opens Canvas Inbox in the browser. */
const CLASSLINK_APP = 'launchpad://';
const isIPad = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform==='MacIntel' && navigator.maxTouchPoints > 1);
const CLASSLINK_WEB = 'https://login.classlink.com/my/comptonusd';
/* "Open ClassLink" button (TCI card): the app on an iPad, the ClassLink web login elsewhere */
const classLinkBtn = () => `<a class="pbtn tci-open" href="${isIPad ? CLASSLINK_APP : CLASSLINK_WEB}"${isIPad ? '' : ' target="_blank" rel="noopener"'}><svg class="ico" viewBox="0 0 32 32" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2.6"><rect x="4" y="4" width="10" height="10" rx="2.5"/><rect x="18" y="4" width="10" height="10" rx="2.5"/><rect x="4" y="18" width="10" height="10" rx="2.5"/><rect x="18" y="18" width="10" height="10" rx="2.5"/></g></svg>${T[lang].openCL}</a>`;
function askHtml(){
 const t = T[lang], web = safe(ASK_URL);
 if(!web) return '';
 const ico = '<svg class="ico"><use href="#i-inbox"/></svg>';
 if(!isIPad) return `<a class="pbtn" href="${esc(web)}" target="_blank" rel="noopener">${ico}${t.ask}</a>`;
 return `<div class="ask"><a class="pbtn" href="${CLASSLINK_APP}">${ico}${t.ask}</a><small>${t.askHow} <a class="alt" href="${esc(web)}" target="_blank" rel="noopener">${t.askWeb}</a></small></div>`;
}
const hIco = id => `<svg class="ico"><use href="#${id}"/></svg>`;
/* redrawing never moves the page up or down: put the scroll back where it was, instantly */
function holdScroll(y){ if(Math.abs(scrollY - y) > 1) window.scrollTo({top:y, left:0, behavior:'instant'}); (window.requestAnimationFrame || setTimeout)(() => { if(Math.abs(scrollY - y) > 1) window.scrollTo({top:y, left:0, behavior:'instant'}); }); }
function renderWeek(){
 const keepY = scrollY;
 sayStop();
 try{ renderWeekInner(); } finally { holdScroll(keepY); }
}
function renderWeekInner(){
 const t = T[lang], el = document.getElementById('weekIn'), sec = document.getElementById('weekSec');
 /* This Week is for Math only: Social Studies and Intervention Math go straight to their materials */
 const show = !!loc.f && TYPE(loc.f)==='lessons';
 sec.hidden = !show;
 if(!show){ el.innerHTML = ''; return; }
 const id = loc.f + loc.p, {f,p} = topInfo(id), wk = wkOf(id), today = isoD(TODAY);
 const mon = mondayOf(TODAY), sun = new Date(mon); sun.setDate(mon.getDate() + 6);
 const done = doneSet(), isR = f.type==='readings', isP = f.type==='projects';

 /* a: today's lesson / reading, or the current project */
 let a, goalTxt = '', goalH = t.goalH, goalIco = 'i-target';
 if(isP){
  const cur = myProjects(f.id, p).filter(([pr]) => pstate(pr)==='now')[0];
  if(cur){
   const [pr,i] = cur, steps = (pr.steps||[]).map((s,k) => ({s,k})).filter(({k}) => !done.has(stepKey(i,k)));
   const nx = steps[0];
   const line = nx ? `${t.nextStep}: ${tx(nx.s.name)}${validD(nx.s.due) ? ' · ' + shortDate(nx.s.due) : ''}` : t.allSteps;
   a = `<button type="button" class="today" style="--c:${f.c}" data-go="${hashOf({f:f.id,p})}">${hIco('i-worked')}<span><small>${t.curProj}</small><b>${esc(tx(pr.title))}</b><small>${esc(line)}</small></span><span class="go" aria-hidden="true">${CHEV(1)}</span></button>`;
   goalTxt = tx(pr.desc);
  } else a = `<div class="today none">${hIco('i-worked')}<span><small>${t.curProj}</small><b style="font-size:19px">${t.noProj}</b></span></div>`;
  goalH = t.make; goalIco = 'i-one';
 } else {
  const cur = currentLesson(f.id, p), L = cur && cur.l, ico = isR ? 'i-book' : 'i-notes';
  a = L
   ? `<button type="button" class="today" style="--c:${f.c}" data-go="${hashOf({f:f.id,p,u:L.unit,l:cur.i})}">${hIco(ico)}<span><small>${cur.today ? (isR ? t.todayR : t.todayL) : (isR ? t.latestR : t.latestL)}</small><b>${esc(tx(L.title))}</b><small>${esc(label(L))}</small></span><span class="go" aria-hidden="true">${CHEV(1)}</span></button>`
   : `<div class="today none">${hIco(ico)}<span><small>${isR ? t.todayR : t.todayL}</small><b style="font-size:19px">${isR ? t.noTodayR : t.noToday}</b></span></div>`;
  /* no lesson today or lately (no dates yet): use the unit marked "Now" in the class folder */
  const un = L ? L.unit : nowUnitNoDates(f.id, p);
  const unit = un != null ? UNITS.find(u => u.folder===f.id && u.n===un) : null;
  goalTxt = unit && unit.goal ? tx(unit.goal) : '';
 }
 /* winter break etc. (settings.js BREAK): the lesson box shows the break words; due and missed are hidden */
 const brk = onBreak();
 if(brk) a = `<div class="today none">${hIco('i-cal')}<span><small>${isR ? t.todayR : t.todayL}</small><b style="font-size:19px">${esc(brk)}</b></span></div>`;
 const ms = brk ? [] : missedItems(f, p);
 const didRow = x => { const dt = parseD(x.d), box = `<span class="dbox"><small>${DOW[lang][dt.getDay()]}</small><b>${dt.getMonth()+1}/${dt.getDate()}</b></span>`;
   return x.go ? `<li><button type="button" class="mrow" data-go="${x.go}">${box}<span><b>${esc(x.title)}</b><small>${esc(x.sub)}</small></span></button></li>`
     : `<li><div class="mrow nolink">${box}<span><b>${esc(x.title)}</b>${x.sub ? `<small><span class="kchip k-${esc(x.kind||'')}">${esc(x.sub)}</span></small>` : ''}${x.pg ? `<small>${esc(x.pg)}</small>` : ''}</span></div></li>`; };
 /* earlier weeks of this trimester, newest first, each folded */
 const tm = termNow(), mon0 = isoD(mondayOf(TODAY)), before = d => { const x = parseD(d); x.setDate(x.getDate() - 1); return isoD(x); };
 const old = tm ? didItems(f, p, tm.from, before(mon0)) : [];
 const byWk = {}; old.forEach(x => { const m = isoD(mondayOf(parseD(x.d))); (byWk[m] = byWk[m] || []).push(x); });
 const wkN = m => validD(SCHOOL_START) ? Math.round((parseD(m) - mondayOf(parseD(SCHOOL_START))) / (7*864e5)) + 1 : 0;
 const fri = m => { const x = parseD(m); x.setDate(x.getDate() + 4); return x; };
 const earlier = Object.keys(byWk).sort().reverse().map(m => { const a0 = parseD(m), a1 = fri(m);
   return `<details class="wkold" data-wk="${m}"${openWeeks.has(m) ? ' open' : ''}><summary><b>${t.weekN} ${wkN(m)}</b><small>${a0.getMonth()+1}/${a0.getDate()} – ${a1.getMonth()+1}/${a1.getDate()} · ${byWk[m].length}</small></summary><ul class="ul">${byWk[m].map(didRow).join('')}</ul></details>`; }).join('');
 const miss = (ms.length || earlier) ? `<div class="card missed"><h3>${hIco('i-cal')}${t.missed}<span class="hsub">${t.missedSub}</span></h3>${ms.length ? `<ul class="ul">${ms.map(didRow).join('')}</ul>` : `<p class="muted">${t.didNone}</p>`}
   ${earlier ? `<details class="earlier"${openWeeks.has('all') ? ' open' : ''} data-wk="all"><summary>${t.didEarlier} · ${t.didTerm} ${tm.n}</summary>${earlier}</details>` : ''}</div>` : '';
 /* Problem of the Day (settings.js POD, Math only): published links, so the speaker-note answers stay hidden */
 const pd = typeof POD === 'object' && POD ? POD : {}, pT = safe(pd.today), pP = safe(pd.past);
 const podTile = (u, name, sub) => `<a class="tile pod" style="--c:#0d8a5f" href="${esc(u)}" target="_blank" rel="noopener"><svg class="ico"><use href="#i-pod"/></svg><span><b>${name}</b><small>${sub}</small></span></a>`;
 const pod = f.type==='lessons' && (pT || pP) ? `<div class="card podc"><h3>${hIco('i-pod')}${t.podH}</h3><p class="tapnote">${brk ? t.podBrk : t.podP}${sayBtn(brk ? t.podBrk : t.podP)}</p><div class="podg">${pT ? podTile(pT, t.podToday, t.podTodayS) : ''}${pP ? podTile(pP, t.podPast, t.podPastS) : ''}</div></div>` : '';

 /* b: due this week */
 const items = dueItems(f, p);
 const dues = items.filter(x => parseD(x.due) >= mon && parseD(x.due) <= sun).sort((x,y) => x.due.localeCompare(y.due) || x.o1-y.o1 || x.o2-y.o2);
 const dIco = isR ? 'i-notes' : 'i-hw';
 const b = brk ? '' : `<div class="card duec"><h3>${hIco(dIco)}${isR ? t.dueWeekR : isP ? t.dueWeekP : t.dueWeek}</h3>${dues.length ? `<ul class="dl">${dues.map(x => {
   const d = dayDiff(x.due), fin = done.has(x.key), cls = fin ? 'done' : d===0 ? 'red' : d===1 ? 'yel' : '';
   return `<li><button type="button" class="drow ${cls}" style="--c:${f.c}" data-go="${x.go}">${hIco(dIco)}<span><b>${esc(x.title)}</b><small>${esc(x.sub)}</small></span>${fin ? `<span class="due ok">✓ ${t.doneB} · ${shortDate(x.due)}</span>` : dueBadge(x.due, true)}</button></li>`;
  }).join('')}</ul>` : `<p class="muted">${isR ? t.noDueR : isP ? t.noDueP : t.noDue}</p>`}</div>`;

 /* c: learning goal (Intervention: what you'll make) */
 const c = `<div class="card goal">${doodle(0)}<h3>${hIco(goalIco)}${goalH}</h3>${goalTxt ? `<p>${esc(goalTxt)}${sayBtn(goalTxt)}</p>` : `<p class="muted">${t.noGoal}</p>`}</div>`;

 /* d: check missing work */
 const sortBy = store.get('hub-hwsort')==='new' ? 'new' : 'soon';
 const recent = items.slice().sort((x,y) => (y.added||y.due).localeCompare(x.added||x.due) || y.due.localeCompare(x.due)).slice(0,8);
 const ordered = sortBy==='new' ? recent : recent.slice().sort((x,y) => x.due.localeCompare(y.due) || x.o1-y.o1 || x.o2-y.o2);
 const open = ordered.filter(x => !done.has(x.key)), fin = ordered.filter(x => done.has(x.key));
 const chkRow = (x, on) => `<li class="${on?'fin':''}"><label><span class="cb"><input type="checkbox" data-done="${esc(x.key)}" ${on?'checked':''}><small>${t.doneB}</small></span><span><b>${esc(x.title)}</b><small>${esc(x.sub)}</small></span>${on ? `<span class="due ok">${shortDate(x.due)}</span>` : dueBadge(x.due, true)}</label></li>`;
 const mwBtn = mwTab(f.id + p) ? `<button type="button" class="mwopen" data-go="${f.id}${p}-mw">${t.mwOpen}</button>` : '';
 const d = `<div class="card miss"><h3>${hIco('i-canvas')}${t.missH}</h3>${mwBtn}<p class="tapnote">${t.missP}</p>
  ${ordered.length ? `<div class="seg" role="group" aria-label="${t.sortL}"><button type="button" data-sort="soon" aria-pressed="${sortBy==='soon'}">${t.sortSoon}</button><button type="button" data-sort="new" aria-pressed="${sortBy==='new'}">${t.sortNew}</button></div>` : ''}
  ${open.length ? `<ul class="chk">${open.map(x => chkRow(x,false)).join('')}</ul>` : `<p class="caught">${t.caughtUp}</p>`}
  ${fin.length ? `<div class="done-row">${t.finished} (${fin.length}) · <button type="button" class="linkbtn" data-showdone>${showDone ? t.hideDone : t.showDone}</button></div>${showDone ? `<ul class="chk">${fin.map(x => chkRow(x,true)).join('')}</ul>` : ''}` : ''}</div>`;

 /* e: coming up */
 const ups = (wk.comingUp||[]).filter(x => validD(x.date) && dayDiff(x.date) >= 0).sort((x,y) => x.date.localeCompare(y.date)).slice(0,5);
 const e = `<div class="card up${ups.length ? '' : ' empty'}">${doodle(1)}<h3>${hIco('i-cal')}${t.upH}</h3>${ups.length ? `<ul class="ul">${ups.map(x => { const dt = parseD(x.date);
   return `<li><span class="dbox"><small>${DOW[lang][dt.getDay()]}</small><b>${dt.getMonth()+1}/${dt.getDate()}</b></span><span>${esc(x[lang] || x.en || '')}</span></li>`; }).join('')}</ul>` : `<p class="muted">${t.noUp}</p>`}</div>`;

 const wn = weekNo();
 el.innerHTML = `<div class="wkhead"><h2 id="weekH">${t.weekH}</h2><span class="pill cc" style="--c:${f.c}">${esc(f[lang])} · ${t.period} ${p}</span><span class="when">${wn ? `${t.weekN} ${wn} · ` : ''}${dLabel(TODAY)}</span><span class="wkbtns"><button type="button" class="pbtn" data-home>${t.change}</button></span></div>
  <div class="wkgrid"><div class="wcol">${a}${pod}${d}</div><div class="wcol">${b}${miss}${c}${e}</div></div>`;
}

/* the title block gets the height of the longer language, so nothing moves when EN/ES is switched */
function lockHeaderText(){
 const other = lang === 'es' ? 'en' : 'es';
 [document.querySelector('.cover h1')?.parentElement].forEach(el => {
  if(!el) return;
  el.style.minHeight = '';
  const parts = [...el.querySelectorAll('[data-t]')];
  const h1 = el.getBoundingClientRect().height;
  parts.forEach(p => { p.dataset.keep = p.textContent; p.textContent = T[other][p.dataset.t] || p.textContent; });
  const h2 = el.getBoundingClientRect().height;
  parts.forEach(p => { p.textContent = p.dataset.keep; delete p.dataset.keep; });
  el.style.minHeight = Math.ceil(Math.max(h1, h2)) + 'px';
 });
}
let lockT = 0;
addEventListener('resize', () => { clearTimeout(lockT); lockT = setTimeout(lockHeaderText, 120); });
if(document.fonts && document.fonts.ready) document.fonts.ready.then(lockHeaderText);
function setLang(l){
 lang = l; store.set('hub-lang', l);
 document.documentElement.lang = l;
 document.body.classList.toggle('es-on', l==='es');
 document.querySelectorAll('[data-t]').forEach(el => { const v = T[l][el.dataset.t]; if(v) el.textContent = v; });
 document.querySelectorAll('.lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang===l));
 document.title = l==='es' ? 'Centro de la clase de 6.º grado' : '6th Grade Class Hub';
 renderLinks(); renderRegion(); renderWeek(); render(); renderUpdated(); renderBreak();
 lockHeaderText();
}
/* Footer "Updated …" line: shows UPDATED exactly as written (no Date object, so no time-zone shift). */
/* Break banner (settings.js BREAK): shown from "from" until the day before "back" */
function onBreak(){
 const b = typeof BREAK === 'object' && BREAK ? BREAK : {};
 const ok = d => /^\d{4}-\d{2}-\d{2}$/.test(d||''), today = isoD(TODAY);
 return ok(b.from) && ok(b.back) && b.from <= today && today < b.back && b[lang] ? b[lang] : '';
}
function renderBreak(){
 const el = document.getElementById('brk'), on = onBreak();
 el.hidden = !on;
 el.innerHTML = on ? `${TH ? sticker(TH.divider, 'brk-pic', 'c4') : ''}<span>${esc(on)}</span>` : '';
}
function renderUpdated(){
 const el = document.getElementById('updated');
 const s = typeof UPDATED === 'string' ? UPDATED.trim() : '';
 const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
 const mo = m ? +m[2] : 0, d = m ? +m[3] : 0, y = m ? +m[1] : 0;
 const days = [31, (y%4===0 && y%100!==0) || y%400===0 ? 29 : 28, 31,30,31,30,31,31,30,31,30,31];
 if(!m || mo < 1 || mo > 12 || d < 1 || d > days[mo-1]){ el.hidden = true; el.textContent = ''; return; }
 el.textContent = T[lang].updated.replace('{m}', T[lang].monthsS[mo-1]).replace('{d}', d).replace('{y}', y);
 el.hidden = false;
}

document.getElementById('sampleNote').hidden = !SHOW_SAMPLE_NOTE;
document.addEventListener('toggle', e => { const d = e.target; if(d && d.matches && d.matches('details[data-wk]')) d.open ? openWeeks.add(d.dataset.wk) : openWeeks.delete(d.dataset.wk); }, true);
document.querySelectorAll('.lang button').forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang)));
document.addEventListener('change', e => {
 const c = e.target.closest('[data-done]'); if(!c) return;
 const inView = !!c.closest('#view'), key = c.dataset.done;
 const list = [...document.querySelectorAll('.miss [data-done]')], at = list.indexOf(c);
 setDone(key, c.checked);
 const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
 setTimeout(() => { renderWeek(); if(TYPE(loc.f)==='projects') render(); inView ? [...document.querySelectorAll('#view [data-done]')].find(x => x.dataset.done===key)?.focus({preventScroll:true}) : refocus(); }, c.checked && !still ? 420 : 0);
 function refocus(){
 const next = [...document.querySelectorAll('.miss [data-done]')];
 (next[Math.min(at, next.length-1)] || document.querySelector('.miss [data-showdone]') || document.querySelector('.miss h3'))?.focus?.({preventScroll:true});
 }
});
document.getElementById('regionBtn').addEventListener('click', () => {
 if(!SHOW_THEME_PICKER) return;
 const box = document.getElementById('tpick'), open = box.hidden;
 box.hidden = !open; document.getElementById('regionBtn').setAttribute('aria-expanded', String(open));
 if(open) box.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
});
document.addEventListener('click', e => {
 const uh = e.target.closest('[data-unit]');
 if(uh){
  const u = +uh.dataset.unit;
  if(uh.getAttribute('aria-expanded') === 'true'){ accClosed = true; render(); document.getElementById('unit-' + u)?.focus({preventScroll:true}); }
  else { accClosed = false; go(hashOf({f:loc.f, p:loc.p, u})); document.getElementById('unit-' + u)?.focus({preventScroll:true}); }
  return;
 }
 const tm = e.target.closest('[data-theme-m]');
 if(tm){ setThemeMonth(+tm.dataset.themeM); return; }
 const so = e.target.closest('[data-sort]');
 if(so){ store.set('hub-hwsort', so.dataset.sort); renderWeek(); document.querySelector(`[data-sort="${so.dataset.sort}"]`)?.focus({preventScroll:true}); return; }
 if(e.target.closest('[data-showdone]')){ showDone = !showDone; renderWeek(); document.querySelector('[data-showdone]')?.focus({preventScroll:true}); return; }
 const b = e.target.closest('[data-go]'); if(!b || b.dataset.go==='#search') return;
 go(b.dataset.go);
});
document.addEventListener('click', e => {
 if(!e.target.closest('[data-home]')) return;
 go('');
});
/* Tap a key word: its definition pops up in a speech bubble under the word.
   Tap the word again, tap anywhere else, or press Esc to close. */
function closeDefs(){
 document.querySelectorAll('.wdef[aria-expanded=true]').forEach(b => b.setAttribute('aria-expanded', 'false'));
 document.querySelectorAll('.defbox').forEach(x => { x.hidden = true; x.textContent = ''; });
}
document.addEventListener('click', e => {
 if(e.target.closest('.defbox')) return;
 const wb = e.target.closest('.wdef');
 const wasOpen = wb && wb.getAttribute('aria-expanded') === 'true';
 closeDefs();
 if(!wb || wasOpen) return;
 const words = wb.closest('.words'), box = words.querySelector('.defbox');
 wb.setAttribute('aria-expanded', 'true');
 box.innerHTML = `<b>${esc(wb.dataset.word)}${sayBtn(wb.dataset.say)}</b>${esc(wb.dataset.def)}`; box.hidden = false;
 // place the bubble under the word, kept inside the words area; the tail points at the word
 const wr = words.getBoundingClientRect(), br = wb.getBoundingClientRect();
 const w = Math.min(340, wr.width), mid = br.left + br.width / 2 - wr.left;
 const left = Math.max(0, Math.min(mid - w / 2, wr.width - w));
 box.style.width = w + 'px'; box.style.left = left + 'px'; box.style.top = (br.bottom - wr.top + 12) + 'px';
 box.style.setProperty('--tail', (mid - left) + 'px');
});
document.addEventListener('keydown', e => { if(e.key === 'Escape') closeDefs(); });
document.getElementById('back').addEventListener('click', () => {
 if(q.value.trim()){ q.value=''; render(); return; }
 if(loc.l!=null || loc.op || loc.rv){ const u = loc.u; go(hashOf({f:loc.f,p:loc.p,u})); }
 else go('');
});
q.addEventListener('input', render);
document.addEventListener('toggle', e => { if(e.target.classList && e.target.classList.contains('pdone')) pdoneOpen = e.target.open; }, true);
window.addEventListener('hashchange', () => {
 accClosed = false;
 const before = loc.f ? loc.f+loc.p : '';
 readHash(); fixHash();
 const now = loc.f ? loc.f+loc.p : '';
 if(now) store.set('hub-myclass', now);
 if(!loc.mw) store.set('hub-place', hashOf(loc));   /* Missing Work is never the page that opens next time */
 renderWeek(); render();
 if(loc.mw) document.getElementById('mainH').scrollIntoView({block:'start'});
});

/* First visit: Home. Next visits: the student's own class page (This Week), or where they last were inside it. */
readHash();
if(!location.hash.slice(1)){
 const saved = savedPlace(), mc = myClass();
 const target = /^[a-z]+\d/.test(saved) ? saved : (mc || '');
 if(target){ history.replaceState(null, '', '#' + target); readHash(); }
}
fixHash();
if(loc.f) store.set('hub-myclass', loc.f + loc.p);
applyTheme();
setLang(lang);
}

/* Offline helper: pages opened once still open when the Wi-Fi is slow or off (see sw.js) */
if('serviceWorker' in navigator && window.isSecureContext) navigator.serviceWorker.register('sw.js').catch(() => {});
