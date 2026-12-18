// THE NINTH TIDE — logical canvas input, independent of viewport and pixel density.

const LOGICAL_WIDTH = 1280;
const LOGICAL_HEIGHT = 720;
const GAME_KEYS = new Set([
  '1', '2', '3', '4', '5', '6', '7',
  'e', ' ', 'h', 'm', 'escape', 'enter',
  'arrowleft', 'arrowright', 'arrowup', 'arrowdown',
]);

/** Convert a pointer to the same logical space used to paint hit regions. */
export function pointerPosition(canvas, event) {
  const bounds = canvas.getBoundingClientRect();
  const width = Math.max(1, bounds.width);
  const height = Math.max(1, bounds.height);
  const x = (event.clientX - bounds.left) * LOGICAL_WIDTH / width;
  const y = (event.clientY - bounds.top) * LOGICAL_HEIGHT / height;
  return {
    x,
    y,
    inside: x >= 0 && y >= 0 && x <= LOGICAL_WIDTH && y <= LOGICAL_HEIGHT,
    pointerType: event.pointerType || 'mouse',
  };
}

/** Rectangle hit testing shared by keyboard and pointer selection. */
export function inRegion(point, region) {
  return Boolean(point && region &&
    point.x >= region.x && point.x <= region.x + region.w &&
    point.y >= region.y && point.y <= region.y + region.h);
}

/** Bind presentation-only input; rules remain in state.js. */
export function bindInput(canvas, handlers = {}) {
  if (!canvas || typeof window === 'undefined') return () => {};
  const removers = [];
  let pressedPointer = null;

  function listen(target, type, listener, options) {
    target.addEventListener(type, listener, options);
    removers.push(() => target.removeEventListener(type, listener, options));
  }

  function move(event) {
    const point = pointerPosition(canvas, event);
    if (point.inside) handlers.pointerMove?.(point);
    else handlers.pointerLeave?.();
  }

  function down(event) {
    if (event.button !== undefined && event.button !== 0) return;
    const point = pointerPosition(canvas, event);
    if (!point.inside) return;
    event.preventDefault();
    pressedPointer = event.pointerId;
    canvas.focus?.({ preventScroll: true });
    handlers.pointerMove?.(point);
    handlers.pointerDown?.(point);
  }

  function up(event) {
    if (pressedPointer !== null && event.pointerId !== pressedPointer) return;
    pressedPointer = null;
    handlers.pointerUp?.(pointerPosition(canvas, event));
  }

  function leave() {
    handlers.pointerLeave?.();
  }

  function keydown(event) {
    const tag = event.target?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || event.target?.isContentEditable) return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const key = event.key.toLowerCase();
    if (!GAME_KEYS.has(key)) return;
    event.preventDefault();
    if (event.repeat && key !== 'arrowleft' && key !== 'arrowright') return;
    handlers.key?.(key, event);
  }

  function blur() {
    pressedPointer = null;
    handlers.pointerLeave?.();
    handlers.blur?.();
  }

  listen(canvas, 'pointermove', move, { passive: true });
  listen(canvas, 'pointerdown', down, { passive: false });
  listen(window, 'pointerup', up, { passive: true });
  listen(canvas, 'pointerleave', leave, { passive: true });
  listen(canvas, 'pointercancel', leave, { passive: true });
  listen(canvas, 'contextmenu', event => event.preventDefault());
  listen(window, 'keydown', keydown, { passive: false });
  listen(window, 'blur', blur);

  return () => {
    for (const remove of removers) remove();
    removers.length = 0;
    pressedPointer = null;
  };
}
