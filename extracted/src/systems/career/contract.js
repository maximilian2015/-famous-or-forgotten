// The deal. An offer used to be a card with Accept on it; now it is a contract with
// clauses, and each clause is something you can tick, or send back. You send the paper,
// they answer a month later — agreed, a counter, or no — and you sign or push again, and
// after the third push they can walk. Maxi: "a pop-up window where you tick if you agree,
// cross if not, or discuss; you send it like in life; the answer comes back."
//
// What is in it depends on who you are and what the picture is. Money and dates always.
// Exclusivity on the bigger pictures — no other work while you shoot, which is the
// dilemma: the promising indie or the fee. Preparation on a blockbuster or an action
// picture — mandatory months before the first day, on the calendar. A back end and a
// sequel option only once you are a name; nobody gives a nobody points.
import { rint, chance } from '../../engine/rng.js';
import { addTimeline } from '../../engine/timeline.js';
import { fameTier } from '../meta/status.js';
import { callTheRoom, standoff, canBeWrittenOut, writeOut } from './standoff.js';
import { negotiationFor, reachOf } from './negotiate.js';
import { acceptOffer, declineOffer } from './offers.js';
import { canTakeSet, monthsUntilFree, sets, setThatFrees, setToWalkOff } from '../../engine/sets.js';
import { walkOffSet, leaveOnHardOut } from './production.js';
import { loseContinuation } from './continuation.js';
import { recordPassed } from '../meta/passed.js';
import { paid } from './agent.js';
import { sendMail } from '../meta/email.js';
import { studioOf } from '../world/names.js';
import { payMarketOf } from './project.js';
// The studio on the letterhead (world/names.js studioOf — the same hash ContractRoom draws the stamp from).
// How long a production will hold a part for somebody who is on another set. A month or
// two, usually; half a year, rarely; and a nobody asking is a nobody asking.
const SCALE_RANK = { oneoff: 0, small: 1, episode: 1, indie: 2, recurring: 3, prestige: 4, feature: 4, blockbuster: 5 };
// Whether they will hold a part until you are free. For a nobody it is the wait that decides;
// a studio waits for a name — a star's odds are half again, and an A-lister is waited for,
// full stop, because the picture is being made around them.
// The person a running show is about cannot be replaced between seasons. Maxi: "if you
// play the lead in a series and it gets renewed, they cannot shoot it without you either
// way — so they ask when YOU can start, you point at the calendar, and they arrange
// themselves around it."
//
// Exactly so, and it was not true here: how long anybody would wait came only off your
// fame tier, so a series lead who was merely known had the same leverage as a stranger.
// It is not status, it is structure. A film can recast and shoot in March. A show that is
// about you shoots when you are free or it does not shoot.
export function theShowIsYou(o) {
  // Not once the room has built a season around somebody else (franchise.js builtAround): then it
  // shoots without you as easily as with you, and the paper knows it.
  return !!o && o.kind === 'renewal' && !o.builtAround && (o.tier === 'lead' || o.tier === 'tentpole');
}
function holdOdds(wait, s, o) {
  // Nearly always, and for nearly as long as you like — they have nobody else to call.
  if (theShowIsYou(o)) return wait <= 10 ? 96 : 80;
  const base = wait <= 2 ? 70 : wait <= 4 ? 45 : wait <= 6 ? 25 : 12;
  const t = s ? tierIdx(s) : 0;
  if (t >= 4) return 100;
  if (t === 3) return Math.min(95, Math.round(base * 1.5));
  return base;
}

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const money = (n) => `€${Math.round(n).toLocaleString()}`;
const tierIdx = (s) => ['unknown', 'rising', 'known', 'star', 'alist', 'icon'].indexOf(fameTier(s.fame).id);

// How much of your pushing they take. A name at the table, an agent behind it, and a
// production that needs you — all of it moves the odds; every round after the first
// costs a third.
function leverage(s, o) {
  let l = 0.55 + tierIdx(s) * 0.09 + ((reachOf(s) - 1) * 0.4);
  if ((o.stability ?? 80) < 60) l += 0.1;            // they need somebody, and cheap
  if (o.via === 'casting') l -= 0.05;                 // you read for it; they have a list
  return Math.max(0.35, Math.min(1.25, l));
}
// The chance they say yes to one ask — the number contractsTick rolls the answer against, and
// the number the contract room shows. It used to show the studio's starting figure ("~22%")
// while the roll multiplied it by your leverage (your name, your agent, how much they need
// somebody) and took a third off it for every round after the first: the screen and the dice
// disagreed, and the player was the one who did not know. One function now, read by both.
// `round` is the round the paper is answered in. sendContract counts it on the way out, so
// while you are still marking the paper up it is the one after the current count (askRound).
// Walking off your own set needs nobody's permission; holding a part is about their schedule
// more than your name, so a nobody is not quite as hopeless there.
export function askOdds(s, o, op, round) {
  if (!op) return 0;
  if (op.sure) return 100;
  const mine = theShowIsYou(o);
  const lev = leverage(s, o) * Math.pow(mine ? 0.92 : 0.7, Math.max(1, round || 1) - 1) * (mine ? 1.45 : 1);
  return op.walkOnNo ? op.odds * Math.max(0.6, lev) : op.odds * lev;
}
// A "no" about money is usually halfway: on the fee, a roll under this many times the odds
// meets you in the middle.
export const HALFWAY = 1.8;
export function askRound(o) { const k = o && o.contract; return k ? (k.sent ? k.round : k.round + 1) : 1; }
// What the room prints for one ask on clause `c`: the whole-number chance of a yes, and on the
// fee — the only clause contractsTick meets halfway — the chance of halfway.
export function askChance(s, o, c, op) {
  const odds = askOdds(s, o, op, askRound(o));
  const yes = Math.max(0, Math.min(100, odds));
  const half = !op.sure && c && c.id === 'fee' ? Math.max(0, Math.min(100, odds * HALFWAY) - yes) : 0;
  return { yes: Math.round(yes), sure: !!op.sure, halfway: Math.round(half) };
}

