// "Doing it yourself": the stunt floor. The actor does their own stunt, and the run crosses a
// set the coordinator has rigged — squibs under the dressing, breakaway glass, cable runs. The
// dressing hides all of it from the camera and from you. What you have is the coordinator's
// tape: on every clear spot a strip with a number, how many rigs are one step from it. You walk
// from the start mark to the crash mat, one step at a time, and only onto floor you can prove.
//
// The rule this day was rebuilt to (ROADMAP Step 3, 8 Nov): it cannot be guessed and it cannot
// be memorised. So the board is dealt fresh every time, and only a board that can be WALKED by
// reasoning is dealt at all: from the opening, at every point there is a square the numbers
// prove safe, and those squares reach the mat. The other puzzle like this one, FrameCheck, was
// measured at 10-46% boards with more than one answer, because it placed the hazards and hoped.
// This one places them and then plays them, and throws away every board the solver below cannot
// walk. tests/probes/probe_stunt_floor.mjs checks every step it took with a second solver that
// shares no code with this one.
//
// The solver is deliberately human-sized: one number at a time, and two numbers that overlap.
// It never counts the whole floor and never tries every case, so no board needs more than a
// player can see by looking at two pieces of tape.
//
// Plain .js, no React: the day (ui/components/StuntDay.jsx), the screen it draws
// (StuntFloorScreen.jsx) and tests/test_stunt_floor.mjs all call it.

export const COLS = 6;
export const ROWS = 7;
const N = COLS * ROWS;
const rc = (i) => [Math.floor(i / COLS), i % COLS];

const AROUND = Array.from({ length: N }, (_, i) => {
  const [r, c] = rc(i); const out = [];
  for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
    if (!dr && !dc) continue;
    const rr = r + dr, cc = c + dc;
    if (rr >= 0 && cc >= 0 && rr < ROWS && cc < COLS) out.push(rr * COLS + cc);
  }
  return out;
});
export const around = (i) => AROUND[i];
export const far = (a, b) => { const [r1, c1] = rc(a), [r2, c2] = rc(b); return Math.max(Math.abs(r1 - r2), Math.abs(c1 - c2)); };

// What the tape on a square says: how many of the eight touching it are rigged.
export function tape(board, i) { let n = 0; for (const j of AROUND[i]) if (board.rig[j]) n++; return n; }

// How hard the day is moves the number of rigs and the length of the take. One place, read by the
// component and the probe, and by the rules on the brief.
export const rigsFor = (d = 1) => Math.max(7, Math.min(13, Math.round(10 + (d - 1) * 3)));
export const secondsFor = (d = 1) => Math.round(Math.max(45, Math.min(95, 80 - (d - 1) * 25)));
const KINDS = ['squib', 'glass', 'cable'];
const LEAN = 2.5;   // how much likelier a rig is on the straight line from the mark to the mat

// Step onto a square. Clear floor with nothing around it opens up on its own (the eight around
// a 0 cannot be rigged), which is the only time a square is cleared without being stepped on.
// Returns the squares newly cleared, in the order they opened.
export function stepOn(board, open, i) {
  if (open[i] || board.rig[i]) return [];
  const out = []; const stack = [i];
  while (stack.length) {
    const j = stack.pop();
    if (open[j] || board.rig[j]) continue;
    // The mat is the last step and you take it yourself: clear floor beside it does not open it.
    if (j === board.landing && j !== i) continue;
    open[j] = true; out.push(j);
    if (j !== board.landing && tape(board, j) === 0) for (const k of AROUND[j]) if (!open[k]) stack.push(k);
  }
  return out;
}
// Which squares can be stepped on now: hidden ones touching the floor you have already cleared.
export function reachable(open, i) { return !open[i] && AROUND[i].some((j) => open[j]); }

