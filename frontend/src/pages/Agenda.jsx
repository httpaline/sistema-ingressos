import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Topo from '../components/Topo'
import CartazEvento from '../components/CartazEvento'
import { useJaComprados } from '../hooks/useJaComprados'
import { buscarEventos } from '../services/eventos'
import { eventosExemplo } from '../data/eventosExemplo'
import './Eventos.css'
import './Agenda.css'

const CLASSIFICACOES = [
  { valor: '', texto: 'Todas' },
  { valor: '0', texto: 'Livre' },
  { valor: '10', texto: '10 anos' },
  { valor: '12', texto: '12 anos' },
  { valor: '14', texto: '14 anos' },
  { valor: '16', texto: '16 anos' },
  { valor: '18', texto: '18 anos' },
]

// "2026-12-20T21:00:00" -> "2026-12-20", para comparar com os campos de data
function diaDoEvento(evento) {
  return String(evento.dataHora).slice(0, 10)
}

const indisponivel = (evento) => (evento.esgotado || !evento.vendasAbertas ? 1 : 0)

function Agenda() {
  const [eventos, setEventos] = useState(eventosExemplo)
  const [aviso, setAviso] = useState('')
  const jaComprados = useJaComprados()
  // Os filtros ficam no endereço, assim dá para compartilhar a busca
  const [filtros, setFiltros] = useSearchParams()

  const de = filtros.get('de') || ''
  const ate = filtros.get('ate') || ''
  const classificacao = filtros.get('classificacao') || ''
  const soDisponiveis = filtros.get('disponiveis') === '1'

  useEffect(() => {
    buscarEventos()
      .then((lista) => {
        setEventos(lista)
        setAviso('')
      })
      .catch(() => setAviso('Não conseguimos falar com o servidor. Mostrando eventos de exemplo.'))
  }, [])

  function mudar(campo, valor) {
    const novos = new URLSearchParams(filtros)
    if (valor) novos.set(campo, valor)
    else novos.delete(campo)
    setFiltros(novos, { replace: true })
  }

  const encontrados = eventos
    .filter((e) => !de || diaDoEvento(e) >= de)
    .filter((e) => !ate || diaDoEvento(e) <= ate)
    .filter((e) => classificacao === '' || String(e.idadeMinima) === classificacao)
    .filter((e) => !soDisponiveis || (e.vendasAbertas && !e.esgotado))
    // Encerrados e esgotados sempre por último; dentro de cada grupo, por data
    .sort(
      (a, b) =>
        indisponivel(a) - indisponivel(b) || String(a.dataHora).localeCompare(String(b.dataHora))
    )

  const temFiltro = de || ate || classificacao || soDisponiveis

  return (
    <div className="pagina">
      <Topo />

      <main className="eventos agenda">
        <header className="agenda-abertura">
          <Link to="/" className="link-sutil">← Voltar para o início</Link>
          <h1 className="serif">Agenda completa</h1>
          <p>Todos os eventos em cartaz. Filtre pela data e pela classificação etária.</p>
        </header>

        <form className="agenda-filtros recorte tom-creme" onSubmit={(e) => e.preventDefault()}>
          <label>
            De
            <input type="date" value={de} max={ate || undefined} onChange={(e) => mudar('de', e.target.value)} />
          </label>
          <label>
            Até
            <input type="date" value={ate} min={de || undefined} onChange={(e) => mudar('ate', e.target.value)} />
          </label>
          <label>
            Classificação
            <select value={classificacao} onChange={(e) => mudar('classificacao', e.target.value)}>
              {CLASSIFICACOES.map((c) => (
                <option key={c.valor} value={c.valor}>{c.texto}</option>
              ))}
            </select>
          </label>
          <label className="agenda-check">
            <input
              type="checkbox"
              checked={soDisponiveis}
              onChange={(e) => mudar('disponiveis', e.target.checked ? '1' : '')}
            />
            Só com ingressos à venda
          </label>
          {temFiltro && (
            <button type="button" className="link-sutil agenda-limpar" onClick={() => setFiltros({}, { replace: true })}>
              Limpar filtros
            </button>
          )}
        </form>

        <section className="cartazes agenda-resultado">
          <header className="cartazes-cabecalho">
            <h2 className="serif">{temFiltro ? 'Resultado' : 'Em cartaz'}</h2>
            <span className="rotulo" role="status">
              {encontrados.length} {encontrados.length === 1 ? 'evento' : 'eventos'}
            </span>
          </header>

          {aviso && <p className="mensagem-erro">{aviso}</p>}

          {encontrados.length === 0 ? (
            <p className="agenda-vazio">Nenhum evento com esses filtros. Tente outra data ou classificação.</p>
          ) : (
            <div className="cartazes-grade">
              {encontrados.map((evento) => (
                <CartazEvento key={evento.id} evento={evento} limiteAtingido={(jaComprados[evento.id] || 0) >= 4} />
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="rodape mono">Celebra · projeto acadêmico #ElasTech · Equipe 1</footer>
    </div>
  )
}

export default Agenda
