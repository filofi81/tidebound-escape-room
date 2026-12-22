// Tidebound — The Keeper's Room
// A one-room escape game. The storm has taken the lighthouse dark and the
// keeper's cabin door is held by three locks: a brass padlock, an iron chain,
// and a crank bolt missing its crank. Everything needed is in this one frame.
//
// Solution chain (for the curious): the clock stopped at 9:47 and the logbook
// says the light died at 21:47 -> drawer keypad 2147 -> brass key + fuse ->
// fuse box -> lamp -> phosphor numbers 3·8·1 under the painting -> dial safe
// behind the painting -> iron key + crank -> padlock, chain, crank x3 -> dawn.

import { drawRoom, rr, circle, drawKeyShape, drawCrankShape, drawFuseShape } from './room.js';
import { ensureAudio, toggleMute, isMuted, sfx } from './audio.js';

const canvas = document.getElementById('game');
const c = canvas.getContext('2d');
const W = 1280, H = 720;

function fit() {
  const s = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.style.width = `${Math.floor(W * s)}px`;
  canvas.style.height = `${Math.floor(H * s)}px`;
}
window.addEventListener('resize', fit); fit();

const freshState = () => ({
  screen: 'title', // title | play | win
  startedAt: 0, finishedMs: 0, clicks: 0, hintsUsed: 0,
  modal: null, // logbook | keypad | fusebox | note
  keypadEntry: '', keypadShake: 0,
  drawerOpen: false, hasBrassKey: false, hasFuse: false,
  fuseIn: false, lampOn: false,
  paintingMoved: false, dials: [0, 0, 0], safeOpen: false,
  hasIronKey: false, hasCrank: false,
  padlockOpen: false, chainOpen: false,
  crankFitted: false, crankTurns: 0, crankAngle: 0, crankTarget: 0,
  doorOpen: 0, winAt: 0,
  bookPulled: false, catAwake: 0, lightning: 0, nextLightning: 6,
  message: '', messageUntil: 0, selected: null,
});
let S = freshState();
let mouse = { x: -99, y: -99 };
let hover = null;
let buttons = []; // rebuilt every frame: {id,x,y,w,h,label,action}

const ITEMS = [
  { id: 'brass', name: 'Brass key', has: () => S.hasBrassKey, used: () => S.padlockOpen, draw: (x, y) => drawKeyShape(c, x, y, 1.15, '#e3bc5e') },
  { id: 'fuse', name: 'Fuse', has: () => S.hasFuse || S.fuseIn, used: () => S.fuseIn, draw: (x, y) => drawFuseShape(c, x, y, 1.15) },
  { id: 'iron', name: 'Iron key', has: () => S.hasIronKey, used: () => S.chainOpen, draw: (x, y) => drawKeyShape(c, x, y, 1.15, '#b9c4ce') },
  { id: 'crank', name: 'Crank', has: () => S.hasCrank, used: () => S.crankFitted, draw: (x, y) => drawCrankShape(c, x, y + 6, 1.1) },
];

function say(text, seconds = 4.2) {
  S.message = text;
  S.messageUntil = performance.now() / 1000 + seconds;
}
function objective() {
  if (!S.drawerOpen) return 'Find a way into the locked desk drawer.';
  if (!S.hasBrassKey || (!S.hasFuse && !S.fuseIn)) return 'Take what the drawer was hiding.';
  if (!S.fuseIn) return 'Restore power: the fuse box is by the door.';
  if (!S.lampOn) return 'Light the lamp and look at the room again.';
  if (!S.safeOpen) return 'Something glows under the painting. What is behind it?';
  if (!S.hasIronKey || !S.hasCrank) return 'Take what the safe was hiding.';
  const left = [!S.padlockOpen && 'padlock', !S.chainOpen && 'chain', S.crankTurns < 3 && 'crank bolt'].filter(Boolean);
  return left.length ? `Open the door: ${left.join(', ')} still holding.` : 'Dawn. You are out.';
}
function hint() {
  S.hintsUsed++;
  const h =
    !S.drawerOpen ? 'The drawer wants 4 digits. The clock stopped when the light died — and the logbook wrote the hour down, in 24-hour time.'
    : !S.hasBrassKey || (!S.hasFuse && !S.fuseIn) ? 'Click the things inside the open drawer to take them.'
    : !S.fuseIn ? 'Click the fuse box (lightning sign, left of the door) and put the fuse in.'
    : !S.lampOn ? 'Click the desk lamp — or the switch inside the fuse box.'
    : !S.paintingMoved ? 'Phosphor numbers glow under the painting: 3 · 8 · 1. Click the painting itself.'
    : !S.safeOpen ? 'Click each safe dial until it reads 3, then 8, then 1.'
    : !S.hasIronKey || !S.hasCrank ? 'Click the iron key and the crank inside the safe.'
    : !S.padlockOpen ? 'Click the brass padlock on the door — you have its key.'
    : !S.chainOpen ? 'Click the chain lock in the middle of the door — the iron key fits it.'
    : !S.crankFitted ? 'Click the empty socket at the foot of the door to fit the crank.'
    : 'Click the crank wheel three times to draw the bolt.';
  say(`Hint: ${h}`, 6.5);
  sfx.paper();
}

