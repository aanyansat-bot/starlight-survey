// Drawing Starlight Survey: the star map on canvas, the HUD numbers, the
// discovery log, and the start / win / game-over overlays.
import { MAP_W, MAP_H } from './world.js';
import { FUEL_MAX, logTime } from './game.js';

const $ = (id) => document.getElementById(id);
const canvas = $('map');
const ctx = canvas.getContext('2d');

export const overlayBtnEl = $('overlayBtn');
export const pauseBtn = $('pauseBtn');
export const muteBtn = $('muteBtn');

function drawShip(g) {
  const s = g.ship;
  ctx.save();
  ctx.translate(s.x, s.y);
  ctx.rotate(s.angle);
  if (g.thrusting) {
    ctx.fillStyle = '#ffb347';
    ctx.beginPath();
    ctx.moveTo(-12, 5);
    ctx.lineTo(-22 - Math.random() * 6, 0);
    ctx.lineTo(-12, -5);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#e8ecf4';
  ctx.beginPath();
  ctx.moveTo(16, 0);
  ctx.lineTo(-10, 9);
  ctx.lineTo(-6, 0);
  ctx.lineTo(-10, -9);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#57b6ff';
  ctx.beginPath();
  ctx.arc(4, 0, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPlanets(g) {
  for (const p of g.sector.planets) {
    // Orbit ring for charted planets, dashed ring for the autopilot target.
    if (g.target === p) {
      ctx.strokeStyle = '#ffd94d';
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r + 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    const grad = ctx.createRadialGradient(
      p.x - p.r * 0.3, p.y - p.r * 0.3, p.r * 0.1, p.x, p.y, p.r,
    );
    grad.addColorStop(0, p.color);
    grad.addColorStop(1, '#101018');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = p.visited ? '#7be495' : '#ffffff55';
    ctx.lineWidth = p.visited ? 2.5 : 1.5;
    ctx.stroke();
    ctx.lineWidth = 1;
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(p.name, p.x, p.y - p.r - 8);
    if (p.visited) {
      ctx.fillStyle = '#7be495';
      ctx.font = 'bold 12px system-ui, sans-serif';
      ctx.fillText('✓ CHARTED', p.x, p.y + p.r + 16);
    } else if (p.relic) {
      ctx.fillStyle = '#ffd94d';
      ctx.font = '12px system-ui, sans-serif';
      ctx.fillText('◆ relic', p.x, p.y + p.r + 16);
    }
  }
}

function drawAsteroids(g) {
  ctx.fillStyle = '#8a8f9e';
  for (const a of g.sector.asteroids) {
    ctx.beginPath();
    ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6b7080';
    ctx.beginPath();
    ctx.arc(a.x - a.r * 0.3, a.y - a.r * 0.2, a.r * 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a8f9e';
  }
}

export function render(game) {
  // --- Star map ---
  ctx.fillStyle = '#070a18';
  ctx.fillRect(0, 0, MAP_W, MAP_H);
  for (const s of game.sector.stars) {
    ctx.globalAlpha = s.a;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(s.x, s.y, s.r, s.r);
  }
  ctx.globalAlpha = 1;
  drawAsteroids(game);
  drawPlanets(game);
  drawShip(game);

  // Course line to the autopilot target.
  if (game.target && game.phase === 'playing') {
    ctx.strokeStyle = '#ffd94d88';
    ctx.setLineDash([4, 8]);
    ctx.beginPath();
    ctx.moveTo(game.ship.x, game.ship.y);
    ctx.lineTo(game.target.x, game.target.y);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Banner message (dock, scrape, too fast) for a few seconds.
  if (game.message && game.now - game.messageAt < 180) {
    ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle =
      game.messageKind === 'bad' ? '#ff7a7a' : game.messageKind === 'good' ? '#7be495' : '#fff';
    ctx.fillText(game.message, MAP_W / 2, 30);
  }

  // --- HUD ---
  $('fuelBar').style.width = Math.max(0, (game.fuel / FUEL_MAX) * 100) + '%';
  $('fuelBar').style.background =
    game.fuel < 25 ? '#ff5d5d' : game.fuel < 50 ? '#ffb347' : '#57d977';
  $('fuelNum').textContent = Math.ceil(game.fuel);
  $('oreNum').textContent = game.ore;
  $('creditsNum').textContent = game.credits;
  $('scoreNum').textContent = game.score;
  $('chartNum').textContent = game.charted + ' / ' + game.sector.planets.length;
  $('relicNum').textContent = game.relics + ' / 2';
  $('timeNum').textContent = logTime(game);

  // --- Discovery log: newest first ---
  const logEl = $('log');
  const entries = game.log.slice(-8).reverse();
  logEl.innerHTML = entries
    .map(
      (e) =>
        '<div class="log-line"><span class="log-t">' +
        String(Math.floor(e.t / 60)) + ':' + String(Math.floor(e.t % 60)).padStart(2, '0') +
        '</span> ' + escapeHtml(e.text) + '</div>',
    )
    .join('') || '<div class="log-line dim">No discoveries yet — fly to a planet.</div>';

  // --- Objective ---
  $('objective').textContent =
    game.phase === 'won'
      ? 'Survey complete! Every planet charted.'
      : 'Chart all ' + game.sector.planets.length + ' planets (' + game.charted + ' done)';

  // --- Overlay ---
  const overlay = $('overlay');
  const title = $('overlayTitle');
  const text = $('overlayText');
  const stats = $('overlayStats');
  const best = $('overlayBest');
  if (game.phase === 'start') {
    overlay.hidden = false;
    title.textContent = '🚀 STARLIGHT SURVEY';
    text.innerHTML =
      'Pilot the survey ship <b>SS Kestrel</b> across the Far Reaches. ' +
      'Land on every planet, log what you find, and mind your fuel — ' +
      'run dry out here and nobody comes looking.';
    stats.innerHTML = '';
    best.textContent = '';
    overlayBtnEl.textContent = '▶ Launch survey';
  } else if (game.phase === 'won') {
    overlay.hidden = false;
    title.textContent = '🌟 SURVEY COMPLETE';
    text.textContent = game.overReason;
    stats.innerHTML =
      'Score <b>' + game.score + '</b> · Credits <b>' + game.credits +
      '</b> · Ore <b>' + game.ore + '</b> · Relics <b>' + game.relics +
      '</b> · Time <b>' + logTime(game) + '</b>';
    best.textContent = 'Best score this session: ' + game.best;
    overlayBtnEl.textContent = '↻ Survey a new sector';
  } else if (game.phase === 'over') {
    overlay.hidden = false;
    title.textContent = '🛰️ SURVEY LOST';
    text.textContent = game.overReason;
    stats.innerHTML =
      'Score <b>' + game.score + '</b> · Planets charted <b>' + game.charted +
      ' / ' + game.sector.planets.length + '</b> · Credits <b>' + game.credits + '</b>';
    best.textContent = 'Best score this session: ' + game.best;
    overlayBtnEl.textContent = '↻ Try again';
  } else if (game.phase === 'paused') {
    overlay.hidden = false;
    title.textContent = '⏸ PAUSED';
    text.textContent = 'The Kestrel holds position. Take a breath, Captain.';
    stats.innerHTML = '';
    best.textContent = '';
    overlayBtnEl.textContent = '▶ Resume';
  } else {
    overlay.hidden = true;
  }
  muteBtn.textContent = game.muted ? '🔇 Muted' : '🔊 Sound';
}

function escapeHtml(s) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}
