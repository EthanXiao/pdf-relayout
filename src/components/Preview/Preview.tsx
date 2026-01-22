import React, { useState } from 'react'
import { useDocumentStore, DocumentElement, ElementStyle } from '../../stores/documentStore'
import './Preview.css'

export const Preview: React.FC = () => {
  const { editedPages, layout } = useDocumentStore()
  const [currentPageIndex, setCurrentPageIndex] = useState(0)
  const [viewMode, setViewMode] = useState<'single' | 'all'>('single')

  const getElementStyle = (element: DocumentElement): ElementStyle => {
    let baseStyle = { ...layout.defaultStyle }

    if (element.type === 'heading' && element.level) {
      baseStyle = { ...baseStyle, ...layout.headingStyles[element.level] }
    } else if (element.type === 'paragraph') {
      baseStyle = { ...baseStyle, ...layout.paragraphStyle }
    }

    return { ...baseStyle, ...element.style }
  }

  const renderElement = (element: DocumentElement) => {
    const style = getElementStyle(element)

    const cssStyle: React.CSSProperties = {
      fontSize: style.fontSize,
      fontFamily: style.fontFamily,
      fontWeight: style.fontWeight as React.CSSProperties['fontWeight'],
      color: style.color || layout.colorScheme.text,
      backgroundColor: style.backgroundColor,
      textAlign: style.textAlign,
      marginTop: style.marginTop,
      marginBottom: style.marginBottom,
      lineHeight: style.lineHeight
    }

    switch (element.type) {
      case 'heading':
        return (
          <div key={element.id} className="preview-heading" style={cssStyle}>
            {element.content}
          </div>
        )
      case 'paragraph':
        return (
          <p key={element.id} className="preview-paragraph" style={cssStyle}>
            {element.content}
          </p>
        )
      case 'list':
        return (
          <ul key={element.id} className="preview-list" style={cssStyle}>
            {element.content.split('\n').map((item, i) => (
              <li key={i}>{item.replace(/^[-•*]\s*/, '').replace(/^\d+[.)]\s*/, '')}</li>
            ))}
          </ul>
        )
      case 'table':
        return (
          <pre key={element.id} className="preview-table" style={cssStyle}>
            {element.content}
          </pre>
        )
      default:
        return (
          <div key={element.id} style={cssStyle}>
            {element.content}
          </div>
        )
    }
  }

  const renderPage = (pageIndex: number) => {
    const page = editedPages[pageIndex]
    if (!page) return null

    return (
      <div
        className="preview-page"
        style={{
          backgroundColor: layout.colorScheme.background,
          padding: `${layout.margins.top}px ${layout.margins.right}px ${layout.margins.bottom}px ${layout.margins.left}px`
        }}
      >
        {page.elements.map(element => renderElement(element))}
      </div>
    )
  }

  if (editedPages.length === 0) {
    return (
      <div className="preview-empty">
        <div className="empty-state">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
            <line x1="9" y1="9" x2="15" y2="15" />
            <line x1="15" y1="9" x2="9" y2="15" />
          </svg>
          <p>No preview available</p>
          <span>Import and edit a document to see the preview</span>
        </div>
      </div>
    )
  }

  return (
    <div className="preview">
      <div className="preview-toolbar">
        <div className="toolbar-group">
          <button
            className={viewMode === 'single' ? 'active' : ''}
            onClick={() => setViewMode('single')}
            title="Single page view"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="18" height="18" rx="2" />
            </svg>
          </button>
          <button
            className={viewMode === 'all' ? 'active' : ''}
            onClick={() => setViewMode('all')}
            title="All pages view"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="2" y="2" width="8" height="8" rx="1" />
              <rect x="14" y="2" width="8" height="8" rx="1" />
              <rect x="2" y="14" width="8" height="8" rx="1" />
              <rect x="14" y="14" width="8" height="8" rx="1" />
            </svg>
          </button>
        </div>

        {viewMode === 'single' && (
          <div className="toolbar-group">
            <button
              onClick={() => setCurrentPageIndex(Math.max(0, currentPageIndex - 1))}
              disabled={currentPageIndex === 0}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="15,18 9,12 15,6" />
              </svg>
            </button>
            <span className="page-indicator">
              {currentPageIndex + 1} / {editedPages.length}
            </span>
            <button
              onClick={() => setCurrentPageIndex(Math.min(editedPages.length - 1, currentPageIndex + 1))}
              disabled={currentPageIndex === editedPages.length - 1}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="9,18 15,12 9,6" />
              </svg>
            </button>
          </div>
        )}

        <div className="preview-info">
          {layout.pageSize} • {layout.orientation}
        </div>
      </div>

      <div className={`preview-content ${viewMode}`}>
        {viewMode === 'single' ? (
          renderPage(currentPageIndex)
        ) : (
          <div className="preview-grid">
            {editedPages.map((_, index) => (
              <div
                key={index}
                className={`preview-thumbnail ${index === currentPageIndex ? 'active' : ''}`}
                onClick={() => {
                  setCurrentPageIndex(index)
                  setViewMode('single')
                }}
              >
                <div className="thumbnail-label">Page {index + 1}</div>
                {renderPage(index)}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
