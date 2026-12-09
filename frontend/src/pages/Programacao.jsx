import { useCallback, useEffect, useState } from 'react'
import Topo from '../components/Topo'
import Gravura from '../components/Gravura'
import {
  buscarEventoPorId,
  buscarEventos,
  cadastrarEvento,
  cadastrarSetor,
  cancelarEvento,
} from '../services/eventos'
import { ILUSTRACOES, formatarData, formatarHora, formatarPreco, temaDoEvento, temaEscolhido } from '../utils/formatar'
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

const EVENTO_VAZIO = { nome: '', descricao: '', dataHora: '', local: '', classificacaoEtaria: 'LIVRE', tema: '', imagem: '' }

// Reduz a foto no navegador antes de enviar (máx. 900 px de largura, JPEG)
function reduzirFoto(arquivo) {
  return new Promise((resolve, reject) => {
    const leitor = new FileReader()
    leitor.onerror = () => reject(new Error('Não deu para ler a imagem.'))
    leitor.onload = () => {
      const img = new Image()
      img.onerror = () => reject(new Error('Esse arquivo não parece ser uma imagem.'))
      img.onload = () => {
        const escala = Math.min(1, 900 / img.width)
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(img.width * escala)
        canvas.height = Math.round(img.height * escala)
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/jpeg', 0.82))
      }
      img.src = leitor.result
    }
    leitor.readAsDataURL(arquivo)
  })
}
const SETOR_VAZIO = { nome: '', capacidade: '', preco: '' }

// Data e hora de agora no formato do campo datetime-local (horário local)
function agoraLocal() {
  const d = new Date()
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
  return d.toISOString().slice(0, 16)
}

function Programacao() {
  const [minimoData] = useState(agoraLocal)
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
    setErro('')
    setAviso('')
    if (new Date(novoEvento.dataHora) <= new Date()) {
      setErro('A data do evento precisa ser no futuro.')
      return
    }
    setOcupado(true)
    try {
      const criado = await cadastrarEvento({
        ...novoEvento,
        tema: novoEvento.tema || null,
        imagem: novoEvento.imagem || null,
      })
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

  function escolherIlustracao(tema) {
    setNovoEvento({ ...novoEvento, tema, imagem: '' })
  }

  async function escolherFoto(e) {
    const arquivo = e.target.files?.[0]
    e.target.value = ''
    if (!arquivo) return
    setErro('')
    try {
      const imagem = await reduzirFoto(arquivo)
      setNovoEvento({ ...novoEvento, tema: '', imagem })
    } catch (error) {
      setErro(error.message)
    }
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
            <input id="ev-data" type="datetime-local" min={minimoData} value={novoEvento.dataHora} onChange={mudarEvento('dataHora')} required />

            <label htmlFor="ev-local">Local</label>
            <input id="ev-local" value={novoEvento.local} onChange={mudarEvento('local')} required />

            <label htmlFor="ev-classificacao">Classificação</label>
            <select id="ev-classificacao" value={novoEvento.classificacaoEtaria} onChange={mudarEvento('classificacaoEtaria')}>
              {CLASSIFICACOES.map((c) => (
                <option key={c.valor} value={c.valor}>{c.texto}</option>
              ))}
            </select>

            <fieldset className="programacao-arte">
              <legend>Imagem de exibição</legend>
              <div className="programacao-previa">
                <Gravura
                  tema={novoEvento.tema || temaDoEvento(novoEvento.nome)}
                  imagem={novoEvento.imagem}
                  titulo="Prévia da imagem do evento"
                />
              </div>
              <p className="programacao-dica">
                {novoEvento.imagem
                  ? 'Foto enviada.'
                  : novoEvento.tema
                    ? 'Ilustração escolhida.'
                    : 'Sem escolha, a ilustração segue o nome do evento.'}
              </p>
              <div className="programacao-opcoes" role="radiogroup" aria-label="Ilustrações">
                {ILUSTRACOES.map((i) => (
                  <button
                    key={i.tema}
                    type="button"
                    role="radio"
                    aria-label={i.nome}
                    aria-checked={novoEvento.tema === i.tema}
                    className={`programacao-opcao ${novoEvento.tema === i.tema ? 'escolhida' : ''}`}
                    onClick={() => escolherIlustracao(i.tema)}
                  >
                    <Gravura tema={i.tema} titulo={i.nome} />
                    <span>{i.nome}</span>
                  </button>
                ))}
                <label className={`programacao-opcao programacao-foto ${novoEvento.imagem ? 'escolhida' : ''}`}>
                  <input type="file" accept="image/*" onChange={escolherFoto} />
                  <span className="programacao-mais" aria-hidden="true">+</span>
                  <span>Enviar foto</span>
                </label>
              </div>
            </fieldset>

            <button type="submit" className="botao" disabled={ocupado}>Criar evento</button>
          </form>

          <section className="programacao-lista" aria-label="Eventos em cartaz">
            {eventos === null && !erro && <p className="mono">Carregando eventos…</p>}
            {eventos?.length === 0 && <p className="mono operacao-vazio">Nenhum evento em cartaz.</p>}

            {eventos?.map((evento) => (
              <article key={evento.id} className="programacao-item">
                <div className="programacao-linha">
                  <div className="programacao-miniatura">
                    <Gravura tema={temaEscolhido(evento)} imagem={evento.imagem} titulo={evento.nome} />
                  </div>
                  <div className="programacao-dados">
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
