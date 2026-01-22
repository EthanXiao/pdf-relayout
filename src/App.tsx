import React, { useState } from 'react'
import { useDocumentStore } from './stores/documentStore'
import { PdfViewer } from './components/PdfViewer'
import { Canvas, Toolbar, Properties } from './components/Editor'
import { Preview } from './components/Preview'
import { ExportDialog } from './components/ExportDialog'
import './App.css'

type ViewTab = 'edit' | 'preview'

const App: React.FC = () => {
  const {
    document,
    filePath,
    isLoading,
    loadingMessage,
    error,
    currentView,
    setFilePath,
    setPdfBuffer,
    setDocument,
    setLoading,
    setError,
    setCurrentView,
    reset
  } = useDocumentStore()

  const [activeTab, setActiveTab] = useState<ViewTab>('edit')
  const [showExportDialog, setShowExportDialog] = useState(false)

  const handleImportPdf = async () => {
    try {
      const path = await window.electronAPI.openFileDialog()
      if (!path) return

      setLoading(true, 'Parsing PDF...')
      setError(null)

      // Get PDF buffer for preview
      const bufferResult = await window.electronAPI.getPdfBuffer(path)
      if (bufferResult.success && bufferResult.data) {
        setPdfBuffer(bufferResult.data)
      }

      // Parse PDF content
      const parseResult = await window.electronAPI.parsePdf(path)
      if (parseResult.success && parseResult.data) {
        setFilePath(path)
        setDocument(parseResult.data)
        setCurrentView('edit')
      } else {
        setError(parseResult.error || 'Failed to parse PDF')
      }
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoading(false)
    }
  }

  const handleNewDocument = () => {
    reset()
    setCurrentView('import')
  }

  const renderImportView = () => (
    <div className="import-view">
      <div className="import-content">
        <div className="import-icon">
          <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14,2 14,8 20,8" />
            <line x1="12" y1="18" x2="12" y2="12" />
            <line x1="9" y1="15" x2="15" y2="15" />
          </svg>
        </div>
        <h1>PDF Relayout</h1>
        <p>Import a PDF document to start designing a new layout</p>

        <button className="import-btn" onClick={handleImportPdf} disabled={isLoading}>
          {isLoading ? (
            <>
              <span className="spinner" />
              {loadingMessage || 'Loading...'}
            </>
          ) : (
            <>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17,8 12,3 7,8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
              Import PDF
            </>
          )}
        </button>

        <div className="import-features">
          <div className="feature">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polygon points="13,2 3,14 12,14 11,22 21,10 12,10" />
            </svg>
            <span>AI-powered layout suggestions</span>
          </div>
          <div className="feature">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="7" height="7" />
              <rect x="14" y="3" width="7" height="7" />
              <rect x="14" y="14" width="7" height="7" />
              <rect x="3" y="14" width="7" height="7" />
            </svg>
            <span>Drag-and-drop editor</span>
          </div>
          <div className="feature">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7,10 12,15 17,10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            <span>Export to PDF, Word, Markdown</span>
          </div>
        </div>
      </div>
    </div>
  )

  const renderEditorView = () => (
    <div className="editor-view">
      <header className="app-header">
        <div className="header-left">
          <button className="header-btn" onClick={handleNewDocument} title="New document">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14,2 14,8 20,8" />
              <line x1="12" y1="18" x2="12" y2="12" />
              <line x1="9" y1="15" x2="15" y2="15" />
            </svg>
          </button>
          <span className="file-name">{filePath?.split(/[/\\]/).pop() || 'Untitled'}</span>
        </div>

        <div className="header-tabs">
          <button
            className={`tab-btn ${activeTab === 'edit' ? 'active' : ''}`}
            onClick={() => setActiveTab('edit')}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
            </svg>
            Edit
          </button>
          <button
            className={`tab-btn ${activeTab === 'preview' ? 'active' : ''}`}
            onClick={() => setActiveTab('preview')}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
            Preview
          </button>
        </div>

        <div className="header-right">
          <button
            className="header-btn primary"
            onClick={() => setShowExportDialog(true)}
            disabled={!document}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7,10 12,15 17,10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            Export
          </button>
        </div>
      </header>

      <main className="app-main">
        {activeTab === 'edit' ? (
          <>
            <aside className="sidebar left">
              <div className="sidebar-section">
                <h3 className="sidebar-title">Original PDF</h3>
                <PdfViewer />
              </div>
            </aside>

            <div className="main-content">
              <div className="content-header">
                <Toolbar />
              </div>
              <div className="content-canvas">
                <Canvas />
              </div>
            </div>

            <aside className="sidebar right">
              <Properties />
            </aside>
          </>
        ) : (
          <div className="preview-container">
            <Preview />
          </div>
        )}
      </main>
    </div>
  )

  return (
    <div className="app">
      {error && (
        <div className="error-toast">
          <span>{error}</span>
          <button onClick={() => setError(null)}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
      )}

      {isLoading && currentView !== 'import' && (
        <div className="loading-overlay">
          <div className="loading-content">
            <span className="spinner large" />
            <p>{loadingMessage || 'Loading...'}</p>
          </div>
        </div>
      )}

      {currentView === 'import' || !document ? renderImportView() : renderEditorView()}

      <ExportDialog
        isOpen={showExportDialog}
        onClose={() => setShowExportDialog(false)}
      />
    </div>
  )
}

export default App
