// room-art.js — the one room, painted in a single frame.
// A tidekeeper's lantern room at night: arched window over a moonlit sea, the tide
// painting with its clue in plain sight, a stopped clock, a desk whose drawer wears
// a keypad, a sea-chest with letter dials, and an iron door locked three ways.
// Everything is drawn with canvas paths and gradients; the lantern glow, dust and
// the portrait's eyes keep it alive. Hotspot rectangles live here beside the art.

export const HOTSPOTS = [
  { id: 'window',   x: 96,   y: 118, w: 196, h: 300, label: 'Arched window' },
  { id: 'painting', x: 330,  y: 128, w: 230, h: 168, label: 'Tide painting' },
  { id: 'clock',    x: 600,  y: 118, w: 104, h: 150, label: 'Stopped clock' },
  { id: 'portrait', x: 742,  y: 128, w: 118, h: 152, label: 'Tidekeeper portrait' },
  { id: 'shelf',    x: 896,  y: 150, w: 150, h: 190, label: 'Logbook shelf' },
  { id: 'desk',     x: 330,  y: 392, w: 330, h: 168, label: 'Desk' },
  { id: 'keypad',   x: 540,  y: 452, w: 104, h: 92,  label: 'Drawer keypad — LOCK 1' },
  { id: 'lantern',  x: 392,  y: 300, w: 110, h: 110, label: 'Lantern winch' },
  { id: 'chest',    x: 700,  y: 452, w: 216, h: 128, label: 'Sea-chest dials — LOCK 2' },
  { id: 'door',     x: 1064, y: 128, w: 168, h: 432, label: 'Iron door — LOCK 3' },
  { id: 'rug',      x: 420,  y: 576, w: 300, h: 58,  label: 'Woven rug' },
  { id: 'cat',      x: 196,  y: 540, w: 150, h: 80,  label: 'Sleeping cat' },
];

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function grad(c, x0, y0, x1, y1, stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  for (const [o, col] of stops) g.addColorStop(o, col);
  return g;
}
function seeded(n) { let s = n; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }

export function drawRoom(c, s, t, mouse) {
  const W = 1280, H = 720;
  // ---- shell: ceiling, side walls, back wall, floor (one-point perspective) ----
  c.fillStyle = grad(c, 0, 0, 0, H, [[0, '#0a0f16'], [1, '#05070b']]);
  c.fillRect(0, 0, W, H);
  c.fillStyle = grad(c, 0, 60, 0, 130, [[0, '#1c2733'], [1, '#27343f']]);       // ceiling
  c.beginPath(); c.moveTo(0, 62); c.lineTo(W, 62); c.lineTo(1160, 118); c.lineTo(70, 118); c.closePath(); c.fill();
  c.fillStyle = grad(c, 0, 0, 180, 0, [[0, '#141d26'], [1, '#22303c']]);        // left wall
  c.beginPath(); c.moveTo(0, 62); c.lineTo(70, 118); c.lineTo(70, 560); c.lineTo(0, 648); c.closePath(); c.fill();
  c.fillStyle = grad(c, W, 0, 1100, 0, [[0, '#10161f'], [1, '#1e2a35']]);       // right wall
  c.beginPath(); c.moveTo(W, 62); c.lineTo(1160, 118); c.lineTo(1160, 560); c.lineTo(W, 648); c.closePath(); c.fill();
  c.fillStyle = grad(c, 0, 118, 0, 560, [[0, '#2c3d49'], [0.6, '#24333f'], [1, '#1a2630']]); // back wall
  c.fillRect(70, 118, 1090, 442);
  // stone courses on the back wall
  const rnd = seeded(7);
  c.strokeStyle = 'rgba(0,0,0,0.22)'; c.lineWidth = 2;
  for (let y = 162; y < 560; y += 44) { c.beginPath(); c.moveTo(70, y); c.lineTo(1160, y); c.stroke(); }
  for (let row = 0; row < 10; row++) for (let x = 70 + ((row % 2) * 60); x < 1160; x += 120) {
    c.beginPath(); c.moveTo(x, 118 + row * 44); c.lineTo(x, 162 + row * 44); c.stroke();
  }
  c.fillStyle = 'rgba(255,255,255,0.03)';
  for (let i = 0; i < 90; i++) c.fillRect(70 + rnd() * 1090, 118 + rnd() * 442, 3 + rnd() * 22, 2);
  // damp tide line creeping up the wall
  c.fillStyle = grad(c, 0, 500, 0, 560, [[0, 'rgba(38,80,74,0)'], [1, 'rgba(38,80,74,0.55)']]);
  c.fillRect(70, 500, 1090, 60);
  // floor planks converging
  c.fillStyle = grad(c, 0, 560, 0, 648, [[0, '#3a2c1e'], [1, '#241a10']]);
  c.beginPath(); c.moveTo(70, 560); c.lineTo(1160, 560); c.lineTo(W, 648); c.lineTo(0, 648); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(0,0,0,0.45)'; c.lineWidth = 2;
  for (let i = 0; i <= 12; i++) {
    const bx = 70 + i * (1090 / 12), fx = i * (W / 12);
    c.beginPath(); c.moveTo(bx, 560); c.lineTo(fx, 648); c.stroke();
  }
  for (const y of [582, 608, 632]) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }

  drawWindow(c, t);
  drawPainting(c, s);
  drawClock(c, s);
  drawPortrait(c, mouse);
  drawShelf(c);
  drawPhosphorWriting(c, s, t);
  drawRug(c, s);
  drawCat(c, t);
  drawDesk(c, s, t);
  drawChest(c, s);
  drawDoor(c, s, t);
  drawLanternGlow(c, s, t);
  drawDust(c, t);
}

