import type { CharacterState, TodayStats } from '../shared/types'

/**
 * Pure function — no side effects.
 *
 * Priority order:
 * 1. remaining == 0                              → exhausted
 * 2. remaining == 1 AND highestRemaining >= 10   → almost_done
 * 3. remaining >= 10                             → burning
 * 4. recentCompletions >= 1 (last hour)          → burning (momentum)
 * 5. remaining >= 5                              → motivated
 * 6. otherwise                                   → idle
 */
export function computeCharacterState(stats: TodayStats): CharacterState {
  const { remaining, highestRemaining, recentCompletions } = stats

  if (remaining === 0)                              return 'exhausted'
  if (remaining === 1 && highestRemaining >= 10)    return 'almost_done'
  if (remaining >= 10)                              return 'burning'
  if (recentCompletions >= 1)                       return 'burning'
  if (remaining >= 5)                               return 'motivated'
  return 'idle'
}
