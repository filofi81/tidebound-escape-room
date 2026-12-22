// All of Tidebound's art is drawn here with canvas paths — no image files.
// One room, one frame: the keeper's cabin during a storm, door on the right
// with its three locks (padlock, chain, crank bolt) always in view.

export function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
export function circle(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); }
function line(c, x1, y1, x2, y2) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
function grad(c, x0, y0, x1, y1, stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  for (const [at, col] of stops) g.addColorStop(at, col);
  return g;
}
// deterministic pseudo-random from a seed, so grain/planks don't shimmer
export function seeded(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

export function drawRoom(c, S, t) {
  drawWalls(c, S, t);
  drawWindow(c, S, t);
  drawClock(c, S);
  drawPaintingAndSafe(c, S, t);
  drawBookshelf(c, S);
  drawCoat(c, S);
  drawFuseBox(c, S, t);
  drawDoor(c, S, t);
  drawStove(c, S, t);
  drawDesk(c, S, t);
  drawRugAndCat(c, S, t);
  drawLightAndMood(c, S, t);
}

function drawWalls(c, S, t) {
  c.fillStyle = grad(c, 0, 54, 0, 470, [[0, '#2c3a44'], [0.6, '#24313b'], [1, '#1c2731']]);
  c.fillRect(0, 54, 1280, 416);
  // vertical wall boards
  c.strokeStyle = 'rgba(0,0,0,0.22)'; c.lineWidth = 2;
  for (let x = 32; x < 1280; x += 64) line(c, x, 54, x, 470);
  c.strokeStyle = 'rgba(255,255,255,0.045)'; c.lineWidth = 1;
  for (let x = 34; x < 1280; x += 64) line(c, x, 54, x, 470);
  // skirting + picture rail
  c.fillStyle = '#17212a'; c.fillRect(0, 452, 1280, 18);
  c.fillStyle = 'rgba(255,255,255,0.05)'; c.fillRect(0, 92, 1280, 3);
  // floor: planks running away from the viewer
  c.fillStyle = grad(c, 0, 470, 0, 640, [[0, '#4a3626'], [1, '#2e2015']]);
  c.fillRect(0, 470, 1280, 170);
  c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = 2;
  for (let i = -6; i <= 18; i++) line(c, 640 + (i - 6) * 46, 470, 640 + (i - 6) * 118, 640);
  for (const y of [492, 522, 562, 610]) { c.strokeStyle = 'rgba(0,0,0,0.25)'; line(c, 0, y, 1280, y); }
  c.fillStyle = 'rgba(255,190,110,0.05)';
  for (let i = 0; i < 26; i++) c.fillRect(seeded(i) * 1280, 478 + seeded(i + 40) * 150, 60 + seeded(i + 80) * 120, 2);
}

function drawWindow(c, S, t) {
  const x = 92, y = 108, w = 238, h = 262;
  // frame + arch
  c.fillStyle = '#141e26'; rr(c, x - 12, y - 12, w + 24, h + 24, 14); c.fill();
  c.save();
  rr(c, x, y, w, h, 8); c.clip();
  // storm sky and sea
  c.fillStyle = grad(c, 0, y, 0, y + h, [[0, '#0d1b2e'], [0.55, '#16324a'], [0.56, '#0e2c3d'], [1, '#081c2a']]);
  c.fillRect(x, y, w, h);
  const flash = S.lightning > 0 ? S.lightning : 0;
  if (flash > 0) { c.fillStyle = `rgba(210,225,255,${0.35 * flash})`; c.fillRect(x, y, w, h); }
  // moon behind cloud
  circle(c, x + 52, y + 46, 20); c.fillStyle = 'rgba(230,238,248,0.85)'; c.fill();
  c.fillStyle = 'rgba(13,27,46,0.75)';
  for (let i = 0; i < 5; i++) { circle(c, x + 30 + i * 34 + Math.sin(t * 0.05 + i) * 4, y + 38 + (i % 2) * 12, 22); c.fill(); }
  // waves
  c.strokeStyle = 'rgba(160,205,230,0.5)'; c.lineWidth = 2;
  for (let row = 0; row < 6; row++) {
    c.beginPath();
    for (let px = 0; px <= w; px += 8) {
      const py = y + 158 + row * 17 + Math.sin(px * 0.06 + t * 1.7 + row * 1.3) * 3.2;
      px === 0 ? c.moveTo(x + px, py) : c.lineTo(x + px, py);
    }
    c.stroke();
  }
  // the lighthouse itself, on its rock — its lamp is dark tonight
  const lx = x + 178, ly = y + 150;
  c.fillStyle = '#0a141f';
  c.beginPath(); c.moveTo(lx - 34, ly + 8); c.lineTo(lx + 36, ly + 8); c.lineTo(lx + 18, ly - 14); c.lineTo(lx - 16, ly - 14); c.closePath(); c.fill();
  c.fillStyle = S.lampOn ? '#d8dee6' : '#8fa0ae';
  c.beginPath(); c.moveTo(lx - 13, ly - 12); c.lineTo(lx + 13, ly - 12); c.lineTo(lx + 9, ly - 96); c.lineTo(lx - 9, ly - 96); c.closePath(); c.fill();
  c.fillStyle = '#a63d34';
  c.fillRect(lx - 11.5, ly - 44, 23, 13); c.fillRect(lx - 10, ly - 74, 20, 12);
  c.fillStyle = '#101c28'; c.fillRect(lx - 11, ly - 112, 22, 17);
  if (S.lampOn) {
    // beam sweeping the water once the room's power is back
    const a = Math.sin(t * 0.45) * 0.5;
    const bx = lx + Math.cos(a + Math.PI) * 210, by = ly - 104 + Math.sin(a + Math.PI) * 60;
    const g = c.createLinearGradient(lx, ly - 104, bx, by);
    g.addColorStop(0, 'rgba(255,236,170,0.55)'); g.addColorStop(1, 'rgba(255,236,170,0)');
    c.fillStyle = g;
    c.beginPath(); c.moveTo(lx, ly - 104); c.lineTo(bx, by - 26); c.lineTo(bx, by + 26); c.closePath(); c.fill();
    circle(c, lx, ly - 104, 6); c.fillStyle = '#ffe9a8'; c.fill();
  } else {
    circle(c, lx, ly - 104, 5); c.fillStyle = 'rgba(120,140,160,0.7)'; c.fill();
  }
  // rain streaks on the glass
  c.strokeStyle = 'rgba(190,220,245,0.4)'; c.lineWidth = 1.4;
  for (let i = 0; i < 46; i++) {
    const rx = x + seeded(i * 3) * w;
    const ry = y + ((seeded(i * 7) * h + t * (150 + seeded(i) * 130)) % h);
    line(c, rx, ry, rx - 3, ry + 13);
  }
  c.restore();
  // muntins + sill
  c.strokeStyle = '#141e26'; c.lineWidth = 7;
  line(c, x + w / 2, y, x + w / 2, y + h); line(c, x, y + h / 2, x + w, y + h / 2);
  c.fillStyle = '#1b2833'; rr(c, x - 18, y + h + 10, w + 36, 12, 4); c.fill();
  // a candle stub and a shell on the sill
  c.fillStyle = '#e8ddc4'; rr(c, x + 26, y + h - 4, 12, 16, 3); c.fill();
  c.fillStyle = '#d9c8e8'; c.beginPath(); c.ellipse(x + w - 34, y + h + 4, 13, 8, -0.4, 0, Math.PI * 2); c.fill();
}

function drawClock(c, S) {
  const x = 438, y = 168, r = 54;
  c.fillStyle = 'rgba(0,0,0,0.35)'; circle(c, x + 4, y + 6, r + 8); c.fill();
  circle(c, x, y, r + 8); c.fillStyle = '#5a3d22'; c.fill();
  circle(c, x, y, r); c.fillStyle = '#efe6d0'; c.fill();
  c.fillStyle = '#33404c'; c.font = 'bold 13px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  const numerals = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  numerals.forEach((n, i) => {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    c.fillText(n, x + Math.cos(a) * (r - 15), y + Math.sin(a) * (r - 15));
  });
  // stopped at 9:47 — the hour the light went out, hidden in plain sight
  const hourA = ((9 + 47 / 60) / 12) * Math.PI * 2 - Math.PI / 2;
  const minA = (47 / 60) * Math.PI * 2 - Math.PI / 2;
  c.strokeStyle = '#22303c'; c.lineCap = 'round';
  c.lineWidth = 6; line(c, x, y, x + Math.cos(hourA) * 26, y + Math.sin(hourA) * 26);
  c.lineWidth = 4; line(c, x, y, x + Math.cos(minA) * 40, y + Math.sin(minA) * 40);
  circle(c, x, y, 5); c.fillStyle = '#a63d34'; c.fill();
  c.fillStyle = 'rgba(51,64,76,0.75)'; c.font = 'italic 11px Georgia, serif';
  c.fillText('tempus fugit', x, y + 26);
  // pendulum case below, still
  c.fillStyle = '#4a3018'; rr(c, x - 17, y + r + 6, 34, 74, 6); c.fill();
  c.fillStyle = 'rgba(190,220,245,0.14)'; rr(c, x - 12, y + r + 12, 24, 62, 4); c.fill();
  c.strokeStyle = '#c9a24d'; c.lineWidth = 3; line(c, x, y + r + 14, x - 7, y + r + 58);
  circle(c, x - 8, y + r + 64, 9); c.fillStyle = '#c9a24d'; c.fill();
}

