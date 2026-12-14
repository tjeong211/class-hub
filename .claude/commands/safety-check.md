---
description: Check every link in site/data for https, allowed hosts (Drive/Docs/TCI) and duplicates
---
Run the class hub safety check and report the result to Mr. Jeong.

1. From the repo root run: `node tools/safety-check.js`
2. Reply in **Korean**, short and plain:
   - If it says "No problems found": say so in one line, with how many links were checked.
   - If it lists problems: show each one as a list item — which lesson/reading/project it is
     (turn `LESSONS[7].links.slides` into e.g. "Unit 5 Lesson 1 – Teacher's Slides" by reading the data file),
     what is wrong (not https / not a Drive·Docs·TCI link / same link used twice), and the link.
3. Do **not** fix anything yourself. Ask which problems he wants fixed, then fix only those,
   following CLAUDE.md (show the result and get his OK before merging into `main`).
4. While reading the data, also tell him if you notice a link whose Drive file name has
   Quiz, Test, Assessment, Answer Key, Teacher or Lesson Plan in it — those must never be on the site.
