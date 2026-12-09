export interface GeminiResponse {
  candidates: Array<{
    content: {
      parts: Array<{ text: string }>
    }
    finishReason: string
  }>
}

class GeminiService {
  private async fetchModels(apiKey: string): Promise<string[]> {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`
    )

    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(`Gemini API error: ${response.status} ${errorText}`)
    }

    const data = await response.json()
    const models: string[] = []

    for (const model of data.models || []) {
      const name: string = model.name || ''
      const supportedMethods: string[] = model.supportedGenerationMethods || []

      // Usar apenas modelos que suportam generateContent
      if (!supportedMethods.includes('generateContent')) {
        continue
      }

      // Extrair apenas o nome do modelo (ex: "models/gemini-2.0-flash" -> "gemini-2.0-flash")
      const modelName = name.replace('models/', '')

      // Excluir modelos de TTS (text-to-speech) e outros não adequados para texto
      if (modelName.includes('tts')) {
        continue
      }

      models.push(modelName)
    }

    // Ordenar: modelos de texto mais recentes primeiro
    const priority = [
      'gemini-2.5-flash',
      'gemini-2.5-pro',
      'gemini-2.0-flash',
      'gemini-2.0-flash-lite',
      'gemini-1.5-flash-8b',
      'gemini-1.5-flash',
      'gemini-1.5-pro',
    ]
    models.sort((a, b) => {
      const aIdx = priority.indexOf(a)
      const bIdx = priority.indexOf(b)
      if (aIdx === -1 && bIdx === -1) return 0
      if (aIdx === -1) return 1
      if (bIdx === -1) return -1
      return aIdx - bIdx
    })

    return models
  }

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
    // Descobrir modelos disponíveis para esta chave
    const availableModels = await this.fetchModels(apiKey)

    if (availableModels.length === 0) {
      throw new Error(
        'Nenhum modelo de texto Gemini disponível para esta chave. Verifique se a chave tem acesso à API.'
      )
    }

    let lastError: Error | null = null

    for (const model of availableModels) {
      try {
        return await this.callModel(apiKey, model, expression)
      } catch (err) {
        lastError = err instanceof Error ? err : new Error(String(err))
        // Se o erro for 404 (modelo não encontrado), 400 (modalidade não suportada)
        // ou 503 (servidor sobrecarregado), tenta o próximo modelo
        if (
          lastError.message.includes('404') ||
          lastError.message.includes('400') ||
          lastError.message.includes('503')
        ) {
          continue
        }
        // Para outros erros (chave inválida, cota, etc.), não adianta trocar de modelo
        throw lastError
      }
    }

    throw lastError || new Error('Nenhum modelo Gemini funcionou para esta chave.')
  }
}

export const geminiService = new GeminiService()