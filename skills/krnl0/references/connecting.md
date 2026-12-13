# Connecting to KRNL0

`krnl` talks to the running KRNL0 app over a private, per-launch connection. KRNL0 hands that connection only to terminals it starts itself, its **Terminal window**. A shell you opened anywhere else cannot reach the app; this is a privacy choice, not a bug.

So the agent has to run inside KRNL0's Terminal window.

## When `krnl` is not available

Tell the person, in plain words, something like:

> I can't reach KRNL0 from here: it only lets AI tools in from its own Terminal window. To use it with this project:
> 1. Open KRNL0 (and update it to the newest version if it offers one).
> 2. Show its Terminal window (one of KRNL0's windows, beside the Calendar and the To-do list; Help → Tutorials → Terminal walks through it).
> 3. Go to the project folder: `cd "<project path>"`
> 4. Start me there again (see the line for your tool below).

Fill in `<project path>` with the folder you are working in, and give them only the line for the tool they use:

| Tool | Start it in KRNL0's Terminal |
|---|---|
| Claude Code (Windows, PowerShell) | `Remove-Item Function:\claude; claude` |
| Claude Code (macOS, Linux) | `KRNL0_CLAUDE_HOME= claude` |
| Codex (Windows, PowerShell) | `$env:KRNL0_ASSISTANT='1'; codex` |
| Codex (macOS, Linux) | `KRNL0_ASSISTANT=1 codex` |
| Gemini CLI or another agent | start it the same way as Codex, with `KRNL0_ASSISTANT=1` set |

Why the odd Claude Code line: KRNL0's Terminal normally starts `claude` inside KRNL0's own assistant folder, as its built-in voice assistant. The line above starts it in the project folder instead, for this terminal only.

Then stop. Do not try other ways in: no reading `board.json` or the files beside it, no guessing the connection, no starting a second copy of the app.

## Checking

```bash
krnl whoami      # socket, token (set/unset) and whether the app accepts it
krnl info --json # a snapshot of the open board; its `version` is KRNL0's version
```

`node scripts/check.mjs` from this skill's folder runs the same checks and also says whether KRNL0 is installed and running:

| Result | Meaning |
|---|---|
| `connected` | Ready. |
| `not-in-krnl0-terminal` | KRNL0 is installed (maybe running), but this shell was not started by it. |
| `app-closed` | Started from KRNL0's Terminal, but the app has since quit or restarted. |
| `not-installed` | KRNL0 was not found. Get it at https://krnl0.com. |

## Opening KRNL0

If the person asks you to start it: Windows `%LOCALAPPDATA%\Programs\krnl0\KRNL0.exe`, macOS `open -a KRNL0`, Linux the `KRNL0-*.AppImage` they downloaded. Starting it does not connect you; they still need to start you from its Terminal.
