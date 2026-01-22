import { create } from 'zustand'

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

export interface DocumentElement {
  id: string
  type: 'heading' | 'paragraph' | 'image' | 'table' | 'list'
  content: string
  level?: number
  style?: ElementStyle
}

export interface ParsedPage {
  pageNumber: number
  text: string
  elements: DocumentElement[]
}

export interface DocumentMetadata {
  title?: string
  author?: string
  pageCount: number
  createdAt?: string
}

export interface ParsedDocument {
  text: string
  pages: ParsedPage[]
  metadata: DocumentMetadata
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

export interface LayoutSuggestion {
  elementId: string
  suggestions: {
    property: string
    currentValue: unknown
    suggestedValue: unknown
    reason: string
  }[]
}

type AppView = 'import' | 'edit' | 'preview' | 'export'

interface DocumentState {
  // File
  filePath: string | null
  pdfBuffer: Buffer | null

  // Document
  document: ParsedDocument | null
  editedPages: ParsedPage[]

  // Layout
  layout: LayoutConfig
  suggestions: LayoutSuggestion[]

  // Selection
  selectedPageIndex: number
  selectedElementId: string | null

  // UI State
  currentView: AppView
  isLoading: boolean
  loadingMessage: string
  error: string | null

  // API
  apiKey: string | null

