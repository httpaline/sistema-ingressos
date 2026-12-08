
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import './Compra.css'
import Header from '../components/Header'
import {
  buscarCarrinho,
  removerDoCarrinho,
  limparCarrinho,
} from '../services/carrinho'

function Compra() {
  const navigate = useNavigate()

  const [itens, setItens] = useState(() => buscarCarrinho())

  const totalCompra = itens.reduce(
    (total, item) => total + item.total,
    0
  )

  function adicionarMaisItens() {
    navigate('/')
  }

  function removerItem(itemId) {
    const confirmar = window.confirm(
      'Deseja remover este ingresso do carrinho?'
    )

    if (!confirmar) return

    const carrinhoAtualizado = removerDoCarrinho(itemId)
    setItens(carrinhoAtualizado)
  }

  function esvaziarCarrinho() {
    const confirmar = window.confirm(
      'Tem certeza que deseja esvaziar todo o carrinho?'
    )

    if (!confirmar) return

    limparCarrinho()
    setItens([])
  }

  function irParaPagamento() {
    navigate('/pagamento', {
      state: {
        compra: itens,
        total: totalCompra,
      },
    })
  }

  function formatarValor(valor) {
    return valor.toFixed(2).replace('.', ',')
  }

  if (itens.length === 0) {
    return (
      <main className="compra-container">
        <Header pagina="detalhes" />

        <section className="compra-card">
          <span className="carrinho-icone">🛒</span>

          <h2>Seu carrinho está vazio.</h2>

          <p>Escolha seus eventos e adicione ingressos ao carrinho.</p>

          <Link to="/" className="compra-voltar">
            Ver eventos
          </Link>
        </section>
      </main>
    )
  }

  return (
    <main className="compra-container">
      <Header pagina="detalhes" />

      <section className="compra-card">
        <h1>Meu carrinho</h1>

        <p>Confira os ingressos selecionados antes de continuar.</p>

        {itens.map((item) => (
          <div className="compra-resumo" key={item.itemId}>
            <h2>{item.evento.nome}</h2>

            <p>
              <strong>Setor:</strong> {item.setor.nome}
            </p>

            <p>
              <strong>Quantidade:</strong> {item.quantidade}
            </p>

            <p>
              <strong>Valor unitário:</strong>{' '}
              R$ {formatarValor(item.setor.preco)}
            </p>

            <h3>
              Subtotal: R$ {formatarValor(item.total)}
            </h3>

            <button
              type="button"
              className="botao-remover"
              onClick={() => removerItem(item.itemId)}
            >
              <span>🗑️</span>
              Remover item
            </button>
          </div>
        ))}

        <div className="compra-total-geral">
          <h2>
            Total da compra: R$ {formatarValor(totalCompra)}
          </h2>
        </div>

        <button
          type="button"
          className="botao-esvaziar"
          onClick={esvaziarCarrinho}
        >
          <span>🗑️</span>
          Esvaziar carrinho
        </button>

        <div className="compra-acoes">
          <button
            type="button"
            className="botao-adicionar"
            onClick={adicionarMaisItens}
          >
            Adicionar mais itens
          </button>

          <button
            type="button"
            className="botao-comprar"
            onClick={irParaPagamento}
          >
            Comprar
          </button>
        </div>

        <Link to="/" className="compra-voltar">
          Voltar aos eventos
        </Link>
      </section>
    </main>
  )
}

export default Compra
