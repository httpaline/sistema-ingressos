// Faixas só para exibir: 0 a 29 baixo, 30 a 49 médio, 50 a 100 alto.
export function faixaDeRisco(score) {
  if (score >= 50) return { texto: 'Alto', classe: 'risco-alto' }
  if (score >= 30) return { texto: 'Médio', classe: 'risco-medio' }
  return { texto: 'Baixo', classe: 'risco-baixo' }
}

export const ORIGEM = { MODELO: 'Modelo de ML', REGRAS: 'Regras' }
