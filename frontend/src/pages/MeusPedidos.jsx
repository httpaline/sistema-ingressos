import { Link } from 'react-router-dom'
import Topo from '../components/Topo'
import Gravura from '../components/Gravura'
import QrIlustrativo from '../components/QrIlustrativo'
import CodigoBarras from '../components/CodigoBarras'
import { diaEMes, formatarHora, formatarPreco, temaDoEvento } from '../utils/formatar'
import './MeusPedidos.css'

// Exemplo até a Parte 4 entregar GET /pedidos/meus
const pedidosExemplo = [
  {
    id: 1042,
    status: 'PAGO',
    evento: 'Festival de Música',
    dataHora: '2026-12-20T21:00:00',
    local: 'Belo Horizonte - MG',
    setor: 'Pista',
    quantidade: 2,
    total: 179.8,
    codigo: '7f3a-91c2',
  },
  {
    id: 1051,
    status: 'EM_ANALISE',
    evento: 'Noite de Stand-up',
    dataHora: '2026-12-22T20:00:00',
    local: 'Contagem - MG',
    setor: 'Mesa na frente',
    quantidade: 4,
    total: 360,
    codigo: 'b210-44de',
  },
  {
    id: 1007,
    status: 'EXPIRADO',
    evento: 'Peça Auto da Lua',
    dataHora: '2026-12-27T19:00:00',
    local: 'Nova Lima - MG',
    setor: 'Balcão',
    quantidade: 1,
    total: 60,
    codigo: 'c9e1-0a77',
  },
]

const STATUS = {
  PAGO: { tom: 'tom-creme', texto: 'Ingresso válido', carimbo: null },
  EM_ANALISE: { tom: 'tom-marinho', texto: 'Estamos conferindo seu pagamento', carimbo: 'Em análise' },
  AGUARDANDO_PAGAMENTO: { tom: 'tom-creme', texto: 'Aguardando pagamento', carimbo: 'Pendente' },
  RECUSADO: { tom: 'tom-vinho', texto: 'Pagamento recusado', carimbo: 'Recusado' },
  CANCELADO: { tom: 'tom-vinho', texto: 'Pedido cancelado', carimbo: 'Cancelado' },
  REEMBOLSADO: { tom: 'tom-vinho', texto: 'Valor devolvido', carimbo: 'Reembolsado' },
  EXPIRADO: { tom: 'tom-vinho', texto: 'A reserva expirou', carimbo: 'Expirado' },
}

function MeusPedidos() {
  return (
    <div className="pagina">
      <Topo />

      <main className="pedidos">
        <header className="pedidos-cabecalho">
          <p className="rotulo">Sua gaveta de ingressos</p>
          <h1 className="serif">Meus ingressos</h1>
        </header>

        <div className="pedidos-lista">
          {pedidosExemplo.map((pedido) => (
            <IngressoPedido key={pedido.id} pedido={pedido} />
          ))}
        </div>

        <Link to="/" className="link-sutil">← Ver mais eventos</Link>
      </main>
    </div>
  )
}

function IngressoPedido({ pedido }) {
  const info = STATUS[pedido.status] || STATUS.CANCELADO
  const { dia, mes } = diaEMes(pedido.dataHora)
  const valido = pedido.status === 'PAGO'

  return (
    <article className={`bilhete recorte ${info.tom} ${valido ? '' : 'bilhete-inativo'}`}>
      <div className="bilhete-canhoto">
        {valido ? (
          <QrIlustrativo codigo={pedido.codigo} tamanho={96} />
        ) : (
          <CodigoBarras codigo={pedido.codigo} largura={28} altura={110} />
        )}
        <span className="bilhete-codigo mono">#{pedido.id}</span>
      </div>

      <div className="bilhete-corpo">
        <span className="rotulo">{info.texto}</span>
        <p className="bilhete-data serif">{dia} {mes}</p>
        <h2 className="serif">{pedido.evento}</h2>
        <dl className="bilhete-ficha mono">
          <div><dt>Setor</dt><dd>{pedido.setor}</dd></div>
          <div><dt>Qtd.</dt><dd>{pedido.quantidade}</dd></div>
          <div><dt>Total</dt><dd>{formatarPreco(pedido.total)}</dd></div>
        </dl>
        <p className="bilhete-hora serif">{formatarHora(pedido.dataHora)}</p>

        {pedido.status === 'EM_ANALISE' && (
          <p className="bilhete-nota">
            Por segurança, algumas compras passam por uma conferência rápida. Seus lugares
            estão reservados e você recebe a confirmação aqui.
          </p>
        )}
      </div>

      <div className="bilhete-arte">
        <Gravura tema={temaDoEvento(pedido.evento)} titulo={pedido.evento} />
      </div>

      {info.carimbo && <span className="carimbo bilhete-carimbo">{info.carimbo}</span>}
    </article>
  )
}

export default MeusPedidos
