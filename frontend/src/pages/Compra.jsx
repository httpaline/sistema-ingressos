
import { useState } from 'react'
import { useLocation, Link } from 'react-router-dom'
import './Compra.css'

function Compra() {
  const location = useLocation()
  const compra = location.state
  const [pedidoConfirmado, setPedidoConfirmado] = useState(false)

  if (!compra) {
    return (
      <main>
        <h2>Nenhuma compra selecionada.</h2>
        <Link to="/">Voltar aos eventos</Link>
      </main>
    )
  }

  
return (
  <main className="compra-container">
    {pedidoConfirmado ? (
      <section className="compra-card">
        <h1>Pedido confirmado!</h1>

        <p>
          Sua solicitação de compra foi registrada com sucesso.
        </p>

        <h2>Resumo do pedido</h2>

        <p>Evento: {compra.evento.nome}</p>
        <p>Setor: {compra.setor.nome}</p>
        <p>Quantidade: {compra.quantidade}</p>

        <h3>
          Total: R$ {compra.total.toFixed(2).replace('.', ',')}
        </h3>

        <Link to="/">Voltar aos eventos</Link>
      </section>
    ) : (
      <section className="compra-card">
        <h1>Finalizar compra</h1>

        <p>Confira os dados do seu pedido:</p>

        <div className="compra-resumo">
          <h2>{compra.evento.nome}</h2>
          <p>Setor: {compra.setor.nome}</p>
          <p>Quantidade: {compra.quantidade}</p>

          <p>
            Valor unitário: R$ {compra.setor.preco.toFixed(2).replace('.', ',')}
          </p>

          <h3>
            Total: R$ {compra.total.toFixed(2).replace('.', ',')}
          </h3>
        </div>

        <button
          type="button"
          onClick={() => setPedidoConfirmado(true)}
        >
          Confirmar pedido
        </button>

        <Link to="/">Voltar aos eventos</Link>
      </section>
    )}
  </main>
)

}

export default Compra
