/* Whether a set kept on a playlist is still that playlist's (ADR 0214): the same answer on every device, so a device
   never plans the set again because it sees a song differently (a tempo it doesn't have, a waveform not made yet).
   Pure. */
import type { SetPlan } from './types';

/** The plan fits while the playlist is as it was planned from (`of`). A plan saved before `of` was kept: while its songs
    are in the playlist in the same order. */
export function planFits(plan: Pick<SetPlan, 'items' | 'of'>, items: readonly string[]): boolean {
  if (!plan.items.length) return false;
  if (plan.of) return plan.of.length === items.length && plan.of.every((id, i) => id === items[i]);
  let j = 0;
  for (const id of items) if (j < plan.items.length && plan.items[j].id === id) j++;
  return j === plan.items.length;
}
