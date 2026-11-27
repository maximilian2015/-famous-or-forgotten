// The event screen (App.jsx ArcModal) prints under each choice what it does. Every life event,
// on-set problem, childhood moment and story beat comes through it, and the player chooses by
// those words, so they have to be what the game does:
//   - an event (arcs.js) and a childhood moment (youth.js) carry numbers that resolveArc applies;
//     the words are read off those numbers (arcCard / effectTags), and a roll shows checkOdds;
//   - a story beat (stories.js) does it in a function and says it in `shows`. Here every one of
//     those functions is RUN, on a fresh life, both ways for a roll, and what it did is held to
//     what the screen said — in both directions: nothing said that is not done, nothing done of
//     any weight that is not said.
import { ARCS, arcCard, effectTags, checkOdds, resolveArc, settleArc } from '../src/systems/life/arcs.js';
import { openTalk } from '../src/systems/life/talks.js';
import { YOUTH_EVENTS } from '../src/systems/life/youth.js';
import { CHAINS } from '../src/systems/meta/stories.js';
import { ensureWorld, activeActors } from '../src/systems/world/world.js';

let fails = 0;
const ok = (n, c, e = '') => { if (!c) { fails++; console.log('FAIL  ' + n + (e ? ' :: ' + e : '')); } else console.log('ok    ' + n); };
const st = (over) => ({ name: 'Mira Vale', ageY: 32, stage: 'career', fame: 45, respect: 20, charisma: 50, confidence: 40, mental: 60, scandal: 0, media: 0, cash: 1000, timeline: [], year: 2058, month: 2,
  production: { id: 'p1', title: 'Glass Harbor', genre: 'Thriller', salary: 400000, meter: 50, monthsLeft: 2, months: 6, crew: [{ name: 'Rosalind Varga', bond: 60 }, { name: 'Theo Lark', bond: 40 }] },
  productions: [], ...over });
const open = (s, id) => { const a = ARCS.find((x) => x.id === id); const b = a.build(s); s.pendingArc = { id, speaker: b.speaker, text: b.text, choices: b.choices, ...(b.happened ? { happened: b.happened } : {}) }; return s.pendingArc; };
const words = (tags) => tags.map((x) => x.t).join('|');