// ── the solver ────────────────────────────────────────────────────────────────
// Reads only what a player can see: the open squares and their tape. Returns what can be proven
// right now — safe squares and rigged ones — and how (one number, or two that overlap).
export function prove(board, open, knownRig = {}) {
  const safe = new Map(), rigged = new Map();
  const cons = [];
  for (let i = 0; i < N; i++) {
    if (!open[i] || i === board.landing) continue;
    let need = tape(board, i); const cells = [];
    for (const j of AROUND[i]) {
      if (open[j]) continue;
      if (knownRig[j]) { need--; continue; }
      if (j === board.landing || j === board.start) continue;   // the mat and the mark are never rigged
      cells.push(j);
    }
    if (cells.length) cons.push({ at: i, need, cells });
  }
  // One number at a time.
  for (const k of cons) {
    if (k.need === 0) for (const j of k.cells) if (!safe.has(j)) safe.set(j, { how: 'one', from: [k.at] });
    if (k.need === k.cells.length) for (const j of k.cells) if (!rigged.has(j)) rigged.set(j, { how: 'one', from: [k.at] });
  }
  if (safe.size || rigged.size) return { safe, rigged };
  // Two that overlap: if every square one of them can see, the other can see too, the difference
  // carries the difference of the two numbers.
  for (const a of cons) for (const b of cons) {
    if (a === b || a.cells.length >= b.cells.length) continue;
    if (!a.cells.every((j) => b.cells.includes(j))) continue;
    const rest = b.cells.filter((j) => !a.cells.includes(j));
    const diff = b.need - a.need;
    if (diff === 0) for (const j of rest) if (!safe.has(j)) safe.set(j, { how: 'two', from: [a.at, b.at] });
    if (diff === rest.length) for (const j of rest) if (!rigged.has(j)) rigged.set(j, { how: 'two', from: [a.at, b.at] });
  }
  if (safe.size || rigged.size) return { safe, rigged };
  // And the same with two that only partly overlap: when b needs more in its own squares than they
  // can hold without the shared ones, or a can put no more in the shared ones than b allows.
  for (const a of cons) for (const b of cons) {
    if (a === b) continue;
    const both = a.cells.filter((j) => b.cells.includes(j));
    if (!both.length) continue;
    const onlyA = a.cells.filter((j) => !both.includes(j));
    const onlyB = b.cells.filter((j) => !both.includes(j));
    // a's rigs in the shared squares are at least a.need - |onlyA|; b can take at most b.need there.
    // If those meet, the shared squares carry exactly that, b's own squares carry the rest.
    const minShared = a.need - onlyA.length;
    if (minShared > 0 && minShared === b.need) {
      for (const j of onlyB) if (!safe.has(j)) safe.set(j, { how: 'two', from: [a.at, b.at] });
      for (const j of onlyA) if (!rigged.has(j)) rigged.set(j, { how: 'two', from: [a.at, b.at] });
    }
  }
  return { safe, rigged };
}

// Walks the board the way a careful player does: everything the tape proves safe gets stepped on,
// everything it proves rigged gets chalked, and round again until the mat is in reach or nothing
// more can be proven. `waves` is how many rounds of looking it took, which is what makes a board
// a puzzle rather than a corridor.
export function walk(board) {
  const open = {}; const knownRig = {}; const steps = []; let waves = 0; let two = 0;
  stepOn(board, open, board.start);
  const there = () => AROUND[board.landing].some((j) => open[j]);
  while (!there()) {
    const { safe, rigged } = prove(board, open, knownRig);
    if (!safe.size && !rigged.size) return { reached: false, steps, waves, two, open, knownRig };
    waves++;
    for (const [j, why] of rigged) { knownRig[j] = true; if (why.how === 'two') two++; }
    for (const [j, why] of safe) {
      if (board.rig[j]) throw new Error(`the solver proved a rigged square safe: ${j}`);
      if (open[j]) continue;
      steps.push({ i: j, how: why.how, from: why.from });
      if (why.how === 'two') two++;
      stepOn(board, open, j);
    }
  }
  steps.push({ i: board.landing, how: 'mat' });
  return { reached: true, steps, waves, two, open, knownRig };
}

// Running straight for the mat without reading a number, which is what anybody does who has not
// understood the tape. Ties broken one way or the other. The deal refuses a board this walk
// survives: the coordinator rigs the obvious line, which is what the stunt is.
function headlong(board, tie) {
  const open = {}; stepOn(board, open, board.start);
  for (let g = 0; g < N; g++) {
    const next = [];
    for (let i = 0; i < N; i++) if (reachable(open, i)) next.push(i);
    if (next.includes(board.landing)) return true;
    next.sort((a, b) => far(a, board.landing) - far(b, board.landing) || (a - b) * tie);
    if (board.rig[next[0]]) return false;
    stepOn(board, open, next[0]);
  }
  return false;
}

