import { hash, posterPlan, titleParts } from './poster-spec.js';

// Ordered by specificity, not by which films are on the review shelf.
const wordsToArt = [
  [/\bmirrors?\b/i, ['print-mirror']],
  [/\b(?:stab(?:bed|bing)?|knife|knives|daggers?)\b/i, ['print-knife']],
  [/\bborders?\b/i, ['print-crooked-post']],
  [/\bresurrect(?:ed|ion|s)?\b/i, ['print-returning']],
  [/\bbridges?\b/i, ['print-underpass']],
  [/\b(?:windows?)\b/i, ['obj-window', 'obj-window-angle']],
  [/\bdoors?\b/i, ['obj-door']],
  [/\b(?:machines?|engines?|gears?)\b/i, ['print-foundry', 'print-gears']],
  [/\b(?:stations?|platforms?|trains?|railway|passenger)\b/i, ['print-train', 'print-track-type']],
  [/\bledgers?\b/i, ['print-press-type']],
  [/\b(?:hours?|deadlines?|countdown|clocks?|interval)\b/i, ['print-clock']],
  [/\b(?:orbits?|colon(?:y|ies)|planets?|terra nova)\b/i, ['print-orbit', 'print-planet-rise', 'print-satellite', 'bg-space']],
  [/\b(?:signals?|antennas?|broadcasts?)\b/i, ['obj-dish', 'print-antenna', 'print-relay']],
  [/\b(?:weddings?|rings?)\b/i, ['obj-ring', 'print-wedding-arch']],
  [/\b(?:lanterns?|lamps?|torches?)\b/i, ['obj-lantern', 'print-lamp']],
  [/\b(?:eyes?|witness(?:es)?)\b/i, ['face-eyes', 'print-watchful']],
  [/\brictus\b/i, ['face-shadow', 'face-eyes', 'print-watchful']],
  [/\b(?:strangers?|passersby)\b/i, ['sil-thriller', 'sil-horror', 'face-profile']],
  [/\bdaughters?\b/i, {
    Comedy: ['print-daughter', 'sil-romance', 'face-profile'],
    default: ['sil-romance', 'face-profile', 'print-daughter'],
  }],
  [/\b(?:sisters?|mothers?)\b/i, ['sil-romance', 'face-profile', 'face-spot']],
  [/\b(?:liars?|thieves?)\b/i, ['face-shadow', 'sil-thriller', 'print-interrogation', 'face-eyes']],
  [/\b(?:kingdoms?|kings?|crowns?)\b/i, ['print-crown']],
  [/\b(?:coin(?:s)?|lottery)\b/i, ['print-coins']],
  [/\b(?:houses?|cottages?)\b/i, ['bg-hill']],
  [/\b(?:hearts?|heartbeat)\b/i, ['obj-heart']],
  [/\bpostcards?\b/i, ['print-postcard', 'print-mail']],
  [/\bletters?\b/i, {
    Romance: ['print-love-note', 'print-postcard', 'print-mail'],
    default: ['print-mail', 'print-postcard', 'print-love-note', 'obj-letter'],
  }],
  [/\borchards?\b/i, ['print-orchard']],
  [/\b(?:gardens?|roses?|flowers?)\b/i, ['print-garden', 'obj-flowers']],
  [/\b(?:fields?|fallow|harvest)\b/i, ['print-field', 'print-meadow']],
  [/\b(?:undertow|waves?)\b/i, ['print-waves', 'print-open-sea']],
  [/\b(?:sea|ocean|water|anchor|ballast)\b/i, ['print-open-sea', 'print-waves']],
  [/\brivers?\b/i, ['print-river', 'print-riverbank']],
  [/\bharbours?\b/i, ['print-open-sea', 'print-river']],
  [/\b(?:fire|embers?|tinder|kindling|ashes)\b/i, ['print-fire']],
  [/\b(?:snow|winter)\b/i, ['print-snow']],
  [/\b(?:rain|weather)\b/i, {
    Comedy: ['print-rain-umbrella', 'print-weather-glass'],
    default: ['print-rain-alley', 'print-storm', 'print-weather-glass', 'print-raincoat'],
  }],
  [/\b(?:smoke|dust)\b/i, ['print-smoke']],
  [/\b(?:sunset|sundown)\b/i, ['print-sundown', 'print-open-sea']],
  [/\blight\b/i, ['print-lamp', 'bg-stage']],
  [/\b(?:debt|debts)\b/i, ['print-table', 'print-coins']],
  [/\b(?:city|avenue|highway|town)\b/i, ['print-rooftops', 'bg-street', 'print-river']],
  [/\b(?:corridor|precinct|bunker|ward|cellar)\b/i, ['bg-school', 'print-loading-dock']],
  [/\b(?:room|apartment|bed)\b/i, ['print-room']],
  [/\b(?:stars?|horizon)\b/i, ['bg-space', 'print-orbit', 'print-salt-flat']],
  [/\b(?:cabaret|ballroom|encore|chorus|overture|serenade|music|nocturne)\b/i, ['bg-stage', 'sil-musical', 'obj-record']],
  [/\b(?:fingerprints?|evidence)\b/i, ['obj-fingerprint']],
  [/\b(?:cakes?|birthdays?)\b/i, ['obj-cake']],
  [/\b(?:vinyl|records?)\b/i, ['obj-record']],
  [/\b(?:moons?|lunar)\b/i, ['obj-moon']],
  [/\b(?:keys?|keyhole)\b/i, ['obj-key']],
  [/\bmicrophones?\b/i, ['obj-mic']],
];

