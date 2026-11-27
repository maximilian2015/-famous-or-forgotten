import { useEffect } from 'react';
import { theme } from '../theme.js';
import { FONT, FONT_DISPLAY } from '../chrome.js';
import { play, playGenre } from '../sfx.js';
import { Avatar } from './Avatar.jsx';
import { criticStars } from '../../systems/world/critics.js';
import { Poster } from './Poster.jsx';
import { FilmVerdict } from './FilmVerdict.jsx';

// Some things should stop the game rather than scroll past in a list. Eviction, an
// inheritance, the street. One modal, a drawn scene, and a sound made in code —
// no asset files, because the whole game ships as a single html file.

// The sound lives in ui/sfx.js now — one shared context, a master mute, and cues for
// the whole game rather than seven that only ever fired here.

function Scene({ id, look, accent, moment }) {
  // Opening night: searchlights, a lit marquee, and the score up where the title goes,
  // because on the night that number IS the title.
  // The marquee serves both nights now: the one where nothing is known yet, and the one
  // weeks later where it is. On opening night the board carries the title instead of a
  // score, because there is no score — that is the entire point of the split.
  // Television: a set on a stand, the screen lit, the theme playing somewhere. On the
  // night it goes out the screen says the season; when the run is over it says the number.
  if ((id === 'premiere' || id === 'verdict') && moment.tv) {
    return (<svg viewBox="0 0 200 120" style={{ width: '100%', maxWidth: 300, display: 'block', margin: '0 auto' }}>
      <defs>
        <radialGradient id="tvglow" cx="50%" cy="45%" r="55%"><stop offset="0" stopColor={accent} stopOpacity=".32" /><stop offset="1" stopColor={accent} stopOpacity="0" /></radialGradient>
        <linearGradient id="tvscreen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1a2a44" /><stop offset="1" stopColor="#0b1224" /></linearGradient>
      </defs>
      <rect x="0" y="0" width="200" height="120" fill="url(#tvglow)" />
      <path d="M100 24 L82 6 M100 24 L118 4" stroke={theme.edge} strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="82" cy="6" r="1.8" fill={theme.edge} /><circle cx="118" cy="4" r="1.8" fill={theme.edge} />
      <rect x="40" y="24" width="120" height="78" rx="8" fill={theme.ink} stroke={theme.edge} strokeWidth="2" />
      <rect x="48" y="31" width="92" height="62" rx="5" fill="url(#tvscreen)" stroke={accent} strokeWidth="1.4" />
      <rect x="48" y="31" width="92" height="62" rx="5" fill={accent} opacity=".08" />
      {[0, 1, 2, 3].map((i) => <rect key={i} x="48" y={34 + i * 15} width="92" height="1" fill="#fff" opacity=".05" />)}
      <text x="94" y={moment.score != null ? 64 : 60} textAnchor="middle" fontSize={moment.score != null ? 19 : 9} fontWeight="900" fill={accent}>{moment.score != null ? moment.score : 'ON AIR'}</text>
      <text x="94" y="76" textAnchor="middle" fontSize="6.5" fontWeight="800" fill={theme.sceneText} letterSpacing="1.6">{String(moment.verdict || 'nobody knows yet').toUpperCase()}</text>
      <circle cx="150" cy="44" r="3.2" fill="none" stroke={theme.edge} strokeWidth="1.2" /><circle cx="150" cy="56" r="3.2" fill="none" stroke={theme.edge} strokeWidth="1.2" />
      <rect x="146" y="66" width="8" height="18" rx="1" fill={theme.ink2} stroke={theme.edge} strokeWidth="1" />
      <circle cx="150" cy="90" r="1.6" fill={moment.score != null ? accent : '#5fce8a'} />
      <path d="M70 102 L66 114 M130 102 L134 114" stroke={theme.edge} strokeWidth="2" strokeLinecap="round" />
      <path d="M60 114 L140 114" stroke={theme.edge} strokeWidth="1.2" opacity=".6" />
    </svg>);
  }
  // The sets open to you: three clapperboards, the ones you may now be on lit.
  if (id === 'sets') {
    const n = moment.sets || 2;
    return (<svg viewBox="0 0 200 120" style={{ width: '100%', maxWidth: 300, display: 'block', margin: '0 auto' }}>
      <defs><radialGradient id="setglow" cx="50%" cy="50%" r="55%"><stop offset="0" stopColor={accent} stopOpacity=".26" /><stop offset="1" stopColor={accent} stopOpacity="0" /></radialGradient></defs>
      <rect x="0" y="0" width="200" height="120" fill="url(#setglow)" />
      {[0, 1, 2].map((i) => { const on = i < n; const x = 28 + i * 56; return (<g key={i} transform={`translate(${x} 34)`} opacity={on ? 1 : 0.28}>
        <rect x="0" y="14" width="44" height="40" rx="3" fill={theme.ink} stroke={on ? accent : theme.edge} strokeWidth="1.8" />
        <g transform={on ? 'rotate(-14 2 14)' : ''}>
          <rect x="0" y="4" width="44" height="10" rx="2" fill={theme.ink2} stroke={on ? accent : theme.edge} strokeWidth="1.6" />
          {[0, 1, 2, 3].map((k) => <rect key={k} x={3 + k * 11} y="5" width="5" height="8" fill={on ? accent : theme.edge} opacity=".8" />)}
        </g>
        <path d="M6 28h32M6 36h22M6 44h28" stroke={theme.edge} strokeWidth="1.4" opacity=".7" />
        <text x="22" y="70" textAnchor="middle" fontSize="8" fontWeight="900" fill={on ? accent : theme.edge} letterSpacing="1.4">{on ? 'SET ' + (i + 1) : 'STANDING ' + [0, 25, 50][i]}</text>
      </g>); })}
    </svg>);
  }
  if (id === 'premiere' || id === 'verdict') {
    const bulbs = [];
    for (let i = 0; i < 11; i++) bulbs.push(<circle key={i} cx={44 + i * 11.2} cy={40 + Math.abs(i - 5) * 1.4} r="2.1" fill={accent} opacity={0.45 + (i % 2) * 0.45} />);
    return (<svg viewBox="0 0 200 120" style={{ width: '100%', maxWidth: 300, display: 'block', margin: '0 auto' }}>
      <defs>
        <radialGradient id="pglow" cx="50%" cy="26%" r="62%">
          <stop offset="0" stopColor={accent} stopOpacity=".26" /><stop offset="1" stopColor={accent} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x="0" y="0" width="200" height="120" fill="url(#pglow)" />
      <g opacity=".16">
        <path d="M18 118 L50 12 L62 16 Z" fill={theme.gold} />
        <path d="M182 118 L150 12 L138 16 Z" fill={theme.gold} />
      </g>
      <rect x="34" y="30" width="132" height="80" rx="4" fill={theme.ink} stroke={theme.edge} strokeWidth="2" />
      <path d="M26 52 L44 36 L156 36 L174 52 Z" fill={theme.ink2} stroke={theme.edge} strokeWidth="2" />
      {bulbs}
      <rect x="52" y="56" width="96" height="34" rx="3" fill={theme.bgDeep} stroke={accent} strokeWidth="1.6" />
      <text x="100" y={moment.score != null ? 76 : 78} textAnchor="middle"
        fontSize={moment.score != null ? 19 : 10} fontWeight="900" fill={accent}>
        {moment.score != null ? moment.score : moment.festival ? (moment.result === 'prize' ? 'LAURELS' : moment.result === 'sold' ? 'SOLD' : 'UNSOLD') : 'TONIGHT'}
      </text>
      <text x="100" y="86" textAnchor="middle" fontSize="7" fontWeight="800" fill={theme.sceneText} letterSpacing="1.8">
        {String(moment.verdict || 'nobody knows yet').toUpperCase()}
      </text>
      <rect x="86" y="96" width="28" height="14" rx="1.5" fill={theme.ink2} stroke={theme.edge} strokeWidth="1.3" />
      <path d="M100 96 L100 110" stroke={theme.edge} strokeWidth="1.1" />
      <path d="M70 110 L130 110 L122 120 L78 120 Z" fill="#8a3459" opacity=".8" />
    </svg>);
  }
  // The paper came back: a contract with a stamp, or without one.
  if (id === 'contract') {
    const walked = !!moment.walked;
    return (<svg viewBox="0 0 200 120" style={{ width: '100%', maxWidth: 300, display: 'block', margin: '0 auto' }}>
      <rect x="48" y="8" width="104" height="106" rx="2" fill="#fff7e7" stroke="#302d26" strokeWidth="1.2" transform="rotate(-3 100 60)" />
      <path d="M62 30h60M62 42h72M62 54h50M62 66h66M62 78h40" stroke="#cabc9e" strokeWidth="2" strokeLinecap="round" transform="rotate(-3 100 60)" />
      {[0, 1, 2].map((i) => <rect key={i} x="56" y={27 + i * 12} width="4" height="4" fill={walked ? '#cabc9e' : '#435848'} transform="rotate(-3 100 60)" />)}
      {walked
        ? <g transform="translate(120 88) rotate(-14)"><text x="0" y="0" textAnchor="middle" fontSize="11" fontWeight="900" fill="#8b432f" letterSpacing="2">VOID</text><rect x="-24" y="-11" width="48" height="15" fill="none" stroke="#8b432f" strokeWidth="1.5" /></g>
        : <g transform="translate(124 90) rotate(-12)"><circle r="17" fill="none" stroke="#8b432f" strokeWidth="1.6" /><circle r="13" fill="none" stroke="#8b432f" strokeWidth=".7" /><text y="3" textAnchor="middle" fontSize="6" fontWeight="800" fill="#8b432f" letterSpacing="1">REVISED</text></g>}
    </svg>);
  }
  // The year in film: the trade's year-end issue, a ranked column with one line lit.
  // A thousand million euros. A cinema seen from the back of the house, every seat taken, and
  // the number on the screen — because that is what the money IS: a room like this, filled
  // again and again in places you will never go. With no artwork of its own the billion fell
  // back on the default, which is somebody arriving with a suitcase, and a generic picture
  // under those words is worse than none. career/billion.js
  // The second half of the beat is a letter, not a cinema — showing the same room twice in a
  // row makes the first one smaller. An envelope on a desk, with the seal still on it.
  if (id === 'billion' && moment.letter) {
    return (<svg viewBox="0 0 200 120" style={{ width: '100%', maxWidth: 300, display: 'block', margin: '0 auto' }}>
      <rect x="14" y="86" width="172" height="26" rx="3" fill={theme.ink2} stroke={theme.edge} strokeWidth="1.5" />
      <rect x="46" y="26" width="108" height="66" rx="3" fill={theme.ink} stroke={accent} strokeWidth="2" />
      <path d="M46 29 L100 66 L154 29" fill="none" stroke={accent} strokeWidth="2" opacity=".75" />
      <circle cx="100" cy="68" r="9" fill={accent} opacity=".9" />
      <text x="100" y="71.5" textAnchor="middle" fontSize="7.5" fontWeight="900" fill="#1a1206">€</text>
      <rect x="62" y="96" width="34" height="3" rx="1.5" fill={theme.edge} opacity=".8" />
      <rect x="102" y="96" width="22" height="3" rx="1.5" fill={theme.edge} opacity=".5" />
    </svg>);
  }
  if (id === 'billion') {
    return (<svg viewBox="0 0 200 120" style={{ width: '100%', maxWidth: 300, display: 'block', margin: '0 auto' }}>
      <rect x="26" y="8" width="148" height="62" rx="2" fill={theme.ink} stroke={accent} strokeWidth="2" />
      <rect x="30" y="12" width="140" height="54" rx="1" fill={accent} opacity=".14" />
      <text x="100" y="44" textAnchor="middle" fontSize="26" fontWeight="900" fill={accent} letterSpacing="1">€1bn</text>
      {/* the house, filling away from you */}
      {[0, 1, 2, 3].map((row) => (<g key={row} opacity={0.95 - row * 0.16}>
        {Array.from({ length: 11 + row }, (_, i) => (
          <rect key={i} x={20 + i * (160 / (11 + row)) + row * 2} y={80 + row * 10}
            width={160 / (11 + row) - 3.5} height="7" rx="2.5" fill={theme.ink2} stroke={theme.edge} strokeWidth=".8" />))}
      </g>))}
      {/* the few faces the light catches */}
      {[24, 61, 103, 147].map((x, i) => (<circle key={i} cx={x} cy={78 + i * 2} r="2.4" fill={accent} opacity={0.75 - i * 0.12} />))}
    </svg>);
  }
  if (id === 'yearbook') {
    return (<svg viewBox="0 0 200 120" style={{ width: '100%', maxWidth: 300, display: 'block', margin: '0 auto' }}>
      <rect x="40" y="10" width="120" height="104" rx="3" fill={theme.ink} stroke={theme.edge} strokeWidth="2" />
      <rect x="40" y="10" width="120" height="18" rx="3" fill={accent} opacity=".85" />
      <text x="100" y="22.5" textAnchor="middle" fontSize="7.5" fontWeight="900" fill="#1a1206" letterSpacing="2">THE LISTS</text>
      {[0, 1, 2, 3, 4, 5].map((i) => (<g key={i}>
        <rect x="50" y={36 + i * 12} width="10" height="7" rx="1.5" fill={i === 0 ? accent : theme.ink2} stroke={theme.edge} strokeWidth="1" />
        <rect x="64" y={37.5 + i * 12} width={70 - i * 6} height="4" rx="2" fill={i === 0 ? accent : theme.edge} opacity={i === 0 ? 1 : 0.7} />
        <rect x="138" y={37.5 + i * 12} width="14" height="4" rx="2" fill={theme.edge} opacity=".6" />
      </g>))}
      <text x="100" y="110" textAnchor="middle" fontSize="7" fontWeight="800" fill={theme.sceneText} letterSpacing="2">{moment.sections && moment.sections[0] && moment.sections[0].rows[0] ? `#1 ${moment.sections[0].rows[0].a}`.toUpperCase().slice(0, 30) : ''}</text>
    </svg>);
  }
  // Awards night. A statuette on a lit plinth, and a room of seats facing it.
  if (id === 'nomination' || id === 'ceremony') {
    const won = moment.kind === 'good' && id === 'ceremony';
    return (<svg viewBox="0 0 200 120" style={{ width: '100%', maxWidth: 300, display: 'block', margin: '0 auto' }}>
      <defs>
        <radialGradient id="aglow" cx="50%" cy="42%" r="55%">
          <stop offset="0" stopColor={accent} stopOpacity=".30" /><stop offset="1" stopColor={accent} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x="0" y="0" width="200" height="120" fill="url(#aglow)" />
      {/* rows of seats, facing away */}
      <g opacity=".4">
        {[0, 1, 2].map((r) => [0, 1, 2, 3, 4, 5, 6, 7].map((c) => (
          <rect key={`${r}-${c}`} x={14 + c * 23 + r * 4} y={92 + r * 9} width="15" height="7" rx="2.5"
            fill={theme.ink2} stroke={theme.edge} strokeWidth="1" />
        )))}
      </g>
      {/* plinth */}
      <path d="M78 92 L122 92 L116 78 L84 78 Z" fill={theme.ink2} stroke={theme.edge} strokeWidth="1.6" />
      {/* the statuette */}
      <g transform="translate(100 40)">
        <circle cx="0" cy="0" r="7.5" fill={accent} opacity={won ? 1 : 0.75} />
        <path d="M-6 8 L6 8 L4.5 30 L-4.5 30 Z" fill={accent} opacity={won ? 1 : 0.75} />
        <path d="M-6 9 L-12 22 M6 9 L12 22" stroke={accent} strokeWidth="2.6" strokeLinecap="round" opacity={won ? 1 : 0.75} />
        <path d="M-9 30 L9 30 L9 36 L-9 36 Z" fill={theme.ink2} stroke={accent} strokeWidth="1.4" />
      </g>
      {/* spill of light down the plinth */}
      <path d="M86 78 L114 78 L124 92 L76 92 Z" fill={accent} opacity=".08" />
      {id === 'nomination' && (
        <text x="100" y="112" textAnchor="middle" fontSize="7" fontWeight="800" fill={theme.sceneText} letterSpacing="2">
          {moment.count > 1 ? `${moment.count} NOMINATIONS` : 'NOMINATED'}
        </text>
      )}
    </svg>);
  }
  // It followed you home. The same room as the burnout scene, months later, with the
  // curtains still shut — or, when it lifts, finally open.
  if (id === 'depression' || id === 'lifted' || id === 'checkpoint' || id === 'rehab') {
    // The curtains open when something has actually moved.
    const open = id === 'lifted' || id === 'rehab' || (id === 'checkpoint' && moment.kind === 'good');
    return (<svg viewBox="0 0 200 120" style={{ width: '100%', maxWidth: 300, display: 'block', margin: '0 auto' }}>
      <rect x="34" y="14" width="132" height="96" rx="5" fill={theme.ink} stroke={theme.edge} strokeWidth="2" />
      <rect x="62" y="30" width="76" height="60" rx="4" fill={open ? '#3b4f88' : theme.ink} stroke={theme.edge} strokeWidth="1.8" />
      {open ? (<>
        <circle cx="100" cy="52" r="11" fill={accent} opacity=".55" />
        <path d="M62 74 L82 58 L96 70 L114 50 L138 72 L138 90 L62 90 Z" fill="#4a5f96" opacity=".7" />
        <path d="M62 30 L52 30 L52 90 L62 90 Z M138 30 L148 30 L148 90 L138 90 Z" fill={theme.ink2} />
      </>) : (<>
        <path d="M62 30 L102 30 L102 90 L62 90 Z M138 30 L98 30 L98 90 L138 90 Z" fill={theme.ink2} />
        <path d="M100 30 L100 90" stroke={theme.edge} strokeWidth="1.2" />
        <circle cx="100" cy="56" r="9" fill={accent} opacity=".07" />
      </>)}
      <rect x="52" y="26" width="96" height="5" rx="2.5" fill={theme.ink2} />
      <text x="100" y="106" textAnchor="middle" fontSize="7.5" fontWeight="800" fill={theme.sceneText} letterSpacing="2">
        {id === 'checkpoint' ? (open ? 'A LITTLE BACK' : 'NOTHING YET')
          : open ? `${moment.months} MONTHS` : 'STILL HERE'}
      </text>
    </svg>);
  }
  // The body said no. An unmade bed and a phone face-down beside it.
  if (id === 'burnout') {
    return (<svg viewBox="0 0 200 120" style={{ width: '100%', maxWidth: 300, display: 'block', margin: '0 auto' }}>
      <path d="M20 108 L180 108" stroke={theme.edge} strokeWidth="3" strokeLinecap="round" />
      <rect x="34" y="72" width="132" height="36" rx="5" fill={theme.ink} stroke={theme.edge} strokeWidth="2" />
      <path d="M40 72 Q54 56 76 62 Q104 70 132 60 Q152 54 160 72 Z" fill={theme.ink2} stroke={theme.edge} strokeWidth="1.5" />
      <rect x="44" y="56" width="34" height="18" rx="6" fill={theme.ink2} stroke={theme.edge} strokeWidth="1.5" />
      <rect x="34" y="66" width="132" height="6" rx="3" fill={theme.ink2} />
      {/* the phone, face down */}
      <rect x="132" y="96" width="22" height="11" rx="2" fill={theme.bgDeep} stroke={accent} strokeWidth="1.3" opacity=".8" />
      {/* one window, curtains shut, daylight outside */}
      <rect x="146" y="16" width="34" height="34" rx="3" fill={theme.ink} stroke={theme.edge} strokeWidth="1.6" />
      <path d="M146 16 L163 16 L163 50 L146 50 Z M180 16 L163 16 L163 50 L180 50 Z" fill={theme.ink2} opacity=".85" />
      <circle cx="163" cy="33" r="3" fill={accent} opacity=".18" />
      <text x="86" y="34" textAnchor="middle" fontSize="8" fontWeight="800" fill={theme.sceneText} letterSpacing="2.2">SIGNED OFF</text>
      <text x="86" y="47" textAnchor="middle" fontSize="15" fontWeight="900" fill={accent}>{moment.months} months</text>
    </svg>);
  }
  // The money walked. An empty stage, a light left on, and the set half struck.
  if (id === 'shutdown') {
    return (<svg viewBox="0 0 200 120" style={{ width: '100%', maxWidth: 300, display: 'block', margin: '0 auto' }}>
      <path d="M14 110 L186 110" stroke={theme.edge} strokeWidth="3" strokeLinecap="round" />
      <rect x="26" y="24" width="148" height="86" rx="4" fill="#1f1942" stroke={theme.edge} strokeWidth="2" />
      <g opacity=".35">
        <path d="M44 110 L44 46 L60 38 L60 110 Z" fill={theme.ink2} stroke={theme.edge} strokeWidth="1.4" />
        <path d="M140 110 L140 52 L156 44 L156 110 Z" fill={theme.ink2} stroke={theme.edge} strokeWidth="1.4" />
      </g>
      <g transform="translate(100 30)">
        <path d="M-9 0 L9 0 L6 13 L-6 13 Z" fill={theme.ink2} stroke={accent} strokeWidth="1.6" />
        <path d="M0 -10 L0 0" stroke={theme.edge} strokeWidth="1.6" />
        <path d="M-14 24 A16 16 0 0 1 14 24 Z" fill={accent} opacity=".13" />
        <circle cx="0" cy="12" r="3" fill={accent} opacity=".7" />
      </g>
      {/* a clapperboard face down on the floor — the shot nobody called */}
      <g transform="translate(84 92) rotate(-9)">
        <rect x="0" y="0" width="34" height="20" rx="2" fill={theme.ink} stroke={theme.edge} strokeWidth="1.5" />
        <path d="M0 6 L34 6" stroke={theme.edge} strokeWidth="1.2" />
        <path d="M6 0 L3 6 M14 0 L11 6 M22 0 L19 6 M30 0 L27 6" stroke={theme.edge} strokeWidth="1.2" />
      </g>
      <g opacity=".55">
        <rect x="34" y="76" width="16" height="34" rx="2" fill={theme.ink} stroke={theme.edge} strokeWidth="1.3" />
        <rect x="150" y="82" width="16" height="28" rx="2" fill={theme.ink} stroke={theme.edge} strokeWidth="1.3" />
      </g>
      <text x="100" y="66" textAnchor="middle" fontSize="8" fontWeight="800" fill={theme.sceneText} letterSpacing="2.4">
        {moment.frozen ? 'ON HOLD' : 'STRUCK'}
      </text>
    </svg>);
  }
  if (id === 'inheritance') {
    return (<svg viewBox="0 0 200 120" style={{ width: '100%', maxWidth: 300, display: 'block', margin: '0 auto' }}>
      <rect x="46" y="44" width="108" height="66" rx="4" fill="#2b2450" stroke={theme.edge} strokeWidth="2" />
      <path d="M40 46 L100 14 L160 46 Z" fill={theme.ink2} stroke={theme.edge} strokeWidth="2" />
      <rect x="88" y="76" width="24" height="34" rx="2" fill={theme.bgDeep} stroke={theme.edge} strokeWidth="1.5" />
      <circle cx="106" cy="94" r="1.8" fill={theme.gold} />
      <rect x="58" y="58" width="20" height="18" rx="2" fill={theme.gold} opacity=".22" stroke={theme.edge} strokeWidth="1.2" />
      <rect x="122" y="58" width="20" height="18" rx="2" fill={theme.gold} opacity=".22" stroke={theme.edge} strokeWidth="1.2" />
      <g transform="translate(150 26)">
        <circle cx="0" cy="0" r="7" fill="none" stroke={theme.gold} strokeWidth="2.4" />
        <path d="M0 7 L0 22 M0 14 L6 14 M0 18 L5 18" stroke={theme.gold} strokeWidth="2.4" strokeLinecap="round" />
      </g>
    </svg>);
  }
  // evicted / street
  return (<svg viewBox="0 0 200 120" style={{ width: '100%', maxWidth: 300, display: 'block', margin: '0 auto' }}>
    <path d="M16 110 L184 110" stroke={theme.edge} strokeWidth="3" strokeLinecap="round" />
    <g opacity=".55">
      <rect x="18" y="30" width="52" height="80" rx="3" fill={theme.ink} stroke={theme.edge} strokeWidth="2" />
      <rect x="28" y="42" width="14" height="14" fill={theme.ink2} /><rect x="48" y="42" width="14" height="14" fill={theme.ink2} />
      <rect x="28" y="64" width="14" height="14" fill={theme.ink2} /><rect x="48" y="64" width="14" height="14" fill={theme.ink2} />
      <rect x="36" y="88" width="18" height="22" rx="2" fill="#191536" stroke={theme.edge} strokeWidth="1.5" />
      <circle cx="50" cy="99" r="2" fill={theme.bad} />
    </g>
    <g transform="translate(150 22)">
      <path d="M0 0 L0 88" stroke={theme.edge} strokeWidth="3" strokeLinecap="round" />
      <circle cx="0" cy="0" r="6" fill={theme.gold} opacity=".9" />
      <path d="M-26 0 A26 26 0 0 1 26 0 Z" fill={theme.gold} opacity=".1" />
    </g>
    <g transform="translate(88 46) scale(0.62)">
      <Avatar look={look} size={100} />
    </g>
    <rect x="112" y="94" width="22" height="16" rx="2" fill={theme.edge} stroke={theme.edge} strokeWidth="1.5" />
    <path d="M119 94 L119 90 L127 90 L127 94" stroke={theme.edge} strokeWidth="1.5" fill="none" />
  </svg>);
}

