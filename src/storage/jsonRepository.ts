/**
 * MVP JSON-file persistence.
 * All data lives in a single JSON file inside the Electron userData directory.
 * Replace this entire module with an SQLite implementation without changing
 * any caller — all access goes through the AppRepository interface.
 */

import { app } from 'electron'
import { join } from 'path'
import { readFileSync, writeFileSync, existsSync } from 'fs'
import type { Todo, DailyProgress, AppSettings } from '../shared/types'
import type { AppRepository } from './repository'

interface DbShape {
  todos: Todo[]
  dailyProgress: DailyProgress[]
  settings: AppSettings
}

const DEFAULT_SETTINGS: AppSettings = {
  alwaysOnTop:  true,
  widgetX:      -1,   // -1 means "use default screen position"
  widgetY:      -1,
  popupWidth:   320,
  popupHeight:  440,
}

function getDbPath(): string {
  return join(app.getPath('userData'), 'floatodo-data.json')
}

function load(): DbShape {
  const path = getDbPath()
  if (!existsSync(path)) {
    return { todos: [], dailyProgress: [], settings: { ...DEFAULT_SETTINGS } }
  }
  try {
    return JSON.parse(readFileSync(path, 'utf-8')) as DbShape
  } catch {
    return { todos: [], dailyProgress: [], settings: { ...DEFAULT_SETTINGS } }
  }
}

function save(db: DbShape): void {
  writeFileSync(getDbPath(), JSON.stringify(db, null, 2), 'utf-8')
}

export function createJsonRepository(): AppRepository {
  return {
    async getTodosForDate(date) {
      return load().todos.filter((t) => t.date === date)
    },

    async getAllTodos() {
      return load().todos
    },

    async upsertTodo(todo) {
      const db = load()
      const idx = db.todos.findIndex((t) => t.id === todo.id)
      if (idx >= 0) db.todos[idx] = todo
      else db.todos.push(todo)
      save(db)
    },

    async deleteTodo(id) {
      const db = load()
      db.todos = db.todos.filter((t) => t.id !== id)
      save(db)
    },

    async getDailyProgress(date) {
      return load().dailyProgress.find((p) => p.date === date) ?? null
    },

    async upsertDailyProgress(progress) {
      const db = load()
      const idx = db.dailyProgress.findIndex((p) => p.date === progress.date)
      if (idx >= 0) db.dailyProgress[idx] = progress
      else db.dailyProgress.push(progress)
      save(db)
    },

    async getSettings() {
      return { ...DEFAULT_SETTINGS, ...load().settings }
    },

    async updateSettings(partial) {
      const db = load()
      db.settings = { ...DEFAULT_SETTINGS, ...db.settings, ...partial }
      save(db)
    },
  }
}
