import { hash, rng } from './poster-spec.js';
import { PrintPlate, PrintTitle, typePlate } from './PosterPrintPlates.jsx';

const stock = import.meta.glob('./poster-art/*.{webp,jpg}', {
  eager: true, import: 'default', query: '?inline',
});
const assets = Object.fromEntries(Object.entries(stock).map(([file, src]) =>
  [file.split('/').at(-1).replace(/\.(webp|jpg)$/, ''), src]));

export function Surface({ seed }) {
  const paper = hash(seed) % 2;
  return <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none',
    background: 'url("' + assets[paper ? 'paper' : 'grain'] + '") 50% 50%/cover',
    mixBlendMode: 'soft-light', opacity: paper ? .30 : .24 }} />;
}

function rgb(hsl) {
  const [h, sat, light] = hsl.match(/-?[\d.]+/g).map(Number);
  const s = sat / 100, l = light / 100;
  const a = s * Math.min(l, 1 - l);
  return [0, 8, 4].map(n => {
    const k = (n + h / 30 + 12) % 12;
    return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
  });
}
const mix = (a, b, t) => a.map((x, i) => x * (1 - t) + b[i] * t);

function InkPlate({ id, art, c, frame, mini }) {
  const [x, y, w, h] = frame;
  const object = art.startsWith('obj-');
  const figure = art.startsWith('sil-');
  const scene = art.startsWith('bg-');
  const dark = rgb(c.ink), key = rgb(c.light), sky = rgb(c.sky[0]);
  const darkScheme = ['night', 'neon'].includes(c.scheme);
  const sunsetFace = c.scheme === 'sunset' && art.startsWith('face-');
  // Light schemes keep their printed paper tone; dark ones retain a single lit accent.
  const hi = mix(key, sky, scene && darkScheme ? .55 : darkScheme ? .32 : c.scheme === 'high' ? .85 : .63);
  const mid = mix(sky, hi, .42);
  const baseInk = sunsetFace ? mix(dark, rgb(c.fade), .8) : figure && darkScheme ? mix(dark, key, .2) : dark;
  return <g data-art={art}>
    <defs>
      <filter id={id} colorInterpolationFilters="sRGB" x="0" y="0" width="100%" height="100%">
        <feColorMatrix type="saturate" values="0" />
        <feComponentTransfer>
          {['R', 'G', 'B'].map((channel, i) => {
            const F = 'feFunc' + channel;
            return <F key={channel} type="table" tableValues={[baseInk[i], mid[i], hi[i]].map(x => x.toFixed(4)).join(' ')} />;
          })}
        </feComponentTransfer>
      </filter>
      <pattern id={id + 'dots'} width="3.8" height="3.8" patternUnits="userSpaceOnUse">
        <circle cx="1.5" cy="1.5" r=".66" fill={c.ink} opacity={mini ? '.19' : '.33'} />
      </pattern>
    </defs>
    <image href={assets[art]} x={x} y={y} width={w} height={h}
      preserveAspectRatio={object || figure ? 'xMidYMid meet' : 'xMidYMid slice'}
      opacity={sunsetFace ? '.60' : undefined}
      filter={'url(#' + id + ')'} />
    {!object && !figure && <path d={scene ? 'M0 99 24 149H0Z' : 'M75 12H100V50Z'} fill={'url(#' + id + 'dots)'} />}
  </g>;
}

