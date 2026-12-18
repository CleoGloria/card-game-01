// Foe intent AI. The foe always telegraphs its NEXT move one full turn
// ahead (the big banner), so every blow is counterable if you plan.
// Smarter foes react to your shield, your life total and your chain.
import { COUNTERS } from './config.js';
import { randInt } from './random.js';

// An intent: { type: strike|guard|charge|heal|buff, amount, suit, counter }
// `counter` is the guard suit that blunts a strike (shown on the banner).
export function chooseIntent(state) {
  const foe = state.foe;
  const opp = state.opp;
  const rng = state.rng;
  const strikeAmt = () => randInt(rng, opp.strike[0], opp.strike[1]) + foe.strength + foe.charge;
  const strike = () => ({ type: 'strike', amount: strikeAmt(), suit: opp.suit, counter: COUNTERS[opp.suit] });

  // First move of the duel is always a readable strike to teach countering.
  if (state.turn === 1) return strike();

  const foeLow = foe.life <= foe.maxLife * 0.35;
  const playerLow = state.player.life <= 12;
  const playerShielded = state.player.shield >= 8;
  const roll = rng();

  if (opp.smart >= 1 && foeLow && roll < 0.45) {
    return { type: 'heal', amount: randInt(rng, 5, 8), suit: opp.suit, counter: null };
  }
  if (opp.smart >= 1 && playerShielded && roll < 0.5) {
    // Don't waste a blow into a wall: charge up or buff instead.
    return roll < 0.25
      ? { type: 'charge', amount: 5, suit: opp.suit, counter: null }
      : { type: 'buff', amount: 2, suit: opp.suit, counter: null };
  }
  if (opp.smart >= 2 && playerLow && roll < 0.8) return strike(); // go for the kill
  if (roll < 0.62) return strike();
  if (roll < 0.76) return { type: 'guard', amount: randInt(rng, 6, 10), suit: opp.suit, counter: null };
  if (roll < 0.88) return { type: 'charge', amount: 5, suit: opp.suit, counter: null };
  return { type: 'buff', amount: 2, suit: opp.suit, counter: null };
}

export function intentText(intent) {
  if (!intent) return '';
  switch (intent.type) {
    case 'strike': return `FOE STRIKES ${intent.amount} NEXT`;
    case 'guard': return `FOE GUARDS +${intent.amount} SHIELD`;
    case 'charge': return 'FOE CHARGES +5 NEXT BLOW';
    case 'heal': return `FOE HEALS ${intent.amount}`;
    case 'buff': return 'FOE GROWS STRONGER +2';
    default: return '';
  }
}
