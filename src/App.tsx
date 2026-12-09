import { HashRouter, Routes, Route } from 'react-router-dom'
import Index from './pages/Index'
import Configuracoes from './pages/Configuracoes'

function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Index />} />
        <Route path="/configuracoes" element={<Configuracoes />} />
      </Routes>
    </HashRouter>
  )
}

export default App