import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Topo from '../components/Topo'
import AbasAnalise from '../components/AbasAnalise'
import { buscarHistoricoDeAnalises } from '../services/pedidos'
import { formatarData, formatarHora, formatarPreco } from '../utils/formatar'
import { ORIGEM, faixaDeRisco } from '../utils/risco'
import './Operacao.css'

const FILTROS = [
  { valor: '', texto: 'Todas' },
  { valor: 'APROVADO', texto: 'Aprovadas' },
  { valor: 'RECUSADO', texto: 'Recusadas' },
]

const STATUS_ATUAL = { PAGO: 'Pago', REEMBOLSADO: 'Reembolsado', RECUSADO: 'Recusado' }

function AnaliseHistorico() {
  const [filtro, setFiltro] = useState('')
  const [busca, setBusca] = useState('')
  const [analises, setAnalises] = useState(null)
  const [erro, setErro] = useState('')

  useEffect(() => {
    buscarHistoricoDeAnalises(filtro)
      .then((lista) => {
        setAnalises(lista)
        setErro('')
      })
      .catch((error) => setErro(error.message))
  }, [filtro])

  // Busca por cliente, e-mail ou número do pedido
  const termo = busca.trim().toLowerCase()
  const visiveis = analises?.filter((a) =>
    !termo
    || a.cliente.toLowerCase().includes(termo)
    || a.email.toLowerCase().includes(termo)
    || String(a.pedidoId) === termo.replace('#', ''))

  return (
    <div className="pagina">
      <Topo />

      <main className="operacao">
        <header className="operacao-cabecalho">
          <p className="rotulo">Administração · antifraude</p>
          <h1 className="serif">Histórico de análises</h1>
          <p className="operacao-sub">Pedidos que já passaram por análise, da decisão mais recente para a mais antiga.</p>
        </header>

        <AbasAnalise />

        <div className="historico-filtros">
          <div className="historico-opcoes" role="group" aria-label="Filtrar por resultado">
            {FILTROS.map((f) => (
              <button
                key={f.valor}
                type="button"
                className={`historico-opcao ${filtro === f.valor ? 'ativa' : ''}`}
                aria-pressed={filtro === f.valor}
                onClick={() => setFiltro(f.valor)}
              >
                {f.texto}
              </button>
            ))}
          </div>
          <input
            type="search"
            className="historico-busca"
            placeholder="Buscar por cliente, e-mail ou nº do pedido"
            aria-label="Buscar no histórico"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </div>

        {erro && <p className="mensagem-erro" role="alert">{erro}</p>}
        {analises === null && !erro && <p className="mono">Carregando histórico…</p>}
        {visiveis?.length === 0 && <p className="mono operacao-vazio">Nenhuma análise encontrada.</p>}

        <ul className="historico-lista">
          {visiveis?.map((a) => {
            const faixa = faixaDeRisco(a.scoreRisco ?? 0)
            const aprovado = a.resultado === 'APROVADO'
            return (
              <li key={a.pedidoId} className="historico-item">
                <span className={`historico-score ${faixa.classe}`} title={ORIGEM[a.origemRisco]}>
                  <strong className="serif">{a.scoreRisco ?? '–'}</strong>
                  <small className="mono">{ORIGEM[a.origemRisco] || '—'}</small>
                </span>

                <div className="historico-dados">
                  <span className="rotulo">Pedido #{a.pedidoId} · {a.evento}</span>
                  <span>{a.cliente} · {a.email} · {formatarPreco(a.valorTotal)}</span>
                  <span className="historico-motivo">{a.motivo ? `“${a.motivo}”` : 'Sem motivo informado'}</span>
                  <small className="mono">
                    {a.decididoPor} · {formatarData(a.dataDecisao)} às {formatarHora(a.dataDecisao)}
                  </small>
                </div>

                <div className="historico-resultado">
                  <span className={`carimbo ${aprovado ? 'carimbo-aprovado' : 'carimbo-recusado'}`}>
                    {aprovado ? 'Aprovado' : 'Recusado'}
                  </span>
                  {aprovado && a.statusAtual !== 'PAGO' && (
                    <small className="mono">hoje: {STATUS_ATUAL[a.statusAtual] || a.statusAtual}</small>
                  )}
                  <Link to={`/admin/analise/${a.pedidoId}`} state={{ de: 'historico' }} className="link-sutil">
                    Ver detalhes
                  </Link>
                </div>
              </li>
            )
          })}
        </ul>
      </main>
    </div>
  )
}

export default AnaliseHistorico
