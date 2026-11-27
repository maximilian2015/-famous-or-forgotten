// A conversation instead of a menu. Maxi, 23 Nov, at the drone card: "I do not want this A/B/C
// system at all — something else, something interesting." The pilot is the drone over the set.
//
// You talk to the director, two lines each way. Nothing is printed under your lines: what you
// see is how THEY took it. What they want is who they are — the trait every crew member already
// has (career/production.js TRAITS, on the set card as "Director · perfectionist") — and how far
// they trust you. The same line that wins a perfectionist loses a difficult one, so there is no
// answer to learn, only a person to read. What it comes to lands on the shoot through the
// numbers it already has: the performance meter and the director's bond (arcs.js resolveArc
// applies the same two).
import { chance, pick } from '../../engine/rng.js';
import { addTimeline } from '../../engine/timeline.js';

const clamp = (v) => Math.max(0, Math.min(100, v));
const first = (n) => String(n || '').split(' ')[0];
const TRAIT = (d) => (['perfectionist', 'difficult', 'chill', 'diva'].includes(d && d.trait) ? d.trait : 'chill');

// ── the drone ────────────────────────────────────────────────────────────────
// What each kind of director says first, so the player can hear who they are talking to.
const OPEN = {
  perfectionist: ['"Every take since nine has that thing buzzing in it. I cannot use one of them."', '"Listen. Hear it? That is in every take. Every one."'],
  difficult: ['"I am not stopping my set for a toy. Are you ready or not?"', '"Ignore it. We have a schedule, and the schedule is mine."'],
  chill: ['"Well. That is a first. Any ideas, or do we just wave at it?"', '"Huh. We have an audience. What do you reckon?"'],
  diva: ['"They are filming my set. My set. Do you know what that footage is going to look like?"', '"Somebody is selling my film to the internet before I have finished it."'],
};
// Your first line. The player's words, no numbers under them.
const SAY1 = [
  { id: 'keep', t: 'I can play through it. Let\'s keep going.' },
  { id: 'stop', t: 'We should stop until it\'s gone.' },
  { id: 'idea', t: 'Shoot the interiors until it gives up?' },
];
// How each kind takes each line: a value (−2..+2) and what they say back.
function react1(trait, say, bond) {
  const R = {
    perfectionist: {
      keep: [-2, '"And give me another take I cannot use? No."'],
      stop: [2, '"Thank you. Somebody on this set can hear." They call it before you have finished.'],
      idea: [1, '"The interiors are not lit." A pause. "They could be, in an hour."'],
    },
    difficult: {
      keep: [2, '"Good. Finally somebody who works." They turn back to the monitor.'],
      stop: [-2, '"You do not stop my set. Nobody stops my set."'],
      idea: bond >= 50 ? [1, '"…Fine. Interiors. Do not make a habit of directing."'] : [-1, '"When I want a director I will hire one."'],
    },
    chill: {
      keep: [1, '"Sure. If it does not bother you, it does not bother me."'],
      stop: [0, '"We could. It will cost us the light, mind."'],
      idea: [2, '"Oh, that is good. Yes. Interiors, everybody!"'],
    },
    diva: {
      keep: [-1, '"You can. I am not sure I want to be on the internet like this."'],
      stop: [1, '"Yes. Thank you. Somebody understands."'],
      idea: [0, '"Interiors." They look at the sky, then at you. "Hm."'],
    },
  };
  return R[trait][say];
}
// The second line: what you do with how they took it.
function say2(v) {
  return v > 0
    ? [{ id: 'theirs', t: 'Leave it with them. It\'s their set.' }, { id: 'crew', t: "Tell the crew out loud what's happening." }]
    : [{ id: 'back', t: 'Fine. Your call.' }, { id: 'insist', t: 'Say it again, and mean it.' }];
}
function react2(trait, say, bond, d) {
  const n = first(d.name);
  if (say === 'theirs') return trait === 'diva' || trait === 'difficult'
    ? [1, `${n} likes that. It was their idea now, and everybody heard it.`]
    : [0, `${n} nods and gets on with it.`];
  if (say === 'crew') return trait === 'difficult'
    ? [-1, `"I will tell my crew what is happening, thank you." The crew heard you, though.`, { crew: 4 }]
    : trait === 'chill' ? [1, `The crew laughs, and the day loosens. ${n} grins at you.`, { crew: 4 }]
      : [0, `The crew is glad somebody said it.`, { crew: 4 }];
  if (say === 'back') return [null, `${n} turns back to the monitor. Nothing more is said about it.`];
  // Insisting is a roll on how far they trust you; the stubborn ones respect it more when it lands.
  const odds = Math.max(10, Math.min(85, 15 + bond * 0.8));
  if (chance(odds)) return [trait === 'difficult' || trait === 'perfectionist' ? 2 : 1, `A long look. "…All right. All right." ${n} does it your way, and does not seem to hold it against you.`];
  return [-2, `"I heard you the first time." In front of everybody.`];
}
// What it came to: the shoot's own numbers.
function outcome(score) {
  if (score >= 3) return { meter: 2, bond: 6, words: ['the takes are clean', 'they trust you more'] };
  if (score >= 1) return { meter: 0, bond: 3, words: ['the scene is safe', 'they trust you a little more'] };
  if (score === 0) return { meter: -2, bond: 0, words: ['a few takes have the buzzing in them'] };
  if (score >= -2) return { meter: -3, bond: -5, words: ['the takes have the buzzing in them', 'they trust you less'] };
  return { meter: -4, bond: -10, words: ['a lost day', 'they will remember this'] };
}

