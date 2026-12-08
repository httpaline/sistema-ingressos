
import { Link } from 'react-router-dom'
import { QRCodeSVG } from 'qrcode.react'
import './MeusIngressos.css'

const ingressosExemplo = [
  {
    id: 1,
    evento: 'Festival de Música',
    data: '20/12/2026 às 21:00',
    local: 'Belo Horizonte - MG',
    setor: 'Pista',
    codigo: 'INGRESSO-001-TAINARA',
    status: 'Válido',
  },
  {
    id: 2,
    evento: 'Noite de Stand-up',
    data: '22/12/2026 às 20:00',
    local: 'Contagem - MG',
    setor: 'Plateia',
    codigo: 'INGRESSO-002-TAINARA',
    status: 'Válido',
  },
]

function MeusIngressos() {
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

      <section className="ingressos-lista">
        {ingressosExemplo.map((ingresso) => (
          <article className="ingresso-card" key={ingresso.id}>
            <div className="ingresso-informacoes">
              <span className="ingresso-numero">
                INGRESSO #{ingresso.id}
              </span>

              <h2>{ingresso.evento}</h2>

              <p><strong>Data:</strong> {ingresso.data}</p>
              <p><strong>Local:</strong> {ingresso.local}</p>
              <p><strong>Setor:</strong> {ingresso.setor}</p>

              <span className="ingresso-status">
                {ingresso.status}
              </span>
            </div>

            <div className="ingresso-qrcode">
              <QRCodeSVG
                value={ingresso.codigo}
                size={150}
                level="H"
              />

              <p>Apresente este código na entrada</p>
            </div>
          </article>
        ))}
      </section>
    </main>
  )
}

export default MeusIngressos
