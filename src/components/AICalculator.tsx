import { useState } from 'react'
import { Calculator, Plus, Minus, Multiply, Divide, Equal } from 'lucide-react'
import { geminiService } from '@/services/gemini'

export default function AICalculator() {
  const [expression, setExpression] = useState('')
  const [result, setResult] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleCalculate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!expression.trim()) return

    setLoading(true)
    setError('')

    try {
      const response = await geminiService.calculate(expression)
      setResult(response)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Erro ao conectar com a IA Gemini. Verifique sua chave de API.'
      )
    } finally {
      setLoading(false)
    }
  }

  const handleQuickInsert = (value: string) => {
    setExpression((prev) => prev + value)
  }

  return (
    <div className="max-w-md mx-auto p-6">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center text-indigo-600">
            <Calculator size={24} />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Calculador IA</h2>
            <p className="text-sm text-gray-500">Potencializado por Gemini (Google)</p>
          </div>
        </div>

        <form onSubmit={handleCalculate} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Expressão matemática
            </label>
            <input
              type="text"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
              placeholder="Ex: 15 + 23 * 2 ou (100 / 4) + 50"
              value={expression}
              onChange={(e) => setExpression(e.target.value)}
              disabled={loading}
            />
          </div>

          <div className="grid grid-cols-4 gap-2">
            <button
              type="button"
              onClick={() => handleQuickInsert('+')}
              disabled={loading}
              className="px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-gray-700 font-medium disabled:opacity-50 disabled:pointer-events-none transition-colors"
            >
              <Plus size={18} />
            </button>
            <button
              type="button"
              onClick={() => handleQuickInsert('-')}
              disabled={loading}
              className="px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-gray-700 font-medium disabled:opacity-50 disabled:pointer-events-none transition-colors"
            >
              <Minus size={18} />
            </button>
            <button
              type="button"
              onClick={() => handleQuickInsert('*')}
              disabled={loading}
              className="px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-gray-700 font-medium disabled:opacity-50 disabled:pointer-events-none transition-colors"
            >
              <Multiply size={18} />
            </button>
            <button
              type="button"
              onClick={() => handleQuickInsert('/')}
              disabled={loading}
              className="px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-gray-700 font-medium disabled:opacity-50 disabled:pointer-events-none transition-colors"
            >
              <Divide size={18} />
            </button>
          </div>

          <button
            type="submit"
            disabled={loading || !expression.trim()}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:pointer-events-none rounded-lg text-white font-semibold transition-colors flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Calculando...
              </>
            ) : (
              <>
                <Equal size={18} />
                Calcular com IA
              </>
            )}
          </button>
        </form>
      </div>

      {result && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-green-600 font-semibold">Resultado:</span>
            <span className="text-green-800 text-sm">{result}</span>
          </div>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-red-600 font-semibold">Erro:</span>
            <span className="text-red-800 text-sm">{error}</span>
          </div>
        </div>
      )}

      {!import.meta.env.VITE_GEMINI_API_KEY && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mt-4">
          <h3 className="text-sm font-semibold text-amber-800 mb-2">⚠️ Chave de API não configurada</h3>
          <p className="text-sm text-amber-700">
            Crie um arquivo <code className="bg-amber-100 px-1 py-0.5 rounded">.env</code> na raiz do projeto com:
          </p>
          <code className="block bg-amber-100 px-2 py-1 rounded text-sm text-amber-800 mt-2">
            VITE_GEMINI_API_KEY=sua_chave_aqui
          </code>
          <p className="text-xs text-amber-600 mt-2">
            Obtenha sua chave gratuitamente em: https://aistudio.google.com/
          </p>
        </div>
      )}
    </div>
  )
}