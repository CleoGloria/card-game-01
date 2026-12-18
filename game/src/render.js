// Rendering: pure functions from game state to HTML strings.
// main.js owns the state and the event wiring; this file only draws.
import { SUITS, OPPONENTS, CARD_BY_ID } from './config.js';
import { suitSvg, starSvg, portraitSvg, cardHtml } from './cards-art.js';
import { intentText } from './ai.js';
import { chainMult, nextMult, winStars, winGrade } from './engine.js';
import { isUnlocked } from './state.js';

export function titleScreen(progress, cover = false) {
  const tiles = OPPONENTS.map((opp, i) => {
    const unlocked = isUnlocked(progress, i);
    const stars = [1, 2, 3].map(n => starSvg(26, progress.stars[i] >= n)).join('');
    return `<button class="opp-tile ${unlocked ? '' : 'locked'}" data-duel="${i}" ${unlocked ? '' : 'disabled'}>`
      + portraitSvg(opp, 104)
      + `<div class="opp-name">${unlocked ? opp.name : '???'}</div>`
      + `<div class="opp-meta">${unlocked ? `Life ${opp.life} · ${opp.passiveText}` : 'Win the duel before to unlock'}</div>`
      + `<div class="opp-stars">${stars}</div></button>`;
  }).join('');
  return `<section class="screen title-screen">
    <h1 class="game-title">STARFORGE <span>DUEL</span></h1>
    <p class="tagline">Chain same-suit cards to forge a constellation — <b>x2, x3!</b>
      Counter the foe's telegraphed blow.</p>
    <div class="suit-legend">${Object.values(SUITS).map(s =>
      `<span class="legend-chip" style="--suit:${s.color};--deep:${s.deep}">${suitSvg(s.id, 30)} ${s.name}</span>`).join('')}</div>
    <div class="opp-grid">${tiles}</div>
    <p class="howto">Click a card (or keys 1-7 + Enter) · <b>Space</b> end turn · <b>D</b> redraw ·
      <b>P</b> pause/help · <b>M</b> mute</p>
  </section>`;
}

function lifeBar(label, life, max, cls) {
  const pct = Math.max(0, Math.round((life / max) * 100));
  return `<div class="life-wrap ${cls}"><span class="life-label">${label}</span>`
    + `<div class="life-bar"><div class="life-fill" style="width:${pct}%"></div>`
    + `<span class="life-num">${life} / ${max}</span></div></div>`;
}

function chainMeter(state) {
  const mult = chainMult(state);
  const suit = state.chainSuit ? SUITS[state.chainSuit] : null;
  const stars = [1, 2, 3].map(n =>
    `<span class="chain-star ${state.chain >= n ? 'lit' : ''}">${starSvg(46, state.chain >= n)}</span>`).join('');
  const label = state.chain === 0
    ? 'CHAIN: play same-suit cards in a row!'
    : `CHAIN x${mult} ${suit.name} — keep it burning!`;
  return `<div class="chain-meter" style="${suit ? `--suit:${suit.color};--deep:${suit.deep}` : ''}">
    ${stars}<span class="chain-label">${label}</span>${stars}</div>`;
}

function intentBanner(state) {
  const it = state.intent;
  if (!it) return '';
  const counter = it.type === 'strike' && it.counter
    ? `<span class="counter-chip">guard with ${SUITS[it.counter].name} ${suitSvg(it.counter, 34)}</span>` : '';
  const weakened = state.foe.weaken > 0 && it.type === 'strike'
    ? `<span class="weak-chip">-${state.foe.weaken} weakened</span>` : '';
  return `<div class="intent-banner intent-${it.type}">${intentText(it)} ${counter}${weakened}</div>`;
}