// ── events: the words are read off the numbers ──────────────────────────────
{
  const s = st(); const card = arcCard(s, open(s, 'scriptLeak'));
  ok('a leak on set is on set', card.onSet && card.kicker === 'On set · Glass Harbor');
  const [quiet, publicly, blame] = card.choices;
  ok('saying nothing: the performance and your head both take it', words(quiet.tags) === 'Your performance ↓|Mental ↓', words(quiet.tags));
  ok('pointing at someone: the whole set turns on you, standing and scandal', /the whole set turns on you/.test(words(blame.tags)) && /Scandal ↑/.test(words(blame.tags)) && /Standing ↓/.test(words(blame.tags)));
  ok('scandal up is bad, standing up is good, hype is neither', blame.tags.find((x) => x.t === 'Scandal ↑').good === false
    && publicly.outcomes[0].tags.find((x) => x.t === 'Standing ↑').good === true && publicly.outcomes[0].tags.find((x) => x.t === 'Hype ↑').good === null);
  ok('going public shows the chance this actor has now, the one resolveArc rolls', publicly.odds === Math.round(checkOdds(s, { stat: 'charisma' })) && publicly.odds === 60);
  ok('and it moves with the actor', arcCard(st({ charisma: 90 }), open(st({ charisma: 90 }), 'scriptLeak')).choices[1].odds === 84);
  ok('and both ways it can go are listed', publicly.outcomes.length === 2 && /Scandal ↑/.test(words(publicly.outcomes[1].tags)) && !/Scandal/.test(words(publicly.outcomes[0].tags)));
}
{
  const s = st(); const card = arcCard(s, open(s, 'directorCracks'));
  ok('covering for the director: Rosalind trusts you much more', /Rosalind trusts you much more/.test(words(card.choices[0].tags)));
  ok('telling the studio: much less, and the performance up a lot', /Rosalind trusts you much less/.test(words(card.choices[1].tags)) && /Your performance ↑↑/.test(words(card.choices[1].tags)));
}
{
  const s = st({ production: { ...st().production, meter: 20 } }); const card = arcCard(s, open(s, 'replacementThreat'));
  const walk = card.choices[2];
  ok('walking away says so, and the kill fee is the 30% resolveArc pays', walk.quit && /you leave Glass Harbor · €120,000 kill fee/.test(words(walk.tags)), words(walk.tags));
}
{
  const s = st({ production: null, fame: 60, respect: 40 }); const card = arcCard(s, open(s, 'sellOut'));
  ok('a brand deal is not on a set', !card.onSet && card.kicker === 'Age 32');
  ok('the money is the money', /\+€80,000/.test(words(card.choices[0].tags)));
  ok('the old burnout card is gone: the doctor (burnout.js) is the one door', !ARCS.some((x) => x.id === 'burnout'));
}
// ── the three cards redone (Maxi + ChatGPT, 23 Nov) ─────────────────────────
{
  // A save with the old drone open: it becomes the conversation, the situation's words kept.
  const s = st(); s.pendingArc = { id: 'droneOverSet', speaker: 'Paparazzi', text: 'A drone hangs over the lot.', choices: [{ label: 'Ignore it and keep shooting' }, { label: 'Make a scene about privacy' }, { label: 'Play to the camera' }] };
  settleArc(s);
  ok('an old drone open in a save becomes the conversation', !!s.pendingArc.talk && !s.pendingArc.choices.length && s.pendingArc.text === 'A drone hangs over the lot.');
  const m = st({ production: null, fame: 10, filmography: [{ title: 'Night Shift', year: 2050, genre: 'Horror', meme: 2058 }] });
  m.pendingArc = { id: 'oldFilmMeme', speaker: 'The internet', text: '"Night Shift" is trending.', choices: [{ label: 'Play along with it' }, { label: 'Let it pass' }, { label: 'Say it is not funny' }] };
  settleArc(m);
  ok('an old meme open in a save becomes something that happened, about the same film', !!m.pendingArc.happened && !m.pendingArc.choices.length && /Night Shift/.test(m.pendingArc.happened.line) && m.filmography[0].meme === 2058, JSON.stringify(m.pendingArc.happened));
}
{
  // The drone is a conversation (life/talks.js): what wins is who the director is.
  const run = (trait, a, b, bond = 60) => { const s = st({ production: { ...st().production, crew: [{ name: 'Rosalind Varga', bond, trait }, { name: 'Theo Lark', bond: 40 }] } });
    s.pendingArc = { id: 'droneOverSet', speaker: 'Paparazzi', text: 'x', choices: [], talk: openTalk(s, 'drone') };
    const k = s.pendingArc.talk; const ids1 = k.options.map((o) => o.id); resolveArc(s, ids1.indexOf(a));
    const ids2 = k.options.map((o) => o.id); resolveArc(s, ids2.indexOf(b)); return { s, k, ids1, ids2 }; };
  const pf = run('perfectionist', 'stop', 'theirs'), dk = run('difficult', 'stop', 'back');
  ok('the same line wins a perfectionist and loses a difficult one', pf.k.first > 0 && dk.k.first < 0, pf.k.first + ' / ' + dk.k.first);
  ok('the perfectionist, heard: the scene is safe and they trust you more', pf.s.production.meter === 50 && pf.s.production.crew[0].bond === 63, JSON.stringify(pf.k.done));
  ok('the difficult one, crossed and then left alone: a few takes lost, no harm done between you', dk.s.production.meter === 48 && dk.s.production.crew[0].bond === 60, JSON.stringify(dk.k.done));
  const dw = run('difficult', 'keep', 'theirs');
  ok('read right, the difficult one is the best day of all', dw.s.production.meter === 52 && dw.s.production.crew[0].bond === 66, JSON.stringify(dw.k.done));
  ok('your lines carry no numbers under them; the second depends on how the first landed', pf.ids1.join() === 'keep,stop,idea' && pf.ids2.join() === 'theirs,crew' && dk.ids2.join() === 'back,insist');
  const ch = run('chill', 'idea', 'crew');
  ok('telling the crew warms the crew, and is said at the end', ch.s.production.crew[1].bond === 44 && ch.k.done.words.includes('the crew warms to you'));
  ok('it ends on what it came to, said once', pf.k.done.words.join() === 'the scene is safe,Rosalind trusts you a little more', pf.k.done.words.join());
  resolveArc(pf.s, 0); ok('and the last button closes it', pf.s.pendingArc === null);
  // Insisting is a roll on trust: over many tries, a trusted actor wins it far more often.
  const wins = (bond) => { let w = 0; for (let i = 0; i < 300; i++) { const r = run('difficult', 'stop', 'insist', bond); if (r.k.score > -2) w++; } return w / 300; };
  const lo = wins(10), hi = wins(85);
  ok('insisting lands more often the more they trust you', lo < 0.35 && hi > 0.6, lo.toFixed(2) + ' / ' + hi.toFixed(2));
}
{
  // The meme happens; there is nothing to choose. What it comes to is who you are now (Maxi, 26 Nov).
  const meme = (over) => { const s = st({ production: null, filmography: [{ title: 'Night Shift', year: 2050, genre: 'Horror', verdict: 'bomb' }], ...over }); return { s, a: open(s, 'oldFilmMeme') }; };
  { const { s, a } = meme({ fame: 10 });
    ok('nothing to choose', a.choices.length === 0 && !!a.happened);
    resolveArc(s, 0);
    ok('a name nobody knew: more people know it, the phone rings more, standing untouched', s.fame === 12 && s.media === 25 && s.hypeSource === 'viral' && s.respect === 20 && s.pendingArc === null, `${s.fame} ${s.media} ${s.hypeSource} ${s.respect}`);
    ok('said in words, once', a.happened.words.join() === 'more people know your name,for a few months, the phone rings more', a.happened.words.join()); }
  { const { s, a } = meme({ fame: 10, peakFame: 70 }); resolveArc(s, 0);
    ok('a name people had forgotten: they ask where you went', /where you went/.test(a.happened.line) && s.fame === 13 && s.media === 30, `${a.happened.line} ${s.fame} ${s.media}`); }
  { const { s, a } = meme({ fame: 70, respect: 50 }); resolveArc(s, 0);
    ok('a name everybody knows: no more famous for it, a week of hype', s.fame === 70 && s.media === 15 && /everybody is in on the joke/.test(a.happened.words.join()), `${s.fame} ${s.media}`); }
  { const { s, a } = meme({ fame: 70, respect: 10 }); resolveArc(s, 0);
    ok('famous and not respected: the tabloids run it', /tabloids/.test(a.happened.line) && s.media === 25, `${a.happened.line} ${s.media}`); }
  { const { s, a } = meme({ fame: 10, releases: [{ title: 'Low Tide', due: 2058 * 12 + 4 }, { title: 'Far Off', due: 2058 * 12 + 9 }] });
    ok('with a picture of yours opening soon, it lands on that one', /"Low Tide" opens in 2 months/.test(a.happened.line) && a.happened.words[0] === '"Low Tide" opens with people talking about you', a.happened.line);
    resolveArc(s, 0); ok('and its opening reads the hype', s.media === 35, String(s.media)); }
  { const s = st({ production: null, fame: 10, filmography: [{ title: 'Small Wedding · season 4', year: 2050, genre: 'Romance', season: 4 }] }); const a = open(s, 'oldFilmMeme');
    ok('a season is quoted as the show', /"Small Wedding"/.test(a.text) && !/season 4/.test(a.text) && /"Small Wedding"/.test(a.happened.line), a.text); }
  { const { s, a } = meme({ fame: 10, media: 44, hypeSource: 'hit' }); resolveArc(s, 0);
    ok('already talked about for a hit: a little on top, and the screen does not promise more', s.media === 48 && s.hypeSource === 'hit' && !/phone rings/.test(a.happened.words.join()) && /adds a little/.test(a.happened.words.join()), `${s.media} ${a.happened.words.join(' | ')}`); }
}
{
  // Every event and childhood moment: a choice that does something says something, and a roll
  // shows a chance and two sides.
  const quiet = [];
  for (const a of ARCS) {
    const s = st({ people: [{ name: 'Old Hand', industryWeight: 80 }], filmography: [{ title: 'x' }] });
    const b = a.build(s); const card = arcCard(s, { id: a.id, speaker: b.speaker, text: b.text, choices: b.choices });
    card.choices.forEach((c, i) => { if (c.odds == null && !(c.tags || []).length) quiet.push(`${a.id}/${i}`); if (c.odds != null && (c.outcomes || []).length !== 2) quiet.push(`${a.id}/${i} roll`); });
  }
  for (const e of YOUTH_EVENTS) {
    const s = st({ production: null, ageY: e.age }); const b = e.build(s);
    const card = arcCard(s, { id: e.id, youth: true, speaker: b.speaker, text: b.text, choices: b.choices });
    card.choices.forEach((c, i) => { if (c.odds == null && !(c.tags || []).length && !c.hint) quiet.push(`${e.id}/${i}`); });
  }
  ok(`all ${ARCS.length} events and ${YOUTH_EVENTS.length} childhood moments say what every choice does`, quiet.length === 0, quiet.join(', '));
  const s = st(); open(s, 'scriptLeak'); const before = s.production.meter, bond = s.production.crew[1].bond;
  resolveArc(s, 2);
  ok('and the words are the numbers: pointing at someone lifts the performance and turns the set', s.production.meter > before && s.production.crew[1].bond < bond);
}

