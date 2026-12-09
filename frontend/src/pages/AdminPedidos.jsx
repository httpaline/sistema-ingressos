
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import './AdminPedidos.css'

function AdminPedidos() {
  const [pedidos, setPedidos] = useState([])

  useEffect(() => {
    carregarPedidos()
  }, [])

  function carregarPedidos() {
    const pedidosSalvos = JSON.parse(
      localStorage.getItem('pedidos') || '[]'
    )

    setPedidos(pedidosSalvos)
  }

  function formatarValor(valor) {
    return Number(valor || 0).toFixed(2).replace('.', ',')
  }

  function formatarData(data) {
    if (!data) return 'Não informada'

    return new Date(data).toLocaleString('pt-BR')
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
    <main className="admin-container">
      <section className="admin-card">
        <header>
          <h1>Todos os pedidos</h1>

          <Link to="/admin">
            Voltar ao painel
          </Link>
        </header>

        <p>
          Consulte todas as compras realizadas na plataforma.
        </p>

        <p>
          Total de pedidos: <strong>{pedidos.length}</strong>
        </p>

        {pedidos.length === 0 ? (
          <p>Nenhum pedido cadastrado.</p>
        ) : (
          pedidos.map((pedido) => (
            <article className="admin-opcao" key={pedido.id}>
              <h2>Pedido #{pedido.id}</h2>

              <p>
                Cliente: {pedido.usuarioEmail || 'Não informado'}
              </p>

              <p>
                Data: {formatarData(pedido.dataPedido)}
              </p>

              <p>
                Pagamento: {pedido.metodoPagamento || 'Não informado'}
              </p>

              <h3>Ingressos</h3>

              {(pedido.itens || []).map((item, index) => (
                <div key={item.itemId || index}>
                  <p>
                    Evento: {item.evento?.nome || 'Não informado'}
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

              <h3>Total: R$ {formatarValor(pedido.total)}</h3>

              <p>
                Status: <strong>{obterNomeStatus(pedido.status)}</strong>
              </p>
            </article>
          ))
        )}
      </section>
    </main>
  )
}

export default AdminPedidos
