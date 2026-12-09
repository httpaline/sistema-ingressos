
export function reservarEstoque(itens, eventosAdmin) {
  if (!Array.isArray(itens) || !Array.isArray(eventosAdmin)) {
    throw new Error('Dados do estoque inválidos.')
  }

  // Agrupa as quantidades por evento e setor.
  const quantidades = new Map()

  itens.forEach((item) => {
    const eventoId = String(item.evento?.id ?? '')
    const setorId = String(item.setor?.id ?? '')
    const quantidade = Number(item.quantidade)

    if (
      !eventoId ||
      !setorId ||
      !Number.isInteger(quantidade) ||
      quantidade <= 0
    ) {
      throw new Error('Há um ingresso com dados inválidos.')
    }

    const chave = JSON.stringify([eventoId, setorId])

    quantidades.set(
      chave,
      (quantidades.get(chave) || 0) + quantidade
    )
  })

  // Valida todo o estoque antes de realizar alterações.
  quantidades.forEach((quantidadeSolicitada, chave) => {
    const [eventoId, setorId] = JSON.parse(chave)

    const evento = eventosAdmin.find(
      (item) => String(item.id) === eventoId
    )

    const setor = evento?.setores?.find(
      (item) => String(item.id) === setorId
    )

    if (!setor) {
      throw new Error('Um dos setores não foi encontrado.')
    }

    const disponiveis = Number(
      setor.disponiveis ?? setor.disponivel ?? 0
    )

    if (disponiveis < quantidadeSolicitada) {
      throw new Error(
        `Estoque insuficiente para o setor ${setor.nome}.`
      )
    }
  })

  // Atualiza o estoque depois de validar todos os itens.
  const eventosAtualizados = eventosAdmin.map((evento) => ({
    ...evento,
    setores: (evento.setores || []).map((setor) => {
      const chave = JSON.stringify([
        String(evento.id),
        String(setor.id),
      ])

      const quantidadeReservada = quantidades.get(chave) || 0

      if (quantidadeReservada === 0) {
        return setor
      }

      const disponiveis =
        Number(setor.disponiveis ?? setor.disponivel ?? 0) -
        quantidadeReservada

      return {
        ...setor,
        disponiveis,
        ...(Object.hasOwn(setor, 'disponivel')
          ? { disponivel: disponiveis }
          : {}),
      }
    }),
  }))

  return eventosAtualizados
}

export function devolverEstoquePedido(pedido, eventosAdmin) {
  if (!Array.isArray(eventosAdmin)) {
    throw new Error('Dados do estoque inválidos.')
  }

  if (pedido.estoqueDevolvido) {
    return {
      pedidoAtualizado: pedido,
      eventosAtualizados: eventosAdmin,
    }
  }

  if (!Array.isArray(pedido.itens)) {
    throw new Error('Os itens do pedido são inválidos.')
  }

  const quantidades = new Map()

  pedido.itens.forEach((item) => {
    const eventoId = String(item.evento?.id ?? '')
    const setorId = String(item.setor?.id ?? '')
    const quantidade = Number(item.quantidade)

    if (
      !eventoId ||
      !setorId ||
      !Number.isInteger(quantidade) ||
      quantidade <= 0
    ) {
      throw new Error('Há um ingresso com dados inválidos no pedido.')
    }

    const chave = JSON.stringify([eventoId, setorId])

    quantidades.set(
      chave,
      (quantidades.get(chave) || 0) + quantidade
    )
  })

  // Confere se todos os setores ainda existem.
  quantidades.forEach((_, chave) => {
    const [eventoId, setorId] = JSON.parse(chave)

    const evento = eventosAdmin.find(
      (item) => String(item.id) === eventoId
    )

    const setor = evento?.setores?.find(
      (item) => String(item.id) === setorId
    )

    if (!setor) {
      throw new Error(
        'Não foi possível localizar um setor para devolver o estoque.'
      )
    }
  })

  const eventosAtualizados = eventosAdmin.map((evento) => ({
    ...evento,
    setores: (evento.setores || []).map((setor) => {
      const chave = JSON.stringify([
        String(evento.id),
        String(setor.id),
      ])

      const quantidadeDevolvida = quantidades.get(chave) || 0

      if (quantidadeDevolvida === 0) {
        return setor
      }

      const disponiveis =
        Number(setor.disponiveis ?? setor.disponivel ?? 0) +
        quantidadeDevolvida

      return {
        ...setor,
        disponiveis,
        ...(Object.hasOwn(setor, 'disponivel')
          ? { disponivel: disponiveis }
          : {}),
      }
    }),
  }))

  return {
    pedidoAtualizado: {
      ...pedido,
      estoqueDevolvido: true,
    },
    eventosAtualizados,
  }
}