function drawWindow(c, t) {
  const x = 96, y = 118, w = 196, h = 300;
  c.save();
  c.beginPath();
  c.moveTo(x, y + h); c.lineTo(x, y + 78); c.quadraticCurveTo(x + w / 2, y - 34, x + w, y + 78);
  c.lineTo(x + w, y + h); c.closePath(); c.clip();
  c.fillStyle = grad(c, 0, y, 0, y + h, [[0, '#0b1c33'], [0.55, '#12304d'], [1, '#0d3a44']]);
  c.fillRect(x, y - 40, w, h + 40);
  const rnd = seeded(31);
  c.fillStyle = '#dfeaf5';
  for (let i = 0; i < 70; i++) { c.globalAlpha = 0.35 + rnd() * 0.65; c.fillRect(x + rnd() * w, y + rnd() * 170, 2, 2); }
  c.globalAlpha = 1;
  // the moon, big enough to be named
  const mg = c.createRadialGradient(x + 138, y + 74, 6, x + 138, y + 74, 74);
  mg.addColorStop(0, 'rgba(245,240,214,0.95)'); mg.addColorStop(0.35, 'rgba(230,225,190,0.55)'); mg.addColorStop(1, 'rgba(230,225,190,0)');
  c.fillStyle = mg; c.beginPath(); c.arc(x + 138, y + 74, 74, 0, 7); c.fill();
  c.fillStyle = '#f2ecd2'; c.beginPath(); c.arc(x + 138, y + 74, 27, 0, 7); c.fill();
  c.fillStyle = 'rgba(180,175,150,0.6)';
  c.beginPath(); c.arc(x + 128, y + 66, 5, 0, 7); c.arc(x + 148, y + 84, 4, 0, 7); c.arc(x + 140, y + 60, 3, 0, 7); c.fill();
  // sea with moon-road and moving swell
  c.fillStyle = grad(c, 0, y + 196, 0, y + h, [[0, '#10414e'], [1, '#082a36']]);
  c.fillRect(x, y + 196, w, h - 196);
  for (let i = 0; i < 26; i++) {
    const yy = y + 204 + i * 4, sway = Math.sin(t / 700 + i * 1.7) * 7;
    c.strokeStyle = `rgba(242,236,210,${0.5 - i * 0.016})`; c.lineWidth = 2;
    c.beginPath(); c.moveTo(x + 112 + sway - i * 0.7, yy); c.lineTo(x + 164 + sway + i * 0.7, yy); c.stroke();
  }
  c.strokeStyle = 'rgba(160,210,220,0.35)';
  for (let i = 0; i < 9; i++) {
    const yy = y + 210 + i * 11;
    c.beginPath();
    for (let xx = x; xx <= x + w; xx += 8) c.lineTo(xx, yy + Math.sin(xx / 26 + t / 600 + i) * 2.4);
    c.stroke();
  }
  // distant lighthouse, sweeping
  c.fillStyle = '#0a141e'; c.fillRect(x + 18, y + 150, 13, 52);
  c.fillStyle = '#e8e2c8'; c.fillRect(x + 18, y + 162, 13, 7); c.fillRect(x + 18, y + 178, 13, 7);
  const beam = Math.sin(t / 2400) * 0.5;
  c.fillStyle = 'rgba(250,240,190,0.16)';
  c.beginPath(); c.moveTo(x + 24, y + 152);
  c.lineTo(x + 24 + Math.cos(beam) * 190, y + 152 + Math.sin(beam) * 90 - 16);
  c.lineTo(x + 24 + Math.cos(beam) * 190, y + 152 + Math.sin(beam) * 90 + 16);
  c.closePath(); c.fill();
  c.restore();
  // frame + muntins + sill
  c.strokeStyle = '#4a3826'; c.lineWidth = 10;
  c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, y + 78); c.quadraticCurveTo(x + w / 2, y - 34, x + w, y + 78);
  c.lineTo(x + w, y + h); c.stroke();
  c.lineWidth = 5; c.strokeStyle = '#3c2d1f';
  c.beginPath(); c.moveTo(x + w / 2, y + 22); c.lineTo(x + w / 2, y + h); c.stroke();
  c.beginPath(); c.moveTo(x, y + 196); c.lineTo(x + w, y + 196); c.stroke();
  c.fillStyle = '#54402c'; c.fillRect(x - 12, y + h, w + 24, 14);
  // potted sea-herb on the sill
  c.fillStyle = '#7a4a34'; c.beginPath(); c.moveTo(x + 140, y + h - 2); c.lineTo(x + 176, y + h - 2);
  c.lineTo(x + 170, y + h - 30); c.lineTo(x + 146, y + h - 30); c.closePath(); c.fill();
  c.strokeStyle = '#3f7d5a'; c.lineWidth = 3;
  for (let i = 0; i < 7; i++) {
    c.beginPath(); c.moveTo(x + 158, y + h - 28);
    c.quadraticCurveTo(x + 140 + i * 6, y + h - 56, x + 132 + i * 9, y + h - 66 - (i % 3) * 8); c.stroke();
  }
}

