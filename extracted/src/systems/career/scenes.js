// The day you actually shoot. Maxi: "the set is very boring and it wears you out — and
// minigames, different every time, so they do not repeat; and does it change the turn?"
//
// The stance (production.js) handles the routine months, so nothing here is a monthly
// chore. A shoot throws one to three SCENES across its length — never two months running —
// and a scene is a real day's work with a game in it: the mark, the monologue, the stunt,
// the crying, the one-take, the line they changed on you. What comes out of it moves the
// picture: the shoot quality, the director, and at the top end a MOMENT — the thing a
// critic names in the review and the thing people remember the film for.
//
// Six mechanics, each with its own feel, each skinned by the genre and the part, and
// gated so a horror shoot throws stunts and night work while a drama throws the monologue
// and the tears. The pool is filtered per shoot, so two pictures in a row are not the same
// two days.
import { rint, chance, pick } from '../../engine/rng.js';
import { addTimeline } from '../../engine/timeline.js';
import { sets } from './production.js';
import { setById } from '../../engine/sets.js';
import { skillCap } from './actions.js';
import { pageAt } from './plot/sheet.js';

const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
const stamp = (s) => (s.year || 0) * 12 + (s.month || 0);
// Six lines on a day print this name. A set without a crew — an old save, a fixture, a
// picture rebuilt by a migration — printed "undefined came over afterwards", which is the
// kind of thing a player screenshots.
const lead = (p) => { const c = ((p && p.crew) || [])[0]; return c && c.name ? c : { ...(c || {}), name: 'The director' }; };
const dark = (g) => /Horror|Thriller|Crime/.test(g || '');
const soft = (g) => /Romance|Drama|Musical/.test(g || '');

