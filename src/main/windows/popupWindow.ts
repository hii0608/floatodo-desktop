import { BrowserWindow } from 'electron'
import { join } from 'path'
import { is } from '@electron-toolkit/utils'
import { getDisplayForPoint, clampToDisplay } from './screenUtils'

const MIN_W  = 260
const MIN_H  = 300
const WIDGET_W = 150
const GAP      = 10

let popupWin:    BrowserWindow | null = null
let editingLock: boolean = false

export function setPopupEditingLock(locked: boolean): void {
  editingLock = locked
  // Race-condition fix: if editing just ended and the popup has already
  // lost focus (user clicked outside while editing), close it now.
  if (!locked && popupWin && !popupWin.isDestroyed() && !popupWin.isFocused()) {
    popupWin.close()
  }
}

export function openPopupWindow(
  widgetX: number,
  widgetY: number,
  width:   number,
  height:  number,
  onResized: (w: number, h: number) => void,
): void {
  if (popupWin && !popupWin.isDestroyed()) {
    popupWin.close()
    return
  }

  editingLock = false

  const w = Math.max(width,  MIN_W)
  const h = Math.max(height, MIN_H)

  const display = getDisplayForPoint(widgetX + WIDGET_W / 2, widgetY)
  const { x: dx, width: dw } = display.workArea

  let px = widgetX - w - GAP
  if (px < dx) px = widgetX + WIDGET_W + GAP

  const raw = clampToDisplay(px, widgetY, w, h, display)
  if (raw.x + w > dx + dw) raw.x = dx + dw - w - GAP

  popupWin = new BrowserWindow({
    width:    w,
    height:   h,
    minWidth:  MIN_W,
    minHeight: MIN_H,
    x: raw.x,
    y: raw.y,
    frame:       false,
    resizable:   true,
    skipTaskbar: true,
    alwaysOnTop: true,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false,
    },
  })

  // Save size whenever the user resizes the popup
  popupWin.on('resized', () => {
    const [rw, rh] = popupWin?.getSize() ?? [w, h]
    onResized(rw, rh)
  })

  popupWin.on('blur', () => {
    if (!editingLock) popupWin?.close()
  })

  popupWin.on('closed', () => {
    popupWin    = null
    editingLock = false
  })

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    popupWin.loadURL(process.env['ELECTRON_RENDERER_URL'] + '/popup/index.html')
  } else {
    popupWin.loadFile(join(__dirname, '../renderer/popup/index.html'))
  }
}

export function closePopupWindow(): void {
  popupWin?.close()
}

export function getPopupWindow(): BrowserWindow | null {
  return popupWin
}