function drawPainting(c, s) {
  const x = 330, y = 128, w = 230, h = 168;
  c.fillStyle = '#5c452a'; rr(c, x - 10, y - 10, w + 20, h + 20, 4); c.fill();
  c.fillStyle = '#8a6a3c'; rr(c, x - 4, y - 4, w + 8, h + 8, 3); c.fill();
  c.save(); rr(c, x, y, w, h, 2); c.clip();
  c.fillStyle = grad(c, 0, y, 0, y + h, [[0, '#17384a'], [0.5, '#155263'], [1, '#0c3542']]);
  c.fillRect(x, y, w, h);
  c.fillStyle = '#e9e2c4'; c.beginPath(); c.arc(x + 182, y + 38, 17, 0, 7); c.fill();
  // three great waves; their foam crests carry the clue in plain sight: 7 · 2 · 9
  const waves = [[x + 8, y + 118, 86], [x + 82, y + 96, 104], [x + 152, y + 124, 78]];
  for (const [wx, wy, ww] of waves) {
    c.fillStyle = '#1d6a7d';
    c.beginPath(); c.moveTo(wx, y + h);
    c.quadraticCurveTo(wx + ww * 0.15, wy - 34, wx + ww * 0.62, wy - 40);
    c.quadraticCurveTo(wx + ww * 0.4, wy - 6, wx + ww * 0.72, wy + 4);
    c.quadraticCurveTo(wx + ww, wy + 16, wx + ww, y + h); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(240,248,240,0.9)'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(wx + ww * 0.18, wy - 28);
    c.quadraticCurveTo(wx + ww * 0.45, wy - 44, wx + ww * 0.64, wy - 38); c.stroke();
  }
  c.fillStyle = 'rgba(245,250,245,0.95)';
  c.font = 'bold 30px Georgia, serif'; c.textAlign = 'center';
  c.fillText('7', x + 48, y + 96);
  c.fillText('2', x + 128, y + 72);
  c.fillText('9', x + 192, y + 102);
  c.font = 'italic 15px Georgia, serif'; c.fillStyle = 'rgba(233,226,196,0.9)';
  c.fillText('the hour the tide keeps', x + w / 2, y + h - 12);
  c.restore();
  if (s.examined.has('painting')) {
    c.strokeStyle = 'rgba(255,214,120,0.55)'; c.lineWidth = 2;
    rr(c, x - 14, y - 14, w + 28, h + 28, 6); c.stroke();
  }
}

function drawClock(c, s) {
  const x = 600, y = 118, w = 104, h = 150;
  c.fillStyle = '#4c3823'; rr(c, x, y, w, h, 8); c.fill();
  c.fillStyle = '#5f472c'; rr(c, x + 6, y + 6, w - 12, h - 12, 6); c.fill();
  const cx = x + w / 2, cy = y + 52, r = 38;
  c.fillStyle = '#efe6cc'; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fill();
  c.strokeStyle = '#8a6a3c'; c.lineWidth = 3; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.stroke();
  c.fillStyle = '#33302a'; c.font = 'bold 11px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  const numerals = ['XII', 'III', 'VI', 'IX'];
  numerals.forEach((n, i) => {
    const a = i * Math.PI / 2 - Math.PI / 2;
    c.fillText(n, cx + Math.cos(a) * (r - 10), cy + Math.sin(a) * (r - 10));
  });
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    c.fillRect(cx + Math.cos(a) * (r - 4) - 1, cy + Math.sin(a) * (r - 4) - 1, 2, 2);
  }
  // stopped at 7:29 — hour hand near VIII, minute hand on 29 minutes
  const hourA = ((7 + 29 / 60) / 12) * Math.PI * 2 - Math.PI / 2;
  const minA = (29 / 60) * Math.PI * 2 - Math.PI / 2;
  c.strokeStyle = '#22201c'; c.lineCap = 'round';
  c.lineWidth = 5; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(hourA) * 21, cy + Math.sin(hourA) * 21); c.stroke();
  c.lineWidth = 3; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(minA) * 30, cy + Math.sin(minA) * 30); c.stroke();
  c.fillStyle = '#8a6a3c'; c.beginPath(); c.arc(cx, cy, 4, 0, 7); c.fill();
  // pendulum, still
  c.strokeStyle = '#c9a45c'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(cx, y + 96); c.lineTo(cx, y + 128); c.stroke();
  c.fillStyle = '#c9a45c'; c.beginPath(); c.arc(cx, y + 134, 10, 0, 7); c.fill();
  c.fillStyle = 'rgba(233,226,196,0.85)'; c.font = 'italic 12px Georgia, serif';
  c.fillText('stopped', cx, y + h - 8);
  c.textBaseline = 'alphabetic';
}

