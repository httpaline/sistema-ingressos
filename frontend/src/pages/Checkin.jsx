import { useState } from 'react'
import Topo from '../components/Topo'
import LeitorQr from '../components/LeitorQr'
import { fazerCheckin } from '../services/pedidos'
import { formatarHora } from '../utils/formatar'
import './Operacao.css'

function Checkin() {
  const [codigo, setCodigo] = useState('')
  const [resultado, setResultado] = useState(null)
  const [carregando, setCarregando] = useState(false)
  const [camera, setCamera] = useState(false)

  function validarDigitado(event) {
    event.preventDefault()
    validar(codigo)
  }

  // O QR code do ingresso guarda só o código (UUID)
  function lerDaCamera(lido) {
    setCamera(false)
    validar(lido)
  }

  async function validar(valor) {
    if (!valor.trim() || carregando) return

    setCarregando(true)
    try {
      const resposta = await fazerCheckin(valor.trim())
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
          <p className="operacao-sub">Leia o QR code com a câmera ou digite o código do ingresso.</p>
        </header>

        {camera ? (
          <LeitorQr onLer={lerDaCamera} onFechar={() => setCamera(false)} />
        ) : (
          <button
            type="button"
            className="botao checkin-camera"
            onClick={() => { setResultado(null); setCamera(true) }}
            disabled={carregando}
          >
            Ler QR code com a câmera
          </button>
        )}

        <form className="checkin-form" onSubmit={validarDigitado}>
          <label htmlFor="codigo" className="rotulo">Código do ingresso</label>
          <input
            id="codigo"
            className="mono"
            value={codigo}
            onChange={(e) => setCodigo(e.target.value)}
            placeholder="ex.: 7f3c9a2e-5b1d-4c8e-9f0a-1b2c3d4e5f60"
            autoComplete="off"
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
