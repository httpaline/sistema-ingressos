import { NavLink } from 'react-router-dom'

// Abas da área de antifraude: pedidos esperando decisão e histórico
function AbasAnalise() {
  return (
    <nav className="abas-analise" aria-label="Análise antifraude">
      <NavLink to="/admin/analise" end className="aba-analise">Aguardando decisão</NavLink>
      <NavLink to="/admin/analise/historico" className="aba-analise">Histórico</NavLink>
    </nav>
  )
}

export default AbasAnalise
