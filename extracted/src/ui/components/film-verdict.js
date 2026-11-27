import { careerOf, criticalOf } from '../../systems/career/release.js';

const verdictWords = { smash: 'Smash', profitable: 'Profitable', 'broke even': 'Broke even', bomb: 'Bomb', seen: 'Seen' };
const titleCase = text => text && text[0].toUpperCase() + text.slice(1);

const value = (n, min = 0) => Number.isFinite(n) && n >= min ? n : null;
const legacyCash = (text) => {
  const match = /^\u20ac([\d.]+)(bn|m|k)$/i.exec(text || '');
  return match ? Number(match[1]) * { bn: 1e9, m: 1e6, k: 1e3 }[match[2].toLowerCase()] : null;
};

function relatedCredit(moment, filmography) {
  const matches = filmography.filter(c => c && !c.running && c.title === moment.title
    && (!c.genre || !moment.genre || c.genre === moment.genre));
  if (matches.length === 1) return matches[0];
  if (value(moment.breakEven?.gross) == null) return null;
  const sameRun = matches.filter(c => c.boxOffice === moment.breakEven.gross);
  return sameRun.length === 1 ? sameRun[0] : null;
}

function quoteAboutActor(reviews, actor, title) {
  const name = (actor || '').trim().split(/\s+/).at(-1);
  if (!name) return null;
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const mention = new RegExp(`(?:^|[^\\p{L}\\p{N}])${escaped}(?![\\p{L}\\p{N}])`, 'u');
  for (const review of reviews || []) {
    const text = (review.text || '').split(/(?<=[.!?])\s+/u)
      .find(line => line.length <= 175 && mention.test(title ? line.split(title).join('') : line));
    if (text) return { text, critic: review.critic, outlet: review.outlet };
  }
  return null;
}

export function filmVerdictView(moment, filmography = [], actor = '') {
  const credit = relatedCredit(moment, filmography);
  const receipt = moment.breakEven;
  const summary = String(moment.money || '');
  // Old saves have the printed line, but not necessarily a break-even target.
  const gross = value(receipt?.gross) ?? value(credit?.boxOffice) ?? legacyCash(summary.match(/^\u20ac[\d.]+(?:bn|m|k)\b/i)?.[0]);
  const target = value(receipt?.need, 1) ?? value(credit?.needed, 1);
  const budget = value(receipt?.budget, 1) ?? (value(credit?.budget, 1) == null ? null : credit.budget * 1e6)
    ?? legacyCash(summary.match(/\bon a (\u20ac[\d.]+(?:bn|m|k)) film\b/i)?.[1]);
  const campaign = value(receipt?.sell);
  const weeks = value(credit?.weeksTotal, 1) ?? (Number(summary.match(/\b(\d+) weeks?\b/i)?.[1]) || null);
  const difference = gross != null && target != null ? gross - target : null;
  const verdict = credit?.verdict || moment.verdict;
  const result = verdictWords[verdict] ?? (typeof verdict === 'string' ? titleCase(verdict) : null);
  const score = moment.score == null || moment.score === '' ? null : value(Number(moment.score));
  const critical = score == null ? null : criticalOf(Math.round(score * 10));
  const reception = titleCase(critical);
  const impact = [['Fame', credit?.careerFame], ['Standing', credit?.careerRespect]]
    .filter(([, change]) => Number.isFinite(change) && change !== 0);
  const measured = Number.isFinite(credit?.careerFame) && Number.isFinite(credit?.careerRespect);
  const inferred = measured ? careerOf({ fame: credit.careerFame, respect: credit.careerRespect }) : null;
  const word = credit?.career || inferred?.word;
  const career = word ? { label: word === 'it happened' ? 'Little changed' : titleCase(word),
    tone: credit.careerTone || inferred?.tone || 'flat' } : null;
  return { score, result, verdict, reception, gross, budget, campaign, weeks, target, difference, impact, career,
    art: credit?.posterArt, credit, quote: quoteAboutActor(moment.reviews?.reviews, actor, moment.title) };
}
