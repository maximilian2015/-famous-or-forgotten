import { useState, useEffect, useRef } from 'react';
import { play } from '../sfx.js';
import { startRun, act, reachable, COLS, ROWS } from '../../systems/career/stuntfloor.js';

const raf = (cb) => (typeof requestAnimationFrame === 'function' ? requestAnimationFrame(cb) : setTimeout(() => cb(Date.now()), 16));
const unraf = (h) => (typeof cancelAnimationFrame === 'function' ? cancelAnimationFrame(h) : clearTimeout(h));
const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
const clock = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

const STYLES = `
.stunt-floor { box-sizing:border-box; width:100%; max-width:410px; margin:0 auto; padding:12px; position:relative; overflow:hidden; border:1px solid #3d5961; border-radius:3px; color:#e1ebeb; background:#10171b; box-shadow:0 18px 38px #0009; font:14px/1.4 "Segoe UI",Arial,sans-serif; }
.stunt-floor > * { position:relative; z-index:1; }
.sf-topline,.sf-hud,.sf-floor-title { display:flex; justify-content:space-between; align-items:center; gap:8px; }
.sf-topline,.sf-kicker,.sf-rec,.sf-hud,.sf-floor-title,.sf-status-title,.sf-footer { font-family:Consolas,"Courier New",monospace; font-weight:800; text-transform:uppercase; }
.sf-topline { color:#91a7ab; font-size:10px; line-height:1.2; }
.sf-kicker { color:#9ed5dc; }
.sf-genre { color:#b5c6c8; }
.sf-rec { display:inline-flex; align-items:center; gap:5px; color:#e1ebeb; }
.sf-rec i { width:7px; height:7px; display:block; border-radius:50%; background:#d8584c; box-shadow:0 0 8px #d8584c77; }
.sf-title { margin:9px 0 2px; font:700 22px/1.05 Georgia,"Times New Roman",serif; color:#f0f4f1; }
.sf-subtitle { color:#9bb0b4; font:700 10px/1.35 Consolas,"Courier New",monospace; text-transform:uppercase; }
.sf-hud { margin:13px 0 5px; color:#e1ebeb; font-size:11px; line-height:1.2; }
.sf-time { font-variant-numeric:tabular-nums; color:#a7dce1; }
.sf-clock { height:4px; margin-bottom:11px; overflow:hidden; border-radius:1px; background:#26353a; }
.sf-clock-fill { height:100%; border-radius:inherit; background:#9bcbd0; transition:width 120ms linear; }
.sf-clock-fill.is-low { background:#d8584c; }
.sf-floor-title { margin-bottom:6px; color:#e1ebeb; font-size:10px; }
.sf-floor-title small { color:#91a7ab; font-size:9px; }
.sf-floor { position:relative; padding:7px; border:1px solid #45636b; border-radius:1px; background:#0c1215; box-shadow:inset 0 0 0 1px #18262b; }
.sf-floor::before { content:""; position:absolute; top:-4px; left:50%; width:76px; height:8px; transform:translateX(-50%); background:#82b9c1; opacity:.78; }
.sf-grid { display:grid; grid-template-columns:repeat(6,minmax(44px,1fr)); gap:3px; }
.sf-cell { box-sizing:border-box; width:100%; min-width:44px; min-height:44px; aspect-ratio:1; position:relative; display:grid; place-items:center; overflow:hidden; padding:0; border:1px solid #39535a; border-radius:1px; color:#e1ebeb; background:#182429; font:800 12px/1 "Segoe UI",Arial,sans-serif; cursor:pointer; -webkit-tap-highlight-color:transparent; }
.sf-cell:hover:not(:disabled) { filter:brightness(1.12); }
.sf-cell:focus-visible,.sf-tool:focus-visible { outline:2px solid #b5e2e4; outline-offset:2px; z-index:2; }
.sf-cell.is-hidden { background:#182429; }
.sf-cell.is-open { border-color:#bad2d3; color:#172428; background:#afc8ca; }
.sf-cell.is-start { border-color:#83bac2; background:#203238; color:#b4e1e2; }
.sf-cell.is-mat { border-color:#b4d5d6; color:#172428; background:#b4cfd0; }
.sf-mat-stripes { position:absolute; inset:6px 4px; opacity:.64; background:repeating-linear-gradient(135deg,#e2eded 0 4px,#6f8e95 4px 8px); }
.sf-mat-label,.sf-start-mark { position:relative; z-index:1; font-family:Consolas,"Courier New",monospace; font-weight:900; }
.sf-mat-label { font-size:9px; }
.sf-start-mark { font-size:19px; }
.sf-number { position:relative; z-index:1; min-width:25px; padding:3px 5px 2px; color:#102024; background:#e0ebea; text-align:center; font-size:18px; line-height:1; font-weight:900; }
.sf-cell.is-chalk { border-color:#e18b78; color:#f1dfd8; background:#302729; }
.sf-chalk-mark { position:relative; z-index:1; width:22px; height:22px; }
.sf-chalk-mark line { stroke:#f1d9d3; stroke-width:3; stroke-linecap:round; }
.sf-cell.is-reach { border-style:dashed; border-color:#b5e2e4; box-shadow:inset 0 0 0 1px #b5e2e444; }
.sf-cell.is-reach::after { content:"›"; position:absolute; top:2px; right:4px; color:#b5e2e4; font:900 12px/1 Consolas,monospace; }
.sf-reach-label { position:relative; z-index:1; color:#c3e7e8; font:800 8px/1 Consolas,"Courier New",monospace; }
.sf-cell.is-rig { border-color:#cc776d; color:#f1e9e3; background:#39272a; }
.sf-cell.is-blown { border-color:#f4d8cd; color:#fff; background:#713a3d; box-shadow:inset 0 0 0 2px #db776d,0 0 12px #d86b6655; }
.sf-rig-glyph { position:relative; z-index:1; width:74%; height:74%; color:currentColor; }
.sf-status { display:grid; grid-template-columns:29px minmax(0,1fr); gap:9px; align-items:center; min-height:46px; margin-top:10px; padding-top:9px; border-top:1px solid #2c4147; }
.sf-status-mark { width:27px; height:27px; display:grid; place-items:center; border:1px solid #52737a; color:#a9d8dc; font:900 13px/1 Consolas,monospace; }
.sf-status-mark.is-danger { border-color:#c46e66; color:#e99385; }
.sf-status-title { color:#dce8e8; font-size:10px; line-height:1.2; }
.sf-status-copy { margin-top:3px; color:#a6b9bb; font-size:11px; line-height:1.35; overflow-wrap:anywhere; }
.sf-actions { display:grid; grid-template-columns:1fr 1fr; gap:7px; margin-top:10px; }
.sf-tool { min-width:0; min-height:46px; display:flex; align-items:center; justify-content:center; gap:7px; padding:7px 5px; border:1px solid #45636b; border-radius:2px; color:#acc0c2; background:#151f23; font:800 12px/1.15 "Segoe UI",Arial,sans-serif; cursor:pointer; }
.sf-tool svg { flex:none; width:16px; height:16px; }
.sf-tool.is-active { border-color:#b2d5d7; color:#122126; background:#b2d5d7; box-shadow:inset 0 -2px #82b9c1; }
.sf-tool:disabled { opacity:.48; cursor:default; }
.sf-tool.is-active:disabled { box-shadow:none; }
.sf-helper { margin:8px 2px 0; min-height:14px; color:#9fb4b7; text-align:center; font-size:10px; line-height:1.35; }
.sf-footer { margin:7px 2px 0; color:#91a7ab; font-size:9px; line-height:1.2; }
@media (max-width:360px) { .stunt-floor { padding:9px; } .sf-grid { gap:2px; } .sf-floor { padding:5px; } .sf-tool { gap:4px; font-size:11px; } }
@media (prefers-reduced-motion:reduce) { .stunt-floor *, .stunt-floor *::before, .stunt-floor *::after { scroll-behavior:auto!important; animation:none!important; transition:none!important; } }
`;