function drawPaintingAndSafe(c, S, t) {
  // wall safe behind the painting
  const sx = 592, sy = 122, sw = 158, sh = 124;
  c.fillStyle = '#10161d'; rr(c, sx - 6, sy - 6, sw + 12, sh + 12, 8); c.fill();
  c.fillStyle = grad(c, sx, sy, sx, sy + sh, [[0, '#3d4a55'], [1, '#232e38']]);
  rr(c, sx, sy, sw, sh, 6); c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.14)'; c.lineWidth = 2; rr(c, sx + 7, sy + 7, sw - 14, sh - 14, 5); c.stroke();
  if (S.safeOpen) {
    c.fillStyle = '#0b0f14'; rr(c, sx + 12, sy + 12, sw - 24, sh - 24, 4); c.fill();
    c.fillStyle = 'rgba(255,220,150,0.10)'; rr(c, sx + 12, sy + 12, sw - 24, sh - 24, 4); c.fill();
    if (!S.hasIronKey) drawKeyShape(c, sx + 52, sy + 62, 0.9, '#b9c4ce');
    if (!S.hasCrank) drawCrankShape(c, sx + 108, sy + 62, 0.9);
  } else {
    for (let i = 0; i < 3; i++) {
      const dx = sx + 36 + i * 44, dy = sy + 52;
      circle(c, dx, dy, 19); c.fillStyle = '#141c24'; c.fill();
      circle(c, dx, dy, 16); c.fillStyle = '#57636e'; c.fill();
      c.fillStyle = '#e9e2cf'; c.font = 'bold 19px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(String(S.dials[i]), dx, dy + 1);
      c.fillStyle = '#c9a24d';
      c.beginPath(); c.moveTo(dx - 5, dy - 27); c.lineTo(dx + 5, dy - 27); c.lineTo(dx, dy - 20); c.closePath(); c.fill();
    }
    c.fillStyle = 'rgba(233,226,207,0.65)'; c.font = '11px Georgia, serif'; c.textAlign = 'center';
    c.fillText('click a dial to turn it', sx + sw / 2, sy + sh - 16);
  }
  // the painting: a little seascape in a gilt frame, swung aside once clicked
  const px = 566, py = 104, pw = 212, ph = 152;
  c.save();
  // swung open on its left hinge, seen edge-on, so the safe is fully exposed
  if (S.paintingMoved) { c.translate(px, 0); c.scale(-0.34, 1); c.translate(-px, 0); }
  c.fillStyle = 'rgba(0,0,0,0.35)'; rr(c, px + 5, py + 7, pw, ph, 4); c.fill();
  c.fillStyle = '#8a6a2f'; rr(c, px, py, pw, ph, 4); c.fill();
  c.fillStyle = '#6d5222'; rr(c, px + 7, py + 7, pw - 14, ph - 14, 3); c.fill();
  c.save(); rr(c, px + 14, py + 14, pw - 28, ph - 28, 2); c.clip();
  c.fillStyle = grad(c, 0, py, 0, py + ph, [[0, '#b8c9d4'], [0.5, '#7d9db0'], [0.52, '#3d6a7d'], [1, '#264b5c']]);
  c.fillRect(px + 14, py + 14, pw - 28, ph - 28);
  circle(c, px + pw - 52, py + 44, 15); c.fillStyle = '#f2e3b3'; c.fill();
  c.strokeStyle = 'rgba(240,248,250,0.75)'; c.lineWidth = 2;
  for (let row = 0; row < 4; row++) {
    c.beginPath();
    for (let i = 0; i <= 12; i++) {
      const wx = px + 20 + i * 15, wy = py + 92 + row * 13 + Math.sin(i * 1.2 + row * 2) * 2.5;
      i === 0 ? c.moveTo(wx, wy) : c.lineTo(wx, wy);
    }
    c.stroke();
  }
  // little boat
  c.fillStyle = '#22303c';
  c.beginPath(); c.moveTo(px + 58, py + 96); c.lineTo(px + 104, py + 96); c.lineTo(px + 94, py + 108); c.lineTo(px + 66, py + 108); c.closePath(); c.fill();
  c.fillStyle = '#f4efe2';
  c.beginPath(); c.moveTo(px + 80, py + 94); c.lineTo(px + 80, py + 58); c.lineTo(px + 100, py + 94); c.closePath(); c.fill();
  c.restore();
  c.restore();
  // phosphor tide-numbers under the painting, only visible by lamplight
  if (S.lampOn && !S.safeOpen) {
    const glow = 0.72 + Math.sin(t * 2.2) * 0.12;
    c.save();
    c.shadowColor = 'rgba(120,255,190,0.9)'; c.shadowBlur = 16;
    c.fillStyle = `rgba(150,255,205,${glow})`;
    c.font = 'bold 30px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('3 · 8 · 1', 672, 288);
    c.restore();
    c.fillStyle = 'rgba(150,255,205,0.55)'; c.font = 'italic 12px Georgia, serif'; c.textAlign = 'center';
    c.fillText('painted in phosphor — “the tide keeps the count”', 672, 312);
  }
}

