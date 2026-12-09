
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Header from '../components/Header'
import './AdminEventos.css'

function AdminEventos() {
  const navigate = useNavigate()
  const [eventos, setEventos] = useState(() => {
    return JSON.parse(localStorage.getItem('eventosAdmin') || '[]')
  })

  const [modalAberto, setModalAberto] = useState(false)
  const [erro, setErro] = useState('')
  const [imagem, setImagem] = useState('')
  const [eventoEditando, setEventoEditando] = useState(null)

  const [formulario, setFormulario] = useState({
    nome: '',
    descricao: '',
    dataHora: '',
    local: '',
    idadeMinima: '0',
  })

  function atualizarCampo(event) {
    const { name, value } = event.target
    setFormulario({ ...formulario, [name]: value })
  }

  function selecionarImagem(event) {
    const arquivo = event.target.files[0]

    if (!arquivo) return

    if (!arquivo.type.startsWith('image/')) {
      setErro('Selecione um arquivo de imagem válido.')
      return
    }

    if (arquivo.size > 2 * 1024 * 1024) {
      setErro('A imagem deve ter no máximo 2 MB.')
      return
    }

    setErro('')

    const leitor = new FileReader()
    leitor.onload = () => setImagem(leitor.result)
    leitor.readAsDataURL(arquivo)
  }

  function abrirCadastro() {
    setEventoEditando(null)

    setFormulario({
      nome: '',
      descricao: '',
      dataHora: '',
      local: '',
      idadeMinima: '0',
    })

    setImagem('')
    setErro('')
    setModalAberto(true)
  }

  function abrirEdicao(evento) {
    setEventoEditando(evento)

    setFormulario({
      nome: evento.nome,
      descricao: evento.descricao,
      dataHora: evento.dataHora,
      local: evento.local,
      idadeMinima: String(evento.idadeMinima),
    })

    setImagem(evento.imagem || '')
    setErro('')
    setModalAberto(true)
  }

  function salvarEvento(event) {
    event.preventDefault()
    setErro('')

    const dadosEvento = {
      nome: formulario.nome.trim(),
      descricao: formulario.descricao.trim(),
      dataHora: formulario.dataHora,
      local: formulario.local.trim(),
      idadeMinima: Number(formulario.idadeMinima),
      imagem,
    }

    let novaLista

    if (eventoEditando) {
      novaLista = eventos.map((evento) =>
        evento.id === eventoEditando.id
          ? { ...evento, ...dadosEvento }
          : evento
      )
    } else {
      const novoEvento = {
        id: Date.now(),
        ...dadosEvento,
        setores: [],
        menorPreco: 0,
        esgotado: false,
        vendasAbertas: true,
      }

      novaLista = [...eventos, novoEvento]
    }

    try {
      localStorage.setItem('eventosAdmin', JSON.stringify(novaLista))
      setEventos(novaLista)
      setModalAberto(false)
      setEventoEditando(null)
      setImagem('')
    } catch {
      setErro('Não foi possível salvar. Tente usar uma imagem menor.')
    }
  }

  function excluirEvento(id) {
    const confirmar = window.confirm(
      'Tem certeza que deseja excluir este evento?'
    )

    if (!confirmar) return

    const novaLista = eventos.filter((evento) => evento.id !== id)

    localStorage.setItem('eventosAdmin', JSON.stringify(novaLista))
    setEventos(novaLista)
  }

  function cancelarCadastro() {
    setModalAberto(false)
    setEventoEditando(null)
    setErro('')
    setImagem('')
  }

  return (
    <main className="admin-eventos-container">
      <Header />

      <section className="admin-eventos-conteudo">
        <div className="admin-eventos-topo">
          <div>
            <h1>Gerenciar eventos</h1>
            <p>Cadastre e administre os eventos da plataforma.</p>
          </div>

          <button type="button" onClick={abrirCadastro}>
            + Cadastrar evento
          </button>
        </div>

        {eventos.length === 0 ? (
          <p>Nenhum evento cadastrado ainda.</p>
        ) : (
          <div className="admin-eventos-lista">
            {eventos.map((evento) => (
              <article className="admin-evento-card" key={evento.id}>
                {evento.imagem && (
                  <img
                    src={evento.imagem}
                    alt={evento.nome}
                    className="admin-evento-imagem"
                  />
                )}

                <div>
                  <h2>{evento.nome}</h2>

                  <p>
                    {new Date(evento.dataHora).toLocaleString('pt-BR')}
                  </p>

                  <p>{evento.local}</p>

                  <p>
                    Classificação: {evento.idadeMinima === 0
                      ? 'Livre'
                      : `${evento.idadeMinima} anos`}
                  </p>

                  <div className="admin-evento-acoes">
                    <button
                        type="button"
                        className="btn-setores"
                        onClick={() => navigate(`/admin/eventos/${evento.id}/setores`)}
                        >
                        Gerenciar setores
                    </button>
                    <button
                      type="button"
                      className="btn-editar"
                      onClick={() => abrirEdicao(evento)}
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      className="btn-excluir"
                      onClick={() => excluirEvento(evento.id)}
                    >
                      Excluir
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {modalAberto && (
        <div className="admin-modal-fundo">
          <section className="admin-modal">
            <h2>
              {eventoEditando ? 'Editar evento' : 'Cadastrar evento'}
            </h2>

            <p>
              {eventoEditando
                ? 'Altere as informações do evento.'
                : 'Preencha as informações do novo evento.'}
            </p>

            <form onSubmit={salvarEvento}>
              <label htmlFor="nome">Nome do evento</label>
              <input
                id="nome"
                name="nome"
                type="text"
                value={formulario.nome}
                onChange={atualizarCampo}
                required
              />

              <label htmlFor="descricao">Descrição</label>
              <textarea
                id="descricao"
                name="descricao"
                value={formulario.descricao}
                onChange={atualizarCampo}
                required
              />

              <label htmlFor="dataHora">Data e horário</label>
              <input
                id="dataHora"
                name="dataHora"
                type="datetime-local"
                value={formulario.dataHora}
                onChange={atualizarCampo}
                required
              />

              <label htmlFor="local">Local</label>
              <input
                id="local"
                name="local"
                type="text"
                value={formulario.local}
                onChange={atualizarCampo}
                required
              />

              <label htmlFor="idadeMinima">
                Classificação indicativa
              </label>

              <select
                id="idadeMinima"
                name="idadeMinima"
                value={formulario.idadeMinima}
                onChange={atualizarCampo}
              >
                <option value="0">Livre</option>
                <option value="10">10 anos</option>
                <option value="12">12 anos</option>
                <option value="14">14 anos</option>
                <option value="16">16 anos</option>
                <option value="18">18 anos</option>
              </select>

              <label htmlFor="imagem">Imagem do evento</label>
              <input
                id="imagem"
                type="file"
                accept="image/*"
                onChange={selecionarImagem}
              />

              {imagem && (
                <div className="admin-evento-preview">
                  <p>Pré-visualização da imagem:</p>
                  <img
                    src={imagem}
                    alt="Pré-visualização do evento"
                  />
                </div>
              )}

              {erro && <p className="mensagem-erro">{erro}</p>}

              <div className="admin-modal-acoes">
                <button
                  type="button"
                  onClick={cancelarCadastro}
                >
                  Cancelar
                </button>

                <button type="submit">
                  {eventoEditando
                    ? 'Salvar alterações'
                    : 'Salvar evento'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  )
}

export default AdminEventos
