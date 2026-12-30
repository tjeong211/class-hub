# 6th Grade Class Hub — rules for Claude

Mr. Jeong's (Justin's) class hub for 6th graders at Bunche Middle School (Compton USD).
A plain static site (no build step) served by GitHub Pages. Students open it on their own iPads
(Chromebooks sometimes), with no login.

## Talking with Mr. Jeong
- Reply in **Korean**. Code, comments and copy-paste prompts can be English.
- He is new to programming: keep explanations short, plain and focused on the key point.
- Work in **small steps**, only what was asked. Show the result (screenshots for anything visual)
  and get his OK before merging into `main` (= what students see).

## Never put on the site, in the data files or in this repo
- Quiz, test or assessment links (quizzes are paper-only, in class).
- Answer keys, anything from the **"2 Teacher"** folder, files named Teacher / Answer Key / Lesson Plan.
- Student names, photos, grades, trackers, or any file with student information.
- Google 파일 ID(덱, 시트, 보관 파일)는 저장소에 쓰지 않는다. 학생용 링크는 site/data에만. (Apps Script reads them from Script Properties; the real IDs are in CLAUDE.local.md.)

## What the site is (and is not)
- A **resource hub only**: Guided Notes, Teacher's Slides (posted after class), One Pager, Homework;
  Social Studies TCI readings + Reading Check PDFs; Intervention Math projects.
- No submissions (homework is paper, turned in in class), no messaging (questions go to Canvas Inbox).
- No quick-link buttons on the home page (his decision). The only outside button is **Ask Mr. Jeong** (Canvas Inbox through ClassLink). The folded "More links" box holds only an **Open ClassLink** button (Aeries, NextGen Math, Classtime are inside ClassLink).

## Files
| Path | What it holds |
|---|---|
| `site/` | **Everything students see.** GitHub Pages publishes only this folder (`.github/workflows/pages.yml`). Files outside it (this file, README, tools) are never on the site. |
| `site/index.html` | Page markup only; loads everything below in order |
| `site/data/settings.js` | Edit-area rules comment, feature switches, class folders, school start date, This Week (`WEEK`) |
| `site/data/math.js` | `MATH_UNITS` + `LESSONS` (Math 6, periods 1 & 4) |
| `site/data/social-studies.js` | `SS_UNITS` + `READINGS` (Social Studies, periods 3 & 5, TCI History Alive) |
| `site/data/intervention.js` | `PROJECTS` (Intervention Math, periods 6 & 7, project-based) |
| `site/i18n/strings.js` | Every word on the page, `en` and `es` |
| `site/themes/themes.js` | Monthly pastel palettes + sticker choices |
| `site/calendars/`, `site/doodles/` | Month calendar art and sticker PNGs |
| `site/css/style.css` | All styles |
| `site/js/app.js` | Page code (reads the globals above) |
| `site/sw.js` | Offline helper: pages opened once still open on slow/no Wi‑Fi (Drive files still need internet) |

Files loaded by `index.html` end in `?v=dev`; the publish workflow swaps it for the commit id so students get fresh files. Keep `?v=dev` on any new CSS/JS file.

레슨 주소는 #과목반-u유닛-l레슨번호 (`#math1-u5-l2`; unit project `-p`; Reading `#ss3-u3-r14`). 반 없는 `#math-u5-l2`는 QR/Canvas용. 주소 형식은 바꾸지 말 것 (종이 숙제의 QR이 이 주소를 씀).

Adding a lesson should only ever mean editing a data file. Each data file's comment explains the fields.

Private details (school email etc.) live in `CLAUDE.local.md`, which is git-ignored and never pushed.

