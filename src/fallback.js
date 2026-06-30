// Local fallback quotes.
// Used only when the Groq API key is missing or a request fails, so the API
// still returns something shareable instead of an error.
export const fallbackQuotes = [
  'Every feeling you carry is valid, and every one of them will pass like weather.',
  'You are allowed to be both a masterpiece and a work in progress at the same time.',
  'Breathe. You have survived 100% of your hardest days so far.',
  'Some days you bloom, some days you grow roots. Both are progress.',
  'Your story is still being written, and the best lines are ahead of you.',
  'Be gentle with yourself. You are doing the best you can with what today gave you.',
  'Storms make trees take deeper roots. You are growing, even now.',
  'Feelings are visitors. Let them come, let them go, and stay kind to yourself.',
  'You do not have to have it all figured out to move forward.',
  'Quiet moments are not empty. Sometimes rest is the bravest thing you do.',
  'The same sky that holds the storm also holds the sunrise.',
  'You are still here, still trying. That is its own kind of strength.',
];

// Returns `count` randomly-picked fallback quotes in the shape the UI expects.
export function getFallbackQuotes(count = 3) {
  const pool = [...fallbackQuotes];
  // Fisher–Yates shuffle so repeated taps feel a little different.
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, Math.max(1, Math.min(count, pool.length))).map((text) => ({
    text,
    hashtags: [],
  }));
}