export function drawKeyShape(c, x, y, s, col) {
  c.save(); c.translate(x, y); c.scale(s, s); c.rotate(-0.5);
  c.strokeStyle = col; c.lineWidth = 5; c.lineCap = 'round';
  circle(c, -14, 0, 9); c.stroke();
  line(c, -5, 0, 24, 0);
  line(c, 16, 0, 16, 9); line(c, 24, 0, 24, 12);
  c.restore();
}
export function drawCrankShape(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.strokeStyle = '#c98a4d'; c.lineWidth = 6; c.lineCap = 'round';
  circle(c, -12, 0, 8); c.stroke();
  line(c, -4, 0, 12, 0); line(c, 12, 0, 12, -16);
  c.strokeStyle = '#7a4a26'; c.lineWidth = 8; line(c, 12, -16, 12, -30);
  c.restore();
}

function drawBookshelf(c, S) {
  const x = 806, y = 118, w = 142, h = 308;
  c.fillStyle = '#3a2817'; rr(c, x, y, w, h, 4); c.fill();
  c.fillStyle = '#2a1c0f'; rr(c, x + 8, y + 8, w - 16, h - 16, 3); c.fill();
  const spines = ['#7d3b34', '#33566b', '#5d6e3a', '#8a6a2f', '#4a3a63', '#93502e', '#2e5d55', '#6e3348'];
  for (let shelf = 0; shelf < 3; shelf++) {
    const sy = y + 18 + shelf * 98;
    let bx = x + 14;
    for (let i = 0; bx < x + w - 26; i++) {
      const bw = 13 + seeded(shelf * 31 + i * 7) * 9;
      const bh = 62 + seeded(shelf * 17 + i * 3) * 16;
      const isRed = shelf === 1 && i === 3;
      c.fillStyle = isRed && S.bookPulled ? '#a63d34' : spines[(shelf * 5 + i) % spines.length];
      const lean = isRed && S.bookPulled ? -0.16 : 0;
      c.save(); c.translate(bx + bw / 2, sy + 80); c.rotate(lean);
      rr(c, -bw / 2, -bh, bw, bh, 2); c.fill();
      c.fillStyle = 'rgba(240,225,190,0.75)';
      c.fillRect(-bw / 2 + 2, -bh + 8, bw - 4, 2); c.fillRect(-bw / 2 + 2, -14, bw - 4, 2);
      c.restore();
      bx += bw + 3;
    }
    c.fillStyle = '#3a2817'; c.fillRect(x + 8, sy + 80, w - 16, 9);
  }
  // model ship on top
  c.fillStyle = '#5d4026';
  c.beginPath(); c.moveTo(x + 38, y - 10); c.lineTo(x + 104, y - 10); c.lineTo(x + 94, y); c.lineTo(x + 48, y); c.closePath(); c.fill();
  c.strokeStyle = '#c9b48a'; c.lineWidth = 2.4; line(c, x + 70, y - 10, x + 70, y - 44);
  c.fillStyle = 'rgba(244,239,226,0.92)';
  c.beginPath(); c.moveTo(x + 73, y - 42); c.lineTo(x + 73, y - 14); c.lineTo(x + 92, y - 14); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(x + 67, y - 38); c.lineTo(x + 67, y - 14); c.lineTo(x + 52, y - 14); c.closePath(); c.fill();
}

