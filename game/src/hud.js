// hud.js — everything that frames the room: title bar with the objective and the
// three-lock progress, the caption line, the inventory of what you have found,
// the zoom overlays (keypad, letter dials, painting, clock) and the dawn ending.

import { ITEMS, objectiveOf, locksOpen, scoreOf } from './state.js';

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function fmtTime(sec) {
  const m = Math.floor(sec / 60), s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function drawHud(c, s, hoverLabel) {
  // ---- top bar ----
  c.fillStyle = '#0b1119'; c.fillRect(0, 0, 1280, 62);
  c.fillStyle = '#c9a45c'; c.fillRect(0, 62, 1280, 2);
  c.textAlign = 'left'; c.fillStyle = '#f0e6c8';
  c.font = 'bold 24px Georgia, serif';
  c.fillText("THE TIDEKEEPER'S LANTERN ROOM", 22, 30);
  c.font = 'italic 15px Georgia, serif'; c.fillStyle = '#a9bccd';
  c.fillText(objectiveOf(s), 22, 52);
  // lock pips
  const open = locksOpen(s);
  c.font = 'bold 14px Georgia, serif'; c.textAlign = 'right';
  c.fillStyle = '#a9bccd'; c.fillText('LOCKS', 1010, 26);
  for (let i = 0; i < 3; i++) {
    const x = 1030 + i * 44, y = 12;
    c.strokeStyle = i < open ? '#7fd8a8' : '#8a94a2'; c.lineWidth = 4;
    c.beginPath(); c.arc(x + 13, y + 14, 9, Math.PI, i < open ? Math.PI * 2.3 : 0); c.stroke();
    c.fillStyle = i < open ? '#2e6b4a' : '#57636f';
    rr(c, x, y + 14, 26, 22, 4); c.fill();
    c.fillStyle = '#0b1119'; c.beginPath(); c.arc(x + 13, y + 25, 3.4, 0, 7); c.fill();
  }
  c.fillStyle = '#f0e6c8'; c.font = 'bold 19px Georgia, serif';
  c.fillText(`⏱ ${fmtTime(s.elapsed)}`, 1258, 30);
  c.font = '14px Georgia, serif'; c.fillStyle = '#a9bccd';
  c.fillText(`${s.moves} moves · H hint · R restart`, 1258, 52);

  // ---- caption + hover label ----
  c.fillStyle = 'rgba(8,12,18,0.82)'; rr(c, 150, 600, 980, 40, 10); c.fill();
  c.strokeStyle = 'rgba(201,164,92,0.5)'; c.lineWidth = 1.6; rr(c, 150, 600, 980, 40, 10); c.stroke();
  c.fillStyle = '#f0e6c8'; c.font = 'italic 17.5px Georgia, serif'; c.textAlign = 'center';
  c.fillText(hoverLabel ? `▸ ${hoverLabel}` : s.caption, 640, 626);

  drawInventory(c, s);
}

function drawInventory(c, s) {
  c.fillStyle = '#0b1119'; c.fillRect(0, 648, 1280, 72);
  c.fillStyle = '#c9a45c'; c.fillRect(0, 648, 1280, 2);
  c.textAlign = 'left'; c.fillStyle = '#a9bccd';
  c.font = 'bold 14px Georgia, serif';
  c.fillText('INVENTORY', 22, 678);
  c.font = 'italic 13px Georgia, serif';
  c.fillText(s.selected ? `in hand: ${ITEMS[s.selected].name} — click where it belongs`
                        : 'click an item to hold it · keys 1–5 work too', 22, 700);
  const slots = 6;
  for (let i = 0; i < slots; i++) {
    const x = 330 + i * 108, y = 656, w = 96, h = 56;
    const id = s.inventory[i];
    c.fillStyle = id && s.selected === id ? '#3a3220' : '#141d28';
    rr(c, x, y, w, h, 8); c.fill();
    c.strokeStyle = id && s.selected === id ? '#ffd678' : '#33424f';
    c.lineWidth = id && s.selected === id ? 2.6 : 1.6;
    rr(c, x, y, w, h, 8); c.stroke();
    if (id) {
      drawItemIcon(c, id, x + w / 2, y + 22);
      c.fillStyle = '#f0e6c8'; c.font = 'bold 12.5px Georgia, serif'; c.textAlign = 'center';
      c.fillText(ITEMS[id].name, x + w / 2, y + 50);
      c.fillStyle = '#7d8fa3'; c.font = '11px Georgia, serif'; c.textAlign = 'left';
      c.fillText(String(i + 1), x + 7, y + 15);
    } else {
      c.fillStyle = '#33424f'; c.font = 'italic 12px Georgia, serif'; c.textAlign = 'center';
      c.fillText('— empty —', x + w / 2, y + 33);
    }
  }
  // hint lamp, lit once the room has stalled
  const hx = 1010, hy = 656;
  c.fillStyle = s.hintReady ? '#3a3220' : '#141d28';
  rr(c, hx, hy, 248, 56, 8); c.fill();
  c.strokeStyle = s.hintReady ? '#ffd678' : '#33424f'; c.lineWidth = 2;
  rr(c, hx, hy, 248, 56, 8); c.stroke();
  c.fillStyle = s.hintReady ? '#ffd678' : '#7d8fa3';
  c.font = 'bold 16px Georgia, serif'; c.textAlign = 'center';
  c.fillText(s.hintReady ? '💡 HINT READY — press H' : 'hint lamp (lights when stuck)', hx + 124, hy + 35);
}

export function inventorySlotAt(x, y) {
  for (let i = 0; i < 6; i++) {
    const sx = 330 + i * 108;
    if (x >= sx && x <= sx + 96 && y >= 656 && y <= 712) return i;
  }
  return -1;
}
export function hintButtonAt(x, y) { return x >= 1010 && x <= 1258 && y >= 656 && y <= 712; }

function drawItemIcon(c, id, cx, cy) {
  c.save(); c.translate(cx, cy); c.lineCap = 'round';
  if (id === 'coin') {
    c.fillStyle = '#d8a84e'; c.beginPath(); c.arc(0, 0, 13, 0, 7); c.fill();
    c.strokeStyle = '#8a6a3c'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 13, 0, 7); c.stroke();
    c.fillStyle = '#8a6a3c'; c.beginPath(); c.arc(3, -1, 6, 0, 7); c.fill();
    c.fillStyle = '#d8a84e'; c.beginPath(); c.arc(6, -3, 5.4, 0, 7); c.fill();
  } else if (id === 'matches') {
    c.fillStyle = '#7a4a34'; rr(c, -17, -8, 34, 17, 3); c.fill();
    c.strokeStyle = '#e8d8ae'; c.lineWidth = 3;
    for (const dx of [-9, 0, 9]) { c.beginPath(); c.moveTo(dx, -6); c.lineTo(dx + 3, -17); c.stroke(); }
    c.fillStyle = '#e05a4e';
    for (const dx of [-6, 3, 12]) { c.beginPath(); c.arc(dx, -18, 3.2, 0, 7); c.fill(); }
  } else if (id === 'crank') {
    c.strokeStyle = '#d8b25e'; c.lineWidth = 6;
    c.beginPath(); c.moveTo(-15, 9); c.lineTo(2, -8); c.lineTo(15, 5); c.stroke();
    c.fillStyle = '#8a6a3c'; c.beginPath(); c.arc(16, 6, 6, 0, 7); c.fill();
    c.fillStyle = '#57636f'; c.beginPath(); c.arc(-15, 9, 5, 0, 7); c.fill();
  } else if (id === 'pearl') {
    const g = c.createRadialGradient(0, 0, 2, 0, 0, 17);
    g.addColorStop(0, 'rgba(190,255,235,0.95)'); g.addColorStop(1, 'rgba(120,220,200,0)');
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, 17, 0, 7); c.fill();
    c.fillStyle = '#eafff6'; c.beginPath(); c.arc(0, 0, 8.5, 0, 7); c.fill();
  } else if (id === 'key') {
    c.strokeStyle = '#cfd6dd'; c.lineWidth = 5;
    c.beginPath(); c.arc(-11, -4, 8, 0, 7); c.stroke();
    c.beginPath(); c.moveTo(-5, 2); c.lineTo(15, 13); c.stroke();
    c.beginPath(); c.moveTo(9, 9); c.lineTo(13, 16); c.stroke();
  }
  c.restore();
}

