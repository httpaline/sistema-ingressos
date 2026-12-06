
import { requisicao } from './api'

async function buscarEventos() {
  return await requisicao('/eventos')
}

async function buscarEventoPorId(id) {
  return await requisicao(`/eventos/${id}`)
}

export { buscarEventos, buscarEventoPorId }
