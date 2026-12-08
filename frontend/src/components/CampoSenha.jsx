import { useState } from 'react'

// Campo de senha com botão de olho para mostrar ou esconder
function CampoSenha({ id, value, onChange, autoComplete = 'current-password' }) {
  const [visivel, setVisivel] = useState(false)

  return (
    <div className="campo-senha">
      <input
        type={visivel ? 'text' : 'password'}
        id={id}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        required
      />
      <button
        type="button"
        className="campo-senha-olho"
        onClick={() => setVisivel((v) => !v)}
        aria-label={visivel ? 'Esconder senha' : 'Mostrar senha'}
        aria-pressed={visivel}
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
          <circle cx="12" cy="12" r="3" />
          {visivel && <line x1="4" y1="4" x2="20" y2="20" />}
        </svg>
      </button>
    </div>
  )
}

export default CampoSenha
