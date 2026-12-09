
import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Header from '../components/Header'
import './AdminSetores.css'

function AdminSetores() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [eventos, setEventos] = useState(() => {
    return JSON.parse(localStorage.getItem('eventosAdmin') || '[]')
  })

  const evento = eventos.find((item) => String(item.id) === id)

  const [modalAberto, setModalAberto] = useState(false)
  const [setorEditando, setSetorEditando] = useState(null)
  const [erro, setErro] = useState('')

  const [formulario, setFormulario] = useState({
    nome: '',
    preco: '',
    quantidade: '',
  })

  function atualizarCampo(event) {
    const { name, value } = event.target

    setFormulario({
      ...formulario,
      [name]: value,
    })
  }

  function abrirCadastro() {
    setSetorEditando(null)
    setFormulario({
      nome: '',
      preco: '',
      quantidade: '',
    })
    setErro('')
    setModalAberto(true)
  }

  function abrirEdicao(setor) {
    setSetorEditando(setor)

    setFormulario({
      nome: setor.nome,
      preco: String(setor.preco),
      quantidade: String(setor.quantidade),
    })

    setErro('')
    setModalAberto(true)
  }

  function salvarSetor(event) {
    event.preventDefault()
    setErro('')

    const nome = formulario.nome.trim()
    const preco = Number(formulario.preco)
    const quantidade = Number(formulario.quantidade)

    if (!nome || !Number.isFinite(preco) || preco <= 0) {
      setErro('Informe um nome e um preço maior que zero.')
      return
    }

    if (!Number.isInteger(quantidade) || quantidade <= 0) {
      setErro('Informe uma quantidade inteira maior que zero.')
      return
    }

    let novaLista

    if (setorEditando) {
      const vendidos =
        setorEditando.quantidade - setorEditando.disponiveis

      if (quantidade < vendidos) {
        setErro(
          `A quantidade não pode ser menor que os ${vendidos} ingressos já vendidos.`
        )
        return
      }

      novaLista = eventos.map((item) =>
        item.id === evento.id
          ? {
              ...item,
              setores: (item.setores || []).map((setor) =>
                setor.id === setorEditando.id
                  ? {
                      ...setor,
                      nome,
                      preco,
                      quantidade,
                      disponiveis: quantidade - vendidos,
                    }
                  : setor
              ),
            }
          : item
      )
    } else {
      const novoSetor = {
        id: Date.now(),
        nome,
        preco,
        quantidade,
        disponiveis: quantidade,
      }

      novaLista = eventos.map((item) =>
        item.id === evento.id
          ? {
              ...item,
              setores: [...(item.setores || []), novoSetor],
            }
          : item
      )
    }

    localStorage.setItem('eventosAdmin', JSON.stringify(novaLista))
    setEventos(novaLista)
    fecharModal()
  }

  function excluirSetor(setorId) {
    const confirmar = window.confirm(
      'Deseja realmente excluir este setor?'
    )

    if (!confirmar) return

    const novaLista = eventos.map((item) =>
      item.id === evento.id
        ? {
            ...item,
            setores: (item.setores || []).filter(
              (setor) => setor.id !== setorId
            ),
          }
        : item
    )

    localStorage.setItem('eventosAdmin', JSON.stringify(novaLista))
    setEventos(novaLista)
  }

  function fecharModal() {
    setModalAberto(false)
    setSetorEditando(null)
    setFormulario({
      nome: '',
      preco: '',
      quantidade: '',
    })
    setErro('')
  }

  if (!evento) {
    return (
      <main className="admin-setores-container">
        <Header />
        <p>Evento não encontrado.</p>
        <button onClick={() => navigate('/admin/eventos')}>
          Voltar
        </button>
      </main>
    )
  }

  return (
    <main className="admin-setores-container">
      <Header />

      <section className="admin-setores-conteudo">
        <button
          className="admin-setores-voltar"
          onClick={() => navigate('/admin/eventos')}
        >
          ← Voltar para eventos
        </button>

        <div className="admin-setores-topo">
          <div>
            <h1>Gerenciar setores</h1>
            <p>{evento.nome}</p>
          </div>

          <button
            type="button"
            onClick={abrirCadastro}
          >
            + Cadastrar setor
          </button>
        </div>

        <section className="admin-setores-lista">
          <h3>Setores cadastrados</h3>

          {!evento.setores || evento.setores.length === 0 ? (
            <p>Nenhum setor cadastrado para este evento.</p>
          ) : (
            evento.setores.map((setor) => (
              <article className="admin-setor-card" key={setor.id}>
                <div>
                  <h4>{setor.nome}</h4>

                  <p>
                    Preço: R$ {Number(setor.preco).toFixed(2).replace('.', ',')}
                  </p>

                  <p>Capacidade: {setor.quantidade} ingressos</p>
                  <p>Disponíveis: {setor.disponiveis}</p>
                </div>

                <div className="admin-setor-acoes">
                  <button
                    type="button"
                    className="btn-editar-setor"
                    onClick={() => abrirEdicao(setor)}
                  >
                    Editar
                  </button>

                  <button
                    type="button"
                    className="btn-excluir-setor"
                    onClick={() => excluirSetor(setor.id)}
                  >
                    Excluir setor
                  </button>
                </div>
              </article>
            ))
          )}
        </section>
      </section>

      {modalAberto && (
        <div className="admin-modal-fundo">
          <section className="admin-modal">
            <h2>
              {setorEditando ? 'Editar setor' : 'Cadastrar setor'}
            </h2>

            <p>
              {setorEditando
                ? 'Altere as informações do setor.'
                : 'Preencha as informações do novo setor.'}
            </p>

            <form onSubmit={salvarSetor}>
              <label htmlFor="nome">Nome do setor</label>
              <input
                id="nome"
                name="nome"
                value={formulario.nome}
                onChange={atualizarCampo}
                placeholder="Ex.: Pista, VIP ou Camarote"
                required
              />

              <label htmlFor="preco">Preço do ingresso (R$)</label>
              <input
                id="preco"
                name="preco"
                type="number"
                min="0.01"
                step="0.01"
                value={formulario.preco}
                onChange={atualizarCampo}
                placeholder="Ex.: 80.00"
                required
              />

              <label htmlFor="quantidade">Quantidade de ingressos</label>
              <input
                id="quantidade"
                name="quantidade"
                type="number"
                min="1"
                step="1"
                value={formulario.quantidade}
                onChange={atualizarCampo}
                placeholder="Ex.: 200"
                required
              />

              {erro && <p className="mensagem-erro">{erro}</p>}

              <div className="admin-modal-acoes">
                <button
                  type="button"
                  onClick={fecharModal}
                >
                  Cancelar
                </button>

                <button type="submit">
                  {setorEditando ? 'Salvar alterações' : 'Salvar setor'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  )
}

export default AdminSetores
