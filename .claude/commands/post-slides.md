---
description: Post a Math lesson's Teacher's Slides after class (e.g. /post-slides Unit 5 Lesson 2)
argument-hint: Unit N Lesson N
---
Post the Teacher's Slides for: **$ARGUMENTS**

## Steps
1. Only do this when he says the class has happened — slides are **never** posted before class.
2. In Drive find `Unit N Lesson N - <Title> - Slides` (a Google Slides file). Make sure it is the student-facing
   deck, not a teacher copy or answer version.
3. In `site/data/math.js`, set that lesson's `slides:` to `https://docs.google.com/presentation/d/FILE_ID/edit`.
   If students must fill the slides in themselves (e.g. group project slides), use `/copy` instead of `/edit`.
4. The lesson must already be on the site; if it is not, tell him and suggest /add-lesson first.
5. **Date and homework due date:**
   - If the lesson's `date` is `''`, set it to today (`YYYY-MM-DD`, the day the class happened). Leave a date that is already there.
   - Ask him (in Korean) when the homework is due. Put his answer in `due` (`YYYY-MM-DD`).
     If he does not know, leave `due:''`. Never guess a due date.
6. Last step: in `site/data/settings.js`, set `UPDATED` to today's date (`YYYY-MM-DD`).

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