// ── drafting ──────────────────────────────────────────────────────────────────
function exclusiveFor(o) {
  const odds = o.scale === 'blockbuster' ? 80 : o.scale === 'feature' || o.scale === 'prestige' ? 45 : o.scale === 'recurring' ? 30 : 15;
  return chance(odds);
}
function prepFor(o) {
  if (o.scale === 'blockbuster') return /Thriller|Sci-Fi|Horror|Crime/.test(o.genre || '') ? 2 : 1;
  if ((o.scale === 'feature' || o.scale === 'prestige') && /Thriller|Sci-Fi|Horror/.test(o.genre || '')) return chance(40) ? 1 : 0;
  return 0;
}
// The dates. If you are on a set, the only thing to ask is that it waits for you.
// If you are on a set: alongside it, if they will have you split the week — a second
// set needs a name they trust — or after it wraps. Maxi: "castings while shooting, and
// with respect the option to start; the contract says how they are counted."
function scheduleClause(s, o, big, ex) {
  const now = (s.year || 0) * 12 + (s.month || 0);
  const proposal = { ...o, exclusive: ex };
  const fit = canTakeSet(s, proposal);
  const wait = fit.ok ? 0 : monthsUntilFree(s, proposal);
  const until = fit.ok ? null : (setThatFrees(s, proposal) || fit.until || s.production);
  // A sequel comes with the studio's date on it, months out (franchise.js SEQUEL_LEAD). If
  // you are on a set that wraps before then, there is nothing to ask — you will be free.
  // The date on the paper is the first month of shooting — this month if you are free,
  // the month you wrap if you are not, the studio's month if they set one. It used to be
  // written one month later than the shoot actually started, and the calendar disagreed
  // with the contract (Maxi: "the paper says March, the calendar says October").
  const planned = (o.startAt || 0) > now ? o.startAt : 0;
  const soonest = now + (big ? wait : 0);
  const clear = planned && (fit.ok || soonest <= planned);
  const start = Math.max(soonest, planned);
  const sched = { id: 'schedule', label: 'Schedule', value: { months: o.months || 1, start },
    text: `${o.months || 1} month${(o.months || 1) === 1 ? '' : 's'} of shooting, from ${MON[start % 12]} ${Math.floor(start / 12)}`
      + (planned ? ` — the studio's date${s.production && !fit.ok && clear ? `; you wrap "${until.title}" before then` : ''}` : '')
      + (s.production && big && !planned ? (fit.ok ? ` — alongside "${s.production.title}"` : ` — after "${until.title}" wraps; ${fit.respect ? `a set alongside needs respect ${fit.respect}` : fit.why.replace(/\.$/, '')}`) : ''),
    options: s.production && big && fit.ok && !planned ? [{ id: 'afterWrap', label: `Start after "${s.production.title}" wraps instead (${(s.production.prepLeft || 0) + (s.production.monthsLeft || 0)} mo)`, value: { months: o.months || 1, start: now + (s.production.prepLeft || 0) + (s.production.monthsLeft || 0), after: s.production.title }, odds: 70 }] : [] };
  // A paper you already signed for later (a sequel with the studio's date, a held part) is
  // on the calendar; a shoot that runs past its date is a shoot you cannot be on for both.
  // Said here, before you sign — Maxi's case was two signatures and a recast nobody warned of.
  const later = (s.offers || []).filter((x) => x.signed && x.waitsForWrap && x.id !== o.id && (x.startAt || 0) > now);
  const runsTo = start + (o.prep || 0) + (o.months || 1);
  const clash = later.find((x) => (x.startAt || 0) < runsTo);
  if (clash) sched.text += ` ⚠ You are signed for "${String(clash.projectTitle || '').replace('⭐ ', '')}" from ${MON[clash.startAt % 12]} ${Math.floor(clash.startAt / 12)} — this shoot runs to ${MON[runsTo % 12]}, and they will not hold it past ${MON[(clash.startAt + 2) % 12]}`;
  // No set for it now. They will not simply wait — Maxi: "without the respect you cannot
  // take it and cannot ask to move it, so you choose very carefully; though when you are
  // starting you take everything." So the choice is the paper: ask them to hold it (a
  // roll on how long; they can say no, and then it is gone), or walk off what you are on
  // for it, if it is the bigger picture — and everybody hears you did.
  if (s.production && big && !fit.ok && !clear) {
    const need = planned || now;
    // Say WHY there is no room — the exclusive set, the third slot, the standing — not only until when.
    // Maxi: "my second slot is open and the paper still says they wait" — his set was exclusive.
    const why = fit.respect ? ` — a set alongside needs respect ${fit.respect}` : /exclusive/i.test(fit.why || '') ? ` — "${until.title}" is exclusive: nothing alongside it, whatever your standing` : /most anyone/.test(fit.why || '') ? ' — three sets at once is the most anyone can do' : '';
    sched.text = `They need you from ${MON[need % 12]} ${Math.floor(need / 12)}. You are on "${until.title}" until ${MON[(now + wait) % 12]}${why}. It does not start until they say how.`;
    sched.value = { months: o.months || 1, start: need };
    sched.must = true;
    // Your own show's next season is written around you: the network schedules, it does not ask.
    const own = o.kind === 'renewal';
    sched.options = [{ id: 'hold', label: own ? `They schedule the season around you — it starts when you wrap (${wait} mo)` : `Ask them to hold the part until you wrap (${wait} mo)`, value: { months: o.months || 1, start: now + wait, after: until.title }, odds: own ? 100 : holdOdds(wait, s, o), walkOnNo: !own, sure: own || holdOdds(wait, s, o) >= 100 }];
    const walk = setToWalkOff(s, proposal);
    const bigger = walk && (SCALE_RANK[o.scale] || 0) > (SCALE_RANK[walk.scale] || 0);
    if (bigger) sched.options.push({ id: 'walk', label: `Walk off "${walk.title}" for this — they recast in a week, and everybody hears`, value: { months: o.months || 1, start: now, walkOff: walk.id }, odds: 100, sure: true });
  }
  sched.stance = 'ok'; sched.ask = null; sched.result = null;
  return sched;
}
export function draftContract(s, o) {
  if (o.contract) {
    // The paper was drafted once and kept, and the dates on it went stale: a contract
    // opened before you took a set still said "from July" after the set had pushed the
    // start to December — Maxi: "the second shoot is in July on the paper and it is not
    // on the calendar until the premiere?" The schedule stays live until something on it
    // is asked or agreed — even while the rest of the paper is with them, because the
    // rule it enforces (a nobody shoots one thing at a time; hold it or walk) is the deal.
    const k = o.contract;
    const i = k.clauses.findIndex((c) => c.id === 'schedule');
    if (!o.signed && i >= 0 && k.clauses[i].result !== 'agreed' && k.clauses[i].stance !== 'talk') {
      const big = o.tier !== 'supporting' || (o.months || 0) >= 2;
      const exc = k.clauses.find((c) => c.id === 'exclusive');
      k.clauses[i] = scheduleClause(s, o, big, exc ? !!exc.value : false);
    }
    // The room updates the values on the paper; ContractRoom displays its text.
    // After a handshake it still showed the old fee, episode count and exclusivity.
    // Use the same wording as a written counteroffer. An unsettled schedule above
    // stays live, with its calendar warnings; an agreed one keeps its start date.
    if (o._settled) {
      for (const c of k.clauses) {
        if (c.id === 'fee' || c.id === 'exclusive' || (c.id === 'schedule' && c.result === 'agreed')) c.text = textFor(c, o);
        // A handshake is the end of the argument. The higher fee asks used to stay, so the paper
        // still said "Discuss ▾" under a number everybody had just shaken on — the room was
        // final in words only. Nothing on a settled paper is arguable any more, and the paper
        // says "not up for discussion". The one exception is a start date they still need an
        // answer to: that is not a negotiation, it is a question, and it has to be answerable.
        if (!(c.id === 'schedule' && c.must && c.result !== 'agreed')) c.options = [];
      }
    }
    // Signed and waiting: the paper says where it stands NOW — the month it will start given
    // what you are on, and how long they will hold it. It used to keep the sentence it was
    // drafted with ("you wrap X before then") long after X had wrapped and Y had taken its place.
    if (o.signed && i >= 0) {
      const now = (s.year || 0) * 12 + (s.month || 0);
      const fit = canTakeSet(s, o);
      const start = Math.max(o.startAt || now, now + (fit.ok ? 0 : monthsUntilFree(s, o)));
      const until = fit.ok ? null : (setThatFrees(s, o) || fit.until || s.production);
      const late = (o.startAt || 0) < start;
      k.clauses[i].value = { ...(k.clauses[i].value || {}), start };
      k.clauses[i].text = `${o.months || 1} month${(o.months || 1) === 1 ? '' : 's'} of shooting, from ${MON[start % 12]} ${Math.floor(start / 12)}`
        + (until ? ` — after "${until.title}" wraps` : '')
        + (late ? `. They expected you in ${MON[(o.startAt || 0) % 12]} and will not hold it past ${MON[((o.startAt || 0) + 2) % 12]}` : '');
    }
    return k;
  }
  const big = o.tier !== 'supporting' || (o.months || 0) >= 2;
  const clauses = [];
  const neg = negotiationFor(s, { payMarket: payMarketOf(o) || (o.scale === 'blockbuster' ? 'film_tentpole' : o.scale === 'feature' ? 'film_studio' : o.scale === 'prestige' ? 'tv_prestige' : o.episodes ? 'tv_network' : 'film_indie'),
    salary: o.salary, perEpisode: !!o.perEpisode, episodeFee: o.episodeFee, share: o.share || 1, feeFactor: o.feeFactor || 1 });
  const unit = o.perEpisode ? o.episodeFee : o.salary;
  // The fee. Below Star you are told the number; you can still ask, and mostly be told again.
  const fee = { id: 'fee', label: 'Fee', value: unit, perEpisode: !!o.perEpisode, episodes: o.episodes || 0,
    text: o.perEpisode ? `${money(unit)} an episode, ${o.episodes} episodes — ${money(o.salary)}` : `${money(unit)} for the picture, paid across the shoot`,
    // The asks are the negotiation's three positions, capped against the offer itself: a
    // "little more" that doubled the fee because the band was wide is not a little more.
    options: neg ? neg.asks.map((a) => ({ id: a.id, label: a.label, odds: a.id === 'fair' ? 62 : a.id === 'push' ? 34 : 12,
        value: Math.round(Math.min(a.amount, unit * (a.id === 'fair' ? 1.2 : a.id === 'push' ? 1.5 : 2.2))) })).filter((a) => a.value > unit)
      : [{ id: 'fair', label: 'Ask for ten per cent more', value: Math.round(unit * 1.1), odds: 28 }] };
  // A season under the network's option: the fee is the option's fee, and the only ask is
  // the one the whole cast makes at season three — to the market rate, together.
  if (o.kind === 'renewal' && o.optioned) {
    fee.text += ` — the option's fee: what you signed for, plus five per cent a season`;
    fee.options = (o.marketFee || 0) > unit ? [{ id: 'market', label: `Renegotiate to the market rate — ${money(o.marketFee)} an episode${(o.season || 0) === 3 ? ' (the whole cast is asking)' : ''}`, value: o.marketFee, odds: (o.season || 0) === 3 ? 48 : 18 }] : [];
  }
  // And the same for a sequel the studio optioned, which it was not. The renewal case
  // above has been right since it was written; a film sequel carried the same `optioned`
  // flag and nothing ever read it, so the one deal whose entire point is that the price was
  // agreed in advance was quietly renegotiable — a six-million option became six-point-six
  // for the second part and again for the third. That is the risk of signing an option, and
  // the game was letting the player out of it. Found by an outside audit.
  if (o.kind === 'sequel' && o.optioned && (o.part || 2) <= (o.optionParts || 3)) {
    fee.text += ` — the option's fee: what you signed for on the first one, before anybody knew`;
    fee.options = [];
  }
  clauses.push(fee);
  // A season the room built around somebody else while you were off (franchise.js builtAround).
  // The letter says "argue for more"; this is where you can.
  if (o.builtAround && (o.fullEpisodes || 0) > (o.episodes || 0)) {
    clauses.push({ id: 'episodes', label: 'Episodes', value: o.episodes,
      text: `${o.episodes} episodes, not ${o.fullEpisodes} — the room built the season around somebody else`,
      options: [{ id: 'full', label: `Argue for all ${o.fullEpisodes} episodes back`, value: o.fullEpisodes, odds: Math.min(60, 25 + tierIdx(s) * 7) }] });
  }
  // The dates — scheduleClause above. The exclusivity is rolled here because the dates depend on it.
  const ex = big && exclusiveFor(o);
  const sched = scheduleClause(s, o, big, ex);
  clauses.push(sched);
  if (big) {
    // Exclusivity. The dilemma in one line.
    clauses.push({ id: 'exclusive', label: 'Exclusivity', value: ex,
      text: ex ? 'Nothing else while you shoot — not a day, not a voice session' : 'A day’s work alongside is fine with them',
      options: ex ? [{ id: 'strike', label: 'Strike it — you keep your Saturdays', value: false, odds: o.scale === 'blockbuster' ? 22 : 45 }] : [] });
    // Preparation. Mandatory where it is mandatory; it sits on the calendar before day one.
    const prep = prepFor(o);
    if (prep > 0) clauses.push({ id: 'prep', label: 'Preparation', value: prep,
      text: `${prep} month${prep === 1 ? '' : 's'} before the first day — the body, the accent, the stunts. Unpaid, on the calendar, and the set starts better for it`,
      options: prep > 1 ? [{ id: 'cut', label: 'Cut it to one month', value: 1, odds: 50 }] : [] });
  }
  // A platform's film (Streaming Movies V1): there is no gross to take a share of, so no back end, no
  // merchandise and no points instead of pay. The paper says so on the line where they would be, with
  // nothing to ask — the fee is the cinema fee for its size, bought out (career/streaming.js FILM_BUYOUT).
  const platformFilm = !!o.platformId && !o.perEpisode && !(o.episodes > 0);
  if (big && platformFilm) {
    clauses.push({ id: 'buyout', label: 'Back end', value: 0,
      text: 'None. A platform pays for the film up front and keeps whatever it makes — there is no box office to take a share of, and no points to ask for. The fee is bought out: a quarter above a cinema fee for a film this size',
      options: [] });
  }
  // Points and options: only once you are somebody.
  if (big && !platformFilm && tierIdx(s) >= 4 && (o.scale === 'blockbuster' || o.scale === 'feature')) {
    const pts = rint(1, 3);
    clauses.push({ id: 'backend', label: 'Back end', value: pts, text: `${pts}% of the gross past break-even`,
      options: [{ id: 'more', label: `Ask for ${pts + 3}%`, value: pts + 3, odds: 30 }] });
  }
  if (big && o.scale === 'blockbuster' && tierIdx(s) >= 3 && !o.kind) {
    clauses.push({ id: 'option', label: 'Sequel option', value: true, text: 'They hold an option on two more pictures at this fee, whatever you are worth by then',
      options: [{ id: 'strike', label: 'Strike it — every sequel gets negotiated fresh', value: false, odds: 40 }] });
  }
  // ── the kinds of paper. Maxi: "what kinds of contracts — analyse what makes the game." ──
  // Television. Your first season on a show comes with the network's options on the next
  // ones: they decide whether there is a season, and you are in it, at a fee that barely
  // moves. Strike it and every season is negotiated fresh; an exit after season three is
  // the way to leave without the fans and the lawyers.
  const firstSeason = !!o.perEpisode && o.scale !== 'episode' && !o.joined && (o.season || 1) <= 1 && o.kind !== 'renewal';
  if (big && firstSeason) {
    const n = o.scale === 'prestige' ? rint(2, 4) : rint(3, 6);
    clauses.push({ id: 'seasons', label: 'Season options', value: n,
      text: `The network holds options on ${n} more season${n === 1 ? '' : 's'} at this fee, plus five per cent a season. Whatever the show becomes, you are in it`,
      options: [{ id: 'two', label: 'Cut it to two seasons', value: Math.min(2, n), odds: 45 },
        { id: 'strike', label: 'Strike it — a season at a time, negotiated fresh', value: 0, odds: tierIdx(s) >= 3 ? 30 : 12 }] });
    clauses.push({ id: 'exit', label: 'Exit', value: 0,
      text: 'No exit: you leave when they write you out, or when the options run out',
      options: [{ id: 'three', label: 'An exit after season three — six months’ notice, no hard feelings', value: 3, odds: 35 }] });
  }
  // Film. Pay-or-play: the whole fee whether or not the picture happens — the one clause
  // that makes a shaky production somebody else's problem. Merchandise on a tentpole: your
  // face on the toys is theirs unless the paper says otherwise. Points instead of pay on a
  // small picture: sixty per cent now and five of the gross, which is a bet on the film.
  if (big && (o.scale === 'blockbuster' || o.scale === 'feature') && tierIdx(s) >= 3) {
    clauses.push({ id: 'payOrPlay', label: 'Pay-or-play', value: false,
      text: 'If the picture stalls you are paid for the days you shot, and nothing else',
      options: [{ id: 'ask', label: 'Pay-or-play — the whole fee, whether or not the picture happens', value: true, odds: tierIdx(s) >= 4 ? 50 : 25 }] });
  }
  if (big && !platformFilm && o.scale === 'blockbuster') {
    clauses.push({ id: 'merch', label: 'Merchandise', value: 0,
      text: 'Your face on the toys, the lunchboxes and the game is theirs',
      options: [{ id: 'two', label: 'Ask for two per cent of the merchandise', value: 2, odds: o.kind === 'sequel' ? 40 : 25 }] });
  }
  // The schedule bonus and the postponement terms (Burnout Core, life/burnout.js): what asking for a
  // lighter schedule or a moved date can cost, on the paper before you sign. A bonus kept or given
  // up — never a fine, and a doctor's stop is not a broken date.
  if (big && !platformFilm && !o.perEpisode && ['blockbuster', 'feature', 'prestige'].includes(o.scale) && o.tier !== 'supporting') {
    const bonus = Math.round(((o.salary || 0) * 0.1) / 1000) * 1000;
    if (bonus > 0) clauses.push({ id: 'scheduleBonus', label: 'Schedule bonus', value: bonus,
      text: `${money(bonus)} at wrap for finishing on the agreed dates. Asking for a lighter schedule or a later date gives it up`, options: [] });
    clauses.push({ id: 'postpone', label: 'Postponement', value: 1,
      text: 'They will move your dates once if you ask; a second time is up to them. A doctor’s stop is not a broken date', options: [] });
  }
  if (big && !platformFilm && (o.scale === 'indie' || o.scale === 'festival') && !o.perEpisode && tierIdx(s) >= 1) {
    clauses.push({ id: 'points', label: 'Points', value: 0,
      text: 'The fee, and no share of what it makes',
      options: [{ id: 'five', label: `Points instead of pay — ${money(Math.round(o.salary * 0.6))} now and five per cent of the gross`, value: 5, odds: 70 }] });
  }
  for (const c of clauses) { c.stance = 'ok'; c.ask = null; c.result = null; }
  o.contract = { round: 0, sent: null, clauses, walked: false };
  return o.contract;
}
export function openContract(s, id) { const o = (s.offers || []).find((x) => x.id === id); if (!o) return s; draftContract(s, o); s.openContract = id; return s; }
export function contractFor(s, id) { const o = (s.offers || []).find((x) => x.id === id); return o ? draftContract(s, o) : null; }

