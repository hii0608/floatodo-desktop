import { screen } from 'electron'
import type { Display } from 'electron'

/**
 * Returns true if a rectangle (x, y, w, h) overlaps with at least one
 * display's work area (even partially).
 * Used to decide whether a saved window position is still usable.
 */
export function isRectOnScreen(x: number, y: number, w: number, h: number): boolean {
  return screen.getAllDisplays().some((d) => {
    const { x: dx, y: dy, width: dw, height: dh } = d.workArea
    return x < dx + dw && x + w > dx && y < dy + dh && y + h > dy
  })
}

/**
 * Returns the display whose work area contains the point (cx, cy).
 * Falls back to the primary display if no match (e.g. point is between monitors).
 */
export function getDisplayForPoint(cx: number, cy: number): Display {
  const match = screen.getAllDisplays().find((d) => {
    const { x, y, width, height } = d.workArea
    return cx >= x && cx < x + width && cy >= y && cy < y + height
  })
  return match ?? screen.getPrimaryDisplay()
}

/**
 * Returns a safe (x, y) for a window of size (w, h) on the given display,
 * clamped so that the window is fully within the display's work area.
 */
export function clampToDisplay(
  x: number, y: number,
  w: number, h: number,
  display: Display,
): { x: number; y: number } {
  const { x: dx, y: dy, width: dw, height: dh } = display.workArea
  return {
    x: Math.min(Math.max(x, dx), dx + dw - w),
    y: Math.min(Math.max(y, dy), dy + dh - h),
  }
}

/**
 * Default widget position: bottom-right corner of the primary display.
 */
export function defaultWidgetPosition(w: number, h: number): { x: number; y: number } {
  const { x: dx, y: dy, width: dw, height: dh } = screen.getPrimaryDisplay().workArea
  return { x: dx + dw - w - 30, y: dy + dh - h - 30 }
}
