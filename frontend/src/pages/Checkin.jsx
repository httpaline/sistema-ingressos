import { useState } from 'react'
import Topo from '../components/Topo'
import { fazerCheckin } from '../services/pedidos'
import { formatarHora } from '../utils/formatar'
import './Operacao.css'

function Checkin() {
  const [codigo, setCodigo] = useState('')
  const [resultado, setResultado] = useState(null)
  const [carregando, setCarregando] = useState(false)

  async function validar(event) {
    event.preventDefault()
    if (!codigo.trim()) return

    setCarregando(true)
    try {
      const resposta = await fazerCheckin(codigo)
      setResultado({ ok: true, ...resposta })
    } catch (error) {
      setResultado({ ok: false, mensagem: error.message })
    } finally {
      setCarregando(false)
      setCodigo('')
    }
  }

  return (
    <div className="pagina">
      <Topo />

      <main className="operacao operacao-estreita">
        <header className="operacao-cabecalho">
          <p className="rotulo">Portaria · check-in</p>
          <h1 className="serif">Validar ingresso</h1>
          <p className="operacao-sub">Digite ou cole o código que está no QR code do ingresso.</p>
        </header>

        <form className="checkin-form" onSubmit={validar}>
          <label htmlFor="codigo" className="rotulo">Código do ingresso</label>
          <input
            id="codigo"
            className="mono"
            value={codigo}
            onChange={(e) => setCodigo(e.target.value)}
            placeholder="ex.: 7f3c9a2e-5b1d-4c8e-9f0a-1b2c3d4e5f60"
            autoComplete="off"
            autoFocus
          />
          <button type="submit" className="botao" disabled={carregando || !codigo.trim()}>
            {carregando ? 'Validando…' : 'Validar entrada'}
          </button>
        </form>

        {resultado && (
          <section className={`checkin-resultado ${resultado.ok ? 'checkin-ok' : 'checkin-erro'}`} role="status">
            <strong className="serif">{resultado.ok ? 'Entrada liberada' : 'Entrada recusada'}</strong>
            {resultado.ok ? (
              <>
                <p>{resultado.evento} · {resultado.setor}</p>
                <p className="mono">Check-in às {formatarHora(resultado.dataUso)}</p>
                {resultado.classificacaoEtaria !== 'LIVRE' && (
                  <p className="checkin-documento">Evento com classificação etária: confira o documento.</p>
                )}
              </>
            ) : (
              <p>{resultado.mensagem}</p>
            )}
          </section>
        )}
      </main>
    </div>
  )
}

export default Checkin
