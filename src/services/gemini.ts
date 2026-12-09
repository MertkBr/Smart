const MODELS = [
  'gemini-2.0-flash',
  'gemini-2.0-flash-lite',
  'gemini-1.5-flash-8b',
  'gemini-1.5-flash',
] as const

export interface GeminiResponse {
  candidates: Array<{
    content: {
      parts: Array<{ text: string }>
    }
    finishReason: string
  }>
}

class GeminiService {
  private async callModel(
    apiKey: string,
    model: string,
    expression: string
  ): Promise<string> {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`

    const response = await fetch(url, {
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

  async calculate(apiKey: string, expression: string): Promise<string> {
    let lastError: Error | null = null

    for (const model of MODELS) {
      try {
        return await this.callModel(apiKey, model, expression)
      } catch (err) {
        lastError = err instanceof Error ? err : new Error(String(err))
        // Se o erro for 404 (modelo não encontrado), tenta o próximo modelo
        if (lastError.message.includes('404')) {
          continue
        }
        // Para outros erros (chave inválida, cota, etc.), não adianta trocar de modelo
        throw lastError
      }
    }

    throw lastError || new Error('Nenhum modelo Gemini disponível para esta chave.')
  }
}

export const geminiService = new GeminiService()