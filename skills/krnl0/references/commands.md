# krnl command map

`krnl` here means the path from SKILL.md §1 (`~/.krnl0/bin/krnl`, `krnl.cmd` on Windows, plain `krnl` in KRNL0's Terminal). The CLI is the source of truth: `krnl help`, `krnl help <group>`, `krnl help <group> <sub>`. This page is a map of what exists, so you know where to look. Every read takes `--json`. Refs are a full id, a unique id prefix (4+ characters) or an exact name.

## Words KRNL0 uses

- **Plan** — a to-do with a time and length on the Calendar. Every to-do has a task card behind it. `todo add` makes both and prints `(task: <id prefix>…)`; that prefix is a valid ref for `task …` commands, or find the full `taskNodeId` in `todo list --json`.
- **When** — the day (and maybe time) a to-do is for. **Deadline** — the day it is due, apart from its When.
- **Won't do** — dropped on purpose (`todo drop`), not missed.
- **Habit** — something you tick (daily, some weekdays, or N times a week). **Repeating event** (`routine`, also `event`) — happens at its time every week and is never ticked: a class, a shift.
- **Timer** — one for the whole board: *Observe* (a stopwatch that records spans) or *Pomodoro*. A recorded span can be tagged with a plan.
- **Board** — a separate set of windows and cards. **Canvas** — a page of free notes and images on a board.

## Snapshot

```
krnl info --json                 # where am I: board, windows, counts, KRNL0 version
krnl board summary|stats|list [--json]
krnl recap [today]|yesterday|week
```

## To-dos and plans

```
krnl todo list [--done|--archived|--all] [--json]
krnl todo add "<text>" [--tag <label>]                 # prints (task: <prefix>…); quick add also reads "Gym tomorrow 18:00 1h"
krnl todo when <ref> <YYYY-MM-DD|today|tomorrow|mon..sun|off> [HH:MM]
krnl todo deadline <ref> <YYYY-MM-DD|today|tomorrow|mon..sun|off>
krnl todo check <ref> · todo drop <ref> · todo undrop <ref>
krnl todo tag <ref> <tag|auto> · todo tags [list|add "<label>" [--keywords a,b]|color <tag> <colour|auto>] [--json]

krnl task list [--json]
krnl task schedule <ref> --at <YYYY-MM-DDTHH:MM> [--duration <min>]   # put it on the Calendar
krnl task unschedule <ref> · task duration <ref> <min> · task remind <ref> <min|off>
krnl task edit <ref> "<text>" · task note <ref> "<text>" | --clear
krnl task toggle <ref> [--at <YYYY-MM-DDTHH:MM>]       # done / undone (late tick with --at)
krnl task addNext <ref> "<text>" [--duration <min>]    # the next step after it, chained
krnl task chain <ref1> <ref2> [...]                    # show an order between existing plans
krnl task subtask <parent> "<text>" · task archive <ref> · task delete <ref>
```

## Calendar and repeating events

```
krnl cal show [--from YYYY-MM-DD] [--to YYYY-MM-DD] [--json]   # plans, events, habits with a time
krnl cal search <words> [--json] · cal view <day|week|month|year> [--date D]
krnl cal direction [columns|rows]     # 0.22+: days side by side, or under each other
krnl cal layers [sleep|stages|week-stages|habits|... on|off]   # what the Calendar shows; sleep 0.22+
krnl event add "<name>" (--days mon,wed | --on YYYY-MM-DD) --at HH:MM --for <min>   # event = routine
krnl event add "<name>" --on <first day> [--to <last day>]   # 0.22.1+: all day, no --at: a holiday, an exam period
krnl event dates <ref> --on <first day> [--to <last day>]    # 0.22.1+: make one all day, or change its days
krnl routine list [--json] · routine skip|unskip|move|end|restart|remind|delete <ref> ...
krnl cal link google                  # connect Google Calendar: opens Google's sign-in; the person signs in and clicks Allow (no setup needed)
krnl cal link ics <address> [--name "Work"] · cal links [--json]
```

Events from the person's Google calendars are never shown to AI tools: `krnl` leaves them out entirely and adds a note. They are only in KRNL0's Calendar window, so when that note appears, ask the person what times they already have taken.

## Habits

```
krnl habit list [--json] · habit show <ref> [--json] · habit streak <ref>
krnl habit add "<name>" · habit done <ref> [--date D] · habit undo <ref> [--date D]
krnl habit schedule <ref> --daily|--weekdays|--weekly --days 1,3,5 [--at HH:MM] [--duration N]   # --days: ISO 1=Mon..7=Sun
krnl habit target <ref> <1-6|off>       # N times a week, any days
krnl habit icon <ref> <icon> · habit icons [words]   # icons: 0.22+, find one by what it is for ("teeth")
krnl habit amount <ref> <n|off> [unit]  # e.g. 8 glasses a day
krnl habit rest <ref> [--on D] [--to D] # away/sick: never breaks a streak
krnl habit archive <ref>                # prefer over remove; keeps history
```

## Timer

```
krnl pomo status
krnl pomo config [--mode observe|pomodoro] [--session N] [--short N] [--long N] [--every N]
krnl pomo start [--label "..."] · pomo pause|resume|break|stop|discard
krnl pomo tag <taskRef|none>            # what the running span is for
krnl task pomo <ref>                    # start the timer on a plan
krnl pomo add --start HH:MM --end HH:MM [--task <ref> | --text "what"]   # record time after the fact
krnl pomo segments [--date D] [--json]
```

## Analytics (0.21+)

```
krnl analytics brief [--range N | --from D --to D] [--compare] [--json]   # start here
krnl analytics days|sessions|tasks|habits|tags|patterns [--range N] [--json|--csv]
krnl analytics series --by day|hour|span [--sources focus,breaks,tasks,plans,habits,events] [--fields a,b] [--csv]
krnl analytics timeline --date D
krnl analytics explain [metric|join|sources|hypotheses]   # what a number means; never guess
krnl time report --month YYYY-MM [--by task|tag|day] [--json]
```

A `--json` read is one object: `range`, `data`, `units`, `notes`, `more` (next commands), `truncated`.

## Health and study coach (0.21+, consent first)

See [health-and-coach.md](health-and-coach.md) before running any of these.

```
krnl health brief [--range N] [--json] · health days|sessions|tags|insights|nights [--range N] [--json]
krnl health day [today|yesterday|YYYY-MM-DD] · health session <id> · health now · health status
krnl health explain [load|baseline|drift|readiness|...]
krnl coach brief [--json] · coach [now] · coach list · coach why <id> · coach explain [topic]
krnl health setup [--find | --client <file> | --prompt] · health setup ai <step> [--agent N] [--note T] · health connect own   # connecting: see setup-google-health.md
```

## The canvas: cards, frames, steps (0.22+)

See [canvas.md](canvas.md) before using these.

```
krnl arrange show [--positions] [--json]       # the board in words; --positions adds x, y, width, height
krnl arrange picture [--frame <frame>]         # draws the board as an image and prints where it is: open it
krnl arrange plan '<json>' | --file <path> | - [--dry]    # topics, steps, events, habits in one go
krnl arrange put <ref>... --frame <frame> | --out         # existing cards into a frame, or out of theirs
krnl arrange tidy [<frame>...] [--all] [--topics] [--dry] # lays out again; moves cards, so ask first
krnl arrange check                             # layout problems, each with its fix (exit 1 = found some)
krnl task add "<text>" --frame "<frame>"       # one more task in a frame that exists
```

## Boards, canvases and free content

```
krnl board list|new|switch|rename [--json]
krnl canvas list|add|switch|rename [--json]
krnl text add [--text "..."] [--near <ref>] [--sticky] · text set <id> --text "..."
krnl frame add [--label "..."] [--near <ref>] · frame fit <ref>
krnl frame tint <ref> <colour|neutral>         # spine, cyan, rust, plum; 0.22+ also acid, moss, teal, lilac, rose, amber
krnl text format <id> [--words "..."] [--bold on|off] [--color <id>|none] [--size N] ...   # 0.22+
krnl image add <absolute-path> [--near <ref>]
```

## Pointing at things

```
krnl show "<plan name>" [--note "<short line>"]   # rings it in the window, moves the view to it
krnl show calendar|todo|pomo|habits|analytics · show today|tomorrow|YYYY-MM-DD · show clear
```

## Window and app

```
krnl window list|show|hide <name> · krnl theme show · krnl settings show [--json]
krnl app ai-tools                     # report Settings › AI tools; switching it is the person's choice
krnl update status|check [--json]     # `krnl update skill` gets the newest of this skill (0.22.1+)
                                      # never run `update install` unless asked: it restarts the app and this terminal
krnl tour list · tour start <id>       # guided tutorials
```

## Needs the window open (exit 2 otherwise)

`habit pin|unpin`, `log tail|stats`, `viewport pan|zoom`, `undo`, `redo`, `theme set`. Reads work either way.
