import { create } from 'zustand'
import type { Todo } from '../../../shared/types'

interface MainTodoStore {
  todosByDate: Record<string, Todo[]>
  loading:     boolean

  loadMonth:  (month: string) => Promise<void>
  patchDate:  (date: string, todos: Todo[]) => void   // called by push listener
  add:        (date: string, text: string) => Promise<void>
  toggle:     (todo: Todo) => Promise<void>
  updateText: (todo: Todo, text: string) => Promise<void>
  remove:     (todo: Todo) => Promise<void>
  moveTo:     (todoId: string, sourceDate: string, targetDate: string) => Promise<void>
  copyTo:     (todoId: string, sourceDate: string, targetDate: string) => Promise<void>
  setParent:  (childId: string, parentId: string | null, date: string) => Promise<void>
}

function setForDate(
  prev: Record<string, Todo[]>,
  date: string,
  todos: Todo[],
): Record<string, Todo[]> {
  return { ...prev, [date]: todos }
}

export const useMainTodoStore = create<MainTodoStore>((set, get) => ({
  todosByDate: {},
  loading:     false,

  async loadMonth(month) {
    set({ loading: true })
    const todos = await window.api.getTodosForMonth(month)
    const byDate: Record<string, Todo[]> = {}
    for (const t of todos) {
      if (!byDate[t.date]) byDate[t.date] = []
      byDate[t.date].push(t)
    }
    set({ todosByDate: byDate, loading: false })
  },

  patchDate(date, todos) {
    set((s) => ({ todosByDate: setForDate(s.todosByDate, date, todos) }))
  },

  async add(date, text) {
    const todo = await window.api.addTodo(date, text)
    set((s) => ({
      todosByDate: setForDate(s.todosByDate, date, [
        ...(s.todosByDate[date] ?? []),
        todo,
      ]),
    }))
  },

  async toggle(todo) {
    const updated = { ...todo, completed: !todo.completed }
    await window.api.updateTodo(updated)
    set((s) => ({
      todosByDate: setForDate(
        s.todosByDate,
        todo.date,
        (s.todosByDate[todo.date] ?? []).map((t) => (t.id === todo.id ? updated : t)),
      ),
    }))
  },

  async updateText(todo, text) {
    if (todo.text === text) return
    const updated = { ...todo, text }
    await window.api.updateTodo(updated)
    set((s) => ({
      todosByDate: setForDate(
        s.todosByDate,
        todo.date,
        (s.todosByDate[todo.date] ?? []).map((t) => (t.id === todo.id ? updated : t)),
      ),
    }))
  },

  async remove(todo) {
    await window.api.deleteTodo(todo.id, todo.date)
    set((s) => ({
      todosByDate: setForDate(
        s.todosByDate,
        todo.date,
        (s.todosByDate[todo.date] ?? []).filter((t) => t.id !== todo.id),
      ),
    }))
  },

  async moveTo(todoId, sourceDate, targetDate) {
    if (sourceDate === targetDate) return
    const moved = await window.api.moveTodoToDate(todoId, targetDate)
    if (!moved) return
    set((s) => {
      const withoutSource = setForDate(
        s.todosByDate,
        sourceDate,
        (s.todosByDate[sourceDate] ?? []).filter((t) => t.id !== todoId),
      )
      return {
        todosByDate: setForDate(withoutSource, targetDate, [
          ...(withoutSource[targetDate] ?? []),
          moved,
        ]),
      }
    })
  },

  async setParent(childId, parentId, date) {
    await window.api.setTodoParent(childId, parentId)
    set((s) => ({
      todosByDate: setForDate(
        s.todosByDate, date,
        (s.todosByDate[date] ?? []).map((t) =>
          t.id === childId ? { ...t, parentId: parentId ?? null } : t,
        ),
      ),
    }))
  },

  async copyTo(todoId, sourceDate, targetDate) {
    const copied = await window.api.copyTodoToDate(todoId, targetDate)
    if (!copied) return
    set((s) => ({
      todosByDate: setForDate(s.todosByDate, targetDate, [
        ...(s.todosByDate[targetDate] ?? []),
        copied,
      ]),
    }))
  },
}))