// One board. The mark is on the bottom row and nothing touches it, so the run opens up; the mat
// is on the top row and is never rigged. The rigs lean towards the straight line between the two,
// because that is where the stunt is. Then it is walked, and dealt only if the walk reaches the
// mat, the opening alone does not, it takes some looking, and running at it blind does not work.
export function dealFloor(d = 1, rnd = Math.random) {
  const want = rigsFor(d);
  const minWaves = d >= 1.3 ? 4 : 3;
  for (let tries = 0; tries < 6000; tries++) {
    const rigs = tries > 4000 ? Math.max(5, want - 2) : want;
    const start = (ROWS - 1) * COLS + Math.floor(rnd() * COLS);
    const landing = Math.floor(rnd() * COLS);
    const keep = new Set([start, landing, ...AROUND[start]]);
    const [r1, c1] = rc(start), [r2, c2] = rc(landing);
    const len2 = (r2 - r1) ** 2 + (c2 - c1) ** 2;
    const weight = [];
    for (let i = 0; i < N; i++) {
      if (keep.has(i)) { weight.push(0); continue; }
      const [r, c] = rc(i);
      const t = Math.max(0, Math.min(1, ((r - r1) * (r2 - r1) + (c - c1) * (c2 - c1)) / len2));
      const off = Math.hypot(r - (r1 + t * (r2 - r1)), c - (c1 + t * (c2 - c1)));
      weight.push(1 + LEAN * Math.max(0, 1 - off / 2));
    }
    const rig = {}; const kind = {};
    for (let k = 0; k < rigs; k++) {
      let x = rnd() * weight.reduce((a, b) => a + b, 0), i = 0;
      while (i < N - 1 && (x >= weight[i] || !weight[i])) { x -= weight[i]; i++; }
      while (!weight[i] && i > 0) i--;   // the rounding at the very end of the sum, never a kept square
      rig[i] = true; kind[i] = KINDS[Math.floor(rnd() * KINDS.length)]; weight[i] = 0;
    }
    const board = { cols: COLS, rows: ROWS, start, landing, rig, kind, rigs };
    const opening = {}; stepOn(board, opening, start);
    if (AROUND[landing].some((j) => opening[j])) continue;
    const w = walk(board);
    if (!w.reached || w.waves < minWaves) continue;
    if (headlong(board, 1) || headlong(board, -1)) continue;
    board.waves = w.waves; board.route = w.steps.length;
    return board;
  }
  // Never reached in the probe's hundred thousand boards; here so a run can never hang a shoot.
  throw new Error('no stunt floor could be dealt');
}

// How far along the run you are: from where the floor stood open when the take began (0) to the
// mat (1), by the nearest square you have cleared. Counted from the opening, not the mark, so
// pressing nothing at all is no progress.
const nearest = (board, open) => { let best = N; for (let i = 0; i < N; i++) if (open[i]) best = Math.min(best, far(i, board.landing)); return best; };
export function progressOf(board, open) {
  const opening = {}; stepOn(board, opening, board.start);
  const from = nearest(board, opening);
  return Math.max(0, Math.min(1, (from - nearest(board, open)) / Math.max(1, from)));
}

