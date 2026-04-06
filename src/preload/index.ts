import { contextBridge, ipcRenderer } from 'electron'
import { IPC } from '../shared/types'
import type { AppSettings, Todo, TodayStats } from '../shared/types'

const api = {
  // ── Windows ──────────────────────────────────────────────────────────────
  openMainWindow:     () => ipcRenderer.send(IPC.OPEN_MAIN_WINDOW),
  openPopup:          () => ipcRenderer.send(IPC.OPEN_POPUP),
  closePopup:         () => ipcRenderer.send(IPC.CLOSE_POPUP),
  toggleAlwaysOnTop:  (): Promise<boolean> => ipcRenderer.invoke(IPC.TOGGLE_ALWAYS_ON_TOP),
  getAlwaysOnTop:     (): Promise<boolean>  => ipcRenderer.invoke(IPC.GET_ALWAYS_ON_TOP),
  getSettings:        (): Promise<AppSettings> => ipcRenderer.invoke(IPC.GET_SETTINGS),
  moveWidget:         (x: number, y: number) => ipcRenderer.send(IPC.MOVE_WIDGET, x, y),
  setWidgetPosition:  (x: number, y: number) => ipcRenderer.send(IPC.SET_WIDGET_POSITION, x, y),
  showContextMenu:    () => ipcRenderer.send('widget:context-menu'),

  // ── Popup editing lock ────────────────────────────────────────────────────
  setEditing: (locked: boolean) => ipcRenderer.send(IPC.POPUP_SET_EDITING, locked),

  // ── Todos ─────────────────────────────────────────────────────────────────
  getTodosForDate:   (date: string): Promise<Todo[]>    => ipcRenderer.invoke(IPC.GET_TODOS_FOR_DATE, date),
  getTodosForMonth:  (month: string): Promise<Todo[]>   => ipcRenderer.invoke(IPC.GET_TODOS_FOR_MONTH, month),
  addTodo:           (date: string, text: string): Promise<Todo> => ipcRenderer.invoke(IPC.ADD_TODO, date, text),
  updateTodo:        (todo: Todo): Promise<void>        => ipcRenderer.invoke(IPC.UPDATE_TODO, todo),
  deleteTodo:        (id: string, date: string): Promise<void> => ipcRenderer.invoke(IPC.DELETE_TODO, id, date),
  moveTodoToDate:    (id: string, targetDate: string): Promise<Todo | null> => ipcRenderer.invoke(IPC.MOVE_TODO_TO_DATE, id, targetDate),
  copyTodoToDate:    (id: string, targetDate: string): Promise<Todo | null> => ipcRenderer.invoke(IPC.COPY_TODO_TO_DATE, id, targetDate),
  setTodoParent:     (childId: string, parentId: string | null): Promise<void> => ipcRenderer.invoke(IPC.SET_TODO_PARENT, childId, parentId),

  // ── Push listeners ────────────────────────────────────────────────────────
  onAlwaysOnTopChanged: (cb: (value: boolean) => void) => {
    const listener = (_e: Electron.IpcRendererEvent, v: boolean) => cb(v)
    ipcRenderer.on('always-on-top-changed', listener)
    return () => ipcRenderer.removeListener('always-on-top-changed', listener)
  },

  onTodayStatsChanged: (cb: (stats: TodayStats) => void) => {
    const listener = (_e: Electron.IpcRendererEvent, stats: TodayStats) => cb(stats)
    ipcRenderer.on(IPC.PUSH_TODAY_STATS, listener)
    return () => ipcRenderer.removeListener(IPC.PUSH_TODAY_STATS, listener)
  },

  onTodosUpdate: (cb: (payload: { date: string; todos: Todo[] }) => void) => {
    const listener = (_e: Electron.IpcRendererEvent, payload: { date: string; todos: Todo[] }) => cb(payload)
    ipcRenderer.on(IPC.PUSH_TODOS_UPDATE, listener)
    return () => ipcRenderer.removeListener(IPC.PUSH_TODOS_UPDATE, listener)
  },
}

contextBridge.exposeInMainWorld('api', api)
