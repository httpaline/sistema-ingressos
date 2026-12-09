// Carrinho guardado no navegador (localStorage).
// Cada item é um setor de um evento; na hora de pagar, vira um pedido na API.

const CHAVE = 'carrinho'
export const LIMITE_POR_EVENTO = 4

// Avisa o topo (mesma aba) que o carrinho mudou
function salvar(itens) {
  localStorage.setItem(CHAVE, JSON.stringify(itens))
  window.dispatchEvent(new Event('carrinho'))
  return itens
}

export function buscarCarrinho() {
  try {
    return JSON.parse(localStorage.getItem(CHAVE) || '[]')
  } catch {
    return []
  }
}

export function quantidadeNoCarrinho(itens = buscarCarrinho()) {
  return itens.reduce((soma, item) => soma + item.quantidade, 0)
}

// Quantos ingressos deste evento já estão no carrinho (todos os setores)
export function quantidadeDoEvento(eventoId, itens = buscarCarrinho()) {
  return itens
    .filter((item) => item.evento.id === eventoId)
    .reduce((soma, item) => soma + item.quantidade, 0)
}

// Junta com o item do mesmo setor, se já existir
export function adicionarAoCarrinho(evento, setor, quantidade) {
  const itens = buscarCarrinho()
  const existente = itens.find((item) => item.setor.id === setor.id)

  if (existente) {
    existente.quantidade += quantidade
    return salvar(itens)
  }

  itens.push({
    evento: {
      id: evento.id,
      nome: evento.nome,
      dataHora: evento.dataHora,
      local: evento.local,
      tema: evento.tema || null,
    },
    setor: { id: setor.id, nome: setor.nome, preco: Number(setor.preco) },
    quantidade,
  })
  return salvar(itens)
}

export function removerDoCarrinho(setorId) {
  return salvar(buscarCarrinho().filter((item) => item.setor.id !== setorId))
}

export function limparCarrinho() {
  return salvar([])
}
