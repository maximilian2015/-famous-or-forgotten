import assert from 'node:assert/strict';
import { filmVerdictView } from '../src/ui/components/film-verdict.js';

const title = 'Nothing Before Your Heart';
const base = { id: 'verdict', title, genre: 'Drama', score: '7.6',
  money: '\u20ac141m on a \u20ac90m film, 6 weeks', verdict: 'broke even', reviews: { reviews: [
    { critic: 'Tamsin Halloran', outlet: 'Thrilling Crimes',
      text: 'The rare drama that trusts its audience. Moon holds their own, which is the story here.' },
  ] } };
const credit = { title, genre: 'Drama', posterArt: 'face-spot', director: 'Noor Castellan',
  openedAt: 24915, boxOffice: 141e6, needed: 175e6, weeksTotal: 6, budget: 90, careerFame: 2, careerRespect: -1 };
const view = filmVerdictView({ ...base, breakEven: { gross: 141e6, need: 175e6, budget: 90e6, sell: 27e6 } }, [credit], 'Alex Moon');
assert.equal(view.reception, 'Well received');
assert.equal(view.result, 'Broke even');
assert.equal(view.gross, 141e6);
assert.equal(view.target, 175e6);
assert.equal(view.difference, -34e6);
assert.equal(view.weeks, 6);
assert.equal(view.budget, 90e6);
assert.equal(view.campaign, 27e6);
assert.equal(view.art, 'face-spot');
assert.deepEqual(view.impact, [['Fame', 2], ['Standing', -1]]);
assert.deepEqual(view.career, { label: 'Little changed', tone: 'flat' });
assert.equal(view.quote.text, 'Moon holds their own, which is the story here.');

const running = { ...credit, running: true, careerFame: 99 };
assert.equal(filmVerdictView(base, [running, credit], 'Alex Moon').impact[0][1], 2);
const old = filmVerdictView(base, [], 'Alex Moon');
assert.equal(old.target, null);
assert.equal(old.difference, null);
assert.equal(old.result, 'Broke even');
assert.equal(old.gross, 141e6);
assert.equal(old.budget, 90e6);
assert.deepEqual(old.impact, []);
assert.equal(old.career, null);
const noticed = filmVerdictView(base, [{ ...credit, career: 'the right people noticed', careerTone: 'good' }]);
assert.deepEqual(noticed.career, { label: 'The right people noticed', tone: 'good' });
assert.equal(filmVerdictView(base, [], 'Other Actor').quote, null);
const sameName = { ...base, title: 'The Paper Moon', reviews: { reviews: [
  { text: 'The Paper Moon looks expensive. The moon hardly shows up. Moon gives a remarkable performance.' },
] } };
assert.equal(filmVerdictView(sameName, [], 'Alex Moon').quote.text, 'Moon gives a remarkable performance.');

const near = filmVerdictView({ ...base, breakEven: { gross: 176e6, need: 175e6 } }, []);
assert.equal(near.result, 'Broke even');
assert.equal(near.difference, 1e6);
const hit = filmVerdictView({ ...base, verdict: 'smash', breakEven: { gross: 800e6, need: 175e6 } }, []);
assert.equal(hit.result, 'Smash');
const loss = filmVerdictView({ ...base, verdict: 'bomb', breakEven: { gross: 20e6, need: 175e6 } }, []);
assert.equal(loss.result, 'Bomb');
console.log('all passed');
