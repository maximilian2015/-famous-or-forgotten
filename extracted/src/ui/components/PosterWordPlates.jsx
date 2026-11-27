// Large ink shapes on the shared 100 x 150 plate. Small marks never carry the subject.
const line = (d, ink, w = 1.4) => <path d={d} stroke={ink} strokeWidth={w} fill="none" />;

export const wordPlates = {
  'print-rain-umbrella': ({ ink, light, mid, low, dots }) => <>
    <path d="M0 114 100 90v60H0Z" fill={low} />
    {line('M11 40 5 53m20-22-6 12m63-9-6 12m21 19-7 14M14 107l-7 17m81-20-7 14', light, 2.8)}
    <g transform="rotate(-18 52 75)">
      <path d="M51 35v65c0 17 19 17 19 5" fill="none" stroke={ink} strokeWidth="5" strokeLinecap="round" />
      <path d="M7 78q5-35 45-37 37 0 43 38-13-11-28 0-14-10-30 0-14-10-30-1Z" fill={light} stroke={ink} strokeWidth="3" />
      <path d="M51 41q-15 10-14 38 16-10 30 0 1-26-16-38Z" fill={mid} />
      {line('M51 41q-15 10-14 38M51 41q18 13 16 38', ink, 2.5)}
    </g>
    <path d="M0 118 100 98v52H0Z" fill={dots} />
  </>,
  'print-daughter': ({ ink, light, mid, low, dots }) => <>
    <path d="M4 115 79 13l21 42v95H0Z" fill={mid} />
    <path d="M0 141 100 95v55H0Z" fill={low} />
    <path d="M-8 149q17-28 39-35l12-14q-14-11-16-30-3-21 17-29 16-6 28 5 7 8 8 22l8 11-9 5-3 13-13 4 13 16 25 32Z"
      fill={ink} stroke={light} strokeWidth="2.4" />
    <path d="M42 46q-11-7-23 3-8 8-6 18l-8 20q19 1 24-15l4-12 13-8Z" fill={ink} stroke={light} strokeWidth="2" />
    <path d="m43 100 20 13 17-5 9 18-20 11-35-25Z" fill={light} />
    <path d="m45 109 19 14 10-6 9 5-15 9-32-19Z" fill={mid} />
    <path d="M0 134 100 113v37H0Z" fill={dots} />
  </>,
  'print-love-note': ({ ink, light, low, mid, dots }) => <>
    <path d="M0 0h100v150H0Z" fill={`color-mix(in srgb, ${low} 35%, #51404b)`} />
    <path d="M0 105 100 56v94H0Z" fill={`color-mix(in srgb, ${mid} 27%, #826371)`} />
    <g transform="rotate(-13 50 76)">
      <path d="M21 27h59l8 104H21Z" fill={ink} opacity=".65" />
      <path d="M17 22h60l8 103H17Z" fill={`color-mix(in srgb, ${light} 28%, #ecd9c3)`} stroke={ink} strokeWidth="2" />
      {line('M26 42h38m-38 10h43m-43 10h33m-33 11h41m-41 10h25m-25 11h12', ink, 2.4)}
      <path d="M49 120q8-17 17-35m-10 21q-12-2-13-10 10 1 13 10Zm5-8q13 1 13-11-9 2-13 11Z" fill={mid} stroke={ink} strokeWidth="1.7" />
      <path d="M65 87q-12-4-8-12l8 3q4-10 10-5l-2 9q8 1 3 8-7 4-11-3Z" fill={ink} />
    </g>
    <path d="M0 121 100 102v48H0Z" fill={dots} />
  </>,
  'print-interrogation': ({ ink, light, low, mid, dots }) => <>
    <path d="M0 78 100 42v108H0Z" fill={low} />
    <path d="M1 24 100 94v28L9 49Z" fill={mid} />
    <path d="M26 104q2-21 14-23l6-9q-10-17-5-23 11-10 21 4 4 13-4 21l7 5q16 3 21 26Z" fill={ink} stroke={light} strokeWidth="2.6" />
    <path d="M52 45q15 4 13 21l-6 9 8 6 2 12-16-6-5-9 5-13Z" fill={mid} />
    <path d="M0 121 100 98v10L0 132Z" fill={light} />
    <path d="M0 132 100 108v42H0Z" fill={ink} />
    <path d="M0 119 100 98v52H0Z" fill={dots} />
  </>,
  'print-riverbank': ({ ink, light, mid, low, dots }) => <>
    <path d="M0 78q27-17 63-9t37-24v105H0Z" fill={mid} />
    <path d="M0 88q24-14 58-15 10-1 7 6-4 8-31 15t-9 17q13 11 75 9v30H0Z" fill={ink} />
    <path d="M100 60v28q-29-4-45 7-15 12 45 14v42H22q-26-10-8-23 20-13 48-13-71-8-39-24 15-6 33-10 27-7 44-21Z" fill={light} />
    <path d="M5 81q11-16 26-18l-2 18ZM78 64l9-16 6 13 7-7v17Z" fill={ink} />
    <path d="M0 145q40-18 100-19v24H0Z" fill={low} />
    <path d="M0 120 100 96v54H0Z" fill={dots} />
  </>,
  'print-meadow': ({ ink, light, mid, low, dots }) => <>
    <path d="M0 97q36-25 68-13t32-4v70H0Z" fill={light} />
    <path d="M0 113q29-10 56-9t44-8v54H0Z" fill={mid} />
    <path d="M0 133q24-11 53-9l47-8v34H0Z" fill={low} />
    {line('M23 150l3-43m-2 27-11-12m12 4 10-15m10 39 8-51m-6 32 16-14m-13 0-9-14m27 47-6-34m3 15 11-14m11 33-3-40', ink, 2.7)}
    <path d="M0 124 100 103v47H0Z" fill={dots} />
  </>,
  'print-postcard': ({ ink, light, mid, low, dots }) => <>
    <path d="M0 118 100 86v64H0Z" fill={low} />
    <g transform="rotate(13 51 76)">
      <path d="M9 43h85v66H9Z" fill={ink} />
      <path d="M10 38h83v64H10Z" fill={light} stroke={ink} strokeWidth="2.4" />
      <path d="M19 51h30v38H19Z" fill={mid} />
      <path d="m19 86 15-21 15 13v11H19Z" fill={ink} />
      <path d="M70 46h15v18H70Z" fill={mid} stroke={ink} strokeWidth="1.6" strokeDasharray="2 1.3" />
      {line('M57 74h27m-27 7h27m-27 7h22', ink, 1.8)}
    </g>
    <path d="M0 118 100 89v51L0 150Z" fill={dots} />
  </>,
  'print-planet-rise': ({ ink, light, mid, low, dots }) => <>
    <path d="M0 126 100 97v53H0Z" fill={low} />
    <circle cx="61" cy="59" r="40" fill={light} />
    <path d="M34 30a40 40 0 1 0 60 49c-19 14-63 4-60-49Z" fill={ink} />
    <path d="M27 32q26-31 51-9l-18 2-16 12-17 5Zm48 10 16 4 8 15-18-4-14 2Z" fill={mid} />
    <path d="M0 127q49-37 100-30v53H0Z" fill={ink} />
    <path d="M0 126q45-34 100-29v6Q52 99 0 134Z" fill={light} opacity=".74" />
    <path d="M0 109 100 87v63H0Z" fill={dots} />
  </>,
  'print-raincoat': ({ ink, light, mid, low, dots }) => <>
    <path d="M0 111 100 86v64H0Z" fill={low} />
    <path d="M34 68c0-33 38-31 36-5l-8 14 14 18 9 55H15l8-46 13-23Z" fill={ink} stroke={light} strokeWidth="2.5" />
    <path d="M36 68c2-19 27-24 31-8L52 57l-13 19Zm-13 47 15-25-1 43-6 17H17Z" fill={mid} />
    {line('M65 83 53 150M11 59l8-18m-5 45 12-27m62 16 10-21m-8 57 10-18', light, 1.7)}
    <path d="M0 120 100 93v50L0 150Z" fill={dots} />
  </>,
  'print-facility': ({ ink, light, mid, low, dots }) => <>
    <path d="M0 129 100 99v51H0Z" fill={low} />
    <path d="M11 66 38 42 94 57v69H11Z" fill={ink} />
    <path d="m11 66 27-24 56 15-19 26Z" fill={mid} />
    <path d="M15 78h56v15H15Zm2 20h56v13H17Z" fill={light} />
    {line('M27 75v40m12-40v40m13-40v40m12-40v40', ink, 3.2)}
    <path d="M82 83 94 70v56H82Z" fill={mid} />
    <path d="M4 133 100 110v40H0Z" fill={dots} />
  </>,
  'print-cellblock': ({ ink, light, mid, low, dots }) => <>
    <path d="M0 35 100 11v139H0Z" fill={low} />
    <path d="M14 126V62c0-45 65-47 65-3v67Z" fill={mid} />
    <path d="M21 119V63c0-33 51-38 51-3v59Z" fill={light} />
    {line('M29 120V49m11 72V41m12 79V39m12 81V48M19 77h54m-54 20h54', ink, 3.5)}
    <path d="M0 123 100 110v40H0Z" fill={ink} />
    <path d="M0 118 100 90v60H0Z" fill={dots} />
  </>,
  'print-sundown': ({ ink, light, low, mid, dots }) => <>
    <path d="M0 150V86l100-15v79Z" fill={low} />
    <circle cx="59" cy="71" r="32" fill={light} />
    <path d="M0 119 23 99l20-9 21 10 13-18 23 7v61H0Z" fill={ink} />
    <path d="M0 137 28 119l27 1 17-13 28 3v40H0Z" fill={mid} />
    <path d="M0 112 100 90v53L0 150Z" fill={dots} />
  </>,
  'print-mail': ({ ink, light, low, mid, dots }) => <>
    <path d="M0 110 100 31v119H0Z" fill={low} />
    <path d="m3 54 77-26 18 65-76 25Z" fill={mid} />
    <path d="m9 65 77-28 12 61-76 28Z" fill={light} stroke={ink} strokeWidth="2.8" />
    <path d="m11 67 46 17 29-44m-64 85 23-45m51 17-33-18" fill="none" stroke={ink} strokeWidth="2.8" />
    <path d="m49 76 11-6 8 5-3 12-10 4-8-6Z" fill={ink} />
    <path d="M0 124 100 93v45L0 150Z" fill={dots} />
  </>,
  'print-orchard': ({ ink, light, low, mid, dots }) => <>
    <path d="M0 93 100 75v75H0Z" fill={low} />
    <path d="M0 112 100 87v20L0 142Z" fill={mid} />
    <path d="M15 137 25 77l6-2-5 58Zm31-11 7-66 7-2-4 66Zm30-12 6-57 6-2-3 57Z" fill={ink} />
    <path d="M4 71q-9-23 13-31 8-16 24-3 23 6 17 25-6 14-24 20Q8 87 4 71Zm43-15q-2-19 14-25 20-11 34 4 12 13-1 26-15 11-34 11Z" fill={ink} />
    <path d="M8 55q19-23 40-9-15 5-20 14-9 6-20 4Zm46-11q19-15 36-6-11 3-23 15Z" fill={light} />
    <path d="M11 124 100 99v44L0 150Z" fill={dots} />
  </>,
  'print-weather-glass': ({ ink, light, mid, low, dots }) => <>
    <path d="M0 109 100 60v90H0Z" fill={low} />
    <path d="M25 16 89 37 71 132 8 109Z" fill={ink} />
    <path d="M29 24 81 41 65 120 16 103Z" fill={mid} />
    <path d="M17 102 63 67l14-24-7 34-18 43Z" fill={light} opacity=".7" />
    {line('M53 32l-17 79M22 66l50 16', ink, 3.2)}
    <path d="M38 41q4 17-4 17-5 0 4-17Zm25 44q5 22-6 22-6-1 6-22ZM30 79q4 16-5 16-4-2 5-16Z" fill={light} />
    <path d="M0 117 100 97v53H0Z" fill={dots} />
  </>,
  'print-satellite': ({ ink, light, mid, low, dots }) => <>
    <path d="M0 150v-27C22 94 62 87 100 107v43Z" fill={ink} stroke={mid} strokeWidth="2.4" />
    <path d="M0 146q42-36 100-23v27H0Z" fill={low} />
    <g transform="rotate(-31 53 63)">
      <path d="M3 46h32v29H3Zm69 3h27v27H72Z" fill={mid} stroke={ink} strokeWidth="2" />
      {line('M17 46v29m-14-15h32m49-11v27m-12-13h27', light, 1.8)}
      <path d="M35 58h37v5H35Z" fill={ink} />
      <path d="m42 45 15-5 13 11-2 21-16 8-14-12Z" fill={light} />
      <path d="m53 48 7-4 8 8-2 17-8 2Z" fill={ink} />
    </g>
    <path d="M0 131 100 111v38H0Z" fill={dots} />
  </>,
  'print-clock': ({ ink, light, mid, low, dots }) => <>
    <path d="M0 117 100 20v26L0 147Z" fill={mid} />
    <path d="M32 36 98 57v93H27Z" fill={low} />
    <circle cx="52" cy="71" r="45" fill={ink} />
    <circle cx="52" cy="71" r="38" fill={light} />
    <circle cx="52" cy="71" r="32" fill="none" stroke={ink} strokeWidth="1.5" strokeDasharray="2 14.7" />
    {line('M52 42v29l22 12', ink, 5)}
    <circle cx="52" cy="71" r="5.2" fill={ink} />
    <path d="M8 87h90v28H8Z" fill={dots} />
  </>,
  'print-field': ({ ink, light, mid, low, dots }) => <>
    <path d="M0 79q30-16 60-3l40-3v77H0Z" fill={mid} />
    <path d="M0 94 59 80h41v70H0Z" fill={low} />
    <path d="M0 113 60 80l-7 30-29 40H0ZM100 113 67 82l8 27 25 36Z" fill={ink} />
    <path d="M9 150 58 86 37 150Zm64-64 27 33v12Z" fill={light} opacity=".63" />
    <path d="M12 82v-8l9-10 10 6v10Z" fill={ink} />
    <path d="M100 86v64H48Z" fill={dots} />
  </>,
  'print-waves': ({ ink, light, mid, low, dots }) => <>
    <path d="M0 122c38-1 29-68 74-75q21 0 26 15-24-8-19 12 3 14 19 18v58H0Z" fill={ink} />
    <path d="M5 124c35-8 30-65 69-73q16 0 24 10-22-6-22 13 0 14 24 26v10c-49-10-40-39-43-38-13 6-12 51-52 58Z" fill={light} />
    <path d="M0 144q33-16 48-5t52-4v15H0Z" fill={mid} />
    <path d="M0 104 100 83v55H0Z" fill={dots} />
    {line('M62 63q12-9 20-7M5 139l22-5m39-22 29 7', low, 2)}
  </>,
  'print-gears': ({ ink, light, mid, low, dots }) => <>
    <path d="M0 37 100 5v24L0 75Zm0 90 100-26v49H0Z" fill={low} />
    <path d="M0 37h16l3 12 11 3 12-7 11 12-6 11 4 11 14 5v16l-15 4-3 12 6 10-12 11-11-8-11 4-3 15H0Z" fill={ink} stroke={mid} strokeWidth="2.5" />
    <path d="m66 34 11-5 5 9 8 2 10-6v14l-4 4 2 9 2 3v14l-9-2-8 5-2 11H68l-4-10-9-3-8 4-8-11 5-8-1-9-7-7 6-10 10 2 8-4Z" fill={light} />
    <circle cx="71" cy="61" r="13" fill={ink} />
    <circle cx="6" cy="91" r="23" fill={light} />
    <circle cx="6" cy="91" r="13" fill={low} />
    <path d="M0 118 100 97v53H0Z" fill={dots} />
  </>,
  'print-train': ({ ink, light, mid, low, dots }) => <>
    <path d="M0 0 100 24V0ZM0 127l100-22v45H0Z" fill={low} />
    <path d="M28 70 52 41l43 13 7 58-76 5Z" fill={ink} />
    <path d="m28 70 24-29 43 13-31 13ZM42 74l21-6-2 24-19 1Zm28-6 18-8 4 29-24 2Z" fill={mid} />
    <path d="m28 102 73-6v7l-72 7Z" fill={light} />
    <circle cx="51" cy="103" r="5" fill={ink} /><circle cx="82" cy="100" r="5" fill={ink} />
    <path d="m0 148 51-31 7 1-45 32Zm69 2 12-35 6-1-7 36Z" fill={light} />
    <path d="M0 127 100 108v42H0Z" fill={dots} />
  </>,
  'print-garden': ({ ink, light, mid, low, dots }) => <>
    <path d="M0 118 100 93v57H0Z" fill={low} />
    <path d="M42 150q2-46 13-82h4q-9 43-7 82Z" fill={ink} />
    <path d="M50 113Q9 115 11 82q30 5 39 31Zm5-9q8-33 39-35-6 27-39 35Z" fill={ink} stroke={mid} strokeWidth="2" />
    <path d="M53 76C16 74 20 44 36 50c-4-21 15-28 23-13 8-17 30-7 25 9 18 1 20 23-3 28Z" fill={light} />
    <path d="M47 49C41 62 59 68 68 55m3-11q8 13-7 19" fill="none" stroke={ink} strokeWidth="3.8" />
    <path d="M0 111 100 91v59H0Z" fill={dots} />
  </>,
  'print-coins': ({ ink, light, mid, low, dots }) => <>
    <path d="M0 87 100 32v53L0 135Z" fill={mid} />
    <path d="M17 91v16c4 27 70 22 70-5V87ZM44 65v12c3 18 49 12 49-5V60Z" fill={ink} />
    <ellipse cx="69" cy="61" rx="25" ry="13" fill={light} transform="rotate(-14 69 61)" />
    <ellipse cx="52" cy="90" rx="36" ry="17" fill={light} transform="rotate(-18 52 90)" />
    <ellipse cx="52" cy="90" rx="27" ry="11" fill="none" stroke={low} strokeWidth="2.3" transform="rotate(-18 52 90)" />
    <path d="m48 82 10-2-8 18-7 2Z" fill={ink} />
    {line('M28 108v7m10-4v8m12-7v6m12-9v7m13-11v6', light, 1.9)}
    <path d="M0 127 100 108v42H0Z" fill={dots} />
  </>,
  'print-orbit': ({ ink, light, mid, low, dots }) => <>
    <path d="M0 124 100 100v50H0Z" fill={low} />
    <circle cx="56" cy="69" r="42" fill={ink} />
    <path d="M23 44a42 42 0 1 1 58 61Q104 52 23 44Z" fill={light} />
    <path d="M62 38q36 13 29 45l-8 12q0-27-21-57Z" fill={mid} />
    <path d="M7 99q39-31 88-23m-81 30 7-2m-7-66h7m-3-3v6m63-21h7m-3-4v8" fill="none" stroke={light} strokeWidth="1.7" />
    <path d="M0 108 100 71v62H0Z" fill={dots} />
  </>,
  'print-smoke': ({ ink, light, mid, low, dots }) => <>
    <path d="M0 111 100 73v77H0Z" fill={low} />
    <path d="M0 87c39 1 15-36 41-45 13-4 30 12 49 2-6 17-28 23-37 12C42 65 73 82 58 96c-13 14-35 7-58 21Z" fill={mid} />
    <path d="M0 111c20-7 59-5 58-26 0-13-22-16-10-31 16-18 33 4 52-12v16c-11 14-30 10-37 11 5 14 13 24-2 37-15 9-39 9-61 27Z" fill={light} opacity=".84" />
    <path d="M0 132q31-18 62-18t38-23v59H0Z" fill={ink} />
    <path d="M0 75 100 43v66H0Z" fill={dots} />
  </>,
  'print-watchful': ({ ink, light, low, mid, dots }) => <>
    <path d="M0 39 100 62v45L0 88Z" fill={mid} /><path d="M0 93 100 108v42H0Z" fill={low} />
    <path d="M-4 70Q44 38 106 83 43 123-4 70Z" fill={ink} />
    <path d="M0 73Q52 54 102 83 47 106 0 73Z" fill={light} />
    <circle cx="60" cy="79" r="18" fill={low} /><circle cx="60" cy="79" r="9" fill={ink} />
    <circle cx="64" cy="73" r="4" fill={light} />
    <path d="M0 95 100 83v37H0Z" fill={dots} />
  </>,
  'print-snow': ({ ink, light, mid, low, dots }) => <>
    <path d="M0 43q28 9 58-3t42 0v110H0Z" fill={low} />
    <path d="m0 102 41-47 16 11 16-16 27 27v73H0Z" fill={mid} />
    <path d="M0 120 46 92l9 7 45-24v75H0Z" fill={light} />
    <path d="M0 105 41 55l14 13-13-1-10 20Zm60-23 13-32 27 28-31-18Z" fill={ink} />
    {line('M10 39h2m19-2h2m35 13h2m19-2h3m-80 50h3m19-60h4', light, 2.6)}
    <path d="M0 119 100 86v45H0Z" fill={dots} />
  </>,
  'print-lamp': ({ ink, light, mid, low, dots }) => <>
    <path d="M58 63 97 150H7Z" fill={mid} opacity=".72" />
    <path d="M58 0v41" stroke={ink} strokeWidth="4" />
    <path d="M45 39h27l11 21 7 7H28l8-9Z" fill={ink} />
    <path d="M27 66h64v7H27Z" fill={light} />
    <path d="M20 143 56 77 46 144Z" fill={light} opacity=".36" />
    <path d="M0 136 100 113v37H0Z" fill={low} />
    <path d="M0 102 100 77v73H0Z" fill={dots} />
  </>,
  'print-crown': ({ ink, light, mid, low, dots }) => <>
    <path d="M0 89 100 43v47L0 129Z" fill={mid} />
    <path d="M0 124 100 76v74H0Z" fill={low} />
    <g transform="rotate(-13 51 80)">
      <path d="M16 43 39 68 52 35l13 34 24-23-10 60H28Z" fill={ink} />
      <path d="m21 52 19 23 12-28 12 28 20-21-7 43H30Z" fill={light} />
      <path d="M28 95h50v12H28Z" fill={mid} />
      <path d="m51 74 7 8-7 9-7-9Z" fill={ink} />
    </g>
    <path d="M0 117 100 97v53H0Z" fill={dots} />
  </>,
  'print-fire': ({ ink, light, mid, low, dots }) => <>
    <path d="M0 121 100 81v69H0Z" fill={low} />
    <path d="M41 139C5 113 27 96 24 77q12 9 13 20C52 66 46 57 60 30c0 20 24 43 10 63q13-4 15-14 12 31-6 51Z" fill={ink} />
    <path d="M46 135c-26-23-14-37-14-40q11 7 12 13c14-20 8-38 17-57 1 17 17 28 7 60q13-3 15-13 5 21-13 37Z" fill={light} />
    <path d="M52 137q-10-16 9-33-2 11 8 21l-5 12Z" fill={mid} />
    <path d="M0 117 100 82v68H0Z" fill={dots} />
  </>,
  'print-storm': ({ ink, light, mid, low, dots }) => <>
    <path d="M0 39q19 3 32-5 20-14 43-6l25 8v30q-19 5-44-2T0 79Z" fill={ink} />
    <path d="M0 117 100 88v62H0Z" fill={low} />
    <path d="M0 117 100 88v11L0 122Z" fill={mid} />
    <path d="m62 45-25 44 19-4-15 40 37-52-21 5 20-35Z" fill={light} />
    {line('M5 89l8-15m1 28 10-18m1 27 8-13m46 12 13-22m-4 32 12-21', mid, 2)}
    <path d="M0 103 100 78v64H0Z" fill={dots} />
  </>,
  'print-room': ({ ink, light, mid, low, dots }) => <>
    <path d="M0 0 63 25v119L0 131Z" fill={low} />
    <path d="M67 15 96 6v73l-29 8Z" fill={light} />
    <path d="M81 11v73M67 49l29-8" fill="none" stroke={ink} strokeWidth="3.5" />
    <path d="M67 87 96 79 67 150H1Z" fill={mid} /><path d="M7 150 60 106h5l-24 44Z" fill={light} />
    <path d="M24 83v35h32v13H15V83Zm20 42h5v25h-5Zm-25 2h5v23h-5Z" fill={ink} />
    <path d="M0 111 100 83v67H0Z" fill={dots} />
  </>,
  'print-relay': ({ ink, light, low, mid, dots }) => <>
    <path d="M0 120 100 84v66H0Z" fill={low} />
    <path d="M19 124 50 38l23 89-16 2-6-26-17 23Z" fill={ink} stroke={mid} strokeWidth="2.6" />
    {line('M37 106l25-27m-31 41 34-27m-18-38 9 35-15-9', light, 2)}
    {line('M17 64c11-16 35-24 56-20M23 74c9-16 31-26 51-25M35 82c6-12 26-23 41-25', light, 3)}
    <path d="M0 132 100 95v55H0Z" fill={dots} />
  </>,
  'print-antenna': ({ ink, light, low, mid, dots }) => <>
    <path d="M0 95 100 69v81H0Z" fill={mid} opacity=".42" />
    <path d="M48 148 60 46l5-3-8 105Z" fill={ink} stroke={light} strokeWidth="2" />
    {line('M20 39 95 68M28 52l45-17M42 56l46-20M59 63l37-17M36 46l-13 16M85 67l-7 14', light, 3)}
    <path d="m0 144 22-22 11 2 5-10 16 5 20-7 26 8v30H0Z" fill={low} />
    <path d="M0 131 100 103v47H0Z" fill={dots} />
  </>,
  'print-wedding-arch': ({ ink, light, low, mid, dots }) => <>
    <path d="M0 124 55 99l45 9v42H0Z" fill={mid} />
    {line('M23 128V64c0-47 54-47 54 0v64', ink, 10)}
    {line('M24 126V63c0-44 52-44 52 0v62', light, 2.5)}
    <path d="m15 66 3-11 9 4 6-11 8 3-2 12-11 3-2 12-13-2Zm45-33 13 7 3-5 7 8-1 14-8 3-10-10-9-1 1-9Z" fill={low} />
    <path d="m0 146 100-29v33H0Z" fill={dots} />
  </>,
};
