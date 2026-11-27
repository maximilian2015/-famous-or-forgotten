import assert from 'node:assert/strict';
import { career, roundTrip, withSeed } from './helpers/contracts.mjs';
import { getState, importSave } from '../src/state/store.js';
import { releaseTick, scheduleRelease } from '../src/systems/career/release.js';
import { dueLaterSales } from '../src/systems/career/release/acquisition.js';
import { platformOfKind } from '../src/systems/career/streaming.js';
import { allocateDetails, choosePosterArt, backfillPosterArt, recordPosterArt } from '../src/systems/career/poster-art.js';

const credit = (title, genre = 'Crime', openedAt = 24600) => ({
  title, genre, openedAt, year: Math.floor(openedAt / 12), type: 'Feature Film', scale: 'feature',
  role: 'Lead', salary: 900000, rating: 80, status: 'Well-received',
});

for (const word of ['Colony', 'Station', 'Ward', 'Precinct', 'Sector', 'Bunker']) {
  const range = genre => allocateDetails(Array.from({ length: 6 }, (_, i) => credit(word + ' ' + (i + 80), genre)));
  assert.ok(range('Crime').every(c => c.source === 'title' && /facility|cellblock|loading-dock/.test(c.art)));
  assert.ok(range('Sci-Fi').every(c => c.source === 'title' && /planet-rise|orbit|satellite/.test(c.art)));
}
const [river1, river2] = allocateDetails([credit('Late River'), credit('Distant River', 'Horror')]);
assert.equal(river1.source, 'title');
assert.equal(river2.source, 'title');
assert.notEqual(river1.art, river2.art);
assert.equal(choosePosterArt(credit('Honest Mirror')), 'print-mirror');
assert.equal(choosePosterArt(credit('Stab', 'Horror')), 'print-knife');
assert.equal(choosePosterArt(credit('Rictus', 'Horror')), 'face-shadow');
assert.equal(choosePosterArt(credit('Borrowed Rain', 'Comedy')), 'print-rain-umbrella');
assert.equal(choosePosterArt(credit('Borrowed Rain', 'Thriller')), 'print-rain-alley');
assert.equal(choosePosterArt(credit('An Unexpected Daughter', 'Comedy')), 'print-daughter');
const [crimeLetter, loveLetter] = allocateDetails([credit('Midnight Letter'), credit('The Last Letter', 'Romance')]);
assert.equal(crimeLetter.art, 'print-mail');
assert.equal(loveLetter.art, 'print-love-note');
assert.equal(choosePosterArt({ ...credit('The Last Letter', 'Romance'), posterArt: 'obj-letter' }), 'obj-letter');
const people = allocateDetails([credit('Rictus', 'Horror'), credit('Tender Stranger'), credit('The Sentence of Liars')]);
assert.equal(people.at(-1).art, 'print-interrogation');

function premiere(s, title, part = 1) {
  const film = { ...credit(title), part };
  const rel = scheduleRelease(s, film, { ...film, months: 6, tier: 'lead', budget: 45,
    crew: [{ id: 'director', name: 'Mira Croft', role: 'Director', bond: 50 }] });
  rel.due = s.year * 12 + s.month;
  releaseTick(s);
  return s.filmography.find(c => c.title === title);
}

withSeed(904, () => {
  const s = career({ filmography: [] });
  const old = premiere(s, 'Z River');
  assert.equal(old.posterArt, 'print-river');
  const latest = premiere(s, 'A River'); // same release month, comes first alphabetically
  assert.equal(latest.posterArt, 'print-riverbank');
  const sequel = premiere(s, 'Z River II', 2);
  assert.equal(sequel.posterArt, old.posterArt);
  assert.equal(old.posterArt, 'print-river');
  const saved = roundTrip(s);
  backfillPosterArt(saved);
  assert.deepEqual(saved.filmography, roundTrip(s).filmography);
});

const oldSave = career({ filmography: [
  credit('A River', 'Crime', 24601), credit('Z River'),
  { ...credit('Lantern II', 'Drama', 24594), posterArt: 'unknown-future-ink' },
] });
const before = oldSave.filmography.map(c => ({ ...c }));
assert.equal(importSave(JSON.stringify(oldSave)), null);
const migrated = getState();
assert.equal(migrated.filmography.find(c => c.title === 'Z River').posterArt, 'print-river');
assert.equal(migrated.filmography.find(c => c.title === 'A River').posterArt, 'print-riverbank');
assert.equal(migrated.filmography.find(c => c.title === 'Lantern II').posterArt, 'unknown-future-ink');
assert.equal(importSave(JSON.stringify(migrated)), null);
const reloaded = getState();
assert.deepEqual(reloaded.filmography.map(c => c.posterArt), migrated.filmography.map(c => c.posterArt));
assert.deepEqual(oldSave.filmography, before);

const series = career({ filmography: [] });
const firstSeason = { ...credit('A Signal of Wonders · Season 1', 'Sci-Fi'), season: 1, type: 'TV Series' };
recordPosterArt(series, firstSeason);
series.filmography.unshift(firstSeason);
const thirdSeason = { ...firstSeason, title: 'A Signal of Wonders · Season 3', season: 3, posterArt: undefined };
recordPosterArt(series, thirdSeason);
assert.ok(firstSeason.posterArt);
assert.equal(thirdSeason.posterArt, firstSeason.posterArt);

const festivalCredit = { ...credit('The Hollow River'), id: 'festival-1', posterArt: 'print-riverbank' };
const festival = career({ filmography: [festivalCredit] });
const platform = platformOfKind(festival, 'niche');
festival.laterSales = [{ id: festivalCredit.id, platformId: platform.id, price: 1, due: festival.year * 12,
  rel: { ...festivalCredit, posterArt: undefined } }];
const [sold] = dueLaterSales(festival);
assert.equal(sold.posterArt, 'print-riverbank');
assert.equal(festival.filmography.length, 0);
console.log('all passed');
