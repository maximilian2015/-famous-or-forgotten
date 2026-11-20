// The stunt floor ("Doing it yourself", systems/career/stuntfloor.js): every board it deals can be
// walked to the mat by reasoning, and no fixed way of pressing does well across boards.
//
// The instrument is not the thing it measures. The deal walks each board with its own solver and
// throws away the ones it cannot walk, so asking that same solver whether the boards are walkable
// would prove nothing. This file has its own checker that shares no code with the deal: it reads
// only what the screen shows at each moment (the open squares, their tape, the mark and the mat)
// and tries EVERY arrangement of rigs that fits those numbers. A square is proven safe only if it
// is clear in all of them. Every step of the deal's route is held to that, at the moment it is
// taken, and the route has to end on the mat.
//
// The other puzzle like this (FrameCheck, "Something in the shot") measured 10-46% boards with
// more than one answer. The bar here is none in all of them.
//
//   node tests/test_stunt_floor.mjs          3000 boards, the suite's run
//   node tests/test_stunt_floor.mjs 30000    the long one
import './helpers/seeded.mjs';
import { dealFloor, walk, stuntScore, rigsFor, secondsFor, startRun, act, scoreRun, WHY, COLS, ROWS } from '../src/systems/career/stuntfloor.js';

let fails = 0;
const ok = (n, c, e = '') => { if (!c) { fails++; console.log('FAIL  ' + n + (e !== '' ? ' :: ' + e : '')); } else console.log('ok    ' + n); };
const COUNT = Number(process.argv[2]) || 3000;
const DIFFS = [0.55, 0.8, 1, 1.3, 1.6, 2.2];

// ── the checker's own floor: nothing imported from the deal ───────────────────
const W = 6, H = 7, CELLS = W * H;
const nb = (i) => { const r = Math.floor(i / W), c = i % W, o = [];
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { if (!a && !b) continue; const R = r + a, C = c + b; if (R >= 0 && C >= 0 && R < H && C < W) o.push(R * W + C); }
  return o; };
const NB = Array.from({ length: CELLS }, (_, i) => nb(i));
const count = (board, i) => NB[i].filter((j) => board.rig[j]).length;
// What clearing a square shows: it, and if its tape says 0, everything around it, except the mat.
function clear(board, seen, i) {
  const todo = [i];
  while (todo.length) {
    const j = todo.pop();
    if (seen[j]) continue;
    if (board.rig[j]) throw new Error('cleared a rig');
    if (j === board.landing && j !== i) continue;
    seen[j] = count(board, j);
    if (j !== board.landing && seen[j] === 0) NB[j].forEach((k) => { if (seen[k] == null) todo.push(k); });
  }
}
// Every arrangement of rigs on the hidden squares that fits the tape now showing. Returns, for each
// square some number touches, whether it can be a rig and whether it can be clear. A hidden square
// no number touches can be anything, and the mat and the mark are known to be clear.
function cases(board, seen) {
  const known = (j) => j === board.landing || j === board.start;
  const rules = [];
  for (let i = 0; i < CELLS; i++) {
    if (seen[i] == null || i === board.landing) continue;
    const vars = NB[i].filter((j) => seen[j] == null && !known(j));
    if (vars.length) rules.push({ need: seen[i], vars });
    else if (seen[i] !== 0 && NB[i].every((j) => seen[j] != null || known(j))) return null;   // a number nothing can satisfy
  }
  const vars = [...new Set(rules.flatMap((r) => r.vars))];
  // Order the squares so each rule is finished as early as possible, and prune as it goes.
  vars.sort((a, b) => rules.filter((r) => r.vars.includes(b)).length - rules.filter((r) => r.vars.includes(a)).length);
  const idx = new Map(vars.map((v, k) => [v, k]));
  const by = vars.map((v) => rules.filter((r) => r.vars.includes(v)));
  const val = Array.from({ length: vars.length }, () => -1);
  const canRig = Array.from({ length: vars.length }, () => false), canClear = Array.from({ length: vars.length }, () => false);
  let found = 0;
  const fits = (r) => { let s = 0, open = 0; for (const v of r.vars) { const x = val[idx.get(v)]; if (x < 0) open++; else s += x; } return s <= r.need && s + open >= r.need; };
  const go = (k) => {
    if (k === vars.length) { found++; val.forEach((x, n) => { if (x) canRig[n] = true; else canClear[n] = true; }); return; }
    for (const x of [0, 1]) { val[k] = x; if (by[k].every(fits)) go(k + 1); }
    val[k] = -1;
  };
  go(0);
  if (!found) return null;
  const out = new Map(); vars.forEach((v, n) => out.set(v, { rig: canRig[n], clear: canClear[n] }));
  return out;
}

