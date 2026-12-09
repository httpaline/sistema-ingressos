
import { requisicao } from './api'

const CHAVE_USUARIOS = 'usuarios'

async function fazerLogin(email, senha) {
  const emailNormalizado = email.trim().toLowerCase()

  try {
    const dados = await requisicao('/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: emailNormalizado,
        senha,
      }),
    })

    localStorage.setItem('token', dados.token)
    localStorage.setItem('nome', dados.nome)
    localStorage.setItem('perfil', dados.perfil)
    localStorage.setItem('email', emailNormalizado)

    if (dados.dataNascimento) {
      localStorage.setItem('dataNascimento', dados.dataNascimento)
    }

    return dados
  } catch (error) {
    if (!(error instanceof TypeError)) {
      throw error
    }
  }

  const usuarios = JSON.parse(
    localStorage.getItem(CHAVE_USUARIOS) || '[]'
  )

  const usuario = usuarios.find(
    (item) =>
      item.email.toLowerCase() === emailNormalizado &&
      item.senha === senha
  )

  if (!usuario) {
    throw new Error('E-mail ou senha inválidos. Verifique seu cadastro.')
  }

  localStorage.setItem('token', 'token-demonstracao')
  localStorage.setItem('nome', usuario.nome)
  localStorage.setItem('perfil', usuario.perfil || 'CLIENTE')
  localStorage.setItem('email', emailNormalizado)

  if (usuario.dataNascimento) {
    localStorage.setItem('dataNascimento', usuario.dataNascimento)
  }

  return usuario
}

async function fazerCadastro(nome, email, senha, cpf, dataNascimento) {
  const usuarios = JSON.parse(
    localStorage.getItem(CHAVE_USUARIOS) || '[]'
  )

  const emailNormalizado = email.trim().toLowerCase()
  const cpfLimpo = cpf.replace(/\D/g, '')

  const usuarioExistente = usuarios.some(
    (usuario) =>
      usuario.email.toLowerCase() === emailNormalizado ||
      usuario.cpf.replace(/\D/g, '') === cpfLimpo
  )

  if (usuarioExistente) {
    throw new Error('Este e-mail ou CPF já está cadastrado.')
  }

  const novoUsuario = {
    nome: nome.trim(),
    email: emailNormalizado,
    senha,
    cpf: cpfLimpo,
    dataNascimento,
    perfil: 'CLIENTE',
  }

  usuarios.push(novoUsuario)
  localStorage.setItem(CHAVE_USUARIOS, JSON.stringify(usuarios))

  return novoUsuario
}

export { fazerLogin, fazerCadastro }