// ── story beats: every function run, held to what it says ──────────────────
// What a choice can do beyond the six numbers, how to see that it did it, and the words that
// promise it. A choice must say it exactly when it does it.
const NOW = (s) => (s.year || 0) * 12 + (s.month || 0);
const SIGNS = [
  { id: 'out of sight', said: /no offers and no castings/, did: (b, a, s) => (a.hiding || 0) >= NOW(s) && !(b.hiding >= NOW(s)) },
  { id: 'agent works for you', said: /more offers from your agent/, did: (b, a, s) => (a.agentBoost || 0) > NOW(s) },
  { id: 'agent slacks', said: /fewer offers from your agent/, did: (b, a, s) => (a.agentSlack || 0) > NOW(s) },
  { id: 'no agent', said: /no agent for/, did: (b, a) => !!b.agent && !a.agent },
  // By id, not by count: the strike's last day can bring one paper back and pull another.
  { id: 'an offer', said: /an offer|their paper again/, did: (b, a) => (a.offers || []).some((o) => !(b.offers || []).some((x) => x.id === o.id)) },
  { id: 'an offer pulled', said: /pulled/, did: (b, a) => (b.offers || []).some((o) => !(a.offers || []).some((x) => x.id === o.id)) },
  { id: 'a later offer', said: /a studio offer/, did: (b, a) => (a.laterOffers || []).length > (b.laterOffers || []).length },
  { id: 'fighting for leads', said: /better odds at the leads/, did: (b, a, s) => (a.ageFight || 0) > NOW(s) && !b.ageFight },
  { id: 'character actor', said: /worse odds at leads/, did: (b, a) => !!a.characterActor && !b.characterActor },
  { id: 'scandal typecast', said: /know you for the scandal/, did: (b, a) => ((a.typecast || {}).scores || {}).scandal > (((b.typecast || {}).scores || {}).scandal || 0) },
  { id: 'television typecast', said: /see you as television/, did: (b, a) => ((a.typecast || {}).scores || {}).tv > (((b.typecast || {}).scores || {}).tv || 0) },
  { id: 'bridge burned', said: /never works with you again/, did: (b, a) => (a.grudges || []).length > (b.grudges || []).length },
  { id: 'grudge lifted', said: /the grudge is over/, did: (b, a) => (a.grudges || []).length < (b.grudges || []).length },
];
const NEXT = [{ said: /brand calls next month/, beat: 'brand' }, { said: /tape comes out next month/, beat: 'caught' }, { said: /Standing ↑ again in two months/, beat: 'after' }];
const TRACK = ['fame', 'respect', 'scandal', 'media', 'mental', 'cash'];
const sign = (x) => (x > 0.0001 ? 1 : x < -0.0001 ? -1 : 0);
const life = (over = {}) => {
  const s = { version: 'x', name: 'Mira Vale', gender: 'female', ageY: 46, stage: 'career', dream: 'actor', fame: 50, peakFame: 60, respect: 30, scandal: 30, media: 40, mental: 50,
    charisma: 50, acting: 60, looks: 55, luck: 50, cash: 200000, year: 2060, month: 3, timeline: [], filmography: [], offers: [], laterOffers: [], productions: [], production: null,
    people: [{ name: 'Dana Reyes', role: 'Director', relationship: 20, cold: true }], grudges: [], staff: {}, agent: { name: 'Ava Stone', since: 0, level: 1, tier: 'novice' }, ...over };
  ensureWorld(s); return s;
};
const CASES = [];
const add = (chain, beat, why, mkS, data) => CASES.push({ chain, beat, why, mkS, data });
add('scandal', 'break', 'a photo, no publicist', () => life(), { kind: 'photo' });
add('scandal', 'break', 'a photo, a publicist', () => life({ staff: { publicist: true } }), { kind: 'photo' });
add('scandal', 'break', 'no tape', () => life(), { kind: 'party' });
add('scandal', 'caught', '', () => life(), { kind: 'photo' });
add('scandal', 'after', '', () => life(), { kind: 'photo' });
add('scandal', 'back', '', () => life(), { kind: 'photo' });
add('scandal', 'brand', '', () => life(), { kind: 'photo' });
add('rival', 'named', '', () => life(), null);
add('rival', 'year', '', () => life(), null);
add('rival', 'settled', '', () => life(), null);
add('agent', 'slip', '', () => life(), { name: 'Ava Stone' });
add('agent', 'books', 'still their client', () => life(), { name: 'Ava Stone' });
add('agent', 'books', 'not any more', () => life({ agent: null }), { name: 'Ava Stone' });
// The agent who stops answering (random events, wave one): why, and whether you waited.
add('agent', 'gone', '', () => life(), { name: 'Ava Stone' });
for (const why of ['sold', 'ill', 'sinking']) for (const how of ['waited', 'left']) add('agent', 'found', `${why}, ${how}`, () => (how === 'left' ? life({ agent: null }) : life()), { name: 'Ava Stone', why, how });
// The friend who got there first: the party, and a year or two on, as close as you stayed.
const FRIEND = (close) => ({ people: [{ id: 'f1', name: 'Tom Hale', role: 'Fellow Actor', relationship: close }] });
add('friend', 'party', '', () => life(FRIEND(55)), { pid: 'f1', name: 'Tom Hale', film: 'Blue Hour', genre: 'Drama' });
for (const close of [70, 45, 20]) add('friend', 'later', `close ${close}`, () => life(FRIEND(close)), { pid: 'f1', name: 'Tom Hale', film: 'Blue Hour', genre: 'Drama' });
add('ageing', 'call', '', () => life(), { fame0: 50 });
for (const path of ['fight', 'character', 'tv']) for (const fame0 of [50, 70]) add('ageing', 'verdict', `${path}, fame0 ${fame0}`, () => life(), { fame0, path });
add('comeback', 'call', '', () => life(), { who: 'Dana Reyes' });
add('comeback', 'wait', '', () => life(), { who: 'Dana Reyes' });
for (const hit of [true, false]) add('refused', 'opened', hit ? 'it was a hit' : 'it sank', () => life({ grudges: [{ who: 'Dana Reyes', title: 'The Glass', scale: 'feature', since: 0, due: 0, until: 99999, hit, gross: 2e8, opened: true }] }), { who: 'Dana Reyes', title: 'The Glass', scale: 'feature' });
const RECAST = { title: 'Light and Rain II', root: 'Light and Rain', director: 'Dana Reyes', kind: 'sequel', part: 2, season: 0, scale: 'feature', offer: { projectTitle: 'Light and Rain II', salary: 1000000, months: 4, kind: 'sequel', part: 2 } };
add('recast', 'meeting', '', () => life(), RECAST);
add('recast', 'answer', 'they went back', () => life({ production: { title: 'Light and Rain II', crew: [] } }), RECAST);
add('recast', 'answer', 'recast', () => life(), RECAST);
add('recast', 'answer', 'recast, already burned', () => life(), { ...RECAST, burned: true });
for (const hit of [true, false]) add('recast', 'without', hit ? 'it did fine' : 'it sank', () => life(), { ...RECAST, hit, other: 'Someone Else', gross: 1e8 });
add('recast', 'again', '', () => life(), RECAST);
// The cover (career/cover.js): every beat, every kind of director, the second time, and the way back.
const COVERD = (trait, times = 1) => ({ setId: 'p1', title: 'Vanished Margo', scale: 'feature', dir: { key: 'p:dir1', name: 'Ulrich Beaumont', trait, g: 'm' }, co: { key: 'p:co1', name: 'Mara Vance' }, times });
const withDir = (over = {}) => life({ people: [{ id: 'dir1', name: 'Ulrich Beaumont', role: 'Film Director', relationship: 40, industryWeight: 70 }, { id: 'co1', name: 'Mara Vance', role: 'Fellow Actor', relationship: 50 }], ...over });
add('cover', 'straight', '', () => withDir(), COVERD('chill'));
add('cover', 'again', '', () => withDir(), COVERD('perfectionist'));
for (const t of ['perfectionist', 'difficult', 'diva', 'chill']) add('cover', 'found', t, () => withDir(), COVERD(t));
add('cover', 'found', 'perfectionist, the second time', () => withDir(), COVERD('perfectionist', 2));
add('cover', 'quiet', '', () => withDir(), COVERD('chill'));
add('cover', 'amends', 'nobody to vouch', () => withDir({ grudges: [{ who: 'Ulrich Beaumont', title: 'Vanished Margo', since: 0, until: 99999, opened: true, why: 'x' }] }), COVERD('perfectionist', 2));
add('cover', 'amends', 'a heavyweight to vouch', () => withDir({ grudges: [{ who: 'Ulrich Beaumont', title: 'Vanished Margo', since: 0, until: 99999, opened: true, why: 'x' }],
  people: [{ id: 'dir1', name: 'Ulrich Beaumont', role: 'Film Director', relationship: 20 }, { id: 'big', name: 'Hedda Morn', role: 'Film Director', relationship: 80, industryWeight: 92 }] }), COVERD('perfectionist', 2));
