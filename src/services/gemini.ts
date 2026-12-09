const GEMINI_API_URL =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent'

export interface GeminiResponse {
  candidates: Array<{
    content: {
      parts: Array<{ text: string }>
    }
    finishReason: string
  }>
}

class GeminiService {
  async calculate(apiKey: string, expression: string): Promise<string> {
    const response = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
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
        generationConfig: {
          temperature: 0.1,
          maxOutputTokens: 500,
          topP: 0.9,
          topK: 40,
        },
      }),
    })

    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(`Gemini API error: ${response.status} ${errorText}`)
    }

    const data: GeminiResponse = await response.json()
    return data.candidates[0]?.content?.parts[0]?.text?.trim() || 'Erro ao calcular'
  }
}

export const geminiService = new GeminiService()