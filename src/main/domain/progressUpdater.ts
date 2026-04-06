import { computeCharacterState } from '../../domain/characterState'
import type { AppRepository } from '../../storage/repository'
import type { TodayStats } from '../../shared/types'

const ONE_HOUR_MS = 60 * 60 * 1000

/**
 * Recomputes DailyProgress for a date after any todo mutation.
 * Pass justCompleted=true when a todo was toggled to completed right now
 * to record that timestamp for the "momentum burning" logic.
 */
export async function syncDailyProgress(
  repo: AppRepository,
  date: string,
  justCompleted = false,
): Promise<TodayStats> {
  const todos     = await repo.getTodosForDate(date)
  const remaining = todos.filter((t) => !t.completed).length

  const prev           = await repo.getDailyProgress(date)
  const highestRemaining = Math.max(
    remaining,
    prev?.highestRemainingCountSeenToday ?? 0,
  )

  // Prune timestamps older than 1 hour; optionally append now
  const cutoff = new Date(Date.now() - ONE_HOUR_MS).toISOString()
  const times  = (prev?.recentCompletionTimes ?? []).filter((t) => t > cutoff)
  if (justCompleted) times.push(new Date().toISOString())

  const recentCompletions = times.length
  const characterState    = computeCharacterState({ remaining, highestRemaining, recentCompletions })

  await repo.upsertDailyProgress({
    date,
    currentRemainingCount:          remaining,
    highestRemainingCountSeenToday: highestRemaining,
    characterState,
    recentCompletionTimes:          times,
  })

  return { remaining, highestRemaining, recentCompletions }
}