// ---------- hotspots ----------
function hotspots() {
  const hs = [];
  const add = (id, x, y, w, h, label, action) => hs.push({ id, x, y, w, h, label, action });
  if (S.screen !== 'play' || S.modal) return hs;
  add('window', 92, 108, 238, 262, 'Window — the dark lighthouse', () => {
    say(S.lampOn ? 'The great lamp turns again. Somewhere out there, a ship alters course.' : 'Rain, black water, and a lighthouse with no light. Ships are counting on you.');
    sfx.click();
  });
  add('coat', 330, 118, 92, 126, 'Oilskin coat', () => { say('Still damp. Pockets: a fish hook, a button, no key.'); sfx.paper(); });
  add('clock', 378, 108, 120, 196, 'Stopped clock', () => { say('The clock stopped at 9:47 — the moment the light went out.'); sfx.click(); });
  if (S.paintingMoved && !S.safeOpen) {
    for (let i = 0; i < 3; i++) {
      add(`dial${i}`, 628 + i * 44 - 22, 174 - 24, 44, 48, `Safe dial ${i + 1} — click to turn`, () => {
        S.dials[i] = (S.dials[i] + 1) % 10;
        sfx.dial();
        if (S.dials.join('') === '381') {
          S.safeOpen = true; sfx.unlock();
          say('Click… click… CLUNK. The safe swings open: an iron key and a crank handle.');
        } else say(`The dials read ${S.dials.join(' · ')}.`, 1.6);
      });
    }
  }
  if (S.paintingMoved && S.safeOpen) {
    add('safe', 592, 122, 158, 124, 'Open safe', (mx) => {
      if (!S.hasIronKey && mx < 672) { S.hasIronKey = true; sfx.pickup(); say('Taken: the iron key. Heavy, cold, promising.'); }
      else if (!S.hasCrank) { S.hasCrank = true; sfx.pickup(); say('Taken: the crank handle. It must fit the socket on the door.'); }
      else say('The safe is empty, apart from a smell of machine oil.');
    });
  }
  add('painting', S.paintingMoved ? 494 : 566, 104, S.paintingMoved ? 74 : 212, 152, S.paintingMoved ? 'Painting, swung aside' : 'Seascape painting', () => {
    S.paintingMoved = !S.paintingMoved;
    sfx.paper();
    say(S.paintingMoved ? 'The painting swings aside on a hinge — a wall safe with three dials!' : 'You swing the painting back over the safe.');
  });
  add('books', 806, 118, 142, 308, 'Bookshelf', () => {
    if (!S.bookPulled) { S.bookPulled = true; S.modal = 'note'; sfx.paper(); }
    else { say('“Tides & Their Keeping”, “Lamp Trimming”, “Knots”… and one red book that is not a book.'); sfx.click(); }
  });
  add('fusebox', 952, 232, 70, 98, 'Fuse box', () => { S.modal = 'fusebox'; sfx.click(); });
  add('stove', 80, 420, 112, 168, 'Stove & kettle', () => { say('Warm. The kettle is nearly singing. Tea can wait until the light is lit.'); sfx.click(); });
  add('lamp', 316, 306, 72, 100, S.lampOn ? 'Lamp — click to douse' : 'Desk lamp', () => {
    if (!S.fuseIn) { say('You turn the switch. Nothing. The room has no power — a fuse is missing somewhere.'); sfx.deny(); }
    else { S.lampOn = !S.lampOn; sfx.switchOn(); say(S.lampOn ? 'Light! And under the painting… something is glowing green.' : 'Dark again. The phosphor numbers fade with the light.'); }
  });
  add('logbook', 482, 388, 140, 40, 'Keeper’s logbook', () => { S.modal = 'logbook'; sfx.paper(); });
  add('drawer', 314, 442, 208, 92, S.drawerOpen ? 'Open drawer' : 'Locked drawer — keypad', (mx) => {
    if (!S.drawerOpen) { S.modal = 'keypad'; S.keypadEntry = ''; sfx.click(); }
    else if (!S.hasBrassKey && mx < 418) { S.hasBrassKey = true; sfx.pickup(); say('Taken: a brass key, warm from the drawer’s dark.'); }
    else if (!S.hasFuse && !S.fuseIn) { S.hasFuse = true; sfx.pickup(); say('Taken: a glass fuse, its wire intact. The fuse box by the door wants this.'); }
    else if (!S.hasBrassKey) { S.hasBrassKey = true; sfx.pickup(); say('Taken: a brass key.'); }
    else say('The drawer holds only pencil shavings and a smell of cedar.');
  });
  add('cupboard', 530, 442, 108, 130, 'Desk cupboard', () => { say('Mugs, a tin of biscuits (empty, tragic), spare wicks. No keys.'); sfx.click(); });
  add('cat', 792, 530, 160, 76, 'Miso the cat', () => {
    S.catAwake = 2.2; sfx.meow();
    say('Miso opens one eye, judges the storm, and goes back to sleep.');
  });
  // the door and its three locks
  add('padlock', 1052, 378, 56, 62, S.padlockOpen ? 'Padlock — open' : 'Brass padlock', () => {
    if (S.padlockOpen) say('The padlock hangs open. One lock down.');
    else if (S.hasBrassKey) { S.padlockOpen = true; sfx.unlock(); say('The brass key turns with a satisfying clunk. Padlock open!'); }
    else { say('A stout brass padlock. It wants a brass key.'); sfx.deny(); }
  });
  add('chain', 1046, 282, 188, 62, S.chainOpen ? 'Chain — open' : 'Iron chain', () => {
    if (S.chainOpen) say('The chain lies in a heap. Two locks down.');
    else if (S.hasIronKey) { S.chainOpen = true; sfx.unlock(); say('The iron key grinds, then gives. The chain slithers to the floor!'); }
    else { say('An iron chain, padlocked at the middle. It wants an iron key.'); sfx.deny(); }
  });
  add('crank', 1092, 464, 96, 96, S.crankFitted ? 'Crank wheel — click to turn' : 'Crank socket', () => {
    if (!S.crankFitted) {
      if (S.hasCrank) { S.crankFitted = true; sfx.unlock(); say('The crank seats into the socket. Now turn it — three full turns.'); }
      else { say('A square socket at the foot of the door. Its crank handle is missing.'); sfx.deny(); }
    } else if (S.crankTurns < 3) {
      if (!S.padlockOpen || !S.chainOpen) { say('The bolt strains, but the other locks still hold the door fast.'); sfx.deny(); return; }
      S.crankTurns++; S.crankTarget += Math.PI * 2; sfx.crank(S.crankTurns);
      say(S.crankTurns < 3 ? `The bolt groans back… ${S.crankTurns} of 3 turns.` : 'The bolt slides home-free. The door sighs open on grey dawn light!');
      if (S.crankTurns >= 3) { S.winAt = performance.now() / 1000; sfx.win(); }
    }
  });
  add('door', 1046, 96, 188, 504, 'The cabin door', () => {
    const left = [!S.padlockOpen && 'a brass padlock', !S.chainOpen && 'an iron chain', S.crankTurns < 3 && 'a crank bolt'].filter(Boolean);
    say(left.length ? `Bolted against the storm — and against you. Still holding: ${left.join(', ')}.` : 'Open. Dawn, gulls, and a lit lamp behind you.');
    sfx.click();
  });
  return hs;
}

