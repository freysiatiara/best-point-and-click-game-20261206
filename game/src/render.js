// render.js — paints the whole orchard on one canvas: dusk sky, moon apple
// tree, clockwork owl, great lantern, chest, gate, Mira, fireflies, the
// inventory strip and the dialogue box. Everything is drawn, nothing loaded.
import { CANVAS_HEIGHT, CANVAS_WIDTH, GROUND_Y, INVENTORY_HEIGHT, INVENTORY_Y, PALETTE } from './config.js';
import { visibleHotspots } from './world.js';

// Deterministic pseudo-random from an index, so screenshots never flicker.
function hashRand(i) {
  const v = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
}

const STARS = Array.from({ length: 90 }, (_, i) => ({
  x: hashRand(i) * CANVAS_WIDTH,
  y: hashRand(i + 500) * 300,
  r: 0.6 + hashRand(i + 900) * 1.6,
  tw: hashRand(i + 1300),
}));

const FIREFLIES = Array.from({ length: 26 }, (_, i) => ({
  x: 60 + hashRand(i + 200) * 1160,
  y: 380 + hashRand(i + 700) * 220,
  phase: hashRand(i + 1100) * Math.PI * 2,
  speed: 0.4 + hashRand(i + 1500) * 0.8,
}));

export function render(ctx, state, timeMs) {
  const t = state.shotMode ? state.frozenTime : timeMs / 1000;
  drawSky(ctx, state, t);
  drawHills(ctx);
  drawGround(ctx, state, t);
  drawGate(ctx, state, t);
  drawAppleTree(ctx, state, t);
  drawChest(ctx, state, t);
  drawLanternPost(ctx, state, t);
  drawOwl(ctx, state, t);
  drawBrassKey(ctx, state, t);
  drawFireflies(ctx, state, t);
  drawMira(ctx, state, t);
  drawHotspotMarkers(ctx, state, t);
  drawTopBar(ctx, state);
  drawInventory(ctx, state);
  drawDialogue(ctx, state);
  if (state.showHelp) drawHelp(ctx);
  if (state.gameWon) drawWinBanner(ctx, state, t);
}

