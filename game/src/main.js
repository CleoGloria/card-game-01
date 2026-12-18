// STARFORGE DUEL — app shell: owns UI state, wires input to the pure
// engine, turns engine events into animation, floaters and sound.
import { OPPONENTS } from './config.js';
import { createDuel, playCard, redraw, endTurn, drainEvents, winStars } from './engine.js';
import { loadProgress, recordWin } from './state.js';
import { titleScreen, duelScreen, endScreen, helpOverlay } from './render.js';
import { bindKeys } from './input.js';
import { sfx, toggleMute } from './audio.js';
import { seedFromUrl } from './random.js';
import { SHOTS } from './shots.js';

const root = document.getElementById('app');
const params = new URLSearchParams(location.search);
const baseSeed = seedFromUrl(location.search);

let progress = loadProgress();
let screen = 'title'; // title | duel | end
let state = null;
let oppIndex = 0;
let ui = { selected: 0, floaters: [], message: '', dealt: false, shake: false, foeHurt: false, coverTitle: false };
let helpOpen = false;
let busy = false;

function render() {
  let html = '';
  if (screen === 'title') html = titleScreen(progress);
  else if (screen === 'duel') html = duelScreen(state, ui);
  else html = endScreen(state, oppIndex);
  if (helpOpen) html += helpOverlay();
  root.innerHTML = html;
  bindScreen();
}

function floater(text, cls, x, y) {
  const f = { text, cls, x, y };
  ui.floaters.push(f);
  setTimeout(() => { ui.floaters = ui.floaters.filter(o => o !== f); if (screen === 'duel') render(); }, 1150);
}

function applyEvents(events) {
  for (const ev of events) {
    switch (ev.type) {
      case 'play':
        sfx.play(ev.chain);
        if (ev.chain >= 2) { sfx.chainUp(ev.chain); floater(`CHAIN x${ev.chain}!`, 'chain-pop', 42, 7); }
        break;
      case 'foeHit':
        if (ev.amount > 0) { sfx.hit(ev.amount >= 12); ui.foeHurt = true; floater(`-${ev.amount}`, ev.amount >= 12 ? 'dmg big' : 'dmg', 58, 15); }
        else if (ev.blocked > 0) floater(`BLOCKED ${ev.blocked}`, 'blocked', 58, 15);
        break;
      case 'playerHit':
        if (ev.amount > 0) { sfx.foeHit(); ui.shake = true; floater(`-${ev.amount}`, 'hurt', 30, 58); }
        else if (ev.blocked > 0) floater(`BLOCKED ${ev.blocked}`, 'blocked', 30, 58);
        break;
      case 'guard': sfx.guard(); floater(`+${ev.amount} SHIELD`, 'shield-pop', 30, 58); break;
      case 'counter': sfx.counter(); floater('COUNTERED!', 'counter-pop', 50, 44); break;
      case 'heal': sfx.heal(); floater(`+${ev.amount} LIFE`, 'heal-pop', 30, 58); break;
      case 'burnApplied': floater(`BURN ${ev.amount}`, 'burn-pop', 58, 24); break;
      case 'thorns': floater('-1 THORNS', 'hurt', 30, 64); break;
      case 'enrage': ui.message = 'AURIC ENRAGES! +3 strength.'; break;
      case 'chainBroken': ui.message = 'The Cartographer breaks your chain!'; break;
      case 'won': sfx.win(); break;
      case 'lost': sfx.lose(); break;
    }
  }
}

function afterAction() {
  applyEvents(drainEvents(state));
  ui.selected = Math.min(ui.selected, Math.max(0, state.hand.length - 1));
  if (state.phase !== 'player') {
    if (state.phase === 'won') recordWin(progress, oppIndex, winStars(state));
    busy = true;
    render();
    setTimeout(() => { screen = 'end'; busy = false; render(); }, 900);
    return;
  }
  render();
  setTimeout(() => { ui.shake = false; ui.foeHurt = false; }, 450);
}

function startDuel(index) {
  oppIndex = index;
  state = createDuel(OPPONENTS[index], baseSeed + index * 7919);
  screen = 'duel';
  ui = { selected: 0, floaters: [], message: `${OPPONENTS[index].name} — ${OPPONENTS[index].blurb}`, dealt: true, shake: false, foeHurt: false, coverTitle: false };
  sfx.deal();
  render();
  setTimeout(() => { ui.dealt = false; }, 600);
}

function tryPlay(index) {
  if (screen !== 'duel' || busy || helpOpen) return;
  const res = playCard(state, index);
  if (!res.ok) {
    ui.message = res.reason === 'not enough energy' ? 'Not enough energy for that card!' : res.reason;
    render();
    return;
  }
  ui.message = '';
  afterAction();
}

function tryEndTurn() {
  if (screen !== 'duel' || busy || helpOpen) return;
  busy = true;
  ui.message = `${state.opp.name} acts...`;
  render();
  setTimeout(() => {
    endTurn(state);
    busy = false;
    ui.dealt = true;
    sfx.deal();
    afterAction();
    setTimeout(() => { ui.dealt = false; if (screen === 'duel') render(); }, 600);
  }, 420);
}

function tryRedraw() {
  if (screen !== 'duel' || busy || helpOpen) return;
  const res = redraw(state, ui.selected);
  ui.message = res.ok ? 'Redrew 1 card (free, once per turn).' : 'Redraw already used this turn.';
  if (res.ok) { drainEvents(state); sfx.deal(); }
  render();
}

function bindScreen() {
  root.querySelectorAll('[data-duel]').forEach(btn =>
    btn.addEventListener('click', () => startDuel(Number(btn.dataset.duel))));
  root.querySelectorAll('.card').forEach(el => {
    el.addEventListener('click', () => tryPlay(Number(el.dataset.index)));
    el.addEventListener('mouseenter', () => { ui.selected = Number(el.dataset.index); });
  });
  const on = (id, fn) => { const el = document.getElementById(id); if (el) el.addEventListener('click', fn); };
  on('end-turn', tryEndTurn);
  on('redraw', tryRedraw);
  on('retry-duel', () => startDuel(oppIndex));
  on('next-duel', () => startDuel(Math.min(oppIndex + 1, OPPONENTS.length - 1)));
  on('to-title', () => { screen = 'title'; render(); });
  on('close-help', () => { helpOpen = false; render(); });
}

bindKeys((action) => {
  switch (action.type) {
    case 'select': if (screen === 'duel') { ui.selected = Math.min(action.index, state.hand.length - 1); render(); } break;
    case 'play-selected': tryPlay(ui.selected); break;
    case 'end-turn': tryEndTurn(); break;
    case 'redraw': tryRedraw(); break;
    case 'pause': helpOpen = !helpOpen; render(); break;
    case 'escape': helpOpen = false; render(); break;
    case 'mute': ui.message = toggleMute() ? 'Sound off.' : 'Sound on.'; if (screen === 'duel') render(); break;
  }
});

// Screenshot staging or a normal boot to the title screen.
const shot = params.get('shot');
if (shot && SHOTS[shot]) {
  const staged = SHOTS[shot]();
  screen = staged.screen;
  if (staged.state) state = staged.state;
  if (staged.oppIndex !== undefined) oppIndex = staged.oppIndex;
  if (staged.progress) progress = staged.progress;
  ui = { selected: 0, floaters: [], message: '', dealt: false, shake: false, foeHurt: false, coverTitle: false, ...staged.ui };
  render();
} else {
  render();
}

// Small handle for the headless play-test (read-only state peek).
globalThis.__starforge = { get screen() { return screen; }, get state() { return state; } };
