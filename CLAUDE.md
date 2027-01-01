# 6th Grade Class Hub: rules for Claude

Mr. Jeong's (Justin's) class hub for 6th graders at Bunche Middle School (Compton USD). A plain static site, no build step, served by GitHub Pages. Students open it on their own iPads with no login.

## Talking with Mr. Jeong
- Reply in **Korean**, short and plain. He is new to programming. Code, comments and copy-paste prompts can be English.
- Do only what was asked, in small steps. Show the result (screenshots for anything visual).
- **Get his OK before anything goes to `main`** (= what students see). One exception: slide posts and Class Log entries from the Monday scheduled task, which he approved in advance.

## Never on the site, in the data files or in this repo
- Quiz, test or assessment links. Quizzes are paper-only; their names may appear, a link never.
- Answer keys, lesson plans, files named Teacher, anything from a "2 Teacher" folder. ("Teacher's Slides" are the student-facing deck and are fine after class.)
- Student names, photos, grades, trackers, or any file with student information.
- Google file IDs of the POD decks, sheets or archive files. Student links go only in `site/data/`. Apps Script reads its IDs from Script Properties.
- His school email and other private details. They live in `CLAUDE.local.md`, which is git-ignored; if that file is missing (a fresh clone), ask him.

## What the site is
- A **resource hub only**: Guided Notes, Teacher's Slides, One Pager, Homework; Social Studies reading how-to cards (TCI opens only inside ClassLink, so no TCI link) + Reading Check PDFs; Intervention Math projects.
- No submissions (homework is paper, in class) and no messaging (questions go to Canvas Inbox).
- No quick-link buttons on the home page. The only outside button is **Ask Mr. Jeong**. The folded "More links" box holds only **Open ClassLink**.

## Files
GitHub Pages publishes only `site/`. Adding content should only ever mean editing a data file; each data file's comment explains its fields.

| Path | What it holds |
|---|---|
| `site/data/settings.js` | Feature switches, class folders, dates, This Week (`WEEK`), `UPDATED` |
| `site/data/math.js` | `MATH_UNITS` + `LESSONS` (periods 1 & 4) |
| `site/data/social-studies.js` | `SS_UNITS` + `READINGS` (periods 3 & 5, TCI History Alive) |
| `site/data/intervention.js` | `PROJECTS` (periods 6 & 7) |
| `site/i18n/strings.js` | Every word on the page, `en` and `es` |
| `site/themes/themes.js`, `site/calendars/`, `site/doodles/` | Monthly palettes and art |
| `site/index.html`, `site/css/style.css`, `site/js/app.js`, `site/sw.js` | Markup, styles, code, offline helper |
| `tools/` | Apps Script projects, QR maker, `safety-check.js` (never on the site) |

- Keep `?v=dev` on every CSS/JS file that `index.html` loads; publishing swaps it for the commit id.
- **Never change the address format**: `#math1-u5-l2` (class, unit, lesson), `-p` for a unit project, `#ss3-u3-r14` for a reading, `#math-u5-l2` without a class for QR codes and Canvas. Printed homework uses these.

## Content rules
- Add lessons, readings and projects **one at a time, only the one he asks for**.
- **Teacher's Slides only after class.** Leave `slides:''` until then.
- Never guess a date. Ask him, or leave it `''`.
- Before adding a link, check in Drive that it is a student file and is shared "anyone with the link" (viewer). If not, tell him and stop. `tools/safety-check.js` lists the allowed sites.
- Slides students fill in themselves are linked with `/copy`, not `/edit`.
- Every student item should get a Spanish version over time (`es:{notes, slides, one}`).
- Week numbers count from `SCHOOL_START` and keep counting through breaks.
- Whenever site content changes, set `UPDATED` in `settings.js` to today (`YYYY-MM-DD`).

## Google Drive
- All materials are in his personal Drive, his choice so he keeps them if he changes schools. Social Studies has its own folder. The "Class Hub Planner" sheet holds only links that are not in Drive, and This Week.
- Sharing: **"1 Student", One Pager and Spanish folders, and slides** = his two accounts + anyone with the link (viewer). **"2 Teacher" folders** = his two accounts only. Never link-share a unit, lesson or Quiz folder.
- Names: `Unit N Lesson N - <Title> - Guided Notes (Student)`, `... - Homework (Student)`, `... - Slides`, `Unit N Lesson N - One Pager`.

## Look and accessibility (do not drift)
- Adventure map / field notebook, not cheesy: cream paper, pastel watercolor, bold black marker stickers, a theme for each month.
- Font: **Justin Hand** (his handwriting) everywhere; Fredoka/Lexend only as fallback.
- Section order: cover → This Week → 3 steps → folder path + search → folder/lesson trail → More links → footer.
- EN/ES toggle top right, bilingual key words, Worked Example + Video Help.
- Sentences an 11-year-old English learner can read alone. Touch targets ≥ 44px, reduced motion, dark mode.

## Finish every change the same way
1. `node tools/safety-check.js` must say "No problems found".
2. Serve it (`cd site && python3 -m http.server`) and screenshot at 820×1180 in EN and ES, light and dark.
3. Commit to the working branch, push it, show him, and wait for his OK before `main`.

## Automations (running now)
| What | When (LA time) | Does |
|---|---|---|
| `tools/weekly-email/` (his Apps Script) | Sun ~7 PM | Fills "This Week" in the planner sheet, logs last week, emails him a link. Silent on no-school weeks. |
| `tools/pod-archive/` (his Apps Script) | daily ~3 PM | Moves each POD slide to the archive deck 8 days after its date. |
| Scheduled task "Class Hub: read This Week + post slides" | Mon 5:47 AM | Posts each day's slides and Class Log entry after class, pushes to `main`, writes "✓ posted" in the sheet. |

He makes POD slides by hand. If a `.gs` file changes, send him the whole file to paste into Apps Script.
