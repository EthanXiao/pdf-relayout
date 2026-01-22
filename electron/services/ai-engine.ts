import Anthropic from '@anthropic-ai/sdk'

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

export interface LayoutSuggestion {
  elementId: string
  suggestions: {
    property: string
    currentValue: unknown
    suggestedValue: unknown
    reason: string
  }[]
}

const AUDIENCE_PRESETS: Record<string, Partial<LayoutConfig>> = {
  academic: {
    pageSize: 'A4',
    margins: { top: 72, bottom: 72, left: 72, right: 72 },
    defaultStyle: {
      fontFamily: 'Times New Roman',
      fontSize: 12,
      lineHeight: 2.0,
      textAlign: 'justify'
    },
    colorScheme: {
      primary: '#000000',
      secondary: '#333333',
      accent: '#0066cc',
      background: '#ffffff',
      text: '#000000'
    }
  },
  business: {
    pageSize: 'Letter',
    margins: { top: 54, bottom: 54, left: 54, right: 54 },
    defaultStyle: {
      fontFamily: 'Arial',
      fontSize: 11,
      lineHeight: 1.5,
      textAlign: 'left'
    },
    colorScheme: {
      primary: '#1a365d',
      secondary: '#2d3748',
      accent: '#3182ce',
      background: '#ffffff',
      text: '#2d3748'
    }
  },
  casual: {
    pageSize: 'A4',
    margins: { top: 48, bottom: 48, left: 48, right: 48 },
    defaultStyle: {
      fontFamily: 'Georgia',
      fontSize: 14,
      lineHeight: 1.6,
      textAlign: 'left'
    },
    colorScheme: {
      primary: '#2d3748',
      secondary: '#4a5568',
      accent: '#48bb78',
      background: '#f7fafc',
      text: '#2d3748'
    }
  },
  presentation: {
    pageSize: 'Letter',
    orientation: 'landscape',
    margins: { top: 36, bottom: 36, left: 48, right: 48 },
    defaultStyle: {
      fontFamily: 'Helvetica',
      fontSize: 18,
      lineHeight: 1.4,
      textAlign: 'center'
    },
    colorScheme: {
      primary: '#ffffff',
      secondary: '#e2e8f0',
      accent: '#ed8936',
      background: '#1a202c',
      text: '#ffffff'
    }
  },
  technical: {
    pageSize: 'A4',
    margins: { top: 60, bottom: 60, left: 60, right: 60 },
    defaultStyle: {
      fontFamily: 'Consolas',
      fontSize: 10,
      lineHeight: 1.4,
      textAlign: 'left'
    },
    colorScheme: {
      primary: '#1e3a5f',
      secondary: '#4a5568',
      accent: '#38b2ac',
      background: '#ffffff',
      text: '#1a202c'
    }
  }
}

export class AiEngine {
  private client: Anthropic | null = null
  private apiKey: string | null = null

  setApiKey(apiKey: string): void {
    this.apiKey = apiKey
    this.client = new Anthropic({ apiKey })
  }

  async analyzeDocument(content: string, audience: string): Promise<LayoutConfig> {
    // Start with audience preset
    const preset = AUDIENCE_PRESETS[audience] || AUDIENCE_PRESETS.business
    const baseConfig = this.createBaseConfig(preset)

    // If no API key, return preset-based config
    if (!this.client || !this.apiKey) {
      return baseConfig
    }

    try {
      const response = await this.client.messages.create({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 2000,
        messages: [
          {
            role: 'user',
            content: this.buildAnalysisPrompt(content, audience, baseConfig)
          }
        ]
      })

      const responseText = response.content[0].type === 'text'
        ? response.content[0].text
        : ''

      return this.parseLayoutResponse(responseText, baseConfig)
    } catch (error) {
      console.error('AI analysis failed, using preset:', error)
      return baseConfig
    }
  }

  async generateLayoutSuggestions(
    content: string,
    currentLayout: unknown
  ): Promise<LayoutSuggestion[]> {
    if (!this.client || !this.apiKey) {
      return []
    }

    try {
      const response = await this.client.messages.create({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 2000,
        messages: [
          {
            role: 'user',
            content: this.buildSuggestionsPrompt(content, currentLayout)
          }
        ]
      })

      const responseText = response.content[0].type === 'text'
        ? response.content[0].text
        : ''

      return this.parseSuggestionsResponse(responseText)
    } catch (error) {
      console.error('Failed to generate suggestions:', error)
      return []
    }
  }

  private createBaseConfig(preset: Partial<LayoutConfig>): LayoutConfig {
    return {
      pageSize: preset.pageSize || 'A4',
      orientation: preset.orientation || 'portrait',
      margins: preset.margins || { top: 72, bottom: 72, left: 72, right: 72 },
      defaultStyle: {
        fontFamily: 'Arial',
        fontSize: 12,
        lineHeight: 1.5,
        textAlign: 'left',
        ...preset.defaultStyle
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
        lineHeight: 1.5,
        ...preset.defaultStyle
      },
      colorScheme: preset.colorScheme || {
        primary: '#000000',
        secondary: '#333333',
        accent: '#0066cc',
        background: '#ffffff',
        text: '#000000'
      }
    }
  }

  private buildAnalysisPrompt(
    content: string,
    audience: string,
    baseConfig: LayoutConfig
  ): string {
    return `Analyze this document and suggest layout improvements for a "${audience}" audience.

Document content (first 2000 chars):
${content.substring(0, 2000)}

Current base configuration:
${JSON.stringify(baseConfig, null, 2)}

Provide your suggestions as a JSON object with the same structure as the base configuration.
Focus on:
1. Font choices appropriate for the audience
2. Spacing and margins for readability
3. Color scheme that matches the document tone
4. Heading hierarchy adjustments

Return ONLY valid JSON matching the LayoutConfig structure. No explanation needed.`
  }

  private buildSuggestionsPrompt(content: string, currentLayout: unknown): string {
    return `Review this document layout and suggest specific improvements.

Document content (first 2000 chars):
${content.substring(0, 2000)}

Current layout:
${JSON.stringify(currentLayout, null, 2)}

Identify specific elements that could be improved. Return a JSON array of suggestions:
[
  {
    "elementId": "element-id",
    "suggestions": [
      {
        "property": "fontSize",
        "currentValue": 12,
        "suggestedValue": 14,
        "reason": "Increase readability for this heading"
      }
    ]
  }
]

Return ONLY valid JSON array. No explanation needed.`
  }

  private parseLayoutResponse(response: string, fallback: LayoutConfig): LayoutConfig {
    try {
      // Extract JSON from response
      const jsonMatch = response.match(/\{[\s\S]*\}/)
      if (!jsonMatch) {
        return fallback
      }

      const parsed = JSON.parse(jsonMatch[0])
      return {
        ...fallback,
        ...parsed,
        defaultStyle: { ...fallback.defaultStyle, ...parsed.defaultStyle },
        colorScheme: { ...fallback.colorScheme, ...parsed.colorScheme },
        headingStyles: { ...fallback.headingStyles, ...parsed.headingStyles }
      }
    } catch {
      return fallback
    }
  }

  private parseSuggestionsResponse(response: string): LayoutSuggestion[] {
    try {
      const jsonMatch = response.match(/\[[\s\S]*\]/)
      if (!jsonMatch) {
        return []
      }
      return JSON.parse(jsonMatch[0])
    } catch {
      return []
    }
  }
}
