import { useState } from 'react'
import Topo from '../components/Topo'
import LeitorQr from '../components/LeitorQr'
import { consultarIngresso, fazerCheckin } from '../services/pedidos'
import { formatarData, formatarHora } from '../utils/formatar'
import './Operacao.css'

// Portaria em dois passos: validar (só olha o ingresso) e marcar a entrada.
// A entrada só pode ser marcada no dia do evento; o backend confere.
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
      const ingresso = await consultarIngresso(valor.trim())
      setResultado({ etapa: 'consulta', ...ingresso })
    } catch (error) {
      setResultado({ etapa: 'erro', mensagem: error.message })
    } finally {
      setCarregando(false)
      setCodigo('')
    }
  }

  async function marcarEntrada() {
    setCarregando(true)
    try {
      const resposta = await fazerCheckin(resultado.codigo)
      setResultado({ etapa: 'marcado', ...resposta })
    } catch (error) {
      setResultado({ ...resultado, etapa: 'consulta', podeEntrar: false, mensagem: error.message })
    } finally {
      setCarregando(false)
    }
  }

  function proximo() {
    setResultado(null)
  }

  const aguardandoConfirmacao = resultado?.etapa === 'consulta' && resultado.podeEntrar

  return (
    <div className="pagina">
      <Topo />

      <main className="operacao operacao-estreita">
        <header className="operacao-cabecalho">
          <p className="rotulo">Portaria · check-in</p>
          <h1 className="serif">Validar ingresso</h1>
          <p className="operacao-sub">
            Leia o QR code ou digite o código. Confira os dados e marque a entrada.
            Só dá para marcar no dia do evento.
          </p>
        </header>

        {!aguardandoConfirmacao && (
          <>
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
                {carregando ? 'Validando…' : 'Validar ingresso'}
              </button>
            </form>
          </>
        )}

        {resultado && <ResultadoCheckin
          resultado={resultado}
          carregando={carregando}
          onMarcar={marcarEntrada}
          onProximo={proximo}
        />}
      </main>
    </div>
  )
}

function ResultadoCheckin({ resultado, carregando, onMarcar, onProximo }) {
  if (resultado.etapa === 'erro') {
    return (
      <section className="checkin-resultado checkin-erro" role="status">
        <strong className="serif">Ingresso inválido</strong>
        <p>{resultado.mensagem}</p>
      </section>
    )
  }

  const marcado = resultado.etapa === 'marcado'
  const valido = resultado.podeEntrar
  const tom = marcado ? 'checkin-ok' : valido ? 'checkin-valido' : 'checkin-erro'
  const titulo = marcado ? 'Entrada liberada' : valido ? 'Ingresso válido' : 'Não pode entrar'

  return (
    <section className={`checkin-resultado ${tom}`} role="status">
      <strong className="serif">{titulo}</strong>
      {!marcado && !valido && <p className="checkin-motivo">{resultado.mensagem}</p>}

      <dl className="checkin-dados mono">
        <div><dt>Evento</dt><dd>{resultado.evento}</dd></div>
        <div><dt>Setor</dt><dd>{resultado.setor}</dd></div>
        <div><dt>Data</dt><dd>{formatarData(resultado.dataEvento)} às {formatarHora(resultado.dataEvento)}</dd></div>
        <div><dt>Código</dt><dd>{resultado.codigo.slice(0, 8).toUpperCase()}</dd></div>
      </dl>

      {marcado && <p className="mono">Check-in às {formatarHora(resultado.dataUso)}</p>}

      {(valido || marcado) && resultado.classificacaoEtaria !== 'LIVRE' && (
        <p className="checkin-documento">Evento com classificação etária: confira o documento.</p>
      )}

      <div className="checkin-acoes">
        {valido && !marcado ? (
          <>
            <button type="button" className="botao" onClick={onMarcar} disabled={carregando}>
              {carregando ? 'Marcando…' : 'Marcar entrada'}
            </button>
            <button type="button" className="botao-contorno" onClick={onProximo} disabled={carregando}>
              Cancelar
            </button>
          </>
        ) : (
          <button type="button" className="botao-contorno" onClick={onProximo}>
            Validar outro ingresso
          </button>
        )}
      </div>
    </section>
  )
}

export default Checkin
