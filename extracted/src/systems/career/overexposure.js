// Too much of you. Maxi, 27 Nov 2026, looking at a year with five of his pictures opening in it: "I
// think that is too much — she is everywhere, and it is her peak. How does the game judge it when
// there is too much work?" It did not judge it at all. Every picture was judged alone, and every one
// only added Heat (world/world.js heatOf), so five in a year was simply a peak.
//
// In life it is both. A run of good pictures in one year is the year everybody talks about — six of
// Jessica Chastain's opened in 2011, and that was the year she broke. A run of ordinary ones is a face
// people have started to skip. So, agreed with Maxi:
//   · the first three of your pictures in any twelve months cost nothing;
//   · from the fourth it depends on the ones before it. Good on average (well received, 70 — the line
//     release.js criticalOf draws) and it is your year, and the trades say so. Otherwise your name brings
//     a tenth fewer people for every picture past three, to four tenths fewer at most;
//   · two of yours opening in the same month split the people who come for you (1/√n each);
//   · and the offer says so before you sign it (crowdFor), not the night it opens.
// Only YOUR pictures: a lead, or the lead of a tentpole, in a film — in cinemas, on a platform, or at a
// festival. A supporting part is not your picture, and television is a habit rather than a ticket.
// It reaches the name and nothing else: the campaign, the genre and the studio's muscle sell the rest
// of a picture exactly as before (release/theatrical.js nameFame). Nothing is stored for it — it is
// read off the filmography, the releases, the sets and the signed papers — so an old save needs nothing.
import { isFilmScale, POST_MONTHS } from './scale.js';
import { canTakeSet, monthsUntilFree, sets } from '../../engine/sets.js';

export const FREE = 3;      // pictures in twelve months that cost nothing
export const STEP = 0.1;    // each one past them: a tenth less from your name
export const FLOOR = 0.6;   // and never less than this
export const GOOD = 70;     // 'well received' (release.js criticalOf): the ones before it were good

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const WORDS = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth'];
const stamp = (s) => (s.year || 0) * 12 + (s.month || 0);
// A credit from before the month was kept on it opened at some point in its year.
const openedOf = (c) => (Number.isFinite(c.openedAt) ? c.openedAt : Number.isFinite(c.year) ? c.year * 12 + 6 : null);
// When something opens after the shoot, if nothing goes wrong: the middle of the usual wait.
const postMid = (scale) => { const span = POST_MONTHS[scale] || [3, 6]; return Math.round((span[0] + span[1]) / 2); };

export const ordinalWord = (n) => WORDS[n] || `${n}th`;
export const yourFilm = (x) => !!x && !x.minor && isFilmScale(x.scale) && (x.tier || 'lead') !== 'supporting';
// What your name still brings, with n of your pictures in twelve months and nothing good to show for them.
export const tiredBy = (n) => (n > FREE ? Math.max(FLOOR, 1 - STEP * (n - FREE)) : 1);

// Your pictures that opened in the twelve months up to `at`, that month included. A festival picture
// nobody bought screened twice and went home: nobody out there saw it.
export function premieresInYear(s, at) {
  return (s.filmography || []).filter((c) => { const m = yourFilm(c) && c.verdict !== 'unsold' ? openedOf(c) : null; return m != null && m <= at && m > at - 12; });
}

// The night one of yours opens (release.js open, before the money). `sameMonth` is how many of yours
// open this month, this one included (release.js releaseTick). Null when none of it applies.
export function everywhereFor(s, rel, sameMonth = 1) {
  if (!yourFilm(rel)) return null;
  const before = premieresInYear(s, stamp(s));
  const n = before.length + 1;
  const rated = before.filter((c) => Number.isFinite(c.rating));
  const avg = rated.length ? rated.reduce((a, c) => a + c.rating, 0) / rated.length : null;
  const good = n > FREE && avg != null && avg >= GOOD;
  const tired = good ? 1 : tiredBy(n);
  const same = Math.max(1, sameMonth || 1);
  if (n <= FREE && same === 1) return null;
  const split = same > 1 ? 1 / Math.sqrt(same) : 1;
  return { n, good, avg: avg == null ? null : Math.round(avg), tired, sameMonth: same, k: Math.round(tired * split * 100) / 100 };
}

// What it says: a line on the night itself (release.js premiereCard) and what the trades write (the timeline).
export function everywhereSay(e, name) {
  if (!e) return null;
  const out = { tonight: [], press: null, bad: false };
  if (e.n > FREE && e.good) {
    out.tonight.push(`Your ${ordinalWord(e.n)} picture in a year, and the ones before it were good. They are calling it your year.`);
    out.press = `Your ${ordinalWord(e.n)} picture in a year. The trades are calling it your year.`;
  } else if (e.n > FREE) {
    out.tonight.push(`Your ${ordinalWord(e.n)} picture in a year, and the last ones were not much. People have started to skip you: your name brings about ${Math.round((1 - e.tired) * 100)}% fewer of them.`);
    out.press = `Your ${ordinalWord(e.n)} picture in a year. "Is there anything ${name || 'this one'} is not in?" People have started to skip you.`;
    out.bad = true;
  }
  if (e.sameMonth > 1) {
    out.tonight.push(`${e.sameMonth === 2 ? 'Another picture of yours opens' : `${e.sameMonth - 1} more pictures of yours open`} this month. The people who come for you are split between them.`);
  }
  return out;
}

// Before you sign: where this offer would open, and how many of yours would be in the busiest twelve
// months around it — the ones out, the ones waiting to open, the ones you are shooting and the ones you
// have signed, each where it should land. A forecast, so the screen says "around".
export function crowdFor(s, o) {
  if (!o || o.signed || !yourFilm(o)) return null;
  const now = stamp(s);
  const start = Math.max(o.startAt || 0, now + (canTakeSet(s, o).ok ? 0 : monthsUntilFree(s, o)));
  const at = start + (o.prep || 0) + (o.months || 1) + postMid(o.scale);
  const lands = [];
  for (const c of s.filmography || []) { const m = yourFilm(c) && c.verdict !== 'unsold' ? openedOf(c) : null; if (m != null) lands.push(m); }
  for (const r of s.releases || []) if (yourFilm(r) && Number.isFinite(r.due)) lands.push(r.due);
  for (const p of sets(s)) if (yourFilm(p)) lands.push(now + (p.prepLeft || 0) + (p.monthsLeft || 0) + postMid(p.scale));
  for (const x of s.offers || []) {
    if (x === o || !x.signed || !yourFilm(x)) continue;
    lands.push(Math.max(x.startAt || 0, now) + (x.prep || 0) + (x.months || 1) + postMid(x.scale));
  }
  let others = 0;
  for (let w = at - 11; w <= at; w++) others = Math.max(others, lands.filter((m) => m >= w && m <= w + 11).length);
  const n = others + 1;
  if (n <= FREE) return null;
  const pct = Math.round((1 - tiredBy(n)) * 100);
  return { n, at, pct,
    line: `It would open around ${MON[at % 12]} ${Math.floor(at / 12)}: ${n} of your pictures in one year. If they are good, it is your year. If not, people tire of your name: it brings about ${pct}% fewer to the last of them.` };
}