// ── your marks on the paper ───────────────────────────────────────────────────
// The asks still worth making on a clause: not the one the paper already says. Maxi, 11 Oct:
// after they agreed to 5% of the gross the clause read "5% of the gross past break-even" and
// Discuss still offered "Ask for 5%" at 18% — asking for what you had, at odds, as if it might
// be refused. Same on pay-or-play. A refused ask stays: asking again next round is real.
const sameValue = (a, b) => JSON.stringify(a) === JSON.stringify(b);
export function openAsks(c) { return ((c && c.options) || []).filter((op) => !sameValue(op.value, c.value)); }
export function markClause(s, id, clauseId, askId) {
  const o = (s.offers || []).find((x) => x.id === id); if (!o) return s;
  const c = draftContract(s, o).clauses.find((x) => x.id === clauseId); if (!c) return s;
  if (o.contract.sent) return s;                  // it is with them; wait for the answer
  if (!askId) { c.stance = 'ok'; c.ask = null; return s; }
  if (!c.options.some((op) => op.id === askId)) return s;
  if (!openAsks(c).some((op) => op.id === askId)) { s.lastEvent = 'The paper already says that.'; return s; }
  c.stance = 'talk'; c.ask = askId;
  return s;
}
// Your own month. Maxi: "if the set is exclusive you should be able to propose your month by
// clicking the calendar, send it, and they decide." Any month from the first you could
// start; the further past the date they wanted, the longer the odds, and a name is waited
// for (holdOdds). On a set with no room a no means they cast somebody else — the same
// deal as asking them to hold it; when you are free and simply want a later start, a no
// means the date stands.
export function earliestStart(s, o) {
  const now = (s.year || 0) * 12 + (s.month || 0);
  const fit = canTakeSet(s, o);
  return now + (fit.ok ? 1 : monthsUntilFree(s, o));
}
export function proposeStart(s, id, month) {
  const o = (s.offers || []).find((x) => x.id === id); if (!o) return s;
  const k = draftContract(s, o);
  if (k.sent || o.signed) return s;
  const c = k.clauses.find((x) => x.id === 'schedule'); if (!c) return s;
  const now = (s.year || 0) * 12 + (s.month || 0);
  const first = earliestStart(s, o);
  if (month < first) { s.lastEvent = `You are not free until ${MON[first % 12]} ${Math.floor(first / 12)}. Pick a month from there.`; return s; }
  const want = (o.startAt || 0) > now ? o.startAt : now;   // when they wanted you
  const delay = Math.max(0, month - want);
  const fit = canTakeSet(s, o);
  const until = fit.ok ? null : (setThatFrees(s, o) || fit.until || s.production);
  const odds = delay === 0 ? 100 : holdOdds(delay, s, o);
  const op = { id: 'propose', label: `Start in ${MON[month % 12]} ${Math.floor(month / 12)} — your month${delay ? ` (${delay} past their date)` : ''}`, value: { months: o.months || 1, start: month, after: until ? until.title : (delay ? 'your own date' : undefined) }, odds, sure: odds >= 100, walkOnNo: !!c.must };
  c.options = [...c.options.filter((x) => x.id !== 'propose'), op];
  c.stance = 'talk'; c.ask = 'propose';
  s.lastEvent = theShowIsYou(o)
    ? `You proposed ${MON[month % 12]} ${Math.floor(month / 12)}. They will take it — the show is about you and there is nobody else to shoot it with. Send the paper back.`
    : `You proposed ${MON[month % 12]} ${Math.floor(month / 12)}. Send the paper back and they answer next month.`;
  return s;
}
export function openTalks(o) { return ((o.contract && o.contract.clauses) || []).filter((c) => c.stance === 'talk'); }

