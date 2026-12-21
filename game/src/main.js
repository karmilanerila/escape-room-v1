// main.js — input and the chain of the room.
// Every click answers at once: a caption, a sound, and (when the chain moves)
// progress. Wrong tries are answered in character, never with silence.
// Shot states (?shot=cover|keypad|dial|end) pose the real game for screenshots.

import { freshState, ITEMS, KEYPAD_CODE, DIAL_WORD, giveItem, say, progress, hintFor } from './state.js';
import { drawRoom, HOTSPOTS } from './room-art.js';
import { drawHud, drawOverlay, inventorySlotAt, hintButtonAt, KEYPAD_KEYS, DIAL_WHEELS } from './hud.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('room');
const ctx = canvas.getContext('2d');
let s = freshState();
const mouse = { x: 640, y: 360 };
let hover = null;

function poseForShot(kind) {
  // Real states of the real game, reached the way a player reaches them.
  if (kind === 'cover') {
    s.examined.add('painting'); s.examined.add('clock');
    s.drawerOpen = true; s.crankTaken = true;
    s.inventory = ['coin', 'matches', 'crank'];
    s.selected = 'crank'; s.moves = 9; s.elapsed = 134;
    s.caption = 'Drawer open: a brass crank and matches. The lantern winch is waiting.';
  } else if (kind === 'keypad') {
    s.examined.add('painting'); s.examined.add('clock');
    s.inventory = ['coin']; s.selected = 'coin'; s.moves = 6; s.elapsed = 96;
    s.overlay = 'keypad'; s.keypadEntry = '72';
    s.caption = 'Seven, two… the foam and the clock agree.';
  } else if (kind === 'dial') {
    s.drawerOpen = true; s.crankTaken = true; s.lanternFlared = true;
    s.inventory = ['coin', 'matches', 'crank']; s.selected = null;
    s.dials = ['M', 'O', 'O', 'N']; s.moves = 17; s.elapsed = 263;
    s.overlay = 'dial';
    s.caption = 'Call her by name.';
  } else if (kind === 'end') {
    s.drawerOpen = true; s.crankTaken = true; s.lanternFlared = true;
    s.chestOpen = true; s.keyTaken = true; s.padlockOpen = true; s.escaped = true;
    s.dials = ['M', 'O', 'O', 'N'];
    s.inventory = ['coin', 'matches', 'crank', 'pearl', 'key'];
    s.moves = 23; s.elapsed = 341; s.hintsUsed = 0;
    s.caption = 'Dawn. Low tide. Out.';
  }
}
const shot = new URLSearchParams(location.search).get('shot');
if (shot) poseForShot(shot);

function hotspotAt(x, y) {
  // smallest matching hotspot wins, so the keypad beats the desk around it
  let best = null;
  for (const h of HOTSPOTS) {
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) {
      if (!best || h.w * h.h < best.w * best.h) best = h;
    }
  }
  return best;
}

function useHint() {
  if (s.escaped) return;
  s.hintsUsed++;
  s.hintReady = false;
  s.lastProgressAt = performance.now();
  say(s, '💡 ' + hintFor(s));
  sfx.click();
}

function openDrawer() {
  s.drawerOpen = true;
  s.overlay = null;
  s.keypadEntry = '';
  progress(s, 'CLICK. The drawer slides open — a brass crank and a tin of matches.');
  sfx.drawer(); sfx.unlock();
}

function tryKeypad() {
  if (s.keypadEntry === KEYPAD_CODE) { openDrawer(); return; }
  s.keypadEntry = '';
  s.shake = 9;
  say(s, 'The keypad buzzes red. The room disagrees with that hour.');
  sfx.deny();
}

function turnDial(i, dir) {
  const cur = s.dials[i].charCodeAt(0) - 65;
  s.dials[i] = String.fromCharCode(65 + ((cur + dir + 26) % 26));
  s.moves++;
  sfx.dial();
  if (s.dials.join('') === DIAL_WORD && !s.chestOpen) {
    s.chestOpen = true;
    s.overlay = null;
    progress(s, 'M-O-O-N. The sea-chest sighs open: an iron key, and a pearl that glows.');
    sfx.chest(); sfx.unlock();
  } else {
    s.lastProgressAt = performance.now();
    say(s, `The dials read ${s.dials.join(' · ')}. The chest holds its breath.`);
  }
}