## Content rules
- Add lessons/readings/projects **one at a time, only when he asks** for that specific one.
- **Teacher's Slides only after class**, when he says so (leave `slides:''` until then).
- Week numbers keep counting through breaks (school's own way); count from `SCHOOL_START`.
- All materials come from his Google Drive (his personal account, shared "anyone with the link" —
  his choice, so he keeps his materials if he changes schools). Social Studies has its own Drive folder.
  The "Class Hub Planner" sheet only holds links that are not in that Drive folder.
- Drive access rule: **"1 Student" folders, One Pager / Spanish folders and slides** = personal account
  + his school account (editor; address in `CLAUDE.local.md`) + anyone with the link (viewer). **"2 Teacher" folders** = personal
  account + his school account only (never link-shared). Never link-share a unit/lesson folder or a Quiz folder.
- Slides students must fill in themselves (e.g. group project slides): link them with `/copy` instead of
  `/edit` (`https://docs.google.com/presentation/d/FILE_ID/copy`), so a tap makes the student's own copy.
- Drive file names: `Unit N Lesson N - <Title> - Guided Notes (Student)`, `... - Homework (Student)`,
  `... - Slides`, `Unit N Lesson N - One Pager`. Before adding a link, check the file name is a student file.
- Every student item should have a Spanish version over time (`es:{notes, slides, one}` in a lesson).
- Whenever site content changes, set `UPDATED` in `site/data/settings.js` to today's date (`YYYY-MM-DD`).

## Look and accessibility (do not drift)
- Adventure map / field notebook, not cheesy: cream paper, pastel watercolor, bold black marker stickers.
- Monthly theme from the student's own date; font **Justin Hand** (his handwriting, `site/fonts/JustinHand-*.woff2`, Spanish accents added) everywhere, Fredoka/Lexend only as fallback.
- Section order: cover → This Week → 3 steps → folder path + search → folder/lesson trail → More links → footer.
- EN/ES toggle top right; bilingual key words; Worked Example + Video Help.
- Simple, calm sentences an 11-year-old English learner can read alone.
- Big buttons, touch targets ≥ 44px, `prefers-reduced-motion`, dark mode.

## Commands (in `.claude/commands/`)
- `/add-lesson Unit N Lesson N`, `/post-slides Unit N Lesson N`, `/add-reading ...`, `/add-project ...` — one item each, only when he asks.
- `/safety-check` — runs `node tools/safety-check.js` (every data link: https, Drive/Docs/TCI/Canvas/YouTube only, no duplicates).

## Checking a change
Serve the site folder (`cd site && python3 -m http.server`) and screenshot at iPad size (820×1180) in EN and ES,
light and dark. For changes meant to look the same, compare before/after pixels.

## Automations (running now)
| What | Runs where | When | Does |
|---|---|---|---|
| `tools/weekly-email/weekly-email.gs` | his Apps Script project "6th Grade Math This Week" | Sun ~7 PM LA | Fills the "This Week" tab of the Class Hub Planner sheet with next Mon–Fri (day type from the "Breaks" tab), copies last week to "Log", emails him an "Open This Week" link. No email on all-no-school weeks. |
| `tools/pod-archive/pod-archive.gs` | his Apps Script project "6th Grade Math POD Slideshow" | daily ~3 PM LA | Moves POD day slides from the live deck to the archive deck 8 days after their date (with speaker notes = answers, checked), adds "Week N" dividers. |
| Claude scheduled task "Class Hub: read This Week + post slides" | this Claude Code session | Mon 5:47 AM LA | Reads "This Week", schedules a post per lesson day (12:30 minimum/last day, 1:30 early release, else 3:30 PM), puts the Teacher's Slides link in `math.js`, pushes to main, writes "✓ posted" in the Posted column. He pre-approved these slide posts (no per-post OK); every other change still needs his OK. |

There is no POD-problem script: he makes POD slides by hand; the site's POD buttons use "Publish to web" links that update by themselves.
If either `.gs` file changes, send him the whole file to paste over the old one in Apps Script (triggers stay).

## Later (not yet — only when he asks)
Drive folder auto-sync (Apps Script / Drive API), automatic This Week on the site.
