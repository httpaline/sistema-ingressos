
import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { devolverEstoquePedido } from '../services/estoque'
import './MeusPedidos.css'

function MeusPedidos() {
  const navigate = useNavigate()

  const emailUsuario = (
    localStorage.getItem('email') || ''
  ).toLowerCase()

  const [agora, setAgora] = useState(Date.now())

  const [pedidos, setPedidos] = useState(() => {
    const pedidosSalvos = JSON.parse(
      localStorage.getItem('pedidos') || '[]'
    )

    return pedidosSalvos.filter(
      (pedido) =>
        pedido.usuarioEmail?.toLowerCase() === emailUsuario
    )
  })

  function formatarValor(valor) {
    return Number(valor || 0).toFixed(2).replace('.', ',')
  }

  function formatarData(data) {
    if (!data) return 'Não informada'

    return new Date(data).toLocaleString('pt-BR')
  }

  function formatarContagemRegressiva(dataExpiracao) {
    if (!dataExpiracao) return 'Prazo não informado'

    const diferenca =
      new Date(dataExpiracao).getTime() - agora

    if (Number.isNaN(diferenca)) {
      return 'Prazo inválido'
    }

    if (diferenca <= 0) {
      return '00:00'
    }

    const segundosTotais = Math.floor(diferenca / 1000)
    const minutos = Math.floor(segundosTotais / 60)
    const segundos = segundosTotais % 60

    return `${String(minutos).padStart(2, '0')}:${String(
      segundos
    ).padStart(2, '0')}`
  }

  function processarPedidosExpirados() {
    try {
      const pedidosSalvos = JSON.parse(
        localStorage.getItem('pedidos') || '[]'
      )

      const eventosAdmin = JSON.parse(
        localStorage.getItem('eventosAdmin') || '[]'
      )

      if (
        !Array.isArray(pedidosSalvos) ||
        !Array.isArray(eventosAdmin)
      ) {
        throw new Error('Dados dos pedidos ou eventos inválidos.')
      }

      let eventosAtualizados = eventosAdmin
      let houveExpiracao = false

      const pedidosAtualizados = pedidosSalvos.map((pedido) => {
        const pertenceAoUsuario =
          pedido.usuarioEmail?.toLowerCase() === emailUsuario

        if (
          !pertenceAoUsuario ||
          pedido.status !== 'AGUARDANDO_PAGAMENTO'
        ) {
          return pedido
        }

        const expiracao = new Date(
          pedido.dataExpiracao
        ).getTime()

        if (
          Number.isNaN(expiracao) ||
          expiracao > Date.now()
        ) {
          return pedido
        }

        const resultado = devolverEstoquePedido(
          pedido,
          eventosAtualizados
        )

        eventosAtualizados = resultado.eventosAtualizados
        houveExpiracao = true

        return {
          ...resultado.pedidoAtualizado,
          status: 'EXPIRADO',
        }
      })

      if (houveExpiracao) {
        const estoqueOriginal = localStorage.getItem('eventosAdmin')
        const pedidosOriginal = localStorage.getItem('pedidos')

        try {
          localStorage.setItem(
            'eventosAdmin',
            JSON.stringify(eventosAtualizados)
          )

          localStorage.setItem(
            'pedidos',
            JSON.stringify(pedidosAtualizados)
          )

          setPedidos(
            pedidosAtualizados.filter(
              (pedido) =>
                pedido.usuarioEmail?.toLowerCase() === emailUsuario
            )
          )
        } catch (erro) {
          if (estoqueOriginal !== null) {
            localStorage.setItem('eventosAdmin', estoqueOriginal)
          } else {
            localStorage.removeItem('eventosAdmin')
          }

          if (pedidosOriginal !== null) {
            localStorage.setItem('pedidos', pedidosOriginal)
          } else {
            localStorage.removeItem('pedidos')
          }

          throw erro
        }
      }
    } catch (error) {
      console.error(
        'Erro ao verificar pedidos expirados:',
        error
      )
    }
  }

  useEffect(() => {
    processarPedidosExpirados()

    const intervalo = setInterval(() => {
      setAgora(Date.now())
      processarPedidosExpirados()
    }, 1000)

    return () => clearInterval(intervalo)
  }, [emailUsuario])

  function pagarPedido(pedido) {
    const expiracao = new Date(
      pedido.dataExpiracao
    ).getTime()

    if (
      pedido.status !== 'AGUARDANDO_PAGAMENTO' ||
      Number.isNaN(expiracao) ||
      expiracao <= Date.now()
    ) {
      processarPedidosExpirados()
      return
    }

    navigate('/pagamento', {
      state: {
        pedidoId: pedido.id,
      },
    })
  }

  function cancelarPedido(id) {
    const pedidosSalvos = JSON.parse(
      localStorage.getItem('pedidos') || '[]'
    )

    const pedido = pedidosSalvos.find(
      (item) =>
        String(item.id) === String(id) &&
        item.usuarioEmail?.toLowerCase() === emailUsuario
    )

    if (!pedido || pedido.status !== 'PAGO') {
      alert('Este pedido não pode ser cancelado.')
      return
    }

    const limiteCancelamento = 48 * 60 * 60 * 1000
    const agoraAtual = Date.now()

    const itensPedido = pedido.itens || []

    const eventosValidos =
      itensPedido.length > 0 &&
      itensPedido.every((item) => {
        const dataEvento = new Date(
          item.evento?.dataHora
        ).getTime()

        return (
          !Number.isNaN(dataEvento) &&
          dataEvento - agoraAtual >= limiteCancelamento
        )
      })

    if (!eventosValidos) {
      alert(
        'Não é possível cancelar este pedido. ' +
        'O cancelamento com reembolso deve ser feito ' +
        'com pelo menos 48 horas de antecedência de todos os eventos.'
      )
      return
    }

    const confirmar = window.confirm(
      'Tem certeza que deseja cancelar este pedido? ' +
      'O valor será reembolsado e os ingressos voltarão ao estoque.'
    )

    if (!confirmar) return

    const eventosAdmin = JSON.parse(
      localStorage.getItem('eventosAdmin') || '[]'
    )

    const estoqueOriginal = localStorage.getItem('eventosAdmin')
    const pedidosOriginal = localStorage.getItem('pedidos')

    try {
      const resultado = devolverEstoquePedido(
        pedido,
        eventosAdmin
      )

      const pedidoAtualizado = {
        ...resultado.pedidoAtualizado,
        status: 'REEMBOLSADO',
        valorReembolsado: pedido.total,
        dataReembolso: new Date().toISOString(),
      }

      const pedidosAtualizados = pedidosSalvos.map((item) =>
        String(item.id) === String(id) &&
        item.usuarioEmail?.toLowerCase() === emailUsuario
          ? pedidoAtualizado
          : item
      )

      localStorage.setItem(
        'eventosAdmin',
        JSON.stringify(resultado.eventosAtualizados)
      )

      localStorage.setItem(
        'pedidos',
        JSON.stringify(pedidosAtualizados)
      )

      setPedidos(
        pedidosAtualizados.filter(
          (item) =>
            item.usuarioEmail?.toLowerCase() === emailUsuario
        )
      )

      alert('Pedido cancelado e reembolso registrado com sucesso!')
    } catch (erro) {
      if (estoqueOriginal !== null) {
        localStorage.setItem('eventosAdmin', estoqueOriginal)
      } else {
        localStorage.removeItem('eventosAdmin')
      }

      if (pedidosOriginal !== null) {
        localStorage.setItem('pedidos', pedidosOriginal)
      } else {
        localStorage.removeItem('pedidos')
      }

      alert(erro.message || 'Não foi possível cancelar o pedido.')
    }
  }

  function obterNomeStatus(status) {
    const nomes = {
      AGUARDANDO_PAGAMENTO: 'Aguardando pagamento',
      EM_ANALISE: 'Em análise de risco',
      PAGO: 'Pago',
      RECUSADO: 'Compra recusada',
      CANCELADO: 'Cancelado',
      REEMBOLSADO: 'Reembolsado',
      EXPIRADO: 'Expirado',
    }

    return nomes[status] || status
  }

  return (
    <main className="pedidos-container">
      <header className="pedidos-header">
        <h1>Meus pedidos</h1>

        <Link to="/">Voltar aos eventos</Link>
      </header>

      <section className="pedidos-lista">
        {pedidos.length === 0 ? (
          <div className="pedido-card">
            <h2>Você ainda não possui pedidos.</h2>

            <p>
              Quando finalizar uma compra, seu pedido aparecerá aqui.
            </p>

            <Link to="/">Ver eventos</Link>
          </div>
        ) : (
          pedidos.map((pedido) => (
            <article className="pedido-card" key={pedido.id}>
              <div>
                <span className="pedido-numero">
                  Pedido #{pedido.id}
                </span>

                <p>
                  Data do pedido:{' '}
                  {formatarData(pedido.dataPedido)}
                </p>

                <p>
                  Forma de pagamento: {pedido.metodoPagamento}
                </p>

                <h3>Ingressos do pedido</h3>

                {(pedido.itens || []).map((item, index) => (
                  <div key={item.itemId || index}>
                    <h2>{item.evento?.nome || 'Evento'}</h2>

                    <p>
                      Data do evento:{' '}
                      {formatarData(item.evento?.dataHora)}
                    </p>

                    <p>
                      Setor: {item.setor?.nome || 'Não informado'}
                    </p>

                    <p>Quantidade: {item.quantidade}</p>

                    <p>
                      Subtotal: R$ {formatarValor(item.total)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="pedido-resumo">
                <strong>
                  Total: R$ {formatarValor(pedido.total)}
                </strong>

                <span
                  className={`pedido-status pedido-status-${(
                    pedido.status || ''
                  ).toLowerCase().replaceAll('_', '-')}`}
                >
                  {obterNomeStatus(pedido.status)}
                </span>

                {pedido.status === 'AGUARDANDO_PAGAMENTO' && (
                  <div className="pedido-prazo">
                    <p>Tempo restante para pagamento:</p>

                    <strong>
                      {formatarContagemRegressiva(
                        pedido.dataExpiracao
                      )}
                    </strong>

                    <p>
                      Seu pedido será expirado se o pagamento
                      não for realizado dentro de 15 minutos.
                    </p>

                    <button
                      type="button"
                      className="botao-cancelar"
                      onClick={() => pagarPedido(pedido)}
                      disabled={
                        !pedido.dataExpiracao ||
                        new Date(pedido.dataExpiracao).getTime() <= agora
                      }
                    >
                      Pagar agora
                    </button>
                  </div>
                )}

                {pedido.status === 'EXPIRADO' && (
                  <p>
                    O prazo de pagamento terminou. Os ingressos
                    foram devolvidos ao estoque.
                  </p>
                )}

                {pedido.status === 'EM_ANALISE' && (
                  <p>
                    Seu pagamento foi realizado. A compra está
                    aguardando análise do administrador.
                  </p>
                )}

                {pedido.status === 'RECUSADO' && (
                  <p>
                    Sua compra foi recusada pelo administrador.
                  </p>
                )}

                {pedido.status === 'REEMBOLSADO' && (
                  <p className="mensagem-reembolso">
                    Reembolso de R${' '}
                    {formatarValor(pedido.valorReembolsado)}
                    {' '}registrado.
                  </p>
                )}

                {pedido.status === 'PAGO' && (
                  <button
                    type="button"
                    className="botao-cancelar"
                    onClick={() => cancelarPedido(pedido.id)}
                  >
                    Cancelar pedido
                  </button>
                )}
              </div>
            </article>
          ))
        )}
      </section>
    </main>
  )
}

export default MeusPedidos
