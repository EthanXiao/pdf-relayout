import type {
  ParsedDocument,
  LayoutConfig,
  LayoutSuggestion,
  ParsedPage
} from './stores/documentStore'

interface ExportDocument {
  pages: ParsedPage[]
  layout: LayoutConfig
}

interface IpcResult<T = unknown> {
  success: boolean
  data?: T
  error?: string
}

interface ElectronAPI {
  openFileDialog: () => Promise<string | null>
  saveFileDialog: (options?: {
    defaultPath?: string
    filters?: { name: string; extensions: string[] }[]
  }) => Promise<string | null>
  parsePdf: (filePath: string) => Promise<IpcResult<ParsedDocument>>
  getPdfBuffer: (filePath: string) => Promise<IpcResult<Buffer>>
  analyzeDocument: (content: string, audience: string) => Promise<IpcResult<LayoutConfig>>
  generateLayoutSuggestions: (
    content: string,
    currentLayout: unknown
  ) => Promise<IpcResult<LayoutSuggestion[]>>
  setAiApiKey: (apiKey: string) => Promise<IpcResult>
  exportToPdf: (filePath: string, document: ExportDocument) => Promise<IpcResult>
  exportToWord: (filePath: string, document: ExportDocument) => Promise<IpcResult>
  exportToMarkdown: (filePath: string, document: ExportDocument) => Promise<IpcResult>
  saveTemplate: (name: string, template: LayoutConfig) => Promise<IpcResult>
  loadTemplate: (name: string) => Promise<IpcResult<LayoutConfig>>
  listTemplates: () => Promise<IpcResult<string[]>>
  deleteTemplate: (name: string) => Promise<IpcResult>
}

declare global {
  interface Window {
    electronAPI: ElectronAPI
  }
}

export {}
