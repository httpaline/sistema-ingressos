import { useEffect, useState } from 'react'
import { buscarMeusPedidos } from '../services/pedidos'

// Mesmos status que o backend conta no limite de 4 por pessoa (RN02)
const SEGURAM_INGRESSO = ['AGUARDANDO_PAGAMENTO', 'EM_ANALISE', 'PAGO']

// Quantos ingressos a cliente logada já tem em cada evento: { [eventoId]: quantidade }
export function useJaComprados() {
  const [porEvento, setPorEvento] = useState({})

  useEffect(() => {
    if (!localStorage.getItem('token') || localStorage.getItem('perfil') !== 'CLIENTE') return
    buscarMeusPedidos()
      .then((pedidos) => {
        const contagem = {}
        for (const p of pedidos) {
          if (!SEGURAM_INGRESSO.includes(p.status)) continue
          contagem[p.evento.id] = (contagem[p.evento.id] || 0) + p.quantidade
        }
        setPorEvento(contagem)
      })
      .catch(() => {}) // sem servidor, o backend ainda barra na hora de comprar
  }, [])

  return porEvento
}
