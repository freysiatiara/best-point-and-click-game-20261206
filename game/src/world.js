// world.js — the orchard's hotspots and the puzzle logic: what happens when
// Mira walks to a hotspot, and what happens when she uses an item on one.
// Every puzzle is solved from the story, never by combining everything.
import {
  addItem,
  countMoves,
  hasItem,
  removeItem,
} from './state.js';
import {
  appleGivenLines,
  chestLockedLines,
  chestOpenedLines,
  clearDialogue,
  introLines,
  keyTakenLines,
  lanternLitLines,
  lanternNeedsOilLines,
  lanternOiledLines,
  lanternWoundLines,
  owlGreetingLines,
  queueDialogue,
  queueLines,
  wrongComboLines,
} from './dialogue.js';

// Hotspots: name, walk-to point, click circle, and a short verb for the cursor.
export const HOTSPOTS = [
  { id: 'brass-key', name: 'Brass Key', verb: 'Take', x: 318, y: 300, r: 34, walkX: 330 },
  { id: 'apple-tree', name: 'Moon Apple Tree', verb: 'Look', x: 190, y: 250, r: 60, walkX: 210 },
  { id: 'owl', name: 'Clockwork Owl', verb: 'Talk', x: 560, y: 330, r: 52, walkX: 520 },
  { id: 'chest', name: 'Old Chest', verb: 'Open', x: 985, y: 500, r: 56, walkX: 930 },
  { id: 'lantern', name: 'Great Lantern', verb: 'Light', x: 770, y: 330, r: 58, walkX: 760 },
  { id: 'gate', name: 'Orchard Gate', verb: 'Look', x: 1150, y: 430, r: 48, walkX: 1100 },
];

export function hotspotAt(x, y, state) {
  for (const hotspot of HOTSPOTS) {
    if (hotspot.id === 'brass-key' && state.hasKey) continue;
    const dx = x - hotspot.x;
    const dy = y - hotspot.y;
    if (dx * dx + dy * dy <= hotspot.r * hotspot.r) return hotspot;
  }
  return null;
}

export function visibleHotspots(state) {
  return HOTSPOTS.filter((hotspot) => !(hotspot.id === 'brass-key' && state.hasKey));
}

// Mira has arrived at a hotspot: do the interaction.
export function interactHotspot(state, hotspot, playSound) {
  countMoves(state);
  clearDialogue(state);
  switch (hotspot.id) {
    case 'brass-key': {
      state.hasKey = true;
      addItem(state, { id: 'brass-key', name: 'Brass Key', kind: 'key' });
      queueLines(state, ...keyTakenLines());
      playSound('pickup');
      break;
    }
    case 'apple-tree': {
      if (state.hasApple || state.owlFed) {
        queueDialogue(state, 'Mira', 'The moon apples glow like small lanterns. One was enough — the rest belong to the tree.');
      } else if (state.chestOpen) {
        queueDialogue(state, 'Mira', 'The apples up there are out of reach. The one in the chest is mine to give.');
      } else {
        queueDialogue(state, 'Mira', 'Moon apples, glowing on the high branches. Too high to reach — and the owl is asleep below them.');
      }
      break;
    }
    case 'owl': {
      const lines = owlGreetingLines(state);
      queueLines(state, lines[0], lines.slice(1));
      playSound('hoot');
      break;
    }
    case 'chest': {
      if (state.chestOpen) {
        queueDialogue(state, 'Mira', 'The chest stands open and empty now. Its apples and oil are doing their work.');
      } else if (!state.chestUnlocked) {
        queueLines(state, ...chestLockedLines());
      } else {
        openChest(state, playSound);
      }
      break;
    }
    case 'lantern': {
      lightLantern(state, playSound);
      break;
    }
    case 'gate': {
      if (state.lanternLit) {
        queueDialogue(state, 'Mira', 'The gate stands open and the road home glows gold. The fireflies found their way.');
      } else {
        queueDialogue(state, 'Mira', 'The orchard gate. Beyond it the dark road waits — but first, the lantern.');
      }
      break;
    }
    default:
      break;
  }
}

function openChest(state, playSound) {
  state.chestOpen = true;
  addItem(state, { id: 'moon-apple', name: 'Moon Apple', kind: 'apple' });
  addItem(state, { id: 'oil-can', name: 'Oil Can', kind: 'oil' });
  state.hasApple = true;
  state.hasOil = true;
  queueLines(state, ...chestOpenedLines());
  playSound('open');
}

// Using an inventory item on a hotspot.
export function useItemOnHotspot(state, itemId, hotspot, playSound) {
  countMoves(state);
  clearDialogue(state);
  state.selectedItem = null;
  const itemName = itemDisplayName(itemId);
  if (hotspot.id === 'chest' && itemId === 'brass-key' && !state.chestUnlocked) {
    state.chestUnlocked = true;
    removeItem(state, 'brass-key');
    queueDialogue(state, 'Mira', 'Click! The owl-shaped lock springs open. The chest is mine now.');
    playSound('unlock');
    return;
  }
  if (hotspot.id === 'chest' && itemId === 'brass-key' && state.chestUnlocked) {
    openChest(state, playSound);
    return;
  }
  if (hotspot.id === 'owl' && itemId === 'moon-apple') {
    state.owlFed = true;
    state.owlAwake = true;
    removeItem(state, 'moon-apple');
    addItem(state, { id: 'clockwork-feather', name: 'Clockwork Feather', kind: 'feather' });
    state.hasFeather = true;
    queueLines(state, ...appleGivenLines());
    playSound('chime');
    return;
  }
  if (hotspot.id === 'lantern' && itemId === 'oil-can' && !state.lanternOiled) {
    state.lanternOiled = true;
    removeItem(state, 'oil-can');
    queueLines(state, ...lanternOiledLines());
    playSound('pour');
    return;
  }
  if (hotspot.id === 'lantern' && itemId === 'clockwork-feather' && state.lanternOiled && !state.lanternWound) {
    state.lanternWound = true;
    removeItem(state, 'clockwork-feather');
    queueLines(state, ...lanternWoundLines());
    playSound('wind');
    return;
  }
  if (hotspot.id === 'lantern' && itemId === 'clockwork-feather' && !state.lanternOiled) {
    queueDialogue(state, 'Mira', 'The lantern is dry — winding her now would grind her gears. Oil first.');
    return;
  }
  queueLines(state, ...wrongComboLines(itemId, hotspot.name));
  playSound('wrong');
}

// Clicking the lantern itself: light it when it is ready, or explain why not.
function lightLantern(state, playSound) {
  if (state.lanternLit) {
    queueDialogue(state, 'Mira', 'She burns bright and steady. The orchard is safe tonight.');
    return;
  }
  if (!state.lanternOiled) {
    queueLines(state, ...lanternNeedsOilLines());
    return;
  }
  if (!state.lanternWound) {
    queueDialogue(state, 'Mira', 'She is oiled, but her clockwork heart is still asleep. The feather could wind her.');
    return;
  }
  state.lanternLit = true;
  state.gameWon = true;
  queueLines(state, ...lanternLitLines());
  playSound('win');
}

export function itemDisplayName(itemId) {
  const names = {
    'old-lantern': 'Old Lantern',
    'firefly-jar': 'Firefly Jar',
    'brass-key': 'Brass Key',
    'moon-apple': 'Moon Apple',
    'oil-can': 'Oil Can',
    'clockwork-feather': 'Clockwork Feather',
  };
  return names[itemId] ?? itemId;
}

export function startGame(state, playSound) {
  queueLines(state, ...introLines());
  playSound('start');
}

export function hasWon(state) {
  return state.gameWon;
}
