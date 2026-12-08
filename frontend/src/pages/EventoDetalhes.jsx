
import { useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import './EventoDetalhes.css'
import Header from '../components/Header'
import { adicionarAoCarrinho } from '../services/carrinho'

function EventoDetalhes() {
  const { id } = useParams()
  const navigate = useNavigate()

  // Busca o evento cadastrado pelo administrador
  const [evento] = useState(() => {
    const eventos = JSON.parse(
      localStorage.getItem('eventosAdmin') || '[]'
    )

    const encontrado = eventos.find(
      (item) => String(item.id) === id
    )

    if (!encontrado) return null

    return {
      ...encontrado,
      setores: (encontrado.setores || []).map((setor) => ({
        ...setor,
        preco: Number(setor.preco),
        disponiveis: Number(
          setor.disponiveis ?? setor.disponivel ?? 0
        ),
      })),
      vendasAbertas: encontrado.vendasAbertas !== false,
    }
  })

  const [quantidades, setQuantidades] = useState({})

  if (!evento) {
    return (
      <main className="detalhes-container">
        <Header pagina="detalhes" />
        <section className="detalhes-card">
          <h2>Evento não encontrado.</h2>
          <Link to="/">Voltar aos eventos</Link>
        </section>
      </main>
    )
  }

  function formatarData(data) {
    return new Date(data).toLocaleString('pt-BR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const totalIngressosSelecionados = Object.values(quantidades)
    .reduce((total, quantidade) => total + quantidade, 0)

  const valorTotal = evento.setores.reduce((total, setor) => {
    const quantidade = quantidades[setor.id] || 0
    return total + setor.preco * quantidade
  }, 0)

  function atualizarQuantidade(setor, novaQuantidade) {
    const quantidadeAtual = quantidades[setor.id] || 0

    const totalSemEsteSetor =
      totalIngressosSelecionados - quantidadeAtual

    if (totalSemEsteSetor + novaQuantidade > 4) {
      alert('Você pode selecionar no máximo 4 ingressos por evento.')
      return
    }

    setQuantidades((estadoAtual) => ({
      ...estadoAtual,
      [setor.id]: novaQuantidade,
    }))
  }

  function continuarCompra() {
    const setoresSelecionados = evento.setores.filter(
      (setor) => (quantidades[setor.id] || 0) > 0
    )

    if (setoresSelecionados.length === 0) {
      alert('Selecione pelo menos um ingresso.')
      return
    }

    const carrinhoAtual = JSON.parse(
      localStorage.getItem('carrinho') || '[]'
    )

    const quantidadeNoCarrinho = carrinhoAtual
      .filter((item) => item.evento?.id === evento.id)
      .reduce((total, item) => total + item.quantidade, 0)

    if (quantidadeNoCarrinho + totalIngressosSelecionados > 4) {
      alert(
        `Você já possui ${quantidadeNoCarrinho} ingresso(s) deste evento no carrinho. O limite é de 4 ingressos por evento.`
      )
      return
    }

    setoresSelecionados.forEach((setor) => {
      const quantidade = quantidades[setor.id]

      adicionarAoCarrinho({
        evento,
        setor,
        quantidade,
        total: setor.preco * quantidade,
      })
    })

    const estaLogado = Boolean(localStorage.getItem('token'))

    if (!estaLogado) {
      navigate('/login', {
        state: {
          origem: '/compra',
        },
      })
      return
    }

    navigate('/compra')
  }

  return (
    <main className="detalhes-container">
      <Header pagina="detalhes" />

      <section className="detalhes-card">
        {evento.imagem && (
          <div className="detalhes-imagem">
            <img src={evento.imagem} alt={evento.nome} />
          </div>
        )}

        <span className="detalhes-classificacao">
          Classificação: {evento.idadeMinima === 0
            ? 'Livre'
            : `${evento.idadeMinima} anos`}
        </span>

        <h1>{evento.nome}</h1>

        <p>{evento.descricao}</p>

        <p>📅 {formatarData(evento.dataHora)}</p>
        <p>📍 {evento.local}</p>

        <h2>Escolha seus setores</h2>

        {evento.setores.length === 0 ? (
          <p>Os setores deste evento ainda não foram cadastrados.</p>
        ) : (
          <div className="setores-lista">
            {evento.setores.map((setor) => {
              const quantidade = quantidades[setor.id] || 0

              const limiteDisponivel = Math.min(
                setor.disponiveis,
                4 - (totalIngressosSelecionados - quantidade)
              )

              return (
                <div key={setor.id} className="setor-opcao">
                  <div>
                    <strong>{setor.nome}</strong>

                    <p>
                      R$ {setor.preco.toFixed(2).replace('.', ',')}
                    </p>

                    <p>
                      {setor.disponiveis <= 0
                        ? 'Esgotado'
                        : `${setor.disponiveis} disponíveis`}
                    </p>
                  </div>

                  <label>
                    Quantidade:

                    <select
                      value={quantidade}
                      onChange={(e) =>
                        atualizarQuantidade(
                          setor,
                          Number(e.target.value)
                        )
                      }
                      disabled={
                        setor.disponiveis <= 0 ||
                        !evento.vendasAbertas
                      }
                    >
                      {Array.from(
                        { length: Math.max(0, limiteDisponivel) + 1 },
                        (_, numero) => numero
                      ).map((numero) => (
                        <option key={numero} value={numero}>
                          {numero}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              )
            })}
          </div>
        )}

        <div className="detalhes-total">
          <p>
            Ingressos selecionados: {totalIngressosSelecionados}/4
          </p>

          <span>Valor total:</span>

          <strong>
            R$ {valorTotal.toFixed(2).replace('.', ',')}
          </strong>
        </div>

        <button
          type="button"
          disabled={
            totalIngressosSelecionados === 0 ||
            !evento.vendasAbertas
          }
          onClick={continuarCompra}
        >
          Adicionar ao carrinho
        </button>

        {!evento.vendasAbertas && (
          <p>As vendas estão encerradas.</p>
        )}
      </section>
    </main>
  )
}

export default EventoDetalhes
