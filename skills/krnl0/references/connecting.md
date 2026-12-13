# Connecting to KRNL0

`krnl` talks to the running KRNL0 app over a private connection that changes every time KRNL0 starts. There are two ways in.

## 1. AI tools (the usual way)

While KRNL0 is open and **Settings › AI tools** is on (it is on by default), KRNL0 lets programs on this computer, run by this user, connect. It keeps a stable `krnl` in the person's home folder, run by KRNL0 itself, so no Node install is needed. It is not on PATH; call it by its path:

| Where you run | Command |
|---|---|
| macOS, Linux | `~/.krnl0/bin/krnl <args>` |
| Windows, bash (Git Bash, which Claude Code uses) | `~/.krnl0/bin/krnl.cmd <args>` |
| Windows, PowerShell | `& "$env:USERPROFILE\.krnl0\bin\krnl.cmd" <args>` |

Check it:

```bash
~/.krnl0/bin/krnl whoami       # via : AI tools connection (~/.krnl0) · auth : ✓
~/.krnl0/bin/krnl info --json  # a snapshot of the open board; its `version` is KRNL0's version
```

The key for this connection lives in `~/.krnl0/connection.json`. `krnl` reads it by itself. Never open, print or copy that file.

### When it doesn't connect

| Message | Tell the person |
|---|---|
| `KRNL0 is not reachable. Open the KRNL0 app (Settings › AI tools must be on)` | "Please open KRNL0. If it's open, Settings › AI tools is off: turn it on if you'd like me to use KRNL0, or start me from KRNL0's Terminal instead." |
| `~/.krnl0/bin/krnl`: no such file | "KRNL0 0.21 or newer needs to be installed and opened once. Get it at https://krnl0.com." |
| `cannot connect to KRNL0 app` / `closed the connection` | KRNL0 quit or restarted during the command: "Please open KRNL0 again", then retry. |
| `cannot connect to KRNL0 app (… EPERM / operation not permitted / access denied)` while KRNL0 is open | Your agent runs commands in a sandbox that blocks local connections. Ask to run `krnl` outside the sandbox (most agents ask the person to approve that). |

The switch is the person's choice. Never turn it on for them; `krnl app ai-tools` (no argument) only reports it.

## 2. KRNL0's Terminal window (the fallback)

If the person keeps AI tools off, `krnl` still works inside KRNL0's own **Terminal** window, and there it is plain `krnl`. They start you there:

1. Open KRNL0 and show its Terminal window (one of KRNL0's windows, beside the Calendar and the To-do list).
2. `cd "<project path>"`
3. Start the agent:

| Tool | Start it in KRNL0's Terminal |
|---|---|
| Claude Code (Windows, PowerShell) | `Remove-Item Function:\claude; claude` |
| Claude Code (macOS, Linux) | `KRNL0_CLAUDE_HOME= claude` |
| Codex (Windows, PowerShell) | `$env:KRNL0_ASSISTANT='1'; codex` |
| Codex (macOS, Linux) | `KRNL0_ASSISTANT=1 codex` |
| Gemini CLI or another agent | the same as Codex, with that agent's command |

Why the odd Claude Code line: KRNL0's Terminal normally starts `claude` inside KRNL0's own assistant folder, as its built-in voice assistant. The line above starts it in the project folder instead, for this terminal only.

## Never

- Read `board.json`, its backups, the time log, the health files or the connection file to get around a missing connection.
- Start a second copy of KRNL0, or guess the connection.
- Turn on Settings › AI tools, or anything else about access, without the person asking.

## Opening KRNL0

If the person asks you to start it: Windows `%LOCALAPPDATA%\Programs\krnl0\KRNL0.exe`, macOS `open -a KRNL0`, Linux the `KRNL0-*.AppImage` they downloaded. Give it a few seconds, then run `krnl whoami` again.

## `scripts/check.mjs`

`node scripts/check.mjs` (`--json` for JSON) runs these checks and prints one status:

| Status | Meaning |
|---|---|
| `connected` | Ready; it prints the `krnl` path to use. |
| `not-reachable` | KRNL0 is closed or AI tools is off. |
| `not-set-up` | KRNL0 is installed, but 0.21+ has not run yet, so `~/.krnl0/bin` is missing. |
| `not-installed` | KRNL0 was not found. |
