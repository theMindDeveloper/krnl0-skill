#!/usr/bin/env node
// Lays the board out as dated timelines: one frame per category, top to bottom,
// and shared date columns, so cards above each other are from the same time.
// You decide the categories, colours, notes and wires; this only places things.
//
//   node timeline.mjs <spec.json> [--dry]
//
// spec: {
//   "frames": [ { "title": "Statistics", "color": "rose", "note": "Exam on 12 Feb",
//                 "move": ["<exact card name>"], "dates": { "<exact card name>": "YYYY-MM-DD" },
//                 "spare": 0 } ],   // empty rows to keep, e.g. for cards hidden from AI tools
//   "x": 0, "y": 0   // optional: top left corner; by default below the windows
// }
// Frames are stacked in the order given; frames with cards that are not listed
// follow, empty ones go to the bottom. A backup is made first.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const CLI = join(homedir(), '.krnl0', 'bin', 'krnl.js');
const STATE = join(homedir(), '.krnl0', 'timeline.json');
const [specFile, ...flags] = process.argv.slice(2);
if (!specFile) { console.error('usage: node timeline.mjs <spec.json> [--dry]'); process.exit(1); }
const dry = flags.includes('--dry');
const spec = JSON.parse(readFileSync(specFile, 'utf8').replace(/^﻿/, ''));

const krnl = (...args) => execFileSync(process.execPath, [CLI, ...args.map(String)], {
  encoding: 'utf8', env: { ...process.env, KRNL0_ASSISTANT: '1' }, maxBuffer: 32 * 1024 * 1024,
});
const tryKrnl = (...args) => { try { return krnl(...args); } catch (e) { console.error(`! krnl ${args.join(' ')}: ${String(e.stdout || e.message).trim()}`); return ''; } };
// `--json` output can end in a plain "(… not shown …)" line.
const json = (...args) => {
  const out = krnl(...args, '--json').trim();
  return JSON.parse(out.replace(/\n\([^\n]*\)\s*$/, ''));
};

const read = () => json('arrange', 'show', '--positions');
const cardsOf = (f) => [...f.steps.flat(), ...f.cards];

// ---------------------------------------------------------------- frames ----
if (!dry) krnl('backup', 'now');
const saved = existsSync(STATE) ? JSON.parse(readFileSync(STATE, 'utf8')) : {};
let board = read();
// What this script drew, per board, so the next run replaces it.
const state = saved[board.board.id] ?? (saved.texts ? { texts: saved.texts, notes: saved.notes } : { texts: [], notes: {} });

// Headers from the last run are drawn again.
if (!dry) for (const id of state.texts) tryKrnl('node', 'remove', id, '--force');
state.texts = [];

// A dry run moves nothing: it only pretends the cards are where the spec puts them.
if (dry) {
  for (const want of spec.frames) {
    let frame = board.frames.find((f) => f.label === want.title);
    if (!frame) board.frames.push(frame = { id: null, label: want.title, steps: [], cards: [], things: [] });
    for (const name of want.move ?? []) {
      if (cardsOf(frame).some((c) => c.text === name)) continue;
      for (const list of [board.loose.cards, ...board.frames.flatMap((f) => [f.cards, ...f.steps])]) {
        const i = list.findIndex((c) => c.text === name);
        if (i >= 0) { frame.cards.push(...list.splice(i, 1)); break; }
      }
    }
  }
}

if (!dry) {
  for (const want of spec.frames) {
    let frame = board.frames.find((f) => f.label === want.title);
    if (!frame) {
      tryKrnl('frame', 'add', '--label', want.title, '--at', `0,${20000 + board.frames.length * 300}`, '--w', '600', '--h', '200');
      board = read();
      frame = board.frames.find((f) => f.label === want.title);
    }
    if (!frame) continue;
    if (want.color) tryKrnl('frame', 'tint', frame.id, want.color);
    for (const name of want.move ?? []) {
      const here = cardsOf(frame).some((c) => c.text === name);
      const found = [...board.frames.flatMap(cardsOf), ...board.loose.cards].find((c) => c.text === name);
      if (!here && found) tryKrnl('arrange', 'put', found.id, '--frame', frame.id);
    }
    board = read();
  }
}

// ----------------------------------------------------------------- dates ----
const day = (s) => (s ? s.slice(0, 10) : null);
const due = new Map();
for (const t of json('todo', 'list', '--all')) if (t.taskNodeId) due.set(t.taskNodeId, day(t.scheduledFor ?? t.onDay ?? t.dueOn));

