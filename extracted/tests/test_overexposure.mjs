// Too much of you (career/overexposure.js): Maxi, 27 Nov 2026, at a year with five of his pictures in it.
import { career, withSeed } from './helpers/contracts.mjs';
import { releaseTick, scheduleRelease } from '../src/systems/career/release.js';
import { demandFor, castDraw, nameFame } from '../src/systems/career/release/theatrical.js';
import { everywhereFor, everywhereSay, crowdFor, premieresInYear } from '../src/systems/career/overexposure.js';

let fails = 0;
const ok = (n, c, e = '') => { if (!c) { fails++; console.log('FAIL  ' + n + (e ? ' :: ' + e : '')); } else console.log('ok    ' + n); };
const NOW = 2080 * 12 + 6;
// One of yours, out `ago` months ago.
const out = (title, ago, rating, over = {}) => ({ id: 'c-' + title, title, genre: 'Drama', type: 'Feature Film', scale: 'feature',
  tier: 'lead', role: 'Lead', openedAt: NOW - ago, year: Math.floor((NOW - ago) / 12), rating, running: false, ...over });
const life = (films = [], over = {}) => career({ year: 2080, month: 6, filmography: films, offers: [], releases: [], ...over });
const tonight = (over = {}) => ({ title: 'Tonight', genre: 'Drama', type: 'Feature Film', scale: 'feature', tier: 'lead', role: 'Lead', rating: 66, part: 1, ...over });
// n of yours in the last eleven months, a month apart.
const ordinary = (n, rating = 55) => Array.from({ length: n }, (_, i) => out('Before ' + i, 1 + i, rating));

