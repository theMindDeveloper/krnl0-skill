#!/usr/bin/env node
// KRNL0 connection check for AI agents.
// Prints one status word and one line of what to do next, plus details.
//   connected | not-in-krnl0-terminal | app-closed | not-installed
// Never reads KRNL0's data files; it only asks `krnl` and looks for the app.

import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { homedir, platform } from 'node:os';
import { join } from 'node:path';

const json = process.argv.includes('--json');
const isWin = platform() === 'win32';

function run(cmd, args) {
  const r = spawnSync(cmd, args, { encoding: 'utf8', shell: isWin, timeout: 8000 });
  return { code: r.status ?? 1, out: (r.stdout || '').trim(), err: (r.stderr || '').trim() };
}

function findInstall() {
  const home = homedir();
  const candidates = [];
  if (isWin) {
    const local = process.env.LOCALAPPDATA || join(home, 'AppData', 'Local');
    candidates.push(join(local, 'Programs', 'krnl0', 'KRNL0.exe'));
  } else if (platform() === 'darwin') {
    candidates.push('/Applications/KRNL0.app', join(home, 'Applications', 'KRNL0.app'));
  } else {
    for (const dir of [join(home, 'Applications'), join(home, 'Downloads'), home]) {
      try {
        for (const f of readdirSync(dir)) if (/^KRNL0-.*\.AppImage$/i.test(f)) candidates.push(join(dir, f));
      } catch { /* folder missing */ }
    }
  }
  return candidates.find((p) => existsSync(p)) ?? null;
}

function isRunning() {
  try {
    if (isWin) {
      const out = execFileSync('tasklist', ['/FI', 'IMAGENAME eq KRNL0.exe', '/NH'], { encoding: 'utf8' });
      return /KRNL0\.exe/i.test(out);
    }
    const out = execFileSync('ps', ['-A', '-o', 'comm='], { encoding: 'utf8' });
    return /KRNL0/i.test(out);
  } catch {
    return null;
  }
}

const inTerminal = Boolean(process.env.KRNL0_RPC_SOCKET && process.env.KRNL0_RPC_TOKEN);
const result = { status: '', next: '', version: null, installed: findInstall(), running: isRunning(), inKrnl0Terminal: inTerminal };

if (inTerminal) {
  // `krnl version` reads the CLI copy's own folder and can print 0.0.0 in an
  // installed app; `krnl info --json` answers from the app itself.
  const info = run('krnl', ['info', '--json']);
  let parsed = null;
  try { parsed = JSON.parse(info.out); } catch { /* not JSON */ }
  if (info.code === 0 && parsed) {
    result.version = typeof parsed.version === 'string' ? parsed.version : null;
    const [maj, min] = String(result.version ?? '').split('.').map(Number);
    const old = Number.isFinite(min) && maj === 0 && min < 21;
    result.status = 'connected';
    result.next = old
      ? `Connected to KRNL0 ${result.version}. analytics brief, health and coach need 0.21+: suggest \`krnl update check\`.`
      : `Connected to KRNL0${result.version ? ' ' + result.version : ''}. Start with \`krnl info --json\`.`;
  } else {
    result.status = 'app-closed';
    result.next = 'KRNL0 is not answering (closed or restarted). Ask the person to open KRNL0 and start the agent again from its Terminal window.';
  }
} else if (result.installed || result.running) {
  result.status = 'not-in-krnl0-terminal';
  result.next = 'KRNL0 only lets AI tools in from its own Terminal window. Ask the person to open that window, cd to the project and start the agent there (see references/connecting.md).';
} else {
  result.status = 'not-installed';
  result.next = 'KRNL0 was not found on this computer. Get it at https://krnl0.com.';
}

if (json) {
  console.log(JSON.stringify(result, null, 2));
} else {
  console.log(`${result.status}: ${result.next}`);
  console.log(`  installed: ${result.installed ?? 'not found'} · running: ${result.running === null ? 'unknown' : result.running ? 'yes' : 'no'} · in KRNL0 terminal: ${inTerminal ? 'yes' : 'no'}`);
}
process.exit(result.status === 'connected' ? 0 : 1);
