import { useEffect, useState } from 'react'
import { useLocation, useNavigate, Link } from 'react-router-dom'
import ElasBankLogo from '../components/ElasBankLogo'
import { formatarPreco } from '../utils/formatar'
import { cancelarPedido, pagarPedido } from '../services/pedidos'
import './Compra.css'

// RN12: o pedido expira em 15 minutos se não for pago.
// O prazo vem da API (dataExpiracao do pedido criado).
function segundosAte(data) {
  return Math.max(0, Math.round((new Date(data) - new Date()) / 1000))
}

function Compra() {
  const location = useLocation()
  const navigate = useNavigate()
  // Um pedido (Comprar agora) ou vários (carrinho): paga tudo junto
  const pedidos = location.state?.pedidos || (location.state?.pedido ? [location.state.pedido] : null)
  const compra = pedidos && {
    id: pedidos.map((p) => `#${p.id}`).join(', '),
    valorTotal: pedidos.reduce((soma, p) => soma + Number(p.valorTotal), 0),
    // O prazo é o do pedido que expira primeiro
    dataExpiracao: pedidos.map((p) => p.dataExpiracao).sort()[0],
    voltarPara: pedidos.length > 1 ? '/agenda' : `/eventos/${pedidos[0].evento.id}`,
  }

  const [forma, setForma] = useState('PIX')
  const [etapa, setEtapa] = useState(() =>
    compra && segundosAte(compra.dataExpiracao) === 0 ? 'expirado' : 'pagamento'
  ) // pagamento | processando | aprovado | analise | expirado
  const [erro, setErro] = useState('')
  const [segundos, setSegundos] = useState(() => (compra ? segundosAte(compra.dataExpiracao) : 0))

  const expiracao = compra?.dataExpiracao

  useEffect(() => {
    if (etapa !== 'pagamento' || !expiracao) return
    const timer = setInterval(() => {
      const restante = segundosAte(expiracao)
      setSegundos(restante)
      if (restante === 0) setEtapa('expirado')
    }, 1000)
    return () => clearInterval(timer)
  }, [etapa, expiracao])

  if (!compra) {
    return (
      <main className="eb-pagina">
        <section className="eb-cartao eb-vazio">
          <h1>Nenhuma compra selecionada</h1>
          <Link to="/" className="eb-link">Voltar para a Celebra</Link>
        </section>
      </main>
    )
  }

  // POST /pedidos/{id}/pagar: o antifraude decide entre PAGO e EM_ANALISE.
  async function pagar() {
    setErro('')
    setEtapa('processando')
    try {
      const pagos = []
      for (const p of pedidos) {
        pagos.push(await pagarPedido(p.id))
      }
      setEtapa(pagos.some((p) => p.status === 'EM_ANALISE') ? 'analise' : 'aprovado')
    } catch (error) {
      setErro(error.message)
      setEtapa('pagamento')
    }
  }

  // Cancelar antes de pagar devolve os lugares na hora.
  async function cancelar() {
    try {
      await Promise.allSettled(pedidos.map((p) => cancelarPedido(p.id)))
    } catch {
      // Se já expirou ou foi cancelado, só volta.
    }
    navigate(compra.voltarPara)
  }

  const minutos = String(Math.floor(segundos / 60)).padStart(2, '0')
  const segs = String(segundos % 60).padStart(2, '0')

  return (
    <main className="eb-pagina">
      <header className="eb-topo">
        <ElasBankLogo variante="branca" tamanho={30} />
        <span className="eb-seguro">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
            <rect x="5" y="11" width="14" height="10" rx="2" />
            <path d="M8 11V7a4 4 0 0 1 8 0v4" />
          </svg>
          Ambiente seguro
        </span>
      </header>

      <section className="eb-cartao">
        {etapa === 'aprovado' ? (
          <div className="eb-resultado">
            <div className="eb-check" aria-hidden="true">✓</div>
            <h1>Pagamento aprovado</h1>
            <p>Seus ingressos já estão em "Meus ingressos" na Celebra, com o QR code para a entrada.</p>
            <Link to="/meus-pedidos" className="eb-botao">Ver meus ingressos</Link>
            <Link to="/" className="eb-link">Voltar para a Celebra</Link>
          </div>
        ) : etapa === 'analise' ? (
          <div className="eb-resultado">
            <div className="eb-check eb-check-analise" aria-hidden="true">…</div>
            <h1>Compra em análise</h1>
            <p>Sua compra está em análise. Avisaremos quando for aprovada. Seus lugares continuam reservados.</p>
            <Link to="/meus-pedidos" className="eb-botao">Acompanhar em Meus ingressos</Link>
            <Link to="/" className="eb-link">Voltar para a Celebra</Link>
          </div>
        ) : etapa === 'expirado' ? (
          <div className="eb-resultado">
            <div className="eb-check eb-check-off" aria-hidden="true">!</div>
            <h1>Tempo esgotado</h1>
            <p>A reserva expirou e os lugares voltaram para venda. Você pode tentar de novo.</p>
            <Link to={compra.voltarPara} className="eb-botao">Escolher de novo</Link>
          </div>
        ) : (
          <>
            <div className="eb-cabecalho">
              <div>
                <span className="eb-rotulo">Celebra · {pedidos.length > 1 ? 'pedidos' : 'pedido'} {compra.id}</span>
                <h1>{formatarPreco(compra.valorTotal)}</h1>
              </div>
              <div className={`eb-timer ${segundos < 120 ? 'eb-timer-alerta' : ''}`}>
                <span className="eb-rotulo">Reserva expira em</span>
                <strong>{minutos}:{segs}</strong>
              </div>
            </div>

            {pedidos.map((p) => (
              <div className="eb-resumo" key={p.id}>
                <div className="eb-resumo-tira" aria-hidden="true" />
                <div className="eb-resumo-info">
                  <strong>{p.evento.nome}</strong>
                  <span>
                    {p.setor.nome} · {p.quantidade}x {formatarPreco(p.valorTotal / p.quantidade)}
                  </span>
                </div>
                <span className="eb-resumo-total">{formatarPreco(p.valorTotal)}</span>
              </div>
            ))}

            <span className="eb-rotulo">Forma de pagamento</span>
            <div className="eb-formas" role="radiogroup">
              {[
                { id: 'PIX', titulo: 'Pix', desc: 'Aprovação na hora' },
                { id: 'CARTAO', titulo: 'Cartão elasbank', desc: 'Crédito em 1x' },
              ].map((op) => (
                <button
                  type="button"
                  role="radio"
                  aria-checked={forma === op.id}
                  key={op.id}
                  className={`eb-forma ${forma === op.id ? 'eb-forma-ativa' : ''}`}
                  onClick={() => setForma(op.id)}
                >
                  <span className="eb-radio" aria-hidden="true" />
                  <span>
                    <strong>{op.titulo}</strong>
                    <small>{op.desc}</small>
                  </span>
                </button>
              ))}
            </div>

            <button type="button" className="eb-botao" onClick={pagar} disabled={etapa === 'processando'}>
              {etapa === 'processando' ? 'Processando…' : `Pagar ${formatarPreco(compra.valorTotal)}`}
            </button>

            {erro && <p className="eb-erro" role="alert">{erro}</p>}

            <button type="button" className="eb-link eb-link-botao" onClick={cancelar}>
              {pedidos.length > 1 ? 'Cancelar pedidos e voltar' : 'Cancelar pedido e voltar'}
            </button>

            <p className="eb-aviso">Pagamento simulado para fins acadêmicos. Nenhum dado de cartão é coletado.</p>
          </>
        )}
      </section>

      <footer className="eb-rodape">
        <ElasBankLogo tamanho={18} /> <span>· processado com segurança</span>
      </footer>
    </main>
  )
}

export default Compra
