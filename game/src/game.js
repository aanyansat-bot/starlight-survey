// Starlight Survey's rules, free of the DOM so a scripted playthrough can
// drive it in Node: thrust, autopilot, docking, mining, fuel, asteroids,
// winning by charting every planet and losing by running dry.
import { generateSector, MAP_W, MAP_H } from './world.js';

export const FUEL_MAX = 100;
export const THRUST = 0.22;
export const THRUST_FUEL = 0.18;
export const IDLE_FUEL = 0.004;
export const MAX_SPEED = 3.2;
export const DOCK_SPEED = 1.6;
export const ASTEROID_HIT_FUEL = 8;
export const WIN_BONUS = 200;
export const RELIC_BONUS = 100;

export function createGame(seed) {
  const sector = generateSector(seed);
  return {
    seed,
    phase: 'start', // start | playing | paused | won | over
    frozen: false,
    sector,
    ship: { x: MAP_W / 2, y: MAP_H - 60, vx: 0, vy: 0, angle: -Math.PI / 2 },
    thrusting: false,
    target: null, // planet the autopilot is steering to, or null
    fuel: FUEL_MAX,
    ore: 0,
    credits: 0,
    relics: 0,
    charted: 0,
    score: 0,
    elapsed: 0, // seconds of mission time
    log: [],
    message: '',
    messageKind: '',
    messageAt: 0,
    overReason: '',
    invulnerableUntil: 0,
    now: 0, // ticks since the run began
    muted: false,
    best: 0,
  };
}

export function startGame(game) {
  const fresh = createGame(game.seed);
  Object.assign(game, fresh, { phase: 'playing', best: game.best });
  log(game, 'Survey launched. Chart all six planets.');
}

export function log(game, text) {
  game.log.push({ t: game.elapsed, text });
  if (game.log.length > 40) game.log.shift();
}

export function showMessage(game, text, kind) {
  game.message = text;
  game.messageKind = kind || '';
  game.messageAt = game.now;
}

function fmtTime(sec) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return m + ':' + String(s).padStart(2, '0');
}

export function logTime(game) {
  return fmtTime(game.elapsed);
}

function distance(ax, ay, bx, by) {
  return Math.hypot(ax - bx, ay - by);
}

// One physics tick (called ~60 times a second while playing).
export function tick(game, input) {
  if (game.phase !== 'playing' || game.frozen) return;
  game.now++;
  game.elapsed += 1 / 60;
  const ship = game.ship;

  // Manual thrust: arrow keys / WASD. Autopilot: steer toward the target.
  let ax = 0;
  let ay = 0;
  let thrusting = false;
  if (input) {
    if (input.up) { ay -= THRUST; thrusting = true; }
    if (input.down) { ay += THRUST; thrusting = true; }
    if (input.left) { ax -= THRUST; thrusting = true; }
    if (input.right) { ax += THRUST; thrusting = true; }
    if (input.brake) {
      ship.vx *= 0.9;
      ship.vy *= 0.9;
    }
  }
  if (!thrusting && game.target) {
    const p = game.target;
    const d = distance(ship.x, ship.y, p.x, p.y);
    const speed = Math.hypot(ship.vx, ship.vy);
    if (d > p.r + 26) {
      // Ease off as the planet nears so the ship arrives slow enough to dock.
      const want = Math.max(0.8, Math.min(2.1, d * 0.02));
      const dx = ((p.x - ship.x) / d) * want - ship.vx;
      const dy = ((p.y - ship.y) / d) * want - ship.vy;
      const m = Math.hypot(dx, dy) || 1;
      const push = Math.min(THRUST, m);
      ax += (dx / m) * push;
      ay += (dy / m) * push;
      thrusting = true;
    } else if (speed > 1.0) {
      // Inside the approach ring: brake toward docking speed.
      ax -= (ship.vx / speed) * THRUST;
      ay -= (ship.vy / speed) * THRUST;
      thrusting = true;
    }
  }
  if (thrusting) {
    ship.vx += ax;
    ship.vy += ay;
    const speed = Math.hypot(ship.vx, ship.vy);
    if (speed > MAX_SPEED) {
      ship.vx = (ship.vx / speed) * MAX_SPEED;
      ship.vy = (ship.vy / speed) * MAX_SPEED;
    }
    game.fuel = Math.max(0, game.fuel - THRUST_FUEL);
    if (speed > 0.3) ship.angle = Math.atan2(ship.vy, ship.vx);
  } else {
    game.fuel = Math.max(0, game.fuel - IDLE_FUEL);
  }
  game.thrusting = thrusting;

  ship.x += ship.vx;
  ship.y += ship.vy;

  // The map's edge is a wall of dark: bounce off it, gently.
  if (ship.x < 14) { ship.x = 14; ship.vx = Math.abs(ship.vx) * 0.5; }
  if (ship.x > MAP_W - 14) { ship.x = MAP_W - 14; ship.vx = -Math.abs(ship.vx) * 0.5; }
  if (ship.y < 14) { ship.y = 14; ship.vy = Math.abs(ship.vy) * 0.5; }
  if (ship.y > MAP_H - 14) { ship.y = MAP_H - 14; ship.vy = -Math.abs(ship.vy) * 0.5; }

  // Drifting asteroids: a scrape costs fuel and knocks the ship away.
  for (const a of game.sector.asteroids) {
    a.x += a.vx;
    a.y += a.vy;
    if (a.x < a.r) a.x = MAP_W - a.r;
    if (a.x > MAP_W - a.r) a.x = a.r;
    if (a.y < a.r) a.y = MAP_H - a.r;
    if (a.y > MAP_H - a.r) a.y = a.r;
    if (game.now < game.invulnerableUntil) continue;
    if (distance(ship.x, ship.y, a.x, a.y) < a.r + 12) {
      game.fuel = Math.max(0, game.fuel - ASTEROID_HIT_FUEL);
      const d = distance(ship.x, ship.y, a.x, a.y) || 1;
      ship.vx = ((ship.x - a.x) / d) * 2.4;
      ship.vy = ((ship.y - a.y) / d) * 2.4;
      game.invulnerableUntil = game.now + 60;
      log(game, 'Hull scrape on an asteroid! -' + ASTEROID_HIT_FUEL + ' fuel.');
      showMessage(game, 'Hull scrape! -' + ASTEROID_HIT_FUEL + ' fuel', 'bad');
    }
  }

  // Planets: slow down to dock, or bounce off too fast. A planet just left
  // will not dock again for a few seconds, so departing never re-docks.
  for (const p of game.sector.planets) {
    if (game.now < p.dockOkAt) continue;
    const d = distance(ship.x, ship.y, p.x, p.y);
    if (d < p.r + 12) {
      const speed = Math.hypot(ship.vx, ship.vy);
      if (speed <= DOCK_SPEED) {
        dock(game, p);
      } else {
        const nx = (ship.x - p.x) / (d || 1);
        const ny = (ship.y - p.y) / (d || 1);
        ship.x = p.x + nx * (p.r + 13);
        ship.y = p.y + ny * (p.r + 13);
        ship.vx = nx * 1.2;
        ship.vy = ny * 1.2;
        showMessage(game, 'Too fast to dock — slow down!', 'bad');
      }
      break;
    }
  }

  // Out of fuel, far from help: the survey ends adrift.
  if (game.fuel <= 0) {
    endGame(game, 'Out of fuel — adrift in the dark.');
  }
}

