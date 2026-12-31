# Timeline (`/krnl0 timeline`)

Use this when the person says `timeline`, or asks to order their canvas by date: "make my canvas a timeline", "organise everything, I don't know what comes when". `krnl` means the path from SKILL.md §1. Needs KRNL0 0.22.1 or newer.

The result: one frame per category, stacked with the most urgent first, and **one date axis for all of them**, with a header per column. Cards above each other are from the same time. Wires run left to right.

**Just do it.** The request is the yes. Don't ask them to describe the layout. The script makes a backup first; to take a run back, `krnl backup list`, then `krnl backup restore <id>` (tell the person this).

## 1. Read

```bash
krnl arrange show --json
krnl todo list --all --json
```

## 2. Decide what things mean

- **Categories.** One frame per module, subject or project. Every card goes into one, loose ones too. Habit cards stay under the Habits window.
- **Names.** A task says which module it is when the name alone doesn't: "Statistics Project 2: hand in".
- **Wires.** Connect whatever leads to something else, events too: prepare, hand in, quiz, oral check, exam. Use `krnl arrange plan` with `after`. Holidays and other dates that lead nowhere get none; their column places them.
- **Red.** `rose` only for a frame that holds something within six weeks that costs points, money or the semester if missed. Every other frame gets another colour.
- **Notes.** A sticky note where something has to be said: a rule, required attendance, a missing assignment sheet. One or two sentences, their language, only facts you have read.
- **Missing dates.** For a step that has none but has a place in the order, put a date in `dates`. It only places the card; say that you guessed it.

## 3. Lay it out

```json
{ "frames": [
  { "title": "Statistics", "color": "rose", "note": "Exam 12 Feb: one handwritten sheet allowed.",
    "move": ["Statistics exam"], "dates": { "Statistics Project 3": "2027-01-18" } },
  { "title": "Holidays", "color": "amber" }
] }
```

`frames` are top to bottom. `move` puts existing cards (by exact name) into that frame; a frame that doesn't exist yet is made. `spare` keeps empty rows in a frame, for cards you cannot see (below).

```bash
node scripts/timeline.mjs spec.json --dry    # the columns and what lands where
node scripts/timeline.mjs spec.json
```

`scripts/` is in this skill's folder. Without Node, run it with the program the `krnl` launcher starts, with `ELECTRON_RUN_AS_NODE=1` set.

## 4. Check and say

```bash
krnl arrange check
krnl arrange show --positions
```

Tell them what is red and why, what has no date, and what you guessed. Offer to delete empty frames; never delete anything yourself.

## Keep in mind

- **Don't run `arrange tidy` afterwards.** It lays out by steps only and undoes the dates. Run the script again after dates change.
- Cards from a linked Google Calendar are hidden from you, so the script does not move them. Don't try to read them. If a frame holds some, keep `spare` rows and ask the person to drag them into their date column.
