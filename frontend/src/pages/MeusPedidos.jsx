import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Topo from '../components/Topo'
import Gravura from '../components/Gravura'
import QrIlustrativo from '../components/QrIlustrativo'
import CodigoBarras from '../components/CodigoBarras'
import { diaEMes, formatarHora, formatarPreco, temaDoEvento } from '../utils/formatar'
import { buscarMeusIngressos, meusPedidosLocais } from '../services/pedidos'
import './MeusPedidos.css'

const STATUS = {
  PAGO: { tom: 'tom-creme', texto: 'Ingresso válido', carimbo: null },
  EM_ANALISE: { tom: 'tom-marinho', texto: 'Estamos conferindo seu pagamento', carimbo: 'Em análise' },
  AGUARDANDO_PAGAMENTO: { tom: 'tom-creme', texto: 'Aguardando pagamento', carimbo: 'Pendente' },
  RECUSADO: { tom: 'tom-vinho', texto: 'Pagamento recusado', carimbo: 'Recusado' },
  CANCELADO: { tom: 'tom-vinho', texto: 'Pedido cancelado', carimbo: 'Cancelado' },
  REEMBOLSADO: { tom: 'tom-vinho', texto: 'Valor devolvido', carimbo: 'Reembolsado' },
  EXPIRADO: { tom: 'tom-vinho', texto: 'A reserva expirou', carimbo: 'Expirado' },
  USADO: { tom: 'tom-creme', texto: 'Ingresso já utilizado', carimbo: 'Utilizado' },
}

// Um pedido pago vira um bilhete por ingresso (cada um com seu código);
// os demais aparecem como um bilhete só, com o status do pedido.
function bilhetesDoPedido(pedido) {
  const base = {
    pedidoId: pedido.id,
    status: pedido.status,
    evento: pedido.evento.nome,
    dataHora: pedido.evento.dataHora,
    local: pedido.evento.local,
    setor: pedido.setor.nome,
  }

  if (pedido.status === 'PAGO') {
    return pedido.ingressos.map((ingresso) => ({
      ...base,
      chave: ingresso.codigo,
      codigo: ingresso.codigo,
      quantidade: 1,
      total: pedido.setor.preco,
      status: ingresso.usado ? 'USADO' : 'PAGO',
    }))
  }

  return [{
    ...base,
    chave: `pedido-${pedido.id}`,
    codigo: String(pedido.id),
    quantidade: pedido.quantidade,
    total: pedido.total,
  }]
}

function MeusPedidos() {
  const [bilhetes, setBilhetes] = useState(() => meusPedidosLocais().flatMap(bilhetesDoPedido))

  // Junta os ingressos pagos que a API já conhece (quando a Parte 4 entrar).
  useEffect(() => {
    buscarMeusIngressos()
      .then((daApi) => {
        const locais = meusPedidosLocais().flatMap(bilhetesDoPedido)
        const codigos = new Set(locais.map((b) => b.codigo))
        const novos = (daApi || [])
          .filter((i) => !codigos.has(String(i.codigo)))
          .map((i) => ({
            chave: String(i.codigo),
            codigo: String(i.codigo),
            pedidoId: null,
            status: i.usado ? 'USADO' : 'PAGO',
            evento: i.evento.nome,
            dataHora: i.evento.dataHora,
            local: i.evento.local,
            setor: i.setor,
            quantidade: 1,
            total: i.valorPago,
          }))
        setBilhetes([...locais, ...novos])
      })
      .catch(() => {})
  }, [])

  return (
    <div className="pagina">
      <Topo />

      <main className="pedidos">
        <header className="pedidos-cabecalho">
          <p className="rotulo">Sua gaveta de ingressos</p>
          <h1 className="serif">Meus ingressos</h1>
        </header>

        <div className="pedidos-lista">
          {bilhetes.length === 0 && (
            <p className="mono">Você ainda não tem ingressos. Que tal escolher uma noite?</p>
          )}
          {bilhetes.map((bilhete) => (
            <IngressoPedido key={bilhete.chave} pedido={bilhete} />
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
        <span className="bilhete-codigo mono">
          {valido || !pedido.pedidoId ? pedido.codigo.slice(0, 8).toUpperCase() : `#${pedido.pedidoId}`}
        </span>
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
