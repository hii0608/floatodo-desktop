import { app, BrowserWindow, ipcMain } from 'electron'
import { electronApp, optimizer } from '@electron-toolkit/utils'
import { createWidgetWindow } from './windows/widgetWindow'
import { registerIpcHandlers, showWidgetContextMenu } from './ipc/handlers'
import { createJsonRepository } from '../storage/jsonRepository'

const repo = createJsonRepository()

app.whenReady().then(async () => {
  electronApp.setAppUserModelId('com.floatodo.desktop')

  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  registerIpcHandlers(repo)

  ipcMain.on('widget:context-menu', () => showWidgetContextMenu(repo))

  await createWidgetWindow(repo)

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWidgetWindow(repo)
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
