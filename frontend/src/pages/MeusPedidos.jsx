
import { useState } from 'react'
import { Link } from 'react-router-dom'
import './MeusPedidos.css'

const pedidosExemplo = [
  {
    id: 1,
    evento: 'Festival de Música',
    data: '20/12/2026',
    setor: 'Pista',
    quantidade: 2,
    total: 179.80,
    status: 'PAGO',
  },
  {
    id: 2,
    evento: 'Noite de Stand-up',
    data: '22/12/2026',
    setor: 'Plateia',
    quantidade: 1,
    total: 45.00,
    status: 'PAGO',
  },
]

function MeusPedidos() {
    const [pedidos, setPedidos] = useState(pedidosExemplo)

    function cancelarPedido(id) {
        const confirmar = window.confirm(
            'Tem certeza que deseja cancelar este pedido?'
        )

        if (!confirmar) return

        setPedidos((pedidosAtuais) =>
            pedidosAtuais.map((pedido) =>
            pedido.id === id
                ? {
                    ...pedido,
                    status: 'REEMBOLSADO',
                    valorReembolsado: pedido.total,
                }
                : pedido
            )
        )
    }

  return (
    
    <main className="pedidos-container">
      <header className="pedidos-header">
        <h1>Meus pedidos</h1>
        <Link to="/">Voltar aos eventos</Link>
      </header>

      <section className="pedidos-lista">
        {pedidos.map((pedido) => (
          <article className="pedido-card" key={pedido.id}>
            <div>
              <span className="pedido-numero">
                Pedido #{pedido.id}
              </span>

              <h2>{pedido.evento}</h2>

              <p>Data: {pedido.data}</p>
              <p>Setor: {pedido.setor}</p>
              <p>Quantidade: {pedido.quantidade}</p>
            </div>

            <div className="pedido-resumo">
              <strong>
                R$ {pedido.total.toFixed(2).replace('.', ',')}
              </strong>

            <span
                className={`pedido-status pedido-status-${pedido.status.toLowerCase().replaceAll('_', '-')}`}
                >
                {pedido.status}
            </span>

            {pedido.status === 'REEMBOLSADO' && (
                <p className="mensagem-reembolso">
                    Reembolso de R$ {pedido.valorReembolsado
                    ?.toFixed(2)
                    .replace('.', ',')} registrado.
                </p>
            )}

            {pedido.status === 'PAGO' && (
                <button
                    className="botao-cancelar"
                    onClick={() => cancelarPedido(pedido.id)}
                >
                    Cancelar pedido
                </button>
                )}
            </div>
          </article>
        ))}
      </section>
    </main>
  )
}

export default MeusPedidos