// ── 1. every step of every route is proven, and every route ends on the mat ───
const boards = [];
let steps = 0, unproven = 0, offFloor = 0, notThere = 0, badKeep = 0, badTape = 0, broke = 0, worst = '';
const routes = [];
const t0 = Date.now();
for (let k = 0; k < COUNT; k++) {
  const d = DIFFS[k % DIFFS.length];
  const board = dealFloor(d);
  boards.push({ board, d });
  if (board.rig[board.start] || board.rig[board.landing] || NB[board.start].some((j) => board.rig[j])) badKeep++;
  if (Object.keys(board.rig).length !== board.rigs || board.rigs > rigsFor(d)) badTape++;
  const route = walk(board).steps.map((s) => s.i);
  routes.push(route);
  const seen = {}; clear(board, seen, board.start);
  for (const i of route) {
    steps++;
    if (seen[i] != null) continue;
    if (!NB[i].some((j) => seen[j] != null)) { offFloor++; break; }   // a step with nothing cleared beside it
    if (i === board.landing) { clear(board, seen, i); break; }
    const c = cases(board, seen);
    if (!c) { broke++; break; }
    const at = c.get(i);
    if (!at || at.rig) { unproven++; if (!worst) worst = `board ${k}, square ${i}`; break; }
    clear(board, seen, i);
  }
  if (seen[board.landing] == null) notThere++;
}
const ms = Date.now() - t0;
console.log(`      ${COUNT} boards, ${steps} steps checked by trying every arrangement, ${ms} ms`);
ok(`every step on every route was proven safe from what the screen showed at the time (${COUNT} boards)`, unproven === 0, `${unproven} not proven, first ${worst}`);
ok('and every route ends on the mat', notThere === 0, `${notThere} did not`);
ok('no step was off the cleared floor', offFloor === 0, String(offFloor));
ok('the numbers on every board fit at least one arrangement (the checker is reading them right)', broke === 0, String(broke));
ok('the mark, the eight around it and the mat are never rigged', badKeep === 0, String(badKeep));
ok('as many rigs as the difficulty says, never more', badTape === 0, String(badTape));

// ── 2. every board is new ────────────────────────────────────────────────────
const sig = new Set(boards.map(({ board }) => `${board.start}|${board.landing}|${Object.keys(board.rig).sort().join(',')}`));
ok('no two boards in the run are the same floor', sig.size === boards.length, `${boards.length - sig.size} repeats`);
const marks = new Set(boards.map(({ board }) => board.start % COLS)), mats = new Set(boards.map(({ board }) => board.landing % COLS));
ok('the mark and the mat move: every column is used for both', marks.size === COLS && mats.size === COLS, `${marks.size}, ${mats.size}`);

