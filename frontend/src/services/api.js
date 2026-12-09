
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

  // Só derruba a sessão se havia token (senha errada no login também é 401).
  if (resposta.status === 401 && token) {
    localStorage.removeItem('token')
    localStorage.removeItem('nome')
    localStorage.removeItem('perfil')
    localStorage.removeItem('email')

    window.location.href = '/login'

    throw new Error('Sua sessão expirou. Faça login novamente.')
  }

  if (!resposta.ok) {
    // Erro de validação: o backend manda o motivo de cada campo em `campos`
    if (dados?.campos?.length) {
      throw new Error(dados.campos.map((c) => c.mensagem).join(' · '))
    }
    throw new Error(dados?.mensagem || 'Erro ao realizar requisição')
  }

  return dados
}

// Busca uma imagem protegida (ex.: QR code) enviando o token e devolve uma URL local.
// A tag <img> sozinha não envia o header Authorization.
async function buscarImagem(url) {
  const token = localStorage.getItem('token')
  const resposta = await fetch(`${API_URL}${url}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  })
  if (!resposta.ok) {
    throw new Error('Não foi possível carregar a imagem')
  }
  return URL.createObjectURL(await resposta.blob())
}

export { API_URL, requisicao, buscarImagem }
