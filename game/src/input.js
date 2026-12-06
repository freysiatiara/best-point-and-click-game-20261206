// input.js — mouse and keyboard: hover a hotspot to see what it is, click
// the ground to walk, click a hotspot to use it, click an inventory object
// to select it and then a hotspot to use it there.
import { CANVAS_HEIGHT, CANVAS_WIDTH, GROUND_Y } from './config.js';
import { advanceDialogue } from './dialogue.js';
import { inventorySlots, topButtonAt } from './render.js';
import { hotspotAt } from './world.js';

export function toGameCoords(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * CANVAS_WIDTH,
    y: ((clientY - rect.top) / rect.height) * CANVAS_HEIGHT,
  };
}

export function handlePointerMove(state, canvas, clientX, clientY) {
  const pos = toGameCoords(canvas, clientX, clientY);
  state.mouseX = pos.x;
  state.mouseY = pos.y;
  const hotspot = hotspotAt(pos.x, pos.y, state);
  state.hoveredHotspot = hotspot ? hotspot.id : null;
  canvas.style.cursor = hotspot ? 'pointer' : 'default';
}

export function handleClick(state, canvas, clientX, clientY, actions) {
  const pos = toGameCoords(canvas, clientX, clientY);
  // Top bar buttons.
  const button = topButtonAt(pos.x, pos.y);
  if (button === 'sound') {
    state.muted = !state.muted;
    return;
  }
  if (button === 'help') {
    state.showHelp = !state.showHelp;
    return;
  }
  if (state.showHelp) {
    state.showHelp = false;
    return;
  }
  // A finished game restarts on click.
  if (state.gameWon && !state.dialogue) {
    actions.restart();
    return;
  }
  // Dialogue advances first.
  if (state.dialogue) {
    advanceDialogue(state);
    return;
  }
  // Inventory slots.
  for (const slot of inventorySlots(state)) {
    if (pos.x >= slot.x && pos.x <= slot.x + slot.w && pos.y >= slot.y && pos.y <= slot.y + slot.h) {
      const item = state.inventory[slot.index];
      if (item) {
        state.selectedItem = state.selectedItem === item.id ? null : item.id;
        actions.playSound('step');
      }
      return;
    }
  }
  // Hotspots.
  const hotspot = hotspotAt(pos.x, pos.y, state);
  if (hotspot) {
    if (state.selectedItem) {
      actions.useItem(state.selectedItem, hotspot);
    } else {
      actions.walkToHotspot(hotspot);
    }
    return;
  }
  // Empty ground: walk there (clamped to the orchard).
  if (pos.y > GROUND_Y - 60 && pos.y < CANVAS_HEIGHT - 90) {
    actions.walkTo(Math.max(60, Math.min(CANVAS_WIDTH - 60, pos.x)));
  }
}

export function handleKey(state, key, actions) {
  if (key === 'Escape') {
    if (state.showHelp) state.showHelp = false;
    else if (state.selectedItem) state.selectedItem = null;
    else if (state.dialogue) advanceDialogue(state);
  }
  if (key === ' ' || key === 'Enter') {
    if (state.dialogue) advanceDialogue(state);
  }
  if (key >= '1' && key <= '6') {
    const item = state.inventory[Number(key) - 1];
    if (item) state.selectedItem = state.selectedItem === item.id ? null : item.id;
  }
  if (key.toLowerCase() === 'm') state.muted = !state.muted;
  if (key.toLowerCase() === 'h') state.showHelp = !state.showHelp;
  if (key.toLowerCase() === 'r') actions.restart();
}