// ── 3. no fixed way of pressing does well ────────────────────────────────────
// Scored exactly as the screen scores, and given the whole clock (left = 1): instant, which is
// the best any of them could do. A rig is the take ending on you; running out of moves, or
// pressing nothing, is the cut.
const far = (a, b) => Math.max(Math.abs(Math.floor(a / W) - Math.floor(b / W)), Math.abs(a % W - b % W));
// From the floor that stood open when the take began, as the screen counts it.
const nearestTo = (board, seen) => Math.min(...Object.keys(seen).map((i) => far(+i, board.landing)));
const progress = (board, seen) => { const first = {}; clear(board, first, board.start); const f = nearestTo(board, first); return Math.max(0, (f - nearestTo(board, seen)) / f); };
function play(board, choose) {
  const seen = {}; clear(board, seen, board.start);
  for (let n = 0; n < CELLS; n++) {
    const next = [];
    for (let i = 0; i < CELLS; i++) if (seen[i] == null && NB[i].some((j) => seen[j] != null)) next.push(i);
    if (next.includes(board.landing)) return stuntScore('landed', { left: 1 });
    const i = choose(next, board, seen);
    if (i == null) break;
    if (board.rig[i]) return stuntScore('hurt', { progress: progress(board, seen) });
    clear(board, seen, i);
  }
  return stuntScore('cut', { progress: progress(board, seen) });
}
const row = (i) => Math.floor(i / W), col = (i) => i % W;
let tapList = [];
const STRATEGIES = {
  'straight at the mat': (n, b) => n.sort((x, y) => far(x, b.landing) - far(y, b.landing) || x - y)[0],
  'straight at the mat, the other way round': (n, b) => n.sort((x, y) => far(x, b.landing) - far(y, b.landing) || y - x)[0],
  'towards the mat, any of the nearest': (n, b) => { const m = Math.min(...n.map((x) => far(x, b.landing))); const c = n.filter((x) => far(x, b.landing) === m); return c[Math.floor(Math.random() * c.length)]; },
  'straight up from the mark': (n, b) => n.sort((x, y) => row(x) - row(y) || Math.abs(col(x) - col(b.start)) - Math.abs(col(y) - col(b.start)))[0],
  'up the left wall': (n) => n.sort((x, y) => col(x) - col(y) || x - y)[0],
  'up the right wall': (n) => n.sort((x, y) => col(y) - col(x) || x - y)[0],
  'along the nearest wall': (n, b) => n.sort((x, y) => Math.min(col(x), W - 1 - col(x)) - Math.min(col(y), W - 1 - col(y)) || far(x, b.landing) - far(y, b.landing))[0],
  'anywhere in reach': (n) => n[Math.floor(Math.random() * n.length)],
  // The memorised route: the squares that were safe on the last board, pressed in the same order.
  'the last board\'s route, from memory': (n) => tapList.find((i) => n.includes(i)) ?? null,
  'pressing nothing': () => null,
};
const results = {};
for (const [name, choose] of Object.entries(STRATEGIES)) {
  let sum = 0, landed = 0, hurt = 0;
  boards.forEach(({ board }, k) => {
    tapList = k ? routes[k - 1] : [];
    const n = play(board, choose); sum += n; if (n >= 70) landed++; if (n < 30) hurt++;
  });
  results[name] = { avg: sum / boards.length, landed: landed / boards.length, hurt: hurt / boards.length };
}
const reasoned = boards.reduce((s, { board }, k) => s + play(board, (n) => { const r = routes[k].find((i) => n.includes(i)); return r ?? null; }), 0) / boards.length;
for (const [name, r] of Object.entries(results)) console.log(`      ${name.padEnd(42)} avg ${r.avg.toFixed(1).padStart(5)}   on the mat ${(r.landed * 100).toFixed(0).padStart(3)}%   hurt ${(r.hurt * 100).toFixed(0).padStart(3)}%`);
console.log(`      ${'reading the tape'.padEnd(42)} avg ${reasoned.toFixed(1).padStart(5)}`);
ok('reading the tape, at the same speed, lands every time', reasoned === 100, reasoned.toFixed(1));
for (const [name, r] of Object.entries(results)) ok(`a fixed way of pressing scores low across boards: ${name}`, r.avg <= 35 && r.landed <= 0.12, `avg ${r.avg.toFixed(1)}, on the mat ${(r.landed * 100).toFixed(0)}%`);

// ── 4. the score, and the line resolveScene hurts you at ─────────────────────
const hurtMax = stuntScore('hurt', { progress: 1 }), cutMin = stuntScore('cut', { progress: 0 });
ok('a rig is always under 30, so it always hurts (scenes.js: sc.risky && q < 30)', hurtMax < 30, String(hurtMax));
ok('running out of take never is, so standing still never hurts', cutMin >= 30, String(cutMin));
ok('the mat at the last second still beats any cut', stuntScore('landed', { left: 0 }) >= 70 && stuntScore('cut', { progress: 1 }) < 70);
ok('the mat with the whole take left is a hundred', stuntScore('landed', { left: 1 }) === 100);
ok('a harder day is more rigs and a shorter take', rigsFor(2) > rigsFor(1) && secondsFor(2) < secondsFor(1) && rigsFor(0.55) <= rigsFor(1));
ok('the board is the size the checker thinks it is', COLS === W && ROWS === H);

