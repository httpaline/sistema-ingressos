import { buscarImagem, requisicao } from './api'

// ---------- Cliente ----------

// POST /pedidos: a API confere as regras (2h antes, idade, até 4 por
// pessoa, setor esgotado), reserva os lugares por 15 minutos e gera os ingressos.
async function criarPedido(setorId, quantidade) {
  return await requisicao('/pedidos', {
    method: 'POST',
    body: JSON.stringify({ setorId, quantidade }),
  })
}

// GET /me/pedidos: do mais recente para o mais antigo.
async function buscarMeusPedidos() {
  return await requisicao('/me/pedidos')
}

// Pagamento simulado. Baixo risco: PAGO. Alto risco: EM_ANALISE (antifraude).
async function pagarPedido(pedidoId) {
  return await requisicao(`/pedidos/${pedidoId}/pagar`, { method: 'POST' })
}

// Aguardando pagamento: CANCELADO. Pago com mais de 48h: REEMBOLSADO.
async function cancelarPedido(pedidoId) {
  return await requisicao(`/pedidos/${pedidoId}/cancelar`, { method: 'POST' })
}

async function buscarQrCode(codigo) {
  return await buscarImagem(`/ingressos/${codigo}/qrcode`)
}

// ---------- Admin ----------

async function buscarPedidosEmAnalise() {
  return await requisicao('/admin/pedidos?status=EM_ANALISE')
}

// Análises já decididas. resultado: '' (todas), 'APROVADO' ou 'RECUSADO'
async function buscarHistoricoDeAnalises(resultado = '') {
  const filtro = resultado ? `?resultado=${resultado}` : ''
  return await requisicao(`/admin/pedidos/analisados${filtro}`)
}

// Sinais de risco, histórico da cliente e decisão de um pedido
async function buscarAnaliseDoPedido(pedidoId) {
  return await requisicao(`/admin/pedidos/${pedidoId}/risco`)
}

// O motivo é opcional
async function aprovarPedido(pedidoId, motivo = '') {
  return await requisicao(`/admin/pedidos/${pedidoId}/aprovar`, {
    method: 'POST',
    body: JSON.stringify({ motivo }),
  })
}

async function recusarPedido(pedidoId, motivo = '') {
  return await requisicao(`/admin/pedidos/${pedidoId}/recusar`, {
    method: 'POST',
    body: JSON.stringify({ motivo }),
  })
}

// ---------- Portaria ----------

// Portaria, passo 1: vê se o ingresso pode entrar, sem marcar
async function consultarIngresso(codigo) {
  return await requisicao(`/checkin/${encodeURIComponent(codigo.trim())}`)
}

// Portaria, passo 2: marca a entrada
async function fazerCheckin(codigo) {
  return await requisicao(`/checkin/${encodeURIComponent(codigo.trim())}`, { method: 'POST' })
}

// ---------- Assistente ----------

// Visitante manda um id aleatório da aba, para a Cele lembrar só da conversa dele
function idConversaVisitante() {
  let id = sessionStorage.getItem('conversaVisitanteId')
  if (!id) {
    id = crypto.randomUUID()
    sessionStorage.setItem('conversaVisitanteId', id)
  }
  return id
}

async function perguntarAssistente(mensagem) {
  const logada = Boolean(localStorage.getItem('token'))
  return await requisicao('/api/chat', {
    method: 'POST',
    body: JSON.stringify(logada ? { mensagem } : { mensagem, conversaId: idConversaVisitante() }),
  })
}

export {
  criarPedido,
  buscarMeusPedidos,
  pagarPedido,
  cancelarPedido,
  buscarQrCode,
  buscarPedidosEmAnalise,
  buscarAnaliseDoPedido,
  buscarHistoricoDeAnalises,
  aprovarPedido,
  recusarPedido,
  consultarIngresso,
  fazerCheckin,
  perguntarAssistente,
}
