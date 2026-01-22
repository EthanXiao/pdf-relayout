import React, { useCallback } from 'react'
import { DndProvider, useDrag, useDrop } from 'react-dnd'
import { HTML5Backend } from 'react-dnd-html5-backend'
import { useDocumentStore, DocumentElement, ElementStyle } from '../../stores/documentStore'
import './Canvas.css'

const ItemTypes = {
  ELEMENT: 'element'
}

interface DragItem {
  index: number
  id: string
  type: string
}

interface ElementBlockProps {
  element: DocumentElement
  index: number
  moveElement: (fromIndex: number, toIndex: number) => void
  isSelected: boolean
  onClick: () => void
  layoutStyle: ElementStyle
}

const ElementBlock: React.FC<ElementBlockProps> = ({
  element,
  index,
  moveElement,
  isSelected,
  onClick,
  layoutStyle
}) => {
  const ref = React.useRef<HTMLDivElement>(null)

  const [{ isDragging }, drag] = useDrag({
    type: ItemTypes.ELEMENT,
    item: { index, id: element.id, type: ItemTypes.ELEMENT },
    collect: (monitor) => ({
      isDragging: monitor.isDragging()
    })
  })

  const [{ isOver }, drop] = useDrop({
    accept: ItemTypes.ELEMENT,
    hover(item: DragItem) {
      if (!ref.current) return
      const dragIndex = item.index
      const hoverIndex = index

      if (dragIndex === hoverIndex) return

      moveElement(dragIndex, hoverIndex)
      item.index = hoverIndex
    },
    collect: (monitor) => ({
      isOver: monitor.isOver()
    })
  })

  drag(drop(ref))

  const combinedStyle: React.CSSProperties = {
    fontSize: element.style?.fontSize || layoutStyle.fontSize || 12,
    fontFamily: element.style?.fontFamily || layoutStyle.fontFamily || 'Arial',
    fontWeight: element.style?.fontWeight || layoutStyle.fontWeight || 'normal',
    color: element.style?.color || layoutStyle.color || '#000000',
    backgroundColor: element.style?.backgroundColor || layoutStyle.backgroundColor,
    textAlign: element.style?.textAlign || layoutStyle.textAlign || 'left',
    marginTop: element.style?.marginTop || layoutStyle.marginTop || 0,
    marginBottom: element.style?.marginBottom || layoutStyle.marginBottom || 12,
    lineHeight: element.style?.lineHeight || layoutStyle.lineHeight || 1.5,
    opacity: isDragging ? 0.5 : 1
  }

  const renderContent = () => {
    switch (element.type) {
      case 'heading':
        return <div className="element-heading">{element.content}</div>
      case 'paragraph':
        return <div className="element-paragraph">{element.content}</div>
      case 'list':
        return (
          <ul className="element-list">
            {element.content.split('\n').map((item, i) => (
              <li key={i}>{item.replace(/^[-•*]\s*/, '').replace(/^\d+[.)]\s*/, '')}</li>
            ))}
          </ul>
        )
      case 'table':
        return <pre className="element-table">{element.content}</pre>
      default:
        return <div>{element.content}</div>
    }
  }

  return (
    <div
      ref={ref}
      className={`element-block ${isSelected ? 'selected' : ''} ${isOver ? 'drop-target' : ''}`}
      style={combinedStyle}
      onClick={onClick}
    >
      <div className="element-type-badge">{element.type}</div>
      <div className="drag-handle">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
          <circle cx="9" cy="5" r="2" />
          <circle cx="9" cy="12" r="2" />
          <circle cx="9" cy="19" r="2" />
          <circle cx="15" cy="5" r="2" />
          <circle cx="15" cy="12" r="2" />
          <circle cx="15" cy="19" r="2" />
        </svg>
      </div>
      {renderContent()}
    </div>
  )
}

export const Canvas: React.FC = () => {
  const {
    editedPages,
    selectedPageIndex,
    selectedElementId,
    layout,
    moveElement,
    setSelectedElement,
    setSelectedPage
  } = useDocumentStore()

  const currentPage = editedPages[selectedPageIndex]

  const handleMoveElement = useCallback(
    (fromIndex: number, toIndex: number) => {
      moveElement(selectedPageIndex, fromIndex, toIndex)
    },
    [moveElement, selectedPageIndex]
  )

  const handleElementClick = useCallback(
    (elementId: string) => {
      setSelectedElement(elementId)
    },
    [setSelectedElement]
  )

  const getLayoutStyleForElement = (element: DocumentElement): ElementStyle => {
    if (element.type === 'heading' && element.level) {
      return {
        ...layout.defaultStyle,
        ...layout.headingStyles[element.level]
      }
    }
    if (element.type === 'paragraph') {
      return {
        ...layout.defaultStyle,
        ...layout.paragraphStyle
      }
    }
    return layout.defaultStyle
  }

  if (!currentPage) {
    return (
      <div className="canvas-empty">
        <p>No document loaded</p>
        <span>Import a PDF to start editing</span>
      </div>
    )
  }

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="canvas-container">
        <div className="canvas-header">
          <div className="page-tabs">
            {editedPages.map((page, index) => (
              <button
                key={page.pageNumber}
                className={`page-tab ${index === selectedPageIndex ? 'active' : ''}`}
                onClick={() => setSelectedPage(index)}
              >
                Page {page.pageNumber}
              </button>
            ))}
          </div>
          <div className="canvas-info">
            {currentPage.elements.length} elements
          </div>
        </div>

        <div
          className="canvas-paper"
          style={{
            backgroundColor: layout.colorScheme.background,
            padding: `${layout.margins.top}px ${layout.margins.right}px ${layout.margins.bottom}px ${layout.margins.left}px`
          }}
        >
          {currentPage.elements.map((element, index) => (
            <ElementBlock
              key={element.id}
              element={element}
              index={index}
              moveElement={handleMoveElement}
              isSelected={element.id === selectedElementId}
              onClick={() => handleElementClick(element.id)}
              layoutStyle={getLayoutStyleForElement(element)}
            />
          ))}

          {currentPage.elements.length === 0 && (
            <div className="canvas-empty-page">
              <p>This page has no content elements</p>
            </div>
          )}
        </div>
      </div>
    </DndProvider>
  )
}