// ── asking them to push it, after you have signed ─────────────────────────────
// Maxi, holding a letter from business affairs: "я подписал свой месяц и потом возможности нет
// вернуться, и они ждут, а потом пишут. я не понимаю как это работает."
//
// He had read it exactly right. proposeStart refuses once `o.signed` is set, silently, so the
// month you picked at the table was the last word you ever got on it — and the set you were on
// ran long, which is not something you chose either. The letter that followed had one button
// and the button said "Understood". That is the shape CLAUDE.md warns about: not a refusal, a
// dead end, in the one month where a person would actually be on the phone about it.
//
// In life the agent rings them and asks them to move the start. Sometimes they do. The odds are
// the same holdOdds the negotiation already uses — how long you are asking for, who you are,
// and whether the thing is about you — because this is the same question asked later, and a
// second scale for it would be a second source of truth. What is new is only that you can ask
// at all, and that you can ask once.
export function pushState(s, o) {
  if (!o || !o.signed) return null;
  const now = (s.year || 0) * 12 + (s.month || 0);
  const fit = canTakeSet(s, o);
  if (fit.ok) return null;                       // you are free; there is nothing to ask for
  const free = now + monthsUntilFree(s, o);      // the month the set you are on lets you go
  const held = (o.startAt || now) + 2;           // how long they have already said they will hold
  const extra = Math.max(0, free - held);        // what you are asking for on top of that
  return {
    free, held, extra, why: fit.why, until: (setThatFrees(s, o) || fit.until || s.production || {}).title || 'the set you are on',
    asked: o._pushed || null,
    odds: extra === 0 ? 100 : holdOdds(extra, s, o),
  };
}
// The letter's own button, dispatched straight from Email.jsx the way the tour and festival
// letters already are. Routing it through emailAct instead would mean meta/email.js importing
// this file, and this file already imports sendMail from it — a cycle, for one branch.
export function answerPushMail(s, mailId) {
  const m = (s.inbox || []).find((x) => x.id === mailId); if (!m) return s;
  const c = (m.cta || [])[0] || {};
  askToPush(s, c.offerId || m.offerId);
  s.inbox = (s.inbox || []).filter((x) => x.id !== mailId);
  return s;
}
export function askToPush(s, id) {
  const o = (s.offers || []).find((x) => x.id === id); if (!o) return s;
  const t0 = String(o.projectTitle || 'it').replace('⭐ ', '');
  const st = pushState(s, o);
  if (!st) { s.lastEvent = `Nothing to ask about on "${t0}" — you are free when they want you.`; return s; }
  if (st.asked) { s.lastEvent = `You have already asked about "${t0}". Asking twice in a month is how a part goes to somebody else.`; return s; }
  if (chance(st.odds)) {
    o._pushed = 'yes';
    o.startAt = st.free;
    addTimeline(s, `${studioOf(o)} moved the start of "${t0}" to ${MON[st.free % 12]} — they will wait for you.`);
    s.lastEvent = `Business affairs on "${t0}": they will move it. Cameras in ${MON[st.free % 12]}, when "${st.until}" lets you go. Nobody is pretending it cost them nothing.`;
    sendMail(s, { from: `${studioOf(o)} · business affairs`, subj: `"${t0}" — new date`, tag: 'contract', kind: 'contract',
      body: `We have moved ${t0} to ${MON[st.free % 12]}. We would rather wait for you than shoot it with somebody else. Please do not make us do this twice.`,
      cta: [{ label: 'Thank them', fx: {}, reply: 'A date you can actually make.' }] });
  } else {
    o._pushed = 'no';
    addTimeline(s, `${studioOf(o)} would not move "${t0}". The date stands.`, true);
    s.lastEvent = `Business affairs on "${t0}": no. The money is placed, the crew is booked and the date stands. They will hold it to ${MON[st.held % 12]} as they said, and not a month further.`;
  }
  return s;
}

