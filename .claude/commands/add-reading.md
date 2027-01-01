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

## Always
Follow CLAUDE.md: "Never on the site", "Content rules" and "Finish every change the same way".
Do only the one item named in the command. If none is named, ask which one.
