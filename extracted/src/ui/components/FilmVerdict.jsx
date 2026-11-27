import { FONT_DISPLAY } from '../chrome.js';
import { money } from '../helpers.js';
import { theme } from '../theme.js';
import { Poster } from './Poster.jsx';
import { filmVerdictView } from './film-verdict.js';

const cash = amount => amount < 1e3 ? '\u20ac' + Math.round(amount)
  : amount >= 1e6 && amount < 1e9 ? '\u20ac' + Number((amount / 1e6).toFixed(1)) + 'm' : money(amount);
const signed = n => n > 0 ? '+' + n : '\u2212' + Math.abs(n);

export function FilmVerdict({ moment, filmography, actor, children }) {
  const view = filmVerdictView(moment, filmography, actor);
  const { credit, quote, difference, gross, target } = view;
  const resultTone = { smash: theme.gold, profitable: theme.good, bomb: theme.bad }[view.verdict] || theme.muted;
  const careerColor = { gold: theme.gold, good: theme.good, bad: theme.bad, flat: theme.text };
  const heading = { color: theme.muted, fontSize: 11, fontWeight: 800, textTransform: 'uppercase' };
  const section = { borderTop: `1px solid ${theme.line}`, padding: '11px 0' };
  const finances = [['Production budget', view.budget], ['Release campaign', view.campaign]].filter(([, amount]) => amount != null);
  const moneyDetails = finances.length > 0 || gross != null;
  const amountCaption = difference == null || difference === 0 ? null
    : `${cash(Math.abs(difference))} ${difference < 0 ? 'below' : 'above'} target`;
  return <section data-film-verdict="" style={{ textAlign: 'left', marginBottom: 13 }}>
    <div style={{ display: 'grid', gridTemplateColumns: 'auto minmax(0, 1fr)', gap: 13, alignItems: 'center', paddingBottom: 13 }}>
      <Poster title={moment.title} genre={moment.genre || credit?.genre} scale={moment.scale || credit?.scale}
        type={credit?.type} director={credit?.director} art={view.art} size={80} tall />
      <div style={{ minWidth: 0, overflowWrap: 'anywhere' }}>
        <h2 style={{ fontFamily: FONT_DISPLAY, fontSize: 23, lineHeight: 1.1, fontWeight: 700, margin: 0 }}>{moment.title}</h2>
        {view.score != null && <p style={{ margin: '7px 0 0', fontSize: 12, color: theme.muted }}>
          {view.reception} <span style={{ color: theme.text, whiteSpace: 'nowrap' }}>&middot; Film score {view.score.toFixed(1)}/10</span>
        </p>}
        {view.result && <p style={{ margin: '4px 0 0', color: resultTone, fontWeight: 800, fontSize: 13 }}>
          Box-office verdict: {view.result}
        </p>}
      </div>
    </div>

    {(view.impact.length > 0 || view.career) && <div style={section}>
      <div style={heading}>Your career</div>
      {view.career && <div style={{ marginTop: 4, fontSize: 14, fontWeight: 750,
        color: careerColor[view.career.tone] || theme.text }}>{view.career.label}</div>}
      {view.impact.length > 0 && <div style={{ display: 'flex', gap: '5px 15px', flexWrap: 'wrap', marginTop: 4, color: theme.muted }}>
          {view.impact.map(([label, n]) => <span key={label} style={{ fontSize: 12, whiteSpace: 'nowrap' }}>
            {label} <strong style={{ color: !view.career || view.career.tone === 'flat' ? theme.muted : n > 0 ? theme.good : theme.bad }}>{signed(n)}</strong>
          </span>)}
      </div>}
    </div>}

    {gross != null && <div style={section}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
        <span style={heading}>Ticket sales</span>
        {view.weeks != null && <span style={{ color: theme.muted, fontSize: 11 }}>{view.weeks} {view.weeks === 1 ? 'week' : 'weeks'} in cinemas</span>}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8, flexWrap: 'wrap', margin: '4px 0' }}>
        <strong style={{ color: theme.text, fontSize: 18 }}>{cash(gross)}</strong>
        {target != null && <span style={{ fontSize: 12, color: theme.muted }}>{cash(target)} to break even</span>}
      </div>
      {target != null && <>
        <div aria-hidden="true" style={{ height: 5, borderRadius: 2, background: theme.edge, overflow: 'hidden' }}>
          <div style={{ width: Math.min(100, gross / target * 100) + '%', height: '100%', background: theme.accent }} />
        </div>
        {amountCaption && <p style={{ margin: '6px 0 0', fontSize: 12, lineHeight: 1.3, color: resultTone }}>{amountCaption}</p>}
      </>}
    </div>}

    {quote && <figure style={{ ...section, margin: 0 }}>
      <blockquote style={{ margin: 0, paddingLeft: 10, borderLeft: `2px solid ${theme.accent}`,
        fontFamily: FONT_DISPLAY, fontSize: 15, lineHeight: 1.35 }}>&ldquo;{quote.text}&rdquo;</blockquote>
      <figcaption style={{ paddingLeft: 12, marginTop: 5, fontSize: 11, color: theme.muted }}>
        {[quote.critic, quote.outlet].filter(Boolean).join(' · ')}
      </figcaption>
    </figure>}
    {moment.split && <p style={{ ...section, margin: 0, fontSize: 12, lineHeight: 1.4, color: theme.muted }}>{moment.split}</p>}

    {(moneyDetails || children) && <details style={{ borderTop: `1px solid ${theme.line}` }}>
      <summary style={{ padding: '10px 0', cursor: 'pointer', fontSize: 12, fontWeight: 800, color: theme.accent }}>
        {children ? 'Full breakdown & reviews' : 'Box-office breakdown'}
      </summary>
      {moneyDetails && <div data-verdict-details="" style={{ marginBottom: 12, fontSize: 12, lineHeight: 1.4, color: theme.muted }}>
        {finances.map(([label, amount]) => <div key={label} style={{ display: 'flex', justifyContent: 'space-between', gap: 10, padding: '3px 0' }}>
          <span>{label}</span><strong style={{ color: theme.text }}>{cash(amount)}</strong>
        </div>)}
        {gross != null && <p style={{ margin: '6px 0 0' }}>
          Ticket sales are not studio profit.
          {target != null && <> The break-even target takes the release campaign and cinemas&rsquo; share into account.</>}
        </p>}
        {target != null && view.verdict === 'broke even' && <p style={{ margin: '4px 0 0' }}>
          The game counts a run close to the target as &ldquo;broke even&rdquo;.
        </p>}
      </div>}
      {children}
    </details>}
  </section>;
}
