import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Topo from '../components/Topo'
import Gravura from '../components/Gravura'
import QrIngresso from '../components/QrIngresso'
import CodigoBarras from '../components/CodigoBarras'
import { diaEMes, formatarHora, formatarPreco, temaDoEvento } from '../utils/formatar'
import { buscarMeusPedidos, cancelarPedido } from '../services/pedidos'
import { baixarIngressoPdf } from '../utils/ingressoPdf'
import './MeusPedidos.css'

const STATUS = {
  PAGO: { tom: 'tom-creme', texto: 'Ingresso válido', carimbo: null },
  EM_ANALISE: { tom: 'tom-marinho', texto: 'Estamos conferindo seu pagamento', carimbo: 'Em análise' },
  AGUARDANDO_PAGAMENTO: { tom: 'tom-creme', texto: 'Aguardando pagamento', carimbo: 'Pendente' },
  RECUSADO: { tom: 'tom-vinho', texto: 'Pagamento recusado', carimbo: 'Recusado' },
  CANCELADO: { tom: 'tom-vinho', texto: 'Pedido cancelado', carimbo: 'Cancelado' },
  REEMBOLSADO: { tom: 'tom-vinho', texto: 'Valor devolvido', carimbo: 'Reembolsado' },
  EXPIRADO: { tom: 'tom-vinho', texto: 'A reserva expirou', carimbo: 'Expirado' },
  USADO: { tom: 'tom-creme', texto: 'Ingresso já utilizado', carimbo: 'Utilizado' },
}

// Um pedido pago vira um bilhete por ingresso (cada um com seu QR code);
// os demais aparecem como um bilhete só, com o status do pedido.
function bilhetesDoPedido(pedido) {
  const base = {
    pedidoId: pedido.id,
    status: pedido.status,
    evento: pedido.evento.nome,
    dataHora: pedido.evento.dataHora,
    setor: pedido.setor.nome,
  }

  if (pedido.status === 'PAGO') {
    return pedido.ingressos.map((ingresso) => ({
      ...base,
      chave: ingresso.codigo,
      codigo: ingresso.codigo,
      quantidade: 1,
      total: ingresso.valorPago,
      status: ingresso.usado ? 'USADO' : 'PAGO',
    }))
  }

  return [{
    ...base,
    chave: `pedido-${pedido.id}`,
    codigo: String(pedido.id),
    quantidade: pedido.quantidade,
    total: pedido.valorTotal,
  }]
}

function tempoRestante(dataExpiracao, agora) {
  const segundos = Math.max(0, Math.round((new Date(dataExpiracao) - agora) / 1000))
  return `${String(Math.floor(segundos / 60)).padStart(2, '0')}:${String(segundos % 60).padStart(2, '0')}`
}

