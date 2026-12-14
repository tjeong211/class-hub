---
description: Add one Social Studies reading (TCI lesson + Reading Check) to the class hub (e.g. /add-reading Unit 3 Reading 15)
argument-hint: Unit N Reading N
---
Add this Social Studies reading to the class hub: **$ARGUMENTS**

## Steps
1. No TCI link: TCI opens only inside the ClassLink app, so the page shows a how-to card (ClassLink → TCI → Lesson `n`). Make sure `n` is the TCI lesson number.
2. In his **Social Studies** Drive folder find the student **Reading Check** PDF for that reading.
3. In `site/data/social-studies.js`, add one block to `READINGS` (copy the block above it):
   `unit`, `n`, `title` (English + Spanish), `check`, `words` (optional), `added` = today;
   `date` / `due` stay `''` unless he gave them.
4. A new unit also needs one line in `SS_UNITS`.
5. Key word definitions go in `SS_WORDS`: use the TCI textbook definitions (fix only typos) and show them to him for OK before adding.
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
