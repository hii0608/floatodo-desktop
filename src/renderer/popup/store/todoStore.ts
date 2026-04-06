import { create } from 'zustand'
import type { Todo } from '../../../shared/types'

interface TodoStore {
  todos: Todo[]
  date: string
  loading: boolean

  load:      (date: string) => Promise<void>
  add:       (text: string) => Promise<void>
  toggle:    (id: string) => Promise<void>
  updateText:(id: string, text: string) => Promise<void>
  remove:    (id: string) => Promise<void>
  setParent: (childId: string, parentId: string | null) => Promise<void>
}

export const useTodoStore = create<TodoStore>((set, get) => ({
  todos:   [],
  date:    '',
  loading: false,

  async load(date) {
    set({ loading: true, date })
    const todos = await window.api.getTodosForDate(date)
    set({ todos, loading: false })
  },

  async add(text) {
    const { date } = get()
    const todo = await window.api.addTodo(date, text)
    set((s) => ({ todos: [...s.todos, todo] }))
  },

  async toggle(id) {
    const todo = get().todos.find((t) => t.id === id)
    if (!todo) return
    const updated = { ...todo, completed: !todo.completed }
    await window.api.updateTodo(updated)
    set((s) => ({ todos: s.todos.map((t) => (t.id === id ? updated : t)) }))
  },

  async updateText(id, text) {
    const todo = get().todos.find((t) => t.id === id)
    if (!todo || todo.text === text) return
    const updated = { ...todo, text }
    await window.api.updateTodo(updated)
    set((s) => ({ todos: s.todos.map((t) => (t.id === id ? updated : t)) }))
  },

  async remove(id) {
    const { date } = get()
    await window.api.deleteTodo(id, date)
    // Also remove children
    set((s) => ({ todos: s.todos.filter((t) => t.id !== id && t.parentId !== id) }))
  },

  async setParent(childId, parentId) {
    await window.api.setTodoParent(childId, parentId)
    set((s) => ({
      todos: s.todos.map((t) =>
        t.id === childId ? { ...t, parentId: parentId ?? null } : t,
      ),
    }))
  },
}))