// ── sending it ────────────────────────────────────────────────────────────────
export function sendContract(s, id) {
  const o = (s.offers || []).find((x) => x.id === id); if (!o) return s;
  const k = draftContract(s, o);
  if (k.sent) { s.lastEvent = 'It is with them. They answer within the month.'; return s; }
  if (!openTalks(o).length) { s.lastEvent = 'Nothing to send back — you agreed to all of it. Sign it.'; return s; }
  k.sent = (s.year || 0) * 12 + (s.month || 0);
  k.round += 1;
  // The clock on the offer stops while the paper is with them.
  o.deadline = Math.max(o.deadline || 0, 2);
  s.lastEvent = `You sent "${String(o.projectTitle || '').replace('⭐ ', '')}" back with ${openTalks(o).length} thing${openTalks(o).length === 1 ? '' : 's'} on it. They answer next month.`;
  addTimeline(s, `Sent the contract for ${String(o.projectTitle || '').replace('⭐ ', '')} back.`);
  return s;
}

// Monthly, from offersTick. Every paper out with them comes back with an answer.
export function contractsTick(s) {
  const now = (s.year || 0) * 12 + (s.month || 0);
  // A held part is held until the date on the paper, and a little past it. If the set you
  // were on ran over — a shutdown, a freeze, a month you could not get up — and you are
  // still not free two months after they expected you, they stop waiting and recast. The
  // shaky picture you stayed on is what cost you the one they were holding.
  for (const o of [...(s.offers || [])]) {
    // A month before its first day: the shoot you are on will still be running, past the date it
    // agreed — so on that day you leave it, unless you would rather stay (the hard out above).
    const ahead = o.signed && (o.startAt || 0) - 1 === now && o._hardOutWarned !== now ? hardOutAhead(s, o, now) : null;
    if (ahead) {
      o._hardOutWarned = now;
      const t0 = String(o.projectTitle || 'it').replace('⭐ ', '');
      const dir = ((ahead.crew || [])[0] || {}).name;
      addTimeline(s, `"${ahead.title}" is running past the date it agreed. "${t0}" starts in ${MON[(o.startAt || 0) % 12]}, and your paper lets you go then.`);
      sendMail(s, { from: `${studioOf(o)} · business affairs`, subj: `"${t0}" — your first day, and "${ahead.title}"`, tag: 'contract', kind: 'contract',
        body: `We start "${t0}" in ${MON[(o.startAt || 0) % 12]}, as agreed. We understand "${ahead.title}" is still shooting past the date it gave you. Your contract with them ends at that date, and ours begins at ours.`,
        note: `If you go, "${ahead.title}" finishes your part without you: the rest of your fee is paid, nobody holds it against you${dir ? `, and ${dir} will mind` : ''}. If you stay to the end, "${t0}" holds your part two months past its date and no longer.`,
        offerId: o.id,
        cta: [{ label: `Go to "${t0}" as signed`, fx: {}, reply: `As the paper says. You leave "${ahead.title}" the day "${t0}" starts.` },
          { label: `Stay on "${ahead.title}"`, stay: true, offerId: o.id, setId: ahead.id, hint: `"${t0}" waits two months past its date. If you are still there, they recast.` }] });
    }
    // One month before they give up: the phone call you get in real life.
    if (o.signed && !canTakeSet(s, o).ok && (o.startAt || 0) + 1 === now && o._warned !== now) {
      o._warned = now;
      const t0 = String(o.projectTitle || 'it').replace('⭐ ', '');
      const until = (setThatFrees(s, o) || canTakeSet(s, o).until || s.production || {}).title || 'the set you are on';
      addTimeline(s, `${studioOf(o)} asked when you will be free for "${t0}". They will not hold it past ${MON[(o.startAt + 2) % 12]} — you are still on "${until}".`, true);
      s.lastEvent = `Business affairs rang about "${t0}". They have held it since ${MON[(o.startAt || now) % 12]} and they will hold it one more month. After that they cast somebody else, and you are still on "${until}".`;
      // The letter used to state their side of it and stop. It did not say why you were not
      // free, or when you would be, or that anything could be done — and the only button on it
      // agreed with them. All three facts existed; none of them were on the page a person read.
      const st = pushState(s, o) || { free: now, extra: 0, odds: 0, why: '' };
      const late = Math.max(0, st.free - ((o.startAt || now) + 2));
      sendMail(s, { from: `${studioOf(o)} · business affairs`, subj: `"${t0}" — one more month`, tag: 'contract', kind: 'contract',
        body: `We have held ${t0} since ${MON[(o.startAt || now) % 12]}. We can hold it through ${MON[(o.startAt + 2) % 12]} and no longer. If you are not free by then we will have to cast elsewhere, which none of us wants.`,
        note: `You are on "${until}" until ${MON[st.free % 12]}${late ? `, which is ${late} month${late === 1 ? '' : 's'} past the date they can hold to` : ''}. ${st.why || ''}`,
        offerId: o.id,
        cta: late > 0
          ? [{ label: `Have the agent ask them to move it to ${MON[st.free % 12]}`, push: true, offerId: o.id, hint: `${st.odds}% — and you only get to ask once`, reply: 'The agent is on the phone about it.' },
            { label: 'Understood', fx: {}, reply: 'Understood. It does not make you free.' }]
          : [{ label: 'Understood', fx: {}, reply: 'Understood. It does not make you free.' }] });
    }
    if (!o.signed || (o.startAt || 0) + 2 > now || canTakeSet(s, o).ok) continue;
    const title = String(o.projectTitle || 'it').replace('⭐ ', '');
    // Said on the night, in so many words: which shoot kept you, and whose doing that was.
    const why = whyItWent(s, o);
    s.offers = s.offers.filter((x) => x.id !== o.id);
    s.inbox = (s.inbox || []).filter((m) => m.offerId !== o.id);
    // Pay-or-play, which is the entire reason anybody negotiates for it and which this path
    // did not honour. Maxi, looking at a part voided for a schedule: "is this a glitch? I
    // signed a contract with them." The recast itself is right — a picture cannot wait on a
    // release date nobody will give, and he had the letter a month before. But the clause
    // says the whole fee whether or not the picture happens, and that plainly includes the
    // picture happening without you. It was only ever paid out when a production collapsed
    // (career/stability.js), never when one went ahead and recast.
    if (o.payOrPlay && (o.salary || 0) > 0) {
      paid(s, o.salary, `${title} — pay-or-play`);
      addTimeline(s, `${title} recast you and paid you anyway. That is what the clause was for.`);
      s.lastEvent = `"${title}" went to somebody who was free, and business affairs paid the fee in full the same week. Pay-or-play: you argued for it on a Tuesday two years ago and it has just earned its place. Nobody says thank you for a clause and you should.`;
    }
    addTimeline(s, `${title}: they held it as long as they could. You were still on another set, and they recast.`, true);
    // Losing your own season or your own sequel is the same loss however it happened, and
    // the world has a whole story for it (stories.js recast): the fans, the director's
    // letter, the bridge, and the thing opening without you. It was only ever started by
    // a refusal — so the commonest way of losing one, a set that ran over, went unnoticed.
    if (o.kind === 'sequel' || o.kind === 'renewal') loseContinuation(s, o, 'schedule');
    else recordPassed(s, o, 'schedule');
    sendMail(s, { from: `${studioOf(o)} · business affairs`, subj: `Re: "${title}"`, tag: 'contract', kind: 'contract',
      body: `We held ${title} for you until ${MON[(o.startAt || now) % 12]} and two months beyond. With no release date from your current production we have had to cast elsewhere. We regret it.`,
      cta: [{ label: 'Delete', fx: {}, reply: 'They waited. Not forever.' }] });
    // The old line said "your other set ran over" whatever had happened. A set that ran over is now a
    // hard out and never reaches this; what does is said as it was (whyItWent above), and the money too.
    (s.moments = s.moments || []).push({ id: 'contract', kind: 'bad', title, lines: ['Schedule — they could not wait any longer'],
      body: `They held the part two months past the date on the paper. ${why} A production cannot wait for a date nobody will give, so it went to somebody who was free.${o.payOrPlay && (o.salary || 0) > 0 ? ' Your pay-or-play clause paid the fee in full anyway.' : ' There was no pay-or-play clause in this paper, so nothing is paid.'}`, walked: true });
  }
  for (const o of (s.offers || [])) {
    const k = o.contract; if (!k || !k.sent || k.sent >= now) continue;
    k.sent = null;
    // Maxi, A-list, the lead of a running series: "five times they sent the fee, five times
    // I asked for more, five times they refused, and then they simply wrote that I had not
    // been selected and the show goes on without me."
    //
    // That is not what happens. A network does not recast the person a show is ABOUT over
    // money — it pays, or it meets you halfway, or the thing does not get made. Recasting a
    // lead mid-run is rare enough that the two or three times it has happened are still
    // brought up thirty years later. The leverage fix a few days ago covered the calendar
    // and not the fee, which is the half he was actually being beaten on.
    //
    // So: you hold your ground here, and every round costs them rather than you.
    const mine = theShowIsYou(o);
    const lines = []; let refused = 0;
    for (const c of k.clauses) {
      if (c.stance !== 'talk') continue;
      const op = c.options.find((x) => x.id === c.ask); if (!op) { c.stance = 'ok'; continue; }
      const roll = Math.random() * 100;
      const odds = askOdds(s, o, op, k.round);
      if (roll < odds) { c.value = op.value; c.text = textFor(c, o); c.result = 'agreed'; c.stance = 'ok'; c.ask = null; lines.push(`${c.label} — agreed`); }
      else if (c.id === 'fee' && roll < odds * HALFWAY) {
        // Halfway, which is what "no" usually means about money.
        c.value = Math.round((c.value + op.value) / 2); c.text = textFor(c, o); c.result = 'counter'; c.stance = 'ok'; c.ask = null; lines.push(`${c.label} — they came halfway: ${money(c.value)}`);
      } else {
        c.result = 'refused'; c.stance = 'ok'; c.ask = null; refused++; lines.push(`${c.label} — no`);
        if (op.walkOnNo) { k.walked = true; lines[lines.length - 1] = `${c.label} — they could not hold it`; }
      }
    }
    const title = String(o.projectTitle || 'it').replace('⭐ ', '');
    // A part they could not hold went to somebody who was free.
    if (k.walked) {
      s.offers = s.offers.filter((x) => x.id !== o.id);
      s.inbox = (s.inbox || []).filter((m) => m.offerId !== o.id);
      addTimeline(s, `${title}: they could not hold the part. It went to somebody who was free.`, true);
      if (o.kind === 'sequel' || o.kind === 'renewal') loseContinuation(s, o, 'schedule');
      else recordPassed(s, o, 'schedule');
      (s.moments = s.moments || []).push({ id: 'contract', kind: 'bad', title, lines, body: 'They needed somebody in the chair on the first day, and you were on another set. The part went to somebody who was free.', walked: true });
      continue;
    }
    // Two refusals on your own show and nobody writes another letter. Maxi: "if you cannot
    // come to an agreement there is a meeting, you are invited, and you decide finally what
    // happens and on what terms." That is exactly how it goes, and it is where the things
    // a studio will actually give live — back end, a producing credit, a shorter order.
    // career/standoff.js
    if (mine && refused && k.round >= 2 && !standoff(s)) {
      callTheRoom(s, o);
      (s.moments = s.moments || []).push({ id: 'contract', kind: 'bad', title, lines,
        body: `Business affairs have stopped replying, and instead there is a date in the calendar. Everybody who can say yes to this will be in one room, and so will you.` });
      continue;
    }
    // Push three times and they may decide you are more trouble than you are worth. Not on
    // your own show, though: there is nobody to give it to. What a network does instead is
    // stop making it, which is the real ending to this argument and a far worse one.
    if (refused && k.round >= 3 && chance(mine ? 14 : 35)) {
      k.walked = true;
      s.offers = s.offers.filter((x) => x.id !== o.id);
      s.inbox = (s.inbox || []).filter((m) => m.offerId !== o.id);
      if (mine) {
        addTimeline(s, `${title} is not being made. Nobody would say the word money out loud, and everybody said it.`, true);
        (s.moments = s.moments || []).push({ id: 'contract', kind: 'bad', title, lines,
          body: `Nobody took the part off you, because there was nobody to give it to — the show is about you and everybody in the room knew it. So they did the other thing. There is no season. The cast were told on a Thursday, the crew found out from the trades, and a piece will run this week about what a shame it is, written by somebody who has been briefed.` });
        // Nobody took it: the season was not made. The show's own record says so (continuation.js).
        if (o.kind === 'sequel' || o.kind === 'renewal') loseContinuation(s, o, 'notMade');
        else { const e = recordPassed(s, o, 'talks'); if (e) e.outcome = { cancelled: true, at: e.at }; }
        sendMail(s, { from: `${studioOf(o)} · business affairs`, subj: `"${title}" — the season`, tag: 'contract', kind: 'contract',
          body: `We have not been able to reach an agreement on terms and the network will not be proceeding with the season. This is not a reflection on the work. It has been a pleasure, and we hope to find something together again before long.` });
        continue;
      }
      // A series regular who is not the centre of it does not lose the part to somebody who
      // signed the same paper — nobody signs your recurring part. They write you out, and the
      // show comes back without you. Maxi drew that line: the lead cannot be, anybody else can.
      if (canBeWrittenOut(o)) {
        writeOut(s, o);   // and writeOut writes it down (standoff.js markRenewalOutcome)
        (s.moments = s.moments || []).push({ id: 'contract', kind: 'bad', title, lines,
          body: `You asked, they said no, and then they solved it the way a show always solves it: your character is written out and the season goes ahead. Nobody has done anything to you. You were simply not the reason anybody was watching.` });
        continue;
      }
      addTimeline(s, `${title}: they stopped answering. Somebody else signed it as written.`, true);
      if (o.kind === 'sequel' || o.kind === 'renewal') loseContinuation(s, o, o.story === 'recast' ? 'meeting' : 'talks');
      else recordPassed(s, o, 'talks');
      (s.moments = s.moments || []).push({ id: 'contract', kind: 'bad', title, lines, body: 'Three times back and forth, and on the third they simply stopped replying. Somebody else signed it as written.', walked: true });
      sendMail(s, { from: `${studioOf(o)} · business affairs`, subj: `Re: "${title}" — withdrawn`, tag: 'contract', kind: 'contract', body: `Further to your revisions: the role has been cast elsewhere. We thank you for your interest and wish you well.\n\n${lines.join(' · ')}`, cta: [{ label: 'Delete', fx: {}, reply: 'Gone.' }] });
      continue;
    }
    (s.moments = s.moments || []).push({ id: 'contract', kind: refused ? 'bad' : 'good', title, offerId: o.id, lines,
      body: refused ? (lines.length === refused ? 'They held on everything. The paper is back on your desk as it was — sign it, push again, or walk.' : 'Some of it, not all of it. The paper is back on your desk.')
        : 'They agreed to all of it. The paper is back on your desk, ready to sign.' });
    // And the answer in writing, from business affairs, with the paper attached. Maxi: "when I
    // send it back they reply by email that they agree, and then the offer appears."
    s.inbox = (s.inbox || []).filter((m) => !(m.tag === 'contract' && m.offerId === o.id));
    sendMail(s, { from: `${studioOf(o)} · business affairs`, subj: `Re: "${title}" — your points`, tag: 'contract', kind: 'contract', offerId: o.id,
      body: `${refused ? (lines.length === refused ? 'We are unable to move on the points raised.' : 'We can accommodate some, though not all, of the points raised.') : 'We are pleased to confirm the points raised.'} The revised agreement is attached for signature.\n\n${lines.join('\n')}`,
      cta: [{ label: 'Open the contract', offer: 'open' }] });
  }
  return s;
}
function textFor(c, o) {
  if (c.id === 'fee') return c.perEpisode ? `${money(c.value)} an episode, ${c.episodes} episodes — ${money(c.value * c.episodes)}` : `${money(c.value)} for the picture, paid across the shoot`;
  if (c.id === 'schedule') return `${c.value.months} month${c.value.months === 1 ? '' : 's'} of shooting, from ${MON[c.value.start % 12]} ${Math.floor(c.value.start / 12)}${c.value.after === 'your own date' ? ' — the month you asked for' : c.value.after ? ` — after "${c.value.after}" wraps` : ''}`;
  if (c.id === 'exclusive') return c.value ? 'Nothing else while you shoot — not a day, not a voice session' : 'A day’s work alongside is fine with them';
  if (c.id === 'prep') return `${c.value} month${c.value === 1 ? '' : 's'} before the first day — the body, the accent, the stunts`;
  if (c.id === 'backend') return `${c.value}% of the gross past break-even`;
  if (c.id === 'option') return c.value ? 'They hold an option on two more pictures at this fee' : 'No option — every sequel gets negotiated fresh';
  if (c.id === 'seasons') return c.value ? `The network holds options on ${c.value} more season${c.value === 1 ? '' : 's'} at this fee, plus five per cent a season` : 'No options — a season at a time, negotiated fresh';
  if (c.id === 'exit') return c.value ? `An exit after season ${c.value} — six months’ notice, no hard feelings` : 'No exit: you leave when they write you out';
  if (c.id === 'payOrPlay') return c.value ? 'Pay-or-play: the whole fee, whether or not the picture happens' : 'If the picture stalls you are paid for the days you shot';
  if (c.id === 'merch') return c.value ? `${c.value}% of the merchandise` : 'Your face on the toys is theirs';
  if (c.id === 'points') return c.value ? `Points instead of pay — sixty per cent of the fee now and ${c.value}% of the gross` : 'The fee, and no share of what it makes';
  return c.text;
}

