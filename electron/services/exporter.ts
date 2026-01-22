import fs from 'fs'
import PDFDocument from 'pdfkit'
import {
  Document,
  Paragraph,
  TextRun,
  HeadingLevel,
  Packer,
  AlignmentType,
  convertInchesToTwip
} from 'docx'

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

const PAGE_SIZES: Record<string, [number, number]> = {
  A4: [595.28, 841.89],
  Letter: [612, 792],
  Legal: [612, 1008]
}

export class Exporter {
  async toPdf(filePath: string, document: ExportDocument): Promise<void> {
    const { pages, layout } = document
    const [width, height] = PAGE_SIZES[layout.pageSize] || PAGE_SIZES.A4
    const isLandscape = layout.orientation === 'landscape'

    const doc = new PDFDocument({
      size: [isLandscape ? height : width, isLandscape ? width : height],
      margins: {
        top: layout.margins.top,
        bottom: layout.margins.bottom,
        left: layout.margins.left,
        right: layout.margins.right
      },
      autoFirstPage: false
    })

    const writeStream = fs.createWriteStream(filePath)
    doc.pipe(writeStream)

    for (const page of pages) {
      doc.addPage()
      this.renderPdfPage(doc, page, layout)
    }

    doc.end()

    return new Promise((resolve, reject) => {
      writeStream.on('finish', resolve)
      writeStream.on('error', reject)
    })
  }

