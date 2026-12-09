
import { useState, useRef } from 'react'
import { useLocation, useNavigate, Link } from 'react-router-dom'
import Header from '../components/Header'
import { reservarEstoque } from '../services/estoque'
import './Pagamento.css'

function Pagamento() {
  const location = useLocation()
  const navigate = useNavigate()

  const pedidoId = location.state?.pedidoId
  const compra = location.state?.compra || []

  const [metodoPagamento, setMetodoPagamento] = useState(() => {
    if (pedidoId) {
      const pedidos = JSON.parse(
        localStorage.getItem('pedidos') || '[]'
      )

      const pedido = pedidos.find(
        (item) => item.id === pedidoId
      )

      return pedido?.metodoPagamento || 'PIX'
    }

    return 'PIX'
  })

  const [processando, setProcessando] = useState(false)
  const finalizacaoRef = useRef(false)

  const pedidoExistente = pedidoId
    ? JSON.parse(localStorage.getItem('pedidos') || '[]').find(
        (pedido) => pedido.id === pedidoId
      )
    : null

  const itensCompra = pedidoExistente
    ? pedidoExistente.itens || []
    : compra

  const total = pedidoExistente
    ? Number(pedidoExistente.total || 0)
    : compra.reduce(
        (soma, item) => soma + Number(item.total || 0),
        0
      )

  function formatarValor(valor) {
    return Number(valor || 0).toFixed(2).replace('.', ',')
  }

  function finalizarCompra() {
    if (finalizacaoRef.current) return

    finalizacaoRef.current = true
    setProcessando(true)

    let estoqueOriginal = null
    let pedidosOriginal = null

    try {
      const token = localStorage.getItem('token')
      const usuarioEmail = localStorage.getItem('email')

      if (!token || !usuarioEmail) {
        alert('Faça login novamente para continuar.')
        navigate('/login')
        return
      }

      const pedidosAtuais = JSON.parse(
        localStorage.getItem('pedidos') || '[]'
      )

      if (!Array.isArray(pedidosAtuais)) {
        throw new Error('Os dados dos pedidos estão inválidos.')
      }

      // PAGAMENTO DE UM PEDIDO JÁ CRIADO.
      if (pedidoId) {
        const pedido = pedidosAtuais.find(
          (item) =>
            item.id === pedidoId &&
            item.usuarioEmail?.toLowerCase() ===
              usuarioEmail.toLowerCase()
        )

        if (!pedido) {
          throw new Error('Pedido não encontrado.')
        }

        if (pedido.status !== 'AGUARDANDO_PAGAMENTO') {
          throw new Error(
            'Este pedido não está aguardando pagamento.'
          )
        }

        const expiracao = new Date(
          pedido.dataExpiracao
        ).getTime()

        if (
          Number.isNaN(expiracao) ||
          expiracao <= Date.now()
        ) {
          throw new Error(
            'O prazo de pagamento terminou. Este pedido não pode mais ser pago.'
          )
        }

        pedidosOriginal = localStorage.getItem('pedidos')

        const pedidosAtualizados = pedidosAtuais.map(
          (item) =>
            item.id === pedidoId
              ? {
                  ...item,
                  metodoPagamento,
                  status: 'PAGO',
                  dataPagamento: new Date().toISOString(),
                }
              : item
        )

        localStorage.setItem(
          'pedidos',
          JSON.stringify(pedidosAtualizados)
        )

        alert('Pagamento confirmado com sucesso!')
        navigate('/meus-pedidos')
        return
      }

      // CRIAÇÃO DO PEDIDO: SEM ESCOLHER FORMA DE PAGAMENTO.
      if (compra.length === 0) {
        alert('Seu carrinho está vazio.')
        navigate('/')
        return
      }

      const eventosAdmin = JSON.parse(
        localStorage.getItem('eventosAdmin') || '[]'
      )

      if (!Array.isArray(eventosAdmin)) {
        throw new Error('Os dados dos eventos estão inválidos.')
      }

      estoqueOriginal = localStorage.getItem('eventosAdmin')
      pedidosOriginal = localStorage.getItem('pedidos')

      const eventosAtualizados = reservarEstoque(
        compra,
        eventosAdmin
      )

      const agora = new Date()
      const dataExpiracao = new Date(
        agora.getTime() + 15 * 60 * 1000
      )

      const novoPedido = {
        id: Date.now(),
        usuarioEmail: usuarioEmail.toLowerCase(),
        dataPedido: agora.toISOString(),
        dataCriacao: agora.toISOString(),
        dataExpiracao: dataExpiracao.toISOString(),
        dataPagamento: null,
        dataCancelamento: null,
        itens: compra,
        total,
        metodoPagamento: null,
        status: 'AGUARDANDO_PAGAMENTO',
        estoqueDevolvido: false,
      }

      const pedidosAtualizados = [
        ...pedidosAtuais,
        novoPedido,
      ]

      localStorage.setItem(
        'eventosAdmin',
        JSON.stringify(eventosAtualizados)
      )

      localStorage.setItem(
        'pedidos',
        JSON.stringify(pedidosAtualizados)
      )

      localStorage.removeItem('carrinho')

      alert(
        'Pedido criado com sucesso! Você tem 15 minutos para realizar o pagamento.'
      )

      navigate('/meus-pedidos')
    } catch (error) {
      console.error('Erro ao processar operação:', error)

      if (estoqueOriginal !== null) {
        localStorage.setItem('eventosAdmin', estoqueOriginal)
      }

      if (pedidosOriginal !== null) {
        localStorage.setItem('pedidos', pedidosOriginal)
      }

      alert(
        error.message ||
        'Não foi possível concluir a operação. Tente novamente.'
      )
    } finally {
      finalizacaoRef.current = false
      setProcessando(false)
    }
  }

  if (pedidoId && !pedidoExistente) {
    return (
      <main className="pagamento-container">
        <Header />

        <section className="pagamento-card">
          <h1>Pedido não encontrado</h1>
          <p>Não foi possível localizar esse pedido.</p>

          <Link to="/meus-pedidos">
            Voltar aos meus pedidos
          </Link>
        </section>
      </main>
    )
  }

  return (
    <main className="pagamento-container">
      <Header />

      <section className="pagamento-card">
        <h1>
          {pedidoId ? 'Realizar pagamento' : 'Resumo do pedido'}
        </h1>

        <p>
          {pedidoId
            ? 'Escolha a forma de pagamento para concluir sua compra.'
            : 'Confira os ingressos antes de criar seu pedido.'}
        </p>

        {pedidoExistente && (
          <p>Pedido #{pedidoExistente.id}</p>
        )}

        <div className="pagamento-itens">
          {itensCompra.map((item, index) => (
            <article key={item.itemId || index}>
              <h3>{item.evento?.nome || 'Evento'}</h3>

              <p>
                Setor: {item.setor?.nome || 'Não informado'}
              </p>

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

        {pedidoId && (
          <div className="pagamento-metodos">
            <h2>Forma de pagamento</h2>

            <label>
              <input
                type="radio"
                name="pagamento"
                value="PIX"
                checked={metodoPagamento === 'PIX'}
                onChange={(e) =>
                  setMetodoPagamento(e.target.value)
                }
                disabled={processando}
              />
              PIX
            </label>

            <label>
              <input
                type="radio"
                name="pagamento"
                value="CARTAO"
                checked={metodoPagamento === 'CARTAO'}
                onChange={(e) =>
                  setMetodoPagamento(e.target.value)
                }
                disabled={processando}
              />
              Cartão
            </label>
          </div>
        )}

        <button
          type="button"
          className="botao-finalizar-pagamento"
          onClick={finalizarCompra}
          disabled={
            processando ||
            (pedidoId
              ? pedidoExistente?.status !== 'AGUARDANDO_PAGAMENTO'
              : compra.length === 0)
          }
        >
          {processando
            ? 'Processando...'
            : pedidoId
              ? 'Confirmar pagamento'
              : 'Criar pedido'}
        </button>

        <Link
          to={pedidoId ? '/meus-pedidos' : '/compra'}
          className="pagamento-voltar"
        >
          {pedidoId
            ? 'Voltar aos meus pedidos'
            : 'Voltar ao carrinho'}
        </Link>
      </section>
    </main>
  )
}

export default Pagamento
