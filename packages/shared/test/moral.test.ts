import { describe, it, expect } from 'vitest';
import { moralValenceFromTags } from '../src/game/moral';

describe('道德效价', () => {
  it('正向标签为正', () => {
    expect(moralValenceFromTags(['diligent', 'honest'])).toBeGreaterThan(0);
  });
  it('负向标签为负', () => {
    expect(moralValenceFromTags(['betrayal'])).toBeLessThan(0);
  });
  it('clamp 到 [-1,1]', () => {
    expect(moralValenceFromTags(['betrayal', 'sabotage', 'betrayal', 'sabotage'])).toBeGreaterThanOrEqual(-1);
    expect(moralValenceFromTags(['loyalty', 'integrity', 'loyalty', 'integrity'])).toBeLessThanOrEqual(1);
  });
});
