import React, { useState } from 'react'
import { useDocumentStore } from '../../stores/documentStore'
import { AUDIENCE_TYPES } from '../../utils/types'
import './Toolbar.css'

export const Toolbar: React.FC = () => {
  const {
    document,
    editedPages,
    selectedPageIndex,
    isLoading,
    apiKey,
    setLayout,
    setLoading,
    setError,
    applyLayoutToAllPages,
    setApiKey
  } = useDocumentStore()

  const [selectedAudience, setSelectedAudience] = useState('business')
  const [showApiKeyInput, setShowApiKeyInput] = useState(false)
  const [tempApiKey, setTempApiKey] = useState(apiKey || '')

  const handleAnalyze = async () => {
    if (!document) return

    setLoading(true, 'Analyzing document with AI...')

    try {
      const content = document.text
      const result = await window.electronAPI.analyzeDocument(content, selectedAudience)

      if (result.success && result.data) {
        setLayout(result.data)
      } else {
        setError(result.error || 'Failed to analyze document')
      }
    } catch (error) {
      setError((error as Error).message)
    } finally {
      setLoading(false)
    }
  }

  const handleApplyToAll = () => {
    if (editedPages.length <= 1) return
    applyLayoutToAllPages()
  }

  const handleSaveApiKey = async () => {
    if (tempApiKey.trim()) {
      await window.electronAPI.setAiApiKey(tempApiKey.trim())
      setApiKey(tempApiKey.trim())
      setShowApiKeyInput(false)
    }
  }

  const handleAddElement = (type: 'heading' | 'paragraph' | 'list') => {
    const currentPage = editedPages[selectedPageIndex]
    if (!currentPage) return

    const newElement = {
      id: `p${selectedPageIndex}-e${Date.now()}`,
      type,
      content: type === 'heading' ? 'New Heading' : type === 'list' ? '- Item 1\n- Item 2' : 'New paragraph text...',
      level: type === 'heading' ? 2 : undefined
    }

    useDocumentStore.getState().addElement(selectedPageIndex, newElement)
  }

  const handleDeleteSelected = () => {
    const selectedId = useDocumentStore.getState().selectedElementId
    if (selectedId) {
      useDocumentStore.getState().deleteElement(selectedPageIndex, selectedId)
    }
  }

  return (
    <div className="toolbar">
      <div className="toolbar-section">
        <h4 className="toolbar-section-title">AI Analysis</h4>

        <div className="toolbar-row">
          <label>Target Audience</label>
          <select
            value={selectedAudience}
            onChange={(e) => setSelectedAudience(e.target.value)}
            disabled={isLoading}
          >
            {AUDIENCE_TYPES.map((type) => (
              <option key={type.id} value={type.id}>
                {type.label}
              </option>
            ))}
          </select>
        </div>

        <button
          className="btn btn-primary"
          onClick={handleAnalyze}
          disabled={!document || isLoading}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polygon points="13,2 3,14 12,14 11,22 21,10 12,10" />
          </svg>
          {isLoading ? 'Analyzing...' : 'Analyze & Suggest'}
        </button>

        <button
          className="btn btn-secondary"
          onClick={() => setShowApiKeyInput(!showApiKeyInput)}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
          {apiKey ? 'API Key Set' : 'Set API Key'}
        </button>

        {showApiKeyInput && (
          <div className="api-key-input">
            <input
              type="password"
              placeholder="Enter Claude API Key"
              value={tempApiKey}
              onChange={(e) => setTempApiKey(e.target.value)}
            />
            <button className="btn btn-small" onClick={handleSaveApiKey}>
              Save
            </button>
          </div>
        )}
      </div>

      <div className="toolbar-section">
        <h4 className="toolbar-section-title">Add Elements</h4>

        <div className="toolbar-buttons">
          <button
            className="btn btn-icon"
            onClick={() => handleAddElement('heading')}
            title="Add Heading"
            disabled={!document}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 12h8" />
              <path d="M4 18V6" />
              <path d="M12 18V6" />
              <path d="M17 10v4h4" />
            </svg>
          </button>

          <button
            className="btn btn-icon"
            onClick={() => handleAddElement('paragraph')}
            title="Add Paragraph"
            disabled={!document}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="17" y1="10" x2="3" y2="10" />
              <line x1="21" y1="6" x2="3" y2="6" />
              <line x1="21" y1="14" x2="3" y2="14" />
              <line x1="17" y1="18" x2="3" y2="18" />
            </svg>
          </button>

          <button
            className="btn btn-icon"
            onClick={() => handleAddElement('list')}
            title="Add List"
            disabled={!document}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="8" y1="6" x2="21" y2="6" />
              <line x1="8" y1="12" x2="21" y2="12" />
              <line x1="8" y1="18" x2="21" y2="18" />
              <circle cx="4" cy="6" r="1" fill="currentColor" />
              <circle cx="4" cy="12" r="1" fill="currentColor" />
              <circle cx="4" cy="18" r="1" fill="currentColor" />
            </svg>
          </button>

          <button
            className="btn btn-icon btn-danger"
            onClick={handleDeleteSelected}
            title="Delete Selected"
            disabled={!useDocumentStore.getState().selectedElementId}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="3,6 5,6 21,6" />
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
            </svg>
          </button>
        </div>
      </div>

      <div className="toolbar-section">
        <h4 className="toolbar-section-title">Batch Operations</h4>

        <button
          className="btn btn-secondary"
          onClick={handleApplyToAll}
          disabled={!document || editedPages.length <= 1}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
          </svg>
          Apply Style to All Pages
        </button>

        <p className="toolbar-hint">
          Edit page {selectedPageIndex + 1} as template, then apply to all pages
        </p>
      </div>
    </div>
  )
}
