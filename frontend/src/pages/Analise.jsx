import { useCallback, useEffect, useState } from 'react'
import Topo from '../components/Topo'
import { aprovarPedido, buscarPedidosEmAnalise, recusarPedido } from '../services/pedidos'
import { formatarData, formatarHora, formatarPreco } from '../utils/formatar'
import './Operacao.css'

// Faixas só para exibir: 0 a 29 baixo, 30 a 49 médio, 50 a 100 alto.
function faixaDeRisco(score) {
  if (score >= 50) return { texto: 'Alto', classe: 'risco-alto' }
  if (score >= 30) return { texto: 'Médio', classe: 'risco-medio' }
  return { texto: 'Baixo', classe: 'risco-baixo' }
}

const ORIGEM = { MODELO: 'Modelo de ML', REGRAS: 'Regras' }

function Analise() {
  const [pedidos, setPedidos] = useState(null)
  const [erro, setErro] = useState('')
  const [aviso, setAviso] = useState('')
  const [ocupado, setOcupado] = useState(null)

  const carregar = useCallback(() => {
    return buscarPedidosEmAnalise()
      .then((lista) => {
        setPedidos(lista)
        setErro('')
      })
      .catch((error) => setErro(error.message))
  }, [])

  useEffect(() => {
    carregar()
  }, [carregar])

  async function decidir(pedido, aprovar) {
    setOcupado(pedido.id)
    setAviso('')
    setErro('')
    try {
      if (aprovar) {
        await aprovarPedido(pedido.id)
        setAviso(`Pedido #${pedido.id} aprovado. Os ingressos já valem para entrar.`)
      } else {
        await recusarPedido(pedido.id)
        setAviso(`Pedido #${pedido.id} recusado. Os lugares voltaram para a venda.`)
      }
      await carregar()
    } catch (error) {
      setErro(error.message)
    } finally {
      setOcupado(null)
    }
  }

  return (
    <div className="pagina">
      <Topo />

      <main className="operacao">
        <header className="operacao-cabecalho">
          <p className="rotulo">Administração · antifraude</p>
          <h1 className="serif">Pedidos em análise</h1>
          <p className="operacao-sub">Compras de alto risco esperam a sua decisão. A lista vem do maior risco para o menor.</p>
        </header>

        {aviso && <p className="mensagem-sucesso" role="status">{aviso}</p>}
        {erro && <p className="mensagem-erro" role="alert">{erro}</p>}

        {pedidos === null && !erro && <p className="mono">Carregando pedidos…</p>}
        {pedidos?.length === 0 && <p className="mono operacao-vazio">Nenhum pedido em análise agora.</p>}

        <div className="analise-lista">
          {pedidos?.map((pedido) => {
            const faixa = faixaDeRisco(pedido.scoreRisco ?? 0)
            return (
              <article key={pedido.id} className="analise-card recorte tom-creme">
                <div className={`analise-score ${faixa.classe}`}>
                  <strong className="serif">{pedido.scoreRisco ?? '–'}</strong>
                  <span className="mono">risco {faixa.texto.toLowerCase()}</span>
                  <small className="mono">{ORIGEM[pedido.origemRisco] || '—'}</small>
                </div>

                <div className="analise-info">
                  <span className="rotulo">Pedido #{pedido.id}</span>
                  <h2 className="serif">{pedido.evento.nome}</h2>
                  <dl className="mono">
                    <div><dt>Cliente</dt><dd>{pedido.cliente.nome} · {pedido.cliente.email}</dd></div>
                    <div><dt>Setor</dt><dd>{pedido.setor.nome} · {pedido.quantidade} ingresso(s)</dd></div>
                    <div><dt>Total</dt><dd>{formatarPreco(pedido.valorTotal)}</dd></div>
                    <div><dt>Pago em</dt><dd>{pedido.dataPagamento ? `${formatarData(pedido.dataPagamento)} ${formatarHora(pedido.dataPagamento)}` : '—'}</dd></div>
                  </dl>
                </div>

                <div className="analise-acoes">
                  <button type="button" className="botao" disabled={ocupado === pedido.id} onClick={() => decidir(pedido, true)}>
                    Aprovar
                  </button>
                  <button type="button" className="botao botao-recusar" disabled={ocupado === pedido.id} onClick={() => decidir(pedido, false)}>
                    Recusar
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      </main>
    </div>
  )
}

export default Analise
