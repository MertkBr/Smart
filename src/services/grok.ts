const XAI_API_URL = 'https://api.x.ai/v1/chat/completions'

export interface GrokMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

export interface GrokRequest {
  model: string
  messages: GrokMessage[]
  temperature?: number
  max_tokens?: number
  stream?: boolean
}

export interface GrokResponse {
  id: string
  object: string
  created: number
  model: string
  choices: Array<{
    index: number
    message: GrokMessage
    finish_reason: string
  }>
  usage: {
    prompt_tokens: number
    completion_tokens: number
    total_tokens: number
  }
}

class GrokService {
  private apiKey: string

  constructor(apiKey: string) {
    this.apiKey = apiKey
  }

  async chat(request: GrokRequest): Promise<GrokResponse> {
    const response = await fetch(XAI_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: request.model ?? 'grok-3',
        messages: request.messages,
        temperature: request.temperature ?? 0.3,
        max_tokens: request.max_tokens ?? 1000,
        stream: false,
      }),
    })

    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(`Grok API error: ${response.status} ${errorText}`)
    }

    return response.json()
  }

  async calculate(expression: string): Promise<string> {
    const response = await this.chat({
      model: 'grok-3',
      messages: [
        {
          role: 'system',
          content:
            'Você é um assistente especializado em cálculos matemáticos. ' +
            'Responda APENAS com o resultado do cálculo, sem explicações adicionais. ' +
            'Se a expressão não for um cálculo válido, retorne "Expressão inválida".',
        },
        {
          role: 'user',
          content: `Calcule: ${expression}`,
        },
      ],
      temperature: 0.1,
      max_tokens: 200,
    })

    return response.choices[0]?.message?.content?.trim() || 'Erro ao calcular'
  }
}

export const grokService = new GrokService(
  import.meta.env.VITE_XAI_API_KEY || ''
)