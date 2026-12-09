import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Topo from '../components/Topo'
import Gravura from '../components/Gravura'
import { buscarCarrinho, limparCarrinho, removerDoCarrinho } from '../services/carrinho'
import { cancelarPedido, criarPedido } from '../services/pedidos'
import { formatarData, formatarHora, formatarPreco, temaEscolhido } from '../utils/formatar'
import './Operacao.css'
import './Carrinho.css'

function Carrinho() {
  const navigate = useNavigate()
  const [itens, setItens] = useState(buscarCarrinho)
  const [erro, setErro] = useState('')
  const [reservando, setReservando] = useState(false)

  const total = itens.reduce((soma, item) => soma + item.setor.preco * item.quantidade, 0)
  const ingressos = itens.reduce((soma, item) => soma + item.quantidade, 0)

  function remover(setorId) {
    setItens(removerDoCarrinho(setorId))
  }

  // Cada item vira um pedido na API (os lugares ficam reservados por 15 min).
  // Se algum falhar, cancela os que já foram criados para não prender lugares.
  async function finalizar() {
    if (!localStorage.getItem('token')) {
      navigate('/login', { state: { origem: '/carrinho' } })
      return
    }

    setErro('')
    setReservando(true)
    const criados = []
    try {
      for (const item of itens) {
        try {
          criados.push(await criarPedido(item.setor.id, item.quantidade))
        } catch (error) {
          throw new Error(`${item.evento.nome} · ${item.setor.nome}: ${error.message}`, { cause: error })
        }
      }
      limparCarrinho()
      navigate('/compra', { state: { pedidos: criados } })
    } catch (error) {
      await Promise.allSettled(criados.map((p) => cancelarPedido(p.id)))
      setErro(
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

      <main className="operacao carrinho">
        <header className="operacao-cabecalho">
          <p className="rotulo">Sua sacola de ingressos</p>
          <h1 className="serif">Carrinho</h1>
          <p className="operacao-sub">Junte ingressos de eventos diferentes e pague tudo de uma vez.</p>
        </header>

        {erro && <p className="mensagem-erro" role="alert">{erro}</p>}

        {itens.length === 0 ? (
          <div className="carrinho-vazio">
            <p>Seu carrinho está vazio.</p>
            <Link to="/agenda" className="botao">Ver a agenda</Link>
          </div>
        ) : (
          <>
            <ul className="carrinho-lista">
              {itens.map((item) => (
                <li key={item.setor.id} className="carrinho-item">
                  <div className="carrinho-arte">
                    <Gravura tema={temaEscolhido(item.evento)} titulo={item.evento.nome} />
                  </div>
                  <div className="carrinho-info">
                    <Link to={`/eventos/${item.evento.id}`} className="serif">{item.evento.nome}</Link>
                    <p className="mono">
                      {formatarData(item.evento.dataHora)} · {formatarHora(item.evento.dataHora)} · {item.evento.local}
                    </p>
                    <p>
                      {item.setor.nome} · {item.quantidade}x {formatarPreco(item.setor.preco)}
                    </p>
                  </div>
                  <div className="carrinho-valor">
                    <strong className="serif">{formatarPreco(item.setor.preco * item.quantidade)}</strong>
                    <button type="button" className="carrinho-remover" onClick={() => remover(item.setor.id)}>
                      Remover
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            <div className="carrinho-total recorte tom-creme">
              <div>
                <span className="rotulo">Total · {ingressos} ingresso(s)</span>
                <strong className="serif">{formatarPreco(total)}</strong>
              </div>
              <button type="button" className="botao" onClick={finalizar} disabled={reservando}>
                {reservando ? 'Reservando seus lugares…' : 'Ir para o pagamento'}
              </button>
            </div>

            <Link to="/agenda" className="link-sutil">← Continuar escolhendo</Link>
          </>
        )}
      </main>
    </div>
  )
}

export default Carrinho