const subjectsByGenre = {
  Drama: ['face-spot', 'face-profile', 'face-shadow', 'sil-romance', 'sil-thriller', 'bg-school',
    'print-table', 'print-field', 'print-open-sea', 'print-room', 'print-garden', 'print-sundown'],
  Crime: ['face-shadow', 'face-eyes', 'sil-thriller', 'bg-street', 'print-underpass', 'print-river',
    'print-loading-dock', 'print-rooftops', 'print-table', 'print-room', 'print-open-sea'],
  Romance: ['face-profile', 'face-spot', 'sil-romance', 'sil-musical', 'bg-school',
    'print-open-sea', 'print-table', 'print-river', 'print-room', 'print-garden', 'print-field', 'print-snow'],
  Musical: ['face-spot', 'face-laugh', 'sil-musical', 'sil-comedy', 'bg-stage',
    'print-open-sea', 'print-river', 'print-rooftops', 'print-lamp', 'print-press-type'],
  Thriller: ['face-shadow', 'face-eyes', 'sil-thriller', 'bg-street', 'bg-school', 'print-rooftops',
    'print-loading-dock', 'print-river', 'print-room', 'print-table', 'print-smoke', 'print-open-sea'],
  'Sci-Fi': ['sil-horror', 'face-shadow', 'print-open-sea', 'print-salt-flat', 'print-foundry',
    'print-returning', 'print-rooftops', 'print-river', 'print-gears', 'print-loading-dock'],
  Comedy: ['face-laugh', 'face-spot', 'sil-comedy', 'sil-musical', 'bg-stage',
    'print-press-type', 'print-track-type', 'print-open-sea', 'print-rooftops', 'print-field', 'print-room'],
  Horror: ['face-eyes', 'face-shadow', 'sil-horror', 'sil-thriller', 'bg-hill',
    'print-loading-dock', 'print-salt-flat', 'print-returning', 'print-snow', 'print-storm', 'print-smoke', 'print-room'],
};

const numberedWords = /^(colony|station|ward|precinct|sector|bunker)\s+\d+$/i;
const numberedTerrestrial = ['print-facility', 'print-cellblock', 'print-loading-dock'];
const numberedSpace = ['print-planet-rise', 'print-orbit', 'print-satellite'];
export const isPerson = art => /^(face-|sil-|print-(returning|watchful|raincoat|interrogation|daughter)$)/.test(art);

export function titleMatches(root, genre) {
  const numbered = root.match(numberedWords);
  if (numbered) {
    const art = genre === 'Sci-Fi' ? numberedSpace : numberedTerrestrial;
    return new Map(art.map(id => [id, numbered[1]]));
  }
  const hits = new Map();
  for (const [pattern, rule] of wordsToArt) {
    const word = root.match(pattern)?.[0];
    if (!word) continue;
    const ids = Array.isArray(rule) ? rule : rule[genre] ?? rule.default;
    for (const id of ids) if (!hits.has(id)) hits.set(id, word);
  }
  return hits;
}

