import { Link } from 'react-router-dom'
import AICalculator from '@/components/AICalculator'

export default function Index() {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Bem-vindo ao Smart App</h1>
          <p className="text-gray-600 text-lg">
            O sistema está rodando com React, TypeScript, Tailwind e React Router.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <AICalculator />
        </div>

        <div className="mt-12 text-center">
          <Link
            to="/configuracoes"
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-lg text-white font-semibold transition-colors"
          >
            ⚙️ Configurar chave da API
          </Link>
        </div>
      </div>
    </div>
  )
}