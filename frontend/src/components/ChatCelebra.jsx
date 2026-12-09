import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { perguntarAssistente } from '../services/pedidos'
import './ChatCelebra.css'

const BOAS_VINDAS = {
  autor: 'assistente',
  texto: 'Oi! Sou a bilheteria da Celebra. Posso falar dos eventos, dos lugares disponíveis e dos seus ingressos.',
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

  async function enviar(event) {
    event.preventDefault()
    const pergunta = texto.trim()
    if (!pergunta || pensando) return

    setTexto('')
    setMensagens((atual) => [...atual, { autor: 'cliente', texto: pergunta }])
    setPensando(true)
    try {
      const { resposta } = await perguntarAssistente(pergunta)
      setMensagens((atual) => [...atual, { autor: 'assistente', texto: resposta }])
    } catch (error) {
      setMensagens((atual) => [...atual, { autor: 'erro', texto: error.message }])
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
              <p key={i} className={`chat-balao chat-${m.autor}`}>{m.texto}</p>
            ))}
            {pensando && <p className="chat-balao chat-assistente chat-pensando">Consultando a bilheteria…</p>}
            <span ref={fimRef} />
          </div>

          <form className="chat-form" onSubmit={enviar}>
            <input
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              placeholder="Pergunte sobre eventos ou ingressos"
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
