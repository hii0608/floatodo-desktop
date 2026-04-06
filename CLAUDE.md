# CLAUDE.md

## License Policy
- Only use MIT, BSD, or Apache-2.0 licensed libraries
- Do not introduce GPL or AGPL dependencies
- Do not copy code from external repositories
- Generate original implementations when possible

## Project Goal
Build a Windows desktop to-do application with:
- a floating desktop character widget
- always-on-top toggle
- single-click quick todo list
- double-click full calendar window
- per-day todo management
- character image state changes based on remaining tasks
- drag and drop move/copy between dates
- daily persistence

## Mandatory Tech Stack
- Electron
- React
- TypeScript
- Vite
- Zustand for state management
- dayjs for date handling
- SQLite preferred; JSON file fallback allowed only for MVP if clearly isolated behind a repository layer

## Non-Negotiable UX Rules
1. The floating widget must support always-on-top mode.
2. Right-click context menu must allow toggling always-on-top on/off.
3. Single-click opens today's compact todo list popup.
4. Double-click opens full application window with:
   - left 75%: calendar
   - right 25%: selected date todo list
5. Each todo row must enter edit mode on double-click anywhere on the row.
6. Calendar cells must show collapsed todo previews.
7. Clicking a date expands the visible details for that week's row.
8. Drag and drop:
   - drag only = move todo to another date
   - Ctrl + drag = copy todo to another date
9. All data must persist across app restarts.
10. Character image state must change according to remaining todo count and daily progress history.

## Engineering Rules
- Use clean folder separation: main / renderer / shared / domain / storage
- Do not hardcode business logic inside React components
- Put character-state logic in a dedicated pure function module
- Put date/todo persistence behind a repository abstraction
- Create types first
- Add seed/sample data only in a separate dev utility
- Write code incrementally in small working steps
- After each step, summarize:
  - files changed
  - what works
  - what is still pending

## Deliverable Rules
When implementing:
1. Start with project skeleton.
2. Then implement widget shell.
3. Then compact todo popup.
4. Then full calendar window.
5. Then drag/drop behavior.
6. Then image state transitions.
7. Then persistence polish.
8. Then UX refinements.

## UI Style
- Cute desktop companion style
- Clean and readable
- Soft rounded panels
- Compact but not cramped
- Keyboard and mouse both supported where reasonable

## If Assets Are Missing
If image assets are missing:
- use placeholder boxes with labels
- keep asset loading abstracted so real PNGs can be dropped in later


## Click Behavior Rule
Single-click and double-click must not conflict.

- Use a short delay (e.g. 200–250ms) to distinguish click vs double-click
- If double-click occurs, cancel the single-click action
- Do not trigger both actions for the same interaction


## Character State Rules

Character state must be computed from:
- today's remaining todo count
- today's highest remaining count seen so far

Priority order:

1. If remaining == 0 → exhausted
2. If remaining == 1 AND highestRemaining >= 10 → almost_done
3. If remaining >= 10 → burning
4. If remaining >= 5 → motivated
5. Otherwise → idle

This logic must be implemented as a pure function:
computeCharacterState(todayStats): CharacterState

## Drag and Drop Rules

- Dragging a todo to another date:
  → move (remove from source, add to target)

- Ctrl + Dragging:
  → copy (keep original, duplicate to target)

- Preserve:
  - text
  - completed status

- Do not mutate original object when copying
- Assign a new unique id when copying

- Drag target must be a valid date cell
- If dropped outside valid area, revert to original position


## Persistence Rule

All mutations must immediately update persistence layer.

- Do not keep unsynced UI-only state
- Repository must be the single source of truth



## Window Management Rules

- Widget window must be frameless and movable
- Widget position must persist across restarts
- Popup window must close on blur unless editing
- Main window must be single-instance (reuse if already open)

## Type Safety Rule

- Define TypeScript types before implementation
- Do not use `any`
- Use explicit domain models for Todo, DailyProgress, CharacterState