function drawPortrait(c, mouse) {
  const x = 742, y = 128, w = 118, h = 152;
  c.fillStyle = '#54402a'; rr(c, x - 8, y - 8, w + 16, h + 16, 4); c.fill();
  c.fillStyle = grad(c, 0, y, 0, y + h, [[0, '#2a3542'], [1, '#1a222c']]);
  c.fillRect(x, y, w, h);
  const cx = x + w / 2;
  c.fillStyle = '#31404f'; // shoulders / oilskin coat
  c.beginPath(); c.moveTo(x + 12, y + h); c.quadraticCurveTo(cx, y + 92, x + w - 12, y + h); c.closePath(); c.fill();
  c.fillStyle = '#c8a181'; c.beginPath(); c.ellipse(cx, y + 62, 24, 30, 0, 0, 7); c.fill(); // face
  c.fillStyle = '#d8d2c4'; // beard
  c.beginPath(); c.moveTo(cx - 22, y + 66); c.quadraticCurveTo(cx, y + 118, cx + 22, y + 66);
  c.quadraticCurveTo(cx, y + 88, cx - 22, y + 66); c.fill();
  c.fillStyle = '#3a4a58'; rr(c, cx - 30, y + 22, 60, 16, 6); c.fill(); // sou'wester brim
  c.beginPath(); c.ellipse(cx, y + 24, 22, 14, 0, Math.PI, 0); c.fill();
  // eyes that follow the cursor — the room is watching back
  const dx = Math.max(-3, Math.min(3, (mouse.x - cx) / 90));
  const dy = Math.max(-2, Math.min(2, (mouse.y - (y + 58)) / 90));
  c.fillStyle = '#fff';
  c.beginPath(); c.ellipse(cx - 10, y + 58, 5, 3.4, 0, 0, 7); c.ellipse(cx + 10, y + 58, 5, 3.4, 0, 0, 7); c.fill();
  c.fillStyle = '#1c2733';
  c.beginPath(); c.arc(cx - 10 + dx, y + 58 + dy, 2.2, 0, 7); c.arc(cx + 10 + dx, y + 58 + dy, 2.2, 0, 7); c.fill();
  c.strokeStyle = 'rgba(216,210,196,0.8)'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(cx - 15, y + 50); c.lineTo(cx - 5, y + 50); c.moveTo(cx + 5, y + 50); c.lineTo(cx + 15, y + 50); c.stroke();
  c.fillStyle = 'rgba(233,226,196,0.8)'; c.font = 'italic 11px Georgia, serif'; c.textAlign = 'center';
  c.fillText('E. VANE, TIDEKEEPER', cx, y + h - 6);
}

function drawShelf(c) {
  const x = 896, y = 150, w = 150;
  for (const sy of [y + 84, y + 174]) {
    c.fillStyle = '#4c3823'; c.fillRect(x - 6, sy, w + 12, 10);
    c.fillStyle = '#5f472c'; c.fillRect(x - 6, sy, w + 12, 3);
  }
  const books = [
    ['#6e3b34', 16, 62], ['#33526b', 13, 56], ['#77683a', 18, 66], ['#3f5a44', 12, 52],
    ['#5d4468', 15, 60], ['#7a5230', 13, 55], ['#2e4a52', 17, 63], ['#68383e', 12, 50],
  ];
  let bx = x + 4;
  books.forEach(([col, bw, bh], i) => {
    const base = i < 5 ? y + 84 : y + 174;
    if (i === 5) bx = x + 4;
    c.fillStyle = col; c.fillRect(bx, base - bh, bw, bh);
    c.fillStyle = 'rgba(240,230,200,0.75)';
    c.fillRect(bx + 2, base - bh + 8, bw - 4, 2); c.fillRect(bx + 2, base - 12, bw - 4, 2);
    bx += bw + 3;
  });
  // tide logbook lying open on the lower shelf, and a brass telescope
  c.fillStyle = '#e6dcc0'; c.fillRect(x + 86, y + 158, 56, 16);
  c.strokeStyle = 'rgba(60,50,40,0.6)'; c.lineWidth = 1;
  for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(x + 90, y + 162 + i * 3.4); c.lineTo(x + 138, y + 162 + i * 3.4); c.stroke(); }
  c.save(); c.translate(x + 108, y + 52); c.rotate(-0.5);
  c.fillStyle = '#b08d4f'; c.fillRect(-34, -6, 68, 12);
  c.fillStyle = '#8a6a3c'; c.fillRect(22, -8, 14, 16); c.fillRect(-40, -4, 8, 8);
  c.restore();
  c.fillStyle = 'rgba(233,226,196,0.8)'; c.font = 'italic 11px Georgia, serif'; c.textAlign = 'center';
  c.fillText('tide logs, 1891–', x + w / 2, y + 202);
}

function drawPhosphorWriting(c, s, t) {
  if (!s.lanternFlared) return;
  const a = 0.72 + Math.sin(t / 480) * 0.18;
  c.save();
  c.shadowColor = 'rgba(120,255,205,0.9)'; c.shadowBlur = 16;
  c.fillStyle = `rgba(170,255,222,${a})`;
  c.font = 'bold 25px Georgia, serif'; c.textAlign = 'center';
  c.fillText('CALL HER BY NAME — M _ _ N', 800, 356);
  c.font = 'italic 16px Georgia, serif';
  c.fillText('she rises over the window, and the chest obeys her', 800, 382);
  c.restore();
}

function drawRug(c, s) {
  const x = 420, y = 576, w = 300, h = 58;
  c.fillStyle = '#5d3040';
  c.beginPath(); c.moveTo(x + 26, y); c.lineTo(x + w - 26, y); c.lineTo(x + w, y + h); c.lineTo(x, y + h); c.closePath(); c.fill();
  c.strokeStyle = '#c9a45c'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(x + 40, y + 8); c.lineTo(x + w - 40, y + 8); c.lineTo(x + w - 18, y + h - 8); c.lineTo(x + 18, y + h - 8); c.closePath(); c.stroke();
  c.strokeStyle = 'rgba(120,190,200,0.8)'; c.lineWidth = 2.4;
  for (let i = 0; i < 3; i++) {
    c.beginPath();
    for (let xx = x + 52; xx <= x + w - 52; xx += 8)
      c.lineTo(xx, y + 20 + i * 12 + Math.sin(xx / 22 + i * 2) * 3.4);
    c.stroke();
  }
  if (!s.inventory.includes('coin')) { // the tide coin glinting at the rug's edge
    c.fillStyle = '#d8a84e'; c.beginPath(); c.ellipse(x + 268, y + 44, 11, 6, 0, 0, 7); c.fill();
    c.fillStyle = '#8a6a3c'; c.beginPath(); c.ellipse(x + 268, y + 43, 6, 3.2, 0, 0, 7); c.fill();
  }
}

