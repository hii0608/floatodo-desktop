# Technical Specification

## Target Platform
- Windows desktop only

## Architecture
Use Electron with:
- main process for window management, tray, context menu, persistence bridge
- renderer process for UI
- preload for safe IPC exposure

## Windows
1. Floating widget window
2. Compact todo popup window
3. Full main app window

## Window Requirements

### Floating widget window
- frameless
- transparent background if practical
- movable by drag
- position persisted
- always-on-top configurable
- right-click context menu:
  - toggle always-on-top
  - open main window
  - exit

### Compact todo popup
- opened by single click on widget
- anchored near widget position if possible
- closes on outside blur unless editing
- shows today's todos only

### Main window
- opened by double click on widget
- resizable
- standard app-like behavior

## State Management
Use Zustand store slices:
- ui slice
- todos slice
- calendar slice
- widget slice
- character slice

## Persistence Layer
Preferred:
- SQLite database via better-sqlite3 or similar
Fallback for MVP:
- local JSON file through repository abstraction

Suggested tables:
- todos
- daily_progress
- app_settings

## Business Logic Modules
- `computeCharacterState(...)`
- `getRemainingTodosForDate(...)`
- `shouldShowAlmostDoneState(...)`
- `moveTodoToDate(...)`
- `copyTodoToDate(...)`

## Drag/Drop Rules
- Detect Ctrl key during drag operation
- If Ctrl pressed on drop: copy
- Else: move
- Preserve completed state when copying unless spec says otherwise

## Editing Rules
- Double-click anywhere on todo row to enter edit mode
- Enter saves
- Escape cancels
- Blur saves if text changed

## Calendar Layout Rules
- Month grid
- Week row height supports collapsed and expanded modes
- Selected date expands its week row
- Preview limit:
  - initial compact: around 2 items
  - expanded but not selected-right-panel mode: up to 5 items
- Completed items should be visually distinct

## Asset Mapping
Load assets by logical keys:
- idle
- motivated
- burning
- almost_done
- exhausted
- speech_bubble

Do not hardwire direct filenames inside UI components.
Use a single asset map module.