// ── signing ───────────────────────────────────────────────────────────────────
export function signContract(s, id) {
  const o = (s.offers || []).find((x) => x.id === id); if (!o) return s;
  const k = draftContract(s, o);
  if (k.sent) { s.lastEvent = 'It is with them. Wait for the answer.'; return s; }
  // You cannot sign a paper with a clause still being argued. ContractRoom has disabled the
  // button on exactly this since it was written; signContract never checked, so the rule
  // lived in one place only and anything reaching the function another way walked past it.
  const open = openTalks(o);
  if (open.length) { s.lastEvent = `${open.length === 1 ? 'There is a clause' : `There are ${open.length} clauses`} still being argued. Settle it first, or send the paper back to them.`; return s; }
  const sched = k.clauses.find((c) => c.id === 'schedule');
  if (sched && sched.must && sched.result !== 'agreed') { s.lastEvent = 'They need to know when you can start. Ask them to hold it, or walk off what you are on — and send it.'; return s; }
  // The deal, and there is no way round it: a nobody shoots one thing at a time, and a
  // part won while you are on a set is held — because they agreed to hold it, on a roll
  // they could have lost — or it is taken by walking off. A signed paper never simply
  // waits for a set on its own. Maxi: "a newcomer cannot take a second part; the quest is
  // that he negotiates to hold the shoot, or turns it down." The paper drafted before the
  // set was taken used to slip through here and wait quietly until the wrap.
  const held = !!(sched && sched.value && (sched.value.after || sched.value.walkOff));
  // A sequel with the studio's date months out: you are on a set now, and free before then.
  const nowM = (s.year || 0) * 12 + (s.month || 0);
  const planned = !!(sched && sched.value && sched.value.start > nowM && monthsUntilFree(s, o) <= sched.value.start - nowM);
  if (!held && !planned && !canTakeSet(s, o).ok) {
    const big = o.tier !== 'supporting' || (o.months || 0) >= 2;
    const exc = k.clauses.find((c) => c.id === 'exclusive');
    const i = k.clauses.findIndex((c) => c.id === 'schedule');
    if (i >= 0) k.clauses[i] = scheduleClause(s, o, big, exc ? !!exc.value : false);
    s.lastEvent = 'They need to know when you can start — you are on a set. Ask them to hold it, or walk off what you are on, and send it.';
    return s;
  }
  if (sched && sched.value && sched.value.walkOff) walkOffSet(s, sched.value.walkOff, String(o.projectTitle || '').replace('⭐ ', ''));
  // What was agreed goes onto the offer, and then it is an offer accepted like any other.
  for (const c of k.clauses) {
    if (c.id === 'fee') { if (c.perEpisode) { o.episodeFee = c.value; o.salary = c.value * c.episodes; } else o.salary = c.value; }
    if (c.id === 'schedule') { o.months = c.value.months; o.startAt = c.value.start; }
    if (c.id === 'exclusive') o.exclusive = !!c.value;
    if (c.id === 'prep') o.prep = c.value;
    if (c.id === 'backend') o.backend = c.value;
    if (c.id === 'option') { o.optioned = !!c.value; o.optionParts = c.value ? 3 : 0; }
    if (c.id === 'seasons') o.optionSeasons = c.value || 0;
    if (c.id === 'exit') o.exitAfter = c.value || 0;
    if (c.id === 'payOrPlay') o.payOrPlay = !!c.value;
    if (c.id === 'merch') o.merch = c.value || 0;
    if (c.id === 'scheduleBonus') o.scheduleBonus = c.value || 0;
    if (c.id === 'points' && c.value) { o.salary = Math.round((o.salary || 0) * 0.6); o.backend = Math.max(o.backend || 0, c.value); o.points = true; }
  }
  // The episodes last: the dates and the fee above were drawn for the shorter season.
  const ep = k.clauses.find((c) => c.id === 'episodes');
  if (ep && ep.value !== o.episodes) { o.months = Math.max(1, Math.round((o.months || 1) * ep.value / Math.max(1, o.episodes))); o.episodes = ep.value; o.salary = (o.episodeFee || 0) * ep.value; }
  o.signed = true;
  const now = (s.year || 0) * 12 + (s.month || 0);
  // What the paper was signed on: the standing that let you take it (engine/sets.js canTakeSet keeps
  // it for this paper whatever happens to your standing later) and the month, so a set you took after
  // it can be told from one it was signed around (startSigned's hard out, contractsTick's reasons).
  o.signedRespect = Math.round(s.respect || 0); o.signedAt = now;
  const title = String(o.projectTitle || 'it').replace('⭐ ', '');
  // Held for you, by agreement — after your current shoot. It waits in Messages, signed,
  // and starts itself the month the set is free. Only a held part ever waits (see above).
  if ((held || planned) && ((o.startAt || 0) > now || !canTakeSet(s, o).ok)) {
    o.waitsForWrap = true; o.deadline = 99;
    s.lastEvent = planned && !held ? `Signed. "${title}" shoots from ${MON[(o.startAt || now) % 12]} ${Math.floor((o.startAt || now) / 12)} — the studio's date. It is on the calendar.` : `Signed. "${title}" is held for you — it starts ${(o.startAt || 0) > now ? `in ${MON[(o.startAt || now) % 12]}` : 'the month you wrap'}.`;
    addTimeline(s, planned && !held ? `Signed for ${title}. Cameras in ${MON[(o.startAt || now) % 12]}.` : `Signed for ${title}. They are holding it until you wrap.`);
    return s;
  }
  addTimeline(s, `Signed for ${title}.`);
  acceptOffer(s, id);
  // Refused — burnt out, in a clinic, a face still healing. It waits like any held part
  // and starts itself the month you can work again (startSigned, below).
  if ((s.offers || []).some((x) => x.id === id)) {
    o.waitsForWrap = true; o.deadline = 99;
    if (!o.startAt) o.startAt = now;
    addTimeline(s, `${title} waits: nobody can put you on a set this month.`);
    return s;
  }
  const started = sets(s).find((p) => p.offerId === id);
  if (started && started.prepLeft > 0) s.lastEvent = `Signed. ${started.prep} month${started.prep === 1 ? '' : 's'} of preparation before the first day of "${title}".`;
  return s;
}
export function passContract(s, id) { return declineOffer(s, id); }