// The takeover (random events, the big story of a busy year): the week of the sale, the review
// on each road with the picture kept, shelved, pay-or-play and already wrapped, and a year on.
const TAKE = (over = {}) => ({ setId: 'set1', title: 'Glass Harbour', studio: 'Vega Pictures', buyer: 'a private-equity fund that has never made a film', exec: 'Nina Kroll', director: 'Ulrich Beaumont', ...over });
const onSet = (over = {}) => life({ productions: [{ id: 'set1', title: 'Glass Harbour', scale: 'feature', role: 'Lead', tier: 'lead', months: 4, monthsLeft: 3, salary: 900000, paid: 300000, stability: 88, crew: [{ name: 'Ulrich Beaumont', role: 'Director', bond: 40, trait: 'chill' }, { name: 'Mara Vance', role: 'Co-star', bond: 40 }], ...over }] });
add('takeover', 'sold', '', () => onSet(), TAKE());
for (const path of ['director', 'owner', 'quiet']) for (const saved of [true, false]) add('takeover', 'review', `${path}, ${saved ? 'kept' : 'shelved'}`, () => onSet(), TAKE({ path, saved }));
add('takeover', 'review', 'shelved, pay-or-play', () => onSet({ payOrPlay: true }), TAKE({ path: 'director', saved: false }));
add('takeover', 'review', 'already wrapped', () => life(), TAKE({ path: 'director', saved: false }));
// A year on, both ways: they call, or they do not — and when a director does not, for each of the
// three reasons, with the picture in the freezer and without.
const shelf = () => life({ frozen: [{ id: 'frz1', title: 'Glass Harbour', role: 'Lead', scale: 'feature', tier: 'lead', monthsLeft: 2, owed: 600000, stability: 60, since: NOW(life()) - 14 }] });
const dirIs = (close, respect, over = {}) => life({ respect, people: [{ id: 'dir1', name: 'Ulrich Beaumont', role: 'Film Director', relationship: close }], ...over });
add('takeover', 'year', 'stood with them, the picture kept', () => life(), TAKE({ path: 'director', saved: true, called: true }));
add('takeover', 'year', 'stood with them, the picture in the freezer', () => shelf(), TAKE({ path: 'director', saved: false, shelved: true, called: true }));
for (const shelved of [false, true]) add('takeover', 'year', `lunch, ${shelved ? 'shelved' : 'kept'}`, () => life(), TAKE({ path: 'owner', saved: !shelved, shelved, called: true }));
for (const fame of [30, 70]) add('takeover', 'year', `lunch, nobody calls, fame ${fame}`, () => life({ fame }), TAKE({ path: 'owner', saved: true, called: false }));
for (const [why, close, respect] of [['nothing made', 90, 90], ['not close', 10, 90], ['no name', 90, 5]]) {
  add('takeover', 'year', `stood with them, nobody calls: ${why}`, () => dirIs(close, respect), TAKE({ path: 'director', saved: true, called: false, dirId: 'dir1' }));
  add('takeover', 'year', `stood with them, the freezer, nobody calls: ${why}`, () => dirIs(close, respect, { frozen: shelf().frozen }), TAKE({ path: 'director', saved: false, shelved: true, called: false, dirId: 'dir1' }));
}
// The strike (wave one, no. 9): the day it starts, and the day it ends on each road, with a
// picture of yours in the freezer and without one.
const STRIKE = (over = {}) => ({ months: 4, until: NOW(life()) + 4, stopped: ['Glass Harbour'], ...over });
const struck = () => life({ frozen: [{ id: 'frz1', title: 'Glass Harbour', role: 'Lead', scale: 'feature', tier: 'lead', monthsLeft: 2, owed: 600000, stability: 80, since: NOW(life()) - 4, held: 'strike' }],
  people: [{ id: 'a1', name: 'Tom Hale', role: 'Fellow Actor', relationship: 50 }] });