function DrawnObject({ art, motif, c, frame }) {
  const [x, y, w, h] = frame;
  const name = art.slice(4);
  const s = Math.min(w / 84, h / 84);
  const cx = x + w / 2, cy = y + h / 2;
  if (!['fingerprint', 'window', 'window-angle', 'lantern'].includes(name)) {
    return <g data-art={art}>{motif(name, cx, cy, s, c)}</g>;
  }
  return <g data-art={art} transform={`translate(${cx} ${cy}) scale(${s})`}>
    {name === 'fingerprint' && <g transform="rotate(-13)">
      <path fill={c.light} d="M-34-28h22l6-7h42v58l-7 2-8 5-8-2-8 4-8-2-9 4-11-3-11 4Z" />
      <path fill="none" stroke={c.ink} strokeWidth="3.1" strokeLinecap="round" d="M-22-6Q-14-23 1-22 20-22 24-3M-24 3Q-21-15-1-16 19-17 20 3l-1 10M-20 12q7-3 6-9c-1-13 19-18 26-6 3 6 0 14-3 19m-20 3q6-6 6-14c0-7 10-8 10-1 0 9-3 13-7 18m-15-4 4-3" />
    </g>}
    {name === 'window' && <g>
      <path d="M-39 29 42 21 54 40-48 44Z" fill={c.light} opacity=".2" />
      <path d="M-29 28V-14a29 29 0 1 1 58 0v42Z" fill={c.light} />
      <path d="M-29 28V-14a29 29 0 1 1 58 0v42ZM0-43V28M-29-11H29M-29 9H29" fill="none" stroke={c.ink} strokeWidth="4.5" />
      <path d="M-36 30H36" stroke={c.light} strokeWidth="4" />
    </g>}
    {name === 'window-angle' && <g>
      <path d="M-43-22 23-37 44-16 41 27-32 40Z" fill={c.ink} />
      <path d="M-34-18 20-32 18 21-27 31Z" fill={c.light} />
      <path d="M20-32 35-15 33 20 18 21ZM-34-18-27 31M-13-24-8 27M-32 1 19-12" fill="none" stroke={c.ink} strokeWidth="4.5" />
      <path d="M-25-13-23-3m11-17 2 7m4 10 1 7m12-26 3 10m1 5 1 6" stroke={c.ink} strokeWidth="1.8" opacity=".45" />
    </g>}
    {name === 'lantern' && <g>
      <path d="M0-43Q-22-43-17-26H17Q22-43 0-43Z" fill="none" stroke={c.ink} strokeWidth="5" />
      <path d="M-14-30H14L25-18H-25ZM-21-18H21L27 20 17 32H-17L-27 20Z" fill={c.ink} />
      <path d="M-14-11H14L19 20H-19Z" fill={c.light} />
      <path d="M-8 20Q-15 13 2-6Q14 12 9 20Z" fill={c.sky[0]} />
    </g>}
  </g>;
}

const subjectFrames = {
  closeup: { face: [-3, -3, 106, 157], sil: [-4, 4, 108, 152], bg: [0, 0, 100, 150], obj: [2, 19, 96, 108] },
  hero: { sil: [-7, 13, 114, 148], face: [10, 12, 83, 133], bg: [0, 6, 100, 144] },
  ensemble: { sil: [-4, 23, 108, 112], face: [8, 22, 84, 109], bg: [0, 14, 100, 129] },
  corridor: { bg: [0, 7, 100, 140], sil: [30, 40, 40, 82], face: [32, 39, 38, 75] },
  skyline: { bg: [0, 0, 100, 131], obj: [14, 14, 72, 84], sil: [24, 2, 53, 89] },
  vista: { bg: [0, 3, 100, 139], obj: [3, 27, 71, 85], sil: [23, 29, 60, 95] },
  split: { sil: [19, 8, 103, 139], face: [53, 15, 47, 124], bg: [48, 0, 52, 150] },
  symbol: { bg: [0, 9, 100, 141], face: [16, 8, 68, 129], sil: [0, 19, 100, 129], obj: [-1, 13, 102, 102] },
  type: { obj: [54, 97, 40, 40], bg: [53, 84, 47, 66] },
};
const backgroundSlots = new Set(['hero', 'ensemble', 'corridor', 'skyline', 'vista', 'split', 'type']);