export function duelScreen(state, ui) {
  const opp = state.opp;
  const foe = state.foe;
  const p = state.player;
  const hand = state.hand.map((id, i) => {
    const card = CARD_BY_ID[id];
    const mult = nextMult(state, card);
    const preview = ['attack', 'guard', 'heal', 'burn', 'finisher', 'wild'].includes(card.kind)
      ? card.value * mult : card.value;
    const cls = [
      card.cost > p.energy ? 'unaffordable' : '',
      ui.selected === i ? 'selected' : '',
      state.chainSuit === card.suit && state.chain > 0 ? 'chainable' : '',
      ui.dealt ? 'dealt' : '',
    ].join(' ');
    return cardHtml(card, { index: i, cls, preview, key: i + 1 });
  }).join('');
  const energy = Array.from({ length: Math.max(p.maxEnergy, p.energy) }, (_, i) =>
    `<span class="energy-orb ${i < p.energy ? 'full' : ''}"></span>`).join('');
  const foeBadges = [
    foe.shield > 0 ? `<span class="badge shield-badge">SHIELD ${foe.shield}</span>` : '',
    foe.burnTurns > 0 ? `<span class="badge burn-badge">BURN ${foe.burn} x${foe.burnTurns}</span>` : '',
    foe.strength > 0 ? `<span class="badge">STR +${foe.strength}</span>` : '',
    foe.charge > 0 ? `<span class="badge">CHARGED +${foe.charge}</span>` : '',
  ].join('');
  const floaters = (ui.floaters || []).map(f =>
    `<div class="floater ${f.cls}" style="left:${f.x}%;top:${f.y}%">${f.text}</div>`).join('');

  return `<section class="screen duel-screen ${ui.shake ? 'shake' : ''}">
    ${ui.coverTitle ? '<h1 class="cover-title">STARFORGE DUEL</h1>' : ''}
    ${chainMeter(state)}
    <div class="foe-zone">
      <div class="foe-portrait ${ui.foeHurt ? 'hurt' : ''}">${portraitSvg(opp, 138)}</div>
      <div class="foe-info">
        <div class="foe-name">${opp.name} <span class="turn-chip">TURN ${state.turn}</span></div>
        ${lifeBar('FOE LIFE', foe.life, foe.maxLife, 'foe-life')}
        <div class="badge-row">${foeBadges}<span class="passive-note">${opp.passiveText}</span></div>
      </div>
    </div>
    ${intentBanner(state)}
    <div class="player-bar">
      ${lifeBar('YOUR LIFE', p.life, p.maxLife, 'player-life')}
      ${p.shield > 0 ? `<span class="badge shield-badge big">SHIELD ${p.shield}</span>` : ''}
      <div class="energy-wrap"><span class="life-label">ENERGY</span>${energy}</div>
      <span class="pile-chip">DECK ${state.deck.length}</span>
      <span class="pile-chip">DISCARD ${state.discard.length}</span>
    </div>
    <div class="hand-row">${hand || '<p class="empty-hand">Hand empty — end your turn.</p>'}
      <div class="turn-buttons">
        <button id="end-turn" class="end-turn">END<br>TURN</button>
        <button id="redraw" class="redraw-btn" ${state.redrawUsed ? 'disabled' : ''}>REDRAW 1${state.redrawUsed ? ' (used)' : ''}</button>
      </div>
    </div>
    <div class="log-line">${ui.message || state.log[state.log.length - 1] || ''}</div>
    ${floaters}
  </section>`;
}

export function endScreen(state, oppIndex) {
  const won = state.phase === 'won';
  const stars = winStars(state);
  const confetti = won
    ? Array.from({ length: 26 }, (_, i) =>
        `<span class="confetti" style="left:${(i * 37) % 100}%;animation-delay:${-((i % 9) * 0.3)}s">${starSvg(30, true)}</span>`).join('')
    : '';
  return `<section class="screen end-screen ${won ? 'won' : 'lost'}">
    ${confetti}
    <div class="end-portrait">${portraitSvg(state.opp, 170)}</div>
    <h1 class="end-title">${won ? 'CONSTELLATION FORGED!' : 'THE CHAIN BREAKS...'}</h1>
    ${won ? `<div class="end-stars">${[1, 2, 3].map(n => starSvg(84, stars >= n)).join('')}</div>
      <p class="end-grade">GRADE ${winGrade(state)} · ${state.opp.name} defeated in ${state.turn} turns</p>`
      : `<p class="end-grade">${state.opp.name} still stands. Watch the intent banner and counter it!</p>`}
    <p class="end-stats">Cards played ${state.cardsPlayed} · Damage dealt ${state.damageDealt} ·
      Best chain x${Math.max(1, state.bestChain)} · Life left ${state.player.life}</p>
    <div class="end-buttons">
      ${won && oppIndex < OPPONENTS.length - 1 ? '<button id="next-duel" class="big-btn primary">NEXT DUEL</button>' : ''}
      <button id="retry-duel" class="big-btn">${won ? 'REPLAY' : 'RETRY DUEL'}</button>
      <button id="to-title" class="big-btn">ALL DUELS</button>
    </div>
  </section>`;
}

export function helpOverlay() {
  return `<div class="overlay"><div class="help-card">
    <h2>HOW TO FORGE</h2>
    <p><b>Chain:</b> play same-suit cards in a row — values multiply <b>x2</b>, then <b>x3</b>.
       Breaking suit or ending your turn resets the chain. Comet Tail (WILD) keeps any chain alive.</p>
    <p><b>Counter:</b> the banner telegraphs the foe's next move. Guard with the named counter
       suit for +4 shield and a blunted blow.</p>
    <p><b>Turn:</b> spend energy on as many cards as you like, redraw 1 card free once,
       then END TURN. Shield lasts one foe turn. Burn ticks each foe turn.</p>
    <p><b>Keys:</b> 1-7 select · Enter play · Space end turn · D redraw · P pause · M mute</p>
    <button id="close-help" class="big-btn primary">BACK TO THE DUEL</button>
  </div></div>`;
}
