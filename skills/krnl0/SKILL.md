---
name: krnl0
description: Plan days, weeks and projects in KRNL0, the infinite-canvas planner, through its krnl command line. Reads the person's plans, calendar, to-dos, habits, timer sessions, analytics and (with their consent) health and study-coach data, combines them with the project you are working in, and makes the changes in the open app. Use when the user mentions KRNL0 or krnl, or asks to plan their day or week around a project, turn a project into a to-do list or schedule, review their week, asks about their focus time, habits or study load, or wants their Fitbit connected to KRNL0 through Google Health.
license: MIT
compatibility: Needs the KRNL0 desktop app (0.21 or newer for analytics brief, health and coach) and an agent that can run shell commands. krnl reaches the app only from a terminal KRNL0 started (its Terminal window).
metadata:
  homepage: https://krnl0.com
---

# KRNL0

KRNL0 is a desktop planner on an infinite canvas. Its windows are the To-do list, the Calendar, Habits, the Timer (a stopwatch or Pomodoro), the Clock, Analytics and Health (heart rate and sleep beside study sessions, with a study coach). Free notes, images and drawings sit around them. Everything the app can do, its `krnl` command can do, and every change shows up in the open window at once.

You drive KRNL0 only through `krnl`. This skill tells you how to connect, what to read, and how to plan with the person.

## 1. Connect first

Run this before anything else:

```bash
krnl info --json
```

| What you see | What it means | What to do |
|---|---|---|
| A JSON snapshot of the board | Connected | Go on. Its `version` field is KRNL0's version (not `krnl version`, which can say 0.0.0). Below 0.21, `analytics brief`, `health` and `coach` are missing: suggest `krnl update check`. |
| `krnl: command not found`, or `KRNL0_RPC_SOCKET or KRNL0_RPC_TOKEN not set` | You are not running inside KRNL0's Terminal | Stop and tell the person how to start you there ([references/connecting.md](references/connecting.md)). Do not look for another way in. |
| `cannot connect to KRNL0 app` / `closed the connection` | KRNL0 was quit or restarted | Ask them to open KRNL0 and start you again from its Terminal. |

`node scripts/check.mjs` (in this skill's folder) prints the same diagnosis in one line, and says whether KRNL0 is installed and running.

## 2. Rules

1. **Only `krnl`.** Never open, copy, parse or write `board.json`, its backups, the time log or the health files, even read-only. KRNL0 keeps some data (Google Calendar events, health without consent) away from AI tools on purpose; `krnl` is where that is enforced.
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
| boards, canvases, notes, frames | `board`, `canvas`, `text`, `frame` | `krnl board list --json` |
| "show me where" | `show` | `krnl show "<plan name>"` |

Full command map: [references/commands.md](references/commands.md).

## 4. Workflows

Read [references/workflows.md](references/workflows.md) for the step-by-step versions:

- **Plan my day around this project:** read the day (calendar, open to-dos, habits with a time), read the project, propose time blocks in the free gaps, then create them.
- **Make a to-do list for this project:** turn the project's real open work into to-dos, tagged, with lengths and deadlines.
- **Plan this project over the next weeks:** milestones as dated plans, chained in order.
- **Review my week:** `analytics brief`, `recap week`, missed plans, one suggestion.
- **Health brief:** only with consent; turn it into a plan change.
- **Set up Google Health (Fitbit):** do what `gcloud` can, walk them through the rest one step at a time; they sign in and allow. See [references/setup-google-health.md](references/setup-google-health.md).

## 5. Reading the project

When the person says "this project", it is the folder you are working in. Get its real open work, not guesses: the README and any roadmap or TODO file, open issues (`gh issue list` if the GitHub CLI is set up), `TODO`/`FIXME` comments, the branch and recent commits, failing tests. Name each plan as a concrete step a person can finish ("Fix login redirect loop", not "Work on auth"). Estimate lengths honestly and say they are estimates.

After making changes, confirm in one or two sentences what changed and where (`krnl show "<plan name>"` highlights it in the window).
