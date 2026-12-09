import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { perguntarAssistente } from '../services/pedidos'
import './ChatCelebra.css'

const BOAS_VINDAS = {
  autor: 'assistente',
  texto: 'Oi! Sou a bilheteria da Celebra. Posso falar dos eventos, dos lugares disponíveis e dos seus ingressos.',
}

// Perguntas comuns: um clique e a pergunta vai direto para a assistente
const PERGUNTAS_COMUNS = [
  'Quais eventos estão à venda?',
  'Ainda tem lugar no próximo show?',
  'Quais são os meus ingressos?',
  'Quantos ingressos posso comprar?',
  'Até quando posso cancelar?',
  'Como entro no evento?',
]

// A assistente responde em Markdown: mostra **negrito** como negrito
function comNegrito(texto) {
  return texto.split(/\*\*(.+?)\*\*/g).map((parte, i) =>
    i % 2 === 1 ? <strong key={i}>{parte}</strong> : parte
  )
}

// A conversa fica guardada na aba, para não sumir ao trocar de página.
// A memória de verdade fica na API (por usuária).
function lerConversa() {
  return JSON.parse(sessionStorage.getItem('conversaCelebra') || 'null') || [BOAS_VINDAS]
}

// Botão no canto da tela com a assistente (POST /api/chat).
// Só aparece para quem está logada como CLIENTE ou ADMIN.
function ChatCelebra() {
  const location = useLocation()
  const [aberto, setAberto] = useState(false)
  const [texto, setTexto] = useState('')
  const [mensagens, setMensagens] = useState(lerConversa)
  const [pensando, setPensando] = useState(false)
  const fimRef = useRef(null)

  const perfil = localStorage.getItem('perfil')
  const podeUsar =
    Boolean(localStorage.getItem('token')) &&
    (perfil === 'CLIENTE' || perfil === 'ADMIN') &&
    location.pathname !== '/compra'

  useEffect(() => {
    sessionStorage.setItem('conversaCelebra', JSON.stringify(mensagens))
    fimRef.current?.scrollIntoView({ block: 'end' })
  }, [mensagens, aberto])

  if (!podeUsar) return null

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
        <section className="chat-janela" aria-label="Conversa com a assistente">
          <header className="chat-topo">
            <div>
              <strong className="serif">Bilheteria</strong>
              <span className="mono">assistente virtual</span>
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
            {PERGUNTAS_COMUNS.map((pergunta) => (
              <button
                key={pergunta}
                type="button"
                onClick={() => enviar(pergunta)}
                disabled={pensando}
              >
                {pergunta}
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
        aria-label={aberto ? 'Fechar assistente' : 'Abrir assistente'}
      >
        {aberto ? '×' : '?'}
      </button>
    </div>
  )
}

export default ChatCelebra