// game: which mechanic. prompt/detail are written per genre where it matters.
export const SCENES = {
  mark: {
    game: 'timing', label: 'Hit your mark',
    line: (p) => `Two pages, one move, and a chalk cross on the floor you cannot look at. ${lead(p).name} wants it in one.`,
    hint: 'Tap when the light is dead centre.',
    when: () => true, weight: 3,
  },
  takes: {
    game: 'grid', label: 'Take after take',
    line: (p) => `The scene is not working and everybody knows it. You can keep pushing — every take finds something, until one of them does not.`,
    hint: 'Push while it works. Stop before it does not.',
    when: () => true, weight: 3,
  },
  monologue: {
    game: 'rhythm', label: 'The monologue',
    line: (p) => `Four hundred words, no cuts, and the whole crew has stopped moving. It lives or dies on the rhythm.`,
    hint: 'Tap each line as it lands, once.',
    when: (s, p) => soft(p.genre) || p.scale === 'prestige' || /lead|matriarch|character/i.test(p.role || ''), weight: 4,
  },
  tears: {
    game: 'hold', label: 'Crying on cue',
    line: (p) => `They need it on the word, not before it, and then they need it again from the other side.`,
    hint: 'Hold it in the light. Do not let it slip.',
    when: (s, p) => soft(p.genre) || p.scale === 'prestige', weight: 4,
  },
  // The floor is rigged and the coordinator's tape says how many rigs touch each clear spot:
  // walked by reasoning, never guessed (career/stuntfloor.js, ui/components/StuntDay.jsx).
  stunt: {
    game: 'floor', label: 'Doing it yourself',
    line: (p) => `The stunt coordinator walks you through it twice. ${lead(p).name} would rather have your face in the shot than a double's back.`,
    hint: 'Read the tape. Step only where it proves the floor is clear.',
    when: (s, p) => dark(p.genre) || p.scale === 'blockbuster' || p.genre === 'Sci-Fi', weight: 4,
    risky: true,
  },
  improv: {
    game: 'quick', label: 'They changed the line',
    line: (p) => `Your co-star says something that is not in the script and the camera is still rolling. ${lead(p).name} has not called cut.`,
    hint: 'Three seconds. Pick one.',
    when: (s, p) => /Comedy|Drama|Romance/.test(p.genre || '') || (p.crew || []).length > 1, weight: 3,
  },
  oner: {
    game: 'keys', label: 'The one-take',
    line: (p) => `Six minutes, eleven marks, forty people moving around you, and one mistake sends it back to the top.`,
    hint: 'The whole sequence, in order, first time.',
    when: (s, p) => p.scale === 'prestige' || p.scale === 'blockbuster' || p.scale === 'feature', weight: 2,
    hard: true,
  },
  // The three thinking days. Everything above is reaction and precision; these are the
  // work. Written per shoot from the picture itself — career/scenework.js.
  order: {
    game: 'chrono', label: 'Out of order',
    line: (p) => `Nothing is being shot in the order it happens. Six scenes today, and only you have to hold which of them she already knows.`,
    hint: 'Tick the scenes that come after she finds out.',
    when: () => true, weight: 3,
  },
  reading: {
    game: 'lines', label: 'Three lines are yours',
    line: (p) => `The writer is on a plane and three lines are missing off the page. ${lead(p).name} says do what you think.`,
    hint: 'There is no right line. There is one person saying all three.',
    when: (s, p) => soft(p.genre) || p.scale === 'prestige' || p.scale === 'indie' || p.scale === 'festival', weight: 3,
  },
  why: {
    game: 'motive', label: 'Why does she do it',
    line: (p) => `${lead(p).name} will not roll until you answer one question, and then they will spend the day checking whether you meant it.`,
    hint: 'Any answer is defensible. Only one of them is yours.',
    when: (s, p) => p.tier !== 'supporting' || p.scale === 'prestige', weight: 3,
    hard: true,
  },
  // The five that are a puzzle. Maxi asked for game-shaped ones on top of the thinking
  // days — "like minesweeper or battleship" — and the rule is the same: the mechanic has
  // to BE the job. See ui/components/ScenePuzzles.jsx.
  boom: {
    game: 'frame', label: 'Something in the shot',
    line: (p) => `The operator has been through the setups and there is a boom, or a cable, or somebody's reflection in more of them than anybody wants to admit.`,
    hint: 'A clean setup says how many around it are spoiled. Flag the spoiled ones.',
    when: () => true, weight: 3,
  },
  key: {
    game: 'light', label: 'Find your light',
    line: (p) => `${lead(p).name} has lit it and will not tell you where to stand. From in here you cannot see it at all.`,
    hint: 'Stand somewhere. They will say how far off you are.',
    when: () => true, weight: 3,
  },
  assembly: {
    game: 'cut', label: 'In the cutting room',
    line: (p) => `They have let you see the assembly. It is nearly right and some of the shots are the wrong way round, and everybody can feel it and nobody can say which.`,
    hint: 'Swap two at a time. You do not get many.',
    when: (s, p) => p.scale === 'prestige' || p.scale === 'indie' || p.scale === 'festival' || p.tier !== 'supporting', weight: 2,
  },
  read: {
    game: 'pairs', label: 'The table read',
    line: (p) => `Everybody round one table for the first time. Two of the lines on the page are almost the same sentence.`,
    hint: 'Match every line to whoever says it.',
    when: () => true, weight: 3,
  },
  sheet: {
    game: 'nono', label: 'The take sheet',
    line: (p) => `Twenty-five takes and a script supervisor's notes that say how many good ones ran together, and nothing else.`,
    hint: 'The numbers are runs of good takes, by row and by column.',
    when: (s, p) => p.scale !== 'episode' && p.scale !== 'oneoff', weight: 2,
    hard: true,
  },
  night: {
    game: 'timing', label: 'The night shoot',
    line: (p) => `Third night in a row. It is four in the morning, the rain machine is on, and nobody has said a kind word since Tuesday.`,
    hint: 'The window is small and it is getting smaller.',
    when: (s, p) => dark(p.genre) || p.scale === 'blockbuster', weight: 2,
    hard: true, draining: true,
  },
};
export const SCENE_IDS = Object.keys(SCENES);