// ---------- drawing: chrome, modals, screens ----------
function fmtTime(ms) {
  const s = Math.floor(ms / 1000);
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}
function button(id, x, y, w, h, label, action, opts = {}) {
  buttons.push({ id, x, y, w, h, label, action });
  const hot = mouse.x >= x && mouse.x <= x + w && mouse.y >= y && mouse.y <= y + h;
  c.fillStyle = opts.primary ? (hot ? '#c98a2e' : '#a87f2e') : (hot ? 'rgba(90,110,128,0.9)' : 'rgba(38,52,64,0.92)');
  rr(c, x, y, w, h, 8); c.fill();
  c.strokeStyle = opts.primary ? '#e3bc5e' : 'rgba(200,215,228,0.35)'; c.lineWidth = 1.4; rr(c, x, y, w, h, 8); c.stroke();
  c.fillStyle = opts.primary ? '#241708' : '#e9e2cf';
  c.font = `${opts.primary ? 'bold ' : ''}${opts.size || 15}px Georgia, serif`;
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(label, x + w / 2, y + h / 2 + 1);
}

function drawTopBar(t) {
  c.fillStyle = 'rgba(10,17,25,0.96)'; c.fillRect(0, 0, W, 54);
  c.fillStyle = 'rgba(201,162,77,0.5)'; c.fillRect(0, 53, W, 1.5);
  c.textBaseline = 'middle';
  c.fillStyle = '#e9e2cf'; c.font = 'bold 19px Georgia, serif'; c.textAlign = 'left';
  c.fillText('⚓ TIDEBOUND', 18, 28);
  c.fillStyle = 'rgba(233,226,207,0.55)'; c.font = 'italic 13px Georgia, serif';
  c.fillText('the keeper’s room', 176, 29);
  if (S.screen === 'play') {
    c.fillStyle = '#ffd968'; c.font = '15px Georgia, serif'; c.textAlign = 'center';
    c.fillText(`◈ ${objective()}`, 620, 28);
    c.fillStyle = '#e9e2cf'; c.font = 'bold 17px monospace'; c.textAlign = 'right';
    c.fillText(fmtTime(performance.now() - S.startedAt), 1006, 28);
    button('hint', 1022, 10, 104, 34, `💡 Hint (${S.hintsUsed})`, hint);
    button('mute', 1138, 10, 124, 34, isMuted() ? '🔇 Sound off' : '🔊 Sound on', () => { toggleMute(); });
  }
}

