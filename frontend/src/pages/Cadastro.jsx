
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { fazerCadastro } from '../services/auth'
import './Cadastro.css'

function Cadastro() {
  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [cpf, setCpf] = useState('')
  const [dataNascimento, setDataNascimento] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [sucesso, setSucesso] = useState('')
  const [carregando, setCarregando] = useState(false)

  async function handleCadastro(event) {
    event.preventDefault()

    setErro('')
    setSucesso('')
    setCarregando(true)

    try {
      await fazerCadastro(nome, email, senha, cpf, dataNascimento)
      setSucesso('Cadastro realizado com sucesso! Faça seu login.')
    } catch (error) {
      setErro(error.message)
    } finally {
      setCarregando(false)
    }
  }

  return (
    <main className="cadastro-container">
      <section className="cadastro-card">
        <h1>Crie sua conta</h1>
        <p>Preencha seus dados para começar.</p>

        <form onSubmit={handleCadastro}>
          <label htmlFor="nome">Nome completo</label>
          <input
            type="text"
            id="nome"
            value={nome}
            onChange={(event) => setNome(event.target.value)}
            required
          />

          <label htmlFor="email">E-mail</label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />

          <label htmlFor="cpf">CPF</label>
          <input
                type="text"
                id="cpf"
                inputMode="numeric"
                pattern="[0-9]{11}"
                maxLength={11}
                value={cpf}
                onChange={(event) => setCpf(event.target.value.replace(/\D/g, '').slice(0, 11))}
                placeholder="Somente números"
                required
            />

          <label htmlFor="dataNascimento">Data de nascimento</label>
          <input
            type="date"
            id="dataNascimento"
            value={dataNascimento}
            onChange={(event) => setDataNascimento(event.target.value)}
            required
          />

          <label htmlFor="senha">Senha</label>
          <input
            type="password"
            id="senha"
            value={senha}
            onChange={(event) => setSenha(event.target.value)}
            required
          />

          {erro && <p className="mensagem-erro">{erro}</p>}
          {sucesso && <p className="mensagem-sucesso">{sucesso}</p>}

          <button type="submit" disabled={carregando}>
            {carregando ? 'Cadastrando...' : 'Criar conta'}
          </button>
        </form>

        <p className="cadastro-login">
          Já tem uma conta? <Link to="/login">Entrar</Link>
        </p>
      </section>
    </main>
  )
}

export default Cadastro