// ── how each of them is actually played ───────────────────────────────────────
// Maxi, looking at a nonogram: "вот как играть это, каждую игру надо объяснять?" Yes, and it
// was not being done. Every scene had a `hint`, and the hints are mood — "the numbers are runs
// of good takes" tells you what you are looking at and nothing about what to DO. For a timing
// bar that is fine, because a bar moving across a green band explains itself. For a nonogram
// it is not: the rule that makes it solvable is that "1 1" means two separate runs with at
// least one bad take between them, and nobody who has not met one before will guess that.
//
// Rules belong to the MECHANIC, not the scene — sixteen scenes share twelve games, and the
// take sheet and the crossword are the same puzzle wearing different clothes.
// Written from the components, not from memory. The first pass of this had a long-press in
// FrameCheck, a probe in FindTheLight, training widening the timing band, "one bad take ends
// the scene" for a game that scores it zero, and a motive puzzle described as one question with
// four answers when it is a consistency test across three. Every one of those was invented, and
// a rule that is wrong is worse than no rule: the player trusts it and loses the scene by it.
// If one of these games changes, this changes with it.
export const RULES = {
  timing: ['A marker runs back and forth across the bar. Tap the bar to stop it.',
    'Anywhere in the green is a take, and dead centre is the best one.',
    'The harder the day, the narrower the green.'],
  grid: ['Twelve takes. Most of them work, some fall flat, and you cannot tell which until you tap it.',
    'The more that work, the better the scene — but one that falls flat and the whole thing is a zero.',
    'The first is always safe. After that you can stop and keep what you have at any point.'],
  rhythm: ['A line appears and you press Say it. Then the next one.',
    'The sooner after it appears, the better it lands. A line you never press is a line you dropped, and pressing again before the next one treads on the one you just said.'],
  hold: ['Holding lifts the mark. Letting go lets it fall, and it drifts on its own besides.',
    'Keep it in the gold band. You are scored on how much of the take it spent in there, not on where it ends up.'],
  keys: ['The sequence plays once. Watch it, then tap it back in order.',
    'There is a clock, and one wrong move ends the take where it stands.'],
  // Off act() and scoreRun() in career/stuntfloor.js. The first two are the ones the brief shows.
  floor: ['The floor is rigged under the dressing. Every square you clear has tape on it: how many of the eight touching it hide a rig. A 0 clears the squares round it by itself.',
    'Step only next to floor you have already cleared, and get to the mat. Step on a rig and the take ends there: you land badly, which costs health and days.',
    'Chalk a rig marks a square for yourself. A chalked square cannot be stepped on until you tap it again in chalk mode.',
    'The camera is rolling: the sooner you are on the mat, the better the take. If the time runs out they cut, and the double does the rest.'],
  quick: ['Three ways to play it and a few seconds to choose. None of them is wrong on the page.',
    'Letting the clock run out is worse than any of them.'],
  chrono: ['Six scenes in the order they are being SHOT, which is not the order they happen.',
    'Tick every one that takes place AFTER she finds out, and leave the rest alone.',
    'All six right is a different take from five.'],
  lines: ['Three lines are missing and you choose them on the day.',
    'No option is wrong. What is wrong is three that sound like three different people. Pick a reading and hold it for all three.'],
  motive: ['First: why she does it. Every answer is defensible, so pick the one you believe.',
    'Then the day asks you twice more. You are not scored on which motive you chose, only on whether the beats after it were played by the person who chose it.'],
  frame: ['A grid of camera setups. Some have a boom or a cable in shot and are spoiled.',
    'The ones the operator has cleared show a number: how many of the eight touching them are spoiled.',
    'The rest show a ?. Flag the spoiled ones among those, and leave the clean ones alone: a wrong flag costs exactly what a miss costs.'],
  light: ['The key is on one square and you cannot see it from in here.',
    'Stand somewhere and they tell you how close: warm is one square off, cool is two, dark is further.',
    'They never tell you which direction. A few goes, then they shoot it where you are standing.'],
  cut: ['The assembly, shot by shot, in the wrong order. Tap two shots to swap them.',
    'A few swaps, and the screen counts them. Fewer is better — lock it as soon as it reads right.'],
  pairs: ['Every line on the page and everybody at the table, face down.',
    'Turn over a line and then whoever says it. Wrong and they both turn back, and every wrong pair costs you.'],
  nono: ['Twenty-five takes in a grid, and the numbers are RUNS of good ones.',
    'A 3 on a row means three good takes together somewhere in it.',
    '1 1 means two runs of one, with at least one bad take between them.',
    'Tap a square to mark it good. Any answer that fits every number counts.'],
};
export function rulesFor(game) { return RULES[game] || null; }

// Which scenes this shoot can throw at all — rolled once, so a picture has a character.
// ── and what you decide to DO with the day ────────────────────────────────────
// A relayed note, and it is the right criticism: a scene was a test of whether you could play
// it, and never a question about how. The minigames are good and there are sixteen of them, but
// skill alone is a calculator - the interesting part of a shooting day is that somebody has to
// decide what the scene IS, and the director, the studio and you all want different things.
//
// So every day now asks first. The choice changes the size of the window you are playing for,
// what a good day is worth, what a bad one costs, and whether the thing can become a MOMENT at
// all. Going bigger is how a scene ends up in the trailer and how you lose a director.
export const APPROACHES = {
  written: { id: 'written', label: 'Play it as written',
    blurb: 'What is on the page, the way they blocked it. Nobody will be surprised and nobody will be angry.',
    window: 1, up: 1, down: 1, moment: 1, trust: 1, crowd: 0, prestige: 0 },
  bigger: { id: 'bigger', label: 'Make it bigger',
    blurb: 'Take it further than anybody asked. It is how a scene ends up in the trailer, and how you lose a director.',
    window: 1.3, up: 1.5, down: 1.4, moment: 2.2, trust: -1.4, crowd: 4, prestige: -2 },
  back: { id: 'back', label: 'Strip it back',
    blurb: 'Do almost nothing and trust the camera. The people who care will see it. The Friday crowd may not.',
    window: 1.15, up: 1.15, down: 1.1, moment: 1.4, trust: 0.6, crowd: -4, prestige: 3 },
  change: { id: 'change', label: 'Ask to change the scene',
    blurb: 'You have an idea and enough standing to say it out loud. If they go for it the day is yours.',
    needsBond: 62, window: 0.88, up: 1.35, down: 1.2, moment: 1.8, trust: 0.4, crowd: 1, prestige: 2 },
};
export const APPROACH_ORDER = ['written', 'bigger', 'back', 'change'];

