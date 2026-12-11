import { Routes, Route, Navigate } from 'react-router-dom'
import Eventos from './pages/Eventos'
import EventoDetalhes from './pages/EventoDetalhes'
import Agenda from './pages/Agenda.jsx'
import Carrinho from './pages/Carrinho.jsx'
import Compra from './pages/Compra.jsx'
import MeusPedidos from './pages/MeusPedidos.jsx'
import Login from './pages/Login.jsx'
import Cadastro from './pages/Cadastro.jsx'
import Analise from './pages/Analise.jsx'
import AnaliseDetalhe from './pages/AnaliseDetalhe.jsx'
import AnaliseHistorico from './pages/AnaliseHistorico.jsx'
import Programacao from './pages/Programacao.jsx'
import Checkin from './pages/Checkin.jsx'
import ChatCelebra from './components/ChatCelebra.jsx'
import './App.css'

// Só deixa entrar quem está logada com um dos perfis da rota.
function Protegida({ perfis, children }) {
  const token = localStorage.getItem('token')
  const perfil = localStorage.getItem('perfil')

  if (!token) return <Navigate to="/login" replace />
  if (!perfis.includes(perfil)) return <Navigate to="/" replace />
  return children
}

function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<Eventos />} />
        <Route path="/agenda" element={<Agenda />} />
        <Route path="/carrinho" element={<Carrinho />} />
        <Route path="/eventos/:id" element={<EventoDetalhes />} />
        <Route path="/login" element={<Login />} />
        <Route path="/cadastro" element={<Cadastro />} />
        <Route path="/compra" element={<Protegida perfis={['CLIENTE']}><Compra /></Protegida>} />
        <Route path="/meus-pedidos" element={<Protegida perfis={['CLIENTE']}><MeusPedidos /></Protegida>} />
        <Route path="/admin/eventos" element={<Protegida perfis={['ADMIN']}><Programacao /></Protegida>} />
        <Route path="/admin/analise" element={<Protegida perfis={['ADMIN']}><Analise /></Protegida>} />
        <Route path="/admin/analise/historico" element={<Protegida perfis={['ADMIN']}><AnaliseHistorico /></Protegida>} />
        <Route path="/admin/analise/:id" element={<Protegida perfis={['ADMIN']}><AnaliseDetalhe /></Protegida>} />
        <Route path="/portaria" element={<Protegida perfis={['PORTARIA', 'ADMIN']}><Checkin /></Protegida>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <ChatCelebra />
    </>
  )
}

export default App