// ── opening night ─────────────────────────────────────────────────────────────
// The film, not a cinema: the poster is the thing you see first, then what kind of picture it
// is, who you played and who made it with you, and what is really known tonight
// (career/release.js premiereCard — every line there is a real input to the money, and there is
// no money). A save from before the card exists has no `card` and gets the old night.
// The light behind the poster leans toward the genre, a little, never a rainbow.
const GENRE_TINT = { Comedy: '#e3a447', Romance: '#e07a9a', Drama: '#c98a5a', Musical: '#d77ad6',
  Thriller: '#6f7bd9', Crime: '#7d86c9', Horror: '#c4314b', 'Sci-Fi': '#4fc3d9' };
function PremiereHero({ moment, accent }) {
  const c = moment.card;
  const tint = GENRE_TINT[moment.genre] || accent;
  const kind = [c.type, c.genre, c.role].filter(Boolean).join(' · ');
  // The poster beside the credits, not above them (Maxi/ChatGPT, 23 Oct: on a phone the night was
  // a tall picture, the title again, and a scroll to reach the one button).
  return (<div>
    <div style={{ position: 'relative', display: 'flex', gap: 14, alignItems: 'center', textAlign: 'left', margin: '-4px -6px 12px', padding: 10, borderRadius: 14, overflow: 'hidden',
      background: `radial-gradient(ellipse at 22% 50%, ${tint}55, ${tint}10 55%, transparent 80%)` }}>
      {/* Searchlights and a carpet for a night that has them. Television goes out on a screen in
          a kitchen ("no carpet, no room"), so it gets the glow and nothing else. */}
      {!moment.tv && <svg viewBox="0 0 200 120" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: .16 }}>
        <path d="M4 120 L30 0 L42 0 Z" fill={theme.gold} /><path d="M198 120 L180 0 L170 0 Z" fill={theme.gold} />
      </svg>}
      {!moment.tv && <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 18, background: 'linear-gradient(180deg, transparent, #8a345955)' }} />}
      <div style={{ position: 'relative', flex: 'none', boxShadow: `0 0 28px -6px ${tint}` }}>
        <Poster title={moment.title} type={c.type} genre={moment.genre} director={c.director} scale={moment.scale}
          season={c.season} art={c.posterArt} tall size={96} />
      </div>
      <div style={{ position: 'relative', minWidth: 0 }}>
        <div style={{ fontFamily: FONT_DISPLAY, fontSize: 22, fontWeight: 700, lineHeight: 1.15, marginBottom: 5, overflowWrap: 'anywhere' }}>{moment.title}</div>
        {kind && <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: '.08em', textTransform: 'uppercase', color: tint, marginBottom: 6 }}>{kind}</div>}
        {/* A festival night has a result, and the old marquee said it (LAURELS, SOLD, UNSOLD). */}
        {moment.festival && moment.verdict && <div style={{ display: 'inline-block', fontSize: 10.5, fontWeight: 900, letterSpacing: '.12em', textTransform: 'uppercase', margin: '0 0 6px', padding: '3px 9px', borderRadius: 20,
          color: moment.result === 'unsold' ? theme.bad : theme.gold, border: `1px solid ${moment.result === 'unsold' ? theme.bad : theme.gold}66` }}>
          {moment.result === 'prize' ? '🏆 ' : ''}{moment.verdict}</div>}
        <div style={{ fontSize: 12.5, color: theme.muted, lineHeight: 1.5 }}>
          {c.you && c.character && <div><span style={{ color: theme.text, fontWeight: 700 }}>{c.you}</span> as <span style={{ color: theme.text, fontWeight: 700 }}>{c.character}</span></div>}
          {c.with && <div>with <span style={{ color: c.withIcon ? theme.gold : theme.text, fontWeight: 700 }}>{c.with}</span></div>}
          {c.director && <div>Directed by <span style={{ color: theme.text, fontWeight: 700 }}>{c.director}</span></div>}
        </div>
      </div>
    </div>
    {c.sequel && <div style={{ fontSize: 12, lineHeight: 1.5, margin: '0 0 10px', padding: '8px 11px', borderRadius: 9, background: theme.panel2, border: `1px solid ${theme.gold}44`, color: theme.gold, textAlign: 'left' }}>{c.sequel}</div>}
    {c.tonight.length > 0 && <div style={{ textAlign: 'left', margin: '0 0 12px', padding: '9px 12px', borderRadius: 10, background: theme.panel2, border: `1px solid ${theme.line}` }}>
      <div style={{ fontSize: 9.5, fontWeight: 900, letterSpacing: '.14em', textTransform: 'uppercase', color: theme.muted, marginBottom: 5 }}>Tonight</div>
      {c.tonight.map((l) => <div key={l.k} style={{ fontSize: 12, lineHeight: 1.45, color: theme.text, padding: '2px 0 2px 11px', position: 'relative' }}>
        <span style={{ position: 'absolute', left: 0, top: 8, width: 4, height: 4, borderRadius: 2, background: tint }} />{l.t}</div>)}
    </div>}
  </div>);
}