function drawCat(c, t) {
  const x = 196, y = 540;
  const breathe = Math.sin(t / 900) * 2;
  c.fillStyle = '#2e3440'; // cushion
  c.beginPath(); c.ellipse(x + 75, y + 62, 78, 20, 0, 0, 7); c.fill();
  c.fillStyle = '#454e5e';
  c.beginPath(); c.ellipse(x + 75, y + 56, 72, 17, 0, 0, 7); c.fill();
  c.fillStyle = '#39424f'; // curled body
  c.beginPath(); c.ellipse(x + 70, y + 44 + breathe * 0.3, 52, 24 + breathe, 0, 0, 7); c.fill();
  c.strokeStyle = 'rgba(220,228,238,0.35)'; c.lineWidth = 3;
  for (let i = 0; i < 4; i++) {
    c.beginPath(); c.arc(x + 52 + i * 14, y + 40, 16, Math.PI * 1.15, Math.PI * 1.75); c.stroke();
  }
  c.fillStyle = '#414b59'; c.beginPath(); c.arc(x + 112, y + 40, 19, 0, 7); c.fill(); // head
  c.beginPath(); // ears
  c.moveTo(x + 98, y + 28); c.lineTo(x + 100, y + 12); c.lineTo(x + 110, y + 24);
  c.moveTo(x + 116, y + 24); c.lineTo(x + 126, y + 12); c.lineTo(x + 128, y + 30); c.fill();
  c.strokeStyle = '#141a22'; c.lineWidth = 2.4; // closed, content eyes
  c.beginPath(); c.arc(x + 105, y + 40, 4.6, Math.PI * 0.15, Math.PI * 0.85); c.stroke();
  c.beginPath(); c.arc(x + 120, y + 40, 4.6, Math.PI * 0.15, Math.PI * 0.85); c.stroke();
  c.strokeStyle = '#39424f'; c.lineWidth = 9; c.lineCap = 'round'; // tail wrapped round
  c.beginPath(); c.arc(x + 70, y + 48, 56, Math.PI * 0.12, Math.PI * 0.62); c.stroke();
  c.fillStyle = 'rgba(220,230,245,0.75)'; c.font = 'italic 15px Georgia, serif'; c.textAlign = 'left';
  const zz = (t / 1400) % 1;
  c.globalAlpha = 1 - zz;
  c.fillText('z', x + 134 + zz * 12, y + 22 - zz * 26);
  c.globalAlpha = 1;
}

function drawDesk(c, s, t) {
  const x = 330, y = 392, w = 330, h = 168;
  c.fillStyle = 'rgba(0,0,0,0.35)'; c.beginPath(); c.ellipse(x + w / 2, y + h + 8, w / 2 + 16, 16, 0, 0, 7); c.fill();
  c.fillStyle = grad(c, 0, y, 0, y + h, [[0, '#5a4230'], [1, '#3d2c1e']]);
  c.fillRect(x, y + 26, w, h - 26);
  c.fillStyle = '#6b4f36'; c.fillRect(x - 12, y + 12, w + 24, 20); // top slab
  c.fillStyle = '#7d5d40'; c.fillRect(x - 12, y + 12, w + 24, 5);
  c.strokeStyle = 'rgba(0,0,0,0.3)'; c.lineWidth = 2;
  c.strokeRect(x + 18, y + 48, 150, 96); // cupboard door
  c.fillStyle = '#c9a45c'; c.beginPath(); c.arc(x + 156, y + 96, 5, 0, 7); c.fill();
  // papers, inkwell, quill, tide chart on the top
  c.fillStyle = '#e6dcc0'; c.save(); c.translate(x + 196, y + 6); c.rotate(-0.06); c.fillRect(-52, -8, 104, 22); c.restore();
  c.strokeStyle = 'rgba(60,50,40,0.55)'; c.lineWidth = 1.4;
  c.beginPath();
  for (let xx = x + 150; xx <= x + 242; xx += 6) c.lineTo(xx, y + 4 + Math.sin(xx / 14) * 4);
  c.stroke();
  c.fillStyle = '#1d2733'; rr(c, x + 262, y - 8, 22, 20, 3); c.fill();
  c.strokeStyle = '#e8e2d0'; c.lineWidth = 2.6;
  c.beginPath(); c.moveTo(x + 272, y - 6); c.quadraticCurveTo(x + 296, y - 34, x + 306, y - 40); c.stroke();
  drawLantern(c, s, t);
  drawDrawer(c, s);
}

