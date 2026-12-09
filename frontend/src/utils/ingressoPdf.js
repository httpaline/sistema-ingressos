import { buscarQrCode } from '../services/pedidos'
import { formatarData, formatarHora, formatarPreco } from './formatar'

// Cores do Celebra (em RGB para o jsPDF)
const VINHO = [109, 31, 46]
const CREME = [241, 231, 208]
const TINTA = [22, 19, 15]
const OURO = [200, 160, 80]
const APAGADO = [96, 86, 70]

// O QR vem da API como imagem; o jsPDF precisa dele como data URL
async function qrComoDataUrl(codigo) {
  const url = await buscarQrCode(codigo)
  try {
    const blob = await fetch(url).then((r) => r.blob())
    return await new Promise((resolve, reject) => {
      const leitor = new FileReader()
      leitor.onload = () => resolve(leitor.result)
      leitor.onerror = reject
      leitor.readAsDataURL(blob)
    })
  } finally {
    URL.revokeObjectURL(url)
  }
}

// Gera e baixa o PDF de um ingresso pago (um por QR code)
export async function baixarIngressoPdf(bilhete) {
  const [{ jsPDF }, qr] = await Promise.all([import('jspdf'), qrComoDataUrl(bilhete.codigo)])

  // Bilhete deitado: 200 x 90 mm
  const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: [200, 90] })
  const codigoCurto = bilhete.codigo.slice(0, 8).toUpperCase()

  // Fundo creme e faixa vinho do canhoto
  pdf.setFillColor(...CREME)
  pdf.rect(0, 0, 200, 90, 'F')
  pdf.setFillColor(...VINHO)
  pdf.rect(0, 0, 62, 90, 'F')

  // Canhoto: QR code numa moldura creme
  pdf.setFillColor(...CREME)
  pdf.roundedRect(8, 12, 46, 46, 2, 2, 'F')
  pdf.addImage(qr, 'PNG', 10, 14, 42, 42)
  pdf.setTextColor(...CREME)
  pdf.setFont('courier', 'bold')
  pdf.setFontSize(11)
  pdf.text(codigoCurto, 31, 67, { align: 'center' })
  pdf.setFont('helvetica', 'normal')
  pdf.setFontSize(7)
  pdf.text('Apresente este QR code', 31, 75, { align: 'center' })
  pdf.text('na entrada do evento', 31, 79, { align: 'center' })

  // Linha picotada entre canhoto e corpo
  pdf.setDrawColor(...TINTA)
  pdf.setLineDashPattern([1.5, 1.5], 0)
  pdf.line(62, 4, 62, 86)
  pdf.setLineDashPattern([], 0)

  // Corpo do ingresso
  pdf.setTextColor(...VINHO)
  pdf.setFont('times', 'italic')
  pdf.setFontSize(14)
  pdf.text('Celebra', 72, 16)
  pdf.setTextColor(...APAGADO)
  pdf.setFont('helvetica', 'normal')
  pdf.setFontSize(8)
  pdf.text(`Pedido #${bilhete.pedidoId} · Ingresso válido`, 190, 16, { align: 'right' })

  pdf.setTextColor(...TINTA)
  pdf.setFont('times', 'bold')
  pdf.setFontSize(22)
  const titulo = pdf.splitTextToSize(bilhete.evento, 118)
  pdf.text(titulo.slice(0, 2), 72, 30)

  const yFicha = titulo.length > 1 ? 54 : 46
  const campos = [
    ['DATA', formatarData(bilhete.dataHora)],
    ['HORA', formatarHora(bilhete.dataHora)],
    ['SETOR', bilhete.setor],
    ['VALOR', formatarPreco(bilhete.total)],
  ]
  campos.forEach(([rotulo, valor], i) => {
    const x = 72 + i * 30
    pdf.setFont('helvetica', 'bold')
    pdf.setFontSize(7)
    pdf.setTextColor(...APAGADO)
    pdf.text(rotulo, x, yFicha)
    pdf.setFont('courier', 'normal')
    pdf.setFontSize(11)
    pdf.setTextColor(...TINTA)
    pdf.text(String(valor), x, yFicha + 6)
  })

  // Rodapé com o código completo
  pdf.setDrawColor(...OURO)
  pdf.line(72, 74, 190, 74)
  pdf.setFont('courier', 'normal')
  pdf.setFontSize(7)
  pdf.setTextColor(...APAGADO)
  pdf.text(`Código: ${bilhete.codigo}`, 72, 80)
  pdf.text('Admite uma entrada. Válido uma única vez.', 72, 84)

  const nomeArquivo = `ingresso-${bilhete.evento}-${codigoCurto}`
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-zA-Z0-9-]+/g, '-')
    .toLowerCase()
  pdf.save(`${nomeArquivo}.pdf`)
}
