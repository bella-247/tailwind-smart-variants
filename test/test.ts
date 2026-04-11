import { describe, it, expect } from 'vitest';
import tw from "../src/index";

describe('tw()', () => {
  it('applies base classes', () => {
    const result = tw('px-4 py-2');
    expect(result).toBe('px-4 py-2');
  });
});

describe('tw - condition tuples', () => {
  it('applies true condition', () => {
    const result = tw('base', [true, 'active']);
    expect(result).toBe('base active');
  });

  it('applies false fallback', () => {
    const result = tw('base', [false, 'active', 'inactive']);
    expect(result).toBe('base inactive');
  });

  it('skips false condition without fallback', () => {
    const result = tw('base', [false, 'active']);
    expect(result).toBe('base');
  });
});