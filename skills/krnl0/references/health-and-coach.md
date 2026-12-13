# Health and the study coach

KRNL0 can read heart rate, sleep and steps from the person's watch (Google Health / Fitbit) and score each study session against their own calm heart rate. The study coach turns those numbers, and their focus history, into at most one suggestion a day. Needs KRNL0 0.21 or newer and a connected watch.

What you read with `krnl health …` or `krnl coach …` is sent to your AI provider as part of the conversation. So:

## Consent

1. Read health data only when the person's question needs it, and only as much as it needs.
2. The first health read from an assistant answers **exit 3, "needs the user's OK first"**. Then:
   - Ask in one sentence: you'd like to read their health data (heart rate, sleep, study load) to answer, and it will be sent to their AI provider.
   - KRNL0 shows them the same question in its window; they answer there, or type `krnl health assistant allow` themselves.
   - **Never run `krnl health assistant allow` yourself.** It is refused for assistants anyway.
   - Run the read again after they answer.
3. If the answer says they chose not to share: answer without health data and don't ask again unless they bring it up.
4. Analytics reads follow the same OK: in a `--json` read, `sources.health` is `unasked` (ask), `denied` (don't) or `allowed`.
5. Coach suggestions that rest on health data are held back until the person allows it; the brief says that some were held back.
6. You never delete or replace health data. `health forget`, `health disconnect`, `health demo` and `coach reset` from an assistant only raise a request the person confirms in KRNL0. Don't run them unless the person asked for exactly that.
7. `health export` (per-minute data) is refused for assistants. The finest you read is a session or an hour.

Unless you are Claude Code, run every `krnl` command with `KRNL0_ASSISTANT=1` set, so these rules apply to you.

## Which read for which question

| Question | Run |
|---|---|
| Any health question, first in a conversation | `krnl health brief [--range 14] --json` |
| "How did I sleep / how were my days" | `krnl health days --range 14`, `health nights --range 7` |
| "Which subject is hardest on me" | `krnl health tags --range 30`, then `health insights` |
| "That session" | `krnl health sessions --range 3` → `health session <id>` |
| "Today / last night" | `krnl health day today` |
| "What does load / drift / readiness mean" | `krnl health explain <word>` |
| Is the watch connected, last sync | `krnl health status` |
| "Connect my Fitbit" | [setup-google-health.md](setup-google-health.md) |
| "What should I change" (coach) | `krnl coach brief --json`, `coach why <id>` |
| Body beside focus, habits, events | `krnl analytics series --by day --sources focus,habits,events,health --csv` |

Every answer says how old the data is (the watch syncs through the phone). Say it ("as of 22:40"); never call it live. If a brief says **DEMO DATA**, say so first.

## The words

- **Calm baseline** — their own heart rate sitting still, awake, not studying. "your calm, sitting heart rate".
- **Load** (0–100) — a session's still heart rate above that calm. Bands: calm, steady, high, very high. It is *not* stress or a feeling: caffeine, heat, illness and excitement raise it too.
- **Drift** — how fast the heart rate climbs during a session.
- **Recovery** — how far it drops after stopping.
- **Readiness** — last night's HRV, resting heart rate and sleep against their usual.

When in doubt, `krnl health explain` prints the definitions the app itself uses.

## How to talk about it

1. Numbers with their n and confidence: "in 12 sessions", "still a weak pattern".
2. Never claim a cause: "after shorter nights your sessions run higher", not "short sleep makes studying harder".
3. No diagnosis, no medical advice, never name a condition. If they worry about their heart, sleep or mood, or readiness has been strained for a week or more, suggest kindly, once, that they talk to a doctor.
4. Believe the person when they say they felt fine.
5. Turn it into a plan: hard subject in their lowest-load hours, session length, a break. Offer the change on the board and make it only after a yes.

## Example

> "Should I do the exam prep this afternoon? I slept five hours."

1. `krnl health brief --json` → readiness strained (short night, HRV under its usual band); physics sessions run highest (71 vs 44, 9 sessions, high confidence); mornings lowest.
2. "Your body looks strained today: a short night and HRV a bit low. Physics is also your heaviest subject, load 71 against 44 for the rest over 9 sessions. If you can, do the lighter reading this afternoon and move physics to tomorrow morning, when your load is usually lowest. Want me to move it?"