// Signed papers waiting for a free set start themselves. Called from productionTick's
// slot in the month, after a wrap — see engine/time.js.
export function startSigned(s) {
  const now = (s.year || 0) * 12 + (s.month || 0);
  // Earliest date first, and every one that fits — a second paper used to wait behind a first
  // that could not start, and start a month before the studio's date besides.
  const due = (s.offers || []).filter((x) => x.signed && (x.startAt || 0) <= now).sort((a, b) => (a.startAt || 0) - (b.startAt || 0));
  for (const o of due) {
    if (!canTakeSet(s, o).ok) {
      // The day it starts, and a shoot that ran past its own date is in the way: you leave it, as
      // the paper allows. Only on the day — a paper still waiting after it is waiting by your choice.
      const p = (o.startAt || 0) === now ? hardOutFrom(s, o) : null;
      if (!p) continue;
      leaveOnHardOut(s, p, String(o.projectTitle || 'it').replace('⭐ ', ''));
      s.lastEvent = `Your hard out. "${p.title}" ran past the date it agreed, and "${String(o.projectTitle || 'it').replace('⭐ ', '')}" starts today, so you go — as the paper says. They finish your part without you; the rest of the fee is paid.`;
      if (!canTakeSet(s, o).ok) continue;
    }
    acceptOffer(s, o.id);
    // It only stops waiting when it actually started. acceptOffer refuses a month you
    // cannot be insured on a set, and clearing the flag first stranded the paper for good.
    if (!(s.offers || []).some((x) => x.id === o.id)) continue;
    o.waitsForWrap = true;
  }
  return s;
}

