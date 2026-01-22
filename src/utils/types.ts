// Re-export types from store for use across components
export type {
  ElementStyle,
  DocumentElement,
  ParsedPage,
  DocumentMetadata,
  ParsedDocument,
  LayoutConfig,
  LayoutSuggestion
} from '../stores/documentStore'

export interface ExportDocument {
  pages: import('../stores/documentStore').ParsedPage[]
  layout: import('../stores/documentStore').LayoutConfig
}

export type ExportFormat = 'pdf' | 'docx' | 'md'

export interface ExportOptions {
  format: ExportFormat
  filePath: string
}

export const FONT_FAMILIES = [
  'Arial',
  'Helvetica',
  'Times New Roman',
  'Georgia',
  'Verdana',
  'Courier New',
  'Consolas',
  'Tahoma'
]

export const PAGE_SIZES = ['A4', 'Letter', 'Legal'] as const

export const ORIENTATIONS = ['portrait', 'landscape'] as const

export const TEXT_ALIGNMENTS = ['left', 'center', 'right', 'justify'] as const

export const AUDIENCE_TYPES = [
  { id: 'academic', label: 'Academic', description: 'Formal academic papers and research' },
  { id: 'business', label: 'Business', description: 'Professional business documents' },
  { id: 'casual', label: 'Casual', description: 'Informal, easy-to-read content' },
  { id: 'presentation', label: 'Presentation', description: 'Slide-style layouts' },
  { id: 'technical', label: 'Technical', description: 'Technical documentation' }
]
