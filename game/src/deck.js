// Deck building and drawing. A deck is a plain array of card ids;
// the top of the deck is the END of the array so pop() draws.
import { PLAYER_DECK } from './config.js';
import { shuffle } from './random.js';

export function buildDeck(rng, ids = PLAYER_DECK) {
  return shuffle(rng, ids);
}

// Draw n cards into hand, reshuffling the discard pile when the deck
// runs dry. Returns how many cards were actually drawn (hand cap).
export function drawCards(state, n, cap) {
  let drawn = 0;
  for (let i = 0; i < n; i++) {
    if (state.hand.length >= cap) break;
    if (state.deck.length === 0) {
      if (state.discard.length === 0) break;
      state.deck = shuffle(state.rng, state.discard);
      state.discard = [];
      state.log.push('Discard reshuffled into the deck.');
    }
    state.hand.push(state.deck.pop());
    drawn++;
  }
  return drawn;
}
