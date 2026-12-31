---
name: krnl0
description: Plan days, weeks and projects in KRNL0, the infinite-canvas planner, through its krnl command line. Reads the person's plans, calendar, to-dos, habits, timer sessions, analytics and (with their consent) health and study-coach data, combines them with the project you are working in, and makes the changes in the open app. Use when the user mentions KRNL0 or krnl, or asks to plan their day or week around a project, turn a project into a to-do list or schedule, lay out a semester, exam phase or project on the canvas, tidy up the canvas, order it by date as a timeline (`/krnl0 timeline`), review their week, asks about their focus time, habits or study load, or wants their Fitbit connected to KRNL0 through Google Health.
license: MIT
compatibility: Needs the KRNL0 desktop app, 0.21 or newer, open, with Settings › AI tools on (the default), and an agent that can run shell commands. No Node install needed; KRNL0 ships its own krnl.
metadata:
  homepage: https://krnl0.com
---

# KRNL0

KRNL0 is a desktop planner on an infinite canvas. Its windows are the To-do list, the Calendar, Habits, the Timer (a stopwatch or Pomodoro), the Clock, Analytics and Health (heart rate and sleep beside study sessions, with a study coach). Free notes, images and drawings sit around them. Everything the app can do, its `krnl` command can do, and every change shows up in the open window at once.

You drive KRNL0 only through `krnl`. This skill tells you how to connect, what to read, and how to plan with the person.

## 1. Connect first

KRNL0 puts a stable `krnl` in the person's home folder. It is not on PATH, so call it by its path:

| Where you run | `krnl` is |
|---|---|
| macOS, Linux | `~/.krnl0/bin/krnl` |
| Windows, bash (Git Bash) | `~/.krnl0/bin/krnl.cmd` |
| Windows, PowerShell | `& "$env:USERPROFILE\.krnl0\bin\krnl.cmd"` |
| Inside KRNL0's own Terminal window | `krnl` |

Every `krnl …` in this skill means that path. Run this before anything else:

```bash
~/.krnl0/bin/krnl info --json      # Windows: ~/.krnl0/bin/krnl.cmd info --json
```