// The quality at which a day becomes a MOMENT — a take the critics will name. One place, read by
// resolveScene and by the card at the end of the day, which used to say so only at 88 whatever
// the approach (going bigger makes one from 72).
export function momentAt(ap) { return Math.max(72, 88 - ((ap || APPROACHES.written).moment - 1) * 13); }

// The words under each choice, read off its own numbers so they cannot drift from it when the
// balance moves. Plain words, no multipliers: the player is an actor, not an accountant.
// `level` is the size of the window (how hard the day is to land); `effects` are what it does
// beyond that, each marked good (true), bad (false) or neither (null). `director` is a first name.
// It used to be four little chips, one of which said "balanced"; Maxi's reviewer asked for fewer
// and larger, and for words that say what the mechanic does.
export function approachSpec(ap, director) {
  const level = ap.window >= 1.25 ? 'Harder' : ap.window > 1.05 ? 'A little harder' : ap.window < 0.95 ? 'Easier' : 'Normal difficulty';
  const effects = [];
  if (ap.up >= 1.4 && ap.down >= 1.3) effects.push({ t: 'a bigger win if it lands', good: true }, { t: 'a bigger loss if it misses', good: false });
  else if (ap.up >= 1.3) effects.push({ t: 'pays more when it lands', good: true });
  if (ap.crowd > 0 && ap.prestige < 0) effects.push({ t: 'the audience over the critics', good: null });
  else if (ap.crowd < 0 && ap.prestige > 0) effects.push({ t: 'the critics over the audience', good: null });
  else if (ap.crowd > 0 && ap.prestige > 0) effects.push({ t: 'a little for the critics and the audience', good: true });
  if (ap.trust < 0) effects.push({ t: `a miss costs you more with ${director || 'the director'}`, good: false });
  if (!effects.length) effects.push({ t: 'no extra risk and no extra reward', good: null });
  return { level, effects };
}

// What the day you just played did, by the same rules resolveScene applies — said on the card at
// the end of the day, before you leave it. `director` is a first name.
export function approachOutcome(id, q, director) {
  const ap = APPROACHES[id] || APPROACHES.written;
  const who = director || 'The director';
  const moment = q >= momentAt(ap);
  let line = null;
  if (id === 'bigger') line = q >= 70 ? `Going bigger landed. ${who} trusts you more for it, and the audience will feel it; the critics a little less.`
    : q >= 50 ? `Going bigger half-landed: some of it will reach the audience.`
    : `Going bigger missed, and it cost you more with ${who} than a quiet miss would have.`;
  else if (id === 'back') line = q >= 70 ? `Stripped back, and it held. The critics will notice; the Friday crowd less so.`
    : `Stripped back, and it did not quite carry. It will read as small to the audience.`;
  else if (id === 'change') line = q >= 70 ? `Your version of the scene worked.`
    : q >= 50 ? `Your version of the scene got there in the end.`
    : `Your version did not land, and ${who} trusts you a little less for it.`;
  return { moment, line };
}
// The fourth one is the relationship paying for itself: you cannot ask a director you barely
// know to rewrite the day. Everything else is always open.
export function approachesFor(s, p) {
  const bond = (lead(p) || {}).bond || 0;
  return APPROACH_ORDER.filter((id) => !APPROACHES[id].needsBond || bond >= APPROACHES[id].needsBond)
    .map((id) => ({ ...APPROACHES[id], open: true }))
    .concat(APPROACH_ORDER.filter((id) => APPROACHES[id].needsBond && bond < APPROACHES[id].needsBond)
      .map((id) => ({ ...APPROACHES[id], open: false,
        why: `${(lead(p) || {}).name || 'The director'} does not know you well enough for that yet.` })));
}
export function chooseApproach(s, id) {
  if (!s.scene || s.scene.approach) return s;
  if (!APPROACHES[id]) return s;
  const p = setById(s, s.scene.setId);
  // The gate is only enforceable when the set is in hand. It always is in the game; a probe with
  // a malformed state found that a missing one made this a silent no-op, and a button the player
  // pressed that does nothing at all is worse than a gate that did not check.
  if (p && APPROACHES[id].needsBond && ((lead(p) || {}).bond || 0) < APPROACHES[id].needsBond) return s;
  s.scene.approach = id;
  // The window the minigame gives you moves with the decision, which is the whole point:
  // going bigger is harder to land, and a day you talked through first is easier.
  s.scene.difficulty = Math.max(0.5, Math.min(2.2, (s.scene.difficulty || 1) * APPROACHES[id].window));
  return s;
}

