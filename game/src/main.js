// Bootstrap: build the game, wire the controls, run the frame loop.
// Shot mode (?shot=...) freezes the loop for screenshots.
import {
  createGame,
  startGame,
  tick,
  pauseGame,
  resumeGame,
} from './game.js';
import { render, overlayBtnEl, pauseBtn, muteBtn } from './render.js';
import { bindInput } from './input.js';
import { sounds } from './audio.js';
import { applyShot } from './shots.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || (Date.now() % 2147483647);
const game = createGame(seed);
game.best = 0;

const shot = params.get('shot');
if (shot) applyShot(game, shot);

const input = bindInput(game, {
  start() {
    startGame(game);
    render(game);
  },
  pause() {
    pauseGame(game);
    render(game);
  },
  resume() {
    resumeGame(game);
    render(game);
  },
  toggleMute() {
    game.muted = !game.muted;
    render(game);
  },
});

overlayBtnEl.addEventListener('click', () => {
  if (game.phase === 'paused') {
    resumeGame(game);
  } else {
    startGame(game);
  }
  render(game);
});
pauseBtn.addEventListener('click', () => {
  if (game.phase === 'playing') pauseGame(game);
  else if (game.phase === 'paused') resumeGame(game);
  render(game);
});
muteBtn.addEventListener('click', () => {
  game.muted = !game.muted;
  render(game);
});

// Frame loop: one physics tick per frame while playing, plus sounds on
// the events the tick caused.
let last = performance.now();
let acc = 0;
function frame(now) {
  const dt = Math.min(100, now - last);
  last = now;
  if (game.phase === 'playing' && !game.frozen) {
    acc += dt;
    while (acc >= 1000 / 60) {
      acc -= 1000 / 60;
      const before = {
        score: game.score,
        charted: game.charted,
        fuel: game.fuel,
        phase: game.phase,
      };
      tick(game, input);
      if (game.phase === 'won' && before.phase === 'playing') {
        sounds.win(game.muted);
      } else if (game.phase === 'over' && before.phase === 'playing') {
        sounds.over(game.muted);
      } else if (game.charted > before.charted) {
        sounds.discover(game.muted);
      } else if (game.fuel < before.fuel - 5) {
        sounds.scrape(game.muted);
      }
    }
    render(game);
  }
  requestAnimationFrame(frame);
}

render(game);
requestAnimationFrame(frame);
