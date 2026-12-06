// main.js — boots Mira and the Clockwork Orchard: the canvas, the game
// loop, walking, and the ?shot= screenshot mode. No build step, no network.
import { playSound, unlockAudio } from './audio.js';
import { CANVAS_HEIGHT, CANVAS_WIDTH, GROUND_Y, WALK_SPEED } from './config.js';
import { advanceDialogue, clearDialogue } from './dialogue.js';
import { handleClick, handleKey, handlePointerMove } from './input.js';
import { render } from './render.js';
import { applyShot } from './shots.js';
import { createGameState } from './state.js';
import { interactHotspot, startGame, useItemOnHotspot } from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');

let state = createGameState();
let lastTime = 0;
let lastStepSound = 0;

function resizeCanvas() {
  const scale = Math.min(window.innerWidth / CANVAS_WIDTH, window.innerHeight / CANVAS_HEIGHT);
  canvas.width = CANVAS_WIDTH;
  canvas.height = CANVAS_HEIGHT;
  canvas.style.width = `${Math.floor(CANVAS_WIDTH * scale)}px`;
  canvas.style.height = `${Math.floor(CANVAS_HEIGHT * scale)}px`;
}

function sound(name) {
  playSound(state, name);
}

function walkTo(x) {
  state.walkTargetX = x;
  state.walking = true;
  state.facing = x >= state.miraX ? 1 : -1;
}

function walkToHotspot(hotspot) {
  state.pendingAction = () => interactHotspot(state, hotspot, sound);
  walkTo(hotspot.walkX);
}

function useItem(itemId, hotspot) {
  state.pendingAction = null;
  state.walkTargetX = null;
  state.walking = false;
  // Using an item needs Mira near the hotspot: walk first, then use it.
  state.pendingAction = () => useItemOnHotspot(state, itemId, hotspot, sound);
  walkTo(hotspot.walkX);
}

function restart() {
  const muted = state.muted;
  state = createGameState();
  state.muted = muted;
  startGame(state, sound);
}

function update(dt, timeSeconds) {
  if (state.shotMode) return; // screenshots are frozen frames
  state.elapsedSeconds = Math.floor((Date.now() - state.startedAt) / 1000);
  if (state.walking && state.walkTargetX !== null) {
    const dx = state.walkTargetX - state.miraX;
    const step = WALK_SPEED * dt;
    if (Math.abs(dx) <= step) {
      state.miraX = state.walkTargetX;
      state.walking = false;
      state.walkTargetX = null;
      const action = state.pendingAction;
      state.pendingAction = null;
      if (action) action();
    } else {
      state.miraX += Math.sign(dx) * step;
      state.facing = dx > 0 ? 1 : -1;
      if (timeSeconds - lastStepSound > 0.34) {
        lastStepSound = timeSeconds;
        sound('step');
      }
    }
  }
  if (state.dialogue) {
    statusLine.textContent = `${state.dialogue.speaker}: ${state.dialogue.line}`;
  }
}

function loop(timeMs) {
  const dt = Math.min(0.05, (timeMs - lastTime) / 1000 || 0);
  lastTime = timeMs;
  update(dt, timeMs / 1000);
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  render(ctx, state, timeMs);
  requestAnimationFrame(loop);
}

function boot() {
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);
  canvas.addEventListener('pointermove', (event) => {
    handlePointerMove(state, canvas, event.clientX, event.clientY);
  });
  canvas.addEventListener('click', (event) => {
    unlockAudio();
    handleClick(state, canvas, event.clientX, event.clientY, {
      walkTo,
      walkToHotspot,
      useItem,
      restart,
      playSound: sound,
    });
  });
  window.addEventListener('keydown', (event) => {
    handleKey(state, event.key, { restart, playSound: sound });
  });
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (shot) {
    applyShot(state, shot);
    // One frozen frame, painted at once: the screenshot is a real render.
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    render(ctx, state, state.frozenTime * 1000);
    document.title = `Mira and the Clockwork Orchard — ${shot}`;
    return;
  }
  startGame(state, sound);
  requestAnimationFrame(loop);
}

boot();
