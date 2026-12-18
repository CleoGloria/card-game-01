# STARFORGE DUEL — chain same-suit cards, counter the telegraphed blow

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000) [![rank](https://make.fun/badge/best-card-game-20261218-0000/CleoGloria/card-game-01/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000) [![reward](https://make.fun/badge/best-card-game-20261218-0000/CleoGloria/card-game-01/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

Entered in [Make the best card game](https://make.fun/bounty/best-card-game-20261218-0000) on make.fun.

**Chain same-suit cards to forge a constellation — counter the foe's telegraphed blow.**

A complete, original, offline card battler in vanilla JS. No build step, no
network, no images: every card, portrait and star is drawn with inline SVG
shapes, every sound is a WebAudio synth.

## The twist

Playing cards of the **same suit in a row** forges a chain: values multiply
**x2**, then **x3**, and three stars light up across the top of the table.
Breaking suit — or ending your turn — resets the chain. So every hand asks:
keep the constellation burning, or break it to play the counter-suit guard
the foe's big telegraphed intent banner demands?

- **4 suits**, distinct by colour *and* shape: Ember flame, Tide drop,
  Leaf, Star. Counter wheel: Tide douses Ember, Leaf drinks Tide,
  Ember lights Leaf, Leaf grounds Star. A counter-suit guard gains +4
  shield and blunts the incoming blow.
- **20 distinct card types** in a 28-card deck: attacks, guards, heals,
  draw, energy, burn-over-time, weaken, a chain-keeping WILD, and two
  3-cost finishers (SUNFALL, CONSTELLATE) that beg for a x3 chain.
- **6 duels** up a ladder — Pip the Spark to AURIC, First Star — with
  rising life (30 → 56), heavier telegraphed strikes, smarter intent AI
  that reacts to your shield/life, and a passive each (regen, starting
  shield, thorns, chain-breaking, boss enrage). Stars and unlocks persist
  in localStorage; win *and* loss screens, retry, pause/help overlay.
- **Decisions every hand:** energy budgeting, chain vs counter, saving the
  finisher, one free redraw per turn, reading the intent banner.
- Deal/play animations, floating damage numbers, screen shake, chain-star
  pops, win confetti, synth SFX with mute. Mouse + full keyboard
  (1–7 select, Enter play, Space end turn, D redraw, P help, M mute).
- Seeded RNG: `?seed=123` replays a duel exactly.

## Run it

Open `game/index.html` in any browser (or serve the folder statically).
Screenshot staging: `?shot=cover|title|boss|won`.

## Structure

`game/src/` — one job per file: `config.js` (suits/cards/opponents),
`random.js` (seeded RNG), `deck.js`, `engine.js` (pure rules, Node-testable),
`ai.js` (telegraphed intents), `state.js` (ladder progress),
`cards-art.js` (SVG art), `render.js` (screens), `input.js`, `audio.js`,
`shots.js` (staged frames), `main.js` (app shell).

Verified by a Node logic suite (790 checks incl. bot-vs-bot sweeps of all
6 duels: greedy bot wins 100/100/98/91/88/46%) and a headless-Chromium
play test (title → duel → click/keyboard play → foe turn → win staging,
zero console errors).