| What you see | What it means | What to do |
|---|---|---|
| A JSON snapshot of the board | Connected | Go on. Its `version` field is KRNL0's version. Below 0.21, `analytics brief`, `health` and `coach` are missing; below 0.22, `arrange` is missing: suggest updating KRNL0. |
| `KRNL0 is not reachable. Open the KRNL0 app (Settings › AI tools must be on)` | KRNL0 is closed, or its AI tools switch is off | Ask the person to open KRNL0, and to turn on Settings › AI tools if they want you to use it. Don't turn it on yourself. |
| No such file at `~/.krnl0/bin` | KRNL0 0.21+ has not run on this computer yet (or isn't installed) | Ask them to install or update KRNL0 from https://krnl0.com and open it once. |
| `cannot connect to KRNL0 app` / `closed the connection` | KRNL0 quit or restarted mid-command | Ask them to open KRNL0, then try again. |

`krnl whoami` says how you are connected (`via : AI tools connection (~/.krnl0)` and `auth : ✓` when it works). `node scripts/check.mjs` (in this skill's folder) prints the same diagnosis in one line. If the person keeps AI tools off, they can still use you from KRNL0's Terminal window: [references/connecting.md](references/connecting.md).

## 2. Rules

1. **Only `krnl`.** Never open, copy, parse or write `board.json`, its backups, the time log, the health files or `~/.krnl0/connection.json` (it holds a key; `krnl` reads it itself), even read-only. KRNL0 keeps some data (Google Calendar events, health without consent) away from AI tools on purpose; `krnl` is where that is enforced. The one file you may open is the image `krnl arrange picture` names.
2. **Read before you act; never invent ids.** List with `--json`, then use the ids it returned. A ref can be a full id, a unique id prefix of 4+ characters, or an exact name.
3. **Ask before big changes.** For a plan of several items, show the plan as a short list (time, length, name) and wait for a yes. A single clear request ("add a to-do to call Sam") you just do.
4. **Ask the CLI, don't guess.** `krnl help`, `krnl help <group>`, `krnl help <group> <sub>`. Every read takes `--json`.
5. **Exit codes:** 0 done · 1 error (read the message) · 2 the KRNL0 window must be open · 3 needs the person's OK (health). Do not loop on 2 or 3; tell the person.
6. **Say you are an assistant.** Claude Code identifies itself. Any other agent: set `KRNL0_ASSISTANT=1` on every `krnl` call (bash: `KRNL0_ASSISTANT=1 krnl …`; PowerShell: `$env:KRNL0_ASSISTANT='1'; krnl …`), so KRNL0 applies its consent rules to you.
7. **Health is consent-only.** Read health or coach data only when the question needs it. On exit 3, ask the person in one sentence and let them answer in KRNL0. Never run `krnl health assistant allow` yourself, never ask for per-minute data, never give medical advice. See [references/health-and-coach.md](references/health-and-coach.md).
8. **Patterns are hypotheses.** Give n, say when it could be chance, never claim a cause, offer a small test.
9. **Dates are local:** days `YYYY-MM-DD`, times `YYYY-MM-DDTHH:MM`. Check today's date with `date` before planning.

## 3. What KRNL0 has

| The person says | Group | Start with |
|---|---|---|
| to-do, task, plan, "put it on my calendar" | `todo`, `task` | `krnl todo list --json` |
| calendar, "what's on Thursday" | `cal`, `routine` (repeating events) | `krnl cal show --from D --to D --json` |
| habit, streak, "every morning" | `habit` | `krnl habit list --json` |
| timer, focus session, Pomodoro | `pomo` | `krnl pomo status` |
| how did my week go, focus time | `analytics`, `recap`, `time` | `krnl analytics brief --json` |
| heart rate, sleep, "too tired to study" | `health` | `krnl health brief --json` |
| study coach, "what should I change" | `coach` | `krnl coach brief --json` |
| "set up my semester", "put this project on the board", "clean up my canvas" | `arrange` (0.22+) | `krnl arrange show` |
| `timeline`, "order my canvas by date" (0.22.1+) | `arrange` + `scripts/timeline.mjs` | [references/timeline.md](references/timeline.md) |
| boards, canvases, notes, frames | `board`, `canvas`, `text`, `frame` | `krnl board list --json` |
| "show me where" | `show` | `krnl show "<plan name>"` |

Full command map: [references/commands.md](references/commands.md).

### What to make of what

Read [references/canvas.md](references/canvas.md) before you add more than one thing: it says which is a task, an event, an all-day event or a habit, and how to draw a plan. In short: they can finish it and it is missed if they don't: a task, with its last day as the deadline. It comes anyway: an event, all day when it has no clock time (holidays, an exam period). Never put a made-up time or a date range into a name, and never leave KRNL0 for another calendar.

## 4. Workflows

Read [references/workflows.md](references/workflows.md) for the step-by-step versions:

- **Plan my day around this project:** read the day (calendar, open to-dos, habits with a time), read the project, propose time blocks in the free gaps, then create them.
- **Make a to-do list for this project:** turn the project's real open work into to-dos, tagged, with lengths and deadlines.
- **Plan this project over the next weeks:** milestones as dated plans, chained in order.
- **Lay things out on the canvas (0.22+):** topics as frames, steps in order, events, habits. You say what things mean, KRNL0 places them; then look at the picture. See [references/canvas.md](references/canvas.md).
- **Timeline (`/krnl0 timeline`):** frames per category on one date axis, urgent ones red, wires left to right, a sticky note where needed. Do it straight away. See [references/timeline.md](references/timeline.md).
- **Review my week:** `analytics brief`, `recap week`, missed plans, one suggestion.
- **Health brief:** only with consent; turn it into a plan change.
- **Set up Google Health (Fitbit):** Google's Personal mode (no domain, no publishing), one step at a time or clicked through with their OK; report each step with `krnl health setup ai <step>` so KRNL0 shows your progress; they sign in, type codes and allow. See [references/setup-google-health.md](references/setup-google-health.md).

## 5. Reading the project

When the person says "this project", it is the folder you are working in. Get its real open work, not guesses: the README and any roadmap or TODO file, open issues (`gh issue list` if the GitHub CLI is set up), `TODO`/`FIXME` comments, the branch and recent commits, failing tests. Name each plan as a concrete step a person can finish ("Fix login redirect loop", not "Work on auth"). Estimate lengths honestly and say they are estimates.

After making changes, confirm in one or two sentences what changed and where (`krnl show "<plan name>"` highlights it in the window).
