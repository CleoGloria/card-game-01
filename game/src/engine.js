// STARFORGE DUEL — pure rules engine. No DOM, no timers: the browser UI
// and the Node bot tests drive the exact same functions.
//
// The twist: playing cards of the SAME suit in a row forges a chain.
// Chain x1 -> x2 -> x3 multiplies attack / guard / heal / burn values.
// Breaking suit (or ending your turn) resets the chain to x1, so every
// hand is a choice: keep the constellation burning, or break it to play
// the counter-suit guard the foe's telegraphed blow demands.
import { CARD_BY_ID, HAND_CAP, HAND_SIZE, DRAW_PER_TURN, PLAYER_LIFE } from './config.js';
import { makeRng } from './random.js';
import { buildDeck, drawCards } from './deck.js';
import { chooseIntent } from './ai.js';

export function createDuel(opp, seed) {
  const rng = makeRng(seed);
  const state = {
    opp, rng, seed,
    turn: 1, phase: 'player', // player | won | lost
    player: { life: PLAYER_LIFE, maxLife: PLAYER_LIFE, shield: 0, energy: opp.energy, maxEnergy: opp.energy },
    foe: {
      life: opp.life, maxLife: opp.life,
      shield: opp.passive === 'shield' ? 8 : 0,
      strength: 0, charge: 0, burn: 0, burnTurns: 0, weaken: 0,
    },
    deck: buildDeck(rng), hand: [], discard: [],
    chainSuit: null, chain: 0, // chain = length of current same-suit run
    redrawUsed: false, cardsPlayed: 0, damageDealt: 0, bestChain: 0,
    intent: null, log: [], events: [],
  };
  drawCards(state, HAND_SIZE, HAND_CAP);
  state.intent = chooseIntent(state);
  state.log.push(`${opp.name} appears! ${opp.passiveText}`);
  return state;
}

export const chainMult = state => Math.max(1, Math.min(3, state.chain));
export const nextMult = (state, card) =>
  card.kind === 'wild' ? Math.max(1, Math.min(3, state.chain + 1))
    : state.chainSuit === card.suit ? Math.min(3, state.chain + 1) : 1;

function emit(state, ev) { state.events.push(ev); }
export function drainEvents(state) { const e = state.events; state.events = []; return e; }

function hurtFoe(state, raw, source) {
  const blocked = Math.min(state.foe.shield, raw);
  state.foe.shield -= blocked;
  const dealt = raw - blocked;
  state.foe.life -= dealt;
  state.damageDealt += dealt;
  emit(state, { type: 'foeHit', amount: dealt, blocked, source });
  if (state.opp.passive === 'thorns' && dealt > 0 && state.phase === 'player') {
    state.player.life -= 1;
    emit(state, { type: 'thorns', amount: 1 });
  }
  checkEnd(state);
  return dealt;
}

function hurtPlayer(state, raw, source) {
  const blocked = Math.min(state.player.shield, raw);
  state.player.shield -= blocked;
  const dealt = raw - blocked;
  state.player.life -= dealt;
  emit(state, { type: 'playerHit', amount: dealt, blocked, source });
  checkEnd(state);
  return dealt;
}

function checkEnd(state) {
  if (state.phase !== 'player') return;
  if (state.foe.life <= 0) { state.foe.life = 0; state.phase = 'won'; emit(state, { type: 'won' }); }
  else if (state.player.life <= 0) { state.player.life = 0; state.phase = 'lost'; emit(state, { type: 'lost' }); }
}

// Play hand[index]. Returns {ok} or {ok:false, reason}. Never throws.
export function playCard(state, index) {
  if (state.phase !== 'player') return { ok: false, reason: 'duel over' };
  const id = state.hand[index];
  if (!id) return { ok: false, reason: 'no card' };
  const card = CARD_BY_ID[id];
  if (card.cost > state.player.energy) return { ok: false, reason: 'not enough energy' };

  state.player.energy -= card.cost;
  state.hand.splice(index, 1);
  state.discard.push(id);
  state.cardsPlayed++;

  // --- the chain ---
  if (card.kind === 'wild') {
    // Comet Tail joins any constellation: extends the run, keeps the suit.
    state.chain = Math.min(3, state.chain + 1);
    if (!state.chainSuit) state.chainSuit = card.suit;
  } else if (state.chainSuit === card.suit) {
    state.chain = Math.min(3, state.chain + 1);
  } else {
    state.chainSuit = card.suit;
    state.chain = 1;
  }
  const mult = chainMult(state);
  state.bestChain = Math.max(state.bestChain, state.chain);
  emit(state, { type: 'play', card, mult, chain: state.chain });
  const scaled = card.value * mult;

  switch (card.kind) {
    case 'attack':
    case 'wild':
    case 'finisher':
      hurtFoe(state, scaled, card.name);
      break;
    case 'guard': {
      let gain = scaled;
      // Counter-suit guard: extra shield and the telegraphed blow is blunted.
      if (state.intent && state.intent.type === 'strike' && state.intent.counter === card.suit) {
        gain += 4;
        state.foe.weaken += 3;
        emit(state, { type: 'counter', amount: 4 });
      }
      state.player.shield += gain;
      emit(state, { type: 'guard', amount: gain });
      break;
    }
    case 'heal': {
      const healed = Math.min(state.player.maxLife - state.player.life, scaled);
      state.player.life += healed;
      emit(state, { type: 'heal', amount: healed });
      break;
    }
    case 'draw': drawCards(state, card.value, HAND_CAP); emit(state, { type: 'draw', amount: card.value }); break;
    case 'energy': state.player.energy += card.value; emit(state, { type: 'energy', amount: card.value }); break;
    case 'burn':
      state.foe.burn = Math.max(state.foe.burn, scaled);
      state.foe.burnTurns = 3;
      emit(state, { type: 'burnApplied', amount: scaled });
      break;
    case 'weaken':
      state.foe.weaken += card.value;
      emit(state, { type: 'weaken', amount: card.value });
      break;
  }
  state.log.push(`${card.name} (chain x${mult})`);
  checkEnd(state);
  return { ok: true, card, mult };
}

