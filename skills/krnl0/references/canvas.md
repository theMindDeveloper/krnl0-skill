# Things on the canvas (KRNL0 0.22+)

Use this when more than one thing goes on the canvas, or the person talks about how it looks: "set up my semester", "put this project on the board", "group these", "clean up my canvas", or a long message with ten things in it. `krnl` means the path from SKILL.md §1. On an older KRNL0 `arrange` is unknown: use to-dos and plans ([workflows.md](workflows.md)) and suggest an update.

**You say what things mean, KRNL0 places them.** What is one topic, what waits for what, what is an event, what is a habit. Never work out positions, and never push cards around one by one.

## Look, plan, check, look

```bash
krnl arrange show             # what is there: frames and what they hold, loose cards, problems
krnl arrange plan '…' --dry   # says what would be made; changes nothing
krnl arrange plan '…'         # after the person's yes
krnl arrange check            # exit 0 = nothing wrong; 1 = problems, each with the command that fixes it
krnl arrange picture          # draws the board and prints a file path: open that image and look
```

- **Look first.** A topic that exists is used again by its exact title; cards that exist are used by `ref`, not made twice.
- **The dry run is your proposal.** Tell the person in words what it says and wait for a yes.
- **Then look at the picture**, if you can open images. Is a card in the wrong frame? Is something there twice? `check` does not notice a card under the wrong topic; the picture shows it. Fix with `krnl arrange put <ref> --frame "<right one>"`, or `--out` for no frame. Can't open images: `krnl arrange show --positions`.
- Adding never moves what is there inside a frame. A frame that grows moves the ones below it down, whole. Only a tidy moves cards the person placed, so ask before one.
- A plan or a tidy is one step: `krnl undo` takes it back (the window must be open).

## Pick the right thing first

Sort everything the person gave you with this table **before** the first command. KRNL0 has a place for each; never turn one into another because it is quicker, and never send the person to another calendar (or open their Google account) for it.

| It is… | Because… | Make it |
|---|---|---|
| A **task** | they do it, and it is missed if they don't: register, pay, write, buy | a task (`arrange plan`, or `krnl todo add` for a single one) |
| …with a last day | "until 5 February", "due", a registration window | `krnl todo deadline <ref> <last day>`; its first day, if it is still ahead: `krnl todo when <ref> <first day>` |
| …they plan to do at a time | "study on Saturday at 2" | `when` in the plan, or `krnl task schedule` |
| An **event at a time** | it happens to them: exam, meeting, dentist | `krnl event add "Exam" --on 2027-02-12 --at 09:00 --for 120` |
| An **all-day event** | a day or days without a clock time: holiday, break, exam period, end of lectures, trip | `krnl event add "Exam period" --on 2027-01-25 --to 2027-02-13`. No `--at`, never a made-up 08:00, no dates in the name |
| A **repeating event** | it happens every week: class, shift | `krnl event add "Class" --days mon,wed --at 10:00 --for 90`; a break: `krnl event skip "Class" --on <date>` for each time in it; the last week: `krnl event end "Class" --on <date>` |
| A **habit** | they tick it, again and again: gym, reading | `krnl habit add`, `krnl habit schedule` |
| A **note** | a fact about a topic: room, rule, late fee | the topic's `note` |

The test between task and event: can they *finish* it, and does something go wrong if they don't? Then it is a task. If it comes anyway, it is an event. One sentence can hold both: "registration until Monday for the exam in February" is a task with a deadline and an event.

All-day events (`event add --on … --to …`), events as steps of a topic and `event dates` need KRNL0 0.22.1 (`krnl info --json` says the version). On an older one, tell the person an update brings all-day events, and ask before you use a clock time as a stand-in.

## Draw the story, not a list

A plan on the canvas should show at a glance where it starts, where it goes and what comes together. Before you write the plan, ask:
- **What does it end in?** The exam, the hand-in, the trip. That stands at the right end, also when it is an event.
- **What is the way there?** Give each step its `after`. An order that lies in the things themselves is not invented: register before the exam, the exam before its grades, read before you summarise, draft before you hand in. Dates alone are no order: two holidays have no line between them.
- **What runs side by side?** Steps that don't wait for each other have no `after` between them and stand under each other, in the order you list them: what they act on first at the top, what only happens at the bottom. A step can open two ways that meet again in a later one (its `after` names both).
- **Does one topic wait for another?** Name that step in `after`, also across topics: the line runs from one frame to the other. One or two such lines tell something; if there would be more, it is one topic.
- **Their words.** Name things as they do, in their language ("Rückmeldung" stays "Rückmeldung"), short enough to read on a card. Every date and task they gave you is on the board: two registration windows are two steps, not one with a note.
- **Once is enough.** A date that stands on an event card needs no note.
- **Is it honest?** Everything in one long line is usually wrong, and so is a topic with a clear "first, then" and no lines. A row of things that only share a subject needs none.

