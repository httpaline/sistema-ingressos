
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { buscarEventos } from '../services/eventos'
import './Eventos.css'

const eventosExemplo = [
  {
    id: 1,
    nome: 'Festival de Música',
    dataHora: '2026-12-20T21:00:00',
    local: 'Belo Horizonte - MG',
    idadeMinima: 16,
    menorPreco: 89.90,
    esgotado: false,
    vendasAbertas: true,
  },
  {
    id: 2,
    nome: 'Noite de Stand-up',
    dataHora: '2026-12-22T20:00:00',
    local: 'Contagem - MG',
    idadeMinima: 14,
    menorPreco: 45.00,
    esgotado: false,
    vendasAbertas: true,
  },
  {
    id: 3,
    nome: 'Festival Gastronômico',
    dataHora: '2026-12-27T12:00:00',
    local: 'Nova Lima - MG',
    idadeMinima: 0,
    menorPreco: 35.00,
    esgotado: false,
    vendasAbertas: true,
  },
]

function Eventos() {
  const [eventos, setEventos] = useState(eventosExemplo)
  const [erro, setErro] = useState('')
  const estaLogado = Boolean(localStorage.getItem('token'))

  useEffect(() => {
    async function carregarEventos() {
      try {
        const dados = await buscarEventos()
        setEventos(dados)
        setErro('')
      } catch (error) {
        setErro(
          'Não foi possível carregar os eventos da API. Exibindo dados de demonstração.'
        )
      }
    }

    carregarEventos()
  }, [])

  function formatarData(data) {
    return new Date(data).toLocaleString('pt-BR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  function formatarClassificacao(idade) {
    return idade === 0 ? 'L' : String(idade)
  }

  return (
    <main className="eventos-container">
      <header className="eventos-header">
        <h1>Ingressos</h1>

        <nav>
            {estaLogado ? (
                <Link to="/meus-pedidos">Meus pedidos</Link>
            ) : (
                <>
                <Link to="/login">Entrar</Link>
                <Link to="/cadastro">Criar conta</Link>
                </>
            )}
        </nav>
      </header>

      <section className="eventos-banner">
        <h2>Encontre seu próximo evento!</h2>
        <p>
          Shows, festivais e experiências incríveis esperam por você.
        </p>
      </section>

      <section className="lista-eventos">
        <h2>Eventos disponíveis</h2>
        <p>Escolha seu próximo momento especial.</p>

        {erro && <p className="mensagem-erro">{erro}</p>}

        <div className="eventos-grid">
          {eventos.map((evento) => {
            const classificacao = formatarClassificacao(evento.idadeMinima)

            return (
              <Link
                to={`/eventos/${evento.id}`}
                className="evento-card"
                key={evento.id}
                >
                <div className="evento-imagem">
                  <span>🎟️</span>
                  <span className="evento-categoria">EVENTO</span>
                </div>

                <div className="evento-info">
                  <span
                    className={`classificacao classificacao-${classificacao}`}
                  >
                    {classificacao}
                  </span>

                  <h3>{evento.nome}</h3>

                  <p>📅 {formatarData(evento.dataHora)}</p>
                  <p>📍 {evento.local}</p>

                  <div className="evento-preco">
                    <span>A partir de</span>
                    <strong>
                      R$ {Number(evento.menorPreco).toFixed(2).replace('.', ',')}
                    </strong>
                  </div>

                  {evento.esgotado && <p>Ingressos esgotados</p>}

                  {!evento.esgotado && !evento.vendasAbertas && (
                    <p>Vendas encerradas</p>
                  )}
                </div>
              </Link>
            )
          })}
        </div>
      </section>
    </main>
  )
}

export default Eventos
