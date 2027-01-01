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

## Always
Follow CLAUDE.md: "Never on the site", "Content rules" and "Finish every change the same way".
Do only the one item named in the command. If none is named, ask which one.
