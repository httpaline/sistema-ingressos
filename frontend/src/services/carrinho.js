
const CHAVE_CARRINHO = 'carrinho'

export function buscarCarrinho() {
  return JSON.parse(localStorage.getItem(CHAVE_CARRINHO)) || []
}

export function adicionarAoCarrinho(novoItem) {
  const carrinho = buscarCarrinho()

  carrinho.push({
    ...novoItem,
    itemId: crypto.randomUUID(),
  })

  localStorage.setItem(CHAVE_CARRINHO, JSON.stringify(carrinho))

  return carrinho
}

export function removerDoCarrinho(itemId) {
  const carrinho = buscarCarrinho()

  const novoCarrinho = carrinho.filter(
    (item) => item.itemId !== itemId
  )

  localStorage.setItem(CHAVE_CARRINHO, JSON.stringify(novoCarrinho))

  return novoCarrinho
}

export function limparCarrinho() {
  localStorage.removeItem(CHAVE_CARRINHO)
}
