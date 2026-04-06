import { ipcMain, Menu } from 'electron'
import { randomUUID } from 'crypto'
import dayjs from 'dayjs'
import { IPC } from '@shared/types'
import { createMainWindow, getMainWindow } from '../windows/mainWindow'
import { getWidgetWindow } from '../windows/widgetWindow'
import { openPopupWindow, closePopupWindow, setPopupEditingLock } from '../windows/popupWindow'
import { syncDailyProgress } from '../domain/progressUpdater'
import { moveTodoToDate, copyTodoToDate } from '../../domain/todoOps'
import type { AppRepository } from '../../storage/repository'
import type { Todo } from '../../shared/types'

// ── Broadcast helpers ─────────────────────────────────────────────────────────

async function pushTodosForDate(repo: AppRepository, date: string): Promise<void> {
  const todos = await repo.getTodosForDate(date)
  getMainWindow()?.webContents.send(IPC.PUSH_TODOS_UPDATE, { date, todos })
}

async function broadcastAll(
  repo: AppRepository,
  date: string,
  justCompleted = false,
): Promise<void> {
  const today = dayjs().format('YYYY-MM-DD')
  const stats = await syncDailyProgress(repo, today, justCompleted && date === today)
  getWidgetWindow()?.webContents.send(IPC.PUSH_TODAY_STATS, stats)
  await pushTodosForDate(repo, date)
}

// ── Handlers ──────────────────────────────────────────────────────────────────