function drawSky(ctx, state, t) {
  const grad = ctx.createLinearGradient(0, 0, 0, 620);
  grad.addColorStop(0, PALETTE.skyTop);
  grad.addColorStop(0.45, PALETTE.skyMid);
  grad.addColorStop(0.8, PALETTE.skyLow);
  grad.addColorStop(1, PALETTE.horizon);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS_WIDTH, 640);
  // Stars, gently twinkling.
  for (const star of STARS) {
    const alpha = 0.35 + 0.55 * Math.abs(Math.sin(t * 0.7 + star.tw * 6));
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Moon with a soft halo.
  const moonX = 1080;
  const moonY = 110;
  const halo = ctx.createRadialGradient(moonX, moonY, 20, moonX, moonY, 130);
  halo.addColorStop(0, 'rgba(255, 233, 176, 0.55)');
  halo.addColorStop(1, 'rgba(255, 233, 176, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(moonX - 140, moonY - 140, 280, 280);
  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath();
  ctx.arc(moonX, moonY, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(214, 178, 120, 0.7)';
  ctx.beginPath();
  ctx.arc(moonX - 14, moonY - 8, 9, 0, Math.PI * 2);
  ctx.arc(moonX + 12, moonY + 14, 6, 0, Math.PI * 2);
  ctx.arc(moonX + 18, moonY - 16, 5, 0, Math.PI * 2);
  ctx.fill();
  // Slow clouds.
  ctx.fillStyle = 'rgba(90, 70, 120, 0.5)';
  for (let i = 0; i < 3; i++) {
    const cx = ((i * 430 + t * 6) % (CANVAS_WIDTH + 300)) - 150;
    const cy = 90 + i * 55;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 120, 22, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 70, cy + 8, 80, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawHills(ctx) {
  ctx.fillStyle = '#2c2340';
  ctx.beginPath();
  ctx.moveTo(0, 520);
  ctx.quadraticCurveTo(300, 440, 640, 510);
  ctx.quadraticCurveTo(980, 570, 1280, 470);
  ctx.lineTo(1280, 640);
  ctx.lineTo(0, 640);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#241c33';
  ctx.beginPath();
  ctx.moveTo(0, 560);
  ctx.quadraticCurveTo(420, 500, 800, 555);
  ctx.quadraticCurveTo(1060, 590, 1280, 540);
  ctx.lineTo(1280, 640);
  ctx.lineTo(0, 640);
  ctx.closePath();
  ctx.fill();
}

function drawGround(ctx, state, t) {
  const grad = ctx.createLinearGradient(0, GROUND_Y - 30, 0, CANVAS_HEIGHT);
  grad.addColorStop(0, PALETTE.groundTop);
  grad.addColorStop(1, PALETTE.ground);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y - 10);
  ctx.quadraticCurveTo(640, GROUND_Y - 42, 1280, GROUND_Y - 6);
  ctx.lineTo(1280, CANVAS_HEIGHT);
  ctx.lineTo(0, CANVAS_HEIGHT);
  ctx.closePath();
  ctx.fill();
  // Grass tufts and tiny mushrooms along the ground line.
  ctx.strokeStyle = '#7fae62';
  ctx.lineWidth = 2;
  for (let i = 0; i < 40; i++) {
    const x = hashRand(i + 3000) * CANVAS_WIDTH;
    const y = GROUND_Y - 8 - hashRand(i + 3400) * 14;
    ctx.beginPath();
    ctx.moveTo(x, y + 8);
    ctx.lineTo(x - 3, y);
    ctx.moveTo(x + 3, y + 8);
    ctx.lineTo(x + 5, y + 1);
    ctx.stroke();
  }
  ctx.fillStyle = '#c65b4e';
  for (const mx of [120, 700, 1120]) {
    ctx.beginPath();
    ctx.arc(mx, GROUND_Y - 4, 6, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(mx - 2, GROUND_Y - 4, 4, 8);
  }
}

function drawAppleTree(ctx, state, t) {
  // Trunk, leaning left, with a knotted hollow.
  ctx.strokeStyle = PALETTE.treeTrunk;
  ctx.lineCap = 'round';
  ctx.lineWidth = 34;
  ctx.beginPath();
  ctx.moveTo(210, GROUND_Y);
  ctx.quadraticCurveTo(190, 420, 230, 300);
  ctx.stroke();
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.moveTo(215, 420);
  ctx.quadraticCurveTo(150, 350, 120, 300);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(220, 380);
  ctx.quadraticCurveTo(300, 330, 340, 270);
  ctx.stroke();
  ctx.fillStyle = '#2a1a12';
  ctx.beginPath();
  ctx.ellipse(212, 470, 12, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  // Canopy: layered blobs for a painted look.
  const blobs = [
    [230, 220, 130, PALETTE.treeLeafDark],
    [150, 260, 90, PALETTE.treeLeaf],
    [320, 250, 95, PALETTE.treeLeaf],
    [230, 170, 100, PALETTE.treeLeafLight],
    [180, 200, 70, PALETTE.treeLeafLight],
    [290, 190, 75, PALETTE.treeLeaf],
  ];
  for (const [x, y, r, color] of blobs) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // Glowing moon apples, gently pulsing.
  const apples = [[150, 250], [260, 200], [320, 290], [200, 160], [350, 230]];
  for (let i = 0; i < apples.length; i++) {
    const [ax, ay] = apples[i];
    const pulse = 0.7 + 0.3 * Math.sin(t * 2 + i * 1.3);
    const glow = ctx.createRadialGradient(ax, ay, 2, ax, ay, 26);
    glow.addColorStop(0, `rgba(255, 215, 106, ${0.85 * pulse})`);
    glow.addColorStop(1, 'rgba(255, 215, 106, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(ax - 26, ay - 26, 52, 52);
    ctx.fillStyle = PALETTE.appleGlow;
    ctx.beginPath();
    ctx.arc(ax, ay, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(ax - 3, ay - 3, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  // A wooden sign nailed to the trunk.
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(196, 500, 92, 30);
  ctx.strokeStyle = '#4a2f1a';
  ctx.lineWidth = 2;
  ctx.strokeRect(196, 500, 92, 30);
  ctx.fillStyle = '#f5ead2';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('MOON APPLES', 242, 519);
}

function drawGate(ctx, state, t) {
  // Old stone arch at the far right, vines over it.
  ctx.strokeStyle = '#5a4a6a';
  ctx.lineWidth = 16;
  ctx.beginPath();
  ctx.moveTo(1120, GROUND_Y);
  ctx.lineTo(1120, 420);
  ctx.quadraticCurveTo(1150, 380, 1190, 380);
  ctx.quadraticCurveTo(1230, 380, 1250, 420);
  ctx.lineTo(1250, GROUND_Y);
  ctx.stroke();
  ctx.fillStyle = '#6b5a7a';
  ctx.fillRect(1112, 412, 16, 8);
  ctx.fillRect(1242, 412, 16, 8);
  ctx.strokeStyle = PALETTE.treeLeaf;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(1120, 430);
  ctx.quadraticCurveTo(1160, 400, 1200, 415);
  ctx.quadraticCurveTo(1230, 428, 1250, 405);
  ctx.stroke();
  ctx.fillStyle = state.lanternLit ? '#ffe9a8' : '#3a3048';
  ctx.beginPath();
  ctx.arc(1185, 470, 26 + (state.lanternLit ? 3 * Math.sin(t * 3) : 0), 0, Math.PI * 2);
  ctx.fill();
}

function drawChest(ctx, state, t) {
  const x = 985;
  const y = 500;
  ctx.save();
  ctx.translate(x, y);
  // Body.
  ctx.fillStyle = PALETTE.chestWood;
  ctx.beginPath();
  ctx.roundRect(-52, -8, 104, 52, 6);
  ctx.fill();
  ctx.strokeStyle = '#3a2410';
  ctx.lineWidth = 3;
  ctx.stroke();
  // Lid: closed dome, or open and swung back.
  ctx.fillStyle = '#7d4f2c';
  ctx.beginPath();
  if (state.chestOpen) {
    ctx.moveTo(-52, -8);
    ctx.lineTo(-78, -58);
    ctx.lineTo(26, -58);
    ctx.lineTo(52, -8);
    ctx.closePath();
  } else {
    ctx.moveTo(-52, -8);
    ctx.quadraticCurveTo(0, -52, 52, -8);
    ctx.closePath();
  }
  ctx.fill();
  ctx.stroke();
  // Brass bands and lock.
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(-8, -8, 16, 52);
  if (!state.chestUnlocked) {
    ctx.fillStyle = PALETTE.brassDark;
    ctx.beginPath();
    ctx.arc(0, 6, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(0, 2, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-2, 4, 4, 10);
  }
  // Golden glow spilling out when open.
  if (state.chestOpen) {
    const glow = ctx.createRadialGradient(0, -20, 4, 0, -20, 60);
    glow.addColorStop(0, 'rgba(255, 215, 106, 0.9)');
    glow.addColorStop(1, 'rgba(255, 215, 106, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(-60, -80, 120, 120);
  }
  ctx.restore();
}

function drawLanternPost(ctx, state, t) {
  const x = 770;
  const baseY = GROUND_Y;
  // Post and curved arm.
  ctx.strokeStyle = '#2e2438';
  ctx.lineCap = 'round';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(x, baseY);
  ctx.lineTo(x, 330);
  ctx.quadraticCurveTo(x, 290, x + 52, 292);
  ctx.stroke();
  ctx.fillStyle = '#3a2f4a';
  ctx.beginPath();
  ctx.ellipse(x, baseY, 34, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  // Hanging lantern.
  const lx = x + 52;
  const ly = 330;
  const sway = Math.sin(t * 0.9) * 3;
  ctx.save();
  ctx.translate(lx + sway, ly);
  if (state.lanternLit) {
    const glow = ctx.createRadialGradient(0, 0, 10, 0, 0, 190);
    glow.addColorStop(0, 'rgba(255, 214, 120, 0.75)');
    glow.addColorStop(1, 'rgba(255, 214, 120, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(-190, -190, 380, 380);
  }
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -28);
  ctx.lineTo(0, -14);
  ctx.stroke();
  ctx.fillStyle = '#1c1426';
  ctx.beginPath();
  ctx.moveTo(-20, -14);
  ctx.lineTo(20, -14);
  ctx.lineTo(14, 26);
  ctx.lineTo(-14, 26);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = state.lanternLit ? PALETTE.lanternGlass : '#4a3a55';
  ctx.beginPath();
  ctx.moveTo(-14, -8);
  ctx.lineTo(14, -8);
  ctx.lineTo(10, 20);
  ctx.lineTo(-10, 20);
  ctx.closePath();
  ctx.fill();
  if (state.lanternLit) {
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath();
    ctx.ellipse(0, 6, 5, 9, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  ctx.strokeRect(-16, -14, 32, 40);
  ctx.beginPath();
  ctx.moveTo(-16, -14);
  ctx.lineTo(16, -14);
  ctx.stroke();
  ctx.restore();
}

function drawOwl(ctx, state, t) {
  // Perched on the branch of the small dead tree beside the lantern.
  const x = 560;
  const y = 330;
  ctx.save();
  ctx.translate(x, y);
  // Branch.
  ctx.strokeStyle = '#3a2a1e';
  ctx.lineCap = 'round';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(-90, 30);
  ctx.quadraticCurveTo(0, 12, 90, 26);
  ctx.stroke();
  // Brass clockwork gears on her chest, turning slowly when awake.
  const gearSpin = state.owlAwake ? t * 0.8 : 0;
  ctx.fillStyle = PALETTE.owlBody;
  ctx.beginPath();
  ctx.ellipse(0, 0, 42, 52, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.owlBelly;
  ctx.beginPath();
  ctx.ellipse(0, 14, 28, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  // Ear tufts.
  ctx.fillStyle = PALETTE.owlBody;
  ctx.beginPath();
  ctx.moveTo(-34, -38);
  ctx.lineTo(-24, -62);
  ctx.lineTo(-12, -40);
  ctx.closePath();
  ctx.moveTo(34, -38);
  ctx.lineTo(24, -62);
  ctx.lineTo(12, -40);
  ctx.closePath();
  ctx.fill();
  // Gears.
  ctx.save();
  ctx.translate(0, 8);
  ctx.rotate(gearSpin);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  for (let i = 0; i < 8; i++) {
    ctx.rotate(Math.PI / 4);
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(0, -19);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(0, 0, 11, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  // Eyes: closed curves asleep, wide gold eyes awake.
  if (state.owlAwake) {
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(-16, -22, 11, 0, Math.PI * 2);
    ctx.arc(16, -22, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2a1a08';
    ctx.beginPath();
    ctx.arc(-15, -22, 5, 0, Math.PI * 2);
    ctx.arc(17, -22, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd76a';
    ctx.beginPath();
    ctx.arc(-14, -24, 2, 0, Math.PI * 2);
    ctx.arc(18, -24, 2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.strokeStyle = '#2a1a08';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-16, -22, 8, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.arc(16, -22, 8, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    // Sleeping "Z"s drifting up.
    ctx.fillStyle = '#c9bba0';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.textAlign = 'left';
    const zOff = (t * 14) % 30;
    ctx.globalAlpha = 1 - zOff / 34;
    ctx.fillText('Z', 34, -44 - zOff);
    ctx.fillText('z', 48, -30 - zOff * 0.7);
    ctx.globalAlpha = 1;
  }
  // Beak and feet.
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.moveTo(-6, -12);
  ctx.lineTo(6, -12);
  ctx.lineTo(0, -2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-14, 50);
  ctx.lineTo(-14, 58);
  ctx.moveTo(14, 50);
  ctx.lineTo(14, 58);
  ctx.stroke();
  ctx.restore();
}

function drawBrassKey(ctx, state, t) {
  if (state.hasKey) return;
  const x = 318;
  const y = 300;
  const bob = Math.sin(t * 1.6) * 4;
  // Hanging from a nail on the tree by a ribbon.
  ctx.strokeStyle = '#a34a3a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y - 46);
  ctx.lineTo(x, y - 18 + bob);
  ctx.stroke();
  const glow = ctx.createRadialGradient(x, y + bob, 2, x, y + bob, 40);
  glow.addColorStop(0, 'rgba(255, 215, 106, 0.8)');
  glow.addColorStop(1, 'rgba(255, 215, 106, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 40, y - 40 + bob, 80, 80);
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.rotate(Math.sin(t * 1.2) * 0.15);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(-8, -8, 9, 0, Math.PI * 2);
  ctx.moveTo(0, 0);
  ctx.lineTo(16, 16);
  ctx.moveTo(10, 10);
  ctx.lineTo(16, 4);
  ctx.moveTo(14, 14);
  ctx.lineTo(20, 8);
  ctx.stroke();
  ctx.restore();
}

function drawFireflies(ctx, state, t) {
  const count = state.lanternLit ? FIREFLIES.length : 12;
  for (let i = 0; i < count; i++) {
    const fly = FIREFLIES[i];
    const fx = fly.x + Math.sin(t * fly.speed + fly.phase) * 26;
    const fy = fly.y + Math.cos(t * fly.speed * 0.8 + fly.phase) * 14;
    const glow = 0.35 + 0.65 * Math.abs(Math.sin(t * 2 + fly.phase * 3));
    const g = ctx.createRadialGradient(fx, fy, 1, fx, fy, 12);
    g.addColorStop(0, `rgba(255, 240, 150, ${0.9 * glow})`);
    g.addColorStop(1, 'rgba(255, 240, 150, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(fx - 12, fy - 12, 24, 24);
    ctx.fillStyle = '#fff3a0';
    ctx.beginPath();
    ctx.arc(fx, fy, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawMira(ctx, state, t) {
  const x = state.miraX;
  const bob = state.walking ? Math.abs(Math.sin(t * 10)) * 4 : Math.sin(t * 1.8) * 1.5;
  const y = GROUND_Y - bob;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(state.facing, 1);
  // Shadow.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, bob, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Cloak.
  ctx.fillStyle = PALETTE.miraCloak;
  ctx.beginPath();
  ctx.moveTo(0, -78);
  ctx.quadraticCurveTo(16, -70, 18, -40);
  ctx.lineTo(22, 0);
  ctx.lineTo(-22, 0);
  ctx.lineTo(-18, -40);
  ctx.quadraticCurveTo(-16, -70, 0, -78);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a34a3a';
  ctx.beginPath();
  ctx.moveTo(-18, -40);
  ctx.lineTo(18, -40);
  ctx.lineTo(20, -28);
  ctx.lineTo(-20, -28);
  ctx.closePath();
  ctx.fill();
  // Head, hair, hood rim.
  ctx.fillStyle = PALETTE.miraSkin;
  ctx.beginPath();
  ctx.arc(2, -86, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.miraHair;
  ctx.beginPath();
  ctx.arc(0, -90, 14, Math.PI * 0.9, Math.PI * 2.1);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-12, -88);
  ctx.quadraticCurveTo(-20, -60, -12, -52);
  ctx.lineTo(-6, -70);
  ctx.closePath();
  ctx.fill();
  // Eye.
  ctx.fillStyle = '#2a1a08';
  ctx.beginPath();
  ctx.arc(8, -86, 2, 0, Math.PI * 2);
  ctx.fill();
  // Little lantern swinging in her hand.
  const swing = state.walking ? Math.sin(t * 10) * 6 : Math.sin(t * 1.8) * 3;
  ctx.strokeStyle = '#2e2438';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(16, -44);
  ctx.lineTo(24 + swing * 0.3, -26);
  ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.arc(25 + swing * 0.3, -20, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(25 + swing * 0.3, -20, 6, 0, Math.PI * 2);
  ctx.stroke();
  // Walking legs.
  if (state.walking) {
    const step = Math.sin(t * 10) * 8;
    ctx.strokeStyle = '#3a2a1e';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-4, -4);
    ctx.lineTo(-4 + step, 0);
    ctx.moveTo(6, -4);
    ctx.lineTo(6 - step, 0);
    ctx.stroke();
  }
  ctx.restore();
}

function drawHotspotMarkers(ctx, state, t) {
  const spots = visibleHotspots(state);
  for (const spot of spots) {
    const pulse = 0.55 + 0.45 * Math.sin(t * 2.4 + spot.x);
    // Pulsing gold ring so the hotspot reads as usable at a glance.
    ctx.strokeStyle = `rgba(255, 215, 106, ${0.9 * pulse})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(spot.x, spot.y, 12 + 3 * pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = `rgba(255, 215, 106, ${0.9 * pulse})`;
    ctx.beginPath();
    ctx.arc(spot.x, spot.y, 3.5, 0, Math.PI * 2);
    ctx.fill();
    // Name tag: always in shot mode, on hover otherwise.
    const showTag = state.shotMode || state.hoveredHotspot === spot.id;
    if (showTag) {
      ctx.font = 'bold 14px Georgia, serif';
      const w = ctx.measureText(spot.name).width + 18;
      const tx = Math.max(8, Math.min(CANVAS_WIDTH - w - 8, spot.x - w / 2));
      const ty = spot.y - 34;
      ctx.fillStyle = 'rgba(20, 16, 36, 0.88)';
      ctx.beginPath();
      ctx.roundRect(tx, ty, w, 24, 6);
      ctx.fill();
      ctx.strokeStyle = PALETTE.brass;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = PALETTE.text;
      ctx.textAlign = 'center';
      ctx.fillText(spot.name, tx + w / 2, ty + 17);
    }
  }
  // Cursor label near the mouse: verb + hotspot name.
  if (!state.shotMode && state.hoveredHotspot) {
    const spot = spots.find((entry) => entry.id === state.hoveredHotspot);
    if (spot) {
      const label = `${spot.verb} ${spot.name}`;
      ctx.font = 'bold 14px Georgia, serif';
      const w = ctx.measureText(label).width + 18;
      const lx = Math.max(8, Math.min(CANVAS_WIDTH - w - 8, state.mouseX + 16));
      const ly = Math.max(8, state.mouseY - 34);
      ctx.fillStyle = 'rgba(20, 16, 36, 0.92)';
      ctx.beginPath();
      ctx.roundRect(lx, ly, w, 26, 6);
      ctx.fill();
      ctx.strokeStyle = PALETTE.brass;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = '#ffe9a8';
      ctx.textAlign = 'left';
      ctx.fillText(label, lx + 9, ly + 18);
    }
  }
}

function drawTopBar(ctx, state) {
  ctx.fillStyle = 'rgba(20, 16, 36, 0.72)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, 40);
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('Mira and the Clockwork Orchard', 16, 26);
  ctx.font = '14px Georgia, serif';
  ctx.fillStyle = PALETTE.textDim;
  ctx.textAlign = 'right';
  const minutes = Math.floor(state.elapsedSeconds / 60);
  const seconds = String(state.elapsedSeconds % 60).padStart(2, '0');
  ctx.fillText(`Moves ${state.moves}   ${minutes}:${seconds}`, CANVAS_WIDTH - 140, 26);
  // Sound and help buttons.
  drawTopButton(ctx, CANVAS_WIDTH - 124, 6, 46, 28, state.muted ? 'Muted' : 'Sound');
  drawTopButton(ctx, CANVAS_WIDTH - 66, 6, 28, 28, '?');
}

function drawTopButton(ctx, x, y, w, h, label) {
  ctx.fillStyle = 'rgba(90, 70, 120, 0.9)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 6);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + h / 2 + 4);
}

export function topButtonAt(x, y) {
  if (y >= 6 && y <= 34) {
    if (x >= CANVAS_WIDTH - 124 && x <= CANVAS_WIDTH - 78) return 'sound';
    if (x >= CANVAS_WIDTH - 66 && x <= CANVAS_WIDTH - 38) return 'help';
  }
  return null;
}

// Draw one inventory item's icon at (cx, cy), about 40px across.
export function drawItemIcon(ctx, kind, cx, cy, scale = 1) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  if (kind === 'key') {
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(-7, -7, 7, 0, Math.PI * 2);
    ctx.moveTo(0, 0);
    ctx.lineTo(12, 12);
    ctx.moveTo(7, 7);
    ctx.lineTo(12, 2);
    ctx.moveTo(10, 10);
    ctx.lineTo(15, 5);
    ctx.stroke();
  } else if (kind === 'apple') {
    const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 18);
    glow.addColorStop(0, 'rgba(255, 215, 106, 0.8)');
    glow.addColorStop(1, 'rgba(255, 215, 106, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(-18, -18, 36, 36);
    ctx.fillStyle = PALETTE.appleGlow;
    ctx.beginPath();
    ctx.arc(0, 2, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#5a7a3a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.quadraticCurveTo(2, -14, 6, -15);
    ctx.stroke();
  } else if (kind === 'oil') {
    ctx.fillStyle = '#8a8a9a';
    ctx.beginPath();
    ctx.roundRect(-11, -6, 22, 20, 4);
    ctx.fill();
    ctx.fillStyle = '#6a6a7a';
    ctx.beginPath();
    ctx.moveTo(6, -6);
    ctx.lineTo(14, -14);
    ctx.lineTo(18, -12);
    ctx.lineTo(12, -2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(-4, -12, 8, 6);
  } else if (kind === 'feather') {
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-10, 14);
    ctx.quadraticCurveTo(0, 0, 12, -14);
    ctx.stroke();
    ctx.fillStyle = '#e8dcc0';
    ctx.beginPath();
    ctx.ellipse(2, -2, 7, 14, 0.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(2, -2, 7, 14, 0.7, 0, Math.PI * 2);
    ctx.stroke();
  } else if (kind === 'jar') {
    ctx.fillStyle = 'rgba(180, 220, 255, 0.5)';
    ctx.beginPath();
    ctx.roundRect(-10, -12, 20, 26, 6);
    ctx.fill();
    ctx.strokeStyle = '#c9bba0';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#fff3a0';
    ctx.beginPath();
    ctx.arc(-3, 0, 3, 0, Math.PI * 2);
    ctx.arc(5, 6, 2.5, 0, Math.PI * 2);
    ctx.arc(2, -5, 2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Old lantern.
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, -12, 5, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = '#3a2f4a';
    ctx.beginPath();
    ctx.roundRect(-9, -8, 18, 20, 3);
    ctx.fill();
    ctx.fillStyle = '#8a7a55';
    ctx.beginPath();
    ctx.roundRect(-5, -4, 10, 12, 2);
    ctx.fill();
  }
  ctx.restore();
}

export function inventorySlots(state) {
  const slots = [];
  const slotW = 64;
  const gap = 10;
  const totalW = 6 * slotW + 5 * gap;
  const startX = (CANVAS_WIDTH - totalW) / 2;
  for (let i = 0; i < 6; i++) {
    slots.push({ x: startX + i * (slotW + gap), y: INVENTORY_Y + 6, w: slotW, h: 56, index: i });
  }
  return slots;
}

function drawInventory(ctx, state) {
  ctx.fillStyle = PALETTE.inventoryBg;
  ctx.fillRect(0, INVENTORY_Y, CANVAS_WIDTH, INVENTORY_HEIGHT);
  ctx.strokeStyle = PALETTE.inventoryBorder;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, INVENTORY_Y);
  ctx.lineTo(CANVAS_WIDTH, INVENTORY_Y);
  ctx.stroke();
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('INVENTORY', 16, INVENTORY_Y + 26);
  ctx.font = '12px Georgia, serif';
  ctx.fillText(state.selectedItem ? 'Click a hotspot to use the selected item — click it again to put it away.' : 'Click an object to pick it up, then click it here to use it.', 16, INVENTORY_Y + 48);
  const slots = inventorySlots(state);
  for (const slot of slots) {
    const item = state.inventory[slot.index];
    const selected = item && state.selectedItem === item.id;
    ctx.fillStyle = selected ? 'rgba(255, 215, 106, 0.25)' : 'rgba(255, 255, 255, 0.06)';
    ctx.beginPath();
    ctx.roundRect(slot.x, slot.y, slot.w, slot.h, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.hotspotGlow : PALETTE.inventoryBorder;
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.stroke();
    if (item) {
      drawItemIcon(ctx, item.kind, slot.x + slot.w / 2, slot.y + 22);
      // Item name, wrapped to two lines so long names stay inside the slot.
      ctx.fillStyle = PALETTE.text;
      ctx.font = '10px Georgia, serif';
      ctx.textAlign = 'center';
      const words = item.name.split(' ');
      if (words.length > 1 && ctx.measureText(item.name).width > slot.w - 6) {
        ctx.fillText(words[0], slot.x + slot.w / 2, slot.y + 44);
        ctx.fillText(words.slice(1).join(' '), slot.x + slot.w / 2, slot.y + 55);
      } else {
        ctx.fillText(item.name, slot.x + slot.w / 2, slot.y + 50);
      }
    }
  }
}

function drawDialogue(ctx, state) {
  if (!state.dialogue) return;
  const boxW = 880;
  const boxH = 92;
  const boxX = (CANVAS_WIDTH - boxW) / 2;
  const boxY = INVENTORY_Y - boxH - 14;
  ctx.fillStyle = PALETTE.dialogueBg;
  ctx.beginPath();
  ctx.roundRect(boxX, boxY, boxW, boxH, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.dialogueBorder;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(state.dialogue.speaker, boxX + 20, boxY + 26);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '17px Georgia, serif';
  wrapText(ctx, state.dialogue.line, boxX + 20, boxY + 52, boxW - 40, 24);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = '12px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('click to continue ▸', boxX + boxW - 16, boxY + boxH - 10);
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let lineY = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, lineY);
      line = word;
      lineY += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, lineY);
}

function drawHelp(ctx) {
  ctx.fillStyle = 'rgba(10, 8, 20, 0.72)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  const boxW = 560;
  const boxH = 300;
  const boxX = (CANVAS_WIDTH - boxW) / 2;
  const boxY = (CANVAS_HEIGHT - boxH) / 2;
  ctx.fillStyle = PALETTE.dialogueBg;
  ctx.beginPath();
  ctx.roundRect(boxX, boxY, boxW, boxH, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.dialogueBorder;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('How to play', CANVAS_WIDTH / 2, boxY + 40);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '16px Georgia, serif';
  const lines = [
    'Click the ground and Mira walks there.',
    'Click a glowing hotspot to look, take, talk or use.',
    'Click an inventory object to select it,',
    'then click a hotspot to use it there.',
    'Feed the owl. Oil the lantern. Wind her.',
    'Then light the Great Lantern before nightfall.',
    '',
    'Click anywhere to close this help.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, CANVAS_WIDTH / 2, boxY + 80 + i * 26));
}

function drawWinBanner(ctx, state, t) {
  const glow = 0.7 + 0.3 * Math.sin(t * 2);
  ctx.fillStyle = `rgba(20, 14, 4, ${0.45 * glow})`;
  ctx.fillRect(0, 130, CANVAS_WIDTH, 120);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('The Orchard Glows Again!', CANVAS_WIDTH / 2, 185);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '19px Georgia, serif';
  ctx.fillText(
    `Mira lit the Great Lantern in ${state.moves} moves — the fireflies are home. Click to play again.`,
    CANVAS_WIDTH / 2,
    222,
  );
}