// ── 5. the screen's taps, through act() and scoreRun() ──────────────────────
// The screen decides nothing: every tap goes through act(), and the day scores the screen's log by
// replaying it through act() again. So these are the rules the player meets.
{
  const { board, d } = boards[0];
  const route = routes[0];
  const r0 = startRun(board);
  ok('the take starts with the opening cleared and the mark under you', r0.open[board.start] && r0.at === board.start && !r0.over);
  ok('the screen is given the tape of every open square and nothing about the rest',
    Object.keys(r0.tape).every((i) => r0.open[i]) && Object.keys(r0.open).filter((i) => +i !== board.landing).every((i) => r0.tape[i] === count(board, +i)) && !('rig' in r0));
  const farOff = [...Array(CELLS).keys()].find((i) => !r0.open[i] && !NB[i].some((j) => r0.open[j]));
  const tooFar = act(board, r0, { type: 'step', i: farOff });
  ok('a square away from the cleared floor is refused, and says why', !tooFar.ok && tooFar.why === WHY.far && tooFar.run === r0);
  const first = route.find((i) => !r0.open[i]);
  const chalked = act(board, r0, { type: 'chalk', i: first }).run;
  const onChalk = act(board, chalked, { type: 'step', i: first });
  ok('a chalked square refuses a step, and says why', !onChalk.ok && onChalk.why === WHY.chalked);
  const rubbed = act(board, chalked, { type: 'chalk', i: first }).run;
  ok('chalking it again rubs it out, and then it can be stepped on', !rubbed.chalk[first] && act(board, rubbed, { type: 'step', i: first }).ok);
  ok('clear floor cannot be chalked, and the mat cannot be either',
    act(board, r0, { type: 'chalk', i: board.start }).why === WHY.clear && act(board, r0, { type: 'chalk', i: board.landing }).why === WHY.mat);
  const back = act(board, r0, { type: 'step', i: board.start });
  ok('stepping back onto cleared floor only moves you', back.ok && back.run.steps === 0 && !back.run.over);
  const rig = Object.keys(board.rig).map(Number).find((i) => NB[i].some((j) => r0.open[j]));
  if (rig != null) {
    const hurt = act(board, r0, { type: 'step', i: rig });
    ok('a rig ends the take on you', hurt.ok && hurt.run.over === 'hurt' && hurt.run.blown === rig);
    ok('and after that nothing more can be pressed', act(board, hurt.run, { type: 'step', i: board.start }).why === WHY.over);
  }
  // The deal's own route, tapped one second apart: on the mat, scored by the clock.
  const secs = secondsFor(d);
  const taps = route.map((i, k) => ({ t: (k + 1) * 1000, type: 'step', i }));
  const res = scoreRun(board, taps, secs);
  ok('the route, tapped through the screen, ends on the mat', res.outcome === 'landed', res.outcome);
  ok('and scores what the clock says', res.score === stuntScore('landed', { left: 1 - (route.length * 1000) / (secs * 1000) }), String(res.score));
  const late = taps.map((a, k) => (k === taps.length - 1 ? { ...a, t: secs * 1000 + 1 } : a));
  ok('a tap after the take is over does not count: the last step a second too late is a cut', scoreRun(board, late, secs).outcome === 'cut');
  ok('the log is replayed in time order, whatever order the screen sent it in', scoreRun(board, taps.slice().reverse(), secs).score === res.score);
  ok('a tap after the mat changes nothing', scoreRun(board, [...taps, { t: route.length * 1000 + 10, type: 'step', i: rig ?? 0 }], secs).score === res.score);
  ok('an empty log is a cut with no progress, and never hurts', scoreRun(board, [], secs).score === stuntScore('cut', { progress: 0 }) && scoreRun(board, null, secs).outcome === 'cut');
  ok('nonsense in the log is refused, not believed',
    scoreRun(board, [{ t: 5, type: 'step', i: 999 }, { t: 6, type: 'teleport', i: board.landing }, { t: NaN, type: 'step', i: board.landing }], secs).outcome === 'cut');
  let replayed = 0;
  boards.slice(0, 300).forEach(({ board: b, d: dd }, k) => { if (scoreRun(b, routes[k].map((i, n) => ({ t: n * 200, type: 'step', i })), secondsFor(dd)).outcome === 'landed') replayed++; });
  ok('every route of the first 300 boards, tapped through act(), lands', replayed === 300, `${replayed}/300`);
}

console.log(fails ? `\n${fails} failed` : '\nall passed');
process.exit(fails ? 1 : 0);