// ---- zoom overlays: the locks up close, where the judging eye lingers ----
export function drawOverlay(c, s) {
  if (!s.overlay && !s.escaped) return;
  c.fillStyle = 'rgba(4,7,11,0.72)'; c.fillRect(0, 62, 1280, 586);
  if (s.escaped) return drawEnding(c, s);
  if (s.overlay === 'keypad') drawKeypadZoom(c, s);
  else if (s.overlay === 'dial') drawDialZoom(c, s);
  else if (s.overlay === 'painting') drawPaintingZoom(c, s);
  else if (s.overlay === 'clock') drawClockZoom(c, s);
  c.fillStyle = '#a9bccd'; c.font = 'italic 15px Georgia, serif'; c.textAlign = 'center';
  c.fillText('click outside or press Esc to step back', 640, 622);
}

function panel(c, x, y, w, h, title) {
  c.fillStyle = '#101823'; rr(c, x, y, w, h, 16); c.fill();
  c.strokeStyle = '#c9a45c'; c.lineWidth = 2.4; rr(c, x, y, w, h, 16); c.stroke();
  c.fillStyle = '#f0e6c8'; c.font = 'bold 24px Georgia, serif'; c.textAlign = 'center';
  c.fillText(title, x + w / 2, y + 40);
}

export const KEYPAD_KEYS = [];
function drawKeypadZoom(c, s) {
  const x = 440, y = 118, w = 400, h = 452;
  panel(c, x, y, w, h, 'LOCK 1 · DRAWER KEYPAD');
  c.fillStyle = '#a9bccd'; c.font = 'italic 16px Georgia, serif';
  c.fillText('three digits — the hour the tide keeps', x + w / 2, y + 68);
  c.fillStyle = '#0d1218'; rr(c, x + 70, y + 86, 260, 56, 8); c.fill();
  c.strokeStyle = '#33424f'; c.lineWidth = 2; rr(c, x + 70, y + 86, 260, 56, 8); c.stroke();
  c.fillStyle = '#9fe8c0'; c.font = 'bold 38px monospace';
  const shown = (s.keypadEntry + '···').slice(0, 3).split('').join('  ');
  c.fillText(shown, x + w / 2, y + 126);
  KEYPAD_KEYS.length = 0;
  const labels = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⏎'];
  labels.forEach((label, i) => {
    const kx = x + 62 + (i % 3) * 96, ky = y + 164 + Math.floor(i / 3) * 70;
    KEYPAD_KEYS.push({ label, x: kx, y: ky, w: 84, h: 58 });
    c.fillStyle = label === '⏎' ? '#2e6b4a' : '#c9a45c';
    rr(c, kx, ky, 84, 58, 9); c.fill();
    c.fillStyle = label === '⏎' ? '#eafff2' : '#3a2c14';
    c.font = 'bold 27px Georgia, serif';
    c.fillText(label, kx + 42, ky + 39);
  });
}

