import { wordPlates } from './PosterWordPlates.jsx';

// Reusable stencil plates. The source poster supplies all their inks.
const mixed = (a, amount, b) => `color-mix(in srgb, ${a} ${amount}%, ${b})`;
const strokes = (d, color, width = 1, opacity = 1) =>
  <path d={d} fill="none" stroke={color} strokeWidth={width} opacity={opacity} />;

function windows({ x, y, cols, rows, dx = 4.8, dy = 7, color }) {
  return <g fill={color}>{Array.from({ length: cols * rows }, (_, i) => {
    const j = i % cols, k = Math.floor(i / cols);
    return (j * 3 + k * 5) % 11 < 4 ? null : <path key={i}
      d={`M${x + j * dx} ${y + k * dy}h${i % 5 ? 1.9 : 3}v${i % 3 ? 2.3 : 4}h-1.9Z`}
      opacity={i % 5 === 0 ? '.86' : '.5'} />;
  })}</g>;
}

const plates = {
  ...wordPlates,
  'print-open-sea': ({ ink, light, low, mid, dots }) => <>
    <path d="M0 81 100 68v82H0Z" fill={low} />
    <path d="M0 93 35 86l26 1 39-9v9l-41 11-20-3L0 105Z" fill={mid} />
    <path d="M0 101 100 86v12l-25 3-23 11-27-2L0 120ZM0 133l32-13 42 1 26-10v39H0Z" fill={ink} />
    <path d="M0 92 29 85l24 1 31-7-30 10-26 1L0 99Zm18 31 30-11 27-1 25-9v4l-25 10-22-1Z" fill={light} opacity=".76" />
    <path d="m54 81 15-10 14 7-9 5-14 1Z" fill={ink} />
    <path d="m70 71 3-21 4 16Z" fill={ink} />
    <path d="m0 108 100-23v33L0 141Z" fill={dots} />
  </>,
  'print-mirror': ({ ink, light, low, mid, dots }) => <>
    <path d="M0 111 100 19v23L0 133Z" fill={mid} opacity=".22" />
    <path d="M68 128 9 106 42 31Q69 9 91 35Z" fill={ink} stroke={light} strokeWidth="4" />
    <path d="M65 118 19 103 48 35Q67 19 82 39Z" fill={mid} />
    <path d="m19 103 52-57 11-7-9 33-32 37Z" fill={light} />
    <path d="m42 109 30-34-4 18-19 20Z" fill={low} />
    <path d="M64 62 50 76l6 7-15 8 1 13-9 4" fill="none" stroke={ink} strokeWidth="1.8" />
    <path d="m3 122 25-11 30 14-30 22H0Z" fill={dots} />
  </>,
  'print-knife': ({ ink, light, low, mid, dots }) => <>
    <path d="M0 72 100 25v15L0 89Z" fill={mid} opacity=".5" />
    <path d="M2 131 35 100l-3-5 11-9 5 4L79 39l14-3-8 30-32 33 2 6-10 10-5-4-29 29Z" fill={ink} />
    <path d="M46 90 79 39l14-3-8 30-33 33Z" fill={light} />
    <path d="m54 96 32-41-1 11-33 33ZM8 132l29-25 4 5-31 26Z" fill={low} />
    <path d="m0 120 100-47v61L0 150Z" fill={dots} />
  </>,
  'print-crooked-post': ({ ink, light, low, mid, dots }) => <>
    <path d="M0 112 100 105v45H0Z" fill={low} />
    <path d="M16 127 68 113l15 6-33 14-30 5Z" fill={ink} opacity=".68" />
    <path d="M30 29 54 26 79 119l-25 12Z" fill={ink} />
    <path d="M34 31 53 28l24 90-18 7Z" fill={light} />
    <path d="m39 53 18-9 5 16-17 10Zm10 29 17-9 4 15-16 11Zm9 27 15-9 4 15-16 7Z" fill={ink} />
    <path d="M18 120 79 108l21 12v30H0Z" fill={dots} />
    <path d="m0 110 38 2m44-3 18-1" stroke={mid} strokeWidth="2" />
  </>,
  'print-returning': ({ ink, light, low, mid, dots }) => <>
    <path d="M0 59 100 36v17L0 77Z" fill={mid} opacity=".53" />
    <path d="M0 99q28-12 58-2l42-3v56H0Z" fill={low} />
    <path d="M0 113q30-14 55-8l45-2v47H0Z" fill={dots} />
    <path d="m40 97 1-15-4-12 8-12 10-4 5 2 3-3 2-9 6-6 9 1 4 5-4 5-6 1-2 9 5 8-8 11-3 13-4 13-29 4Z" fill={ink} stroke={light} strokeWidth="2.4" />
    <path d="m36 75 10-17 10-4-8 14-8 10Zm31-31 5-5 9 1 3 4-9 1-6 7Zm-19 54 14-21-4 21-9 5Z" fill={light} />
    <path d="M0 111q30-7 46-4t54-3v46H0Z" fill={ink} />
    <path d="M5 116q21-7 29-5m39-2 20-3" stroke={mid} strokeWidth="1.8" fill="none" />
  </>,
  'print-rooftops': ({ ink, light, low, mid, dots }) => <>
    <path d="M0 111 11 106V90h8V79h10v10h7v17l10-1V84h10V73h7v10h8v40H0Z" fill={low} />
    <path d="M0 113 16 99H31l5-6 16 5 14-21 12-4 19 10v67H0Z" fill={mid} />
    <path d="M100 75 83 72v-9L62 52l-21 8v11l13 5v13L34 98v14l-10-3v12l-24-3v32h100Z" fill={ink} />
    <path d="m42 62 20-9 20 10-23 7ZM58 74l24-8v8l-24 9ZM59 93l27-12v7l-27 14ZM29 113l15-9 11 3-16 11Z" fill={light} opacity=".68" />
    {strokes('M60 54V31m0 3 16 8m-16-3 11 9M42 62l-18 7m6-5-23 9M53 123l37-19m-34 26 44-18M55 136l34-10', light, 1, .76)}
    <path d="M80 95 100 87v63H72Z" fill={dots} />
    {windows({ x: 66, y: 109, cols: 5, rows: 3, color: light, dx: 5.4 })}
  </>,
  'print-underpass': ({ ink, light, low, mid, dots }) => <>
    <path d="M0 117 11 80 26 72l2-12 10-1 14 20 17-33L100 26v124H0Z" fill={low} />
    <path d="m29 116 14-14 5-11 10-2 15-18 27-3v82H0Z" fill={mid} />
    <path d="M0 5 100 57v13L0 35Zm0 105 100-32v13L0 145Z" fill={ink} />
    <path d="M4 42 100 74M5 96 88 73M0 118 100 86" stroke={light} strokeWidth="2" fill="none" opacity=".67" />
    <path d="M0 26H16l9 94-13 6ZM32 45l9 4 7 59-9 4ZM65 61l8 4 1 33-7 3ZM86 70l4 2-1 20-4 1Z" fill={ink} />
    <path d="m0 138 100-33v45H0Z" fill={dots} />
    {strokes('M3 149l18-30m2 29 21-31m7 19 11-16m9 10 8-12m5-80 10-15m-6 20 8-10', light, .9, .64)}
    {strokes('M2 60l6-10M14 71l6-9M47 62l6-10M54 83l7-10M80 58l6-10M91 56l7-10', light, .7, .5)}
  </>,
  'print-river': ({ ink, light, low, mid, dots }) => <>
    <path d="M0 0 100 28v39L0 52Z" fill={low} opacity=".42" />
    <path d="M0 87V43h10v8h11v38h8V67h8v-9h8v31h7V39h10v-8h7v10h5v49h7V62h12v9h7v20Z" fill={mid} />
    <path d="M0 93V62h10v6h8v24h6V78h12v14h8V52h6v8h11v32h8V70h11v22h5V57h15v41Z" fill={ink} />
    <path d="M0 93 100 89v13L0 105Z" fill={low} />
    <path d="m8 100 2 34 5-3-1-31Zm35 0 3 44 15-5-6-39Zm27 2-4 19 8-1 6-23Zm22-3-3 28 9-7 2-23Z" fill={mid} opacity=".69" />
    {windows({ x: 5, y: 74, cols: 15, rows: 3, color: light, dx: 6.5, dy: 5.4 })}
    <path d="M0 106h23l-8 2H0Zm12 16h24l-5 3H12Zm27-14h30l-8 3H39Zm3 21h25l-6 3H42Zm36-12h22v3H73Zm-22 23h44v2H51Z" fill={light} opacity=".52" />
    <path d="M0 131 100 115v35H0Z" fill={dots} />
  </>,
  'print-foundry': ({ ink, light, low, mid, dots }) => <>
    <path d="M0 0 100 43v38L0 33Z" fill={mid} />
    <path d="M0 0 100 24v14L0 18Z" fill={ink} />
    <path d="M0 96 22 67 38 74 73 39 86 48 47 104 21 97 0 128Z" fill={ink} />
    <path d="m29 70 44-33 12 8-39 48-9 3-14-11Z" fill={light} />
    <path d="m31 73 43-32 7 5-40 41-7-4Zm-31 42 17-17 8 3-17 31ZM50 109l14-15 27 6v14l9 9v27H38v-15Z" fill={low} />
    <path d="m49 111 16-11 23 6v15l12 5v24H45v-27Z" fill={ink} />
    <path d="m28 89 8 8-5 24-8-3 3-11-13 12-7-7Zm12 7 5 6-5 27-6-3 4-15-6 5Z" fill={mid} />
    {strokes('M77 49 51 81m-31 47 5-10m-9 17 5-10m8 6 4-15m29-2 14 4m-16 3 15 4', light, 1.25, .85)}
    <path d="m0 122 100-21v49H0Z" fill={dots} />
  </>,
  'print-salt-flat': ({ ink, light, low, mid, dots }) => <>
    <path d="M0 49 100 26v19L0 68Z" fill={mid} opacity=".41" />
    <path d="m0 101 23-13 13 2 16-48 19 6 8 37 21 4v50H0Z" fill={mid} />
    <path d="M0 119 25 98l13 1 14-55 10 13 11 42 13 1 14 20v30H0Z" fill={ink} />
    <path d="m52 45 18 6 9 40-10 7-8-40ZM0 107l22-13 15 2-3 6-12-1-22 16Zm79-15 21 2v11l-13-7Z" fill={light} opacity=".78" />
    <path d="m0 129 25-12h72l3 7-20-3-45 1-22 9Zm26 8 12-6 24-2 4 3-27 2Zm48-8h21l5 4-17-1Z" fill={low} />
    {strokes('M0 62l27-6m49-15 24-7M7 135l20-10m50 12 23 1', light, 1.15, .53)}
    <path d="M0 114 100 86v38L0 144Z" fill={dots} />
    <path d="M35 113h1.4v2.6l1.1 4.4h-1.4l-.9-2.7-.7 2.7h-1.4l.9-4.7v-2.3Z" fill={light} />
  </>,
  'print-table': ({ ink, light, low, mid, dots }) => <>
    <path d="m0 42 100 9v14L0 108Z" fill={mid} />
    <path d="M0 99 100 52v11L0 117Z" fill={light} opacity=".64" />
    <path d="M0 115 41 89l59 2v59H0Z" fill={low} />
    <path d="M13 114 41 96l48 1-10 14-23 4-12 29H32l6-27-14 3-5 24H8Z" fill={ink} />
    <path d="M13 112 42 94l47 1-10 11-26 7-15-1-14 7Z" fill={light} />
    <path d="m13 116 32-16 34-2-10 5-32 10-14 6Z" fill={mid} />
    <path d="m7 96 9-11 12-7 6 3-3 7-9 4-6 10-7 3-9 17v-15Zm93-19-20 9-12 1-8-4-6 3 2 4 18 8 26-3Z" fill={ink} />
    {strokes('M11 102l8-13 10-6m35 6 10 5 24-4M38 141l7-23m19 4 17-6', light, 1.1, .65)}
    <path d="m0 130 100-33v53H0Z" fill={dots} />
  </>,
  'print-rain-alley': ({ ink, light, low, mid, dots }) => <>
    <path d="M36 52 70 40 80 118 59 145 24 129Z" fill={mid} />
    <path d="M0 0 38 30l11 77-20 43H0Zm100 4L66 27l-3 79 20 44h17Z" fill={ink} />
    <path d="M0 36l41 23v8L0 50Zm0 29 43 13v9L0 80Zm100-35L67 46l-1 9 34-13Zm0 45-35 5-1 7 36-2Z" fill={low} />
    <path d="M3 26l12 8 1 12L3 39Zm16 13 8 5 2 10-9-6Zm66 0 13-11v12l-14 8Zm-13 10 8-4-1 10-7 4Z" fill={light} opacity=".83" />
    <path d="m44 103 18-7 28 54H12Z" fill={light} opacity=".45" />
    <path d="m18 141 29-12 19-3-6 5-14 3-22 11Zm26 2 21-9 13 1-21 7Zm2-17 12-9 9 2-6 3Z" fill={light} />
    <path d="M53 87q5-5 8 1l-1 5 2 9-2 13-3-3-1-10h-1l-2 9-2-3 2-13Z" fill={ink} />
    {strokes('M8 98l15-20m3 35 13-19m28 11 11-19m10 21 9-14M10 18l5-8m61 24 9-16', light, .85, .71)}
    <path d="M0 104 100 92v58H0Z" fill={dots} />
  </>,
  'print-loading-dock': ({ ink, light, low, mid, dots }) => <>
    <path d="M0 36 80 51l10 77-90 22Z" fill={low} />
    <path d="M100 17 22 63v62l78 25Z" fill={ink} />
    <path d="M44 67 82 47v74l-38-6Z" fill={mid} />
    <path d="M51 70 73 58v55l-22-3Zm-9 47 32-6 26 20v19H5Z" fill={light} />
    <path d="m51 73 24-13v5L51 78Zm0 9 24-11v5L51 87Zm0 9 24-7v5l-24 7Zm0 10 24-5v4l-24 5Z" fill={ink} />
    <path d="m0 137 57-20 13-1-50 24Zm34 13 44-32 6 4-29 28Zm40 0 17-22 5 5-9 17Z" fill={ink} />
    <path d="M0 0 100 19v25L0 29Z" fill={ink} />
    {strokes('M0 28 98 46M26 67l22-10m35-17 15-9M6 121l26-8', light, 1.1, .61)}
    <path d="M0 40 49 28v68L0 113Z" fill={dots} />
  </>,
  'print-press-type': ({ ink, light, low, mid, dots }) => <>
    <path d="M0 43 100 18v68L0 119Z" fill={light} opacity=".79" />
    <path d="M0 117 100 85v65H0Z" fill={low} />
    <path d="M0 117 100 81v23l-38 2-12 10-14 0-7 10-16-1-13 9Z" fill={mid} />
    <path d="m0 128 100-24v35L0 150Z" fill={dots} />
    {strokes('M0 48l100-25m-66 90 12-4m-35 25 9-2m50-11 18-7m-24 21 21-6', ink, .86, .56)}
  </>,
  'print-track-type': ({ ink, light, low, mid, dots }) => <>
    <path d="M0 26 100 13v67L0 98Z" fill={light} opacity=".58" />
    <path d="M0 135 66 99l34-5v56H0Z" fill={ink} />
    <path d="M6 122 54 91l46-12v14L64 99 26 118Z" fill={mid} />
    <path d="m0 138 67-32 33-8v2l-33 8-61 34Zm17 12 64-35 19-5v2l-17 6-57 32Z" fill={light} />
    <path d="M44 95 100 80v16l-51 21Z" fill={dots} />
    {strokes('M2 112l43-24 55-11m-77 56 10-1m10-10 14-2m2-9 14-4m5-3 12-4', ink, 1.05, .73)}
  </>,
};

