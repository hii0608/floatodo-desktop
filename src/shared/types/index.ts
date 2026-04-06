// ─── Todo ────────────────────────────────────────────────────────────────────

export interface Todo {
  id: string
  date: string          // YYYY-MM-DD
  text: string
  completed: boolean
  parentId: string | null  // null = top-level; string = child of that id
  createdAt: string     // ISO timestamp
  updatedAt: string     // ISO timestamp
}

// ─── Daily Progress ──────────────────────────────────────────────────────────

export interface DailyProgress {
  date: string          // YYYY-MM-DD
  highestRemainingCountSeenToday: number
  currentRemainingCount: number
  characterState: CharacterState
  recentCompletionTimes?: string[]  // ISO timestamps within the last hour
}

// ─── Character ───────────────────────────────────────────────────────────────

export type CharacterState = 'idle' | 'motivated' | 'burning' | 'almost_done' | 'exhausted'

export type AssetKey = CharacterState | 'speech_bubble'

/** Input for computeCharacterState */
export interface TodayStats {
  remaining:         number
  highestRemaining:  number
  recentCompletions: number  // todos completed in the last hour
}

// ─── App Settings ────────────────────────────────────────────────────────────

export interface AppSettings {
  alwaysOnTop:  boolean
  widgetX:      number
  widgetY:      number
  popupWidth:   number
  popupHeight:  number
}

// ─── IPC Channels ────────────────────────────────────────────────────────────

export const IPC = {
  // Window
  OPEN_MAIN_WINDOW:        'window:open-main',
  TOGGLE_ALWAYS_ON_TOP:    'window:toggle-always-on-top',
  GET_ALWAYS_ON_TOP:       'window:get-always-on-top',
  MOVE_WIDGET:             'window:move-widget',
  OPEN_POPUP:              'window:open-popup',
  CLOSE_POPUP:             'window:close-popup',
  // Settings
  GET_SETTINGS:            'settings:get',
  SET_WIDGET_POSITION:     'settings:set-widget-position',
  SET_ALWAYS_ON_TOP:       'settings:set-always-on-top',
  // Popup state
  POPUP_SET_EDITING:       'popup:set-editing',
  // Todos
  GET_TODOS_FOR_DATE:      'todos:get-for-date',
  ADD_TODO:                'todos:add',
  UPDATE_TODO:             'todos:update',
  DELETE_TODO:             'todos:delete',
  // Todos (additional)
  GET_TODOS_FOR_MONTH:     'todos:get-for-month',
  MOVE_TODO_TO_DATE:       'todos:move-to-date',
  COPY_TODO_TO_DATE:       'todos:copy-to-date',
  SET_TODO_PARENT:         'todos:set-parent',
  // Push notifications
  PUSH_TODAY_STATS:        'push:today-stats',
  PUSH_TODOS_UPDATE:       'push:todos-update',
} as const

export type IpcChannel = (typeof IPC)[keyof typeof IPC]
