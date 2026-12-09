import { Link } from 'react-router-dom'
import Gravura from './Gravura'
import { formatarClassificacao, formatarData, formatarHora, formatarPreco, temaEscolhido } from '../utils/formatar'

// Cartaz em forma de selo, usado na vitrine e na agenda (estilos em Eventos.css)
function CartazEvento({ evento, limiteAtingido = false }) {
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
          {evento.esgotado
            ? 'Lotação esgotada.'
            : !evento.vendasAbertas
              ? 'Vendas encerradas.'
              : limiteAtingido
                ? 'Você já garantiu seus 4 ingressos.'
                : 'Admite uma entrada por ingresso.'}
        </p>

        {indisponivel && (
          <span className="carimbo cartaz-carimbo">{evento.esgotado ? 'Esgotado' : 'Encerrado'}</span>
        )}
      </article>
    </Link>
  )
}

export default CartazEvento