function drawInventory(t) {
  c.fillStyle = 'rgba(10,17,25,0.96)'; c.fillRect(0, 640, W, 80);
  c.fillStyle = 'rgba(201,162,77,0.5)'; c.fillRect(0, 640, W, 1.5);
  c.fillStyle = 'rgba(233,226,207,0.65)'; c.font = 'italic 14px Georgia, serif';
  c.textAlign = 'left'; c.textBaseline = 'middle';
  c.fillText('Inventory — what you have found', 20, 664);
  c.fillStyle = 'rgba(233,226,207,0.4)'; c.font = '12px Georgia, serif';
  c.fillText('click things in the room · H hint · M mute · Esc close', 20, 690);
  ITEMS.forEach((item, i) => {
    const x = 446 + i * 104, y = 650, w = 92, h = 60;
    const has = item.has(), used = has && item.used();
    c.fillStyle = has ? 'rgba(58,44,24,0.95)' : 'rgba(28,38,48,0.8)';
    rr(c, x, y, w, h, 9); c.fill();
    c.strokeStyle = has ? '#c9a24d' : 'rgba(200,215,228,0.18)'; c.lineWidth = has ? 1.8 : 1.2;
    rr(c, x, y, w, h, 9); c.stroke();
    if (has) {
      c.save(); if (used) c.globalAlpha = 0.45;
      item.draw(x + w / 2, y + 24);
      c.restore();
      c.fillStyle = used ? 'rgba(233,226,207,0.5)' : '#e9e2cf';
      c.font = '12.5px Georgia, serif'; c.textAlign = 'center';
      c.fillText(used ? `${item.name} ✓` : item.name, x + w / 2, y + 50);
    } else {
      c.fillStyle = 'rgba(233,226,207,0.28)'; c.font = '20px Georgia, serif'; c.textAlign = 'center';
      c.fillText('?', x + w / 2, y + 31);
    }
  });
  // lock progress, right side
  const locks = [['Padlock', S.padlockOpen], ['Chain', S.chainOpen], ['Crank bolt', S.crankTurns >= 3]];
  c.textAlign = 'left';
  locks.forEach(([name, open], i) => {
    const y = 660 + i * 19;
    c.fillStyle = open ? '#8dffb0' : 'rgba(233,226,207,0.55)';
    c.font = '13.5px Georgia, serif';
    c.fillText(`${open ? '🔓' : '🔒'} ${name}`, 884, y);
  });
  c.fillStyle = 'rgba(233,226,207,0.45)'; c.font = '12px Georgia, serif';
  c.fillText(`${S.clicks} clicks`, 884, 660 + 3 * 19);
}

