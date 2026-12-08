
import { Link, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import './Header.css'

function Header({ pagina }) {
  const navigate = useNavigate()

  const [quantidadeCarrinho, setQuantidadeCarrinho] = useState(0)

  const estaLogado = Boolean(localStorage.getItem('token'))
  const nomeUsuario = localStorage.getItem('nome')
  const perfil = localStorage.getItem('perfil')

  useEffect(() => {
    function atualizarCarrinho() {
      const carrinho = JSON.parse(
        localStorage.getItem('carrinho') || '[]'
      )

      const quantidade = carrinho.reduce(
        (total, item) => total + Number(item.quantidade || 0),
        0
      )

      setQuantidadeCarrinho(quantidade)
    }

    atualizarCarrinho()

    window.addEventListener('storage', atualizarCarrinho)

    return () => {
      window.removeEventListener('storage', atualizarCarrinho)
    }
  }, [])

  function sair() {
    localStorage.removeItem('token')
    localStorage.removeItem('nome')
    localStorage.removeItem('perfil')

    navigate('/')
  }

  return (
    <header className="header-principal">
      <Link to="/" className="header-logo">
        <h1>Ingressos</h1>
      </Link>

      <nav>
        {estaLogado && (
          <span className="header-usuario">
            Olá, {nomeUsuario}!
          </span>
        )}

        <Link to="/compra" className="header-carrinho">
          🛒 Carrinho
          <span className="header-carrinho-quantidade">
            {quantidadeCarrinho}
          </span>
        </Link>

        {estaLogado ? (
          <>
            {perfil === 'CLIENTE' && (
              <>
                <Link to="/meus-pedidos">Meus pedidos</Link>
                <Link to="/meus-ingressos">Meus ingressos</Link>
              </>
            )}

            {perfil === 'ADMIN' && (
              <>
                <Link to="/admin/eventos">Gerenciar eventos</Link>
                <Link to="/admin/pedidos">Pedidos em análise</Link>
              </>
            )}

            {perfil === 'PORTARIA' && (
              <Link to="/portaria">Validar ingressos</Link>
            )}

            <button type="button" onClick={sair}>
              Sair
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Entrar</Link>
            <Link to="/cadastro">Criar conta</Link>
          </>
        )}
      </nav>
    </header>
  )
}

export default Header
