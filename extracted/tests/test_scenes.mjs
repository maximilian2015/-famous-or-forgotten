import { maybeScene, resolveScene, SCENES, SCENE_IDS, poolFor, difficulty, dayFactors, APPROACHES, approachSpec, approachOutcome, momentAt, sceneDay, chooseApproach, chooseDouble, ASKS_APPROACH, OFF_SET, settleSetDay } from '../src/systems/career/scenes.js';
import { TAKES, takeTags } from '../src/systems/career/story.js';
import { startProduction, sets } from '../src/systems/career/production.js';

let fails = 0;
const ok = (n, c, e = '') => { if (!c) { fails++; console.log('FAIL  ' + n + (e ? ' :: ' + e : '')); } else console.log('ok    ' + n); };
const st = (over) => ({ version: 'x', name: 'Mira Vale', ageY: 32, stage: 'career', dream: 'actor', fame: 55, respect: 35, acting: 65, charisma: 55, looks: 55, luck: 50, scandal: 0, media: 0, mental: 70, health: 90, strain: 10, year: 2058, month: 2, timeline: [], filmography: [], productions: [], offers: [], releases: [], peakFame: 55, hasApartment: true, housing: 'room', ap: 100, apMax: 100, cash: 300000, genreXP: {}, people: [], ...over });
const shoot = (s, over) => { startProduction(s, { id: 'o', projectTitle: 'The Picture', role: 'Lead', type: 'Feature Film', genre: 'Drama', salary: 800000, months: 6, tier: 'lead', scale: 'feature', prestigeScore: 60, stability: 95, ...over }); return sets(s)[0]; };
const month = (s) => { s.month++; if (s.month > 11) { s.month = 0; s.year++; } };

