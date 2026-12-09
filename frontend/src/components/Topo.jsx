import { Link, NavLink, useNavigate } from 'react-router-dom'
import './Topo.css'

// Ícone: ingresso vinho com canhoto picotado e estrela dourada
export function LogoCelebra({ tamanho = 30 }) {
  return (
    <span className="logo-celebra" style={{ fontSize: tamanho }}>
      <svg width={tamanho * 1.45} height={tamanho * 0.92} viewBox="0 0 110 70" aria-hidden="true">
        <path
          d="M8 0 H25 A7 7 0 0 0 39 0 H102 A8 8 0 0 0 110 8 V62 A8 8 0 0 0 102 70 H39 A7 7 0 0 0 25 70 H8 A8 8 0 0 0 0 62 V8 A8 8 0 0 0 8 0 Z"
          fill="var(--vinho-claro)"
        />
        <line x1="32" y1="12" x2="32" y2="58" stroke="var(--ouro)" strokeWidth="3" strokeDasharray="5 5" />
        <path d="M71 11 Q71 35 95 35 Q71 35 71 59 Q71 35 47 35 Q71 35 71 11 Z" fill="var(--ouro)" />
      </svg>
      Celebra
    </span>
  )
}

function Topo() {
  const navigate = useNavigate()
  const nome = localStorage.getItem('nome')
  const logada = Boolean(localStorage.getItem('token'))
  const perfil = localStorage.getItem('perfil')

  function sair() {
    localStorage.removeItem('token')
    localStorage.removeItem('nome')
    localStorage.removeItem('perfil')
    localStorage.removeItem('email')
    navigate('/')
  }

  return (
    <header className="topo">
      <Link to="/" className="topo-marca" aria-label="Celebra, página inicial">
        <LogoCelebra />
      </Link>

      <nav className="topo-nav">
        <NavLink to="/" end>Eventos</NavLink>
        {logada ? (
          <>
            {perfil === 'CLIENTE' && <NavLink to="/meus-pedidos">Meus ingressos</NavLink>}
            {perfil === 'ADMIN' && <NavLink to="/admin/analise">Análise</NavLink>}
            {(perfil === 'PORTARIA' || perfil === 'ADMIN') && <NavLink to="/portaria">Portaria</NavLink>}
            <span className="topo-ola">Olá, {nome?.split(' ')[0] || 'cliente'}</span>
            <button type="button" onClick={sair}>Sair</button>
          </>
        ) : (
          <>
            <NavLink to="/login">Entrar</NavLink>
            <Link to="/cadastro" className="topo-destaque">Criar conta</Link>
          </>
        )}
      </nav>
    </header>
  )
}

export default Topo