const CTA = { premiere: 'See what tomorrow brings', shutdown: 'Go home', nomination: 'Let it sink in', ceremony: 'Take the night', yearbook: 'Close the paper', contract: 'Read it',
  burnout: 'Sleep', depression: 'Close the curtains', lifted: 'Open them', sets: 'Good to know',
  checkpoint: 'Keep going', rehab: 'Walk out' };
function headFor(m) {
  if (m.id === 'checkpoint') return m.kind === 'good' ? 'A better month' : 'The same as before';
  if (m.id === 'rehab') return 'You came back';
  if (m.id === 'depression') return 'Four times';
  if (m.id === 'lifted') return 'After a long time';
  if (m.id === 'burnout') return 'You could not get up';
  if (m.id === 'premiere') return m.festival ? `In competition · ${m.festival}` : m.tv ? (m.tv === 'streaming' ? 'The drop' : m.tv === 'soap' ? 'Seven o\'clock' : m.tv === 'prestige' ? 'Midnight' : 'On air') : 'Opening night';
  // The night it opens and the night everybody has decided are two different moments now.
  if (m.id === 'verdict') return m.tv === 'streaming' ? 'Four weeks in' : m.tv ? 'The season is over' : 'The run is over';
  if (m.id === 'booked') return 'They rang back';
  if (m.id === 'sets') return 'They trust you to turn up';
  if (m.id === 'shutdown') return m.frozen ? 'The shoot has stopped' : 'The project is dead';
  if (m.id === 'billion') return m.letter ? 'The studio has written' : m.first ? 'A thousand million euros' : `Billion number ${m.nth}`;
  // Which award: the moment says (career/awards.js tracks) — the Askers, or the series award.
  if (m.id === 'nomination') return `The ${m.award || 'Askers'}`;
  if (m.id === 'yearbook') return 'The year in film';
  if (m.id === 'contract') return m.walked ? 'They walked' : 'The paper came back';
  if (m.id === 'ceremony') return m.quiet ? `The ${m.award || 'Askers'} went to` : `And the ${(m.award || 'Askers').replace(/s$/, '')} goes to`;
  return m.kind === 'good' ? 'Something came to you' : 'This is happening';
}