function RigGlyph({ kind }) {
  if (kind === 'cable') return <svg className="sf-rig-glyph" viewBox="0 0 40 40" aria-hidden="true"><path d="M4 29C10 5 18 35 24 12S34 12 36 5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /><circle cx="8" cy="18" r="2" fill="currentColor" /><circle cx="29" cy="13" r="2" fill="currentColor" /></svg>;
  if (kind === 'glass') return <svg className="sf-rig-glyph" viewBox="0 0 40 40" aria-hidden="true"><path d="m5 32 8-25 6 13 5-11 11 23-14-8-7 8z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /><path d="m13 7 2 13m9-11-3 15m14 8-12-8" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg>;
  return <svg className="sf-rig-glyph" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 4v32M4 20h32M9 9l22 22M31 9 9 31" fill="none" stroke="currentColor" strokeWidth="2" /><circle cx="20" cy="20" r="5" fill="none" stroke="currentColor" strokeWidth="2" /><circle cx="20" cy="20" r="1.5" fill="currentColor" /></svg>;
}

function ToolGlyph({ type }) {
  return type === 'step'
    ? <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h13m-5-5 5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
    : <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>;
}

export function StuntFloorScreen({ board, seconds, genre, onDone }) {
  const [run, setRun] = useState(() => startRun(board));
  const [mode, setMode] = useState('step');
  const [why, setWhy] = useState(null);
  const [left, setLeft] = useState(seconds * 1000);
  const [cut, setCut] = useState(false);
  // How long the take ran, read off the real clock when it ends. `left` is only as fresh as the
  // last frame, and a browser stops frames in a tab nobody is looking at.
  const [rolled, setRolled] = useState(null);
  const t0 = useRef(now());
  const log = useRef([]);
  const live = useRef(run);
  const ended = useRef(false);

  const end = (wait) => {
    if (ended.current) return;
    ended.current = true;
    setRolled(Math.min(seconds * 1000, now() - t0.current));
    setTimeout(() => onDone(log.current.slice()), wait);
  };

  useEffect(() => {
    let h = 0; let on = true;
    const tick = () => {
      if (!on || ended.current) return;
      const ms = seconds * 1000 - (now() - t0.current);
      setLeft(ms);
      if (ms <= 0) { setCut(true); play('bad'); end(900); return; }
      h = raf(tick);
    };
    h = raf(tick);
    return () => { on = false; unraf(h); };
  }, []);

  const tap = (i) => {
    if (ended.current) return;
    const action = { t: Math.round(now() - t0.current), type: mode, i };
    log.current.push(action);
    const result = act(board, live.current, action);
    if (!result.ok) { setWhy(result.why); play('denied'); return; }
    setWhy(null);
    live.current = result.run;
    setRun(result.run);
    if (result.run.over === 'landed') { play('good'); end(900); }
    else if (result.run.over === 'hurt') { play('bad'); end(1200); }
    else play('tap');
  };

  const over = run.over || (cut ? 'cut' : null);
  const stateOf = (i) => {
    if (i === board.landing) return 'mat';
    if (run.blown === i) return 'blown';
    if (run.open[i]) return i === board.start ? 'start' : 'open';
    // The rig map is the answer: read it only after the take has ended.
    if (over && board.rig[i]) return 'rig';
    return run.chalk[i] ? 'chalk' : 'hidden';
  };
  const pct = Math.max(0, Math.min(100, (left / (seconds * 1000)) * 100));
  const statusTitle = why ? 'ACTION REFUSED'
    : over === 'landed' ? 'ON THE MAT'
      : over === 'hurt' ? 'THE WRONG STEP'
        : over === 'cut' ? 'THE TAKE IS CUT'
          : mode === 'chalk' ? 'MARK A RIG' : 'READ THE TAPE';
  const line = why
    || (over === 'landed' ? 'On the mat. Cut — print it.'
      : over === 'hurt' ? 'You landed badly.'
        : over === 'cut' ? 'Out of time. They cut, and the double does the rest.'
          : mode === 'chalk' ? 'Tap a square to chalk a suspected rig. Tap a chalk mark again to erase it.'
            : 'Step onto a lit square. Only where the tape proves it clear.');
  const statusMark = over === 'hurt' || why ? '!' : over === 'landed' ? '+' : 'i';
  const rigName = (kind) => kind === 'glass' ? 'Breakaway glass' : kind === 'cable' ? 'Cable run' : 'Squib';

  return (<>
    <style>{STYLES}</style>
    <section className="stunt-floor" data-genre={genre || 'on-set'} aria-label="Doing it yourself stunt scene">
      <div className="sf-topline">
        <span><span className="sf-kicker">ON SET</span><span className="sf-genre"> / {genre || 'STUNT DAY'}</span></span>
        <span className="sf-rec"><i />{over ? 'CUT' : 'REC'}</span>
      </div>
      <h2 className="sf-title">Doing it yourself</h2>
      <div className="sf-subtitle">THE MAT IS AT THE FAR EDGE</div>

      <div className="sf-hud"><span>{over ? statusTitle : 'CAMERA ROLLING'}</span><span className="sf-time">{over ? `${clock(rolled ?? seconds * 1000 - left)} ROLLED` : `${clock(left)} LEFT`}</span></div>
      <div className="sf-clock" aria-hidden="true"><div className={`sf-clock-fill${pct <= 30 ? ' is-low' : ''}`} style={{ width: `${pct}%` }} /></div>

      <div className="sf-floor-title"><span>6 x 7 FLOOR</span><small>RIGS HIDDEN UNTIL CUT</small></div>
      <div className="sf-floor">
        <div className="sf-grid" role="grid" aria-label={`Stunt floor, ${COLS} columns by ${ROWS} rows`}>
          {Array.from({ length: COLS * ROWS }, (_, i) => {
            const state = stateOf(i);
            const reach = !over && !run.open[i] && !run.chalk[i] && reachable(run.open, i);
            const tape = run.tape[i];
            const knownRig = state === 'rig' || state === 'blown';
            const kind = knownRig ? board.kind[i] : null;
            let label = state === 'open' ? `Cleared floor. Tape ${tape}.`
              : state === 'start' ? 'Start mark.'
                : state === 'mat' ? 'Crash mat.'
                  : state === 'chalk' ? 'Chalk mark. Tap in chalk mode to erase it.'
                    : knownRig ? `${rigName(kind)} rig${state === 'blown' ? ', triggered' : ''}.`
                      : reach ? 'Reachable floor; safety not confirmed.' : 'Uncleared floor.';
            if (reach) label += ' Adjacent to cleared floor; a step may still hit a rig.';
            return (<button key={i} type="button" data-cell={i} data-state={state}
              data-reach={reach ? '1' : '0'}
              data-tape={run.open[i] && i !== board.landing ? run.tape[i] : undefined}
              data-sfx="none" aria-label={label} disabled={!!over} onClick={() => tap(i)}
              className={`sf-cell is-${state}${reach ? ' is-reach' : ''}`}>
              {state === 'mat' ? <><span className="sf-mat-stripes" /><span className="sf-mat-label">MAT</span></>
                : state === 'start' ? <span className="sf-start-mark">T</span>
                  : state === 'chalk' ? <svg className="sf-chalk-mark" viewBox="0 0 22 22" aria-hidden="true"><line x1="3" y1="3" x2="19" y2="19" /><line x1="19" y1="3" x2="3" y2="19" /></svg>
                    : state === 'rig' || state === 'blown' ? <RigGlyph kind={kind} />
                      : state === 'open' ? (tape > 0 ? <span className="sf-number">{tape}</span> : null)
                        : reach ? <span className="sf-reach-label">IN REACH</span> : null}
            </button>);
          })}
        </div>
      </div>

      <div className="sf-status" aria-live="polite">
        <div className={`sf-status-mark${over === 'hurt' || why ? ' is-danger' : ''}`}>{statusMark}</div>
        <div><div className="sf-status-title">{statusTitle}</div><div className="sf-status-copy">{line}</div></div>
      </div>

      <div className="sf-actions">
        {[['step', 'Step'], ['chalk', 'Chalk a rig']].map(([type, label]) => (
          <button key={type} type="button" aria-pressed={mode === type} disabled={!!over}
            onClick={() => { setMode(type); setWhy(null); }}
            className={`sf-tool${mode === type ? ' is-active' : ''}`}>
            <ToolGlyph type={type} /><span>{label}</span>
          </button>
        ))}
      </div>
      <div className="sf-helper">Dashed: reachable, not confirmed safe.</div>
      <div className="sf-footer">{over === 'hurt' ? 'THE FLOOR IS REVEALED AFTER THE TAKE' : over === 'landed' ? 'TAKE PRINTED / ROUTE CLEARED' : over === 'cut' ? 'THE CAMERA STOPS / THE DOUBLE TAKES OVER' : 'FOLLOW THE TAPE / STICK THE LANDING'}</div>
    </section>
  </>);
}
