// state.js — the whole game state and the three-lock chain it walks.
// Lock 1: the desk drawer keypad (the stopped clock and the tide painting agree: 7:29).
// Lock 2: the sea-chest letter dials (the lantern's flare reveals the word to call).
// Lock 3: the iron padlock on the door (the key the chest was keeping).

export const KEYPAD_CODE = '729';
export const DIAL_WORD = 'MOON';

export function freshState() {
  return {
    startedAt: performance.now(),
    elapsed: 0,
    moves: 0,
    hintsUsed: 0,
    lastProgressAt: performance.now(),
    inventory: [],          // item ids, in the order found
    selected: null,         // item id held in hand
    examined: new Set(),    // hotspot ids looked at closely
    drawerOpen: false,
    crankTaken: false,
    lanternFlared: false,   // crank wound: phosphor writing revealed
    chestOpen: false,
    keyTaken: false,
    padlockOpen: false,
    escaped: false,
    overlay: null,          // 'keypad' | 'dial' | 'painting' | 'clock' | null
    keypadEntry: '',
    dials: ['A', 'A', 'A', 'A'],
    caption: 'The tide bell has stopped. The door is locked three ways. Find a way out before the water takes the stairs.',
    captionAt: performance.now(),
    shake: 0,
    flash: 0,
    hintReady: false,
  };
}

export const ITEMS = {
  coin:    { name: 'Tide coin',   blurb: 'A copper coin, green at the edges. A moon on one side, a wave on the other.' },
  matches: { name: 'Matches',     blurb: 'Three dry matches in a tin box. The tidekeeper trusted these with his life.' },
  crank:   { name: 'Brass crank', blurb: 'It fits the lantern winch on the desk. Winding it raises the flame.' },
  pearl:   { name: 'Tide pearl',  blurb: 'It glows faintly, in time with something far below the floor.' },
  key:     { name: 'Iron key',    blurb: 'Heavy, cold, and exactly the shape of the door padlock.' },
};

export function objectiveOf(s) {
  if (s.escaped) return 'You are out. The tide can have the room.';
  if (s.padlockOpen) return 'Turn the door wheel and go.';
  if (s.keyTaken) return 'Use the iron key on the door padlock.';
  if (s.chestOpen) return 'Take what the sea-chest was keeping.';
  if (s.lanternFlared) return 'The writing names her. Set the sea-chest dials.';
  if (s.crankTaken) return 'Wind the lantern winch with the brass crank.';
  if (s.drawerOpen) return 'Take what the drawer was hiding.';
  if (s.examined.has('clock') || s.examined.has('painting'))
    return 'The room agrees on an hour. Try the drawer keypad.';
  return 'Three locks. Start with what the room is showing you.';
}

export function locksOpen(s) {
  return (s.drawerOpen ? 1 : 0) + (s.chestOpen ? 1 : 0) + (s.padlockOpen ? 1 : 0);
}

export function giveItem(s, id) {
  if (!s.inventory.includes(id)) s.inventory.push(id);
  s.selected = id;
  s.lastProgressAt = performance.now();
}

export function say(s, text) {
  s.caption = text;
  s.captionAt = performance.now();
}

export function progress(s, text) {
  s.moves++;
  s.lastProgressAt = performance.now();
  if (text) say(s, text);
}

export function scoreOf(s) {
  const base = 3000;
  const timePenalty = Math.floor(s.elapsed) * 2;
  const movePenalty = s.moves * 8;
  const hintPenalty = s.hintsUsed * 150;
  const pearlBonus = s.inventory.includes('pearl') ? 250 : 0;
  return Math.max(100, base - timePenalty - movePenalty - hintPenalty + pearlBonus);
}

export function hintFor(s) {
  if (!s.examined.has('painting') && !s.drawerOpen)
    return 'The tide painting is more than decoration. Look at the foam, then at the clock.';
  if (!s.drawerOpen) return 'The clock stopped at 7:29 and the painting repeats it. The keypad wants three digits.';
  if (!s.crankTaken) return 'The drawer is open. Take the brass crank.';
  if (!s.lanternFlared) return 'Select the brass crank, then click the lantern winch on the desk.';
  if (!s.chestOpen) return 'The phosphor writing says to call her by name. She rises over the window every night: four letters.';
  if (!s.keyTaken) return 'The chest is open. Take the iron key.';
  if (!s.padlockOpen) return 'Select the iron key, then click the padlock on the door.';
  return 'Turn the wheel. Go.';
}