function drawLantern(c, s, t) {
  const x = 392, y = 300, w = 110, h = 110;
  const cx = x + 44, cy = y + 56;
  // winch post + crank socket
  c.fillStyle = '#2c3540'; c.fillRect(cx - 7, cy + 26, 14, 34);
  c.fillStyle = '#46525f'; c.beginPath(); c.arc(cx + 34, cy + 34, 13, 0, 7); c.fill();
  c.fillStyle = '#141a22'; c.beginPath(); c.arc(cx + 34, cy + 34, 5, 0, 7); c.fill();
  if (s.crankTaken && !s.lanternFlared) {
    c.strokeStyle = 'rgba(255,214,120,0.8)'; c.lineWidth = 2;
    c.setLineDash([5, 5]); c.beginPath(); c.arc(cx + 34, cy + 34, 19, 0, 7); c.stroke(); c.setLineDash([]);
  }
  if (s.lanternFlared) { // crank seated in the socket
    c.strokeStyle = '#c9a45c'; c.lineWidth = 6; c.lineCap = 'round';
    c.beginPath(); c.moveTo(cx + 34, cy + 34); c.lineTo(cx + 58, cy + 52); c.stroke();
    c.fillStyle = '#8a6a3c'; c.beginPath(); c.arc(cx + 60, cy + 54, 7, 0, 7); c.fill();
  }
  // lantern body
  c.fillStyle = '#222b35'; rr(c, cx - 30, cy - 42, 60, 76, 8); c.fill();
  c.strokeStyle = '#57636f'; c.lineWidth = 3; rr(c, cx - 30, cy - 42, 60, 76, 8); c.stroke();
  const flame = s.lanternFlared ? 1 : 0.55;
  const flick = Math.sin(t / 90) * 0.06 + Math.sin(t / 37) * 0.04;
  const fg = c.createRadialGradient(cx, cy, 2, cx, cy, 34 * flame);
  fg.addColorStop(0, 'rgba(255,246,200,0.98)');
  fg.addColorStop(0.4, `rgba(255,196,92,${0.85 * flame})`);
  fg.addColorStop(1, 'rgba(255,140,40,0)');
  c.fillStyle = fg; c.beginPath(); c.arc(cx, cy, 34 * flame, 0, 7); c.fill();
  c.fillStyle = '#fff3c4';
  c.beginPath(); c.ellipse(cx + flick * 18, cy + 2, 6.5 * flame, 13 * flame, flick, 0, 7); c.fill();
  c.strokeStyle = '#57636f'; c.lineWidth = 2.4;
  c.beginPath(); c.moveTo(cx - 30, cy - 16); c.lineTo(cx + 30, cy - 16);
  c.moveTo(cx - 30, cy + 14); c.lineTo(cx + 30, cy + 14); c.stroke();
  c.beginPath(); c.arc(cx, cy - 52, 13, Math.PI, 0); c.stroke(); // handle
  c.fillStyle = 'rgba(233,226,196,0.85)'; c.font = 'italic 12px Georgia, serif'; c.textAlign = 'center';
  c.fillText(s.lanternFlared ? 'lantern, flared high' : 'lantern winch', cx, y + h + 2);
}

function drawDrawer(c, s) {
  const x = 516, y = 440, w = 128, h = 104;
  if (s.drawerOpen) {
    c.fillStyle = '#241a10'; c.fillRect(x, y, w, h);
    c.fillStyle = grad(c, 0, y + h, 0, y + h + 34, [[0, '#6b4f36'], [1, '#4c3823']]);
    c.beginPath(); c.moveTo(x, y + h); c.lineTo(x + w, y + h); c.lineTo(x + w - 14, y + h + 34); c.lineTo(x + 14, y + h + 34);
    c.closePath(); c.fill();
    c.fillStyle = '#54402c'; c.fillRect(x + 8, y + h + 4, w - 16, 10);
    if (!s.crankTaken) { // brass crank + match tin waiting inside
      c.strokeStyle = '#d8b25e'; c.lineWidth = 7; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x + 30, y + h + 22); c.lineTo(x + 66, y + h + 10); c.lineTo(x + 88, y + h + 24); c.stroke();
      c.fillStyle = '#7a4a34'; rr(c, x + 92, y + h + 8, 28, 18, 3); c.fill();
      c.fillStyle = '#e8dcc0'; c.font = 'bold 10px Georgia, serif'; c.textAlign = 'center';
      c.fillText('MATCHES', x + 106, y + h + 20);
    }
    c.fillStyle = '#7fd8a8'; c.font = 'bold 13px Georgia, serif'; c.textAlign = 'center';
    c.fillText('LOCK 1 OPEN ✓', x + w / 2, y - 8);
  } else {
    c.fillStyle = grad(c, 0, y, 0, y + h, [[0, '#63482f'], [1, '#4a3520']]);
    rr(c, x, y, w, h, 4); c.fill();
    c.strokeStyle = 'rgba(0,0,0,0.4)'; c.lineWidth = 2; rr(c, x + 7, y + 7, w - 14, h - 14, 3); c.stroke();
  }
  drawKeypadPlate(c, s, 540, 452);
}

function drawKeypadPlate(c, s, x, y) {
  // the keypad itself, on the drawer front: nine brass keys and a green eye
  c.fillStyle = '#1c242e'; rr(c, x, y, 104, 92, 8); c.fill();
  c.strokeStyle = '#57636f'; c.lineWidth = 2.4; rr(c, x, y, 104, 92, 8); c.stroke();
  c.fillStyle = s.drawerOpen ? '#7fd8a8' : '#e05a4e';
  c.beginPath(); c.arc(x + 88, y + 15, 5.5, 0, 7); c.fill();
  c.fillStyle = '#0d1218'; rr(c, x + 10, y + 7, 62, 17, 3); c.fill();
  c.fillStyle = '#9fe8c0'; c.font = 'bold 14px monospace'; c.textAlign = 'center';
  c.fillText(s.drawerOpen ? '7 2 9' : (s.keypadEntry.split('').join(' ') || '· · ·'), x + 41, y + 20);
  c.font = 'bold 13px Georgia, serif';
  for (let i = 0; i < 9; i++) {
    const kx = x + 12 + (i % 3) * 29, ky = y + 32 + Math.floor(i / 3) * 20;
    c.fillStyle = '#c9a45c'; rr(c, kx, ky, 23, 16, 3); c.fill();
    c.fillStyle = '#3a2c14'; c.fillText(String(i + 1), kx + 11.5, ky + 12.5);
  }
}