function drawCoat(c, S) {
  const x = 356, y = 128;
  c.fillStyle = '#17212a'; rr(c, x - 34, y - 8, 68, 10, 4); c.fill();
  for (const dx of [-22, 0, 22]) { circle(c, x + dx, y + 2, 4); c.fillStyle = '#c9a24d'; c.fill(); }
  // oilskin coat
  c.fillStyle = '#b98a2e';
  c.beginPath();
  c.moveTo(x - 8, y + 4); c.lineTo(x + 10, y + 4); c.lineTo(x + 24, y + 108); c.lineTo(x - 22, y + 108);
  c.closePath(); c.fill();
  c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(x - 2, y + 10, 4, 96);
  c.fillStyle = '#8a641f'; rr(c, x - 16, y + 66, 38, 12, 3); c.fill();
  // sou'wester hat
  c.fillStyle = '#a67c28';
  c.beginPath(); c.ellipse(x - 26, y + 16, 20, 7, 0.25, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.ellipse(x - 26, y + 10, 11, 9, 0.25, Math.PI, Math.PI * 2); c.fill();
}

function drawFuseBox(c, S, t) {
  const x = 958, y = 238, w = 58, h = 86;
  c.fillStyle = 'rgba(0,0,0,0.3)'; rr(c, x + 3, y + 4, w, h, 5); c.fill();
  c.fillStyle = '#37434e'; rr(c, x, y, w, h, 5); c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.16)'; c.lineWidth = 2; rr(c, x + 5, y + 5, w - 10, h - 10, 4); c.stroke();
  // lightning bolt stencil
  c.fillStyle = S.lampOn ? '#ffd968' : 'rgba(255,217,104,0.4)';
  c.beginPath();
  c.moveTo(x + 34, y + 14); c.lineTo(x + 20, y + 42); c.lineTo(x + 29, y + 42); c.lineTo(x + 22, y + 64);
  c.lineTo(x + 40, y + 36); c.lineTo(x + 31, y + 36); c.closePath(); c.fill();
  if (S.fuseIn) {
    circle(c, x + w - 13, y + 13, 4);
    c.fillStyle = S.lampOn ? '#8dffb0' : '#5d6e3a'; c.fill();
  }
  c.fillStyle = 'rgba(233,226,207,0.6)'; c.font = '9px Georgia, serif'; c.textAlign = 'center';
  c.fillText('FUSE', x + w / 2, y + h - 9);
}