const today = new Date(); today.setHours(12, 0, 0, 0);
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const plus = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Buckets: each of the next five days, then six weeks, then months, then quarters.
const buckets = [{ label: 'No date', until: '' }];
for (let i = 0; i < 5; i++) { const d = plus(today, i); buckets.push({ label: `${i === 0 ? 'Now · ' : ''}${DOW[d.getDay()]} ${d.getDate()} ${MON[d.getMonth()]}`, until: iso(d) }); }
let from = plus(today, 5);
for (let i = 0; i < 6; i++) {
  const to = plus(from, (7 - from.getDay()) % 7);
  buckets.push({ label: `${from.getDate()} ${MON[from.getMonth()]} – ${to.getDate()} ${MON[to.getMonth()]}`, until: iso(to) });
  from = plus(to, 1);
}
// Three months, then three at a time.
for (let i = 0; i < 12; i++) {
  const span = i < 3 ? 1 : 3;
  const to = new Date(from.getFullYear(), from.getMonth() + span, 0, 12);
  const label = span === 1 ? `${MON[from.getMonth()]} ${from.getFullYear()}` : `${MON[from.getMonth()]} – ${MON[to.getMonth()]} ${to.getFullYear()}`;
  buckets.push({ label, until: iso(to) });
  from = plus(to, 1);
}
const bucketOf = (d) => {
  if (!d) return 0;
  const i = buckets.findIndex((b, n) => n > 0 && d <= b.until);
  return i < 0 ? buckets.length - 1 : i;
};

// ----------------------------------------------------------------- places ----
const boxes = new Map(board.positions.items.map((i) => [i.id, i]));
const order = spec.frames.map((w) => board.frames.find((f) => f.label === w.title) ?? { label: w.title, steps: [], cards: [], things: [], id: null });
for (const f of board.frames) if (!order.includes(f) && cardsOf(f).length + f.things.length) order.push(f);
const empty = board.frames.filter((f) => !order.includes(f));

const plans = order.map((frame) => {
  const want = spec.frames.find((w) => w.title === frame.label) ?? {};
  const cards = cardsOf(frame).map((c) => ({ ...c, date: want.dates?.[c.text] ?? day(c.when) ?? due.get(c.id) ?? null }));
  const byName = new Map(cards.map((c) => [c.text, c]));
  // Bucket and step within the bucket: never left of, or level with, what it waits for.
  const place = (c, seen = new Set()) => {
    if (c.b !== undefined) return c;
    seen.add(c);
    const preds = (c.after ?? []).map((n) => byName.get(n)).filter((p) => p && !seen.has(p)).map((p) => place(p, seen));
    seen.delete(c);
    c.b = bucketOf(c.date);
    for (const p of preds) if (p.b > c.b) c.b = p.b;
    c.s = Math.max(0, ...preds.filter((p) => p.b === c.b).map((p) => p.s + 1));
    c.preds = preds;
    return c;
  };
  cards.forEach((c) => place(c));
  return { frame, want, cards };
});

const width = buckets.map(() => 0);
for (const p of plans) for (const c of p.cards) width[c.b] = Math.max(width[c.b], c.s + 1);
const STEP = 260, ROW = 160, NOTE = 300, PAD = 24, HEAD = 56;
const startX = [];
let x = 0;
width.forEach((w, i) => { startX[i] = x; if (w) x += w * STEP; });
// Below every window, starting a little right of the leftmost one.
const windows = board.positions.windows;
const left = spec.x ?? Math.round(Math.min(...windows.map((w) => w.x)) + 161);
const top = spec.y ?? Math.round(Math.max(...windows.map((w) => w.y + w.h)) + 100);
const frameW = PAD * 2 + NOTE + x;