function drawMessage(t) {
  if (!S.message || t > S.messageUntil || S.screen !== 'play') return;
  c.font = '16.5px Georgia, serif';
  const w = Math.min(1060, c.measureText(S.message).width + 44);
  const x = (W - w) / 2, y = 592;
  c.fillStyle = 'rgba(8,14,20,0.88)'; rr(c, x, y, w, 38, 10); c.fill();
  c.strokeStyle = 'rgba(201,162,77,0.55)'; c.lineWidth = 1.3; rr(c, x, y, w, 38, 10); c.stroke();
  c.fillStyle = '#f2ead6'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(S.message, W / 2, y + 20);
}

function panel(x, y, w, h, title) {
  c.fillStyle = 'rgba(4,8,14,0.62)'; c.fillRect(0, 54, W, 586);
  c.fillStyle = 'rgba(0,0,0,0.45)'; rr(c, x + 6, y + 8, w, h, 14); c.fill();
  c.fillStyle = gradPanel(x, y, h); rr(c, x, y, w, h, 14); c.fill();
  c.strokeStyle = '#c9a24d'; c.lineWidth = 2; rr(c, x, y, w, h, 14); c.stroke();
  c.fillStyle = '#e9e2cf'; c.font = 'bold 21px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(title, x + w / 2, y + 34);
  button('close', x + w - 46, y + 14, 34, 34, '✕', () => { S.modal = null; sfx.click(); });
}
function gradPanel(x, y, h) {
  const g = c.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#26343f'); g.addColorStop(1, '#18242e');
  return g;
}
function wrapText(text, x, y, maxW, lh, font, col, align = 'left') {
  c.font = font; c.fillStyle = col; c.textAlign = align; c.textBaseline = 'alphabetic';
  let cy = y;
  for (const para of text.split('\n')) {
    if (!para) { cy += lh * 0.6; continue; }
    let line = '';
    for (const word of para.split(' ')) {
      const test = line ? `${line} ${word}` : word;
      if (c.measureText(test).width > maxW && line) { c.fillText(line, x, cy); cy += lh; line = word; }
      else line = test;
    }
    if (line) { c.fillText(line, x, cy); cy += lh; }
  }
  return cy;
}