export const DIAL_WHEELS = [];
function drawDialZoom(c, s) {
  const x = 330, y = 138, w = 620, h = 400;
  panel(c, x, y, w, h, 'LOCK 2 · SEA-CHEST LETTER DIALS');
  c.fillStyle = '#a9bccd'; c.font = 'italic 16.5px Georgia, serif';
  c.fillText('“Call her by name — M _ _ N.”  Click a wheel (or scroll) to turn it.', x + w / 2, y + 70);
  DIAL_WHEELS.length = 0;
  s.dials.forEach((letter, i) => {
    const wx = x + 78 + i * 122, wy = y + 118;
    DIAL_WHEELS.push({ i, x: wx, y: wy, w: 104, h: 170 });
    const g = c.createLinearGradient(0, wy, 0, wy + 170);
    g.addColorStop(0, '#8a6a3c'); g.addColorStop(0.5, '#eed9a2'); g.addColorStop(1, '#8a6a3c');
    c.fillStyle = g; rr(c, wx, wy, 104, 170, 12); c.fill();
    c.strokeStyle = 'rgba(0,0,0,0.4)'; c.lineWidth = 2; rr(c, wx, wy, 104, 170, 12); c.stroke();
    const prev = String.fromCharCode(65 + ((letter.charCodeAt(0) - 65 + 25) % 26));
    const next = String.fromCharCode(65 + ((letter.charCodeAt(0) - 65 + 1) % 26));
    c.fillStyle = 'rgba(44,33,16,0.5)'; c.font = 'bold 34px Georgia, serif';
    c.fillText(prev, wx + 52, wy + 48);
    c.fillText(next, wx + 52, wy + 152);
    c.fillStyle = '#2c2110'; c.font = 'bold 72px Georgia, serif';
    c.fillText(letter, wx + 52, wy + 112);
    c.fillStyle = '#57636f'; c.font = 'bold 20px Georgia, serif';
    c.fillText('▲', wx + 52, wy - 10);
    c.fillText('▼', wx + 52, wy + 196);
  });
  c.fillStyle = '#a9bccd'; c.font = 'italic 15.5px Georgia, serif';
  c.fillText('the chest opens the moment the name is right', x + w / 2, y + h - 24);
}

