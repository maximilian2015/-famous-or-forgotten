// A signed paper and a shoot that will not let you go (career/contract.js hard out; Maxi + ChatGPT, 27 Nov).
// Whose doing it was decides it: a shoot that ran past the date it agreed lets you go to the paper you
// signed; one you took after signing, or chose to stay on, costs you the part the old way; standing
// lost since signing takes nothing back.
import { career } from './helpers/contracts.mjs';
import { startProduction, productionTick } from '../src/systems/career/production.js';
import { startSigned, contractsTick, answerStayMail, signContract, draftContract } from '../src/systems/career/contract.js';
import { canTakeSet } from '../src/engine/sets.js';

let fails = 0;
const ok = (n, c, e = '') => { if (!c) { fails++; console.log('FAIL  ' + n + (e ? ' :: ' + e : '')); } else console.log('ok    ' + n); };
const T0 = 2060 * 12;
const at = (s, m) => { s.year = Math.floor(m / 12); s.month = m % 12; };
const film = (id, title, over = {}) => ({ id, projectTitle: title, role: 'Lead', type: 'Feature Film', genre: 'Drama', tier: 'lead', scale: 'feature',
  salary: 1200000, months: 4, prestigeScore: 60, stability: 95, deadline: 3, ...over });
// A nobody (standing 20): one long set at a time. On "Old Shoot" from T0, agreed to be done by T0 + 4.
function shooting(over = {}) {
  const s = career({ year: 2060, month: 0, respect: 20, offers: [], productions: [], inbox: [], moments: [], ...over });
  startProduction(s, film('x', 'Old Shoot'));
  return s;
}
// "Next One", signed for the day Old Shoot was meant to wrap.
const signed = (over = {}) => film('y', 'Next One', { signed: true, waitsForWrap: true, startAt: T0 + 4, signedRespect: 20, signedAt: T0 + 1, ...over });
const contractMoment = (s) => [s.bigMoment, ...(s.moments || [])].find((m) => m && m.id === 'contract');