function MeusPedidos() {
  const navigate = useNavigate()
  const [pedidos, setPedidos] = useState(null)
  const [erro, setErro] = useState('')
  const [aviso, setAviso] = useState('')
  const [agora, setAgora] = useState(() => new Date())

  const carregar = useCallback(() => {
    return buscarMeusPedidos()
      .then((lista) => {
        setPedidos(lista)
        setErro('')
      })
      .catch((error) => setErro(error.message))
  }, [])

  useEffect(() => {
    carregar()
  }, [carregar])

  // Relógio para o "expira em" dos pedidos aguardando pagamento.
  useEffect(() => {
    const timer = setInterval(() => setAgora(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  async function cancelar(pedido) {
    const pago = pedido.status === 'PAGO'
    const texto = pago
      ? `Cancelar a compra e pedir o reembolso de ${formatarPreco(pedido.valorTotal)}?`
      : 'Cancelar este pedido? Os lugares voltam para a venda.'
    if (!window.confirm(texto)) return

    setAviso('')
    setErro('')
    try {
      const atualizado = await cancelarPedido(pedido.id)
      setAviso(
        atualizado.status === 'REEMBOLSADO'
          ? `Reembolso de ${formatarPreco(atualizado.valorReembolsado)} registrado.`
          : 'Pedido cancelado. Os lugares voltaram para a venda.'
      )
      await carregar()
    } catch (error) {
      setErro(error.message)
    }
  }

  return (
    <div className="pagina">
      <Topo />

      <main className="pedidos">
        <header className="pedidos-cabecalho">
          <p className="rotulo">Sua gaveta de ingressos</p>
          <h1 className="serif">Meus ingressos</h1>
        </header>

        {aviso && <p className="mensagem-sucesso pedidos-aviso" role="status">{aviso}</p>}
        {erro && <p className="mensagem-erro pedidos-aviso" role="alert">{erro}</p>}

        <div className="pedidos-lista">
          {pedidos === null && !erro && <p className="mono">Abrindo a gaveta…</p>}
          {pedidos?.length === 0 && (
            <p className="mono">Você ainda não tem ingressos. Que tal escolher uma noite?</p>
          )}

          {pedidos?.map((pedido) => {
            const aguardando =
              pedido.status === 'AGUARDANDO_PAGAMENTO' && new Date(pedido.dataExpiracao) > agora

            return (
              <section key={pedido.id} className="pedido-grupo">
                <header className="pedido-barra mono">
                  <span>Pedido #{pedido.id} · {formatarPreco(pedido.valorTotal)}</span>

                  {aguardando && (
                    <span className="pedido-acoes">
                      <span>expira em {tempoRestante(pedido.dataExpiracao, agora)}</span>
                      <button type="button" className="botao pedido-botao" onClick={() => navigate('/compra', { state: { pedido } })}>
                        Pagar
                      </button>
                      <button type="button" className="link-sutil pedido-link" onClick={() => cancelar(pedido)}>
                        Cancelar
                      </button>
                    </span>
                  )}

                  {pedido.status === 'PAGO' && (
                    <button type="button" className="link-sutil pedido-link" onClick={() => cancelar(pedido)}>
                      Cancelar e pedir reembolso
                    </button>
                  )}

                  {pedido.status === 'REEMBOLSADO' && (
                    <span>Reembolso de {formatarPreco(pedido.valorReembolsado)} registrado</span>
                  )}
                </header>

                {bilhetesDoPedido(
                  pedido.status === 'AGUARDANDO_PAGAMENTO' && !aguardando
                    ? { ...pedido, status: 'EXPIRADO' }
                    : pedido
                ).map((bilhete) => (
                  <IngressoPedido key={bilhete.chave} pedido={bilhete} />
                ))}
              </section>
            )
          })}
        </div>

        <Link to="/" className="link-sutil">← Ver mais eventos</Link>
      </main>
    </div>
  )
}

function IngressoPedido({ pedido }) {
  const info = STATUS[pedido.status] || STATUS.CANCELADO
  const { dia, mes } = diaEMes(pedido.dataHora)
  const valido = pedido.status === 'PAGO'
  const [baixando, setBaixando] = useState(false)
  const [erroPdf, setErroPdf] = useState('')

  async function baixar() {
    setBaixando(true)
    setErroPdf('')
    try {
      await baixarIngressoPdf(pedido)
    } catch {
      setErroPdf('Não foi possível gerar o PDF. Tente de novo.')
    } finally {
      setBaixando(false)
    }
  }

  return (
    <article className={`bilhete recorte ${info.tom} ${valido ? '' : 'bilhete-inativo'}`}>
      <div className="bilhete-canhoto">
        {valido ? (
          <QrIngresso codigo={pedido.codigo} tamanho={96} />
        ) : (
          <CodigoBarras codigo={pedido.codigo} largura={28} altura={110} />
        )}
        <span className="bilhete-codigo mono">
          {valido ? pedido.codigo.slice(0, 8).toUpperCase() : `#${pedido.pedidoId}`}
        </span>
      </div>

      <div className="bilhete-corpo">
        <span className="rotulo">{info.texto}</span>
        <p className="bilhete-data serif">{dia} {mes}</p>
        <h2 className="serif">{pedido.evento}</h2>
        <dl className="bilhete-ficha mono">
          <div><dt>Setor</dt><dd>{pedido.setor}</dd></div>
          <div><dt>Qtd.</dt><dd>{pedido.quantidade}</dd></div>
          <div><dt>Total</dt><dd>{formatarPreco(pedido.total)}</dd></div>
        </dl>
        <p className="bilhete-hora serif">{formatarHora(pedido.dataHora)}</p>

        {pedido.status === 'EM_ANALISE' && (
          <p className="bilhete-nota">
            Por segurança, algumas compras passam por uma conferência rápida. Seus lugares
            estão reservados e você recebe a confirmação aqui.
          </p>
        )}

        {valido && (
          <div className="bilhete-acoes">
            <button type="button" className="bilhete-baixar" onClick={baixar} disabled={baixando}>
              {baixando ? 'Gerando PDF…' : '↓ Baixar PDF'}
            </button>
            {erroPdf && <span className="bilhete-erro" role="alert">{erroPdf}</span>}
          </div>
        )}
      </div>

      <div className="bilhete-arte">
        <Gravura tema={temaDoEvento(pedido.evento)} titulo={pedido.evento} />
      </div>

      {info.carimbo && <span className="carimbo bilhete-carimbo">{info.carimbo}</span>}
    </article>
  )
}

export default MeusPedidos