function drawModal(t) {
  if (!S.modal) return;
  if (S.modal === 'logbook') {
    panel(340, 130, 600, 440, '📖  The Keeper’s Log');
    c.fillStyle = '#efe6d0'; rr(c, 376, 182, 528, 330, 6); c.fill();
    c.strokeStyle = 'rgba(122,90,50,0.4)'; c.lineWidth = 1.4;
    for (let i = 0; i < 11; i++) { c.beginPath(); c.moveTo(398, 224 + i * 27); c.lineTo(882, 224 + i * 27); c.stroke(); }
    wrapText(
      '21 December — storm, sou’west, rising.\n\n' +
      '21:47 — the great lamp died and the cabin went with it. Clock stopped where it stood. ' +
      'I have locked myself in against the sea, as always: padlock, chain, and the crank bolt.\n\n' +
      'Spare fuse and the brass key are in the desk drawer. The drawer remembers the hour the light went out — four digits, as the log writes them.\n\n' +
      'The iron key and the crank sleep in the wall safe, where the tide keeps the count in phosphor. You can only read it by lamplight.\n\n' +
      '— E. Marrow, keeper',
      402, 214, 476, 25, 'italic 16.5px Georgia, serif', '#3d3222');
  } else if (S.modal === 'note') {
    panel(400, 180, 480, 330, '📕  The Red Book');
    c.fillStyle = '#efe6d0'; rr(c, 432, 232, 416, 226, 6); c.fill();
    wrapText(
      'It is hollow. Inside, a folded note in a keeper’s hand:\n\n' +
      '“If you are reading this, the light is out and the door is locked.\n\n' +
      'Trust the log. Trust the clock. And when the lamp burns again, look under the painting — the tide keeps the count there.”',
      460, 276, 362, 26, 'italic 17px Georgia, serif', '#3d3222');
  } else if (S.modal === 'keypad') {
    const shake = S.keypadShake > 0 ? Math.sin(t * 55) * 7 * S.keypadShake : 0;
    panel(455 + shake, 128, 370, 452, '🔢  Drawer Keypad');
    c.fillStyle = '#0d141b'; rr(c, 520 + shake, 182, 240, 58, 9); c.fill();
    c.strokeStyle = 'rgba(141,255,176,0.5)'; c.lineWidth = 1.5; rr(c, 520 + shake, 182, 240, 58, 9); c.stroke();
    c.fillStyle = '#8dffb0'; c.font = 'bold 34px monospace'; c.textAlign = 'center'; c.textBaseline = 'middle';
    const shown = (S.keypadEntry + '····').slice(0, 4).split('').join(' ');
    c.fillText(shown, 640 + shake, 212);
    c.fillStyle = 'rgba(233,226,207,0.65)'; c.font = 'italic 14px Georgia, serif';
    c.fillText('four digits — the hour the light went out', 640 + shake, 262);
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'];
    keys.forEach((k, i) => {
      const kx = 525 + shake + (i % 3) * 82, ky = 286 + Math.floor(i / 3) * 68;
      button(`key${k}`, kx, ky, 66, 54, k, () => pressKey(k), { size: 21 });
    });
  } else if (S.modal === 'fusebox') {
    panel(430, 150, 420, 400, '⚡  Fuse Box');
    c.fillStyle = '#141c24'; rr(c, 540, 200, 200, 150, 10); c.fill();
    c.strokeStyle = 'rgba(200,215,228,0.3)'; c.lineWidth = 1.6; rr(c, 540, 200, 200, 150, 10); c.stroke();
    if (S.fuseIn) {
      drawFuseShape(c, 640, 258, 2.1);
      c.fillStyle = S.lampOn ? '#8dffb0' : 'rgba(233,226,207,0.7)';
      c.font = '15px Georgia, serif'; c.textAlign = 'center';
      c.fillText(S.lampOn ? 'power flowing — the lamp burns' : 'fuse seated. Throw the switch!', 640, 322);
    } else {
      c.strokeStyle = 'rgba(200,215,228,0.45)'; c.lineWidth = 2; c.setLineDash([6, 6]);
      rr(c, 572, 232, 136, 52, 8); c.stroke(); c.setLineDash([]);
      c.fillStyle = 'rgba(233,226,207,0.7)'; c.font = '15px Georgia, serif'; c.textAlign = 'center';
      c.fillText('an empty fuse slot', 640, 322);
    }
    if (!S.fuseIn && S.hasFuse) {
      button('insert', 520, 386, 240, 52, 'Insert the fuse', () => {
        S.fuseIn = true; S.hasFuse = false; sfx.unlock();
        say('The fuse seats with a click. Now the switch — or the lamp itself.');
      }, { primary: true, size: 17 });
    } else if (!S.fuseIn) {
      c.fillStyle = 'rgba(233,226,207,0.65)'; c.font = 'italic 15.5px Georgia, serif'; c.textAlign = 'center';
      c.fillText('You have no fuse. The desk drawer might.', 640, 410);
    } else {
      button('switch', 520, 386, 240, 52, S.lampOn ? 'Switch the lamp off' : 'Throw the switch ⚡', () => {
        S.lampOn = !S.lampOn; sfx.switchOn();
        if (S.lampOn) say('Light! And under the painting… something is glowing green.');
      }, { primary: true, size: 17 });
    }
    c.fillStyle = 'rgba(233,226,207,0.5)'; c.font = 'italic 13.5px Georgia, serif'; c.textAlign = 'center';
    c.fillText('the lighthouse lamp shares this circuit', 640, 478);
  }
}

function pressKey(k) {
  if (k === 'C') { S.keypadEntry = ''; sfx.click(); return; }
  if (k === '⌫') { S.keypadEntry = S.keypadEntry.slice(0, -1); sfx.click(); return; }
  if (S.keypadEntry.length >= 4) return;
  S.keypadEntry += k;
  sfx.beep(Number(k));
  if (S.keypadEntry.length === 4) {
    if (S.keypadEntry === '2147') {
      S.drawerOpen = true; S.modal = null; sfx.unlock();
      say('21:47 — the hour the light went out. The drawer springs open: a brass key and a fuse!');
    } else {
      S.keypadShake = 1; sfx.deny();
      say('A flat buzz. Wrong hour. The logbook and the stopped clock agree — check them.', 4.5);
      setTimeout(() => { S.keypadEntry = ''; }, 450);
    }
  }
}

