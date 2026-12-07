import { Link, NavLink, useNavigate } from 'react-router-dom'
import './Topo.css'

export function LogoCelebra({ tamanho = 30 }) {
  return (
    <span className="logo-celebra" style={{ fontSize: tamanho }}>
      <svg width={tamanho * 0.8} height={tamanho * 0.8} viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 1 Q12 12 23 12 Q12 12 12 23 Q12 12 1 12 Q12 12 12 1 Z" fill="var(--ouro)" />
      </svg>
      Celebra
    </span>
  )
}

function Topo() {
  const navigate = useNavigate()
  const nome = localStorage.getItem('nome')
  const logada = Boolean(localStorage.getItem('token'))

  function sair() {
    localStorage.removeItem('token')
    localStorage.removeItem('nome')
    localStorage.removeItem('perfil')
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
            <NavLink to="/meus-pedidos">Meus ingressos</NavLink>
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
