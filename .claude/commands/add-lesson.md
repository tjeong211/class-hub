---
description: Add one Math lesson to the class hub (e.g. /add-lesson Unit 5 Lesson 6)
argument-hint: Unit N Lesson N
---
Add this Math lesson to the class hub: **$ARGUMENTS**

## Steps
1. In his Drive (Math folder), find the lesson's **student** files:
   `Unit N Lesson N - <Title> - Guided Notes (Student)`, `... - Homework (Student)`, `Unit N Lesson N - One Pager`.
2. In `site/data/math.js`, add one block to `LESSONS` after the last lesson of that unit (copy the block above it):
   `unit`, `n`, `title` (English + Spanish), `words` (4–5 key words as ['English','Spanish']),
   `links` (notes, one, hw as `https://drive.google.com/file/d/FILE_ID/view`), `added` = today.
   - `slides:''` (added after class with /post-slides).
   - **Ask him** (in Korean) for the lesson `date` (the class day) and the homework `due` date (`YYYY-MM-DD`).
     If he does not know one, leave it `''`.
   - If a Spanish version exists in the unit's "Unit N - Spanish (Español)" folder, add `es:{notes, one}`.
3. A new unit also needs one line in `MATH_UNITS` (English + Spanish name).
4. **Video Help** (he asked for this on every new lesson): find one short official **Khan Academy** video on YouTube
   that matches the lesson's skill (search `https://www.youtube.com/results?search_query=khan+academy+<topic>`).
   Check it with `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=ID&format=json`:
   `author_name` must be exactly "Khan Academy". Add `help:{video:'https://www.youtube.com/watch?v=ID'}`.
   English only (he does not want Spanish videos). Show him the title and link with the screenshots.
5. **Unit review page** (he asked for this on every unit): in `MATH_UNITS`, in that unit's `review`
   (create `review:{words:[], tips:[]}` for a new unit):
   - `tips`: add one entry for this lesson — `{n, f:{en,es}, s:{en,es}}`. `f` = the formula or a short worked
     example, `s` = the strategy. Take both from the lesson's **One Pager** (KEY IDEA / steps). Keep the meaning
     the same; only make it shorter and simpler. Keep `f` on one line if it is written vertically on the page.
   - `words`: the unit keeps only the **5–7 most important** key words (each needs a `MATH_WORDS` entry).
     Suggest changes to the list to him; do not drop a word without saying so.
   - Show him the review page (`#math1-uN-rv`) with the screenshots and get his OK on the wording.
6. Last step: in `site/data/settings.js`, set `UPDATED` to today's date (`YYYY-MM-DD`).

## Always
Follow CLAUDE.md: "Never on the site", "Content rules" and "Finish every change the same way".
Do only the one item named in the command. If none is named, ask which one.
