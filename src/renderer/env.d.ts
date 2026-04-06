/// <reference types="vite/client" />

import type { AppSettings, Todo, TodayStats } from '../shared/types'

interface Window {
  api: {
    // Windows
    openMainWindow:      () => void
    openPopup:           () => void
    closePopup:          () => void
    toggleAlwaysOnTop:   () => Promise<boolean>
    getAlwaysOnTop:      () => Promise<boolean>
    getSettings:         () => Promise<AppSettings>
    moveWidget:          (x: number, y: number) => void
    setWidgetPosition:   (x: number, y: number) => void
    showContextMenu:     () => void
    // Popup editing lock
    setEditing:          (locked: boolean) => void
    // Todos
    getTodosForDate:     (date: string) => Promise<Todo[]>
    getTodosForMonth:    (month: string) => Promise<Todo[]>
    addTodo:             (date: string, text: string) => Promise<Todo>
    updateTodo:          (todo: Todo) => Promise<void>
    deleteTodo:          (id: string, date: string) => Promise<void>
    moveTodoToDate:      (id: string, targetDate: string) => Promise<Todo | null>
    copyTodoToDate:      (id: string, targetDate: string) => Promise<Todo | null>
    setTodoParent:       (childId: string, parentId: string | null) => Promise<void>
    // Push listeners
    onAlwaysOnTopChanged:  (cb: (value: boolean) => void) => () => void
    onTodayStatsChanged:   (cb: (stats: TodayStats) => void) => () => void
    onTodosUpdate:         (cb: (payload: { date: string; todos: Todo[] }) => void) => () => void
  }
}
