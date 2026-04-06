import { BrowserWindow } from 'electron'
import { join } from 'path'
import { is } from '@electron-toolkit/utils'
import { isRectOnScreen, defaultWidgetPosition } from './screenUtils'
import type { AppRepository } from '../../storage/repository'

const WIDGET_W = 150
const WIDGET_H = 180

let widgetWin: BrowserWindow | null = null

export async function createWidgetWindow(repo: AppRepository): Promise<BrowserWindow> {
  const settings = await repo.getSettings()

  // Determine starting position:
  //  1. Use saved position if it is still on a visible display.
  //  2. Otherwise fall back to primary display bottom-right.
  const hasSaved = settings.widgetX >= 0 && settings.widgetY >= 0
  const savedOnScreen = hasSaved && isRectOnScreen(settings.widgetX, settings.widgetY, WIDGET_W, WIDGET_H)

  const { x, y } = savedOnScreen
    ? { x: settings.widgetX, y: settings.widgetY }
    : defaultWidgetPosition(WIDGET_W, WIDGET_H)

  widgetWin = new BrowserWindow({
    width:  WIDGET_W,
    height: WIDGET_H,
    x,
    y,
    frame:       false,
    transparent: true,
    resizable:   false,
    alwaysOnTop: settings.alwaysOnTop,
    skipTaskbar: true,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false,
    },
  })

  // Persist the actual initial position (important on first run or after monitor change)
  const [wx, wy] = widgetWin.getPosition()
  if (!savedOnScreen) {
    repo.updateSettings({ widgetX: wx, widgetY: wy }).catch(console.error)
  }

  // Persist position whenever the user moves the window
  widgetWin.on('moved', () => {
    const [mx, my] = widgetWin?.getPosition() ?? [wx, wy]
    repo.updateSettings({ widgetX: mx, widgetY: my }).catch(console.error)
  })

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    widgetWin.loadURL(process.env['ELECTRON_RENDERER_URL'] + '/widget/index.html')
  } else {
    widgetWin.loadFile(join(__dirname, '../renderer/widget/index.html'))
  }

  widgetWin.on('closed', () => { widgetWin = null })

  return widgetWin
}

export function getWidgetWindow(): BrowserWindow | null {
  return widgetWin
}
