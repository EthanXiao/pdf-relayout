import fs from 'fs'
import pdfParse from 'pdf-parse'

export interface ParsedDocument {
  text: string
  pages: ParsedPage[]
  metadata: DocumentMetadata
}

export interface ParsedPage {
  pageNumber: number
  text: string
  elements: DocumentElement[]
}

export interface DocumentElement {
  id: string
  type: 'heading' | 'paragraph' | 'image' | 'table' | 'list'
  content: string
  level?: number
  style?: ElementStyle
}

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

export interface DocumentMetadata {
  title?: string
  author?: string
  pageCount: number
  createdAt?: string
}

export class PdfParser {
  async parse(filePath: string): Promise<ParsedDocument> {
    const buffer = fs.readFileSync(filePath)
    const data = await pdfParse(buffer)

    const pages = this.extractPages(data.text, data.numpages)
    const metadata: DocumentMetadata = {
      title: data.info?.Title || undefined,
      author: data.info?.Author || undefined,
      pageCount: data.numpages,
      createdAt: data.info?.CreationDate || undefined
    }

    return {
      text: data.text,
      pages,
      metadata
    }
  }

  private extractPages(fullText: string, pageCount: number): ParsedPage[] {
    // Split text by page markers or estimate based on content
    const pageTexts = this.splitIntoPages(fullText, pageCount)

    return pageTexts.map((text, index) => ({
      pageNumber: index + 1,
      text,
      elements: this.parseElements(text, index)
    }))
  }

  private splitIntoPages(text: string, pageCount: number): string[] {
    // Try to split by form feed character (common page separator)
    const formFeedSplit = text.split('\f')
    if (formFeedSplit.length === pageCount) {
      return formFeedSplit
    }

    // If no clear page markers, estimate based on content length
    const lines = text.split('\n')
    const linesPerPage = Math.ceil(lines.length / pageCount)
    const pages: string[] = []

    for (let i = 0; i < pageCount; i++) {
      const start = i * linesPerPage
      const end = Math.min(start + linesPerPage, lines.length)
      pages.push(lines.slice(start, end).join('\n'))
    }

    return pages
  }

  private parseElements(text: string, pageIndex: number): DocumentElement[] {
    const elements: DocumentElement[] = []
    const lines = text.split('\n').filter(line => line.trim())
    let elementIndex = 0

    let i = 0
    while (i < lines.length) {
      const line = lines[i].trim()

      if (!line) {
        i++
        continue
      }

      // Detect headings (short lines, potentially uppercase or ending without punctuation)
      if (this.isHeading(line, lines, i)) {
        const level = this.detectHeadingLevel(line)
        elements.push({
          id: `p${pageIndex}-e${elementIndex++}`,
          type: 'heading',
          content: line,
          level,
          style: this.getDefaultHeadingStyle(level)
        })
        i++
        continue
      }

      // Detect lists
      if (this.isListItem(line)) {
        const listItems: string[] = [line]
        i++
        while (i < lines.length && this.isListItem(lines[i].trim())) {
          listItems.push(lines[i].trim())
          i++
        }
        elements.push({
          id: `p${pageIndex}-e${elementIndex++}`,
          type: 'list',
          content: listItems.join('\n'),
          style: this.getDefaultParagraphStyle()
        })
        continue
      }

      // Detect table-like content
      if (this.isTableRow(line, lines, i)) {
        const tableRows: string[] = [line]
        i++
        while (i < lines.length && this.isTableRow(lines[i].trim(), lines, i)) {
          tableRows.push(lines[i].trim())
          i++
        }
        elements.push({
          id: `p${pageIndex}-e${elementIndex++}`,
          type: 'table',
          content: tableRows.join('\n'),
          style: this.getDefaultParagraphStyle()
        })
        continue
      }

      // Default: treat as paragraph
      // Collect consecutive lines that form a paragraph
      const paragraphLines: string[] = [line]
      i++
      while (i < lines.length) {
        const nextLine = lines[i].trim()
        if (!nextLine || this.isHeading(nextLine, lines, i) ||
            this.isListItem(nextLine) || this.isTableRow(nextLine, lines, i)) {
          break
        }
        paragraphLines.push(nextLine)
        i++
      }

      elements.push({
        id: `p${pageIndex}-e${elementIndex++}`,
        type: 'paragraph',
        content: paragraphLines.join(' '),
        style: this.getDefaultParagraphStyle()
      })
    }

    return elements
  }

  private isHeading(line: string, lines: string[], index: number): boolean {
    // Heuristics for heading detection:
    // 1. Short line (less than 100 chars)
    // 2. Doesn't end with typical sentence punctuation
    // 3. May be all caps or title case
    // 4. Followed by longer content

    if (line.length > 100) return false
    if (/[.,:;]$/.test(line)) return false

    // Check if it's all caps or starts with a number (like "1. Introduction")
    const isAllCaps = line === line.toUpperCase() && /[A-Z]/.test(line)
    const startsWithNumber = /^\d+\.?\s/.test(line)
    const isShort = line.length < 60

    // Check if next line is substantially different (longer, paragraph-like)
    const nextLine = lines[index + 1]?.trim()
    const followedByContent = nextLine && nextLine.length > line.length

    return (isAllCaps || startsWithNumber || isShort) && followedByContent
  }

  private detectHeadingLevel(line: string): number {
    // Detect heading level based on patterns
    if (/^#{1,6}\s/.test(line)) {
      return line.match(/^(#+)/)?.[1].length || 1
    }
    if (/^\d+\.\s/.test(line)) return 1
    if (/^\d+\.\d+\s/.test(line)) return 2
    if (/^\d+\.\d+\.\d+\s/.test(line)) return 3
    if (line === line.toUpperCase()) return 1
    return 2
  }

  private isListItem(line: string): boolean {
    return /^[-•*]\s/.test(line) ||
           /^\d+[.)]\s/.test(line) ||
           /^[a-zA-Z][.)]\s/.test(line)
  }

  private isTableRow(line: string, _lines: string[], _index: number): boolean {
    // Detect table-like structures
    // Has multiple tab or pipe separators
    const tabCount = (line.match(/\t/g) || []).length
    const pipeCount = (line.match(/\|/g) || []).length
    return tabCount >= 2 || pipeCount >= 2
  }

  private getDefaultHeadingStyle(level: number): ElementStyle {
    const sizes: Record<number, number> = {
      1: 24,
      2: 20,
      3: 18,
      4: 16,
      5: 14,
      6: 12
    }

    return {
      fontSize: sizes[level] || 16,
      fontWeight: 'bold',
      marginTop: 24,
      marginBottom: 12,
      lineHeight: 1.2
    }
  }

  private getDefaultParagraphStyle(): ElementStyle {
    return {
      fontSize: 12,
      fontWeight: 'normal',
      marginTop: 0,
      marginBottom: 12,
      lineHeight: 1.5,
      textAlign: 'justify'
    }
  }
}