export const plateNames = Object.keys(plates);
export const typePlate = id => id === 'print-press-type' || id === 'print-track-type';

export function PrintPlate({ art, id, c }) {
  const paint = plates[art];
  if (!paint) throw Error('Unknown print plate: ' + art);
  const dots = id + '-dry';
  return <g data-art={art}>
    <defs><pattern id={dots} width="5.2" height="4.1" patternUnits="userSpaceOnUse" patternTransform="rotate(-17)">
      <path d="M1 .7q.9-.5 1 .2t-1.3.5Zm2.2 1.6q1.3-.4 1.2.5t-1.5.1Z" fill={c.light} opacity=".3" />
      <circle cx="1.7" cy="3.3" r=".44" fill={c.ink} opacity=".55" />
    </pattern></defs>
    {paint({
      ink: c.ink,
      light: c.light,
      low: mixed(c.ink, 70, c.sky[1]),
      mid: mixed(c.light, 38, c.sky[0]),
      dots: `url(#${dots})`,
    })}
  </g>;
}

export function PrintTitle({ title, c, art }) {
  const words = title.match(/[\p{L}\p{N}][\p{L}\p{N}'-]*/gu) || [];
  const key = words.filter(word => !/^(?:a|an|the|of|in|and|by|to)$/i.test(word));
  const lines = (key.length ? key : words).slice(-2);
  const transform = art === 'print-press-type' ? 'rotate(-11 50 76)' : 'rotate(-7 42 68)';
  return <g transform={transform} fontFamily="'Arial Narrow', Impact, sans-serif" fontWeight="900" textAnchor="middle">
    {lines.map((word, i) => <g key={i}>
      <text x="51.5" y={61.4 + i * 24} textLength={Math.min(84, word.length * 15)} lengthAdjust="spacingAndGlyphs"
        fontSize="24" fill={c.light}>{word.toUpperCase()}</text>
      <text x="50" y={60 + i * 24} textLength={Math.min(84, word.length * 15)} lengthAdjust="spacingAndGlyphs"
        fontSize="24" fill={c.ink}>{word.toUpperCase()}</text>
    </g>)}
  </g>;
}
