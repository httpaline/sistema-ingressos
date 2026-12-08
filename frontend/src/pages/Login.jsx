
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { fazerLogin } from '../services/auth'
import './Login.css'

function Login() {
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)

  async function handleLogin(event) {
    event.preventDefault()

    setErro('')
    setCarregando(true)

    try {
      try {
        await fazerLogin(email, senha)
      } catch (error) {
        // Login temporário para demonstração enquanto a API não está disponível.
        if (error instanceof TypeError) {
          localStorage.setItem('token', 'token-demonstracao')
          localStorage.setItem('nome', email.split('@')[0])
          localStorage.setItem('perfil', 'CLIENTE')
        } else {
          throw error
        }
      }

      navigate('/')
    } catch (error) {
      setErro(error.message || 'Não foi possível entrar.')
    } finally {
      setCarregando(false)
    }
  }

  return (
    <main className="login-container">
      <section className="login-card">
        <h1>Bem-vindo de volta!</h1>
        <p>Entre na sua conta para continuar.</p>

        <form onSubmit={handleLogin}>
          <label htmlFor="email">E-mail</label>
          <input
            type="email"
            id="email"
            placeholder="Digite seu e-mail"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />

          <label htmlFor="senha">Senha</label>
          <input
            type="password"
            id="senha"
            placeholder="Digite sua senha"
            value={senha}
            onChange={(event) => setSenha(event.target.value)}
            required
          />

          {erro && <p className="mensagem-erro">{erro}</p>}

          <button type="submit" disabled={carregando}>
            {carregando ? 'Entrando...' : 'Entrar'}
          </button>
        </form>

        <p className="login-cadastro">
          Ainda não tem conta? <Link to="/cadastro">Cadastre-se</Link>
        </p>
      </section>
    </main>
  )
}

export default Login
