// THE NINTH TIDE — reproducible mulberry32 streams and deck shuffling.
// A stream's integer state can be inspected without consulting a wall clock.

export function normalizeSeed(seed = 7) {
  if (typeof seed === 'number' && Number.isFinite(seed)) return seed >>> 0;
  // URLSearchParams supplies strings: ?seed=7 must mean the same run as 7
  // in Node. Named seeds still use a stable FNV-1a hash.
  if (typeof seed === 'string' && /^\s*[+-]?\d+\s*$/.test(seed)) return Number(seed) >>> 0;
  let hash = 2166136261;
  for (const character of String(seed)) {
    hash ^= character.codePointAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function mulberry32(seed) {
  let value = normalizeSeed(seed);
  const random = () => {
    value = (value + 0x6D2B79F5) >>> 0;
    let mixed = value;
    mixed = Math.imul(mixed ^ mixed >>> 15, mixed | 1);
    mixed ^= mixed + Math.imul(mixed ^ mixed >>> 7, mixed | 61);
    return ((mixed ^ mixed >>> 14) >>> 0) / 4294967296;
  };
  random.getState = () => value;
  random.setState = next => { value = normalizeSeed(next); };
  return random;
}

export function shuffle(items, random) {
  const result = [...items];
  for (let end = result.length - 1; end > 0; end--) {
    const index = Math.floor(random() * (end + 1));
    [result[index], result[end]] = [result[end], result[index]];
  }
  return result;
}

export function sample(items, count, random) {
  return shuffle(items, random).slice(0, count);
}

export function randomInt(random, min, max) {
  return min + Math.floor(random() * (max - min + 1));
}
