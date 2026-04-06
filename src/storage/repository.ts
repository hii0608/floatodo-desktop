import type { Todo, DailyProgress, AppSettings } from '../shared/types'

/** All storage operations the app needs. */
export interface AppRepository {
  // ── Todos ──────────────────────────────────────────────────────────────────
  getTodosForDate(date: string): Promise<Todo[]>
  getAllTodos(): Promise<Todo[]>
  upsertTodo(todo: Todo): Promise<void>
  deleteTodo(id: string): Promise<void>

  // ── Daily progress ─────────────────────────────────────────────────────────
  getDailyProgress(date: string): Promise<DailyProgress | null>
  upsertDailyProgress(progress: DailyProgress): Promise<void>

  // ── Settings ───────────────────────────────────────────────────────────────
  getSettings(): Promise<AppSettings>
  updateSettings(partial: Partial<AppSettings>): Promise<void>
}