function drawPaintingZoom(c, s) {
  const x = 300, y = 108, w = 680, h = 470;
  panel(c, x, y, w, h, 'THE TIDE PAINTING');
  const px = x + 50, py = y + 62, pw = w - 100, ph = 300;
  const g = c.createLinearGradient(0, py, 0, py + ph);
  g.addColorStop(0, '#17384a'); g.addColorStop(0.5, '#155263'); g.addColorStop(1, '#0c3542');
  c.fillStyle = g; c.fillRect(px, py, pw, ph);
  c.fillStyle = '#e9e2c4'; c.beginPath(); c.arc(px + pw - 90, py + 62, 30, 0, 7); c.fill();
  const waves = [[px + 16, py + 212, 160], [px + 168, py + 172, 196], [px + 348, py + 224, 150]];
  for (const [wx, wy, ww] of waves) {
    c.fillStyle = '#1d6a7d';
    c.beginPath(); c.moveTo(wx, py + ph);
    c.quadraticCurveTo(wx + ww * 0.15, wy - 62, wx + ww * 0.62, wy - 72);
    c.quadraticCurveTo(wx + ww * 0.4, wy - 10, wx + ww * 0.72, wy + 8);
    c.quadraticCurveTo(wx + ww, wy + 28, wx + ww, py + ph); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(240,248,240,0.92)'; c.lineWidth = 6;
    c.beginPath(); c.moveTo(wx + ww * 0.18, wy - 50);
    c.quadraticCurveTo(wx + ww * 0.45, wy - 80, wx + ww * 0.64, wy - 68); c.stroke();
  }
  c.fillStyle = 'rgba(245,250,245,0.97)'; c.font = 'bold 58px Georgia, serif';
  c.fillText('7', px + 92, py + 176);
  c.fillText('2', px + 262, py + 132);
  c.fillText('9', px + 416, py + 188);
  c.fillStyle = '#f0e6c8'; c.font = 'italic 19px Georgia, serif';
  c.fillText('Three waves, three numbers in the foam — hidden in plain sight.', x + w / 2, y + h - 58);
  c.fillStyle = '#a9bccd'; c.font = 'italic 16px Georgia, serif';
  c.fillText('“the hour the tide keeps” — the clock on the wall agrees.', x + w / 2, y + h - 28);
}

