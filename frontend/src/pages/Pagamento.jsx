
import { useState } from 'react'
import { useLocation, useNavigate, Link } from 'react-router-dom'
import Header from '../components/Header'
import './Pagamento.css'

function Pagamento() {
  const location = useLocation()
  const navigate = useNavigate()

  const compra = location.state?.compra || []

  const total = compra.reduce(
    (soma, item) => soma + Number(item.total),
    0
  )

  const [metodoPagamento, setMetodoPagamento] = useState('PIX')

  function formatarValor(valor) {
    return Number(valor).toFixed(2).replace('.', ',')
  }

  function finalizarCompra() {
    if (compra.length === 0) {
      alert('Seu carrinho está vazio.')
      navigate('/')
      return
    }

    const pedidosAtuais = JSON.parse(
      localStorage.getItem('pedidos') || '[]'
    )

    const novoPedido = {
      id: Date.now(),
      dataPedido: new Date().toISOString(),
      itens: compra,
      total,
      metodoPagamento,
      status: 'EM_ANALISE',
    }

    localStorage.setItem(
      'pedidos',
      JSON.stringify([...pedidosAtuais, novoPedido])
    )

    localStorage.removeItem('carrinho')

    alert('Pedido registrado! Aguarde a análise do administrador.')

    navigate('/meus-pedidos')
  }

  return (
    <main className="pagamento-container">
      <Header />

      <section className="pagamento-card">
        <h1>Finalizar compra</h1>

        <p>Confira os dados do seu pedido.</p>

        <div className="pagamento-itens">
          {compra.map((item) => (
            <article key={item.itemId}>
              <h3>{item.evento.nome}</h3>
              <p>Setor: {item.setor.nome}</p>
              <p>Quantidade: {item.quantidade}</p>
              <strong>
                R$ {formatarValor(item.total)}
              </strong>
            </article>
          ))}
        </div>

        <div className="pagamento-total">
          <span>Total da compra</span>
          <strong>R$ {formatarValor(total)}</strong>
        </div>

        <div className="pagamento-metodos">
          <h2>Forma de pagamento</h2>

          <label>
            <input
              type="radio"
              name="pagamento"
              value="PIX"
              checked={metodoPagamento === 'PIX'}
              onChange={(e) => setMetodoPagamento(e.target.value)}
            />
            PIX
          </label>

          <label>
            <input
              type="radio"
              name="pagamento"
              value="CARTAO"
              checked={metodoPagamento === 'CARTAO'}
              onChange={(e) => setMetodoPagamento(e.target.value)}
            />
            Cartão
          </label>
        </div>

        <button
          type="button"
          className="botao-finalizar-pagamento"
          onClick={finalizarCompra}
          disabled={compra.length === 0}
        >
          Confirmar pedido
        </button>

        <Link to="/compra" className="pagamento-voltar">
          Voltar ao carrinho
        </Link>
      </section>
    </main>
  )
}

export default Pagamento
