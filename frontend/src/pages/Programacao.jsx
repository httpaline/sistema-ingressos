import { useCallback, useEffect, useState } from 'react'
import Topo from '../components/Topo'
import {
  buscarEventoPorId,
  buscarEventos,
  cadastrarEvento,
  cadastrarSetor,
  cancelarEvento,
} from '../services/eventos'
import { formatarData, formatarHora, formatarPreco } from '../utils/formatar'
import './Operacao.css'
import './Programacao.css'

const CLASSIFICACOES = [
  { valor: 'LIVRE', texto: 'Livre' },
  { valor: 'DEZ', texto: '10 anos' },
  { valor: 'DOZE', texto: '12 anos' },
  { valor: 'QUATORZE', texto: '14 anos' },
  { valor: 'DEZESSEIS', texto: '16 anos' },
  { valor: 'DEZOITO', texto: '18 anos' },
]

const EVENTO_VAZIO = { nome: '', descricao: '', dataHora: '', local: '', classificacaoEtaria: 'LIVRE' }
const SETOR_VAZIO = { nome: '', capacidade: '', preco: '' }

function Programacao() {
  const [eventos, setEventos] = useState(null)
  const [novoEvento, setNovoEvento] = useState(EVENTO_VAZIO)
  const [aberto, setAberto] = useState(null) // evento com os setores à mostra
  const [novoSetor, setNovoSetor] = useState(SETOR_VAZIO)
  const [erro, setErro] = useState('')
  const [aviso, setAviso] = useState('')
  const [ocupado, setOcupado] = useState(false)

  const carregar = useCallback(() => {
    return buscarEventos()
      .then((lista) => setEventos(lista))
      .catch((error) => setErro(error.message))
  }, [])

  useEffect(() => {
    carregar()
  }, [carregar])

  async function abrirSetores(id) {
    if (aberto?.id === id) {
      setAberto(null)
      return
    }
    setErro('')
    try {
      setAberto(await buscarEventoPorId(id))
      setNovoSetor(SETOR_VAZIO)
    } catch (error) {
      setErro(error.message)
    }
  }

  async function criarEvento(e) {
    e.preventDefault()
    setOcupado(true)
    setErro('')
    setAviso('')
    try {
      const criado = await cadastrarEvento(novoEvento)
      setNovoEvento(EVENTO_VAZIO)
      setAviso(`"${criado.nome}" criado. Agora cadastre os setores para abrir as vendas.`)
      await carregar()
      setAberto(criado)
      setNovoSetor(SETOR_VAZIO)
    } catch (error) {
      setErro(error.message)
    } finally {
      setOcupado(false)
    }
  }

  async function criarSetor(e) {
    e.preventDefault()
    setOcupado(true)
    setErro('')
    setAviso('')
    try {
      await cadastrarSetor(aberto.id, {
        nome: novoSetor.nome,
        capacidade: Number(novoSetor.capacidade),
        preco: Number(novoSetor.preco),
      })
      setAviso(`Setor "${novoSetor.nome}" adicionado em ${aberto.nome}.`)
      setNovoSetor(SETOR_VAZIO)
      setAberto(await buscarEventoPorId(aberto.id))
      await carregar()
    } catch (error) {
      setErro(error.message)
    } finally {
      setOcupado(false)
    }
  }

  async function cancelar(evento) {
    if (!window.confirm(`Cancelar "${evento.nome}"? Ele sai da vitrine e não vende mais ingressos.`)) return
    setOcupado(true)
    setErro('')
    setAviso('')
    try {
      await cancelarEvento(evento.id)
      setAviso(`"${evento.nome}" foi cancelado.`)
      if (aberto?.id === evento.id) setAberto(null)
      await carregar()
    } catch (error) {
      setErro(error.message)
    } finally {
      setOcupado(false)
    }
  }

  function mudarEvento(campo) {
    return (e) => setNovoEvento({ ...novoEvento, [campo]: e.target.value })
  }

  function mudarSetor(campo) {
    return (e) => setNovoSetor({ ...novoSetor, [campo]: e.target.value })
  }

  return (
    <div className="pagina">
      <Topo />

      <main className="operacao">
        <header className="operacao-cabecalho">
          <p className="rotulo">Administração · programação</p>
          <h1 className="serif">Eventos</h1>
          <p className="operacao-sub">Crie um evento, depois cadastre os setores com preço e capacidade para abrir as vendas.</p>
        </header>

        {aviso && <p className="mensagem-sucesso" role="status">{aviso}</p>}
        {erro && <p className="mensagem-erro" role="alert">{erro}</p>}

        <div className="programacao">
          <form className="programacao-form recorte tom-creme" onSubmit={criarEvento}>
            <h2 className="serif">Novo evento</h2>

            <label htmlFor="ev-nome">Nome</label>
            <input id="ev-nome" value={novoEvento.nome} onChange={mudarEvento('nome')} required />

            <label htmlFor="ev-descricao">Descrição</label>
            <textarea id="ev-descricao" rows="3" value={novoEvento.descricao} onChange={mudarEvento('descricao')} />

            <label htmlFor="ev-data">Data e hora</label>
            <input id="ev-data" type="datetime-local" value={novoEvento.dataHora} onChange={mudarEvento('dataHora')} required />

            <label htmlFor="ev-local">Local</label>
            <input id="ev-local" value={novoEvento.local} onChange={mudarEvento('local')} required />

            <label htmlFor="ev-classificacao">Classificação</label>
            <select id="ev-classificacao" value={novoEvento.classificacaoEtaria} onChange={mudarEvento('classificacaoEtaria')}>
              {CLASSIFICACOES.map((c) => (
                <option key={c.valor} value={c.valor}>{c.texto}</option>
              ))}
            </select>

            <button type="submit" className="botao" disabled={ocupado}>Criar evento</button>
          </form>

          <section className="programacao-lista" aria-label="Eventos em cartaz">
            {eventos === null && !erro && <p className="mono">Carregando eventos…</p>}
            {eventos?.length === 0 && <p className="mono operacao-vazio">Nenhum evento em cartaz.</p>}

            {eventos?.map((evento) => (
              <article key={evento.id} className="programacao-item">
                <div className="programacao-linha">
                  <div>
                    <h3 className="serif">{evento.nome}</h3>
                    <p className="mono">
                      {formatarData(evento.dataHora)} · {formatarHora(evento.dataHora)} · {evento.local}
                    </p>
                    <p className="programacao-estado">
                      {evento.menorPreco ? `A partir de ${formatarPreco(evento.menorPreco)}` : 'Sem setores ainda'}
                      {evento.esgotado && ' · esgotado'}
                    </p>
                  </div>
                  <div className="programacao-acoes">
                    <button type="button" className="link-sutil" onClick={() => abrirSetores(evento.id)}>
                      {aberto?.id === evento.id ? 'Fechar setores' : 'Setores'}
                    </button>
                    <button type="button" className="link-sutil programacao-cancelar" disabled={ocupado} onClick={() => cancelar(evento)}>
                      Cancelar evento
                    </button>
                  </div>
                </div>

                {aberto?.id === evento.id && (
                  <div className="programacao-setores">
                    {aberto.setores?.length > 0 ? (
                      <table>
                        <thead>
                          <tr><th>Setor</th><th>Preço</th><th>Capacidade</th><th>Disponível</th></tr>
                        </thead>
                        <tbody>
                          {aberto.setores.map((s) => (
                            <tr key={s.id}>
                              <td>{s.nome}</td>
                              <td>{formatarPreco(s.preco)}</td>
                              <td>{s.capacidade}</td>
                              <td>{s.disponivel}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    ) : (
                      <p className="operacao-vazio">Este evento ainda não tem setores.</p>
                    )}

                    <form className="programacao-setor-form" onSubmit={criarSetor}>
                      <label>
                        Setor
                        <input value={novoSetor.nome} onChange={mudarSetor('nome')} placeholder="Pista" required />
                      </label>
                      <label>
                        Preço (R$)
                        <input type="number" min="0.01" step="0.01" value={novoSetor.preco} onChange={mudarSetor('preco')} required />
                      </label>
                      <label>
                        Capacidade
                        <input type="number" min="1" step="1" value={novoSetor.capacidade} onChange={mudarSetor('capacidade')} required />
                      </label>
                      <button type="submit" className="botao" disabled={ocupado}>Adicionar setor</button>
                    </form>
                  </div>
                )}
              </article>
            ))}
          </section>
        </div>
      </main>
    </div>
  )
}

export default Programacao
