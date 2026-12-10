import { useEffect, useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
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

// Pix simulado: o QR leva para esta imagem e o pagamento "cai" depois de 10 segundos
const PIX_LINK =
  'https://imgs.search.brave.com/T9DWee85_FZ9lorG8VCDN2GwWzszKPLCupj_SkSU6Fc/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9pLnBp/bmltZy5jb20vb3Jp/Z2luYWxzLzQ0LzQ3/LzIwLzQ0NDcyMDFh/OWI1NmVkOWZkNjZm/YTM3MDJhMzNjYzgy/LmpwZw'
const PIX_SEGUNDOS = 30
const CARTAO_VAZIO = { numero: '', nome: '', validade: '', cvv: '' }

const esperar = (ms) => new Promise((resolver) => setTimeout(resolver, ms))

// Máscaras do formulário do cartão
function mascararNumero(valor) {
  return valor.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ')
}

function mascararValidade(valor) {
  const d = valor.replace(/\D/g, '').slice(0, 4)
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d
}

function erroDoCartao({ numero, nome, validade, cvv }) {
  if (numero.replace(/\D/g, '').length !== 16) return 'Digite os 16 números do cartão.'
  if (nome.trim().length < 3) return 'Digite o nome impresso no cartão.'
  const [mes, ano] = validade.split('/').map(Number)
  if (!mes || mes > 12 || !ano || validade.length !== 5) return 'Validade no formato MM/AA.'
  const hoje = new Date()
  const anoAtual = hoje.getFullYear() % 100
  if (ano < anoAtual || (ano === anoAtual && mes < hoje.getMonth() + 1)) return 'Este cartão está vencido.'
  if (cvv.length !== 3) return 'O CVV tem 3 números.'
  return ''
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
  ) // pagamento | pix | pixPago | processando | aprovado | analise | expirado
  const [erro, setErro] = useState('')
  const [pixSegundos, setPixSegundos] = useState(PIX_SEGUNDOS)
  const [cartao, setCartao] = useState(CARTAO_VAZIO)
  const [segundos, setSegundos] = useState(() => (compra ? segundosAte(compra.dataExpiracao) : 0))

  const expiracao = compra?.dataExpiracao

  useEffect(() => {
    if ((etapa !== 'pagamento' && etapa !== 'pix') || !expiracao) return
    const timer = setInterval(() => {
      const restante = segundosAte(expiracao)
      setSegundos(restante)
      if (restante === 0) setEtapa('expirado')
    }, 1000)
    return () => clearInterval(timer)
  }, [etapa, expiracao])

  // Pix: conta 10 segundos com o QR na tela e então confirma o pagamento
  useEffect(() => {
    if (etapa !== 'pix') return
    if (pixSegundos === 0) {
      pagar('pixPago')
      return
    }
    const timer = setTimeout(() => setPixSegundos((s) => s - 1), 1000)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [etapa, pixSegundos])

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
  // `sucesso` é a tela de aprovado: pixPago (Pix) ou aprovado (cartão).
  async function pagar(sucesso) {
    setErro('')
    try {
      const pagos = []
      for (const p of pedidos) {
        pagos.push(await pagarPedido(p.id))
      }
      setEtapa(pagos.some((p) => p.status === 'EM_ANALISE') ? 'analise' : sucesso)
    } catch (error) {
      setErro(error.message)
      setEtapa('pagamento')
    }
  }

  function gerarPix() {
    setErro('')
    setPixSegundos(PIX_SEGUNDOS)
    setEtapa('pix')
  }

  // Cartão: os dados ficam só na tela (não vão para a API) e há um loading antes do resultado
  async function pagarComCartao(evento) {
    evento.preventDefault()
    const problema = erroDoCartao(cartao)
    if (problema) {
      setErro(problema)
      return
    }
    setErro('')
    setEtapa('processando')
    await esperar(2500)
    await pagar('aprovado')
    setCartao(CARTAO_VAZIO)
  }

  function mudarCartao(campo, valor) {
    setCartao((c) => ({ ...c, [campo]: valor }))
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
        {etapa === 'processando' ? (
          <div className="eb-resultado" role="status">
            <div className="eb-loading" aria-hidden="true" />
            <h1>Processando pagamento…</h1>
            <p>Estamos confirmando com o cartão elasbank. Não feche esta tela.</p>
          </div>
        ) : etapa === 'pixPago' ? (
          <div className="eb-resultado">
            <div className="eb-pix-qr eb-pix-qr-pago">
              <QRCodeSVG value={PIX_LINK} size={180} level="M" />
              <span className="eb-pix-carimbo">✓ QR code pago</span>
            </div>
            <h1>QR code pago</h1>
            <p>Recebemos seu Pix. Seus ingressos já estão em "Meus ingressos" na Celebra, com o QR code para a entrada.</p>
            <Link to="/meus-pedidos" className="eb-botao">Ver meus ingressos</Link>
            <Link to="/" className="eb-link">Voltar para a Celebra</Link>
          </div>
        ) : etapa === 'aprovado' ? (
          <div className="eb-resultado">
            <div className="eb-check" aria-hidden="true">✓</div>
            <h1>Pagamento concluído</h1>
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

            {etapa !== 'pix' && <span className="eb-rotulo">Forma de pagamento</span>}
            {etapa !== 'pix' && <div className="eb-formas" role="radiogroup">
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
                  onClick={() => {
                    setForma(op.id)
                    setErro('')
                  }}
                >
                  <span className="eb-radio" aria-hidden="true" />
                  <span>
                    <strong>{op.titulo}</strong>
                    <small>{op.desc}</small>
                  </span>
                </button>
              ))}
            </div>}

            {etapa === 'pix' ? (
              <div className="eb-pix">
                <div className="eb-pix-qr">
                  <QRCodeSVG value={PIX_LINK} size={200} level="M" />
                </div>
                <strong>Escaneie o QR code com o app do seu banco</strong>
                <p className="eb-pix-espera" role="status">
                  <span className="eb-loading eb-loading-mini" aria-hidden="true" />
                  Aguardando pagamento… confirmação em 0:{String(pixSegundos).padStart(2, '0')}
                </p>
                <button type="button" className="eb-link eb-link-botao" onClick={() => setEtapa('pagamento')}>
                  Trocar forma de pagamento
                </button>
              </div>
            ) : forma === 'PIX' ? (
              <button type="button" className="eb-botao" onClick={gerarPix}>
                Gerar QR code Pix · {formatarPreco(compra.valorTotal)}
              </button>
            ) : (
              <form className="eb-form-cartao" onSubmit={pagarComCartao} noValidate>
                <label>
                  <span className="eb-rotulo">Número do cartão</span>
                  <input
                    inputMode="numeric"
                    autoComplete="off"
                    placeholder="0000 0000 0000 0000"
                    value={cartao.numero}
                    onChange={(e) => mudarCartao('numero', mascararNumero(e.target.value))}
                  />
                </label>
                <label>
                  <span className="eb-rotulo">Nome impresso no cartão</span>
                  <input
                    autoComplete="off"
                    placeholder="Como está no cartão"
                    value={cartao.nome}
                    onChange={(e) => mudarCartao('nome', e.target.value.toUpperCase())}
                  />
                </label>
                <div className="eb-form-linha">
                  <label>
                    <span className="eb-rotulo">Validade</span>
                    <input
                      inputMode="numeric"
                      autoComplete="off"
                      placeholder="MM/AA"
                      value={cartao.validade}
                      onChange={(e) => mudarCartao('validade', mascararValidade(e.target.value))}
                    />
                  </label>
                  <label>
                    <span className="eb-rotulo">CVV</span>
                    <input
                      inputMode="numeric"
                      autoComplete="off"
                      placeholder="123"
                      value={cartao.cvv}
                      onChange={(e) => mudarCartao('cvv', e.target.value.replace(/\D/g, '').slice(0, 3))}
                    />
                  </label>
                </div>
                <button type="submit" className="eb-botao">
                  Pagar {formatarPreco(compra.valorTotal)}
                </button>
              </form>
            )}

            {erro && <p className="eb-erro" role="alert">{erro}</p>}

            <button type="button" className="eb-link eb-link-botao" onClick={cancelar}>
              {pedidos.length > 1 ? 'Cancelar pedidos e voltar' : 'Cancelar pedido e voltar'}
            </button>

            <p className="eb-aviso">Pagamento simulado para fins acadêmicos. Os dados do cartão não são enviados nem salvos: use um número de teste, como 4111 1111 1111 1111.</p>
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
