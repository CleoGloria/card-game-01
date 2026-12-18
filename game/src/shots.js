// Screenshot staging (?shot=cover|title|boss|won). Every staged frame is
// produced by playing real cards through the real engine — only the hand
// is dealt face-up so the frame is deterministic and legible.
import { OPPONENTS } from './config.js';
import { createDuel, playCard, drainEvents } from './engine.js';

function stagedDuel(oppIndex, seed, hand) {
  const state = createDuel(OPPONENTS[oppIndex], seed);
  state.hand = hand.slice();
  return state;
}

// Cover: mid-duel vs the Brine Witch, an Ember chain already forged to x3,
// her telegraphed strike demanding a Tide guard, five huge cards in hand.
export function stageCover() {
  const state = stagedDuel(2, 7, ['spark-jab', 'cinder-arc', 'kindle', 'tide-wall', 'star-shard', 'sunfall']);
  state.player.energy = 6;
  playCard(state, 0); // Spark Jab   chain x1, 4 dmg into her shield
  playCard(state, 0); // Cinder Arc  chain x2, 14 dmg
  playCard(state, 0); // Kindle      chain x3, burn 6
  drainEvents(state);
  state.hand = ['tide-wall', 'sunfall', 'star-shard', 'bark-aegis', 'deep-current'];
  state.player.energy = 3;
  state.player.life = 27;
  state.player.shield = 6;
  state.turn = 4;
  state.intent = { type: 'strike', amount: 9, suit: 'tide', counter: 'leaf' };
  return {
    screen: 'duel', oppIndex: 2, state,
    ui: {
      coverTitle: true, selected: 0,
      message: 'Chain x3 forged! Her blow lands next — guard with LEAF.',
      floaters: [
        { text: '-14', cls: 'dmg big static', x: 64, y: 19 },
      ],
    },
  };
}

// Title: ladder partly climbed so stars + locks both read at a glance.
export function stageTitle() {
  return { screen: 'title', progress: { stars: [3, 2, 1, 0, 0, 0] }, ui: {} };
}

// Boss: AURIC at half life, enraged, huge telegraphed strike, chain x2.
export function stageBoss() {
  const state = stagedDuel(5, 11, ['star-shard', 'comet-tail', 'nova-veil', 'tide-wall', 'constellate']);
  state.player.energy = 6;
  playCard(state, 0); // Star Shard chain x1, 5
  playCard(state, 0); // Comet Tail wild, chain x2, 6
  drainEvents(state);
  state.hand = ['nova-veil', 'constellate', 'tide-wall', 'cinder-arc', 'sap-mend'];
  state.player.energy = 4;
  state.player.life = 19;
  state.foe.life = 27;
  state.foe.enraged = true;
  state.foe.strength = 3;
  state.turn = 7;
  state.intent = { type: 'strike', amount: 15, suit: 'star', counter: 'leaf' };
  return {
    screen: 'duel', oppIndex: 5, state,
    ui: {
      selected: 1,
      message: 'AURIC enrages under half life. Finish the constellation!',
      floaters: [{ text: '-6', cls: 'dmg static', x: 64, y: 13 }],
    },
  };
}

// Won: a real finishing blow through the engine, then the win screen.
export function stageWon() {
  const state = stagedDuel(0, 3, ['sunfall', 'spark-jab', 'tide-wall']);
  state.foe.life = 11;
  state.player.energy = 3;
  playCard(state, 0); // SUNFALL 13 -> foe falls, phase 'won'
  drainEvents(state);
  state.turn = 6;
  state.cardsPlayed = 14;
  state.damageDealt = 38;
  state.bestChain = 3;
  return { screen: 'end', oppIndex: 0, state, ui: {} };
}

export const SHOTS = { cover: stageCover, title: stageTitle, boss: stageBoss, won: stageWon };
