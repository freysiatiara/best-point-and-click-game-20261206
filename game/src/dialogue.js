// dialogue.js — every spoken line in the game, and the owl's memory:
// what she says depends on what Mira has already done for her.
export function queueDialogue(state, speaker, line) {
  state.dialogueQueue.push({ speaker, line });
  if (!state.dialogue) advanceDialogue(state);
}

export function queueLines(state, speaker, ...lines) {
  for (const line of lines.flat()) state.dialogueQueue.push({ speaker, line });
  if (!state.dialogue) advanceDialogue(state);
}

export function advanceDialogue(state) {
  state.dialogue = state.dialogueQueue.shift() ?? null;
}

export function clearDialogue(state) {
  state.dialogue = null;
  state.dialogueQueue = [];
}

// Lines for first meeting the owl. She remembers being fed afterwards.
export function owlGreetingLines(state) {
  if (state.owlAwake) {
    if (state.lanternLit) return ['Mira', 'The orchard glows again. Thank you, little keeper.'];
    if (state.lanternWound) return ['Owl', 'The gears are turning, Mira. Now light it — the fireflies are waiting.'];
    if (state.lanternOiled) return ['Owl', 'The lantern drinks the oil happily. Wind her with the feather, and she will sing.'];
    return ['Owl', 'My feather still hums with clockwork. The Great Lantern needs oil first, then a winding.'];
  }
  if (state.owlFed) return ['Owl', 'Zzz... five more minutes... the moon can wait...'];
  return ['Owl', 'Zzz... no visitors... unless you brought a moon apple...'];
}

export function keyTakenLines() {
  return ['Mira', 'The brass key! It still hums with the orchard\u2019s old clockwork.'];
}

export function chestLockedLines() {
  return ['Mira', 'Locked tight. The keyhole is shaped like a tiny owl — the brass key should fit.'];
}

export function chestOpenedLines() {
  return [
    'Mira',
    'Inside: a moon apple, still glowing, and a can of lantern oil. The owl will love this apple.',
  ];
}

export function appleGivenLines() {
  return [
    'Owl',
    'A moon apple... for me? Oh! Oh, my gears! I am AWAKE, little keeper!',
    'Owl',
    'Take my clockwork feather. It winds anything that has forgotten how to tick.',
  ];
}

export function lanternNeedsOilLines() {
  return ['Mira', 'The Great Lantern is dry as old bone. She needs oil before she can burn.'];
}

export function lanternOiledLines() {
  return ['Mira', 'The oil sinks in. Now the lantern needs winding — the clockwork feather should do it.'];
}

export function lanternWoundLines() {
  return ['Owl', 'Hear that? Tick... tick... tick... She remembers her song now. Light her, Mira!'];
}

export function lanternLitLines() {
  return [
    'Mira',
    'The Great Lantern burns gold again — and every firefly in the orchard is coming home.',
  ];
}

export function wrongComboLines(itemName, targetName) {
  const lines = {
    'old-lantern': `The ${targetName} does not need my old lantern. It has waited a hundred years for its own light.`,
    'firefly-jar': `The fireflies in my jar blink at the ${targetName}. Not yet — they are saving their light.`,
    'brass-key': `The brass key does not fit the ${targetName}. It was made for one lock only.`,
    'moon-apple': `The ${targetName} has no appetite for moon apples. Only the owl dreams of them.`,
    'oil-can': `Pouring oil on the ${targetName} would only make a mess. The lantern is the thirsty one.`,
    'clockwork-feather': `The feather hums near the ${targetName}, but it winds clockwork — not this.`,
  };
  return ['Mira', lines[itemName] ?? `That does not work on the ${targetName}.`];
}

export function introLines() {
  return [
    'Mira',
    'The Great Lantern has gone dark, and night is coming. I have to light her before the fireflies lose their way home.',
  ];
}
