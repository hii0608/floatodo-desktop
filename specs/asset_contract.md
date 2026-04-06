# Asset Contract

## Purpose
This file defines the required image assets and the meaning of each state.

## Required Assets
- `idle.png`
- `motivated.png`
- `burning.png`
- `almost_done.png`
- `exhausted.png`
- `speech_bubble.png`

## State Meanings

### idle
Normal working state.

### motivated
Shown when today's remaining todos are 5 or more.

### burning
Shown when today's remaining todos are 10 or more.

### almost_done
Shown when today's remaining todos are 1 and the same day had previously reached 10 or more remaining.

### exhausted
Shown when today's remaining todos are 0.

## Layout Rules
- Character is the main visual anchor.
- Speech bubble is attached near the top-right of the character image.
- Remaining count text is centered inside the speech bubble.

## Fallback Rule
If real image files are not available yet:
- render placeholder colored boxes with labels
- keep exact layout slots identical to final asset layout