// ── and for anybody who does not want to play the day by hand ─────────────────
// The rule a relayed note put well and which this has to obey: the CHARACTER acts, not the
// person holding the phone. An actor at ninety who is played badly must not become a bad actor,
// and an actor at thirty must not be carried by good reflexes. So auto-resolve reads the craft,
// the preparation, the director and the day, and returns what that person would have got.
// Playing it by hand can beat this - that is the reward for playing it - and can also do worse.
export function autoQuality(s) {
  const sc = s.scene; if (!sc) return 50;
  const p = setById(s, sc.setId);
  const skill = s.dream === "singer" ? (s.singing || 0) : (s.acting || 0);
  const stance = p && p.stance === "allin" ? 7 : p && p.stance === "coast" ? -8 : 0;
  const bond = ((lead(p) || {}).bond || 40) - 40;
  let q = 26 + skill * 0.52 + stance + bond * 0.14;
  q /= Math.max(0.55, sc.difficulty || 1);
  q -= Math.max(0, (s.strain || 0) - 55) * 0.25;
  // A hand played well beats this and a hand played badly loses to it. The ceiling is a little
  // under the top on purpose: the rarest days should belong to somebody who was there for them.
  return clamp(Math.round(q + rint(-7, 7)), 4, 86);
}

export function poolFor(s, p) {
  const live = SCENE_IDS.filter((id) => { if (OFF_SET.has(id)) return false; try { return SCENES[id].when(s, p); } catch (e) { return false; } });
  return live.length ? live : ['mark', 'takes'];
}
// How hard the day is: the size of the picture, the scene, and how tired you are. The reasons
// are kept with the number, so the screen that says "harder today: you are worn out" is reading
// the same conditions that made it harder, not a description of them.
export function dayFactors(s, p, id) {
  const sc = SCENES[id] || SCENES.mark;
  let d = 1; const harder = [], easier = [];
  if (sc.hard) { d += 0.45; harder.push('a hard scene'); }
  // 'prestige' is the television tier, never a film (release.js): Maxi's comedy SERIES was
  // called "a serious picture" here.
  if (p && (p.scale === 'blockbuster' || p.scale === 'prestige')) { d += 0.2; harder.push(p.scale === 'blockbuster' ? 'a big picture' : 'a prestige series'); }
  if ((s.strain || 0) >= 60) { d += 0.25; harder.push('you are worn out'); }
  if ((s.drink && s.drink.thisMonth)) { d += 0.3; harder.push('you drank this month'); }
  // What you can actually do. A trained actor gets a wider window, not a free pass.
  const craft = Math.min(0.45, ((s.acting || 0) - 45) / 120);
  d -= craft;
  if (craft >= 0.15) easier.push('your training'); else if (craft <= -0.15) harder.push('you are still learning');
  // `usual` is the same day without anything that made it harder, so the screen can say what
  // "harder" costs in the game's own numbers (App.jsx gridWrong).
  const usual = Math.max(0.55, Math.min(2, 1 - Math.max(0, craft)));
  return { d: Math.max(0.55, Math.min(2, d)), usual, harder, easier };
}
export function difficulty(s, p, id) { return dayFactors(s, p, id).d; }

