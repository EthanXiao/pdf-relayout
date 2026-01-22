import { app, BrowserWindow, ipcMain, dialog } from 'electron'
import path from 'path'
import fs from 'fs'
import { PdfParser } from './services/pdf-parser'
import { AiEngine } from './services/ai-engine'
import { Exporter } from './services/exporter'

let mainWindow: BrowserWindow | null = null

const pdfParser = new PdfParser()
const aiEngine = new AiEngine()
const exporter = new Exporter()

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1000,
    minHeight: 700,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    },
    titleBarStyle: 'hiddenInset',
    show: false
  })

  mainWindow.once('ready-to-show', () => {
    mainWindow?.show()
  })

  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL)
    mainWindow.webContents.openDevTools()
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'))
  }
}

app.whenReady().then(() => {
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

// IPC Handlers

// File Dialog
ipcMain.handle('dialog:openFile', async () => {
  const result = await dialog.showOpenDialog(mainWindow!, {
    properties: ['openFile'],
    filters: [{ name: 'PDF Files', extensions: ['pdf'] }]
  })

  if (result.canceled || result.filePaths.length === 0) {
    return null
  }

  return result.filePaths[0]
})

ipcMain.handle('dialog:saveFile', async (_, options: { defaultPath?: string; filters?: Electron.FileFilter[] }) => {
  const result = await dialog.showSaveDialog(mainWindow!, {
    defaultPath: options.defaultPath,
    filters: options.filters || [
      { name: 'PDF Files', extensions: ['pdf'] },
      { name: 'Word Documents', extensions: ['docx'] },
      { name: 'Markdown', extensions: ['md'] }
    ]
  })

  if (result.canceled || !result.filePath) {
    return null
  }

  return result.filePath
})

// PDF Parsing
ipcMain.handle('pdf:parse', async (_, filePath: string) => {
  try {
    const result = await pdfParser.parse(filePath)
    return { success: true, data: result }
  } catch (error) {
    return { success: false, error: (error as Error).message }
  }
})

ipcMain.handle('pdf:getBuffer', async (_, filePath: string) => {
  try {
    const buffer = fs.readFileSync(filePath)
    return { success: true, data: buffer }
  } catch (error) {
    return { success: false, error: (error as Error).message }
  }
})

// AI Engine
ipcMain.handle('ai:analyze', async (_, content: string, audience: string) => {
  try {
    const result = await aiEngine.analyzeDocument(content, audience)
    return { success: true, data: result }
  } catch (error) {
    return { success: false, error: (error as Error).message }
  }
})

ipcMain.handle('ai:generateSuggestions', async (_, content: string, currentLayout: unknown) => {
  try {
    const result = await aiEngine.generateLayoutSuggestions(content, currentLayout)
    return { success: true, data: result }
  } catch (error) {
    return { success: false, error: (error as Error).message }
  }
})

ipcMain.handle('ai:setApiKey', async (_, apiKey: string) => {
  aiEngine.setApiKey(apiKey)
  return { success: true }
})

// Export
ipcMain.handle('export:pdf', async (_, filePath: string, document: unknown) => {
  try {
    await exporter.toPdf(filePath, document)
    return { success: true }
  } catch (error) {
    return { success: false, error: (error as Error).message }
  }
})

ipcMain.handle('export:word', async (_, filePath: string, document: unknown) => {
  try {
    await exporter.toWord(filePath, document)
    return { success: true }
  } catch (error) {
    return { success: false, error: (error as Error).message }
  }
})

ipcMain.handle('export:markdown', async (_, filePath: string, document: unknown) => {
  try {
    await exporter.toMarkdown(filePath, document)
    return { success: true }
  } catch (error) {
    return { success: false, error: (error as Error).message }
  }
})

// Template Management
const templatesDir = path.join(app.getPath('userData'), 'templates')

ipcMain.handle('template:save', async (_, name: string, template: unknown) => {
  try {
    if (!fs.existsSync(templatesDir)) {
      fs.mkdirSync(templatesDir, { recursive: true })
    }
    const filePath = path.join(templatesDir, `${name}.json`)
    fs.writeFileSync(filePath, JSON.stringify(template, null, 2))
    return { success: true }
  } catch (error) {
    return { success: false, error: (error as Error).message }
  }
})

ipcMain.handle('template:load', async (_, name: string) => {
  try {
    const filePath = path.join(templatesDir, `${name}.json`)
    const content = fs.readFileSync(filePath, 'utf-8')
    return { success: true, data: JSON.parse(content) }
  } catch (error) {
    return { success: false, error: (error as Error).message }
  }
})

ipcMain.handle('template:list', async () => {
  try {
    if (!fs.existsSync(templatesDir)) {
      return { success: true, data: [] }
    }
    const files = fs.readdirSync(templatesDir)
      .filter(f => f.endsWith('.json'))
      .map(f => f.replace('.json', ''))
    return { success: true, data: files }
  } catch (error) {
    return { success: false, error: (error as Error).message }
  }
})

ipcMain.handle('template:delete', async (_, name: string) => {
  try {
    const filePath = path.join(templatesDir, `${name}.json`)
    fs.unlinkSync(filePath)
    return { success: true }
  } catch (error) {
    return { success: false, error: (error as Error).message }
  }
})
