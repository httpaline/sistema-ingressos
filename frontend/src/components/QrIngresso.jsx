import { useEffect, useState } from 'react'
import QrIlustrativo from './QrIlustrativo'
import { buscarQrCode } from '../services/pedidos'

// QR code real do ingresso (GET /ingressos/{codigo}/qrcode), buscado com o
// token e mostrado com URL.createObjectURL. Enquanto carrega, mostra o desenho.
function QrIngresso({ codigo, tamanho = 96 }) {
  const [url, setUrl] = useState(null)

  useEffect(() => {
    let ativo = true
    let criada = null

    buscarQrCode(codigo)
      .then((u) => {
        criada = u
        if (ativo) setUrl(u)
      })
      .catch(() => {})

    return () => {
      ativo = false
      if (criada) URL.revokeObjectURL(criada)
    }
  }, [codigo])

  if (!url) {
    return <QrIlustrativo codigo={codigo} tamanho={tamanho} />
  }

  return (
    <img
      src={url}
      width={tamanho}
      height={tamanho}
      alt={`QR code do ingresso ${codigo.slice(0, 8).toUpperCase()}`}
      className="qr-ingresso"
    />
  )
}

export default QrIngresso
