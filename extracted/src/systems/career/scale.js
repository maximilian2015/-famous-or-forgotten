// Which scales are pictures and which are television — the one place the game says so. It was written
// out in ten files (release.js isFilm, outcome.js, budget.js, project.js, awards.js, world.js, the
// Diary, the Filmography, the poster), and a list copied ten times is ten answers to one question that
// drift apart the first time somebody adds a scale. Imports nothing, so anything can read it — the
// files that could not import release.js for fear of a cycle included.
export const FILM_SCALES = new Set(['small', 'festival', 'indie', 'feature', 'blockbuster']);
export const TV_SCALES = new Set(['episode', 'recurring', 'prestige']);
export function isFilmScale(scale) { return FILM_SCALES.has(scale); }
export function isTvScale(scale) { return TV_SCALES.has(scale); }
// How long a thing sits between the last day of shooting and opening night, in months (release.js
// postProduction rolls inside it; career/overexposure.js forecasts from the middle of it). Moved here
// from release.js unchanged; career/story.js still keeps its own mirror of it.
export const POST_MONTHS = {
  oneoff: [1, 2], small: [2, 4], indie: [4, 8], festival: [3, 7], episode: [2, 5],
  recurring: [2, 4], prestige: [4, 7], feature: [5, 9], blockbuster: [7, 12],
};
