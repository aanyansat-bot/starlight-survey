// Keyboard and mouse for Starlight Survey: arrows/WASD thrust, Space
// brakes, click a planet to set an autopilot course, click empty space to
// clear it. P pauses, M mutes, Enter starts.
import { MAP_W, MAP_H } from './world.js';

export function bindInput(game, actions) {
  const keys = new Set();
  const input = { up: false, down: false, left: false, right: false, brake: false };

  function syncInput() {
    input.up = keys.has('arrowup') || keys.has('w');
    input.down = keys.has('arrowdown') || keys.has('s');
    input.left = keys.has('arrowleft') || keys.has('a');
    input.right = keys.has('arrowright') || keys.has('d');
    input.brake = keys.has(' ');
  }

  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) {
      e.preventDefault();
    }
    if (k === 'p') {
      if (game.phase === 'playing') actions.pause();
      else if (game.phase === 'paused') actions.resume();
      return;
    }
    if (k === 'm') {
      actions.toggleMute();
      return;
    }
    if (k === 'enter') {
      if (game.phase === 'start' || game.phase === 'won' || game.phase === 'over') {
        actions.start();
      } else if (game.phase === 'paused') {
        actions.resume();
      }
      return;
    }
    keys.add(k);
    syncInput();
  });
  window.addEventListener('keyup', (e) => {
    keys.delete(e.key.toLowerCase());
    syncInput();
  });

  const canvas = document.getElementById('map');
  canvas.addEventListener('click', (e) => {
    if (game.phase !== 'playing') return;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * MAP_W;
    const y = ((e.clientY - rect.top) / rect.height) * MAP_H;
    let hit = null;
    for (const p of game.sector.planets) {
      if (Math.hypot(x - p.x, y - p.y) < p.r + 14) {
        hit = p;
        break;
      }
    }
    game.target = hit;
  });

  return input;
}
