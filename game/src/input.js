// Keyboard map: 1-7 select a hand card, Enter plays it, Space ends the
// turn, D redraws the selected card, P pauses/help, M mutes, Esc closes.
export function bindKeys(handler) {
  globalThis.addEventListener('keydown', (ev) => {
    const k = ev.key;
    if (k >= '1' && k <= '7') handler({ type: 'select', index: Number(k) - 1 });
    else if (k === 'Enter') handler({ type: 'play-selected' });
    else if (k === ' ') { ev.preventDefault(); handler({ type: 'end-turn' }); }
    else if (k === 'd' || k === 'D') handler({ type: 'redraw' });
    else if (k === 'p' || k === 'P') handler({ type: 'pause' });
    else if (k === 'm' || k === 'M') handler({ type: 'mute' });
    else if (k === 'Escape') handler({ type: 'escape' });
  });
}
