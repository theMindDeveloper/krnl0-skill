# KRNL0 skill

The official skill for [KRNL0](https://krnl0.com), the planner on an infinite canvas. It lets your AI agent plan with you: it reads your plans, calendar, to-dos, habits, timer and analytics in KRNL0, combines them with the project you're working on, and makes the changes in the app.

Ask it things like:

- "Plan my day around this project."
- "Make me a to-do list for this project."
- "Spread the launch work over the next two weeks."
- "Set up my semester: four modules, two exams, gym three times a week." (KRNL0 0.22)
- "My canvas is a mess. Tidy it up." (KRNL0 0.22)
- "/krnl0 timeline": every category as a dated row, cards above each other from the same time, urgent ones red. (KRNL0 0.22.1)
- "How did my week go?"
- "I slept badly. Should I do the hard part today?" (only with your OK to read health data)
- "Connect my Fitbit to KRNL0." (it does the parts it can and walks you through the rest)

Everything goes through KRNL0's own `krnl` command line, so your changes appear in the open window at once. The skill never edits or reads KRNL0's files directly.

## What you need

- **KRNL0** 0.21 or newer, for Windows, macOS and Linux, from [krnl0.com](https://krnl0.com). Older versions work for plans, to-dos, calendar and habits; weekly analytics, health and the study coach need 0.21; laying things out on the canvas needs 0.22.
- **An AI agent that runs shell commands** and reads [Agent Skills](https://agentskills.io): Claude Code, Codex, Gemini CLI or similar.
- **Settings › AI tools on** in KRNL0. It is on by default. No Node install is needed: KRNL0 brings its own `krnl`.

## Install

### Any agent: the `skills` installer

```bash
npx skills add theMindDeveloper/krnl0-skill
```

It asks which agents to install for. To pick directly, for example Claude Code and Codex, for your user rather than one project:

```bash
npx skills add theMindDeveloper/krnl0-skill -a claude-code -a codex -g
```

### Claude Code: plugin marketplace

In Claude Code:

```
/plugin marketplace add theMindDeveloper/krnl0-skill
/plugin install krnl0@krnl0
```

### Codex

Use the `skills` installer above with `-a codex`, or ask Codex:

```
$skill-installer install the skill at skills/krnl0 from theMindDeveloper/krnl0-skill
```

Restart Codex afterwards so it picks the skill up.

### From KRNL0 itself

KRNL0 0.22.1 and newer: **Settings › Updates › KRNL0 skill** installs and updates it with one button.

### By hand

Copy the `skills/krnl0` folder into your agent's skills folder:

| Agent | Folder |
|---|---|
| Claude Code | `~/.claude/skills/krnl0` |
| Codex | `~/.agents/skills/krnl0` |
| Gemini CLI | `~/.gemini/skills/krnl0` |

## Using it

1. Open KRNL0. Leave it running while you work.
2. Start your agent in your project, the way you always do.
3. Ask: "Plan my day around this project."

The agent connects through the `krnl` that KRNL0 keeps at `~/.krnl0/bin` (`krnl.cmd` on Windows), but only while KRNL0 is open and **Settings › AI tools** is on. It always shows you a plan before it adds several things, and asks before it changes anything you placed yourself.

If KRNL0 is closed, or AI tools is off, the agent tells you so. It doesn't try to get around it.

### Prefer AI tools off?

Turn off Settings › AI tools, and KRNL0 lets an agent in only from its own **Terminal** window. Show that window, `cd` to your project and start the agent there:

| Agent | Command |
|---|---|
| Claude Code on Windows | `Remove-Item Function:\claude; claude` |
| Claude Code on macOS or Linux | `KRNL0_CLAUDE_HOME= claude` |
| Codex on Windows | `$env:KRNL0_ASSISTANT='1'; codex` |
| Codex on macOS or Linux | `KRNL0_ASSISTANT=1 codex` |
| Gemini CLI or another agent | the same as Codex, with your agent's command |

The Claude Code lines look odd because KRNL0's Terminal normally starts `claude` as KRNL0's own built-in assistant; these start it in your project folder instead. `KRNL0_ASSISTANT=1` tells KRNL0 an AI is asking, so it applies its privacy rules. Claude Code says so by itself.

## Privacy

- The agent reads only what `krnl` gives it. Events from your Google calendars are never passed to AI tools: the agent doesn't see them at all, so it asks you which hours you already have taken.
- Health and study-coach data (heart rate, sleep, session load) is read only after you say yes, once, in KRNL0. You can take it back any time in KRNL0. Your agent can't say yes for you, and it never deletes health data.
- What the agent reads is sent to the AI provider you use with that agent, like anything else in the conversation.
- With AI tools on, any program running as you on this computer can use KRNL0 while it is open. KRNL0 gives out a new key every time it starts, and turning the switch off locks tools out again.

## What's inside

```
skills/krnl0/
  SKILL.md                      how to connect, the rules, what KRNL0 has
  references/commands.md        the krnl command map
  references/workflows.md       plan a day, a to-do list, a project, a weekly review
  references/canvas.md          topics, steps, events and habits on the canvas
  references/health-and-coach.md  consent and how to talk about health data
  references/connecting.md      how the agent connects, and the Terminal fallback
  references/setup-google-health.md  connecting a Fitbit through Google Health
  scripts/check.mjs             one-line connection check
  agents/openai.yaml            Codex display info
.claude-plugin/                 Claude Code plugin and marketplace manifests
```

## Feedback

Found something the skill gets wrong, or a workflow you'd like? [Open an issue](https://github.com/theMindDeveloper/krnl0-skill/issues). For KRNL0 itself, use the feedback option in the app (or `krnl feedback`).

## License

[MIT](LICENSE). KRNL0 itself has its own license; see [krnl0.com](https://krnl0.com).
