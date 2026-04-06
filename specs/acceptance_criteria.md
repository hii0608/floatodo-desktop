# Acceptance Criteria

## Widget
- [ ] Widget appears as a floating desktop character
- [ ] Widget can be dragged to a user-chosen position
- [ ] Widget position persists after restart
- [ ] Right-click menu contains always-on-top toggle
- [ ] When always-on-top is disabled, other windows can cover the widget

## Speech Bubble
- [ ] Speech bubble appears at top-right of character
- [ ] Bubble displays today's remaining todo count

## Character State Rules
- [ ] Remaining >= 5 changes character to motivated state
- [ ] Remaining >= 10 changes character to burning state
- [ ] If today previously had remaining >= 10 and later becomes 1, character becomes almost_done
- [ ] If remaining becomes 0, character becomes exhausted/relieved
- [ ] State updates immediately when todos change

## Single Click Behavior
- [ ] Single click opens compact today's todo panel
- [ ] Compact panel has add button in top-right
- [ ] Todo row enters edit mode on double-click anywhere on row

## Double Click Behavior
- [ ] Double click opens full main window
- [ ] Main window layout is 75% calendar and 25% selected-day list

## Calendar
- [ ] Clicking another date updates right-side todo list
- [ ] Calendar cells show collapsed previews
- [ ] Initial preview shows approximately 2 items
- [ ] Clicking a date expands that week row vertically
- [ ] Non-selected weekly preview shows no more than 5 items
- [ ] Completed and incomplete todos are both visible for selected date

## Drag and Drop
- [ ] Dragging a todo to another date moves it
- [ ] Ctrl + dragging a todo to another date copies it
- [ ] Copied todo remains on original date and appears on target date

## Persistence
- [ ] Todos persist after app restart
- [ ] Completion states persist after app restart
- [ ] Daily progress history persists after app restart
- [ ] Widget settings persist after app restart