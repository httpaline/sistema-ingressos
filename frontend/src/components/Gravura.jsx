import { useId } from 'react'

// Ilustrações em estilo xilogravura (preto e branco), uma por tipo de evento.
const PRETO = '#16130f'
const BRANCO = '#f1e7d0'

function estrela(cx, cy, r) {
  return `M${cx} ${cy - r} Q${cx} ${cy} ${cx + r} ${cy} Q${cx} ${cy} ${cx} ${cy + r} Q${cx} ${cy} ${cx - r} ${cy} Q${cx} ${cy} ${cx} ${cy - r}Z`
}

function Estrelas({ lista }) {
  return lista.map(([x, y, r], i) => <path key={i} d={estrela(x, y, r)} fill={BRANCO} />)
}

function Noite({ hachura }) {
  return (
    <>
      <Estrelas lista={[[30, 22, 5], [78, 14, 3], [118, 30, 4], [208, 18, 6], [168, 48, 3], [20, 60, 3], [226, 62, 3]]} />
      {/* estrela cadente */}
      <path d="M52 30 L150 78 L146 84 Z" fill={BRANCO} />
      <path d={estrela(152, 82, 9)} fill={BRANCO} />
      {/* lua */}
      <circle cx="196" cy="40" r="15" fill={BRANCO} />
      <circle cx="203" cy="35" r="13" fill={PRETO} />
      {/* morros com hachura */}
      <path d="M0 112 Q40 86 84 104 Q128 120 170 96 Q210 76 240 98 L240 160 L0 160 Z" fill={`url(#${hachura})`} />
      <path d="M0 128 Q60 112 120 126 Q180 140 240 120 L240 160 L0 160 Z" fill={BRANCO} />
      {/* casinhas */}
      {[[26, 120, 26], [58, 114, 20], [150, 118, 24], [182, 110, 30]].map(([x, y, l], i) => (
        <g key={i}>
          <path d={`M${x} ${y} L${x + l / 2} ${y - l * 0.55} L${x + l} ${y} L${x + l} ${y + l * 0.8} L${x} ${y + l * 0.8} Z`} fill={BRANCO} stroke={PRETO} strokeWidth="2" />
          <rect x={x + l * 0.38} y={y + l * 0.32} width={l * 0.24} height={l * 0.48} fill={PRETO} />
        </g>
      ))}
    </>
  )
}

function Palco({ hachura }) {
  return (
    <>
      {/* fachos de luz */}
      <path d="M18 0 L44 0 L132 120 L96 120 Z" fill={`url(#${hachura})`} />
      <path d="M222 0 L196 0 L108 120 L144 120 Z" fill={`url(#${hachura})`} />
      {/* notas musicais */}
      {[[40, 70], [196, 58], [176, 92]].map(([x, y], i) => (
        <g key={i} fill={BRANCO}>
          <ellipse cx={x} cy={y} rx="6" ry="4.5" transform={`rotate(-20 ${x} ${y})`} />
          <rect x={x + 4} y={y - 22} width="2.4" height="22" />
          <path d={`M${x + 6} ${y - 22} q10 4 8 14 q-2 -7 -8 -8 Z`} />
        </g>
      ))}
      {/* palco */}
      <rect x="0" y="118" width="240" height="42" fill={BRANCO} />
      {[0, 40, 80, 120, 160, 200, 240].map((x) => (
        <line key={x} x1="120" y1="118" x2={x * 2 - 120} y2="160" stroke={PRETO} strokeWidth="1.5" />
      ))}
      {/* microfone */}
      <rect x="118.5" y="64" width="3" height="56" fill={BRANCO} />
      <rect x="108" y="118" width="24" height="4" fill={PRETO} />
      <ellipse cx="120" cy="58" rx="7" ry="10" fill={BRANCO} />
      <line x1="113" y1="56" x2="127" y2="56" stroke={PRETO} strokeWidth="1.2" />
      <line x1="113" y1="60" x2="127" y2="60" stroke={PRETO} strokeWidth="1.2" />
      {/* público */}
      {Array.from({ length: 12 }, (_, i) => (
        <g key={i} fill={PRETO}>
          <circle cx={10 + i * 20} cy={146} r="7" />
          <rect x={1 + i * 20} y={151} width="18" height="12" rx="7" />
        </g>
      ))}
    </>
  )
}

function Teatro({ hachura }) {
  return (
    <>
      <Estrelas lista={[[92, 70, 4], [150, 58, 5], [168, 92, 3]]} />
      {/* lua pendurada */}
      <line x1="120" y1="24" x2="120" y2="50" stroke={BRANCO} strokeWidth="1.5" />
      <circle cx="120" cy="66" r="16" fill={BRANCO} />
      <circle cx="128" cy="61" r="14" fill={PRETO} />
      {/* cortinas */}
      <path d="M0 0 L70 0 Q66 70 30 160 L0 160 Z" fill={BRANCO} />
      <path d="M240 0 L170 0 Q174 70 210 160 L240 160 Z" fill={BRANCO} />
      {[14, 28, 42, 56].map((x) => (
        <path key={x} d={`M${x} 0 Q${x - 4} 80 ${x * 0.45} 160`} stroke={PRETO} strokeWidth="2" fill="none" />
      ))}
      {[226, 212, 198, 184].map((x) => (
        <path key={x} d={`M${x} 0 Q${x + 4} 80 ${240 - (240 - x) * 0.45} 160`} stroke={PRETO} strokeWidth="2" fill="none" />
      ))}
      {/* bandô de cima */}
      <path d="M0 0 H240 V18 Q225 30 210 18 Q195 30 180 18 Q165 30 150 18 Q135 30 120 18 Q105 30 90 18 Q75 30 60 18 Q45 30 30 18 Q15 30 0 18 Z" fill={BRANCO} stroke={PRETO} strokeWidth="2" />
      {/* tablado */}
      <path d="M44 132 H196 L210 160 H30 Z" fill={`url(#${hachura})`} />
    </>
  )
}

