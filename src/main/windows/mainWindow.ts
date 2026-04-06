import { BrowserWindow } from 'electron'
import { join } from 'path'
import { is } from '@electron-toolkit/utils'

let mainWin: BrowserWindow | null = null

export function createMainWindow(): BrowserWindow {
  if (mainWin && !mainWin.isDestroyed()) {
    mainWin.focus()
    return mainWin
  }

  mainWin = new BrowserWindow({
    width: 1100,
    height: 720,
    minWidth: 800,
    minHeight: 500,
    show: false,
    title: 'FlaTodo',
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false,
    },
  })

  mainWin.once('ready-to-show', () => {
    mainWin?.show()
  })

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWin.loadURL(process.env['ELECTRON_RENDERER_URL'] + '/main-window/index.html')
  } else {
    mainWin.loadFile(join(__dirname, '../renderer/main-window/index.html'))
  }

  mainWin.on('closed', () => {
    mainWin = null
  })

  return mainWin
}

export function getMainWindow(): BrowserWindow | null {
  return mainWin
}
