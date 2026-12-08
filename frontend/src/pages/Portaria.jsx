
import { useState } from 'react'
import Header from '../components/Header'
import './Portaria.css'

function Portaria() {
  const [codigo, setCodigo] = useState('')
  const [resultado, setResultado] = useState(null)

  function validarIngresso(event) {
    event.preventDefault()

    if (!codigo.trim()) {
      setResultado({
        tipo: 'erro',
        mensagem: 'Informe o código do ingresso.',
      })
      return
    }

    // Validação temporária para demonstração.
    if (codigo.trim().toUpperCase() === 'INGRESSO123') {
      setResultado({
        tipo: 'sucesso',
        mensagem: 'Ingresso válido! Entrada autorizada.',
      })
    } else {
      setResultado({
        tipo: 'erro',
        mensagem: 'Ingresso inválido ou não encontrado.',
      })
    }
  }

  return (
    <main className="portaria-container">
      <Header />

      <section className="portaria-card">
        <h1>Validação de ingressos</h1>

        <p>Informe o código do ingresso para verificar sua validade.</p>

        <form onSubmit={validarIngresso}>
          <label htmlFor="codigo">Código do ingresso</label>

          <input
            type="text"
            id="codigo"
            placeholder="Digite o código do ingresso"
            value={codigo}
            onChange={(event) => {
              setCodigo(event.target.value)
              setResultado(null)
            }}
          />

          <button type="submit">
            Validar ingresso
          </button>
        </form>

        {resultado && (
          <div className={`portaria-resultado ${resultado.tipo}`}>
            {resultado.mensagem}
          </div>
        )}

        <p className="portaria-ajuda">
          Código de teste: <strong>INGRESSO123</strong>
        </p>
      </section>
    </main>
  )
}

export default Portaria