// ── the run: one set of rules for the screen and for the score ────────────────
// The screen draws and records; it decides nothing. It holds a `run` from startRun, passes every
// tap through act(), draws what comes back, and when the take ends hands the log of taps to the
// day (ui/components/StuntDay.jsx), which scores it with scoreRun. scoreRun replays the same log
// through the same act(), so a screen cannot change a rule or a number by drawing it differently.
// The contract for whoever draws the screen: extracted/docs/handoffs/stunt-minefield-screen.md.
export const WHY = {
  over: 'The take is over.',
  far: 'Too far. You can only step next to floor you have already cleared.',
  chalked: 'You chalked that one as a rig. Tap it in chalk mode to rub it out first.',
  clear: 'That floor is clear: there is nothing there to chalk.',
  mat: 'That is the mat. Nothing under it.',
  what: 'Not a square on this floor.',
};
// What the screen may show of each open square: its tape. The mat has none, and nothing about a
// hidden square is in here until the take is over.
function tapesOf(board, open) { const t = {}; for (let i = 0; i < N; i++) if (open[i] && i !== board.landing) t[i] = tape(board, i); return t; }
export function startRun(board) {
  const open = {}; stepOn(board, open, board.start);
  return { open, tape: tapesOf(board, open), chalk: {}, at: board.start, over: null, blown: null, steps: 0 };
}
// One tap. Returns { ok, run, why, opened }: ok false and a reason when the tap is refused (the
// run is unchanged), and the squares a step cleared, in order, when it is not.
//   { type: 'step', i }   step onto square i
//   { type: 'chalk', i }  chalk square i as a rig, or rub the chalk off it
export function act(board, run, a) {
  const no = (why) => ({ ok: false, run, why, opened: [] });
  if (run.over) return no(WHY.over);
  const i = a && a.i;
  if (!Number.isInteger(i) || i < 0 || i >= N) return no(WHY.what);
  if (a.type === 'chalk') {
    if (run.open[i]) return no(WHY.clear);
    if (i === board.landing) return no(WHY.mat);
    const chalk = { ...run.chalk };
    if (chalk[i]) delete chalk[i]; else chalk[i] = true;
    return { ok: true, run: { ...run, chalk }, why: null, opened: [] };
  }
  if (a.type !== 'step') return no(WHY.what);
  // Back onto floor you have cleared: you stand there, nothing else happens.
  if (run.open[i]) return { ok: true, run: { ...run, at: i }, why: null, opened: [] };
  if (run.chalk[i]) return no(WHY.chalked);
  if (!reachable(run.open, i)) return no(WHY.far);
  const steps = run.steps + 1;
  if (i === board.landing) return { ok: true, run: { ...run, at: i, steps, over: 'landed' }, why: null, opened: [] };
  if (board.rig[i]) return { ok: true, run: { ...run, at: i, steps, over: 'hurt', blown: i }, why: null, opened: [] };
  const open = { ...run.open };
  const opened = stepOn(board, open, i);
  return { ok: true, run: { ...run, open, tape: tapesOf(board, open), at: i, steps }, why: null, opened };
}
// The take, scored from the screen's log. `t` is milliseconds of real time since the take began;
// anything after `seconds` is after the cut and does not count. Taps are replayed in time order
// and the first one that ends the run ends it.
export function scoreRun(board, log, seconds) {
  const limit = Math.max(1, seconds) * 1000;
  const taps = (Array.isArray(log) ? log : [])
    .filter((a) => a && Number.isFinite(a.t) && a.t <= limit)
    .map((a, k) => ({ a, k })).sort((x, y) => x.a.t - y.a.t || x.k - y.k).map((x) => x.a);
  let run = startRun(board); let end = null;
  for (const a of taps) {
    run = act(board, run, a).run;
    if (run.over) { end = Math.max(0, a.t); break; }
  }
  const outcome = run.over || 'cut';
  const left = outcome === 'landed' ? 1 - end / limit : 0;
  const progress = progressOf(board, run.open);
  return { score: stuntScore(outcome, { left, progress }), outcome, left, progress, run };
}

// The score, in one place, so the probe scores a strategy exactly as the screen does.
//   landed: on the mat, with `left` (0..1) of the take still running
//   hurt:   stepped on a rig. Under 30, which is the line resolveScene hurts you at (sc.risky)
//   cut:    the take ran out before the mat. They have what you did and the double does the rest:
//           never under 30, because standing still is not landing badly
export function stuntScore(outcome, { left = 0, progress = 0 } = {}) {
  const c = (v) => Math.max(0, Math.min(100, Math.round(v)));
  if (outcome === 'landed') return c(70 + 30 * Math.max(0, Math.min(1, left)));
  if (outcome === 'hurt') return c(4 + 20 * progress);
  return c(32 + 18 * progress);
}
