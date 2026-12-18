// All artwork is drawn here as inline SVG shapes — no images, no emoji.
// Suits differ by COLOUR and SHAPE: ember flame, tide drop, leaf, star.
import { SUITS } from './config.js';

const SHAPES = {
  flame: 'M50 4 C58 22 78 34 78 58 A28 28 0 1 1 22 58 C22 40 34 30 40 18 C43 28 48 32 52 34 C50 24 49 14 50 4 Z',
  drop: 'M50 4 C50 4 16 48 16 68 A34 30 0 1 0 84 68 C84 48 50 4 50 4 Z',
  leaf: 'M84 14 C46 16 18 40 16 84 C60 84 84 54 84 14 Z M24 78 C38 56 56 38 78 24',
  star: 'M50 3 L61 37 L97 37 L68 58 L79 93 L50 71 L21 93 L32 58 L3 37 L39 37 Z',
};

export function suitSvg(suitId, size = 64) {
  const s = SUITS[suitId];
  const stroke = suitId === 'leaf' ? ` stroke="${s.deep}" stroke-width="5" fill="${s.color}"` : ` fill="${s.color}"`;
  return `<svg width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">`
    + `<path d="${SHAPES[s.shape]}"${stroke} stroke-linejoin="round"/></svg>`;
}

export function starSvg(size, lit) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">`
    + `<path d="${SHAPES.star}" fill="${lit ? '#ffb400' : '#d8d2c4'}" stroke="${lit ? '#b97a00' : '#b9b2a0'}" stroke-width="5" stroke-linejoin="round"/></svg>`;
}

// Big foe portrait built from shapes: a round body in the suit colour,
// the suit glyph as a crest, two eyes and a mouth that changes per foe.
const FACES = {
  pip:    { eyes: 'dots', mouth: 'grin', extra: 'sparks' },
  moss:   { eyes: 'sleepy', mouth: 'flat', extra: 'leaves' },
  brine:  { eyes: 'dots', mouth: 'o', extra: 'waves' },
  thorn:  { eyes: 'sharp', mouth: 'smirk', extra: 'thorns' },
  void:   { eyes: 'rings', mouth: 'flat', extra: 'orbit' },
  auric:  { eyes: 'rings', mouth: 'grin', extra: 'crown' },
};

export function portraitSvg(opp, size = 150) {
  const s = SUITS[opp.suit];
  const f = FACES[opp.id] || FACES.pip;
  const eyes = {
    dots: '<circle cx="38" cy="52" r="5" fill="#222"/><circle cx="62" cy="52" r="5" fill="#222"/>',
    sleepy: '<path d="M30 52 Q38 57 46 52" stroke="#222" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M54 52 Q62 57 70 52" stroke="#222" stroke-width="4" fill="none" stroke-linecap="round"/>',
    sharp: '<path d="M30 48 L46 54" stroke="#222" stroke-width="5" stroke-linecap="round"/><path d="M70 48 L54 54" stroke="#222" stroke-width="5" stroke-linecap="round"/>',
    rings: '<circle cx="38" cy="52" r="7" fill="none" stroke="#222" stroke-width="4"/><circle cx="62" cy="52" r="7" fill="none" stroke="#222" stroke-width="4"/>',
  }[f.eyes];
  const mouth = {
    grin: '<path d="M36 68 Q50 80 64 68" stroke="#222" stroke-width="5" fill="none" stroke-linecap="round"/>',
    flat: '<path d="M40 71 L60 71" stroke="#222" stroke-width="5" stroke-linecap="round"/>',
    o: '<circle cx="50" cy="70" r="6" fill="#222"/>',
    smirk: '<path d="M38 72 Q54 76 64 66" stroke="#222" stroke-width="5" fill="none" stroke-linecap="round"/>',
  }[f.mouth];
  const extra = {
    sparks: '<circle cx="14" cy="26" r="4" fill="#ffb400"/><circle cx="86" cy="20" r="5" fill="#ffb400"/><circle cx="90" cy="44" r="3" fill="#ffb400"/>',
    leaves: '<path d="M16 30 Q30 14 40 26 Q28 38 16 30Z" fill="#2e9e4f"/><path d="M84 26 Q72 12 62 22 Q72 34 84 26Z" fill="#2e9e4f"/>',
    waves: '<path d="M8 88 Q20 80 32 88 T56 88 T80 88 T96 88" stroke="#1479c9" stroke-width="5" fill="none" stroke-linecap="round"/>',
    thorns: '<path d="M12 60 L2 52 L14 46Z" fill="#176332"/><path d="M88 60 L98 52 L86 46Z" fill="#176332"/><path d="M50 8 L44 20 L56 20Z" fill="#176332"/>',
    orbit: '<ellipse cx="50" cy="50" rx="48" ry="17" fill="none" stroke="#7b3fd4" stroke-width="4" transform="rotate(-18 50 50)"/>',
    crown: '<path d="M28 18 L36 4 L46 15 L50 2 L55 15 L65 4 L72 18Z" fill="#ffb400" stroke="#b97a00" stroke-width="3" stroke-linejoin="round"/>',
  }[f.extra];
  return `<svg width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">`
    + `<circle cx="50" cy="54" r="38" fill="${s.pale}" stroke="${s.deep}" stroke-width="5"/>`
    + extra + eyes + mouth
    + `<g transform="translate(38 12) scale(0.24)"><path d="${SHAPES[s.shape]}" fill="${s.color}"/></g></svg>`;
}

// One hand card: giant cost orb, giant value, huge suit shape, big name,
// one-line effect. `preview` shows the chained value when it differs.
export function cardHtml(card, opts = {}) {
  const s = SUITS[card.suit];
  const value = opts.preview && opts.preview !== card.value
    ? `<span class="card-value boosted">${opts.preview}</span>`
    : `<span class="card-value">${card.value}</span>`;
  const kindWord = {
    attack: 'ATTACK', guard: 'GUARD', heal: 'HEAL', draw: 'DRAW', energy: 'ENERGY',
    burn: 'BURN', weaken: 'WEAKEN', wild: 'WILD', finisher: 'FINISHER',
  }[card.kind];
  return `<div class="card ${opts.cls || ''}" data-index="${opts.index ?? ''}" `
    + `style="--suit:${s.color};--deep:${s.deep};--pale:${s.pale}" role="button" `
    + `aria-label="${card.name}, cost ${card.cost}, ${card.text}">`
    + `<div class="cost-orb">${card.cost}</div>`
    + `<div class="card-kind">${kindWord}</div>`
    + `<div class="card-art">${suitSvg(card.suit, 74)}${value}</div>`
    + `<div class="card-name">${card.name}</div>`
    + `<div class="card-text">${card.text}</div>`
    + (opts.key ? `<div class="card-key">${opts.key}</div>` : '')
    + `</div>`;
}
