// STARFORGE DUEL — static data: suits, card pool, opponent ladder.
// Every name, number and rule text in the game lives here so the engine
// stays pure logic and the renderer stays pure presentation.

export const SUITS = {
  ember: { id: 'ember', name: 'EMBER', shape: 'flame', color: '#e85d1f', deep: '#9c3205', pale: '#ffe3cf' },
  tide:  { id: 'tide',  name: 'TIDE',  shape: 'drop',  color: '#1479c9', deep: '#0a4a7d', pale: '#d7efff' },
  leaf:  { id: 'leaf',  name: 'LEAF',  shape: 'leaf',  color: '#2e9e4f', deep: '#176332', pale: '#dcf5df' },
  star:  { id: 'star',  name: 'STAR',  shape: 'star',  color: '#7b3fd4', deep: '#4a1f8a', pale: '#ecdcff' },
};
export const SUIT_IDS = Object.keys(SUITS);
// Counter wheel: a guard of the counter suit blunts that foe's blow.
// Ember is doused by Tide, Tide is drunk by Leaf, Leaf is lit by Ember,
// Star is grounded by Leaf. Shown on the intent banner every turn.
export const COUNTERS = { ember: 'tide', tide: 'leaf', leaf: 'ember', star: 'leaf' };

// kind: attack | guard | heal | draw | energy | burn | weaken | wild | finisher
// value is the base number the chain multiplier scales (attack/guard/heal/burn).
export const CARDS = [
  { id: 'spark-jab',    name: 'Spark Jab',    suit: 'ember', cost: 1, kind: 'attack',   value: 4,  text: 'Deal 4' },
  { id: 'cinder-arc',   name: 'Cinder Arc',   suit: 'ember', cost: 2, kind: 'attack',   value: 7,  text: 'Deal 7' },
  { id: 'kindle',       name: 'Kindle',       suit: 'ember', cost: 1, kind: 'burn',     value: 2,  text: 'Burn 2 x3 turns' },
  { id: 'forge-heart',  name: 'Forge Heart',  suit: 'ember', cost: 1, kind: 'energy',   value: 1,  text: '+1 energy now' },
  { id: 'sunfall',      name: 'SUNFALL',      suit: 'ember', cost: 3, kind: 'finisher', value: 13, text: 'Deal 13 x chain' },
  { id: 'tide-wall',    name: 'Tide Wall',    suit: 'tide',  cost: 1, kind: 'guard',    value: 6,  text: 'Gain 6 shield' },
  { id: 'wave-lash',    name: 'Wave Lash',    suit: 'tide',  cost: 1, kind: 'attack',   value: 4,  text: 'Deal 4' },
  { id: 'still-pool',   name: 'Still Pool',   suit: 'tide',  cost: 2, kind: 'heal',     value: 6,  text: 'Heal 6' },
  { id: 'undertow',     name: 'Undertow',     suit: 'tide',  cost: 1, kind: 'weaken',   value: 4,  text: 'Foe strike -4' },
  { id: 'deep-current', name: 'Deep Current', suit: 'tide',  cost: 1, kind: 'draw',     value: 2,  text: 'Draw 2 cards' },
  { id: 'thorn-volley', name: 'Thorn Volley', suit: 'leaf',  cost: 1, kind: 'attack',   value: 4,  text: 'Deal 4' },
  { id: 'bark-aegis',   name: 'Bark Aegis',   suit: 'leaf',  cost: 1, kind: 'guard',    value: 6,  text: 'Gain 6 shield' },
  { id: 'sap-mend',     name: 'Sap Mend',     suit: 'leaf',  cost: 1, kind: 'heal',     value: 4,  text: 'Heal 4' },
  { id: 'seed-cache',   name: 'Seed Cache',   suit: 'leaf',  cost: 0, kind: 'draw',     value: 1,  text: 'Draw 1 card' },
  { id: 'root-snare',   name: 'Root Snare',   suit: 'leaf',  cost: 2, kind: 'weaken',   value: 6,  text: 'Foe strike -6' },
  { id: 'star-shard',   name: 'Star Shard',   suit: 'star',  cost: 1, kind: 'attack',   value: 5,  text: 'Deal 5' },
  { id: 'nova-veil',    name: 'Nova Veil',    suit: 'star',  cost: 2, kind: 'guard',    value: 10, text: 'Gain 10 shield' },
  { id: 'comet-tail',   name: 'Comet Tail',   suit: 'star',  cost: 1, kind: 'wild',     value: 3,  text: 'Deal 3. Keeps chain' },
  { id: 'orbit-spark',  name: 'Orbit Spark',  suit: 'star',  cost: 0, kind: 'energy',   value: 1,  text: '+1 energy now' },
  { id: 'constellate',  name: 'CONSTELLATE',  suit: 'star',  cost: 3, kind: 'finisher', value: 12, text: 'Deal 12 x chain' },
];
export const CARD_BY_ID = Object.fromEntries(CARDS.map(c => [c.id, c]));

// The player's 28-card forge deck: pairs of the workhorses, singles of the
// finishers, so a same-suit chain is a plan, not an accident.
export const PLAYER_DECK = [
  'spark-jab', 'spark-jab', 'cinder-arc', 'cinder-arc', 'kindle', 'forge-heart', 'sunfall',
  'tide-wall', 'tide-wall', 'wave-lash', 'wave-lash', 'still-pool', 'undertow', 'deep-current',
  'thorn-volley', 'thorn-volley', 'bark-aegis', 'bark-aegis', 'sap-mend', 'seed-cache', 'root-snare',
  'star-shard', 'star-shard', 'nova-veil', 'comet-tail', 'comet-tail', 'orbit-spark', 'constellate',
];

export const PLAYER_LIFE = 34;
export const HAND_SIZE = 5;
export const HAND_CAP = 7;
export const DRAW_PER_TURN = 2;

// Six duels, measurably harder: more life, heavier telegraphed blows,
// smarter intent choices, and a passive that changes the correct plan.
export const OPPONENTS = [
  { id: 'pip', name: 'PIP THE SPARK', suit: 'ember', life: 30, strike: [5, 7], energy: 3,
    passive: 'none', passiveText: 'No passive. Learn the chain!',
    blurb: 'A campfire with opinions.', smart: 0 },
  { id: 'moss', name: 'MOSSBACK', suit: 'leaf', life: 38, strike: [7, 9], energy: 3,
    passive: 'regen', passiveText: 'Regrows 2 life each turn.',
    blurb: 'Slow, green, very patient.', smart: 0 },
  { id: 'brine', name: 'BRINE WITCH', suit: 'tide', life: 44, strike: [8, 11], energy: 3,
    passive: 'shield', passiveText: 'Starts behind 8 shield.',
    blurb: 'She reads your hand in the foam.', smart: 1 },
  { id: 'thorn', name: 'THORN DUCHESS', suit: 'leaf', life: 48, strike: [9, 12], energy: 4,
    passive: 'thorns', passiveText: 'Thorns: you take 1 when you hit her.',
    blurb: 'Every rose here bites back.', smart: 1 },
  { id: 'void', name: 'VOID CARTOGRAPHER', suit: 'star', life: 52, strike: [10, 14], energy: 4,
    passive: 'chainbreak', passiveText: 'Breaks your chain every 2nd turn.',
    blurb: 'He redraws the sky without you.', smart: 2 },
  { id: 'auric', name: 'AURIC, FIRST STAR', suit: 'star', life: 56, strike: [11, 15], energy: 4,
    passive: 'boss', passiveText: 'Regrows 2, enrages under half life.',
    blurb: 'The constellation you came to forge.', smart: 2 },
];
