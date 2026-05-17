export function bindInput(game, target = window) {
  const keys = {
    ArrowLeft: 'left',
    KeyA: 'left',
    ArrowRight: 'right',
    KeyD: 'right',
    ArrowUp: 'jump',
    KeyW: 'jump',
    Space: 'jump',
    ArrowDown: 'slide',
    KeyS: 'slide',
    ShiftLeft: 'dash',
    KeyB: 'board'
  };
  target.addEventListener('keydown', (event) => {
    const action = keys[event.code];
    if (!action) return;
    event.preventDefault();
    game.input(action);
  });

  let startX = 0;
  let startY = 0;
  let started = 0;
  target.addEventListener('touchstart', (event) => {
    const touch = event.changedTouches[0];
    startX = touch.clientX;
    startY = touch.clientY;
    started = performance.now();
  }, { passive: true });
  target.addEventListener('touchend', (event) => {
    const touch = event.changedTouches[0];
    const dx = touch.clientX - startX;
    const dy = touch.clientY - startY;
    const age = performance.now() - started;
    if (Math.abs(dx) < 28 && Math.abs(dy) < 28 && age < 260) return game.input('jump');
    if (Math.abs(dx) > Math.abs(dy)) game.input(dx > 0 ? 'right' : 'left');
    else game.input(dy > 0 ? 'slide' : 'jump');
  }, { passive: true });
}