// ── how many of yours, and which ones count ─────────────────────────────────────
{
  ok('a third picture in a year costs nothing', everywhereFor(life(ordinary(2)), tonight()) === null);
  const four = everywhereFor(life(ordinary(3)), tonight());
  ok('the fourth, after ordinary ones, brings a tenth fewer for your name', four && four.n === 4 && four.k === 0.9 && !four.good, JSON.stringify(four));
  const five = everywhereFor(life(ordinary(4)), tonight());
  ok('the fifth, two tenths', five && five.n === 5 && five.k === 0.8, JSON.stringify(five));
  const nine = everywhereFor(life(ordinary(8)), tonight());
  ok('and never past four tenths', nine && nine.n === 9 && nine.k === 0.6, JSON.stringify(nine));
  const good = everywhereFor(life(ordinary(4, 78)), tonight());
  ok('after good ones it is your year, and costs nothing', good && good.good && good.k === 1, JSON.stringify(good));
  const notYours = life([...ordinary(2),
    out('A year ago today', 12, 50),
    out('A small part', 2, 50, { tier: 'supporting' }),
    out('A season', 3, 50, { scale: 'recurring', type: 'Drama Series', season: 2 }),
    out('An advert', 3, 50, { minor: true }),
    out('Nobody bought it', 4, 50, { scale: 'festival', verdict: 'unsold' })]);
  ok('only your own pictures of the last twelve months count', premieresInYear(notYours, NOW).length === 2 && everywhereFor(notYours, tonight()) === null,
    premieresInYear(notYours, NOW).map((c) => c.title).join(', '));
  ok('a supporting part is not your picture', everywhereFor(life(ordinary(5)), tonight({ tier: 'supporting' })) === null);
  const pair = everywhereFor(life(), tonight(), 2);
  ok('two of yours in one month split the people who come for you', pair && pair.k === 0.71 && pair.sameMonth === 2, JSON.stringify(pair));
  const both = everywhereFor(life(ordinary(3)), tonight(), 2);
  ok('and the two add up', both && both.k === 0.64, JSON.stringify(both));
}
// ── what the night says ─────────────────────────────────────────────────────────
{
  const tired = everywhereSay(everywhereFor(life(ordinary(4)), tonight()), 'Mira Vale');
  ok('a tired year says so, with the number', /fifth picture in a year/.test(tired.tonight[0]) && /20% fewer/.test(tired.tonight[0]) && tired.bad, tired.tonight[0]);
  ok('and the trades ask the question', /Is there anything Mira Vale is not in\?/.test(tired.press), tired.press);
  const year = everywhereSay(everywhereFor(life(ordinary(3, 80)), tonight()), 'Mira Vale');
  ok('a good one is your year', /your year/.test(year.press) && !year.bad, year.press);
  const pair = everywhereSay(everywhereFor(life(), tonight(), 2), 'Mira Vale');
  ok('the same month is said tonight, and the trades leave it alone', /Another picture of yours opens this month/.test(pair.tonight[0]) && !pair.press, JSON.stringify(pair));
}
// ── what it does to the money: your name, and nobody else's ───────────────────
{
  ok('the name draws k of itself', Math.abs(castDraw([nameFame(60, 0.8)]) - 0.8 * castDraw([60])) < 1e-9);
  withSeed(11, () => {
    const s = life([], { fame: 60 });
    const r = tonight({ withFame: 50, campaignTier: null });
    const full = demandFor(s, r);
    const tired = demandFor(s, { ...r, _everywhere: { k: 0.8 } });
    ok('a tired name opens a picture smaller', tired < full, `${full} → ${tired}`);
    const nobody = life([], { fame: 0 });
    ok('and the co-star on the poster draws what they always did', demandFor(nobody, r) === demandFor(nobody, { ...r, _everywhere: { k: 0.6 } }));
  });
}
// ── the whole night, through the release ────────────────────────────────────────
function premiere(s, title, rating = 66) {
  const credit = { title, genre: 'Drama', type: 'Feature Film', scale: 'feature', role: 'Lead', salary: 900000, rating, status: 'Released' };
  const rel = scheduleRelease(s, credit, { ...credit, months: 6, tier: 'lead', budget: 45,
    crew: [{ id: 'director', name: 'Mira Croft', role: 'Director', bond: 50 }] });
  rel.due = NOW;
  return rel;
}
withSeed(27, () => {
  const s = life(ordinary(3));
  premiere(s, 'The Fourth One');
  releaseTick(s);
  const c = s.filmography.find((x) => x.title === 'The Fourth One');
  ok('the fourth of an ordinary year opens tired', c && c.everywhere && c.everywhere.n === 4 && c.everywhere.k === 0.9, JSON.stringify(c && c.everywhere));
  ok('the trades write it down', (s.timeline || []).some((t) => /"The Fourth One": Your fourth picture in a year\. "Is there anything/.test(t.text) && t.bad));
  const night = [s.bigMoment, ...(s.moments || [])].find((m) => m && m.id === 'premiere' && m.title === 'The Fourth One');
  ok('and the night says it', night && night.card && night.card.tonight.some((l) => /fourth picture in a year/.test(l.t)), JSON.stringify(night && night.card && night.card.tonight));
});
withSeed(28, () => {
  const s = life(ordinary(3, 82));
  premiere(s, 'The Good Year');
  releaseTick(s);
  const c = s.filmography.find((x) => x.title === 'The Good Year');
  ok('after a good run it is your year', c && c.everywhere && c.everywhere.good && c.everywhere.k === 1, JSON.stringify(c && c.everywhere));
  ok('and the trades call it that', (s.timeline || []).some((t) => /The trades are calling it your year/.test(t.text) && !t.bad));
});
withSeed(29, () => {
  const s = life();
  premiere(s, 'Left'); premiere(s, 'Right');
  releaseTick(s);
  const both = ['Left', 'Right'].map((t) => s.filmography.find((x) => x.title === t));
  ok('two of yours the same month both know it', both.every((c) => c && c.everywhere && c.everywhere.sameMonth === 2 && c.everywhere.k === 0.71), JSON.stringify(both.map((c) => c && c.everywhere)));
});
withSeed(30, () => {
  const s = life(ordinary(1));
  premiere(s, 'Quiet');
  releaseTick(s);
  ok('an ordinary year says nothing', !s.filmography.find((x) => x.title === 'Quiet').everywhere && !(s.timeline || []).some((t) => /picture in a year/.test(t.text)));
});
// ── before you sign ─────────────────────────────────────────────────────────────
{
  const offer = (over = {}) => ({ id: 'o', projectTitle: 'The Next One', role: 'Lead', type: 'Feature Film', genre: 'Drama', tier: 'lead',
    scale: 'feature', months: 4, salary: 1e6, deadline: 3, ...over });
  const s = life([], {
    releases: [{ id: 'r1', title: 'Waiting', scale: 'feature', tier: 'lead', due: NOW + 2 }],
    productions: [{ id: 'p1', title: 'Shooting', scale: 'feature', tier: 'lead', months: 5, prepLeft: 0, monthsLeft: 2 }],
  });
  s.production = s.productions[0];
  s.offers = [offer({ id: 'signed', projectTitle: 'Signed', signed: true, startAt: NOW + 1, months: 3 }), offer()];
  const c = crowdFor(s, s.offers[1]);
  ok('the offer says how crowded its year would be', c && c.n === 4 && c.pct === 10, JSON.stringify(c));
  ok('in a sentence with a month in it', c && /^It would open around [A-Z][a-z]{2} 20\d\d: 4 of your pictures in one year\./.test(c.line), c && c.line);
  ok('a supporting part is not asked', crowdFor(s, offer({ tier: 'supporting' })) === null);
  ok('nor a season', crowdFor(s, offer({ scale: 'recurring', type: 'Drama Series' })) === null);
  ok('nor a paper already signed', crowdFor(s, s.offers[0]) === null);
  ok('and a quiet year says nothing', crowdFor(life(), offer()) === null);
}

console.log(fails ? `\n${fails} FAILED` : '\nall passed');
process.exit(fails ? 1 : 0);