export function registerIpcHandlers(repo: AppRepository): void {
  // Windows
  ipcMain.on(IPC.OPEN_MAIN_WINDOW, () => createMainWindow())

  ipcMain.handle(IPC.TOGGLE_ALWAYS_ON_TOP, async () => {
    const win = getWidgetWindow()
    if (!win) return false
    const next = !win.isAlwaysOnTop()
    win.setAlwaysOnTop(next)
    await repo.updateSettings({ alwaysOnTop: next })
    return next
  })

  ipcMain.handle(IPC.GET_ALWAYS_ON_TOP, () =>
    getWidgetWindow()?.isAlwaysOnTop() ?? true,
  )

  ipcMain.on(IPC.MOVE_WIDGET, (_e, x: number, y: number) => {
    getWidgetWindow()?.setPosition(Math.round(x), Math.round(y))
  })

  ipcMain.on(IPC.SET_WIDGET_POSITION, (_e, x: number, y: number) => {
    repo.updateSettings({ widgetX: x, widgetY: y }).catch(console.error)
  })

  ipcMain.handle(IPC.GET_SETTINGS, () => repo.getSettings())

  // Popup — use live widget position + saved size
  ipcMain.on(IPC.OPEN_POPUP, async () => {
    const win = getWidgetWindow()
    const [wx, wy] = win?.getPosition() ?? [100, 100]
    const settings = await repo.getSettings()
    openPopupWindow(
      wx, wy,
      settings.popupWidth,
      settings.popupHeight,
      (w, h) => repo.updateSettings({ popupWidth: w, popupHeight: h }).catch(console.error),
    )
  })

  ipcMain.on(IPC.CLOSE_POPUP, () => closePopupWindow())

  // The race-condition fix lives in setPopupEditingLock() itself.
  ipcMain.on(IPC.POPUP_SET_EDITING, (_e, locked: boolean) => {
    setPopupEditingLock(locked)
  })

  // Todos — CRUD
  ipcMain.handle(IPC.GET_TODOS_FOR_DATE, (_e, date: string) =>
    repo.getTodosForDate(date),
  )

  ipcMain.handle(IPC.GET_TODOS_FOR_MONTH, async (_e, month: string) => {
    const all = await repo.getAllTodos()
    return all.filter((t) => t.date.startsWith(month))
  })

  ipcMain.handle(IPC.ADD_TODO, async (_e, date: string, text: string) => {
    const now = new Date().toISOString()
    const todo: Todo = {
      id: randomUUID(),
      date,
      text,
      completed: false,
      parentId: null,
      createdAt: now,
      updatedAt: now,
    }
    await repo.upsertTodo(todo)
    await broadcastAll(repo, date)
    return todo
  })

  ipcMain.handle(IPC.UPDATE_TODO, async (_e, todo: Todo) => {
    const all  = await repo.getAllTodos()
    const prev = all.find((t) => t.id === todo.id)
    const justCompleted = !prev?.completed && todo.completed

    todo.updatedAt = new Date().toISOString()
    await repo.upsertTodo(todo)
    await broadcastAll(repo, todo.date, justCompleted)
  })

  ipcMain.handle(IPC.DELETE_TODO, async (_e, id: string, date: string) => {
    const all = await repo.getAllTodos()
    // Delete children first
    const children = all.filter((t) => t.parentId === id)
    for (const c of children) await repo.deleteTodo(c.id)
    await repo.deleteTodo(id)
    await broadcastAll(repo, date)
  })

  // Todos — Drag & Drop (date move/copy)
  ipcMain.handle(IPC.MOVE_TODO_TO_DATE, async (_e, todoId: string, targetDate: string) => {
    const all = await repo.getAllTodos()
    const todo = all.find((t) => t.id === todoId)
    if (!todo) return null
    if (todo.date === targetDate) return todo

    // Move the todo itself (becomes top-level on new date)
    const moved = { ...moveTodoToDate(todo, targetDate), parentId: null }
    await repo.upsertTodo(moved)

    // Move children too (they follow the parent)
    const children = all.filter((t) => t.parentId === todoId)
    for (const c of children) {
      await repo.upsertTodo({ ...moveTodoToDate(c, targetDate), parentId: moved.id })
    }

    await broadcastAll(repo, todo.date)
    await pushTodosForDate(repo, targetDate)
    return moved
  })

  ipcMain.handle(IPC.COPY_TODO_TO_DATE, async (_e, todoId: string, targetDate: string) => {
    const all = await repo.getAllTodos()
    const todo = all.find((t) => t.id === todoId)
    if (!todo) return null

    const copied = copyTodoToDate(todo, targetDate)  // already sets parentId: null
    await repo.upsertTodo(copied)

    // Copy children, pointing to new parent id
    const children = all.filter((t) => t.parentId === todoId)
    for (const c of children) {
      await repo.upsertTodo({ ...copyTodoToDate(c, targetDate), parentId: copied.id })
    }

    await broadcastAll(repo, targetDate)
    return copied
  })

  // Todos — Reparenting (drag todo onto another todo)
  ipcMain.handle(IPC.SET_TODO_PARENT, async (_e, childId: string, parentId: string | null) => {
    const all = await repo.getAllTodos()
    const child = all.find((t) => t.id === childId)
    if (!child || child.id === parentId) return

    if (parentId !== null) {
      const parent = all.find((t) => t.id === parentId)
      // Only allow 1 level deep: target must be top-level and on same date
      if (!parent || parent.parentId !== null || parent.date !== child.date) return
    }

    const updated: Todo = { ...child, parentId: parentId ?? null, updatedAt: new Date().toISOString() }
    await repo.upsertTodo(updated)
    await broadcastAll(repo, child.date)
  })
}

export function showWidgetContextMenu(repo: AppRepository): void {
  const win = getWidgetWindow()
  if (!win) return

  const isOnTop = win.isAlwaysOnTop()
  const menu = Menu.buildFromTemplate([
    {
      label: isOnTop ? '항상 위에 표시 끄기' : '항상 위에 표시 켜기',
      click: () => {
        const next = !isOnTop
        win.setAlwaysOnTop(next)
        win.webContents.send('always-on-top-changed', next)
        repo.updateSettings({ alwaysOnTop: next }).catch(console.error)
      },
    },
    { label: '메인 창 열기', click: () => createMainWindow() },
    { type: 'separator' },
    {
      label: '종료',
      click: () => { getMainWindow()?.destroy(); win.destroy() },
    },
  ])
  menu.popup({ window: win })
}