function posterPicker() {
  const uses = new Map(), assigned = new Map();
  let people = 0, size = 0;
  return film => {
    const plan = posterPlan(film);
    const family = posterFamily(film);
    const stored = storedPosterArt(film);
    const prior = assigned.get(family);
    if (plan.format === 'ad' || film.minor) return { family, art: 'keep', source: 'legacy', word: null, eligible: false, repeat: false };
    size++;
    if (prior && (!stored || stored === prior.art)) {
      people += Number(isPerson(prior.art));
      return { ...prior, repeat: prior.art !== 'keep' };
    }
    const matches = titleMatches(plan.root, plan.genre);
    const original = !matches.size && plan.genre === 'Horror' && plan.c.scheme === 'night' && plan.base === 'closeup';
    const prefer = ['closeup', 'faceoff', 'panels'].includes(plan.base) ? /^(face|sil)-/
      : ['hero', 'ensemble', 'stage', 'split', 'action'].includes(plan.base) ? /^(sil|face)-|^bg-stage$/
      : plan.base === 'type' ? /^print-(?:press-type|track-type)$/ : /^(bg|print)-/;
    const bank = subjectsByGenre[plan.genre] || subjectsByGenre.Drama;
    const backups = plan.base === 'type' ? ['print-press-type', 'print-track-type', ...bank] : bank;
    const peopleDue = people < Math.ceil(size * .30);
    const rank = id => (peopleDue && isPerson(id) ? -200 : 0)
      + (prefer.test(id) ? 0 : 100) + hash(family + '|' + id) % 100;
    const candidates = numberedWords.test(plan.root) ? [...matches.keys()]
      : [...new Set([...matches.keys(), ...[...backups].sort((a, b) => rank(a) - rank(b))])];
    const art = stored ?? (original ? 'keep' : candidates.reduce((a, b) => (uses.get(a) || 0) <= (uses.get(b) || 0) ? a : b));
    const word = matches.get(art) ?? null;
    const result = { family, art, source: art === 'keep' ? 'legacy' : word ? 'title' : 'genre',
      word, eligible: matches.size > 0, repeat: art !== 'keep' && uses.has(art) };
    if (!prior) assigned.set(family, result);
    if (art !== 'keep') uses.set(art, (uses.get(art) || 0) + 1);
    people += Number(isPerson(art));
    return result;
  };
}

export function countDetails(details) {
  const counts = { title: 0, genre: 0, legacy: 0, eligible: 0, repeats: 0, unique: 0, people: 0 };
  const art = new Set();
  for (const row of details) {
    counts[row.source]++;
    counts.eligible += Number(row.eligible);
    counts.repeats += Number(row.repeat);
    counts.people += Number(isPerson(row.art));
    if (row.art !== 'keep') art.add(row.art);
  }
  counts.unique = art.size;
  return counts;
}

export function posterFamily(film) {
  return film.franchiseId ?? JSON.stringify([titleParts(film.title).root.toLowerCase(), film.genre || 'Drama']);
}

const storedPosterArt = film => typeof film.posterArt === 'string' && film.posterArt ? film.posterArt : null;
const known = new Set(['keep', 'print-press-type', 'print-track-type', ...numberedSpace, ...numberedTerrestrial,
  ...wordsToArt.flatMap(([, rule]) => Array.isArray(rule) ? rule : Object.values(rule).flat()),
  ...Object.values(subjectsByGenre).flat()]);
export const isKnownPosterArt = id => known.has(id);
export const allocateDetails = films => films.map(posterPicker());
export const choosePosterArt = film => posterPicker()(film).art;

// The game's credit list is newest first, including two openings in the same month.
function byOpening(s) {
  const date = c => c.openedAt ?? (c.year ?? 0) * 12;
  return [...(s.filmography || [])].filter(Boolean).reverse().sort((a, b) => date(a) - date(b));
}

export function backfillPosterArt(s) {
  const films = byOpening(s);
  if (films.every(storedPosterArt)) return;
  const pick = posterPicker();
  for (const film of films) {
    const { art } = pick(film);
    if (!storedPosterArt(film)) film.posterArt = art;
  }
}

export function recordPosterArt(s, credit) {
  if (storedPosterArt(credit)) return;
  const pick = posterPicker();
  for (const film of byOpening(s)) pick(film);
  credit.posterArt = pick(credit).art;
}
