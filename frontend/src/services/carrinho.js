
const CHAVE_CARRINHO = 'carrinho'

// Remove a imagem do evento para evitar duplicação no armazenamento.
function removerImagemEvento(item) {
  if (!item.evento) {
    return item
  }

  const eventoSemImagem = { ...item.evento }

  delete eventoSemImagem.imagem

  return {
    ...item,
    evento: eventoSemImagem,
  }
}

// Busca os itens do carrinho.
export function buscarCarrinho() {
  const carrinho = JSON.parse(
    localStorage.getItem(CHAVE_CARRINHO) || '[]'
  )

  const carrinhoAtualizado = carrinho.map(removerImagemEvento)

  localStorage.setItem(
    CHAVE_CARRINHO,
    JSON.stringify(carrinhoAtualizado)
  )

  return carrinhoAtualizado
}

// Adiciona um ingresso ao carrinho.
export function adicionarAoCarrinho(novoItem) {
  const carrinho = buscarCarrinho()

  const itemSemImagem = removerImagemEvento(novoItem)

  carrinho.push({
    ...itemSemImagem,
    itemId: crypto.randomUUID(),
  })

  localStorage.setItem(
    CHAVE_CARRINHO,
    JSON.stringify(carrinho)
  )

  return carrinho
}

// Remove um ingresso específico.
export function removerDoCarrinho(itemId) {
  const carrinho = buscarCarrinho()

  const novoCarrinho = carrinho.filter(
    (item) => item.itemId !== itemId
  )

  localStorage.setItem(
    CHAVE_CARRINHO,
    JSON.stringify(novoCarrinho)
  )

  return novoCarrinho
}

// Limpa todos os itens do carrinho.
export function limparCarrinho() {
  localStorage.removeItem(CHAVE_CARRINHO)
}
