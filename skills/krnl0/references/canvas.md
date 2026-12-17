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

## Sort it first

| Ask yourself | Then |
|---|---|
| One thing, done once? | `krnl todo add`, or `krnl task add … --frame` when its frame exists. No new frame. |
| Several things of one topic? | One topic with its tasks. |
| Must a step wait for another? | `after`. Only then: dates and deadlines are not dependencies. |
| Any order, or at the same time? | No `after` between them. |
| Does one step need them all? | Its `after` names all of them. |
| Happens to them once (exam, dentist)? | `krnl event add "<name>" --on YYYY-MM-DD --at HH:MM --for <min>`. Two or more: name them in `events`. |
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
| `tasks[].text` or `ref` | `text` makes a task; `ref` uses one that exists |
| `tasks[].min`, `when` | Minutes; `YYYY-MM-DDTHH:MM`. Only if known |
| `tasks[].kind` | Its tag, which gives its colour. Give a module's tasks the module's name |
| `tasks[].after` | What it waits for, by exact name or ref |

Every new task needs its own name ("Statistics sheet 4", not "Sheet 4" in three modules). A topic with only a title is an empty bar with room.

**Quoting.** Single quotes around the JSON and no `'` inside it (write ’). Easiest for a long plan: write it to a temporary file and use `--file <path>`. In PowerShell always use `--file`, or pipe it in with `-`.

## Cleaning up

```bash
krnl arrange tidy --all --dry       # what would move
krnl arrange tidy --all             # after a yes
krnl arrange tidy "Statistics"      # only one frame
```

`--topics` also makes a frame for each kind of task with two or more loose cards; offer it, don't assume it. Afterwards look at the picture: a card can have ended up under the wrong topic.

## Don't

- No frame for a single card, and no frames for errands that have nothing in common.
- No chain for things that only stand in a list ("sheets 1 to 5").
- No invented steps. "Plan my project" and nothing else: ask for the first steps they know.
- No ids, positions or command names in what you tell the person.