function dock(game, planet) {
  const ship = game.ship;
  game.target = null;
  planet.dockOkAt = game.now + 180; // 3 seconds to clear the planet
  // Park the ship just outside the planet's edge.
  const d = Math.hypot(ship.x - planet.x, ship.y - planet.y) || 1;
  ship.x = planet.x + ((ship.x - planet.x) / d) * (planet.r + 14);
  ship.y = planet.y + ((ship.y - planet.y) / d) * (planet.r + 14);
  ship.vx = 0;
  ship.vy = 0;
  game.fuel = Math.min(FUEL_MAX, game.fuel + planet.fuelYield);
  game.ore += planet.oreYield;
  if (!planet.visited) {
    planet.visited = true;
    game.charted++;
    game.credits += planet.creditYield;
    if (planet.relic) game.relics++;
    log(
      game,
      'Landed on ' + planet.name + ': found ' + planet.find +
        ' (+' + planet.oreYield + ' ore, +' + planet.fuelYield +
        ' fuel, +' + planet.creditYield + ' credits).',
    );
    showMessage(
      game,
      'Charted ' + planet.name + '! +' + planet.creditYield + ' credits',
      'good',
    );
    if (planet.relic) {
      game.score += RELIC_BONUS;
      log(game, 'Relic secured! +' + RELIC_BONUS + ' score.');
    }
  } else {
    log(
      game,
      'Refuelled at ' + planet.name +
        ' (+' + planet.oreYield + ' ore, +' + planet.fuelYield + ' fuel).',
    );
    showMessage(game, 'Refuelled at ' + planet.name, 'good');
  }
  game.score = game.credits + game.relics * RELIC_BONUS + game.charted * 25;
  if (game.charted >= game.sector.planets.length) {
    const timeBonus = Math.max(0, Math.round(300 - game.elapsed));
    game.score += WIN_BONUS + timeBonus;
    endGame(
      game,
      'SURVEY COMPLETE — all six planets charted! +' + WIN_BONUS +
        ' win bonus, +' + timeBonus + ' time bonus.',
      true,
    );
  }
}

export function endGame(game, reason, won) {
  game.phase = won ? 'won' : 'over';
  game.overReason = reason;
  log(game, reason);
  if (game.score > game.best) game.best = game.score;
}

export function pauseGame(game) {
  if (game.phase === 'playing') game.phase = 'paused';
}

export function resumeGame(game) {
  if (game.phase === 'paused') game.phase = 'playing';
}