function drawChest(c, s) {
  const x = 700, y = 452, w = 216, h = 128;
  c.fillStyle = 'rgba(0,0,0,0.4)'; c.beginPath(); c.ellipse(x + w / 2, y + h + 8, w / 2 + 12, 14, 0, 0, 7); c.fill();
  const lidLift = s.chestOpen ? 34 : 0;
  c.fillStyle = grad(c, 0, y + 30, 0, y + h, [[0, '#4e3a26'], [1, '#33241a']]);
  c.fillRect(x, y + 34, w, h - 34);
  c.fillStyle = grad(c, 0, y - lidLift, 0, y + 40 - lidLift, [[0, '#63482f'], [1, '#4a3520']]);
  c.beginPath(); c.moveTo(x, y + 40 - lidLift);
  c.quadraticCurveTo(x + w / 2, y - 26 - lidLift, x + w, y + 40 - lidLift); c.closePath(); c.fill();
  c.strokeStyle = '#2c3540'; c.lineWidth = 9; // iron bands
  for (const bx of [x + 26, x + w / 2, x + w - 26]) {
    c.beginPath(); c.moveTo(bx, y + 12 - lidLift * 0.7); c.lineTo(bx, y + h); c.stroke();
  }
  c.fillStyle = '#46525f';
  for (const bx of [x + 26, x + w / 2, x + w - 26]) for (const by of [y + 52, y + 96]) {
    c.beginPath(); c.arc(bx, by, 4, 0, 7); c.fill();
  }
  if (s.chestOpen && !s.keyTaken) { // iron key + glowing pearl inside
    c.strokeStyle = '#cfd6dd'; c.lineWidth = 6; c.lineCap = 'round';
    c.beginPath(); c.arc(x + 78, y + 30, 13, 0, 7); c.stroke();
    c.beginPath(); c.moveTo(x + 90, y + 38); c.lineTo(x + 128, y + 58); c.stroke();
    c.beginPath(); c.moveTo(x + 116, y + 52); c.lineTo(x + 124, y + 64); c.stroke();
    const pg = c.createRadialGradient(x + 152, y + 42, 2, x + 152, y + 42, 26);
    pg.addColorStop(0, 'rgba(190,255,235,0.95)'); pg.addColorStop(1, 'rgba(120,220,200,0)');
    c.fillStyle = pg; c.beginPath(); c.arc(x + 152, y + 42, 26, 0, 7); c.fill();
    c.fillStyle = '#eafff6'; c.beginPath(); c.arc(x + 152, y + 42, 9, 0, 7); c.fill();
  }
  // letter dials across the front
  const dx = x + w / 2 - 72, dy = y + 72;
  c.fillStyle = '#1c242e'; rr(c, dx - 10, dy - 8, 164, 52, 8); c.fill();
  c.strokeStyle = '#57636f'; c.lineWidth = 2.4; rr(c, dx - 10, dy - 8, 164, 52, 8); c.stroke();
  s.dials.forEach((letter, i) => {
    const wx = dx + i * 38;
    c.fillStyle = grad(c, 0, dy, 0, dy + 36, [[0, '#8a6a3c'], [0.5, '#e8cf96'], [1, '#8a6a3c']]);
    rr(c, wx, dy, 32, 36, 5); c.fill();
    c.fillStyle = '#2c2110'; c.font = 'bold 24px Georgia, serif'; c.textAlign = 'center';
    c.fillText(letter, wx + 16, dy + 27);
    c.fillStyle = 'rgba(44,33,16,0.55)'; c.font = 'bold 11px Georgia, serif';
    c.fillText(String.fromCharCode(65 + ((letter.charCodeAt(0) - 65 + 25) % 26)), wx + 16, dy + 12);
  });
  c.fillStyle = s.chestOpen ? '#7fd8a8' : 'rgba(233,226,196,0.9)';
  c.font = 'bold 13px Georgia, serif'; c.textAlign = 'center';
  c.fillText(s.chestOpen ? 'LOCK 2 OPEN' : 'SEA-CHEST · LOCK 2', x + w / 2, y + h - 8);
}

