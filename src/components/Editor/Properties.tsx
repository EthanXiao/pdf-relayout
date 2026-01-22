import React, { useState, useEffect } from 'react'
import { useDocumentStore, ElementStyle, DocumentElement, LayoutConfig } from '../../stores/documentStore'
import { FONT_FAMILIES, PAGE_SIZES, ORIENTATIONS, TEXT_ALIGNMENTS } from '../../utils/types'
import './Properties.css'

export const Properties: React.FC = () => {
  const {
    editedPages,
    selectedPageIndex,
    selectedElementId,
    layout,
    setLayout,
    updateElement,
    updateElementStyle
  } = useDocumentStore()

  const [activeTab, setActiveTab] = useState<'element' | 'page' | 'document'>('element')

  const currentPage = editedPages[selectedPageIndex]
  const selectedElement = currentPage?.elements.find(e => e.id === selectedElementId)

  // Element editing state
  const [elementContent, setElementContent] = useState('')
  const [elementStyle, setElementStyle] = useState<ElementStyle>({})

  useEffect(() => {
    if (selectedElement) {
      setElementContent(selectedElement.content)
      setElementStyle(selectedElement.style || {})
    }
  }, [selectedElement])

  const handleElementContentChange = (content: string) => {
    setElementContent(content)
    if (selectedElement) {
      updateElement(selectedPageIndex, selectedElement.id, { content })
    }
  }

  const handleElementStyleChange = (style: Partial<ElementStyle>) => {
    setElementStyle(prev => ({ ...prev, ...style }))
    if (selectedElement) {
      updateElementStyle(selectedPageIndex, selectedElement.id, style)
    }
  }

  const handleLayoutChange = (update: Partial<typeof layout>) => {
    setLayout(update)
  }

  return (
    <div className="properties">
      <div className="properties-tabs">
        <button
          className={`tab ${activeTab === 'element' ? 'active' : ''}`}
          onClick={() => setActiveTab('element')}
        >
          Element
        </button>
        <button
          className={`tab ${activeTab === 'page' ? 'active' : ''}`}
          onClick={() => setActiveTab('page')}
        >
          Page
        </button>
        <button
          className={`tab ${activeTab === 'document' ? 'active' : ''}`}
          onClick={() => setActiveTab('document')}
        >
          Document
        </button>
      </div>

      <div className="properties-content">
        {activeTab === 'element' && (
          <ElementProperties
            element={selectedElement}
            content={elementContent}
            style={elementStyle}
            onContentChange={handleElementContentChange}
            onStyleChange={handleElementStyleChange}
          />
        )}

        {activeTab === 'page' && (
          <PageProperties
            layout={layout}
            onChange={handleLayoutChange}
          />
        )}

        {activeTab === 'document' && (
          <DocumentProperties
            layout={layout}
            onChange={handleLayoutChange}
          />
        )}
      </div>
    </div>
  )
}

interface ElementPropertiesProps {
  element?: DocumentElement
  content: string
  style: ElementStyle
  onContentChange: (content: string) => void
  onStyleChange: (style: Partial<ElementStyle>) => void
}

