# Tools and automations

Nothing in this folder is on the site.

## Automations (running now)
| What | When (LA time) | Does |
|---|---|---|
| `tools/weekly-email/` (his Apps Script) | Sun ~7 PM | Fills "This Week" in the planner sheet, logs last week, emails him a link. Silent on no-school weeks. |
| `tools/pod-archive/` (his Apps Script) | daily ~3 PM | Moves each POD slide to the archive deck 8 days after its date. |
| Scheduled task "Class Hub: read This Week + post slides" | Mon 5:47 AM | Posts each day's slides and Class Log entry after class, pushes to `main`, writes "✓ posted" in the sheet. |

He makes POD slides by hand. If a `.gs` file changes, send him the whole file to paste into Apps Script.
