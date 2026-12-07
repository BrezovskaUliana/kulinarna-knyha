import { describe, it, expect } from 'vitest';
import { average, bayesianRating, globalMeanRating } from '../src/rating.js';

describe('rating', () => {
  it('computes the average, the global mean and the Bayesian rating', () => {
    expect(average([5, 4, 4])).toBe(4.33);
    expect(average([])).toBe(0);

    const recipes = [
      { ratingAvg: 4.5, ratingCount: 2 },
      { ratingAvg: 3, ratingCount: 1 },
      { ratingAvg: 0, ratingCount: 0 },
    ];
    expect(globalMeanRating(recipes)).toBe(4);
    expect(globalMeanRating([{ ratingAvg: 0, ratingCount: 0 }])).toBe(0);

    // Один голос «5» при середньому 4: (1·5 + 3·4) / 4
    expect(bayesianRating(5, 1, 4)).toBe(4.25);
  });

  it('gives a recipe without votes exactly the global mean', () => {
    expect(bayesianRating(5, 0, 4.12)).toBe(4.12);
  });
});
