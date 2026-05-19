const POSITIVE_WORDS = new Set([
  'great', 'awesome', 'fantastic', 'love', 'good', 'like', 'easy', 'helpful', 'excellent',
  'smooth', 'fast', 'premium', 'best', 'perfect', 'amazing', 'cool', 'nice', 'wonderful',
  'outstanding', 'satisfying', 'happy', 'enjoy', 'enjoyed', 'pleased', 'superb', 'beautiful',
  'clean', 'intuitive', 'love it', 'useful', 'valuable', 'recommend', 'glad', 'thanks', 'thank'
]);

const NEGATIVE_WORDS = new Set([
  'bad', 'slow', 'hard', 'hate', 'difficult', 'broken', 'issue', 'bug', 'crash', 'worst',
  'poor', 'annoying', 'frustrating', 'useless', 'fail', 'failed', 'failure', 'error', 'terrible',
  'horrible', 'difficult', 'confusing', 'disappointed', 'disappointing', 'clunky', 'mess',
  'waste', 'unhelpful', 'complex', 'ugly', 'slowly', 'hate it', 'broken', 'buggy', 'painful'
]);

export interface SentimentResult {
  score: number; // Normalized between -1 and 1
  label: 'positive' | 'negative' | 'neutral';
}

export function analyzeSentiment(text: string): SentimentResult {
  if (!text || typeof text !== 'string') {
    return { score: 0, label: 'neutral' };
  }

  const cleanText = text.toLowerCase().replace(/[^a-z0-9\s]/g, '');
  const tokens = cleanText.split(/\s+/);

  let score = 0;
  let matches = 0;

  for (const token of tokens) {
    if (POSITIVE_WORDS.has(token)) {
      score += 1;
      matches += 1;
    } else if (NEGATIVE_WORDS.has(token)) {
      score -= 1;
      matches += 1;
    }
  }

  // Double check bigrams/phrases like "not good" or "not bad"
  // If "not" precedes a positive word, count as negative
  for (let i = 0; i < tokens.length - 1; i++) {
    if (tokens[i] === 'not' || tokens[i] === 'no' || tokens[i] === 'never') {
      const nextWord = tokens[i + 1];
      if (POSITIVE_WORDS.has(nextWord)) {
        // Was counted as +1, now correct to -1 (subtract 2)
        score -= 2;
      } else if (NEGATIVE_WORDS.has(nextWord)) {
        // Was counted as -1, now correct to +1 (add 2)
        score += 2;
      }
    }
  }

  let normalizedScore = 0;
  if (matches > 0) {
    normalizedScore = score / Math.max(matches, 3); // Normalize but penalize short inputs
    // Clamp between -1 and 1
    normalizedScore = Math.max(-1, Math.min(1, normalizedScore));
  }

  let label: 'positive' | 'negative' | 'neutral' = 'neutral';
  if (normalizedScore > 0.1) {
    label = 'positive';
  } else if (normalizedScore < -0.1) {
    label = 'negative';
  }

  return {
    score: parseFloat(normalizedScore.toFixed(2)),
    label,
  };
}
