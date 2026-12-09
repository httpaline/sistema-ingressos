import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Topo from '../components/Topo'
import Gravura from '../components/Gravura'
import CampoSenha from '../components/CampoSenha'
import { fazerLogin } from '../services/auth'
import './Login.css'

function Login() {
  const navigate = useNavigate()
  const location = useLocation()

  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)

  async function entrar(event) {
    event.preventDefault()
    setErro('')
    setCarregando(true)

    try {
      await fazerLogin(email, senha)
      // Se veio da compra, volta para ela com os mesmos dados
      const origem = location.state?.origem
      if (origem) {
        navigate(origem, { state: location.state.dadosCompra })
      } else {
        navigate('/')
      }
    } catch (error) {
      setErro(error.message)
    } finally {
      setCarregando(false)
    }
  }

  return (
    <div className="pagina">
      <Topo />

      <main className="acesso">
        <section className="acesso-cartao selo">
          <div className="acesso-faixa">
            <Gravura tema="noite" titulo="Céu estrelado" />
          </div>

          <p className="rotulo">Entrada</p>
          <h1 className="serif">Que bom te ver de novo</h1>
          {location.state?.origem && (
            <p className="acesso-dica">Entre na sua conta para finalizar a compra.</p>
          )}

          <form onSubmit={entrar} className="acesso-form">
            <label htmlFor="email">E-mail</label>
            <input type="email" id="email" value={email} onChange={(e) => setEmail(e.target.value)} required />

            <label htmlFor="senha">Senha</label>
            <CampoSenha id="senha" value={senha} onChange={(e) => setSenha(e.target.value)} autoComplete="current-password" />

            {erro && <p className="mensagem-erro">{erro}</p>}

            <button type="submit" className="botao" disabled={carregando}>
              {carregando ? 'Entrando…' : 'Entrar'}
            </button>
          </form>

          <p className="acesso-troca mono">
            Ainda não tem conta? <Link to="/cadastro" state={location.state}>Cadastre-se</Link>
          </p>
        </section>
      </main>
    </div>
  )
}

export default Login
