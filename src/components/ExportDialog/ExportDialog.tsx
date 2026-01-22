import React, { useState } from 'react'
import { useDocumentStore } from '../../stores/documentStore'
import { ExportFormat } from '../../utils/types'
import './ExportDialog.css'

interface ExportDialogProps {
  isOpen: boolean
  onClose: () => void
}

const EXPORT_FORMATS: { id: ExportFormat; label: string; extension: string; icon: JSX.Element }[] = [
  {
    id: 'pdf',
    label: 'PDF Document',
    extension: '.pdf',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14,2 14,8 20,8" />
        <text x="8" y="16" fontSize="6" fill="currentColor" stroke="none">PDF</text>
      </svg>
    )
  },
  {
    id: 'docx',
    label: 'Word Document',
    extension: '.docx',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14,2 14,8 20,8" />
        <text x="6" y="16" fontSize="5" fill="currentColor" stroke="none">DOC</text>
      </svg>
    )
  },
  {
    id: 'md',
    label: 'Markdown',
    extension: '.md',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14,2 14,8 20,8" />
        <text x="7" y="16" fontSize="5" fill="currentColor" stroke="none">MD</text>
      </svg>
    )
  }
]

export const ExportDialog: React.FC<ExportDialogProps> = ({ isOpen, onClose }) => {
  const { editedPages, layout, document, setLoading, setError } = useDocumentStore()
  const [selectedFormat, setSelectedFormat] = useState<ExportFormat>('pdf')
  const [isExporting, setIsExporting] = useState(false)
  const [exportSuccess, setExportSuccess] = useState(false)

  if (!isOpen) return null

  const handleExport = async () => {
    if (!document || editedPages.length === 0) return

    const format = EXPORT_FORMATS.find(f => f.id === selectedFormat)
    if (!format) return

    const defaultName = document.metadata.title
      ? `${document.metadata.title.replace(/[^a-zA-Z0-9]/g, '_')}_relayout${format.extension}`
      : `document_relayout${format.extension}`

    const filters = [
      { name: format.label, extensions: [format.extension.replace('.', '')] }
    ]

    const filePath = await window.electronAPI.saveFileDialog({ defaultPath: defaultName, filters })

    if (!filePath) return

    setIsExporting(true)
    setLoading(true, `Exporting to ${format.label}...`)

    try {
      const exportDoc = { pages: editedPages, layout }
      let result

      switch (selectedFormat) {
        case 'pdf':
          result = await window.electronAPI.exportToPdf(filePath, exportDoc)
          break
        case 'docx':
          result = await window.electronAPI.exportToWord(filePath, exportDoc)
          break
        case 'md':
          result = await window.electronAPI.exportToMarkdown(filePath, exportDoc)
          break
      }

      if (result.success) {
        setExportSuccess(true)
        setTimeout(() => {
          setExportSuccess(false)
          onClose()
        }, 2000)
      } else {
        setError(result.error || 'Export failed')
      }
    } catch (error) {
      setError((error as Error).message)
    } finally {
      setIsExporting(false)
      setLoading(false)
    }
  }

  return (
    <div className="export-dialog-overlay" onClick={onClose}>
      <div className="export-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="export-dialog-header">
          <h2>Export Document</h2>
          <button className="close-btn" onClick={onClose}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className="export-dialog-content">
          {exportSuccess ? (
            <div className="export-success">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--success)" strokeWidth="2">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <polyline points="22,4 12,14.01 9,11.01" />
              </svg>
              <p>Export successful!</p>
            </div>
          ) : (
            <>
              <p className="export-info">
                Export your edited document with the new layout.
                {editedPages.length > 0 && ` ${editedPages.length} pages will be exported.`}
              </p>

              <div className="format-options">
                {EXPORT_FORMATS.map((format) => (
                  <button
                    key={format.id}
                    className={`format-option ${selectedFormat === format.id ? 'selected' : ''}`}
                    onClick={() => setSelectedFormat(format.id)}
                  >
                    {format.icon}
                    <span className="format-label">{format.label}</span>
                    <span className="format-ext">{format.extension}</span>
                  </button>
                ))}
              </div>

              <div className="export-summary">
                <h4>Export Settings</h4>
                <div className="summary-row">
                  <span>Page Size:</span>
                  <span>{layout.pageSize}</span>
                </div>
                <div className="summary-row">
                  <span>Orientation:</span>
                  <span>{layout.orientation}</span>
                </div>
                <div className="summary-row">
                  <span>Font:</span>
                  <span>{layout.defaultStyle.fontFamily}</span>
                </div>
              </div>
            </>
          )}
        </div>

        {!exportSuccess && (
          <div className="export-dialog-footer">
            <button className="btn btn-secondary" onClick={onClose} disabled={isExporting}>
              Cancel
            </button>
            <button
              className="btn btn-primary"
              onClick={handleExport}
              disabled={isExporting || editedPages.length === 0}
            >
              {isExporting ? (
                <>
                  <span className="spinner" />
                  Exporting...
                </>
              ) : (
                <>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="7,10 12,15 17,10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                  </svg>
                  Export
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
