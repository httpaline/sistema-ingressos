// QR "de mentira", só para o protótipo visual.
// Quando a Parte 3 entregar GET /ingressos/{codigo}/qrcode, troque por:
//   <img src={`${API_URL}/ingressos/${codigo}/qrcode`} alt="QR code do ingresso" />
function QrIlustrativo({ codigo = '', tamanho = 84 }) {
  const n = 21
  let semente = 0
  for (const letra of codigo) semente = (semente * 31 + letra.charCodeAt(0)) >>> 0

  function aleatorio() {
    semente = (semente * 1103515245 + 12345) >>> 0
    return semente / 4294967296
  }

  function ehMarcador(x, y) {
    const cantos = [[0, 0], [n - 7, 0], [0, n - 7]]
    return cantos.some(([cx, cy]) => x >= cx && x < cx + 7 && y >= cy && y < cy + 7)
  }

  const blocos = []
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (!ehMarcador(x, y) && aleatorio() > 0.52) {
        blocos.push(<rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />)
      }
    }
  }

  const marcador = (cx, cy) => (
    <g key={`m-${cx}-${cy}`}>
      <rect x={cx} y={cy} width="7" height="7" />
      <rect x={cx + 1} y={cy + 1} width="5" height="5" fill="var(--creme)" />
      <rect x={cx + 2} y={cy + 2} width="3" height="3" />
    </g>
  )

  return (
    <svg
      width={tamanho}
      height={tamanho}
      viewBox={`-1 -1 ${n + 2} ${n + 2}`}
      fill="var(--tinta)"
      role="img"
      aria-label="QR code ilustrativo"
      shapeRendering="crispEdges"
    >
      {blocos}
      {marcador(0, 0)}
      {marcador(n - 7, 0)}
      {marcador(0, n - 7)}
    </svg>
  )
}

export default QrIlustrativo