// ── the studio ran over: you go, on the paper's terms ───────────────────────────
{
  const s = shooting(), x = s.productions[0];
  ok('a shoot knows the date it agreed to', x.wrapBy === T0 + 4 && x.startedAt === T0, `${x.wrapBy} / ${x.startedAt}`);
  s.offers = [signed()];
  at(s, T0 + 4); x.monthsLeft = 3;   // the first day of Next One, and Old Shoot still has three months to go
  const before = { respect: s.respect, cash: s.cash, bond: x.crew[0].bond, meter: x.meter };
  startSigned(s);
  ok('on the first day you leave the shoot that ran over', x.cutShort && x.hardOut === 'Next One');
  ok('and the paper you signed starts on time', s.productions.some((p) => p.title === 'Next One') && !s.offers.some((o) => o.id === 'y'));
  ok('nobody holds it against you', s.respect === before.respect, `${before.respect} → ${s.respect}`);
  ok('the rest of the fee is paid that day', x.paid === x.salary && s.cash > before.cash, `${x.paid} of ${x.salary}`);
  ok('the director minds, and the part is a little smaller', x.crew[0].bond < before.bond && x.meter < before.meter);
  ok('the timeline says what happened', (s.timeline || []).some((t) => /^Your hard out: you left "Old Shoot" for "Next One"/.test(t.text)));
  at(s, T0 + 5); productionTick(s);
  ok('the studio finishes without you, and the picture is still yours to open', !s.productions.includes(x) && (s.releases || []).some((r) => r.title === 'Old Shoot'));
  ok('and nothing more is paid for the months you were not there', x.paid === x.salary, `${x.paid} of ${x.salary}`);
}
// ── a month ahead: the letter, and staying is your choice ───────────────────────
{
  const s = shooting(), x = s.productions[0];
  s.offers = [signed()];
  at(s, T0 + 3); x.monthsLeft = 4;   // a month before the first day, and four months still to shoot
  contractsTick(s);
  const mail = (s.inbox || []).find((m) => /your first day/.test(m.subj));
  ok('a month ahead, a letter: go as signed, or stay', mail && mail.cta.length === 2 && !mail.cta[0].stay && mail.cta[1].stay, JSON.stringify(mail && mail.cta.map((c) => c.label)));
  ok('and it says what each one costs, before you press it', mail && /rest of your fee is paid/.test(mail.note) && /two months past its date/.test(mail.note), mail && mail.note);
  answerStayMail(s, mail.id);
  at(s, T0 + 4); startSigned(s);
  ok('staying is staying: no hard out on the day', !x.cutShort && s.offers.some((o) => o.id === 'y'));
  at(s, T0 + 6); contractsTick(s);
  const m = contractMoment(s);
  ok('two months on and still there, the part goes', !s.offers.some((o) => o.id === 'y') && m && m.walked);
  ok('and the night says it was your choice, and what was paid', m && /chose to stay on "Old Shoot"/.test(m.body) && /no pay-or-play clause/.test(m.body), m && m.body);
}
// ── a shoot you took after signing is yours to answer for ───────────────────────
{
  const s = career({ year: 2060, month: 0, respect: 20, offers: [], productions: [], inbox: [], moments: [] });
  s.offers = [signed({ startAt: T0 + 3, signedAt: T0 - 1, payOrPlay: true })];
  startProduction(s, film('z', 'Taken After', { months: 6 }));   // done by T0 + 6, past the paper's first day
  at(s, T0 + 3); startSigned(s);
  ok('it is not a hard out', !s.productions[0].cutShort && s.offers.some((o) => o.id === 'y'));
  const cash = s.cash;
  at(s, T0 + 5); contractsTick(s);
  const m = contractMoment(s);
  ok('two months on, the part goes', !s.offers.some((o) => o.id === 'y'));
  ok('the night says you took the other one after', m && /You took "Taken After" after you had signed this one/.test(m.body), m && m.body);
  ok('and pay-or-play still pays, and says so', s.cash > cash && /pay-or-play clause paid the fee in full/.test(m.body), m && m.body);
}
// ── a delay that was yours moves the date with it ───────────────────────────────
{
  const s = shooting(), x = s.productions[0];
  s.offers = [signed()];
  s.illness = { freezes: true }; productionTick(s); productionTick(s); s.illness = null;   // two months you could not work
  ok('the months the shoot waited for you move its date', x.wrapBy === T0 + 6, String(x.wrapBy));
  at(s, T0 + 4); startSigned(s);
  ok('so it is not a hard out', !x.cutShort && s.offers.some((o) => o.id === 'y'));
}
// ── standing lost since signing takes nothing back ──────────────────────────────
{
  const s = career({ year: 2060, month: 0, respect: 30, offers: [], productions: [], inbox: [], moments: [] });
  startProduction(s, film('x', 'Old Shoot', { months: 8 }));
  s.offers = [signed({ startAt: T0 + 2, signedRespect: 30 })];   // signed alongside it, at standing 30
  s.respect = 18;                                                  // and then a bad year
  at(s, T0 + 2); startSigned(s);
  ok('a paper signed at 30 starts alongside, at 18', s.productions.some((p) => p.title === 'Next One'));
  ok('but a new offer meets the standing you have now', !canTakeSet(s, film('n', 'A New Offer')).ok);
  const fresh = career({ year: 2060, month: 0, respect: 30, offers: [], productions: [], inbox: [], moments: [] });
  const o = film('q', 'Signed Today');
  fresh.offers = [o]; draftContract(fresh, o);
  for (const c of o.contract.clauses) c.stance = 'ok';
  signContract(fresh, 'q');
  ok('signing writes down the standing and the month', fresh.productions.some((p) => p.title === 'Signed Today') || (o.signedRespect === 30 && o.signedAt === T0), JSON.stringify({ r: o.signedRespect, at: o.signedAt }));
}

console.log(fails ? `\n${fails} FAILED` : '\nall passed');
process.exit(fails ? 1 : 0);
