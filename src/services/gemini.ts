const GEMINI_API_URL =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent'

export interface GeminiRequest {
  contents: Array<{
    parts: Array<{ text: string }>
  }>
  generationConfig?: {
    temperature?: number
    maxOutputTokens?: number
    topP?: number
    topK?: number
  }
}

export interface GeminiResponse {
  candidates: Array<{
    content: {
      parts: Array<{ text: string }>
    }
    finishReason: string
  }>
}

class GeminiService {
  private apiKey: string

  constructor(apiKey: string) {
    this.apiKey = apiKey
  }

  async chat(request: GeminiRequest): Promise<GeminiResponse> {
    const response = await fetch(`${GEMINI_API_URL}?key=${this.apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: request.contents,
        generationConfig: {
          temperature: request.generationConfig?.temperature ?? 0.1,
          maxOutputTokens: request.generationConfig?.maxOutputTokens ?? 500,
          topP: request.generationConfig?.topP ?? 0.9,
          topK: request.generationConfig?.topK ?? 40,
        },
      }),
    })

    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(`Gemini API error: ${response.status} ${errorText}`)
    }

    return response.json()
  }

  async calculate(expression: string): Promise<string> {
    const response = await this.chat({
      contents: [
        {
          parts: [
            {
              text:
                'Você é um assistente especializado em cálculos matemáticos. ' +
                'Responda APENAS com o resultado do cálculo, sem explicações adicionais. ' +
                'Se a expressão não for um cálculo válido, retorne "Expressão inválida".\n\n' +
                `Expressão: ${expression}`,
            },
          ],
        },
      ],
    })

    return response.candidates[0]?.content?.parts[0]?.text?.trim() || 'Erro ao calcular'
  }
}

export const geminiService = new GeminiService(
  import.meta.env.VITE_GEMINI_API_KEY || ''
)