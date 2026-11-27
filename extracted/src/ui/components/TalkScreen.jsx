import { dispatch } from '../../state/store.js';
import { resolveArc } from '../../systems/life/arcs.js';
import { theme } from '../theme.js';
import { FONT, FONT_DISPLAY } from '../chrome.js';

// A conversation instead of a menu (systems/life/talks.js). The director on one side, you on the
// other; under your lines nothing — what a line did is how they answer it. The numbers come at
// the end, once, as what the conversation came to.
const first = (n) => String(n || '').split(' ')[0];

export function TalkScreen({ g }) {
  const a = g.pendingArc; const k = a.talk;
  const p = g.production; const d = (p && p.crew && p.crew[0]) || { name: 'The director', bond: 0 };
  const bubble = (who) => ({
    maxWidth: '86%', padding: '10px 13px', borderRadius: 14, fontSize: 14.5, lineHeight: 1.5,
    alignSelf: who === 'you' ? 'flex-end' : 'flex-start',
    background: who === 'you' ? 'rgba(240,196,130,.13)' : theme.panel,
    border: `1px solid ${who === 'you' ? 'rgba(240,196,130,.28)' : theme.line}`,
    borderBottomRightRadius: who === 'you' ? 4 : 14, borderBottomLeftRadius: who === 'you' ? 14 : 4,
  });
  return (<div style={{ maxWidth: 420, margin: '0 auto', minHeight: '100vh', boxSizing: 'border-box', color: theme.text, padding: '24px 16px 16px', display: 'flex', flexDirection: 'column', justifyContent: 'center', fontFamily: FONT }}>
    <div style={{ fontSize: 11, fontWeight: 900, letterSpacing: '.1em', textTransform: 'uppercase', color: theme.accent, marginBottom: 6 }}>On set{p ? ` · ${p.title}` : ''}</div>
    <div style={{ fontFamily: FONT_DISPLAY, fontSize: 22, fontWeight: 700, lineHeight: 1.2, marginBottom: 8 }}>{a.speaker}</div>
    <div style={{ fontSize: 15, lineHeight: 1.6, marginBottom: 14 }}>{a.text}</div>
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
      <div style={{ width: 34, height: 34, borderRadius: '50%', background: theme.panel, border: `1px solid ${theme.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 14 }}>{first(d.name)[0]}</div>
      <div>
        <div style={{ fontSize: 13.5, fontWeight: 800 }}>{d.name}</div>
        <div style={{ fontSize: 11.5, color: theme.muted }}>Director · {k.trait} · trusts you {Math.round(d.bond || 0)}</div>
      </div>
    </div>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
      {k.lines.map((l, i) => (<div key={i} style={bubble(l.who)}>{l.t}</div>))}
    </div>
    {!k.done && (<>
      <div style={{ fontSize: 11.5, fontWeight: 900, letterSpacing: '.08em', textTransform: 'uppercase', color: theme.muted, marginBottom: 8 }}>You say</div>
      <div style={{ display: 'grid', gap: 8 }}>
        {k.options.map((o, i) => (<button key={o.id} className="fof-choice" onClick={() => dispatch(resolveArc, i)}
          style={{ textAlign: 'left', background: theme.panel, border: `1px solid ${theme.line}`, borderRadius: 12, padding: '12px 14px', cursor: 'pointer', color: theme.text, fontSize: 14.5, lineHeight: 1.45, fontFamily: FONT }}>
          “{o.t}”
        </button>))}
      </div>
    </>)}
    {k.done && (<>
      <div style={{ border: `1px solid ${theme.line}`, borderRadius: 12, padding: '11px 13px', marginBottom: 12, background: theme.panel }}>
        <div style={{ fontSize: 11, fontWeight: 900, letterSpacing: '.08em', textTransform: 'uppercase', color: k.done.good ? theme.good : theme.bad, marginBottom: 6 }}>How it went</div>
        {k.done.words.map((w, i) => (<div key={i} style={{ fontSize: 13.5, lineHeight: 1.5 }}>{w}</div>))}
      </div>
      <button onClick={() => dispatch(resolveArc, 0)} style={{ border: 'none', borderRadius: 12, padding: '13px 15px', fontSize: 15, fontWeight: 800, cursor: 'pointer', background: `linear-gradient(135deg,${theme.accent2},${theme.accent})`, color: '#fff', fontFamily: FONT }}>Back to work</button>
    </>)}
  </div>);
}
