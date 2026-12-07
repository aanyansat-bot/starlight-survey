// Seeded sector generation for Starlight Survey: six planets and five
// drifting asteroids, placed by a small deterministic RNG so the same seed
// always charts the same sector and a new seed charts a new one.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Every planet is a place worth reaching: a name, a colour, a discovery
// the log records on first landing, and what it gives the ship.
export const PLANET_TYPES = [
  {
    key: 'ferrum',
    name: 'Ferrum Prime',
    color: '#c96f3b',
    blurb: 'Rust-red iron world',
    find: 'rich iron ore veins',
    ore: 40,
    fuel: 20,
    credits: 60,
  },
  {
    key: 'glacies',
    name: 'Glacies',
    color: '#7fd4e8',
    blurb: 'Frozen water world',
    find: 'deep ice fields, refined into fuel',
    ore: 10,
    fuel: 60,
    credits: 50,
  },
  {
    key: 'aurelia',
    name: 'Aurelia',
    color: '#e8c33c',
    blurb: 'Gold-veined desert world',
    find: 'gold seams glinting in the dunes',
    ore: 25,
    fuel: 25,
    credits: 120,
  },
  {
    key: 'verdant',
    name: 'Verdant',
    color: '#5ec96a',
    blurb: 'Living jungle world',
    find: 'alien flora — first biosigns of the sector',
    ore: 10,
    fuel: 30,
    credits: 90,
  },
  {
    key: 'relic',
    name: "The Ancients' Relic",
    color: '#b678e8',
    blurb: 'A dead monument in orbit',
    find: 'an Ancient relic, humming with old power',
    ore: 0,
    fuel: 15,
    credits: 150,
    relic: true,
  },
  {
    key: 'signal',
    name: 'The Whisper Signal',
    color: '#e87fb0',
    blurb: 'A signal with no sender',
    find: 'an alien signal — something out there is awake',
    ore: 0,
    fuel: 15,
    credits: 150,
    relic: true,
  },
];

export const MAP_W = 880;
export const MAP_H = 560;

export function generateSector(seed) {
  const rnd = mulberry32(seed);
  const planets = PLANET_TYPES.map((type, i) => {
    // Spread planets across the map with a seeded jitter, keeping them
    // clear of the edges and of each other.
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = 120 + col * 320 + (rnd() - 0.5) * 160;
    const y = 120 + row * 300 + (rnd() - 0.5) * 140;
    return {
      ...type,
      x: Math.round(x),
      y: Math.round(y),
      r: 20 + Math.round(rnd() * 10),
      visited: false,
      // Yields vary a little per run so no two sectors pay alike.
      oreYield: type.ore + Math.round(rnd() * 10),
      fuelYield: type.fuel + Math.round(rnd() * 10),
      creditYield: type.credits + Math.round(rnd() * 20),
      dockOkAt: 0, // ticks until the ship may dock here again (prevents re-docking while departing)
    };
  });
  const asteroids = [];
  for (let i = 0; i < 5; i++) {
    asteroids.push({
      x: 60 + rnd() * (MAP_W - 120),
      y: 60 + rnd() * (MAP_H - 120),
      r: 10 + Math.round(rnd() * 7),
      vx: (rnd() - 0.5) * 0.5,
      vy: (rnd() - 0.5) * 0.5,
    });
  }
  const stars = [];
  for (let i = 0; i < 110; i++) {
    stars.push({
      x: rnd() * MAP_W,
      y: rnd() * MAP_H,
      r: rnd() < 0.85 ? 1 : 2,
      a: 0.3 + rnd() * 0.7,
    });
  }
  return { planets, asteroids, stars };
}