function drawDoor(c, s, t) {
  const x = 1064, y = 128, w = 168, h = 432;
  c.fillStyle = '#3c2d1f'; c.fillRect(x - 12, y - 12, w + 24, h + 12);
  if (s.escaped) {
    c.fillStyle = grad(c, 0, y, 0, y + h, [[0, '#f6d9a0'], [0.5, '#e8a86b'], [1, '#7fb6c4']]);
    c.fillRect(x, y, w, h);
    c.fillStyle = '#fff3d0'; c.beginPath(); c.arc(x + w / 2, y + 130, 34, 0, 7); c.fill();
    c.fillStyle = 'rgba(20,60,80,0.8)';
    c.beginPath(); c.moveTo(x, y + h); c.lineTo(x + 60, y + 300); c.lineTo(x + 118, y + h); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(x + 70, y + h); c.lineTo(x + w, y + 330); c.lineTo(x + w, y + h); c.closePath(); c.fill();
    c.fillStyle = '#24333f'; c.font = 'bold 17px Georgia, serif'; c.textAlign = 'center';
    c.fillText('DAWN · LOW TIDE', x + w / 2, y + 44);
    return;
  }
  c.fillStyle = grad(c, x, 0, x + w, 0, [[0, '#33414d'], [0.5, '#42525f'], [1, '#2b3844']]);
  c.fillRect(x, y, w, h);
  c.strokeStyle = 'rgba(0,0,0,0.45)'; c.lineWidth = 3;
  for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(x + i * (w / 4), y); c.lineTo(x + i * (w / 4), y + h); c.stroke(); }
  c.fillStyle = '#57636f';
  for (let ry = y + 26; ry < y + h - 10; ry += 52) for (let rx = x + 14; rx < x + w - 6; rx += 34) {
    c.beginPath(); c.arc(rx, ry, 3.6, 0, 7); c.fill();
  }
  // round porthole with sea pressing against the glass
  const px = x + w / 2, py = y + 86;
  c.fillStyle = '#0d3a44'; c.beginPath(); c.arc(px, py, 34, 0, 7); c.fill();
  c.strokeStyle = 'rgba(170,225,235,0.7)'; c.lineWidth = 2.4;
  for (let i = 0; i < 4; i++) {
    c.beginPath();
    for (let xx = px - 30; xx <= px + 30; xx += 6)
      c.lineTo(xx, py - 14 + i * 10 + Math.sin(xx / 12 + t / 500 + i * 2) * 2.6);
    c.stroke();
  }
  c.strokeStyle = '#8a6a3c'; c.lineWidth = 8; c.beginPath(); c.arc(px, py, 38, 0, 7); c.stroke();
  // chain across, wheel, and the padlock (lock 3)
  c.strokeStyle = '#6b7682'; c.lineWidth = 7; c.setLineDash([11, 7]);
  c.beginPath(); c.moveTo(x + 6, y + 196); c.quadraticCurveTo(x + w / 2, y + 232, x + w - 6, y + 196); c.stroke();
  c.setLineDash([]);
  const wx = x + w / 2, wy = y + 306;
  c.strokeStyle = '#8a6a3c'; c.lineWidth = 9;
  c.beginPath(); c.arc(wx, wy, 42, 0, 7); c.stroke();
  c.lineWidth = 6;
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 4 + (s.padlockOpen ? 0.7 : 0);
    c.beginPath(); c.moveTo(wx - Math.cos(a) * 48, wy - Math.sin(a) * 48);
    c.lineTo(wx + Math.cos(a) * 48, wy + Math.sin(a) * 48); c.stroke();
  }
  c.fillStyle = '#c9a45c'; c.beginPath(); c.arc(wx, wy, 11, 0, 7); c.fill();
  drawPadlock(c, s, wx - 26, y + 196);
  c.fillStyle = s.padlockOpen ? '#7fd8a8' : 'rgba(233,226,196,0.92)';
  c.font = 'bold 14px Georgia, serif'; c.textAlign = 'center';
  c.fillText(s.padlockOpen ? 'LOCK 3 OPEN — TURN THE WHEEL' : 'IRON DOOR · LOCK 3', x + w / 2, y + h - 14);
}

function drawPadlock(c, s, x, y) {
  c.strokeStyle = '#aeb8c2'; c.lineWidth = 8;
  c.beginPath();
  if (s.padlockOpen) c.arc(x + 26, y + 16, 17, Math.PI * 1.05, Math.PI * 2.25);
  else c.arc(x + 26, y + 18, 17, Math.PI, 0);
  c.stroke();
  c.fillStyle = grad(c, 0, y + 16, 0, y + 66, [[0, '#d8b25e'], [1, '#9a7a34']]);
  rr(c, x, y + 16, 52, 50, 7); c.fill();
  c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = 2; rr(c, x, y + 16, 52, 50, 7); c.stroke();
  c.fillStyle = '#241a10';
  c.beginPath(); c.arc(x + 26, y + 38, 6.5, 0, 7); c.fill();
  c.fillRect(x + 23, y + 38, 6, 14);
}

function drawLanternGlow(c, s, t) {
  const flick = 1 + Math.sin(t / 110) * 0.03 + Math.sin(t / 47) * 0.02;
  const R = (s.lanternFlared ? 560 : 400) * flick;
  const g = c.createRadialGradient(436, 356, 40, 436, 356, R);
  g.addColorStop(0, 'rgba(255,205,120,0.20)');
  g.addColorStop(0.55, 'rgba(255,180,90,0.07)');
  g.addColorStop(1, 'rgba(255,180,90,0)');
  c.fillStyle = g; c.fillRect(0, 62, 1280, 586);
  // vignette: unease at the corners
  const v = c.createRadialGradient(640, 380, 380, 640, 380, 860);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.52)');
  c.fillStyle = v; c.fillRect(0, 62, 1280, 586);
}

function drawDust(c, t) {
  const rnd = seeded(97);
  c.fillStyle = 'rgba(255,230,180,0.5)';
  for (let i = 0; i < 46; i++) {
    const bx = rnd() * 1280, by = 90 + rnd() * 540, sp = 0.4 + rnd();
    const x = (bx + t / 90 * sp) % 1280;
    const y = by + Math.sin(t / 1600 + i * 2.1) * 9;
    c.globalAlpha = 0.12 + rnd() * 0.3;
    c.beginPath(); c.arc(x, y, 1.4 + rnd() * 1.6, 0, 7); c.fill();
  }
  c.globalAlpha = 1;
}
