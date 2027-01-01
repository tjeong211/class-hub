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

## Always
Follow CLAUDE.md: "Never on the site", "Content rules" and "Finish every change the same way".
Do only the one item named in the command. If none is named, ask which one.
