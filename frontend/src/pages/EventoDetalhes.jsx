
import { useState, useEffect } from 'react'
import {
  useParams,
  Link,
  useNavigate,
  useLocation,
} from 'react-router-dom'
import './EventoDetalhes.css'
import Header from '../components/Header'
import { adicionarAoCarrinho } from '../services/carrinho'

function EventoDetalhes() {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()

  function carregarEvento() {
    const eventos = JSON.parse(
      localStorage.getItem('eventosAdmin') || '[]'
    )

    const encontrado = eventos.find(
      (item) => String(item.id) === id
    )

    if (!encontrado) return null

    const dataEvento = new Date(encontrado.dataHora)
    const agora = new Date()

    const dataValida = !isNaN(dataEvento.getTime())

    const eventoPassado =
      dataValida && dataEvento < agora

    const encerramentoVendas = new Date(
      dataEvento.getTime() - 2 * 60 * 60 * 1000
    )

    const vendasEncerradasPorHorario =
      dataValida && agora >= encerramentoVendas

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
      eventoPassado,
      vendasEncerradasPorHorario,
      dataValida,
    }
  }

  const [evento, setEvento] = useState(carregarEvento)
  const [quantidades, setQuantidades] = useState({})

  // Atualiza os dados do evento quando a página é aberta novamente.
  useEffect(() => {
    setEvento(carregarEvento())
    setQuantidades({})
  }, [id, location.key])

  // Atualiza quando outra página altera o localStorage nesta aba
  // ou quando outra aba do navegador altera o estoque.
  useEffect(() => {
    function atualizarEstoque() {
      setEvento(carregarEvento())
    }

    window.addEventListener('focus', atualizarEstoque)
    window.addEventListener('storage', atualizarEstoque)

    return () => {
      window.removeEventListener('focus', atualizarEstoque)
      window.removeEventListener('storage', atualizarEstoque)
    }
  }, [id])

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

  const esgotado =
    evento.setores.length > 0 &&
    evento.setores.every((setor) => setor.disponiveis <= 0)

  const indisponivel =
    !evento.dataValida ||
    evento.eventoPassado ||
    evento.vendasEncerradasPorHorario ||
    !evento.vendasAbertas ||
    esgotado

  const emailUsuario = (
    localStorage.getItem('email') || ''
  ).toLowerCase()

  const pedidos = JSON.parse(
    localStorage.getItem('pedidos') || '[]'
  )

  // Conta os ingressos dos pedidos em análise ou pagos.
  const quantidadeJaComprada = pedidos
    .filter(
      (pedido) =>
        pedido.usuarioEmail?.toLowerCase() === emailUsuario &&
        ['EM_ANALISE', 'PAGO'].includes(pedido.status)
    )
    .reduce((total, pedido) => {
      const quantidadeDoEvento = (pedido.itens || [])
        .filter(
          (item) =>
            String(item.evento?.id) === String(evento.id)
        )
        .reduce(
          (soma, item) => soma + Number(item.quantidade || 0),
          0
        )

      return total + quantidadeDoEvento
    }, 0)

  // Conta os ingressos deste evento que já estão no carrinho.
  const carrinhoAtual = JSON.parse(
    localStorage.getItem('carrinho') || '[]'
  )

  const quantidadeNoCarrinho = carrinhoAtual
    .filter(
      (item) =>
        String(item.evento?.id) === String(evento.id)
    )
    .reduce(
      (total, item) => total + Number(item.quantidade || 0),
      0
    )

  const quantidadeJaPossui =
    quantidadeJaComprada + quantidadeNoCarrinho

  const limiteRestante = Math.max(
    0,
    4 - quantidadeJaPossui
  )

  function formatarData(data) {
    return new Date(data).toLocaleString('pt-BR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  // Recupera a data de nascimento do usuário.
  function obterDataNascimento() {
    const dataSalva = localStorage.getItem('dataNascimento')

    if (dataSalva) {
      return dataSalva
    }

    const usuarios = JSON.parse(
      localStorage.getItem('usuarios') || '[]'
    )

    const usuario = usuarios.find(
      (item) =>
        item.email?.toLowerCase() === emailUsuario
    )

    return usuario?.dataNascimento || null
  }

  // Calcula a idade considerando se já fez aniversário.
  function calcularIdade(dataNascimento) {
    if (!dataNascimento) return null

    const nascimento = new Date(`${dataNascimento}T00:00:00`)
    const hoje = new Date()

    if (
      isNaN(nascimento.getTime()) ||
      nascimento > hoje
    ) {
      return null
    }

    let idade = hoje.getFullYear() - nascimento.getFullYear()

    const aindaNaoFezAniversario =
      hoje.getMonth() < nascimento.getMonth() ||
      (
        hoje.getMonth() === nascimento.getMonth() &&
        hoje.getDate() < nascimento.getDate()
      )

    if (aindaNaoFezAniversario) {
      idade--
    }

    return idade
  }

  const totalIngressosSelecionados = Object.values(quantidades)
    .reduce((total, quantidade) => total + quantidade, 0)

  const valorTotal = evento.setores.reduce((total, setor) => {
    const quantidade = quantidades[setor.id] || 0
    return total + setor.preco * quantidade
  }, 0)

  function atualizarQuantidade(setor, novaQuantidade) {
    if (indisponivel) return

    const quantidadeAtual = quantidades[setor.id] || 0

    const totalSemEsteSetor =
      totalIngressosSelecionados - quantidadeAtual

    if (totalSemEsteSetor + novaQuantidade > limiteRestante) {
      alert(
        `Você já possui ${quantidadeJaPossui} ingresso(s) deste evento entre compras e carrinho. Você pode adicionar mais ${limiteRestante}. O limite é de 4 ingressos por evento.`
      )
      return
    }

    setQuantidades((estadoAtual) => ({
      ...estadoAtual,
      [setor.id]: novaQuantidade,
    }))
  }

  function continuarCompra() {
    if (indisponivel) {
      alert('Este evento não está mais disponível para compra.')
      return
    }

    // Verifica a idade mínima do evento.
    const idadeMinima = Number(evento.idadeMinima || 0)

    if (idadeMinima > 0) {
      const dataNascimento = obterDataNascimento()
      const idadeUsuario = calcularIdade(dataNascimento)

      if (idadeUsuario === null) {
        alert(
          'Não foi possível verificar sua idade. Atualize seus dados cadastrais antes de comprar.'
        )
        return
      }

      if (idadeUsuario < idadeMinima) {
        alert(
          `Este evento permite a entrada apenas de pessoas com ${idadeMinima} anos ou mais. Sua idade atual é ${idadeUsuario} anos.`
        )
        return
      }
    }

    const setoresSelecionados = evento.setores.filter(
      (setor) => (quantidades[setor.id] || 0) > 0
    )

    if (setoresSelecionados.length === 0) {
      alert('Selecione pelo menos um ingresso.')
      return
    }

    // Consulta novamente os pedidos e o carrinho antes de adicionar.
    const emailAtual = (
      localStorage.getItem('email') || ''
    ).toLowerCase()

    const pedidosAtuais = JSON.parse(
      localStorage.getItem('pedidos') || '[]'
    )

    const quantidadeCompradaAtual = pedidosAtuais
      .filter(
        (pedido) =>
          pedido.usuarioEmail?.toLowerCase() === emailAtual &&
          ['EM_ANALISE', 'PAGO'].includes(pedido.status)
      )
      .reduce((total, pedido) => {
        const quantidadeDoEvento = (pedido.itens || [])
          .filter(
            (item) =>
              String(item.evento?.id) === String(evento.id)
          )
          .reduce(
            (soma, item) => soma + Number(item.quantidade || 0),
            0
          )

        return total + quantidadeDoEvento
      }, 0)

    const carrinhoAtualizado = JSON.parse(
      localStorage.getItem('carrinho') || '[]'
    )

    const quantidadeNoCarrinhoAtual = carrinhoAtualizado
      .filter(
        (item) =>
          String(item.evento?.id) === String(evento.id)
      )
      .reduce(
        (total, item) => total + Number(item.quantidade || 0),
        0
      )

    const quantidadeTotal =
      quantidadeCompradaAtual +
      quantidadeNoCarrinhoAtual +
      totalIngressosSelecionados

    if (quantidadeTotal > 4) {
      alert(
        `Você já possui ${quantidadeCompradaAtual + quantidadeNoCarrinhoAtual} ingresso(s) deste evento entre compras e carrinho. O limite é de 4 ingressos por evento.`
      )
      return
    }

    // Confere novamente o estoque atualizado antes de adicionar ao carrinho.
    const eventosSalvos = JSON.parse(
      localStorage.getItem('eventosAdmin') || '[]'
    )

    const eventoAtualizado = eventosSalvos.find(
      (item) => String(item.id) === String(evento.id)
    )

    if (!eventoAtualizado) {
      alert('Não foi possível localizar este evento.')
      return
    }

    for (const setor of setoresSelecionados) {
      const setorAtualizado = eventoAtualizado.setores?.find(
        (item) => String(item.id) === String(setor.id)
      )

      const disponiveis = Number(
        setorAtualizado?.disponiveis ??
        setorAtualizado?.disponivel ??
        0
      )

      if (!setorAtualizado || disponiveis < quantidades[setor.id]) {
        alert(
          `O estoque do setor ${setor.nome} foi alterado. Atualize a página e tente novamente.`
        )

        setEvento(carregarEvento())
        return
      }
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

        {indisponivel && (
          <p className="evento-mensagem-indisponivel">
            {evento.eventoPassado
              ? 'Este evento já foi encerrado.'
              : evento.vendasEncerradasPorHorario
                ? 'As vendas encerraram 2 horas antes do evento.'
                : esgotado
                  ? 'Os ingressos deste evento estão esgotados.'
                  : !evento.dataValida
                    ? 'A data deste evento é inválida.'
                    : 'As vendas deste evento estão encerradas.'}
          </p>
        )}

        <h2>Escolha seus setores</h2>

        {evento.setores.length === 0 ? (
          <p>Os setores deste evento ainda não foram cadastrados.</p>
        ) : (
          <div className="setores-lista">
            {evento.setores.map((setor) => {
              const quantidade = quantidades[setor.id] || 0

              const limiteDisponivel = Math.min(
                setor.disponiveis,
                limiteRestante - (
                  totalIngressosSelecionados - quantidade
                )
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
                        indisponivel ||
                        setor.disponiveis <= 0 ||
                        limiteRestante <= 0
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
            Ingressos selecionados: {totalIngressosSelecionados}
          </p>

          <p>
            Ingressos já comprados ou no carrinho: {quantidadeJaPossui}/4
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
            indisponivel
          }
          onClick={continuarCompra}
        >
          Adicionar ao carrinho
        </button>
      </section>
    </main>
  )
}

export default EventoDetalhes
