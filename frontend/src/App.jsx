
import { Routes, Route, Navigate } from 'react-router-dom'

import Eventos from './pages/Eventos'
import EventoDetalhes from './pages/EventoDetalhes'
import Compra from './pages/Compra'
import Pagamento from './pages/Pagamento'
import MeusPedidos from './pages/MeusPedidos'
import Login from './pages/Login'
import Cadastro from './pages/Cadastro'
import MeusIngressos from './pages/MeusIngressos'
import Admin from './pages/Admin'
import Portaria from './pages/Portaria'
import AdminEventos from './pages/AdminEventos'
import AdminSetores from './pages/AdminSetores'
import AdminPedidos from './pages/AdminPedidos'
import AdminPedidosAnalise from './pages/AdminPedidosAnalise'

import AssistenteVirtual from './components/AssistenteVirtual'

import './App.css'

function App() {
  const token = localStorage.getItem('token')
  const perfil = localStorage.getItem('perfil')

  return (
    <>
      <Routes>
        {/* Páginas públicas */}
        <Route path="/" element={<Eventos />} />
        <Route path="/eventos/:id" element={<EventoDetalhes />} />
        <Route path="/compra" element={<Compra />} />
        <Route path="/pagamento" element={<Pagamento />} />

        {/* Rotas do cliente */}
        <Route
          path="/meus-pedidos"
          element={
            token && perfil === 'CLIENTE'
              ? <MeusPedidos />
              : <Navigate to="/login" replace />
          }
        />

        <Route
          path="/meus-ingressos"
          element={
            token && perfil === 'CLIENTE'
              ? <MeusIngressos />
              : <Navigate to="/login" replace />
          }
        />

        {/* Rotas administrativas */}
        <Route
          path="/admin"
          element={
            token && perfil === 'ADMIN'
              ? <Admin />
              : <Navigate to="/" replace />
          }
        />

        <Route
          path="/admin/eventos"
          element={
            token && perfil === 'ADMIN'
              ? <AdminEventos />
              : <Navigate to="/" replace />
          }
        />

        <Route
          path="/admin/eventos/:id/setores"
          element={
            token && perfil === 'ADMIN'
              ? <AdminSetores />
              : <Navigate to="/" replace />
          }
        />

        <Route
          path="/admin/pedidos"
          element={
            token && perfil === 'ADMIN'
              ? <AdminPedidos />
              : <Navigate to="/" replace />
          }
        />

        <Route
          path="/admin/pedidos/analise"
          element={
            token && perfil === 'ADMIN'
              ? <AdminPedidosAnalise />
              : <Navigate to="/" replace />
          }
        />

        {/* Portaria */}
        <Route
          path="/portaria"
          element={
            token && (perfil === 'PORTARIA' || perfil === 'ADMIN')
              ? <Portaria />
              : <Navigate to="/" replace />
          }
        />

        {/* Autenticação */}
        <Route path="/login" element={<Login />} />
        <Route path="/cadastro" element={<Cadastro />} />

        {/* Rota não encontrada */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {/* Assistente virtual exclusivo para clientes */}
      {token && perfil === 'CLIENTE' && <AssistenteVirtual />}
    </>
  )
}

export default App