// Free once per turn: discard one card, draw one. The mulligan decision.
export function redraw(state, index) {
  if (state.phase !== 'player') return { ok: false, reason: 'duel over' };
  if (state.redrawUsed) return { ok: false, reason: 'redraw already used' };
  const id = state.hand[index];
  if (!id) return { ok: false, reason: 'no card' };
  state.hand.splice(index, 1);
  state.discard.push(id);
  state.redrawUsed = true;
  drawCards(state, 1, HAND_CAP);
  emit(state, { type: 'redraw', card: CARD_BY_ID[id] });
  return { ok: true };
}

// End the player's turn: burn ticks, foe executes its telegraphed intent,
// passives fire, then a fresh turn (energy, draw, chain reset, new intent).
export function endTurn(state) {
  if (state.phase !== 'player') return { ok: false, reason: 'duel over' };
  const foe = state.foe;
  const intent = state.intent;
  emit(state, { type: 'foeTurn', intent });

  if (foe.burnTurns > 0 && foe.burn > 0) {
    foe.burnTurns--;
    state.log.push(`Burn ticks for ${foe.burn}.`);
    hurtFoe(state, foe.burn, 'burn');
    if (foe.burnTurns === 0) foe.burn = 0;
    if (state.phase !== 'player') return { ok: true };
  }

  switch (intent.type) {
    case 'strike': {
      const raw = Math.max(0, intent.amount - foe.weaken);
      foe.charge = 0;
      hurtPlayer(state, raw, 'strike');
      break;
    }
    case 'guard': foe.shield += intent.amount; emit(state, { type: 'foeGuard', amount: intent.amount }); break;
    case 'charge': foe.charge += intent.amount; emit(state, { type: 'foeCharge', amount: intent.amount }); break;
    case 'heal': {
      const healed = Math.min(foe.maxLife - foe.life, intent.amount);
      foe.life += healed; emit(state, { type: 'foeHeal', amount: healed }); break;
    }
    case 'buff': foe.strength += intent.amount; emit(state, { type: 'foeBuff', amount: intent.amount }); break;
  }
  foe.weaken = 0;
  if (state.phase !== 'player') return { ok: true };

  // Passives at the top of the new turn.
  if (state.opp.passive === 'regen' || state.opp.passive === 'boss') {
    foe.life = Math.min(foe.maxLife, foe.life + 2);
    emit(state, { type: 'foeRegen', amount: 2 });
  }
  if (state.opp.passive === 'boss' && foe.life <= foe.maxLife / 2 && !foe.enraged) {
    foe.enraged = true; foe.strength += 3;
    emit(state, { type: 'enrage' });
    state.log.push('AURIC ENRAGES! +3 strength.');
  }

  state.turn++;
  state.player.energy = state.player.maxEnergy;
  state.player.shield = 0; // shield lasts one foe turn only
  state.redrawUsed = false;
  // Chain normally resets overnight; the Cartographer also breaks it mid-plan.
  state.chain = 0; state.chainSuit = null;
  if (state.opp.passive === 'chainbreak' && state.turn % 2 === 0) {
    emit(state, { type: 'chainBroken' });
    state.log.push('The Cartographer breaks your chain!');
  }
  drawCards(state, DRAW_PER_TURN, HAND_CAP);
  state.intent = chooseIntent(state);
  emit(state, { type: 'newTurn', turn: state.turn });
  return { ok: true };
}

// 1-3 stars for a win: speed and remaining life both count.
export function winStars(state) {
  if (state.phase !== 'won') return 0;
  let stars = 1;
  if (state.player.life >= state.player.maxLife * 0.5) stars++;
  if (state.turn <= 8) stars++;
  return stars;
}
export function winGrade(state) {
  return ['—', 'C', 'B', 'S'][winStars(state)] || 'C';
}