## Then decide

| Ask yourself | Then |
|---|---|
| One thing, done once? | `krnl todo add`, or `krnl task add … --frame` when its frame exists. No new frame. |
| Several things of one topic? | One topic with its tasks. |
| Must a step wait for another? | `after`. Only then: dates and deadlines are not dependencies. |
| Any order, or at the same time? | No `after` between them. |
| Does one step need them all? | Its `after` names all of them. |
| Happens to them once (exam, dentist)? | `krnl event add "<name>" --on YYYY-MM-DD --at HH:MM --for <min>`. Part of a topic: a step of it, by `ref` (0.22.1+). Two or more of no topic: name them in `events`. |
| Repeats and gets ticked? | `krnl habit add` and `habit schedule`, then name it in `habits`. |
| Repeats and just happens (class, shift)? | `krnl event add … --days mon,wed --at …`. The Calendar shows it; no card needed. |
| A last day to finish? | `krnl todo deadline`. |
| A fact about the whole topic? | Its `note`. |
| A length or time they did not say? | Leave it out. If an event needs one, guess and say that you did. |

## The plan

Make the events and habits first: `events.refs` and `habits` name things that exist.

```bash
krnl arrange plan '{
  "topics": [
    { "title": "Statistics", "color": "teal", "note": "Open book exam",
      "tasks": [
        { "text": "Statistics sheet 4", "min": 60, "kind": "Statistics" },
        { "text": "Statistics sheet 5", "min": 60, "kind": "Statistics" },
        { "text": "Mock exam", "min": 120, "kind": "Statistics",
          "after": ["Statistics sheet 4", "Statistics sheet 5"], "when": "2027-02-05T10:00" } ] }
  ],
  "events": { "title": "Events", "refs": ["Statistics exam", "Project talk"] },
  "habits": ["Reading"]
}'
```

| Field | What to put |
|---|---|
| `topics[].title` | The topic's name. The title of a frame that exists adds to it |
| `topics[].color` | acid, moss, teal, cyan, lilac, plum, rose, rust, amber or spine; another one per topic |
| `topics[].note` | One fact about the topic |
| `tasks[].text` or `ref` | `text` makes a task; `ref` uses a task or an event that exists (events: 0.22.1+) |
| `tasks[].min`, `when` | Minutes; `YYYY-MM-DDTHH:MM`. Only if known |
| `tasks[].kind` | Its tag, which gives its colour. Give a module's tasks the module's name |
| `tasks[].after` | What it waits for, by exact name or ref, also a step of another topic |

Every new task needs its own name ("Statistics sheet 4", not "Sheet 4" in three modules). A topic with only a title is an empty bar with room.

**Quoting.** Single quotes around the JSON and no `'` inside it (write ’). Easiest for a long plan: write it to a temporary file and use `--file <path>`. In PowerShell always use `--file`, or pipe it in with `-`.

A real one: "registration 14 to 21 December and again 4 to 8 January, exam period 25 January to 13 February, grades until 8 March, pay the semester fee by 5 February, no lectures 23 December to 2 January".

```bash
krnl event add "Exam period" --on 2027-01-25 --to 2027-02-13
krnl event add "Grades" --on 2027-01-25 --to 2027-03-08
krnl event add "No lectures" --on 2026-12-23 --to 2027-01-02
krnl arrange plan '{"topics":[
  {"title":"Exams","color":"rose","tasks":[
    {"text":"Register for exams"},
    {"text":"Register, second chance"},
    {"ref":"Exam period","after":["Register for exams","Register, second chance"]},
    {"ref":"Grades","after":["Exam period"]}]},
  {"title":"Semester","color":"amber","tasks":[{"text":"Pay the semester fee"},{"ref":"No lectures"}]}]}'
krnl todo deadline "Register for exams" 2026-12-21
krnl todo when "Register, second chance" 2027-01-04
krnl todo deadline "Register, second chance" 2027-01-08
krnl todo deadline "Pay the semester fee" 2027-02-05
```

## Cleaning up

```bash
krnl arrange tidy --all --dry       # what would move
krnl arrange tidy --all             # after a yes
krnl arrange tidy "Statistics"      # only one frame
```

`--topics` also makes a frame for each kind of task with two or more loose cards; offer it, don't assume it. Afterwards look at the picture: a card can have ended up under the wrong topic.

## By date

When they want the board ordered in time, with cards above each other from the same days, use [timeline.md](timeline.md) instead of a tidy.

## Don't

- No frame for a single card, and no frames for errands that have nothing in common.
- No chain for things that only stand in a list ("sheets 1 to 5").
- No invented steps. "Plan my project" and nothing else: ask for the first steps they know.
- No ids, positions or command names in what you tell the person.
