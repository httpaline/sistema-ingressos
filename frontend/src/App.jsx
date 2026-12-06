
import { Routes, Route } from 'react-router-dom'
import Eventos from './pages/Eventos'
import EventoDetalhes from './pages/EventoDetalhes'
import Compra from './pages/Compra.jsx'
import MeusPedidos from './pages/MeusPedidos.jsx'
import Login from './pages/Login.jsx'
import Cadastro from './pages/Cadastro.jsx'
import './App.css'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Eventos />} />
      <Route path="/eventos/:id" element={<EventoDetalhes />} />
      <Route path="/compra" element={<Compra />} />
      <Route path="/meus-pedidos" element={<MeusPedidos />} />
      <Route path="/login" element={<Login />} />
      <Route path="/cadastro" element={<Cadastro />} />
    </Routes>
  )
}

export default App
