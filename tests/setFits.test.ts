/* A kept set fits its playlist the same way on every device (ADR 0214). */
import { describe, expect, it } from 'vitest';
import { planFits } from '../src/core/sets/fits';

const items = (ids: string[]) => ids.map(id => ({ id } as never));

describe('planFits', () => {
  it('holds while the playlist is the one it was planned from', () => {
    expect(planFits({ items: items(['a', 'b']), of: ['a', 'x', 'b'] }, ['a', 'x', 'b'])).toBe(true);
    expect(planFits({ items: items(['a', 'b']), of: ['a', 'x', 'b'] }, ['a', 'b'])).toBe(false);
    expect(planFits({ items: items(['a', 'b']), of: ['a', 'b'] }, ['b', 'a'])).toBe(false);
    expect(planFits({ items: items(['a', 'b']), of: ['a', 'b'] }, ['a', 'b', 'c'])).toBe(false);
  });
  it('an older plan holds while its songs are in the playlist in its order, whatever the device knows of the others', () => {
    expect(planFits({ items: items(['a', 'c']) }, ['a', 'b', 'c'])).toBe(true);
    expect(planFits({ items: items(['c', 'a']) }, ['a', 'b', 'c'])).toBe(false);
    expect(planFits({ items: items(['a', 'd']) }, ['a', 'b', 'c'])).toBe(false);
  });
  it('an empty plan never holds', () => { expect(planFits({ items: [], of: [] }, [])).toBe(false); });
});