function drawDoor(c, S, t) {
  const x = 1046, y = 96, w = 188, h = 504;
  // dawn light spilling in as the door opens
  if (S.doorOpen > 0) {
    const g = c.createLinearGradient(x, 0, x + w + 60, 0);
    g.addColorStop(0, `rgba(255,224,160,${0.55 * S.doorOpen})`);
    g.addColorStop(1, 'rgba(255,224,160,0)');
    c.fillStyle = g; c.fillRect(x, y, w + 60, h);
  }
  c.fillStyle = '#141e26'; rr(c, x - 12, y - 12, w + 24, h + 12, 8); c.fill();
  c.save();
  // door swings inward: squash it toward its hinge
  const squash = 1 - S.doorOpen * 0.82;
  c.translate(x, 0); c.scale(squash, 1); c.translate(-x, 0);
  c.fillStyle = grad(c, x, y, x + w, y, [[0, '#5d4026'], [0.5, '#6e4c2c'], [1, '#4e351e']]);
  rr(c, x, y, w, h, 5); c.fill();
  c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = 2;
  for (let i = 1; i < 5; i++) line(c, x + (w / 5) * i, y + 6, x + (w / 5) * i, y + h - 6);
  for (const py of [y + 44, y + 196, y + 348]) {
    c.strokeStyle = 'rgba(0,0,0,0.45)'; c.lineWidth = 3; rr(c, x + 20, py, w - 40, 118, 6); c.stroke();
    c.strokeStyle = 'rgba(255,220,170,0.12)'; c.lineWidth = 1.5; rr(c, x + 24, py + 4, w - 48, 110, 5); c.stroke();
  }
  // iron bands + rivets
  for (const by of [y + 26, y + h - 44]) {
    c.fillStyle = '#232b33'; c.fillRect(x, by, w, 17);
    c.fillStyle = '#4a565f';
    for (let i = 0; i < 6; i++) { circle(c, x + 18 + i * 32, by + 8.5, 3.4); c.fill(); }
  }
  // porthole with storm glass
  circle(c, x + w / 2, y + 104, 34); c.fillStyle = '#232b33'; c.fill();
  circle(c, x + w / 2, y + 104, 27);
  c.fillStyle = grad(c, 0, y + 77, 0, y + 131, [[0, '#1d3d55'], [1, '#0e2436']]); c.fill();
  c.strokeStyle = 'rgba(190,220,245,0.45)'; c.lineWidth = 1.3;
  for (let i = 0; i < 7; i++) {
    const rx = x + w / 2 - 20 + seeded(i * 11) * 40;
    const ry = y + 84 + ((seeded(i * 5) * 40 + t * 60) % 40);
    line(c, rx, ry, rx - 2, ry + 8);
  }
  // handle
  circle(c, x + 34, y + 268, 13); c.fillStyle = '#232b33'; c.fill();
  circle(c, x + 34, y + 268, 8); c.fillStyle = '#57636e'; c.fill();

  // LOCK 1 — brass padlock on the hasp
  if (!S.padlockOpen) {
    c.strokeStyle = '#c9a24d'; c.lineWidth = 6;
    c.beginPath(); c.arc(x + 34, y + 292, 13, Math.PI, 0); c.stroke();
    c.fillStyle = grad(c, 0, y + 292, 0, y + 330, [[0, '#e3bc5e'], [1, '#a87f2e']]);
    rr(c, x + 15, y + 292, 38, 38, 7); c.fill();
    circle(c, x + 34, y + 306, 5); c.fillStyle = '#3a2a10'; c.fill();
    c.fillRect(x + 32, y + 306, 4, 11);
  } else {
    c.fillStyle = 'rgba(233,226,207,0.55)'; c.font = 'italic 12px Georgia, serif'; c.textAlign = 'left';
    c.fillText('padlock ✓', x + 14, y + 316);
  }
  // LOCK 2 — iron chain across the door
  if (!S.chainOpen) {
    c.strokeStyle = '#39434d'; c.lineWidth = 7; c.lineCap = 'round';
    c.beginPath();
    c.moveTo(x - 4, y + 196);
    c.quadraticCurveTo(x + w / 2, y + 232, x + w + 4, y + 196);
    c.stroke();
    c.strokeStyle = 'rgba(200,215,228,0.35)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(x - 4, y + 193); c.quadraticCurveTo(x + w / 2, y + 229, x + w + 4, y + 193); c.stroke();
    // chain's own lock, centre
    c.fillStyle = '#57636e'; rr(c, x + w / 2 - 17, y + 206, 34, 34, 6); c.fill();
    c.strokeStyle = '#8fa0ae'; c.lineWidth = 5;
    c.beginPath(); c.arc(x + w / 2, y + 206, 11, Math.PI, 0); c.stroke();
    circle(c, x + w / 2, y + 219, 4.5); c.fillStyle = '#141c24'; c.fill();
  } else {
    c.fillStyle = 'rgba(233,226,207,0.55)'; c.font = 'italic 12px Georgia, serif'; c.textAlign = 'center';
    c.fillText('chain ✓', x + w / 2, y + 222);
  }
  // LOCK 3 — crank bolt wheel near the foot of the door
  const wx = x + w / 2, wy = y + 416;
  circle(c, wx, wy, 40); c.fillStyle = '#232b33'; c.fill();
  circle(c, wx, wy, 34); c.fillStyle = '#2e3942'; c.fill();
  c.save(); c.translate(wx, wy); c.rotate(S.crankAngle);
  c.strokeStyle = '#8fa0ae'; c.lineWidth = 7; c.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    line(c, 0, 0, Math.cos(a) * 30, Math.sin(a) * 30);
    circle(c, Math.cos(a) * 30, Math.sin(a) * 30, 6); c.fillStyle = '#aebbc6'; c.fill();
  }
  c.restore();
  circle(c, wx, wy, 10); c.fillStyle = S.crankFitted ? '#c98a4d' : '#141c24'; c.fill();
  if (!S.crankFitted) {
    c.fillStyle = 'rgba(233,226,207,0.6)'; c.font = 'italic 12px Georgia, serif'; c.textAlign = 'center';
    c.fillText('a socket, missing its crank', wx, wy + 58);
  } else if (S.crankTurns < 3) {
    c.fillStyle = 'rgba(255,217,104,0.9)'; c.font = 'bold 13px Georgia, serif'; c.textAlign = 'center';
    c.fillText(`turn the crank — ${S.crankTurns}/3`, wx, wy + 58);
  }
  c.restore();
}

