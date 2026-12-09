
import { Link } from 'react-router-dom'
import { QRCodeSVG } from 'qrcode.react'
import './MeusIngressos.css'

// Dados temporários para demonstração.
// Serão substituídos pelos dados da API quando o backend estiver pronto.
const ingressosExemplo = [
  {
    id: 1,
    evento: 'Festival de Música',
    data: '20/12/2026 às 21:00',
    local: 'Belo Horizonte - MG',
    setor: 'Pista',
    codigo: 'DEMO-INGRESSO-001',
    status: 'Válido',
  },
  {
    id: 2,
    evento: 'Noite de Stand-up',
    data: '22/12/2026 às 20:00',
    local: 'Contagem - MG',
    setor: 'Plateia',
    codigo: 'DEMO-INGRESSO-002',
    status: 'Válido',
  },
]

function obterClasseStatus(status) {
  const classes = {
    Válido: '',
    Utilizado: 'ingresso-status-utilizado',
    Cancelado: 'ingresso-status-cancelado',
    Reembolsado: 'ingresso-status-reembolsado',
  }

  return classes[status] ?? 'ingresso-status-bloqueado'
}

function MeusIngressos() {
  const ingressos = ingressosExemplo

  return (
    <main className="ingressos-container">
      <header className="ingressos-header">
        <div>
          <h1>Meus ingressos</h1>
          <p>Acesse seus ingressos e apresente o QR Code na entrada.</p>
        </div>

        <Link to="/" className="voltar-eventos">
          Voltar aos eventos
        </Link>
      </header>

      {ingressos.length === 0 ? (
        <div className="ingressos-mensagem">
          <p>Você ainda não possui ingressos.</p>
          <Link to="/">Confira os eventos disponíveis</Link>
        </div>
      ) : (
        <section className="ingressos-lista">
          {ingressos.map((ingresso) => {
            const ingressoValido = ingresso.status === 'Válido'

            return (
              <article
                className={`ingresso-card ${!ingressoValido ? 'ingresso-utilizado' : ''}`}
                key={ingresso.id}
              >
                <div className="ingresso-informacoes">
                  <span className="ingresso-numero">
                    INGRESSO #{ingresso.id}
                  </span>

                  <h2>{ingresso.evento}</h2>

                  <p><strong>Data:</strong> {ingresso.data}</p>
                  <p><strong>Local:</strong> {ingresso.local}</p>
                  <p><strong>Setor:</strong> {ingresso.setor}</p>

                  <span
                    className={`ingresso-status ${obterClasseStatus(ingresso.status)}`}
                  >
                    {ingresso.status}
                  </span>
                </div>

                {ingressoValido ? (
                  <div className="ingresso-qrcode">
                    <QRCodeSVG
                      value={ingresso.codigo}
                      size={150}
                      level="H"
                    />

                    <p>QR Code de demonstração</p>
                  </div>
                ) : (
                  <div className="ingresso-qrcode-indisponivel">
                    <p>Este ingresso não está disponível para utilização.</p>
                  </div>
                )}
              </article>
            )
          })}
        </section>
      )}

      <p className="ingressos-mensagem">
        Os ingressos e QR Codes exibidos são dados de demonstração.
        A validação real será feita pelo backend.
      </p>
    </main>
  )
}

export default MeusIngressos
