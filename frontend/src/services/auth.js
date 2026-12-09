
import { requisicao } from './api'

async function fazerLogin(email, senha) {
  const dados = await requisicao('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, senha }),
  })

  localStorage.setItem('token', dados.token)
  localStorage.setItem('nome', dados.nome)
  localStorage.setItem('perfil', dados.perfil)
  localStorage.setItem('email', email.trim().toLowerCase())

  return dados
}

async function fazerCadastro(nome, email, senha, cpf, dataNascimento) {
  return await requisicao('/auth/registrar', {
    method: 'POST',
    body: JSON.stringify({
      nome,
      email,
      senha,
      cpf,
      dataNascimento,
    }),
  })
}

export { fazerLogin, fazerCadastro }
