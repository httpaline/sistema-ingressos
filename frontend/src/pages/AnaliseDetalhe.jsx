import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import Topo from '../components/Topo'
import { aprovarPedido, buscarAnaliseDoPedido, recusarPedido } from '../services/pedidos'
import { formatarData, formatarHora, formatarPreco } from '../utils/formatar'
import { ORIGEM, faixaDeRisco } from '../utils/risco'
import './Operacao.css'

const STATUS = { EM_ANALISE: 'Em análise', PAGO: 'Pago', RECUSADO: 'Recusado', REEMBOLSADO: 'Reembolsado' }

function dataEHora(valor) {
  return valor ? `${formatarData(valor)} às ${formatarHora(valor)}` : '—'
}

function AnaliseDetalhe() {
  const { id } = useParams()
  const veioDoHistorico = useLocation().state?.de === 'historico'
  const [analise, setAnalise] = useState(null)
  const [motivo, setMotivo] = useState('')
  const [confirmarRecusa, setConfirmarRecusa] = useState(false)
  const [ocupado, setOcupado] = useState(false)
  const [erro, setErro] = useState('')
  const [aviso, setAviso] = useState('')

  const carregar = useCallback(() => {
    return buscarAnaliseDoPedido(id)
      .then((dados) => {
        setAnalise(dados)
        setErro('')
      })
      .catch((error) => setErro(error.message))
  }, [id])

  useEffect(() => {
    carregar()
  }, [carregar])

  async function decidir(aprovar) {
    setOcupado(true)
    setErro('')
    try {
      if (aprovar) {
        await aprovarPedido(id, motivo)
        setAviso('Pedido aprovado. Os ingressos já valem para entrar.')
      } else {
        await recusarPedido(id, motivo)
        setAviso('Pedido recusado. Os lugares voltaram para a venda.')
      }
      setConfirmarRecusa(false)
      await carregar()
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (error) {
      setErro(error.message)
    } finally {
      setOcupado(false)
    }
  }

  const pedido = analise?.pedido
  const faixa = faixaDeRisco(pedido?.scoreRisco ?? 0)
  const alertas = analise?.sinais.filter((s) => s.alerta) ?? []
  const normais = analise?.sinais.filter((s) => !s.alerta) ?? []
  const historico = analise?.historico

  return (
    <div className="pagina">
      <Topo />

      <main className="operacao">
        {veioDoHistorico
          ? <Link to="/admin/analise/historico" className="link-sutil detalhe-voltar">← Histórico de análises</Link>
          : <Link to="/admin/analise" className="link-sutil detalhe-voltar">← Pedidos em análise</Link>}

        {erro && <p className="mensagem-erro" role="alert">{erro}</p>}
        {aviso && <p className="mensagem-sucesso" role="status">{aviso}</p>}
        {!analise && !erro && <p className="mono">Carregando pedido…</p>}

        {pedido && (
          <>
            <header className="operacao-cabecalho">
              <p className="rotulo">Pedido #{pedido.id} · {STATUS[pedido.status] || pedido.status}</p>
              <h1 className="serif">Por que este pedido foi para análise?</h1>
            </header>

            <article className="analise-card recorte tom-creme">
              <div className={`analise-score ${faixa.classe}`}>
                <strong className="serif">{pedido.scoreRisco ?? '–'}</strong>
                <span className="mono">risco {faixa.texto.toLowerCase()}</span>
                <small className="mono">{ORIGEM[pedido.origemRisco] || '—'}</small>
              </div>
              <div className="analise-info">
                <h2 className="serif">{pedido.evento.nome}</h2>
                <dl className="mono">
                  <div><dt>Cliente</dt><dd>{pedido.cliente.nome} · {pedido.cliente.email}</dd></div>
                  <div><dt>Setor</dt><dd>{pedido.setor.nome} · {pedido.quantidade} ingresso(s)</dd></div>
                  <div><dt>Total</dt><dd>{formatarPreco(pedido.valorTotal)}</dd></div>
                  <div><dt>Pago em</dt><dd>{dataEHora(pedido.dataPagamento)}</dd></div>
                </dl>
              </div>
            </article>

            <section className="detalhe-bloco">
              <h2 className="serif">Sinais de atenção</h2>
              {!analise.sinaisRegistrados && (
                <p className="operacao-vazio">
                  Este pedido foi avaliado antes de o sistema guardar os sinais. Só a nota está disponível.
                </p>
              )}
              {analise.sinaisRegistrados && alertas.length === 0 && (
                <p className="operacao-vazio">Nenhum sinal fora do comum. A nota veio da combinação dos dados.</p>
              )}
              <ul className="sinais">
                {alertas.map((s) => (
                  <li key={s.texto} className="sinal sinal-alerta">
                    <span>{s.texto}</span>
                    {s.pontos != null && <span className="sinal-pontos mono">+{s.pontos}</span>}
                  </li>
                ))}
                {normais.map((s) => (
                  <li key={s.texto} className="sinal sinal-normal">
                    <span>{s.texto}</span>
                  </li>
                ))}
              </ul>
              {analise.sinaisRegistrados && pedido.origemRisco === 'MODELO' && (
                <p className="detalhe-nota">
                  A nota veio do modelo de machine learning, que olha todos os dados juntos.
                  Os sinais acima mostram o que está fora do comum, para ajudar na decisão.
                </p>
              )}
            </section>

            {historico && (
              <section className="detalhe-bloco">
                <h2 className="serif">Histórico da cliente</h2>
                <dl className="historico mono">
                  <div><dt>Conta desde</dt><dd>{dataEHora(historico.contaCriadaEm)}</dd></div>
                  <div><dt>Pagos</dt><dd>{historico.pagos}</dd></div>
                  <div><dt>Recusados</dt><dd>{historico.recusados}</dd></div>
                  <div><dt>Expirados</dt><dd>{historico.expirados}</dd></div>
                  <div><dt>Cancelados</dt><dd>{historico.cancelados}</dd></div>
                </dl>
              </section>
            )}

            <section className="detalhe-bloco">
              <h2 className="serif">Decisão</h2>
              {analise.decisao ? (
                <dl className="historico mono">
                  <div><dt>Resultado</dt><dd>{analise.decisao.resultado === 'APROVADO' ? 'Aprovado' : 'Recusado'}</dd></div>
                  <div><dt>Status hoje</dt><dd>{STATUS[pedido.status] || pedido.status}</dd></div>
                  <div><dt>Por</dt><dd>{analise.decisao.decididoPor}</dd></div>
                  <div><dt>Em</dt><dd>{dataEHora(analise.decisao.data)}</dd></div>
                  <div><dt>Motivo</dt><dd>{analise.decisao.motivo || 'Sem motivo informado'}</dd></div>
                </dl>
              ) : pedido.status === 'EM_ANALISE' ? (
                <div className="decisao">
                  <label htmlFor="motivo" className="rotulo">Motivo (opcional)</label>
                  <textarea
                    id="motivo"
                    rows={3}
                    maxLength={300}
                    value={motivo}
                    onChange={(e) => setMotivo(e.target.value)}
                    placeholder="Ex.: conta nova comprando o máximo de ingressos várias vezes no mesmo dia"
                  />
                  <div className="decisao-acoes analise-acoes">
                    <button type="button" className="botao" disabled={ocupado} onClick={() => decidir(true)}>
                      Aprovar
                    </button>
                    {!confirmarRecusa ? (
                      <button type="button" className="botao botao-recusar" disabled={ocupado}
                        onClick={() => setConfirmarRecusa(true)}>
                        Recusar
                      </button>
                    ) : (
                      <>
                        <button type="button" className="botao botao-recusar" disabled={ocupado}
                          onClick={() => decidir(false)}>
                          Confirmar recusa
                        </button>
                        <button type="button" className="link-sutil decisao-cancelar" disabled={ocupado}
                          onClick={() => setConfirmarRecusa(false)}>
                          Voltar
                        </button>
                      </>
                    )}
                  </div>
                  {confirmarRecusa && (
                    <p className="detalhe-nota">Ao recusar, os ingressos são cancelados e os lugares voltam para a venda.</p>
                  )}
                </div>
              ) : (
                <p className="operacao-vazio">Este pedido não está mais em análise.</p>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  )
}

export default AnaliseDetalhe
