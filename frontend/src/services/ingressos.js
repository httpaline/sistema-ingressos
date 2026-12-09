
import { requisicao } from './api'

// Busca os ingressos do cliente autenticado.
export async function buscarMeusIngressos() {
  return await requisicao('/me/ingressos', {
    method: 'GET',
  })
}
