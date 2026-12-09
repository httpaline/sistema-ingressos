import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Topo from '../components/Topo'
import Gravura from '../components/Gravura'
import CodigoBarras from '../components/CodigoBarras'
import { buscarEventos } from '../services/eventos'
import { eventosExemplo } from '../data/eventosExemplo'
import {
  diaEMes,
  formatarClassificacao,
  formatarData,
  formatarHora,
  formatarPreco,
  temaEscolhido,
  tomPorPosicao,
} from '../utils/formatar'
import './Eventos.css'

const PASSOS = [
  { titulo: 'Escolha a noite', texto: 'Veja os eventos em cartaz, escolha o setor e quantos ingressos quer (até 4).' },
  { titulo: 'Pague com calma', texto: 'Pix ou cartão pelo ElasBank. Seus lugares ficam guardados por 15 minutos.' },
  { titulo: 'Mostre na entrada', texto: 'O ingresso aparece em Meus ingressos com um QR code. É só apresentar na porta.' },
]

function Eventos() {
  const [eventos, setEventos] = useState(eventosExemplo)
  const [aviso, setAviso] = useState('')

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
            {eventos.map((evento) => (
              <CartazEvento key={evento.id} evento={evento} />
            ))}
          </div>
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

function CartazEvento({ evento }) {
  const indisponivel = evento.esgotado || !evento.vendasAbertas

  return (
    <Link to={`/eventos/${evento.id}`} className={`cartaz-envoltorio ${indisponivel ? 'cartaz-off' : ''}`}>
      <article className="cartaz selo">
        <div className="cartaz-gravura">
          <Gravura tema={temaEscolhido(evento)} imagem={evento.imagem} titulo={evento.nome} />
        </div>

        <div className="cartaz-titulo">
          <h3 className="serif">{evento.nome}</h3>
          <span className="classificacao" title="Classificação etária">
            {formatarClassificacao(evento.idadeMinima)}
          </span>
        </div>
        <p className="cartaz-local mono">{evento.local}</p>

        <dl className="cartaz-grade mono">
          <div>
            <dt>Data :</dt>
            <dd>{formatarData(evento.dataHora)}</dd>
          </div>
          <div>
            <dt>Hora :</dt>
            <dd>{formatarHora(evento.dataHora)}</dd>
          </div>
          <div>
            <dt>A partir de :</dt>
            <dd>{Number(evento.menorPreco) > 0 ? formatarPreco(evento.menorPreco) : 'Em breve'}</dd>
          </div>
        </dl>

        <p className="cartaz-rodape mono">
          {evento.esgotado ? 'Lotação esgotada.' : !evento.vendasAbertas ? 'Vendas encerradas.' : 'Admite uma entrada por ingresso.'}
        </p>

        {indisponivel && (
          <span className="carimbo cartaz-carimbo">{evento.esgotado ? 'Esgotado' : 'Encerrado'}</span>
        )}
      </article>
    </Link>
  )
}

export default Eventos