function drawStove(c, S, t) {
  const x = 84, y = 446;
  c.fillStyle = '#1d262f'; c.fillRect(x + 38, 300, 20, y - 296);
  c.fillStyle = grad(c, x, y, x, y + 128, [[0, '#333f49'], [1, '#1b242d']]);
  rr(c, x, y, 104, 128, 12); c.fill();
  rr(c, x + 18, y + 26, 68, 62, 30); c.fillStyle = '#10161d'; c.fill();
  // fire glow, breathing
  const flick = 0.75 + Math.sin(t * 7) * 0.1 + Math.sin(t * 13.7) * 0.08;
  const g = c.createRadialGradient(x + 52, y + 62, 4, x + 52, y + 62, 34);
  g.addColorStop(0, `rgba(255,196,96,${0.95 * flick})`);
  g.addColorStop(0.55, `rgba(232,110,44,${0.75 * flick})`);
  g.addColorStop(1, 'rgba(120,40,16,0)');
  c.fillStyle = g; rr(c, x + 18, y + 26, 68, 62, 30); c.fill();
  c.fillStyle = '#2a1608';
  rr(c, x + 30, y + 70, 44, 9, 4); c.fill();
  c.save(); c.translate(x + 52, y + 66); c.rotate(0.35); rr(c, -22, -4, 44, 8, 4); c.fill(); c.restore();
  // kettle
  c.fillStyle = '#57636e';
  c.beginPath(); c.ellipse(x + 52, y - 8, 24, 15, 0, Math.PI, 0); c.fill();
  c.fillRect(x + 28, y - 9, 48, 9);
  c.strokeStyle = '#57636e'; c.lineWidth = 5;
  c.beginPath(); c.arc(x + 52, y - 12, 17, Math.PI * 1.05, Math.PI * 1.95); c.stroke();
  // steam
  c.strokeStyle = 'rgba(230,240,248,0.4)'; c.lineWidth = 2.4;
  for (let i = 0; i < 2; i++) {
    c.beginPath();
    for (let s = 0; s <= 10; s++) {
      const px = x + 74 + Math.sin(s * 0.9 + t * 2.4 + i * 2) * 4;
      const py = y - 16 - s * 4.4;
      s === 0 ? c.moveTo(px, py) : c.lineTo(px, py);
    }
    c.stroke();
  }
  c.fillStyle = '#141c24';
  c.fillRect(x + 10, y + 128, 12, 14); c.fillRect(x + 82, y + 128, 12, 14);
}

