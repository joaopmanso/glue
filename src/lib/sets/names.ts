/* What a set's choices are called, and how long a set is: the desktop's set page and the phone's (ADR 0199, 0212). */
import { tempoOf } from '../../core/sets/tempo';
import type { FxStyle, SetPlan, SetStyle } from '../../core/sets/types';

/** The set's styles: [value, name, what it does]. */
export const STYLES: [SetStyle, string, string][] = [['single', 'One at a time', 'An 8-bar blend between songs'], ['blend', 'Continuous', 'Long blends with a bass swap'], ['double', 'Double drops', 'Drops landing together where they fit']];
/** A hand-over's styles. */
export const FXN: Record<FxStyle, string> = { blend: 'Blend', bassSwap: 'Bass swap', layer: 'Layer', filter: 'Filter sweep', echo: 'Echo out', cut: 'Cut', double: 'Double drop' };
/** The lengths a set can be asked for (s; null: no limit). */
export const LENGTHS: [number | null, string][] = [[null, 'No limit'], [1800, '30 min'], [2700, '45 min'], [3600, '1 hour'], [5400, '1 h 30'], [7200, '2 hours'], [10800, '3 hours']];

/** How long the set plays (s): to the end of its last song. */
export function setLength(plan: Pick<SetPlan, 'items' | 'tempo'> | null | undefined): number {
  if (!plan?.items.length) return 0;
  const l = plan.items[plan.items.length - 1];
  return tempoOf(plan).time(l.start + l.beats);
}