// Monthly, from the production tick. One to three a shoot, never two months running, never
// in the preparation months and never on the last day.
export function maybeScene(s) {
  if (s.scene) return s;   // one day at a time; everything else queues behind it (App.jsx)
  for (const p of sets(s)) {
    if ((p.prepLeft || 0) > 0 || p.paused || p.cutShort) continue;
    const done = (p._scenes || []).length;
    const cap = (p.months || 4) >= 6 ? 3 : (p.months || 4) >= 3 ? 2 : 1;
    if (done >= cap) continue;
    if (p._sceneMonth === stamp(s) - 1) continue;          // not two months running
    const left = Math.max(1, p.monthsLeft || 1);
    // Spread them: the fewer months left, the likelier the next one is now.
    if (!chance(Math.min(70, 22 + (cap - done) * 14 + (left <= 2 ? 25 : 0)))) continue;
    let pool = poolFor(s, p).filter((id) => !(p._scenes || []).includes(id));
    if (!pool.length) continue;
    if (!(p._scenes || []).length) {
      const fresh = pool.filter((id) => SCENES[id].game !== 'timing' && SCENES[id].game !== 'grid');
      if (fresh.length) pool = fresh;
    }
    const id = pick(pool);
    p._sceneMonth = stamp(s);
    (p._scenes = p._scenes || []).push(id);
    s.scene = sceneDay(s, p, id);
    return s;
  }
  return s;
}
// Whether "how are you playing it?" means anything on this day (Maxi + ChatGPT, 20 Nov): only where
// the day IS a performance that could be pitched bigger or smaller. Everywhere else the day is
// played as written — the same window and the same stakes as choosing that. The stunt asks its own
// question instead: you, or the double (App.jsx SceneModal, DOUBLE below).
export const ASKS_APPROACH = new Set(['monologue', 'tears', 'improv', 'takes']);
export function asksApproach(id) { return ASKS_APPROACH.has(id); }
// Not the actor's job, so not a day on the actor's set (Maxi + ChatGPT, 20 Nov): checking the
// operator's setups, re-ordering the editor's cut, filling in the script supervisor's sheet. The
// days and their games are kept; the shoot no longer deals them.
export const OFF_SET = new Set(['boom', 'assembly', 'sheet']);
// The stunt day's own question (App.jsx SceneModal). Yourself: the floor (career/stuntfloor.js),
// played as written, with the fall resolveScene already has for a risky day under 30. The double:
// the day as your character would have played it (autoQuality, the same as "Let the take happen"),
// no fall, no penalty for hiring a professional. What each says is what resolveScene does with it.
export const DOUBLE = {
  yourself: [{ t: 'reach the mat and it is a good take; reach it fast and it goes in the trailer', good: true },
    { t: 'step on a rig and you land badly: health, and days the shoot will not get back', good: false }],
  double: [{ t: 'the day as you would have played it, on your training', good: null },
    { t: 'nobody gets hurt', good: true }],
};
export function chooseDouble(s) {
  if (!s.scene || s.scene.approach || s.scene.id !== 'stunt') return s;
  chooseApproach(s, 'written');
  s.scene.double = true;
  return s;
}
// One day on one set, as the modal reads it. tests/test_minigames.mjs builds every one of the
// sixteen through this, so what it plays is what the shoot throws.
export function sceneDay(s, p, id) {
  const sc = SCENES[id];
  // Which page of the film's own story this day is (career/plot): the start, the middle, the
  // scene where it comes out — by how far through the shoot it falls. A film without a story
  // (an old save, a sequel) has no page and the day reads as it always did.
  const progress = 1 - Math.max(0, p.monthsLeft || 0) / Math.max(1, p.months || 1);
  const page = p.plot ? pageAt(p.plot, progress) : null;
  return { setId: p.id, id, game: sc.game, label: sc.label, hint: sc.hint,
    title: p.title, role: p.role, genre: p.genre, director: lead(p).name || 'the director',
    line: sc.line(p), page: page ? page.text : null, phase: page ? page.phase : null, storyMoment: page ? page.moment : null, difficulty: difficulty(s, p, id),
    // A day that asks nothing about how to play it starts played as written: the same window
    // (written's is 1, chooseApproach) and the same stakes as choosing that by hand.
    ...(!asksApproach(id) && id !== 'stunt' ? { approach: 'written' } : {}) };
}
// The day is done. quality is 0..100 — what the game gave back.
// For the on-set card: how many days this shoot has thrown, how many it has left in it,
// and what the good ones left on the film.
export function sceneState(s, p) {
  if (!p) return null;
  const done = (p._scenes || []).length;
  const cap = (p.months || 4) >= 6 ? 3 : (p.months || 4) >= 3 ? 2 : 1;
  const justHad = p._sceneMonth === stamp(s);
  return {
    done, cap, left: Math.max(0, cap - done),
    moments: p.moments || [],
    days: (p._sceneLog || []).map((x) => ({ label: x.label, q: x.q,
      word: x.q >= 88 ? 'printed the first one' : x.q >= 70 ? 'got it in three' : x.q >= 45 ? 'got there in the end' : x.q >= 25 ? 'never quite landed' : 'they moved on without it' })),
    line: done >= cap ? 'The big days on this one are shot.'
      : justHad ? 'That was today. The next one is not this month.'
      : done === 0 ? `${cap} day${cap === 1 ? '' : 's'} on this shoot will be a scene, not a month. They come when they come.`
      : `${cap - done} more day${cap - done === 1 ? '' : 's'} like that to come.`,
  };
}
export function resolveScene(s, quality) {
  const sc0 = s.scene; if (!sc0) return s;
  s.scene = null;
  const p = setById(s, sc0.setId);
  const sc = SCENES[sc0.id] || SCENES.mark;
  const q = clamp(quality);
  if (!p) return s;
  (p._sceneLog = p._sceneLog || []).push({ id: sc0.id, label: sc.label, q: Math.round(q), phase: sc0.phase || null });
  const d = lead(p);
  // The picture. A good day is worth more than a month of turning up; a bad one costs.
  const ap = APPROACHES[sc0.approach] || APPROACHES.written;
  let swing = q >= 88 ? rint(12, 18) : q >= 70 ? rint(7, 11) : q >= 45 ? rint(2, 5) : q >= 25 ? -rint(2, 5) : -rint(6, 11);
  // The decision pays and charges on different scales, which is what makes it a decision: going
  // bigger is worth half again when it lands and costs nearly half again when it does not.
  swing = swing > 0 ? swing * ap.up : swing * ap.down;
  // Maxi: "once players get good at these, will every film be great?" He was right to ask.
  // Measured: a master with the best script, nailing every day, was hitting 76 per cent of
  // the time — and the same actor playing the days badly hit 15. Sixty-one points of hit
  // rate on three minigames is too much of the film.
  //
  // So a good day is worth most on a picture that needs one. The third time you get it in
  // one, the film is already as good as it is going to be — you cannot keep making it
  // better, and everybody who has been on a set that was working knows that. A bad day
  // always costs full price, because that is also true.
  const room = clamp(1 - Math.max(0, (p.meter || 20) - 55) / 60, 0.3, 1);
  if (swing > 0) swing = Math.max(1, Math.round(swing * room));
  p.meter = clamp((p.meter || 20) + swing);
  p._workedMonth = stamp(s);
  // The director. A day done as written buys trust whatever happens; a day you took somewhere
  // they did not ask for buys a great deal of it if it works and burns it if it does not.
  if (d && d.name) {
    const base = q >= 80 ? rint(4, 8) : q >= 50 ? rint(1, 3) : -rint(3, 7);
    const shift = ap.trust >= 0 ? base * ap.trust : (q >= 80 ? base * 1.5 : base * Math.abs(ap.trust));
    d.bond = clamp((d.bond || 50) + Math.round(shift));
  }
  // A day that everybody on set will talk about. This is the thing the critics name.
  // What the day leaves on the finished picture beyond the number: whether the room liked it,
  // and whether it is the kind of thing that wins anything. Both are read at release.
  if (ap.crowd) p.sceneCrowd = (p.sceneCrowd || 0) + ap.crowd * (q >= 70 ? 1 : 0.4);
  if (ap.prestige) p.prestigeScore = clamp((p.prestigeScore || 50) + ap.prestige * (q >= 70 ? 1 : 0.3));
  let moment = null;
  // Going bigger is how a take ends up in a trailer, and it is the only way the bar comes down.
  if (q >= momentAt(ap)) {
    moment = MOMENT[sc0.id] ? MOMENT[sc0.id](sc0) : ANY_MOMENT;
    // and which scene of the film's own story it was, so the review can name it (never the twist)
    if (sc0.storyMoment) moment = MOMENT[sc0.id] ? `${moment}, in ${sc0.storyMoment}` : sc0.storyMoment;
    (p.moments = p.moments || []).push(moment);
    addTimeline(s, `${sc.label}: you got it in one, and the set went quiet. ${d.name || 'The director'} watched it twice on the monitor.`);
  } else if (q < 25) {
    addTimeline(s, `${sc.label}: eleven takes and they moved on without it. ${d.name || 'The director'} did not say anything.`, true);
  }
  // What the day costs you, beyond the work.
  if (sc.draining) s.strain = clamp((s.strain || 0) + (q >= 70 ? 3 : 6));
  // The double took the fall, if there was one: it is their job, and it is not your body.
  if (sc.risky && q < 30 && !sc0.double) {
    // You landed badly. Not the end of anything, but you feel it for a while — and the unit
    // stands around for a fortnight waiting for you, which is a thing other people remember.
    s.health = clamp((s.health || 100) - rint(4, 9));
    s.strain = clamp((s.strain || 0) + rint(4, 8));
    const days = rint(5, 16);
    p.lostDays = (p.lostDays || 0) + days;
    p.stability = clamp((p.stability ?? 70) - rint(6, 14));
    // Past about a fortnight it is not a delay any more, it is another month of shooting.
    if (days >= 11) p.monthsLeft = (p.monthsLeft || 1) + 1;
    addTimeline(s, `You landed badly. Ice, a doctor on set, and ${days} days the production will not get back.`, true);
  }
  // And what you learned. A hard day done well is the only thing that moves the craft here.
  if (q >= 80) { const cap = skillCap(s); if ((s.acting || 0) < cap) s.acting = Math.min(cap, (s.acting || 0) + (sc.hard ? 1 : 0.5)); }
  s.lastEvent = `${sc0.title} — ${sc.label.toLowerCase()}.\n\n${
    q >= 88 ? `They printed the first one. ${d.name || 'The director'} came over afterwards, which they do not do.`
    : q >= 70 ? 'Three takes and it was there. A good day, and everybody knew it.'
    : q >= 45 ? 'You got it in the end. Nobody will remember the day either way.'
    : q >= 25 ? 'It never quite landed. They have enough to cut around it.'
    : 'It did not work. They moved on, and the schedule moved with them.'}${
    moment ? `\n\nThat take is going in the trailer.` : ''}`;
  return s;
}
// The sentence a critic gets to use, if the day was good enough to earn one.
const MOMENT = {
  mark: () => 'a single unbroken move through the whole scene',
  takes: () => 'a performance that clearly found itself in the room',
  monologue: () => 'a four-minute monologue played in one',
  tears: () => 'a breakdown that arrives on the word and not a beat before',
  stunt: () => 'a stunt the actor plainly did themselves',
  improv: () => 'a line that was obviously not in the script',
  oner: () => 'a six-minute take with no cut in it',
  night: () => 'a night sequence shot for real in the rain',
  // The eight that had none, so a review said "there is the something in the shot in the middle
  // of it" (audit, 23 Oct). Each is what the good day looks like from a seat in the cinema, and
  // each has to read in every MOMENT_LINE (world/critics.js) and in "In the film now: …": one thing,
  // singular, and no comma — a clause after a comma runs into whatever the critic says next.
  order: () => 'a performance that never once forgets what the character already knows',
  reading: () => 'an unwritten line that sounds as if it was always in the script',
  why: () => 'a scene played on a reason nobody ever says out loud',
  boom: () => 'a long clean shot that very nearly did not survive the day',
  key: () => 'a close-up that finds its light and never loses it',
  assembly: () => 'a scene that lives on the exact order of its cuts',
  read: () => 'an ensemble scene in which every voice is unmistakably its own',
  sheet: () => 'a scene stitched from twenty-five takes without a seam showing',
};
// A scene with no line of its own still gets a sentence, never its menu title.
const ANY_MOMENT = 'a scene people will remember';
// Saves from before the eight had lines carry "the something in the shot" on a set, a release or a
// credit still in its run. Mended on load (state/store.js), so the review it has not been given yet
// does not quote a menu title. Only strings exactly of that form are touched.
export function settleMoments(s) {
  const old = {};
  for (const [id, sc] of Object.entries(SCENES)) old[`the ${sc.label.toLowerCase()}`] = MOMENT[id] ? MOMENT[id]() : ANY_MOMENT;
  const mend = (list) => (Array.isArray(list) ? list.map((m) => (typeof m === 'string' && old[m] ? old[m] : m)) : list);
  for (const p of s.productions || []) if (p && p.moments) p.moments = mend(p.moments);
  if (s.production && s.production.moments) s.production.moments = mend(s.production.moments);
  for (const r of s.releases || []) if (r && r.moments) r.moments = mend(r.moments);
  for (const c of [...(s.filmography || []), ...(s.discography || [])]) if (c && c._rel && c._rel.moments) c._rel.moments = mend(c._rel.moments);
  return s;
}
// A day already open in a save from before 20 Nov is brought under today's rules on load (Maxi
// loaded one and met Something in the shot with the four approaches): a day off the set is
// dealt again from today's pool; a day that no longer asks starts played as written; a stunt
// with an approach already chosen stays as it was.
export function settleSetDay(s) {
  const sc = s.scene;
  if (!sc || sc.approach) return s;
  const p = setById(s, sc.setId);
  if (OFF_SET.has(sc.id)) {
    if (!p) { s.scene = null; return s; }
    const pool = poolFor(s, p).filter((id) => !(p._scenes || []).includes(id));
    const id = pool.length ? pick(pool) : poolFor(s, p)[0];
    p._scenes = (p._scenes || []).filter((x) => x !== sc.id).concat(id);
    s.scene = sceneDay(s, p, id);
    return s;
  }
  if (!asksApproach(sc.id) && sc.id !== 'stunt') s.scene = { ...sc, approach: 'written' };
  return s;
}
// The sentence a day of this scene leaves for the critics, for tests and for anything that needs to say it.
export const momentFor = (id) => (MOMENT[id] ? MOMENT[id]() : ANY_MOMENT);