  private renderPdfPage(
    doc: PDFKit.PDFDocument,
    page: ParsedPage,
    layout: LayoutConfig
  ): void {
    for (const element of page.elements) {
      const style = this.getElementStyle(element, layout)

      // Set font
      const fontWeight = style.fontWeight === 'bold' ? 'Helvetica-Bold' : 'Helvetica'
      doc.font(fontWeight)
      doc.fontSize(style.fontSize || 12)

      if (style.color) {
        doc.fillColor(style.color)
      }

      // Add spacing
      if (style.marginTop) {
        doc.moveDown(style.marginTop / (style.fontSize || 12))
      }

      // Render based on element type
      switch (element.type) {
        case 'heading':
          doc.text(element.content, {
            align: style.textAlign || 'left',
            lineGap: ((style.lineHeight || 1.2) - 1) * (style.fontSize || 12)
          })
          break

        case 'paragraph':
          doc.text(element.content, {
            align: style.textAlign || 'justify',
            lineGap: ((style.lineHeight || 1.5) - 1) * (style.fontSize || 12)
          })
          break

        case 'list':
          const items = element.content.split('\n')
          for (const item of items) {
            const cleanItem = item.replace(/^[-•*]\s*/, '').replace(/^\d+[.)]\s*/, '')
            doc.text(`• ${cleanItem}`, {
              align: 'left',
              indent: 20
            })
          }
          break

        case 'table':
          // Simple table rendering - each row on a line
          const rows = element.content.split('\n')
          for (const row of rows) {
            doc.text(row, { align: 'left' })
          }
          break
      }

      // Add bottom spacing
      if (style.marginBottom) {
        doc.moveDown(style.marginBottom / (style.fontSize || 12))
      }
    }
  }

  async toWord(filePath: string, document: ExportDocument): Promise<void> {
    const { pages, layout } = document

    const sections = pages.map(page => ({
      properties: {
        page: {
          size: {
            width: convertInchesToTwip(layout.pageSize === 'Letter' ? 8.5 : 8.27),
            height: convertInchesToTwip(layout.pageSize === 'Letter' ? 11 : 11.69),
            orientation: layout.orientation === 'landscape' ? 'landscape' as const : 'portrait' as const
          },
          margin: {
            top: convertInchesToTwip(layout.margins.top / 72),
            bottom: convertInchesToTwip(layout.margins.bottom / 72),
            left: convertInchesToTwip(layout.margins.left / 72),
            right: convertInchesToTwip(layout.margins.right / 72)
          }
        }
      },
      children: this.renderWordPage(page, layout)
    }))

    const doc = new Document({
      sections
    })

    const buffer = await Packer.toBuffer(doc)
    fs.writeFileSync(filePath, buffer)
  }

  private renderWordPage(page: ParsedPage, layout: LayoutConfig): Paragraph[] {
    const paragraphs: Paragraph[] = []

    for (const element of page.elements) {
      const style = this.getElementStyle(element, layout)

      switch (element.type) {
        case 'heading':
          paragraphs.push(
            new Paragraph({
              children: [
                new TextRun({
                  text: element.content,
                  bold: style.fontWeight === 'bold',
                  size: (style.fontSize || 12) * 2, // Half-points
                  font: style.fontFamily || 'Arial',
                  color: style.color?.replace('#', '') || '000000'
                })
              ],
              heading: this.getHeadingLevel(element.level || 1),
              alignment: this.getWordAlignment(style.textAlign),
              spacing: {
                before: (style.marginTop || 0) * 20,
                after: (style.marginBottom || 0) * 20
              }
            })
          )
          break

        case 'paragraph':
          paragraphs.push(
            new Paragraph({
              children: [
                new TextRun({
                  text: element.content,
                  size: (style.fontSize || 12) * 2,
                  font: style.fontFamily || 'Arial',
                  color: style.color?.replace('#', '') || '000000'
                })
              ],
              alignment: this.getWordAlignment(style.textAlign),
              spacing: {
                before: (style.marginTop || 0) * 20,
                after: (style.marginBottom || 0) * 20,
                line: (style.lineHeight || 1.5) * 240
              }
            })
          )
          break

        case 'list':
          const items = element.content.split('\n')
          for (const item of items) {
            const cleanItem = item.replace(/^[-•*]\s*/, '').replace(/^\d+[.)]\s*/, '')
            paragraphs.push(
              new Paragraph({
                children: [
                  new TextRun({
                    text: cleanItem,
                    size: (style.fontSize || 12) * 2,
                    font: style.fontFamily || 'Arial'
                  })
                ],
                bullet: { level: 0 }
              })
            )
          }
          break

        case 'table':
          // Render table as simple text paragraphs for now
          const rows = element.content.split('\n')
          for (const row of rows) {
            paragraphs.push(
              new Paragraph({
                children: [
                  new TextRun({
                    text: row,
                    size: (style.fontSize || 12) * 2,
                    font: 'Courier New'
                  })
                ]
              })
            )
          }
          break
      }
    }

    return paragraphs
  }

  private getHeadingLevel(level: number): typeof HeadingLevel[keyof typeof HeadingLevel] {
    const levels: Record<number, typeof HeadingLevel[keyof typeof HeadingLevel]> = {
      1: HeadingLevel.HEADING_1,
      2: HeadingLevel.HEADING_2,
      3: HeadingLevel.HEADING_3,
      4: HeadingLevel.HEADING_4,
      5: HeadingLevel.HEADING_5,
      6: HeadingLevel.HEADING_6
    }
    return levels[level] || HeadingLevel.HEADING_1
  }

  private getWordAlignment(align?: string): typeof AlignmentType[keyof typeof AlignmentType] {
    const alignments: Record<string, typeof AlignmentType[keyof typeof AlignmentType]> = {
      left: AlignmentType.LEFT,
      center: AlignmentType.CENTER,
      right: AlignmentType.RIGHT,
      justify: AlignmentType.JUSTIFIED
    }
    return alignments[align || 'left'] || AlignmentType.LEFT
  }

  async toMarkdown(filePath: string, document: ExportDocument): Promise<void> {
    const { pages } = document
    let markdown = ''

    for (const page of pages) {
      for (const element of page.elements) {
        switch (element.type) {
          case 'heading':
            const hashes = '#'.repeat(element.level || 1)
            markdown += `${hashes} ${element.content}\n\n`
            break

          case 'paragraph':
            markdown += `${element.content}\n\n`
            break

          case 'list':
            const items = element.content.split('\n')
            for (const item of items) {
              const cleanItem = item.replace(/^[-•*]\s*/, '').replace(/^\d+[.)]\s*/, '')
              markdown += `- ${cleanItem}\n`
            }
            markdown += '\n'
            break

          case 'table':
            // Convert to markdown table if possible
            const rows = element.content.split('\n')
            if (rows.length > 0) {
              const cells = rows[0].split(/\t|\|/).filter(c => c.trim())
              if (cells.length > 0) {
                markdown += `| ${cells.join(' | ')} |\n`
                markdown += `| ${cells.map(() => '---').join(' | ')} |\n`
                for (let i = 1; i < rows.length; i++) {
                  const rowCells = rows[i].split(/\t|\|/).filter(c => c.trim())
                  markdown += `| ${rowCells.join(' | ')} |\n`
                }
                markdown += '\n'
              }
            }
            break
        }
      }

      // Page break marker
      if (page.pageNumber < pages.length) {
        markdown += '---\n\n'
      }
    }

    fs.writeFileSync(filePath, markdown.trim(), 'utf-8')
  }

  private getElementStyle(element: DocumentElement, layout: LayoutConfig): ElementStyle {
    if (element.type === 'heading' && element.level) {
      return {
        ...layout.defaultStyle,
        ...layout.headingStyles[element.level],
        ...element.style,
        color: layout.colorScheme.primary
      }
    }

    if (element.type === 'paragraph') {
      return {
        ...layout.defaultStyle,
        ...layout.paragraphStyle,
        ...element.style,
        color: layout.colorScheme.text
      }
    }

    return {
      ...layout.defaultStyle,
      ...element.style,
      color: layout.colorScheme.text
    }
  }
}
