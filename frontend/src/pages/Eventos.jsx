
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import './Eventos.css'
import Header from '../components/Header'

function Eventos() {
  const [eventos, setEventos] = useState([])

  useEffect(() => {
    function carregarEventos() {
      const dados = JSON.parse(
        localStorage.getItem('eventosAdmin') || '[]'
      )

      const agora = new Date()

      const eventosFormatados = dados.map((evento) => {
        const setores = evento.setores || []

        const precos = setores.map((setor) => Number(setor.preco))

        const menorPreco = precos.length > 0
          ? Math.min(...precos)
          : 0

        const esgotado = setores.length > 0 &&
          setores.every((setor) => Number(setor.disponiveis) <= 0)

        const dataEvento = new Date(evento.dataHora)
        const dataValida = !isNaN(dataEvento.getTime())

        const eventoPassado =
          dataValida && dataEvento < agora

        // As vendas encerram 2 horas antes do evento.
        const encerramentoVendas = new Date(
          dataEvento.getTime() - 2 * 60 * 60 * 1000
        )

        const vendasEncerradasPorHorario =
          dataValida && agora >= encerramentoVendas

        const vendasAbertas = evento.vendasAbertas !== false

        const indisponivel =
          !dataValida ||
          eventoPassado ||
          vendasEncerradasPorHorario ||
          esgotado ||
          !vendasAbertas

        return {
          ...evento,
          menorPreco,
          esgotado,
          vendasAbertas,
          eventoPassado,
          vendasEncerradasPorHorario,
          indisponivel,
        }
      })

      setEventos(eventosFormatados)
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

  function mensagemIndisponibilidade(evento) {
    if (evento.eventoPassado) {
      return 'Evento encerrado'
    }

    if (evento.esgotado) {
      return 'Ingressos esgotados'
    }

    if (evento.vendasEncerradasPorHorario) {
      return 'Vendas encerradas'
    }

    if (!evento.vendasAbertas) {
      return 'Vendas encerradas'
    }

    if (evento.indisponivel) {
      return 'Indisponível'
    }

    return 'Ingressos disponíveis'
  }

  return (
    <main className="eventos-container">
      <Header />

      <section className="eventos-banner">
        <h2>Encontre seu próximo evento!</h2>
        <p>
          Shows, festivais e experiências incríveis esperam por você.
        </p>
      </section>

      <section className="lista-eventos">
        <h2>Eventos</h2>
        <p>Escolha seu próximo momento especial.</p>

        {eventos.length === 0 ? (
          <p className="eventos-vazio">
            Nenhum evento cadastrado no momento.
          </p>
        ) : (
          <div className="eventos-grid">
            {eventos.map((evento) => {
              const classificacao = formatarClassificacao(
                evento.idadeMinima
              )

              return (
                <Link
                  to={`/eventos/${evento.id}`}
                  className={`evento-card ${
                    evento.indisponivel ? 'evento-indisponivel' : ''
                  }`}
                  key={evento.id}
                >
                  <div className="evento-imagem">
                    {evento.imagem ? (
                      <img
                        src={evento.imagem}
                        alt={evento.nome}
                      />
                    ) : (
                      <span>🎟️</span>
                    )}

                    <span className="evento-categoria">
                      EVENTO
                    </span>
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

                    <p>{mensagemIndisponibilidade(evento)}</p>
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </section>
    </main>
  )
}

export default Eventos