function Riso({ hachura }) {
  const tijolos = []
  for (let linha = 0; linha < 8; linha++) {
    const y = linha * 15
    tijolos.push(<line key={`h${linha}`} x1="0" y1={y} x2="240" y2={y} stroke={BRANCO} strokeWidth="1.2" opacity="0.55" />)
    for (let x = linha % 2 ? 15 : 0; x < 240; x += 30) {
      tijolos.push(<line key={`v${linha}-${x}`} x1={x} y1={y} x2={x} y2={y + 15} stroke={BRANCO} strokeWidth="1.2" opacity="0.55" />)
    }
  }
  return (
    <>
      {tijolos}
      {/* luz do refletor */}
      <path d="M120 0 L60 140 L180 140 Z" fill={`url(#${hachura})`} />
      <ellipse cx="120" cy="140" rx="70" ry="14" fill={BRANCO} />
      <rect x="0" y="146" width="240" height="14" fill={BRANCO} />
      {/* banquinho */}
      <rect x="146" y="104" width="30" height="5" fill={BRANCO} stroke={PRETO} strokeWidth="1.5" />
      <line x1="150" y1="109" x2="146" y2="140" stroke={BRANCO} strokeWidth="3" />
      <line x1="172" y1="109" x2="176" y2="140" stroke={BRANCO} strokeWidth="3" />
      {/* microfone */}
      <rect x="104" y="70" width="3" height="68" fill={PRETO} stroke={BRANCO} strokeWidth="1" />
      <ellipse cx="105.5" cy="62" rx="8" ry="11" fill={BRANCO} stroke={PRETO} strokeWidth="1.5" />
      <path d="M98 60 H113 M98 64 H113 M100 56 H111" stroke={PRETO} strokeWidth="1.2" />
      <path d="M94 138 H118" stroke={PRETO} strokeWidth="4" />
    </>
  )
}

function Festa({ hachura }) {
  return (
    <>
      {/* fogos */}
      {[[50, 34, 20], [186, 28, 16], [128, 18, 10]].map(([cx, cy, r], i) => (
        <g key={i} stroke={BRANCO} strokeWidth="2" strokeLinecap="round">
          {Array.from({ length: 12 }, (_, k) => {
            const a = (k / 12) * Math.PI * 2
            return (
              <line key={k} x1={cx + Math.cos(a) * r * 0.35} y1={cy + Math.sin(a) * r * 0.35}
                x2={cx + Math.cos(a) * r} y2={cy + Math.sin(a) * r} />
            )
          })}
        </g>
      ))}
      {/* bandeirinhas */}
      <path d="M0 62 Q120 92 240 60" stroke={BRANCO} strokeWidth="1.5" fill="none" />
      {Array.from({ length: 11 }, (_, i) => {
        const x = 8 + i * 22
        const y = 62 + Math.sin((i / 10) * Math.PI) * 22
        return <path key={i} d={`M${x} ${y} L${x + 16} ${y + 1} L${x + 8} ${y + 18} Z`} fill={i % 2 ? `url(#${hachura})` : BRANCO} stroke={BRANCO} strokeWidth="1" />
      })}
      {/* barracas */}
      {[[14, 70], [92, 60], [168, 62]].map(([x, l], i) => (
        <g key={i}>
          <path d={`M${x} 128 L${x + l / 2} 100 L${x + l} 128 Z`} fill={BRANCO} />
          {[0.2, 0.4, 0.6, 0.8].map((p) => (
            <line key={p} x1={x + l / 2} y1="100" x2={x + l * p} y2="128" stroke={PRETO} strokeWidth="2" />
          ))}
          <rect x={x + 4} y="128" width={l - 8} height="18" fill={`url(#${hachura})`} />
        </g>
      ))}
      <rect x="0" y="146" width="240" height="14" fill={BRANCO} />
    </>
  )
}

const CENAS = { noite: Noite, palco: Palco, teatro: Teatro, riso: Riso, festa: Festa }

// Com `imagem`, mostra a foto enviada pelo admin no lugar da gravura.
function Gravura({ tema = 'noite', imagem, className = '', titulo }) {
  const id = useId().replace(/:/g, '')
  const hachura = `hachura-${id}`
  const Cena = CENAS[tema] || Noite

  return (
    <svg
      className={className}
      viewBox="0 0 240 160"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label={titulo || 'Ilustração do evento'}
    >
      <defs>
        <pattern id={hachura} width="4" height="4" patternUnits="userSpaceOnUse">
          <rect width="4" height="4" fill={PRETO} />
          <line x1="0" y1="2" x2="4" y2="2" stroke={BRANCO} strokeWidth="1.3" />
        </pattern>
      </defs>
      <rect width="240" height="160" fill={PRETO} />
      {imagem ? (
        <image href={imagem} width="240" height="160" preserveAspectRatio="xMidYMid slice" />
      ) : (
        <Cena hachura={hachura} />
      )}
    </svg>
  )
}

export default Gravura