function drawTitle(t) {
  c.fillStyle = 'rgba(5,10,17,0.58)'; c.fillRect(0, 54, W, 586);
  const x = 290, y = 118, w = 700, h = 452;
  c.fillStyle = 'rgba(13,22,31,0.94)'; rr(c, x, y, w, h, 18); c.fill();
  c.strokeStyle = '#c9a24d'; c.lineWidth = 2.2; rr(c, x, y, w, h, 18); c.stroke();
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = '#ffd968'; c.font = '44px Georgia, serif';
  c.fillText('⚓', W / 2, y + 56);
  c.fillStyle = '#f2ead6'; c.font = 'bold 58px Georgia, serif';
  c.fillText('TIDEBOUND', W / 2, y + 118);
  c.fillStyle = '#c9a24d'; c.font = 'italic 21px Georgia, serif';
  c.fillText('— the keeper’s room —', W / 2, y + 158);
  wrapText(
    'A storm has killed the lighthouse lamp — and you, the keeper, are locked in your own cabin. ' +
    'The door holds three locks: a brass padlock, an iron chain, and a crank bolt missing its crank.\n\n' +
    'Everything you need is in this one room. Read the log, follow the clues, relight the lamp, and get out before a ship finds the rocks.',
    W / 2, y + 208, 590, 27, '17.5px Georgia, serif', 'rgba(242,234,214,0.92)', 'center');
  button('start', W / 2 - 150, y + 356, 300, 58, '▶  Begin the night', startGame, { primary: true, size: 20 });
  c.fillStyle = 'rgba(233,226,207,0.55)'; c.font = '13.5px Georgia, serif';
  c.fillText('mouse & keyboard · sound on for rain and thunder · hints if you are stuck', W / 2, y + 432);
}
function startGame() {
  ensureAudio();
  const keepScreen = 'play';
  S = freshState(); S.screen = keepScreen;
  S.startedAt = performance.now();
  sfx.click();
  say('Locked in. Three locks on the door — and a logbook on the desk. Start there.', 5.5);
}

function drawWin(t) {
  c.fillStyle = 'rgba(5,10,17,0.45)'; c.fillRect(0, 54, W, 586);
  const x = 330, y = 128, w = 620, h = 424;
  c.fillStyle = 'rgba(13,22,31,0.95)'; rr(c, x, y, w, h, 18); c.fill();
  c.strokeStyle = '#c9a24d'; c.lineWidth = 2.2; rr(c, x, y, w, h, 18); c.stroke();
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = '46px Georgia, serif'; c.fillText('🌅', W / 2, y + 58);
  c.fillStyle = '#f2ead6'; c.font = 'bold 44px Georgia, serif';
  c.fillText('YOU ESCAPED', W / 2, y + 118);
  c.fillStyle = '#c9a24d'; c.font = 'italic 19px Georgia, serif';
  c.fillText('the lamp turns again, and the ships pass safe', W / 2, y + 156);
  const secs = S.finishedMs / 1000;
  const stars = secs < 240 && S.hintsUsed === 0 ? 3 : secs < 420 && S.hintsUsed <= 2 ? 2 : 1;
  c.font = '40px Georgia, serif';
  c.fillText('★'.repeat(stars) + '☆'.repeat(3 - stars), W / 2, y + 206);
  c.fillStyle = 'rgba(242,234,214,0.92)'; c.font = '18px Georgia, serif';
  c.fillText(`Time ${fmtTime(S.finishedMs)}   ·   ${S.clicks} clicks   ·   ${S.hintsUsed} hint${S.hintsUsed === 1 ? '' : 's'}`, W / 2, y + 252);
  c.fillStyle = 'rgba(233,226,207,0.65)'; c.font = 'italic 15.5px Georgia, serif';
  c.fillText(stars === 3 ? 'A keeper of the old school. Miso is unimpressed, as always.'
    : stars === 2 ? 'Fine work. Miso slept through the whole thing.'
    : 'Out is out. Miso slept through the whole thing.', W / 2, y + 288);
  button('again', W / 2 - 140, y + 322, 280, 54, '↻  Play again', startGame, { primary: true, size: 19 });
}

