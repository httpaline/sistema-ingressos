// Código de barras ilustrativo, gerado a partir de um texto (sempre igual para o mesmo texto)
function CodigoBarras({ codigo = 'CELEBRA', largura = 44, altura = 120, cor = 'currentColor' }) {
  let semente = 7
  for (const letra of codigo) semente = (semente * 31 + letra.charCodeAt(0)) >>> 0

  const barras = []
  let y = 0
  while (y < altura) {
    semente = (semente * 1103515245 + 12345) >>> 0
    const grossura = 1 + (semente % 4)
    const espaco = 1 + ((semente >>> 4) % 3)
    if (y + grossura > altura) break
    barras.push(<rect key={y} x="0" y={y} width={largura} height={grossura} />)
    y += grossura + espaco
  }

  return (
    <svg width={largura} height={altura} viewBox={`0 0 ${largura} ${altura}`} fill={cor} aria-hidden="true">
      {barras}
    </svg>
  )
}

export default CodigoBarras