function clickRoom(h) {
  if (!h) { say(s, 'Stone, damp, and the smell of salt. The locks are the way out.'); return; }
  sfx.click();
  switch (h.id) {
    case 'painting':
      s.examined.add('painting'); s.overlay = 'painting';
      progress(s, 'In the foam of three waves: 7 · 2 · 9. Hidden in plain sight.');
      break;
    case 'clock':
      s.examined.add('clock'); s.overlay = 'clock';
      progress(s, 'Stopped at 7:29. The painting said the same hour.');
      break;
    case 'keypad':
      if (s.drawerOpen) say(s, 'Lock 1 is open. The keypad eye is green and smug.');
      else { s.overlay = 'keypad'; say(s, 'Three digits. The room has already told you the hour.'); }
      break;
    case 'desk':
      if (s.drawerOpen && !s.crankTaken) {
        s.crankTaken = true;
        giveItem(s, 'crank'); giveItem(s, 'matches'); s.selected = 'crank';
        progress(s, 'Taken: brass crank and matches. The crank fits the lantern winch.');
        sfx.pickup();
      } else if (s.drawerOpen) say(s, 'Tide charts, ink, and a quill. Nothing else the drawer kept.');
      else say(s, 'A locked drawer, wearing a keypad. Lock 1.');
      break;
    case 'lantern':
      if (s.lanternFlared) say(s, 'The lantern burns high. Phosphor writing glows over the chest.');
      else if (s.selected === 'crank' || s.crankTaken) {
        if (!s.crankTaken) { say(s, 'The winch socket is empty. It wants a crank.'); break; }
        s.lanternFlared = true;
        progress(s, 'You wind the winch. The flame leaps — and writing blooms on the wall: CALL HER BY NAME.');
        sfx.crank(); setTimeout(() => sfx.flare(), 650);
      } else say(s, 'A lantern on a winch. Winding it would raise the flame — if you had the crank.');
      break;
    case 'chest':
      if (s.chestOpen && !s.keyTaken) {
        s.keyTaken = true;
        giveItem(s, 'key'); giveItem(s, 'pearl'); s.selected = 'key';
        progress(s, 'Taken: the iron key — and the tide pearl, for luck.');
        sfx.pickup();
      } else if (s.chestOpen) say(s, 'Empty now, but for the smell of deep water.');
      else { s.overlay = 'dial'; say(s, s.lanternFlared
        ? 'Four letter dials. The wall told you her name.'
        : 'Four letter dials, A·A·A·A. The chest wants a name you have not learned yet.'); }
      break;
    case 'door':
      if (s.padlockOpen) {
        s.escaped = true;
        progress(s, 'The wheel turns, the sea lets go, and dawn pours in.');
        sfx.wheel(); setTimeout(() => sfx.escape(), 500);
      } else if (s.selected === 'key' && s.keyTaken) {
        s.padlockOpen = true;
        progress(s, 'The iron key turns like it was poured for this lock. Lock 3 is open — turn the wheel!');
        sfx.unlock();
      } else if (s.keyTaken) say(s, 'The padlock wants the iron key. Select it, then click the door.');
      else say(s, 'Iron, chain, wheel, padlock. Lock 3 — and the sea pressing on the porthole.');
      break;
    case 'window':
      say(s, 'Moon over a black sea, a lighthouse sweeping. She rises out there every night.');
      break;
    case 'portrait':
      say(s, 'E. Vane, tidekeeper. His eyes follow you. He locked this room from the inside, once.');
      break;
    case 'shelf':
      say(s, 'Tide logs, 1891 onward. The last entry: “If the bell stops, call her by name.”');
      break;
    case 'rug':
      if (!s.inventory.includes('coin')) {
        giveItem(s, 'coin');
        progress(s, 'Under the rug’s edge: a tide coin. Moon on one side, wave on the other.');
        sfx.pickup();
      } else say(s, 'Woven waves. The coin was the rug’s only secret.');
      break;
    case 'cat':
      say(s, 'The cat dreams of fish and locked doors opening. It is no help at all.');
      sfx.cat();
      break;
    default:
      say(s, h.label + '.');
  }
}

canvas.addEventListener('mousemove', (e) => {
  const r = canvas.getBoundingClientRect();
  mouse.x = (e.clientX - r.left) * (1280 / r.width);
  mouse.y = (e.clientY - r.top) * (720 / r.height);
  hover = s.overlay || s.escaped ? null : hotspotAt(mouse.x, mouse.y);
  canvas.style.cursor = hover || s.overlay ? 'pointer' : 'default';
});

