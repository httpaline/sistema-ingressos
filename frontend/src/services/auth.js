
const CHAVE_USUARIOS = 'usuarios'

async function fazerLogin(email, senha) {
  const emailNormalizado = email.trim().toLowerCase()

  // Primeiro tenta utilizar o backend.
  try {
    const resposta = await fetch('http://localhost:8080/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: emailNormalizado,
        senha,
      }),
    })

    const dados = await resposta.json()

    if (!resposta.ok) {
      throw new Error(dados.mensagem || 'E-mail ou senha inválidos.')
    }

    localStorage.setItem('token', dados.token)
    localStorage.setItem('nome', dados.nome)
    localStorage.setItem('perfil', dados.perfil)

    return dados
  } catch (error) {
    // Só utiliza a simulação quando o servidor está indisponível.
    if (!(error instanceof TypeError)) {
      throw error
    }
  }

  // Login temporário sem backend.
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

  return usuario
}

async function fazerCadastro(nome, email, senha, cpf, dataNascimento) {
  return {
    nome,
    email,
    senha,
    cpf,
    dataNascimento,
  }
}

export { fazerLogin, fazerCadastro }
