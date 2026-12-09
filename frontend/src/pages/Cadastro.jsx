
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { fazerCadastro } from '../services/auth'
import './Cadastro.css'

function Cadastro() {
  const navigate = useNavigate()

  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [cpf, setCpf] = useState('')
  const [dataNascimento, setDataNascimento] = useState('')
  const [senha, setSenha] = useState('')
  const [confirmarSenha, setConfirmarSenha] = useState('')
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)

  function formatarCPF(valor) {
    return valor
      .replace(/\D/g, '')
      .slice(0, 11)
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d{1,2})$/, '$1-$2')
  }

  function validarCPF(valor) {
    const numero = valor.replace(/\D/g, '')

    if (numero.length !== 11 || /^(\d)\1{10}$/.test(numero)) {
      return false
    }

    let soma = 0

    for (let i = 0; i < 9; i++) {
      soma += Number(numero[i]) * (10 - i)
    }

    let digito = (soma * 10) % 11
    if (digito === 10) digito = 0

    if (digito !== Number(numero[9])) return false

    soma = 0

    for (let i = 0; i < 10; i++) {
      soma += Number(numero[i]) * (11 - i)
    }

    digito = (soma * 10) % 11
    if (digito === 10) digito = 0

    return digito === Number(numero[10])
  }

  async function handleCadastro(event) {
    event.preventDefault()
    setErro('')

    if (!validarCPF(cpf)) {
      setErro('Informe um CPF válido.')
      return
    }

    if (senha.length < 8) {
      setErro('A senha precisa ter pelo menos 8 caracteres.')
      return
    }

    if (senha !== confirmarSenha) {
      setErro('As senhas não coincidem.')
      return
    }

    if (!dataNascimento || new Date(dataNascimento) >= new Date()) {
      setErro('Informe uma data de nascimento válida.')
      return
    }

    setCarregando(true)

    try {
      const usuarios = JSON.parse(
        localStorage.getItem('usuarios') || '[]'
      )

      const cpfLimpo = cpf.replace(/\D/g, '')
      const emailNormalizado = email.trim().toLowerCase()

      const usuarioExistente = usuarios.some(
        (usuario) =>
          usuario.email?.trim().toLowerCase() === emailNormalizado ||
          usuario.cpf?.replace(/\D/g, '') === cpfLimpo
      )

      if (usuarioExistente) {
        setErro('Este e-mail ou CPF já está cadastrado.')
        return
      }

      try {
        await fazerCadastro(
          nome.trim(),
          emailNormalizado,
          senha,
          cpfLimpo,
          dataNascimento
        )
      } catch (error) {
        if (!(error instanceof TypeError)) {
          throw error
        }

        // Cadastro temporário para demonstração sem backend.
        usuarios.push({
          nome: nome.trim(),
          email: emailNormalizado,
          senha,
          cpf: cpfLimpo,
          dataNascimento,
          perfil: 'CLIENTE',
        })

        localStorage.setItem('usuarios', JSON.stringify(usuarios))
      }

      alert('Cadastro realizado com sucesso!')
      navigate('/login')
    } catch (error) {
      setErro(error.message || 'Não foi possível realizar o cadastro.')
    } finally {
      setCarregando(false)
    }
  }

  return (
    <main className="cadastro-container">
      <section className="cadastro-card">
        <h1>Crie sua conta</h1>
        <p>Preencha seus dados para começar a comprar ingressos.</p>

        <form onSubmit={handleCadastro}>
          <label htmlFor="nome">Nome completo</label>
          <input
            type="text"
            id="nome"
            placeholder="Digite seu nome completo"
            value={nome}
            onChange={(event) => setNome(event.target.value)}
            required
          />

          <label htmlFor="email">E-mail</label>
          <input
            type="email"
            id="email"
            placeholder="Digite seu e-mail"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />

          <label htmlFor="cpf">CPF</label>
          <input
            type="text"
            id="cpf"
            placeholder="000.000.000-00"
            value={cpf}
            onChange={(event) => setCpf(formatarCPF(event.target.value))}
            maxLength={14}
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
            placeholder="Mínimo de 8 caracteres"
            value={senha}
            onChange={(event) => setSenha(event.target.value)}
            minLength={8}
            required
          />

          <label htmlFor="confirmarSenha">Confirmar senha</label>
          <input
            type="password"
            id="confirmarSenha"
            placeholder="Digite a senha novamente"
            value={confirmarSenha}
            onChange={(event) => setConfirmarSenha(event.target.value)}
            required
          />

          {erro && <p className="mensagem-erro">{erro}</p>}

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
