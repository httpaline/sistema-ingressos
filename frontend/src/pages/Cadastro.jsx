import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Topo from '../components/Topo'
import Gravura from '../components/Gravura'
import CampoSenha from '../components/CampoSenha'
import { fazerCadastro } from '../services/auth'
import './Login.css'

// Mostra o CPF como 000.000.000-00 enquanto a pessoa digita; a API recebe só os números
function formatarCpf(numeros) {
  return numeros
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2')
}

function Cadastro() {
  const location = useLocation()

  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [cpf, setCpf] = useState('')
  const [dataNascimento, setDataNascimento] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [sucesso, setSucesso] = useState('')
  const [carregando, setCarregando] = useState(false)

  async function cadastrar(event) {
    event.preventDefault()
    setErro('')
    setSucesso('')
    setCarregando(true)

    try {
      await fazerCadastro(nome, email, senha, cpf, dataNascimento)
      setSucesso('Conta criada! Agora é só entrar.')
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
            <Gravura tema="festa" titulo="Festa com bandeirinhas" />
          </div>

          <p className="rotulo">Primeira vez</p>
          <h1 className="serif">Crie sua conta</h1>

          <form onSubmit={cadastrar} className="acesso-form">
            <label htmlFor="nome">Nome completo</label>
            <input type="text" id="nome" value={nome} onChange={(e) => setNome(e.target.value)} required />

            <label htmlFor="email">E-mail</label>
            <input type="email" id="email" value={email} onChange={(e) => setEmail(e.target.value)} required />

            <div className="acesso-duplo">
              <div>
                <label htmlFor="cpf">CPF</label>
                <input
                  type="text"
                  id="cpf"
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder="000.000.000-00"
                  value={formatarCpf(cpf)}
                  onChange={(e) => {
                    const numeros = e.target.value.replace(/\D/g, '').slice(0, 11)
                    setCpf(numeros)
                    e.target.setCustomValidity(
                      numeros.length === 11 ? '' : `O CPF tem 11 números (faltam ${11 - numeros.length})`
                    )
                  }}
                  onInvalid={(e) => {
                    if (!e.target.validationMessage.startsWith('O CPF')) {
                      e.target.setCustomValidity('Digite os 11 números do CPF')
                    }
                  }}
                  required
                />
              </div>
              <div>
                <label htmlFor="dataNascimento">Nascimento</label>
                <input type="date" id="dataNascimento" value={dataNascimento} onChange={(e) => setDataNascimento(e.target.value)} required />
              </div>
            </div>

            <label htmlFor="senha">Senha</label>
            <CampoSenha id="senha" value={senha} onChange={(e) => setSenha(e.target.value)} autoComplete="new-password" />

            {erro && <p className="mensagem-erro">{erro}</p>}
            {sucesso && <p className="mensagem-sucesso">{sucesso}</p>}

            <button type="submit" className="botao" disabled={carregando}>
              {carregando ? 'Criando…' : 'Criar conta'}
            </button>
          </form>

          <p className="acesso-troca mono">
            Já tem conta? <Link to="/login" state={location.state}>Entrar</Link>
          </p>
        </section>
      </main>
    </div>
  )
}

export default Cadastro
