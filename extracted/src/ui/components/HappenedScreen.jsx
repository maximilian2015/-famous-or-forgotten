import { dispatch } from '../../state/store.js';
import { resolveArc } from '../../systems/life/arcs.js';
import { theme } from '../theme.js';
import { FONT, FONT_DISPLAY } from '../chrome.js';

// Something that happened to you, with nothing to choose (systems/life/arcs.js `happened`).
// Maxi, 26 Nov, at the meme card: no buttons to weigh. What it came to is read off who you are
// now and said once, in words; the one button only goes back to the life.
export function HappenedScreen({ g }) {
  const a = g.pendingArc; const h = a.happened;
  return (<div style={{ maxWidth: 420, margin: '0 auto', minHeight: '100vh', boxSizing: 'border-box', color: theme.text, padding: '24px 16px 16px', display: 'flex', flexDirection: 'column', justifyContent: 'center', fontFamily: FONT }}>
    <div style={{ fontSize: 11, fontWeight: 900, letterSpacing: '.1em', textTransform: 'uppercase', color: theme.accent, marginBottom: 6 }}>Age {g.ageY}</div>
    <div style={{ fontFamily: FONT_DISPLAY, fontSize: 22, fontWeight: 700, lineHeight: 1.2, marginBottom: 8 }}>{a.speaker}</div>
    <div style={{ fontSize: 15, lineHeight: 1.6, marginBottom: 10 }}>{a.text}</div>
    <div style={{ fontSize: 15, lineHeight: 1.6, marginBottom: 16, color: theme.muted }}>{h.line}</div>
    <div style={{ border: `1px solid ${theme.line}`, borderRadius: 12, padding: '11px 13px', marginBottom: 12, background: theme.panel }}>
      <div style={{ fontSize: 11, fontWeight: 900, letterSpacing: '.08em', textTransform: 'uppercase', color: h.good ? theme.good : theme.bad, marginBottom: 6 }}>What came of it</div>
      {h.words.map((w, i) => (<div key={i} style={{ fontSize: 13.5, lineHeight: 1.5 }}>{w}</div>))}
    </div>
    <button onClick={() => dispatch(resolveArc, 0)} style={{ border: 'none', borderRadius: 12, padding: '13px 15px', fontSize: 15, fontWeight: 800, cursor: 'pointer', background: `linear-gradient(135deg,${theme.accent2},${theme.accent})`, color: '#fff', fontFamily: FONT }}>Back to it</button>
  </div>);
}