// ── a hard out ────────────────────────────────────────────────────────────────
// Maxi, a third time at a part that walked: "we signed the contract — why did it go?" And ChatGPT,
// reviewing the answer: a later contract does not cancel an earlier one by itself, but a studio that
// runs past the date it agreed cannot hold you past it either. So, 27 Nov:
//   · a shoot that ran past its own date (its wrapBy, which moves only for delays that were yours)
//     lets a paper you signed take you away from it on the paper's first day (startSigned);
//   · a shoot you took after signing, or one that was always going to run past the date, is your
//     doing: the paper waits two months and goes, the old way (contractsTick);
//   · standing lost since signing takes nothing back (engine/sets.js canTakeSet);
//   · staying where you are is yours to choose, a month ahead, and then the paper is at risk.
// The shoot you leave goes on without you (production.js leaveOnHardOut); nobody's dates move.
const blocks = (s, o, p) => {
  const rest = sets(s).filter((x) => x !== p && !x.cutShort);
  return canTakeSet({ ...s, productions: rest, production: rest[0] || null }, o).ok;
};
export function hardOutFrom(s, o) {
  if (!o || !o.signed) return null;
  const at = o.startAt || 0;
  return sets(s).find((p) => !p.cutShort && o.stayOn !== p.id && p.wrapBy != null && p.wrapBy <= at && blocks(s, o, p)) || null;
}
// A month ahead: the shoot that will still be running on the paper's first day and that you could
// leave for it. Read off where the shoot is now; it can still finish in time, and then nothing happens.
function hardOutAhead(s, o, now) {
  const at = o.startAt || 0;
  return sets(s).find((p) => !p.cutShort && o.stayOn !== p.id && p.wrapBy != null && p.wrapBy <= at
    && now + (p.prepLeft || 0) + (p.monthsLeft || 0) > at && blocks(s, o, p)) || null;
}
// "Stay on it" — the letter's second button, dispatched from Email.jsx like the push letter's.
export function answerStayMail(s, mailId) {
  const m = (s.inbox || []).find((x) => x.id === mailId); if (!m) return s;
  const c = (m.cta || []).find((x) => x.stay) || {};
  const o = (s.offers || []).find((x) => x.id === (c.offerId || m.offerId));
  const p = sets(s).find((x) => x.id === c.setId);
  s.inbox = (s.inbox || []).filter((x) => x.id !== mailId);
  if (!o || !p) { s.lastEvent = 'That is settled already, one way or the other.'; return s; }
  o.stayOn = p.id;
  const t0 = String(o.projectTitle || 'it').replace('⭐ ', '');
  addTimeline(s, `You stay on "${p.title}". "${t0}" waits for you — two months past its date, and no longer.`, true);
  s.lastEvent = `You stay on "${p.title}" and see it through. "${t0}" will hold the part to ${MON[((o.startAt || 0) + 2) % 12]}; if you are still there, they cast somebody else.`;
  return s;
}
// Why a paper you signed went to somebody else, said on the night it goes (contractsTick).
function whyItWent(s, o) {
  const at = o.startAt || 0;
  const stayed = o.stayOn ? sets(s).find((p) => p.id === o.stayOn) : null;
  if (stayed) return `You chose to stay on "${stayed.title}" and see it through.`;
  const p = sets(s).find((x) => !x.cutShort && blocks(s, o, x)) || sets(s).find((x) => !x.cutShort) || null;
  if (!p) return 'You were not free on the day.';
  if (p.exclusive) return `"${p.title}" is exclusive, and it was still shooting.`;
  if (o.signedAt != null && p.startedAt != null && p.startedAt > o.signedAt) return `You took "${p.title}" after you had signed this one, and it was still shooting.`;
  if (p.wrapBy != null && p.wrapBy > at) return `"${p.title}" was always going to run past the date — the months it waited for you moved its end.`;
  return `You were still on "${p.title}".`;
}