export function BigMoment({ moment, look, filmography, actor, onClose }) {
  const good = moment.kind === 'good';
  const theatrical = moment.id === 'verdict' && !moment.tv && !moment.streaming;
  useEffect(() => {
    // Opening night is cameras and a room, whatever the film turns out to be — nobody
    // knows anything yet, so it cannot be a fanfare or a flop. The verdict is where the
    // sound takes a side.
    const cue = moment.id === 'premiere' ? (moment.festival ? (moment.result === 'prize' ? 'fanfare' : moment.result === 'unsold' ? 'flop' : 'applause') : moment.tv ? 'tv' : 'camera')
      : moment.id === 'verdict' ? (good ? 'fanfare' : 'flop')
      : moment.id === 'nomination' ? 'nominated'
      : moment.id === 'ceremony' ? (good && !moment.quiet ? 'asker' : 'applause')
      : moment.id === 'yearbook' ? 'good'
      : moment.id === 'nominations' ? (moment.count ? 'nominated' : 'tv')
      : moment.id === 'contract' ? (moment.walked ? 'flop' : 'offer')
      : moment.id === 'booked' ? 'offer'
      : moment.id === 'shutdown' ? 'flop'
      : moment.id === 'burnout' || moment.id === 'depression' ? 'ill'
      : moment.id === 'lifted' || moment.id === 'rehab' || moment.id === 'sets' ? 'levelup'
      : good ? 'good' : 'bad';
    play(cue);
    // A premiere is a carpet: the shutters keep going after the first one.
    if (moment.id === 'premiere' && !moment.tv && !moment.festival) { play('camera', 0.42); play('camera', 0.78); play('applause', 0.5); }
    // And the picture sounds like the picture it is — strings for a drama, a stab for a
    // horror, the big low fanfare for a tentpole. Maxi: "different sounds by genre."
    if (moment.id === 'premiere' || moment.id === 'verdict') playGenre(moment.genre, moment.scale, moment.id === 'premiere' ? 0.95 : 0.5);
    if (moment.id === 'premiere' && moment.festival && moment.result === 'prize') { play('applause', 0.6); play('camera', 1.0); }
  }, [moment.id]);
  const accent = good ? theme.gold : theme.bad;
  // This renders OUTSIDE the app shell, so it has to state its own text colour and font —
  // otherwise the title comes out near-black on a near-black panel.
  return (<div style={{ position: 'fixed', inset: 0, background: `${theme.bgDeep || '#080514'}f0`, backdropFilter: 'blur(6px)', WebkitBackdropFilter: 'blur(6px)',
    // A reviews page or a year's lists can be taller than a phone. The card scrolls inside the
    // overlay and centres only when it fits — `alignItems: center` clipped the top off.
    zIndex: 60, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: 16, overflowY: 'auto',
    color: theme.text, fontFamily: FONT }}>
    <div className="fof-pop" style={{ maxWidth: 380, width: '100%', margin: 'auto',
      background: `linear-gradient(180deg, ${theme.panel2}, ${theme.panel})`,
      border: `1px solid ${accent}55`, boxShadow: `0 0 70px -18px ${accent}, 0 30px 60px -30px #000`,
      borderRadius: 20, padding: '22px 20px 18px', textAlign: 'center' }}>
      <div style={{ fontSize: 11, fontWeight: 900, letterSpacing: '.18em', textTransform: 'uppercase', color: accent, marginBottom: 14 }}>
        {headFor(moment)}
      </div>
      {theatrical ? <FilmVerdict key={moment.title} moment={moment} filmography={filmography} actor={actor}>
        {moment.reviews && <Reviews page={moment.reviews} accent={accent} averageLabel="Review average" />}
      </FilmVerdict> : moment.id === 'premiere' && moment.card ? <PremiereHero moment={moment} accent={accent} /> : (<>
        <Scene id={moment.id} look={look} accent={accent} moment={moment} />
        <div style={{ fontFamily: FONT_DISPLAY, fontSize: 25, fontWeight: 700, lineHeight: 1.15, margin: '16px 0 10px' }}>{moment.title}</div>
      </>)}
      {/* Opening night has no numbers on it any more — that is the whole point of splitting
          it from the verdict — so this must not assume they are there. It crashed the modal
          outright the first time a film opened. See systems/career/release.js. */}
      {/* The column and the room saw different films. career/release.js splitLine */}
      {!theatrical && moment.id === 'verdict' && moment.split && (<div style={{ fontSize: 12, lineHeight: 1.5, margin: '0 0 8px', padding: '8px 11px', borderRadius: 9, background: theme.panel2, border: `1px solid ${theme.gold}44`, color: theme.gold }}>{moment.streaming ? '📱' : '🎟'} {moment.split}</div>)}
      {/* The first night and the last one. A season is two numbers, and the gap between
          them is the season itself. career/chapter.js retentionLine */}
      {moment.id === 'verdict' && moment.retention && (<div style={{ fontSize: 12, lineHeight: 1.5, margin: '0 0 8px', padding: '8px 11px', borderRadius: 9, background: theme.panel2, border: `1px solid ${theme.line}`, color: theme.text }}>📈 {moment.retention}</div>)}
      {moment.id === 'verdict' && moment.network && (<div style={{ fontSize: 12, lineHeight: 1.5, margin: '0 0 12px', padding: '8px 11px', borderRadius: 9, background: theme.panel2, border: `1px solid ${moment.renewal === 'renewed' ? theme.good : moment.renewal === 'capped' || moment.renewal === 'ended' || !moment.renewal ? theme.line : theme.bad}55`, color: moment.renewal === 'renewed' ? theme.good : moment.renewal === 'capped' || moment.renewal === 'ended' || !moment.renewal ? theme.muted : theme.bad }}>{moment.streaming ? '📱' : '📺'} {moment.network}</div>)}
      {moment.id === 'premiere' && moment.tv && moment.episodes > 0 && (<div style={{ fontSize: 11.5, color: theme.muted, marginBottom: 10 }}>{moment.episodes} episodes · {moment.verdict}</div>)}
      {/* A platform's verdict is its own three numbers, not a box office (career/streaming.js). */}
      {moment.id === 'verdict' && moment.streaming && (
        <div style={{ display: 'flex', gap: 8, margin: '0 0 12px' }}>
          <Figure label="Score" value={`${moment.score}/10`} accent={accent} />
          {/* A film's life is front-loaded: week one against the four weeks says how it travelled. */}
          {moment.streaming.week1 && <Figure label="Week one" value={moment.streaming.week1} accent={accent} />}
          <Figure label={moment.streaming.week1 ? 'Started, 28 days' : 'Views, 28 days'} value={moment.streaming.views} accent={accent} />
          <Figure label="Finished it" value={moment.streaming.completion} accent={accent} />
          <Figure label="For the platform" value={moment.streaming.outcome} accent={accent} />
        </div>
      )}
      {!theatrical && (moment.id === 'premiere' || moment.id === 'verdict') && moment.score != null && moment.money && !moment.streaming && (
        <div style={{ display: 'flex', gap: 8, margin: '0 0 12px' }}>
          <Figure label="Score" value={`${moment.score}/10`} accent={accent} />
          <Figure label={String(moment.money).includes('watching') ? 'Audience' : 'Box office'}
            value={String(moment.money).replace(' at the box office', '').replace(' watching', '')} accent={accent} />
        </div>
      )}
      {!theatrical && moment.id === 'verdict' && moment.reviews && <Reviews page={moment.reviews} accent={accent} />}
      {moment.id === 'yearbook' && moment.sections && (
        <div style={{ margin: '0 0 12px', textAlign: 'left' }}>
          {moment.sections.map((sec, si) => (<div key={si} style={{ marginBottom: 10 }}>
            <div style={{ fontSize: 10, fontWeight: 900, letterSpacing: '.12em', textTransform: 'uppercase', color: theme.muted, marginBottom: 5 }}>{sec.head}</div>
            {sec.rows.map((r) => (<div key={r.n} style={{ display: 'flex', alignItems: 'baseline', gap: 8, fontSize: 12, padding: '4px 8px', borderRadius: 7,
              background: r.you ? `${accent}22` : 'transparent', border: `1px solid ${r.you ? accent + '66' : 'transparent'}`, color: r.you ? theme.text : theme.muted }}>
              <span style={{ width: 22, fontWeight: 900, color: r.you ? accent : theme.muted }}>#{r.n}</span>
              <span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontWeight: r.you ? 800 : 600 }}>{r.a}<span style={{ fontWeight: 500, opacity: .8 }}> · {r.b}</span></span>
              <span style={{ fontWeight: 800, color: r.you ? accent : theme.muted, whiteSpace: 'nowrap' }}>{r.c}</span>
            </div>))}
          </div>))}
        </div>
      )}
      {moment.id === 'contract' && moment.lines && (
        <div style={{ margin: '0 0 12px', textAlign: 'left' }}>
          {moment.lines.map((l, i) => (<div key={i} style={{ fontSize: 12, padding: '6px 10px', borderRadius: 8, background: theme.panel2, border: `1px solid ${theme.line}`, marginBottom: 5, color: / — no$/.test(l) ? theme.bad : / — agreed$/.test(l) ? theme.good : theme.gold }}>{l}</div>))}
        </div>
      )}
      {/* The September lists: five names a category, yours marked. Maxi asked to see
          whether his film and his name were in them — see systems/career/awards.js. */}
      {moment.id === 'nominations' && moment.lists && (
        <div style={{ margin: '0 0 12px', textAlign: 'left' }}>
          {moment.lists.map((r, i) => (
            <div key={i} style={{ marginBottom: 10 }}>
              <div style={{ fontSize: 10.5, fontWeight: 900, letterSpacing: '.09em', textTransform: 'uppercase', color: r.youIn ? theme.gold : theme.muted, marginBottom: 4 }}>{r.label}</div>
              {r.names.map((n, k) => (
                <div key={k} style={{ fontSize: 12, padding: '4px 9px', borderRadius: 7, marginBottom: 3, lineHeight: 1.4,
                  background: n.you ? 'rgba(255,209,102,.14)' : 'transparent',
                  border: `1px solid ${n.you ? 'rgba(255,209,102,.45)' : 'transparent'}`,
                  color: n.you ? theme.gold : theme.muted, fontWeight: n.you ? 800 : 600 }}>
                  {n.you ? '★ ' : ''}{n.name}{n.work ? <span style={{ opacity: .75 }}> — {n.work}</span> : null}
                </div>))}
            </div>))}
        </div>
      )}
      {(moment.id === 'nomination' || moment.id === 'ceremony') && moment.lines && (
        <div style={{ margin: '0 0 12px', textAlign: 'left' }}>
          {moment.lines.map((l, i) => (
            <div key={i} style={{ fontSize: 11.5, color: theme.muted, padding: '6px 10px', borderRadius: 8,
              background: theme.panel2, border: `1px solid ${theme.line}`, marginBottom: 5, whiteSpace: 'pre-line', lineHeight: 1.5 }}>{l}</div>
          ))}
        </div>
      )}
      {moment.id === 'shutdown' && (
        <div style={{ display: 'flex', gap: 8, margin: '0 0 12px' }}>
          <Figure label="Kept" value={`€${Math.round(moment.paid || 0).toLocaleString()}`} accent={accent} />
          <Figure label={moment.frozen ? 'Still to shoot' : 'Months gone'} value={`${moment.months} mo`} accent={accent} />
        </div>
      )}
      {!theatrical && <div style={{ fontSize: 13.5, color: theme.muted, lineHeight: 1.6, marginBottom: 20, whiteSpace: 'pre-line' }}>{moment.body}</div>}
      <button onClick={onClose} style={{ width: '100%', border: 'none', borderRadius: 12, padding: '13px', fontSize: 14, fontWeight: 800, cursor: 'pointer',
        background: `linear-gradient(160deg,${theme.accent},${theme.accent2})`, color: theme.warm ? '#1a1206' : '#fff' }}>
        {theatrical ? 'Continue' : moment.id === 'premiere' && moment.tv ? 'Switch it off' : moment.id === 'premiere' && moment.festival ? (moment.result === 'unsold' ? 'Fly home' : 'Take the call') : CTA[moment.id] || (good ? 'Take it in' : 'Face it')}
      </button>
    </div>
  </div>);
}

