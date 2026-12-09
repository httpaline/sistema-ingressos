
import { useState } from 'react'
import Header from '../components/Header'
import './Portaria.css'

function Portaria() {
  const [codigo, setCodigo] = useState('')
  const [resultado, setResultado] = useState(null)

  function validarIngresso(event) {
    event.preventDefault()

    const codigoDigitado = codigo.trim().toUpperCase()

    if (!codigoDigitado) {
      setResultado({
        tipo: 'erro',
        mensagem: 'Informe o código do ingresso.',
      })
      return
    }

    // Validações temporárias para demonstração.
    if (codigoDigitado === 'INGRESSO123') {
      setResultado({
        tipo: 'sucesso',
        mensagem: 'Ingresso válido! Entrada autorizada.',
      })
    } else if (codigoDigitado === 'INGRESSO456') {
      setResultado({
        tipo: 'utilizado',
        mensagem: 'Este ingresso já foi utilizado. Entrada não autorizada.',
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
          <div
            className={`portaria-resultado ${resultado.tipo}`}
            role="status"
          >
            {resultado.mensagem}
          </div>
        )}

        <p className="portaria-ajuda">
          Códigos de teste:
          <br />
          <strong>INGRESSO123</strong> — Válido
          <br />
          <strong>INGRESSO456</strong> — Já utilizado
          <br />
          Outros códigos — Inválidos
        </p>
      </section>
    </main>
  )
}

export default Portaria
