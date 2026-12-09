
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

  function verificarDisponibilidade(item) {
    const eventos = JSON.parse(
      localStorage.getItem('eventosAdmin') || '[]'
    )

    const eventoAtual = eventos.find(
      (evento) =>
        String(evento.id) === String(item.evento.id)
    )

    if (!eventoAtual) {
      return {
        disponivel: false,
        mensagem: 'Evento não encontrado.',
      }
    }

    const dataEvento = new Date(eventoAtual.dataHora)
    const agora = new Date()

    if (isNaN(dataEvento.getTime())) {
      return {
        disponivel: false,
        mensagem: 'Data do evento inválida.',
      }
    }

    if (agora >= dataEvento) {
      return {
        disponivel: false,
        mensagem: 'Este evento já foi encerrado.',
      }
    }

    const encerramentoVendas = new Date(
      dataEvento.getTime() - 2 * 60 * 60 * 1000
    )

    if (agora >= encerramentoVendas) {
      return {
        disponivel: false,
        mensagem: 'As vendas encerraram 2 horas antes do evento.',
      }
    }

    if (eventoAtual.vendasAbertas === false) {
      return {
        disponivel: false,
        mensagem: 'O administrador encerrou as vendas.',
      }
    }

    const setores = eventoAtual.setores || []

    const setorAtual = setores.find(
      (setor) => String(setor.id) === String(item.setor.id)
    )

    if (!setorAtual) {
      return {
        disponivel: false,
        mensagem: 'Este setor não está mais disponível.',
      }
    }

    const quantidadeDisponivel = Number(
      setorAtual.disponiveis ?? setorAtual.disponivel ?? 0
    )

    if (quantidadeDisponivel <= 0) {
      return {
        disponivel: false,
        mensagem: 'Os ingressos deste setor estão esgotados.',
      }
    }

    if (quantidadeDisponivel < item.quantidade) {
      return {
        disponivel: false,
        mensagem: `Restam apenas ${quantidadeDisponivel} ingresso(s) neste setor.`,
      }
    }

    return {
      disponivel: true,
      mensagem: 'Ingressos disponíveis.',
    }
  }

  const itensComStatus = itens.map((item) => ({
    ...item,
    disponibilidade: verificarDisponibilidade(item),
  }))

  const existeItemIndisponivel = itensComStatus.some(
    (item) => !item.disponibilidade.disponivel
  )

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

  function irParaFinalizacao() {
    const itensAtualizados = itens.map((item) => ({
      ...item,
      disponibilidade: verificarDisponibilidade(item),
    }))

    const itemIndisponivel = itensAtualizados.find(
      (item) => !item.disponibilidade.disponivel
    )

    if (itemIndisponivel) {
      alert(
        `Não foi possível continuar a compra: ${itemIndisponivel.disponibilidade.mensagem}`
      )
      return
    }

    const token = localStorage.getItem('token')

    if (!token) {
      navigate('/login', {
        state: {
          origem: '/compra',
        },
      })
      return
    }

    navigate('/pagamento', {
      state: {
        compra: itens,
        total: totalCompra,
      },
    })
  }

  function formatarValor(valor) {
    return Number(valor).toFixed(2).replace('.', ',')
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

        {itensComStatus.map((item) => (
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

            {!item.disponibilidade.disponivel && (
              <p className="evento-mensagem-indisponivel">
                {item.disponibilidade.mensagem}
              </p>
            )}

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
            onClick={irParaFinalizacao}
            disabled={existeItemIndisponivel}
          >
            Continuar
          </button>
        </div>

        {existeItemIndisponivel && (
          <p className="evento-mensagem-indisponivel">
            Remova os ingressos indisponíveis para continuar.
          </p>
        )}

        <Link to="/" className="compra-voltar">
          Voltar aos eventos
        </Link>
      </section>
    </main>
  )
}

export default Compra
