#!/usr/bin/env node
// KRNL0 connection check for AI agents.
// Prints one status word and one line of what to do next, plus details.
//   connected | not-reachable | not-set-up | not-installed
// Uses only `krnl` itself (the stable one in ~/.krnl0/bin, or plain `krnl`
// inside KRNL0's Terminal). Never reads the connection file or KRNL0's data.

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
const stable = join(homedir(), '.krnl0', 'bin', isWin ? 'krnl.cmd' : 'krnl');
const cli = inTerminal ? 'krnl' : existsSync(stable) ? stable : null;
const result = { status: '', next: '', version: null, cli, installed: findInstall(), running: isRunning(), inKrnl0Terminal: inTerminal };

if (cli) {
  // `krnl info --json` answers from the app itself, version included.
  const info = run(isWin && cli !== 'krnl' ? `"${cli}"` : cli, ['info', '--json']);
  let parsed = null;
  try { parsed = JSON.parse(info.out); } catch { /* not JSON */ }
  if (info.code === 0 && parsed) {
    result.version = typeof parsed.version === 'string' ? parsed.version : null;
    const [maj, min] = String(result.version ?? '').split('.').map(Number);
    const old = Number.isFinite(min) && maj === 0 && min < 21;
    result.status = 'connected';
    result.running = true;
    result.next = old
      ? `Connected to KRNL0 ${result.version}. analytics brief, health and coach need 0.21+: suggest updating KRNL0.`
      : `Connected to KRNL0${result.version ? ' ' + result.version : ''}. Call krnl as ${cli}.`;
  } else {
    result.status = 'not-reachable';
    result.next = 'KRNL0 is not answering: it is closed, or Settings › AI tools is off. Ask the person to open KRNL0 (and turn AI tools on if they want you to use it), or to start you from KRNL0\'s Terminal window.';
  }
} else if (result.installed || result.running) {
  result.status = 'not-set-up';
  result.next = 'KRNL0 is here, but ~/.krnl0/bin/krnl is missing: it needs KRNL0 0.21 or newer, opened once. Ask the person to update KRNL0 and open it, or to start you from KRNL0\'s Terminal window.';
} else {
  result.status = 'not-installed';
  result.next = 'KRNL0 was not found on this computer. Get it at https://krnl0.com.';
}

if (json) {
  console.log(JSON.stringify(result, null, 2));
} else {
  console.log(`${result.status}: ${result.next}`);
  console.log(`  krnl: ${cli ?? 'not found'} · app: ${result.installed ?? 'not found'} · running: ${result.running === null ? 'unknown' : result.running ? 'yes' : 'no'} · in KRNL0 terminal: ${inTerminal ? 'yes' : 'no'}`);
}
process.exit(result.status === 'connected' ? 0 : 1);
