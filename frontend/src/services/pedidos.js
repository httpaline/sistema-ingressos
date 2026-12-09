import { requisicao } from './api'

// Pedidos criados neste navegador. Enquanto a Parte 4 (pagar/cancelar)
// não está na main, o pagamento é simulado e o status fica guardado aqui.
const CHAVE = 'pedidosCelebra'

function emailLogado() {
  return (localStorage.getItem('email') || '').toLowerCase()
}

function lerTodos() {
  return JSON.parse(localStorage.getItem(CHAVE) || '[]')
}

function gravarTodos(pedidos) {
  localStorage.setItem(CHAVE, JSON.stringify(pedidos))
}

// POST /pedidos: a API confere as regras (2h antes, idade, até 4 por
// pessoa, setor esgotado), reserva os lugares e gera os ingressos.
async function criarPedido(evento, setor, quantidade) {
  const pedido = await requisicao('/pedidos', {
    method: 'POST',
    body: JSON.stringify({ setorId: setor.id, quantidade }),
  })

  const local = {
    id: pedido.id,
    email: emailLogado(),
    status: pedido.status,
    evento: { id: evento.id, nome: evento.nome, dataHora: evento.dataHora, local: evento.local },
    setor: { id: setor.id, nome: setor.nome, preco: Number(setor.preco) },
    quantidade: pedido.quantidade,
    total: Number(pedido.valorTotal),
    dataExpiracao: pedido.dataExpiracao,
    ingressos: pedido.ingressos.map((i) => ({ codigo: String(i.codigo), usado: i.usado })),
  }

  gravarTodos([...lerTodos().filter((p) => p.id !== local.id), local])
  return local
}

function atualizarStatus(pedidoId, status) {
  gravarTodos(lerTodos().map((p) => (p.id === pedidoId ? { ...p, status } : p)))
}

// Pedidos da pessoa logada, com os vencidos marcados como expirados.
function meusPedidosLocais() {
  const agora = new Date()
  return lerTodos()
    .filter((p) => p.email === emailLogado())
    .map((p) =>
      p.status === 'AGUARDANDO_PAGAMENTO' && new Date(p.dataExpiracao) < agora
        ? { ...p, status: 'EXPIRADO' }
        : p
    )
    .sort((a, b) => b.id - a.id)
}

// GET /me/ingressos: ingressos de pedidos pagos que a API já conhece.
async function buscarMeusIngressos() {
  return await requisicao('/me/ingressos')
}

export { criarPedido, atualizarStatus, meusPedidosLocais, buscarMeusIngressos }
