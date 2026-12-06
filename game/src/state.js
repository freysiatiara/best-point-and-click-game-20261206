// state.js — the whole game state: where Mira stands, what she carries,
// which puzzle steps are done, and what the owl remembers about her.
import { GROUND_Y } from './config.js';

export function createGameState() {
  return {
    // Mira's position and walk target (x only; she walks along the ground).
    miraX: 180,
    miraY: GROUND_Y,
    walkTargetX: null,
    facing: 1, // 1 = right, -1 = left
    walking: false,
    walkBob: 0,
    // Puzzle flags.
    hasKey: false,
    chestUnlocked: false,
    chestOpen: false,
    hasApple: false,
    hasOil: false,
    owlFed: false,
    owlAwake: false,
    hasFeather: false,
    lanternOiled: false,
    lanternWound: false,
    lanternLit: false,
    gameWon: false,
    // Inventory: objects Mira carries, shown in the strip.
    inventory: [
      { id: 'old-lantern', name: 'Old Lantern', kind: 'lantern' },
      { id: 'firefly-jar', name: 'Firefly Jar', kind: 'jar' },
    ],
    selectedItem: null, // inventory id currently selected, or null
    // Dialogue queue: { speaker, line } entries, shown one at a time.
    dialogueQueue: [],
    dialogue: null, // current { speaker, line } or null
    // Pending action: run after Mira finishes walking to a hotspot.
    pendingAction: null,
    // Stats and UI.
    moves: 0,
    startedAt: Date.now(),
    elapsedSeconds: 0,
    muted: false,
    showHelp: false,
    hoveredHotspot: null,
    hoveredItem: null,
    mouseX: 0,
    mouseY: 0,
    // Shot mode: a frozen, deterministic scene for screenshots.
    shotMode: null,
    frozenTime: 0,
  };
}

export function addItem(state, item) {
  if (!state.inventory.some((entry) => entry.id === item.id)) {
    state.inventory.push(item);
  }
}

export function removeItem(state, itemId) {
  state.inventory = state.inventory.filter((entry) => entry.id !== itemId);
  if (state.selectedItem === itemId) state.selectedItem = null;
}

export function hasItem(state, itemId) {
  return state.inventory.some((entry) => entry.id === itemId);
}

export function countMoves(state) {
  state.moves += 1;
}