add('strike', 'out', '', () => struck(), STRIKE());
add('strike', 'out', 'nothing of yours shooting', () => life(), STRIKE({ stopped: [] }));
for (const path of ['picket', 'home']) add('strike', 'over', path, () => struck(), STRIKE({ path }));
for (const caught of [false, true]) add('strike', 'over', `the advert, ${caught ? 'found out' : 'never found'}`, () => struck(), STRIKE({ path: 'ad', caught }));
add('strike', 'over', 'nothing in the freezer', () => life(), STRIKE({ path: 'home', stopped: [] }));
// The day it ends, each way a picture can go, and a part pulled off the desk.
const FATE = (fate, pulled = []) => ({ pics: [{ id: 'frz1', title: 'Glass Harbour', fate, cut: fate === 'back' ? 25 : 0 }], pulled });
for (const fate of ['back', 'cold', 'dead']) add('strike', 'over', `the picture: ${fate}`, () => struck(), STRIKE({ path: 'home', fates: FATE(fate) }));
add('strike', 'over', 'a part pulled, the picture back', () => ({ ...struck(), offers: [{ id: 'o1', projectTitle: 'Low Tide', kind: 'film' }] }), STRIKE({ path: 'picket', fates: FATE('back', [{ id: 'o1', title: 'Low Tide' }]) }));
add('strike', 'over', 'a part pulled, the advert found out', () => ({ ...life(), offers: [{ id: 'o1', projectTitle: 'Low Tide', kind: 'film' }] }), STRIKE({ path: 'ad', caught: true, stopped: [], fates: { pics: [], pulled: [{ id: 'o1', title: 'Low Tide' }] } }));