export function createLayer(detail, slot, plan, id, mini, back, motif) {
  if (!detail || detail.startsWith('original:')) return null;
  const c = plan.c;
  const kind = detail.split('-')[0];
  const frame = subjectFrames[slot]?.[kind] ?? [0, 14, 100, 130];
  const idLayer = id + '-art-' + slot;
  if (kind === 'back') {
    const shape = back[detail.slice(5)];
    if (!shape) throw Error('Unknown backdrop: ' + detail);
    const sciFiHorizon = slot === 'vista' && plan.genre === 'Sci-Fi' && detail === 'back-horizon';
    return <g data-art={detail} opacity={backgroundSlots.has(slot) ? '.72' : '.96'}
      transform={slot === 'type' ? 'translate(0 58) scale(1 .61)' : undefined}>
      {sciFiHorizon && <g>
        <path d="M0 102 23 73 38 67 59 44 87 85 100 77V106H0Z" fill={c.light} opacity=".70" />
        <path d="M0 108 20 88 37 91 59 44 55 73 71 85 76 106Z" fill={c.ink} />
        <path d="M0 91 15 83 24 72 38 67 59 44 87 85" fill="none" stroke={c.light} strokeWidth="1.2" />
      </g>}
      {shape(rng(hash(plan.root + detail)), { ...c, ink: c.light, light: c.ink })}
    </g>;
  }
  if (assets[detail]) return <InkPlate id={idLayer} art={detail} c={c} frame={frame} mini={mini} />;
  if (kind === 'obj') return <DrawnObject art={detail} motif={motif} c={c} frame={frame} />;
  throw Error('Unknown print detail: ' + detail);
}

export function withDetail(comp, detail, plan, id, mini, back, motif) {
  if (detail === 'keep' || plan.format === 'ad') return comp;
  if (detail?.startsWith('print-')) {
    const type = plan.composition === 'type';
    const printed = type || detail === 'print-press-type';
    return { ...comp, art: <g>
      <g opacity={type && !typePlate(detail) ? '.50' : undefined}>
        <PrintPlate art={detail} id={id} c={plan.c} />
      </g>
      {mini && printed ? <PrintTitle art={detail} title={plan.root} c={plan.c} />
        : !mini && type ? comp.art.props.children[1] : null}
    </g> };
  }
  const slot = plan.composition;
  const layer = createLayer(detail, slot, plan, id, mini, back, motif);
  const art = comp.art.props.children;
  const kind = detail?.split('-')[0];
  const place = kind === 'bg' || kind === 'back';
  if (!layer && slot !== 'type' && slot !== 'symbol') return comp;
  // Keep the original layout's ground, light and title anchors. Only swap the subject slot.
  const detailArt = {
    hero: () => place ? <>{art[0]}{art[1]}{layer}{art[2]}{kind === 'back' && art[3]}</> : <>{art[0]}{art[1]}{kind !== 'face' && art[2]}{layer}</>,
    closeup: () => layer,
    faceoff: () => layer,
    ensemble: () => place ? <>{art[0]}{layer}{art[1]}{art[2]}</> : <>{art[0]}{art[1]}{layer}</>,
    symbol: () => layer,
    vista: () => <>{plan.genre !== 'Sci-Fi' && art[0]}{art[1]}{layer}{art[2]}{art[3]}{art[4]}</>,
    corridor: () => <>{art[0]}{art[1]}{art[2]}{place ? layer : <>{art[3]}{layer}</>}{place && art[5]}{art[6]}</>,
    skyline: () => <>{art[0]}{art[1]}{place && layer}{art[2]}{art[3]}{!place && layer}</>,
    split: () => <>{art[0]}{layer}</>,
    stage: () => <>{art[0]}{art[1]}{layer}{art.slice(4)}</>,
    action: () => <>{art[0]}{art[1]}{art[2]}{layer}</>,
    panels: () => <>{art.map(panel => <g key={panel.key}>{panel.props.children[0]}</g>)}{layer}</>,
    type: () => <>{art[0]}{layer}{mini ? <PrintTitle art={detail} title={plan.root} c={plan.c} /> : art[1]}{art[3]}</>,
  }[slot];
  return { ...comp, art: <g>{detailArt ? detailArt() : comp.art}</g> };
}