// The review page: a grade, what the audience thought, what the critics did, and the
// quotes with their stars. Built by systems/world/critics.js from what the film was.
export function Reviews({ page, accent, compact, averageLabel = 'Critics' }) {
  if (!page) return null;
  const star = (n) => '★'.repeat(n) + '☆'.repeat(5 - n);
  return (<div style={{ textAlign: 'left', margin: compact ? '6px 0 0' : '0 0 12px' }}>
    {!compact && <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
      <Figure label="Kinomark" value={page.grade} accent={accent} />
      <Figure label="Audience" value={page.audience.toFixed(1)} accent={theme.good} />
      {/* In stars, because that is what it is: the named critics below, averaged (critics.js). */}
      <Figure label={averageLabel} value={criticStars(page.critics)} note={`of 5 · ${page.reviews.length} reviews`} accent={theme.gold} />
    </div>}
    {page.reviews.map((r, i) => (<div key={i} style={{ padding: '7px 0', borderTop: `1px solid ${theme.line}` }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
        <span style={{ fontSize: 10.5, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '.06em', color: accent }}>{r.critic}, <span style={{ color: theme.muted }}>{r.outlet}</span></span>
        <span style={{ fontSize: 11, color: theme.gold, whiteSpace: 'nowrap', letterSpacing: '.05em' }}>{star(r.stars)}</span>
      </div>
      <div style={{ fontSize: 12, color: theme.text, lineHeight: 1.5, marginTop: 3 }}>{r.text}</div>
    </div>))}
  </div>);
}

function Figure({ label, value, accent, note }) {
  return (<div style={{ flex: 1, background: theme.panel2, border: `1px solid ${theme.line}`, borderRadius: 12, padding: '9px 6px' }}>
    <div style={{ fontSize: 9, fontWeight: 800, letterSpacing: '.12em', textTransform: 'uppercase', color: theme.muted }}>{label}</div>
    <div style={{ fontSize: 16, fontWeight: 900, color: accent, marginTop: 2 }}>{value}</div>
    {note && <div style={{ fontSize: 9.5, color: theme.muted, marginTop: 1 }}>{note}</div>}
  </div>);
}
