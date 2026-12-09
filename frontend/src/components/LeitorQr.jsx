import { useEffect, useRef, useState } from 'react'
import jsQR from 'jsqr'
import './LeitorQr.css'

// Abre a câmera (a traseira, no celular), procura um QR code a cada quadro
// e chama onLer(texto) assim que encontra um. Depois de ler, a câmera desliga.
function LeitorQr({ onLer, onFechar }) {
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const onLerRef = useRef(onLer)
  const [erro, setErro] = useState('')

  useEffect(() => {
    onLerRef.current = onLer
  }, [onLer])

  useEffect(() => {
    let stream = null
    let quadro = null
    let ativo = true

    function procurar() {
      const video = videoRef.current
      const canvas = canvasRef.current
      if (!ativo || !video || !canvas) return

      if (video.readyState === video.HAVE_ENOUGH_DATA) {
        canvas.width = video.videoWidth
        canvas.height = video.videoHeight
        const ctx = canvas.getContext('2d', { willReadFrequently: true })
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
        const imagem = ctx.getImageData(0, 0, canvas.width, canvas.height)
        const qr = jsQR(imagem.data, imagem.width, imagem.height, { inversionAttempts: 'dontInvert' })
        if (qr?.data) {
          ativo = false
          onLerRef.current(qr.data.trim())
          return
        }
      }
      quadro = requestAnimationFrame(procurar)
    }

    async function ligar() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setErro('Este navegador não dá acesso à câmera. Digite o código abaixo.')
        return
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
          audio: false,
        })
        if (!ativo) return
        const video = videoRef.current
        video.srcObject = stream
        await video.play()
        quadro = requestAnimationFrame(procurar)
      } catch (error) {
        if (!ativo) return
        setErro(
          error.name === 'NotAllowedError'
            ? 'Permita o uso da câmera no navegador para ler o QR code.'
            : 'Não encontrei uma câmera. Digite o código abaixo.'
        )
      }
    }

    ligar()

    return () => {
      ativo = false
      if (quadro) cancelAnimationFrame(quadro)
      stream?.getTracks().forEach((t) => t.stop())
    }
  }, [])

  return (
    <section className="leitor" aria-label="Leitor de QR code">
      {erro ? (
        <p className="leitor-erro" role="alert">{erro}</p>
      ) : (
        <div className="leitor-visor">
          <video ref={videoRef} muted playsInline />
          <span className="leitor-mira" aria-hidden="true" />
          <p className="leitor-dica">Aponte para o QR code do ingresso</p>
        </div>
      )}
      <canvas ref={canvasRef} hidden />
      <button type="button" className="link-sutil leitor-fechar" onClick={onFechar}>
        Fechar câmera
      </button>
    </section>
  )
}

export default LeitorQr