export const TALK_IDS = ['drone'];
// The opening, for arcs.js when the drone card comes up.
export function openTalk(s, id) {
  const p = s.production; const d = (p && p.crew && p.crew[0]) || { name: 'The director' };
  const trait = TRAIT(d);
  return { id, step: 1, trait, score: 0, crew: 0, lines: [{ who: 'them', t: pick(OPEN[trait]) }], options: SAY1.map((x) => ({ ...x })), done: null };
}
// One of your lines. `i` is the option's index on the screen.
export function talkSay(s, i) {
  const a = s.pendingArc; const k = a && a.talk; if (!k || k.done) return s;
  const opt = (k.options || [])[i]; if (!opt) return s;
  const p = s.production; const d = (p && p.crew && p.crew[0]) || { name: 'The director', bond: 0 };
  const bond = d.bond || 0;
  k.lines.push({ who: 'you', t: opt.t });
  if (k.step === 1) {
    const [v, line] = react1(k.trait, opt.id, bond);
    k.score += v; k.first = v; k.lines.push({ who: 'them', t: line });
    k.step = 2; k.options = say2(v);
    return s;
  }
  const [v, line, extra] = react2(k.trait, opt.id, bond, d);
  // Backing down takes the sting out: it ends where a shrug would, whatever was said first.
  k.score = v === null ? 0 : k.score + v;
  if (extra && extra.crew) k.crew += extra.crew;
  k.lines.push({ who: 'them', t: line });
  const o = outcome(k.score);
  if (p) {
    p.meter = clamp((p.meter || 0) + o.meter);
    if (p.crew && p.crew[0]) p.crew[0].bond = clamp((p.crew[0].bond || 0) + o.bond);
    if (k.crew && p.crew) p.crew.slice(1).forEach((c) => { c.bond = clamp((c.bond || 0) + k.crew); });
  }
  const n = first(d.name);
  const words = o.words.map((w) => w.replace('they trust', `${n} trusts`).replace('they will', `${n} will`));
  if (k.crew) words.push('the crew warms to you');
  k.done = { words, good: o.meter >= 0 && o.bond >= 0 };
  k.options = [];
  addTimeline(s, `A drone over "${p ? p.title : 'the set'}": ${words.join(', ')}.`);
  return s;
}
// The last screen's button.
export function talkEnd(s) { if (s.pendingArc && s.pendingArc.talk && s.pendingArc.talk.done) s.pendingArc = null; return s; }