  // Actions
  setFilePath: (path: string | null) => void
  setPdfBuffer: (buffer: Buffer | null) => void
  setDocument: (doc: ParsedDocument | null) => void
  setEditedPages: (pages: ParsedPage[]) => void
  updateElement: (pageIndex: number, elementId: string, updates: Partial<DocumentElement>) => void
  updateElementStyle: (pageIndex: number, elementId: string, style: Partial<ElementStyle>) => void
  moveElement: (pageIndex: number, fromIndex: number, toIndex: number) => void
  deleteElement: (pageIndex: number, elementId: string) => void
  addElement: (pageIndex: number, element: DocumentElement, atIndex?: number) => void
  setLayout: (layout: Partial<LayoutConfig>) => void
  setSuggestions: (suggestions: LayoutSuggestion[]) => void
  setSelectedPage: (index: number) => void
  setSelectedElement: (id: string | null) => void
  setCurrentView: (view: AppView) => void
  setLoading: (loading: boolean, message?: string) => void
  setError: (error: string | null) => void
  setApiKey: (key: string | null) => void
  reset: () => void
  applyLayoutToAllPages: () => void
}

const DEFAULT_LAYOUT: LayoutConfig = {
  pageSize: 'A4',
  orientation: 'portrait',
  margins: { top: 72, bottom: 72, left: 72, right: 72 },
  defaultStyle: {
    fontFamily: 'Arial',
    fontSize: 12,
    lineHeight: 1.5,
    textAlign: 'left',
    color: '#000000'
  },
  headingStyles: {
    1: { fontSize: 24, fontWeight: 'bold', marginTop: 24, marginBottom: 12 },
    2: { fontSize: 20, fontWeight: 'bold', marginTop: 20, marginBottom: 10 },
    3: { fontSize: 16, fontWeight: 'bold', marginTop: 16, marginBottom: 8 },
    4: { fontSize: 14, fontWeight: 'bold', marginTop: 12, marginBottom: 6 },
    5: { fontSize: 12, fontWeight: 'bold', marginTop: 10, marginBottom: 4 },
    6: { fontSize: 11, fontWeight: 'bold', marginTop: 8, marginBottom: 4 }
  },
  paragraphStyle: {
    fontSize: 12,
    marginBottom: 12,
    lineHeight: 1.5
  },
  colorScheme: {
    primary: '#1a365d',
    secondary: '#2d3748',
    accent: '#3182ce',
    background: '#ffffff',
    text: '#2d3748'
  }
}

export const useDocumentStore = create<DocumentState>((set, get) => ({
  // Initial state
  filePath: null,
  pdfBuffer: null,
  document: null,
  editedPages: [],
  layout: DEFAULT_LAYOUT,
  suggestions: [],
  selectedPageIndex: 0,
  selectedElementId: null,
  currentView: 'import',
  isLoading: false,
  loadingMessage: '',
  error: null,
  apiKey: null,

  // Actions
  setFilePath: (path) => set({ filePath: path }),

  setPdfBuffer: (buffer) => set({ pdfBuffer: buffer }),

  setDocument: (doc) => set({
    document: doc,
    editedPages: doc ? JSON.parse(JSON.stringify(doc.pages)) : [],
    selectedPageIndex: 0,
    selectedElementId: null
  }),

  setEditedPages: (pages) => set({ editedPages: pages }),

  updateElement: (pageIndex, elementId, updates) => {
    const { editedPages } = get()
    const newPages = [...editedPages]
    const page = newPages[pageIndex]
    if (page) {
      const elementIndex = page.elements.findIndex(e => e.id === elementId)
      if (elementIndex !== -1) {
        page.elements[elementIndex] = { ...page.elements[elementIndex], ...updates }
        set({ editedPages: newPages })
      }
    }
  },

  updateElementStyle: (pageIndex, elementId, style) => {
    const { editedPages } = get()
    const newPages = [...editedPages]
    const page = newPages[pageIndex]
    if (page) {
      const elementIndex = page.elements.findIndex(e => e.id === elementId)
      if (elementIndex !== -1) {
        const element = page.elements[elementIndex]
        page.elements[elementIndex] = {
          ...element,
          style: { ...element.style, ...style }
        }
        set({ editedPages: newPages })
      }
    }
  },

  moveElement: (pageIndex, fromIndex, toIndex) => {
    const { editedPages } = get()
    const newPages = [...editedPages]
    const page = newPages[pageIndex]
    if (page) {
      const elements = [...page.elements]
      const [removed] = elements.splice(fromIndex, 1)
      elements.splice(toIndex, 0, removed)
      page.elements = elements
      set({ editedPages: newPages })
    }
  },

  deleteElement: (pageIndex, elementId) => {
    const { editedPages, selectedElementId } = get()
    const newPages = [...editedPages]
    const page = newPages[pageIndex]
    if (page) {
      page.elements = page.elements.filter(e => e.id !== elementId)
      set({
        editedPages: newPages,
        selectedElementId: selectedElementId === elementId ? null : selectedElementId
      })
    }
  },

  addElement: (pageIndex, element, atIndex) => {
    const { editedPages } = get()
    const newPages = [...editedPages]
    const page = newPages[pageIndex]
    if (page) {
      if (atIndex !== undefined) {
        page.elements.splice(atIndex, 0, element)
      } else {
        page.elements.push(element)
      }
      set({ editedPages: newPages })
    }
  },

  setLayout: (layoutUpdate) => set((state) => ({
    layout: {
      ...state.layout,
      ...layoutUpdate,
      defaultStyle: layoutUpdate.defaultStyle
        ? { ...state.layout.defaultStyle, ...layoutUpdate.defaultStyle }
        : state.layout.defaultStyle,
      colorScheme: layoutUpdate.colorScheme
        ? { ...state.layout.colorScheme, ...layoutUpdate.colorScheme }
        : state.layout.colorScheme,
      margins: layoutUpdate.margins
        ? { ...state.layout.margins, ...layoutUpdate.margins }
        : state.layout.margins
    }
  })),

  setSuggestions: (suggestions) => set({ suggestions }),

  setSelectedPage: (index) => set({ selectedPageIndex: index, selectedElementId: null }),

  setSelectedElement: (id) => set({ selectedElementId: id }),

  setCurrentView: (view) => set({ currentView: view }),

  setLoading: (loading, message = '') => set({ isLoading: loading, loadingMessage: message }),

  setError: (error) => set({ error }),

  setApiKey: (key) => set({ apiKey: key }),

  reset: () => set({
    filePath: null,
    pdfBuffer: null,
    document: null,
    editedPages: [],
    layout: DEFAULT_LAYOUT,
    suggestions: [],
    selectedPageIndex: 0,
    selectedElementId: null,
    currentView: 'import',
    isLoading: false,
    loadingMessage: '',
    error: null
  }),

  applyLayoutToAllPages: () => {
    const { editedPages, layout, selectedPageIndex } = get()
    if (editedPages.length === 0) return

    // Get the style from the currently selected (template) page
    const templatePage = editedPages[selectedPageIndex]
    if (!templatePage) return

    // Create a map of element styles from template
    const styleMap: Record<string, ElementStyle> = {}
    templatePage.elements.forEach(el => {
      if (el.style) {
        const key = `${el.type}-${el.level || 0}`
        if (!styleMap[key]) {
          styleMap[key] = el.style
        }
      }
    })

    // Apply styles to all pages
    const newPages = editedPages.map((page, pageIndex) => {
      if (pageIndex === selectedPageIndex) return page

      return {
        ...page,
        elements: page.elements.map(el => {
          const key = `${el.type}-${el.level || 0}`
          const templateStyle = styleMap[key]

          // Get style from layout config
          let layoutStyle: ElementStyle = { ...layout.defaultStyle }
          if (el.type === 'heading' && el.level) {
            layoutStyle = { ...layoutStyle, ...layout.headingStyles[el.level] }
          } else if (el.type === 'paragraph') {
            layoutStyle = { ...layoutStyle, ...layout.paragraphStyle }
          }

          return {
            ...el,
            style: {
              ...layoutStyle,
              ...templateStyle,
              ...el.style
            }
          }
        })
      }
    })

    set({ editedPages: newPages })
  }
}))