const realRandom = Math.random;
let ran = 0, rolls = 0; const bad = [];
const tryOne = (cs, i, rnd, expect, label) => {
  const s = cs.mkS();
  const data = cs.data ? JSON.parse(JSON.stringify(cs.data)) : (() => { const a = activeActors(s)[0]; return { who: a.id, name: a.name, rank0: 50 }; })();
  const stry = { id: cs.chain, beat: cs.beat, due: NOW(s), since: NOW(s), data };
  s.stories = [stry];
  Math.random = () => rnd;
  let out;
  try {
    const built = CHAINS[cs.chain].beats[cs.beat].build(s, stry);
    if (!built) { Math.random = realRandom; return; }
    const c = built.choices[i]; if (!c) { Math.random = realRandom; return 'none'; }
    if (c.shows === undefined) { bad.push(`${label}: no shows`); Math.random = realRandom; return; }
    const sh = c.shows; const want = expect === 'good' ? sh.good : expect === 'bad' ? sh.bad : sh;
    const before = JSON.parse(JSON.stringify(s));
    out = c.apply() || {};
    Math.random = realRandom;
    ran++;
    const fx = (want && want.fx) || {}; const more = ((want && want.more) || []).map((m) => m.t).join(' | ');
    for (const k of TRACK) { const d = (s[k] || 0) - (before[k] || 0); if (sign(d) !== sign(fx[k] || 0)) bad.push(`${label}: ${k} moved ${Math.round(d)}, the screen says ${fx[k] || 0}`); }
    for (const g of SIGNS) { const did = !!g.did(before, s, s), said = g.said.test(more); if (did !== said) bad.push(`${label}: ${g.id} — ${did ? 'done but not said' : 'said but not done'}`); }
    for (const n of NEXT) if (n.said.test(more) && !(out.next && out.next.beat === n.beat)) bad.push(`${label}: promises "${n.beat}" and does not lead there`);
    return sh;
  } catch (e) { Math.random = realRandom; bad.push(`${label}: threw ${e.message}`); }
};
let choices = 0;
for (const cs of CASES) {
  for (let i = 0; i < 5; i++) {
    const label = `${cs.chain}.${cs.beat}${cs.why ? ` (${cs.why})` : ''} #${i}`;
    const sh = tryOne(cs, i, 0.5, 'plain', label);
    if (sh === 'none') break;
    if (sh === undefined) continue;
    choices++;
    if (sh && sh.odds != null) {
      rolls++;
      // A roll: drop what the plain run said, run it as a success and as a failure.
      for (let j = bad.length - 1; j >= 0; j--) if (bad[j].startsWith(label + ':')) bad.splice(j, 1);
      tryOne(cs, i, 0, 'good', label + ' (works)');
      tryOne(cs, i, 0.99999, 'bad', label + ' (fails)');
    }
  }
}
console.log(`      ${choices} story choices across ${CASES.length} situations, ${rolls} of them rolls, each run and compared`);
ok('every story choice says what it does, and does what it says', bad.length === 0, bad.slice(0, 6).join(' || '));
ok('every chain was reached', new Set(CASES.map((c) => c.chain)).size === Object.keys(CHAINS).length);
// What the screen makes of a story beat: the roll's chance and its two sides, or the list.
{
  const s = life(); const stry = { id: 'agent', beat: 'slip', data: { name: 'Ava Stone' } };
  const built = CHAINS.agent.beats.slip.build(s, stry);
  const card = arcCard(s, { story: 'agent', beat: 'slip', speaker: built.speaker, text: built.text, choices: built.choices.map((c) => ({ label: c.label, hint: c.hint, shows: c.shows })) });
  ok('confronting the agent shows the chance this actor has now', card.choices[0].odds === 60 && card.choices[0].outcomes.length === 2, JSON.stringify(card.choices[0]).slice(0, 160));
  ok('and the kicker is the chain', card.kicker === 'The agent');
  ok('letting it go says what it costs', /fewer offers from your agent for a year/.test(words(card.choices[2].tags)) && /Mental ↓/.test(words(card.choices[2].tags)));
  // An old save's beat, written before `shows` existed, still opens: its hint and nothing invented.
  const old = arcCard(s, { story: 'agent', beat: 'slip', speaker: 'x', text: 'y', choices: [{ label: 'Stay', hint: 'They keep 10%.' }] });
  ok('an old save\'s beat shows its own hint and invents nothing', old.choices[0].hint === 'They keep 10%.' && old.choices[0].tags.length === 0);
}
console.log(fails ? `\n${fails} FAILED` : '\nall passed');
process.exit(fails ? 1 : 0);
