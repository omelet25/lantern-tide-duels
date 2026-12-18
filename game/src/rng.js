// Seeded randomness: the same seed always deals the same duel,
// so a run can be replayed, shared and photographed deterministically.

export function hashSeedText(text) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function makeRng(seed) {
  let state = (typeof seed === "string" ? hashSeedText(seed) : seed >>> 0) || 2654435769;
  function nextFloat() {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    return state / 4294967296;
  }
  return {
    nextFloat,
    nextInt(bound) {
      return Math.floor(nextFloat() * bound);
    },
    pick(list) {
      return list[Math.floor(nextFloat() * list.length)];
    },
    shuffle(list) {
      const copy = list.slice();
      for (let i = copy.length - 1; i > 0; i -= 1) {
        const j = Math.floor(nextFloat() * (i + 1));
        const held = copy[i];
        copy[i] = copy[j];
        copy[j] = held;
      }
      return copy;
    },
    chance(probability) {
      return nextFloat() < probability;
    },
  };
}

export function seedFromLocation(search) {
  const params = new URLSearchParams(search || "");
  const given = params.get("seed");
  if (given) return given;
  return "tide-" + Math.floor(Math.random() * 1000000000).toString(36);
}
