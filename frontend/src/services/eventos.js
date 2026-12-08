
import { requisicao } from './api'

// Listar todos os eventos
async function buscarEventos() {
  return await requisicao('/eventos')
}

// Buscar um evento específico
async function buscarEventoPorId(id) {
  return await requisicao(`/eventos/${id}`)
}

// Cadastrar evento
async function cadastrarEvento(evento) {
  return await requisicao('/eventos', {
    method: 'POST',
    body: JSON.stringify(evento),
  })
}

// Editar evento
async function editarEvento(id, evento) {
  return await requisicao(`/eventos/${id}`, {
    method: 'PUT',
    body: JSON.stringify(evento),
  })
}

// Cancelar evento
async function cancelarEvento(id) {
  return await requisicao(`/eventos/${id}/cancelar`, {
    method: 'PATCH',
  })
}

// Cadastrar setor em um evento
async function cadastrarSetor(eventoId, setor) {
  return await requisicao(`/eventos/${eventoId}/setores`, {
    method: 'POST',
    body: JSON.stringify(setor),
  })
}

// Editar setor
async function editarSetor(setorId, setor) {
  return await requisicao(`/setores/${setorId}`, {
    method: 'PUT',
    body: JSON.stringify(setor),
  })
}

export {
  buscarEventos,
  buscarEventoPorId,
  cadastrarEvento,
  editarEvento,
  cancelarEvento,
  cadastrarSetor,
  editarSetor,
}