function drawDesk(c, S, t) {
  const x = 292, y = 404, w = 368;
  // shadow + body
  c.fillStyle = 'rgba(0,0,0,0.35)'; c.beginPath(); c.ellipse(x + w / 2, 592, w / 2 + 16, 20, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = grad(c, x, y, x, y + 176, [[0, '#5d4026'], [1, '#3d2917']]);
  rr(c, x + 10, y + 22, w - 20, 154, 6); c.fill();
  // drawer front (left) with its keypad
  const dx = x + 28, dy = y + 44, dw = 196, dh = 74;
  if (S.drawerOpen) {
    c.fillStyle = '#241708'; rr(c, dx, dy, dw, dh, 5); c.fill();
    c.fillStyle = '#6e4c2c'; rr(c, dx - 6, dy + dh - 16, dw + 12, 30, 5); c.fill();
    c.fillStyle = 'rgba(255,220,170,0.15)'; rr(c, dx - 6, dy + dh - 16, dw + 12, 7, 3); c.fill();
    if (!S.hasBrassKey) drawKeyShape(c, dx + 56, dy + 34, 1.05, '#e3bc5e');
    if (!S.hasFuse && !S.fuseIn) drawFuseShape(c, dx + 140, dy + 34, 1.05);
    c.fillStyle = 'rgba(233,226,207,0.6)'; c.font = 'italic 12px Georgia, serif'; c.textAlign = 'center';
    c.fillText(S.hasBrassKey && (S.hasFuse || S.fuseIn) ? 'drawer — empty now' : 'take what you find', dx + dw / 2, dy + 16);
  } else {
    c.fillStyle = '#6e4c2c'; rr(c, dx, dy, dw, dh, 5); c.fill();
    c.strokeStyle = 'rgba(0,0,0,0.4)'; c.lineWidth = 2.5; rr(c, dx + 7, dy + 7, dw - 14, dh - 14, 4); c.stroke();
    // little brass keypad plate on the drawer
    const kx = dx + dw / 2 - 34, ky = dy + 14;
    c.fillStyle = '#2a2118'; rr(c, kx, ky, 68, 48, 6); c.fill();
    c.strokeStyle = '#c9a24d'; c.lineWidth = 1.6; rr(c, kx + 2, ky + 2, 64, 44, 5); c.stroke();
    c.fillStyle = '#8dffb0'; c.font = 'bold 13px monospace'; c.textAlign = 'center';
    c.fillText('· · · ·', kx + 34, ky + 20);
    c.fillStyle = '#c9a24d';
    for (let r = 0; r < 2; r++) for (let col = 0; col < 4; col++) { circle(c, kx + 14 + col * 14, ky + 32 + r * 10, 3); c.fill(); }
  }
  // cupboard door (right) — red herring with mugs inside
  const cx = x + 244, cy = y + 44;
  c.fillStyle = '#54391f'; rr(c, cx, cy, 96, 118, 5); c.fill();
  c.strokeStyle = 'rgba(0,0,0,0.4)'; c.lineWidth = 2.5; rr(c, cx + 8, cy + 8, 80, 102, 4); c.stroke();
  circle(c, cx + 16, cy + 60, 5); c.fillStyle = '#c9a24d'; c.fill();
  // desktop
  c.fillStyle = grad(c, x, y, x, y + 26, [[0, '#7d5836'], [1, '#5d4026']]);
  rr(c, x - 8, y, w + 16, 26, 6); c.fill();
  c.fillStyle = 'rgba(255,220,170,0.16)'; rr(c, x - 8, y, w + 16, 5, 3); c.fill();
  // logbook, open
  const bx = x + 196, by = y - 8;
  c.fillStyle = 'rgba(0,0,0,0.3)'; rr(c, bx + 3, by + 4, 128, 22, 4); c.fill();
  c.fillStyle = '#7d3b34'; rr(c, bx, by, 128, 22, 4); c.fill();
  c.fillStyle = '#efe6d0'; rr(c, bx + 6, by - 5, 116, 20, 3); c.fill();
  c.strokeStyle = 'rgba(90,80,60,0.55)'; c.lineWidth = 1.4;
  for (let i = 0; i < 3; i++) { line(c, bx + 14, by + 1 + i * 5, bx + 56, by + 1 + i * 5); line(c, bx + 70, by + 1 + i * 5, bx + 112, by + 1 + i * 5); }
  c.strokeStyle = 'rgba(90,80,60,0.8)'; line(c, bx + 64, by - 5, bx + 64, by + 15);
  c.fillStyle = '#5a4a30'; c.font = 'italic 10px Georgia, serif'; c.textAlign = 'center';
  c.fillText('keeper’s log', bx + 64, by - 12);
  // oil lamp — the room's power switch, once the fuse is in
  drawLamp(c, x + 58, y, S, t);
  // mug + spectacles + pencil
  c.fillStyle = '#33566b'; rr(c, x + 148, y - 20, 24, 20, 4); c.fill();
  c.strokeStyle = '#33566b'; c.lineWidth = 4;
  c.beginPath(); c.arc(x + 176, y - 10, 7, -Math.PI / 2, Math.PI / 2); c.stroke();
  c.strokeStyle = 'rgba(220,230,240,0.5)'; c.lineWidth = 1.6;
  circle(c, x + 330, y - 6, 9); c.stroke(); circle(c, x + 350, y - 6, 9); c.stroke();
  line(c, x + 339, y - 6, x + 341, y - 6);
}

export function drawFuseShape(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#b9c4ce'; rr(c, -22, -8, 10, 16, 2); c.fill(); rr(c, 12, -8, 10, 16, 2); c.fill();
  c.fillStyle = 'rgba(170,220,240,0.75)'; rr(c, -12, -9, 24, 18, 4); c.fill();
  c.strokeStyle = '#e8f4fa'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(-10, 0); c.lineTo(-3, -4); c.lineTo(3, 4); c.lineTo(10, 0); c.stroke();
  c.restore();
}

function drawLamp(c, x, y, S, t) {
  // brass oil lamp on the desk; click it to switch the room's light
  c.fillStyle = '#8a6a2f';
  c.beginPath(); c.ellipse(x, y - 2, 26, 7, 0, 0, Math.PI * 2); c.fill();
  c.fillRect(x - 5, y - 34, 10, 32);
  c.beginPath(); c.ellipse(x, y - 38, 17, 11, 0, 0, Math.PI * 2); c.fillStyle = '#a87f2e'; c.fill();
  // glass chimney
  c.fillStyle = S.lampOn ? 'rgba(255,214,130,0.9)' : 'rgba(190,220,245,0.22)';
  c.beginPath();
  c.moveTo(x - 11, y - 46); c.quadraticCurveTo(x - 15, y - 76, x - 6, y - 92);
  c.lineTo(x + 6, y - 92); c.quadraticCurveTo(x + 15, y - 76, x + 11, y - 46);
  c.closePath(); c.fill();
  if (S.lampOn) {
    const flick = Math.sin(t * 11) * 1.6 + Math.sin(t * 23) * 0.8;
    const g = c.createRadialGradient(x, y - 66, 2, x, y - 66, 30);
    g.addColorStop(0, 'rgba(255,246,200,1)'); g.addColorStop(0.4, 'rgba(255,196,96,0.85)'); g.addColorStop(1, 'rgba(255,150,50,0)');
    c.fillStyle = g;
    c.beginPath(); c.ellipse(x + flick * 0.4, y - 66, 11, 20 + flick, 0, 0, Math.PI * 2); c.fill();
  }
  c.strokeStyle = '#8a6a2f'; c.lineWidth = 3.4;
  c.beginPath(); c.arc(x + 22, y - 52, 13, -Math.PI / 2.4, Math.PI / 2.4); c.stroke();
}

function drawRugAndCat(c, S, t) {
  const x = 640, y = 588;
  c.fillStyle = '#6e3348';
  c.beginPath(); c.ellipse(x, y, 252, 46, 0, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#c9a24d'; c.lineWidth = 3;
  c.beginPath(); c.ellipse(x, y, 232, 39, 0, 0, Math.PI * 2); c.stroke();
  c.strokeStyle = 'rgba(240,225,190,0.5)'; c.lineWidth = 2;
  c.beginPath(); c.ellipse(x, y, 196, 30, 0, 0, Math.PI * 2); c.stroke();
  for (let i = 0; i < 9; i++) {
    const dx = x - 160 + i * 40;
    c.save(); c.translate(dx, y); c.rotate(Math.PI / 4);
    c.strokeStyle = 'rgba(240,225,190,0.45)'; c.strokeRect(-7, -7, 14, 14);
    c.restore();
  }
  // Miso the cat, asleep through the whole storm
  const breathe = Math.sin(t * 1.6) * 1.6;
  const cx = 862, cy = 578;
  c.fillStyle = 'rgba(0,0,0,0.3)'; c.beginPath(); c.ellipse(cx, cy + 16, 52, 10, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#3d3a42';
  c.beginPath(); c.ellipse(cx, cy, 48, 21 + breathe * 0.4, 0, 0, Math.PI * 2); c.fill();
  circle(c, cx - 40, cy - 8, 17); c.fill();
  for (const s of [-1, 1]) {
    c.beginPath();
    c.moveTo(cx - 40 + s * 12 - 6, cy - 20); c.lineTo(cx - 40 + s * 13, cy - 34); c.lineTo(cx - 40 + s * 12 + 7, cy - 19);
    c.closePath(); c.fill();
  }
  c.strokeStyle = '#3d3a42'; c.lineWidth = 9; c.lineCap = 'round';
  c.beginPath(); c.moveTo(cx + 44, cy + 6);
  c.quadraticCurveTo(cx + 72, cy + 2 + Math.sin(t * 0.9) * 3, cx + 66, cy - 16); c.stroke();
  c.strokeStyle = 'rgba(240,225,190,0.65)'; c.lineWidth = 2;
  c.beginPath(); c.arc(cx - 46, cy - 8, 4.5, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
  c.beginPath(); c.arc(cx - 34, cy - 8, 4.5, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
  if (S.catAwake > 0) {
    c.fillStyle = '#ffd968'; circle(c, cx - 46, cy - 9, 2.6); c.fill(); circle(c, cx - 34, cy - 9, 2.6); c.fill();
  }
  c.fillStyle = 'rgba(220,230,240,0.55)'; c.font = 'italic 13px Georgia, serif'; c.textAlign = 'left';
  const zz = (t * 0.35) % 1;
  c.globalAlpha = 1 - zz;
  c.fillText('z', cx - 58, cy - 30 - zz * 22);
  c.globalAlpha = 1;
}

function drawLightAndMood(c, S, t) {
  // darkness until the fuse is in and the lamp lit; then a warm pool of light
  if (!S.lampOn) {
    const g = c.createRadialGradient(640, 340, 180, 640, 360, 820);
    g.addColorStop(0, 'rgba(6,12,22,0.18)');
    g.addColorStop(1, 'rgba(4,8,16,0.62)');
    c.fillStyle = g; c.fillRect(0, 54, 1280, 586);
    // stove fire still glows
    const fg = c.createRadialGradient(136, 508, 10, 136, 508, 190);
    fg.addColorStop(0, 'rgba(255,160,70,0.20)'); fg.addColorStop(1, 'rgba(255,160,70,0)');
    c.fillStyle = fg; c.fillRect(0, 300, 380, 340);
  } else {
    const flick = 0.96 + Math.sin(t * 9.3) * 0.02 + Math.sin(t * 21) * 0.015;
    const g = c.createRadialGradient(350, 338, 30, 420, 360, 760 * flick);
    g.addColorStop(0, 'rgba(255,205,120,0.30)');
    g.addColorStop(0.5, 'rgba(255,190,100,0.10)');
    g.addColorStop(1, 'rgba(10,16,26,0.34)');
    c.fillStyle = g; c.fillRect(0, 54, 1280, 586);
  }
  // drifting dust motes
  c.fillStyle = 'rgba(255,240,210,0.35)';
  for (let i = 0; i < 22; i++) {
    const mx = (seeded(i * 13) * 1280 + t * (4 + seeded(i) * 7)) % 1280;
    const my = 90 + seeded(i * 29) * 480 + Math.sin(t * 0.6 + i) * 9;
    circle(c, mx, my, 1.3); c.fill();
  }
  // vignette
  const v = c.createRadialGradient(640, 360, 420, 640, 360, 860);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.42)');
  c.fillStyle = v; c.fillRect(0, 54, 1280, 586);
}