// ── every scene is a whole scene ───────────────────────────────────────────────
{
  const s = st(); const p = shoot(s);
  ok('sixteen of them, each with a game and a line', SCENE_IDS.length === 16 && SCENE_IDS.every((id) => SCENES[id].game && SCENES[id].label && SCENES[id].hint && SCENES[id].line(p)));
  const games = new Set(SCENE_IDS.map((id) => SCENES[id].game));
  ok('fifteen different mechanics between them (the stunt has its own floor since 8 Nov)', games.size === 15, [...games].join(','));
  // Maxi: "propose some minigames, interesting and hard, logical ones — maybe those are
  // what is missing." Six of the fourteen are reaction and precision. Three are a thought
  // about the work, and five are a puzzle that IS the job — the boom in the shot, the key
  // light, the assembly, the table read, the take sheet.
  ok('three of them are a thought, not a reflex', ['chrono', 'lines', 'motive'].every((gm) => games.has(gm)));
  ok('and five are a puzzle', ['frame', 'light', 'cut', 'pairs', 'nono'].every((gm) => games.has(gm)));
}
// ── the genre decides what the shoot throws at you ─────────────────────────────
{
  const s = st();
  const horror = shoot(s, { genre: 'Horror', scale: 'feature' });
  const hp = poolFor(s, horror);
  ok('a horror shoot has stunts and nights in it', hp.includes('stunt') && hp.includes('night'));
  ok('and no crying on cue', !hp.includes('tears'));
  const t = st(); const drama = shoot(t, { genre: 'Romance', scale: 'indie' });
  const dp = poolFor(t, drama);
  ok('a romance has the monologue and the tears', dp.includes('monologue') && dp.includes('tears'));
  ok('and nobody is doing their own stunts', !dp.includes('stunt'));
}
// ── the day is harder when the picture is, and when you are wrecked ────────────
{
  const s = st(); const p = shoot(s);
  const base = difficulty(s, p, 'mark');
  ok('a one-take is harder than a mark', difficulty(s, p, 'oner') > base);
  const tired = st({ strain: 80 }); shoot(tired);
  ok('and so is any of it when you are running on empty', difficulty(tired, sets(tired)[0], 'mark') > base);
  const good = st({ acting: 95 }); shoot(good);
  ok('training widens the window', difficulty(good, sets(good)[0], 'mark') < base);
}
// ── a shoot throws one to three, never two months running ──────────────────────
{
  let counts = [];
  for (let i = 0; i < 40; i++) {
    const s = st(); shoot(s);
    let n = 0, lastMonth = -9;
    for (let m = 0; m < 6; m++) {
      maybeScene(s);
      if (s.scene) { ok(m - lastMonth > 1 || n === 0, true); lastMonth = m; n++; resolveScene(s, 70); }
      month(s); sets(s)[0].monthsLeft -= 1;
    }
    counts.push(n);
  }
  const most = Math.max(...counts), some = counts.filter((n) => n > 0).length;
  ok('never more than three in a picture', most <= 3, String(most));
  ok('and most pictures get at least one', some >= 28, `${some}/40`);
}
// ── what a day is worth ────────────────────────────────────────────────────────
{
  const s = st(); const p = shoot(s); p.meter = 40; p.crew[0].bond = 50;
  maybeScene(s); if (!s.scene) { s.scene = { setId: p.id, id: 'mark', game: 'timing', label: 'Hit your mark', title: p.title, line: 'x', difficulty: 1 }; }
  resolveScene(s, 95);
  ok('a great day lifts the picture and the director', p.meter > 40 && p.crew[0].bond > 50);
  ok('and leaves a moment for the critics to name', (p.moments || []).length === 1 && s.timeline.some((x) => /got it in one/.test(x.text)));
  const t = st(); const q = shoot(t); q.meter = 60; q.crew[0].bond = 60;
  t.scene = { setId: q.id, id: 'mark', game: 'timing', label: 'Hit your mark', title: q.title, line: 'x', difficulty: 1 };
  resolveScene(t, 10);
  ok('a bad one costs both', q.meter < 60 && q.crew[0].bond < 60 && t.timeline.some((x) => /moved on without it/.test(x.text)));
  // the stunt that goes wrong
  const u = st({ health: 90 }); const r = shoot(u, { genre: 'Horror' });
  u.scene = { setId: r.id, id: 'stunt', game: 'floor', label: 'Doing it yourself', title: r.title, line: 'x', difficulty: 1 };
  resolveScene(u, 12);
  ok('a stunt you get wrong hurts', u.health < 90 && u.timeline.some((x) => /landed badly/.test(x.text)));
  // and the night shoot takes it out of you
  const v = st({ strain: 20 }); const w = shoot(v, { genre: 'Thriller' });
  v.scene = { setId: w.id, id: 'night', game: 'timing', label: 'The night shoot', title: w.title, line: 'x', difficulty: 1 };
  resolveScene(v, 80);
  ok('a night shoot is a night shoot even when it goes well', v.strain > 20);
}
// ── the words on the choice screens are read off the numbers that decide ───────
{
  const said = (sp) => sp.level + ': ' + sp.effects.map((e) => (e.good === true ? '+' : e.good === false ? '-' : '.') + e.t).join(' | ');
  // "Standard · balanced" said nothing. As written is the one with every multiplier at 1.
  ok('as written: normal difficulty, no extra risk and no extra reward', said(approachSpec(APPROACHES.written)) === 'Normal difficulty: .no extra risk and no extra reward', said(approachSpec(APPROACHES.written)));
  ok('bigger: harder, a bigger win and a bigger loss, the audience, and a miss costs with the director by name', said(approachSpec(APPROACHES.bigger, 'Milo')) === 'Harder: +a bigger win if it lands | -a bigger loss if it misses | .the audience over the critics | -a miss costs you more with Milo', said(approachSpec(APPROACHES.bigger, 'Milo')));
  ok('stripped back: a little harder, the critics over the audience', said(approachSpec(APPROACHES.back)) === 'A little harder: .the critics over the audience');
  ok('your version: easier, pays more when it lands', approachSpec(APPROACHES.change).level === 'Easier' && approachSpec(APPROACHES.change).effects.some((e) => e.t === 'pays more when it lands' && e.good === true));
  // The words follow the numbers, not the ids: a written day that cost trust on a miss would say so.
  ok('a level is read off the window', approachSpec({ ...APPROACHES.written, window: 1.3 }).level === 'Harder' && approachSpec({ ...APPROACHES.written, trust: -1 }, 'Ada').effects.some((e) => /Ada/.test(e.t)));
  // The card at the end of the day used to put the moment at 88 whatever the approach; the game
  // makes one from momentAt (72 going bigger). They are one rule now.
  ok('a moment going bigger at 75, as resolveScene makes one', approachOutcome('bigger', 75).moment === true && momentAt(APPROACHES.bigger) < 75);
  ok('and not as written at 75', approachOutcome('written', 75).moment === false);
  ok('the outcome line follows the trust rule: a missed bigger day costs more with the director', /cost you more with Milo/.test(approachOutcome('bigger', 30, 'Milo').line || ''));
  ok('playing it as written says nothing extra', approachOutcome('written', 90).line === null);
  // Why the day is harder: the conditions that made it harder, kept with the number.
  const tired = { acting: 50, strain: 70, drink: { thisMonth: true } };
  const f = dayFactors(tired, { scale: 'blockbuster' }, 'mark');
  ok('harder today names what made it harder', f.harder.includes('you are worn out') && f.harder.includes('you drank this month') && f.harder.includes('a big picture'), f.harder.join(', '));
  ok('and the number is the same one difficulty() returns', f.d === difficulty(tired, { scale: 'blockbuster' }, 'mark'));
  const tt = (t, gen) => takeTags(t, gen).map((e) => (e.good === true ? '+' : e.good === false ? '-' : '.') + e.t).join('|');
  ok('first day: bigger sells and costs the reviews', tt(TAKES.bigger, 'Comedy') === '+more money|-weaker reviews, fewer awards', tt(TAKES.bigger, 'Comedy'));
  ok('first day: about something in a crime picture says it becomes a drama', tt(TAKES.about, 'Crime').includes('.it becomes a drama') && !tt(TAKES.about, 'Drama').includes('it becomes a drama'));
  ok('first day: the strange one can go either way and may fall apart', tt(TAKES.strange, 'Drama') === '.brilliant or unwatchable|-it may fall apart in the edit', tt(TAKES.strange, 'Drama'));
}
// ── which days ask what (Maxi + ChatGPT, 20 Nov) ────────────────────────────────
{
  ok('four days ask how to play it, and only four', [...ASKS_APPROACH].sort().join() === 'improv,monologue,takes,tears');
  ok('the operator\'s, the editor\'s and the script supervisor\'s days are off the set', [...OFF_SET].sort().join() === 'assembly,boom,sheet');
  // Every kind of picture still has days, none of them off the set.
  const scales = ['small', 'indie', 'festival', 'feature', 'prestige', 'blockbuster', 'episode', 'oneoff', 'recurring'];
  const genres = ['Drama', 'Comedy', 'Thriller', 'Horror', 'Romance', 'Crime', 'Sci-Fi', 'Musical'];
  let empty = 0, offSet = 0, shapes = 0;
  for (const scale of scales) for (const genre of genres) for (const tier of ['lead', 'supporting']) {
    const s = st(); const p = shoot(s, { scale, genre, tier, role: tier === 'lead' ? 'Lead' : 'Supporting' }); shapes++;
    const pool = poolFor(s, p);
    if (!pool.length) empty++;
    if (pool.some((id) => OFF_SET.has(id))) offSet++;
  }
  ok('every kind of picture has days to deal, and never one off the set', empty === 0 && offSet === 0, `${shapes} shapes, ${empty} empty, ${offSet} off the set`);
  // What a shoot actually deals, many times over.
  let asked = 0, preset = 0, wrong = 0, dealtOff = 0, stunts = 0;
  for (let i = 0; i < 600; i++) {
    const s = st(); const p = shoot(s, { genre: ['Horror', 'Drama', 'Comedy'][i % 3], scale: ['blockbuster', 'feature', 'indie'][i % 3] }); p.prepLeft = 0;
    for (let m = 0; m < 6 && !s.scene; m++) { maybeScene(s); if (!s.scene) { month(s); p._sceneMonth = null; } }
    if (!s.scene) continue;
    const id = s.scene.id;
    if (OFF_SET.has(id)) dealtOff++;
    const plain = sceneDay(s, p, id);
    if (id === 'stunt') { stunts++; if (s.scene.approach) wrong++; }
    else if (ASKS_APPROACH.has(id)) { asked++; if (s.scene.approach) wrong++; }
    else { preset++; if (s.scene.approach !== 'written' || Math.abs(s.scene.difficulty - plain.difficulty) > 1e-9) wrong++; }
  }
  ok('no shoot deals a day that is off the set', dealtOff === 0, String(dealtOff));
  ok('the rest start played as written, at the difficulty choosing it would give', preset > 0 && wrong === 0, `${preset} preset, ${wrong} wrong`);
  ok('the four still ask, and the stunt asks its own question', asked > 0 && stunts > 0 && wrong === 0, `${asked} asked, ${stunts} stunts`);
  // Played as written by hand and preset: the same day.
  { const s = st(); const p = shoot(s); s.scene = { ...sceneDay(s, p, 'monologue') }; const d0 = s.scene.difficulty; chooseApproach(s, 'written');
    ok('choosing "as written" by hand changes nothing a preset would not', s.scene.difficulty === d0 && s.scene.approach === 'written'); }
  // The stunt: the double is a professional, and does not fall on your body.
  const fall = (double) => { const u = st({ health: 90 }); const r = shoot(u, { genre: 'Horror' }); u.scene = sceneDay(u, r, 'stunt'); if (double) chooseDouble(u); else chooseApproach(u, 'written'); const d = u.scene.difficulty; resolveScene(u, 12); return { u, d }; };
  const self = fall(false), dbl = fall(true);
  ok('yourself, under 30: you land badly, as before', self.u.health < 90 && self.u.timeline.some((x) => /landed badly/.test(x.text)));
  ok('the double, under 30: nobody is hurt, and no penalty for hiring them', dbl.u.health === 90 && !dbl.u.timeline.some((x) => /landed badly/.test(x.text)));
  ok('either way the stunt is played at the same difficulty', self.d === dbl.d);
  { const s = st(); const p = shoot(s); s.scene = sceneDay(s, p, 'monologue'); chooseDouble(s); ok('only the stunt has a double', !s.scene.approach && !s.scene.double); }
}
// ── a day already open in an old save plays by today's rules ──
{
  const old = (id) => { const s = st(); const p = shoot(s, { genre: 'Horror', scale: 'blockbuster' }); const d = sceneDay(s, p, id); delete d.approach; s.scene = d; p._scenes = [id]; return { s, p }; };
  { const { s, p } = old('boom'); settleSetDay(s);
    ok('an old save open on Something in the shot gets a day that is on the set', s.scene && !OFF_SET.has(s.scene.id) && p._scenes.length === 1 && p._scenes[0] === s.scene.id, s.scene && s.scene.id); }
  { const { s } = old('mark'); settleSetDay(s); ok('an old day that no longer asks starts played as written', s.scene.approach === 'written'); }
  { const { s } = old('monologue'); settleSetDay(s); ok('an old monologue still asks', !s.scene.approach); }
  { const { s } = old('stunt'); settleSetDay(s); ok('an old stunt still asks who does it', s.scene.id === 'stunt' && !s.scene.approach); }
}
console.log(fails ? `\n${fails} FAILED` : '\nall passed');
process.exit(fails ? 1 : 0);
