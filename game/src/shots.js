// shots.js — deterministic screenshot scenes: each shot sets the game to a
// fixed, complete moment and freezes the animation clock, so the picture
// the maker takes is a real render of this game's own code.
import { queueLines } from './dialogue.js';
import { addItem } from './state.js';

// ?shot=start — the opening: Mira at the gate, lantern dark, owl asleep.
export function applyStartShot(state) {
  state.shotMode = 'start';
  state.frozenTime = 2.4;
  state.miraX = 430;
  queueLines(state, 'Mira', 'The Great Lantern has gone dark, and night is coming. I have to light her before the fireflies lose their way home.');
}

// ?shot=play — mid-game: key and apple collected, owl awake and talking,
// inventory full, three hotspots glowing.
export function applyPlayShot(state) {
  state.shotMode = 'play';
  state.frozenTime = 5.1;
  state.miraX = 470;
  state.facing = 1;
  state.hasKey = true;
  state.chestUnlocked = true;
  state.chestOpen = true;
  state.hasApple = true;
  state.hasOil = true;
  state.owlFed = true;
  state.owlAwake = true;
  state.hasFeather = true;
  addItem(state, { id: 'brass-key', name: 'Brass Key', kind: 'key' });
  addItem(state, { id: 'moon-apple', name: 'Moon Apple', kind: 'apple' });
  addItem(state, { id: 'oil-can', name: 'Oil Can', kind: 'oil' });
  addItem(state, { id: 'clockwork-feather', name: 'Clockwork Feather', kind: 'feather' });
  state.selectedItem = 'moon-apple';
  queueLines(state, 'Owl', 'A moon apple... for me? Oh! Oh, my gears! I am AWAKE, little keeper!');
}

// ?shot=chest — the chest open, golden glow, Mira beside it.
export function applyChestShot(state) {
  state.shotMode = 'chest';
  state.frozenTime = 3.7;
  state.miraX = 840;
  state.facing = 1;
  state.hasKey = true;
  state.chestUnlocked = true;
  state.chestOpen = true;
  state.hasApple = true;
  state.hasOil = true;
  addItem(state, { id: 'moon-apple', name: 'Moon Apple', kind: 'apple' });
  addItem(state, { id: 'oil-can', name: 'Oil Can', kind: 'oil' });
  queueLines(state, 'Mira', 'Inside: a moon apple, still glowing, and a can of lantern oil. The owl will love this apple.');
}

// ?shot=end — the lantern lit, fireflies home, Mira beneath the gold light.
export function applyEndShot(state) {
  state.shotMode = 'end';
  state.frozenTime = 8.2;
  state.miraX = 700;
  state.facing = -1;
  state.hasKey = true;
  state.chestUnlocked = true;
  state.chestOpen = true;
  state.hasApple = true;
  state.hasOil = true;
  state.owlFed = true;
  state.owlAwake = true;
  state.hasFeather = true;
  state.lanternOiled = true;
  state.lanternWound = true;
  state.lanternLit = true;
  state.gameWon = true;
  state.moves = 14;
  queueLines(state, 'Mira', 'The Great Lantern burns gold again — and every firefly in the orchard is coming home.');
}

export function applyShot(state, name) {
  const shots = {
    start: applyStartShot,
    play: applyPlayShot,
    chest: applyChestShot,
    end: applyEndShot,
  };
  const apply = shots[name];
  if (apply) apply(state);
}
