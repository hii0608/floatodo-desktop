# Product Requirements

## Product Summary
A Windows desktop to-do manager with a floating character widget on the desktop.
The widget visually reflects the user's current workload and daily progress.

## Core User Flow

### A. Floating desktop widget
- A character image is shown on the desktop.
- A speech bubble image appears on the upper-right of the character.
- The speech bubble displays the number of remaining todos for today.
- The widget can stay always on top of other windows.
- The user can right-click the widget and disable always-on-top.
- If always-on-top is disabled, normal windows can cover it, including maximized windows.

### B. Character states
The character image changes based on remaining tasks and daily progression.

#### Default / normal
- Used when normal state conditions are met.

#### Motivated state
- If remaining todos for today are 5 or more.
- Character should look determined / energized.

#### Burning state
- If remaining todos for today are 10 or more.
- Character should look like working intensely.

#### Almost done state
- During the same day, if the count was previously 10 or more and later becomes 1.
- Tone: "Just a little more, you can do it."

#### Exhausted / relieved state
- If remaining todos for today becomes 0.
- Tone: "Phew... that was hard."

## Interaction Model

### Single click on widget
- Opens a compact panel for today's todo list.
- Panel includes:
  - today's title/date
  - add button at top-right
  - list of todo items
- Double-clicking a todo row enters edit mode.
- The whole row area should be double-clickable, not only the text.

### Double click on widget
- Opens the full main window.
- Layout:
  - left 75% width: calendar
  - right 25% width: todo list for selected date

## Calendar Behavior
- Each date cell shows a collapsed preview of todos.
- Initial cell mode:
  - show about 2 items in a compact form
- If a date cell is clicked:
  - the week row containing that date expands vertically
  - more todo details become visible
- If a date is not selected in the right-side panel:
  - max 5 todo preview lines visible in that week's row
- Completed items and unchecked items should both be viewable for the selected date.

## Drag and Drop
- Dragging a todo from one date to another moves it.
- Ctrl + Dragging copies it.
- Example:
  - user drags Tuesday's second todo to Thursday while holding Ctrl
  - result: original remains on Tuesday, duplicate appears on Thursday

## Persistence
- Todos must be stored per date.
- Completion status must persist.
- Daily progress state needed for character rules must also persist.
- The app is intended for daily ongoing use.

## Data Model
Each todo should support:
- id
- date
- text
- completed
- createdAt
- updatedAt

Daily progress should support:
- date
- highestRemainingCountSeenToday
- currentRemainingCount
- characterState