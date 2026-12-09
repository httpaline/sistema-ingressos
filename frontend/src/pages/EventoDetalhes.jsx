import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import Topo from '../components/Topo'
import Gravura from '../components/Gravura'
import { buscarEventoPorId } from '../services/eventos'
import { eventosExemplo } from '../data/eventosExemplo'
import { criarPedido } from '../services/pedidos'
import { LIMITE_POR_EVENTO, adicionarAoCarrinho, quantidadeDoEvento } from '../services/carrinho'
import { useJaComprados } from '../hooks/useJaComprados'
import {
  diaEMes,
  formatarClassificacao,
  formatarData,
  formatarHora,
  formatarPreco,
  temaEscolhido,
  tomPorPosicao,
} from '../utils/formatar'
import './EventoDetalhes.css'

function EventoDetalhes() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [evento, setEvento] = useState(null)
  const [carregando, setCarregando] = useState(true)
  const [setorId, setSetorId] = useState(null)
  const [quantidade, setQuantidade] = useState(1)
  const [reservando, setReservando] = useState(false)
  const [erroCompra, setErroCompra] = useState('')
  const [avisoCarrinho, setAvisoCarrinho] = useState('')
  const jaComprados = useJaComprados()

  useEffect(() => {
    async function carregar() {
      try {
        setEvento(await buscarEventoPorId(id))
      } catch {
        setEvento(eventosExemplo.find((e) => e.id === Number(id)) || null)
      } finally {
        setCarregando(false)
      }
    }
    carregar()
  }, [id])

  if (carregando) {
    return (
      <div className="pagina">
        <Topo />
        <p className="detalhe-estado mono">Procurando o ingresso…</p>
      </div>
    )
  }

  if (!evento) {
    return (
      <div className="pagina">
        <Topo />
        <div className="detalhe-estado">
          <h1 className="serif">Evento não encontrado</h1>
          <Link to="/" className="link-sutil">Voltar para os eventos</Link>
        </div>
      </div>
    )
  }

  const setor = evento.setores.find((s) => s.id === setorId)
  // Limite de 4 por pessoa no evento: conta o que já comprou e o que está no carrinho
  const noCarrinho = quantidadeDoEvento(evento.id)
  const comprados = jaComprados[evento.id] || 0
  const restante = Math.max(0, LIMITE_POR_EVENTO - comprados - noCarrinho)
  const limiteAtingido = restante === 0
  const maximo = Math.min(restante, setor?.disponivel ?? 0)
  const total = setor ? setor.preco * quantidade : 0
  const { dia, mes } = diaEMes(evento.dataHora)

  function colocarNoCarrinho() {
    if (quantidade > maximo) {
      setErroCompra(`Você pode adicionar mais ${restante} ingresso(s) deste evento.`)
      return
    }
    adicionarAoCarrinho(evento, setor, quantidade)
    setErroCompra('')
    setAvisoCarrinho(`${quantidade} ingresso(s) de ${setor.nome} no carrinho.`)
    setSetorId(null)
    setQuantidade(1)
  }

  async function continuar() {
    if (!localStorage.getItem('token')) {
      navigate('/login', { state: { origem: `/eventos/${evento.id}` } })
      return
    }

    // Cria o pedido na API: os lugares ficam reservados por 15 minutos.
    setErroCompra('')
    setReservando(true)
    try {
      const pedido = await criarPedido(setor.id, quantidade)
      navigate('/compra', { state: { pedido } })
    } catch (error) {
      setErroCompra(
        error instanceof TypeError
          ? 'Não conseguimos falar com o servidor. Tente de novo em instantes.'
          : error.message
      )
    } finally {
      setReservando(false)
    }
  }

  return (
    <div className="pagina">
      <Topo />

      <main className="detalhe">
        <Link to="/" className="link-sutil detalhe-voltar">← Todos os eventos</Link>

        <div className="detalhe-grade">
          <article className="detalhe-cartaz selo">
            <div className="detalhe-gravura">
              <Gravura tema={temaEscolhido(evento)} imagem={evento.imagem} titulo={evento.nome} />
            </div>
            <div className="detalhe-titulo">
              <h1 className="serif">{evento.nome}</h1>
              <span className="classificacao">{formatarClassificacao(evento.idadeMinima)}</span>
            </div>
            <p className="detalhe-descricao">{evento.descricao}</p>
            <dl className="detalhe-ficha mono">
              <div><dt>Data :</dt><dd>{formatarData(evento.dataHora)}</dd></div>
              <div><dt>Hora :</dt><dd>{formatarHora(evento.dataHora)}</dd></div>
              <div><dt>Local :</dt><dd>{evento.local}</dd></div>
              <div>
                <dt>Classificação :</dt>
                <dd>{evento.idadeMinima === 0 ? 'Livre' : `${evento.idadeMinima} anos`}</dd>
              </div>
            </dl>
          </article>

          <section className="detalhe-compra">
            <p className="rotulo detalhe-sobre">{dia} {mes} · escolha seu lugar</p>
            <h2 className="serif">Setores</h2>

            <div className="setores" role="radiogroup" aria-label="Setores">
              {evento.setores.map((s, i) => {
                const esgotado = s.disponivel === 0
                const ativo = s.id === setorId
                return (
                  <button
                    type="button"
                    role="radio"
                    aria-checked={ativo}
                    key={s.id}
                    disabled={esgotado || !evento.vendasAbertas || limiteAtingido}
                    className={`setor recorte ${tomPorPosicao(i)} ${ativo ? 'setor-ativo' : ''}`}
                    onClick={() => {
                      setSetorId(s.id)
                      setQuantidade(1)
                      setAvisoCarrinho('')
                    }}
                  >
                    <span className="setor-canhoto mono">{String(i + 1).padStart(2, '0')}</span>
                    <span className="setor-info">
                      <strong className="serif">{s.nome}</strong>
                      <small className="mono">
                        {esgotado ? 'Esgotado' : s.disponivel <= 10 ? `Últimos ${s.disponivel}!` : `${s.disponivel} disponíveis`}
                      </small>
                    </span>
                    <span className="setor-preco serif">{formatarPreco(s.preco)}</span>
                    {esgotado && <span className="carimbo setor-carimbo">Esgotado</span>}
                  </button>
                )
              })}
            </div>

            <div className="detalhe-quantidade">
              <span className="rotulo">Quantidade</span>
              <div className="contador">
                <button type="button" onClick={() => setQuantidade((q) => q - 1)} disabled={!setor || quantidade <= 1} aria-label="Menos um">−</button>
                <span className="mono" aria-live="polite">{quantidade}</span>
                <button type="button" onClick={() => setQuantidade((q) => q + 1)} disabled={!setor || quantidade >= maximo} aria-label="Mais um">+</button>
              </div>
              <small className="mono">
                máx. {LIMITE_POR_EVENTO} por pessoa
                {comprados > 0 && ` · ${comprados} já comprado(s)`}
                {noCarrinho > 0 && ` · ${noCarrinho} no carrinho`}
              </small>
            </div>

            <div className="detalhe-total">
              <span className="rotulo">Total</span>
              <strong className="serif">{formatarPreco(total)}</strong>
            </div>

            <button type="button" className="botao detalhe-botao" disabled={!setor || !evento.vendasAbertas || reservando || maximo < 1} onClick={continuar}>
              {reservando ? 'Reservando seus lugares…' : setor ? 'Comprar agora' : 'Escolha um setor'}
            </button>
            <button type="button" className="botao botao-contorno detalhe-botao" disabled={!setor || !evento.vendasAbertas || maximo < 1} onClick={colocarNoCarrinho}>
              Adicionar ao carrinho
            </button>

            {avisoCarrinho && (
              <p className="mensagem-sucesso" role="status">
                {avisoCarrinho} <Link to="/carrinho">Ver carrinho →</Link>
              </p>
            )}

            {limiteAtingido && evento.vendasAbertas && (
              <p className="detalhe-limite" role="status">
                {comprados >= LIMITE_POR_EVENTO
                  ? <>Você já garantiu {comprados} ingressos para este evento, o limite por pessoa. <Link to="/meus-pedidos">Ver meus ingressos →</Link></>
                  : <>Você já tem {comprados + noCarrinho} ingressos deste evento entre compras e carrinho, o limite por pessoa. <Link to="/carrinho">Ver carrinho →</Link></>}
              </p>
            )}

            {erroCompra && <p className="mensagem-erro">{erroCompra}</p>}

            {!evento.vendasAbertas && <p className="mensagem-erro">As vendas deste evento estão encerradas.</p>}
          </section>
        </div>
      </main>
    </div>
  )
}

export default EventoDetalhes
