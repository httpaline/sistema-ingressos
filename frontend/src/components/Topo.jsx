import { useEffect, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { quantidadeNoCarrinho } from '../services/carrinho'
import './Topo.css'

// Ícone: ingresso vinho inclinado, fitinha dourada e brilho
export function LogoCelebra({ tamanho = 30 }) {
  return (
    <span className="logo-celebra" style={{ fontSize: tamanho }}>
      <svg width={tamanho * 1.7} height={tamanho * 1.7} viewBox="0 0 100 100" aria-hidden="true">
        <g transform="translate(4 -2) rotate(-52 50 50)">
          <path d="M14 30 H63 A7 7 0 0 0 77 30 H86 A4 4 0 0 1 90 34 V66 A4 4 0 0 1 86 70 H77 A7 7 0 0 0 63 70 H14 A4 4 0 0 1 10 66 V34 A4 4 0 0 1 14 30 Z" fill="var(--vinho-claro)" />
          <line x1="70" y1="38" x2="70" y2="64" stroke="var(--creme)" strokeWidth="2.4" strokeDasharray="4 3" />
        </g>
        <path d="M11 24.5 L24 24 L24 34 L11 34 L15.5 29.5 Z" fill="#c8891f" />
        <path d="M22 29 C30 28 35 31 36 39" fill="none" stroke="#f4bd44" strokeWidth="10" />
        <path d="M36 39 C37 45 35 49 34 54" fill="none" stroke="#c8891f" strokeWidth="6" />
        <path d="M34 54 C32 63 38 70 46 66 C53 62 55 55 62 59 C67 62 69 66 74 63" fill="none" stroke="#f4bd44" strokeWidth="10" />
        <path d="M72 58 L83 59.5 L77 63.5 L81 69 L73 68 Z" fill="#c8891f" />
        <path d="M80 72 Q80 82 90 82 Q80 82 80 92 Q80 82 70 82 Q80 82 80 72 Z" fill="#f4bd44" />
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
  const [noCarrinho, setNoCarrinho] = useState(() => quantidadeNoCarrinho())

  // Atualiza o número do carrinho quando ele muda (nesta aba ou em outra)
  useEffect(() => {
    const atualizar = () => setNoCarrinho(quantidadeNoCarrinho())
    window.addEventListener('carrinho', atualizar)
    window.addEventListener('storage', atualizar)
    return () => {
      window.removeEventListener('carrinho', atualizar)
      window.removeEventListener('storage', atualizar)
    }
  }, [])

  // Admin e portaria não compram, então não veem o carrinho
  const mostraCarrinho = !logada || perfil === 'CLIENTE'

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
        <NavLink to="/agenda">Agenda</NavLink>
        {mostraCarrinho && (
          <NavLink to="/carrinho" className="topo-carrinho" aria-label={`Carrinho, ${noCarrinho} ingresso(s)`}>
            Carrinho
            {noCarrinho > 0 && <span className="topo-carrinho-numero">{noCarrinho}</span>}
          </NavLink>
        )}
        {logada ? (
          <>
            {perfil === 'CLIENTE' && <NavLink to="/meus-pedidos">Meus ingressos</NavLink>}
            {perfil === 'ADMIN' && <NavLink to="/admin/eventos">Programação</NavLink>}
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
