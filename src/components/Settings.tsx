import { useState } from 'react'
import { Save, AlertCircle, CheckCircle, Key, RefreshCw } from 'lucide-react'
import { geminiService } from '@/services/gemini'

export default function Settings() {
  const [apiKey, setApiKey] = useState(localStorage.getItem('gemini_api_key') || '')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [testing, setTesting] = useState(false)
  const [testResult, setTestResult] = useState<'idle' | 'success' | 'error'>('idle')
  const [testMessage, setTestMessage] = useState('')

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    if (!apiKey.trim()) return

    setSaving(true)
    setSaved(false)

    try {
      localStorage.setItem('gemini_api_key', apiKey.trim())
      setSaved(true)
      setTestResult('idle')
      setTestMessage('')
      setTimeout(() => setSaved(false), 3000)
    } catch (err) {
      console.error(err)
    } finally {
      setSaving(false)
    }
  }

  const handleTest = async () => {
    const key = localStorage.getItem('gemini_api_key') || apiKey.trim()
    if (!key) return

    setTesting(true)
    setTestResult('idle')
    setTestMessage('')

    try {
      await geminiService.calculate(key, '2 + 2')
      setTestResult('success')
      setTestMessage('Conexão funcionando! A chave é válida.')
    } catch (err) {
      setTestResult('error')
      setTestMessage(
        err instanceof Error ? err.message : 'Erro ao testar a chave.'
      )
    } finally {
      setTesting(false)
    }
  }

  const hasKey = !!localStorage.getItem('gemini_api_key')

  return (
    <div className="max-w-md mx-auto p-6">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600">
            <Key size={24} />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Configurações</h2>
            <p className="text-sm text-gray-500">Insira sua chave da API Gemini</p>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Chave da API Gemini
            </label>
            <input
              type="password"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              placeholder="AIzaSy..."
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              disabled={saving || testing}
            />
            <p className="text-xs text-gray-500 mt-1">
              Obtenha gratuitamente em: aistudio.google.com
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="submit"
              disabled={saving || !apiKey.trim()}
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:pointer-events-none rounded-lg text-white font-semibold transition-colors flex items-center justify-center gap-2"
            >
              {saving ? (
                <>
                  <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Salvando...
                </>
              ) : (
                <>
                  <Save size={18} />
                  Salvar chave
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleTest}
              disabled={testing || !apiKey.trim()}
              className="w-full py-3 bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:pointer-events-none rounded-lg text-gray-700 font-semibold transition-colors flex items-center justify-center gap-2"
            >
              {testing ? (
                <>
                  <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Testando...
                </>
              ) : (
                <>
                  <RefreshCw size={18} />
                  Testar conexão
                </>
              )}
            </button>
          </div>
        </form>

        {saved && (
          <div className="mt-4 bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center gap-2">
              <CheckCircle className="text-green-600" size={20} />
              <span className="text-green-800 text-sm font-medium">Chave salva com sucesso!</span>
            </div>
          </div>
        )}

        {testResult === 'success' && (
          <div className="mt-4 bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center gap-2">
              <CheckCircle className="text-green-600" size={20} />
              <span className="text-green-800 text-sm font-medium">{testMessage}</span>
            </div>
          </div>
        )}

        {testResult === 'error' && (
          <div className="mt-4 bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-center gap-2">
              <AlertCircle className="text-red-600" size={20} />
              <span className="text-red-800 text-sm font-medium">{testMessage}</span>
            </div>
          </div>
        )}

        {!hasKey && (
          <div className="mt-4 bg-amber-50 border border-amber-200 rounded-lg p-4">
            <div className="flex items-center gap-2">
              <AlertCircle className="text-amber-600" size={20} />
              <span className="text-amber-800 text-sm">
                Nenhuma chave configurada. O calculador não funcionará até salvar uma chave válida.
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}