function drawClockZoom(c, s) {
  const x = 430, y = 108, w = 420, h = 470;
  panel(c, x, y, w, h, 'THE STOPPED CLOCK');
  const cx = x + w / 2, cy = y + 232, r = 140;
  c.fillStyle = '#efe6cc'; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fill();
  c.strokeStyle = '#8a6a3c'; c.lineWidth = 7; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.stroke();
  c.fillStyle = '#33302a'; c.font = 'bold 30px Georgia, serif'; c.textBaseline = 'middle';
  ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((n, i) => {
    const a = i * Math.PI / 6 - Math.PI / 2;
    c.fillText(n, cx + Math.cos(a) * (r - 30), cy + Math.sin(a) * (r - 30));
  });
  const hourA = ((7 + 29 / 60) / 12) * Math.PI * 2 - Math.PI / 2;
  const minA = (29 / 60) * Math.PI * 2 - Math.PI / 2;
  c.strokeStyle = '#22201c'; c.lineCap = 'round';
  c.lineWidth = 11; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(hourA) * 74, cy + Math.sin(hourA) * 74); c.stroke();
  c.lineWidth = 7; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(minA) * 106, cy + Math.sin(minA) * 106); c.stroke();
  c.fillStyle = '#8a6a3c'; c.beginPath(); c.arc(cx, cy, 10, 0, 7); c.fill();
  c.textBaseline = 'alphabetic';
  c.fillStyle = '#f0e6c8'; c.font = 'italic 19px Georgia, serif';
  c.fillText('It stopped at 7:29, and the sea has been', x + w / 2, y + h - 58);
  c.fillText('holding its breath ever since.', x + w / 2, y + h - 28);
}

function drawEnding(c, s) {
  const x = 330, y = 128, w = 620, h = 430;
  const g = c.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#f6d9a0'); g.addColorStop(0.55, '#eebd8a'); g.addColorStop(1, '#9fc6cc');
  c.fillStyle = g; rr(c, x, y, w, h, 16); c.fill();
  c.strokeStyle = '#c9a45c'; c.lineWidth = 3; rr(c, x, y, w, h, 16); c.stroke();
  c.fillStyle = '#fff3d0'; c.beginPath(); c.arc(x + w / 2, y + 104, 44, 0, 7); c.fill();
  c.strokeStyle = 'rgba(36,51,63,0.75)'; c.lineWidth = 3;
  for (const [bx, by] of [[x + 120, y + 84], [x + 470, y + 66], [x + 520, y + 116]]) {
    c.beginPath(); c.arc(bx - 13, by, 13, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
    c.beginPath(); c.arc(bx + 13, by, 13, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
  }
  c.fillStyle = '#24333f'; c.textAlign = 'center';
  c.font = 'bold 40px Georgia, serif';
  c.fillText('YOU ESCAPED THE TIDE', x + w / 2, y + 196);
  c.font = 'italic 19px Georgia, serif';
  c.fillText('Three locks, one room, and the moon called by name.', x + w / 2, y + 230);
  c.font = 'bold 21px Georgia, serif';
  const pearl = s.inventory.includes('pearl') ? ' · tide pearl kept (+250)' : '';
  c.fillText(`time ${fmtTime(s.elapsed)} · ${s.moves} moves · ${s.hintsUsed} hints${pearl}`, x + w / 2, y + 286);
  c.font = 'bold 34px Georgia, serif'; c.fillStyle = '#7a4a1e';
  c.fillText(`SCORE ${scoreOf(s)}`, x + w / 2, y + 340);
  c.fillStyle = '#24333f'; c.font = 'italic 17px Georgia, serif';
  c.fillText('press R or click to play again — the tide resets the room', x + w / 2, y + h - 34);
}
