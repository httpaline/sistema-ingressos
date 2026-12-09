
const API_URL = 'http://localhost:8080'

async function requisicao(url, options = {}) {
  const token = localStorage.getItem('token')

  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const resposta = await fetch(`${API_URL}${url}`, {
    ...options,
    headers,
  })

  const texto = await resposta.text()
  const dados = texto ? JSON.parse(texto) : null

  if (resposta.status === 401) {
    localStorage.removeItem('token')
    localStorage.removeItem('nome')
    localStorage.removeItem('perfil')
    localStorage.removeItem('email')

    window.location.href = '/login'

    throw new Error('Sua sessão expirou. Faça login novamente.')
  }

  if (!resposta.ok) {
    throw new Error(dados?.mensagem || 'Erro ao realizar requisição')
  }

  return dados
}

export { API_URL, requisicao }
