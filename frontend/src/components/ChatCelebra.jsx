import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { perguntarAssistente } from '../services/pedidos'
import { buscarEventoPorId, buscarEventos } from '../services/eventos'
import { formatarData, formatarHora, formatarPreco } from '../utils/formatar'
import './ChatCelebra.css'

function boasVindas(logada) {
  return {
    autor: 'assistente',
    texto: logada
      ? 'Oi, eu sou a Cele! A assistente virtual da bilheteria da Celebra. Posso te contar sobre os eventos, os lugares disponíveis e os seus ingressos.'
      : 'Oi, eu sou a Cele! A assistente virtual da bilheteria da Celebra. Posso te contar sobre os eventos, os lugares disponíveis e como funciona a compra. Para ver seus ingressos, é só entrar na sua conta.',
  }
}

function quando(dataHora) {
  return `${formatarData(dataHora).slice(0, 5)} às ${formatarHora(dataHora)}`
}

async function eventosAVenda() {
  const eventos = (await buscarEventos())
    .filter((e) => e.vendasAbertas && !e.esgotado)
    .sort((a, b) => new Date(a.dataHora) - new Date(b.dataHora))
  return eventos
}

// Respostas montadas com os dados do site: sempre certas, sem depender da IA
async function listaDeEventos() {
  const eventos = await eventosAVenda()
  if (eventos.length === 0) return 'No momento não há eventos com venda aberta.'
  const linhas = eventos.map(
    (e) => `- **${e.nome}** · ${quando(e.dataHora)} · a partir de ${formatarPreco(e.menorPreco)}`
  )
  return `Eventos à venda:\n${linhas.join('\n')}`
}

async function lugaresNoProximo() {
  const [proximo] = await eventosAVenda()
  if (!proximo) return 'No momento não há eventos com venda aberta.'
  const evento = await buscarEventoPorId(proximo.id)
  const setores = evento.setores.map((s) =>
    s.disponivel > 0
      ? `- ${s.nome}: ${s.disponivel} lugares · ${formatarPreco(s.preco)}`
      : `- ${s.nome}: esgotado`
  )
  return `O próximo é **${evento.nome}**, ${quando(evento.dataHora)}:\n${setores.join('\n')}`
}

// Perguntas comuns (FAQ): respondidas na hora, sem gastar a cota da Groq.
// As de eventos usam os dados reais do site; as de regra têm texto fixo.
const PERGUNTAS_COMUNS = [
  { pergunta: 'Quais eventos estão à venda?', buscar: listaDeEventos },
  { pergunta: 'Ainda tem lugar no próximo evento?', buscar: lugaresNoProximo },
  { pergunta: 'Quais são os meus ingressos?', soLogada: true },
  {
    pergunta: 'Quantos ingressos posso comprar?',
    resposta: 'Até **4 ingressos por evento** para cada pessoa, somando todos os seus pedidos daquele evento. Em eventos diferentes, o limite vale separado para cada um.',
  },
  {
    pergunta: 'Até quando posso cancelar?',
    resposta: 'Você pode cancelar em **Meus ingressos** até **48 horas antes** do evento. Se o pedido já estava pago, o valor é reembolsado.',
  },
  {
    pergunta: 'Quanto tempo tenho para pagar?',
    resposta: 'Depois de reservar, você tem **15 minutos** para pagar. Sem pagamento, o pedido expira e os lugares voltam à venda.',
  },
  {
    pergunta: 'Como entro no evento?',
    resposta: 'É só mostrar o **QR code** do ingresso na portaria, pelo celular ou pelo PDF que você baixa em **Meus ingressos**. Cada ingresso vale uma entrada.',
  },
  {
    pergunta: 'O que é "em análise"?',
    resposta: 'Algumas compras passam por uma **conferência de segurança**. Seus lugares ficam guardados e, assim que a equipe aprovar, o ingresso aparece em Meus ingressos.',
  },
]

// A assistente responde em Markdown: mostra **negrito** como negrito
function comNegrito(texto) {
  return texto.split(/\*\*(.+?)\*\*/g).map((parte, i) =>
    i % 2 === 1 ? <strong key={i}>{parte}</strong> : parte
  )
}

// A conversa fica guardada na aba, para não sumir ao trocar de página.
// A memória de verdade fica na API (por usuária ou por visitante).
// Cada pessoa (e-mail ou visitante) tem a sua: ao entrar ou sair da conta, começa outra.
function donoDaConversa() {
  return localStorage.getItem('token') ? localStorage.getItem('email') || 'logada' : 'visitante'
}

function lerConversa(dono) {
  const salva = JSON.parse(sessionStorage.getItem('conversaCelebra') || 'null')
  if (salva?.dono === dono && Array.isArray(salva.mensagens)) return salva.mensagens
  // Conversa nova de visitante: novo id, para a API não lembrar da conversa anterior
  if (dono === 'visitante') sessionStorage.removeItem('conversaVisitanteId')
  return [boasVindas(dono !== 'visitante')]
}

