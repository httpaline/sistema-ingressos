import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Topo from '../components/Topo'
import Gravura from '../components/Gravura'
import CodigoBarras from '../components/CodigoBarras'
import CartazEvento from '../components/CartazEvento'
import { useJaComprados } from '../hooks/useJaComprados'
import { buscarEventos } from '../services/eventos'
import { eventosExemplo } from '../data/eventosExemplo'
import {
  diaEMes,
  formatarHora,
  temaEscolhido,
  tomPorPosicao,
} from '../utils/formatar'
import './Eventos.css'

// Quantos cartazes cabem na página inicial; o resto fica na Agenda
const LIMITE_VITRINE = 8

const PASSOS = [
  { titulo: 'Escolha a noite', texto: 'Veja os eventos em cartaz, escolha o setor e quantos ingressos quer (até 4).' },
  { titulo: 'Pague com calma', texto: 'Pix ou cartão pelo ElasBank. Seus lugares ficam guardados por 15 minutos.' },
  { titulo: 'Mostre na entrada', texto: 'O ingresso aparece em Meus ingressos com um QR code. É só apresentar na porta.' },
]

function Eventos() {
  const [eventos, setEventos] = useState(eventosExemplo)
  const [aviso, setAviso] = useState('')
  const jaComprados = useJaComprados()

  useEffect(() => {
    async function carregar() {
      try {
        setEventos(await buscarEventos())
        setAviso('')
      } catch {
        setAviso('Não conseguimos falar com o servidor. Mostrando eventos de exemplo.')
      }
    }
    carregar()
  }, [])

  const destaque = eventos.find((e) => !e.esgotado && e.vendasAbertas) || eventos[0]

  return (
    <div className="pagina">
      <Topo />

      <main className="eventos">
        <section className="abertura">
          <p className="rotulo abertura-sobre">Bilheteria · temporada 2026/27</p>
          <h1 className="serif">
            Toda noite merece <em>um ingresso</em> guardado na gaveta.
          </h1>
        </section>

        {destaque && <IngressoDestaque evento={destaque} />}

        <section className="cartazes">
          <header className="cartazes-cabecalho">
            <h2 className="serif">Em cartaz</h2>
            <span className="rotulo">{eventos.length} eventos</span>
          </header>

          {aviso && <p className="mensagem-erro">{aviso}</p>}

          <div className="cartazes-grade">
            {eventos.slice(0, LIMITE_VITRINE).map((evento) => (
              <CartazEvento key={evento.id} evento={evento} limiteAtingido={(jaComprados[evento.id] || 0) >= 4} />
            ))}
          </div>

          {eventos.length > LIMITE_VITRINE && (
            <Link to="/agenda" className="cartazes-mais">
              Ver todos os {eventos.length} eventos, com filtro de data e classificação →
            </Link>
          )}
        </section>

        <section className="passos">
          <header className="cartazes-cabecalho">
            <h2 className="serif">Como funciona</h2>
            <span className="rotulo">3 passos</span>
          </header>

          <ol className="passos-lista">
            {PASSOS.map((passo, i) => (
              <li key={passo.titulo} className={`passo recorte ${tomPorPosicao(i)}`}>
                <span className="passo-numero serif">{i + 1}</span>
                <div>
                  <h3 className="serif">{passo.titulo}</h3>
                  <p>{passo.texto}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </main>

      <footer className="rodape mono">Celebra · projeto acadêmico #ElasTech · Equipe 1</footer>
    </div>
  )
}

function IngressoDestaque({ evento }) {
  const { dia, mes } = diaEMes(evento.dataHora)

  return (
    <Link to={`/eventos/${evento.id}`} className="destaque recorte tom-vinho">
      <div className="destaque-canhoto">
        <CodigoBarras codigo={`CEL-${evento.id}`} largura={30} altura={150} />
        <span className="destaque-vertical mono">
          {dia} {mes} · {formatarHora(evento.dataHora)}
        </span>
      </div>

      <div className="destaque-corpo">
        <span className="rotulo">Próximo na agenda</span>
        <p className="destaque-data serif">{dia} {mes}</p>
        <h2 className="serif">{evento.nome}</h2>
        <p className="destaque-local">{evento.local}</p>
        <p className="destaque-hora serif">{formatarHora(evento.dataHora)}</p>
        <span className="destaque-cta mono">Garantir ingresso →</span>
      </div>

      <div className="destaque-arte">
        <Gravura tema={temaEscolhido(evento)} imagem={evento.imagem} titulo={evento.nome} />
      </div>
    </Link>
  )
}

export default Eventos
