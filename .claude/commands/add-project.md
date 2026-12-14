---
description: Add one Intervention Math project to the class hub (e.g. /add-project Pizza Fractions)
argument-hint: project name
---
Add this Intervention Math project to the class hub: **$ARGUMENTS**

## Steps
1. Ask him for anything missing: the dates (start, end, final due), the steps with their due dates,
   and the student project files (Drive / Docs). Write titles, descriptions and step names in English **and** Spanish,
   in simple sentences an 11-year-old English learner can read.
2. In `site/data/intervention.js`, add one block to `PROJECTS` following the example in that file's comment.
   Use `periods:[6]` or `[7]` only if he says it is for one period.
3. Slides students must fill in themselves: link with `/copy`, not `/edit`.
4. Last step: in `site/data/settings.js`, set `UPDATED` to today's date (`YYYY-MM-DD`).

## Rules that always apply (from CLAUDE.md)
- Do **only** the one item named in the command. If none is named, ask which one — do not guess, do not add others "while you are at it".
- **Never** link a Quiz, Test, Assessment, Answer Key, Teacher file, Lesson Plan, or anything in a "2 Teacher" folder — not even in a comment.
- Never put student names, photos, grades or trackers anywhere in the repo.
- Every link must be `https://` and a Google Drive / Docs (or TCI) link. Check in Drive that the file name is a **student** file and that it is shared "anyone with the link" (viewer); if it is not, tell him and stop.
- Talk to Mr. Jeong in **Korean**, short and plain.

## Finish the same way every time
1. Run `node tools/safety-check.js` — it must say "No problems found".
2. Serve `site/` (`cd site && python3 -m http.server`) and screenshot the changed page at 820×1180 in EN and ES; show him.
3. Commit to the working branch and push. **Do not merge into `main`** until he says OK.
