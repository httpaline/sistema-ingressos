
import { useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import './EventoDetalhes.css'

const eventosDetalhados = [
  {
    id: 1,
    nome: 'Festival de Música',
    descricao: 'Uma noite especial com muita música e diversão!',
    dataHora: '2026-12-20T21:00:00',
    local: 'Belo Horizonte - MG',
    idadeMinima: 16,
    vendasAbertas: true,
    setores: [
      { id: 1, nome: 'Pista', preco: 89.90, disponivel: 150 },
      { id: 2, nome: 'VIP', preco: 180.00, disponivel: 50 },
    ],
  },
  {
    id: 2,
    nome: 'Noite de Stand-up',
    descricao: 'Uma noite de muitas risadas e humor!',
    dataHora: '2026-12-22T20:00:00',
    local: 'Contagem - MG',
    idadeMinima: 14,
    vendasAbertas: true,
    setores: [
      { id: 3, nome: 'Plateia', preco: 45.00, disponivel: 100 },
      { id: 4, nome: 'Camarote', preco: 90.00, disponivel: 20 },
    ],
  },
  {
    id: 3,
    nome: 'Festival Gastronômico',
    descricao: 'Experimente sabores e pratos especiais!',
    dataHora: '2026-12-27T12:00:00',
    local: 'Nova Lima - MG',
    idadeMinima: 0,
    vendasAbertas: true,
    setores: [
      { id: 5, nome: 'Entrada', preco: 35.00, disponivel: 200 },
    ],
  },
]

function EventoDetalhes() {
  const { id } = useParams()
  const navigate = useNavigate()

  const evento = eventosDetalhados.find(
    (item) => item.id === Number(id)
  )

  const [setorSelecionado, setSetorSelecionado] = useState('')
  const [quantidade, setQuantidade] = useState(1)

  if (!evento) {
    return (
      <main>
        <h2>Evento não encontrado.</h2>
        <Link to="/">Voltar aos eventos</Link>
      </main>
    )
  }

  const setor = evento.setores.find(
    (item) => item.id === Number(setorSelecionado)
  )

  const total = setor ? setor.preco * quantidade : 0

  function formatarData(data) {
    return new Date(data).toLocaleString('pt-BR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return (
    <main className="detalhes-container">
      <Link to="/">← Voltar aos eventos</Link>

      <section className="detalhes-card">
        <span className="detalhes-classificacao">
          Classificação: {evento.idadeMinima === 0 ? 'Livre' : `${evento.idadeMinima} anos`}
        </span>

        <h1>{evento.nome}</h1>

        <p>{evento.descricao}</p>

        <p>📅 {formatarData(evento.dataHora)}</p>
        <p>📍 {evento.local}</p>

        <h2>Escolha seu setor</h2>

        <div className="setores-lista">
          {evento.setores.map((item) => (
            <label key={item.id} className="setor-opcao">
              <input
                type="radio"
                name="setor"
                value={item.id}
                checked={setorSelecionado === String(item.id)}
                onChange={() => {
                  setSetorSelecionado(String(item.id))
                  setQuantidade(1)
                }}
                disabled={item.disponivel === 0}
              />

              <span>
                <strong>{item.nome}</strong>
                <br />
                R$ {item.preco.toFixed(2).replace('.', ',')}
                <br />
                {item.disponivel === 0
                  ? 'Esgotado'
                  : `${item.disponivel} disponíveis`}
              </span>
            </label>
          ))}
        </div>

        <h2>Quantidade de ingressos</h2>

        <select
          value={quantidade}
          onChange={(event) => setQuantidade(Number(event.target.value))}
          disabled={!setor}
        >
          {[1, 2, 3, 4]
            .filter((numero) => numero <= (setor?.disponivel ?? 0))
            .map((numero) => (
              <option key={numero} value={numero}>
                {numero}
              </option>
            ))}
        </select>

        <div className="detalhes-total">
          <span>Valor total:</span>
          <strong>
            R$ {total.toFixed(2).replace('.', ',')}
          </strong>
        </div>

        
        <button
            type="button"
            disabled={!setor || !evento.vendasAbertas}
            onClick={() => {
                const estaLogado = Boolean(localStorage.getItem('token'))

                const dadosCompra = {
                evento,
                setor,
                quantidade,
                total,
                }

                if (!estaLogado) {
                navigate('/login', {
                    state: {
                    origem: '/compra',
                    dadosCompra,
                    },
                })
                return
                }

                navigate('/compra', {
                state: dadosCompra,
                })
            }}
            >
            Continuar compra
        </button>


        {!evento.vendasAbertas && (
          <p>As vendas estão encerradas.</p>
        )}
      </section>
    </main>
  )
}

export default EventoDetalhes