const ElementProperties: React.FC<ElementPropertiesProps> = ({
  element,
  content,
  style,
  onContentChange,
  onStyleChange
}) => {
  if (!element) {
    return (
      <div className="no-selection">
        <p>Select an element to edit</p>
        <span>Click on any element in the canvas to view and modify its properties</span>
      </div>
    )
  }

  return (
    <div className="properties-section">
      <h4>Content</h4>
      <textarea
        value={content}
        onChange={(e) => onContentChange(e.target.value)}
        rows={4}
      />

      <h4>Typography</h4>

      <div className="property-row">
        <label>Font Family</label>
        <select
          value={style.fontFamily || 'Arial'}
          onChange={(e) => onStyleChange({ fontFamily: e.target.value })}
        >
          {FONT_FAMILIES.map(font => (
            <option key={font} value={font}>{font}</option>
          ))}
        </select>
      </div>

      <div className="property-row">
        <label>Font Size</label>
        <input
          type="number"
          value={style.fontSize || 12}
          onChange={(e) => onStyleChange({ fontSize: Number(e.target.value) })}
          min={8}
          max={72}
        />
      </div>

      <div className="property-row">
        <label>Font Weight</label>
        <select
          value={style.fontWeight || 'normal'}
          onChange={(e) => onStyleChange({ fontWeight: e.target.value })}
        >
          <option value="normal">Normal</option>
          <option value="bold">Bold</option>
        </select>
      </div>

      <div className="property-row">
        <label>Text Align</label>
        <div className="button-group">
          {TEXT_ALIGNMENTS.map(align => (
            <button
              key={align}
              className={style.textAlign === align ? 'active' : ''}
              onClick={() => onStyleChange({ textAlign: align })}
              title={align}
            >
              {align === 'left' && <AlignLeftIcon />}
              {align === 'center' && <AlignCenterIcon />}
              {align === 'right' && <AlignRightIcon />}
              {align === 'justify' && <AlignJustifyIcon />}
            </button>
          ))}
        </div>
      </div>

      <div className="property-row">
        <label>Line Height</label>
        <input
          type="number"
          value={style.lineHeight || 1.5}
          onChange={(e) => onStyleChange({ lineHeight: Number(e.target.value) })}
          min={1}
          max={3}
          step={0.1}
        />
      </div>

      <h4>Colors</h4>

      <div className="property-row">
        <label>Text Color</label>
        <div className="color-input">
          <input
            type="color"
            value={style.color || '#000000'}
            onChange={(e) => onStyleChange({ color: e.target.value })}
          />
          <input
            type="text"
            value={style.color || '#000000'}
            onChange={(e) => onStyleChange({ color: e.target.value })}
          />
        </div>
      </div>

      <div className="property-row">
        <label>Background</label>
        <div className="color-input">
          <input
            type="color"
            value={style.backgroundColor || '#ffffff'}
            onChange={(e) => onStyleChange({ backgroundColor: e.target.value })}
          />
          <input
            type="text"
            value={style.backgroundColor || 'transparent'}
            onChange={(e) => onStyleChange({ backgroundColor: e.target.value })}
          />
        </div>
      </div>

      <h4>Spacing</h4>

      <div className="property-row">
        <label>Margin Top</label>
        <input
          type="number"
          value={style.marginTop || 0}
          onChange={(e) => onStyleChange({ marginTop: Number(e.target.value) })}
          min={0}
          max={100}
        />
      </div>

      <div className="property-row">
        <label>Margin Bottom</label>
        <input
          type="number"
          value={style.marginBottom || 0}
          onChange={(e) => onStyleChange({ marginBottom: Number(e.target.value) })}
          min={0}
          max={100}
        />
      </div>
    </div>
  )
}

interface PagePropertiesProps {
  layout: LayoutConfig
  onChange: (update: Partial<LayoutConfig>) => void
}

const PageProperties: React.FC<PagePropertiesProps> = ({ layout, onChange }) => {
  return (
    <div className="properties-section">
      <h4>Page Setup</h4>

      <div className="property-row">
        <label>Page Size</label>
        <select
          value={layout.pageSize}
          onChange={(e) => onChange({ pageSize: e.target.value as typeof layout.pageSize })}
        >
          {PAGE_SIZES.map(size => (
            <option key={size} value={size}>{size}</option>
          ))}
        </select>
      </div>

      <div className="property-row">
        <label>Orientation</label>
        <select
          value={layout.orientation}
          onChange={(e) => onChange({ orientation: e.target.value as typeof layout.orientation })}
        >
          {ORIENTATIONS.map(orient => (
            <option key={orient} value={orient}>
              {orient.charAt(0).toUpperCase() + orient.slice(1)}
            </option>
          ))}
        </select>
      </div>

      <h4>Margins (pt)</h4>

      <div className="margin-inputs">
        <div className="property-row">
          <label>Top</label>
          <input
            type="number"
            value={layout.margins.top}
            onChange={(e) => onChange({ margins: { ...layout.margins, top: Number(e.target.value) } })}
            min={0}
            max={144}
          />
        </div>

        <div className="property-row">
          <label>Bottom</label>
          <input
            type="number"
            value={layout.margins.bottom}
            onChange={(e) => onChange({ margins: { ...layout.margins, bottom: Number(e.target.value) } })}
            min={0}
            max={144}
          />
        </div>

        <div className="property-row">
          <label>Left</label>
          <input
            type="number"
            value={layout.margins.left}
            onChange={(e) => onChange({ margins: { ...layout.margins, left: Number(e.target.value) } })}
            min={0}
            max={144}
          />
        </div>

        <div className="property-row">
          <label>Right</label>
          <input
            type="number"
            value={layout.margins.right}
            onChange={(e) => onChange({ margins: { ...layout.margins, right: Number(e.target.value) } })}
            min={0}
            max={144}
          />
        </div>
      </div>
    </div>
  )
}

interface DocumentPropertiesProps {
  layout: LayoutConfig
  onChange: (update: Partial<LayoutConfig>) => void
}

