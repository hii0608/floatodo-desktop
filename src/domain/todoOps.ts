import type { Todo } from '../shared/types'
import { randomUUID } from 'crypto'

/**
 * Move a todo to a new date.
 * Returns a new Todo object — does not mutate the original.
 */
export function moveTodoToDate(todo: Todo, targetDate: string): Todo {
  return {
    ...todo,
    date: targetDate,
    updatedAt: new Date().toISOString(),
  }
}

/**
 * Copy a todo to a new date.
 * Assigns a fresh id so the copy is independent.
 * Returns a new Todo object — does not mutate the original.
 */
/**
 * Copy a todo to a new date (becomes top-level, no parent).
 */
export function copyTodoToDate(todo: Todo, targetDate: string): Todo {
  return {
    ...todo,
    id: randomUUID(),
    date: targetDate,
    parentId: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
}

/**
 * Count remaining (incomplete) todos in a list.
 */
export function getRemainingTodosForDate(todos: Todo[], date: string): number {
  return todos.filter((t) => t.date === date && !t.completed).length
}