// Botão no canto da tela com a assistente (POST /api/chat).
// Aparece para visitante, CLIENTE e ADMIN (a portaria não usa).
// A `key` remonta a janela ao entrar ou sair da conta: cada pessoa vê só a própria conversa.
function ChatCelebra() {
  const location = useLocation()
  const dono = donoDaConversa()
  const perfil = localStorage.getItem('perfil')
  const podeUsar =
    (dono === 'visitante' || perfil === 'CLIENTE' || perfil === 'ADMIN') &&
    location.pathname !== '/compra'

  if (!podeUsar) return null
  return <JanelaChat key={dono} dono={dono} />
}

function JanelaChat({ dono }) {
  const logada = dono !== 'visitante'
  const [aberto, setAberto] = useState(false)
  const [texto, setTexto] = useState('')
  const [mensagens, setMensagens] = useState(() => lerConversa(dono))
  const [pensando, setPensando] = useState(false)
  const fimRef = useRef(null)

  useEffect(() => {
    sessionStorage.setItem('conversaCelebra', JSON.stringify({ dono, mensagens }))
    fimRef.current?.scrollIntoView({ block: 'end' })
  }, [dono, mensagens, aberto])

  async function escolherPergunta({ pergunta, resposta, buscar }) {
    if (pensando) return
    if (!resposta && !buscar) {
      enviar(pergunta)
      return
    }
    setMensagens((atual) => [...atual, { autor: 'cliente', texto: pergunta }])
    if (resposta) {
      setMensagens((atual) => [...atual, { autor: 'assistente', texto: resposta }])
      return
    }
    setPensando(true)
    try {
      const texto = await buscar()
      setMensagens((atual) => [...atual, { autor: 'assistente', texto }])
    } catch {
      setMensagens((atual) => [...atual, { autor: 'erro', texto: 'Não consegui consultar os eventos agora. Tente de novo.' }])
    } finally {
      setPensando(false)
    }
  }

  function enviarDigitado(event) {
    event.preventDefault()
    enviar(texto)
  }

  async function enviar(textoDaPergunta) {
    const pergunta = textoDaPergunta.trim()
    if (!pergunta || pensando) return

    setTexto('')
    setMensagens((atual) => [...atual, { autor: 'cliente', texto: pergunta }])
    setPensando(true)
    try {
      const { resposta } = await perguntarAssistente(pergunta)
      setMensagens((atual) => [...atual, { autor: 'assistente', texto: resposta }])
    } catch (error) {
      // "Failed to fetch" = a API não respondeu (desligada ou reiniciando)
      const semConexao = error instanceof TypeError
      const aviso = semConexao
        ? 'Não consegui falar com a bilheteria agora. Confira se o servidor está no ar e tente de novo.'
        : error.message
      setMensagens((atual) => [...atual, { autor: 'erro', texto: aviso }])
    } finally {
      setPensando(false)
    }
  }

  return (
    <div className="chat">
      {aberto && (
        <section className="chat-janela" aria-label="Conversa com a Cele">
          <header className="chat-topo">
            <div>
              <strong className="serif">Cele</strong>
              <span className="mono">assistente virtual da bilheteria</span>
            </div>
            <button type="button" onClick={() => setAberto(false)} aria-label="Fechar conversa">×</button>
          </header>

          <div className="chat-mensagens">
            {mensagens.map((m, i) => (
              <p key={i} className={`chat-balao chat-${m.autor}`}>{comNegrito(m.texto)}</p>
            ))}
            {pensando && <p className="chat-balao chat-assistente chat-pensando">Consultando a bilheteria…</p>}
            <span ref={fimRef} />
          </div>

          <div className="chat-sugestoes" aria-label="Perguntas comuns">
            {PERGUNTAS_COMUNS.filter((item) => logada || !item.soLogada).map((item) => (
              <button
                key={item.pergunta}
                type="button"
                onClick={() => escolherPergunta(item)}
                disabled={pensando}
              >
                {item.pergunta}
              </button>
            ))}
          </div>

          <form className="chat-form" onSubmit={enviarDigitado}>
            <input
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              placeholder="Escreva sua dúvida…"
              maxLength={1000}
              aria-label="Mensagem"
            />
            <button type="submit" disabled={!texto.trim() || pensando}>Enviar</button>
          </form>
        </section>
      )}

      <button
        type="button"
        className="chat-botao"
        onClick={() => setAberto((a) => !a)}
        aria-label={aberto ? 'Fechar a Cele' : 'Abrir a Cele, assistente virtual'}
      >
        {aberto ? '×' : '?'}
      </button>
    </div>
  )
}

export default ChatCelebra
