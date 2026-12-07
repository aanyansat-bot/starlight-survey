// Deterministic screenshot states (?shot=start|map|landed|win&seed=1).
// Each preset arranges the game with the game's own state shape and lets
// the normal renderer draw it, so a screenshot is a real render of the
// game — never a mock-up. Shot mode freezes the loop (game.frozen) so the
// state does not move between load and the screenshot.
import { log, showMessage } from './game.js';

function parkShip(game, planet) {
  const d = Math.hypot(game.ship.x - planet.x, game.ship.y - planet.y) || 1;
  game.ship.x = planet.x + ((game.ship.x - planet.x) / d) * (planet.r + 14);
  game.ship.y = planet.y + ((game.ship.y - planet.y) / d) * (planet.r + 14);
  game.ship.vx = 0;
  game.ship.vy = 0;
  game.ship.angle = Math.atan2(planet.y - game.ship.y, planet.x - game.ship.x);
}

export function applyShot(game, shot) {
  game.frozen = true;
  if (shot === 'start') {
    game.phase = 'start';
    game.ship.x = 440;
    game.ship.y = 470;
    game.ship.angle = -Math.PI / 2;
    log(game, 'Survey launched. Chart all six planets.');
    return;
  }
  if (shot === 'map') {
    game.phase = 'playing';
    game.score = 220;
    game.credits = 170;
    game.ore = 50;
    game.fuel = 62;
    game.charted = 2;
    game.elapsed = 96;
    game.sector.planets[0].visited = true;
    game.sector.planets[1].visited = true;
    game.ship.x = 430;
    game.ship.y = 300;
    game.ship.vx = 1.4;
    game.ship.vy = -0.8;
    game.ship.angle = Math.atan2(-0.8, 1.4);
    game.target = game.sector.planets[2];
    game.elapsed = 41;
    log(game, 'Landed on Ferrum Prime: found rich iron ore veins (+40 ore, +15 fuel, +60 credits).');
    game.elapsed = 78;
    log(game, 'Landed on Glacies: found deep ice fields, refined into fuel (+10 ore, +60 fuel, +50 credits).');
    game.elapsed = 96;
    log(game, 'Course set for Aurelia.');
    showMessage(game, 'Course set for Aurelia', 'good');
    return;
  }
  if (shot === 'landed') {
    game.phase = 'playing';
    game.score = 580;
    game.credits = 380;
    game.ore = 85;
    game.fuel = 88;
    game.charted = 4;
    game.relics = 1;
    game.elapsed = 214;
    game.sector.planets[0].visited = true;
    game.sector.planets[1].visited = true;
    game.sector.planets[2].visited = true;
    game.sector.planets[4].visited = true;
    // Park on the planet's upper-left edge so the CHARTED label stays clear.
    game.ship.x = game.sector.planets[4].x - 40;
    game.ship.y = game.sector.planets[4].y - 40;
    parkShip(game, game.sector.planets[4]);
    game.elapsed = 52;
    log(game, 'Landed on Ferrum Prime: found rich iron ore veins (+40 ore, +15 fuel, +60 credits).');
    game.elapsed = 118;
    log(game, 'Landed on Glacies: found deep ice fields, refined into fuel (+10 ore, +60 fuel, +50 credits).');
    game.elapsed = 171;
    log(game, 'Landed on Aurelia: found gold seams glinting in the dunes (+25 ore, +20 fuel, +120 credits).');
    game.elapsed = 209;
    log(game, "Landed on The Ancients' Relic: found an Ancient relic, humming with old power (+0 ore, +10 fuel, +150 credits).");
    game.elapsed = 214;
    log(game, 'Relic secured! +100 score.');
    showMessage(game, "Charted The Ancients' Relic! +150 credits", 'good');
    return;
  }
  if (shot === 'win') {
    game.phase = 'won';
    game.score = 1250;
    game.credits = 640;
    game.ore = 110;
    game.fuel = 74;
    game.charted = 6;
    game.relics = 2;
    game.elapsed = 240;
    game.best = 1250;
    for (const p of game.sector.planets) p.visited = true;
    game.ship.x = 440;
    game.ship.y = 280;
    game.ship.angle = -Math.PI / 3;
    game.overReason =
      'SURVEY COMPLETE — all six planets charted! +200 win bonus, +60 time bonus.';
    game.elapsed = 232;
    log(game, 'Landed on The Whisper Signal: found an alien signal — something out there is awake (+0 ore, +10 fuel, +150 credits).');
    game.elapsed = 236;
    log(game, 'Relic secured! +100 score.');
    game.elapsed = 240;
    log(game, 'SURVEY COMPLETE — all six planets charted! +200 win bonus, +60 time bonus.');
    return;
  }
  game.frozen = false;
}
