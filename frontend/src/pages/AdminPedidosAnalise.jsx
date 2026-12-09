
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { devolverEstoquePedido } from '../services/estoque'
import './AdminPedidosAnalise.css'

function AdminPedidosAnalise() {
  const [pedidos, setPedidos] = useState([])

  useEffect(() => {
    carregarPedidos()
  }, [])

  function carregarPedidos() {
    const pedidosSalvos = JSON.parse(
      localStorage.getItem('pedidos') || '[]'
    )

    setPedidos(
      pedidosSalvos.filter(
        (pedido) => pedido.status === 'EM_ANALISE'
      )
    )
  }

  function formatarValor(valor) {
    return Number(valor || 0).toFixed(2).replace('.', ',')
  }

  function formatarData(data) {
    if (!data) return 'Não informada'

    return new Date(data).toLocaleString('pt-BR')
  }

  function aprovarPedido(id) {
    const pedidosSalvos = JSON.parse(
      localStorage.getItem('pedidos') || '[]'
    )

    const pedido = pedidosSalvos.find(
      (item) => String(item.id) === String(id)
    )

    if (!pedido || pedido.status !== 'EM_ANALISE') {
      alert('Este pedido não está mais disponível para aprovação.')
      carregarPedidos()
      return
    }

    const confirmar = window.confirm(
      `Deseja aprovar o pedido #${pedido.id}?`
    )

    if (!confirmar) return

    const pedidosAtualizados = pedidosSalvos.map((item) =>
      String(item.id) === String(id)
        ? {
            ...item,
            status: 'PAGO',
            dataAprovacao: new Date().toISOString(),
          }
        : item
    )

    localStorage.setItem(
      'pedidos',
      JSON.stringify(pedidosAtualizados)
    )

    carregarPedidos()

    alert('Pedido aprovado com sucesso!')
  }

  function recusarPedido(id) {
    const pedidosSalvos = JSON.parse(
      localStorage.getItem('pedidos') || '[]'
    )

    const pedido = pedidosSalvos.find(
      (item) => String(item.id) === String(id)
    )

    if (!pedido || pedido.status !== 'EM_ANALISE') {
      alert('Este pedido não está mais disponível para recusa.')
      carregarPedidos()
      return
    }

    const confirmar = window.confirm(
      `Deseja recusar o pedido #${pedido.id}? O estoque reservado será devolvido.`
    )

    if (!confirmar) return

    const eventosAdmin = JSON.parse(
      localStorage.getItem('eventosAdmin') || '[]'
    )

    const pedidosOriginal = localStorage.getItem('pedidos')
    const estoqueOriginal = localStorage.getItem('eventosAdmin')

    try {
      const resultado = devolverEstoquePedido(
        pedido,
        eventosAdmin
      )

      const pedidoAtualizado = {
        ...resultado.pedidoAtualizado,
        status: 'RECUSADO',
        dataRecusa: new Date().toISOString(),
      }

      const pedidosAtualizados = pedidosSalvos.map((item) =>
        String(item.id) === String(id)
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

      carregarPedidos()

      alert('Pedido recusado e estoque devolvido com sucesso!')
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

      alert(erro.message || 'Não foi possível recusar o pedido.')
    }
  }

  return (
    <main className="admin-analise-container">
      <header className="admin-analise-header">
        <div>
          <h1>Pedidos em análise</h1>
          <p>
            Compras que aguardam avaliação do administrador.
          </p>
        </div>

        <Link to="/admin">
          Voltar ao painel
        </Link>
      </header>

      <p className="admin-analise-contagem">
        Pedidos aguardando análise: <strong>{pedidos.length}</strong>
      </p>

      {pedidos.length === 0 ? (
        <section className="admin-analise-vazio">
          <h2>Nenhum pedido em análise.</h2>
          <p>
            Quando uma compra for sinalizada para análise de risco,
            ela aparecerá aqui.
          </p>
        </section>
      ) : (
        <section className="admin-analise-lista">
          {pedidos.map((pedido) => (
            <article className="admin-analise-card" key={pedido.id}>
              <h2>Pedido #{pedido.id}</h2>

              <p>
                <strong>Cliente:</strong>{' '}
                {pedido.usuarioEmail || 'Não informado'}
              </p>

              <p>
                <strong>Data da compra:</strong>{' '}
                {formatarData(pedido.dataPedido)}
              </p>

              <p>
                <strong>Pagamento:</strong>{' '}
                {pedido.metodoPagamento || 'Não informado'}
              </p>

              <h3>Ingressos</h3>

              {(pedido.itens || []).map((item, index) => (
                <div
                  className="admin-analise-item"
                  key={item.itemId || index}
                >
                  <p>
                    <strong>Evento:</strong>{' '}
                    {item.evento?.nome || 'Não informado'}
                  </p>

                  <p>
                    <strong>Setor:</strong>{' '}
                    {item.setor?.nome || 'Não informado'}
                  </p>

                  <p>
                    <strong>Quantidade:</strong> {item.quantidade}
                  </p>

                  <p>
                    <strong>Subtotal:</strong> R${' '}
                    {formatarValor(item.total)}
                  </p>
                </div>
              ))}

              <p className="admin-analise-total">
                Total: R$ {formatarValor(pedido.total)}
              </p>

              <span className="admin-analise-status">
                Em análise de risco
              </span>

              <div className="admin-analise-acoes">
                <button
                  type="button"
                  className="admin-analise-aprovar"
                  onClick={() => aprovarPedido(pedido.id)}
                >
                  Aprovar pedido
                </button>

                <button
                  type="button"
                  className="admin-analise-recusar"
                  onClick={() => recusarPedido(pedido.id)}
                >
                  Recusar pedido
                </button>
              </div>
            </article>
          ))}
        </section>
      )}
    </main>
  )
}

export default AdminPedidosAnalise
