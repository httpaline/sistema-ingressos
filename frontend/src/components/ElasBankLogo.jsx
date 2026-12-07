// Logo do ElasBank (marca fictícia do projeto).
// variante "cor": símbolo verde, para fundo claro
// variante "branca": símbolo branco, para o cabeçalho verde
function ElasBankLogo({ variante = 'cor', tamanho = 32 }) {
  const fundo = variante === 'cor' ? '#00A868' : '#FFFFFF'
  const traco = variante === 'cor' ? '#FFFFFF' : '#00A868'
  const texto = variante === 'cor' ? '#0B3B2E' : '#FFFFFF'

  return (
    <span
      style={{ display: 'inline-flex', alignItems: 'center', gap: tamanho * 0.3 }}
      aria-label="ElasBank"
      role="img"
    >
      <svg width={tamanho} height={tamanho} viewBox="0 0 44 44" aria-hidden="true">
        <rect width="44" height="44" rx="12" fill={fundo} />
        <path d="M30 23H14.5a7.5 7.5 0 0 0 13.6 4.3" fill="none" stroke={traco} strokeWidth="4" strokeLinecap="round" />
        <path d="M14.5 21a7.5 7.5 0 0 1 15 0" fill="none" stroke={traco} strokeWidth="4" strokeLinecap="round" />
        <circle cx="33" cy="11" r="4" fill="#FFD12E" />
      </svg>
      <span
        style={{
          fontFamily: "'Libre Franklin', Arial, sans-serif",
          fontSize: tamanho * 0.62,
          color: texto,
          letterSpacing: '-0.5px',
          lineHeight: 1,
        }}
      >
        <strong style={{ fontWeight: 700 }}>elas</strong>bank
      </span>
    </span>
  )
}

export default ElasBankLogo
