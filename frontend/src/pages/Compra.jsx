import { useEffect, useState } from 'react'
import { useLocation, Link } from 'react-router-dom'
import ElasBankLogo from '../components/ElasBankLogo'
import { formatarPreco } from '../utils/formatar'
import './Compra.css'

// RN12: o pedido expira em 15 minutos se não for pago
const TEMPO_LIMITE = 15 * 60

function Compra() {
  const location = useLocation()
  const compra = location.state

  const [forma, setForma] = useState('PIX')
  const [etapa, setEtapa] = useState('pagamento') // pagamento | processando | aprovado | expirado
  const [segundos, setSegundos] = useState(TEMPO_LIMITE)

  useEffect(() => {
    if (etapa !== 'pagamento') return
    const timer = setInterval(() => {
      setSegundos((s) => {
        if (s <= 1) {
          setEtapa('expirado')
          return 0
        }
        return s - 1
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [etapa])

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

  function pagar() {
    // Simulado. Depois entra POST /pedidos/{id}/pagar (Parte 4):
    // se o antifraude marcar alto risco, a resposta vem EM_ANALISE em vez de PAGO.
    setEtapa('processando')
    setTimeout(() => setEtapa('aprovado'), 1400)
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
        ) : etapa === 'expirado' ? (
          <div className="eb-resultado">
            <div className="eb-check eb-check-off" aria-hidden="true">!</div>
            <h1>Tempo esgotado</h1>
            <p>A reserva expirou e os lugares voltaram para venda. Você pode tentar de novo.</p>
            <Link to={`/eventos/${compra.evento.id}`} className="eb-botao">Escolher de novo</Link>
          </div>
        ) : (
          <>
            <div className="eb-cabecalho">
              <div>
                <span className="eb-rotulo">Celebra · você está pagando</span>
                <h1>{formatarPreco(compra.total)}</h1>
              </div>
              <div className={`eb-timer ${segundos < 120 ? 'eb-timer-alerta' : ''}`}>
                <span className="eb-rotulo">Reserva expira em</span>
                <strong>{minutos}:{segs}</strong>
              </div>
            </div>

            <div className="eb-resumo">
              <div className="eb-resumo-tira" aria-hidden="true" />
              <div className="eb-resumo-info">
                <strong>{compra.evento.nome}</strong>
                <span>
                  {compra.setor.nome} · {compra.quantidade}x {formatarPreco(compra.setor.preco)}
                </span>
              </div>
              <span className="eb-resumo-total">{formatarPreco(compra.total)}</span>
            </div>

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
              {etapa === 'processando' ? 'Processando…' : `Pagar ${formatarPreco(compra.total)}`}
            </button>

            <Link to={`/eventos/${compra.evento.id}`} className="eb-link">Cancelar e voltar</Link>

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
