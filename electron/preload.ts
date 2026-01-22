import { contextBridge, ipcRenderer } from 'electron'

export interface IpcResult<T = unknown> {
  success: boolean
  data?: T
  error?: string
}

export interface ParsedDocument {
  text: string
  pages: ParsedPage[]
  metadata: DocumentMetadata
}

export interface ParsedPage {
  pageNumber: number
  text: string
  elements: DocumentElement[]
}

export interface DocumentElement {
  id: string
  type: 'heading' | 'paragraph' | 'image' | 'table' | 'list'
  content: string
  level?: number
  style?: ElementStyle
}

export interface ElementStyle {
  fontSize?: number
  fontFamily?: string
  fontWeight?: string
  color?: string
  backgroundColor?: string
  textAlign?: 'left' | 'center' | 'right' | 'justify'
  marginTop?: number
  marginBottom?: number
  lineHeight?: number
}

export interface DocumentMetadata {
  title?: string
  author?: string
  pageCount: number
  createdAt?: string
}

export interface LayoutSuggestion {
  elementId: string
  suggestions: {
    property: string
    currentValue: unknown
    suggestedValue: unknown
    reason: string
  }[]
}

export interface LayoutConfig {
  pageSize: 'A4' | 'Letter' | 'Legal'
  orientation: 'portrait' | 'landscape'
  margins: {
    top: number
    bottom: number
    left: number
    right: number
  }
  defaultStyle: ElementStyle
  headingStyles: Record<number, ElementStyle>
  paragraphStyle: ElementStyle
  colorScheme: {
    primary: string
    secondary: string
    accent: string
    background: string
    text: string
  }
}

export interface ExportDocument {
  pages: ParsedPage[]
  layout: LayoutConfig
}

const electronAPI = {
  // Dialog
  openFileDialog: (): Promise<string | null> =>
    ipcRenderer.invoke('dialog:openFile'),

  saveFileDialog: (options?: { defaultPath?: string; filters?: { name: string; extensions: string[] }[] }): Promise<string | null> =>
    ipcRenderer.invoke('dialog:saveFile', options),

  // PDF
  parsePdf: (filePath: string): Promise<IpcResult<ParsedDocument>> =>
    ipcRenderer.invoke('pdf:parse', filePath),

  getPdfBuffer: (filePath: string): Promise<IpcResult<Buffer>> =>
    ipcRenderer.invoke('pdf:getBuffer', filePath),

  // AI
  analyzeDocument: (content: string, audience: string): Promise<IpcResult<LayoutConfig>> =>
    ipcRenderer.invoke('ai:analyze', content, audience),

  generateLayoutSuggestions: (content: string, currentLayout: unknown): Promise<IpcResult<LayoutSuggestion[]>> =>
    ipcRenderer.invoke('ai:generateSuggestions', content, currentLayout),

  setAiApiKey: (apiKey: string): Promise<IpcResult> =>
    ipcRenderer.invoke('ai:setApiKey', apiKey),

  // Export
  exportToPdf: (filePath: string, document: ExportDocument): Promise<IpcResult> =>
    ipcRenderer.invoke('export:pdf', filePath, document),

  exportToWord: (filePath: string, document: ExportDocument): Promise<IpcResult> =>
    ipcRenderer.invoke('export:word', filePath, document),

  exportToMarkdown: (filePath: string, document: ExportDocument): Promise<IpcResult> =>
    ipcRenderer.invoke('export:markdown', filePath, document),

  // Templates
  saveTemplate: (name: string, template: LayoutConfig): Promise<IpcResult> =>
    ipcRenderer.invoke('template:save', name, template),

  loadTemplate: (name: string): Promise<IpcResult<LayoutConfig>> =>
    ipcRenderer.invoke('template:load', name),

  listTemplates: (): Promise<IpcResult<string[]>> =>
    ipcRenderer.invoke('template:list'),

  deleteTemplate: (name: string): Promise<IpcResult> =>
    ipcRenderer.invoke('template:delete', name)
}

contextBridge.exposeInMainWorld('electronAPI', electronAPI)

declare global {
  interface Window {
    electronAPI: typeof electronAPI
  }
}
