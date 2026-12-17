# Workflows

Each workflow is: read → propose → (yes) → change → confirm. Keep the proposal short: a list of time, length and name. Before any of them, connect (SKILL.md §1) and check today's date with `date`. `krnl` below means the path from SKILL.md §1 (for example `~/.krnl0/bin/krnl`).

## Plan my day around this project

"Plan my day around this project", "give me a schedule for today", "fit the release work into tomorrow".

1. **Read the day.**
   ```bash
   krnl info --json
   krnl cal show --from <day> --to <day> --json   # plans, repeating events, habits with a time
   krnl todo list --json                          # open to-dos, their When and Deadline
   krnl habit list --json                         # habits due today
   krnl pomo status                               # is a session running
   ```
   If the read notes that Google calendar events were left out, you can't see them: ask the person which hours they already have taken.
2. **Read the project** (SKILL.md §5): the next concrete steps, each with an honest length.
3. **Find the free gaps** between existing plans and events, inside the person's working hours. Ask for their hours if you don't know them; don't assume 9–17. Leave breaks: no block longer than about 90 minutes without one, and keep the habits that have a time where they are.
4. **Propose**, for example:
   ```
   09:30–11:00  Fix login redirect loop (#142)
   11:15–12:00  Write tests for the session store
   14:00–15:30  Review open PRs
   Also open from before: "Reply to Sam" (due today) — keep it at 13:30?
   ```
   Put existing open to-dos that are due first. Don't move plans the person already placed unless they agree.
5. **Create**, after a yes:
   ```bash
   krnl todo add "Fix login redirect loop (#142)" --tag <project-tag>   # prints (task: 3f9c2a1b-7d4e…)
   krnl task schedule 3f9c2a1b-7d4e --at 2026-03-02T09:30 --duration 90
   ```
   The printed prefix (without the `…`) is a valid ref. If unsure, `krnl todo list --json` has each item's `taskNodeId`.
   One `todo add` + `task schedule` per block. Use `todo when <ref> today` for things with no fixed time.
6. **Confirm** in one or two sentences and `krnl show "<first plan>"`.

## Make a to-do list for this project

"Make me a to-do list for this project", "put the open issues into KRNL0".

1. `krnl todo list --all --json` and `krnl todo tags list --json`, so you don't add duplicates and can reuse a tag. If there is no tag for the project, add one: `krnl todo tags add "<project name>" --keywords <a,b>`.
2. From the project, collect real open work: issues, TODO/FIXME comments, roadmap items, failing tests. Merge near-duplicates. Each item is one finishable step.
3. Propose the list, grouped and in a sensible order, with a length per item and any deadline you found (a milestone date, a release date).
4. After a yes, for each item:
   ```bash
   krnl todo add "<step>" --tag "<project tag>"
   krnl task duration <task-prefix> <minutes>    # if you know a length
   krnl todo deadline <todo-ref> <YYYY-MM-DD>    # if it has a due date
   ```
   Do not give items a time unless asked; they stay in the To-do list until the person plans them.
5. Confirm with the count and the tag: "Added 9 to-dos under 'website'; 2 have deadlines this week."

## Plan this project over the next weeks

"Plan this project until the deadline", "spread the launch work over two weeks".

1. Read the range: `krnl cal show --from <start> --to <end> --json`, `krnl routine list --json`, `krnl todo list --json`. If KRNL0 0.21+: `krnl analytics brief --range 28 --json` shows how many focus hours a typical day really holds. Plan to that, not to an ideal.
2. Break the project into milestones, and milestones into steps of 30–120 minutes.
3. Propose a week-by-week outline first (milestone per week, hours per day). Only after a yes, place the first week's blocks on the Calendar, and keep the rest as to-dos with a When or a Deadline. A plan that fills every day weeks ahead goes stale; say so.
4. Create with `todo add` + `task schedule` (placed blocks) or `todo when <ref> <day>` (a day, no time). For a strict order use `krnl task chain <first> <second> ...`.
5. Confirm, and offer to plan the next week when it comes.

## Lay it out on the canvas (0.22+)

"Set up my semester", "put this project on the board", "group these", "clean up my canvas". Follow [canvas.md](canvas.md): look with `krnl arrange show`, hand everything over in one `krnl arrange plan`, then `krnl arrange check` and look at `krnl arrange picture`.

## Review my week

"How did my week go?", "what did I get done?", "weekly review".

1. ```bash
   krnl recap week
   krnl analytics brief --range 7 --compare --json   # 0.21+; else: krnl analytics summary --range 7 --json
   krnl todo list --json                             # still open, overdue
   krnl habit list --json
   ```
2. Answer with: focus time (and against last week), plans done vs planned, habits kept, what slipped. Give numbers, not adjectives. Use `krnl analytics explain <metric>` if unsure what a number means.
3. Offer at most one or two changes for next week, said as a small test ("try two shorter blocks instead of one long one on Mondays"), and make them only after a yes.
4. For overdue plans, ask per item: move it, keep it open, or Won't do (`krnl todo drop <ref>`).

## Health brief (consent first)

"I slept badly, should I do the hard stuff today?", "which subject is hardest on me?", "how long should my sessions be?".

Read [health-and-coach.md](health-and-coach.md) first. In short:

1. `krnl health brief --json`. On exit 3, ask the person once and wait; never allow it yourself.
2. Answer in plain words with numbers and their n; no diagnosis.
3. Turn it into a plan: move the heavy work to their best hours, shorten sessions, add a break. Offer the change, make it after a yes.

## Set up Google Health (Fitbit)

"Connect my Fitbit", "set up health". Follow [setup-google-health.md](setup-google-health.md): Google's Personal mode makes the key with no domain or publishing. 2-Step Verification, the Personal mode page and the API are browser steps you give one at a time (or click through with their OK, if you have a browser or screen tool); report each with `krnl health setup ai <step>`; then `krnl health setup --find` and `krnl health connect own`. They sign in, type codes and press Allow themselves; you never open the key file.

## Small requests

Just do these, then confirm in one line:

| Request | Command |
|---|---|
| "Add a to-do to call Sam" | `krnl todo add "Call Sam"` |
| "Put gym tomorrow at 6 for an hour" | `krnl todo add "Gym tomorrow 18:00 1h"` |
| "I did my reading today" | `krnl habit done reading` |
| "Start a 25 minute session on the report" | `krnl pomo config --mode pomodoro --session 25`, then `krnl task pomo <report-ref>` |
| "Mark the login fix done" | `krnl task list --json` → `krnl task toggle <ref>` |
| "I have class Mon and Wed 10–11:30" | `krnl routine add "Class" --days mon,wed --at 10:00 --for 90` |
| "Add chapter 5 to statistics" (0.22+) | `krnl arrange show`, then `krnl task add "Read chapter 5" --frame "Statistics"` |
| "Where is that plan?" | `krnl show "<plan name>"` |
| "Connect my Google Calendar" | `krnl cal link google`: Google's sign-in opens and the person signs in and clicks Allow themselves. Its events then show in KRNL0 but are never passed to you. |
