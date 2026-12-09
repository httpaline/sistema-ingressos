const MESES = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ']

export function formatarPreco(valor) {
  return `R$ ${Number(valor).toFixed(2).replace('.', ',')}`
}

export function formatarData(dataHora) {
  const d = new Date(dataHora)
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`
}

export function formatarHora(dataHora) {
  const d = new Date(dataHora)
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

export function diaEMes(dataHora) {
  const d = new Date(dataHora)
  return { dia: String(d.getDate()).padStart(2, '0'), mes: MESES[d.getMonth()] }
}

export function formatarClassificacao(idade) {
  return idade === 0 ? 'L' : String(idade)
}

// Ilustrações que o admin pode escolher para um evento
export const ILUSTRACOES = [
  { tema: 'palco', nome: 'Show' },
  { tema: 'teatro', nome: 'Teatro' },
  { tema: 'riso', nome: 'Stand-up' },
  { tema: 'festa', nome: 'Festa' },
  { tema: 'noite', nome: 'Noite' },
]

// Ilustração do evento: a que o admin escolheu ou, se não tiver, pelo nome
export function temaEscolhido(evento) {
  return evento.tema || temaDoEvento(evento.nome)
}

// Escolhe a ilustração pelo nome do evento
export function temaDoEvento(nome = '') {
  const n = nome.toLowerCase()
  if (/stand|riso|com[eé]dia|humor/.test(n)) return 'riso'
  if (/teatro|pe[çc]a|auto |musical|ópera|opera/.test(n)) return 'teatro'
  if (/show|m[uú]sica|banda|rock|samba|orquestra|concerto/.test(n)) return 'palco'
  if (/festival|gastr|feira|festa|carnaval/.test(n)) return 'festa'
  return 'noite'
}

const TONS = ['tom-vinho', 'tom-creme', 'tom-marinho']

export function tomPorPosicao(indice) {
  return TONS[indice % TONS.length]
}
