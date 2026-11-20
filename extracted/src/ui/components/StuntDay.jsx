// "Doing it yourself": the day, around the screen that draws it.
//
// The split is on purpose (Maxi / ChatGPT, 8 Nov): the screen draws the floor and records what the
// player pressed, and nothing else. This deals the board, says how long the take is, and scores the
// log the screen hands back — with the same rules the screen played by (systems/career/stuntfloor.js
// act, scoreRun). So whoever draws the screen cannot change a number by drawing it differently.
// The contract: extracted/docs/handoffs/stunt-minefield-screen.md.
import { useState, useRef } from 'react';
import { dealFloor, secondsFor, scoreRun } from '../../systems/career/stuntfloor.js';
import { StuntFloorScreen } from './StuntFloorScreen.jsx';

export function StuntDay({ difficulty = 1, genre, onResult }) {
  const [board] = useState(() => dealFloor(difficulty));
  const seconds = secondsFor(difficulty);
  const sent = useRef(false);
  const finish = (log) => {
    if (sent.current) return;
    sent.current = true;
    onResult(scoreRun(board, log, seconds).score);
  };
  return <StuntFloorScreen board={board} seconds={seconds} genre={genre} onDone={finish} />;
}