canvas.addEventListener('click', (e) => {
  const r = canvas.getBoundingClientRect();
  const x = (e.clientX - r.left) * (1280 / r.width);
  const y = (e.clientY - r.top) * (720 / r.height);
  if (s.escaped) { s = freshState(); return; }
  if (s.overlay === 'keypad') {
    const key = KEYPAD_KEYS.find(k => x >= k.x && x <= k.x + k.w && y >= k.y && y <= k.y + k.h);
    if (key) {
      sfx.keypad();
      if (key.label === 'C') s.keypadEntry = '';
      else if (key.label === '⏎') tryKeypad();
      else if (s.keypadEntry.length < 3) {
        s.keypadEntry += key.label;
        if (s.keypadEntry.length === 3) setTimeout(tryKeypad, 220);
      }
      return;
    }
    s.overlay = null; return;
  }
  if (s.overlay === 'dial') {
    const wheel = DIAL_WHEELS.find(w => x >= w.x && x <= w.x + w.w && y >= w.y - 26 && y <= w.y + w.h + 26);
    if (wheel) { turnDial(wheel.i, y < wheel.y + wheel.h / 2 ? 1 : -1); return; }
    s.overlay = null; return;
  }
  if (s.overlay) { s.overlay = null; return; }
  if (hintButtonAt(x, y)) { useHint(); return; }
  const slot = inventorySlotAt(x, y);
  if (slot >= 0) {
    const id = s.inventory[slot];
    if (id) {
      s.selected = s.selected === id ? null : id;
      say(s, `${ITEMS[id].name} — ${ITEMS[id].blurb}`);
      sfx.click();
    }
    return;
  }
  clickRoom(hotspotAt(x, y));
});

canvas.addEventListener('wheel', (e) => {
  if (s.overlay !== 'dial') return;
  e.preventDefault();
  const r = canvas.getBoundingClientRect();
  const x = (e.clientX - r.left) * (1280 / r.width);
  const wheel = DIAL_WHEELS.find(w => x >= w.x && x <= w.x + w.w);
  if (wheel) turnDial(wheel.i, e.deltaY > 0 ? -1 : 1);
}, { passive: false });

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { s.overlay = null; return; }
  if (e.key === 'r' || e.key === 'R') { s = freshState(); return; }
  if (e.key === 'h' || e.key === 'H') { useHint(); return; }
  if (s.overlay === 'keypad') {
    if (/^[0-9]$/.test(e.key) && s.keypadEntry.length < 3) {
      s.keypadEntry += e.key; sfx.keypad();
      if (s.keypadEntry.length === 3) setTimeout(tryKeypad, 220);
    } else if (e.key === 'Backspace') s.keypadEntry = s.keypadEntry.slice(0, -1);
    else if (e.key === 'Enter') tryKeypad();
    return;
  }
  if (s.overlay === 'dial' && /^[a-zA-Z]$/.test(e.key)) {
    // typing a letter sets the first dial that is not already right — a kindness
    const target = 'MOON';
    const idx = s.dials.findIndex((d, i) => d !== target[i]);
    if (idx >= 0) { s.dials[idx] = e.key.toUpperCase(); s.moves++; sfx.dial();
      if (s.dials.join('') === DIAL_WORD) turnDial(0, 0); }
    return;
  }
  const n = parseInt(e.key, 10);
  if (n >= 1 && n <= s.inventory.length) {
    const id = s.inventory[n - 1];
    s.selected = s.selected === id ? null : id;
    say(s, `${ITEMS[id].name} — ${ITEMS[id].blurb}`);
  }
});

function frame(now) {
  if (!s.escaped && !shot) s.elapsed = (now - s.startedAt) / 1000;
  s.hintReady = !s.escaped && (now - s.lastProgressAt > 45000);
  ctx.save();
  if (s.shake > 0) {
    ctx.translate((Math.random() - 0.5) * s.shake, (Math.random() - 0.5) * s.shake);
    s.shake *= 0.82; if (s.shake < 0.4) s.shake = 0;
  }
  drawRoom(ctx, s, now, mouse);
  ctx.restore();
  drawHud(ctx, s, hover ? hover.label : null);
  drawOverlay(ctx, s);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