// ---------- input ----------
function toGame(ev) {
  const r = canvas.getBoundingClientRect();
  return { x: (ev.clientX - r.left) * (W / r.width), y: (ev.clientY - r.top) * (H / r.height) };
}
canvas.addEventListener('mousemove', (ev) => { mouse = toGame(ev); });
canvas.addEventListener('click', (ev) => {
  ensureAudio();
  const p = toGame(ev); mouse = p;
  for (const b of [...buttons].reverse()) {
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) { b.action(); return; }
  }
  if (S.screen === 'play' && !S.modal) {
    S.clicks++;
    const hs = hotspots();
    for (const hspot of hs) {
      if (p.x >= hspot.x && p.x <= hspot.x + hspot.w && p.y >= hspot.y && p.y <= hspot.y + hspot.h) {
        hspot.action(p.x, p.y);
        return;
      }
    }
  }
});
window.addEventListener('keydown', (ev) => {
  ensureAudio();
  if (ev.key === 'Escape' && S.modal) { S.modal = null; return; }
  if (ev.key.toLowerCase() === 'm') { toggleMute(); return; }
  if (S.screen === 'title' && (ev.key === 'Enter' || ev.key === ' ')) { startGame(); return; }
  if (S.screen === 'win' && ev.key === 'Enter') { startGame(); return; }
  if (S.screen === 'play' && ev.key.toLowerCase() === 'h' && !S.modal) { hint(); return; }
  if (S.modal === 'keypad') {
    if (/^[0-9]$/.test(ev.key)) pressKey(ev.key);
    else if (ev.key === 'Backspace') pressKey('⌫');
    else if (ev.key.toLowerCase() === 'c') pressKey('C');
  }
});

// ---------- main loop ----------
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const t = now / 1000;
  buttons = [];
  // weather + timers
  if (t > S.nextLightning && S.screen !== 'title') {
    S.lightning = 1; S.nextLightning = t + 6 + Math.random() * 9;
    setTimeout(() => sfx.thunder(), 500 + Math.random() * 700);
  }
  S.lightning = Math.max(0, S.lightning - dt * 2.6);
  S.catAwake = Math.max(0, S.catAwake - dt);
  S.keypadShake = Math.max(0, S.keypadShake - dt * 2.2);
  S.crankAngle += (S.crankTarget - S.crankAngle) * Math.min(1, dt * 5);
  if (S.crankTurns >= 3 && S.doorOpen < 1) {
    S.doorOpen = Math.min(1, S.doorOpen + dt * 0.55);
    if (S.doorOpen >= 1 && S.screen === 'play') {
      S.finishedMs = performance.now() - S.startedAt;
      S.screen = 'win';
    }
  }
  // hover
  hover = null;
  if (S.screen === 'play' && !S.modal) {
    for (const hspot of hotspots()) {
      if (mouse.x >= hspot.x && mouse.x <= hspot.x + hspot.w && mouse.y >= hspot.y && mouse.y <= hspot.y + hspot.h) { hover = hspot; break; }
    }
  }
  drawRoom(c, S, t);
  drawTopBar(t);
  drawInventory(t);
  if (hover) {
    c.strokeStyle = 'rgba(255,217,104,0.85)'; c.lineWidth = 2.2; c.setLineDash([7, 5]);
    rr(c, hover.x, hover.y, hover.w, hover.h, 9); c.stroke(); c.setLineDash([]);
    c.font = '14.5px Georgia, serif';
    const w = c.measureText(hover.label).width + 26;
    const lx = Math.min(W - w - 8, Math.max(8, mouse.x - w / 2));
    const ly = Math.max(62, mouse.y - 44);
    c.fillStyle = 'rgba(8,14,20,0.92)'; rr(c, lx, ly, w, 30, 8); c.fill();
    c.strokeStyle = 'rgba(201,162,77,0.6)'; c.lineWidth = 1.2; rr(c, lx, ly, w, 30, 8); c.stroke();
    c.fillStyle = '#f2ead6'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(hover.label, lx + w / 2, ly + 16);
  }
  drawMessage(t);
  if (S.screen === 'title') drawTitle(t);
  if (S.screen === 'win') drawWin(t);
  drawModal(t);
  const hot = hover || buttons.some(b => mouse.x >= b.x && mouse.x <= b.x + b.w && mouse.y >= b.y && mouse.y <= b.y + b.h);
  canvas.style.cursor = hot ? 'pointer' : 'default';
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