const DocumentProperties: React.FC<DocumentPropertiesProps> = ({ layout, onChange }) => {
  return (
    <div className="properties-section">
      <h4>Default Typography</h4>

      <div className="property-row">
        <label>Font Family</label>
        <select
          value={layout.defaultStyle.fontFamily || 'Arial'}
          onChange={(e) => onChange({
            defaultStyle: { ...layout.defaultStyle, fontFamily: e.target.value }
          })}
        >
          {FONT_FAMILIES.map(font => (
            <option key={font} value={font}>{font}</option>
          ))}
        </select>
      </div>

      <div className="property-row">
        <label>Base Font Size</label>
        <input
          type="number"
          value={layout.defaultStyle.fontSize || 12}
          onChange={(e) => onChange({
            defaultStyle: { ...layout.defaultStyle, fontSize: Number(e.target.value) }
          })}
          min={8}
          max={24}
        />
      </div>

      <h4>Color Scheme</h4>

      <div className="property-row">
        <label>Primary</label>
        <div className="color-input">
          <input
            type="color"
            value={layout.colorScheme.primary}
            onChange={(e) => onChange({
              colorScheme: { ...layout.colorScheme, primary: e.target.value }
            })}
          />
          <input
            type="text"
            value={layout.colorScheme.primary}
            onChange={(e) => onChange({
              colorScheme: { ...layout.colorScheme, primary: e.target.value }
            })}
          />
        </div>
      </div>

      <div className="property-row">
        <label>Secondary</label>
        <div className="color-input">
          <input
            type="color"
            value={layout.colorScheme.secondary}
            onChange={(e) => onChange({
              colorScheme: { ...layout.colorScheme, secondary: e.target.value }
            })}
          />
          <input
            type="text"
            value={layout.colorScheme.secondary}
            onChange={(e) => onChange({
              colorScheme: { ...layout.colorScheme, secondary: e.target.value }
            })}
          />
        </div>
      </div>

      <div className="property-row">
        <label>Accent</label>
        <div className="color-input">
          <input
            type="color"
            value={layout.colorScheme.accent}
            onChange={(e) => onChange({
              colorScheme: { ...layout.colorScheme, accent: e.target.value }
            })}
          />
          <input
            type="text"
            value={layout.colorScheme.accent}
            onChange={(e) => onChange({
              colorScheme: { ...layout.colorScheme, accent: e.target.value }
            })}
          />
        </div>
      </div>

      <div className="property-row">
        <label>Background</label>
        <div className="color-input">
          <input
            type="color"
            value={layout.colorScheme.background}
            onChange={(e) => onChange({
              colorScheme: { ...layout.colorScheme, background: e.target.value }
            })}
          />
          <input
            type="text"
            value={layout.colorScheme.background}
            onChange={(e) => onChange({
              colorScheme: { ...layout.colorScheme, background: e.target.value }
            })}
          />
        </div>
      </div>

      <div className="property-row">
        <label>Text</label>
        <div className="color-input">
          <input
            type="color"
            value={layout.colorScheme.text}
            onChange={(e) => onChange({
              colorScheme: { ...layout.colorScheme, text: e.target.value }
            })}
          />
          <input
            type="text"
            value={layout.colorScheme.text}
            onChange={(e) => onChange({
              colorScheme: { ...layout.colorScheme, text: e.target.value }
            })}
          />
        </div>
      </div>
    </div>
  )
}

// Icon components
const AlignLeftIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="17" y1="10" x2="3" y2="10" />
    <line x1="21" y1="6" x2="3" y2="6" />
    <line x1="21" y1="14" x2="3" y2="14" />
    <line x1="17" y1="18" x2="3" y2="18" />
  </svg>
)

const AlignCenterIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="18" y1="10" x2="6" y2="10" />
    <line x1="21" y1="6" x2="3" y2="6" />
    <line x1="21" y1="14" x2="3" y2="14" />
    <line x1="18" y1="18" x2="6" y2="18" />
  </svg>
)

const AlignRightIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="21" y1="10" x2="7" y2="10" />
    <line x1="21" y1="6" x2="3" y2="6" />
    <line x1="21" y1="14" x2="3" y2="14" />
    <line x1="21" y1="18" x2="7" y2="18" />
  </svg>
)

const AlignJustifyIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="21" y1="10" x2="3" y2="10" />
    <line x1="21" y1="6" x2="3" y2="6" />
    <line x1="21" y1="14" x2="3" y2="14" />
    <line x1="21" y1="18" x2="3" y2="18" />
  </svg>
)