const moves = [];
const sizes = [];
let y = top + 240;
for (const p of plans) {
  // A wire runs along its card's row, so nothing else may stand on that stretch.
  const taken = new Set(), reserved = new Map();
  const col = (c) => startX[c.b] / STEP + c.s;
  const free = (c, row) => !taken.has(`${col(c)}.${row}`) && (!reserved.has(`${col(c)}.${row}`) || c.preds.includes(reserved.get(`${col(c)}.${row}`)))
    // nor may its own incoming wire run behind a card already there.
    && c.preds.every((q) => Array.from({ length: Math.max(0, col(c) - col(q) - 1) }, (_, i) => `${col(q) + 1 + i}.${row}`).every((key) => !taken.has(key)));
  for (const c of [...p.cards].sort((a, b) => a.b - b.b || a.s - b.s || String(a.date).localeCompare(String(b.date)))) {
    let row = c.preds[0]?.row ?? 0;
    if (!free(c, row)) { row = 0; while (!free(c, row)) row++; }
    taken.add(`${col(c)}.${row}`);
    c.row = row;
    const far = Math.max(col(c), ...p.cards.filter((n) => n.preds.includes(c)).map(col));
    for (let k = Math.floor(col(c)) + 1; k < far; k++) reserved.set(`${col(c) + (k - Math.floor(col(c)))}.${row}`, c);
    moves.push([c.id, left + PAD + NOTE + startX[c.b] + c.s * STEP, y + HEAD + row * ROW]);
  }
  let h = HEAD + ((p.cards.length ? Math.max(...p.cards.map((c) => c.row)) + 1 : 1) + (p.want.spare ?? 0)) * ROW;
  // Notes and pictures that live in the frame: the frame note first in the left column, others in a row below.
  let noteY = y + HEAD;
  if (p.want.note) noteY += 140;
  let wideX = left + PAD + NOTE, wideH = 0;
  for (const t of p.frame.things) {
    if (t.id === state.notes[p.frame.label]) continue;
    const box = boxes.get(t.id) ?? { w: 260, h: 160 };
    if (box.w <= NOTE - 30 && box.h <= 200) { moves.push([t.id, left + PAD, noteY]); noteY += box.h + 16; }
    else { moves.push([t.id, wideX, y + h]); wideX += box.w + 24; wideH = Math.max(wideH, box.h + 16); }
  }
  h = Math.max(h + wideH, noteY - y + 8);
  p.y = y; p.h = h;
  sizes.push([p.frame, left, y, frameW, h]);
  y += h + 28;
}
for (const f of empty) { sizes.push([f, left, y, 600, 160]); y += 180; }

// Loose pictures, big notes and loose cards stand in a column left of the timeline.
let parkY = top + 240;
for (const t of [...board.loose.cards, ...board.loose.things]) {
  const box = boxes.get(t.id) ?? { w: 220, h: 128 };
  moves.push([t.id, left - 560, parkY]);
  parkY += box.h + 24;
}

const headers = buckets.map((b, i) => ({ ...b, i })).filter((b) => width[b.i]);

if (dry) {
  console.log(headers.map((b) => b.label).join(' | '));
  for (const p of plans) {
    console.log(`\n${p.frame.label}`);
    for (const c of [...p.cards].sort((a, b) => a.b - b.b || a.s - b.s)) console.log(`  [${buckets[c.b].label}] ${c.text}${c.date ? '' : ' (no date)'}`);
  }
  process.exit(0);
}

for (const [f, fx, fy, w, h] of sizes) {
  if (!f.id) continue;
  tryKrnl('node', 'set-position', f.id, '--x', fx, '--y', fy);
  tryKrnl('frame', 'resize', f.id, '--w', w, '--h', h);
}
for (const [id, px, py] of moves) tryKrnl('node', 'set-position', id, '--x', Math.round(px), '--y', Math.round(py));

// ------------------------------------------------------- headers and notes ----
const textIds = () => new Set(json('node', 'list').filter((n) => n.kind === 'text').map((n) => n.id));
const added = (args) => { const before = textIds(); tryKrnl(...args); return [...textIds()].filter((id) => !before.has(id)); };
for (const b of headers) state.texts.push(...added(['text', 'add', '--text', b.label, '--at', `${left + PAD + NOTE + startX[b.i]},${top}`]));
for (const p of plans) {
  if (!p.want.note) continue;
  const old = state.notes[p.frame.label];
  if (old) tryKrnl('node', 'remove', old, '--force');
  const [id] = added(['text', 'add', '--sticky', '--text', p.want.note, '--at', `${left + PAD},${p.y + HEAD}`]);
  if (id) { state.notes[p.frame.label] = id; tryKrnl('text', 'resize', id, '--w', '260', '--h', '128'); }
}
writeFileSync(STATE, JSON.stringify({ [board.board.id]: state, ...Object.fromEntries(Object.entries(saved).filter(([k]) => k !== board.board.id && k !== 'texts' && k !== 'notes')) }, null, 2));

console.log(`Placed ${moves.length} things in ${plans.length} frames, ${headers.length} date columns.`);
console.log('To take it back: krnl backup list, then krnl backup restore <id of the copy made just now>.');
console.log(tryKrnl('arrange', 'check').trim());
